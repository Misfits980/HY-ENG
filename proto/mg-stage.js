/* ═════════ (v757) 🎪 오락실 첫 화면 무대 (window.MST)
   사용자: 「오락실게임들은 개선이 생각보다 덜된거같구나 초기화면부터 다른오류들까지」
   전: 일곱 게임이 모두 같은 남색 밤하늘 + 이모지 두어 개 → 어느 게임인지 안 느껴지고 새 마을(크림·나무)과 따로 놂
   → 게임마다 자기 방(벽 · 바닥 · 물건)을 3D 로 짓고 내 캐릭터가 그 놀이를 하고 있음
      🎳 공 굴려 핀 넘기기 · 🍉 과일이 합쳐져 커짐 · 🔴 친구와 알 넣기 · 🎨 이젤에 그림이 그려짐 · 🟦 빨간 줄 뛰어넘기 · 🃏 카드 내기 · 💦 물풍선 맞히기
   · 게임 규칙·점수와 상관없는 그림만 · 움직이지 않는 것은 한 덩어리로 묶음(그리기 호출 적게) · 메뉴가 닫히면 멈추고, 게임에서 나가면 모두 비움
   MST.show(k, {av, ui, fruit}) · MST.hide() · MST.drop() · MST.on · MST.tick(dt) · MST.scene · MST.cam · 끄기 ?mst=0 */
