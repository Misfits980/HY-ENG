/* ═════════ 🎡 놀이 섬 게임 공통 화면 (window.PUI)
   (v643) 사용자: 「너무 부족해 — 인터페이스부터 다 부족해 보여」 → 시안 2개 → 「섞기 (메뉴·결과 = B 게임쇼, 게임 중 = A 섬 스티커)」
   · B 게임쇼 (메뉴 · 결과): 밤하늘 남색 · 금테 · 반짝이 · 금빛 큰 제목 · 내 캐릭터가 빛나는 무대 위 · 별 3개 결과 · 보상 칸
   · A 섬 스티커 (게임 중): 크림 판 · 굵은 갈색 테두리 · 흰 바깥선 · 아래 그림자 단추 · 리본 「내 차례!」 · 말풍선
   · 아이콘 = 본 게임 그림 (assets/ui/hud-icons · menu-icons · result-badges)
   · 캐릭터 그림 = buildAvatar 를 작은 렌더러로 한 번 찍어 PNG 로 (모양별 저장)
   PUI.menu(host, o) · PUI.result(host, o) · PUI.count(host, cb, fast) · PUI.ic(name, px) · PUI.av(av, kind) · PUI.css() */
/* (v777) 🧩 옛 화면 + 새 게임 파일 섞임 막기 — 마을에 있는 동안 새 버전이 깔리면 옛 mg-core 가 새 게임 파일을 받음(볼링이 「안 열렸어요」만 되풀이) → 마을을 한 번 새로 엶 (1분에 한 번만 · 새 mg-core 는 MG.fresh 가 있음) */
(function(){ try{ if(!window.MG || MG.fresh) return; var t=+sessionStorage.getItem("hy_rl")||0; if(Date.now()-t<60000) return; sessionStorage.setItem("hy_rl", String(Date.now())); location.reload(); }catch(e){} })();
(function(){
"use strict";
const HUD=["heart","heart0","pause","gear","clock","star","flag","fire"], MEN=["play","retry","book","trophy","plus","question","swords"], BAD=["bronze","silver","gold","crown"];
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function ic(n, px){ px=px||28; let f="hud-icons", i=HUD.indexOf(n), cols=8; if(i<0){ i=MEN.indexOf(n); f="menu-icons"; cols=7; } if(i<0){ i=BAD.indexOf(n); f="result-badges"; cols=4; } if(i<0) return "";
  return '<i class="puI" style="width:'+px+'px;height:'+px+'px;background-image:url(../assets/ui/'+f+'.webp);background-size:'+(px*cols)+'px '+px+'px;background-position:'+(-px*i)+'px 0"></i>'; }
/* ── 캐릭터 사진 (PNG) ── */
let RR=null; const AVC={};
const SV={coin:'<svg class="puSv" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="16" cy="18" rx="13" ry="12.4" fill="#c98412"/><circle cx="16" cy="15.4" r="13" fill="#ffc93d" stroke="#4b3527" stroke-width="2.4"/><circle cx="16" cy="15.4" r="8.8" fill="#ffe08a" stroke="#e0a21c" stroke-width="1.6"/><path d="M16 9.6l1.8 3.7 4 .5-2.9 2.8.7 4-3.6-1.9-3.6 1.9.7-4-2.9-2.8 4-.5z" fill="#ffb21c" stroke="#d98a0c" stroke-width=".8" stroke-linejoin="round"/><path d="M7.4 10.6c1.6-3 4.2-4.8 7.4-5.2" stroke="#fff" stroke-width="2.1" fill="none" stroke-linecap="round" opacity=".85"/></svg>'};
const coinTx=t=>String(t==null?"":t).replace(/🪙/g, SV.coin);
function av(a, kind){ kind=kind||"bust"; const key=kind+"|"+JSON.stringify(a||{}); if(AVC[key]) return AVC[key];
  try{ if(!RR){ RR=new THREE.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true}); RR.setPixelRatio(1); RR.outputEncoding=THREE.sRGBEncoding; }
    const full=kind!=="bust", w=full?360:256, h=full?440:256; RR.setSize(w,h,false); RR.setClearColor(0x000000,0);
    const sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff,0x667788,.95)); const l=new THREE.DirectionalLight(0xffffff,.6); l.position.set(1,2,2); sc.add(l);
    const P=buildAvatar(a||{}); sc.add(P.g);
    if(kind==="cheer"){ P.setExpr("grin"); P.armL.rotation.set(-2.7,0,.4); P.armR.rotation.set(-2.7,0,-.4); }
    else if(kind==="sad"){ P.setExpr("wow"); P.head.rotation.x=.25; }
    else if(kind==="wave"){ P.setExpr("smile"); P.armR.rotation.set(-2.5,0,-.3); }
    else P.setExpr(kind==="bust"?"grin":"smile");
    const c=new THREE.PerspectiveCamera(full?30:24, w/h, .1, 20); if(full){ c.position.set(.4,1.0,3.4); c.lookAt(0,.95,0); } else { c.position.set(.05,1.12,2.9); c.lookAt(0,1.08,0); }
    RR.render(sc,c); const url=RR.domElement.toDataURL("image/png"); AVC[key]=url;
    sc.remove(P.g); try{ avFree(P); }catch(e){} return url; }catch(e){ console.warn("PUI av", e); return ""; } }