window.MST=(()=>{
"use strict";
const OFF=/[?&]mst=0/.test(location.search);
let C=null;
const V=(x,y,z)=>new THREE.Vector3(x,y,z), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=x=>x<0?0:x>1?1:x*x*(3-2*x), PI=Math.PI;
const calm=()=>{ try{ return matchMedia("(prefers-reduced-motion:reduce)").matches; }catch(e){ return false; } };
const PAL={bowl:{wall:0xe9defa, base:0xb7a5ea, floor:0xcfa06a, bg:0xd9cdf6}, fruit:{wall:0xfdf1cf, base:0xa6d49a, floor:0xd9a870, bg:0xf6e9c0}, c4:{wall:0xdfeaff, base:0x9fbaf2, floor:0xd3a673, bg:0xcfdefa},
  draw:{wall:0xe2f6ee, base:0x9bd5c6, floor:0xd8ac78, bg:0xcdeee2}, card:{wall:0xf6e3ef, base:0xcf9fd8, floor:0xb9825a, bg:0xecd2e4}, grid:{wall:0x2b2f63, base:0x4f5bd8, floor:0x1b1e45, bg:0x1b1e45}, arena:{wall:0xbfe9ff, base:0x46b3ff, floor:0xffe3a1, bg:0xbfe9ff}};

function make(k, o){
  const P=PAL[k]||PAL.bowl, S=new THREE.Scene(), cam=new THREE.PerspectiveCamera(30, 1, .1, 60), L=[], junk=[], ani=[], low=!!o.low;
  S.background=new THREE.Color(P.bg);
  S.add(new THREE.HemisphereLight(0xffffff, 0xb79a86, .7)); { const l=new THREE.DirectionalLight(0xfff3e0, .58); l.position.set(-2.2,5,5); S.add(l); }
  const keep=x=>{ junk.push(x); return x; }, toon=m=>{ m.userData.noSnow=1; try{ TOON.mat(m); }catch(e){} return keep(m); };
  const mat=(c,x)=>toon(new THREE.MeshStandardMaterial(Object.assign({color:c, roughness:.8}, x||{}))), flat=(c,x)=>keep(new THREE.MeshBasicMaterial(Object.assign({color:c}, x||{})));
  /* 움직이지 않는 것 = L 에 모아 한 덩어리 */
  const E=new THREE.Euler(), Q=new THREE.Quaternion(), ONE=V(1,1,1);
  const add=(g,c,x,y,z,r,s)=>{ E.set(r?r[0]||0:0, r?r[1]||0:0, r?r[2]||0:0); L.push({g, c, m:new THREE.Matrix4().compose(V(x,y,z), Q.setFromEuler(E).clone(), s?V(s[0],s[1],s[2]):ONE)}); };
  const bx=(w,h,d,c,x,y,z,r,rad)=>add(rad===0?new THREE.BoxGeometry(w,h,d):rbox(w,h,d,rad||Math.min(.05,w*.25,h*.25,d*.25)), c, x,y,z, r);
  const cy=(a,b,h,c,x,y,z,r,n)=>add(new THREE.CylinderGeometry(a,b,h,n||22), c, x,y,z, r);
  const sp=(rr,c,x,y,z,s)=>add(new THREE.SphereGeometry(rr,20,14), c, x,y,z, null, s);
  function bake(list, m){ const A=list.map(e=>{ const g=e.g.index?e.g.toNonIndexed():e.g.clone(); g.applyMatrix4(e.m); return [g,new THREE.Color(e.c).convertSRGBToLinear()]; }); let n=0; A.forEach(a=>n+=a[0].attributes.position.count);
    const p=new Float32Array(n*3), q=new Float32Array(n*3), c=new Float32Array(n*3); let i=0; A.forEach(([g,cc])=>{ const k=g.attributes.position.count; p.set(g.attributes.position.array.subarray(0,k*3),i*3); q.set(g.attributes.normal.array.subarray(0,k*3),i*3); for(let j=0;j<k;j++){ c[(i+j)*3]=cc.r; c[(i+j)*3+1]=cc.g; c[(i+j)*3+2]=cc.b; } i+=k; g.dispose(); });
    const G=keep(new THREE.BufferGeometry()); G.setAttribute("position",new THREE.BufferAttribute(p,3)); G.setAttribute("normal",new THREE.BufferAttribute(q,3)); G.setAttribute("color",new THREE.BufferAttribute(c,3)); return new THREE.Mesh(G, m||mat(0xffffff,{vertexColors:true})); }
  const one=(g,m,x,y,z)=>{ const e=new THREE.Mesh(g,m); e.position.set(x||0,y||0,z||0); S.add(e); return e; };
  function tex(w,h,f){ const c=document.createElement("canvas"); c.width=w; c.height=h; const g=c.getContext("2d"); f(g,w,h); const t=keep(new THREE.CanvasTexture(c)); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; t.g=g; t.c=c; return t; }
  const pic=(w,h,t,x,y,z,x2)=>one(keep(new THREE.PlaneGeometry(w,h)), flat(0xffffff,Object.assign({map:t, transparent:true, alphaTest:.02},x2||{})), x,y,z);
  /* 발밑 그늘 */
  const SHT=tex(64,64,(g)=>{ const r=g.createRadialGradient(32,32,4,32,32,31); r.addColorStop(0,"rgba(60,30,30,.42)"); r.addColorStop(1,"rgba(60,30,30,0)"); g.fillStyle=r; g.fillRect(0,0,64,64); });
  const shade=(x,z,s,y)=>{ const m=pic(s,s*.72,SHT,x,y||.012,z,{depthWrite:false}); m.rotation.x=-PI/2; return m; };
  /* 캐릭터 */
  const kid=(a,x,z,f,sc)=>{ const A=buildAvatar(a||{}); A.g.position.set(x,0,z); A.g.rotation.y=f||0; A.g.scale.setScalar(sc||1); S.add(A.g); A.sh=shade(x,z,1.15*(sc||1)); A.ex=""; A.bl=2+Math.random()*3; A.face=(e)=>{ if(A.ex!==e){ A.ex=e; try{ A.setExpr(e); }catch(_){} } }; A.face("smile"); ani.push((t,dt)=>{ A.bl-=dt; if(A.bl<-.12) A.bl=2.2+Math.random()*3; if(A.eyesG) A.eyesG.scale.y=A.bl<0?.12:1; A.sh.position.x=A.g.position.x; A.sh.position.z=A.g.position.z; A.sh.material.opacity=1-Math.min(.6,A.g.position.y*.9); }); return A; };
  const hand=(A,obj,l)=>{ const I=(l?A.armL:A.armR).children[0], h=new THREE.Group(); let al=1; try{ al=AVB.al; }catch(e){} h.position.set(0,-.2*al,.01); h.add(obj); (I||(l?A.armL:A.armR)).add(h); return h; };
  const arm=(A,s,x,z,dt,sp2)=>{ const a=s==="L"?A.armL:A.armR, k=Math.min(1,dt*(sp2||14)); a.rotation.x+=(x-a.rotation.x)*k; a.rotation.z+=((z||0)-a.rotation.z)*k; };
  /* 터지는 별·동그라미 */
  const PG=keep(new THREE.SphereGeometry(.05,8,6)), PM=[0xffc83d,0xff6f7d,0x57c7ff,0x6fd36f,0xffffff,0xb98cff].map(c=>flat(c)), PT=[]; for(let i=0;i<(low?14:26);i++){ const m=one(PG,PM[i%6]); m.visible=false; PT.push({m,t:9,v:V()}); } let pi=0;
  const pop=(x,y,z,n,s)=>{ for(let i=0;i<n;i++){ const q=PT[pi++%PT.length], a=Math.random()*PI*2, u=Math.random()*.9+.25; q.m.position.set(x,y,z); q.v.set(Math.cos(a)*u*s, (Math.random()*1.2+.7)*s, Math.sin(a)*u*s*.6); q.t=0; q.m.visible=true; } };
  ani.push((t,dt)=>PT.forEach(q=>{ if(q.t>1){ if(q.m.visible) q.m.visible=false; return; } q.t+=dt*1.1; q.v.y-=4.6*dt; q.m.position.addScaledVector(q.v,dt); q.m.scale.setScalar(Math.max(.01,1.35-q.t*1.2)); }));

  /* ── 방 (벽 · 걸레받이 · 나무 테 · 바닥 널) ── */
  const inn=(o2)=>{ o2=o2||{}; const z=o2.z||-2.6, W=26, FD=8, dark=k==="grid"; bx(W,4.6,.2,P.wall, 0,2.3,z-.1,null,0); bx(W,.95,.1,P.base, 0,.475,z+.05,null,0); bx(W,.1,.16,dark?0x7fe0ff:0xa9683c, 0,1.0,z+.07,null,0); bx(W,.16,.14,dark?0x3b409a:0xa9683c, 0,3.72,z+.05,null,0);
    if(!dark){ for(let i=0;i<32;i++) bx(.045,.8,.03,0xffffff, -11.6+i*.75,.48,z+.11,null,0);
      for(let i=0;i<27;i++) bx(.86,.06,FD-z,i%2?P.floor:new THREE.Color(P.floor).lerp(new THREE.Color(0xffffff),.12).getHex(), -11.3+i*.87,-.03,(z+FD)/2,null,0); } else bx(W,.06,FD-z,P.floor, 0,-.03,(z+FD)/2,null,0); };
  const win=(x,y,z,w,h)=>{ const t=tex(128,128,(g)=>{ const s=g.createLinearGradient(0,0,0,128); s.addColorStop(0,"#8fd0f5"); s.addColorStop(1,"#e8f7ff"); g.fillStyle=s; g.fillRect(0,0,128,128); g.fillStyle="#fff"; g.beginPath(); g.ellipse(34,122,60,30,0,0,7); g.ellipse(104,126,56,34,0,0,7); g.fill(); [[92,84],[112,92],[22,90]].forEach(([a,b])=>{ g.fillStyle="#3f9a68"; g.beginPath(); g.moveTo(a,b-22); g.lineTo(a-11,b+8); g.lineTo(a+11,b+8); g.fill(); }); g.fillStyle="#fff"; for(let i=0;i<16;i++){ g.beginPath(); g.arc((i*37)%128,(i*53)%90,1.8,0,7); g.fill(); } });
    pic(w,h,t,x,y,z+.03); [[0,h/2,w+.16,.1],[0,-h/2,w+.26,.12]].forEach(([a,b,c,d])=>bx(c,d,.12,0xa9683c,x+a,y+b,z+.05,null,.02)); [-w/2,0,w/2].forEach(a=>bx(a?.1:.05,h,.1,0xa9683c,x+a,y,z+.05,null,.02)); bx(w,.05,.08,0xa9683c,x,y,z+.05,null,.02); };
  const lamp=(x,y,z)=>{ cy(.012,.012,1.2,0x6b4630,x,y+.75,z); cy(.09,.24,.2,0xffc55a,x,y+.1,z); sp(.09,0xfff3c0,x,y-.02,z); };
  const plant=(x,z,s)=>{ s=s||1; cy(.17*s,.13*s,.26*s,0xe58a5a,x,.13*s,z); [[0,.52,0,.24],[-.14,.42,.04,.17],[.15,.44,-.02,.18]].forEach(([a,b,c,r])=>sp(r*s,0x57b05e,x+a*s,b*s,z+c*s)); };

  const F={w:3.5, h:2.75, cx:0, cy:1.22, y:1.55, x:0};   /* 카메라: 보여 줄 넓이·높이·가운데 · 눈 높이 */
  const STAGE={
  /* ── 🎳 볼링 · 다트 ── */
  bowl(){ inn({z:-5.2}); const X=.72, LN=1.24;
    bx(LN,.05,8.6,0xf0c78c, X,.012,-1.1,null,0); for(let i=0;i<5;i++) bx(.018,.052,8.6,0xd9a566, X-.42+i*.21,.013,-1.1,null,0); [-1,1].forEach(s=>{ bx(.2,.03,8.6,0x6f5bb8, X+s*(LN/2+.1),.01,-1.1,null,0); bx(.12,.2,8.6,0x8a6fe0, X+s*(LN/2+.26),.1,-1.1,null,.02); });
    for(let i=-2;i<=2;i++) add(new THREE.CircleGeometry(.055,3), 0xff5f6d, X+i*.2,.043,.6-Math.abs(i)*.12,[-PI/2,0,PI/2]);
    bx(2.3,.95,.18,0x5b43b8, X,2.2,-4.75,null,.06); bx(2.42,.1,.24,0xffc83d, X,1.72,-4.72,null,.03); bx(2.1,1.6,.1,0x2a2150, X,.85,-5.05,null,0);
    pic(2.05,.76,tex(410,152,(g,w,h)=>{ g.font="400 92px Jua,'Noto Sans KR',sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.lineWidth=16; g.lineJoin="round"; g.strokeStyle="#2a2150"; g.strokeText("STRIKE!",w/2,h/2+4); g.fillStyle="#ffd34e"; g.fillText("STRIKE!",w/2,h/2+4); }), X,2.2,-4.64);
    /* 다트판 · 공 놓는 틀 · 의자 */
    { const t=tex(256,256,(g)=>{ const D=(r,c)=>{ g.fillStyle=c; g.beginPath(); g.arc(128,128,r,0,7); g.fill(); }; D(127,"#5a3a28"); D(116,"#2f2a3a"); for(let i=0;i<20;i++){ const a=(i-.5)*PI/10, b=(i+.5)*PI/10; [[104,i%2?"#e8463e":"#2f9a56"],[96,i%2?"#fff3dc":"#3a3346"],[64,i%2?"#e8463e":"#2f9a56"],[56,i%2?"#fff3dc":"#3a3346"]].forEach(([r,c])=>{ g.fillStyle=c; g.beginPath(); g.moveTo(128,128); g.arc(128,128,r,a,b); g.fill(); }); } D(16,"#2f9a56"); D(8,"#e8463e"); }); pic(1.15,1.15,t,-1.28,2.1,-3.02); cy(.62,.62,.1,0x8a5a3c,-1.28,2.1,-3.1,[PI/2,0,0],30); bx(1.7,3.7,.12,0xcbb8f0,-1.28,1.85,-3.2,null,.03); [[-.12,.1],[.2,-.06],[.02,.02]].forEach(([a,b],i)=>{ cy(.018,.018,.3,0xd8dde6,-1.28+a,2.1+b,-2.86,[PI/2,0,0],8); bx(.13,.13,.02,[0xff6f7d,0x57c7ff,0xffc83d][i],-1.28+a,2.1+b,-2.7,[0,0,PI/4],.005); }); }
    bx(.5,.42,1.3,0x8a5a3c,-1.62,.21,-1.6,null,.05); [[0xff6f7d,-2.0],[0x57c7ff,-1.6],[0xffc83d,-1.2]].forEach(([c,z])=>sp(.19,c,-1.62,.56,z)); lamp(-.4,2.75,-1.2);
    const pinG=keep(new THREE.LatheGeometry([[0,0],[.075,0],[.13,.18],[.125,.3],[.06,.52],[.055,.58],[.085,.68],[.08,.76],[.045,.82],[0,.83]].map(a=>new THREE.Vector2(a[0],a[1])),16)), pm=mat(0xfffaf2,{roughness:.35}), rg=keep(new THREE.CylinderGeometry(.064,.07,.05,16)), rm=mat(0xf04a55), PN=[];
    for(let r=0;r<4;r++) for(let i=0;i<=r;i++){ const g=new THREE.Group(); g.add(new THREE.Mesh(pinG,pm)); const b=new THREE.Mesh(rg,rm); b.position.y=.53; g.add(b); S.add(g); PN.push({g, x:X+(i-r/2)*.29, z:-3.1-r*.27, vx:0,vy:0,vz:0,r:0,a:0}); }
    const ball=one(keep(new THREE.SphereGeometry(.2,24,16)), mat(0x6a4be0,{roughness:.25})); [[-.05,.06],[.05,.06],[0,-.03]].forEach(([a,b])=>{ const h=new THREE.Mesh(keep(new THREE.SphereGeometry(.028,8,6)),flat(0x221650)); h.position.set(a,b,.185); ball.add(h); });
    const me=kid(o.av,-.42,.55,.35,1.05); let hit=0, T=0;
    const D=6.2; ani.push((t,dt)=>{ T=(t+.0)%D; const roll=T-1.05, hx=X-.05;
      if(T<.7){ arm(me,"R",-.5+Math.sin(t*3)*.05,.1,dt); arm(me,"L",-.5+Math.sin(t*3)*.05,-.1,dt); } else if(T<.95) arm(me,"R",1.0,.1,dt,16); else if(T<1.25) arm(me,"R",-1.7,.1,dt,22);
      if(T<1.05){ const k=ease(T/.5); ball.position.set(-.42+.18*k+.12,.86-(T>.7?ease((T-.7)/.35)*.45:0),.98-(T>.7?Math.sin((T-.7)/.35*PI)*.42:0)); ball.rotation.set(0,0,0); }
      else if(roll<1.25){ const k=roll/1.25; ball.position.set(-.12+(hx+.12)*ease(Math.min(1,k*2.6)), Math.max(.22,.41-roll*1.3), .98-k*4.1); ball.rotation.x=-roll*13; } else if(roll<1.7) { ball.position.z=-3.12-(roll-1.25)*3.6; } else ball.position.y=-5;
      if(roll>=1.22 && !hit){ hit=1; pop(X,.6,-3.2,low?10:20,1.5); PN.forEach(p=>{ p.vx=(p.x-X)*4+(Math.random()-.5)*2; p.vz=-1.2-Math.random()*2; p.vy=1.6+Math.random()*2.4; p.a=Math.random()*6; p.r=0; }); }
      if(hit && T>1.2 && T<5.2){ PN.forEach(p=>{ const g=p.g; p.vy-=9*dt; g.position.x+=p.vx*dt; g.position.z+=p.vz*dt; g.position.y+=p.vy*dt; p.r=Math.min(PI/2,p.r+dt*7); if(g.position.y<.1){ g.position.y=.1; p.vy*=-.3; p.vx*=.8; p.vz*=.8; } g.rotation.set(-p.r*Math.cos(p.a),0,p.r*Math.sin(p.a)); g.visible=T<4.2; }); }
      if(T<1 || T>=5.2){ hit=T<1?0:hit; const k=T>=5.2?ease((T-5.2)/.6):1; PN.forEach(p=>{ p.g.visible=true; p.g.position.set(p.x,(1-k)*1.4,p.z); p.g.rotation.set(0,0,0); }); }
      const ch=T>2.35&&T<4.4; if(ch){ arm(me,"L",-2.75+Math.sin(t*13)*.15,.35,dt); arm(me,"R",-2.75+Math.sin(t*13)*.15,-.35,dt); me.face("grin"); me.g.position.y=Math.abs(Math.sin(t*8))*.13; } else { me.g.position.y=0; if(T>1.25){ arm(me,"L",0,0,dt,8); arm(me,"R",0,0,dt,8); } if(T>4.6||T<1) me.face("smile"); } });
    F.w=3.3; F.h=2.7; F.cx=-.08; F.cy=1.2; F.y=1.75; F.x=.1; },
  /* ── 🍉 과일 합치기 ── */
  fruit(){ inn(); const A=o.fruit||[]; const ft=A.map(a=>{ const t=keep(new THREE.CanvasTexture(a)); t.encoding=THREE.sRGBEncoding; return t; }), n=ft.length, fr=(i,s,x,y,z)=>{ const m=n?pic(s*1.55,s*1.55,ft[i%n],x,y,z,{alphaTest:.05}):one(keep(new THREE.SphereGeometry(s*.5,16,12)),mat([0xd92e4a,0xff5a6e,0x8a5ad8,0xffd84a,0xff9a3d,0xf2453d,0xbfe05a,0xffb08a,0xffc83d,0xa8dc7a,0x3fae5a][i%11]),x,y,z); return m; };
    /* 줄무늬 차양 · 과일 상자 */
    for(let i=0;i<31;i++) bx(.42,.07,.95,i%2?0xffffff:0xf0525e,-6.3+i*.42,3.02,-2.05,[.42,0,0],.02); for(let i=0;i<31;i++) add(new THREE.CylinderGeometry(.21,.21,.06,18), i%2?0xffffff:0xf0525e,-6.3+i*.42,2.8,-1.6,[PI/2,0,0]);
    [-1.75,1.75].forEach((x,j)=>{ [[.42,-1.55],[.98,-1.95]].forEach(([y,z],q)=>{ bx(1.35,.34,.66,0xb9804f,x,y,z,[.22,0,0],.03); bx(1.35,.08,.08,0x8f5c36,x,y+.17,z+.33,null,.02); if(q===0) bx(1.35,.3,.6,0x9a663e,x,.15,z,null,.03); for(let i=0;i<4;i++) fr([[0,2],[1,3],[4,5],[6,7]][j*2+q][i%2],.34,x-.48+i*.32,y+.34,z+.12+(i%2)*.06); }); }); plant(-2.6,-1.0,1.2);
    lamp(-1.0,2.2,-1.1); lamp(1.0,2.2,-1.1);
    const SZ=[.24,.29,.34,.4,.46,.52,.58,.65,.73,.82,.98], me=kid(o.av,0,.25,0,1.05), A1=[], N=Math.max(1,n||11); for(let i=0;i<N;i++){ const a=fr(i,1,0,-9,.42), b=fr(i,1,0,-9,.44); a.visible=b.visible=false; A1.push([a,b]); }
    const ring=one(keep(new THREE.RingGeometry(.42,.52,40)), flat(0xffffff,{transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),0,2.3,.5); let lv=-1, sh=0;
    const D=1.15, TT=N*D+1.6, top=1.86; let was=-1; ani.push((t,dt)=>{ const T=t%TT, i=Math.min(N-1,Math.floor(T/D)), u=T-i*D, end=T>(N-1)*D+.1, s=SZ[Math.min(10,i)];
      A1.forEach(([a,b],j)=>{ a.visible=j===i; b.visible=j===i && !end; }); const [a,b]=A1[i], pp=u<.28?1+.35*Math.sin(u/.28*PI):1, y=top+s*.5; a.position.y=y+Math.abs(Math.sin(t*3.2))*.02; a.scale.setScalar(s*pp); a.rotation.z=Math.sin(t*2.4)*.08;
      if(!end){ const f=clamp((u-.35)/.72,0,1); b.scale.setScalar(s); b.position.y=y+s*.9+(1-f*f)*1.5; b.visible=u>.35; }
      if(was!==i){ if(was>=0){ pop(0,y,.6,low?5:9,end||i===N-1?1.7:1); sh=.45; } was=i; } sh=Math.max(0,sh-dt); ring.material.opacity=sh*1.6; ring.scale.setScalar((1.5-sh*1.6)*(.5+s)); ring.position.y=y;
      arm(me,"L",-2.72,.42+s*.18,dt); arm(me,"R",-2.72,-.42-s*.18,dt); me.g.scale.set(1.05*(1+.03*(u<.2?1:0)),1.05*(1-.05*(u<.2?Math.sin(u/.2*PI):0)),1.05); me.face(i>=N-2?"wow":i>=6?"grin":"smile"); me.g.rotation.y=Math.sin(t*.9)*.12; });
    F.w=4.1; F.h=3.1; F.cy=1.45; },
  /* ── 🔴 4줄 팡 ── */
  c4(){ inn(); win(-1.75,2.25,-2.5,1.1,1.1); lamp(1.7,2.35,-1.3); plant(2.25,-1.6,1.25); const CO=5, RO=4, G=.36, bxX=-(CO-1)/2*G, by=.98;
    bx(2.7,.12,1.05,0xb9804f,0,.62,-.35,null,.04); [[-1.15,.0],[1.15,.0],[-1.15,-.7],[1.15,-.7]].forEach(([x,z])=>bx(.12,.58,.12,0x8f5c36,x,.29,z,null,.02));
    const t=tex(320,256,(g,w,h)=>{ g.fillStyle="#3f6ef0"; g.fillRect(0,0,w,h); g.globalCompositeOperation="destination-out"; for(let c=0;c<CO;c++) for(let r=0;r<RO;r++){ g.beginPath(); g.arc(32+c*64,32+r*64,24,0,7); g.fill(); } g.globalCompositeOperation="source-over"; g.lineWidth=5; for(let c=0;c<CO;c++) for(let r=0;r<RO;r++){ g.strokeStyle="#2a4fc0"; g.beginPath(); g.arc(32+c*64,32+r*64,25.5,0,7); g.stroke(); } });
    const BZ=-.35; [.09,-.09].forEach(z=>pic(CO*G,RO*G,t,0,by+(RO-1)/2*G-.12,BZ+z,{side:THREE.DoubleSide,alphaTest:.4,transparent:false})); [-1,1].forEach(s=>bx(.1,RO*G+.36,.3,0x2a4fc0,s*(CO*G/2+.05),by+.42,BZ,null,.03)); bx(CO*G+.2,.1,.34,0x2a4fc0,0,by-.33,BZ,null,.03);
    const dg=keep(new THREE.CylinderGeometry(.145,.145,.09,24)); dg.rotateX(PI/2); const MR=mat(0xf5525c,{roughness:.45}), MY=mat(0xffce45,{roughness:.45}), DS=[]; [[0,0,0],[0,1,1],[1,0,0],[4,0,1],[2,0,0],[2,1,1],[3,0,0]].forEach(([c,r,k2],i)=>{ if(i===3){ } const m=one(dg,k2?MY:MR,0,-9,BZ); DS.push({m,c,r,at:.5+i*.72}); });
    const wr=keep(new THREE.RingGeometry(.09,.13,28)), WM=flat(0xffffff,{transparent:true,opacity:0}), WR=[0,1,2,3].map(c=>one(wr,WM,bxX+c*G,by-.12,BZ+.11));
    const B=(window.CPA&&CPA.BOTS&&CPA.BOTS[0])||{av:{skin:1,hair:"bun",hc:3,style:"dress",top:6,pc:5,hat:"none"}}, me=kid(o.av,-1.32,.12,.75,1), fo=kid(B.av,1.32,.12,-.75,1), D=8.6; let won=0;
    const dR=new THREE.Mesh(dg,MR), dY=new THREE.Mesh(dg,MY); [dR,dY].forEach(d=>d.scale.setScalar(.85)); hand(me,dR); hand(fo,dY,1);
    ani.push((t,dt)=>{ const T=t%D; DS.forEach((d,i)=>{ const u=T-d.at, y=by-.12+d.r*G, top=by+RO*G+.12; d.m.visible=u>0; if(u>0){ let q=top-4.2*u*u; if(q<y){ const v=u-Math.sqrt((top-y)/4.2); q=y+Math.max(0,Math.abs(Math.sin(v*11))*.09*Math.exp(-v*6)); } if(T>7.6) q-=Math.pow(T-7.6,2)*6; d.m.position.set(bxX+d.c*G,q,BZ); } });
      const nx=DS.findIndex(d=>d.at>T-.05), mine=nx>=0&&nx%2===0, w=T>5.35&&T<7.7; if(w&&!won){ won=1; pop(-.2,1.5,.2,low?10:20,1.3); } if(T<1) won=0; WM.opacity=w?.55+.45*Math.sin(t*11):0;
      if(w){ arm(me,"L",-2.75+Math.sin(t*13)*.12,.35,dt); arm(me,"R",-2.75+Math.sin(t*13)*.12,-.35,dt); me.face("grin"); me.g.position.y=Math.abs(Math.sin(t*8))*.12; arm(fo,"L",-2.2,-.75,dt); arm(fo,"R",-2.2,.75,dt); fo.face("wow"); }
      else { me.g.position.y=0; me.face("smile"); fo.face("smile"); arm(me,"R",mine?-1.75:-.25,mine?-.25:0,dt,7); arm(me,"L",0,0,dt,7); arm(fo,"L",(nx>=0&&!mine)?-1.75:-.25,(nx>=0&&!mine)?.25:0,dt,7); arm(fo,"R",0,0,dt,7); fo.g.rotation.y=-.75+Math.sin(t*1.3)*.05; me.g.rotation.y=.75+Math.sin(t*1.5)*.05; }
      dR.visible=!w&&mine; dY.visible=!w&&nx>=0&&!mine; });
    F.w=3.75; F.h=2.7; F.cy=1.15; F.y=1.5; },
  /* ── 🎨 그림 맞히기 ── */
  draw(){ inn(); const W=256,H=208, ct=tex(W,H,(g)=>{ g.fillStyle="#fffdf6"; g.fillRect(0,0,W,H); });
    /* 벽 그림 액자 · 물감 통 · 큰 연필 */
    const fr=(x,y,w,h,f)=>{ bx(w+.14,h+.14,.08,0xa9683c,x,y,-2.46,null,.02); pic(w,h,tex(128,Math.round(128*h/w),f),x,y,-2.4); };
    fr(-1.95,2.45,.9,.7,(g,w,h)=>{ g.fillStyle="#bfe9ff"; g.fillRect(0,0,w,h); g.fillStyle="#7fcf6f"; g.beginPath(); g.ellipse(w*.4,h*1.1,w*.7,h*.5,0,0,7); g.fill(); g.fillStyle="#ffd23f"; g.beginPath(); g.arc(w*.78,h*.26,13,0,7); g.fill(); }); fr(-.75,2.7,.62,.62,(g,w,h)=>{ g.fillStyle="#ffe1ec"; g.fillRect(0,0,w,h); g.fillStyle="#ff5f7d"; g.beginPath(); g.moveTo(w/2,h*.8); g.bezierCurveTo(-w*.1,h*.4,w*.25,h*.05,w/2,h*.36); g.bezierCurveTo(w*.75,h*.05,w*1.1,h*.4,w/2,h*.8); g.fill(); }); fr(2.0,2.55,.8,.8,(g,w,h)=>{ g.fillStyle="#fff3c4"; g.fillRect(0,0,w,h); ["#ff5f6d","#ff9a3d","#ffd23f","#5fc46a","#4aa8f0"].forEach((c,i)=>{ g.strokeStyle=c; g.lineWidth=8; g.beginPath(); g.arc(w/2,h*.8,w*.42-i*8,PI,0); g.stroke(); }); });
    bx(1.5,.1,.55,0xb9804f,2.05,.72,-1.75,null,.03); [[1.45],[2.65]].forEach(([x])=>bx(.1,.68,.42,0x8f5c36,x,.34,-1.75,null,.02)); [[1.55,0xff5f6d],[1.9,0xffce45],[2.25,0x4aa8f0]].forEach(([x,c])=>{ cy(.14,.13,.26,0xe8edf4,x,.9,-1.7); cy(.12,.12,.03,c,x,1.03,-1.7); add(new THREE.SphereGeometry(.05,10,8),c,x+.1,.96,-1.58,null,[1,1.8,.6]); });
    cy(.12,.11,1.7,0xffc83d,-2.35,.85,-1.5,[0,0,.12],6); add(new THREE.ConeGeometry(.12,.3,6),0xf5d3a4,-2.455,1.84,-1.5,[0,0,.12]); add(new THREE.ConeGeometry(.045,.11,6),0x3b2433,-2.47,1.95,-1.5,[0,0,.12]);
    [[-1.3,.5,0xff8fa8],[1.0,1.0,0x8fd0f5],[1.6,.2,0xffdf7a]].forEach(([x,z,c])=>add(new THREE.CylinderGeometry(.2,.2,.012,18),c,x,.012,z,null,[1.2,1,.7]));
    /* 이젤 */
    const EX=-.62, EY=1.42, EZ=-.55; [[-.42,.08],[.42,-.08]].forEach(([a,r])=>bx(.08,2.25,.08,0xa9683c,EX+a,1.08,EZ-.12,[-.1,0,r],.02)); bx(.08,2.1,.08,0x8f5c36,EX,1.02,EZ-.55,[.22,0,0],.02); bx(1.5,.08,.2,0xa9683c,EX,EY-.6,EZ+.02,null,.02); bx(1.5,1.24,.05,0x8f5c36,EX,EY,EZ-.045,[-.09,0,0],.02);
    const cv=pic(1.4,1.14,ct,EX,EY,EZ,{transparent:false,alphaTest:0}); cv.rotation.x=-.09;
    /* 그림 셋 — 선이 차례로 그려짐 */
    const C2=(x,y,r,a,b)=>{ const L2=[]; for(let i=0;i<=22;i++){ const u=(a||0)+((b==null?PI*2:b)-(a||0))*i/22; L2.push([x+Math.cos(u)*r,y+Math.sin(u)*r]); } return L2; };
    const ART=[ [["#ff9a3d",C2(128,112,62)],["#ff9a3d",[[78,76],[72,26],[112,54]]],["#ff9a3d",[[146,54],[184,26],[178,76]]],["#3b2433",C2(106,104,6)],["#3b2433",C2(150,104,6)],["#ff5f7d",C2(128,126,5)],["#3b2433",C2(118,132,10,0,PI)],["#3b2433",C2(138,132,10,0,PI)],["#3b2433",[[74,120],[36,112]]],["#3b2433",[[74,132],[38,140]]],["#3b2433",[[182,120],[220,112]]],["#3b2433",[[182,132],[218,140]]]],
      [["#ffb21c",C2(204,44,20)],["#8a5a3c",[[60,186],[60,108],[176,108],[176,186],[60,186]]],["#f04a55",[[44,110],[118,48],[192,110],[44,110]]],["#4aa8f0",[[104,186],[104,142],[132,142],[132,186]]],["#ffb21c",[[74,124],[92,124],[92,142],[74,142],[74,124]]],["#4fb45a",[[10,188],[246,188]]],["#4fb45a",C2(216,160,20)],["#8a5a3c",[[216,180],[216,190]]]],
      [["#4aa8f0",C2(112,108,58)],["#4aa8f0",[[166,96],[220,60],[214,108],[220,156],[166,122]]],["#3b2433",C2(82,96,6)],["#ff5f7d",C2(70,120,14,.2,2.2)],["#ffb21c",C2(120,108,26,-1.2,1.2)],["#ffb21c",C2(136,108,26,-1.2,1.2)],["#9ad8ff",C2(34,60,9)],["#9ad8ff",C2(48,34,6)]] ];
    const cr=new THREE.Group(); { const b=new THREE.Mesh(keep(new THREE.CylinderGeometry(.036,.036,.3,12)),mat(0xe8384c)), c=new THREE.Mesh(keep(new THREE.ConeGeometry(.036,.1,12)),mat(0xe8384c)); b.position.y=-.02; c.position.y=-.21; c.rotation.x=PI; cr.add(b); cr.add(c); cr.rotation.set(-1.2,0,-.3); }
    const me=kid(o.av,.72,.18,-.95,1.05); hand(me,cr); let ai=-1, st=0, sp3=0, hold=0, lx=128, ly=100;
    ani.push((t,dt)=>{ const g=ct.g; if(ai<0 || hold>2.1){ ai=(ai+1)%3; st=0; sp3=0; hold=0; g.fillStyle="#fffdf6"; g.fillRect(0,0,W,H); ct.needsUpdate=true; }
      const A=ART[ai]; if(st<A.length){ let q=dt*230; g.lineCap=g.lineJoin="round"; g.lineWidth=8; while(q>0 && st<A.length){ const [c,L2]=A[st], i=Math.floor(sp3); if(i>=L2.length-1){ st++; sp3=0; q-=16; continue; } const a=L2[i], b=L2[i+1], d=Math.hypot(b[0]-a[0],b[1]-a[1])||1, f=sp3-i, s=Math.min(1-f,q/d); g.strokeStyle=c; g.beginPath(); g.moveTo(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f); g.lineTo(lx=a[0]+(b[0]-a[0])*(f+s),ly=a[1]+(b[1]-a[1])*(f+s)); g.stroke(); sp3+=s+1e-4; q-=s*d; } ct.needsUpdate=true; if(st>=A.length) pop(EX,EY+.3,EZ+.4,low?8:16,1.2);
        arm(me,"R",-1.62-(110-ly)/H*.9,-.1+(lx-128)/W*.5,dt,18); arm(me,"L",.05,0,dt); me.face("smile"); me.g.position.y=0; me.g.rotation.y=-.95; }
      else { hold+=dt; arm(me,"L",-2.7+Math.sin(t*13)*.12,.35,dt); arm(me,"R",-2.7+Math.sin(t*13)*.12,-.35,dt); me.face("grin"); me.g.position.y=Math.abs(Math.sin(t*8))*.11; me.g.rotation.y+=(-.15-me.g.rotation.y)*Math.min(1,dt*8); } });
    F.w=3.2; F.h=2.7; F.cy=1.2; F.y=1.45; },
  /* ── 🟦 발판 게임 ── */
  grid(){ inn({z:-3.4}); const N=5, T=.72, G=keep(rbox(T*.94,.14,T*.94,.05).clone()), X0=-(N-1)/2*T, Z0=-2.35, TM=[], CB=new THREE.Color(0x2f8cff).convertSRGBToLinear(), CR=new THREE.Color(0xff3358).convertSRGBToLinear(), CG=new THREE.Color(0x2fd866).convertSRGBToLinear(), CD=new THREE.Color(0x343a86).convertSRGBToLinear(), CO=new THREE.Color(0xffa53d).convertSRGBToLinear();
    const M=new THREE.InstancedMesh(G,flat(0xffffff),N*N); junk.push(M); const m4=new THREE.Matrix4(); for(let i=0;i<N*N;i++){ m4.makeTranslation(X0+(i%N)*T,.05,Z0+Math.floor(i/N)*T); M.setMatrixAt(i,m4); M.setColorAt(i,CD); TM.push(0); } S.add(M); bx(N*T+.3,.12,N*T+.3,0x4f5bd8,0,.0,Z0+(N-1)/2*T,null,.04);
    [-1,1].forEach(s=>{ bx(.8,1.7,.6,0x4248a0,s*2.45,.85,-2.4,null,.06); [[.5,.26],[1.2,.18]].forEach(([y,r])=>{ cy(r,r,.06,0x1a1c40,s*2.45,y,-2.08,[PI/2,0,0]); cy(r*.55,r*.55,.08,0x7fe0ff,s*2.45,y,-2.07,[PI/2,0,0]); }); });
    const bg=keep(new THREE.BoxGeometry(.26,1,.05)), BR=[], BM=[0x57c7ff,0x7f8cff,0xb98cff,0xff7fc8,0xffb04a,0xffe05a,0x7fe08a].map(c=>flat(c)); for(let i=0;i<13;i++){ const m=one(bg,BM[i%7],-2.0+i*.335,1.4,-3.28); BR.push(m); }
    const me=kid(o.av,0,-2.35+2*T,0,1.0); me.g.position.y=.12; const li=2; ani.push((t,dt)=>{ const D=2.7, P2=t%D, line=(P2-.35)/.27-1, ln=Math.floor(line); let ch=false;
      for(let i=0;i<N*N;i++){ const x=i%N, z=Math.floor(i/N), safe=(x+z*2+Math.floor(t/D))%7===0, c=z===ln?CR:z===ln+1&&ln+1<N&&ln>=-1?CO:safe?CG:((x*3+z*5+Math.floor(t*.9))%4===0?CD:CB); M.setColorAt(i,c); } M.instanceColor.needsUpdate=true;
      const u=line-li+.35, j=clamp(u/1.9,0,1), y=j>0&&j<1?Math.sin(j*PI)*.62:0; me.g.position.y=.12+y; me.sh.position.y=.125; if(y>.02){ arm(me,"L",-2.5,.5,dt,20); arm(me,"R",-2.5,-.5,dt,20); me.face("grin"); me.legL.rotation.x=-.5; me.legR.rotation.x=.45; } else { const q=Math.sin(t*7)*.35; arm(me,"L",q,.12,dt); arm(me,"R",-q,-.12,dt); me.legL.rotation.x=me.legR.rotation.x=0; me.face("smile"); }
      BR.forEach((m,i)=>{ const h=.35+1.15*Math.abs(Math.sin(t*2.4+i*.6))*(.6+.4*Math.sin(t*1.1+i)); m.scale.y=h; m.position.y=1.12+h/2; }); });
    F.w=3.5; F.h=2.7; F.cy=1.05; F.y=2.5; },
  /* ── 🃏 컬러팡 ── */
  card(){ inn(); win(-1.9,2.3,-2.5,1.05,1.05); win(1.9,2.3,-2.5,1.05,1.05); lamp(-1.0,2.3,-1.0); lamp(1.0,2.3,-1.0); const CZ=.15, TY=.76;
    cy(1.16,1.1,.1,0x9a5f38,0,TY-.02,CZ,null,40); cy(1.05,1.05,.04,0x3f9a78,0,TY+.035,CZ,null,40); cy(.16,.3,.72,0x8f5c36,0,.36,CZ); cy(.55,.6,.08,0x8f5c36,0,.04,CZ);
    const COL=["#f04a55","#ffc22e","#3fb563","#3f98f0"], cardT=(c,n)=>tex(96,140,(g)=>{ const R=(x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.fill(); }; g.fillStyle="#fffdf6"; R(0,0,96,140,14); g.fillStyle=c; R(7,7,82,126,10); g.save(); g.translate(48,70); g.rotate(-.45); g.fillStyle="#fffdf6"; g.beginPath(); g.ellipse(0,0,29,46,0,0,7); g.fill(); g.restore(); g.fillStyle=c; g.font="900 46px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(n,48,73); });
    const TX=COL.map((c,i)=>cardT(c,[7,3,5,2][i])), BK=tex(96,140,(g)=>{ g.fillStyle="#fffdf6"; g.fillRect(0,0,96,140); g.fillStyle="#7a4fa0"; g.fillRect(8,8,80,124); g.fillStyle="#ffce45"; g.font="54px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText("★",48,72); }), cg=keep(new THREE.PlaneGeometry(.3,.44)), CM=TX.map(t=>flat(0xffffff,{map:t,side:THREE.DoubleSide,transparent:true,alphaTest:.3})), KM=flat(0xffffff,{map:BK,side:THREE.DoubleSide});
    for(let i=0;i<3;i++) bx(.3,.03,.44,0x7a4fa0,.42,TY+.075+i*.03,CZ-.25,null,.005); { const t=one(cg,KM,.42,TY+.155,CZ-.25); t.rotation.x=-PI/2; }
    const BT=(window.CPA&&CPA.BOTS)||[], me=kid(o.av,0,-1.1,0,1.08), l=kid((BT[0]||{av:{hair:"bun",hc:6,style:"dress",top:6}}).av,-1.36,-.2,.95,1), r=kid((BT[1]||{av:{hair:"short",hc:1,style:"hoodie",top:3,hat:"cap"}}).av,1.36,-.2,-.95,1);
    const fan=(A,back)=>{ const g=new THREE.Group(); for(let i=0;i<4;i++){ const m=new THREE.Mesh(cg,back?KM:CM[i]); m.position.set((i-1.5)*.1,.1-Math.abs(i-1.5)*.02,i*.006); m.rotation.z=-(i-1.5)*.2; m.scale.setScalar(.82); g.add(m); } S.add(g); return g; };
    const f0=fan(me); f0.position.set(-.3,.86,-.78); f0.rotation.set(-.35,.15,.12); f0.scale.setScalar(.82); [[l,-.94,.5],[r,.94,-.5]].forEach(([A,x,ry])=>{ const g=fan(A,1); g.position.set(x,.8,.2); g.rotation.set(-.3,ry,0); g.scale.setScalar(.62); });   /* (v777) 카드가 친구 얼굴을 가리던 것 → 낮고 작게 */
    const PL=[]; for(let i=0;i<5;i++){ const m=one(cg,CM[i%4],0,-9,CZ); PL.push(m); } const FR=[[.25,1.05,-.7],[1.05,1.0,.05],[-1.05,1.0,.05]]; let c0=-1;
    ani.push((t,dt)=>{ const D=1.25, n=Math.floor(t/D), u=(t%D)/D, who=n%3; for(let i=0;i<5;i++){ const age=n-i, m=PL[((age%5)+5)%5]; if(age<0){ m.position.y=-9; continue; } const w=age%3, a=FR[w], k=i===0?ease(clamp(u/.42,0,1)):1; m.material=CM[age%4]; const ex=-.18+((age*7)%5-2)*.025, ez=CZ+.12+((age*3)%5-2)*.025; m.position.set(a[0]+(ex-a[0])*k, a[1]+(TY+.07+(4-i)*.008-a[1])*k+Math.sin(k*PI)*.42, a[2]+(ez-a[2])*k); m.rotation.set(-PI/2*k, 0, (1-k)*5+((age*11)%7-3)*.09); }
      if(c0!==n && u>.42){ c0=n; pop(-.18,TY+.14,CZ+.12,low?3:6,.7); }
      [[me,0],[r,1],[l,2]].forEach(([A,w])=>{ const on=who===w&&u<.5; arm(A,"R",on?-1.75:-1.05,on?-.1:.35,dt,12); arm(A,"L",-1.05,-.35,dt,12); A.face(on?"grin":"smile"); A.g.position.y=(A===me?.17:0)+(on?Math.sin(clamp(u/.4,0,1)*PI)*.05:0); }); me.g.rotation.y=Math.sin(t*.8)*.08; });
    F.w=3.95; F.h=2.35; F.cy=1.02; F.y=1.95; },
  /* ── 💦 물총 아레나 ── */
  arena(){ S.fog=null; add(new THREE.PlaneGeometry(30,14),P.wall,0,5,-7); bx(34,.1,18,0xffe3a1,0,-.05,0,null,0); add(new THREE.CylinderGeometry(3.4,3.4,.06,40),0x5fc4f5,.6,.01,-3.2,null,[1.25,1,.62]); add(new THREE.CylinderGeometry(3.62,3.62,.04,40),0xffffff,.6,0,-3.2,null,[1.25,1,.62]);
    [[-2.6,2.9,-6],[1.7,3.4,-6.3],[3.4,2.6,-6]].forEach(([x,y,z])=>[[0,0,.42],[.42,-.06,.32],[-.42,-.08,.3]].forEach(([a,b,r])=>add(new THREE.SphereGeometry(r,14,10),0xffffff,x+a,y+b,z,null,[1.25,.85,.4])));
    const palm=(x,z,s)=>{ for(let i=0;i<5;i++) cy(.09*s,.115*s,.42*s,i%2?0xb98352:0xa9713f,x+i*i*.012*s,.2*s+i*.38*s,z,[0,0,-.05*i],10); for(let i=0;i<7;i++){ const a=i/7*PI*2; add(new THREE.SphereGeometry(.5*s,10,6),i%2?0x57b85e:0x46a653,x+.2*s+Math.cos(a)*.4*s,2.02*s,z+Math.sin(a)*.4*s,[0,-a,-.35],[1,.13,.34]); } sp(.09*s,0x8a5a3c,x+.12*s,1.85*s,z+.12*s); };
    palm(-2.15,-2.6,1.25); palm(2.55,-3.6,1.1); bx(1.5,.5,.4,0xff7f6a,-1.7,.25,-1.7,[0,.25,0],.18); bx(1.5,.5,.4,0xffce45,1.95,.25,-1.35,[0,-.3,0],.18); add(new THREE.TorusGeometry(.42,.15,12,26),0xff8fb4,1.6,.12,-3.0,[PI/2,0,0]);
    const me=kid(o.av,-.72,.25,.72,1.08), g=new THREE.Group(), wa=mat(0x57c7ff,{roughness:.35,transparent:true,opacity:.92}); [[rbox(.11,.13,.42,.03),0xff8a3d,0,0,.12],[rbox(.08,.18,.09,.02),0xffb46a,0,-.12,-.02]].forEach(([q,c,x,y,z])=>{ const m=new THREE.Mesh(q,mat(c)); m.position.set(x,y,z); g.add(m); }); { const t=new THREE.Mesh(keep(new THREE.CylinderGeometry(.075,.075,.26,14)),wa); t.rotation.x=PI/2; t.position.set(0,.13,.06); g.add(t); const n=new THREE.Mesh(keep(new THREE.CylinderGeometry(.03,.045,.12,12)),mat(0xffd23f)); n.rotation.x=PI/2; n.position.set(0,.02,.38); g.add(n); } g.rotation.x=1.5; hand(me,g);
    const BC=[0xff6f7d,0xffce45,0x7fd36f], TG=BC.map((c,i)=>{ const G2=new THREE.Group(), b=new THREE.Mesh(keep(new THREE.SphereGeometry(.27,20,16)),mat(c,{roughness:.3})); b.scale.y=1.12; const k2=new THREE.Mesh(keep(new THREE.ConeGeometry(.05,.07,8)),mat(c)); k2.position.y=-.32; const s=new THREE.Mesh(keep(new THREE.CylinderGeometry(.008,.008,.7,5)),flat(0xffffff)); s.position.y=-.68; G2.add(b); G2.add(k2); G2.add(s); S.add(G2); return {g:G2, x:[.75,1.35,.35][i], y:[1.5,2.05,2.35][i], z:-1.1-i*.25}; });
    const DR=[], dg2=keep(new THREE.SphereGeometry(.055,10,8)); for(let i=0;i<9;i++) DR.push(one(dg2,wa)); const wp=V(); let hit=-1;
    ani.push((t,dt)=>{ const D=1.9, n=Math.floor(t/D), u=t%D, i=n%3, T=TG[i]; TG.forEach((q,j)=>{ const gone=j===i&&u>.92, back=j===(i+2)%3?clamp(u/.5,0,1):1; q.g.visible=!gone; q.g.position.set(q.x+Math.sin(t*1.2+j*2)*.05,q.y+Math.sin(t*1.7+j)*.07,q.z); q.g.scale.setScalar(ease(back)*(j===i&&u>.8?1+(u-.8)*2:1)); });
      const a=Math.atan2(T.x-me.g.position.x, T.z-me.g.position.z), up=Math.atan2(T.y-1.0, 2.0); me.g.rotation.y+=(clamp(a,.2,1.9)-.25-me.g.rotation.y)*Math.min(1,dt*7); const kick=u>.35&&u<.9?Math.sin(t*46)*.03:0; arm(me,"R",-1.55-up*.7+kick,-.05,dt,14); arm(me,"L",-.2,.1,dt); me.face(u>.92&&u<1.7?"grin":"smile"); me.g.position.y=u>.95&&u<1.35?Math.sin((u-.95)/.4*PI)*.12:0;
      g.getWorldPosition(wp); DR.forEach((d,j)=>{ const q=clamp((u-.35-j*.045)/.32,0,1); d.visible=q>0&&q<1; d.position.set(wp.x+(T.x-wp.x)*q, wp.y+.08+(T.y-wp.y-.08)*q+Math.sin(q*PI)*.14, wp.z+(T.z-wp.z)*q); d.scale.setScalar(1.25-j*.06); });
      if(u>.92 && hit!==n){ hit=n; pop(T.x,T.y,T.z,low?9:18,1.3); } });
    F.w=3.5; F.h=2.8; F.cy=1.3; F.y=1.5; }
  };
  (STAGE[k]||STAGE.bowl)(); if(L.length) S.add(bake(L));
  S.traverse(m=>{ if(m.isMesh){ m.castShadow=false; m.receiveShadow=false; } });
  let t=0, cw=0, ch=0, box=null;
  /* 메뉴 판이 가리지 않는 자리(위쪽 · 가로 화면은 왼쪽)에 무대가 꽉 차게 */
  function fit(){ const w=innerWidth, h=innerHeight, r=box||{x:0,y:0,w,h}; cam.aspect=w/h; const A=r.w/r.h, tv=Math.tan(cam.fov*PI/360), need=Math.max(F.h, F.w/A), d=need/2/tv*(h/r.h); cam.position.set(F.x||0, F.y+(F.y-F.cy)*.15, Math.min(26,d)); cam.lookAt(F.cx, F.cy, -.3); cam.setViewOffset(w,h, w/2-(r.x+r.w/2), h/2-(r.y+r.h/2), w,h); cam.updateProjectionMatrix(); }
  const st={k, scene:S, cam, on:true, t:0, setBox(b){ box=b; cw=0; },
    tick(dt){ if(!st.on) return; if(cw!==innerWidth||ch!==innerHeight){ cw=innerWidth; ch=innerHeight; fit(); } t+=calm()?dt*.0:dt; st.t=t; for(let i=0;i<ani.length;i++) ani[i](t,dt); },
    drop(){ st.on=false; S.traverse(m=>{ if(m.isMesh && m.userData && m.userData.fbk && m.geometry) try{ m.geometry.dispose(); }catch(e){} }); junk.forEach(x=>{ try{ x.dispose(); }catch(e){} }); } };
  for(let i=0;i<3;i++) st.tick(.001); if(calm()){ t=.4; ani.forEach(f=>f(t,.3)); } return st; }

const api={
  show(k,o){ if(OFF) return null; if(C && C.k===k){ C.on=true; return C; } api.drop(); try{ C=make(k,o||{}); }catch(e){ console.warn("MST",k,e); C=null; } return C; },
  hide(){ if(C) C.on=false; }, drop(){ if(C){ try{ C.drop(); }catch(e){} C=null; } },
  get on(){ return !!(C && C.on); }, get cur(){ return C; }, tick(dt){ if(C) C.tick(dt); }, get scene(){ return C&&C.scene; }, get cam(){ return C&&C.cam; }, get off(){ return OFF; } };
return api;
})();