/* ── (v757) 단추 그림 = 이모지 대신 게임 물건을 3D 로 한 번 찍은 것 (모양별 저장) ── */
function ic3(n){ const key="ic3|"+n; if(AVC[key]!=null) return AVC[key]; let url="";
  try{ if(!RR){ RR=new THREE.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true}); RR.setPixelRatio(1); RR.outputEncoding=THREE.sRGBEncoding; }
    RR.setSize(176,176,false); RR.setClearColor(0x000000,0); const sc=new THREE.Scene(); sc.add(new THREE.HemisphereLight(0xffffff,0xc9a890,.66)); const l=new THREE.DirectionalLight(0xffffff,.5); l.position.set(-1.4,2.4,2.6); sc.add(l);
    const G=new THREE.Group(), J=[]; sc.add(G); const M=(c,o)=>{ const m=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55},o||{})); J.push(m); return m; };
    const P=(g,m,x,y,z,rx,ry,rz)=>{ J.push(g); const e=new THREE.Mesh(g,typeof m==="number"?M(m):m); e.position.set(x||0,y||0,z||0); e.rotation.set(rx||0,ry||0,rz||0); G.add(e); return e; };
    const B=(w,h,d,r)=>rbox(w,h,d,r||.05).clone(), C=(a,b,h,k)=>new THREE.CylinderGeometry(a,b,h,k||28), S=(r)=>new THREE.SphereGeometry(r,26,18), PI=Math.PI;
    const T=(w,h,f)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"),w,h); const x=new THREE.CanvasTexture(c); x.encoding=THREE.sRGBEncoding; J.push(x); const m=new THREE.MeshBasicMaterial({map:x,transparent:true}); J.push(m); return m; };
    const pin=(x,z,s)=>{ const g=new THREE.LatheGeometry([[0,0],[.1,0],[.18,.25],[.17,.42],[.085,.72],[.078,.8],[.12,.94],[.11,1.05],[.06,1.13],[0,1.15]].map(a=>new THREE.Vector2(a[0],a[1])),24); const p=P(g,0xfffaf2,x,-.6,z); p.scale.setScalar(s||1); const b=P(C(.088,.1,.075),0xf04a55,x,-.6+.74*(s||1),z); b.scale.setScalar(s||1); };
    const board=(r)=>{ P(C(r+.07,r+.07,.12,40),0x6b4630,0,0,-.06,PI/2); P(new THREE.CircleGeometry(r,40),T(256,256,g=>{ const D=(q,c)=>{ g.fillStyle=c; g.beginPath(); g.arc(128,128,q,0,7); g.fill(); }; D(128,"#2f2a3a"); for(let i=0;i<20;i++){ const a=(i-.5)*PI/10,b=(i+.5)*PI/10; [[118,i%2?"#e8463e":"#2f9a56"],[106,i%2?"#fff3dc":"#3a3346"],[72,i%2?"#e8463e":"#2f9a56"],[60,i%2?"#fff3dc":"#3a3346"]].forEach(([q,c])=>{ g.fillStyle=c; g.beginPath(); g.moveTo(128,128); g.arc(128,128,q,a,b); g.fill(); }); } D(20,"#2f9a56"); D(10,"#e8463e"); }),0,0,.01); };
    const dart=(x,y,c)=>{ const g=new THREE.Group(); G.add(g); const q=(ge,m,z,r)=>{ J.push(ge); const e=new THREE.Mesh(ge,M(m)); e.position.z=z; e.rotation.set(PI/2,0,r||0); g.add(e); }; q(C(.012,.02,.2,8),0xb9c2cc,.1); q(C(.05,.045,.3,14),0xffce45,.34); q(C(.022,.03,.22,10),0x6b4630,.6); [0,PI/2].forEach(r=>{ const f=new THREE.BoxGeometry(.26,.02,.24); J.push(f); const e=new THREE.Mesh(f,M(c)); e.position.z=.76; e.rotation.z=r; g.add(e); }); g.position.set(x,y,0); g.rotation.set(-.5,.62,0); };
    const face=(a,x,s)=>{ const A=buildAvatar(a||{}); A.setExpr("grin"); A.g.position.set(x,-1.62*s,0); A.g.scale.setScalar(s); A.armR.rotation.set(-2.5,0,-.3); G.add(A.g); return A; };
    const card=(c,x,y,z,r,b)=>{ const m=T(120,176,(g,w,h)=>{ const R=(X,Y,W,H,q)=>{ g.beginPath(); g.moveTo(X+q,Y); g.arcTo(X+W,Y,X+W,Y+H,q); g.arcTo(X+W,Y+H,X,Y+H,q); g.arcTo(X,Y+H,X,Y,q); g.arcTo(X,Y,X+W,Y,q); g.fill(); }; g.fillStyle="#d8c3a0"; R(0,0,w,h,18); g.fillStyle="#fffdf6"; R(3,3,w-6,h-6,16); g.fillStyle=c; R(11,11,w-22,h-22,12); g.fillStyle="#fffdf6"; if(b){ g.font="66px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillStyle="#ffce45"; g.fillText("★",w/2,h/2+4); } else { g.save(); g.translate(w/2,h/2); g.rotate(-.45); g.beginPath(); g.ellipse(0,0,34,56,0,0,7); g.fill(); g.restore(); } }); P(new THREE.PlaneGeometry(.72,1.06),m,x,y,z,0,0,r); };
    let cz=4.1, ry=.38, rx=.16;
    if(n==="bowl"){ pin(-.3,-.3,1); pin(.36,-.34,.98); pin(.03,-.7,.95); const b=P(S(.4),M(0x6a4be0,{roughness:.22}),.08,-.24,.42); [[-.09,.12],[.07,.13],[0,-.03]].forEach(([x,y])=>P(S(.05),0x221650,.03+x,-.14+y,.8)); b.rotation.y=.4; ry=.12; }
    else if(n==="dart"){ board(.74); dart(.02,.02,0xff6f7d); dart(.34,.3,0x57c7ff); ry=-.34; rx=.06; }
    else if(n==="d301"){ board(.62); G.children.forEach(o=>{ o.position.y+=.24; }); P(B(1.5,.58,.14,.08),0x5a3522,0,-.5,.2); P(new THREE.PlaneGeometry(1.4,.5),T(224,80,(g,w,h)=>{ g.font="900 74px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillStyle="#ffd34e"; g.fillText("301",w/2,h/2+4); }),0,-.5,.28); ry=-.2; rx=.04; }
    else if(n==="duo"){ face({skin:1,hair:"short",hc:1,style:"hoodie",top:3,pc:2,hat:"cap"},-.42,.98); face({skin:0,hair:"bun",hc:6,style:"dress",top:6,pc:5,hat:"none",acc:"ribbon"},.42,.98); ry=0; rx=0; cz=3.5; G.position.y=.62; }
    else if(n==="puzzle"){ const s=new THREE.Shape(), k=.62; s.moveTo(-k,-k); s.lineTo(-.18,-k); s.absarc(0,-k-.12,.21,PI*.8,PI*.2,false); s.lineTo(k,-k); s.lineTo(k,-.18); s.absarc(k+.12,0,.21,-PI*.7,PI*.7,false); s.lineTo(k,k); s.lineTo(-k,k); s.lineTo(-k,-k); const g=new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:3}); P(g,0x57b8f5,-.06,.04,-.1); P(S(.13),0xffce45,-.2,.2,.2); P(S(.1),0xff7f8c,.2,-.12,.18); ry=-.4; rx=.2; cz=4.3; }
    else if(n==="crayon"){ [[0xff5f6d,-.34,.32],[0xffce45,0,0],[0x4aa8f0,.34,-.32]].forEach(([c,x,r])=>{ const g=new THREE.Group(); G.add(g); const q=(ge,m,y)=>{ J.push(ge); const e=new THREE.Mesh(ge,M(m)); e.position.y=y; g.add(e); }; q(C(.15,.15,1.1),c,0); q(C(.155,.155,.5),0xfffaf0,-.05); q(new THREE.ConeGeometry(.13,.3,24),c,.69); g.position.set(x,-.1,x?-.1:.08); g.rotation.z=-r; }); ry=0; }
    else if(n==="frame"){ P(B(1.7,1.4,.14,.07),0xa9683c,0,0,-.04); P(new THREE.PlaneGeometry(1.42,1.12),T(256,202,(g,w,h)=>{ g.fillStyle="#bfe9ff"; g.fillRect(0,0,w,h); g.fillStyle="#7fcf6f"; g.beginPath(); g.ellipse(w*.35,h*1.08,w*.6,h*.46,0,0,7); g.fill(); g.fillStyle="#5fb867"; g.beginPath(); g.ellipse(w*.86,h*1.1,w*.42,h*.42,0,0,7); g.fill(); g.fillStyle="#ffd23f"; g.beginPath(); g.arc(w*.76,h*.28,24,0,7); g.fill(); g.fillStyle="#fff"; [[60,54,16],[82,48,20],[104,56,15]].forEach(([x,y,r])=>{ g.beginPath(); g.arc(x,y,r,0,7); g.fill(); }); }),0,0,.05); ry=-.28; }
    else if(n==="how"){ P(B(1.2,1.2,1.2,.18),0xffc22e,0,0,0); const m=T(128,128,g=>{ g.font="900 104px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.lineWidth=14; g.lineJoin="round"; g.strokeStyle="#c4760f"; g.strokeText("?",64,70); g.fillStyle="#fffdf6"; g.fillText("?",64,70); }); P(new THREE.PlaneGeometry(1,1),m,0,0,.61); P(new THREE.PlaneGeometry(1,1),m,.61,0,0,0,PI/2); ry=-.55; rx=.35; cz=4.5; }
    else if(n==="learn"){ P(B(1.5,1.2,.2,.05),0x4a90e0,0,0,-.06); [-1,1].forEach(s=>P(B(.7,1.06,.16,.04),0xfffaf0,s*.36,.02,.05,0,s*-.12)); P(new THREE.PlaneGeometry(.5,.7),T(100,140,g=>{ g.strokeStyle="#c9b492"; g.lineWidth=8; g.lineCap="round"; [30,58,86,112].forEach((y,i)=>{ g.beginPath(); g.moveTo(14,y); g.lineTo(i===3?54:86,y); g.stroke(); }); }),.36,.02,.17,0,-.12); P(new THREE.PlaneGeometry(.44,.44),T(90,90,g=>{ g.font="76px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillStyle="#ff9a3d"; g.fillText("★",45,50); }),-.36,.06,.17,0,.12); rx=.35; ry=-.2; }
    else if(n==="miss"){ [[.78,0xf04a55],[.58,0xfffaf0],[.38,0xf04a55],[.18,0xffce45]].forEach(([r,c],i)=>P(C(r,r,.12,40),c,0,0,i*.05,PI/2)); dart(.02,.02,0x57c7ff); ry=-.3; rx=.06; }
    else if(n==="backs"){ card("#7a4fa0",-.34,-.02,0,.26,1); card("#ff8a3d",.3,.02,.06,-.2,1); ry=0; rx=0; cz=3.7; }
    else if(n==="co"){ card("#f04a55",-.5,-.06,0,.42); card("#ffc22e",-.17,.05,.05,.14); card("#3fb563",.17,.05,.1,-.14); card("#3f98f0",.5,-.06,.15,-.42); ry=0; rx=0; cz=4.2; }
    else if(n==="rule"){ const g=new THREE.Group(); G.add(g); const q=(ge,x,y,r)=>{ J.push(ge); const e=new THREE.Mesh(ge,M(0x8fa6bd)); e.position.set(x,y,0); e.rotation.set(PI/2,0,0); if(r!=null) e.rotation.set(0,0,r); g.add(e); }; q(new THREE.TorusGeometry(.42,.2,14,36),0,0,0); for(let i=0;i<8;i++){ const a=i/8*PI*2; q(B(.3,.26,.3,.05),Math.cos(a)*.7,Math.sin(a)*.7,a); } ry=-.4; rx=.25; }
    else if(n==="rec"){ P(C(.5,.26,.62,30),0xffc22e,0,.24,0); P(C(.1,.1,.3,16),0xf0a92a,0,-.2,0); P(C(.34,.4,.2,30),0x8a5a3c,0,-.46,0); [-1,1].forEach(s=>P(new THREE.TorusGeometry(.2,.055,10,24),0xffc22e,s*.52,.3,0)); P(S(.12),0xfffaf0,0,.28,.42); ry=-.2; }
    else if(n==="sea"){ P(C(.95,.95,.16,40),0xffe3a1,0,-.5,0); P(B(.62,.62,.5,.06),0xf2c675,0,-.12,0); [-.38,.38].forEach(x=>{ P(C(.2,.22,.8,18),0xf7d48c,x,-.05,.05); P(new THREE.ConeGeometry(.27,.36,18),0xff7f6a,x,.52,.05); }); P(C(.012,.012,.5,6),0x8a5a3c,0,.42,0); P(B(.28,.18,.03,.01),0x57c7ff,.15,.58,0); ry=-.35; rx=.3; cz=4.3; }
    else if(n==="pool"){ P(C(.95,.95,.18,40),0xffffff,0,-.5,0); P(C(.84,.84,.2,40),0x57c0f5,0,-.48,0); P(new THREE.TorusGeometry(.5,.13,14,30,PI*1.2),0xffc22e,.05,.0,-.12,0,0,-.4); P(new THREE.TorusGeometry(.3,.12,14,30),0xff7fa8,-.28,-.3,.42,PI/2-.2); ry=-.2; rx=.42; cz=4.3; }
    else if(n==="toy"){ const b=0xb9804f; P(S(.42),b,0,-.3,0); P(S(.36),b,0,.3,.06); [-.27,.27].forEach(x=>{ P(S(.13),b,x,.58,.04); P(S(.15),b,x*1.35,-.18,.24); P(S(.17),b,x,-.62,.26); }); P(S(.16),0xf2dcb8,0,.22,.33); P(S(.05),0x3b2433,0,.29,.48); [-.13,.13].forEach(x=>P(S(.04),0x3b2433,x,.4,.37)); P(S(.24),0xf2dcb8,0,-.3,.24); ry=-.2; }
    else if(n==="set"){ [-.45,0,.45].forEach((y,i)=>{ P(B(1.4,.13,.13,.05),0xd9c3a0,0,y,0); P(C(.18,.18,.22,24),[0xff7f8c,0x57b8f5,0xffc22e][i],[-.35,.3,-.05][i],y,.06,PI/2); }); ry=-.25; }
    else if(n==="g_bowl") return AVC[key]=ic3("bowl"); else if(n==="g_draw") return AVC[key]=ic3("crayon"); else if(n==="g_card") return AVC[key]=ic3("co"); else if(n==="g_arena") return AVC[key]="../assets/mg/arena/w2-shot.webp";
    else if(n==="g_fruit"){ const b=P(S(.78),0x3f9f4e,0,-.06,0); for(let i=0;i<6;i++){ const m=P(new THREE.TorusGeometry(.785,.035,8,40),0x226b36,0,-.06,0,0,i*PI/6,0); m.scale.set(1,1,1); } P(C(.03,.045,.26,10),0x7a5a34,.02,.8,0,0,0,.3); P(S(.1),0x3b2433,-.26,.02,.72); P(S(.1),0x3b2433,.26,.02,.72); P(S(.035),0xffffff,-.23,.06,.81); P(S(.035),0xffffff,.29,.06,.81); [-.45,.45].forEach(x=>{ const c=P(S(.09),0xff8f9a,x,-.16,.62); c.scale.set(1,.6,.4); }); P(new THREE.TorusGeometry(.09,.026,8,18,PI),0x3b2433,0,-.13,.76,0,0,PI); ry=-.12; rx=.1; cz=4.2; }
    else if(n==="g_c4"){ P(B(1.6,1.6,.22,.08),0x3f6ef0,0,.04,0); P(B(1.9,.16,.5,.05),0x2a4fc0,0,-.82,0); [[0,0,0],[1,0,1],[2,0,0],[0,1,1],[1,1,0],[2,1,1],[0,2,2],[1,2,2],[2,2,0]].forEach(([c,r,k])=>P(C(.21,.21,.26,28),[0xf5525c,0xffce45,0x244596][k],-.5+c*.5,-.46+r*.5,.01,PI/2)); ry=-.32; rx=.12; cz=4.4; }
    else if(n==="g_grid"){ [[-.52,-.4,.5,0x2f8cff],[.52,-.4,.5,0xff3358],[0,-.4,-.35,0x2fd866]].forEach(([x,y,z,c])=>{ P(B(.94,.24,.94,.09),c,x,y,z); }); P(S(.2),0xffce45,0,.42,-.2); rx=.6; ry=.45; cz=4.6; }
    else return AVC[key]="";
    G.rotation.set(rx,ry,0); const c=new THREE.PerspectiveCamera(26,1,.1,20); c.position.set(0,0,cz); c.lookAt(0,0,0); RR.render(sc,c); url=RR.domElement.toDataURL("image/png"); J.forEach(x=>{ try{ x.dispose(); }catch(e){} });
  }catch(e){ console.warn("PUI ic3", n, e); url=""; } return AVC[key]=url; }
function css(){ if(document.getElementById("puCss")) return; const s=document.createElement("style"); s.id="puCss"; s.textContent=`
#mgUI .puI{display:inline-block;background-repeat:no-repeat;vertical-align:middle;flex:none}
/* ═ (v757) 🎪 첫 화면 · 결과 = 새 마을과 같은 모양 — 위 = 게임마다 자기 방(mg-stage.js) + 나무 간판 · 아래 = 크림색 종이 + 줄무늬 차양(가게 창과 같은 것) ═ */
#mgUI .puM,#mgUI .puR{--pp:#fff9ee;--pl:#e2c49a;--pk:#4a3228;--ps:rgba(110,72,36,.18);--aw:#8a6fe0;font-family:var(--kr);color:var(--pk)}
#mgUI .g-fruit{--aw:#ee5a63} #mgUI .g-c4{--aw:#4f7df0} #mgUI .g-draw{--aw:#2fa896} #mgUI .g-grid{--aw:#5a64d8} #mgUI .g-card{--aw:#a65bb8} #mgUI .g-arena{--aw:#2f9fe0}
#mgUI .puM{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;pointer-events:auto;overflow:hidden;padding:calc(8px + env(safe-area-inset-top)) 0 0;background:none}
#mgUI .puM.noSt{background:radial-gradient(circle at 50% 38%,#fff 0,rgba(255,255,255,0) 46%),linear-gradient(#cfe9fb,#fdf3dc)}
#mgUI .puM *{box-sizing:border-box}
/* 첫 화면이 떠 있는 동안 게임 화면(점수 줄 · 상자 · 그림판)은 뒤로 비치지 않게 */
#mgUI.puOn>*{visibility:hidden} #mgUI.puOn .puM,#mgUI.puOn .gHow,#mgUI.puOn>.mgRoomP,#mgUI.puOn>.aCardW.on,#mgUI.puOn>.mgConf.on,#mgUI.puOn>.mgMsg.on{visibility:visible}   /* 끌어 내리는 판을 숨은 부모(#mgUI) 안에 두면 크롬이 검은 네모를 그림 → 자식만 숨김 */ #mgUI.puOn .mgMsg{z-index:46}
#mgUI .puBar{flex:none;width:100%;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left));position:relative;z-index:3}
#mgUI .puCoin{display:inline-flex;align-items:center;gap:5px;height:40px;padding:0 13px 0 9px;border-radius:999px;border:3px solid #3b2433;background:#fffdf7;box-shadow:0 3px 0 #3b2433;font-size:15px;color:#3b2433;white-space:nowrap} #mgUI .puCoin .puSv{width:22px;height:22px} #mgUI .puCoin b{font-family:var(--en);font-weight:900}
#mgUI .puM .puTtl{flex:none;position:relative;z-index:2;text-align:center;line-height:1;margin-top:-6px;padding-top:12px}
#mgUI .puM .puTtl::before,#mgUI .puM .puTtl::after{content:"";position:absolute;top:-60px;height:78px;width:5px;border-radius:3px;background:repeating-linear-gradient(-38deg,#c99a63 0 4px,#a87743 4px 8px)} #mgUI .puM .puTtl::before{left:calc(50% - 84px)} #mgUI .puM .puTtl::after{right:calc(50% - 84px)}
#mgUI .puM .puTtl h2{position:relative;z-index:1;margin:0;font-weight:400;font-size:clamp(28px,8.6vw,44px);line-height:1.08;color:#5a3522;display:inline-block;min-width:220px;max-width:calc(100vw - 40px);padding:11px 24px 12px;border:6px solid #a9683c;border-radius:17px;background:repeating-linear-gradient(#fff6e0 0 21px,#f8ebcc 21px 23px);box-shadow:0 6px 0 #7d4a28,inset 0 0 0 2px #f3dfb8,0 14px 18px rgba(60,30,20,.2);white-space:nowrap}
#mgUI .puM .puTtl h2::before,#mgUI .puM .puTtl h2::after{content:"";position:absolute;top:8px;width:8px;height:8px;border-radius:50%;background:#c98a4a;box-shadow:inset 0 -2px 0 #8f5c36} #mgUI .puM .puTtl h2::before{left:8px} #mgUI .puM .puTtl h2::after{right:8px}
#mgUI .puM .puTtl p{position:relative;z-index:0;margin:-5px auto 0;display:table;font-size:14.5px;line-height:1.25;background:var(--aw);color:#fff;border-radius:0 0 13px 13px;padding:14px 17px 7px;text-shadow:0 1px 0 rgba(40,20,20,.3);max-width:calc(100vw - 60px)}
#mgUI .puHero{position:relative;flex:1;min-height:90px;width:100%;display:flex;align-items:flex-end;justify-content:center}
#mgUI .puHero img{position:relative;height:min(100%,250px);max-height:250px;filter:drop-shadow(0 6px 0 rgba(60,30,20,.18))}
#mgUI .puM .stats{flex:none;display:flex;gap:7px;justify-content:center;flex-wrap:wrap;position:relative;z-index:2;margin:0 10px -9px}
#mgUI .puChip{display:inline-flex;align-items:center;gap:5px;background:#fffdf7;border:2.5px solid var(--pl);border-radius:999px;padding:2px 11px 2px 5px;min-height:32px;font-size:13.5px;color:#7a5a44;box-shadow:0 3px 0 var(--ps);white-space:nowrap} #mgUI .puChip b{font-family:var(--en),var(--kr);font-weight:900;font-size:16px;color:var(--pk)}
#mgUI .puPanel{flex:none;width:min(100%,560px);position:relative;z-index:1;background:var(--pp);border:2.5px solid var(--pl);border-bottom:0;border-radius:25px 25px 0 0;box-shadow:0 -8px 26px rgba(60,30,20,.2);padding:40px 14px calc(16px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:11px}
#mgUI .puPanel::before{content:"";position:absolute;left:-1px;right:-1px;top:-1px;height:31px;border-radius:23px 23px 0 0;pointer-events:none;
  background:radial-gradient(circle at 14px 0,var(--aw) 13.5px,transparent 14px) 0 16px/56px 15px repeat-x,radial-gradient(circle at 14px 0,#fffdf6 13.5px,transparent 14px) 28px 16px/56px 15px repeat-x,repeating-linear-gradient(90deg,var(--aw) 0 28px,#fffdf6 28px 56px) 0 0/100% 17px no-repeat;filter:drop-shadow(0 3px 0 var(--ps))}
#mgUI .puTiles{display:grid;grid-template-columns:repeat(var(--n,3),1fr);gap:9px}
#mgUI .puTile{font:inherit;position:relative;border:2.5px solid var(--pl);border-radius:19px;background:#fffefa;color:var(--pk);padding:7px 3px 9px;display:flex;flex-direction:column;align-items:center;gap:1px;box-shadow:0 4px 0 var(--ps);min-height:112px;justify-content:center;cursor:pointer;transition:transform .08s}
#mgUI .puTile:active{transform:translateY(3px) scale(.98);box-shadow:0 1px 0 var(--ps)}
#mgUI .puTile .pic{width:66px;height:66px;border-radius:17px;background:#f6ead2 center/cover no-repeat;display:flex;align-items:center;justify-content:center;font-size:36px;margin-bottom:3px}
#mgUI .puTile b{font-weight:400;font-size:17.5px;line-height:1.15} #mgUI .puTile small{font-size:12px;line-height:1.25;color:#8d6f58;padding:0 2px}
#mgUI .puTile .bd{position:absolute;top:-9px;right:-5px;background:#ffd34e;color:#5a3522;border:2.5px solid #fffdf7;box-shadow:0 2px 0 var(--ps);border-radius:11px;font-size:11.5px;padding:1px 6px}
#mgUI .puBtn{font:inherit;display:flex;align-items:center;justify-content:center;gap:8px;border:2.5px solid var(--pl);border-radius:18px;color:var(--pk);font-size:21px;padding:9px 16px;min-height:52px;cursor:pointer;box-shadow:0 4px 0 var(--ps);background:#fffefa;transition:transform .08s}
#mgUI .puBtn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--ps)}
#mgUI .puBtn.pk,#mgUI .puBtn.mt{border-color:#d9781f;background:linear-gradient(#ffc257,#f7932f);color:#fff;text-shadow:0 2px 0 rgba(150,70,0,.45);box-shadow:inset 0 3px 0 rgba(255,255,255,.4),0 5px 0 #c4660f;min-height:62px} #mgUI .puBtn.pk:active,#mgUI .puBtn.mt:active{box-shadow:inset 0 3px 0 rgba(255,255,255,.3),0 1px 0 #c4660f}
#mgUI .puTwo{display:grid;grid-template-columns:1fr 1fr;gap:9px} #mgUI .puTwo .puBtn{padding:7px 8px;gap:6px;align-self:stretch;height:auto;margin:0} #mgUI .puBtn .pp{width:42px;height:42px;flex:none;background:center/contain no-repeat} #mgUI .puBtn.pk.sec{border-color:rgba(40,30,70,.28);background:linear-gradient(rgba(255,255,255,.24),rgba(255,255,255,0)),var(--aw);text-shadow:0 2px 0 rgba(40,30,70,.35);box-shadow:inset 0 3px 0 rgba(255,255,255,.35),0 5px 0 rgba(60,40,70,.42)}
#mgUI .puBtn.two span{display:flex;flex-direction:column;align-items:flex-start;line-height:1.15;text-align:left} #mgUI .puBtn.two b{font-weight:400} #mgUI .puBtn.two small{font-size:13px;opacity:.95} #mgUI .puBtn.sm{font-size:16px;min-height:42px;padding:6px 14px;border-radius:14px}
#mgUI .puBar .out{height:44px;min-height:44px;border:3px solid #3b2433;border-radius:999px;background:#fffdf7;color:#3b2433;box-shadow:0 3px 0 #3b2433;padding:0 15px 0 10px;font-size:16px;gap:5px} #mgUI .puBar .out svg{width:17px;height:17px} #mgUI .puBar .out:active{box-shadow:0 1px 0 #3b2433}
#mgUI .puSeg{display:flex;gap:6px;justify-content:center} #mgUI .puSeg button{flex:1 1 0;min-width:0;font:inherit;border:2.5px solid var(--pl);background:#fffefa;color:#7a5a44;border-radius:14px;padding:5px 2px;min-height:44px;font-size:14px;line-height:1.15;cursor:pointer;white-space:nowrap} #mgUI .puSeg button.on{background:var(--aw);color:#fff;border-color:var(--aw);box-shadow:0 3px 0 var(--ps);text-shadow:0 1px 0 rgba(40,20,20,.3)}
#mgUI .puExtra{width:100%}
/* 넘칠 때만: 부제 → 기록 칩 → 작은 글 차례로 줄임(.puTight) · 그래도 넘치면 끌어 내리기(.puScroll) */
#mgUI .puM.puTight .puTtl p{display:none} #mgUI .puM.puTight .stats{display:none} #mgUI .puM.puTight .puTtl h2{font-size:26px;padding:7px 22px 8px} #mgUI .puM.puTight .puTile small{display:none} #mgUI .puM.puTight .puTile{min-height:84px} #mgUI .puM.puTight .puTile .pic{width:48px;height:48px} #mgUI .puM.puTight .puHero{min-height:64px} #mgUI .puM.puTight .puPanel{gap:8px;padding-top:36px;padding-bottom:calc(10px + env(safe-area-inset-bottom))} #mgUI .puM.puTight .puBtn.pk{min-height:54px}
#mgUI .puM.puScroll{overflow-y:auto;-webkit-overflow-scrolling:touch}
@media (min-width:700px) and (min-height:700px){
  #mgUI .puM{padding-bottom:calc(26px + env(safe-area-inset-bottom))} #mgUI .puBar .out{height:52px;font-size:19px;padding:0 20px 0 14px} #mgUI .puCoin{height:48px;font-size:18px} #mgUI .puM .puTtl{margin-top:-22px} #mgUI .puM .puTtl h2{font-size:50px;min-width:330px;padding:15px 38px 17px;border-width:8px} #mgUI .puM .puTtl p{font-size:19px;padding:18px 24px 9px} #mgUI .puM .puTtl::before{left:calc(50% - 130px)} #mgUI .puM .puTtl::after{right:calc(50% - 130px)}
  #mgUI .puPanel{width:min(680px,calc(100% - 56px));border-bottom:2.5px solid var(--pl);border-radius:28px;padding:48px 22px 22px;gap:15px;box-shadow:0 16px 40px rgba(60,30,20,.28)} #mgUI .puTile{min-height:158px;border-radius:24px} #mgUI .puTile .pic{width:96px;height:96px;font-size:52px;border-radius:24px} #mgUI .puTile b{font-size:23px} #mgUI .puTile small{font-size:15px} #mgUI .puTile .bd{font-size:15px;padding:2px 9px} #mgUI .puBtn.pk{min-height:80px;font-size:32px!important} #mgUI .puTwo .puBtn.pk{font-size:29px!important} #mgUI .puBtn .pp{width:62px;height:62px} #mgUI .puBtn.two small{font-size:17px} #mgUI .puM .frLed{width:100%!important;max-width:none!important;box-sizing:border-box} #mgUI .puM .puSeg button .dwSg{font-size:14.5px} #mgUI .puM .puSeg button{min-height:58px;font-size:20px} #mgUI .puChip{min-height:40px;font-size:17px;padding:3px 15px 3px 8px} #mgUI .puChip b{font-size:20px} }
@media (orientation:landscape) and (max-height:620px){
  #mgUI .puM{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,46%);grid-template-rows:auto auto minmax(0,1fr);padding:calc(6px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 0 0;column-gap:6px}
  #mgUI .puBar{grid-column:1;grid-row:1;padding-right:0} #mgUI .puM .puTtl{grid-column:2;grid-row:1;margin-top:-6px;padding-top:8px} #mgUI .puM .puTtl h2{font-size:23px;padding:5px 20px 6px;min-width:180px;border-width:5px} #mgUI .puM .puTtl p{display:none} #mgUI .puM .stats{display:none} #mgUI .puHero{grid-column:1;grid-row:2 / span 2;min-height:0;height:100%} #mgUI .puHero img{max-height:70vh}
  #mgUI .puPanel{grid-column:2;grid-row:2 / span 2;align-self:end;width:100%;padding:33px 10px calc(9px + env(safe-area-inset-bottom));gap:7px} #mgUI .puTile{min-height:76px;padding:4px 2px 5px} #mgUI .puTile .pic{width:44px;height:44px;font-size:26px;border-radius:12px} #mgUI .puTile b{font-size:15px} #mgUI .puTile small{display:none} #mgUI .puBtn.pk{min-height:48px;font-size:19px!important} #mgUI .puBtn.two small{display:none} #mgUI .puSeg button{min-height:38px;font-size:13px} }
/* 결과 */
#mgUI .puR{position:absolute;inset:0;z-index:40;display:flex;align-items:center;justify-content:center;pointer-events:auto;background:rgba(58,36,30,.5);padding:calc(30px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom));animation:puFade .3s}
@keyframes puFade{from{opacity:0}}
#mgUI .puR .rays{position:absolute;top:50%;left:50%;width:640px;height:640px;margin:-430px 0 0 -320px;background:repeating-conic-gradient(rgba(255,226,130,.36) 0 12deg,transparent 12deg 24deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000 25%,transparent 68%);mask:radial-gradient(circle,#000 25%,transparent 68%);animation:puSpin 18s linear infinite;pointer-events:none}
@keyframes puSpin{to{transform:rotate(360deg)}}
#mgUI .puR .box{position:relative;box-sizing:border-box;width:min(100%,420px);background:var(--pp);border:2.5px solid var(--pl);border-radius:26px;box-shadow:0 7px 0 rgba(90,55,30,.35),0 18px 44px rgba(60,30,20,.35);padding:56px 14px 14px;text-align:center;margin-top:96px;animation:puPop .45s cubic-bezier(.3,1.6,.6,1)}
@keyframes puPop{from{transform:scale(.6);opacity:0}}
#mgUI .puR .stars{position:absolute;left:0;right:0;top:-104px;display:flex;justify-content:center;align-items:flex-end;gap:0}
#mgUI .puR .stars .puI{filter:drop-shadow(0 5px 0 rgba(120,70,20,.55));animation:puStar .5s backwards} #mgUI .puR .stars .puI:nth-child(2){margin-bottom:16px;animation-delay:.15s} #mgUI .puR .stars .puI:nth-child(3){animation-delay:.3s}
#mgUI .puR .stars .puI.off{filter:grayscale(1) brightness(1.15) opacity(.75) drop-shadow(0 5px 0 rgba(90,70,60,.5))}
@keyframes puStar{from{transform:scale(0) rotate(-90deg)}}
#mgUI .puR .who{position:absolute;left:-8px;top:-150px;width:110px;transform:rotate(-8deg);filter:drop-shadow(0 5px 0 rgba(0,0,0,.22))}
#mgUI .puR .rib{position:absolute;top:-28px;left:50%;transform:translateX(-50%);border:5px solid #a9683c;border-radius:15px;padding:5px 24px;font-size:29px;color:#5a3522;white-space:nowrap;box-shadow:0 5px 0 #7d4a28;background:repeating-linear-gradient(#fff6e0 0 17px,#f8ebcc 17px 19px)}
#mgUI .puR .sub{font-size:16px;color:#7a5a44;margin:2px 0 10px;line-height:1.35}
#mgUI .puR .rw{display:flex;justify-content:center;gap:8px;margin-bottom:12px;flex-wrap:wrap}
#mgUI .puR .rw .it{width:92px;box-sizing:border-box;background:#fffefa;border:2.5px solid var(--pl);border-radius:17px;padding:6px 4px 8px;box-shadow:0 4px 0 var(--ps);position:relative}
#mgUI .puR .rw .it .e{font-size:32px;line-height:40px;display:block} #mgUI .puR .rw .it b{display:block;font-family:var(--en),var(--kr);font-weight:900;font-size:21px} #mgUI .puR .rw .it small{font-size:12.5px;color:#8d6f58}
#mgUI .puR .rw .it .nw{position:absolute;top:-10px;right:-6px;background:#ff6f8f;color:#fff;border:2.5px solid #fffdf7;border-radius:10px;font-size:12px;padding:1px 6px;transform:rotate(8deg)}
#mgUI .puR .extra{margin:-4px 0 10px;font-size:14.5px}
#mgUI .puRank{display:flex;flex-direction:column;gap:3px;text-align:left} #mgUI .puRank div{display:flex;justify-content:space-between;background:#f7ecd6;border-radius:10px;padding:4px 10px} #mgUI .puRank div.me{background:#ffe39a} #mgUI .puRank b{font-family:var(--en);font-weight:900}
#mgUI .puR .prog{text-align:left;font-size:14.5px;color:#7a5a44;margin:0 4px 12px} #mgUI .puR .prog .b{height:16px;border:2px solid var(--pl);border-radius:10px;background:#f5ead6;overflow:hidden;margin-top:4px} #mgUI .puR .prog .b i{display:block;height:100%;background:repeating-linear-gradient(-45deg,#ffc22e 0 10px,#ffd76b 10px 20px)}
#mgUI .puR .bt{display:grid;grid-template-columns:1fr 1fr;gap:8px} #mgUI .puR .bt .big{grid-column:1/-1;font-size:25px;padding:10px} #mgUI .puR .bt .puBtn:not(.big){font-size:18px}
@media (max-height:640px){ #mgUI .puR .box{margin-top:60px;padding-top:46px} #mgUI .puR .stars{top:-78px} #mgUI .puR .stars .puI{transform:scale(.75)} #mgUI .puR .who{display:none} }
/* (v741) 375×667 물총 아레나 결과(6명 순위)에서 「☰ 메뉴 · 🏝 섬으로」가 반쯤 화면 밖 → 넘칠 때만 줄임 · 그래도 넘치면 위부터 끌어 내리기 */
#mgUI .puR.puTight .box{margin-top:60px;padding-top:46px} #mgUI .puR.puTight .stars{top:-78px} #mgUI .puR.puTight .stars .puI{transform:scale(.75)} #mgUI .puR.puTight .who{display:none}
#mgUI .puR.puTight .rw .it{padding:3px 4px 5px} #mgUI .puR.puTight .rw .it .e{font-size:26px;line-height:30px} #mgUI .puR.puTight .puRank div{padding:2px 10px} #mgUI .puR.puTight .bt .big{font-size:22px;padding:8px;min-height:54px} #mgUI .puR.puTight .sub{margin-bottom:6px}
#mgUI .puR.puScroll{align-items:flex-start;overflow-y:auto}
@media (orientation:landscape) and (max-height:620px){
  #mgUI .puR{align-items:flex-start;padding-top:calc(8px + env(safe-area-inset-top));overflow:auto} #mgUI .puR .box{margin-top:42px;padding:40px 12px 10px;width:min(100%,560px)} #mgUI .puR .stars{top:-66px} #mgUI .puR .stars .puI{transform:scale(.62)} #mgUI .puR .who{display:none} #mgUI .puR .rib{font-size:23px;top:-22px}
  #mgUI .puR .rw .it{width:84px;padding:3px} #mgUI .puR .rw .it .e{font-size:24px;line-height:28px} #mgUI .puR .rw .it b{font-size:17px} #mgUI .puR .prog{display:none} #mgUI .puR .sub{margin-bottom:6px} #mgUI .puR .bt{grid-template-columns:2fr 1fr 1fr} #mgUI .puR .bt .big{grid-column:auto;font-size:21px;padding:6px;min-height:48px} #mgUI .puR .extra{margin:-2px 0 6px} #mgUI .puR .puRank div:nth-child(n+4):not(.me){display:none} #mgUI .puR .puRank div{padding:2px 10px} #mgUI .puR .rw{margin-bottom:8px}
}
@media (min-width:700px) and (min-height:900px), (min-width:1000px) and (min-height:700px){ #mgUI .puR .box{zoom:1.3} }
@media (min-width:1000px) and (min-height:700px) and (max-height:899px){ #mgUI .puR .box{zoom:1.08} }
/* ═ A 섬 스티커 (게임 중) ═ */
#mgUI .paPill{--paper:#FFF6E3;--cocoa:#4A2E1F;display:flex;align-items:center;gap:8px;background:var(--paper);color:var(--cocoa);border:3px solid var(--cocoa);border-radius:999px;box-shadow:0 0 0 3px #fff,0 5px 0 3px rgba(74,46,31,.35);font-family:var(--kr)}
#mgUI .paBtn{--cocoa:#4A2E1F;font:inherit;font-family:var(--kr);display:flex;align-items:center;justify-content:center;gap:6px;border:3px solid var(--cocoa);border-radius:16px;background:#fff;color:var(--cocoa);box-shadow:inset 0 -5px 0 rgba(0,0,0,.08),0 4px 0 var(--cocoa);cursor:pointer}
#mgUI .paBtn:active{transform:translateY(3px);box-shadow:0 1px 0 var(--cocoa)}
#mgUI .paBan{--cocoa:#4A2E1F;position:absolute;left:50%;transform:translateX(-50%) rotate(-3deg);background:#FF5A4E;color:#fff;border:3px solid var(--cocoa);padding:4px 22px;font-size:23px;border-radius:12px;box-shadow:0 4px 0 var(--cocoa);white-space:nowrap;font-family:var(--kr);pointer-events:none;text-shadow:0 2px 0 rgba(0,0,0,.2);z-index:2}
#mgUI .paBan::before,#mgUI .paBan::after{content:"";position:absolute;top:9px;width:18px;height:26px;background:#d9443a;border:3px solid var(--cocoa);z-index:-1}
#mgUI .paBan::before{left:-16px;border-right:0} #mgUI .paBan::after{right:-16px;border-left:0}
#mgUI .paBan.g{background:#3CC46B} #mgUI .paBan.g::before,#mgUI .paBan.g::after{background:#2a9a52} #mgUI .paBan.y{background:#FFC53D;color:#4A2E1F;text-shadow:none} #mgUI .paBan.y::before,#mgUI .paBan.y::after{background:#e0a21c}
#mgUI .paBan.pop{animation:paBan .4s cubic-bezier(.3,1.6,.6,1)} @keyframes paBan{from{transform:translateX(-50%) rotate(-3deg) scale(.4)}}
/* 카운트다운 */
#mgUI .puCnt{position:absolute;inset:0;z-index:30;display:flex;align-items:center;justify-content:center;pointer-events:none}
#mgUI .puCnt b{font-family:var(--kr);font-weight:400;font-size:120px;color:#ffd860;-webkit-text-stroke:12px #5a3522;paint-order:stroke fill;filter:drop-shadow(0 7px 0 #5a3522);animation:puCnt .7s cubic-bezier(.3,1.6,.6,1) both}
#mgUI .puCnt b.go{font-size:92px;color:#2FD49A}
@keyframes puCnt{0%{transform:scale(2.2);opacity:0}30%{transform:scale(1);opacity:1}80%{opacity:1}100%{transform:scale(.8);opacity:0}}
/* (v659) 사용자: 「UI 퀄리티도 올리고」 → 화면이 살아 있게: 캐릭터 둥실 · 무대 빛 · 장식 떠다님 · 제목/판 등장 · 큰 단추 반짝 · 보상 칸 차례로 · 숫자 올라감 · 꽃가루 · 그린 코인 */
#mgUI .puSv{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.22em}
#mgUI .puR .rw .it .e .puSv{width:38px;height:38px;vertical-align:middle}
#mgUI .puBtn.pk{position:relative;overflow:hidden}
#mgUI .puR .cf{position:absolute;top:-24px;width:10px;height:16px;border-radius:3px;pointer-events:none;z-index:1;animation:puCf linear forwards} @keyframes puCf{to{transform:translateY(112vh) rotate(700deg)}}
@media (prefers-reduced-motion:no-preference){
#mgUI .puM .puHero img{animation:puBob 2.4s ease-in-out infinite;transform-origin:50% 100%} @keyframes puBob{50%{transform:translateY(-7px) rotate(1.4deg) scale(1.015)}}
#mgUI .puBtn.pk::after{content:"";position:absolute;top:0;bottom:0;width:50px;left:-70px;background:linear-gradient(100deg,transparent,rgba(255,255,255,.5),transparent);animation:puShine 2.8s infinite;pointer-events:none} @keyframes puShine{0%,58%{left:-70px}100%{left:calc(100% + 20px)}}
#mgUI .puM.puIn .puTtl{animation:puDrop .7s cubic-bezier(.3,1.5,.5,1) backwards .08s;transform-origin:50% -60px} @keyframes puDrop{0%{transform:translateY(-190px)}60%{transform:rotate(2.4deg)}80%{transform:rotate(-1.2deg)}}
#mgUI .puM.puIn .puPanel{animation:puUp .5s cubic-bezier(.3,1.2,.6,1) backwards .12s} @keyframes puUp{from{transform:translateY(110%)}}
#mgUI .puM.puIn .stats .puChip{animation:puChp .35s cubic-bezier(.3,1.5,.6,1) backwards .5s} #mgUI .puM.puIn .stats .puChip:nth-child(2){animation-delay:.58s} #mgUI .puM.puIn .stats .puChip:nth-child(3){animation-delay:.66s} @keyframes puChp{from{transform:scale(0)}}
#mgUI .puR .rw .it{animation:puPop .4s cubic-bezier(.3,1.6,.6,1) backwards .35s} #mgUI .puR .rw .it:nth-child(2){animation-delay:.5s} #mgUI .puR .rw .it:nth-child(3){animation-delay:.65s} #mgUI .puR .rw .it:nth-child(4){animation-delay:.8s}
#mgUI .puR .rib{animation:puRib .55s cubic-bezier(.3,1.7,.5,1) backwards .15s} @keyframes puRib{from{transform:translateX(-50%) scale(.3) rotate(-14deg);opacity:0}}
#mgUI .puR .who{animation:puWho 1s ease-in-out infinite alternate} @keyframes puWho{to{transform:rotate(-3deg) translateY(-8px)}}
#mgUI .puR .prog .b i{animation:puBar .8s ease-out backwards .7s} @keyframes puBar{from{width:0}}
#mgUI .puR .bt .again{animation:puPulse 1.5s ease-in-out infinite 1.2s} @keyframes puPulse{50%{scale:1.03}}
}
/* ═══ (v777) 게임마다 자기 첫 화면 — 사용자 「게임들 시작화면이 진짜 아쉽더라」 「다른게임들도 한번보자」
   전: 다섯 게임이 같은 나무 간판 + 줄무늬 종이 판 · 패드 가로에서는 무대가 100px 남짓이라 캐릭터가 안 보임
   후: 컬러팡 = 카드 세 장 제목 · 자주색 카드 상자 / 4줄 팡 = 알 제목 · 파란 판 / 과일 = 과일색 제목 · 나무 상자 / 그림 = 크레용 제목 · 스케치북 / 발판 = 불 켜진 칸 제목 · 네온 판
   넓은 가로 화면(높이 620 넘음) = 왼쪽 무대 크게 + 오른쪽 판 */
@font-face{font-family:"HY Juice";src:url("../assets/fonts/hy-juice3.woff2") format("woff2");font-display:swap}
#mgUI .puM.nu{--t:clamp(46px,14.6vw,64px);--jf:"HY Juice",var(--kr)}
#mgUI .puM.nu .puTtl{margin-top:9px;padding-top:0} #mgUI .puM.nu .puTtl::before,#mgUI .puM.nu .puTtl::after{display:none}
#mgUI .puM.nu .puTtl h2{min-width:0;max-width:none;padding:0;border:0;border-radius:0;background:none;box-shadow:none;font-family:var(--jf);font-size:var(--t);line-height:1;color:#fff;display:inline-flex;justify-content:center;align-items:center;gap:.05em} #mgUI .puM.nu .puTtl h2::before,#mgUI .puM.nu .puTtl h2::after{display:none}
#mgUI .puM.nu .puTtl h2 i{font-style:normal;display:grid;place-items:center;position:relative} #mgUI .puM.nu .puTtl h2 i.sp{width:.16em}
#mgUI .puM.nu .puTtl p{margin:9px auto 0;border-radius:999px;padding:6px 16px 7px;font-size:14.5px;background:var(--sub,rgba(40,24,60,.82));text-shadow:none}
#mgUI .puM.nu .puPanel::before{display:none} #mgUI .puM.nu .puPanel{padding-top:20px}
#mgUI .puM.nu.puIn .puTtl{animation:none} #mgUI .puM.nu.puIn .puTtl h2 i{animation:nuL .5s cubic-bezier(.3,1.7,.5,1) backwards;animation-delay:calc(.1s + var(--i)*.07s)} @keyframes nuL{from{transform:translateY(-90px) rotate(var(--r,0deg)) scale(.5);opacity:0}}
/* 🃏 컬러팡 */
#mgUI .g-card.nu{--aw:#6b2fa0;--sub:rgba(66,24,104,.9)} #mgUI .g-card.nu .puTtl h2{gap:0;padding-top:.06em}
#mgUI .g-card.nu .puTtl h2 i{width:1.16em;height:1.56em;border-radius:.17em;border:.075em solid #fff;background:var(--c);box-shadow:0 .07em 0 rgba(40,14,60,.55),0 .16em .22em rgba(40,14,60,.3);transform:translateY(var(--y,0)) rotate(var(--r));margin:0 -.05em;text-shadow:0 .05em 0 rgba(40,14,60,.35)}
#mgUI .g-card.nu .puTtl h2 i:nth-child(1){--c:#ee3f4b;--r:-10deg;--y:.08em} #mgUI .g-card.nu .puTtl h2 i:nth-child(2){--c:#f7a800;--r:0deg;z-index:1} #mgUI .g-card.nu .puTtl h2 i:nth-child(3){--c:#2f8ff0;--r:10deg;--y:.08em;z-index:2}
#mgUI .g-card.nu .puTtl p{margin-top:.75em}
#mgUI .g-card.nu .puPanel{--pl:#d8c3ea;background:radial-gradient(circle at 50% 0,#8a45c4 0,#5c2490 62%);border-color:#3b1363;box-shadow:inset 0 0 0 5px #5c2490,inset 0 0 0 7px rgba(255,214,102,.75),0 -8px 26px rgba(60,30,20,.24);padding:24px 18px calc(20px + env(safe-area-inset-bottom))}
#mgUI .g-card.nu .puBtn.pk{border:3px solid #fff;border-radius:16px;background:#ffc21f;color:#4a2300;text-shadow:none;box-shadow:0 5px 0 #2d0c50} #mgUI .g-card.nu .puBtn.pk.sec{background:#2f8ff0;color:#fff;border-color:#fff;box-shadow:0 5px 0 #2d0c50;text-shadow:0 2px 0 rgba(10,40,90,.4)}
#mgUI .g-card.nu .puSeg button{border-color:rgba(255,255,255,.4);background:rgba(40,10,70,.45);color:#f1e2ff} #mgUI .g-card.nu .puSeg button.on{background:#fff;color:#5c2490;border-color:#fff;text-shadow:none}
#mgUI .g-card.nu .puTile{border-radius:14px;border-color:#fff;box-shadow:0 5px 0 #2d0c50}
/* 🔴 4줄 팡 */
#mgUI .g-c4.nu{--aw:#2456d8;--sub:rgba(20,48,130,.92)} #mgUI .g-c4.nu .puTtl h2{gap:.06em}
#mgUI .g-c4.nu .puTtl h2 i:not(.sp){width:1.34em;height:1.34em;border-radius:50%;background:radial-gradient(circle at 50% 50%,var(--c) 0 56%,var(--d) 57% 62%,var(--c) 63%);box-shadow:0 .09em 0 var(--d),0 .17em .2em rgba(20,30,80,.32);color:#fff;text-shadow:0 .05em 0 var(--d)} #mgUI .g-c4.nu .puTtl h2 i{--c:#f0414f;--d:#a81d33} #mgUI .g-c4.nu .puTtl h2 i:nth-child(2),#mgUI .g-c4.nu .puTtl h2 i:nth-child(5){--c:#ffc21f;--d:#c07a00}
#mgUI .g-c4.nu .puTtl h2 i.sp{display:none} #mgUI .g-c4.nu .puTtl p{margin-top:.8em}
#mgUI .g-c4.nu .puPanel{--pl:#bcd0ff;background:linear-gradient(#3b74f5,#2456d8);border-color:#163a9e;box-shadow:inset 0 5px 0 rgba(255,255,255,.28),0 -8px 26px rgba(20,30,80,.26);padding-top:58px}
#mgUI .g-c4.nu .c4H{position:absolute;left:18px;right:18px;top:15px;display:flex;justify-content:space-between;pointer-events:none} #mgUI .g-c4.nu .c4H i{width:26px;height:26px;border-radius:50%;background:#dfe9ff;box-shadow:0 0 0 3px #163a9e,inset 0 3px 0 rgba(20,40,110,.22)} #mgUI .g-c4.nu .c4H i.r{background:#f0414f} #mgUI .g-c4.nu .c4H i.y{background:#ffc21f}
#mgUI .g-c4.nu .puTile{border-color:#163a9e;box-shadow:0 5px 0 #163a9e} #mgUI .g-c4.nu .puTile .pic{border-radius:50%;box-shadow:0 0 0 4px #fff,0 0 0 7px #f0414f} #mgUI .g-c4.nu .puTile:nth-child(even) .pic{box-shadow:0 0 0 4px #fff,0 0 0 7px #ffb400} #mgUI .g-c4.nu .puTile{gap:5px;padding-top:11px}
#mgUI .g-c4.nu .puBtn.pk{border:3px solid #fff;background:#f0414f;box-shadow:0 5px 0 #163a9e;text-shadow:0 2px 0 rgba(110,10,30,.45)}
/* 🍉 과일 합치기 */
#mgUI .g-fruit.nu{--aw:#d9383f;--sub:rgba(120,34,40,.92)}
#mgUI .g-fruit.nu .puTtl h2 i:not(.sp){color:var(--c);-webkit-text-stroke:.2em #fff;paint-order:stroke fill;filter:drop-shadow(0 .06em 0 rgba(120,60,20,.5));transform:rotate(var(--r))} #mgUI .g-fruit.nu .puTtl h2 i:nth-child(1){--c:#e8283c;--r:-4deg} #mgUI .g-fruit.nu .puTtl h2 i:nth-child(2){--c:#f57c00;--r:3deg} #mgUI .g-fruit.nu .puTtl h2 i:nth-child(4){--c:#e0a100;--r:-3deg} #mgUI .g-fruit.nu .puTtl h2 i:nth-child(5){--c:#2f9e44;--r:3deg} #mgUI .g-fruit.nu .puTtl h2 i:nth-child(6){--c:#7b3fc4;--r:-3deg}
#mgUI .g-fruit.nu .puTtl h2 i:nth-child(1)::after{content:"";position:absolute;left:.52em;top:-.24em;width:.34em;height:.2em;border-radius:0 100% 0 100%;background:#46b04c;box-shadow:inset 0 -.04em 0 #2f8a38;transform:rotate(-14deg)}
#mgUI .g-fruit.nu .puPanel{--pl:#8a5a30;background:repeating-linear-gradient(#c98e55 0 56px,#8a5a30 56px 59px,#d49a60 59px 115px,#8a5a30 115px 118px);border:4px solid #7a4c26;border-bottom:0;box-shadow:inset 0 4px 0 rgba(255,235,200,.4),0 -8px 26px rgba(60,30,20,.26);padding:22px 18px calc(20px + env(safe-area-inset-bottom))}
#mgUI .g-fruit.nu .puPanel::after{content:"";position:absolute;inset:9px;pointer-events:none;background:radial-gradient(circle,#5e3a1c 0 3.5px,transparent 4px) 0 0/8px 8px no-repeat,radial-gradient(circle,#5e3a1c 0 3.5px,transparent 4px) 100% 0/8px 8px no-repeat}
#mgUI .g-fruit.nu .puBtn.pk{border:3px solid #fff;background:#35a94a;box-shadow:0 6px 0 #1c6b2c;text-shadow:0 2px 0 rgba(10,70,20,.5)}
/* 🎨 그림 맞히기 */
#mgUI .g-draw.nu{--aw:#14806f;--sub:rgba(12,82,72,.92)}
#mgUI .g-draw.nu .puTtl h2 i:not(.sp){color:var(--c);-webkit-text-stroke:.18em #fff;paint-order:stroke fill;filter:drop-shadow(0 .05em 0 rgba(20,60,60,.35));transform:translateY(var(--y,0)) rotate(var(--r))} #mgUI .g-draw.nu .puTtl h2 i:nth-child(1){--c:#e8384c;--r:-6deg} #mgUI .g-draw.nu .puTtl h2 i:nth-child(2){--c:#1f7fe0;--r:4deg;--y:.05em} #mgUI .g-draw.nu .puTtl h2 i:nth-child(4){--c:#f08a00;--r:-5deg} #mgUI .g-draw.nu .puTtl h2 i:nth-child(5){--c:#1c9a5b;--r:5deg;--y:.05em} #mgUI .g-draw.nu .puTtl h2 i:nth-child(6){--c:#8a3fd0;--r:-4deg}
#mgUI .g-draw.nu .puTtl h2{padding-bottom:.2em;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 16' preserveAspectRatio='none'%3E%3Cpath d='M4 9 Q22 1 40 9 T76 9 T112 9 T148 9 T184 9 T220 9 T256 9 T296 8' fill='none' stroke='%23ff9d2e' stroke-width='6' stroke-linecap='round'/%3E%3C/svg%3E") 50% 100%/86% .22em no-repeat}
#mgUI .g-draw.nu .puPanel{--pl:#b9c9d6;background:linear-gradient(90deg,transparent 0 31px,rgba(240,90,110,.32) 31px 33px,transparent 33px),repeating-linear-gradient(#fffef9 0 33px,#d7e8f2 33px 34.5px);border-color:#a9bccb;padding-top:50px;border-radius:14px 14px 0 0}
#mgUI .g-draw.nu .puPanel::after{content:"";position:absolute;left:12px;right:12px;top:-13px;height:44px;pointer-events:none;background:linear-gradient(#8b98a5,#dfe6ec 45%,#7d8a97) 9px 0/7px 32px repeat-x;background:radial-gradient(circle at 13px 33px,#51606d 0 6px,transparent 6.5px) 0 0/26px 44px repeat-x,linear-gradient(90deg,transparent 0 10px,#6d7b88 10px 11.5px,#eef3f7 11.5px 14.5px,#6d7b88 14.5px 16px,transparent 16px) 0 0/26px 33px repeat-x}
#mgUI .g-draw.nu .puBtn.pk{border:3px solid #fff;background:#f2542d;box-shadow:0 5px 0 #a8300f;text-shadow:0 2px 0 rgba(120,30,0,.45)} #mgUI .g-draw.nu .puTile{border-color:#c3d2dd;box-shadow:0 4px 0 rgba(60,90,110,.25)} #mgUI .g-draw.nu .puTile::before{content:"";position:absolute;top:-9px;left:50%;width:46px;height:17px;margin-left:-23px;background:rgba(255,206,90,.88);transform:rotate(-3deg)} #mgUI .g-draw.nu .puTile:nth-child(2)::before{background:rgba(120,205,190,.88);transform:rotate(2deg)} #mgUI .g-draw.nu .puTile:nth-child(3)::before{background:rgba(255,160,185,.88)}
/* 🟦 발판 게임 */
#mgUI .g-grid.nu{--aw:#2f6bff;--sub:rgba(8,12,44,.86)}
#mgUI .g-grid.nu .puTtl h2{gap:.08em} #mgUI .g-grid.nu .puTtl h2 i:not(.sp){width:1.28em;height:1.28em;border-radius:.2em;background:linear-gradient(rgba(255,255,255,.36),rgba(255,255,255,0) 42%),var(--c);border:.05em solid rgba(255,255,255,.75);box-shadow:0 .1em 0 var(--d),0 0 .42em var(--c);text-shadow:0 .05em 0 var(--d)}
#mgUI .g-grid.nu .puTtl h2 i:nth-child(1){--c:#1f7bff;--d:#0c3b96} #mgUI .g-grid.nu .puTtl h2 i:nth-child(2){--c:#14b85a;--d:#0a6231} #mgUI .g-grid.nu .puTtl h2 i:nth-child(4){--c:#ff3358;--d:#98122d} #mgUI .g-grid.nu .puTtl h2 i:nth-child(5){--c:#f2a500;--d:#8f5a00} #mgUI .g-grid.nu .puTtl p{margin-top:.95em}
#mgUI .g-grid.nu .puPanel{--pl:#4b59c8;--ps:rgba(0,0,0,.45);--pk:#fff;color:#fff;background:linear-gradient(rgba(27,32,92,.97),rgba(13,16,52,.98));border:3px solid #35d6ff;border-bottom:0;box-shadow:0 0 22px rgba(53,214,255,.5),inset 0 0 0 4px rgba(255,92,200,.32)}
#mgUI .g-grid.nu .puTile,#mgUI .g-grid.nu .puSeg button{background:#232a72;color:#fff;border-color:#5b6be0} #mgUI .g-grid.nu .puTile small{color:#c2ccff} #mgUI .g-grid.nu .puSeg button.on{background:#1f7bff;border-color:#bfe0ff;box-shadow:0 0 12px rgba(80,160,255,.8)} #mgUI .g-grid.nu .puBtn.pk{border:3px solid #d5ffe6;background:#12b35a;box-shadow:0 5px 0 #075f2d,0 0 18px rgba(40,230,130,.5);text-shadow:0 2px 0 rgba(0,60,25,.6)}
#mgUI .g-grid.nu .puChip{background:#1b205c;border-color:#5b6be0;color:#d5dcff} #mgUI .g-grid.nu .puChip b{color:#fff}
/* 패드 세로 */
@media (min-width:700px) and (min-height:900px){ #mgUI .puM.nu{--t:92px} #mgUI .puM.nu .puTtl{margin-top:2px} #mgUI .puM.nu .puTtl h2{font-size:var(--t);min-width:0;padding:0;border:0} #mgUI .g-draw.nu .puTtl h2{padding-bottom:.2em} #mgUI .puM.nu .puTtl p{font-size:19px;padding:9px 24px 10px} #mgUI .puM.nu .puPanel{padding-left:26px;padding-right:26px} #mgUI .g-fruit.nu .puPanel{border-bottom:4px solid #7a4c26} #mgUI .g-grid.nu .puPanel{border-bottom:3px solid #35d6ff} #mgUI .g-card.nu .puPanel,#mgUI .g-c4.nu .puPanel{border-bottom:2.5px solid #3b1363} #mgUI .g-c4.nu .puPanel{border-bottom-color:#163a9e;padding-top:66px} #mgUI .g-draw.nu .puPanel{border-radius:16px;padding-top:62px} #mgUI .g-c4.nu .puTile .pic,#mgUI .g-card.nu .puTile .pic{width:88px;height:88px} }
/* 넓은 가로 = 왼쪽 무대 크게 · 오른쪽 판 */
@media (orientation:landscape) and (min-height:621px){
  #mgUI .puM.nu{--t:clamp(56px,7.4vw,92px);display:grid;grid-template-columns:minmax(0,1.22fr) minmax(390px,1fr);grid-template-rows:auto auto minmax(0,1fr) auto;column-gap:14px;padding:calc(8px + env(safe-area-inset-top)) max(22px,env(safe-area-inset-right)) 20px 0}
  #mgUI .puM.nu .puBar{grid-column:1 / -1;grid-row:1} #mgUI .puM.nu .puTtl{grid-column:1;grid-row:2;margin-top:14px} #mgUI .puM.nu .puTtl p{font-size:18px;padding:8px 22px 9px}
  #mgUI .puM.nu .puHero{grid-column:1;grid-row:3;min-height:0;align-self:stretch;justify-self:stretch;height:auto} #mgUI .puM.nu .stats{grid-column:1;grid-row:4;margin:0 0 4px;align-self:end} #mgUI .puM.nu .stats .puChip{min-height:40px;font-size:16.5px;padding:3px 15px 3px 8px} #mgUI .puM.nu .stats .puChip b{font-size:20px}
  #mgUI .puM.nu .puPanel{grid-column:2;grid-row:2 / span 3;align-self:center;width:100%;max-width:600px;justify-self:center;border-radius:26px;gap:16px;padding-left:24px;padding-right:24px;padding-bottom:26px}
  #mgUI .g-card.nu .puPanel{border-bottom:2.5px solid #3b1363;padding-top:28px} #mgUI .g-c4.nu .puPanel{border-bottom:2.5px solid #163a9e;padding-top:64px} #mgUI .g-fruit.nu .puPanel{border-bottom:4px solid #7a4c26} #mgUI .g-draw.nu .puPanel{border-bottom:2.5px solid #a9bccb;border-radius:16px;padding-top:58px} #mgUI .g-grid.nu .puPanel{border-bottom:3px solid #35d6ff}
  #mgUI .puM.nu .puTiles{gap:14px} #mgUI .puM.nu .puTile{min-height:148px;border-radius:20px} #mgUI .puM.nu .puTile .pic{width:84px;height:84px} #mgUI .puM.nu .puTile b{font-size:21px} #mgUI .puM.nu .puTile small{font-size:14.5px} #mgUI .puM.nu .puBtn.pk{min-height:78px;font-size:29px!important} #mgUI .puM.nu .puTwo .puBtn.pk{font-size:clamp(19px,2.1vw,25px)!important;padding:7px 6px;white-space:nowrap} #mgUI .puM.nu .puBtn.two small{font-size:15.5px} #mgUI .puM.nu .puSeg button{min-height:54px;font-size:18.5px} #mgUI .puM.nu .puTwo{gap:14px}
  #mgUI .puM.nu .puTiles[style*="--n:4"]{grid-template-columns:1fr 1fr} #mgUI .puM.nu .puTiles[style*="--n:4"] .puTile{min-height:136px} #mgUI .puM.nu .puTiles[style*="--n:4"] .puTile .pic{width:74px;height:74px}
  #mgUI .puM.nu .frLed{width:100%!important;max-width:none!important;box-sizing:border-box} }
/* 낮은 가로(휴대폰) */
@media (orientation:landscape) and (max-height:620px){ #mgUI .puM.nu{--t:32px} #mgUI .puM.nu .puTtl{margin-top:0;padding-top:2px} #mgUI .puM.nu .puTtl h2{font-size:var(--t);padding:0;min-width:0;border:0} #mgUI .puM.nu .puPanel{padding:14px 12px calc(9px + env(safe-area-inset-bottom))} #mgUI .g-c4.nu .puPanel{padding-top:12px} #mgUI .g-c4.nu .c4H{display:none} #mgUI .g-draw.nu .puPanel{padding-top:34px} #mgUI .g-draw.nu .puTile::before{display:none} #mgUI .g-c4.nu .puTile{gap:3px;padding-top:7px} }
#mgUI .puM.nu.puTight{--t:40px} #mgUI .puM.nu.puTight .puTtl h2{font-size:var(--t);padding:0} #mgUI .puM.nu.puTight .puPanel{padding-top:16px} #mgUI .g-c4.nu.puTight .puPanel{padding-top:14px} #mgUI .g-c4.nu.puTight .c4H{display:none} #mgUI .g-draw.nu.puTight .puPanel{padding-top:38px}
@media (prefers-reduced-motion:reduce){ #mgUI .puM.nu.puIn .puTtl h2 i{animation:none} }
`; document.head.appendChild(s); }

/* ── 첫 화면 ── o={g:게임 이름표, title, sub, av, stats:[[icon|emoji, num, label]], tiles:[{k, pic|emoji, nm, sub, bd}], n, primary:{k,label,ic,sub}, seg:{items:[[k,label]], on, pick}, pay, more:html, onPick, onOut, cls, st:무대에 줄 것}
   (v757) 무대 = mg-stage.js(MST) · 못 만들면(또는 ?mst=0) 하늘색 바탕 + 내 캐릭터 그림 */
const NU=["card","c4","fruit","draw","grid"];   /* (v777) 자기 첫 화면이 있는 게임 */
function pbtn(p, sec){ return '<button class="puBtn pk'+(sec?' sec':'')+(p.sub?' two':'')+'" data-m="'+esc(p.k)+'" style="font-size:'+(p.fs||24)+'px">'+(p.pic?'<i class="pp" style="background-image:url('+p.pic+')"></i>':p.ic?ic(p.ic,36):'')+(p.sub?'<span><b>'+esc(p.label)+'</b><small>'+esc(p.sub)+'</small></span>':esc(p.label))+'</button>'; }
const BACK='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M13 3 6 10l7 7" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const payTx=n=>'<span class="puCoin">'+SV.coin+(n>0?'오늘 <b>'+n+'</b>판':'오늘 상 끝')+'</span>';
let FIT=null, FITON=0;
const onRe=()=>{ if(!FITON){ FITON=1; addEventListener("resize", ()=>setTimeout(()=>{ try{ FIT && FIT(); }catch(_){} }, 120)); } };
/* 무대가 보일 자리 = 간판 아래 ~ 종이 판 위 */
function stBox(el){ const h=el.querySelector(".puHero"); if(!h || !window.MST || !MST.cur) return; const r=h.getBoundingClientRect(), s=el.querySelector(".stats"), q=s&&s.offsetHeight?s.offsetHeight:0; MST.cur.setBox({x:r.left, y:r.top-6, w:Math.max(60,r.width), h:Math.max(60,r.height+q*.6)}); }
function menu(host, o){ css(); const ui=document.getElementById("mgUI"), g=o.g||(window.MG&&MG.k)||"bowl"; let el=host.querySelector(".puM"); if(!el){ el=document.createElement("div"); el.className="puM puIn"; host.appendChild(el); setTimeout(()=>el.classList.remove("puIn"), 1300); } el.classList.add("g-"+g); if(o.cls) el.classList.add(o.cls); const nu=NU.includes(g); el.classList.toggle("nu", nu);
  const S=(window.MST && o.st!==false) ? MST.show(g, Object.assign({av:o.av, low:!!(typeof LOW!=="undefined"&&LOW)}, o.st||{})) : null; if(window.MST && o.st===false){ try{ MST.hide(); }catch(e){} }   /* (v766) st:false = 작은 무대 없이 게임이 그린 화면을 그대로 뒤에 (물총 아레나) */ el.classList.toggle("noSt", !S); if(ui) ui.classList.add("puOn");
  const st=(o.stats||[]).map(([i,n,l])=>'<span class="puChip">'+(ic(i,24)||'<span style="font-size:17px">'+i+'</span>')+'<b>'+esc(n)+'</b>'+esc(l)+'</span>').join("");
  const url=S||o.av===false?"":av(o.av||{}, "wave");
  el.innerHTML='<div class="puBar"><button class="puBtn out" aria-label="섬으로 나가기">'+BACK+'섬으로</button>'+payTx(o.pay)+'</div><div class="puTtl"><h2'+(nu?' aria-label="'+esc(o.title)+'">'+[...o.title].map((c,i)=>'<i aria-hidden="true" style="--i:'+i+'"'+(c===" "?' class="sp"':'')+'>'+esc(c)+'</i>').join(""):'>'+esc(o.title))+'</h2><p>'+esc(o.sub||"")+'</p></div>'+
    '<div class="puHero">'+(url?'<img alt="" src="'+url+'">':'')+'</div>'+(st?'<div class="stats">'+st+'</div>':'')+
    '<div class="puPanel">'+(nu&&g==="c4"?'<span class="c4H" aria-hidden="true">'+"r-y-r-y-r-y".split("").map(c=>'<i class="'+(c==="-"?"":c)+'"></i>').join("")+'</span>':"")+(o.more||"")+(o.primary&&o.primaryTop?(o.second?'<div class="puTwo">'+pbtn(o.primary)+pbtn(o.second,1)+'</div>':pbtn(o.primary)):'')+(o.seg?'<div class="puSeg">'+o.seg.items.map(([k,l])=>'<button data-sg="'+esc(k)+'" class="'+(String(o.seg.on)===String(k)?"on":"")+'">'+l+'</button>').join("")+'</div>':'')+
      ((o.tiles&&o.tiles.length)?'<div class="puTiles" style="--n:'+(o.n||Math.min(3,o.tiles.length))+'">'+o.tiles.map(t=>'<button class="puTile'+(t.on?' on':'')+'" data-m="'+esc(t.k)+'">'+(t.bd?'<span class="bd">'+t.bd+'</span>':'')+'<span class="pic" style="'+(t.pic?'background-image:url('+t.pic+');':'')+(t.bg?'background-color:'+t.bg+';':'')+'">'+(t.pic?'':(t.emoji||""))+'</span><b>'+esc(t.nm)+'</b>'+(t.sub?'<small>'+t.sub+'</small>':'')+'</button>').join("")+'</div>':'')+
      (o.primary&&!o.primaryTop?pbtn(o.primary):'')+'</div>';
  el.style.display="";
  /* (v757) 버그: 종이 판이 아래에서 올라오는 동안 재면 「넘쳤다」로 읽혀 늘 줄인 모양(작은 제목 · 기록 없음)으로 굳었음 → 움직임과 상관없는 제자리 높이로 잼 */
  const long=()=>{ const q=el.querySelector(".puPanel"); return q ? q.offsetTop+q.offsetHeight>el.clientHeight+1 : false; };
  const over=()=>{ const h=el.querySelector(".puHero"); return long() || (h && h.clientHeight<(innerHeight>innerWidth?innerHeight*.2:60)); };
  const fit=()=>{ if(!el.isConnected || el.style.display==="none") return; el.classList.remove("puTight","puScroll"); if(over()){ el.classList.add("puTight"); if(long()) el.classList.add("puScroll"); } stBox(el); };
  FIT=fit; fit(); requestAnimationFrame(fit); setTimeout(fit, 450); onRe(); try{ document.fonts && document.fonts.ready && document.fonts.ready.then(()=>{ if(FIT===fit) fit(); }); }catch(_){}
  el.onclick=e=>{ const b=e.target.closest("button"); if(!b) return; try{ MG.SFX.tone(660,.06,"triangle",.04); }catch(_){} if(b.classList.contains("out")){ (o.onOut||MG.exit)(); return; } if(b.dataset.sg!=null){ o.seg.pick(b.dataset.sg); return; } if(b.dataset.m) o.onPick(b.dataset.m); };
  return el; }
function menuHide(host){ const el=host.querySelector(".puM"); if(el) el.style.display="none"; const ui=document.getElementById("mgUI"); if(ui) ui.classList.remove("puOn"); try{ window.MST && MST.hide(); }catch(e){} }

/* ── 결과 (B) ── o={res:"win"|"lose"|"draw", stars, title, sub, av, rewards:[[icon|emoji, value, label, isNew]], extra, prog:{t, v}, onAgain, onMenu, onOut} */
function result(host, o){ css(); let el=host.querySelector(".puR"); if(el) el.remove(); el=document.createElement("div"); el.className="puR"; host.appendChild(el); el.classList.add("g-"+((window.MG&&MG.k)||"bowl"));
  const s=Math.max(0,Math.min(3,o.stars|0)), who=av(o.av||{}, o.res==="lose"?"sad":"cheer");
  el.innerHTML='<div class="rays"></div><div class="box">'+'<div class="stars">'+[0,1,2].map(i=>ic("star", i===1?104:82).replace('class="puI"','class="puI'+(i<s?'':' off')+'"')).join("")+'</div>'+
    (who?'<img class="who" alt="" src="'+who+'">':'')+'<div class="rib '+(o.res||"win")+'">'+esc(o.title)+'</div><div class="sub">'+(o.sub||"")+'</div>'+
    '<div class="rw">'+(o.rewards||[]).map(([i,v,l,nw])=>'<div class="it">'+(nw?'<span class="nw">새 기록</span>':'')+'<span class="e">'+(ic(i,38)||(i==="🪙"?SV.coin:i))+'</span><b>'+esc(v)+'</b><small>'+esc(l)+'</small></div>').join("")+'</div>'+
    (o.extra?'<div class="extra">'+o.extra+'</div>':'')+
    (o.prog?'<div class="prog">'+coinTx(o.prog.t)+'<div class="b"><i style="width:'+Math.round(Math.max(0,Math.min(1,o.prog.v))*100)+'%"></i></div></div>':'')+
    '<div class="bt"><button class="puBtn mt big again">'+ic("retry",34)+'한 판 더</button><button class="puBtn menu">☰ 메뉴</button><button class="puBtn out">🏝 섬으로</button></div></div>';
  const fitR=()=>{ if(!el.isConnected) return; el.classList.remove("puTight","puScroll"); let land=false; try{ land=matchMedia("(orientation:landscape) and (max-height:620px)").matches; }catch(_){}   /* 낮은 가로는 원래 따로 줄인 모양 + 끌기 */
    if(!land && el.scrollHeight>el.clientHeight+1){ el.classList.add("puTight"); if(el.scrollHeight>el.clientHeight+1) el.classList.add("puScroll"); } };
  FIT=fitR; requestAnimationFrame(fitR); setTimeout(fitR, 520); onRe();
  el.querySelector(".again").onclick=()=>{ el.remove(); o.onAgain && o.onAgain(); };
  el.querySelector(".menu").onclick=()=>{ el.remove(); o.onMenu && o.onMenu(); };
  el.querySelector(".out").onclick=()=>{ el.remove(); (o.onOut||MG.exit)(); };
  try{ if(s>=2) MG.SFX.win(); }catch(e){}
  if(!navigator.webdriver){ try{
    /* 숫자가 0 에서 올라감 */
    el.querySelectorAll(".rw .it b").forEach((b,i)=>{ const m=String(b.textContent).match(/^([+×]?)([\d,]+)$/); if(!m) return; const n=+m[2].replace(/,/g,""); if(!(n>1)) return; const t0=performance.now()+350+i*150, D=650; b.textContent=m[1]+"0";
      const f=()=>{ if(!b.isConnected) return; const k=Math.max(0, Math.min(1, (performance.now()-t0)/D)), e=1-Math.pow(1-k,3); b.textContent=m[1]+Math.round(n*e).toLocaleString(); if(k<1) requestAnimationFrame(f); else b.textContent=m[1]+m[2]; }; requestAnimationFrame(f); });
    /* 꽃가루 (별 2개부터) */
    if(s>=2 && (o.res||"win")==="win"){ const C=["#FFC94A","#FF4FA8","#2FD49A","#3FD8FF","#fff","#b28dff"]; for(let i=0;i<34;i++){ const c=document.createElement("i"); c.className="cf"; c.style.left=(Math.random()*100)+"%"; c.style.background=C[i%C.length]; c.style.animationDuration=(1.8+Math.random()*1.6)+"s"; c.style.animationDelay=(Math.random()*.9)+"s"; c.style.width=(7+Math.random()*7)+"px"; el.appendChild(c); setTimeout(()=>c.remove(), 4600); } } }catch(e){} }
  return el; }
/* MG 공통 결과(코인·하루 판 수)는 그대로 쓰고 창만 우리 것으로 */
function award(api, r){ const got=api.end(r)|0; const el=document.getElementById("mgRes"); if(el) el.classList.remove("on"); return got; }
/* ── 3 · 2 · 1 · 시작! ── */
function count(host, cb, fast){ css(); if(fast || navigator.webdriver){ cb && cb(); return; } const el=document.createElement("div"); el.className="puCnt"; host.appendChild(el); let n=3;
  const st=()=>{ if(!el.isConnected) return; if(n>0){ el.innerHTML='<b>'+n+'</b>'; try{ MG.SFX.tick(); }catch(e){} n--; setTimeout(st,650); } else { el.innerHTML='<b class="go">시작!</b>'; try{ MG.SFX.up(); }catch(e){} setTimeout(()=>{ el.remove(); cb && cb(); }, 600); } }; st(); return el; }
window.PUI={ic, ic3, av, css, menu, menuHide, result, award, count};
})();

/* ════ (v761) 🎨 오락실 방 그림 도구 (window.MGX) — 나무 결 · 벽지 · 눈 오는 창 · 액자 · 선반. 캔버스에 그리기만 함 (규칙과 상관없음) ════ */
window.MGX=(()=>{
  const rnd=s=>{ let a=s|0; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
  const rr=(g,x,y,w,h,r)=>{ r=Math.max(0,Math.min(r,w/2,h/2)); g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); };
  const mixC=(c,k)=>{ const v=parseInt(c.slice(1),16), f=n=>Math.max(0,Math.min(255,Math.round(k>0?n+(255-n)*k:n*(1+k)))); return "rgb("+f(v>>16)+","+f(v>>8&255)+","+f(v&255)+")"; };
  const star=(g,x,y,r,k,n)=>{ n=n||5; g.beginPath(); for(let i=0;i<n*2;i++){ const a=-Math.PI/2+i*Math.PI/n, q=i%2?r*(k||.45):r; g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q); } g.closePath(); };
  const heart=(g,x,y,r)=>{ g.beginPath(); g.moveTo(x,y+r*.92); g.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.75,y-r*1.15,x,y-r*.35); g.bezierCurveTo(x+r*.75,y-r*1.15,x+r*1.5,y-r*.1,x,y+r*.92); g.closePath(); };
  /* 나무 판자: n 줄 · v = 세로 · c 색 · cut 이음매 */
  function planks(g,x,y,w,h,o){ o=o||{}; const r=rnd(o.s||5), n=o.n||5, c=o.c||"#c98a55", v=!!o.v; g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.translate(x,y); if(v){ g.transform(0,1,1,0,0,0); const t=w; w=h; h=t; } const ph=h/n;
    for(let i=0;i<n;i++){ const y0=i*ph; g.fillStyle=mixC(c,(r()-.5)*.16); g.fillRect(0,y0,w,ph+1); g.strokeStyle=mixC(c,-.32); g.globalAlpha=.28; g.lineWidth=Math.max(1,ph*.025); for(let k=0;k<4;k++){ const yy=y0+ph*(.16+k*.22), p=r()*6, a=ph*(.03+r()*.05); g.beginPath(); for(let q=0;q<=w;q+=12) g.lineTo(q,yy+Math.sin(q/w*Math.PI*(4+k)+p)*a); g.stroke(); }
      if(r()<.6){ const kx=r()*w, ky=y0+ph*(.35+r()*.3); g.beginPath(); g.ellipse(kx,ky,ph*.17,ph*.09,0,0,7); g.stroke(); g.beginPath(); g.ellipse(kx,ky,ph*.09,ph*.045,0,0,7); g.stroke(); }
      g.globalAlpha=1; g.fillStyle=mixC(c,-.4); g.globalAlpha=.6; g.fillRect(0,y0,w,Math.max(1.5,ph*.035)); g.fillStyle="#fff"; g.globalAlpha=.22; g.fillRect(0,y0+Math.max(1.5,ph*.035),w,Math.max(1.5,ph*.045)); g.globalAlpha=1;
      if(o.cut!==0){ const m=o.cut||1; for(let q=0;q<m;q++){ const cx=(q+.15+r()*.7)*w/m; g.fillStyle=mixC(c,-.4); g.globalAlpha=.55; g.fillRect(cx,y0,Math.max(1.5,ph*.035),ph); g.globalAlpha=1; } } } g.restore(); }
  /* 벽지: 세로줄 + 작은 무늬 · 아래 판벽 */
  function wall(g,w,h,o){ const s=o.sw||h*.075; for(let x=0,i=0;x<w;x+=s,i++){ g.fillStyle=i%2?o.a:o.b; g.fillRect(x,0,s+1,h); } const r=rnd(o.s||3), ic=o.ic||[]; if(ic.length){ let j=0; for(let y=h*.06;y<h*(o.wy||.66);y+=h*.12,j++) for(let x=(j%2)*s+s*.5;x<w;x+=s*2){ g.fillStyle=o.ici||"rgba(255,255,255,.55)"; const k=ic[(j+Math.round(x/s/2))%ic.length]; (k==="s"?star:k==="h"?heart:(G,X,Y,R)=>{ G.beginPath(); G.arc(X,Y,R*.6,0,7); })(g,x,y,s*.17); g.fill(); } }
    const H0=h, wy=(o.wy||.66)*h; g.fillStyle=o.w; g.fillRect(0,wy,w,h-wy); { const u=Math.min(h,(h-wy)*2.9); g.save(); g.translate(0,h-u); h=u; } const n=Math.round(w/(h*.2)); for(let i=0;i<n;i++){ const x=i*w/n+h*.02, ww=w/n-h*.04, y=h-(H0-wy)+h*.075, hh=h-y-h*.05; g.fillStyle=mixC2(o.w,.18); rr(g,x,y,ww,hh,h*.012); g.fill(); g.strokeStyle="rgba(70,40,20,.28)"; g.lineWidth=h*.008; g.beginPath(); g.moveTo(x,y+hh); g.lineTo(x,y); g.lineTo(x+ww,y); g.stroke(); g.strokeStyle="rgba(255,255,255,.6)"; g.beginPath(); g.moveTo(x+ww,y); g.lineTo(x+ww,y+hh); g.lineTo(x,y+hh); g.stroke(); }
    const y0=h-(H0-wy); g.fillStyle=o.t||"#fff"; g.fillRect(0,y0-h*.012,w,h*.04); g.fillStyle="rgba(60,30,10,.25)"; g.fillRect(0,y0+h*.028,w,h*.01); g.fillStyle=mixC2(o.w,-.25); g.fillRect(0,h*.965,w,h*.035); g.restore(); }
  const mixC2=(c,k)=>/^#/.test(c)?mixC(c,k):c;
  /* 눈 오는 창 (크리스마스 마을) */
  function snowWin(g,x,y,w,h,o){ o=o||{}; const f=w*.07, r=rnd(o.s||8); g.fillStyle="rgba(60,35,15,.22)"; rr(g,x-f*.6,y-f*.2,w+f*1.6,h+f*1.8,f*.6); g.fill(); g.fillStyle=o.f||"#fffaf0"; rr(g,x-f,y-f,w+f*2,h+f*2,f*.7); g.fill(); g.strokeStyle="rgba(90,55,25,.55)"; g.lineWidth=f*.22; g.stroke();
    g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); const q=g.createLinearGradient(0,y,0,y+h); if(o.night){ q.addColorStop(0,"#2b3f8f"); q.addColorStop(1,"#7f8fe0"); } else { q.addColorStop(0,"#8fd3ff"); q.addColorStop(1,"#e6f7ff"); } g.fillStyle=q; g.fillRect(x,y,w,h); if(o.night){ g.fillStyle="#fff2b8"; g.beginPath(); g.arc(x+w*.74,y+h*.2,w*.085,0,7); g.fill(); g.fillStyle="#fff"; for(let i=0;i<16;i++){ g.globalAlpha=.4+r()*.6; g.fillRect(x+r()*w,y+r()*h*.5,w*.012,w*.012); } g.globalAlpha=1; }
    g.fillStyle=o.night?"#b9c6f5":"#d5ecfb"; g.beginPath(); g.moveTo(x,y+h*.72); g.quadraticCurveTo(x+w*.3,y+h*.5,x+w*.62,y+h*.7); g.quadraticCurveTo(x+w*.85,y+h*.58,x+w,y+h*.68); g.lineTo(x+w,y+h); g.lineTo(x,y+h); g.fill(); [[.18,.8,.17],[.8,.82,.2],[.52,.76,.12]].forEach(([a,b,s])=>{ const X=x+w*a,Y=y+h*b,S=w*s; g.fillStyle="#7a5232"; g.fillRect(X-S*.08,Y,S*.16,S*.3); for(let k=0;k<3;k++){ g.fillStyle=k%2?"#3f9f6a":"#358a5b"; g.beginPath(); const t=Y-S*(.1+k*.42), e=S*(.62-k*.14); g.moveTo(X,t-S*.66); g.lineTo(X+e,t); g.lineTo(X-e,t); g.fill(); g.fillStyle="#fff"; g.beginPath(); g.moveTo(X,t-S*.66); g.lineTo(X+e*.45,t-S*.36); g.quadraticCurveTo(X,t-S*.26,X-e*.45,t-S*.36); g.fill(); } });
    g.fillStyle="#fff"; g.beginPath(); g.moveTo(x,y+h*.9); g.quadraticCurveTo(x+w*.4,y+h*.78,x+w,y+h*.92); g.lineTo(x+w,y+h); g.lineTo(x,y+h); g.fill(); for(let i=0;i<26;i++){ g.globalAlpha=.65+r()*.35; g.beginPath(); g.arc(x+r()*w,y+r()*h*.9,w*(.008+r()*.012),0,7); g.fill(); } g.globalAlpha=1; g.restore();
    g.fillStyle=o.f||"#fffaf0"; g.fillRect(x+w/2-f*.32,y,f*.64,h); g.fillRect(x,y+h*.46,w,f*.64); g.fillStyle="#fff"; rr(g,x-f*1.5,y+h+f*.6,w+f*3,f*1.1,f*.4); g.fill(); g.strokeStyle="rgba(90,55,25,.4)"; g.lineWidth=f*.16; g.stroke();
    if(o.cur){ [-1,1].forEach(s=>{ const cx=s<0?x-f*1.7:x+w+f*1.7; g.fillStyle=o.cur; g.beginPath(); g.moveTo(cx,y-f*1.8); g.lineTo(cx-s*w*.34,y-f*1.8); g.quadraticCurveTo(cx-s*w*.3,y+h*.45,cx-s*w*.03,y+h*.62); g.quadraticCurveTo(cx-s*w*.16,y+h*.85,cx-s*w*.12,y+h+f*1.4); g.lineTo(cx,y+h+f*1.4); g.closePath(); g.fill(); g.strokeStyle="rgba(60,20,20,.25)"; g.lineWidth=f*.18; for(let k=1;k<4;k++){ g.beginPath(); g.moveTo(cx-s*w*.08*k,y-f*1.7); g.quadraticCurveTo(cx-s*w*.075*k,y+h*.35,cx-s*w*.02,y+h*.6); g.stroke(); } g.fillStyle="#ffd36b"; g.beginPath(); g.arc(cx-s*w*.03,y+h*.62,f*.5,0,7); g.fill(); }); g.fillStyle=mixC2(o.cur,-.2); rr(g,x-f*2.4,y-f*2.6,w+f*4.8,f*1.2,f*.5); g.fill(); } }
  /* 액자 */
  function frame(g,x,y,w,h,bg,draw,c){ const f=w*.08; g.fillStyle="rgba(60,35,15,.22)"; rr(g,x+f*.4,y+f*.8,w,h,f*.4); g.fill(); g.fillStyle=c||"#c98f58"; rr(g,x,y,w,h,f*.5); g.fill(); g.strokeStyle="rgba(80,45,20,.6)"; g.lineWidth=f*.2; g.stroke(); g.fillStyle="#fffaf0"; g.fillRect(x+f,y+f,w-2*f,h-2*f); g.fillStyle=bg; g.fillRect(x+f*1.5,y+f*1.5,w-3*f,h-3*f); g.save(); g.translate(x+w/2,y+h/2); draw(g,Math.min(w,h)*.3); g.restore(); }
  /* 선반 */
  function shelf(g,x,y,w,t,c){ g.fillStyle="rgba(60,35,15,.2)"; g.fillRect(x+t*.3,y+t,w,t*.7); planks(g,x,y,w,t,{n:1,c:c||"#c98f58",cut:0}); g.fillStyle="rgba(80,45,20,.45)"; g.fillRect(x,y+t*.82,w,t*.2); [.12,.88].forEach(k=>{ g.fillStyle=mixC2(c||"#c98f58",-.25); g.beginPath(); g.moveTo(x+w*k-t*.35,y+t); g.lineTo(x+w*k+t*.35,y+t); g.lineTo(x+w*k+t*.12,y+t*2.4); g.lineTo(x+w*k-t*.12,y+t*2.4); g.fill(); }); }
  /* 꼬마 전구 줄 */
  function bulbs(g,x0,y0,x1,y1,sag,n,R){ const C=["#ff6b6f","#ffd23f","#5fd68a","#5ab8ff","#ff8fd0"], P=[]; for(let i=0;i<=n;i++){ const t=i/n; P.push([x0+(x1-x0)*t, y0+(y1-y0)*t+Math.sin(t*Math.PI)*sag]); } g.strokeStyle="rgba(60,50,40,.7)"; g.lineWidth=R*.28; g.beginPath(); P.forEach(p=>g.lineTo(p[0],p[1])); g.stroke(); P.forEach((p,i)=>{ const c=C[i%5]; g.save(); g.globalAlpha=.35; g.fillStyle=c; g.beginPath(); g.arc(p[0],p[1]+R*1.2,R*2.1,0,7); g.fill(); g.restore(); g.fillStyle=c; g.beginPath(); g.ellipse(p[0],p[1]+R*1.2,R*.8,R*1.1,0,0,7); g.fill(); g.fillStyle="rgba(255,255,255,.85)"; g.beginPath(); g.arc(p[0]-R*.25,p[1]+R*.9,R*.25,0,7); g.fill(); g.fillStyle="#5a4a3a"; g.fillRect(p[0]-R*.35,p[1]-R*.2,R*.7,R*.5); }); }
  /* 소나무 리스 */
  function wreath(g,x,y,R){ const r=rnd(6); for(let i=0;i<46;i++){ const a=i/46*6.283, q=R*(.86+r()*.28); g.fillStyle=["#3f9f6a","#358a5b","#57b57c"][i%3]; g.beginPath(); g.ellipse(x+Math.cos(a)*q,y+Math.sin(a)*q,R*.24,R*.12,a+.9,0,7); g.fill(); } for(let i=0;i<9;i++){ const a=i/9*6.283+.2; g.fillStyle=i%2?"#ffd23f":"#ff5a5f"; g.beginPath(); g.arc(x+Math.cos(a)*R,y+Math.sin(a)*R,R*.1,0,7); g.fill(); } g.fillStyle="#ff5a5f"; [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(x,y+R); g.lineTo(x+s*R*.5,y+R*.7); g.lineTo(x+s*R*.5,y+R*1.3); g.fill(); }); g.beginPath(); g.arc(x,y+R,R*.15,0,7); g.fill(); }
  /* 밑 그늘 (둥근) */
  function blob(g,w,h,a){ const q=g.createRadialGradient(w/2,h/2,w*.04,w/2,h/2,w*.5); q.addColorStop(0,"rgba(40,25,50,"+(a||.55)+")"); q.addColorStop(.6,"rgba(40,25,50,"+(a||.55)*.5+")"); q.addColorStop(1,"rgba(40,25,50,0)"); g.fillStyle=q; g.fillRect(0,0,w,h); }
  /* 같은 재질 조각 → 한 덩어리 (그리기 횟수 1) : [[geo, x, y, z, rx, ry, rz], …] */
  function join(list){ const P=[],N=[],U=[], m=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), one=new THREE.Vector3(1,1,1), v=new THREE.Vector3(); list.forEach(([geo,x,y,z,rx,ry,rz])=>{ const g=geo.index?geo.toNonIndexed():geo, p=g.attributes.position, n=g.attributes.normal, u=g.attributes.uv; q.setFromEuler(e.set(rx||0,ry||0,rz||0)); m.compose(v.set(x||0,y||0,z||0).clone(), q, one);
      const a=new THREE.Vector3(); for(let i=0;i<p.count;i++){ a.fromBufferAttribute(p,i).applyMatrix4(m); P.push(a.x,a.y,a.z); a.fromBufferAttribute(n,i).applyQuaternion(q); N.push(a.x,a.y,a.z); U.push(u?u.getX(i):0,u?u.getY(i):0); } if(g!==geo) g.dispose(); });
    const o=new THREE.BufferGeometry(); o.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); o.setAttribute("normal",new THREE.Float32BufferAttribute(N,3)); o.setAttribute("uv",new THREE.Float32BufferAttribute(U,2)); return o; }
  return {join, rnd, rr, mix:mixC2, star, heart, planks, wall, snowWin, frame, shelf, bulbs, wreath, blob};
})();
