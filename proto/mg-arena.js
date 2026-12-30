/* ═════════ (v590) 💦 물총 아레나 — 1인칭 · 아스날(Arsenal) 규칙 · 아레나 무브
   사용자: 「아레나 무브도 만들 수 있어? 1인칭이라 잘 만들어야 할 텐데」 · 참고 = Arsenal (로블록스) → 물총 버전 (아이들 게임이라 「흠뻑」 젖으면 다시 나옴)
   규칙: 한 명을 흠뻑 적실 때마다 다음 무기 (8단계) → 마지막 🔨 뿅망치로 맞히면 우승 · 5분 끝나면 가장 멀리 간 사람 · 도움 2번 = 한 단계
   아레나 무브: 빠른 달리기 · 🛝 슬라이드(속도 붙음) · 슬라이드 점프(속도 그대로) · 착지 순간 점프 = 속도 유지(버니합) · 공중에서 방향 틀기 · 💧 분수 발판(높이 튀어 오름)
   조작: 왼손 = 아무 데나 끌어 움직이기 · 오른손 = 화면 끌어 둘러보기 · 💦 버튼 = 쏘기(누른 채 끌면 조준도) · 점프 · 슬라이드 / 키보드 WASD · 마우스(클릭하면 잠금) · 스페이스 · Shift
   손 도움(터치): 적 위에서 조준이 살짝 느려짐 · 거의 맞을 때 살짝 끌어당김 · (고르면) 자동 쏘기 */
/* (v777) 🧩 옛 화면 + 새 게임 파일 섞임 막기 — 마을에 있는 동안 새 버전이 깔리면 옛 mg-core 가 새 게임 파일을 받음(볼링이 「안 열렸어요」만 되풀이) → 마을을 한 번 새로 엶 (1분에 한 번만 · 새 mg-core 는 MG.fresh 가 있음) */
(function(){ try{ if(!window.MG || MG.fresh) return; var t=+sessionStorage.getItem("hy_rl")||0; if(Date.now()-t<60000) return; sessionStorage.setItem("hy_rl", String(Date.now())); location.reload(); }catch(e){} })();
(()=>{ if(typeof MG==="undefined" || typeof THREE==="undefined") return;
const V3=THREE.Vector3, D2R=Math.PI/180;
const WP=[
  {k:"pistol",  ic:"🔫", nm:"물권총",    t:"hs",    dmg:34, rate:.30, spr:.7,  rng:60, col:0xff9a3d, tk:0x46b3ff, pref:10},
  {k:"duo",     ic:"✌️", nm:"쌍권총",    t:"hs",    dmg:20, rate:.12, spr:1.5, rng:50, col:0xff6b9a, tk:0x7fe0ff, pref:9},
  {k:"shot",    ic:"🌊", nm:"물대포",    t:"hs",    dmg:15, rate:.78, spr:5.5, rng:24, col:0x3ccf6a, tk:0x46b3ff, pref:5, n:7},
  {k:"smg",     ic:"💦", nm:"연발 물총", t:"hs",    dmg:11, rate:.075,spr:2.3, rng:45, col:0xffc93d, tk:0xb28dff, pref:9},
  {k:"snipe",   ic:"🎯", nm:"저격 물총", t:"snipe", dmg:100,rate:.95, spr:0,   rng:90, col:0x4f7fff, tk:0xffffff, pref:18},
  {k:"balloon", ic:"🎈", nm:"물풍선",    t:"proj",  dmg:90, rate:.85, spr:0,   rng:40, col:0xff7aa8, tk:0xffd23f, pref:11},
  {k:"wave",    ic:"🌀", nm:"파도 대포", t:"beam",  dmg:8,  rate:.09, spr:1.2, rng:16, col:0x2ec4c4, tk:0x7fe0ff, pref:7},
  {k:"hammer",  ic:"🔨", nm:"뿅망치",    t:"melee", dmg:100,rate:.5,  spr:0,   rng:2.8, col:0xff4d6d, tk:0xffd23f, pref:0}];
const LAST=WP.length-1;
/* (v775) 무기가 아닌 것으로 적셨을 때 (번호가 음수 = 뿅망치 우승으로 안 셈) · 🌈 보급 상자 무기 */
const XW={"-1":{k:"xbar",ic:"🛢️",nm:"터지는 물통"},"-2":{k:"xbal",ic:"🎈",nm:"물풍선"},"-3":{k:"xrain",ic:"🌈",nm:"무지개 물대포"},"-9":{k:"hammer",ic:"🔨",nm:"뿅망치"}}, wpOf=i=>WP[i]||XW[i]||WP[0];
const SUPW={k:"wave", super:1, ic:"🌈", nm:"무지개 물대포", t:"beam", dmg:17, rate:.07, spr:1.6, rng:30, pref:7}, wpn=a=>a.su>0?SUPW:WP[a.wi], wiOf=a=>a.su>0?-3:a.wi;
const BOTS=[
  {nm:"Tom",  av:{skin:1, hair:"short", hc:1, style:"overalls", top:3, pc:2, hat:"straw", acc:"none"}},
  {nm:"Lily", av:{skin:0, hair:"bun", hc:6, style:"dress", top:6, pc:5, hat:"none", acc:"ribbon"}},
  {nm:"Sam",  av:{skin:2, hair:"short", hc:0, style:"hoodie", top:1, pc:1, hat:"beanie", acc:"none"}},
  {nm:"Joe",  av:{skin:1, hair:"spiky", hc:4, style:"tee", top:7, pc:2, hat:"cap", acc:"glasses"}},
  {nm:"Zoe",  av:{skin:3, hair:"pigtails", hc:3, style:"tee", top:4, pc:4, hat:"none", acc:"flower"}},
  /* (v775) 혼자 하기 = 여덟 명 (전 여섯 · 50×50m 맵이 휑했음) · 같이 하기는 그대로 여섯 */
  {nm:"Max",  av:{skin:1, hair:"short", hc:2, style:"tee", top:2, pc:1, hat:"cap", acc:"none"}},
  {nm:"Amy",  av:{skin:0, hair:"bun", hc:3, style:"overalls", top:5, pc:3, hat:"none", acc:"none"}}];
/* bvb = 봇끼리 맞힐 때 물 양 (봇끼리 너무 빨리 끝나지 않게 — 아이가 따라잡을 시간) */
const DIFF={easy:{err:6.5, react:.9, turn:4, fire:1.7, spd:.78, gang:1, bvb:.35, dm:.6}, normal:{err:3.8, react:.55, turn:6.5, fire:1.3, spd:.88, gang:2, bvb:.38, dm:.85}, hard:{err:2.1, react:.32, turn:10, fire:1.05, spd:.96, gang:3, bvb:.5, dm:1}};
/* 움직임 (m · 초) */
const GRAV=22, JV=8.1, MAXS=7.6, ACC=11, FRIC=6.2, STOP=2.6, AIRACC=14, AIRCAP=1.05, SLFRIC=0.5, SLBOOST=4.4, SLMAX=15.5, SLCD=0.85, HCAP=17, STEP=0.55, HW=0.34, HH=1.75, HS=1.05, EYE=1.48, EYES=0.92, PADV=13.2;
const MATCH=300, RESP=2.6, PROT=1.6;

/* ════ (v760) 겉모습 — 무늬 · 바닥 그늘 · 벽화 · 스티커. 부딪힘 상자(BOX)·길·무기·규칙과는 상관없음 (그림만) ════ */
const GX=(()=>{ const N=256, C={};
  const rnd=s=>{ let a=s|0; return ()=>{ a=(a+0x6D2B79F5)|0; let t=Math.imul(a^a>>>15,1|a); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; };
  const cvs=(w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h||w; return c; }, gy=v=>"rgb("+v+","+v+","+v+")";
  const mk=(c,rep)=>{ const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; if(rep!==false) t.wrapS=t.wrapT=THREE.RepeatWrapping; try{ t.anisotropy=Math.min(4, renderer.capabilities.getMaxAnisotropy()); }catch(e){} return t; };
  /* 무늬는 거의 흰색 → 물건 색에 곱해짐 (색은 예전 그대로) */
  const DRAW={
    tile(g){ const r=rnd(7), n=4, s=N/n; g.fillStyle="#c3dbe6"; g.fillRect(0,0,N,N); for(let i=0;i<n;i++) for(let j=0;j<n;j++){ const x=i*s+3, y=j*s+3, w=s-6, v=236+Math.floor(r()*19); g.fillStyle=gy(v); g.beginPath(); rr(g,x,y,w,w,7); g.fill(); const q=g.createLinearGradient(x,y,x+w,y+w); q.addColorStop(0,"rgba(255,255,255,.75)"); q.addColorStop(.35,"rgba(255,255,255,0)"); q.addColorStop(1,"rgba(60,110,150,.16)"); g.fillStyle=q; g.beginPath(); rr(g,x,y,w,w,7); g.fill(); } },
    wall(g){ const r=rnd(3), n=4, h=N/n, w=N/2; g.fillStyle="#c9d4e2"; g.fillRect(0,0,N,N); for(let j=0;j<n;j++) for(let i=-1;i<3;i++){ const x=i*w+(j%2)*w/2+3, y=j*h+3, v=238+Math.floor(r()*17); g.fillStyle=gy(v); g.beginPath(); rr(g,x,y,w-6,h-6,8); g.fill(); g.fillStyle="rgba(255,255,255,.7)"; g.fillRect(x+8,y+4,w-26,4); g.fillStyle="rgba(50,60,100,.1)"; g.fillRect(x+5,y+h-14,w-16,6); } },
    sandb(g){ const r=rnd(5), n=3, h=N/n, w=N/2; g.fillStyle="#cbb795"; g.fillRect(0,0,N,N); for(let j=0;j<n;j++) for(let i=-1;i<3;i++){ const x=i*w+(j%2)*w/2+3, y=j*h+3, v=232+Math.floor(r()*22); g.fillStyle="rgb("+v+","+(v-3)+","+(v-9)+")"; g.beginPath(); rr(g,x,y,w-6,h-6,12); g.fill(); g.fillStyle="rgba(255,255,255,.5)"; g.fillRect(x+10,y+5,w-30,4); g.fillStyle="rgba(110,70,20,.12)"; g.fillRect(x+8,y+h-17,w-22,7); } speck(g,r,420,"120,80,30",.16); speck(g,r,200,"255,255,255",.5); },
    sand(g){ const r=rnd(9); g.fillStyle="#f8f2e6"; g.fillRect(0,0,N,N); g.lineWidth=5; for(let k=0;k<6;k++){ const y0=(k+.5)*N/6; for(const o of [0,-N,N]){ g.strokeStyle="rgba(150,105,45,.13)"; g.beginPath(); for(let x=0;x<=N;x+=8){ const y=y0+o+Math.sin(x/N*Math.PI*4+k*1.9)*8; x?g.lineTo(x,y):g.moveTo(x,y); } g.stroke(); g.strokeStyle="rgba(255,255,255,.6)"; g.beginPath(); for(let x=0;x<=N;x+=8){ const y=y0+o+6+Math.sin(x/N*Math.PI*4+k*1.9)*8; x?g.lineTo(x,y):g.moveTo(x,y); } g.stroke(); } } speck(g,r,700,"130,85,30",.2); speck(g,r,300,"255,255,255",.7); },
    wood(g){ planks(g, 4, 11, "150,95,45"); },
    floorw(g){ planks(g, 4, 23, "150,90,40", 1); },
    paper(g){ g.fillStyle="#fdf8f0"; g.fillRect(0,0,N,N); for(let i=0;i<4;i++){ g.fillStyle="rgba(255,190,130,.2)"; g.fillRect(i*64,0,26,N); } const P=[[45,34],[109,98],[173,34],[237,98],[45,162],[109,226],[173,162],[237,226]]; P.forEach(([x,y],i)=>{ g.fillStyle=["#ff9fb2","#8fd0ff","#ffd46b","#a8e3a0"][i%4]; ICO[i%2?0:1](g,x,y,9); }); },
    plast(g){ const q=g.createLinearGradient(0,0,N,N); q.addColorStop(0,"#ffffff"); q.addColorStop(1,"#e9edf4"); g.fillStyle=q; g.fillRect(0,0,N,N); }
  };
  function rr(g,x,y,w,h,r){ g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
  function speck(g,r,n,c,a){ for(let i=0;i<n;i++){ g.fillStyle="rgba("+c+","+(a*(.4+r()*.6))+")"; const s=1+r()*2; g.fillRect(r()*N,r()*N,s,s); } }
  function planks(g,n,seed,dk,off){ const r=rnd(seed), h=N/n; for(let j=0;j<n;j++){ const v=234+Math.floor(r()*20); g.fillStyle="rgb("+v+","+(v-4)+","+(v-10)+")"; g.fillRect(0,j*h,N,h); g.strokeStyle="rgba("+dk+",.13)"; g.lineWidth=2; for(let k=0;k<4;k++){ const y=j*h+8+k*(h-14)/3.4, p=r()*6; g.beginPath(); for(let x=0;x<=N;x+=8){ const yy=y+Math.sin(x/N*Math.PI*2+p)*2.4; x?g.lineTo(x,yy):g.moveTo(x,yy); } g.stroke(); } if(r()<.75){ const x=40+r()*(N-80), y=j*h+h*.5; g.fillStyle="rgba("+dk+",.22)"; g.beginPath(); g.ellipse(x,y,9,5,0,0,7); g.fill(); g.fillStyle="rgba("+dk+",.2)"; g.beginPath(); g.ellipse(x,y,5,2.6,0,0,7); g.fill(); }
      g.fillStyle="rgba("+dk+",.42)"; g.fillRect(0,j*h,N,3); g.fillStyle="rgba(255,255,255,.55)"; g.fillRect(0,j*h+3,N,3); const cut=Math.floor((off?((j%2)?.25:.75):r())*N); g.fillStyle="rgba("+dk+",.42)"; g.fillRect(cut,j*h,3,h); if(!off){ [[cut-9],[cut+10]].forEach(([x])=>{ [.28,.72].forEach(t=>{ g.fillStyle="rgba("+dk+",.5)"; g.beginPath(); g.arc(x,j*h+h*t,2.4,0,7); g.fill(); }); }); } } }
  /* 스티커 그림 16개 (흰 그림 + 옅은 그늘 → 색은 점 색으로) */
  const st=(g,x,y,r,n,k)=>{ g.beginPath(); for(let i=0;i<n*2;i++){ const a=-Math.PI/2+i*Math.PI/n, q=i%2?r*k:r; g.lineTo(x+Math.cos(a)*q, y+Math.sin(a)*q); } g.closePath(); g.fill(); };
  const ICO=[
    (g,x,y,r)=>{ g.lineJoin="round"; st(g,x,y,r,5,.5); },
    (g,x,y,r)=>{ g.beginPath(); g.moveTo(x,y+r*.92); g.bezierCurveTo(x-r*1.5,y-r*.1,x-r*.75,y-r*1.15,x,y-r*.35); g.bezierCurveTo(x+r*.75,y-r*1.15,x+r*1.5,y-r*.1,x,y+r*.92); g.fill(); },
    (g,x,y,r)=>{ g.beginPath(); g.moveTo(x,y-r); g.bezierCurveTo(x+r*.35,y-r*.35,x+r*.8,y,x+r*.72,y+r*.42); g.arc(x,y+r*.3,r*.73,.16,Math.PI-.16); g.bezierCurveTo(x-r*.8,y,x-r*.35,y-r*.35,x,y-r); g.fill(); },
    (g,x,y,r)=>{ g.lineWidth=r*.3; g.lineCap="round"; g.strokeStyle=g.fillStyle; for(const o of [-.45,.05,.55]){ g.beginPath(); for(let i=0;i<=20;i++){ const t=i/20*2-1; g.lineTo(x+t*r*.95, y+o*r+Math.sin(t*Math.PI*2)*r*.18); } g.stroke(); } },
    (g,x,y,r)=>{ g.beginPath(); g.ellipse(x-r*.12,y,r*.72,r*.48,0,0,7); g.fill(); g.beginPath(); g.moveTo(x+r*.45,y); g.lineTo(x+r,y-r*.5); g.lineTo(x+r*.84,y); g.lineTo(x+r,y+r*.5); g.closePath(); g.fill(); g.globalCompositeOperation="destination-out"; g.beginPath(); g.arc(x-r*.5,y-r*.1,r*.11,0,7); g.fill(); g.globalCompositeOperation="source-over"; },
    (g,x,y,r)=>{ g.beginPath(); g.moveTo(x-r*.28,y+r*.85); for(let i=0;i<=6;i++){ const a=Math.PI+.18+(Math.PI-.36)*i/6; g.arc(x+Math.cos(a)*r*.72,y+r*.05+Math.sin(a)*r*.72,r*.24,a-1.2,a+1.2); } g.lineTo(x+r*.28,y+r*.85); g.closePath(); g.fill(); g.globalCompositeOperation="destination-out"; g.lineWidth=r*.08; g.lineCap="round"; for(const a of [-.62,-.22,.22,.62]){ g.beginPath(); g.moveTo(x+a*r*.2,y+r*.62); g.lineTo(x+a*r*1.05,y-r*.5); g.stroke(); } g.globalCompositeOperation="source-over"; },
    (g,x,y,r)=>{ g.strokeStyle=g.fillStyle; g.lineWidth=r*.24; g.lineCap="round"; g.beginPath(); g.arc(x,y-r*.68,r*.2,0,7); g.stroke(); g.beginPath(); g.moveTo(x,y-r*.45); g.lineTo(x,y+r*.8); g.moveTo(x-r*.4,y-r*.15); g.lineTo(x+r*.4,y-r*.15); g.stroke(); g.beginPath(); g.arc(x,y+r*.08,r*.74,.35,Math.PI-.35); g.stroke(); },
    (g,x,y,r)=>{ g.beginPath(); g.arc(x,y,r*.92,0,7); g.fill(); g.globalCompositeOperation="destination-out"; g.beginPath(); g.ellipse(x-r*.32,y-r*.2,r*.11,r*.18,0,0,7); g.ellipse(x+r*.32,y-r*.2,r*.11,r*.18,0,0,7); g.fill(); g.lineWidth=r*.15; g.lineCap="round"; g.beginPath(); g.arc(x,y+r*.05,r*.48,.35,Math.PI-.35); g.stroke(); g.globalCompositeOperation="source-over"; },
    (g,x,y,r)=>{ for(let i=0;i<6;i++){ const a=i*Math.PI/3; g.beginPath(); g.ellipse(x+Math.cos(a)*r*.55,y+Math.sin(a)*r*.55,r*.38,r*.3,a,0,7); g.fill(); } g.globalCompositeOperation="destination-out"; g.beginPath(); g.arc(x,y,r*.22,0,7); g.fill(); g.globalCompositeOperation="source-over"; },
    (g,x,y,r)=>{ g.beginPath(); [[.2,-1],[-.6,.12],[-.05,.12],[-.28,1],[.62,-.22],[.06,-.22]].forEach(([a,b],i)=>i?g.lineTo(x+a*r,y+b*r):g.moveTo(x+a*r,y+b*r)); g.closePath(); g.fill(); },
    (g,x,y,r)=>{ g.strokeStyle=g.fillStyle; g.lineWidth=r*.2; g.beginPath(); g.arc(x,y,r*.82,0,7); g.stroke(); g.lineWidth=r*.12; g.beginPath(); g.arc(x,y,r*.5,0,7); g.stroke(); },
    (g,x,y,r)=>{ g.beginPath(); [[0,-1],[.85,0],[.36,0],[.36,.9],[-.36,.9],[-.36,0],[-.85,0]].forEach(([a,b],i)=>i?g.lineTo(x+a*r,y+b*r):g.moveTo(x+a*r,y+b*r)); g.closePath(); g.fill(); },
    (g,x,y,r)=>{ g.lineWidth=r*.36; g.lineCap="round"; g.strokeStyle=g.fillStyle; for(let i=0;i<5;i++){ const a=-Math.PI/2+i*Math.PI*.4; g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.cos(a)*r*.74,y+Math.sin(a)*r*.74); g.stroke(); } g.globalCompositeOperation="destination-out"; for(let i=0;i<5;i++){ const a=-Math.PI/2+i*Math.PI*.4; for(const k of [.3,.58]){ g.beginPath(); g.arc(x+Math.cos(a)*r*k,y+Math.sin(a)*r*k,r*.06,0,7); g.fill(); } } g.globalCompositeOperation="source-over"; },
    (g,x,y,r)=>{ [[-.42,.35,-.12],[.42,-.35,.12]].forEach(([a,b,t])=>{ g.beginPath(); g.ellipse(x+a*r,y+b*r-r*.12,r*.24,r*.34,t,0,7); g.fill(); g.beginPath(); g.ellipse(x+a*r,y+b*r+r*.38,r*.17,r*.17,t,0,7); g.fill(); }); },
    (g,x,y,r)=>{ const q=rnd(4); g.beginPath(); for(let i=0;i<=24;i++){ const a=i/24*Math.PI*2, k=(i%3===0?1:.62)*(.82+q()*.18); const px=x+Math.cos(a)*r*k, py=y+Math.sin(a)*r*k; i?g.quadraticCurveTo(x+Math.cos(a-.13)*r*k*.86,y+Math.sin(a-.13)*r*k*.86,px,py):g.moveTo(px,py); } g.closePath(); g.fill(); },
    (g,x,y,r)=>{ g.beginPath(); g.arc(x,y,r*.88,0,7); g.fill(); g.globalCompositeOperation="destination-out"; g.beginPath(); g.arc(x+r*.42,y-r*.16,r*.72,0,7); g.fill(); g.globalCompositeOperation="source-over"; }];
  /* (v774) 상자 뚜껑 그림 셋 — 16 = 테두리+나사+물방울 · 17 = 나무 뚜껑 못 자국 · 18 = 빗금 */
  ICO.push((g,x,y,r)=>{ const q=r*1.16; g.strokeStyle=g.fillStyle; g.lineWidth=r*.1; g.beginPath(); rr(g,x-q*.86,y-q*.86,q*1.72,q*1.72,r*.22); g.stroke(); g.lineWidth=r*.045; g.beginPath(); rr(g,x-q*.7,y-q*.7,q*1.4,q*1.4,r*.16); g.stroke(); [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{ g.beginPath(); g.arc(x+a*q*.52,y+b*q*.52,r*.1,0,7); g.fill(); }); ICO[2](g,x,y,r*.42); },
    (g,x,y,r)=>{ const q=r*1.16; g.strokeStyle=g.fillStyle; g.lineWidth=r*.05; [-.45,0,.45].forEach(o=>{ g.beginPath(); g.moveTo(x-q,y+o*q); g.lineTo(x+q,y+o*q); g.stroke(); }); [-.72,-.22,.22,.72].forEach(o=>[-.86,.86].forEach(a=>{ g.beginPath(); g.arc(x+a*q,y+o*q,r*.055,0,7); g.fill(); })); g.lineWidth=r*.1; g.beginPath(); g.moveTo(x-q*.7,y+q*.7); g.lineTo(x+q*.7,y-q*.7); g.stroke(); },
    (g,x,y,r)=>{ g.strokeStyle=g.fillStyle; g.lineWidth=r*.26; for(let i=-2;i<=2;i++){ g.beginPath(); g.moveTo(x+i*r*.6-r*.5,y+r); g.lineTo(x+i*r*.6+r*.5,y-r); g.stroke(); } });
  const ATS=(()=>{ try{ return (typeof LOW!=="undefined" && LOW) || (typeof OLDDEV!=="undefined" && OLDDEV) ? 128 : 256; }catch(e){ return 128; } })();
  let ATL=null; const atlas=()=>{ if(ATL) return ATL; const Q=ATS, c=cvs(Q*8,Q*4), g=c.getContext("2d"); const one=cvs(Q), h=one.getContext("2d"); ICO.forEach((f,i)=>{ h.setTransform(1,0,0,1,0,0); h.clearRect(0,0,Q,Q); h.setTransform(Q/128,0,0,Q/128,0,0); h.fillStyle="#fff"; f(h,64,64,50); g.drawImage(one,(i%8)*Q,((i/8)|0)*Q); }); return ATL=mk(c,false); };
  /* 벽화 (바깥 벽 안쪽에 붙는 그림) */
  const MUR={
    pool(g,W,H){ const q=g.createLinearGradient(0,0,0,H); q.addColorStop(0,"#7cc4ff"); q.addColorStop(.55,"#4a9bf0"); q.addColorStop(1,"#2f77d8"); g.fillStyle=q; g.fillRect(0,0,W,H); const wave=(y,a,c,n)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(0,H); for(let x=0;x<=W;x+=8) g.lineTo(x,y+Math.sin(x/W*Math.PI*2*n)*a); g.lineTo(W,H); g.closePath(); g.fill(); }; wave(H*.42,12,"rgba(255,255,255,.28)",6); wave(H*.5,12,"#5cb2ff",6); wave(H*.66,10,"rgba(255,255,255,.2)",9); wave(H*.72,10,"#3a8ae6",9); wave(H*.87,6,"#2a6fcc",12);
      [[90,.6,"#ffd23f",1],[330,.76,"#ff8fb0",1.1],[560,.58,"#8df0b0",.9],[790,.74,"#ffb14d",1.15],[950,.6,"#ffffff",.8]].forEach(([x,y,c,s],i)=>{ g.fillStyle="rgba(20,50,120,.25)"; ICO[4](g,x+4,H*y+5,26*s); g.fillStyle=c; const t=cvs(80), h=t.getContext("2d"); h.fillStyle=c; if(i%2){ h.translate(80,0); h.scale(-1,1); } ICO[4](h,40,40,30*s); g.drawImage(t,x-40,H*y-40); });
      const r=rnd(12); for(let i=0;i<46;i++){ const x=r()*W,y=H*(.45+r()*.5),s=3+r()*8; g.strokeStyle="rgba(255,255,255,.65)"; g.lineWidth=2.5; g.beginPath(); g.arc(x,y,s,0,7); g.stroke(); g.fillStyle="rgba(255,255,255,.7)"; g.beginPath(); g.arc(x-s*.35,y-s*.35,s*.22,0,7); g.fill(); }
      [[210,.2,34],[690,.16,40],[470,.24,24]].forEach(([x,y,s])=>{ g.fillStyle="rgba(255,255,255,.92)"; [[0,0,1],[-.9,.25,.7],[.95,.22,.75]].forEach(([a,b,k])=>{ g.beginPath(); g.arc(x+a*s,H*y+b*s,s*k*.62,0,7); g.fill(); }); g.fillRect(x-s*1.2,H*y+s*.2,s*2.5,s*.45); }); },
    sand(g,W,H){ const q=g.createLinearGradient(0,0,0,H); q.addColorStop(0,"#fff3d2"); q.addColorStop(1,"#f3d9a0"); g.fillStyle=q; g.fillRect(0,0,W,H); g.fillStyle="#7fd6df"; g.beginPath(); g.moveTo(0,H*.62); for(let x=0;x<=W;x+=8) g.lineTo(x,H*.52+Math.sin(x/W*Math.PI*12)*9); g.lineTo(W,H*.78); g.lineTo(0,H*.78); g.closePath(); g.fill(); g.fillStyle="#fff"; for(let x=0;x<=W;x+=4) g.fillRect(x,H*.52+Math.sin(x/W*Math.PI*12)*9-3,4,6); g.fillStyle="#4bbfcf"; g.beginPath(); g.moveTo(0,H*.8); for(let x=0;x<=W;x+=8) g.lineTo(x,H*.66+Math.sin(x/W*Math.PI*16+1)*7); g.lineTo(W,H*.8); g.closePath(); g.fill(); g.fillStyle="#ecc987"; g.fillRect(0,H*.78,W,H*.22);
      [[120,"#ff8a7a",12,1],[320,"#ffffff",5,1],[520,"#ffd46b",0,.9],[700,"#ff9fc0",5,1.05],[900,"#ff8a7a",12,.95]].forEach(([x,c,k,s])=>{ const t=cvs(90), h=t.getContext("2d"); h.fillStyle=c; ICO[k](h,45,45,32*s); g.globalAlpha=.22; g.fillStyle="#7a4a10"; g.beginPath(); g.ellipse(x,H*.25+38,30,6,0,0,7); g.fill(); g.globalAlpha=1; g.drawImage(t,x-45,H*.25-45); });
      const r=rnd(8); for(let i=0;i<300;i++){ g.fillStyle="rgba(140,90,30,"+(.1+r()*.15)+")"; g.fillRect(r()*W,H*.78+r()*H*.22,2,2); } },
    toy(g,W,H){ g.fillStyle="#fff3dc"; g.fillRect(0,0,W,H); for(let i=0;i<16;i++){ g.fillStyle=i%2?"#ffe7c4":"#fff3dc"; g.fillRect(i*W/16,0,W/16,H); } const r=rnd(2); [[70,.22,0,"#ffd46b",30],[200,.42,2,"#8fd0ff",26],[330,.2,1,"#ff9fb2",28],[455,.45,15,"#c7b2ff",28],[585,.2,8,"#a8e3a0",30],[715,.42,0,"#ffb98a",26],[840,.2,7,"#ffd46b",30],[960,.45,1,"#ff9fb2",24]].forEach(([x,y,k,c,s])=>{ const t=cvs(90), h=t.getContext("2d"); h.fillStyle=c; ICO[k](h,45,45,s); g.drawImage(t,x-45,H*y-45); });
      g.fillStyle="#f7d3a4"; g.fillRect(0,H*.66,W,H*.34); for(let i=0;i<12;i++){ const x=i*W/12+8, w=W/12-16; g.fillStyle="#fbe3c0"; g.fillRect(x,H*.71,w,H*.24); g.fillStyle="rgba(170,110,50,.35)"; g.fillRect(x,H*.71,w,3); g.fillRect(x,H*.71,3,H*.24); g.fillStyle="rgba(255,255,255,.8)"; g.fillRect(x,H*.95-3,w,3); g.fillRect(x+w-3,H*.71,3,H*.24); } g.fillStyle="#fff"; g.fillRect(0,H*.63,W,H*.035); g.fillStyle="rgba(170,110,50,.3)"; g.fillRect(0,H*.665,W,3); } };
  const TX={}, tex=k=>{ if(TX[k]) return TX[k]; const c=cvs(N); DRAW[k](c.getContext("2d")); return TX[k]=mk(c); };
  const mural=k=>{ const key="m_"+k; if(TX[key]) return TX[key]; const c=cvs(1024,192); MUR[k](c.getContext("2d"),1024,192); const t=mk(c); t.wrapT=THREE.ClampToEdgeWrapping; return TX[key]=t; };
  /* 얕은 물에 비치는 햇빛 그물 */
  const caus=()=>{ if(TX.caus) return TX.caus; const c=cvs(N), g=c.getContext("2d"), im=g.createImageData(N,N), r=rnd(31), P=[]; for(let i=0;i<22;i++) P.push([r()*N,r()*N]); for(let y=0;y<N;y++) for(let x=0;x<N;x++){ let a=1e9,b=1e9; for(const p of P){ let dx=Math.abs(p[0]-x), dy=Math.abs(p[1]-y); if(dx>N/2) dx=N-dx; if(dy>N/2) dy=N-dy; const d=Math.sqrt(dx*dx+dy*dy); if(d<a){ b=a; a=d; } else if(d<b) b=d; } const v=Math.max(0,1-(b-a)/9), i=(y*N+x)*4; im.data[i]=im.data[i+1]=im.data[i+2]=255; im.data[i+3]=Math.round(v*v*255); } g.putImageData(im,0,0); return TX.caus=mk(c); };
  const glow=()=>{ if(TX.glow) return TX.glow; const c=cvs(128), g=c.getContext("2d"), q=g.createRadialGradient(64,64,4,64,64,64); q.addColorStop(0,"rgba(255,255,255,1)"); q.addColorStop(.16,"rgba(255,252,225,1)"); q.addColorStop(.24,"rgba(255,244,190,.55)"); q.addColorStop(1,"rgba(255,244,190,0)"); g.fillStyle=q; g.fillRect(0,0,128,128); return TX.glow=mk(c,false); };
  const blob=()=>{ if(TX.blob) return TX.blob; const c=cvs(64), g=c.getContext("2d"), q=g.createRadialGradient(32,32,2,32,32,32); q.addColorStop(0,"rgba(20,30,70,.55)"); q.addColorStop(.6,"rgba(20,30,70,.3)"); q.addColorStop(1,"rgba(20,30,70,0)"); g.fillStyle=q; g.fillRect(0,0,64,64); return TX.blob=mk(c,false); };
  const ring=()=>{ if(TX.ring) return TX.ring; const c=cvs(128), g=c.getContext("2d"); g.strokeStyle="#fff"; g.lineWidth=9; g.beginPath(); g.arc(64,64,48,0,7); g.stroke(); g.lineWidth=3; g.globalAlpha=.7; g.beginPath(); g.arc(64,64,34,0,7); g.stroke(); g.globalAlpha=1; g.fillStyle="#fff"; for(let i=0;i<10;i++){ const a=i*.628; g.beginPath(); g.arc(64+Math.cos(a)*57,64+Math.sin(a)*57,3.6,0,7); g.fill(); } return TX.ring=mk(c,false); };
  /* 모서리를 깎은 상자 (볼록이라 바깥쪽으로 면 방향만 맞추면 됨) */
  function bev(w,h,d,r){ const x=w/2,y=h/2,z=d/2, P=[], A=(sx,sy,sz)=>[sx*x,sy*(y-r),sz*(z-r)], B=(sx,sy,sz)=>[sx*(x-r),sy*y,sz*(z-r)], D=(sx,sy,sz)=>[sx*(x-r),sy*(y-r),sz*z]; const S=[-1,1];
    const tri=(a,b,c)=>{ const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2], nx=uy*vz-uz*vy, ny=uz*vx-ux*vz, nz=ux*vy-uy*vx, o=nx*(a[0]+b[0]+c[0])/x+ny*(a[1]+b[1]+c[1])/y+nz*(a[2]+b[2]+c[2])/z; if(o<0) P.push(...a,...c,...b); else P.push(...a,...b,...c); }, quad=(a,b,c,e)=>{ tri(a,b,c); tri(a,c,e); };
    S.forEach(s=>{ quad(A(s,-1,-1),A(s,1,-1),A(s,1,1),A(s,-1,1)); quad(B(-1,s,-1),B(1,s,-1),B(1,s,1),B(-1,s,1)); quad(D(-1,-1,s),D(1,-1,s),D(1,1,s),D(-1,1,s)); });
    S.forEach(a=>S.forEach(b=>{ quad(A(a,b,-1),A(a,b,1),B(a,b,1),B(a,b,-1)); quad(B(-1,a,b),B(1,a,b),D(1,a,b),D(-1,a,b)); quad(A(a,-1,b),A(a,1,b),D(a,1,b),D(a,-1,b)); S.forEach(c=>tri(A(a,b,c),B(a,b,c),D(a,b,c))); }));
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(P),3)); g.computeVertexNormals(); return g; }
  const dispose=()=>{ for(const k in TX){ try{ TX[k].dispose(); }catch(e){} delete TX[k]; } if(ATL){ ATL.dispose(); ATL=null; } };
  return {tex, mural, atlas, caus, glow, blob, ring, bev, dispose, rnd}; })();

function start(api){
  /* (v599) 사용자: 「설정도 없고 들어가는 방식도 없어서 그냥 인게임으로 가야 하네」 → 아레나 메뉴 화면 · 설정(기기마다 저장) · 시작 연출 */
  const SETK="hyeng_proto_arenaset", SET=Object.assign({sens:3, aim:2, auto:0, fov:1, btn:1, vol:2, diff:"normal", map:"pool", tps:0}, (()=>{ try{ return JSON.parse(localStorage.getItem(SETK)||"{}")||{}; }catch(e){ return {}; } })());
  const saveSet=()=>{ try{ localStorage.setItem(SETK, JSON.stringify(SET)); }catch(e){} };
  try{ const sv=JSON.parse(localStorage.getItem(SETK)||"{}")||{}; if(!sv.diff && !api.opt.diff){ const t=(MG.rec().t||{}).arena||{}; if(!((t.kills|0)+(t.win|0)+(t.n|0)+(t.plays|0))) SET.diff="easy"; } }catch(e){}   /* (v731) 처음 하는 아이는 🐣 쉬움부터 */
  if(api.opt.diff) SET.diff=api.opt.diff; if(api.opt.map) SET.map=api.opt.map; if(api.opt.auto!=null) SET.auto=+api.opt.auto;
  if(api.opt && api.opt.md) SET.mode=api.opt.md;   /* 놀이를 정해 바로 열기 (시험 · 친구 따라 들어가기) */
  let D=DIFF[SET.diff]||DIFF.normal, CO=false, phase="menu";   /* menu · room(같이 하기 방) · intro(시작 연출) · play */
  const scene=new THREE.Scene(); scene.background=new THREE.Color(0x9fdcff); scene.fog=new THREE.Fog(0x9fdcff, 45, 95);
  const cam=new THREE.PerspectiveCamera(76, Math.max(.3, (innerWidth||1)/(innerHeight||1)), 0.05, 280); cam.rotation.order="YXZ";
  const hemi=new THREE.HemisphereLight(0xfff4e0, 0x5a7ab0, 0.5); scene.add(hemi); scene.add(new THREE.AmbientLight(0xffffff, .08));
  const sunL=new THREE.DirectionalLight(0xfff0d8, .95); sunL.position.set(18,34,12); scene.add(sunL); scene.add(sunL.target);
  if(!api.low){ sunL.castShadow=true; sunL.shadow.mapSize.set(1024,1024); const sc=sunL.shadow.camera; sc.left=sc.bottom=-32; sc.right=sc.top=32; sc.near=1; sc.far=90; sunL.shadow.bias=-0.0012; }
  const toon=m=>{ try{ TOON.mat(m); }catch(e){} return m; };
  const VCM=toon(new THREE.MeshStandardMaterial({vertexColors:true, roughness:.85}));
  const disp=[];   /* 나갈 때 지울 것 */

  /* ════ 경기장 (50×50 · 180° 돌려도 같은 모양 = 공평) — (v599) 사용자: 「맵도 하나잖아」 → 맵 3개 (메뉴에서 고르면 뒤 배경이 바로 바뀜) ════ */
  let PT=null, BTM=-1; const foe=(a,b)=>!(PT && PT.on) || !a || !b || a===b || a.tm!==b.tm;   /* (v776) 팀 대결 · 1 대 1 = mg-arena-team.js · 우리 편은 물이 그냥 지나감 */
  let FUN=null;   /* (v775) 노는 거리 = mg-arena-fun.js */
  const BOX=[], PADS=[], SPAWN=[], R=25; let MAPK="pool", MAPG=null;
  const bx=(x0,z0,x1,z1,y1,col,y0)=>{ const b={x0:Math.min(x0,x1), z0:Math.min(z0,z1), x1:Math.max(x0,x1), z1:Math.max(z0,z1), y0:y0||0, y1, col}; BOX.push(b); return b; };
  const sym=(x0,z0,x1,z1,y1,col,y0)=>{ bx(x0,z0,x1,z1,y1,col,y0); bx(-x0,-z0,-x1,-z1,y1,col,y0); };
  const mtx=(x,y,z,rx,ry,rz,sx,sy,sz)=>new THREE.Matrix4().compose(new V3(x,y,z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)), new V3(sx||1,sy||1,sz||1));
  function merge(L, mat, uvS){ const parts=L.map(e=>{ let g=e.g.index?e.g.toNonIndexed():e.g; if(e.m) g.applyMatrix4(e.m); if(!g.attributes.normal) g.computeVertexNormals(); return [g, new THREE.Color(e.col).convertSRGBToLinear(), e]; });
    let n=0; parts.forEach(([g])=>n+=g.attributes.position.count); const P=new Float32Array(n*3), N=new Float32Array(n*3), C=new Float32Array(n*3), U=uvS?new Float32Array(n*2):null; let o=0;
    parts.forEach(([g,c,e])=>{ const k=g.attributes.position.count, gp=g.attributes.position.array, gn=g.attributes.normal.array; P.set(gp.subarray(0,k*3),o*3); N.set(gn.subarray(0,k*3),o*3);
      for(let i=0;i<k;i++){ let r=c.r, gr=c.g, b=c.b; if(e.ao!=null){ const f=Math.max(0, Math.min(1,(gp[i*3+1]-e.ao)/1.5)), m=.62+.38*f*(2-f); r*=m; gr*=m; b*=m+.02; } if(e.sh){ const f=Math.max(0, Math.min(1,.62+.6*gn[i*3+1])); r*=.72+.28*f; gr*=.85+.15*f; } C[(o+i)*3]=r; C[(o+i)*3+1]=gr; C[(o+i)*3+2]=b;
        if(U){ const x=gp[i*3], y=gp[i*3+1], z=gp[i*3+2], ax=Math.abs(gn[i*3]), ay=Math.abs(gn[i*3+1]), az=Math.abs(gn[i*3+2]); U[(o+i)*2]=(ay>=ax && ay>=az ? x : ax>az ? z : x)/uvS; U[(o+i)*2+1]=(ay>=ax && ay>=az ? z : y)/uvS; } } o+=k; g.dispose(); });
    const G=new THREE.BufferGeometry(); G.setAttribute("position",new THREE.BufferAttribute(P,3)); G.setAttribute("normal",new THREE.BufferAttribute(N,3)); G.setAttribute("color",new THREE.BufferAttribute(C,3)); if(U) G.setAttribute("uv",new THREE.BufferAttribute(U,2)); G.computeBoundingSphere();
    const m=new THREE.Mesh(G, mat||VCM); m.castShadow=true; m.receiveShadow=true; return m; }
  /* (v760) 무늬 재질 — 무늬마다 한 덩어리 */
  const TS={tile:2.5, wall:2.2, sandb:2.4, sand:4.5, wood:2.4, floorw:4, plast:4}, TMAT={}, tmat=k=>{ if(TMAT[k]) return TMAT[k]; const m=toon(new THREE.MeshStandardMaterial({vertexColors:true, map:GX.tex(k), roughness:.85})); disp.push(m); return TMAT[k]=m; };
  const OLDD=(()=>{ try{ return !!OLDDEV; }catch(e){ return false; } })();
  const B3=(w,h,d)=>new THREE.BoxGeometry(w,h,d), CY=(r,h,n,r2)=>new THREE.CylinderGeometry(r,r2==null?r:r2,h,n||14), SP=(r,a,b)=>new THREE.SphereGeometry(r,a||14,b||10);
  /* (v760) 상자마다 그림: 모서리를 깎은 덩어리 + 무늬 + 아래쪽 그늘 · 벽 = 위 갓돌 · 상자 = 네 기둥 + 스티커 (부딪힘 모양은 그대로) */
  let DK=[];   /* 스티커: {i 그림, x,y,z, n 보는 쪽("x+","x-","z+","z-","y"), s 크기, c 색, r 돌림} */
  const texOf=(k,c)=>k==="pool" ? (c===0xff6f91?"tile":[0xff8a3d,0x45c46a,0x9b7be8,0xff9a3d,0xfff6e6].indexOf(c)>=0?"plast":"wall") : k==="sand" ? ([0x9b6b43,0x8a5d38,0xb07d50,0xa0703f,0xff6f61,0xffffff].indexOf(c)>=0?"wood":c===0x9aa3ad?"plast":"sandb") : ([0xf4a259,0xc98a4b,0xe0a15e].indexOf(c)>=0?"wood":"plast");
  const DKI={pool:[2,3,4,6,0,7], sand:[5,12,3,6,5,12], toy:[0,1,15,8,9,7]};
  /* (v774) 장난감 방 블록 = 위에 동글동글 단추 */
  function studs(VL,b,w,d,col){ if(OLDD || api.low) return; const st=.52, nx=Math.max(1,Math.min(7,Math.round((w-.1)/st))), nz=Math.max(1,Math.min(7,Math.round((d-.1)/st))); for(let i=0;i<nx;i++) for(let j=0;j<nz;j++) VL.push({g:CY(.15,.07,10,.16), col, m:mtx(b.x0+w*(i+.5)/nx, b.y1+.045, b.z0+d*(j+.5)/nz)}); }
  function boxMesh(VL, line, k){ let q=0; BOX.forEach((b0,bi)=>{ let b=b0; { const u=b0.y0===0 && BOX.find(o=>o!==b0 && o.y0===0 && o.y1<b0.y1-.05 && o.x0<=b0.x0+.001 && o.x1>=b0.x1-.001 && o.z0<=b0.z0+.001 && o.z1>=b0.z1-.001); if(u) b={x0:b0.x0,x1:b0.x1,z0:b0.z0,z1:b0.z1,y0:u.y1,y1:b0.y1,col:b0.col,nl:b0.nl}; }   /* 단 위에 솟은 탑은 단 윗면부터 그림 (같은 자리 두 면이 겹쳐 지글거리던 것) */
    const w=b.x1-b.x0, h=b.y1-b.y0, d=b.z1-b.z0, x=(b.x0+b.x1)/2, y=(b.y0+b.y1)/2, z=(b.z0+b.z1)/2;
    if(w>50 || d>50){ VL.push({g:new THREE.BoxGeometry(w,h,d,1,5,1), col:b.col, m:mtx(x,y,z), ao:0}); VL.push({g:GX.bev(w>50?w:w+.5,.3,d>50?d:d+.5,.08), col:"#"+new THREE.Color(b.col).offsetHSL(0,-.03,.12).getHexString(), m:mtx(x,b.y1+.06,z)}); return; }   /* 바깥 벽 */
    const tk=texOf(k,b.col), crate=!b.nl && b.y0===0 && !(k==="sand" && w>1.7) && Math.abs(w-d)<.5 && w>=1 && w<=2.6 && h>=1 && h<=3.8 && tk!=="wood" && b.col!==0xffffff, c0=new THREE.Color(b.col), lt="#"+c0.clone().offsetHSL(0,-.04,.1).getHexString(), dk="#"+c0.clone().offsetHSL(k==="sand"?-.012:0,k==="sand"?-.22:.03,-.11).getHexString(), r=Math.min(.13, Math.min(w,h,d)*.2);
    if(!crate){ VL.push({g:h>1.7?new THREE.BoxGeometry(w,h,d,1,3,1):GX.bev(w,h,d,r), col:b.col, m:mtx(x,y,z), t:tk, ao:b.y0});
      if(w>.45 && d>.45 && h>.3 && !b.nl){ VL.push({g:GX.bev(w+.12,Math.min(.2,h*.4),d+.12,.05), col:lt, m:mtx(x,b.y1-Math.min(.2,h*.4)/2+.012,z)}); if(b.y0===0 && h>.7) VL.push({g:GX.bev(w+.1,.2,d+.1,.05), col:dk, m:mtx(x,.09,z)}); if(k==="toy" && tk==="plast" && w<=3.8 && d<=3.8 && Math.min(w,d)>=.9) studs(VL,b,w,d,lt); }
      if(k==="pool" && b.col===0xff6f91 && h>2){ const lx=w>d, L0=lx?w:d, n=Math.max(1,Math.floor(L0/1.9)); for(let i=0;i<n;i++){ const o=(i-(n-1)/2)*(L0/n), ic=[4,10,0,2][(i+bi)%4]; [1,-1].forEach(sg=>DK.push({i:ic, x:lx?x+o:x+sg*(w/2+.012), y:1.15+(i%2)*.14, z:lx?z+sg*(d/2+.012):z+o, n:(lx?"z":"x")+(sg>0?"+":"-"), s:1.05, c:i%2?0xffe3ea:0xffffff})); } }
      if(line!=null && h>2 && w>.5 && d>.5 && b.y0===0 && !b.nl) VL.push({g:B3(w+.05,.14,d+.05), col:line, m:mtx(x,b.y1-.42,z)}); return; }
    /* 상자(엄폐물) */
    const pw=Math.min(.24,w*.16), ins=.07; VL.push({g:GX.bev(w-ins,h-.02,d-ins,.05), col:b.col, m:mtx(x,y,z), t:tk==="sandb"?"sandb":"plast", ao:b.y0});
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>VL.push({g:GX.bev(pw,h-.04,pw,.045), col:dk, m:mtx(x+sx*(w-pw)/2,y,z+sz*(d-pw)/2), ao:b.y0}));
    VL.push({g:GX.bev(w+.08,.2,d+.08,.06), col:lt, m:mtx(x,b.y1-.088,z)}); VL.push({g:GX.bev(w+.08,.2,d+.08,.06), col:dk, m:mtx(x,b.y0+.1,z)});
    /* (v774) 뚜껑 윗면 */ if(k==="toy") studs(VL,b,w,d,lt); else DK.push({i:k==="sand"?17:16, x, y:b.y1+.016, z, n:"y", s:Math.min(w,d)*.94, c:"#"+c0.clone().offsetHSL(0,.02,k==="sand"?-.2:.24).getHexString(), r:0});
    const s=Math.min(w-pw*2-.1,h-.5), ic=DKI[k][(Math.abs(Math.round(x*3)+Math.round(z*5)*2))%6]; [["x+",x+w/2-ins/2,z],["x-",x-w/2+ins/2,z],["z+",x,z+d/2-ins/2],["z-",x,z-d/2+ins/2]].forEach(([n,px,pz])=>{ const ox=n[0]==="x"?(n[1]==="+"?1:-1):0, oz=n[0]==="z"?(n[1]==="+"?1:-1):0;
      if(k==="toy"){ VL.push({g:GX.bev(ox?.05:s*.98,s*.98,oz?.05:s*.98,.02), col:0xfffaf0, m:mtx(px+ox*.012,y+.01,pz+oz*.012)}); DK.push({i:ic, x:px+ox*.045, y:y+.01, z:pz+oz*.045, n, s:s*.8, c:b.col}); }
      else DK.push({i:ic, x:px+ox*.012, y:y+.01, z:pz+oz*.012, n, s:s*.92, c:k==="sand"?0xfff2d2:0xffffff}); }); }); }
  function floor(VL, c1, c2, N, tk){ const s=50/N; for(let i=0;i<N;i++) for(let j=0;j<N;j++) VL.push({g:new THREE.PlaneGeometry(s,s), col:(i+j)%2?c1:c2, t:tk, m:mtx(-R+s*(i+.5),0,-R+s*(j+.5),-Math.PI/2)}); }
  function rim(VL, c1, c2){ for(let i=0;i<4;i++){ const a=i*Math.PI/2; VL.push({g:B3(52,.35,.2), col:c1, m:mtx(Math.sin(a)*(R-.08),3.9,Math.cos(a)*(R-.08),0,a,0)}); VL.push({g:B3(52,.3,.24), col:c2, m:mtx(Math.sin(a)*(R-.1),.15,Math.cos(a)*(R-.1),0,a,0)}); } }
  function pads(VL, GLOW, ring, glow, edge){ PADS.forEach(([x,z])=>{ VL.push({g:CY(1.0,.12,22,1.1), col:ring, m:mtx(x,.06,z)}); GLOW.push({g:CY(.82,.04,22), col:glow, m:mtx(x,.13,z)}); GLOW.push({g:new THREE.TorusGeometry(.95,.05,6,24), col:edge, m:mtx(x,.14,z,Math.PI/2)}); }); }
  function bball(VL,x,z,r,c,q){ const rx=.5+q*.4, rz=.35-q*.3; for(let i=0;i<6;i++) VL.push({g:new THREE.SphereGeometry(r,4,12,i*Math.PI/3,Math.PI/3), col:i%2?0xffffff:c, ao:-.2, m:mtx(x,r,z,rx,q,rz)}); VL.push({g:new THREE.SphereGeometry(r*1.012,14,3,0,6.2832,0,.3), col:0xffffff, m:mtx(x,r,z,rx,q,rz)}); }
  const outer=(h,c1,c2)=>{ bx(-R-1,-R-1,R+1,-R,h,c1); bx(-R-1,R,R+1,R+1,h,c1); bx(-R-1,-R,-R,R,h,c2); bx(R,-R,R+1,R,h,c2); BOX.slice(-4).forEach(b=>b.nl=1); };
  const MAPS={
    /* 🏖 워터파크 (처음 맵) */
    pool:{ic:"🏖", nm:"워터파크", sky:0x9fdcff, sea:0x6fc9f0, fog:[45,95], pad:"💧 분수 발판", show:[2,1.6,2.4],
      build(VL, GLOW){ outer(4.6,0x4f9be8,0x5aa7ff);
        bx(-4,-4,4,4,1.6,0xffc23d); for(let k=1;k<=3;k++) sym(-1.7,-4-.7*k,1.7,-4-.7*(k-1),1.6-.4*k,0xffd76a);
        sym(-4,-1.6,-3.55,1.6,2.75,0xd7e3ff,1.6); bx(-.55,-.55,.55,.55,5.4,0xffffff,1.6);
        const wk=(x0,x1,sg)=>{ bx(x0,-9,x1,9,2.4,0x4f9be8).nl=1; for(let k=1;k<=5;k++){ bx(x0,-9-.7*k,x1,-9-.7*(k-1),2.4-.4*k,0x7ab8f5); bx(x0,9+.7*(k-1),x1,9+.7*k,2.4-.4*k,0x7ab8f5); } bx(sg>0?x0:x1-.35, -5, sg>0?x0+.35:x1, 5, 3.35, 0xd7e3ff, 2.4); };
        wk(-21,-17,-1); wk(17,21,1);
        sym(-17,-17,-11,-16.4,2.7,0xff6f91); sym(-17,-16.4,-16.4,-11,2.7,0xff6f91); sym(11,-17,17,-16.4,2.7,0xff6f91); sym(16.4,-16.4,17,-11,2.7,0xff6f91);
        const cr=(x,z,h,c)=>sym(x-.6,z-.6,x+.6,z+.6,h||1.15,{0xff9a3d:0xff8a3d,0x5ee36b:0x45c46a,0xb28dff:0x9b7be8,0xff7aa8:0xff6f91}[c||0xff9a3d]||c);
        cr(-8.5,-11); cr(-7.3,-11,1.15,0x5ee36b); cr(-8.5,-11,2.3,0xff9a3d); cr(-11.5,-4.5,1.15,0xb28dff); cr(-11.5,-3.3,2.3,0xb28dff); cr(-7,7.5,1.15,0x5ee36b); cr(-13,9.5,1.15,0xff9a3d);
        cr(8.5,-11.5,1.15,0x5ee36b); cr(12,-6,2.3,0xff9a3d); cr(12,-4.8,1.15,0xff9a3d); cr(7,12.5,1.15,0xb28dff); cr(-3.5,-20,1.15,0xff9a3d); cr(-2.3,-20,2.3,0xff7aa8); cr(-21.5,-21,1.15,0x5ee36b); cr(-20.3,-21.6,1.15,0xb28dff);
        sym(-2.2,-15.6,2.2,-15,1.0,0xd7e3ff); sym(-14.2,-1,-13.6,3,1.0,0xd7e3ff); sym(5.6,-8,6.2,-5,1.0,0xd7e3ff); sym(-24.9,-17,-23.6,-15.8,1.15,0xff9a3d);
        /* (v597) 파라솔 밑 탁자(부딪힘) · 파라솔 높이 */
        [[-23,-12],[23,12],[-12,23],[12,-23]].forEach(([x,z])=>bx(x-.75,z-.75,x+.75,z+.75,.85,0xfff6e6));
        PADS.push([-13.8,-9.2],[13.8,9.2],[-8.2,15.8],[8.2,-15.8]);
        SPAWN.push([-23,0],[23,0],[0,-23],[0,23],[-22.5,-22.5],[22.5,22.5],[-22.5,22.5],[22.5,-22.5],[-9.5,-8],[9.5,8],[-9,9],[9,-9],[-19,-4],[19,4]);
        boxMesh(VL, 0xffffff, "pool"); rim(VL, 0xffffff, 0xffd23f); floor(VL, 0x9adbe4, 0x7fcbd9, 20, "tile");
        [[-9,-17.5],[9,17.5]].forEach(([x,z])=>{ VL.push({g:CY(2.3,.2,26), col:0xffffff, m:mtx(x,.1,z)}); VL.push({g:CY(2.05,.06,26), col:0x46b3ff, m:mtx(x,.2,z)});
          VL.push({g:new THREE.TorusGeometry(.55,.22,10,18), col:0xffd23f, m:mtx(x+.6,.3,z-.4,Math.PI/2)}); VL.push({g:SP(.3), col:0xffd23f, m:mtx(x+.6,.62,z-.95)}); VL.push({g:new THREE.ConeGeometry(.1,.2,8), col:0xff9a3d, m:mtx(x+.6,.62,z-1.27,Math.PI/2)}); });
        [[-23,-12],[23,12],[-12,23],[12,-23]].forEach(([x,z],i)=>{ VL.push({g:CY(.06,3.6,8), col:0xffffff, m:mtx(x,1.8,z)}); VL.push({g:new THREE.ConeGeometry(1.7,.7,10), col:[0xff7aa8,0xffd23f,0x5ee36b,0xb28dff][i], m:mtx(x,3.7,z)}); });
        VL.push({g:SP(1.5,20,14), col:0x7fd3ff, m:mtx(0,6.6,0)}); VL.push({g:CY(1.52,.25,20), col:0xffffff, m:mtx(0,6.6,0)}); VL.push({g:new THREE.ConeGeometry(.5,.8,14), col:0x46b3ff, m:mtx(0,8.3,0)});
        pads(VL, GLOW, 0xffffff, 0x7fe0ff, 0x46b3ff); } },
    /* 🏰 모래성 해변 — 가운데 큰 모래성(높이 2.4 · 탑 위 = 점프로) · 동서 계단 · 구조대 망루 2 · 난파선 · 야자수 */
    sand:{ic:"🏰", nm:"모래성 해변", sky:0xaee6ff, sea:0x37c3c9, fog:[48,100], pad:"🐚 물 뿜는 조개", show:[0,0,10.5],
      build(VL, GLOW){ outer(4.2,0xd9b77a,0xe2c084);
        const S1=0xf0d49a, S2=0xe7c27f, S3=0xdcb06c;
        bx(-5,-5,5,5,2.4,S1);
        sym(-5,-5,-3,-3,3.8,S3); sym(3,-5,5,-3,3.8,S3);   /* 모서리 탑 4 (단 위에서 점프하면 올라감) */
        for(let k=1;k<=5;k++) sym(5+.7*(k-1),-1.7,5+.7*k,1.7,2.4-.4*k,S2);   /* 동·서 계단 */
        sym(-3,-5,3,-4.55,3.05,S3,2.4);   /* 북·남 성벽 (단 위 엄폐) */
        /* 구조대 망루 (높이 2.4 · 계단) */
        sym(-21,-21,-16.5,-16.5,2.4,0xff6f61); for(let k=1;k<=5;k++) sym(-16.5+.7*(k-1),-20.2,-16.5+.7*k,-17.3,2.4-.4*k,0xffffff); sym(-21,-21,-20.6,-18,3.2,0xffffff,2.4);
        /* 모래 둑 (낮은 엄폐) · 모래성 작은 것 · 바위 */
        sym(-14,-9.5,-6,-8.9,1.1,S2); sym(-20,2.5,-13.5,3.1,1.1,S2); sym(-9,13,-3,13.6,1.1,S2); sym(11,-1,11.6,6,1.1,S2);
        const cs=(x,z,h)=>sym(x-.8,z-.8,x+.8,z+.8,h||1.3,S3); cs(-10,-3); cs(-15,9,2.2); cs(4,-12); cs(-6,-17,2.2); cs(18,-10); cs(-23,8);
        sym(-24.9,-6,-23.4,-4.5,1.6,0x9aa3ad); sym(-3,-24.9,-1.4,-23.4,1.2,0x9aa3ad);
        /* 난파선 (갑판 1.6 · 뱃머리 높음) */
        sym(8,-22.5,16,-19,1.6,0x9b6b43); sym(16,-22.2,18,-19.3,2.4,0x8a5d38); sym(8,-22.5,16,-22.1,2.3,0x8a5d38,1.6); for(let k=1;k<=3;k++) sym(7.3-.7*(k-1),-21.5,8-.7*(k-1),-20,1.6-.4*k,0xb07d50);
        /* 야자수 줄기 (부딪힘) */
        const PALM=[[-12,-21],[21,-14],[-17,15],[14,23.2],[3,18],[-3,-18]]; PALM.forEach(([x,z])=>bx(x-.25,z-.25,x+.25,z+.25,3.4,0xa0703f));
        PADS.push([-12.5,-14],[12.5,14],[-14,13.5],[14,-13.5]);
        boxMesh(VL, null, "sand"); rim(VL, 0xfff3d6, 0x37c3c9); floor(VL, 0xf4dba6, 0xf1d69c, 20, "sand");
        /* 성 꼭대기 장식 · 깃발 · 조개 · 야자 잎 · 파라솔 · 비치볼 */
        [[-4,-4],[4,4],[4,-4],[-4,4]].forEach(([x,z],i)=>{ VL.push({g:new THREE.ConeGeometry(1.25,1.2,4), col:S2, m:mtx(x,4.4,z,0,Math.PI/4)}); VL.push({g:CY(.04,1.4,6), col:0xffffff, m:mtx(x,5.5,z)}); VL.push({g:B3(.7,.4,.04), col:[0xff6f61,0x46b3ff,0xffd23f,0x5ee36b][i], m:mtx(x+.36,5.95,z)}); });
        for(let i=-2;i<=2;i++){ VL.push({g:B3(.7,.5,.7), col:S1, m:mtx(i*1.9,3.3,-4.75)}); VL.push({g:B3(.7,.5,.7), col:S1, m:mtx(i*1.9,3.3,4.75)}); }
        PALM.forEach(([x,z],i)=>{ for(let k=0;k<5;k++){ const a=k/5*Math.PI*2+i; VL.push({g:B3(2.6,.08,.7), col:k%2?0x3fae5a:0x56c46d, m:mtx(x+Math.cos(a)*1.1,3.45,z+Math.sin(a)*1.1,0,-a,-.32)}); } VL.push({g:SP(.42), col:0x7a5a2c, m:mtx(x,3.35,z)}); });
        [[-23,-12],[23,12]].forEach(([x,z],i)=>{ VL.push({g:CY(.06,3.2,8), col:0xffffff, m:mtx(x,1.6,z)}); VL.push({g:new THREE.ConeGeometry(1.7,.7,10), col:i?0xff6f61:0x46b3ff, m:mtx(x,3.3,z)}); });
        [[-7,9,0xff6f61],[8,-6,0x46b3ff],[19,8,0xffd23f]].forEach(([x,z,c],i)=>bball(VL,x,z,.45,c,i));
        VL.push({g:CY(.09,4.5,8), col:0x8a5d38, m:mtx(12,3.85,-20.7)}); VL.push({g:B3(.05,2.2,2.6), col:0xffffff, m:mtx(12,4.4,-20.7)});
        pads(VL, GLOW, 0xffc2c8, 0x7fe0ff, 0xff8fa3); } },
    /* 🧸 거인 장난감 방 — 내가 장난감만큼 작아짐 · 탁자 아래로 지나가기 · 책 계단으로 탁자 위 · 블록 더미 */
    toy:{ic:"🧸", nm:"거인 장난감 방", sky:0xfde3c0, sea:0xc98d5a, fog:[40,90], pad:"🟢 스프링 단추", show:[0,0,10],
      build(VL, GLOW){ outer(9,0xfff1d6,0xffeacb);
        const WD=0xe0a15e, LG=0xc98a4b;
        bx(-4.3,-4.3,4.3,4.3,2.5,0xf4a259,2.2);   /* 탁자 판 (아래로 지나갈 수 있음) */
        sym(-4.1,-4.1,-3.5,-3.5,2.2,LG); sym(3.5,-4.1,4.1,-3.5,2.2,LG);
        const BK=[0xff6f61,0x46b3ff,0xffd23f,0x5ee36b,0xb28dff];
        for(let k=1;k<=5;k++) sym(-1.6,-4.3-.75*k,1.6,-4.3-.75*(k-1),2.5-.45*k,BK[k-1]);   /* 책 계단 남·북 */
        /* 블록 더미 (큰 2.4 · 작은 1.2 = 점프로 오르기) */
        const blk=(x,z,s,h,c)=>sym(x-s/2,z-s/2,x+s/2,z+s/2,h,c);
        blk(-14,-8,2.4,2.4,0xff6f61); blk(-12.2,-8.6,1.2,1.2,0xffd23f); blk(-14,-5.8,2,1.2,0x46b3ff);
        blk(-9,10,2.4,2.4,0x5ee36b); blk(-10.8,10.6,1.2,1.2,0xff7aa8); blk(-6.6,14,2.4,1.2,0xffd23f);
        blk(-20,-15,2.4,3.6,0xb28dff); blk(-18.2,-15.6,1.2,1.2,0x46b3ff); blk(-20,-12.8,2,2.4,0xff6f61); blk(-20,-11,1.4,1.2,0x5ee36b);
        blk(15,1,2.4,1.2,0xff7aa8); blk(-3,-19,2.4,2.4,0x46b3ff); blk(-1,-19.6,1.2,1.2,0xffd23f);
        /* 크레파스 (낮은 엄폐 · 점프로 넘기) */
        sym(-21,6,-13,6.7,.7,0xff6f61); sym(6,-13.5,6.7,-6,.7,0x46b3ff); sym(-8,-22,-2,-21.3,.7,0x5ee36b);
        /* 곰 인형 (구석 · 앉은 몸 = 엄폐) */
        sym(-23.8,-23.8,-20.6,-20.6,3,0xc08552);
        PADS.push([-11.5,-14.5],[11.5,14.5],[-16,1.5],[16,-1.5]);
        boxMesh(VL, null, "toy"); floor(VL, 0xe8b27a, 0xe2aa70, 10, "floorw");
        for(let i=0;i<4;i++){ const a=i*Math.PI/2; VL.push({g:B3(52,.7,.25), col:0xffffff, m:mtx(Math.sin(a)*(R-.1),.35,Math.cos(a)*(R-.1),0,a,0)}); }   /* 걸레받이 */
        VL.push({g:CY(8,.04,40), col:0x8fd0ff, m:mtx(0,.02,0)}); VL.push({g:CY(6.4,.05,40), col:0xffffff, m:mtx(0,.03,0)}); VL.push({g:CY(4.8,.06,40), col:0xff9ab0, m:mtx(0,.04,0)});   /* 둥근 깔개 */ for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; DK.push({i:i%2?1:0, x:Math.cos(a)*7.2, y:.062, z:Math.sin(a)*7.2, n:"y", s:1, c:0xffffff, r:-a}); }
        /* 블록 글자 면 · 탁자 위 크레파스 · 곰 머리·귀 · 공 · 연필 */
        [[-22.2,-22.2],[22.2,22.2]].forEach(([x,z])=>{ const sg=Math.sign(x); VL.push({g:SP(1.5,16,12), col:0xc08552, m:mtx(x,3.9,z)}); VL.push({g:SP(.5), col:0xc08552, m:mtx(x+sg*.9,5.1,z+sg*.2)}); VL.push({g:SP(.5), col:0xc08552, m:mtx(x+sg*.2,5.1,z+sg*.9)}); VL.push({g:SP(.55), col:0xf2d1a8, m:mtx(x-sg*.9,3.7,z-sg*.9)}); VL.push({g:SP(.14), col:0x2a2a2a, m:mtx(x-sg*1.1,4.3,z-sg*.6)}); VL.push({g:SP(.14), col:0x2a2a2a, m:mtx(x-sg*.6,4.3,z-sg*1.1)}); });
        [[10,-18,0xff6f61],[-17,19,0x46b3ff],[20,-3,0xffd23f]].forEach(([x,z,c],i)=>bball(VL,x,z,1.1,c,i));
        [[10,-18],[-17,19],[20,-3]].forEach(([x,z])=>{ bx(x-.8,z-.8,x+.8,z+.8,1.9,0xffffff).ball=1; });   /* 공 (부딪힘만) */
        pads(VL, GLOW, 0xffffff, 0x7dff8a, 0x2fbf4a); } }};
  const MAPL=["pool","sand","toy"];
  /* ════ (v658) 둘레 풍경 — 벽 너머·머리 위에만 (부딪힘 없음 = 발 닿는 곳에는 안 둠) · 하늘 반구(위는 진하게) · 해 · 구름 ════ */
  function scenery(k, VL, GLOW, SKY){
    const cone=(r,h,n)=>new THREE.ConeGeometry(r,h,n||12);
    const palm=(x,z,h,ry)=>{ VL.push({g:CY(.3,h,8,.48), col:0xa0703f, m:mtx(x,h/2,z,0,0,.05)}); for(let i=0;i<7;i++){ const a=i/7*Math.PI*2+(ry||0); VL.push({g:B3(4.2,.1,1.1), col:i%2?0x3fae5a:0x56c46d, m:mtx(x+Math.cos(a)*1.8,h-.2,z+Math.sin(a)*1.8,0,-a,-.42)}); } VL.push({g:SP(.42,8,6), col:0x7a5a2c, m:mtx(x+.3,h-.35,z+.2)}); VL.push({g:SP(.38,8,6), col:0x7a5a2c, m:mtx(x-.3,h-.4,z-.2)}); };
    const cloud=(x,y,z,sc)=>{ [[0,0,0,1],[1.6,.2,.3,.8],[-1.5,.1,-.2,.75],[.5,.5,-.4,.7],[-.4,.35,.5,.6]].forEach(([a,b,c,r])=>SKY.push({g:SP(2.2*r,12,9), sh:1, col:0xffffff, m:mtx(x+a*sc,y+b*sc,z+c*sc,0,0,0,sc*1.35,sc*.6,sc)})); };
    const balloon=(x,y,z,c1,c2)=>{ SKY.push({g:SP(3.2,14,12), col:c1, m:mtx(x,y,z,0,0,0,1,1.15,1)}); SKY.push({g:CY(3.22,1.2,14), col:c2, m:mtx(x,y+.4,z)}); SKY.push({g:cone(2.2,2.6,12), col:c1, m:mtx(x,y-3.6,z,Math.PI)}); SKY.push({g:B3(1.1,.9,1.1), col:0x9b6b43, m:mtx(x,y-5.6,z)}); };
    const bunting=(x0,y0,z0,x1,y1,z1,n,sag)=>{ const C=[0xff6f61,0xffd23f,0x5ee36b,0x46b3ff,0xb28dff,0xff7aa8], ry=Math.atan2(x1-x0,z1-z0)+Math.PI/2; for(let i=1;i<n;i++){ const t=i/n, y=y0+(y1-y0)*t-Math.sin(t*Math.PI)*(sag||1.2); const g=cone(.42,.75,3); g.scale(1,1,.12); VL.push({g, col:C[i%C.length], m:mtx(x0+(x1-x0)*t, y-.36, z0+(z1-z0)*t, Math.PI, ry, 0)}); }
      const L=Math.hypot(x1-x0,z1-z0,y1-y0); VL.push({g:B3(.05,.05,L), col:0xffffff, m:mtx((x0+x1)/2,(y0+y1)/2-(sag||1.2)*.62,(z0+z1)/2,-Math.atan2(y1-y0,Math.hypot(x1-x0,z1-z0)),Math.atan2(x1-x0,z1-z0),0)}); };
    const pole=(x,z,h,c)=>{ VL.push({g:CY(.13,h,8), col:0xffffff, m:mtx(x,h/2,z)}); VL.push({g:SP(.32,10,8), col:c||0xffd23f, m:mtx(x,h+.2,z)}); };
    if(k==="pool"){
      /* 물 미끄럼틀 탑 2 (빙글빙글 통) */
      [[-37,-13,0xffd23f,0x46b3ff,1],[37,13,0xff7aa8,0x5ee36b,-1]].forEach(([x,z,c1,c2,sg])=>{ for(let i=0;i<7;i++) VL.push({g:CY(2,2.6,14), col:i%2?0xffffff:0x5aa7ff, m:mtx(x,1.3+i*2.6,z)});
        VL.push({g:CY(3.6,.5,16), col:0xffffff, m:mtx(x,18.4,z)}); VL.push({g:cone(4.2,3,8), col:0xff6f61, m:mtx(x,21.6,z)}); VL.push({g:CY(.1,2,6), col:0xffffff, m:mtx(x,24,z)}); VL.push({g:B3(1.3,.8,.06), col:0xffd23f, m:mtx(x+.7,24.5,z)});
        [[c1,0],[c2,Math.PI]].forEach(([c,ph])=>{ const P=[]; for(let i=0;i<=40;i++){ const t=i/40, a=ph+sg*t*Math.PI*5; P.push(new V3(x+Math.cos(a)*(4.4+t*2.4), 17.5-t*15.5, z+Math.sin(a)*(4.4+t*2.4))); } VL.push({g:new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 70, 1.05, 8, false), col:c}); }); });
      /* 큰 관람차 */
      { const cx=0, cy=14.5, cz=-47, Rw=11; VL.push({g:new THREE.TorusGeometry(Rw,.3,8,40), col:0xffffff, m:mtx(cx,cy,cz)}); VL.push({g:new THREE.TorusGeometry(Rw*.55,.2,8,30), col:0xffd23f, m:mtx(cx,cy,cz)}); VL.push({g:CY(1.1,1.4,14), col:0xff6f61, m:mtx(cx,cy,cz,Math.PI/2)});
        for(let i=0;i<10;i++){ const a=i/10*Math.PI*2; VL.push({g:B3(.16,Rw,.16), col:0xd7e3ff, m:mtx(cx+Math.sin(a)*Rw/2,cy+Math.cos(a)*Rw/2,cz,0,0,-a)}); VL.push({g:B3(1.9,1.6,1.6), col:[0xff6f61,0xffd23f,0x5ee36b,0x46b3ff,0xb28dff][i%5], m:mtx(cx+Math.sin(a)*Rw,cy+Math.cos(a)*Rw-1,cz)}); VL.push({g:cone(1.4,.8,4), col:0xffffff, m:mtx(cx+Math.sin(a)*Rw,cy+Math.cos(a)*Rw+.2,cz,0,Math.PI/4)}); }
        [-1,1].forEach(sx=>VL.push({g:B3(.5,cy+1,.5), col:0x7ab8f5, m:mtx(cx+sx*4.4,cy/2-.2,cz,0,0,sx*.3)})); }
      /* 큰 고무 오리 · 튜브 */
      { const x=40, z=-14; VL.push({g:SP(5,18,14), col:0xffd23f, m:mtx(x,4,z,0,0,0,1.15,.85,1)}); VL.push({g:SP(3,16,12), col:0xffd23f, m:mtx(x-2.6,9.4,z)}); VL.push({g:cone(1,1.8,10), col:0xff9a3d, m:mtx(x-5.6,9,z,0,0,Math.PI/2,1,1,1.5)}); VL.push({g:SP(.42,8,6), col:0x2a2a2a, m:mtx(x-4.6,10.4,z+1.5)}); VL.push({g:SP(.42,8,6), col:0x2a2a2a, m:mtx(x-4.6,10.4,z-1.5)}); VL.push({g:cone(2.2,3.4,8), col:0xffc23d, m:mtx(x+5.2,5.2,z,0,0,-1.1,1,1,.5)}); }
      [[-41,22,0xff7aa8],[30,40,0x5ee36b],[-28,-41,0xb28dff]].forEach(([x,z,c])=>{ VL.push({g:new THREE.TorusGeometry(3.2,1.3,10,22), col:c, m:mtx(x,.2,z,Math.PI/2)}); VL.push({g:new THREE.TorusGeometry(3.2,1.32,6,6,.5), col:0xffffff, m:mtx(x,.22,z,Math.PI/2)}); });
      for(let i=0;i<14;i++){ const a=i/14*Math.PI*2+.22, r=31+(i%3)*2.5; if(Math.abs(Math.cos(a)*r)>30 || Math.abs(Math.sin(a)*r)>30) palm(Math.cos(a)*r, Math.sin(a)*r, 9+(i%4)*1.2, i); }
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{ pole(a*25.5,b*25.5,9.2,0xff6f61); bunting(a*25.5,9,b*25.5, 0,9.3,0, 22, 1.6); });
      VL.push({g:CY(.1,1.6,6), col:0xffffff, m:mtx(0,9.2,0)});
      balloon(-58,30,-30,0xff6f61,0xffffff); balloon(52,36,-52,0x46b3ff,0xffd23f); balloon(20,42,64,0xb28dff,0xffffff); }
    else if(k==="sand"){
      /* 등대 · 돛단배 · 섬 */
      { const x=-40, z=18; for(let i=0;i<8;i++) VL.push({g:CY(2.6-i*.12,2.8,14,2.72-i*.12), col:i%2?0xffffff:0xff6f61, m:mtx(x,1.4+i*2.8,z)}); VL.push({g:CY(3.1,.4,14), col:0x4a5568, m:mtx(x,22.6,z)}); GLOW.push({g:CY(1.7,2.2,12), col:0xfff2a8, m:mtx(x,23.9,z)}); VL.push({g:cone(2.5,2.2,12), col:0xff6f61, m:mtx(x,26.1,z)}); VL.push({g:SP(5.5,12,8), col:0x9aa3ad, m:mtx(x,-1.2,z,0,0,0,1.4,.5,1.2)}); }
      [[44,-20,0xff6f61,.4],[-30,-46,0x46b3ff,2.2],[18,48,0xffd23f,-1],[52,30,0xffffff,1.2]].forEach(([x,z,c,ry])=>{ VL.push({g:B3(7,1.6,2.6), col:0x9b6b43, m:mtx(x,.3,z,0,ry,0)}); VL.push({g:CY(.14,9,6), col:0x8a5d38, m:mtx(x,5,z)}); const g=cone(3.4,7.5,3); g.scale(1,1,.08); VL.push({g, col:c, m:mtx(x+Math.cos(ry)*1.4,5.6,z-Math.sin(ry)*1.4,0,ry,0)}); const g2=cone(2.2,5,3); g2.scale(1,1,.08); VL.push({g:g2, col:0xffffff, m:mtx(x-Math.cos(ry)*1.8,4.6,z+Math.sin(ry)*1.8,0,ry,0)}); });
      [[-46,-18],[36,-40]].forEach(([x,z],i)=>{ VL.push({g:SP(7,12,8), col:0xf0d49a, m:mtx(x,-1.5,z,0,0,0,1.5,.45,1.2)}); palm(x-1,z,8,i); palm(x+2.5,z+1.5,6.5,i+2); });
      for(let i=0;i<12;i++){ const a=i/12*Math.PI*2+.4, r=31+(i%3)*2; if(Math.abs(Math.cos(a)*r)>29.5 || Math.abs(Math.sin(a)*r)>29.5) palm(Math.cos(a)*r, Math.sin(a)*r, 8.5+(i%4)*1.3, i); }
      [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>{ pole(a*25.5,b*25.5,8.6,0x37c3c9); }); bunting(-25.5,8.4,-25.5, 25.5,8.4,-25.5, 34, 2.2); bunting(-25.5,8.4,25.5, 25.5,8.4,25.5, 34, 2.2); bunting(-25.5,8.4,-25.5, -25.5,8.4,25.5, 34, 2.2); bunting(25.5,8.4,-25.5, 25.5,8.4,25.5, 34, 2.2);
      for(let i=0;i<7;i++){ const a=i*1.7, r=38+i*5, y=20+(i%3)*5; SKY.push({g:B3(1.5,.1,.34), col:0xffffff, m:mtx(Math.cos(a)*r-.62,y,Math.sin(a)*r,0,a,.38)}); SKY.push({g:B3(1.5,.1,.34), col:0xffffff, m:mtx(Math.cos(a)*r+.62,y,Math.sin(a)*r,0,a,-.38)}); }
      balloon(60,34,10,0xffd23f,0xff6f61); }
    else if(k==="toy"){
      /* 방: 벽 위쪽(벽지 · 띠) · 창문 · 선반 위 장난감 · 액자 · 매단 등 */
      const WP1=0xffe2bf, WP2=0xffd3a8;
      for(let i=0;i<4;i++){ const a=i*Math.PI/2, sx=Math.sin(a), cz=Math.cos(a); VL.push({g:B3(54,13,.4), col:WP1, m:mtx(sx*26.4,15.5,cz*26.4,0,a,0)}); VL.push({g:B3(54,.5,.5), col:0xffffff, m:mtx(sx*26.2,9.3,cz*26.2,0,a,0)}); for(let j=-6;j<=6;j++) VL.push({g:B3(1.1,12.2,.05), col:WP2, m:mtx(sx*26.15+cz*j*4,15.6,cz*26.15-sx*j*4,0,a,0)}); }
      { const z=-26.1; VL.push({g:B3(15,8,.3), col:0xffffff, m:mtx(0,15,z)}); GLOW.push({g:B3(13.8,6.8,.1), col:0xaee6ff, m:mtx(0,15,z+.2)}); VL.push({g:B3(.35,6.8,.2), col:0xffffff, m:mtx(0,15,z+.28)}); VL.push({g:B3(13.8,.35,.2), col:0xffffff, m:mtx(0,15,z+.28)});
        GLOW.push({g:SP(1.3,12,8), col:0xffffff, m:mtx(-3.6,16.6,z+.24,0,0,0,1.5,.6,.1)}); GLOW.push({g:SP(1,12,8), col:0xffffff, m:mtx(3.2,14.2,z+.24,0,0,0,1.6,.6,.1)}); GLOW.push({g:CY(1,.06,20), col:0xfff2a8, m:mtx(4.6,17.2,z+.24,Math.PI/2)});
        [-1,1].forEach(sx=>VL.push({g:B3(2.6,9,.3), col:0xff8fa3, m:mtx(sx*8.7,15,z+.3)})); VL.push({g:B3(21,.7,.5), col:0xff6f61, m:mtx(0,19.7,z+.35)}); }
      { const x=26; VL.push({g:B3(.9,.4,22), col:0xe0a15e, m:mtx(x-.9,12.6,0)}); [-9,9].forEach(z=>VL.push({g:B3(.7,1.6,.4), col:0xc98a4b, m:mtx(x-.7,11.8,z)}));
        VL.push({g:CY(1.1,4.6,12), col:0xffffff, m:mtx(x-1.4,15.3,-7)}); VL.push({g:cone(1.1,2,12), col:0xff6f61, m:mtx(x-1.4,18.6,-7)}); VL.push({g:SP(.42,8,6), col:0x46b3ff, m:mtx(x-2.4,16.2,-7)}); [0,2.1,4.2].forEach(a=>VL.push({g:B3(.12,1.6,1.2), col:0xff6f61, m:mtx(x-1.4+Math.cos(a)*1.3,13.6,-7+Math.sin(a)*1.3,0,-a,0)}));
        [[2.2,0xff6f61],[1.85,0xffd23f],[1.5,0x5ee36b],[1.15,0x46b3ff],[.8,0xb28dff]].forEach(([r,c],i)=>VL.push({g:new THREE.TorusGeometry(r,.5,8,20), col:c, m:mtx(x-2.4,13.3+i*.95,0,Math.PI/2)}));
        VL.push({g:B3(2.2,2.6,2), col:0x9aa3ad, m:mtx(x-1.5,14.1,7)}); VL.push({g:B3(1.6,1.4,1.5), col:0xd7e3ff, m:mtx(x-1.5,16.1,7)}); GLOW.push({g:SP(.22,8,6), col:0xffd23f, m:mtx(x-2.3,16.3,6.6)}); GLOW.push({g:SP(.22,8,6), col:0xffd23f, m:mtx(x-2.3,16.3,7.4)}); VL.push({g:CY(.06,.8,6), col:0x4a5568, m:mtx(x-1.5,17.2,7)}); GLOW.push({g:SP(.2,8,6), col:0xff6f61, m:mtx(x-1.5,17.7,7)}); [-1,1].forEach(sz=>VL.push({g:B3(.6,1.8,.6), col:0x9aa3ad, m:mtx(x-1.5,14.2,7+sz*1.45)})); }
      [[-26.1,-9,0x7fd3ff],[-26.1,8,0xffd23f]].forEach(([x,z,c],i)=>{ VL.push({g:B3(.3,5.4,6.6), col:0xc98a4b, m:mtx(x,14.5,z)}); GLOW.push({g:B3(.1,4.4,5.6), col:c, m:mtx(x+.2,14.5,z)}); GLOW.push({g:i?SP(1.2,12,8):cone(1.6,2.4,3), col:i?0xff6f61:0x5ee36b, m:mtx(x+.26,14.2,z,0,0,0,.1,1,1)}); });
      { const z=26.1; "ABC".split("").forEach((_,i)=>{ VL.push({g:B3(4,4,.4), col:[0xff6f61,0x46b3ff,0x5ee36b][i], m:mtx(-7+i*7,14+((i%2)?.8:0),z,0,0,(i-1)*.08)}); VL.push({g:B3(2.6,2.6,.1), col:0xffffff, m:mtx(-7+i*7,14+((i%2)?.8:0),z-.24,0,0,(i-1)*.08)}); }); }
      VL.push({g:CY(.06,9,6), col:0x4a5568, m:mtx(0,19.5,0)}); VL.push({g:cone(2.6,2,16), col:0xff8fa3, m:mtx(0,14.6,0)}); GLOW.push({g:SP(.9,12,8), col:0xfff2a8, m:mtx(0,13.5,0)});
      bunting(-25.6,11,-25.6, 25.6,11,25.6, 44, 2.6); bunting(25.6,11,-25.6, -25.6,11,25.6, 44, 2.6); }
    if(k!=="toy"){ const sa=k==="pool"?.9:2.3, sx=Math.cos(sa)*100, sz=Math.sin(sa)*100; { const sm=new THREE.Mesh(new THREE.PlaneGeometry(64,64), new THREE.MeshBasicMaterial({map:GX.glow(), transparent:true, depthWrite:false, fog:false})); sm.position.set(sx,62,sz); sm.lookAt(0,0,0); sm.renderOrder=-9; MAPG.add(sm); disp.push(sm.material); }
      for(let i=0;i<11;i++){ const a=i/11*Math.PI*2+i*.37, r=62+(i%4)*14; cloud(Math.cos(a)*r, 24+(i%5)*6, Math.sin(a)*r, 1.4+(i%3)*.7); } } }
  /* 바닥 스티커 — 상자·분수 발판과 겹치지 않는 곳에만 */
  function floorDK(k){ const r=GX.rnd(k==="pool"?41:k==="sand"?17:29), ok=(x,z,s)=>!BOX.some(b=>b.y0<.1 && x>b.x0-s && x<b.x1+s && z>b.z0-s && z<b.z1+s) && !PADS.some(p=>Math.hypot(p[0]-x,p[1]-z)<1.4+s); const put=(n,L)=>{ for(let i=0,c=0;i<n*8 && c<n;i++){ const o=L[Math.floor(r()*L.length)], s=o[2]*(.8+r()*.5), x=(r()*2-1)*23, z=(r()*2-1)*23; if(!ok(x,z,s*.6) || (k==="toy" && Math.hypot(x,z)<9) || (k==="pool" && Math.hypot(Math.abs(x)-9,Math.abs(z)-17.5)<3.4)) continue; c++; DK.push({i:o[0], x, y:.012, z, n:"y", s, c:o[1], r:r()*6.28}); } };
    if(k==="pool") put(26,[[10,0xc4f1f4,2.4],[3,0xb6ebf0,2.2],[14,0xb6ebf0,2.6],[2,0xc4f1f4,1.3],[8,0xffe9a0,1.2]]);
    else if(k==="sand"){ put(26,[[14,0xe6c588,2.6],[12,0xff9d7a,.62],[5,0xffc2cf,.6],[5,0xfff4e0,.5],[12,0xffc45e,.55]]); for(let q=0;q<4;q++){ let x=(r()*2-1)*17, z=(r()*2-1)*17, a=r()*6.28; for(let i=0;i<7;i++){ if(Math.abs(x)<23 && Math.abs(z)<23 && ok(x,z,.4)) DK.push({i:13, x, y:.012, z, n:"y", s:.62, c:0xd9b472, r:a}); x-=Math.sin(a)*.85; z-=Math.cos(a)*.85; a+=(r()-.5)*.35; } } }
    else put(16,[[0,0xf6cf9c,1.6],[1,0xf3c08e,1.3],[8,0xf6cf9c,1.5],[15,0xf3c08e,1.4]]); }
  function decals(){ const n=DK.length, P=new Float32Array(n*18), N=new Float32Array(n*18), C=new Float32Array(n*18), U=new Float32Array(n*12), Q=[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]], c=new THREE.Color(); DK.forEach((d,j)=>{ c.set(d.c).convertSRGBToLinear(); const h=d.s/2, cr=Math.cos(d.r||0), sr=Math.sin(d.r||0), sg=d.n[1]==="-"?-1:1; const u0=(d.i%8)/8, v0=1-(((d.i/8)|0)+1)/4; Q.forEach(([a,b],i)=>{ const o=(j*6+i)*3, x=a*h, y=b*h; let px=d.x,py=d.y,pz=d.z,nx=0,ny=0,nz=0; if(d.n==="y"){ px+=x*cr-y*sr; pz-=x*sr+y*cr; ny=1; } else if(d.n[0]==="z"){ px+=x*sg; py+=y; nz=sg; } else { pz-=x*sg; py+=y; nx=sg; } P[o]=px; P[o+1]=py; P[o+2]=pz; N[o]=nx; N[o+1]=ny; N[o+2]=nz; C[o]=c.r; C[o+1]=c.g; C[o+2]=c.b; U[(j*6+i)*2]=u0+(a+1)/16; U[(j*6+i)*2+1]=v0+(b+1)/8; }); });
    const G=new THREE.BufferGeometry(); G.setAttribute("position",new THREE.BufferAttribute(P,3)); G.setAttribute("normal",new THREE.BufferAttribute(N,3)); G.setAttribute("color",new THREE.BufferAttribute(C,3)); G.setAttribute("uv",new THREE.BufferAttribute(U,2)); G.computeBoundingSphere(); const m=new THREE.Mesh(G, DKM()); m.receiveShadow=true; return m; }
  let _dkm=null; const DKM=()=>{ if(!_dkm){ _dkm=toon(new THREE.MeshStandardMaterial({vertexColors:true, map:GX.atlas(), transparent:true, alphaTest:.04, depthWrite:false, roughness:.85, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-1})); disp.push(_dkm); } return _dkm; };
  /* 물건 밑 그늘 — 바닥에 닿는 자리가 부드럽게 어두워짐 (한 덩어리 · 곱하기) */
  function contact(){ const P=[], C=[], K=.44, tri=(...v)=>v.forEach(([x,y,z,c])=>{ P.push(x,y,z); C.push(c,c+(1-c)*.12,c+(1-c)*.3); }); BOX.forEach(b=>{ const h=b.y1-b.y0, w=b.x1-b.x0, d=b.z1-b.z0; if(h<.35) return; let y=.008; if(b.ball){ const x=(b.x0+b.x1)/2, z=(b.z0+b.z1)/2; for(let i=0;i<20;i++){ const p=i/20*6.2832, q=(i+1)/20*6.2832; tri([x,y,z,K*.8],[x+Math.cos(q)*1.45,y,z+Math.sin(q)*1.45,1],[x+Math.cos(p)*1.45,y,z+Math.sin(p)*1.45,1]); } return; } if(b.y0>.05){ const cx=(b.x0+b.x1)/2, cz=(b.z0+b.z1)/2, u=BOX.find(o=>o!==b && Math.abs(o.y1-b.y0)<.03 && cx>=o.x0-.01 && cx<=o.x1+.01 && cz>=o.z0-.01 && cz<=o.z1+.01); if(!u) return; y=b.y0+.02; }
      const s=Math.min(1.05,.25+h*.35), a=b.x0+.03, e=b.x1-.03, f=b.z0+.03, g=b.z1-.03, q=(p1,p2,o1,o2)=>{ tri([p1[0],y,p1[1],K],[p2[0],y,p2[1],K],[o2[0],y,o2[1],1]); tri([p1[0],y,p1[1],K],[o2[0],y,o2[1],1],[o1[0],y,o1[1],1]); };
      q([a,g],[e,g],[a,g+s],[e,g+s]); q([e,f],[a,f],[e,f-s],[a,f-s]); q([e,g],[e,f],[e+s,g],[e+s,f]); q([a,f],[a,g],[a-s,f],[a-s,g]);
      [[e,g,0],[a,g,1],[a,f,2],[e,f,3]].forEach(([x,z,n])=>{ for(let i=0;i<4;i++){ const t0=(n+i/4)*Math.PI/2, t1=(n+(i+1)/4)*Math.PI/2; tri([x,y,z,K],[x+Math.cos(t1)*s,y,z+Math.sin(t1)*s,1],[x+Math.cos(t0)*s,y,z+Math.sin(t0)*s,1]); } }); });
    const G=new THREE.BufferGeometry(); G.setAttribute("position",new THREE.BufferAttribute(new Float32Array(P),3)); G.setAttribute("color",new THREE.BufferAttribute(new Float32Array(C),3)); const m=new THREE.Mesh(G, CTM); m.renderOrder=1; return m; }
  const CTM=new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.DoubleSide, transparent:true, blending:THREE.MultiplyBlending, depthWrite:false, fog:false, polygonOffset:true, polygonOffsetFactor:-1, polygonOffsetUnits:-2}); disp.push(CTM);
  /* 바깥 벽 벽화 */
  function murals(k){ const h=k==="pool"?4.6:k==="sand"?4.2:9, rp=k==="toy"?1:2, L=[]; for(let i=0;i<4;i++){ const a=i*Math.PI/2, g=new THREE.PlaneGeometry(50,h), uv=g.attributes.uv; for(let q=0;q<uv.count;q++) uv.setX(q, uv.getX(q)*rp+i*.25); g.applyMatrix4(mtx(Math.sin(a)*(R-.015),h/2,Math.cos(a)*(R-.015),0,a+Math.PI,0)); L.push(g.toNonIndexed()); }
    const cat=n=>{ const s=L[0].attributes[n].itemSize, A=new Float32Array(L.length*6*s); L.forEach((g,i)=>A.set(g.attributes[n].array,i*6*s)); return new THREE.BufferAttribute(A,s); }, G=new THREE.BufferGeometry(); ["position","normal","uv"].forEach(n=>G.setAttribute(n,cat(n))); G.computeBoundingSphere(); const mt=toon(new THREE.MeshStandardMaterial({map:GX.mural(k), roughness:.9})); disp.push(mt); const m=new THREE.Mesh(G, mt); m.receiveShadow=true; return m; }
  const SKYM=new THREE.MeshBasicMaterial({vertexColors:true, fog:false}); disp.push(SKYM);
  function skyDome(M, k){ const g=new THREE.SphereGeometry(150, 24, 14), P=g.attributes.position, C=new Float32Array(P.count*3), top=new THREE.Color(M.sky), hor=new THREE.Color(M.sky), c=new THREE.Color();
    if(k==="toy"){ top.setHex(0xfff0dc); hor.setHex(0xfde3c0); } else { top.offsetHSL(-.02,.12,-.2); hor.lerp(new THREE.Color(0xffffff), .5); }
    top.convertSRGBToLinear(); hor.convertSRGBToLinear();
    for(let i=0;i<P.count;i++){ const t=Math.max(0, Math.min(1, P.getY(i)/150*1.5+.08)); c.copy(hor).lerp(top, Math.pow(t,.7)); C[i*3]=c.r; C[i*3+1]=c.g; C[i*3+2]=c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(C,3)); const m=new THREE.Mesh(g, new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.BackSide, fog:false, depthWrite:false})); m.renderOrder=-10; m.frustumCulled=false; return m; }
  function buildMap(k){ if(!MAPS[k]) k="pool"; MAPK=k; const M=MAPS[k]; BOX.length=0; PADS.length=0; SPAWN.length=0;
    if(MAPG){ scene.remove(MAPG); MAPG.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); }
    MAPG=new THREE.Group(); scene.add(MAPG); const VL=[], GLOW=[], SKY=[], DEC=[]; DK=[]; M.build(VL, GLOW);
    try{ scenery(k, DEC, GLOW, SKY); }catch(e){ console.warn("scenery", e); }
    { const by={}; VL.forEach(e=>{ const q=e.t||""; (by[q]=by[q]||[]).push(e); }); for(const q in by) MAPG.add(q?merge(by[q], tmat(q), TS[q]):merge(by[q])); }
    try{ floorDK(k); MAPG.add(decals()); MAPG.add(contact()); MAPG.add(murals(k)); if(k==="pool" && !OLDD){ const tx=GX.caus(); tx.repeat.set(13,13); const cm=new THREE.Mesh(new THREE.PlaneGeometry(50,50), new THREE.MeshBasicMaterial({map:tx, color:0xffffff, transparent:true, opacity:.3, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-3})); cm.rotation.x=-Math.PI/2; cm.position.y=.016; cm.renderOrder=2; MAPG.add(cm); disp.push(cm.material); MAPG.userData.caus=tx; } }catch(e){ console.warn("arena gfx", e); }
    if(DEC.length){ const dm=merge(DEC); dm.castShadow=false; dm.receiveShadow=false; MAPG.add(dm); } if(GLOW.length){ const gm=merge(GLOW, GMB); gm.castShadow=false; MAPG.add(gm); }
    if(SKY.length){ const sm=merge(SKY, SKYM); sm.castShadow=false; sm.receiveShadow=false; sm.frustumCulled=false; MAPG.add(sm); MAPG.userData.sky=sm; }
    { const dome=skyDome(M, k); MAPG.add(dome); disp.push(dome.material); }
    const sea=new THREE.Mesh(new THREE.PlaneGeometry(400,400), new THREE.MeshBasicMaterial({color:M.sea})); sea.rotation.x=-Math.PI/2; sea.position.y=-.6; MAPG.add(sea); disp.push(sea.material);
    scene.background=new THREE.Color(M.sky); scene.fog=new THREE.Fog(M.sky, M.fog[0], M.fog[1]); }
  const GMB=new THREE.MeshBasicMaterial({vertexColors:true}); disp.push(GMB);
  buildMap(SET.map);

  /* ════ 충돌 · 광선 ════ */
  const ov=(a,b)=>a.x0<b.x1 && a.x1>b.x0 && a.y0<b.y1 && a.y1>b.y0 && a.z0<b.z1 && a.z1>b.z0;
  const aabb=(p,h)=>({x0:p.x-HW, x1:p.x+HW, y0:p.y, y1:p.y+h, z0:p.z-HW, z1:p.z+HW});
  function free(p,h){ const A=aabb(p,h); for(const b of BOX) if(ov(A,b)) return false; return true; }
  /* 광선 ↔ 상자 (가장 가까운 t · 면 방향) */
  function rayBox(o, d, maxT){ let best=maxT, nrm=null;
    for(const b of BOX){ let t0=0, t1=best, ax=-1, sgn=0; const lo=[b.x0,b.y0,b.z0], hi=[b.x1,b.y1,b.z1], oo=[o.x,o.y,o.z], dd=[d.x,d.y,d.z]; let ok=true;
      for(let i=0;i<3;i++){ if(Math.abs(dd[i])<1e-9){ if(oo[i]<lo[i]||oo[i]>hi[i]){ ok=false; break; } continue; } let ta=(lo[i]-oo[i])/dd[i], tb=(hi[i]-oo[i])/dd[i], s=-1; if(ta>tb){ const q=ta; ta=tb; tb=q; s=1; } if(ta>t0){ t0=ta; ax=i; sgn=s; } if(tb<t1) t1=tb; if(t0>t1){ ok=false; break; } }
      if(ok && t0<best && t0>0){ best=t0; nrm=[0,0,0]; if(ax>=0) nrm[ax]=sgn; } }
    if(d.y<-1e-6){ const tg=-o.y/d.y; if(tg>0 && tg<best){ best=tg; nrm=[0,1,0]; } }
    return {t:best, n:nrm}; }
  function sees(a, b){ const o=new V3(a.x, a.y, a.z), d=new V3(b.x-a.x, b.y-a.y, b.z-a.z), L=d.length(); if(L<1e-3) return true; d.divideScalar(L); return rayBox(o, d, L).t>=L-1e-3; }
  function raySph(o, d, c, r){ const ox=o.x-c.x, oy=o.y-c.y, oz=o.z-c.z, b=ox*d.x+oy*d.y+oz*d.z, cc=ox*ox+oy*oy+oz*oz-r*r, h=b*b-cc; if(h<0) return -1; const t=-b-Math.sqrt(h); return t>0?t:-1; }

  /* ════ 물총 모양 (손에 든 것 · 내 화면 것 같은 모양) ════ */
  const KIT={pistol:["blaster-k",.38,.034], duo:["blaster-a",.33,.03], shot:["blaster-b",.44,.04], smg:["blaster-d",.52,.034], snipe:["blaster-e",.72,.03], balloon:["blaster-h",.5,.04], wave:["blaster-l",.5,.048]};
  const TANK=new THREE.MeshStandardMaterial({color:0xd8f4ff, transparent:true, opacity:.42, roughness:.08, metalness:0, depthWrite:false}), WATM=new THREE.MeshStandardMaterial({color:0x2aa6ff, emissive:0x0a4f9a, emissiveIntensity:.35, transparent:true, opacity:.92, roughness:.2}), WATT=new THREE.MeshBasicMaterial({color:0x8fe4ff}), BUBM=new THREE.MeshBasicMaterial({color:0xe6faff, transparent:true, opacity:.85}), HILM=new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.8, depthWrite:false}); disp.push(TANK, WATM, WATT, BUBM, HILM);
  let KMAT=null; const kitMat=R=>{ if(!KMAT){ KMAT=R.mat; toon(KMAT); } return KMAT; };
  const GM={}; const gmat=c=>GM[c]||(GM[c]=toon(new THREE.MeshStandardMaterial({color:c, roughness:.55})));
  function gunModel(G, wi, small){ gunModel0(G, wi, small); G.userData.wi=wi; G.userData.small=!!small; if(PT && PT.on){ const a=G===VMG?me:ACT.find(q=>q.gun===G); if(a && a.tm!=null) tintGun(G, a.tm); } }   /* (v776) 팀 색 물 */
  function gunModel0(G, wi, small){ G.userData.wat=null; G.userData.bub=null; G.userData.wlv=null; while(G.children.length){ const c=G.children[0]; G.remove(c); c.traverse(o=>{ if(o.geometry && !o.userData.keep) try{ o.geometry.dispose(); }catch(e){} }); }   /* (v736) 사용자: 「3판 넘으면 렉」 — 무기가 바뀔 때마다 옛 물총 모양(그래픽 버퍼)을 안 버려서 판마다 쌓였음 (keep = 함께 쓰는 Kenney 모양 · 손) */ const W=WP[wi], add=(geo,c,x,y,z,rx,ry,rz)=>{ const m=new THREE.Mesh(geo, gmat(c)); m.position.set(x,y,z); m.rotation.set(rx||0,ry||0,rz||0); if(!small) m.castShadow=false; G.add(m); return m; };
    /* 앞 = -z (내 화면) — 봇 손에서는 팔 방향(-y)으로 돌림 */
    const H=new THREE.Group(); G.add(H); if(small){ H.rotation.order="YXZ"; H.rotation.set(-Math.PI/2, Math.PI, 0); } /* (v776) 손에 든 총이 다 거꾸로(물통이 아래)였음 → 물통이 위로 */ const A=(geo,c,x,y,z,rx,ry,rz)=>{ const m=add(geo,c,x,y,z,rx,ry,rz); G.remove(m); H.add(m); return m; };
    const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d), C=(r,h,n,r2)=>new THREE.CylinderGeometry(r,r2==null?r:r2,h,n||14), S=r=>new THREE.SphereGeometry(r,14,10), Z=Math.PI/2;
    const dk=c=>{ const k=new THREE.Color(c); k.multiplyScalar(.72); return k.getHex(); };
    /* (v736) 사용자: 「뿅망치가 부서져 있어」 — 손잡이와 머리가 떨어져 화면 가운데에 큰 머리만 떠 있었음 → 한 묶음(HG)으로: 손잡이 위 끝에 머리가 꽂힘 · 머리 크기 줄임 · 내 화면은 비스듬히 · 봇 손에선 주먹에서 위로 */
    if(W.k==="hammer"){ const HG=new THREE.Group(); H.add(HG); const P=(geo,c,x,y,z,rx)=>{ const m=new THREE.Mesh(geo, gmat(c)); m.position.set(x,y,z); m.rotation.x=rx||0; HG.add(m); return m; };
      P(C(.021,.5,10,.025),0xc98b5a,0,.25,0); P(C(.027,.05,10),0x8a5a3c,0,.0,0); P(S(.03),0x8a5a3c,0,-.03,0);
      P(C(.078,.2,20),W.col,0,.54,0,Z); [-.112,.112].forEach(z=>P(C(.086,.036,20),W.tk,0,.54,z,Z)); P(C(.03,.04,12),W.col,0,.47,0); P(S(.026),0xffffff,.052,.59,-.04);
      if(small){ H.rotation.set(0,0,0); HG.rotation.x=Z; HG.position.set(0,0,-.04); HG.scale.setScalar(1.3); } else { HG.scale.setScalar(HMS); } return; }
    /* (v591) 사용자: 「무기가 너무 아쉬워」 → Kenney Blaster Kit(CC0) 장난감 블래스터 + 위에 투명 물통 = 장난감 물총 (모델이 아직 안 왔으면 아래 상자 물총) */
    const KM=KIT[W.k], R=(typeof KK!=="undefined") && KK.R.blaster;
    if(KM && R && R.G[KM[0]]){ const g=R.G[KM[0]], bb=g.boundingBox, s=KM[1]/(bb.max.z-bb.min.z), m=new THREE.Mesh(g, kitMat(R)); m.userData.keep=1; m.scale.setScalar(s); m.castShadow=!!small;   /* 모델 앞 = -z 그대로 */
      m.position.set(-(bb.min.x+bb.max.x)/2*s, .07-bb.max.y*s, .1-bb.max.z*s); H.add(m); const L=KM[1], tr=KM[2]||.045;
      /* (v774) 물통이 뒤에서 보면 솜뭉치 두 개 같았음 → 세워 꽂은 투명 물병 : 안에 찰랑이는 물 · 방울 · 주황 뚜껑 */
      const r=tr*.94, h=tr*2.3, by=.045, bz=.1-L*.36, lat=(P,k)=>new THREE.LatheGeometry(P.map(q=>new THREE.Vector2(q[0]*r*k,q[1]*h)), small?10:22), M=(g,m,y,ro)=>{ const q=new THREE.Mesh(g,m); q.position.set(0,by+y,bz); if(ro) q.renderOrder=ro; H.add(q); return q; };
      M(C(r*.74,.05,16),gmat(0x2a3550),0); M(lat([[1e-3,.03],[.74,.03],[.94,.08],[1,.18],[1,.5],[1e-3,.5]],.88),WATM,.012,1); const sf=M(C(r*.875,.004,20),WATT,.012+h*.5,1); if(!small){ G.userData.wat=sf; G.userData.wlv={w:H.children[H.children.length-2], sf, y0:by+.012, h:h*.5, v:-1}; }
      if(!small){ const bb2=[]; for(let i=0;i<4;i++){ const q=M(new THREE.SphereGeometry(r*(.1+.05*(i%2)),8,6),BUBM,0,1); q.position.x=(i%2?.42:-.3)*r; q.position.z=bz+(i<2?.5:.3)*r; q.userData={y0:by+h*.1, h:h*.38, p:i*.27}; bb2.push(q); } G.userData.bub=bb2; }
      M(lat([[1e-3,0],[.74,0],[.95,.06],[1,.17],[1,.64],[.93,.76],[.7,.85],[.46,.89],[.46,.97]],1),TANK,.012,2); if(!small){ const hl=M(S(r*.09),HILM,h*.42,3); hl.position.x=-r*.56; hl.position.z=bz+r*.8; hl.scale.y=h*.22/(r*.09); }
      M(C(r*.62,h*.16,18),gmat(0xff7a3d),h*.98); if(!small) M(C(r*.66,h*.04,18),gmat(0xffffff),h*.915);
      if(W.k==="duo"){ const G2=new THREE.Group(); G.add(G2); G2.position.set(small?.34:-.42,0,0); G2.rotation.copy(H.rotation); H.children.forEach(q=>G2.add(q.clone())); G.userData.twin=G2; } else G.userData.twin=null;
      return; }
    if(W.k==="balloon"){ A(C(.085,.5,16),W.col,0,0,-.2,Z); A(C(.095,.06,16),0xffffff,0,0,-.45,Z); A(S(.12),0x46b3ff,0,.0,-.55); A(B(.08,.2,.1),dk(W.col),0,-.15,.0,.3); A(C(.05,.14,12),W.tk,0,.11,-.08,Z); return; }
    /* 물총 = 몸통 · 위 물통 · 앞 꼭지 · 아래 펌프 · 손잡이 */
    const P={pistol:[.08,.1,.34,.055,.16], duo:[.07,.09,.3,.05,.13], shot:[.13,.12,.46,.075,.24], smg:[.09,.11,.5,.06,.26], snipe:[.075,.09,.7,.05,.26], wave:[.15,.14,.5,.095,.28]}[W.k]||[.09,.11,.36,.06,.2];
    const [w,h,L,tr,tl]=P;
    A(B(w,h,L),W.col,0,0,-L/2+.06); A(B(w*.8,h*.5,L*.6),dk(W.col),0,-h*.35,-L*.45);
    A(C(tr,tl,16),W.tk,0,h/2+tr*.7,-L*.45,Z); [1,-1].forEach(e=>{ const m=A(S(tr),W.tk,0,h/2+tr*.7,-L*.45+e*tl/2); m.scale.z=.55; }); A(C(tr*.5,.05,10),0xffffff,0,h/2+tr*1.62,-L*.45+tl*.3);
    A(B(w*.85,.2,.1),dk(W.col),0,-h/2-.08,.0,.32); A(C(.045,.14,12),W.tk,0,-h/2-.02,-L*.72,Z);
    if(W.k==="shot"){ [-.045,0,.045].forEach(x=>A(C(.024,.1,10),0xffffff,x,.01,-L+.0,Z)); }
    else if(W.k==="wave"){ A(C(.07,.16,18,.12),0xffffff,0,0,-L-.02,-Z); A(C(.125,.03,18),W.tk,0,0,-L-.1,Z); }
    else { A(C(.028,.1,10),0xffffff,0,0,-L+.02,Z); A(C(.036,.025,12),W.tk,0,0,-L+.06,Z); }
    if(W.k==="snipe"){ A(C(.035,.26,12),0x2a3550,0,h/2+.11,-L*.25,Z); A(C(.04,.02,12),0x7fe0ff,0,h/2+.11,-L*.25-.14,Z); }
    if(W.k==="duo"){ const G2=new THREE.Group(); G.add(G2); G2.position.set(small?.34:-.42,0,0); G2.rotation.copy(H.rotation); H.children.forEach(m=>G2.add(m.clone())); G.userData.twin=G2; } else G.userData.twin=null; }

  /* ════ 선수(나 + 봇 5) ════ */
  const ACT=[];
  function mkAct(o){ const a=Object.assign({p:new V3(), v:new V3(), yaw:0, pitch:0, onG:true, sl:false, slT:0, slCD:0, soak:0, alive:true, resp:0, prot:PROT, wi:0, kills:0, asst:0, lastHit:-9, by:null, dmgBy:new Map(), cd:0, hold:0, h:HH, jbuf:0, coy:0, padT:0, dead:0}, o); ACT.push(a); return a; }
  const me=mkAct({me:true, nm:api.nick});
  const AVH=1.25, AVK=1.42; let BLOCKY=true;   /* (v766) 사용자: 「B로 하고」 — 물총 아레나의 사람은 모두 블록 사람 */   /* 아바타 키 1.25 → ×1.42 ≈ 1.78 */
  const HB_AV={h:1.37,hr:.38,b:.76,br:.44,l:.26,lr:.32}, HB_BK={h:1.53,hr:.34,b:.98,br:.42,l:.36,lr:.3};   /* 맞는 자리(머리·몸·다리) — 블록 사람은 머리가 작고 높음 */
  /* (v760) 발밑 그늘 — 뛰면 땅에 남고 옅어짐 */
  const BLG=new THREE.PlaneGeometry(1.3,1.3), BLB=[]; disp.push(BLG); function blobOf(a){ const mt=new THREE.MeshBasicMaterial({map:GX.blob(), transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-4}), m=new THREE.Mesh(BLG, mt); disp.push(mt); m.rotation.x=-Math.PI/2; m.renderOrder=2; a.G.add(m); BLB.push({a,m,y:0}); }
  function blobTick(){ for(const o of BLB){ const a=o.a; if(!a.G || !a.G.visible) continue; if(a.onG!==false || a.net) o.y=a.p.y; const dy=Math.max(0,a.p.y-o.y), k=Math.max(.35,1-dy*.28); o.m.position.y=.035-dy; o.m.scale.setScalar(k); o.m.material.opacity=k*.72; } }
  BOTS.forEach((b,i)=>{ const a=mkAct({bot:true, nm:b.nm, i});
    let c=null; if(!BLOCKY){ try{ c=buildAvatar(b.av); }catch(e){ c=null; } }
    const G=new THREE.Group(); scene.add(G); a.G=G;
    if(c){ c.t=0; c.blinkT=2; c.act='idle'; c.g.scale.setScalar(AVK); G.add(c.g); a.c=c; c.g.traverse(m=>{ if(m.isMesh){ m.castShadow=!api.low; } }); }
    else { const m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,1.7,10), toon(new THREE.MeshStandardMaterial({color:0xff9a3d}))); m.position.y=.85; G.add(m); a.ph=m; m.visible=!BLOCKY; }
    a.gun=new THREE.Group(); if(c && c.armR){ c.armR.add(a.gun); a.gun.position.set(.05,-.235,0); a.gun.scale.setScalar(.7); }
    a.tag=nameTag(b.nm); a.tag.position.y=2.15; G.add(a.tag); blobOf(a);
    const bub=new THREE.Mesh(new THREE.SphereGeometry(1.15,16,12), new THREE.MeshBasicMaterial({color:0x9fe8ff, transparent:true, opacity:.25, depthWrite:false})); bub.position.y=.95; G.add(bub); a.bub=bub;
    a.brain={tg:null, see:false, seeT:0, react:0, path:[], pathT:0, goal:null, str:1, strT:0, stuckT:0, lastP:new V3(), aimY:0, aimP:0, ex:0, ey:0, eT:0, think:Math.random()*.2, roam:null};
    gunModel(a.gun, 0, true); });
  const BOTL=ACT.filter(a=>a.bot), NBOT=BOTL.length; BOTL.forEach(a=>{ a.G.visible=false; }); ACT.length=0; ACT.push(me);   /* 메뉴에선 나만 · 혼자 = 봇 5 · 같이 = 빈자리만큼 */
  /* 머리 위 이름 · 젖음 막대 */
  function nameTag(nm){ const cv=document.createElement("canvas"); cv.width=256; cv.height=96; const tx=new THREE.CanvasTexture(cv); tx.encoding=THREE.sRGBEncoding; disp.push(tx);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:tx, depthWrite:false, transparent:true})); sp.scale.set(1.62,.6075,1); sp.userData={cv, tx, nm, k:-1, w:-1}; drawTag(sp, 0, 0); return sp; }
  function drawTag(sp, soak, wi){ const u=sp.userData, k=Math.round(soak/5); if(u.k===k && u.w===wi) return; u.k=k; u.w=wi; const g=u.cv.getContext("2d"), W=256, pl=u.plain; g.clearRect(0,0,W,96);
    g.font="800 "+(u.nm.length>7?30:36)+"px Nunito, Jua, sans-serif"; g.textAlign="center"; g.lineJoin="round"; g.lineWidth=9; g.strokeStyle="#14284b"; g.strokeText(u.nm,128,pl?58:36); g.fillStyle=u.me?"#ffe14d":"#fff"; g.fillText(u.nm,128,pl?58:36); if(!pl){
    const bar=(x,y,w,h,r)=>{ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }; g.fillStyle="#14284b"; bar(42,52,172,30,15); g.fill(); g.fillStyle="#fff"; bar(46,56,164,22,11); g.fill(); g.fillStyle="#c9d6ea"; bar(49,59,158,16,8); g.fill(); const f=Math.min(1,soak/100); if(f>.02){ g.save(); bar(49,59,158,16,8); g.clip(); g.fillStyle=soak>=66?"#ff5a7a":soak>33?"#2f9bff":"#59c8ff"; g.fillRect(49,59,158*f,16); g.fillStyle="rgba(255,255,255,.55)"; g.fillRect(49,61,158*f,4); g.restore(); } }
    u.tx.needsUpdate=true; }

  /* ════ 내 화면 총 (따로 그려서 벽에 안 묻힘) ════ */
  const vmS=new THREE.Scene(), vmC=new THREE.PerspectiveCamera(58, 1, .01, 10); vmS.add(new THREE.HemisphereLight(0xffffff, 0x8899bb, .5)); { const l=new THREE.DirectionalLight(0xffffff,.95); l.position.set(.6,2,1.2); vmS.add(l); }
  const VM=new THREE.Group(); vmS.add(VM); const VMG=new THREE.Group(); VM.add(VMG);
  const hand=new THREE.Mesh(new THREE.SphereGeometry(.07,12,10), toon(new THREE.MeshStandardMaterial({color:(()=>{ try{ return AV_OPT.skin[api.av.skin|0]; }catch(e){ return "#ffe0c2"; } })(), roughness:.8})));
  /* (v730) 「공격하는 느낌이 없다」 → 쏠 때마다 총 끝에서 물이 「팡」 (내 화면 총 · 0.1초) */
  const vmFl=new THREE.Group(); VM.add(vmFl); vmFl.visible=false; vmFl.userData.t=0;
  { const fm=new THREE.MeshBasicMaterial({color:0x4cc3ff, transparent:true, opacity:.95, depthTest:false}), fg=new THREE.IcosahedronGeometry(.046,0); disp.push(fm, fg);
    for(let i=0;i<7;i++){ const m=new THREE.Mesh(fg, fm); const a=i/7*Math.PI*2; m.userData.d=new V3(Math.cos(a)*.55, Math.sin(a)*.55, -1).normalize(); m.renderOrder=9; vmFl.add(m); }
    const c=new THREE.Mesh((()=>{ const g=new THREE.PlaneGeometry(.15,.15), uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i,(6+uv.getX(i))/8,.5+uv.getY(i)/4); return g; })(), new THREE.MeshBasicMaterial({color:0xe9faff, map:GX.atlas(), transparent:true, opacity:.9, depthTest:false})); disp.push(c.geometry, c.material); c.renderOrder=9; vmFl.add(c); vmFl.userData.core=c; }
  const _inv=new THREE.Matrix4();
/* (v776) 사용자: 「물총이 총에서 나오는 게 아닌 거 같은 느낌도 드네」 → 전에는 물통까지 넣은 상자로 총구를 어림잡아 옆·위에서 나왔음
     → 총 모양의 점에서 진짜 총구(맨 앞) · 손잡이 · 앞 받침 자리를 한 번 재서 모두가 씀 (좌표 = 총 묶음 H 안) */
  const GPC={}; function gunPts(G, wi){ const H=G.children[0], key=wi+(H && H.children[0] && H.children[0].userData.keep?"k":"b"); if(!H) return null; if(GPC[key]) return GPC[key]; H.updateWorldMatrix(true, true); const inv=new THREE.Matrix4().copy(H.matrixWorld).invert(), MM=new THREE.Matrix4(), P=[], v=new V3();
    H.traverse(o=>{ if(!o.isMesh || (o.material && o.material.transparent)) return; const pa=o.geometry.attributes.position, st=Math.max(1, Math.floor(pa.count/2500)); MM.multiplyMatrices(inv, o.matrixWorld); for(let i=0;i<pa.count;i+=st) P.push(v.fromBufferAttribute(pa,i).applyMatrix4(MM).clone()); }); if(P.length<8) return null;
    const bb=new THREE.Box3().setFromPoints(P), L=bb.max.z-bb.min.z, H0=bb.max.y-bb.min.y, mid=Q=>{ const b=new THREE.Box3().setFromPoints(Q); return b.getCenter(new V3()); };
    const tip=mid(P.filter(p=>p.z<bb.min.z+L*.03)); tip.z=bb.min.z; const rear=P.filter(p=>p.z>bb.max.z-L*.55), lr=Math.min(...rear.map(p=>p.y)), gq=rear.filter(p=>p.y<lr+H0*.2), g=mid(gq.length?gq:rear);
    const fr=P.filter(p=>p.z<bb.min.z+L*.52 && p.z>bb.min.z+L*.12), lf=fr.length?Math.min(...fr.map(p=>p.y)):bb.min.y, fq=fr.filter(p=>p.y<lf+H0*.18), f=fq.length?mid(fq):new V3(0,bb.min.y,bb.min.z+L*.3); g.x=f.x=0; g.y=lr+H0*.12; f.y=lf;
    return GPC[key]={tip, g, f, L, H:H0, bb}; }
  function gunTip(G, two, out){ const P=gunPts(G, G.userData.wi|0), tw=G.userData.twin, H=two && tw ? tw : G.children[0]; if(!P || !H) return null; H.updateWorldMatrix(true, false); return (out||new V3()).copy(P.tip).applyMatrix4(H.matrixWorld); }
  function vmTip(two){ VM.updateMatrixWorld(true); const v=gunTip(VMG, two); if(!v) return new V3(0,0,-.4); return v.applyMatrix4(_inv.copy(VM.matrixWorld).invert()); }
  function myShot(W){ if(W.t==="melee") return; camK=Math.min(.09, camK+(RDM?KICK[W.k]*.3:KICK[W.k]||0)); if(W.super) return;   /* (v775) 무지개가 총구 물보라에 가리지 않게 */ if(W.t==="beam" && vmFl.visible) return; { const c=vmFl.userData, tm=PT && PT.on ? me.tm : -1; c.two=W.k==="duo" && vmA.side<0; vmFl.children[0].material.color.copy(TCD[tm]||VFC); c.core.material.color.copy(TCL[tm]||TCW); } vmFl.position.copy(vmTip(vmFl.userData.two)); vmFl.userData.t=W.t==="snipe"?.16:.1; vmFl.userData.core.rotation.z=Math.random()*6.28; vmFl.userData.T=vmFl.userData.t; vmFl.userData.big=W.t==="snipe"||W.k==="shot"?1.6:1; vmFl.visible=true; if(W.t==="snipe" && !RDM){ try{ eScope.classList.add("kick"); setTimeout(()=>eScope.classList.remove("kick"), 130); }catch(e){} } }
  const VFC=new THREE.Color(0x4cc3ff);
  function vmFlTick(dt){ const u=vmFl.userData; if(!vmFl.visible) return; u.t-=dt; if(u.t<=0){ vmFl.visible=false; return; } vmFl.position.copy(vmTip(u.two)); const k=1-u.t/u.T, b=u.big||1;
    vmFl.children.forEach(m=>{ if(m===u.core){ const s=(.42+k*.5)*b; m.scale.set(s,s,s); m.material.opacity=.85*(1-k); return; } m.position.copy(m.userData.d).multiplyScalar(.014+k*.1*b); const s=(.34-k*.2)*b; m.scale.set(s,s,s); }); vmFl.children[0].material.opacity=.95*(1-k*k); }
  hand.userData.keep=1;
  /* ════ (v776) 사용자: 「캐릭터를 고르라고 해 놓고 캐릭터 손이 왜 저거야」 → 내 화면의 두 팔도 고른 블록 캐릭터의 팔 그대로 (모양·옷 그림 같이 씀)
     오른손 = 손잡이 · 왼손 = 긴 물총은 앞 받침, 권총은 오른손 옆, 쌍권총은 왼쪽 한 자루 · 뿅망치는 자루. 무기×캐릭터마다 한 번만 만듦 */
  const ARMS={}, AOL=new THREE.MeshBasicMaterial({color:0x22304a, side:THREE.BackSide}), AFB=toon(new THREE.MeshStandardMaterial({color:new THREE.Color((()=>{ try{ return AV_OPT.top[(api.av||{}).top|0]||"#6ec3ff"; }catch(e){ return "#6ec3ff"; } })()).convertSRGBToLinear(), roughness:.8})), AFG=new THREE.BoxGeometry(.4,1.1,.4); AFG.translate(.2,-.45,0); disp.push(AOL, AFB, AFG); const AMT={};
  /* ════ (v776) 사용자: 「뿅망치 잡는 게 이상하네 모션이랑」 → 전에는 두 팔이 한 점에 겹치고 망치가 오른쪽 아래에서 까딱하기만 했음
     → 두 손이 자루 위아래를 쥠 · 머리 위로 번쩍 → 조준점으로 「쾅」 → 살짝 튕김 → 제자리. 팔은 어깨에서 손까지 매 장면 다시 이음
     열쇠 자세 = [언제(초), 자루 끝 x·y·z, 앞뒤 기울기(0 = 똑바로 · + = 앞으로), 옆 기울기] — 내 화면(HMF · x 는 화면 너비 비율)과 몸(HMB · 몸통 좌표) */
  const HMS=.95, HMH=[.05,.2], HMT=.46, HMHIT=.15, HMF=[[0,.36,-.37,-.58,24,-14],[.075,.2,-.13,-.56,-40,-6],[HMHIT,.1,-.27,-.56,78,-9],[.19,.1,-.25,-.56,66,-9],[.25,.105,-.27,-.56,73,-9],[HMT,.34,-.36,-.6,18,-14]], HMB=[[0,-.12,.6,.62,-2,-24],[.075,-.05,1.45,.64,-40,-4],[HMHIT,-.02,.72,.86,96,0],[.19,-.02,.8,.86,82,0],[.25,-.02,.74,.86,90,0],[HMT,-.12,.6,.62,-2,-24]], _hk={x:0,y:0,z:0,a:0,b:0,k:0};
  function hamKey(K, t){ let i=0; if(!(t>=0) || t>=HMT){ i=K.length-1; const q=K[i]; _hk.x=q[1]; _hk.y=q[2]; _hk.z=q[3]; _hk.a=q[4]*D2R; _hk.b=q[5]*D2R; _hk.k=0; return _hk; } while(i<K.length-2 && t>=K[i+1][0]) i++; const p=K[i], q=K[i+1]; let u=(t-p[0])/(q[0]-p[0]); u=i===0 ? 1-(1-u)*(1-u) : i===1 ? u*u : u*u*(3-2*u); const L=(a,b)=>a+(b-a)*u; _hk.x=L(p[1],q[1]); _hk.y=L(p[2],q[2]); _hk.z=L(p[3],q[3]); _hk.a=L(p[4],q[4])*D2R; _hk.b=L(p[5],q[5])*D2R; _hk.k=t>=HMHIT ? Math.max(0,1-(t-HMHIT)/.1) : 0; return _hk; }
  const hamT=a=>{ if(a.hzT==null) return -1; const t=time.t-a.hzT; return a.hzQ ? (t<HMHIT/1.6 ? t*1.6 : t+HMHIT-HMHIT/1.6) : t; },   /* hzQ = 무기 사다리의 뿅망치(누르는 순간 맞음)는 내려치는 앞부분을 빠르게 */
    _hx=new V3(), _hy=new V3(), _hz=new V3(), _hM=new THREE.Matrix4(), _hS=new V3(), _hP=new V3(), _hI=new THREE.Quaternion(), _hY=new V3(0,1,0);
  function hamPose(){ const M=ARMS[VM.userData.ak], HG=VMG.children[0] && VMG.children[0].children[0]; if(!M || !M.main.userData.ham || !HG) return; const hw=Math.tan(vmC.fov*D2R/2)*(cam.aspect||1.5), q=hamKey(HMF, hamT(me)), bob=Math.sin(vmA.bob)*.012, dn=(1-vmA.sw)*.35;
    VM.position.set(0,0,0); VM.rotation.set(0,0,0); VM.scale.setScalar(1); VMG.scale.setScalar(1); VMG.position.set(q.x*hw+bob, q.y-Math.abs(bob)*.8-dn, q.z);
    _hy.set(Math.sin(q.b), Math.cos(q.b)*Math.cos(q.a), -Math.cos(q.b)*Math.sin(q.a)).normalize(); _hx.set(1,0,0).addScaledVector(_hy,-_hy.x).normalize(); _hz.crossVectors(_hx,_hy); VMG.quaternion.setFromRotationMatrix(_hM.makeBasis(_hx,_hy,_hz));
    HG.scale.set(HMS*(1+.2*q.k), HMS*(1-.06*q.k), HMS*(1-.3*q.k)); _hI.copy(VMG.quaternion).invert();
    M.main.userData.ham.forEach(A=>{ _hP.set(0, A.h*HMS, 0); _hS.set(A.sd*(.1+.26*Math.min(1,hw)), -.5, .02).sub(VMG.position).applyQuaternion(_hI).sub(_hP); const L=_hS.length(); _hS.multiplyScalar(1/L); A.g.quaternion.setFromUnitVectors(_hY, _hS); { const w=(cam.aspect||1.5)<1?.155:.19; A.g.scale.set(w, (L+.04)/1.1, w); }; A.g.position.copy(_hP).addScaledVector(_hS,-.04); }); }
  function vmArms(wi){ const W=WP[wi], R=BKJ && bkRes(skinK(me)), Q=gunPts(VMG, wi); if(!Q) return null; const k=skinK(me), mat=R?(AMT[k]||(AMT[k]=(()=>{ const m=toon(new THREE.MeshStandardMaterial({map:R.tx, roughness:.9})); disp.push(m); return m; })())):AFB, Y=new V3(0,1,0), main=new THREE.Group(), qr=new THREE.Quaternion(), S=.25;
    /* 팔 하나: 손끝 가운데를 p 에, dir = 손 → 팔꿈치 쪽 */
    const arm=(p, dir, side, tw, kl)=>{ const g=new THREE.Group(), geo=R?R.geo[side<0?"arm-right":"arm-left"]:AFG; [[mat,1,3],[AOL,1.09,2]].forEach(([m,sc,ro])=>{ const q=new THREE.Mesh(geo, m), cx=R?side*.2:.2, sy=m===AOL?1.03:1; q.scale.set(sc, sy, sc); q.position.set(-cx*sc, .55+.45*sy, 0); q.renderOrder=ro; q.frustumCulled=false; q.userData.keep=1; q.userData.fp=1; g.add(q); });
      g.scale.set(S, S*(kl||2), S); dir=dir.clone().normalize(); g.quaternion.setFromUnitVectors(Y, dir); if(tw) g.quaternion.multiply(qr.setFromAxisAngle(Y, tw)); g.position.copy(p).addScaledVector(dir,-.05); g.userData.fp=1; return g; };
    const grp=()=>{ const g=new THREE.Group(); g.name="vmArms"; g.userData.fp=1; return g; }; main.name="vmArms"; main.userData.fp=1;
    if(W.k==="hammer"){ const r=arm(new V3(), new V3(.3,-.6,.7), -1), l=arm(new V3(), new V3(-.3,-.6,.7), 1); main.add(r, l); main.userData.ham=[{g:r, h:HMH[1], sd:1},{g:l, h:HMH[0], sd:-1}]; return {main, twin:null}; }
    const gr=Q.g.clone(); gr.y+=Q.H*.13; main.add(arm(gr.clone().add(new V3(.004,-.02,.014)), new V3(.3,-.5,.81), -1, .12));
    if(W.k==="duo"){ const t=grp(); t.add(arm(gr.clone().add(new V3(-.004,-.02,.014)), new V3(-.3,-.5,.81), 1, -.12)); return {main, twin:t}; }
    if(W.k==="pistol") main.add(arm(gr.clone().add(new V3(-.062,-.026,-.012)), new V3(-.55,-.5,.67), 1, -.15));
    else main.add(arm(Q.f.clone().add(new V3(-.012,-.03,.0)), new V3(-.52,-.46,.72), 1, -.2, 2.5));
    return {main, twin:null}; }
  /* 화면마다 총 자세 (시안 그대로: 조금 작게 · 가운데 쪽 · 살짝 비스듬히) */
  const VPOSE={l:{s:.74,x:-.06,y:.13,rx:-.05,ry:.1,rz:-.03}, L:{s:.62,x:-.1,y:.1,rx:0,ry:0,rz:-.03}, p:{s:.68,x:-.075,y:.11,rx:-.05,ry:.1,rz:-.03}, n:{s:1,x:0,y:0,rx:0,ry:0,rz:0}};
  let vpK="";
  function vmPose(force){ const k=!VM.userData.arms ? "n" : (cam.aspect||1.5)<1 ? "p" : innerHeight>=600 ? "L" : "l"; if(k===vpK && !force) return; vpK=k; const o=VPOSE[k]; VMG.scale.setScalar(o.s); VMG.position.x=o.x; VMG.position.y=o.y; VMG.rotation.set(o.rx, o.ry, o.rz); }
  function vmSet(wi){ gunModel(VMG, wi, false); VMG.add(hand); hand.position.set(0,-.2,.03); hand.scale.set(1,1.15,1.25); hand.visible=true; VM.userData.wi=wi; VM.userData.arms=false;
    const s0=VMG.scale.x, p0=VMG.position.clone(), r0=VMG.rotation.clone(); VMG.scale.setScalar(1); VMG.position.set(0,0,0); VMG.rotation.set(0,0,0);
    try{ const ak=wi+skinK(me)+(BKJ?1:0); VM.userData.sk=skinK(me)+(BKJ?1:0); VM.userData.ak=ak; if(!(ak in ARMS)) ARMS[ak]=vmArms(wi); const A=ARMS[ak]; if(A){ VMG.add(A.main); if(A.twin && VMG.userData.twin) VMG.userData.twin.add(A.twin); hand.visible=false; VM.userData.arms=true; } }catch(e){ console.warn("arms", e); }
    VMG.scale.setScalar(s0); VMG.position.copy(p0); VMG.rotation.copy(r0); vmPose(true); }
  /* (v592) 사용자: 「캐릭터 모델은 없을까」 → 「이건 아레나 지금 해 줘」 — Kenney Blocky Characters 2.0(CC0) 로블록스 같은 블록 사람 6종 · 부위(다리·몸·팔·머리)를 직접 움직임 */
  /* (v766) 사용자: 「B로 하고」 — 봇·친구 모두 블록 사람이 기본 · 자리(순서)마다 스킨이 정해져 모두의 화면에서 같은 모습 · 좀비(o)는 빼고 파란 로봇(h = 회색 로봇 색만 바꿈)
     모양·그림은 스킨마다 한 번만 만들어 같이 씀 (전: 사람마다 새로) · 재질만 사람마다 따로 = 젖으면 색이 어두워짐 */
  const BKS=["h","g","d","e","b","n","b2","e2"], BKSRC={h:"g", b2:"b", e2:"e"}, BKHUE={b2:.42, e2:.55}, BKN=["leg-left","leg-right","torso","arm-left","arm-right","head"], BKC={}; let BKJ=null; me.sk=BKS.indexOf(SET.skin)>=0?SET.skin:null;
  const skinK=a=>a && a.sk && BKS.indexOf(a.sk)>=0 ? a.sk : BKS[((a && a.seat)|0)%BKS.length];   /* (v776) 고른 캐릭터 (없으면 자리 차례) */
  function bkRes(k){ if(BKC[k]) return BKC[k]; const P=BKJ && BKJ[BKSRC[k]||k]; if(!P) return null;
    const hue=BKHUE[k], tx=new THREE.TextureLoader().load("../assets/mg/blocky/skin-"+k.replace(/2$/,"")+".webp", hue?t=>{ try{ /* (v775) 같은 그림의 옷 색만 돌림 (살색·흰색·검정은 그대로) */ const im=t.image, c=document.createElement("canvas"); c.width=im.width; c.height=im.height; const g=c.getContext("2d"); g.drawImage(im,0,0); const D=g.getImageData(0,0,c.width,c.height), q=D.data, o=new THREE.Color(), h={}; for(let i=0;i<q.length;i+=4){ o.setRGB(q[i]/255,q[i+1]/255,q[i+2]/255); o.getHSL(h); if(h.s<.3 || (h.h>.02 && h.h<.12 && h.l>.3)) continue; o.setHSL((h.h+hue)%1,h.s,h.l); q[i]=o.r*255; q[i+1]=o.g*255; q[i+2]=o.b*255; } g.putImageData(D,0,0); t.image=c; t.needsUpdate=true; }catch(e){} }:undefined); tx.encoding=THREE.sRGBEncoding; tx.flipY=false; tx.wrapS=tx.wrapT=THREE.RepeatWrapping; tx.magFilter=tx.minFilter=THREE.NearestFilter; tx.generateMipmaps=false; disp.push(tx);
    const geo={}; BKN.forEach(n=>{ const q=P[n], g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(q.p,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(q.n,3)); g.setAttribute("uv",new THREE.Float32BufferAttribute(q.u,2)); g.setIndex(q.i); g.computeBoundingSphere(); disp.push(g); geo[n]=g; });
    return BKC[k]={P, tx, geo}; }
  function blockify(a, k){ const R=bkRes(k); if(!R || !a.G) return false; if(a.bk && a.bk.k===k) return true;
    const mat=toon(new THREE.MeshStandardMaterial({map:R.tx, roughness:.9})); disp.push(mat);
    const part=n=>{ const q=R.P[n], m=new THREE.Mesh(R.geo[n], mat); m.renderOrder=2; m.castShadow=!api.low; const o=new THREE.Group(); o.position.fromArray(q.t); const w=new THREE.Group(); w.scale.fromArray(q.s); w.add(m); o.add(w); return o; };
    const root=new THREE.Group(), legL=part("leg-left"), legR=part("leg-right"), torso=part("torso"), armL=part("arm-left"), armR=part("arm-right"), head=part("head");
    root.add(legL, legR, torso); torso.add(armL, armR, head); root.scale.setScalar(.667);
    if(a.bk){ a.G.remove(a.bk.g); try{ a.bk.mat.dispose(); }catch(e){} } if(a.c){ a.G.remove(a.c.g); a.c=null; } if(a.ph){ a.G.remove(a.ph); a.ph=null; }
    const ol=[]; [[legL,"leg-left"],[legR,"leg-right"],[torso,"torso"],[armL,"arm-left"],[armR,"arm-right"],[head,"head"]].forEach(([o,n])=>{ const g=R.geo[n]; if(!g.boundingBox) g.computeBoundingBox(); const b=g.boundingBox; ol.push({m:o.children[0].children[0], c:b.getCenter(new V3()), z:b.getSize(new V3()), s:R.P[n].s}); });
    a.G.add(root); a.bk={g:root, legL, legR, torso, armL, armR, head, t:Math.random()*6, k, mat, sq:0, ol};
    armR.add(a.gun); a.gun.position.set(-.2,-1.02,-.24); a.gun.rotation.set(0,0,0); a.gun.scale.setScalar(1.75);   /* (v593) 사용자: 「총이 손에 파묻혀」 → 손 아래·앞으로 · 더 크게 */ a.hb=HB_BK; a.wk=undefined; return true; }
  /* (v776) 총이 손끝에 매달려 있고 왼팔은 옆으로 뻗어 있었음 → 몸을 살짝 틀고 두 손으로 가슴 앞에서 잡음 (오른손 = 손잡이 · 왼손 = 앞 받침 · 위아래로 볼 때 같이 움직임)
     팔은 어깨에서 손 자리까지 딱 닿게 돌리고 길이만 조금 맞춤 · 뿅망치는 예전처럼 한 손 */
  const HOLD={pistol:[0,-.33,.8,.2], duo:[-.36,-.31,.86,0], shot:[-.17,-.39,.52,.42], smg:[-.17,-.39,.5,.42], snipe:[-.17,-.33,.44,.48], balloon:[-.17,-.41,.5,.42], wave:[-.17,-.41,.5,.42]}, HGS=2.15, HDN=new V3(0,-1,0), HY=new V3(0,1,0), HX=new V3(1,0,0), _ha=new THREE.Quaternion(), _hb=new THREE.Quaternion(), _hv=new V3(), _hw=new V3(), _hu=new V3(), _hg=new V3();
  function reach(arm, sd, t){ _hu.set(sd*.2,0,0); for(let i=0;i<3;i++){ _hw.copy(t).sub(arm.position).sub(_hu); const L=_hw.length(); arm.quaternion.setFromUnitVectors(HDN, _hw.multiplyScalar(1/L)); arm.scale.set(1, Math.max(.72, Math.min(1.3, L/.9)), 1); _hu.set(sd*.2,0,0).applyQuaternion(arm.quaternion); } }
  function hold(a, pitch, kick){ const B=a.bk, G=a.gun; if(!B || !G) return; const wi=G.userData.wi|0, h=HOLD[WP[wi].k], P=h && G.children.length ? gunPts(G, wi) : null; if(WP[wi].k==="hammer" && G.children.length){ if(!B.hd){ B.hd=1; B.torso.add(G); } const t=hamT(a), q=hamKey(HMB, t), S=(a.gs||HGS)*(a.self?.95:.8), sx=a.self?-.42:0; B.torso.rotation.y=a.self?-.25:0; B.head.rotation.y=a.self?.25:0; G.scale.setScalar(S);
      _hy.set(Math.sin(q.b), Math.cos(q.b)*Math.cos(q.a), Math.cos(q.b)*Math.sin(q.a)).normalize(); _hx.set(1,0,0).addScaledVector(_hy,-_hy.x).normalize(); _hz.crossVectors(_hy,_hx); G.quaternion.setFromRotationMatrix(_hM.makeBasis(_hx,_hz,_hy));   /* 작은 망치의 자루 = z */
      G.position.set(q.x+sx, q.y+(a.self?.12:0)+(t>=0 && t<HMT?0:Math.max(-.12,Math.min(.12,pitch*.2))), q.z); _hv.copy(G.position).addScaledVector(_hy,(HMH[1]*1.3-.04)*S); reach(B.armR,-1,_hv); _hv.copy(G.position).addScaledVector(_hy,(HMH[0]*1.3-.04)*S); reach(B.armL,1,_hv); return; }
    if(!P){ unhold(a); B.armR.rotation.set(-Math.PI/2-pitch*.8-(kick||0)*.16,0,0); B.armL.rotation.set(-.5,0,.12); return; }
    if(!B.hd){ B.hd=1; B.torso.add(G); } const ty=-h[3], k=kick||0, S=a.gs||HGS; G.scale.setScalar(S); B.torso.rotation.y=ty; B.head.rotation.y=-ty;
    _ha.setFromAxisAngle(HY,-ty); _hb.setFromAxisAngle(HX,-(pitch*.85+k*.1)); _ha.multiply(_hb); _hb.setFromAxisAngle(HX,-Math.PI/2); G.quaternion.copy(_ha).multiply(_hb);   /* 총 앞 = 보는 쪽 */
    _hv.set(h[0]-(a.self && WP[wi].k!=="duo" ? (h[0]?.42:.5) : 0), h[1]+(a.self?.13:0), h[2]-k*.09)/* 어깨 너머로 볼 때는 총이 몸에 가려서 → 오른쪽 어깨 쪽으로 내밂 */.applyQuaternion(_ha); _hv.y+=1.1; /* 오른손 자리 (몸통 좌표) */ _hg.set(-P.g.x, P.g.z, P.g.y).multiplyScalar(S).applyQuaternion(G.quaternion); /* 총 묶음 안의 손잡이 자리 */ G.position.copy(_hv).sub(_hg);
    reach(B.armR, -1, _hv); const duo=WP[wi].k==="duo"; if(duo){ const T=G.userData.twin; if(T) _hv.set(T.position.x*S,0,0).applyQuaternion(G.quaternion).add(_hg).add(G.position); } else if(WP[wi].k==="pistol"){ _hv.add(_hw.set(.1,-.05,-.02).applyQuaternion(_ha)); } else _hv.set(-P.f.x, P.f.z, P.f.y).multiplyScalar(S).applyQuaternion(G.quaternion).add(G.position);
    reach(B.armL, 1, _hv); }
  /* 두 손 자세를 풀고 예전 자리로 (손 흔들기 · 넘어지기 · 시상대) */
  function unhold(a){ const B=a && a.bk; if(!B || !B.hd) return; B.hd=0; B.torso.rotation.y=0; B.head.rotation.y=0; B.armL.scale.set(1,1,1); B.armR.scale.set(1,1,1); B.armR.add(a.gun); a.gun.position.set(-.2,-1.02,-.24); a.gun.rotation.set(0,0,0); a.gun.scale.setScalar(1.75); }

  /* (v774) 상대가 배경에 묻혀 안 보였음 → 하얀 스티커 테두리 (멀수록 조금 굵게 = 화면에서는 비슷한 굵기) · 많이 젖으면 하늘색 · 맞는 순간 노랑 · 이름표도 멀어도 읽히게 */
  const OLN=96, OLI=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshBasicMaterial({color:0xffffff, side:THREE.BackSide, depthWrite:false}), OLN), OLC=[0xffffff,0xffe14d,0x63d6ff,0xffc53d].map(c=>new THREE.Color(c)), _om=new THREE.Matrix4(); for(let i=0;i<OLN;i++) OLI.setColorAt(i, OLC[0]); OLI.count=0; OLI.frustumCulled=false; OLI.renderOrder=1; /* 몸(2)이 나중에 그려져 팔·다리 이음새에 흰 줄이 안 남음 */ OLI.raycast=()=>{}; scene.add(OLI); disp.push(OLI.geometry, OLI.material);
  const OLK=new THREE.InstancedMesh(OLI.geometry, new THREE.MeshBasicMaterial({color:0xffc53d, depthWrite:false, depthFunc:THREE.GreaterDepth, transparent:true, opacity:.6}), OLN), OLR=new THREE.Color(); OLK.count=0; OLK.frustumCulled=false; OLK.renderOrder=4; OLK.raycast=()=>{}; scene.add(OLK); disp.push(OLK.material);   /* (v775) 👑 뿅망치를 든 사람 = 벽에 가린 부분만 금빛으로 비침 */
  /* (v776) 우리 편이 눈앞에 서면 몸이 화면을 통째로 가렸음 → 2.4m 안에서는 비쳐 보임 */
  function ghost(a, v){ if(!a.bk || !!a.gh===v) return; a.gh=v; const m=a.bk.mat; m.transparent=v; m.opacity=v?.14:1; m.depthWrite=!v; if(a.bk.vs) a.bk.vs.forEach(q=>{ q.visible=!v; }); a.gun.visible=!v; a.noOl=v; if(a.tag) a.tag.visible=!v; a.bk.ol.forEach(o=>{ o.m.castShadow=!v && !api.low; }); }
  /* (v776) 두 사람이 겹쳐 서면 이름이 「LilyTom」 으로 붙어 보였음 → 가까운 사람 이름만 또렷하게, 겹친 뒤쪽 이름은 숨김 */
  const TGS=[]; function tagPut(a, d, k){ _w.copy(a.G.position); _w.y+=a.tag.position.y; _w.project(cam); const f=1/(Math.max(.5,d)*Math.tan(cam.fov*D2R/2)); TGS.push({a, d, x:_w.x, y:_w.y, z:_w.z, w:1.62*k*f/(cam.aspect||1.5)*.3, h:.6075*k*f*.36}); }
  function tagSort(){ TGS.sort((p,q)=>p.d-q.d); for(let i=0;i<TGS.length;i++){ const p=TGS[i]; p.on=p.z<1; if(p.on) for(let j=0;j<i;j++){ const q=TGS[j]; if(q.on && Math.abs(p.x-q.x)<p.w+q.w && Math.abs(p.y-q.y)<p.h+q.h){ p.on=false; break; } } const m=p.a.tag.material, o=p.on?1:0; if(m.opacity!==o) m.opacity=o; } TGS.length=0; }
  function seeTick(){ if(PT && PT.on && phase==="play") for(const a of ACT) if(a!==me && a.bk){ _w.set(a.G.position.x, a.G.position.y+1, a.G.position.z); ghost(a, a.alive && a.tm===me.tm && !time.over && _w.distanceTo(cam.position)<2.4); } let n=0, kn=0; for(const a of (demoOn?BOTL:ACT).concat(XB)){ if(!a.G || !a.G.visible) continue; const d=a.G.position.distanceTo(cam.position), B=a.bk; if(a.tag && a.tag.visible){ const k=a.xb?1.05:Math.max(.5, Math.min(3, d/(PT && PT.on && a.tm===me.tm ? 9.5 : 7.5))); a.tag.scale.set(1.62*k,.6075*k,1); a.tag.position.y=1.98+.33*k; if(!a.xb) tagPut(a, d, k); }
      if(!B || a.noOl) continue; const t=(.017+Math.min(.085, d*.0036))/.667, c=PT && PT.on && phase==="play" ? (a.fl>.1?OLC[1]:TCL[a.tm]||OLC[0]) : a.su>0?OLR.setHSL(time.t*.9%1,.9,.6):OLC[a.fl>.1?1:a.wi>=LAST && !a.xb && phase==="play"?3:a.soak>=66 && !a.xb?2:0], kg=a.wi>=LAST && !a.xb && phase==="play" && !time.over; a.G.updateWorldMatrix(true, true); for(const o of B.ol){ if(n>=OLN) break; _om.makeScale(o.z.x+2*t/o.s[0], o.z.y+2*t/o.s[1], o.z.z+2*t/o.s[2]).setPosition(o.c); _om.premultiply(o.m.matrixWorld); OLI.setMatrixAt(n,_om); OLI.setColorAt(n,c); if(kg && kn<OLN) OLK.setMatrixAt(kn++,_om); n++; } }
    tagSort(); OLK.count=kn; OLK.visible=kn>0; if(kn) OLK.instanceMatrix.needsUpdate=true; OLI.count=n; OLI.visible=n>0; OLI.instanceMatrix.needsUpdate=true; if(OLI.instanceColor) OLI.instanceColor.needsUpdate=true; }
  const XB=[];   /* 시상대 · 방 · 내 몸 (판에는 안 끼는 보여 주기용 블록 사람) */
  function mkBody(k, wi, nm){ const a={G:new THREE.Group(), gun:new THREE.Group(), soak:0, fl:0, p:new V3(), yaw:0, xb:1}; if(!blockify(a, k)) return null; gunModel(a.gun, wi|0, true); if(nm){ a.tag=nameTag(nm); a.tag.userData.plain=1; a.tag.userData.k=-1; drawTag(a.tag,0,0); a.G.add(a.tag); } scene.add(a.G); XB.push(a); return a; }
  function rmBody(a){ if(!a) return; const i=XB.indexOf(a); if(i>=0) XB.splice(i,1); scene.remove(a.G); try{ a.bk.mat.dispose(); a.gun.traverse(o=>{ if(o.geometry && !o.userData.keep) o.geometry.dispose(); }); if(a.tag && a.tag.material){ if(a.tag.material.map) a.tag.material.map.dispose(); a.tag.material.dispose(); } }catch(e){} }   /* (v776) 총 모양 · 이름표 그림도 버림 (입장↔놀이를 오갈 때마다 쌓였음) */
  const bkPre=()=>{ try{ if(BLOCKY && BKJ){ const r=bkRes(skinK(me)); if(r && !r.up && api.renderer && api.renderer.initTexture && r.tx.image){ r.up=1; api.renderer.initTexture(r.tx); } } }catch(e){} };
  const bkSkin=a=>{ if(BLOCKY && BKJ && a && a.G) blockify(a, skinK(a)); };
  /* 맞으면 움찔 · 젖을수록 어두워지고 물이 뚝뚝 (옷 입은 캐릭터의 reactVis 와 같은 일) */
  function bkReact(a, dt){ const B=a.bk; let sq=0; if(a.fl>0){ a.fl-=dt; sq=Math.sin(Math.max(0,a.fl/.24)*Math.PI); B.g.rotation.x-=.3*sq; } B.g.scale.set(.667*(1+.09*sq), .667*(1-.1*sq), .667*(1+.09*sq));
    if(a.alive && a.soak>30 && !api.low){ if(Math.random()<dt*a.soak*.07) burst(new V3(a.p.x+(Math.random()-.5)*.4, a.p.y+1.1, a.p.z+(Math.random()-.5)*.4), 1, .22); if(a.soak>60 && a.onG && Math.random()<dt*.9) puddle({x:a.p.x, y:a.p.y, z:a.p.z}); }
    const wk=Math.round(a.soak/12.5); if(wk!==a.wk && (a.wk!==undefined || wk>0)){ a.wk=wk; const f=Math.min(1, a.soak/100); B.mat.color.setRGB(1,1,1).multiplyScalar(1-.3*f).lerp(WETC, .16*f); } }
  /* 블록 사람 파일을 못 받았을 때만 옷 입은 캐릭터로 (v660 과 반대) */
  function avBody(a, av){ if(a.c || a.bk || !a.G) return; let c=null; try{ c=buildAvatar(av||{}); c.t=0; c.blinkT=2; c.act="idle"; }catch(e){ c=null; } if(!c){ if(a.ph) a.ph.visible=true; return; }
    if(a.ph){ a.G.remove(a.ph); a.ph=null; } c.g.scale.setScalar(AVK); a.G.add(c.g); a.c=c; c.g.traverse(m=>{ if(m.isMesh) m.castShadow=!api.low; }); if(c.armR && a.gun){ c.armR.add(a.gun); a.gun.position.set(.05,-.235,0); a.gun.scale.setScalar(.7); } }
  let gone=false;
  try{ fetch("../assets/mg/blocky/blocky.json").then(r=>r.json()).then(J=>{ if(gone) return; BKJ=J; BOTL.forEach(a=>{ if(a.seat===undefined) a.seat=a.i+1; bkSkin(a); }); bkPre(); Object.keys(PEER).forEach(k=>bkSkin(PEER[k])); })
    .catch(e=>{ console.warn("blocky", e); if(gone) return; BLOCKY=false; BOTL.forEach(a=>avBody(a, BOTS[a.i].av)); Object.keys(PEER).forEach(k=>avBody(PEER[k], (((NETR&&NETR.d&&NETR.d.p)||{})[k]||{}).av)); }); }catch(e){}
  try{ KK.load("blaster").then(()=>{ if(gone) return; for(const k in ARMS) delete ARMS[k]; vmSet(me.wi); ACT.forEach(a=>{ if(a.bot || a.net) gunModel(a.gun, a.wi, true); }); }); }catch(e){}
  /* (v776) 팀 색 물통 */ const WATG=[0x8a3dff,0x9be800].map(c=>{ const m=WATM.clone(); m.color.setHex(c); m.emissive.setHex(c).multiplyScalar(.35); disp.push(m); return m; }); const tintGun=(G,tm)=>{ G.traverse(o=>{ if(o.isMesh && (o.material===WATM || WATG.indexOf(o.material)>=0)) o.material=tm==null?WATM:WATG[tm]; }); };
  vmSet(0); VM.position.set(.24,-.22,-.5); const vmA={kick:0, sw:1, bob:0, swing:0, side:1};

  /* ════ 물줄기 · 물보라 (작은 공 여러 개를 한 번에) ════ */
  const DROP=new THREE.InstancedMesh(new THREE.SphereGeometry(.06,6,4), new THREE.MeshBasicMaterial({color:0x8fe3ff, transparent:true, opacity:.9}), 900); DROP.frustumCulled=false; DROP.count=0; scene.add(DROP); disp.push(DROP.geometry);
  const SPL=new THREE.InstancedMesh(new THREE.SphereGeometry(.07,OLDD?6:10,OLDD?4:7), new THREE.MeshBasicMaterial({color:0xc8f3ff, transparent:true, opacity:.85}), 500); SPL.frustumCulled=false; SPL.count=0; scene.add(SPL); disp.push(SPL.geometry);
  const JG=new THREE.CylinderGeometry(1,.28,1,10,1); disp.push(JG);
  const JET=new THREE.InstancedMesh(JG, new THREE.MeshBasicMaterial({color:0x35b4ff, transparent:true, opacity:.78, depthWrite:false}), 160), JETC=new THREE.InstancedMesh(JG, new THREE.MeshBasicMaterial({color:0xeafaff}), 160); [JETC,JET].forEach(m=>{ m.frustumCulled=false; m.count=0; scene.add(m); disp.push(m.material); }); JET.renderOrder=3;
  /* (v776) 팀 색 물줄기 — 색칠 대결에서만 (다른 놀이는 예전 하늘색 그대로) */
  const TCW=new THREE.Color(1,1,1), TCD=[0x7a2dff,0x8fdc00].map(c=>new THREE.Color(c)), TCL=[0xc4a2ff,0xe6ff9a].map(c=>new THREE.Color(c)); [[DROP,900],[SPL,500],[JET,160],[JETC,160]].forEach(([m,n])=>{ const c0=m.count; m.count=n; for(let i=0;i<n;i++) m.setColorAt(i,TCW); m.count=c0;   /* 색 자리는 count 만큼 잡힘 (0 이면 새까맣게) */ m.userData.c0=m.material.color.clone(); m.userData.n=n; });
  function waterCol(on){ [DROP,SPL,JET,JETC].forEach(m=>{ m.material.color.copy(on?TCW:m.userData.c0); if(!on){ for(let i=0;i<m.userData.n;i++) m.setColorAt(i,TCW); m.instanceColor.needsUpdate=true; } }); }
  const RGS=[]; let rgI=0; function ringFx(p, k){ let o=RGS[rgI]; if(!o){ const mt=new THREE.SpriteMaterial({map:GX.ring(), color:0xd8f6ff, transparent:true, depthWrite:false}); disp.push(mt); o=RGS[rgI]={s:new THREE.Sprite(mt), t:9, k:1}; o.s.renderOrder=4; scene.add(o.s); } rgI=(rgI+1)%10; if(p.distanceToSquared(cam.position)<1.4){ o.s.visible=false; o.t=9; return; } o.s.position.copy(p); o.t=0; o.k=k||1; o.s.visible=true; o.s.material.rotation=Math.random()*6; }
  function ringTick(dt){ for(const o of RGS){ if(o.t>.3){ o.s.visible=false; continue; } o.t+=dt; const k=Math.min(1,o.t/.3), e=1-(1-k)*(1-k); o.s.scale.setScalar((.25+.95*e)*o.k); o.s.material.opacity=1-k*k; } }
  const _up=new V3(0,1,0), _d=new V3(), _q2=new THREE.Quaternion(), STR=[], PAR=[], BAL=[]; const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _s=new V3(), _v=new V3(), _w=new V3();
  /* (v776) 사용자: 「물총이 총에서 나오는 게 아닌 거 같은 느낌」 → 전에는 2m 짜리 토막이 공중을 날아갔음 → 쏘는 동안은 총구에 붙은 한 줄기(총이 움직이면 시작점도 따라감) · 다음 물이 나오거나 손을 떼면 그때 꼬리가 총구를 떠나 날아감 */
  function stream(a, b, w, big, mine, by, hd){ const L=a.distanceTo(b); let t0=0; if(by){ const f=by.fc|0; for(let i=STR.length-1;i>=0;i--){ const q=STR[i]; if(q.by!==by || q.f===f || !(q.hd>0)) continue; if(by.dz){ q.hd=0; q.rt=q.t; } else { t0=Math.max(t0, q.t); STR.splice(i,1); } } }   /* 이어 쏘면 앞 물줄기를 새 물줄기가 이어받음 = 끊기지 않는 한 줄기 (쌍권총은 두 총이 번갈아) */
    let of=null; if(by && by.me){ const e=eyeOf(by), d=dirOf(by.yaw, by.pitch), D=e.distanceTo(b); of={D, v:b.clone().sub(e).addScaledVector(d,-D)}; }   /* 내 물줄기는 고개를 돌리면 끝도 따라 돎 */ STR.push({of, a:a.clone(), b:b.clone(), L, t:t0, t0, sp:big?52:78, w:w||1, big, mine, by:by||null, f:by?by.fc|0:0, hd:by?hd||.12:0, rt:0}); }
  const holdT=W=>W.t==="beam"?Math.max(.15,W.rate*1.6):W.t==="snipe"?.17:.15;
  function burst(p, n, k, tm){ const tc=tm==null?BTM:tm; if(n>=5) ringFx(p, Math.min(2.4,(k||1)*(n>=20?1.5:1))); for(let i=0;i<n && PAR.length<480;i++){ const th=Math.random()*Math.PI*2, ph=Math.random()*1.2; PAR.push({p:p.clone(), v:new V3(Math.cos(th)*Math.sin(ph)*(2+Math.random()*3)*(k||1), (1.5+Math.random()*3.5)*(k||1), Math.sin(th)*Math.sin(ph)*(2+Math.random()*3)*(k||1)), t:0, L:.35+Math.random()*.35, s:.6+Math.random()*.9, tm:tc}); } }
  const BALG=new THREE.SphereGeometry(.2,14,10); disp.push(BALG);
  /* (v659) 바닥에 젖은 자국 — 물줄기·물풍선이 닿은 바닥이 잠깐 젖어요 */
  const PUD=[], PUDN=api.low?12:28, pudG=(()=>{ const g=new THREE.PlaneGeometry(2.5,2.5), uv=g.attributes.uv; for(let i=0;i<uv.count;i++) uv.setXY(i, (6+uv.getX(i))/8, .5+uv.getY(i)/4); return g; })(), DOWN=new V3(0,-1,0); let pudI=0; disp.push(pudG);
  function puddle(e, big){ let y=-9; try{ const r=rayBox(new V3(e.x,e.y+.4,e.z), DOWN, 1.2); if(Math.abs(r.t-.4)<.09) y=e.y+.4-r.t; else if(e.y<.08) y=0; }catch(_){} if(y<-1) return;
    let m=PUD[pudI]; if(!m){ m=new THREE.Mesh(pudG, new THREE.MeshBasicMaterial({color:0x58c4ff, map:GX.atlas(), transparent:true, opacity:0, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-2, polygonOffsetUnits:-2})); m.rotation.x=-Math.PI/2; m.renderOrder=1; scene.add(m); PUD[pudI]=m; } pudI=(pudI+1)%PUDN;
    m.position.set(e.x, y+.03, e.z); m.rotation.z=Math.random()*6.28; m.userData.t=0; m.userData.s=(big?1.5:.3)+Math.random()*(big?.5:.28); m.visible=true; }
  function pudTick(dt){ for(const m of PUD){ if(!m || !m.visible) continue; const u=m.userData; u.t+=dt; const k=Math.min(1,u.t/.22); m.scale.setScalar(u.s*(.3+.7*k)); m.material.opacity=.4*(u.t<3?1:Math.max(0,1-(u.t-3)/2)); if(u.t>5) m.visible=false; } }
  /* (v660) 맞으면 움찔 · 젖을수록 옷 색이 진해지고 물이 뚝뚝 · 흠뻑 젖으면 폴짝 넘어짐 */
  const WETC=new THREE.Color(0x2f6fd0);
  function wetTint(c, f){ if(!c.wm){ c.wm=[]; c.g.traverse(o=>{ if(o.isMesh && o.material && o.material.color && o.material.side!==THREE.BackSide){ o.material=o.material.clone(); disp.push(o.material); c.wm.push({m:o.material, c0:o.material.color.clone()}); } }); }
    c.wm.forEach(o=>{ o.m.color.copy(o.c0).multiplyScalar(1-.3*f).lerp(WETC, .16*f); }); }
  function reactVis(a, dt){ const c=a.c; if(!c) return; let sq=0; if(a.fl>0){ a.fl-=dt; sq=Math.sin(Math.max(0,a.fl/.24)*Math.PI); c.g.rotation.x-=.3*sq; }
    c.g.scale.set(AVK*(1+.09*sq), AVK*(1-.1*sq), AVK*(1+.09*sq));
    if(a.ex && a.alive && !(a.fl>0)){ a.ex=0; try{ c.setExpr(c.expr0); }catch(e){} }
    if(a.alive && a.soak>30 && !api.low){ if(Math.random()<dt*a.soak*.07) burst(new V3(a.p.x+(Math.random()-.5)*.4, a.p.y+1.1, a.p.z+(Math.random()-.5)*.4), 1, .22); if(a.soak>60 && a.onG && Math.random()<dt*.9) puddle({x:a.p.x, y:a.p.y, z:a.p.z}); }
    const wk=Math.round(a.soak/12.5); if(wk!==a.wk && (a.wk!==undefined || wk>0)){ a.wk=wk; wetTint(c, Math.min(1, a.soak/100)); } }
  /* (v660) 줍는 아이템 — 👟 번개 신발(6초 빨라짐) · 🎈 물풍선(주우면 보는 쪽으로 바로 던짐 · 혼자 하기만) */
  const PKS=[], PKK={shoe:{ic:"👟", col:0xffd23f}, bal:{ic:"🎈", col:0xff5a7a}, sh:{ic:"🫧", col:0x7fe6ff}}, PKTX={}; let pkT=7; const pkRG=new THREE.TorusGeometry(.62,.07,8,24); disp.push(pkRG);
  function pkTex(k){ if(PKTX[k]) return PKTX[k]; const cv=document.createElement("canvas"); cv.width=cv.height=128; const g=cv.getContext("2d"); g.font="92px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.shadowColor="rgba(20,30,60,.55)"; g.shadowBlur=10; g.fillText(PKK[k].ic,64,70); const tx=new THREE.CanvasTexture(cv); tx.encoding=THREE.sRGBEncoding; disp.push(tx); return PKTX[k]=tx; }
  function pkSpawn(k, at){ if(PKS.length>=(CO?3:5) || !SPAWN.length) return null; let s=at; for(let n=0;n<12 && !s;n++){ const c=SPAWN[Math.floor(Math.random()*SPAWN.length)]; if(ACT.some(a=>a.alive && Math.hypot(a.p.x-c[0], a.p.z-c[1])<5) || PKS.some(q=>Math.hypot(q.p.x-c[0], q.p.z-c[1])<3)) continue; s=c; } if(!s) return null;
    k=k||(CO?"shoe":PT && PT.on?["shoe","sh"][Math.floor(Math.random()*2)]:["shoe","bal","sh"][Math.floor(Math.random()*3)]); const g=new THREE.Group(), sp=new THREE.Sprite(new THREE.SpriteMaterial({map:pkTex(k), transparent:true, depthWrite:false})), rg=new THREE.Mesh(pkRG, new THREE.MeshBasicMaterial({color:PKK[k].col, transparent:true, opacity:.85}));
    sp.scale.set(1.25,1.25,1); sp.position.y=1.05; rg.rotation.x=Math.PI/2; rg.position.y=.08; g.add(sp, rg); const gy=groundY(s[0], s[1]); g.position.set(s[0], gy, s[1]); scene.add(g); disp.push(sp.material, rg.material); const q={k, p:new V3(s[0],gy,s[1]), g, sp, rg, t:0}; PKS.push(q); return q; }   /* (v731) 다리 위 자리면 다리 위에 (전: 높이 0 = 다리 속) */
  let pkSlot=0; const pkH=(a,b)=>{ let x=((a|0)*73856093 ^ (b|0)*19349663)>>>0; x^=x>>>13; x=Math.imul(x,0x5bd1e995)>>>0; x^=x>>>15; return (x>>>0)/4294967296; };
  function pkDrop(q){ scene.remove(q.g); const i=PKS.indexOf(q); if(i>=0) PKS.splice(i,1); }
  function pkTake(a, q){ pkDrop(q); if(CO && NETR && q.id) try{ NETR.feed({t:"pk", i:q.id}); }catch(e){}   /* 주운 것은 친구 화면에서도 사라짐 */ burst(new V3(q.p.x, 1, q.p.z), 14, 1); try{ a.me?api.sfx.clear():api.sfx.tile(3); }catch(e){}
    if(q.k==="sh"){ if(FUN) FUN.shield(a); if(a.me) api.msg('🫧 방울 방패!<small>60만큼 막아 줘요</small>', 1300); }
    else if(q.k==="shoe"){ a.spT=6; if(a.me) api.msg('👟 번개 신발!<small>6초 동안 빨라요</small>', 1300); }
    else { const o=eyeOf(a), d=dirOf(a.yaw, a.pitch), m=new THREE.Mesh(BALG, gmat(0xff7aa8)); m.position.copy(o.clone().addScaledVector(d,.7)); scene.add(m); BAL.push({m, v:d.clone().multiplyScalar(21).add(new V3(0,3.2,0)), by:a, t:0}); try{ api.sfx.shot("balloon", !a.me); }catch(e){} if(a.me) api.msg('🎈 물풍선 발사!<small>보는 쪽으로 날아가요</small>', 1200); } }
  function pkTick(dt){ if(phase!=="play" || time.over){ while(PKS.length) pkDrop(PKS[0]); pkT=7; eBuf.style.display="none"; return; } if(time.cd>0) return;
    if(CO && NETR && time.st){ const sl=Math.floor((NETR.now()-time.st)/11000); if(sl>=1 && sl>pkSlot){ pkSlot=sl; const sd=(NETR.d && NETR.d.h && NETR.d.h.seed)|0, c=SPAWN[Math.floor(pkH(sd, sl)*SPAWN.length)]; const q=pkSpawn("shoe", c); if(q) q.id=sl; } }   /* (v731) 같이 하기 = 모두 같은 때 · 같은 자리 (전: 기기마다 따로 → 내 화면 신발이 친구 화면엔 없음) */
    else { pkT-=dt; if(pkT<=0){ pkT=5.5+Math.random()*3; pkSpawn(); } }
    for(let i=PKS.length-1;i>=0;i--){ const q=PKS[i]; q.t+=dt; q.sp.position.y=1.05+Math.sin(q.t*3)*.14; q.rg.rotation.z+=dt*2; q.rg.scale.setScalar(1+Math.sin(q.t*5)*.08); if(q.t>26){ pkDrop(q); continue; } if(q.t>22) q.g.visible=Math.sin(q.t*18)>0;
      for(const a of ACT){ if(!a.alive || a.net || (a.bot && a.rb)) continue; if(Math.hypot(a.p.x-q.p.x, a.p.z-q.p.z)<1.25 && Math.abs(a.p.y-q.p.y)<1.6){ pkTake(a, q); break; } } }
    for(const a of ACT){ if(a.spT>0) a.spT-=dt; } if(me.spT>0){ eBuf.style.display=""; eBuf.textContent="👟 "+Math.ceil(me.spT); } else eBuf.style.display="none"; }
  function fxTick(dt){ let n=0, jn=0; if(FUN) FUN.rbBegin(); pudTick(dt); ringTick(dt); blobTick();
    for(let i=STR.length-1;i>=0;i--){ const s=STR[i]; s.t+=dt; if(s.hd>0){ if(s.t-s.t0>=s.hd || !s.by.alive){ s.hd=0; s.rt=s.t; } else { if(s.of) s.b.copy(eyeOf(s.by)).addScaledVector(dirOf(s.by.yaw, s.by.pitch), s.of.D).add(s.of.v); const m=muzzle(s.by); if(m){ s.a.copy(m); s.L=s.a.distanceTo(s.b); } } }
      const hd=Math.min(s.L, s.t*s.sp), tl=s.hd>0 ? 0 : Math.min(s.L, s.by ? (s.t-s.rt)*s.sp*1.4 : Math.max(0, s.t*s.sp-(s.big?3.2:2.2)));
      /* (v747c) 버그 「물을 쏘면 물 잔상이 남음」 — 꼬리도 머리와 같은 빠르기로 따라와 끝에서 사라짐 · 1.5초 넘으면 무조건 지움 */
      if(tl>=s.L-1e-3 || s.t-(s.t0||0)>1.5){ STR.splice(i,1); continue; } _d.subVectors(s.b,s.a).normalize(); let a0=tl, h1=hd; if(!s.mine){ _w.subVectors(cam.position,s.a); const tc=Math.max(0, Math.min(s.L, _w.dot(_d))), dc=_w.addScaledVector(_d,-tc).length(), G=1.5+(PT && PT.on?.4:0); if(dc<G){ const w=Math.sqrt(G*G-dc*dc)+.1, A1=tc-w, B0=tc+w; if(Math.min(hd,A1)-tl>=hd-Math.max(tl,B0)) h1=Math.min(hd,A1); else a0=Math.max(tl,B0); } }   /* (v597) 남의 물줄기는 내 눈앞에서는 안 그림 · (v776) 나를 맞힌 물줄기 끝도 */
      const len=h1-a0, far=s.mine ? Math.max(.42, Math.min(1.1, .3+h1/15)) : 1, r=(s.big?.105:.052)*s.w*(s.mine?1.2:.95)*far*(PT && PT.on?1.4:1), hx=_w.copy(s.a).addScaledVector(_d,h1).distanceTo(cam.position), tx=_w.copy(s.a).addScaledVector(_d,a0).distanceTo(cam.position), rv=!s.mine && hx<tx, r1=s.mine ? r : Math.min(r, .012+.0125*Math.max(hx,tx));   /* 나에게 오는 물 = 가까운 쪽을 가늘게 (전: 굵은 끝이 눈앞에 와서 화면을 덮음) */ /*   굵기 = 총구에서 가늘고 멀리 갈수록 굵게 */
      if(len>.02){ if(s.rb && FUN) FUN.rbAdd(s.a, _d, a0, h1, s.L, s.mine?1:.8); else if(jn<160){ const r=r1; _q2.setFromUnitVectors(_up, rv?_w.copy(_d).multiplyScalar(-1):_d); _v.copy(s.a).addScaledVector(_d, a0+len/2); _s.set(r,len,r); _m.compose(_v,_q2,_s); JET.setMatrixAt(jn,_m); _s.set(r*.5,len*.985,r*.5); _m.compose(_v,_q2,_s); JETC.setMatrixAt(jn,_m); if(PT && PT.on){ JET.setColorAt(jn,TCD[s.tm]||TCW); JETC.setColorAt(jn,TCL[s.tm]||TCW); } jn++; } }
      const k=s.big?6:4; for(let j=0;j<k && n<900;j++){ if(len<=0) break; const f=a0+len*(j===0?1:Math.random()), jt=(j===0?0:(s.big?.2:.075)*s.w)*Math.min(1,.25+f/9); _v.copy(s.a).addScaledVector(_d, f); _v.x+=(Math.random()-.5)*jt; _v.y+=(Math.random()-.5)*jt; _v.z+=(Math.random()-.5)*jt; const sc0=(j===0?(s.big?1.7:.95):(s.big?.8:.42)+Math.random()*.3)*s.w*(s.mine?far:.9)*(s.rb?.45:PT && PT.on && !s.big?1.25:1); const dq=_v.distanceTo(cam.position), sc=sc0*(s.mine?1:Math.min(1,.12+dq/9)); if(dq<(s.mine?(s.big?3:2):1.9)) continue; _s.set(sc,sc,sc); _m.compose(_v,_q,_s); if(PT && PT.on) DROP.setColorAt(n, TCD[s.tm]||TCW); DROP.setMatrixAt(n++, _m); } }
    if(FUN) FUN.rbEnd(); JET.count=JETC.count=jn; JET.instanceMatrix.needsUpdate=JETC.instanceMatrix.needsUpdate=true; DROP.count=n; DROP.instanceMatrix.needsUpdate=true; n=0;
    for(let i=PAR.length-1;i>=0;i--){ const p=PAR[i]; p.t+=dt; if(p.t>p.L){ PAR.splice(i,1); continue; } p.v.y-=14*dt; p.p.addScaledVector(p.v, dt); if(p.p.y<.02){ p.p.y=.02; p.v.y*=-.2; p.v.x*=.6; p.v.z*=.6; } const sc=p.s*(1-p.t/p.L*.6); if(p.p.distanceToSquared(cam.position)<1.7) continue; _s.set(sc,sc,sc); _m.compose(p.p,_q,_s); if(n<500){ if(PT && PT.on) SPL.setColorAt(n, (i&1?TCL:TCD)[p.tm]||TCW); SPL.setMatrixAt(n++, _m); } }
    SPL.count=n; SPL.instanceMatrix.needsUpdate=true; if(PT && PT.on) [DROP,SPL,JET,JETC].forEach(m=>{ m.instanceColor.needsUpdate=true; });
    for(let i=BAL.length-1;i>=0;i--){ const b=BAL[i]; b.t+=dt; b.v.y-=13*dt; const o=b.m.position.clone(); b.m.position.addScaledVector(b.v, dt); b.m.rotation.x+=dt*6; const d=b.m.position.clone().sub(o), L=d.length(); let hit=null;
      if(L>0){ d.divideScalar(L); const r=rayBox(o, d, L); if(r.t<L) hit=o.addScaledVector(d, r.t); }
      if(!hit) for(const a of ACT){ if(a===b.by || !a.alive || !foe(a,b.by)) continue; if(b.m.position.distanceTo(_w.set(a.p.x, a.p.y+.85*(a.h/HH), a.p.z))<.75){ hit=b.m.position.clone(); break; } }
      if(!hit && FUN){ const q=b.m.position; for(const c of FUN.BAR) if(c.on && c.k>=1 && Math.hypot(c.x-q.x,c.z-q.z)<.7 && q.y<1.25){ hit=q.clone(); break; } }
      if(!hit && b.t>4) hit=b.m.position.clone();
      if(hit){ scene.remove(b.m); BAL.splice(i,1); pop(hit, b.by, b); } } }
  function pop(p, by, b){ BTM=by && by.tm!=null?by.tm:-1; burst(p, 30, 1.5); puddle(p, true); try{ api.sfx.splash(); }catch(e){} const th=!!(b && b.th); if(FUN){ if(p.distanceTo(cam.position)<30) FUN.geyser(p.x, Math.max(0,p.y-.3), p.z, .5); FUN.nearPop(p, 2.9, by, !!(b && b.fx)); } if(b && b.fx) return;   /* 친구가 던진 것 = 보이기만 (젖음은 던진 기기가 알림) */
    for(const a of ACT){ if(!a.alive) continue; const c=_w.set(a.p.x, a.p.y+.85*(a.h/HH), a.p.z), d=c.distanceTo(p); if(d<2.9){ const dm=(th?78:WP[5].dmg)*(1-Math.min(1,d/2.9)*.65); if(a!==by){ if(th && (a.me || (a.bot && !a.rb))){ a.v.y=Math.max(a.v.y, 3.2); a.onG=false; } hurt(a, dm, by, th?-2:5, false, p); } } } }

  /* ════ 쏘기 ════ */
  const time={t:0, left:MATCH, cd:1e9, over:false};
  function eyeOf(a){ return new V3(a.p.x, a.p.y+(a.sl?EYES:EYE), a.p.z); }
  function dirOf(yaw, pitch){ const cp=Math.cos(pitch); return new V3(-Math.sin(yaw)*cp, Math.sin(pitch), -Math.cos(yaw)*cp); }
  /* (v750) 두 손 물총은 자리가 바뀌어서 → 물줄기가 내 화면 총구에서 나가게 (총구를 화면에 찍은 자리 → 큰 화면 카메라 앞 0.85) */
  const _mz=new V3(), _mo=new V3();
  /* (v776) 누구든 물은 손에 든 총의 총구에서 (전: 어깨 옆 허공) */
  function muzzle(a){ if(a.me && PT && PT.on && PT.third){ const q=PT.muzzle(); if(q) return q; } if(a.me){ if(VM.visible){ try{ const two=!(a.su>0) && WP[a.wi].k==="duo" && a.dz>0; VM.updateMatrixWorld(true); const t=gunTip(VMG, two, _mz); if(t){ t.project(vmC);
        if(Math.abs(_mz.x)<1.1 && Math.abs(_mz.y)<1.1){ _mo.setFromMatrixPosition(cam.matrixWorld); const w=new V3(_mz.x, _mz.y, .5).unproject(cam).sub(_mo).normalize(); return _mo.clone().addScaledVector(w, .85); } } }catch(e){} }
      const v=new V3(.26,-.22,-.75); return v.applyMatrix4(cam.matrixWorld); }
    if(a.gun && a.gun.children.length && a.G && a.G.visible){ const t=gunTip(a.gun, a.dz>0); if(t) return t; }
    const e=eyeOf(a), f=dirOf(a.yaw, a.pitch), r=new V3(Math.cos(a.yaw),0,-Math.sin(a.yaw)); return e.addScaledVector(f,.55).addScaledVector(r,.32).add(new V3(0,-.35,0)); }
  function spread(d, deg){ if(!deg) return d; const a=Math.random()*Math.PI*2, r=Math.tan(deg*D2R)*Math.sqrt(Math.random()); const up=Math.abs(d.y)>.95?new V3(1,0,0):new V3(0,1,0), u=new V3().crossVectors(d,up).normalize(), w=new V3().crossVectors(u,d).normalize(); return d.clone().addScaledVector(u,Math.cos(a)*r).addScaledVector(w,Math.sin(a)*r).normalize(); }
  /* 한 줄기: 가장 먼저 맞는 것 (머리 · 몸 · 다리) */
  function trace(sh, o, d, rng){ const wall=rayBox(o, d, rng); let best=wall.t, who=null, head=false;
    for(const a of ACT){ if(a===sh || !a.alive || !foe(a,sh)) continue; const k=a.h/HH, P=a.p;
      const hb=a.hb||HB_AV;
      const th=raySph(o,d,_w.set(P.x,P.y+hb.h*k,P.z),hb.hr); if(th>0 && th<best){ best=th; who=a; head=true; }
      const tb=raySph(o,d,_w.set(P.x,P.y+hb.b*k,P.z),hb.br); if(tb>0 && tb<best){ best=tb; who=a; head=false; }
      const tl=raySph(o,d,_w.set(P.x,P.y+hb.l,P.z),hb.lr); if(tl>0 && tl<best){ best=tl; who=a; head=false; } }
    return {t:best, who, head, n:who?null:wall.n}; }
  /* 손 도움(터치): 거의 맞을 때 가장 가까운 적 몸으로 */
  function assist(sh, o, d, rng, deg){ let best=null, bd=deg*D2R;
    for(const a of ACT){ if(a===sh || !a.alive || a.prot>0 || !foe(a,sh)) continue; const c=new V3(a.p.x, a.p.y+.75*(a.h/HH), a.p.z), v=c.clone().sub(o), L=v.length(); if(L>rng) continue; const ang=v.normalize().angleTo(d); if(ang<bd && sees(o,c)){ bd=ang; best={a, c, L}; } }
    return best; }
  function fire(a, o, d, hint){ const W=wpn(a), wx=wiOf(a); if(a.me && FUN && !FUN.use(W)) return;   /* (v775) 물이 없으면 채우는 중 */ a.cd=W.rate*(a.bot?D.fire:1); a.prot=0; a.fc=(a.fc|0)+1; a.dz=W.k==="duo" ? (a.dz>0?-1:1) : 0; a.hk=W.t==="beam"?.3:1;
    BTM=a.tm!=null?a.tm:-1; const mz=muzzle(a); let snd=a.me || o.distanceTo(me.p)<22;
    if(W.t==="melee"){ let best=null, bd=W.rng; for(const t of ACT){ if(t===a || !t.alive || !foe(t,a)) continue; const c=new V3(t.p.x, t.p.y+.8, t.p.z), v=c.clone().sub(o), L=v.length(); if(L>bd+.5) continue; v.y*=.4; if(v.normalize().dot(d)<Math.cos(42*D2R)) continue; if(!sees(o,c)) continue; bd=L; best=t; }
      a.hzT=time.t-.05; a.hzQ=1; if(a.me){ vmA.swing=1; me.v.addScaledVector(new V3(d.x,0,d.z).normalize(), 3.2); if(best && !RDM) shk=Math.max(shk,.6); } if(snd) api.sfx.shot("hammer", !a.me);
      if(best){ burst(new V3(best.p.x,best.p.y+1.1,best.p.z), 16); hurt(best, W.dmg, a, a.wi, false, o); } else if(FUN && phase!=="prac"){ const bh=FUN.ray(o, d, W.rng); if(bh) FUN.hitRay(bh, a, d, W); } return; }
    if(W.t==="proj"){ const m=new THREE.Mesh(BALG, gmat(Math.random()<.5?0xff7aa8:0x46b3ff)); m.position.copy(a.me?mz:o.clone().addScaledVector(d,.7)); scene.add(m); BAL.push({m, v:d.clone().multiplyScalar(21).add(new V3(0,3.2,0)), by:a, t:0}); if(snd) api.sfx.shot("balloon", !a.me); if(a.me){ vmA.kick=1; myShot(W); } return; }
    const n=W.n||1, sp=a.me?(W.t==="snipe" && (Math.hypot(me.v.x,me.v.z)>2 || !me.onG) ? 2.2 : W.spr):W.spr; let hitAny=false, hd=false;
    for(let i=0;i<n;i++){ let dd=spread(d, sp); let r=trace(a, o, dd, W.rng); if(a.me && PR){ const ph=prHit(o, dd, Math.min(r.t, W.rng)); if(ph) r={t:ph.t, who:null, head:false}; }
      const bh=FUN && phase!=="prac" ? FUN.ray(o, dd, Math.min(r.t, W.rng)) : null; if(bh) r={t:bh.t, who:null, head:false};
      if(!r.who && hint && i===0 && !(bh && bh.bar)){ const as=hint(o, dd, W.rng); if(as){ dd=as.c.clone().sub(o).normalize(); r={t:as.L, who:as.a, head:false}; } }
      if(bh && !r.who) FUN.hitRay(bh, a, dd, W);
      const end=o.clone().addScaledVector(dd, Math.min(r.t, W.rng)); stream(mz, end, W.t==="beam"?1.6:W.t==="snipe"?.8:1, W.t==="beam", !!a.me, a, holdT(W)); { const q=STR[STR.length-1]; q.tm=BTM; if(W.super) q.rb=1; }
      if(r.who){ let dm=W.dmg*(W.super && a.bot?.6:1); if(W.k==="shot"){ const L=r.t; dm*=L<9?1:Math.max(.35,1-(L-9)/15); } if(r.head && W.t!=="beam") dm*=1.5; hurt(r.who, dm, a, wx, r.head, o); hitAny=true; hd=hd||r.head;
        if(W.t==="beam"){ const pu=new V3(dd.x,0,dd.z).normalize().multiplyScalar(5.5*Math.max(.3,1-r.t/16)); r.who.v.x+=pu.x*.35; r.who.v.z+=pu.z*.35; } burst(end, W.t==="beam"?(a.me?3:2):(a.me?(W.t==="snipe"?22:9):4), a.me?.85:.6); }   /* (v730) 내가 맞히면 물보라 크게 */
      else if(r.t<W.rng){ if(Math.random()<(W.t==="beam"?.3:1)){ burst(end, W.n?2:5, .7); puddle(end); } } }
    if(snd) api.sfx.shot(W.k, !a.me); if(a.me){ vmA.kick=W.t==="snipe"?1.6:W.t==="beam"?.25:W.k==="shot"?1.3:.7; vmA.side=a.dz>0?-1:1; myShot(W); } }

  /* ════ 맞음 · 흠뻑 · 단계 오르기 ════ */
  const FEED=[]; let hitT=0, hitHead=false, hurtT=0, hurtA=0, streak=0, killT=0, camK=0, shk=0;   /* (v730) camK = 쏠 때 카메라가 살짝 튐 · shk = 흠뻑 적실 때 흔들림 */
  const RDM=(()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } })();
  const KICK={pistol:.012, duo:.006, shot:.03, smg:.0045, snipe:.05, balloon:.018, wave:.002, hammer:.0};
  function hmPop(){ try{ eHm.classList.remove("pop"); void eHm.offsetWidth; eHm.classList.add("pop"); }catch(e){} }
  /* (v774) 물대포 7갈래·연발이 「15 15 15」 로 겹쳐 못 읽었음 → 한 사람에 숫자 하나 · 이어 맞히면 더해지며 커짐 · 머리에 떠서 따라감 */
  const DN=[]; function dmgFx(t, dm, head){ try{ const nw=time.t; let q=t._dn; if(q && q.on && nw-q.t<.8){ q.sum+=dm; } else { if(q) dnRm(q); const el=document.createElement("div"); hud.appendChild(el); q=t._dn={el, sum:dm, t:nw, hd:0, a:t, on:1, p:new V3(), hv:.7}; DN.push(q); } q.t=nw; if(head) q.hd=1; q.p.set(t.p.x, t.p.y+1.75, t.p.z); const v=Math.max(1,Math.round(Math.min(100,q.sum))); q.el.className="aDmg"+(q.hd?" hd":"")+(v>=60?" xl":""); q.el.textContent=v; void q.el.offsetWidth; q.el.classList.add("go"); dnPut(q); }catch(e){} }
  function dnRm(q){ q.on=0; q.el.remove(); const i=DN.indexOf(q); if(i>=0) DN.splice(i,1); if(q.a._dn===q) q.a._dn=null; }
  function dnPut(q){ _v.copy(q.p); _v.x+=Math.cos(me.yaw)*.42; _v.z-=Math.sin(me.yaw)*.42; _v.project(cam);   /* 몸 오른쪽 끝 바로 옆 (먼 상대를 숫자가 덮지 않게) */ const bad=_v.z>1 || Math.abs(_v.x)>1.15 || Math.abs(_v.y)>1.15; q.el.style.visibility=bad?"hidden":""; q.sx=(_v.x+1)/2*innerWidth+(q.sum>=99.5?40:q.sum>=60?32:26); q.sy=(1-_v.y)/2*innerHeight; if(!bad){ q.el.style.left=q.sx.toFixed(1)+"px"; q.el.style.top=q.sy.toFixed(1)+"px"; } }
  function dnTick(){ for(let i=DN.length-1;i>=0;i--){ const q=DN[i], g=time.t-q.t; if(g>1.05 || g<0){ dnRm(q); continue; } if(g>.75) q.el.classList.add("off"); if(q.a.alive && g<.7) q.p.set(q.a.p.x, q.a.p.y+1.75, q.a.p.z); else q.p.y+=.012; dnPut(q); }
    for(let i=1;i<DN.length;i++) for(let j=0;j<i;j++){ const a=DN[i], b=DN[j]; if(Math.abs(a.sx-b.sx)<50 && Math.abs(a.sy-b.sy)<32){ a.sy=b.sy-34; a.el.style.top=a.sy.toFixed(1)+"px"; } } }   /* 붙어 있는 둘을 같이 맞히면 숫자끼리 겹치지 않게 */
  const STK=["","","더블!","트리플!","쿼드라!","멈출 수 없어!"];
  function killFx(nm){ streak++; killT=1.7; const rw=FUN && phase!=="prac" ? FUN.killed(streak, nm) : ""; if(U2 && PT){ if(!PT.on) PT.note(streak>5?streak+"연속!":streak>=2?STK[streak]:"", nm||"", rw); try{ streak>=3 && api.sfx.clear(); }catch(e){} return; } eKill.innerHTML=(streak>=2?'<small class="s'+Math.min(5,streak)+'">'+STK[Math.min(5,streak)]+'<i>'+(rw||'연속 '+streak+'명')+'</i></small>':'')+'<span>💦 흠뻑! '+esc(nm||"")+'</span>'; eKill.classList.remove("pop","y"); void eKill.offsetWidth; eKill.classList.add("on","pop"); if(streak>=2) eKill.classList.add("y"); try{ api.sfx.win && streak>=3 && api.sfx.clear(); }catch(e){} }
  const TWK={2:.93, 4:1.08, 6:1.25};   /* (v776) 팀 대결은 한 물총으로 끝까지 → 자동 선수로 재서 고르게 (파도 대포가 30% 약했음) */
  function hurt(t, dm, by, wi, head, from, raw){ if(by && by!==t && !foe(by,t)) return; if(!t.alive || (t.prot>0 && !t.net && !t.rb) || time.over) return; t.fl=.24; if(t.c && !t.ex){ t.ex=1; try{ t.c.setExpr('wow'); }catch(e){} }   /* 친구·방장 봇은 그쪽 화면이 보호시간을 셈 */ if(by && by.bot && !raw) dm*=t.bot?D.bvb*(PT && PT.on?.9:CO?1:.62):D.dm; if(!raw && PT && PT.on && TWK[wi]) dm*=TWK[wi];   /* (v775) 봇이 여덟 명으로 늘어 서로 빨리 올라감 → 봇끼리는 덜 젖게 (아이가 따라잡을 시간) */
    /* 같이 하기: 맞은 사람(친구 = 그 기기 · 봇 = 방장)이 젖음을 셈 → 사건으로 보냄 */
    if(CO && NETR && (t.net || (t.bot && t.rb))){ if(PT && PT.on) PT.hit(by, t, dm); if(by && by.me){ hitT=.18; hitHead=head; hmPop(); api.sfx.hit(head); dmgFx(t, dm, head); }
      if(by && (by.me || (by.bot && !by.rb))){ const o={k:t.net?"hit":"hitb", i:t.i, dm:+dm.toFixed(1), wi:wi<0?5:wi, xw:wi, hd:head?1:0, by:idOf(by), fx:from?+from.x.toFixed(1):0, fz:from?+from.z.toFixed(1):0}; NETR.ev(t.net?t.code:hostCode(), o); }
      return; }
    if(FUN && t.sh>0){ dm=FUN.absorb(t, dm); t.lastHit=time.t; if(by && by.me){ hitT=.18; hitHead=false; hmPop(); } if(!(dm>0)) return; }   /* (v775) 🫧 방울 방패가 먼저 막음 */
    t.soak+=dm; t.lastHit=time.t; if(PT && PT.on) PT.hit(by, t, dm); t.lhd=!!head; t.by=by; t.dmgBy.set(by, (t.dmgBy.get(by)||0)+dm);
    if(by && by.me){ hitT=.18; hitHead=head; hmPop(); api.sfx.hit(head); dmgFx(t, dm, head); }
    if(t.me){ hurtT=.7; if(from){ const v=new V3().subVectors(from, me.p); hurtA=Math.atan2(v.x, v.z); } api.sfx.hurt(); }
    if(t.bot && by && !t.brain.tg){ t.brain.tg=by; t.brain.react=D.react*.6; }
    if(t.soak>=100) soaked(t, by, wi); }
  /* (v774) 흠뻑 = 바닥만 보이고 누가 왜 적셨는지 몰랐음 → 내 블록 사람이 벌러덩 · 그 너머로 적신 친구를 비춤 · 이름 + 무기 그림 + 다시 나오기까지 남은 초 (시간 2.6초는 그대로) */
  let KC=null, KB=null;
  function kcOn(by, wi){ const a=by && by!==me ? by : null; DN.slice().forEach(dnRm); KC={a, t:0, look:new V3(), has:false, pos:null, q:cam.quaternion.clone(), p:cam.position.clone(), n:-1}; if(a) KC.look.set(a.p.x, a.p.y+1.1, a.p.z); else KC.look.set(me.p.x, me.p.y+.6, me.p.z);
    eDead.innerHTML='<div class="kc"><span class="w"><img alt="" src="../assets/mg/arena/w2-'+wpOf(wi).k+'.webp"></span><div class="t"><b>'+(a?esc(a.nm):by===me?'앗, 내 물풍선!':'흠뻑!')+'</b><small>'+(a?wpOf(wi).nm+'에 흠뻑 젖었어요':'다 젖었어요')+'</small></div><div class="rg"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="18"/><circle class="f" cx="22" cy="22" r="18"/></svg><i>3</i></div></div>'; root.classList.add("aDd"); KC.f=eDead.querySelector(".f"); KC.i=eDead.querySelector("i");
    if(!KB && BLOCKY && BKJ) KB=mkBody(skinK(me), me.wi, ""); if(KB){ if(PT){ const tm=PT.on?me.tm:undefined; if(KB.tm!==tm){ KB.tm=tm; PT.vest(KB); } } KB.G.visible=true; KB.wkI!==me.wi && gunModel(KB.gun, KB.wkI=me.wi, true); KB.G.position.set(me.p.x, me.p.y, me.p.z); KB.soak=70; } }
  function kcOff(){ if(!KC) return; KC=null; root.classList.remove("aDd"); if(KB) KB.G.visible=false; }
  const _kv=new V3(), _kt=new V3(), _km=new THREE.Matrix4(), _kq=new THREE.Quaternion();
  function kcTick(dt){ const K=KC; K.t+=dt; const left=Math.max(0, me.resp), n=Math.ceil(left); if(n!==K.n){ K.n=n; K.i.textContent=n||"GO"; } K.f.style.strokeDashoffset=(113*(1-left/RESP)).toFixed(1);
    if(K.a && K.a.alive && K.a.G.visible){ _kt.set(K.a.p.x, K.a.p.y+1.1, K.a.p.z); if(sees(new V3(me.p.x, me.p.y+1.7, me.p.z), _kt)) K.look.lerp(_kt, Math.min(1, dt*9)); }
    if(!K.pos){ const dx=K.a?me.p.x-K.look.x:Math.sin(me.yaw), dz=K.a?me.p.z-K.look.z:Math.cos(me.yaw), L=Math.hypot(dx,dz)||1, e=new V3(me.p.x, me.p.y+1.5, me.p.z); K.yaw=Math.atan2(-dx,-dz); for(const r of [2.7,2.1,1.5,.9,.3]){ const q=new V3(me.p.x+dx/L*r+dz/L*r*.42, me.p.y+1.55+r*(K.a && L<6?.58:.34), me.p.z+dz/L*r-dx/L*r*.42); if(r<.5 || sees(e,q)){ K.pos=q; K.r=r; break; } } }
    if(KB){ const B=KB.bk, k=Math.min(1, K.t/.32), e=1-(1-k)*(1-k); KB.G.position.set(me.p.x, me.p.y+Math.sin(k*Math.PI)*.35, me.p.z); KB.G.visible=K.r>1; B.g.rotation.set(-e*1.45, K.yaw+Math.PI, 0, "YXZ"); unhold(KB); B.armL.rotation.set(0,0,e*1.2); B.armR.rotation.set(0,0,-e*1.2); B.legL.rotation.x=e*.35; B.legR.rotation.x=-e*.15; if(Math.random()<dt*14 && !api.low) burst(new V3(me.p.x+(Math.random()-.5)*.8, me.p.y+.35, me.p.z+(Math.random()-.5)*.8), 1, .4); }
    const k=RDM?1:Math.min(1, K.t/.5), e=k*k*(3-2*k); cam.position.lerpVectors(K.p, K.pos, e); _kv.copy(K.look); if(!K.a) _kv.y=me.p.y+.4; _km.lookAt(cam.position, _kv, cam.up); _kq.setFromRotationMatrix(_km); cam.quaternion.copy(K.q).slerp(_kq, e);
    const d=cam.position.distanceTo(K.look), asp=cam.aspect||1.5, tf=K.a?Math.max(asp<1?46:34, Math.min(asp<1?84:66, 2*Math.atan(3.4/d)/D2R*(asp<1?1.25:1)+14)):62; fov+=(tf-fov)*Math.min(1, dt*5); if(Math.abs(cam.fov-fov)>.05){ cam.fov=fov; cam.updateProjectionMatrix(); } cam.updateMatrixWorld(); }
  function feedAdd(a, b, ic, mine){ FEED.unshift({a, b, ic, me:mine, t:5}); if(FEED.length>4) FEED.length=4; drawFeed(); }
  function soaked(t, by, wi){ BTM=by && by.tm!=null?by.tm:-1; if(by && by.me && t!==me) me.chain=0;
    if(t.me){ me.chain=(me.chain|0)+1; if(!(PT && PT.on) && me.chain>=2 && me.wi<=1 && by && by!==t){ me.chain=0; setTimeout(()=>{ if(!gone && !time.over && me.wi<=1 && (phase==="play")) up(me, false, true); }, (RESP+.35)*1000); } }   /* (v731) 따라잡기: 못 맞히고 두 번 연속 젖은 1~2단계 아이 = 다음 무기 (「도움 사다리」) */
    if(t.c){ t.ex=1; try{ t.c.setExpr('wow'); }catch(e){} } try{ puddle({x:t.p.x, y:t.p.y, z:t.p.z}, true); }catch(e){} t.spT=0; t.alive=false; t.deaths=(t.deaths|0)+1; t.soak=100; t.resp=RESP; t.dead=0; t.sl=false; t.h=HH; burst(new V3(t.p.x,t.p.y+1,t.p.z), 34, 1.4); api.sfx.soak(); if(FUN) FUN.fell(t, by);
    feedAdd(by?by.nm:"", t.nm, by?wpOf(wi).ic:"💧", (by&&by.me)||t.me); if(CO && NETR) NETR.feed({a:by?by.nm:"", b:t.nm, ic:by?wpOf(wi).ic:"💧"});
    if(CO && by && by!==t && (by.net || by.rb)){ const kx=PT && PT.on ? {vi:idOf(t), kg:(t.stkT||0)>=3?1:0, hd:t.lhd?1:0} : {}; NETR.ev(by.net?by.code:hostCode(), Object.assign(by.net?{k:"kill", wi, vic:t.nm}:{k:"bkill", i:by.i, wi, vic:t.nm}, kx)); if(PT && PT.on){ t.stkT=0; PT.fell(t, by); } t.dmgBy.clear();
      if(t.me){ streak=0; eSplat.classList.remove("on"); void eSplat.offsetWidth; eSplat.classList.add("on"); kcOn(by, wi); } return; }   /* 잡은 사람(다른 기기)이 다음 무기로 */
    if(by && by.me && by!==t){ killFx(t.nm); if(!RDM) shk=1; } if(t.me){ streak=0; eSplat.classList.remove("on"); void eSplat.offsetWidth; eSplat.classList.add("on"); }
    if(by && by!==t){ by.kills++; if(PT && PT.on) PT.scored(t, by, wi, t.lhd); if(wi>=LAST && by.wi>=LAST && !(PT && PT.on)){ declareWin(by); return; } up(by);
      t.dmgBy.forEach((v,k)=>{ if(k && k!==by && k!==t && v>=40 && k.alive){ k.asst++; if(k.asst>=2 && k.wi<LAST-1){ k.asst=0; up(k, true); } } }); }
    t.dmgBy.clear();
    if(t.me) kcOn(by, wi); }
  /* (v774) 새 무기 알림이 화면 한가운데(노리던 상대 위)에 떴음 → 총 옆 아래로 · 그림 + 이름만 */
  let lvN=0; function lvUp(nm, sub, wi){ eLv.innerHTML='<span><img alt="" src="../assets/mg/arena/w2-'+WP[wi].k+'.webp"></span><div><b>'+esc(nm)+'</b><small>'+sub+'</small></div>'; eLv.className="aLv"+(wi===LAST?" last":""); void eLv.offsetWidth; eLv.classList.add("on"); const n=++lvN; setTimeout(()=>{ if(n===lvN) eLv.classList.remove("on"); }, wi===LAST?2600:1700); }
  const vmShow=()=>vmSet(me.su>0?6:me.wi);
  function up(a, asst, help){ if(PT && PT.on) return; if(a.wi>=LAST) return; a.wi++; if(a.bot){ if(!(a.su>0)) gunModel(a.gun, a.wi, true); return; }
    me.wt=1; api.sfx.up(); vmA.sw=0; setTimeout(vmShow, 160); fireIc();
    lvUp((asst||help?'🤝 ':'')+WP[a.wi].nm, (asst?'도움 2번 · ':help?'도움 사다리 · ':'')+(a.wi===LAST?'맞히면 바로 우승!':(a.wi+1)+' / '+WP.length+' 단계'), a.wi); drawLadder(); }
  const esc=s=>String(s).replace(/[<>&]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;"}[c]));

  /* ════ 움직임 (내 것 · 봇 같은 규칙) ════ */
  function accel(a, dx, dz, ws, ac, dt){ const cur=a.v.x*dx+a.v.z*dz, add=ws-cur; if(add<=0) return; const s=Math.min(ac*dt*Math.max(ws,1), add); a.v.x+=dx*s; a.v.z+=dz*s; }
  const LIM=R-HW-1e-3;
  function moveAct(a, wx, wz, wl, jump, slideP, slideH, dt){
    const hs=Math.hypot(a.v.x, a.v.z), wasG=a.onG; a.slCD=Math.max(0,a.slCD-dt); a.padT=Math.max(0,a.padT-dt);
    if(a.onG){
      /* 🛝 슬라이드 시작 — 달리는 중 · 쉬는 시간이 끝났으면 속도 붙음 */
      if((slideP || (slideH && a.landT>0)) && !a.sl && hs>3.6){ a.sl=true; a.slT=0; const k=a.slCD<=0?Math.min(SLBOOST, Math.max(0, SLMAX-hs)):0; a.v.x+=a.v.x/hs*k; a.v.z+=a.v.z/hs*k; a.slCD=SLCD; if(a.me) api.sfx.slide(); }
      if(jump){ a.v.y=JV; a.onG=false; a.coy=0; if(a.sl){ a.sl=false; } if(a.me) api.sfx.jump(); }
      else { const fr=a.sl?SLFRIC:FRIC, sp=Math.hypot(a.v.x,a.v.z); if(sp>0){ const drop=Math.max(sp,STOP)*fr*dt, ns=Math.max(0,sp-drop)/sp; a.v.x*=ns; a.v.z*=ns; }
        if(a.sl){ accel(a, wx, wz, 2.2*wl, 3, dt); a.slT+=dt; const s2=Math.hypot(a.v.x,a.v.z); if(s2<3.2 || a.slT>1.25 || (!slideH && a.slT>.55)){ if(free(a.p,HH)) a.sl=false; } }
        else accel(a, wx, wz, MAXS*wl*(a.bot?D.spd:1), ACC, dt); } }
    else { accel(a, wx, wz, Math.min(MAXS*wl, AIRCAP), AIRACC, dt); a.v.y-=GRAV*dt; if(a.sl && a.v.y<0 && free(a.p,HH)) a.sl=false; }
    const sp=Math.hypot(a.v.x,a.v.z); if(sp>HCAP){ a.v.x*=HCAP/sp; a.v.z*=HCAP/sp; }
    a.h=a.sl?HS:HH; a.landT=Math.max(0,(a.landT||0)-dt);
    /* 축마다 움직이고 밀어내기 · 낮은 턱(0.55)은 올라섬 */
    const P=a.p; a.onG=false;
    for(const ax of ["x","z"]){ P[ax]+=a.v[ax]*dt; if(Math.abs(P[ax])>LIM){ P[ax]=Math.sign(P[ax])*LIM; if(a.v[ax]*P[ax]>0) a.v[ax]=0; }   /* (v776) 물통에 튕겨 담장(4.6m)을 넘으면 밖에 갇혔음 → 담장 위로도 못 나감 */ const A=aabb(P,a.h);
      for(const b of BOX){ if(!ov(A,b)) continue; const up=b.y1-P.y;
        if(up>0 && up<=STEP && (wasG||a.coy>0)){ const t={x:P.x, y:b.y1+1e-3, z:P.z}; if(free(t,a.h)){ P.y=b.y1+1e-3; Object.assign(A, aabb(P,a.h)); continue; } }
        if(a.v[ax]>0) P[ax]=(ax==="x"?b.x0:b.z0)-HW-1e-3; else P[ax]=(ax==="x"?b.x1:b.z1)+HW+1e-3; a.v[ax]=0; Object.assign(A, aabb(P,a.h)); } }
    if(wasG && a.v.y<=0) a.v.y=-.5;
    P.y+=a.v.y*dt; { const A=aabb(P,a.h); for(const b of BOX){ if(!ov(A,b)) continue; if(a.v.y<=0){ P.y=b.y1; a.v.y=0; a.onG=true; } else { P.y=b.y0-a.h-1e-3; a.v.y=0; } Object.assign(A, aabb(P,a.h)); } }
    if(P.y<=0){ P.y=0; if(a.v.y<0) a.v.y=0; a.onG=true; }
    /* 계단 내려갈 때 붙어 있기 */
    if(!a.onG && wasG && a.v.y<=0){ let top=0; const A=aabb(P,a.h); A.y0=P.y-.6; A.y1=P.y; for(const b of BOX) if(ov(A,b) && b.y1<=P.y+1e-3) top=Math.max(top,b.y1); if(P.y-top<.6){ P.y=top; a.v.y=0; a.onG=true; } }
    if(a.onG && !wasG){ a.landT=.12; if(a.me && a.fallV<-6) api.sfx.land(); }
    a.fallV=a.v.y; a.coy=a.onG?.1:Math.max(0,(a.coy||0)-dt);
    /* 💧 분수 발판 */
    if(a.onG && a.padT<=0) for(const [x,z] of PADS){ if(Math.hypot(P.x-x,P.z-z)<1.0){ a.v.y=PADV; a.onG=false; a.padT=.6; a.sl=false; burst(new V3(x,.2,z), 22, 1.3); if(a.me || P.distanceTo(me.p)<16) api.sfx.pad(); break; } } }

  /* ════ 나오는 자리 — 다른 사람에게서 가장 먼 곳 ════ */
  /* (v663) 시작·부활 방향 — 가운데 쪽이면서 앞이 트인 쪽 (전에는 가운데만 봐서 3·2·1 내내 벽만 보이기도 했음) */
  function groundY(x, z){ let top=0; for(const b of BOX) if(b.y0<=.01 && b.y1<=3.2 && x>b.x0 && x<b.x1 && z>b.z0 && z<b.z1) top=Math.max(top, b.y1); return top; }
  function openYaw(x, z, y){ const yc=Math.atan2(x, z), o=new V3(x, (y||0)+1.5, z); let by=yc, bs=-1e9; for(let k=0;k<16;k++){ const y=k*Math.PI/8, d=new V3(-Math.sin(y), 0, -Math.cos(y)); let t=30; try{ t=Math.min(30, rayBox(o, d, 30).t); }catch(e){} const sc=Math.min(t, 16)+5*Math.cos(y-yc); if(sc>bs){ bs=sc; by=y; } } return by; }
  /* (v736) 사용자: 「스폰이 한곳에 모인 느낌」 — 판 시작 때 기기마다 「친구들(아직 대기실 자리)에서 가장 먼 곳」을 따로 골라 모두 같은 곳에 나왔음
     → 시작 = 자리표 번호(slot)대로 서로 먼 자리 차례(첫 자리는 판마다 seed 로 바뀜) · 다시 나올 때 = 가장 먼 세 곳 중 하나 (한 곳에 몰리지 않게) */
  function spOrder(first){ const n=SPAWN.length, o=[]; if(!n) return o; const f=((first|0)%n+n)%n; o.push(f); const used=new Uint8Array(n); used[f]=1;
    while(o.length<n){ let bi=-1, bd=-1; for(let i=0;i<n;i++){ if(used[i]) continue; let m=1e9; for(const j of o) m=Math.min(m, Math.hypot(SPAWN[i][0]-SPAWN[j][0], SPAWN[i][1]-SPAWN[j][1])); if(m>bd){ bd=m; bi=i; } } used[bi]=1; o.push(bi); } return o; }
  function spawn(a, slot, first){ let best=SPAWN[0]; if(PT && PT.on) best=PT.spot(a, typeof slot==="number"); else
    if(typeof slot==="number" && typeof first==="number" && SPAWN.length){ const o=spOrder(first); best=SPAWN[o[slot%o.length]]; }
    else if(SPAWN.length){ const sc=SPAWN.map(s=>{ let m=1e9; for(const o of ACT){ if(o===a || !o.alive) continue; m=Math.min(m, Math.hypot(o.p.x-s[0], o.p.z-s[1])); } return [m, s]; }); /* (v775) 전: 언제나 가장 먼 세 곳 → 다시 나올 때마다 한참 뛰어야 싸움 → 가장 가까운 상대가 11~15m 이고 서로 안 보이는 곳 */ sc.forEach(q=>{ const m=q[0], s=q[1], y=groundY(s[0],s[1])+1.4, e=new V3(s[0],y,s[1]); let vis=0; for(const o of ACT) if(o!==a && o.alive && Math.hypot(o.p.x-s[0],o.p.z-s[1])<26 && sees(e, new V3(o.p.x,o.p.y+1.2,o.p.z))) vis++; q[0]=-(m<11?(11-m)*3:m>15?m-15:0)-vis*5; }); sc.sort((x,y)=>y[0]-x[0]); const top=sc.slice(0, Math.min(3, sc.length)); best=top[Math.floor(Math.random()*top.length)][1]; }
    const gy=groundY(best[0], best[1]);   /* (v731) 높은 곳(워터파크 다리 위) 나오는 자리 — 전엔 높이 0 = 다리 덩어리 속에서 나와 3·2·1 동안 파란 상자 속 · 옆 땅으로 밀려남 */
    a.p.set(best[0], gy, best[1]); a.v.set(0,0,0); a.soak=0; a.alive=true; a.prot=PROT; a.sl=false; a.h=HH; a.onG=true; a.dmgBy.clear(); a.yaw=openYaw(best[0], best[1], gy); a.pitch=0; a.cd=.3; if(FUN) FUN.spawned(a);
    if(a.bot){ const B=a.brain; B.tg=null; B.path=[]; B.aimY=a.yaw; B.hd=a.yaw; B.wx=B.wz=0; B.sv=B.str; B.hit0=a.lastHit; B.dgT=B.lgT=0; B.los=null; a.G.visible=true; a.G.rotation.set(0,0,0); } }

  /* ════ 봇 길 찾기 (0.5m 칸 높이 지도) ════ */
  const NC=100, CS=.5, HT=new Float32Array(NC*NC), BL=new Uint8Array(NC*NC);
  function navBuild(){ for(let i=0;i<NC;i++) for(let j=0;j<NC;j++){ const x=-R+CS*(i+.5), z=-R+CS*(j+.5); let top=0; for(const b of BOX) if(b.y0===0 && x>b.x0 && x<b.x1 && z>b.z0 && z<b.z1) top=Math.max(top,b.y1); HT[j*NC+i]=top;
    let bl=0; for(const b of BOX){ if(x+.36>b.x0 && x-.36<b.x1 && z+.36>b.z0 && z-.36<b.z1){ if(b.y1>top+.45 && b.y0<top+1.7) { bl=1; break; } } } BL[j*NC+i]=bl || top>3; }
    /* 나오는 자리가 없는 맵 = 땅 칸 중에서 서로 멀리 14곳 */
    if(!SPAWN.length){ const C=[]; for(let i=3;i<NC-3;i+=3) for(let j=3;j<NC-3;j+=3){ const c=j*NC+i, x=-R+CS*(i+.5), z=-R+CS*(j+.5); if(BL[c] || HT[c]>0 || Math.hypot(x,z)<7 || !free({x, y:0, z}, HH)) continue; let ok=true; for(let di=-2;di<=2 && ok;di++) for(let dj=-2;dj<=2;dj++){ const q=(j+dj)*NC+i+di; if(BL[q]){ ok=false; break; } } if(ok) C.push([x,z]); }
      const pick=[C.reduce((b,p)=>Math.hypot(p[0],p[1])>Math.hypot(b[0],b[1])?p:b, C[0])]; while(pick.length<14 && pick.length<C.length){ let best=null, bd=-1; C.forEach(p=>{ let d=1e9; for(const q of pick) d=Math.min(d, Math.hypot(p[0]-q[0],p[1]-q[1])); if(d>bd){ bd=d; best=p; } }); pick.push(best); } SPAWN.push(...pick); } }
  navBuild();
  function setMap(k){ if(k===MAPK || !MAPS[k]) return; buildMap(k); navBuild(); placeShow(); if(FUN) FUN.build(k); lob2Off(); }
  const cell=(x,z)=>[Math.max(0,Math.min(NC-1,Math.floor((x+R)/CS))), Math.max(0,Math.min(NC-1,Math.floor((z+R)/CS)))];
  const nearFree=(tx,tz,h)=>{ for(let r=1;r<8;r++) for(let dx=-r;dx<=r;dx++) for(let dz=-r;dz<=r;dz++){ const x=tx+dx, z=tz+dz; if(x<0||z<0||x>=NC||z>=NC) continue; const c=z*NC+x; if(!BL[c] && (h==null || Math.abs(HT[c]-h)<=.45)) return [x,z]; } return null; };
  function path(a, gx, gz){ let [sx,sz]=cell(a.p.x,a.p.z); let [tx,tz]=cell(gx,gz); if(BL[tz*NC+tx]){ const f=nearFree(tx,tz); if(!f) return []; [tx,tz]=f; }
    if(BL[sz*NC+sx]){ const f=nearFree(sx,sz,HT[sz*NC+sx]); if(f) [sx,sz]=f; }   /* (v731) 벽에 붙어 선 봇(그 칸이 막힘 칸) = 가까운 빈 칸에서 시작 (전: 길 없음 → 10초 넘게 가만히) */
    const pv=new Int32Array(NC*NC).fill(-2), q=new Int32Array(NC*NC); let h=0, t=0; const st=sz*NC+sx, goal=tz*NC+tx; pv[st]=-1; q[t++]=st;
    while(h<t){ const c=q[h++]; if(c===goal) break; const x=c%NC, z=(c-x)/NC, hc=HT[c]; for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){ const nx=x+dx, nz=z+dz; if(nx<0||nz<0||nx>=NC||nz>=NC) continue; const ni=nz*NC+nx; if(pv[ni]!==-2 || BL[ni] || Math.abs(HT[ni]-hc)>.45) continue; if(dx&&dz && (BL[z*NC+nx]||BL[nz*NC+x])) continue; pv[ni]=c; q[t++]=ni; } }
    if(pv[goal]===-2) return []; const out=[]; for(let c=goal;c!==-1 && c!==st;c=pv[c]){ const x=c%NC, z=(c-x)/NC; out.push([-R+CS*(x+.5), -R+CS*(z+.5)]); } out.reverse();
    const sm=[]; let i=0; while(i<out.length){ let j=Math.min(out.length-1,i+10); while(j>i+1 && !lineOK(out[i],out[j])) j--; sm.push(out[j]); i=j+1; } return sm; }
  function lineOK(a, b){ const L=Math.hypot(b[0]-a[0],b[1]-a[1]), n=Math.ceil(L/.25); let h0=null; for(let k=0;k<=n;k++){ const x=a[0]+(b[0]-a[0])*k/n, z=a[1]+(b[1]-a[1])*k/n, [i,j]=cell(x,z), c=j*NC+i; if(BL[c]) return false; if(h0!=null && Math.abs(HT[c]-h0)>.45) return false; h0=HT[c]; } return true; }

  /* ════ 봇 머리 ════ */
  const angN=a=>{ while(a>Math.PI) a-=Math.PI*2; while(a<-Math.PI) a+=Math.PI*2; return a; };
  function botThink(a){ const B=a.brain, e=eyeOf(a); let best=null, bs=1e9, onMe=ACT.filter(o=>o.bot && o!==a && o.alive && o.brain.tg===me).length, lead=null;
    for(const o of ACT){ if(o.alive && (!lead || o.wi>lead.wi)) lead=o; } if(lead && (lead.wi<3 || ACT.filter(o=>o.wi===lead.wi).length>1)) lead=null;   /* (v731) 따라잡기: 혼자 앞서가는 사람(3단계↑)을 봇이 더 노림 */
    const PTO=PT && PT.on; if(PTO) lead=null; for(const o of ACT){ if(o===a || !o.alive || !foe(o,a)) continue; const c=new V3(o.p.x,o.p.y+.9*(o.h/HH),o.p.z), L=c.distanceTo(e); if(L>48) continue; const vis=sees(e,c); let s=L+(vis?0:22)+(o.prot>0?12:0); if(o===me && onMe>=D.gang && B.tg!==me) s+=30; if(o===B.tg) s-=6; if(o===lead && o!==a) s-=7; if(s<bs){ bs=s; best={o, vis, c}; } }
    const old=B.tg; B.tg=best?best.o:null; B.see=!!(best && best.vis); if(B.tg!==old) B.react=D.react*(.8+Math.random()*.5);
    if(B.see) B.last=best.c.clone();
    const W=wpn(a); let goal=null;
    if(B.tg && !B.see && !(B.noReach>time.t)) goal=[B.tg.p.x, B.tg.p.z];
    else if(B.tg && !B.see){ if(!B.roam || Math.hypot(B.roam[0]-a.p.x,B.roam[1]-a.p.z)<2) B.roam=roamOf(a); goal=B.roam; }   /* (v731) 갈 수 없는 곳(상자 위 등)의 상대 = 3초 동안 다른 곳으로 돌아다님 */
    else if(B.tg && B.see){ const L=Math.hypot(B.tg.p.x-a.p.x, B.tg.p.z-a.p.z); if(L>W.pref*.8+2.5 || (B.chase && L>W.pref*.8+.5) || W.t==="melee") goal=[B.tg.p.x, B.tg.p.z]; }   /* (v753) 쫓기 시작 pref+4 · 그만 pref+2 (경계에서 길이 켜졌다 꺼졌다 하지 않게) */
    else { if(!B.roam || Math.hypot(B.roam[0]-a.p.x,B.roam[1]-a.p.z)<2) B.roam=roamOf(a); goal=B.roam; }
    { const fg=FUN && FUN.goal(a); if(fg) goal=fg; }   /* (v775) 🎁 보급 상자로 달려감 */
    if(goal && (time.t>B.pathT || !B.path.length || !B.goal || Math.hypot(goal[0]-B.goal[0],goal[1]-B.goal[1])>3)){ B.path=path(a, goal[0], goal[1]); B.goal=goal; B.pathT=time.t+.8+Math.random()*.4;
      if(!B.path.length && Math.hypot(goal[0]-a.p.x, goal[1]-a.p.z)>2){ if(goal!==B.roam) B.noReach=time.t+3; B.roam=null; } }   /* 길이 없으면(전: 그 자리에 가만히 — 워터파크에서 3초 넘게 멈춘 봇) */
    B.chase=!!(goal && B.tg && B.see); if(!goal) B.path=[]; }
  /* (v753 S7) 봇 움직임 다듬기 — 전: 0.6~1.7초마다 옆걸음을 확 뒤집고 · 상대가 보이면 아무 때나 점프(초당 0.35번) · 길 꺾이는 곳에서 한 번에 돎 → 지그재그·통통
     → 가고 싶은 방향은 0.15초 동안 부드럽게 · 옆걸음 뒤집기는 1.2~2.5초마다 0.3초 동안 섞어서(속도를 줄였다가 반대로) · 점프는 막혔을 때·앞에 턱이 있을 때·맞아서 피할 때만
       · 길 꺾이는 곳 0.8m 전부터 미리 돎 · 고개(몸 방향)는 달리는 방향을 0.2초 늦게 따라감 · 조준(겨누기)은 전과 같음 = 난이도 그대로 */
  const roamOf=a=>PT && PT.on ? PT.roam(a) : FUN ? FUN.roam() : SPAWN[Math.floor(Math.random()*SPAWN.length)];
  const BM={ease:.15, str0:1.5, str1:2.9, strB:.3, los:2, corner:.8, head:.2, ledge:1.3, ledgeCD:2, dodgeP:.14, dodgeCD:5};
  function wideOK(a, b){ const dx=b[0]-a[0], dz=b[1]-a[1], L=Math.hypot(dx,dz)||1, ox=-dz/L*.3, oz=dx/L*.3; return lineOK(a, b) && lineOK([a[0]+ox, a[1]+oz], [b[0]+ox, b[1]+oz]) && lineOK([a[0]-ox, a[1]-oz], [b[0]-ox, b[1]-oz]); }   /* 몸 너비만큼 양옆 줄도 (가운데 줄만 보면 벽 모서리를 스침) */
  function wallAhead(a, dx, dz, d){ const [i0,j0]=cell(a.p.x,a.p.z), h0=HT[j0*NC+i0]; for(const k of [.5, d]){ const [i,j]=cell(a.p.x+dx*k, a.p.z+dz*k), c=j*NC+i; if(BL[c] || HT[c]-h0>.45) return true; } return false; }
  function botTick(a, dt){ const B=a.brain; B.think-=dt; if(B.think<=0){ B.think=.16+Math.random()*.08; botThink(a); }
    let wx=0, wz=0, wl=0, jump=false, slide=false;
    const W=wpn(a), tg=B.tg && B.tg.alive ? B.tg : null, ab=FUN && phase==="play" ? FUN.aimBar(a, tg, dt) : null;   /* (v775) 상대 곁의 🛢️ 물통을 노림 */
    /* 길: 0.5m 안에 오면 다음 점 · 꺾이는 점 0.8m 전부터 다음 점 쪽을 섞음 */
    if(B.path.length>1 && Math.hypot(B.path[0][0]-a.p.x, B.path[0][1]-a.p.z)<.5) B.path.shift();
    if(B.path.length>1 && time.t>(B.lkT||0)){ B.lkT=time.t+.1; if(wideOK([a.p.x, a.p.z], B.path[1])) B.path.shift(); }   /* 다음 점이 곧게 보이면 지금 점은 건너뜀 (길 지그재그 줄이기) */
    if(B.path.length){ const w=B.path[0], dx=w[0]-a.p.x, dz=w[1]-a.p.z, L=Math.hypot(dx,dz);
      if(L<.5) B.path.shift();
      else { wx=dx/L; wz=dz/L; wl=1; const n=B.path[1];
        if(n && L<BM.corner){ const nx=n[0]-a.p.x, nz=n[1]-a.p.z, nl=Math.hypot(nx,nz)||1, k=Math.min(1,(BM.corner-L)/(BM.corner-.5))*.6; let bx=wx*(1-k)+nx/nl*k, bz=wz*(1-k)+nz/nl*k; const m=Math.hypot(bx,bz)||1; bx/=m; bz/=m; if(wideOK([a.p.x, a.p.z], [a.p.x+bx*.9, a.p.z+bz*.9])){ wx=bx; wz=bz; } } } }   /* 미리 돌 때 모서리에 부딪히면 안 돎 */
    if(B.sv==null) B.sv=B.str;
    if(tg && B.see){ const dx=tg.p.x-a.p.x, dz=tg.p.z-a.p.z, L=Math.hypot(dx,dz)||1, la=Math.atan2(dx,dz); B.strT-=dt; if(B.strT<=0){ B.str=-B.str; B.strT=B.strL=BM.str0+Math.random()*(BM.str1-BM.str0); B.los=la; }
      { const d=B.str-B.sv; B.sv+=Math.sign(d)*Math.min(Math.abs(d), dt*2/BM.strB); }   /* 옆걸음 ±1 사이를 0.3초 동안 */
      if(B.los==null || B.losT!==tg){ B.los=la; if(B.losT!==tg && Math.abs(B.sv)>.99){ const vs=-a.v.x*Math.cos(la)+a.v.z*Math.sin(la); if(vs*B.sv<0){ B.str=-B.str; B.sv=-B.sv; } } } B.losT=tg; B.los=angN(B.los+angN(la-B.los)*(1-Math.exp(-dt/BM.los)));   /* 옆걸음 줄 = 뒤집을 때 정하고 상대 쪽을 천천히(2초) 따라감 → 빙글빙글 대신 곧게 · 상대가 바뀌면 지금 달리는 쪽과 같은 옆걸음으로 (확 돌아서지 않게) */
      /* 쫓는 중(길 있음) = 길을 따라 곧게 (전: 옆걸음 0.85 + 길 0.6 → 둘이 반대면 서로 지워져 느릿느릿 흔들림) · 길이 없으면 옆걸음 */
      if(!B.path.length){ const ux=Math.sin(B.los), uz=Math.cos(B.los), P=W.pref*.8+1; let f=0;   /* (v775) 쫓기를 멈추는 자리(pref×.8+.5)와 옆걸음 자리를 맞춤 — 다가왔다 물러났다 하지 않게 */
        if(W.t==="melee") f=1; else if(L<P-2) f=-Math.min(1,(P-2-L)/2); else if(L>P+2) f=Math.min(1,(L-P-2)/2); f*=Math.abs(B.sv);   /* 가까우면 물러나고 멀면 다가감 — 경계에서 툭 바뀌지 않게 2m 동안 섞음 */
        wx=-uz*B.sv*.85+ux*f; wz=ux*B.sv*.85+uz*f; const m=Math.hypot(wx,wz); if(m>1e-3){ wx/=m; wz/=m; } wl=Math.min(1, m/.85)*Math.abs(B.sv);   /* 뒤집는 동안(옆걸음 0 근처)은 느려졌다가 반대로 */
        if(Math.abs(B.sv)>.99 && B.strT<B.strL-.6 && wallAhead(a, wx, wz, 1)){ B.str=-B.str; B.strT=B.strL=BM.str0+Math.random()*(BM.str1-BM.str0); B.los=la; } }   /* 옆걸음 앞이 벽 = 벽에 비비지 않고 일찍 뒤집음 (전: 벽을 따라 미끄러지다 툭 꺾임) */
      if(a.onG && W.t==="melee" && L>5 && L<11 && Math.random()<dt*1.2) slide=true; }
    else { B.sv+=(B.str-B.sv)*Math.min(1, dt*2/BM.strB); B.los=null; }
    /* 가고 싶은 방향(크기 포함)을 0.15초 동안 부드럽게 */
    { const k=1-Math.exp(-dt/BM.ease); B.wx=(B.wx||0)+(wx*wl-(B.wx||0))*k; B.wz=(B.wz||0)+(wz*wl-(B.wz||0))*k; const m=Math.hypot(B.wx,B.wz); if(m>.02){ wx=B.wx/m; wz=B.wz/m; wl=Math.min(1,m); } else { wx=wz=0; wl=0; }
      const hs=Math.hypot(a.v.x,a.v.z); if(a.onG && hs>1.2 && wl>0 && (a.v.x*wx+a.v.z*wz)/hs<-.1) wl=0; }   /* 95° 넘게 돌아서야 하면 먼저 멈췄다가 (달리면서 확 꺾지 않게) */
    /* 점프 = ① 막힘 ② 앞에 올라설 턱(0.55~1.3m · 2초에 한 번까지) ③ 맞았을 때 피하기(4초에 한 번까지 · 20%) */
    B.stuckT+=dt; if(B.stuckT>.9){ if(wl>.3 && a.p.distanceTo(B.lastP)<.45){ jump=true; B.pathT=0; B.str=-B.str; B.roam=null; } B.stuckT=0; B.lastP.copy(a.p); }
    if(!jump && a.onG && wl>.5 && time.t>(B.lgT||0)){ const lx=a.p.x+wx*.5, lz=a.p.z+wz*.5, up=groundY(lx,lz)-a.p.y, along=a.v.x*wx+a.v.z*wz; if(up>STEP && up<BM.ledge && ((along<1.5 && wl>.8) || (tg && tg.p.y>a.p.y+STEP)) && free({x:lx, y:a.p.y+up+.02, z:lz}, HH)){ jump=true; B.lgT=time.t+BM.ledgeCD; } }   /* 턱에 막혔거나(앞으로 잘 못 감) 상대가 그 위에 있을 때만 */
    if(a.lastHit!==B.hit0){ B.hit0=a.lastHit; if(!jump && a.onG && time.t-a.lastHit<.25 && time.t>(B.dgT||0) && Math.random()<BM.dodgeP){ jump=true; B.dgT=time.t+BM.dodgeCD; } }
    moveAct(a, wx, wz, wl*(a.spT>0?1.3:1), jump && a.onG, slide, slide, dt);
    /* 고개: 달리는 방향을 0.2초 늦게 (겨눌 때는 아래 조준이 이김) */
    { const hs=Math.hypot(a.v.x,a.v.z), rd=hs>1 ? Math.atan2(-a.v.x,-a.v.z) : wl>.2 ? Math.atan2(-wx,-wz) : null; if(B.hd==null) B.hd=a.yaw; if(rd!=null) B.hd+=angN(rd-B.hd)*(1-Math.exp(-dt/BM.head)); B.hd=angN(B.hd); }
    /* 조준: 몸으로 천천히 · 흔들림(쉬움일수록 큼) */
    let ty=wl>.2?B.hd:a.yaw, tp=0;
    if(tg && (B.see || B.last)){ const c=B.see?new V3(tg.p.x, tg.p.y+.85*(tg.h/HH), tg.p.z):B.last.clone(), e=eyeOf(a); if(W.t==="proj"){ c.y-=.6; } if(ab) c.copy(ab); const v=c.clone().sub(e), L=v.length();
      B.eT-=dt; if(B.eT<=0){ const tv=Math.hypot(tg.v.x,tg.v.z), k=D.err*(1+Math.min(1.2,tv/8))*D2R; B.ex=(Math.random()*2-1)*k; B.ey=(Math.random()*2-1)*k*.6; B.eT=.25+Math.random()*.35; }
      ty=Math.atan2(-v.x,-v.z)+B.ex; tp=Math.asin(Math.max(-1,Math.min(1,v.y/L)))+B.ey+(W.t==="proj"?Math.min(.35,L*.012):0); }
    const dy=angN(ty-a.yaw); a.yaw+=Math.sign(dy)*Math.min(Math.abs(dy), D.turn*dt); a.pitch+=(tp-a.pitch)*Math.min(1,dt*D.turn*.8);
    /* 쏘기 */
    a.cd-=dt; if(tg && B.see){ B.react-=dt; if(B.react<=0 && a.cd<=0 && a.prot<=0){ const e=eyeOf(a), c=ab?ab.clone():new V3(tg.p.x,tg.p.y+.8*(tg.h/HH),tg.p.z), L=c.distanceTo(e), ok=W.t==="melee"?L<W.rng+.3:L<W.rng*(W.t==="hs"&&W.k==="shot"?.9:1);
        if(ok && Math.abs(angN(Math.atan2(-(c.x-e.x),-(c.z-e.z))-a.yaw))<.22) fire(a, e, dirOf(a.yaw, a.pitch)); } }
    /* 모습 */
    const G=a.G; G.position.set(a.p.x, a.p.y, a.p.z); if(a.c){ const c=a.c; c.face=a.yaw+Math.PI; c.moving=Math.hypot(a.v.x,a.v.z)>1.2 && a.onG && !a.sl; try{ animChar(c, dt); }catch(e){}
      c.g.rotation.y=a.yaw+Math.PI; c.g.rotation.x=a.sl?-.55:0; c.g.position.y=a.sl?.15:0;
      if(c.armR){ c.armR.rotation.x=-Math.PI/2-a.pitch*.8; c.armR.rotation.z=0; } if(c.armL){ c.armL.rotation.x=-1.25-a.pitch*.6; c.armL.rotation.z=-.35; } reactVis(a, dt); }
    if(a.bk){ const B=a.bk, hs=Math.hypot(a.v.x,a.v.z), mv=hs>1.2 && a.onG && !a.sl; B.t+=dt*(mv?Math.min(14,5+hs*1.1):0); const sw=mv?Math.sin(B.t)*.8:0;
      B.legL.rotation.x=a.onG?sw:-.55; B.legR.rotation.x=a.onG?-sw:.35;
      B.g.rotation.set(a.sl?-.6:0, a.yaw+Math.PI, 0); B.g.position.y=a.sl?.25:(mv?Math.abs(Math.cos(B.t))*.05:0);
      B.head.rotation.set(-a.pitch*.5,0,0); a.hk=Math.max(0,(a.hk||0)-dt*7); hold(a, a.pitch, a.hk); bkReact(a, dt); }
    a.bub.visible=a.prot>0; drawTag(a.tag, a.soak, a.wi); }

  /* ════ 👫 같이 하기 (최대 6명 · 모자라면 봇) ════ */
  let NETR=null; const PEER={};
  const idOf=a=>a.me?(NETR?NETR.code:"me"):a.net?a.code:"b"+a.i;
  const actorOf=id=>{ if(!id) return null; if(NETR && id===NETR.code) return me; if(id.charAt(0)==="b" && /^b\d$/.test(id)) return ACT.find(a=>a.bot && a.i===+id.slice(1))||null; return PEER[id]||null; };
  const hostCode=()=>{ const h=(NETR&&NETR.d&&NETR.d.h)||{}, L=NETR?NETR.live(true).map(p=>p.k):[]; return L.indexOf(h.c)>=0?h.c:L[0]; };
  function mkPeer(k, p){ const a=mkAct({net:true, code:k, nm:(p.n||"친구").slice(0,8), prot:0}); a.tp=new V3(p.x||0,p.y||0,p.z||0); a.p.copy(a.tp); a.lf=p.f|0; a.trk=MG.track ? MG.track() : null; a.st0=null;
    let c=null; if(!BLOCKY || !BKJ){ try{ c=buildAvatar(p.av||{}); c.t=0; c.blinkT=2; c.act="idle"; }catch(e){ c=null; } } const G=new THREE.Group(); scene.add(G); a.G=G;
    if(c){ c.g.scale.setScalar(AVK); G.add(c.g); a.c=c; c.g.traverse(m=>{ if(m.isMesh) m.castShadow=!api.low; }); }
    a.gun=new THREE.Group(); if(c && c.armR){ c.armR.add(a.gun); a.gun.position.set(.05,-.235,0); a.gun.scale.setScalar(.7); } gunModel(a.gun, p.wi|0, true); a.gw=p.wi|0;
    a.tag=nameTag("👫 "+a.nm); a.tag.position.y=2.15; G.add(a.tag); blobOf(a); const bub=new THREE.Mesh(new THREE.SphereGeometry(1.15,16,12), new THREE.MeshBasicMaterial({color:0x9fe8ff, transparent:true, opacity:.25, depthWrite:false})); bub.position.y=.95; G.add(bub); a.bub=bub; bub.visible=false;
    PEER[k]=a; return a; }
  function netStart(h, peers){ sweep(); if(FUN) FUN.reset(); ACT.length=0; ACT.push(me); me.kills=0; me.deaths=0; me.soak=0; me.wi=0; me.lastHit=-9; me.dmgBy.clear(); const ro=h.ro && h.ro.length ? h.ro : peers.map(p=>p.k);
    if(ro.indexOf(NETR.code)<0){ api.msg("🙈 시작할 때 자리에 못 들어갔어요<small>다음 판에 같이 해요</small>", 2200); try{ NETR.leave(true); }catch(e){} phase="room"; return; }
    if(h.map && h.map!==MAPK) setMap(h.map); D=DIFF[h.df]||DIFF.normal; const ks=ro.filter(k=>k!==NETR.code).slice(0,5);
    ks.forEach(k=>{ const p=(NETR.d.p||{})[k]||{}; const a=mkPeer(k, p); a.seat=Math.max(0, ro.indexOf(k)); a.sk=p.sn||BKS[a.seat%BKS.length]; bkSkin(a); });
    const md=h.md==="team"||h.md==="duel"?h.md:"gun", nb=Math.max(0, (md==="duel"?2:md==="team"?8:6)-1-ks.length), f0=(h.seed>>>0)%64, rk=ro.slice(0,6); me.seat=Math.max(0, rk.indexOf(NETR.code)); const used=ACT.map(a=>skinK(a)), SK=BKS.filter(k=>used.indexOf(k)<0).concat(BKS);   /* 봇은 아이들이 안 고른 캐릭터로 (모든 기기 같은 차례) */ BOTL.slice(0,nb).forEach((a,j)=>{ a.seat=rk.length+j; a.sk=SK[j%SK.length]; bkSkin(a); ACT.push(a); a.G.visible=true; a.rb=!NETR.authority(); });
    if(PT){ PT.start(md, h.tx); PT.third=!!SET.tps; waterCol(PT.on); } if(PT && PT.on) giveKit(); vmSet(me.wi); fireIc(); drawLadder(); BOTL.slice(0,nb).forEach((a,j)=>{ spawn(a, rk.length+j, f0); a.prot=0; });
    spawn(me, Math.max(0, rk.indexOf(NETR.code)), f0); me.prot=0; time.st=h.st+INTRO*1000+3000; botTrkClear(); hostK=hostCode(); drawBoard(); intro(h.st); }
  function netNode(){ return {av:api.av||{}, x:+me.p.x.toFixed(2), y:+me.p.y.toFixed(2), z:+me.p.z.toFixed(2), yw:+me.yaw.toFixed(2), pt:+me.pitch.toFixed(2), wi:me.wi, sn:me.sk||"", ...(PT && PT.on?{tp:me.tpt|0, sr:me.stkT|0, st:[me.deaths|0, Math.round(me.dmgN||0), Math.round(me.run||0)]}:{}), al:me.alive?1:0, sl:me.sl?1:0, f:me.fc|0, kl:me.kills, sk:Math.round(me.soak), su:me.su>0?1:0, sh:me.sh>0?1:0}; }
  function onEv(e){ if(time.over) return; const by=actorOf(e.by), from=new V3(e.fx||0,1.4,e.fz||0);
    if(e.k==="hit"){ hurt(me, e.dm, by||{nm:"친구", net:true}, e.xw<0?e.xw:e.wi|0, !!e.hd, from, true); }
    else if(e.k==="hitb"){ const b=ACT.find(a=>a.bot && a.i===e.i); if(b) hurt(b, e.dm, by, e.xw<0?e.xw:e.wi|0, !!e.hd, from, true); }
    else if(e.k==="kill"){ me.kills++; me.chain=0; killFx(e.vic); if(PT && PT.on){ PT.credit(actorOf(e.vi)||{nm:e.vic}, me, e.wi|0, !!e.hd, !!e.kg); return; } if((e.wi|0)>=LAST && me.wi>=LAST){ declareWin(me); return; } up(me); }
    else if(e.k==="bkill"){ const b=ACT.find(a=>a.bot && a.i===e.i); if(!b) return; b.kills++; if(PT && PT.on){ PT.credit(actorOf(e.vi)||{nm:e.vic}, b, e.wi|0, !!e.hd, !!e.kg); return; } if((e.wi|0)>=LAST && b.wi>=LAST){ declareWin(b); return; } up(b); } }
  let hostK=null; const botTrkClear=()=>ACT.forEach(a=>{ if(a.bot){ if(a.trk && a.trk.clear) a.trk.clear(); else if(a.trk) a.trk.b.length=0; a.st0=null; } });
  function netApply(dt){ if(!NETR || !NETR.d || (phase!=="play" && phase!=="intro")) return; const d=NETR.d, host=NETR.authority();
    Object.keys(PEER).forEach(k=>{ const a=PEER[k], p=(d.p||{})[k]; if(!p || NETR.now()-(p.t||0)>10000){ if(a.G.visible){ a.G.visible=false; a.alive=false; } return; }
      a.tp.set(p.x||0,p.y||0,p.z||0); a.ty=p.yw||0; a.pitch=p.pt||0; a.kills=p.kl|0; a.soak=p.sk|0; a.sl=!!p.sl; a.h=a.sl?HS:HH; a.sh=p.sh?1:0; if(p.tp!=null){ a.tpt=Math.max(a.tpt|0, p.tp|0); a.stkT=p.sr|0; if(p.st){ a.deaths=p.st[0]|0; a.dmgN=p.st[1]|0; a.run=p.st[2]|0; } } { const su=p.su?1:0, gw=su?16:p.wi|0; a.su=su; a.wi=p.wi|0; if(gw!==a.gw){ a.gw=gw; gunModel(a.gun, su?6:a.wi, true); } }
      const al=!!p.al; if(al && !a.alive){ a.alive=true; a.dead=0; a.p.copy(a.tp); a.G.visible=true; if(a.trk) a.trk.b.length=0; } else if(!al && a.alive){ a.alive=false; a.dead=0; if(PT && PT.on && !a.fg) PT.fell(a, null); }
      if(a.trk && p.t && p.t!==a.st0){ a.st0=p.t; a.trk.push(p.t, [a.tp.x, a.tp.y, a.tp.z, a.ty]); }   /* (v714) 새로 온 자리만 쌓음 → netVis 가 부드럽게 이어 그림 */ 
      if((p.f|0)>a.lf){ a.lf=p.f|0; if(a.alive){ const e=eyeOf(a), dd=dirOf(a.yaw, a.pitch), r=trace(a, e, dd, wpn(a).rng); a.fc=(a.fc|0)+1; a.dz=wpn(a).k==="duo"?(a.dz>0?-1:1):0; a.hk=1; if(wpn(a).t==="melee") { a.hzT=time.t-.05; a.hzQ=1; } else stream(muzzle(a), e.clone().addScaledVector(dd, Math.min(r.t, wpn(a).rng)), 1, wpn(a).t==="beam", false, a, holdT(wpn(a))); { const q=STR[STR.length-1]; if(q){ q.tm=a.tm; if(a.su>0) q.rb=1; } } if(e.distanceTo(me.p)<22) api.sfx.shot(WP[a.wi].k, true); } } });
    /* 봇: 방장이 움직이고 나머지는 받아서 그림 */
    { const hk=hostCode(); if(hk!==hostK){ if(hostK!=null) botTrkClear(); hostK=hk; } }   /* (v753) 방장이 바뀜 = 봇 자리를 보내는 기기(시계)가 바뀜 → 받은 줄을 비우고 새 방장 것부터 (전: 옛 방장 시각 기준으로 늦게 그리거나 새 것을 「옛것」으로 버림) */
    if(host){ ACT.forEach(a=>{ if(!a.bot) return; if(a.rb && a.brain){ const B=a.brain; B.hd=a.yaw; B.wx=B.wz=0; B.hit0=a.lastHit; B.stuckT=0; B.lastP.copy(a.p); B.pathT=0; } a.rb=false; });   /* (v753) 내가 새 방장 = 받아 그리던 자리에서 봇 머리를 이어받음 (옛 길·옛 방향은 버림) */ NETR.bT=(NETR.bT||0)-dt; if(NETR.bT<=0){ NETR.bT=.12; const tb=NETR.now(); NETR.put("b", ACT.filter(a=>a.bot).map(a=>[a.i, +a.p.x.toFixed(2), +a.p.y.toFixed(2), +a.p.z.toFixed(2), +a.yaw.toFixed(2), +a.pitch.toFixed(2), a.wi, a.alive?1:0, a.sl?1:0, a.fc|0, a.kills, Math.round(a.soak), tb, a.su>0?1:0, a.sh>0?1:0].concat(PT && PT.on?[a.tpt|0, a.stkT|0, a.deaths|0, Math.round(a.dmgN||0), Math.round(a.run||0)]:[]))); } }
    else { (d.b||[]).forEach(r=>{ if(!r) return; const a=ACT.find(x=>x.bot && x.i===r[0]); if(!a) return; a.rb=true; a.tp=a.tp||new V3(); a.tp.set(r[1],r[2],r[3]); a.ty=r[4]; a.pitch=r[5]; a.sh=r[14]?1:0; { const su=r[13]?1:0; if(r[6]!==a.wi || su!==(a.su>0?1:0)){ a.wi=r[6]; a.su=su; gunModel(a.gun, su?6:a.wi, true); } } a.kills=r[10]; a.soak=r[11]; if(r[15]!=null){ a.tpt=Math.max(a.tpt|0, r[15]|0); a.stkT=r[16]|0; a.deaths=r[17]|0; a.dmgN=r[18]|0; a.run=r[19]|0; } a.sl=!!r[8]; a.h=a.sl?HS:HH;
        const al=!!r[7]; if(al && !a.alive){ a.alive=true; a.dead=0; a.p.copy(a.tp); a.G.visible=true; if(a.trk) a.trk.b.length=0; } else if(!al && a.alive){ a.alive=false; a.dead=0; if(PT && PT.on && !a.fg) PT.fell(a, null); }
        if(MG.track){ a.trk=a.trk||MG.track(); const bt=r[12]||(r[1]+","+r[3]+","+r[4]); if(bt!==a.st0){ a.st0=bt; const Lb=a.trk.b[a.trk.b.length-1]; if(r[12] && Lb && r[12]/1000<Lb.st-.5){ if(a.trk.clear) a.trk.clear(); else a.trk.b.length=0; }   /* (v753 검토) 0.5초 넘게 거꾸로 간 시각 = 보내는 기기(시계)가 바뀜 — 방장 바뀜을 먼저 본 뒤 남은·늦게 온 옛 방장 자리가 줄에 들어가 있으면 새 방장 것을 모두 「옛것」으로 버리던 것 */ a.trk.push(r[12]||NETR.now(), [r[1], r[2], r[3], r[4]]); } }   /* 방장이 0.12초마다 · 옛 방장(시각 없음) = 받은 시각 */
        if((r[9]|0)>(a.lf|0)){ a.lf=r[9]|0; if(a.alive){ const e=eyeOf(a), dd=dirOf(a.yaw, a.pitch), q=trace(a, e, dd, wpn(a).rng); a.fc=(a.fc|0)+1; a.dz=wpn(a).k==="duo"?(a.dz>0?-1:1):0; a.hk=1; if(wpn(a).t==="melee") { a.hzT=time.t-.05; a.hzQ=1; } else stream(muzzle(a), e.clone().addScaledVector(dd, Math.min(q.t, wpn(a).rng)), 1, wpn(a).t==="beam", false, a, holdT(wpn(a))); { const q=STR[STR.length-1]; if(q){ q.tm=a.tm; if(a.su>0) q.rb=1; } } if(e.distanceTo(me.p)<22) api.sfx.shot(WP[a.wi].k, true); } } }); }
    if(d.h && d.h.win && !time.over && PT && PT.on){ PT.win=[d.h.win.a|0, d.h.win.b|0]; time.over=true; finishTeam(); } else if(d.h && d.h.win && !time.over){ const w=actorOf(d.h.win.c)||{nm:d.h.win.n}; win(w); } }
  /* 받아서 그리는 사람·봇 (부드럽게 따라감 · 넘어짐) */
  const TRA=[0,0,0,1];
  function netVis(a, dt){ if(!a.tp) return; let mvS=-1;
    if(a.alive){ const sm=a.trk && a.trk.b.length ? a.trk.smooth(null, TRA) : null;
      if(sm){ /* (v714) 받은 자리를 시간 맞춰 이어 그림 — 예전 lerp(dt×12)는 0.25초마다 몰려 와서 뛰었다 멈췄다(툭툭) */ const k=1/Math.max(dt,1e-3); a.v.set((sm[0]-a.p.x)*k*.18, 0, (sm[2]-a.p.z)*k*.18); a.p.set(sm[0], sm[1], sm[2]); a.yaw=sm[3]; mvS=a.trk.speed(); a.onG=a.p.y<.05 || Math.abs(a.tp.y-a.p.y)<.08; }
      else { a.v.subVectors(a.tp, a.p).multiplyScalar(1/Math.max(dt,1e-3)*.18); a.p.lerp(a.tp, Math.min(1, dt*12)); let dy=angN(a.ty-a.yaw); a.yaw+=dy*Math.min(1,dt*14); a.onG=a.p.y<.05 || Math.abs(a.tp.y-a.p.y)<.05; } }
    else a.dead+=dt;
    if(!a.alive && PT && PT.on && a.bk){ if(!PT.flyTick(a, dt)) a.G.visible=false; return; }
    const G=a.G; G.position.set(a.p.x,a.p.y,a.p.z); a.bub.visible=false; drawTag(a.tag, a.soak, a.wi);
    if(!a.alive){ const k=Math.min(1.5, a.dead*6); if(a.bk){ a.bk.g.rotation.x=-k; } else if(a.c){ a.c.g.rotation.x=-Math.min(1.4,k); } if(a.dead>1.1) G.visible=false; return; }
    G.visible=true; if(a.c){ const c=a.c; c.face=a.yaw+Math.PI; c.moving=(mvS>=0 ? mvS>.6 : Math.hypot(a.tp.x-a.p.x, a.tp.z-a.p.z)>.03) && a.onG && !a.sl; try{ animChar(c, dt); }catch(e){} c.g.rotation.y=a.yaw+Math.PI; c.g.rotation.x=a.sl?-.55:0; c.g.position.y=a.sl?.15:0;
      if(c.armR){ c.armR.rotation.x=-Math.PI/2-a.pitch*.8; c.armR.rotation.z=0; } if(c.armL){ c.armL.rotation.x=-1.25-a.pitch*.6; c.armL.rotation.z=-.35; } reactVis(a, dt); }
    if(a.bk){ const B=a.bk, mv=mvS>=0 ? mvS>.6 : Math.hypot(a.tp.x-a.p.x, a.tp.z-a.p.z)>.03; B.t+=dt*(mv?11:0); const sw=mv?Math.sin(B.t)*.8:0; B.legL.rotation.x=sw; B.legR.rotation.x=-sw; B.g.rotation.set(a.sl?-.6:0, a.yaw+Math.PI, 0); B.g.position.y=a.sl?.25:0; B.head.rotation.set(-a.pitch*.5,0,0); a.hk=Math.max(0,(a.hk||0)-dt*7); hold(a, a.pitch, a.hk); bkReact(a, dt); } }
  const mapTag=h=>{ const M=MAPS[h && h.map]||MAPS.pool; return (MDN[h && h.md]||MDN.gun)+' · '+M.nm; };
  const MDN={team:"팀 대결", duel:"1 대 1 결투", gun:"무기 사다리"};
  function goCo(){ if(PR) pracEnd(); if(PT) PT.start("gun"); waterCol(false); CO=true; phase="room"; menuUI("room"); const md=SET.mode==="duel"||SET.mode==="gun"?SET.mode:"team";
    /* (v776) 방 이름표를 새로(mgs) — 새 놀이를 모르는 옛 화면 아이가 팀 대결 방에 들어와 혼자 다른 규칙으로 놀지 않게 */
    NETR=MG.room(api, {pre:"mgs", title:"물총 "+MDN[md], ic:"💦", max:md==="duel"?2:6, fill:1, keep:1, own:1, h:()=>({df:SET.diff, map:MAPK, md, mx:md==="duel"?2:6, tx:"s"}), tag:mapTag, opts:h=>h.md==="team"?[{k:"tx", v:[["s","모두 같은 편"],["v","편 나누기"]]}]:[], back:()=>{ const R0=NETR; NETR=null; try{ R0.dispose(); }catch(e){} CO=false; phase="menu"; setMap(SET.map); menuUI("main"); }});
    NETR.node=netNode; NETR.onEv=onEv; NETR.onFeed=f=>{ if(f && f.x==="rn"){ if(PT) PT.onNet(f); return; } if(f && f.t==="pk" && f.x){ if(FUN) FUN.net(f); return; } if(f && f.t==="pk"){ const q=PKS.find(x=>x.id===f.i); if(q) pkDrop(q); return; } feedAdd(f.a, f.b, f.ic, false); }; NETR.onStart=(h, peers)=>netStart(h, peers);
    /* (v731) 시작할 때 자리표를 방장이 정해 모두 같은 것을 씀 (전: 기기마다 「10초 안에 소식 온 친구」 → 느린 와이파이면 어떤 화면엔 친구가 끝까지 안 보이고 봇 수도 달라 봇 번호가 어긋남 · 컬러팡 v729 와 같은 문제) */
    { const st0=NETR.start; NETR.start=async()=>{ const d=NETR.d||{}, t=NETR.now(); let ro=Object.keys(d.p||{}).filter(k=>k===NETR.code || (d.p[k] && t-(d.p[k].t||0)<20000)); if(ro.indexOf(NETR.code)<0) ro.push(NETR.code); { const mx=(d.h && d.h.mx)||6; ro=ro.sort(); if(ro.length>mx) ro=[NETR.code].concat(ro.filter(k=>k!==NETR.code)).slice(0,mx).sort(); }
      try{ NET.patch(NETR.path+"/h", {ro}).catch(()=>{}); }catch(e){} if(NETR.d && NETR.d.h) NETR.d.h.ro=ro; return st0(); }; } }   /* 자리표는 기다리지 않고 같이 보냄 (시작 세기가 늦어지지 않게) */
  /* (v776) 판을 새로 시작하기 전에 앞 판에서 남은 것 모두 치움 (전: 날아가던 풍선 · 켜진 멈춤 · 확대가 다음 판에 남음) */
  function sweep(){ BAL.splice(0).forEach(b=>scene.remove(b.m)); STR.length=0; PAR.length=0; PKS.slice().forEach(q=>pkDrop(q)); DN.slice().forEach(dnRm); FEED.length=0; drawFeed(); kcOff(); podOff(); paused=false; zoom=0; deadCam=0; killT=0; streak=0; eKill.classList.remove("on"); eCnt.textContent=""; root.classList.remove("aEnd","aDd"); me.su=0; me.sh=0; me.spT=0; me.chain=0; me.hold=0; me.jbuf=0; me.v.set(0,0,0); time.over=false; time.t=0; }
  const BWP=[3,2,1,4,3,6,0,2]; function giveKit(){ ACT.forEach(a=>{ if(a.net) return; a.wi=a.me?kitWi():BWP[((a.i|0)+1)%BWP.length]; if(a.bot && a.gun) gunModel(a.gun, a.wi, true); }); }   /* 팀 대결 · 1 대 1 = 고른 물총으로 끝까지 */
  function beginSolo(){ if(PR) pracEnd();   /* (v734) 연습장 중에 메뉴에서 바로 시작해도 연습 안내·숨긴 시계가 남지 않게 */ sweep(); ACT.concat(BOTL).forEach(a=>ghost(a,false)); CO=false; D=DIFF[SET.diff]||DIFF.normal; me.seat=0; const md=SET.mode||"team", DB=md==="duel"?BOTL[(Math.random()*BOTL.length)|0]:null, SK=BKS.filter(k=>k!==skinK(me)); ACT.length=0; ACT.push(me);
    BOTL.forEach((a,i)=>{ a.seat=a.i+1; a.sk=SK[i%SK.length]; bkSkin(a); a.rb=false; if(DB && a!==DB){ a.alive=false; a.G.visible=false; return; } ACT.push(a); a.G.visible=true; });
    /* (v731) 새 판은 모두 처음부터 (전: 같은 화면에서 다시 시작하면 봇이 앞 판 단계 그대로 → 몇 초 만에 끝) */
    ACT.forEach(a=>{ a.wi=0; a.kills=0; a.asst=0; a.deaths=0; a.soak=0; a.spT=0; a.su=0; a.sh=0; a.lastHit=-9; a.dmgBy.clear(); if(a.bot && a.gun) gunModel(a.gun, 0, true); });
    if(PT){ PT.start(md); PT.third=!!SET.tps; waterCol(PT.on); } if(FUN) FUN.reset(); if(PT && PT.on) giveKit(); vmSet(me.wi); fireIc(); drawLadder();
    { const f0=Math.floor(Math.random()*64); ACT.filter(a=>a.bot).forEach((a,i)=>{ spawn(a, i+1, f0); a.prot=0; }); spawn(me, 0, f0); me.prot=0; } time.left=PT && PT.on ? PT.LEN : MATCH; drawBoard(); intro(0); }

  /* ════ 🎯 연습장 (v731) — 걷기 → 둘러보기 → 풍선 5개 → 슬라이드 점프 (1분쯤) · 처음 한 번 🪙5 · 사용자 「연습장 + 따라잡기」 ════ */
  const PRK="hyeng_proto_arena_prac";
  const prDone=()=>{ try{ return !!(typeof store==="function" ? store(PRK) : JSON.parse(localStorage.getItem(PRK)||"null")); }catch(e){ return false; } };
  const prSave=()=>{ try{ if(typeof store==="function") store(PRK, 1); else localStorage.setItem(PRK, "1"); }catch(e){} };
  const PRS=[["🕹","왼쪽을 끌어서 <b>⭕ 동그라미</b>까지 걸어가요"],["👀","오른쪽을 끌어서 <b>🎈 풍선</b>을 찾아요"],["💦","<b>🎈 풍선 5개</b>를 맞혀요"],["🛝","달리면서 <b>슬라이드</b> → 바로 <b>점프</b>!"]];
  let PR=null; const PBG=new THREE.SphereGeometry(.42,16,12), PSG=new THREE.CylinderGeometry(.012,.012,.9,4), PMG=new THREE.TorusGeometry(.95,.09,8,32), PGM=new THREE.MeshBasicMaterial({color:0xffd23f, transparent:true, opacity:.35, depthWrite:false}); disp.push(PBG, PSG, PMG, PGM);
  function prFree(x, z){ const y=groundY(x, z); return Math.abs(x)<23 && Math.abs(z)<23 && free({x, y, z}, HH) && free({x, y:y+.05, z}, HH) && !PADS.some(([px,pz])=>Math.hypot(px-x,pz-z)<1.8); }
  /* (v734) 크롬 실제 화면: 워터파크에서 ⭕ 가 다리 위(2.4m)에 놓여 아래에서는 다리 옆면만 보였음 → 먼저 내가 선 바닥과 같은 높이 · 없으면 예전처럼
     (v750) 무릎 높이도 막힘 없이 = 걸어서만 갈 수 있는 곳 (낮은 상자 너머 동그라미 X) */
  function prSpot(dist, ang){ for(const lv of [1, 0]) for(const d of [dist, dist*.8, dist*.6, dist*1.2, dist*.45]) for(const da of [0,.3,-.3,.6,-.6,1,-1,1.5,-1.5]){ const y=me.yaw+ang+da, x=me.p.x-Math.sin(y)*d, z=me.p.z-Math.cos(y)*d, gy=groundY(x,z);
      if((!lv || Math.abs(gy-me.p.y)<.3) && prFree(x,z) && sees(new V3(me.p.x, me.p.y+1.5, me.p.z), new V3(x, gy+1.5, z)) && sees(new V3(me.p.x, me.p.y+.45, me.p.z), new V3(x, gy+.45, z))) return [x, z]; } return [me.p.x, me.p.z]; }
  function prBal(x, z, h, c){ const y=groundY(x,z)+h, g=new THREE.Group(), b=new THREE.Mesh(PBG, gmat(c)); b.scale.set(1,1.18,1); g.add(b); const s=new THREE.Mesh(PSG, gmat(0xffffff)); s.position.y=-.92; g.add(s); g.position.set(x, y, z); scene.add(g); const o={g, c:new V3(x, y, z), t:Math.random()*6, y0:y}; PR.bal.push(o); return o; }
  function prHit(o, d, maxT){ if(!PR || !PR.bal.length) return null; let best=null, bt=maxT; for(const b of PR.bal){ const t=raySph(o, d, b.c, .52); if(t>0 && t<bt){ bt=t; best=b; } } if(!best) return null;
    burst(best.c.clone(), 26, 1.2); try{ api.sfx.splash(); api.sfx.hit(false); }catch(e){} hitT=.18; hitHead=false; hmPop(); scene.remove(best.g); PR.bal.splice(PR.bal.indexOf(best), 1); if(PR.look===best) PR.look=null; if(PR.step>=1) PR.n++; prDraw(); return {t:bt}; }
  function prDraw(good){ if(!PR) return; const st=Math.min(PR.step, PRS.length-1);
    ePr.innerHTML='<div class="dots">'+PRS.map((s,i)=>'<i class="'+(i<PR.step || (i===PR.step && good)?"d":i===PR.step?"c":"")+'">'+(i<PR.step || (i===PR.step && good)?"✔":s[0])+'</i>').join("")+'</div><div class="tx">'+(good?'잘했어요! ✨':PRS[st][1]+(PR.step===2?' <span class="n">'+Math.min(5,PR.n)+' / 5</span>':''))+'</div><button class="sk" data-pr="skip">⏭ 건너뛰기</button>'; }
  function prNext(){ PR.step++; PR.wait=0; const st=PR.step;
    if(st===0){ const s=prSpot(6.5, 0); const m=new THREE.Group(), r=new THREE.Mesh(PMG, gmat(0xffc53d)); r.rotation.x=Math.PI/2; r.position.y=.08; m.add(r); const gl=new THREE.Mesh(new THREE.CylinderGeometry(.95,.95,1.6,24,1,true), PGM); gl.position.y=.8; m.add(gl); m.position.set(s[0], groundY(s[0],s[1]), s[1]); scene.add(m); PR.mk=m; }
    else if(st===1){ const s=prSpot(7.5, 2.5); PR.look=prBal(s[0], s[1], 1.9, 0xff5a7a); }
    else if(st===2){ PR.n=0; const C=[0xff5a7a,0x46b3ff,0xffd23f,0x5ee36b,0xb28dff]; if(!PR.look && !PR.bal.length) PR.look=null; const L=PR.bal.length; for(let i=L;i<5;i++){ const s=prSpot(8+((i*3)%4), (i%2?1:-1)*(.35+.3*i)); prBal(s[0], s[1], 1.4+(i%3)*.5, C[i]); } }
    else if(st>=PRS.length){ prFinish(); return; }
    prDraw(); }
  function prOk(){ PR.wait=1; try{ api.sfx.clear(); }catch(e){} ePr.classList.remove("ok"); void ePr.offsetWidth; ePr.classList.add("ok"); prDraw(true);
    if(PR.mk){ burst(PR.mk.position.clone().setY(PR.mk.position.y+.5), 24, 1.2); scene.remove(PR.mk); PR.mk=null; } }
  function prTick(dt){ if(!PR) return; PR.t+=dt; for(const b of PR.bal){ b.t+=dt; b.g.position.y=b.y0+Math.sin(b.t*1.6)*.12; b.c.y=b.g.position.y; b.g.rotation.y+=dt*.6; }
    if(PR.mk){ PR.mk.rotation.y+=dt*1.5; const s=1+Math.sin(PR.t*5)*.06; PR.mk.scale.set(s,1,s); }
    if(PR.wait>0){ PR.wait-=dt; if(PR.wait<=0) prNext(); return; }
    const st=PR.step;
    if(st===0 && PR.mk){ if(Math.hypot(me.p.x-PR.mk.position.x, me.p.z-PR.mk.position.z)<1.3) prOk(); }
    else if(st===1){ if(!PR.look) prOk(); else { const v=PR.look.c.clone().sub(eyeOf(me)).normalize(); if(v.angleTo(dirOf(me.yaw, me.pitch))<.17) prOk(); } }
    else if(st===2){ if(PR.n>=5 || !PR.bal.length) prOk(); }
    else if(st===3){ if(me.sl) PR.slT=1; else PR.slT=Math.max(0,(PR.slT||0)-dt); if(PR.slT>0 && !me.onG && me.v.y>1.5 && Math.hypot(me.v.x,me.v.z)>6.5) prOk(); } }
  function pracStart(){ CO=false; if(PR) pracEnd(); sweep(); if(PT) PT.start("gun"); waterCol(false); if(FUN) FUN.reset(); ACT.length=0; ACT.push(me); BOTL.forEach(a=>{ a.alive=false; a.G.visible=false; });
    me.wi=0; me.kills=0; me.soak=0; vmSet(0); fireIc(); drawLadder(); spawn(me); me.prot=0; time.cd=0; time.over=false; time.left=MATCH; time.t=0;
    phase="prac"; api.menu=false; menuUI("play"); root.classList.add("aPrac"); PR={step:-1, t:0, n:0, bal:[], mk:null, look:null, wait:0, slT:0}; prNext(); showHint(); }
  function pracEnd(){ if(!PR) return; PR.bal.forEach(b=>scene.remove(b.g)); if(PR.mk) scene.remove(PR.mk); PR=null; root.classList.remove("aPrac"); ePr.style.display=""; hintOff(); }
  function prFinish(){ const first=!prDone(); if(first){ try{ TECO.addCoin(5); }catch(e){} prSave(); } ePr.style.display="none"; try{ api.sfx.win ? api.sfx.win() : api.sfx.up(); }catch(e){} card("prdone", first); }

  /* ════ 화면 글자(HUD) ════ */
  const hud=api.hud;
  hud.innerHTML=`<style>
#mgUI .aCx{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}
#mgUI .aCx i{position:absolute;background:#fff;border-radius:2px;box-shadow:0 0 0 1.5px rgba(20,30,60,.55)}
#mgUI .aCx .h{width:10px;height:3px;top:-1.5px} #mgUI .aCx .v{width:3px;height:10px;left:-1.5px}
#mgUI .aCx .d{width:4px;height:4px;left:-2px;top:-2px;border-radius:50%}
#mgUI .aHm{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;pointer-events:none;opacity:0}
#mgUI .aHm:before,#mgUI .aHm:after{content:"";position:absolute;left:15px;top:0;width:4px;height:34px;background:#fff;border-radius:2px;transform:rotate(45deg);box-shadow:0 0 0 1.5px rgba(20,30,60,.5)}
/* (v730) 🎯 저격 조준경 — 사용자 「저격총이 줌하면 에임이 없더라」 (전: 줌하면 조준점이 사라지고 총도 숨어서 어디를 쏘는지 모름) */
#mgUI .aScope{position:absolute;inset:0;pointer-events:none;opacity:0;--r:min(42vh,42vw);transition:transform .12s}
#mgUI .aScope::before{content:"";position:absolute;inset:-2px;background:radial-gradient(circle at 50% 50%,transparent 0,transparent calc(var(--r) - 1px),#0e1830 calc(var(--r) + 2px))}
#mgUI .aScope .ring{position:absolute;left:50%;top:50%;width:calc(var(--r)*2);height:calc(var(--r)*2);margin:calc(var(--r)*-1) 0 0 calc(var(--r)*-1);border-radius:50%;box-shadow:inset 0 0 0 5px #0e1830,inset 0 0 0 7px rgba(255,255,255,.35),inset 0 0 46px rgba(14,24,48,.5)}
#mgUI .aScope .h,#mgUI .aScope .v{position:absolute;left:50%;top:50%;background:linear-gradient(var(--d),#0e1830 0,#0e1830 43%,transparent 43%,transparent 57%,#0e1830 57%)}
#mgUI .aScope .h{--d:90deg;width:calc(var(--r)*2);height:2px;margin:-1px 0 0 calc(var(--r)*-1)} #mgUI .aScope .v{--d:180deg;height:calc(var(--r)*2);width:2px;margin:calc(var(--r)*-1) 0 0 -1px}
#mgUI .aScope .tk{position:absolute;left:50%;top:50%;width:calc(var(--r)*.6);height:calc(var(--r)*.6);margin:calc(var(--r)*-.3) 0 0 calc(var(--r)*-.3);border-radius:50%;border:2px dashed rgba(14,24,48,.55)}
#mgUI .aScope .dot{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#ff3b5c;box-shadow:0 0 0 2px #fff,0 0 8px rgba(255,59,92,.8);transition:background .1s,transform .1s}
#mgUI .aScope b{position:absolute;left:50%;top:calc(50% + var(--r)*.55);transform:translateX(-50%);font-weight:900;font-size:15px;color:#fff;background:rgba(14,24,48,.62);border-radius:12px;padding:3px 12px;white-space:nowrap}
#mgUI .aScope.old b{display:none}
#mgUI .aScope.kick{transform:translateY(10px) scale(1.02)}
/* (v730) 맞히면 X 가 크게 「톡」 */
#mgUI .aHm.pop{animation:aHmPop .2s cubic-bezier(.2,1.4,.4,1)} @keyframes aHmPop{from{transform:scale(1.7) rotate(-12deg)}to{transform:scale(1) rotate(0)}}
@media (prefers-reduced-motion:reduce){ #mgUI .aHm.pop{animation:none} #mgUI .aScope{transition:none} #mgUI .aScope.kick{transform:none} }
#mgUI .aHm:after{transform:rotate(-45deg)} #mgUI .aHm.hd:before,#mgUI .aHm.hd:after{background:#ffd23f}
#mgUI .aWet{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(ellipse at center, rgba(70,170,255,0) 45%, rgba(40,140,255,.55) 100%)}
#mgUI .aDir{position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;pointer-events:none;opacity:0}
#mgUI .aDir i{position:absolute;left:50%;top:-6px;width:46px;height:16px;margin-left:-23px;border-radius:50% 50% 0 0;background:rgba(40,150,255,.85);box-shadow:0 0 10px rgba(40,150,255,.8)}
#mgUI .aTop{position:absolute;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:4px;pointer-events:none}
#mgUI .aClock{background:rgba(20,30,60,.55);border-radius:12px;padding:3px 12px;font-size:18px;font-family:var(--en);font-weight:900}
#mgUI .aLad{display:flex;gap:3px} #mgUI .aLad b{width:24px;height:24px;border-radius:8px;background:rgba(20,30,60,.4);display:flex;align-items:center;justify-content:center;font-size:14px;font-weight:400;opacity:.55}
#mgUI .aLad b.d{opacity:.35;filter:grayscale(1)} #mgUI .aLad b.c{opacity:1;background:#ff8466;transform:scale(1.2);box-shadow:0 2px 0 #d9604a}
#mgUI .aBd{position:absolute;right:max(8px,env(safe-area-inset-right));top:calc(56px + env(safe-area-inset-top));background:rgba(20,30,60,.45);border-radius:12px;padding:5px 8px;font-size:13px;line-height:1.5;pointer-events:none;min-width:104px}
#mgUI .aBd div{display:flex;gap:6px;justify-content:space-between} #mgUI .aBd .me{color:#ffd23f}
#mgUI .aFd{position:absolute;left:max(8px,env(safe-area-inset-left));top:calc(56px + env(safe-area-inset-top));font-size:13px;line-height:1.6;pointer-events:none}
#mgUI .aFd div{background:rgba(20,30,60,.45);border-radius:10px;padding:1px 8px;margin-bottom:3px;width:max-content}
#mgUI .aFd .me{background:rgba(255,132,102,.75)}
#mgUI .aWpn{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(20,30,60,.5);border-radius:14px;padding:4px 12px;font-size:15px;pointer-events:none;white-space:nowrap}
#mgUI .aWpn small{opacity:.8}
#mgUI .aSoak{position:absolute;left:50%;bottom:calc(46px + env(safe-area-inset-bottom));transform:translateX(-50%);width:150px;height:10px;border-radius:6px;background:rgba(20,30,60,.5);overflow:hidden;pointer-events:none}
#mgUI .aSoak i{display:block;height:100%;width:0;background:linear-gradient(90deg,#7fd3ff,#2f7fff)}
#mgUI .aCnt{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);font-size:84px;font-family:var(--en);font-weight:900;text-shadow:0 5px 0 rgba(0,0,0,.25);pointer-events:none}
#mgUI .aDead{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(40,140,255,0) 48%,rgba(30,120,240,.5) 100%);pointer-events:none;opacity:0;transition:opacity .25s;z-index:3}
#mgUI .aDead .kc{position:absolute;left:50%;bottom:calc(15% + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;align-items:center;gap:12px;box-sizing:border-box;padding:8px 12px 8px 8px;border-radius:20px;background:rgba(10,18,44,.88);border:3px solid #14284b;box-shadow:0 0 0 2.5px rgba(255,255,255,.9),0 6px 16px rgba(6,14,40,.35);color:#fff;width:max-content;max-width:calc(100vw - 24px);animation:kcIn .32s cubic-bezier(.2,1.4,.4,1)}
@keyframes kcIn{from{transform:translate(-50%,40px) scale(.8);opacity:0}}
#mgUI .aDead .w{width:62px;height:62px;border-radius:14px;background:linear-gradient(180deg,#8fe3ff,#2f9bff);display:grid;place-items:center;flex:none} #mgUI .aDead .w img{width:112%;max-width:none}
#mgUI .aDead .t{min-width:0;text-align:left} #mgUI .aDead .t b{display:block;font-size:23px;font-weight:900;line-height:1.15;color:#ffe14d;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:44vw} #mgUI .aDead .t small{font-size:14.5px;opacity:.95;white-space:nowrap}
#mgUI .aDead .rg{position:relative;width:52px;height:52px;flex:none} #mgUI .aDead .rg svg{width:100%;height:100%;transform:rotate(-90deg)} #mgUI .aDead .rg circle{fill:none;stroke:rgba(255,255,255,.2);stroke-width:5} #mgUI .aDead .rg .f{stroke:#59d8ff;stroke-linecap:round;stroke-dasharray:113} #mgUI .aDead .rg i{position:absolute;inset:0;display:grid;place-items:center;font-style:normal;font-family:var(--en);font-weight:900;font-size:23px}
#mgUI.aDd .mgB,#mgUI.aDd .aCx,#mgUI.aDd .aHm,#mgUI.aDd .aDir,#mgUI.aDd .aWet,#mgUI.aDd .aSoak,#mgUI.aDd .aWpn,#mgUI.aDd .aLv,#mgUI.aDd .aKill{opacity:0!important}
@media (orientation:portrait){ #mgUI .aDead .kc{bottom:calc(17% + env(safe-area-inset-bottom))} }
@media (max-height:440px) and (orientation:landscape){ #mgUI .aDead .kc{bottom:calc(18px + env(safe-area-inset-bottom))} #mgUI .aDead .w{width:50px;height:50px} }
@media (min-width:700px) and (min-height:900px), (min-width:1000px) and (min-height:700px){ #mgUI .aDead .kc{zoom:1.35} }
@media (prefers-reduced-motion:reduce){ #mgUI .aDead .kc{animation:none} }
#mgUI .aHint{position:absolute;left:50%;bottom:calc(74px + env(safe-area-inset-bottom));transform:translateX(-50%);font-size:13px;background:rgba(20,30,60,.45);border-radius:10px;padding:4px 10px;pointer-events:none;white-space:nowrap}
#mgUI .mgB[data-b=fire]{right:max(22px,calc(env(safe-area-inset-right) + 14px));bottom:calc(130px + env(safe-area-inset-bottom));width:98px;height:98px;font-size:40px;background:rgba(255,132,102,.5)}
#mgUI .mgB[data-b=jump]{right:max(18px,calc(env(safe-area-inset-right) + 10px));bottom:calc(36px + env(safe-area-inset-bottom));width:80px;height:80px;font-size:16px}
#mgUI .mgB[data-b=slide]{right:max(112px,calc(env(safe-area-inset-right) + 104px));bottom:calc(30px + env(safe-area-inset-bottom));width:68px;height:68px;font-size:13px}
#mgUI .mgB[data-b=fire2]{left:max(20px,calc(env(safe-area-inset-left) + 12px));bottom:calc(200px + env(safe-area-inset-bottom));width:64px;height:64px;font-size:26px;background:rgba(255,132,102,.4)}
#mgUI .mgX{display:none}
#mgUI.aMenuOn .mgHud>*:not(style),#mgUI.aMenuOn .mgB,#mgUI.aMenuOn .mgJoy,#mgUI.aMenuOn .mgJoyH,#mgUI.aMenuOn .mgTop,#mgUI.aMenuOn .aPzB{display:none!important}
#mgUI.aBs0 .mgB{scale:.82} #mgUI.aBs2 .mgB{scale:1.2}
#mgUI .aPzB{position:absolute;left:max(10px,env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top));pointer-events:auto;border:0;background:rgba(20,30,60,.55);color:#fff;font:inherit;font-size:15px;border-radius:14px;padding:8px 12px;min-height:40px}
#mgUI .aM{position:absolute;inset:0;pointer-events:none;display:none;color:#fff}
#mgUI.aMenuOn .aM{display:block}
#mgUI .aSide{position:absolute;left:0;top:0;bottom:0;width:min(400px,50vw);box-sizing:border-box;padding:calc(12px + env(safe-area-inset-top)) 22px calc(12px + env(safe-area-inset-bottom)) max(18px,calc(env(safe-area-inset-left) + 10px));background:linear-gradient(90deg,rgba(8,24,66,.9) 0%,rgba(8,24,66,.74) 72%,rgba(8,24,66,0) 100%);display:flex;flex-direction:column;justify-content:center;gap:9px;pointer-events:auto}
#mgUI .aLogo b{display:block;font-family:var(--en);font-weight:900;font-size:38px;line-height:.95;letter-spacing:.01em;color:#fff;text-shadow:0 3px 0 #2f7fff,0 6px 0 rgba(0,0,0,.25)}
#mgUI .aLogo span{display:block;font-size:14.5px;opacity:.9;margin-top:6px}
#mgUI .aBig{display:flex;flex-direction:column;align-items:flex-start;border:0;border-radius:18px;padding:9px 16px;font:inherit;color:#fff;text-align:left;min-height:58px;box-shadow:0 5px 0 rgba(0,0,0,.28);cursor:pointer}
#mgUI .aBig span{font-size:21px;line-height:1.2} #mgUI .aBig small{font-size:13px;opacity:.95}
#mgUI .aBig.solo{background:linear-gradient(135deg,#ffa06b,#ff6a4d)} #mgUI .aBig.co{background:linear-gradient(135deg,#55b6ff,#2f6fff)}
#mgUI .aBig:active,#mgUI .aRow button:active,#mgUI .aMaps button:active{transform:translateY(3px)}
#mgUI .aMaps{display:flex;gap:6px}
#mgUI .aMaps button{flex:1;min-width:0;border:2px solid rgba(255,255,255,.22);background:rgba(255,255,255,.1);color:#fff;border-radius:14px;font:inherit;font-size:12.5px;padding:4px 2px;min-height:50px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1.15;word-break:keep-all}
#mgUI .aMaps button i{font-style:normal;font-size:20px} #mgUI .aMaps button.on{border-color:#ffd23f;background:rgba(255,210,63,.24);box-shadow:0 0 0 2px rgba(255,210,63,.35)}
#mgUI .aRow{display:flex;gap:6px}
#mgUI .aRow button{flex:1;border:0;border-radius:14px;background:rgba(255,255,255,.16);color:#fff;font:inherit;font-size:21px;min-height:52px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}
#mgUI .aRow button small{font-size:12px;margin-top:2px}
#mgUI .aMe{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:calc(12px + env(safe-area-inset-bottom));background:rgba(8,24,66,.62);border-radius:14px;padding:6px 12px;text-align:right;pointer-events:none}
#mgUI .aMe b{display:block;font-weight:400;font-size:17px} #mgUI .aMe small{font-size:12.5px;opacity:.9}
#mgUI.aIntro .aSide,#mgUI.aIntro .aMe,#mgUI.aRoom .aSide,#mgUI.aRoom .aMe{display:none}
/* (v766) 사용자: 「중등도 하는거라 좀더 로블록같은느낌이면좋겠어」 → 「B로 하고」 — 물총 아레나 첫 화면: 진짜 맵(블록 사람 물싸움)이 뒤에 보이고, 굵은 로고 · 어두운 반투명 창 · 초록 시작 · 무기 8칸. 다른 오락실 게임은 그대로 */
#mgUI .puM.rb{background:linear-gradient(180deg,rgba(6,12,34,.62),rgba(6,12,34,.2) 22%,rgba(6,12,34,0) 38%);font-family:"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif;color:#fff}
#mgUI .puM.rb .puBar .puBtn,#mgUI .puM.rb .puCoin{background:rgba(10,16,34,.7);border:1.5px solid rgba(255,255,255,.2);box-shadow:none;color:#fff;border-radius:14px;font-weight:700}
#mgUI .puM.rb .puCoin b{font-family:inherit}
#mgUI .puM.rb .puTtl{align-self:flex-start;text-align:left;padding:0 0 0 clamp(14px,4vw,36px);margin-top:clamp(20px,4.6vw,40px)}   /* 기울인 로고의 오른쪽 끝이 올라가도 「섬으로」 줄과 안 겹치게 */
#mgUI .puM.rb .puTtl h2{display:block;min-width:0;max-width:none;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:#fff;font-weight:900;font-size:clamp(34px,min(14vw,15vh),112px);line-height:1;letter-spacing:-.03em;white-space:nowrap;transform:rotate(-3deg);transform-origin:0 100%;text-shadow:0.050em 0.000em 0 #0b1736,0.046em 0.019em 0 #0b1736,0.035em 0.035em 0 #0b1736,0.019em 0.046em 0 #0b1736,0.000em 0.050em 0 #0b1736,-0.019em 0.046em 0 #0b1736,-0.035em 0.035em 0 #0b1736,-0.046em 0.019em 0 #0b1736,-0.050em 0.000em 0 #0b1736,-0.046em -0.019em 0 #0b1736,-0.035em -0.035em 0 #0b1736,-0.019em -0.046em 0 #0b1736,-0.000em -0.050em 0 #0b1736,0.019em -0.046em 0 #0b1736,0.035em -0.035em 0 #0b1736,0.046em -0.019em 0 #0b1736,0 .1em 0 #0b1736,0 .16em .22em rgba(0,0,0,.45)}
#mgUI .puM.rb .puTtl h2::before,#mgUI .puM.rb .puTtl h2::after{content:none}
#mgUI .puM.rb .puTtl p{display:inline-block;margin:clamp(10px,2.4vw,20px) 0 0 4px;padding:.38em .8em .44em;background:#ffd21e;color:#0b1736;font-weight:900;font-size:clamp(13px,2.9vw,23px);transform:rotate(-3deg) skewX(-10deg);transform-origin:0 0;text-shadow:none;border-radius:0}
#mgUI .puM.rb .puHero{flex:1 1 0;min-height:0}
#mgUI .puM.rb .puChip{background:rgba(10,16,34,.7);border:1.5px solid rgba(255,255,255,.2);box-shadow:none;color:rgba(255,255,255,.86);font-weight:700}
#mgUI .puM.rb .puChip b{color:#fff;font-family:inherit}
#mgUI .puM.rb .puPanel{background:rgba(7,11,24,.86);border:0;border-radius:22px 22px 0 0;box-shadow:none}
#mgUI .puM.rb .puPanel::before,#mgUI .puM.rb .puPanel::after{content:none}
/* 세로 = 아래 전체가 어두운 판(위쪽은 맵이 비침) · 가로 = 둥근 판만 (옆으로 맵과 물싸움이 보임) */
@media (orientation:portrait){
#mgUI .puM.rb .puPanel{width:100%;max-width:none;align-items:center;background:linear-gradient(180deg,rgba(7,11,24,0),rgba(7,11,24,.9) 58px,#070b18 100px);border-radius:0;padding-top:26px;margin-bottom:0;box-shadow:0 60px 0 #070b18}
#mgUI .puM.rb .puPanel>*{width:min(100%,640px);box-sizing:border-box}
}
@media (orientation:landscape){
#mgUI .puM.rb .aHotC{display:none}
#mgUI .puM.rb .aHot{margin-bottom:4px}
#mgUI .puM.rb .puTtl{margin-top:26px}
#mgUI .puM.rb .puTtl h2{font-size:clamp(34px,min(8vw,11vh),90px)}
}
@media (orientation:landscape) and (max-height:520px){
#mgUI .puM.rb .aHot,#mgUI .puM.rb .aHotC,#mgUI .puM.rb .puTtl p{display:none}
#mgUI .puM.rb .puTtl{max-width:none;padding:0 12px;margin-top:10px}
#mgUI .puM.rb .puTtl h2{font-size:clamp(28px,13vh,54px);transform:rotate(-2deg);transform-origin:50% 50%}
}
#mgUI .aHot{display:flex;gap:clamp(3px,1vw,8px);justify-content:center}
#mgUI .aHot i{position:relative;flex:0 1 66px;min-width:0;aspect-ratio:1;border-radius:12px;background:rgba(10,16,34,.76) center/72% no-repeat;border:2px solid rgba(255,255,255,.2);font-style:normal}
#mgUI .aHot i b{position:absolute;left:5px;top:1px;font-size:12px;font-weight:700;color:rgba(255,255,255,.8)}
#mgUI .aHot i.gd{border-color:#ffd21e;background-color:rgba(60,44,0,.74);box-shadow:0 0 14px rgba(255,210,30,.55)}
#mgUI .aHot i::after{content:"";position:absolute;inset:-4px;border-radius:14px;border:3px solid #fff;opacity:0;animation:aHotS 4.8s steps(1) infinite}
#mgUI .aHot i.gd::after{border-color:#ffd21e}
#mgUI .aHot i:nth-child(2)::after{animation-delay:0.6s}#mgUI .aHot i:nth-child(3)::after{animation-delay:1.2s}#mgUI .aHot i:nth-child(4)::after{animation-delay:1.8s}#mgUI .aHot i:nth-child(5)::after{animation-delay:2.4s}#mgUI .aHot i:nth-child(6)::after{animation-delay:3.0s}#mgUI .aHot i:nth-child(7)::after{animation-delay:3.6s}#mgUI .aHot i:nth-child(8)::after{animation-delay:4.2s}
@keyframes aHotS{0%{opacity:1}12.5%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){#mgUI .aHot i::after{animation:none}}
#mgUI .aHotC{margin:5px 0 3px;text-align:center;font-size:clamp(12px,2.2vw,17px);font-weight:700;color:rgba(255,255,255,.9)}
#mgUI .aHotC b{color:#ffd21e;margin-right:8px}
#mgUI .puM.rb .puTwo{grid-template-columns:1.55fr 1fr;gap:12px}
#mgUI .puM.rb .puBtn.pk{background:linear-gradient(180deg,#22e487,#00b862);border:0;border-radius:16px;box-shadow:0 6px 0 #007a43;color:#fff;font-weight:900;text-shadow:0 2px 0 rgba(0,80,40,.5)}
#mgUI .puM.rb .puBtn.pk.sec{background:linear-gradient(180deg,#4aa3ff,#1f6fe6);box-shadow:0 6px 0 #164fae;text-shadow:0 2px 0 rgba(10,40,110,.5)}
#mgUI .puM.rb .puBtn.pk span,#mgUI .puM.rb .puBtn.pk b{font-weight:900}
#mgUI .puM.rb .puBtn.pk small{color:rgba(255,255,255,.9);font-weight:700;text-shadow:none}
#mgUI .puM.rb .puSeg{gap:10px}
#mgUI .puM.rb .puSeg button{display:flex;align-items:flex-end;justify-content:flex-start;padding:0 0 6px 10px;min-height:62px;border:2px solid rgba(255,255,255,.22);border-radius:12px;background:#1a2748 center/cover no-repeat;color:#fff;font-weight:900;text-shadow:0 1px 0 #000,0 0 6px rgba(0,0,0,.8)}
#mgUI .puM.rb .puSeg button[data-sg=pool]{background-image:linear-gradient(rgba(4,8,22,0) 30%,rgba(4,8,22,.78)),url(../assets/mg/arena/m-pool.webp)}
#mgUI .puM.rb .puSeg button[data-sg=sand]{background-image:linear-gradient(rgba(4,8,22,0) 30%,rgba(4,8,22,.78)),url(../assets/mg/arena/m-sand.webp)}
#mgUI .puM.rb .puSeg button[data-sg=toy]{background-image:linear-gradient(rgba(4,8,22,0) 30%,rgba(4,8,22,.78)),url(../assets/mg/arena/m-toy.webp)}
#mgUI .puM.rb .puSeg button.on{border:3px solid #00d977;box-shadow:0 0 0 3px rgba(0,217,119,.28)}
#mgUI .puM.rb .puTile{flex-direction:row;gap:8px;min-height:54px!important;padding:6px 10px;border:1.5px solid rgba(255,255,255,.2);border-radius:14px;background:rgba(10,16,34,.72);box-shadow:none;color:#fff}
#mgUI .puM.rb .puTile .pic{width:38px!important;height:38px!important;margin:0;border-radius:10px;font-size:22px!important;background-color:rgba(255,255,255,.1)!important}
#mgUI .puM.rb .puTile b{font-weight:700}
/* (v765) 사용자 12-24 「같이 하기 할 때 스크롤로 내려야」 — 여기서 방 창을 왼쪽 가운데(top:50%)로 옮겼는데 기본 bottom:0 이 남아 창 높이가 화면 절반 → 가로로 든 휴대폰에서 「게임 시작」·「방 나가기」가 스크롤 아래(0% 보임) · 무대(MST)도 16px 틈에 찌그러짐 → 다른 게임과 같은 자리(가로 = 오른쪽 · 세로 = 아래)를 씀 */
#mgUI .aVs{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:none;text-align:center;pointer-events:none;width:min(560px,calc(100vw - 24px))}
#mgUI.aIntro .aVs{display:block}
#mgUI .aVs h2{font-weight:900;font-size:44px;margin:0;text-shadow:0 4px 0 #2f6fff,0 7px 0 rgba(0,0,0,.25);animation:aPop .45s cubic-bezier(.2,1.6,.4,1) both}
#mgUI .aVs .mp{display:inline-block;font-size:17px;margin:6px 0 10px;background:rgba(8,24,66,.7);border-radius:12px;padding:3px 12px}
#mgUI .aVs .ps{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
#mgUI .aVs .ps span{background:rgba(8,24,66,.8);border:2px solid rgba(255,255,255,.45);border-radius:14px;padding:5px 11px;font-size:15.5px;animation:aPop .35s cubic-bezier(.2,1.6,.4,1) both}
#mgUI .aVs .ps span.me{background:#ff8466;border-color:#fff} #mgUI .aVs .ps span.fr{background:#2f8cff}
#mgUI .aVs .rl{margin-top:12px;font-size:15px;background:rgba(8,24,66,.66);display:inline-block;border-radius:12px;padding:5px 12px;animation:aPop .4s .8s both}
@keyframes aPop{from{transform:scale(.4);opacity:0}to{transform:scale(1);opacity:1}}
#mgUI .aCardW{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(58,36,30,.5);pointer-events:auto;z-index:45}
#mgUI .aCardW.on{display:flex}
#mgUI .aCard{width:min(470px,calc(100vw - 28px));max-height:calc(100% - 20px);overflow:auto;box-sizing:border-box;background:#fff8ea;color:#4b3527;border-radius:24px;border:3px solid #cfae7e;padding:12px 16px 14px;position:relative;box-shadow:0 10px 0 rgba(0,0,0,.15)}
#mgUI .aCard h3{margin:2px 0 4px;font-size:22px;font-weight:400;text-align:center}
#mgUI .aCard .sub2{color:#9a7e63;font-size:13.5px;text-align:center;margin:2px 0 8px}
#mgUI .aCard .x{position:absolute;right:8px;top:8px;width:42px;height:42px;border:0;border-radius:50%;background:#f0e4cc;color:#4b3527;font-size:18px}
#mgUI .aSet{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px dashed #e6d3b0}
#mgUI .aSet>span{flex:0 0 128px;font-size:15px}
#mgUI .aSeg{display:flex;flex:1;gap:4px}
#mgUI .aSeg button{flex:1;min-width:0;min-height:44px;border:0;border-radius:12px;background:#f0e4cc;color:#4b3527;font:inherit;font-size:14.5px;padding:0 4px}
#mgUI .aSeg button.on{background:#5aa7ff;color:#fff;box-shadow:0 3px 0 #2f7fb3}
#mgUI .aGo{display:block;width:100%;margin-top:12px;border:0;border-radius:16px;min-height:52px;background:#ff8466;color:#fff;font:inherit;font-size:19px;box-shadow:0 4px 0 #d9604a}
#mgUI .aRow2{display:flex;gap:6px;margin-top:8px} #mgUI .aRow2 button{flex:1;border:0;border-radius:14px;min-height:48px;background:#f0e4cc;color:#4b3527;font:inherit;font-size:15px}
#mgUI .aWpL{display:grid;grid-template-columns:1fr 1fr;gap:6px}
#mgUI .aWpL div{background:#f5e8d0;border-radius:14px;padding:6px 8px;display:flex;gap:8px;align-items:center;font-size:13px;line-height:1.3;text-align:left}
#mgUI .aWpL i{font-style:normal;font-size:26px} #mgUI .aWpL b{font-weight:400;font-size:15px;display:block}
#mgUI .aRec{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}
#mgUI .aRec div{background:#f5e8d0;border-radius:14px;padding:8px 4px;text-align:center;font-size:13px} #mgUI .aRec b{display:block;font-size:22px;font-weight:400;color:#ff6a4d}
@media (max-height:440px) and (orientation:landscape){ #mgUI .aSide{gap:6px} #mgUI .aLogo b{font-size:28px} #mgUI .aLogo span{margin-top:3px;font-size:13px} #mgUI .aBig{min-height:50px;padding:6px 14px} #mgUI .aBig span{font-size:18px} #mgUI .aMaps button{min-height:44px} #mgUI .aRow button{min-height:46px;font-size:18px} #mgUI .aSet{padding:4px 0} #mgUI .aSeg button{min-height:40px} }
@media (min-height:700px) and (orientation:landscape){ #mgUI .aSide{width:min(460px,46vw);gap:12px} #mgUI .aLogo b{font-size:52px} #mgUI .aLogo span{font-size:16px} #mgUI .aBig{min-height:70px} #mgUI .aBig span{font-size:25px} #mgUI .aBig small{font-size:14.5px} #mgUI .aMaps button{min-height:62px;font-size:14px} #mgUI .aMaps button i{font-size:26px} #mgUI .aRow button{min-height:62px;font-size:24px} #mgUI .aRow button small{font-size:13.5px} }
@media (orientation:portrait){ #mgUI .aSide{top:auto;width:100%;padding:44px max(16px,env(safe-area-inset-right)) calc(14px + env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left));background:linear-gradient(0deg,rgba(8,24,66,.92) 0%,rgba(8,24,66,.8) 75%,rgba(8,24,66,0) 100%)} #mgUI .aSide>*{max-width:560px;width:100%;margin:0 auto} #mgUI .aMe{top:calc(12px + env(safe-area-inset-top));bottom:auto} }
@media (max-width:520px){ #mgUI .aSet{flex-wrap:wrap} #mgUI .aSet>span{flex-basis:100%} #mgUI .aWpL{grid-template-columns:1fr} #mgUI .aRec{grid-template-columns:1fr 1fr} }
/* (v658) 사용자: 「물총 아레나 … 게임 자체 퀄리티도 올려 줬으면」 — 게임 중 = 섬 스티커(A) · 메뉴 = 게임쇼(B) */
#mgUI .aClock{background:#FFF6E3;color:#4A2E1F;border:3px solid #4A2E1F;border-radius:999px;box-shadow:0 0 0 2px #fff,0 4px 0 2px rgba(74,46,31,.35);padding:0 14px;font-size:20px;display:flex;align-items:center;gap:5px}
#mgUI .aClock.low{background:#FF5A4E;color:#fff;animation:aLow .5s infinite alternate} @keyframes aLow{to{transform:scale(1.1)}}
#mgUI .aTop{gap:7px}
#mgUI .aLad{gap:2px;background:#FFF6E3;border:3px solid #4A2E1F;border-radius:14px;padding:3px 6px;box-shadow:0 0 0 2px #fff,0 4px 0 2px rgba(74,46,31,.35)}
#mgUI .aLad b{background:#efe0c2;width:25px;height:25px;opacity:.8;border-radius:8px}
#mgUI .aLad b.d{opacity:.38} #mgUI .aLad b.c{background:#FF5A4E;box-shadow:0 0 0 2.5px #4A2E1F;transform:scale(1.28);opacity:1;position:relative;z-index:1;animation:aCur .9s infinite alternate} @keyframes aCur{to{transform:scale(1.4)}}
#mgUI .aBd{background:#FFF6E3;color:#4A2E1F;border:3px solid #4A2E1F;border-radius:14px;box-shadow:0 0 0 2px #fff,0 4px 0 2px rgba(74,46,31,.35);padding:4px 10px;font-size:14px;min-width:112px}
#mgUI .aBd .me{color:#e0452f} #mgUI .aBd div+div{border-top:1.5px dashed rgba(74,46,31,.25)}
#mgUI .aFd div{background:#FFF6E3;color:#4A2E1F;border:2px solid #4A2E1F;border-radius:999px;padding:0 10px;box-shadow:0 2px 0 rgba(74,46,31,.35);animation:aFdIn .25s} @keyframes aFdIn{from{transform:translateX(-30px);opacity:0}}
#mgUI .aFd .me{background:#FF8FC4;color:#4A2E1F}
#mgUI .aWpn{background:#FFF6E3;color:#4A2E1F;border:3px solid #4A2E1F;border-radius:999px;box-shadow:0 0 0 2px #fff,0 4px 0 2px rgba(74,46,31,.35);font-size:16px;padding:2px 15px}
#mgUI .aSoak{width:176px;height:16px;border:3px solid #4A2E1F;border-radius:10px;background:#FFF6E3;box-shadow:0 0 0 2px #fff,0 3px 0 2px rgba(74,46,31,.3);bottom:calc(56px + env(safe-area-inset-bottom));overflow:visible}
#mgUI .aSoak i{border-radius:6px;transition:width .12s} #mgUI .aSoak::before{content:"💧";position:absolute;left:-26px;top:-6px;font-size:18px}
#mgUI .aCnt{color:#ffd860;-webkit-text-stroke:12px #0D0F33;paint-order:stroke fill;font-size:118px;transform:translate(-50%,-50%) rotate(-4deg);text-shadow:none}
#mgUI .aHint{background:#FFF6E3;color:#4A2E1F;border:2px solid #4A2E1F;bottom:calc(92px + env(safe-area-inset-bottom))}
#mgUI .aPzB{background:#fff;color:#4A2E1F;border:3px solid #4A2E1F;border-radius:14px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.08),0 4px 0 #4A2E1F;font-family:var(--kr)}
#mgUI .mgB[data-b=fire],#mgUI .mgB[data-b=fire2]{background:#FF5A4E;border:4px solid #4A2E1F;box-shadow:0 0 0 4px #fff,inset 0 -9px 0 rgba(0,0,0,.16),0 6px 0 4px rgba(74,46,31,.4);opacity:.9}
#mgUI .mgB[data-b=jump],#mgUI .mgB[data-b=slide]{background:#FFF6E3;color:#4A2E1F;border:4px solid #4A2E1F;box-shadow:0 0 0 3px #fff,inset 0 -6px 0 rgba(74,46,31,.14),0 5px 0 3px rgba(74,46,31,.4);opacity:.88;font-family:var(--kr);font-weight:400;letter-spacing:0}
#mgUI .mgB[data-b=jump]{font-size:19px} #mgUI .mgB[data-b=slide]{font-size:13px}
#mgUI .mgB.dn{transform:translateY(4px) scale(.95);filter:brightness(1.08)}
#mgUI .aDmg{position:absolute;transform:translate(-50%,-50%);font-family:var(--en);font-weight:900;font-size:24px;color:#fff;-webkit-text-stroke:5px #1d3f8a;paint-order:stroke fill;pointer-events:none;animation:aDmg .65s ease-out forwards;z-index:2}
#mgUI .aDmg.hd{color:#ffe14d;font-size:32px;-webkit-text-stroke:6px #7a3b00}
@keyframes aDmg{0%{transform:translate(-50%,-50%) scale(.4)}25%{transform:translate(-50%,-110%) scale(1.25)}100%{transform:translate(-50%,-260%) scale(.9);opacity:0}}
#mgUI .aKill{top:60%;font-size:28px;display:none;padding:4px 24px} #mgUI .aKill.on{display:block} #mgUI .aKill small{display:block;font-size:14px;opacity:.95;margin-top:-2px}
#mgUI .aSplat{position:absolute;inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 12% 18%,rgba(120,200,255,.85) 0 34px,transparent 36px),radial-gradient(circle at 86% 26%,rgba(120,200,255,.8) 0 46px,transparent 48px),radial-gradient(circle at 22% 78%,rgba(120,200,255,.8) 0 40px,transparent 42px),radial-gradient(circle at 80% 82%,rgba(120,200,255,.85) 0 30px,transparent 32px),radial-gradient(circle at 55% 10%,rgba(120,200,255,.7) 0 22px,transparent 24px)}
#mgUI .aSplat.on{animation:aSplat .9s ease-out} @keyframes aSplat{0%{opacity:1;transform:scale(.7)}30%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(1.06) translateY(30px)}}
#mgUI .mgMsg .aUp{display:inline-block;font-weight:400;font-size:42px;color:#ffd860;-webkit-text-stroke:8px #0D0F33;paint-order:stroke fill;transform:rotate(-3deg);text-shadow:none;white-space:nowrap}
#mgUI .aSide{background:linear-gradient(90deg,rgba(13,15,51,.95) 0%,rgba(30,33,96,.86) 70%,rgba(30,33,96,0) 100%)}
#mgUI .aLogo b{font-family:var(--kr);font-weight:400;font-size:46px;line-height:1.15;letter-spacing:0;color:#ffd860;-webkit-text-stroke:9px #0D0F33;paint-order:stroke fill;text-shadow:none;filter:drop-shadow(0 5px 0 #0D0F33) drop-shadow(0 0 14px rgba(255,201,74,.5));transform:rotate(-3deg);display:inline-block}
#mgUI .aLogo span{display:inline-block;background:rgba(255,255,255,.14);border-radius:999px;padding:3px 12px;margin-top:4px}
#mgUI .aBig{border:3px solid #0D0F33;box-shadow:inset 0 -7px 0 rgba(0,0,0,.2),inset 0 4px 0 rgba(255,255,255,.3),0 5px 0 #0D0F33;text-shadow:0 2px 0 rgba(0,0,0,.25)}
#mgUI .aBig.solo{background:#FF4FA8} #mgUI .aBig.co{background:#2FB5FF}
#mgUI .aMaps button{border:2px solid #FFC94A;background:#262a78;box-shadow:0 4px 0 #0D0F33;border-radius:16px}
#mgUI .aMaps button.on{background:#FFC94A;color:#0D0F33;border-color:#FFC94A;box-shadow:0 0 0 3px #3FD8FF,0 4px 0 #0D0F33}
#mgUI .aRow button{background:#262a78;border:2px solid rgba(255,201,74,.6);box-shadow:0 4px 0 #0D0F33}
#mgUI .aMe{background:#1E2160;border:2px solid #FFC94A;border-radius:16px;box-shadow:0 3px 0 #0D0F33}
#mgUI .aCard{background:#fff9ee;border:2.5px solid #e2c49a;box-shadow:0 7px 0 rgba(90,55,30,.35),0 18px 44px rgba(60,30,20,.35);color:#4a3228}
#mgUI .aGo{background:linear-gradient(#ffc257,#f7932f);border:2.5px solid #d9781f;text-shadow:0 2px 0 rgba(150,70,0,.45);box-shadow:inset 0 3px 0 rgba(255,255,255,.4),0 5px 0 #c4660f}
#mgUI .aSeg button.on{background:#2f9fe0;color:#fff;box-shadow:0 3px 0 rgba(110,72,36,.18);text-shadow:0 1px 0 rgba(20,60,100,.35)}
#mgUI .aVs h2{font-family:var(--kr);font-weight:400;font-size:54px;color:#ffd860;-webkit-text-stroke:10px #0D0F33;paint-order:stroke fill;text-shadow:none;filter:drop-shadow(0 5px 0 #0D0F33)}
#mgUI .aVs .mp,#mgUI .aVs .rl{background:#1E2160;border:2px solid #FFC94A}
@media (max-height:440px) and (orientation:landscape){ #mgUI .aLogo b{font-size:32px;-webkit-text-stroke-width:7px} #mgUI .aLogo span{font-size:12.5px;margin-top:1px} #mgUI .aVs h2{font-size:40px} #mgUI .aKill{font-size:22px;top:62%} }
@media (min-height:700px) and (orientation:landscape){ #mgUI .aLogo b{font-size:58px} }
@media (min-width:700px) and (min-height:900px), (min-width:1000px) and (min-height:700px){ #mgUI .aTop,#mgUI .aBd,#mgUI .aFd,#mgUI .aWpn,#mgUI .aPzB,#mgUI .aSoak{zoom:1.3} #mgUI .aCx{scale:1.3} #mgUI .aKill{zoom:1.3} #mgUI .aDmg{font-size:32px} #mgUI .aHint{bottom:calc(128px + env(safe-area-inset-bottom))} #mgUI.aBs0 .mgB{scale:1.05} #mgUI.aBs1 .mgB{scale:1.3} #mgUI.aBs2 .mgB{scale:1.55} #mgUI .mgB[data-b=fire]{right:max(40px,calc(env(safe-area-inset-right) + 32px));bottom:calc(196px + env(safe-area-inset-bottom))} #mgUI .mgB[data-b=jump]{right:max(36px,calc(env(safe-area-inset-right) + 28px));bottom:calc(58px + env(safe-area-inset-bottom))} #mgUI .mgB[data-b=slide]{right:max(168px,calc(env(safe-area-inset-right) + 160px));bottom:calc(52px + env(safe-area-inset-bottom))} #mgUI .mgB[data-b=fire2]{left:max(36px,calc(env(safe-area-inset-left) + 28px));bottom:calc(270px + env(safe-area-inset-bottom))} }
@media (orientation:portrait){ #mgUI .aBd,#mgUI .aFd{top:calc(100px + env(safe-area-inset-top))} #mgUI .mgB[data-b=fire]{bottom:calc(200px + env(safe-area-inset-bottom))} #mgUI .mgB[data-b=jump]{bottom:calc(106px + env(safe-area-inset-bottom))} #mgUI .mgB[data-b=slide]{bottom:calc(100px + env(safe-area-inset-bottom))} #mgUI .aHint{bottom:calc(310px + env(safe-area-inset-bottom));white-space:normal;text-align:center;width:max-content;max-width:calc(100vw - 30px)} #mgUI .aKill{top:54%} }
/* (v731) 패드 세로: 쏘기 단추가 점프 단추와 겹쳤음(세로 규칙이 패드 규칙을 덮어 씀) · 안내 글은 그 위 */
@media (orientation:portrait) and (min-width:700px) and (min-height:900px){ #mgUI .mgB[data-b=fire]{bottom:calc(252px + env(safe-area-inset-bottom))} #mgUI .mgB[data-b=jump]{bottom:calc(120px + env(safe-area-inset-bottom))} #mgUI .mgB[data-b=slide]{bottom:calc(112px + env(safe-area-inset-bottom))} #mgUI .aHint{bottom:calc(410px + env(safe-area-inset-bottom));font-size:16px} }
/* 좁은 휴대폰 세로: 무기 줄이 「☰ 메뉴」 단추와 겹쳤음 */
@media (orientation:portrait) and (max-width:440px){ #mgUI .aLad b{width:21px;height:21px;font-size:12.5px} #mgUI .aLad{padding:2px 4px} }
/* 낮은 가로 휴대폰: 처음 안내 글이 슬라이드 단추와 겹쳤음 → 위쪽(무기 줄 밑)으로 */
@media (orientation:landscape) and (max-height:430px){ #mgUI .aHint{bottom:auto;top:calc(92px + env(safe-area-inset-top));white-space:normal;text-align:center;width:max-content;max-width:min(560px, calc(100vw - 280px))} }
#mgUI.aEnd .mgHud>*:not(style):not(.puR),#mgUI.aEnd .mgB,#mgUI.aEnd .mgJoy,#mgUI.aEnd .mgJoyH,#mgUI.aEnd .aPzB{display:none!important}
/* (v731) 🎯 연습장 */
#mgUI.aPrac .aClock,#mgUI.aPrac .aLad,#mgUI.aPrac .aBd,#mgUI.aPrac .aFd,#mgUI.aPrac .aSoak,#mgUI.aPrac .aHint,#mgUI.aPrac .aWpn{display:none!important}
#mgUI .aPr{position:absolute;left:50%;top:calc(10px + env(safe-area-inset-top));transform:translateX(-50%);display:none;background:#FFF6E3;color:#4A2E1F;border:3px solid #4A2E1F;border-radius:18px;box-shadow:0 0 0 2px #fff,0 5px 0 2px rgba(74,46,31,.35);padding:7px 14px 7px;text-align:center;pointer-events:none;width:max-content;max-width:calc(100vw - 200px);font-family:var(--kr)}
#mgUI.aPrac .aPr{display:block}
#mgUI .aPr .dots{display:flex;justify-content:center;gap:6px;margin-bottom:4px} #mgUI .aPr .dots i{font-style:normal;width:30px;height:30px;border-radius:50%;background:#efe0c2;display:flex;align-items:center;justify-content:center;font-size:16px;opacity:.6} #mgUI .aPr .dots i.c{background:#FFC53D;opacity:1;transform:scale(1.15);box-shadow:0 0 0 2px #4A2E1F} #mgUI .aPr .dots i.d{background:#7ad48a;opacity:1;color:#fff;font-weight:900}
#mgUI .aPr .tx{font-size:17px;line-height:1.3} #mgUI .aPr .tx b{color:#e2553c;font-weight:400} #mgUI .aPr .n{font-family:var(--en);font-weight:900;color:#2f7fff}
#mgUI .aPr .sk{pointer-events:auto;font:inherit;border:0;border-radius:10px;background:rgba(74,46,31,.12);color:#4A2E1F;font-size:12.5px;padding:3px 10px;margin-top:4px;min-height:28px}
#mgUI .aPr.ok{animation:aPrOk .5s} @keyframes aPrOk{40%{transform:translateX(-50%) scale(1.12)}}
@media (orientation:portrait){ #mgUI .aPr{max-width:calc(100vw - 24px);top:calc(62px + env(safe-area-inset-top))} }
@media (min-width:700px) and (min-height:900px), (min-width:1000px) and (min-height:700px){ #mgUI .aPr{zoom:1.3} }
@media (prefers-reduced-motion:reduce){ #mgUI .aPr.ok{animation:none} }
#mgUI .aCard .aGo2{display:block;width:100%;margin-top:8px;border:0;border-radius:14px;min-height:44px;background:rgba(74,46,31,.1);color:inherit;font:inherit;font-size:16px}
/* ═════ (v750) 새 화면 — 사용자 「UI 들이 너무 성의 없어 · 대충 만든 느낌」 → 「텍스트가 많아서 시야를 가리는 게 너무 많아」
   워터파크 장난감: 구명 튜브 시계 · 물이 차오르는 물길(8단계 · 그림만) · 작은 순위 · 물방울 조준점 · 물통 · 그림 단추 · 안내는 3·2·1 때만 (시안: 가지 mock-arena-ui) */
#mgUI .aTop{flex-direction:row;align-items:center;gap:0}
#mgUI .aClock,#mgUI .aClock.low{position:relative;z-index:2;width:56px;height:56px;padding:0;justify-content:center;border-radius:50%;border:3px solid #14284b;color:#14284b;font-family:var(--en);font-weight:900;font-size:14.5px;letter-spacing:-.03em;
  background:radial-gradient(circle,#fff8ea 0 53%,#14284b 54% 58.5%,transparent 59%),conic-gradient(#ff4b5c 0 12.5%,#fff 0 25%,#ff4b5c 0 37.5%,#fff 0 50%,#ff4b5c 0 62.5%,#fff 0 75%,#ff4b5c 0 87.5%,#fff 0);box-shadow:0 4px 0 #14284b}
#mgUI .aClock.low{color:#ff3b4c}
#mgUI .aLad{--sz:27px;--gp:4px;--cs:40px;--pl:17px;position:relative;margin-left:-10px;height:38px;padding:0 9px 0 var(--pl);gap:var(--gp);align-items:center;border:3px solid #14284b;border-radius:0 999px 999px 0;background:linear-gradient(180deg,rgba(255,255,255,.9),rgba(214,240,255,.82));box-shadow:0 4px 0 #14284b,inset 0 3px 0 rgba(255,255,255,.9)}
#mgUI .aLad i.wt{position:absolute;left:5px;top:6px;bottom:6px;width:calc(var(--pl) - 3px + var(--i,0) * (var(--sz) + var(--gp)) + var(--cs) / 2);border-radius:999px;background:linear-gradient(180deg,#7fe2ff 0,#2cc6f2 45%,#1a8fe8 100%);box-shadow:inset 0 2px 0 rgba(255,255,255,.65);transition:width .45s}
#mgUI .aLad b{position:relative;z-index:1;flex:none;width:var(--sz);height:var(--sz);border-radius:50%;background:#fff;border:2.5px solid #14284b;opacity:1;display:grid;place-items:center;transform:none;box-shadow:none;animation:none;font-size:0}
#mgUI .aLad b img{width:118%;max-width:none;pointer-events:none}
#mgUI .aLad b.d{background:#bdefff;opacity:1;filter:none} #mgUI .aLad b.d::after{content:"";position:absolute;right:-4px;bottom:-4px;width:12px;height:12px;border-radius:50%;border:2px solid #14284b;background:#7be36a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 6.2l2.3 2.3 4.7-4.9' fill='none' stroke='%2314284b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/80% no-repeat}
#mgUI .aLad b.f img{filter:grayscale(1) brightness(1.15) opacity(.45)} #mgUI .aLad b.n{border-style:dashed}
#mgUI .aLad b.c{width:var(--cs);height:var(--cs);margin:-9px 2px 0;border-width:3px;background:radial-gradient(circle at 50% 35%,#fff 0,#fff6cf 70%);box-shadow:0 0 0 4px #ffd23f,0 0 0 6.5px #14284b,0 7px 0 1px rgba(13,27,54,.5);animation:none;transform:none}
#mgUI .aLad b.c img{width:124%} #mgUI .aLad b.c.up{animation:aLadUp .7s cubic-bezier(.34,1.56,.64,1)} @keyframes aLadUp{0%{transform:scale(.4)}60%{transform:scale(1.25)}100%{transform:scale(1)}}
#mgUI .aBd{background:none;border:0;box-shadow:none;padding:0;min-width:0;display:flex;flex-direction:column;align-items:flex-end;gap:3px;color:#fff;font-size:12px;line-height:1}
#mgUI .aBd div,#mgUI .aBd div+div{display:flex;align-items:center;gap:5px;height:22px;padding:0 9px 0 2px;border-radius:999px;background:rgba(20,40,75,.55);border:0}
#mgUI .aBd div.me{color:#fff;background:linear-gradient(180deg,#58d6ff,#2cb6f0);border:2px solid #14284b;height:25px;font-size:13px;text-shadow:0 1px 0 rgba(13,27,54,.45)}
#mgUI .aBd i{font-style:normal;flex:none;width:17px;height:17px;border-radius:50%;border:2px solid #14284b;display:grid;place-items:center;font:900 10px var(--en);color:#14284b;background:#fff;text-shadow:none}
#mgUI .aBd i.g{background:linear-gradient(180deg,#ffe37a,#ffbf1f)} #mgUI .aBd i.s{background:linear-gradient(180deg,#f2f6fb,#c3cfdc)} #mgUI .aBd i.b{background:linear-gradient(180deg,#ffc79a,#e38a4c)}
#mgUI .aBd b{font-family:var(--en);opacity:.9}
#mgUI .aFd div,#mgUI .aFd .me{background:rgba(20,40,75,.55);color:#fff;border:0;box-shadow:none;font-size:11px;padding:1px 9px;border-radius:999px} #mgUI .aFd .me{color:#ffd23f}
#mgUI .aWpn{display:none}
#mgUI .aSoak{left:calc(146px + env(safe-area-inset-left));transform:none;bottom:calc(20px + env(safe-area-inset-bottom));width:116px;height:18px;border:3px solid #14284b;border-radius:999px;background:rgba(255,255,255,.55);box-shadow:0 3px 0 #14284b;overflow:visible}
#mgUI .aSoak i{border-radius:999px;background:linear-gradient(180deg,#8ae6ff,#2cc6f2 50%,#1a7fe0)} #mgUI .aSoak::after{content:"";position:absolute;inset:0;border-radius:999px;pointer-events:none;background:repeating-linear-gradient(90deg,transparent 0 calc(20% - 2px),rgba(20,40,75,.28) calc(20% - 2px) 20%)} #mgUI .aSoak.hot{border-color:#b3122a} #mgUI .aSoak.hot i{background:linear-gradient(180deg,#ff9aa5,#ff4b5c)}
#mgUI .aSoak::before{content:"";position:absolute;left:-22px;top:-4px;width:17px;height:22px;font-size:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 26'%3E%3Cpath d='M10 2 C 14 8.5 17 12.5 17 16.5 A 7 7 0 0 1 3 16.5 C 3 12.5 6 8.5 10 2 Z' fill='%237fe2ff' stroke='%2314284b' stroke-width='2.6' stroke-linejoin='round'/%3E%3Ccircle cx='7.6' cy='16' r='1.9' fill='%23fff'/%3E%3C/svg%3E") center/contain no-repeat}
#mgUI .aCx .h,#mgUI .aCx .v{width:12px;height:16px;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 26'%3E%3Cpath d='M10 2 C 14 8.5 17 12.5 17 16.5 A 7 7 0 0 1 3 16.5 C 3 12.5 6 8.5 10 2 Z' fill='%237fe2ff' stroke='%2314284b' stroke-width='2.6' stroke-linejoin='round'/%3E%3Ccircle cx='7.6' cy='16' r='1.9' fill='%23fff'/%3E%3C/svg%3E") center/contain no-repeat;box-shadow:none;border-radius:0}
#mgUI .aCx .h{top:-8px} #mgUI .aCx .v{left:-6px}
#mgUI .aCx i:nth-child(1){transform:rotate(90deg)} #mgUI .aCx i:nth-child(2){transform:rotate(-90deg)} #mgUI .aCx i:nth-child(3){transform:rotate(180deg)}
#mgUI .aCx .d{width:7px;height:7px;left:-3.5px;top:-3.5px;background:#fff;box-shadow:0 0 0 2px #14284b}
#mgUI .aDmg{font-size:17px;-webkit-text-stroke:4px #14284b;color:#ffd23f} #mgUI .aDmg.hd{font-size:22px}
#mgUI .aKill{top:calc(70px + env(safe-area-inset-top));font-size:18px;padding:2px 16px} #mgUI .aKill small{font-size:12px}
#mgUI .mgB[data-b=fire],#mgUI .mgB[data-b=fire2]{background:radial-gradient(circle at 50% 30%,#ffb067 0,#ff6a2f 45%,#e8402e 100%);border:4px solid #14284b;box-shadow:0 6px 0 #14284b,inset 0 -6px 0 rgba(150,20,10,.35),inset 0 5px 0 rgba(255,255,255,.45);opacity:1;font-size:0}
#mgUI .mgB .aWi{width:84%;pointer-events:none;filter:drop-shadow(0 2px 0 #fff) drop-shadow(0 -2px 0 #fff) drop-shadow(2px 0 0 #fff) drop-shadow(-2px 0 0 #fff)}
#mgUI .mgB[data-b=jump],#mgUI .mgB[data-b=slide]{font-size:0;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M20 6 L32 19 H24.5 V30 H15.5 V19 H8 Z' fill='%232cc6f2' stroke='%2314284b' stroke-width='3' stroke-linejoin='round'/%3E%3Cpath d='M9 35 q5.5 -4 11 0 t11 0' fill='none' stroke='%2314284b' stroke-width='3' stroke-linecap='round'/%3E%3C/svg%3E") center/62% no-repeat,linear-gradient(180deg,#fff,#dff4ff);border:3.5px solid #14284b;box-shadow:0 4px 0 #14284b;opacity:1}
#mgUI .mgB[data-b=slide]{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M5 12 C 14 12, 16 28, 34 28' fill='none' stroke='%2314284b' stroke-width='7.5' stroke-linecap='round'/%3E%3Cpath d='M5 12 C 14 12, 16 28, 34 28' fill='none' stroke='%23ffd23f' stroke-width='3.5' stroke-linecap='round'/%3E%3Cpath d='M27 21.5 L35.5 28 L27 34' fill='none' stroke='%2314284b' stroke-width='3.2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/62% no-repeat,linear-gradient(180deg,#fff,#dff4ff)}
#mgUI .mgB[data-b=fire].dn,#mgUI .mgB[data-b=jump].dn,#mgUI .mgB[data-b=slide].dn{transform:translateY(4px);box-shadow:0 1px 0 #14284b;filter:none}
#mgUI .mgJoyH{font-size:0;border:2.5px solid rgba(20,40,75,.35);background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 110 110'%3E%3Cg fill='none' stroke='%2314284b' stroke-opacity='.5' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M48 15 L55 8 L62 15'/%3E%3Cpath d='M48 95 L55 102 L62 95'/%3E%3Cpath d='M15 48 L8 55 L15 62'/%3E%3Cpath d='M95 48 L102 55 L95 62'/%3E%3C/g%3E%3C/svg%3E") center/100% no-repeat,radial-gradient(circle,rgba(255,255,255,.08) 0,rgba(255,255,255,.26) 70%)}
#mgUI .mgJoy{border-color:rgba(20,40,75,.55);background:rgba(255,255,255,.18)} #mgUI .mgJoy i{background:radial-gradient(circle at 50% 35%,#fff,#d8f1ff);border:3px solid #14284b;box-shadow:0 3px 0 #14284b}
#mgUI .aPzB{width:44px;height:44px;padding:0;border-radius:50%;font-size:0;border:3px solid #14284b;box-shadow:0 3px 0 #14284b;background:linear-gradient(180deg,#fff,#e8f6ff)}
#mgUI .aPzB::before,#mgUI .aPzB::after{content:"";position:absolute;top:12px;width:6px;height:15px;border-radius:3px;background:#14284b} #mgUI .aPzB::before{left:13px} #mgUI .aPzB::after{right:13px}
/* 시작 3·2·1 때만: 손 그림 안내 (움직일 수 없을 때라 가려도 괜찮음) */
#mgUI .aHint.ic{inset:0;left:0;bottom:0;top:0;width:auto;max-width:none;height:auto;text-align:left;transform:none;background:none;border:0;padding:0;white-space:nowrap;pointer-events:none;font-size:14px;color:#fff}
#mgUI .aHint.ic span{position:absolute;display:flex;flex-direction:column;align-items:center;gap:3px;text-shadow:0 2px 0 #14284b,0 0 4px #14284b}
#mgUI .aHint.ic svg{width:44px;height:44px;filter:drop-shadow(0 2px 0 rgba(13,27,54,.6))}
#mgUI .aHint.ic .h1{left:calc(40px + env(safe-area-inset-left));bottom:calc(150px + env(safe-area-inset-bottom))} #mgUI .aHint.ic .h2{left:58%;top:40%} #mgUI .aHint.ic .h3{right:calc(136px + env(safe-area-inset-right));bottom:calc(160px + env(safe-area-inset-bottom))}
#mgUI .aHint.ic .h4{left:50%;top:calc(50% + 70px);transform:translateX(-50%);font-size:15px}
@media (orientation:portrait){ #mgUI .aHint.ic .h3{bottom:calc(300px + env(safe-area-inset-bottom));right:calc(30px + env(safe-area-inset-right))} #mgUI .aHint.ic .h2{left:50%;top:24%;transform:translateX(-50%)} #mgUI .aSoak{left:calc(150px + env(safe-area-inset-left));bottom:calc(36px + env(safe-area-inset-bottom))} }
@media (orientation:portrait) and (max-width:440px){ #mgUI .aLad{--sz:22px;--gp:3px;--cs:34px;--pl:15px;padding-right:6px;height:34px} #mgUI .aLad b.c{margin-top:-7px} #mgUI .aClock,#mgUI .aClock.low{width:50px;height:50px;font-size:12.5px} }
@media (prefers-reduced-motion:reduce){ #mgUI .aLad b.c.up{animation:none} #mgUI .aLad i.wt{transition:none} }
/* (v774) 맞힌 숫자 = 한 사람에 하나 · 이어 맞히면 커짐 */
#mgUI .aDmg,#mgUI .aDmg.hd{font-size:30px;-webkit-text-stroke:7px #14284b;color:#fff;animation:none;transform:translate(-50%,-50%);transition:opacity .28s;line-height:1;letter-spacing:-.02em} #mgUI .aDmg.hd{color:#ffe14d} #mgUI .aDmg.xl{font-size:40px;color:#7fe6ff} #mgUI .aDmg.hd.xl{color:#ffe14d}
#mgUI .aDmg.go{animation:dnGo .2s cubic-bezier(.2,1.5,.4,1)} @keyframes dnGo{from{transform:translate(-50%,-50%) scale(1.55)}} #mgUI .aDmg.off{opacity:0}
#mgUI .aKill{background:none;border:0;box-shadow:none;padding:0;font-size:19px} #mgUI .aKill::before,#mgUI .aKill::after{content:none} #mgUI .aKill span{display:inline-block;background:rgba(10,18,44,.86);border:2.5px solid #14284b;box-shadow:0 0 0 2px rgba(255,255,255,.92);border-radius:999px;padding:3px 15px 4px;color:#fff;text-shadow:none;-webkit-text-stroke:0}
#mgUI .aKill small{font-size:29px;font-weight:900;line-height:1.05;margin:0 0 5px;opacity:1;color:#ffe14d;-webkit-text-stroke:7px #14284b;paint-order:stroke fill;text-shadow:none;transform:rotate(-3deg)} #mgUI .aKill small i{font-style:normal;font-size:14px;margin-left:7px;color:#fff;-webkit-text-stroke:4px #14284b} #mgUI .aKill small.s3{color:#ffb03a;font-size:33px} #mgUI .aKill small.s4{color:#ff7a5c;font-size:36px} #mgUI .aKill small.s5{color:#ff6fc4;font-size:36px}
#mgUI .aLv{position:absolute;left:50%;bottom:calc(74px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:10px;padding:5px 18px 5px 6px;border-radius:18px;background:#ffd23f;border:3px solid #14284b;box-shadow:0 0 0 2px rgba(255,255,255,.95),0 5px 0 2px rgba(20,40,75,.45);color:#14284b;pointer-events:none;opacity:0;transform:translate(-50%,26px) scale(.7);transition:opacity .16s,transform .16s;z-index:2;white-space:nowrap}
#mgUI .aLv.on{opacity:1;transform:translate(-50%,0) scale(1);transition:opacity .1s,transform .3s cubic-bezier(.2,1.6,.4,1)} #mgUI .aLv.last{background:#ff6f8f;color:#fff}
#mgUI .aLv span{width:46px;height:46px;border-radius:12px;background:#fff;display:grid;place-items:center} #mgUI .aLv img{width:112%;max-width:none} #mgUI .aLv b{display:block;font-size:22px;font-weight:900;line-height:1.1} #mgUI .aLv small{font-size:13px;font-weight:700;opacity:.85}
@media (orientation:portrait){ #mgUI .aLv{bottom:calc(306px + env(safe-area-inset-bottom))} }
@media (orientation:portrait) and (max-width:440px){ #mgUI .aLv{bottom:calc(303px + env(safe-area-inset-bottom));padding:3px 14px 3px 4px;gap:8px;border-radius:15px} #mgUI .aLv span{width:36px;height:36px} #mgUI .aLv b{font-size:18px} #mgUI .aLv small{font-size:12px} }
@media (orientation:portrait) and (min-width:700px) and (min-height:900px){ #mgUI .aLv{zoom:1.3;bottom:calc(96px + env(safe-area-inset-bottom))} }
@media (min-width:1000px) and (min-height:700px) and (orientation:landscape){ #mgUI .aLv{zoom:1.3} }
#mgUI.aEnd .aLv{display:none}
/* (v774) 끝 화면 = 3D 시상대 + 까만 판 (전: 크림 종이) */
#mgUI .mgRoomP.rb{background:rgba(7,11,24,.88);border:0;border-radius:22px;bottom:calc(12px + env(safe-area-inset-bottom));width:min(620px,calc(100% - 24px));color:#fff;box-shadow:0 14px 40px rgba(4,10,30,.45);padding:18px 18px 16px;font-family:"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif}
#mgUI .mgRoomP.rb::before,#mgUI .mgRoomP.rb::after{content:none} #mgUI .mgRoomP.rb h4{font-weight:900} #mgUI .mgRoomP.rb h4 small,#mgUI .mgRoomP.rb .sub{color:rgba(255,255,255,.72)}
#mgUI .mgRoomP.rb button{background:rgba(255,255,255,.13);border:0;box-shadow:none;color:#fff;border-radius:14px;font-weight:800;text-shadow:none} #mgUI .mgRoomP.rb button.go{background:#00b06f;box-shadow:0 4px 0 #007a4d} #mgUI .mgRoomP.rb button.go::before,#mgUI .mgRoomP.rb button.go::after{content:none} #mgUI .mgRoomP.rb .rl button{background:#2c7ff0}
#mgUI .mgRoomP.rb .rl .no{border:2px dashed rgba(255,255,255,.28);color:rgba(255,255,255,.72)} #mgUI .mgRoomP.rb .pl span i{border-color:rgba(255,255,255,.35);background-color:rgba(255,255,255,.1)} #mgUI .mgRoomP.rb .pl span.me i{border-color:#ffd23f;box-shadow:none} #mgUI .mgRoomP.rb .pl span.bt{color:rgba(255,255,255,.55)}
@media (orientation:landscape) and (max-height:620px){ #mgUI .mgRoomP.rb{left:auto;right:max(10px,env(safe-area-inset-right));transform:none;width:min(48%,460px);padding:12px;max-height:calc(100% - 20px)} }
#mgUI .puR.rb{background:none;color:#fff;font-family:"Apple SD Gothic Neo","Noto Sans KR","Noto Sans CJK KR","Malgun Gothic",sans-serif;align-items:center;justify-content:flex-end;padding:calc(14px + env(safe-area-inset-top)) calc(22px + env(safe-area-inset-right)) calc(14px + env(safe-area-inset-bottom)) 14px;overflow:hidden}
#mgUI .puR.rb .rays,#mgUI .puR.rb .who{display:none}
#mgUI .puR.rb .box{width:min(46vw,400px);max-height:100%;overflow:auto;margin:0;background:rgba(7,11,24,.88);border:0;border-radius:22px;box-shadow:0 14px 40px rgba(4,10,30,.45);padding:16px;color:#fff;animation:rbIn .4s cubic-bezier(.2,1.2,.4,1)} @keyframes rbIn{from{transform:translateX(60px);opacity:0}}
#mgUI .puR.rb .box::before,#mgUI .puR.rb .box::after{content:none}
#mgUI .puR.rb .stars{position:static;display:flex;justify-content:center;align-items:flex-end;zoom:.56;margin-bottom:4px} #mgUI .puR.rb .stars .puI{margin:0 2px!important;transform:none;filter:none} #mgUI .puR.rb .stars .puI.off{filter:grayscale(1) brightness(.6) opacity(.5)}
#mgUI .puR.rb .rib{position:static;transform:none;display:block;background:none;border:0;box-shadow:none;padding:0;font-size:38px;font-weight:900;line-height:1.1;color:#ffe14d;text-shadow:0 3px 0 rgba(0,0,0,.4)} #mgUI .puR.rb .rib::before,#mgUI .puR.rb .rib::after{content:none} #mgUI .puR.rb .rib.lose{color:#8fe3ff}
#mgUI .puR.rb .sub{color:rgba(255,255,255,.75);font-size:14.5px;margin:3px 0 10px}
#mgUI .puR.rb .rw{flex-wrap:nowrap;gap:7px;margin-bottom:10px} #mgUI .puR.rb .rw .it{flex:1;width:auto;min-width:0;background:rgba(255,255,255,.09);border:0;box-shadow:none;border-radius:14px;padding:6px 3px 7px} #mgUI .puR.rb .rw .it small{color:rgba(255,255,255,.7);font-size:12px;white-space:nowrap} #mgUI .puR.rb .rw .it .e{font-size:26px;line-height:34px} #mgUI .puR.rb .rw .it .nw{border-color:#0b1224}
#mgUI .puR.rb .extra{margin:0 0 10px} #mgUI .puR.rb .puRank{gap:4px} #mgUI .puR.rb .puRank div{background:rgba(255,255,255,.07);border-radius:10px;padding:5px 11px} #mgUI .puR.rb .puRank div.me{background:#ffd23f;color:#14284b;font-weight:800} #mgUI .puR.rb .puRank img{height:22px;vertical-align:-5px;margin:-4px 2px -4px 0}
#mgUI .puR.rb .prog{color:rgba(255,255,255,.75);margin:0 2px 11px;font-size:13.5px} #mgUI .puR.rb .prog .b{height:10px;border:0;background:rgba(255,255,255,.14)} #mgUI .puR.rb .prog .b i{background:#ffd23f}
#mgUI .puR.rb .bt .puBtn{background:rgba(255,255,255,.13);border:0;box-shadow:none;color:#fff;border-radius:14px;text-shadow:none;min-height:48px;font-weight:800} #mgUI .puR.rb .bt .puBtn::before,#mgUI .puR.rb .bt .puBtn::after{content:none} #mgUI .puR.rb .bt .big{background:#00b06f;font-size:24px;min-height:58px;box-shadow:0 4px 0 #007a4d} #mgUI .puR.rb .bt .puBtn:active{transform:translateY(2px);filter:brightness(1.12)}
@media (orientation:portrait){ #mgUI .puR.rb{align-items:flex-end;justify-content:center;padding:14px 12px calc(12px + env(safe-area-inset-bottom))} #mgUI .puR.rb .box{width:min(100%,540px);max-height:66%} #mgUI .puR.rb .puRank{display:grid;grid-auto-flow:column;grid-template-rows:repeat(3,auto);grid-auto-columns:minmax(0,1fr);gap:4px 6px} #mgUI .puR.rb .puRank span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap} #mgUI .puR.rb .puRank b{white-space:nowrap} @keyframes rbIn{from{transform:translateY(60px);opacity:0}} }
@media (orientation:portrait) and (min-width:700px) and (min-height:900px), (min-width:1000px) and (min-height:700px){ #mgUI .puR.rb .box{zoom:1.22} }
@media (orientation:portrait) and (max-width:440px){ #mgUI .puR.rb .stars{display:none} #mgUI .puR.rb .rib{font-size:31px} #mgUI .puR.rb .box{padding:12px} #mgUI .puR.rb .extra{margin-bottom:8px} #mgUI .puR.rb .puRank div{padding:3px 10px;font-size:13.5px} }
@media (orientation:landscape) and (max-height:620px){ #mgUI .puR.rb .stars{display:none} #mgUI .puR.rb .rib{font-size:28px} #mgUI .puR.rb .box{padding:10px 13px} #mgUI .puR.rb .rw .it .e{display:none} #mgUI .puR.rb .rw,#mgUI .puR.rb .extra{margin-bottom:7px} #mgUI .puR.rb .prog{display:none} #mgUI .puR.rb .puRank{gap:2px} #mgUI .puR.rb .puRank div{padding:1px 10px;font-size:13px} #mgUI .puR.rb .bt .big{min-height:46px;font-size:20px} #mgUI .puR.rb .bt .puBtn:not(.big){min-height:44px;font-size:15px} #mgUI .puR.rb .sub{margin:1px 0 6px} }
@media (prefers-reduced-motion:reduce){ #mgUI .aDmg.go,#mgUI .puR.rb .box{animation:none} #mgUI .aLv,#mgUI .aLv.on{transition:none} }
</style>
<div class="aWet"></div><div class="aDead"></div><div class="aDir"><i></i></div>
<div class="aCx"><i class="h" style="left:-18px"></i><i class="h" style="left:8px"></i><i class="v" style="top:-18px"></i><i class="v" style="top:8px"></i><i class="d"></i></div><div class="aHm"></div><div class="aScope"><i class="ring"></i><i class="h"></i><i class="v"></i><i class="tk"></i><i class="dot"></i><b>떼면 쏴요!</b></div>
<div class="aTop"><div class="aClock">5:00</div><div class="aLad"></div></div><div class="aBd"></div><div class="aFd"></div>
<div class="aSoak"><i></i></div><div class="aWpn"></div><div class="aCnt"></div><div class="aHint"></div><div class="aSplat"></div><div class="paBan aKill"></div>`;
  const eBuf=document.createElement("div"); eBuf.className="paPill aBuf"; eBuf.style.cssText="position:absolute;left:50%;top:calc(104px + env(safe-area-inset-top));transform:translateX(-50%);display:none;font-size:18px;pointer-events:none"; hud.appendChild(eBuf);
  const eLv=document.createElement("div"); eLv.className="aLv"; hud.appendChild(eLv);
  const ePr=document.createElement("div"); ePr.className="aPr"; hud.appendChild(ePr); ePr.addEventListener("pointerdown", e=>e.stopPropagation()); ePr.addEventListener("click", e=>{ if(e.target.closest("[data-pr=skip]")){ pracEnd(); api.restart({}); } });
  const Q=s=>hud.querySelector(s), eCx=Q(".aCx"), eHm=Q(".aHm"), eWet=Q(".aWet"), eDir=Q(".aDir"), eClk=Q(".aClock"), eLad=Q(".aLad"), eBd=Q(".aBd"), eFd=Q(".aFd"), eWpn=Q(".aWpn"), eSoak=Q(".aSoak i"), eCnt=Q(".aCnt"), eDead=Q(".aDead"), eHint=Q(".aHint"), eSplat=Q(".aSplat"), eKill=Q(".aKill"), eScope=Q(".aScope"); try{ PUI.css(); }catch(e){}
  const root=api.ui, fireB=root.querySelector('[data-b=fire]'), fire2=root.querySelector('[data-b=fire2]');
  /* (v750) 무기 그림 (3D 모양을 찍은 작은 그림 · 그림이 안 오면 글자 그림) */
  const wImg=k=>'<img src="../assets/mg/arena/w2-'+k+'.webp" alt="" draggable="false" onerror="this.remove()">';
  [fireB, fire2].forEach(b=>{ if(b && b.firstChild && b.firstChild.nodeType===3){ const ic=document.createElement("img"); ic.className="aWi"; ic.alt=""; ic.draggable=false; b.insertBefore(ic, b.firstChild); } });
  try{ root.querySelectorAll('[data-b=jump],[data-b=slide]').forEach(b=>b.setAttribute("aria-label", b.dataset.b==="jump"?"점프":"슬라이드")); }catch(e){}
  function fireIc(){ const W=wpn(me); [fireB, fire2].forEach(b=>{ if(!b) return; const im=b.querySelector(".aWi"); if(im){ im.src="../assets/mg/arena/w2-"+(W.super?"xrain":W.k)+".webp"; if(im.nextSibling && im.nextSibling.nodeType===3) im.nextSibling.nodeValue=W.ic; } else if(b.firstChild) b.firstChild.nodeValue=W.ic; b.setAttribute("aria-label", W.nm+" 쏘기"); }); eWpn.innerHTML=W.ic+' '+W.nm+' <small>'+(me.wi+1)+'/'+WP.length+(W.t==="snipe"?' · 꾹 눌러 조준 → 떼면 쏘기':W.t==="melee"?' · 가까이 가서!':'')+'</small>'; }
  /* (v750) 물길: 지난 물총 ✓ · 지금 물총 크게 · 다음은 흐리게 — 물이 지금 칸까지 차오름 (글자 없이 그림만) */
  let ladWi=-1; function drawLadder(){ const up=me.wi>ladWi && ladWi>=0; ladWi=me.wi; eLad.style.setProperty("--i", me.wi);
    eLad.innerHTML='<i class="wt"></i>'+WP.map((w,i)=>'<b class="'+(i<me.wi?"d":i===me.wi?"c"+(up?" up":""):"f"+(i===me.wi+1?" n":""))+'" data-k="'+w.k+'" title="'+w.nm+'">'+wImg(w.k)+w.ic+'</b>').join(""); }
  const FIK={}; WP.concat(SUPW, Object.keys(XW).map(k=>XW[k])).forEach(w=>{ if(!FIK[w.ic]) FIK[w.ic]=w.super?"xrain":w.k; });   /* (v776) 쌍권총이 ✌️ 로 나와 뜻을 알 수 없었음 → 물총 그림 */
  function drawFeed(){ eFd.innerHTML=FEED.slice(0,1).map(f=>'<div class="'+(f.me?"me":"")+'">'+(f.a?esc(f.a)+' '+(FIK[f.ic]?wImg(FIK[f.ic]):f.ic)+' ':'💧 ')+esc(f.b)+'</div>').join(""); }
  let bdT=0; function drawBoard(){ const L=ACT.slice().sort((x,y)=>y.wi-x.wi || y.kills-x.kills); const S3=L.slice(0,3); if(S3.indexOf(me)<0) S3.push(me); eBd.innerHTML=S3.map(a=>[a,L.indexOf(a)]).map(([a,i])=>'<div class="'+(a.me?"me":"")+'"><i class="'+(["g","s","b"][i]||"")+'">'+(i+1)+'</i><span>'+esc(a.nm)+'</span><b>'+(a.wi+1)+'단계</b></div>').join(""); }
  const touch=matchMedia("(pointer:coarse)").matches || "ontouchstart" in window;
  eHint.style.display="none";
  function showHint(){ eHint.style.display=""; if(!touch){ eHint.textContent="화면을 누르면 마우스 잠금 · 클릭 = 쏘기 · WASD 이동 · 스페이스 = 점프 · Shift = 슬라이드 · E = 던지기"+(PT && PT.on?" · Q = 뿅망치 · F = 필살기":"")+" · Esc = 풀기"; setTimeout(()=>{ eHint.style.display="none"; }, 9000); }
    else { /* (v750) 사용자: 「텍스트가 많아서 시야를 가리는 게 너무 많아」 → 손 그림 안내는 3·2·1 때만 (그때는 못 움직이니 가려도 됨) · GO! 하면 사라짐 */
      const hnd='<svg viewBox="0 0 44 44"><path d="M18 30 V12 a3 3 0 0 1 6 0 V24 l1-6 a3 3 0 0 1 6 0 l-.5 7 1-4 a3 3 0 0 1 5.5 1.5 L36 31 c-1 6-5 10-11 10 h-3 c-4 0-6-2-8-5 l-6-8 a3 3 0 0 1 4.5-4 z" fill="#fff" stroke="#14284b" stroke-width="2.6" stroke-linejoin="round"/></svg>';
      eHint.className="aHint ic"; setTimeout(hintOff, 9000); eHint.innerHTML='<span class="h1">'+hnd+'움직이기</span><span class="h2">'+hnd+'끌어서 둘러보기</span><span class="h3">'+hnd+'눌러서 쏘기</span><span class="h4">'+(PT && PT.on?(PT.duel?'한 번 적시면 1점!':'한 명 적시면 1점, 왕관 쓴 상대는 3점!'):phase==="prac"?'':'한 명 적실 때마다 다음 물총!')+'</span>'; hintCd=true; } }
  let hintOff2=0, hintCd=false; function hintOff(){ if(hintCd){ hintCd=false; eHint.style.display="none"; } }
  fireIc(); drawLadder(); drawBoard();

  /* ════ (v599) 아레나 메뉴 화면 — 뒤에서 맵이 돌고 가운데 내 캐릭터 · 혼자 / 같이 / 맵 / 설정 / 무기 / 기록 ════ */
  const SENS=[.45,.7,1,1.35,1.8], FOVA=[-8,0,10], INTRO=2.4, DFN={easy:"🐣 쉬움", normal:"🙂 보통", hard:"🔥 어려움"};
  const WPD=["처음 무기 · 한 방 = 물 ⅓","두 손으로 빠르게 쏴요","가까이서 쫙! 멀면 약해요","누르고 있으면 계속 나가요","꾹 눌러 조준 → 떼면 한 방","던지면 펑! 둘레가 다 젖어요","가까이 있는 친구를 밀어내요","마지막! 가까이서 한 방 = 우승"];
  /* ════ (v776) 새 입장 화면 — 우리 편 셋이 서 있고(가운데 = 나) · 오른쪽 = 놀이 + 시작 · 왼쪽 = 물총·꾸미기·기록·연습장 ════ */
  let U2=null, L2=null, l2T=0, l2F=1, l2K="", kTab=0;
  const GEAR=[[["pistol","물권총","한 방씩 또박또박. 멀리도 잘 맞아요.",[45,62,78]],["duo","쌍권총","두 손으로 타다닥. 가까이 붙을 때 좋아요.",[82,48,48]],["shot","물대포","가까이서 넓게 쫙! 멀면 약해요.",[34,96,28]],["smg","연발 물총","누르고 있으면 계속 나가요. 처음에 쓰기 좋아요.",[96,40,58]],["snipe","저격 물총","꾹 눌러 조준하고 떼면 한 방.",[18,94,100]],["wave","파도 대포","끊기지 않는 물줄기로 밀어내요.",[90,56,36]]],
    [["xbal","물풍선","던지면 펑! 숨은 상대도 젖어요. 6초마다 하나.",[70,78,60]],["xshield","방울 방패","맞아도 방울이 먼저 막아 줘요. 12초마다 하나.",[40,20,10]]],
    [["xrain","무지개 물대포","7초 동안 쏘는 족족 흠뻑!",[96,96,70]],["balloon","물풍선 소나기","보는 곳에 물풍선이 우르르 쏟아져요.",[60,90,74]]]], KSET=["kit","thr","ult"], KDEF=["smg","xbal","xrain"], kOf=i=>{ const v=SET[KSET[i]], L=GEAR[i]; return L.some(q=>q[0]===v)?v:KDEF[i]; };
  const MP="../assets/mg/arena/", MODES=()=>[{k:"team", nm:"팀 대결", d:"한 명 적시면 1점. 30점 먼저 따는 팀이 이겨요!", t:["4 대 4","2분 30초"], sub:"4 대 4 · 30점 먼저 따기", tag:"새 놀이", pos:"22% 50%", pic:MP+"md-team.webp"},{k:"duel", nm:"1 대 1 결투", d:"둘이서만 붙어요. 5점 먼저 따면 이겨요!", t:["둘이서","2분"], sub:"5점 먼저 따기", tag:"새 놀이", pos:"31% 50%", pic:MP+"md-duel.webp"},{k:"gun", nm:"무기 사다리", d:"한 명 적실 때마다 다음 물총. 뿅망치로 끝내면 우승!", t:["8명","모두 상대"], sub:"8명 · 물총 8단계", pos:"47% 50%", pic:MP+"md-gun.webp"},{k:"boss", nm:"대왕 문어", d:"다 같이 힘을 모아 큰 문어를 물리쳐요.", t:["다 같이","최대 6명"], sub:"다 같이", tag:"다음 차례", wt:1, pos:"50% 50%", pic:MP+"md-boss.webp"}].map(m=>Object.assign(m,{on:(SET.mode||"team")===m.k}));
  const mapPick=()=>SET.map==="any"?MAPL[(Math.random()*MAPL.length)|0]:SET.map; const kitWi=()=>{ const i=WP.findIndex(w=>w.k===kOf(0)); return i<0?3:i; };
  const lobD=()=>{ const a=cam.aspect||1.5; return a>=1.05?7:11.4; }; let LSP=null, LSK=""; function lobSp(){ const LK=MAPK+((cam.aspect||1.5)>=1.05?"w":"t"); if(LSK===LK && LSP) return LSP; LSK=LK; const D0=lobD(), zm=Math.floor((23.4-D0)*2)/2; let best=null, bs=-1e9; for(const FR of [D0+.6,9,7,5]){ if(best) break; for(let z=Math.min(15,zm);z>=3;z-=.5) for(let x=-9;x<=9;x+=.5){ let ok=true, far=9; for(const b of BOX){ if(b.y1<.05 || b.y0>2.6) continue; if(b.x1>x-3.4 && b.x0<x+3.4 && b.z1>z-1.9 && b.z0<z+(b.y1>1?D0+.6:FR)){ ok=false; break; } const dx=Math.max(b.x0-x,0,x-b.x1), dz=Math.max(b.z0-z,0,z-b.z1); far=Math.min(far,Math.hypot(dx,dz)); } if(!ok) continue; const s=-Math.abs(x)*.5+z*.3+far*.2; if(s>bs){ bs=s; best=[x,0,z]; } } } return LSP=best||MAPS[MAPK].show; }
  /* 줄 세우기 — 입장(3명)과 끝(우리 편 4명)이 같이 씀 */
  function lineUp(L, X){ const s=lobSp(); return L.map((q,i)=>{ const b=mkBody(q.k, q.wi, q.nm||""); if(!b) return null; const x=s[0]+X[i][0], z=s[2]+X[i][1]; b.p.set(x, groundY(x,z), z); b.G.position.copy(b.p); b.tm=q.tm; PT.vest(b); b.ph=i*1.7; b.gs=2.5; b.gun.scale.setScalar(2.1); tintGun(b.gun, q.tm); return b; }).filter(Boolean); }
  function lob2(){ if(!L2 && BKJ && PT && BLOCKY){ const ls=(cam.aspect||1.5)>=1.05; L2=lineUp([{k:l2K==="look" && lkK?lkK:skinK(me), wi:kitWi(), tm:0}].concat(BKS.filter(k=>k!==skinK(me)).filter((k,i)=>i===0||i===2).map((k,i)=>({k, wi:i?4:2, tm:0}))), ls?[[0,.35],[-1.75,-.75],[1.75,-.75]]:[[0,.5],[-1.12,-.95],[1.12,-.95]]); if(L2.length<3){ L2.forEach(rmBody); L2=null; return null; } waterCol(true); BTM=0; } return L2; }
  function lob2Off(){ if(L2){ L2.forEach(rmBody); L2=null; waterCol(!!(PT && PT.on)); BTM=-1; } if(WN){ WN.L.forEach(rmBody); WN=null; } }
  let l2W=0; function lob2Tick(dt){ const wd=(cam.aspect||1.5)>=1.05?1:2; if(l2W!==wd){ l2W=wd; lob2Off(); } const L=lob2(); if(!L) return false; l2T+=dt; SHOW.visible=false; BOTL.forEach(a=>{ if(!ACT.includes(a)) a.G.visible=false; }); const kit=l2K==="kit"||l2K==="look";
    L.forEach((a,i)=>{ const B=a.bk, t=l2T+a.ph, br=Math.sin(t*1.8), th=kit&&i===0 ? (l2K==="look" ? .12+Math.sin(l2T*.7)*.5 : .78+Math.sin(l2T*.5)*.3) : [.62,.72,-.62][i]; a.G.visible=!(kit && i>0); B.g.rotation.set(0, th, 0); B.g.position.y=0; B.torso.scale.set(1,1+br*.012,1); B.head.rotation.set(Math.sin(t*.9)*.05, Math.sin(t*.6)*.22-th*.5, 0); const sh=i===0?((l2T%4.6)<.9?1:0):0; a.sh2=(a.sh2||0)+(sh-(a.sh2||0))*Math.min(1,dt*9); const up1=i===1 && ((a.wv||0)>.02 || (t%6)<1.6); if(!up1) hold(a, (kit && l2K==="look" ? -.42 : 0)+a.sh2*.28+br*.02, 0); if(up1){ unhold(a); B.armR.rotation.set(-.55,0,.05); const w=(t%6)<1.6; a.wv=(a.wv||0)+((w?1:0)-(a.wv||0))*Math.min(1,dt*8); B.armL.rotation.set(-.1,0,.12+a.wv*(2.4+Math.sin(t*10)*.3)); } B.legL.rotation.x=[.0,.05,-.08][i]; B.legR.rotation.x=[-.0,-.05,.08][i]; if(a.wkI2!==kitWi() && i===0){ a.wkI2=kitWi(); gunModel(a.gun, a.wkI2, true); tintGun(a.gun, 0); } });
    /* 뒤에서는 두 편이 물싸움 중 */
    l2F-=dt; if(l2F<=0 && !RDM){ l2F=.35+Math.random()*.5; const s=lobSp(), tm=Math.random()<.5?0:1, x=s[0]+(Math.random()-.5)*16, z=s[2]-6-Math.random()*8, sd=tm?1:-1, f=new V3(x+sd*(5+Math.random()*4), 1.2+Math.random()*.8, z+(Math.random()-.5)*4), e=new V3(x-sd*2,.6+Math.random(),z); stream(f,e,1.4,false,false); STR[STR.length-1].tm=tm; burst(e,10,1.1,tm); }
    const s=lobSp(), ls=(cam.aspect||1.5)>=1.05, gy=L[0].p.y, A=Math.sin(l2T*.22)*.1; if(kit) fitCam(s[0], gy+.98, s[2]+.35, ls?1.1:1.15, ls?2.35:1.6, ls?{x:innerHeight<520?.27:.44,y:.98}:{x:1,y:.4}, A); else fitCam(s[0]-(ls?0:.34), gy+1.0, s[2], ls?2.55:2.1, ls?2.75:2.5, ls?{x:.8,y:.86}:{x:1,y:.56}, A); return true; }
  /* 끝 — 우리 편 넷이 나와서 (이기면 만세 · 지면 어깨 으쓱) */
  let WN=null; function stageOn(win){ const wd0=(cam.aspect||1.5)>=1.05; if(FUN){ try{ FUN.SP.st=0; FUN.SG.visible=false; }catch(e){} } lob2Off(); kcOff(); ACT.forEach(a=>{ if(a.G) a.G.visible=false; }); if(PT.SB) PT.SB.G.visible=false; const T4=ACT.filter(a=>a.tm===me.tm).sort((a,b)=>(b.me?1:0)-(a.me?1:0)), n=T4.length, ls=(cam.aspect||1.5)>=1.05, X=n===1?[[0,0]]:ls?[[-.9,.25],[.9,.1],[-2.55,-.5],[2.55,-.5]]:[[-.72,.35],[.72,.2],[-1.75,-1.1],[1.75,-1.1]]; WN={win, wd:wd0, t:0, c:0, L:lineUp(T4.map(a=>({k:a.me?skinK(me):a.bk?a.bk.k:skinK(a), wi:a.wi, nm:a.nm, tm:a.tm})), X)}; BTM=me.tm; }
  function stageTick(dt){ if(!WN) return; if(WN.wd!==((cam.aspect||1.5)>=1.05)){ stageOn(WN.win); } const W=WN, s=lobSp(), ls=(cam.aspect||1.5)>=1.05; W.t+=dt; ACT.forEach(a=>{ if(a.G) a.G.visible=false; }); W.L.forEach((a,i)=>{ const B=a.bk, t=W.t*(1+.07*i)+a.ph, j=W.win?Math.max(0,Math.sin(t*5.2))*.42:0; B.g.position.y=j; B.g.rotation.set(0, W.win?Math.sin(t*2.1)*.18:Math.sin(t*.8)*.12, 0); B.head.rotation.set(W.win?-.12:.16+Math.sin(t*1.3)*.04, Math.sin(t*1.1)*.15, 0); if(W.win){ B.armR.rotation.set(-2.8+Math.sin(t*5.2)*.22,0,-.04); B.armL.rotation.set(-2.8-Math.sin(t*5.2)*.22,0,.04); } else hold(a, -.55+Math.sin(t*1.3)*.04, 0); B.legL.rotation.x=j>.02?-.35:0; B.legR.rotation.x=j>.02?.3:0; });
    W.c-=dt; if(W.win && W.c<=0 && !RDM){ W.c=.28; burst(new V3(s[0]+(Math.random()-.5)*7, 2.2+Math.random()*1.4, s[2]-1.6-Math.random()*1.5), 16, 1.5, Math.random()<.7?me.tm:1-me.tm); } const A=Math.sin(W.t*.3)*.08; fitCam(s[0], ls?1.42:1.25, s[2], ls?(innerHeight<520?4.5:3.45):2.4, ls?2.95:3.3, ls?(innerHeight<520?{x:.54,y:.9}:{x:1,y:.93}):{x:1,y:.86}, A); VM.visible=false; vmFl.visible=false; }
  const lvOf=n=>{ const l=1+Math.floor(Math.sqrt(n/3)), a=3*(l-1)*(l-1), b=3*l*l; return {l, k:Math.round((n-a)/(b-a)*100), need:b-n}; };
  /* (v776) 캐릭터 여덟 — 넷은 처음부터 · 넷은 단계가 오르면 (적신 수로만 열림 · 운 X · 돈 X) */
  const SKN={h:["파랑 로봇",1], g:["은빛 로봇",1], d:["범퍼맨",1], e:["보라 친구",1], b:["빨강 친구",3], n:["민트 친구",5], b2:["초록 친구",7], e2:["라임 친구",9]};
  const killsAll=()=>((MG.rec().t||{}).arena||{}).kills|0, skLv=k=>(SKN[k]||["",1])[1], curMode=()=>MODES().find(q=>q.on)||MODES()[0];
  let lkK="", mapR=false;
  function lobUI(){ const v=lvOf(killsAll()), m=curMode(), nx=BKS.map(k=>skLv(k)).filter(l=>l>v.l).sort((a,b)=>a-b)[0]; if(l2K==="look") lob2Off(); l2K=""; lkK=""; U2.lobby({pay:MG.payLeft("arena"), pic:m.pic, pos:"50% 60%", mode:m.nm, sub:(SET.map==="any"?"아무 데나":MAPS[MAPK].nm)+" · "+m.sub, co:!!SET.co, lv:v.l, xp:v.k, nm:me.nm, next:nx===v.l+1?"새 캐릭터까지 "+v.need+"명":"다음 단계까지 "+v.need+"명", lad:m.k==="gun", kit:m.k==="gun"?["pistol","smg","hammer"]:[kOf(0),kOf(1),kOf(2)], dot:0, prac:!prDone()}); }
  function kitUI(tab){ l2K="kit"; kTab=tab|0; const K=kOf(kTab), L=GEAR[kTab], c=L.find(k=>k[0]===K)||L[0], nm=[["빠르기","힘","거리"],["쓰는 횟수","힘","넓이"],["힘","넓이","거리"]][kTab]; U2.kit({tab:kTab, items:L.map(k=>({k:k[0], nm:k[1], on:k[0]===K})), cur:{nm:c[1], d:c[2], st:nm.map((n,i)=>[n,c[3][i]])}}); }
  function modeUI(){ l2K="mode"; U2.modes(MODES(), {maps:MAPL.map(k=>({k, nm:MAPS[k].nm.replace("거인 ",""), on:SET.map===k})).concat({k:"any", nm:"아무 데나", on:SET.map==="any"}), diff:[["easy","쉬움"],["normal","보통"],["hard","어려움"]].map(d=>[d[0],d[1],(SET.diff||"normal")===d[0]])}); }
  function lookUI(k){ const v=lvOf(killsAll()), now=skinK(me); if(l2K!=="look" || lkK!==(k||now)){ l2K="look"; lkK=k||now; lob2Off(); } const L=skLv(lkK), no=v.l<L, need=no?3*(L-1)*(L-1)-killsAll():0; U2.look({items:BKS.map(q=>({k:q, nm:SKN[q][0], on:q===now, pv:q===lkK, lk:v.l<skLv(q)?skLv(q):0})), lv:v.l, xp:v.k, tx:no?"「"+SKN[lkK][0]+"」는 "+L+"단계에 열려요. "+need+"명 더 적시면 돼요.":v.l>=9?"캐릭터를 모두 열었어요!":"많이 적실수록 단계가 올라가고 새 캐릭터가 열려요.", wt:no?L+"단계에 열려요":""}); }
  function pick2(k, b){ if(phase!=="menu" && !time.over) return; try{ api.sfx.tick(); }catch(e){} if(!k) return; if(k==="exit") return MG.exit(); if(k==="set"||k==="rec") return card(k); if(k==="look") return lookUI(); if(k==="prac"){ closeCard(); U2.off(); return pracStart(); } if(k==="kit") return curMode().k==="gun"?card("wp"):kitUI(0); if(k==="mode") return modeUI(); if(k==="back"||k==="ok") return lobUI(); if(k.indexOf("tab")===0) return kitUI(+k.slice(3));
    if(k.indexOf("it-")===0){ SET[KSET[kTab]]=k.slice(3); saveSet(); return kitUI(kTab); } if(k.indexOf("sk-")===0){ const q=k.slice(3); if(BKS.indexOf(q)>=0 && lvOf(killsAll()).l>=skLv(q)){ me.sk=SET.skin=q; saveSet(); if(KB){ rmBody(KB); KB=null; } if(PT) PT.selfOff(); } return lookUI(q); }
    if(k.indexOf("map-")===0){ SET.map=k.slice(4); saveSet(); setMap(mapPick()); return modeUI(); } if(k.indexOf("df-")===0){ SET.diff=k.slice(3); saveSet(); return modeUI(); }
    if(k.indexOf("m-")===0){ if(k==="m-boss"){ if(b){ b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); } api.msg("🐙 대왕 문어는 만드는 중이에요!", 1200); return; } SET.mode=k.slice(2); saveSet(); return lobUI(); } if(k==="solo"||k==="co"){ SET.co=k==="co"?1:0; saveSet(); return lobUI(); }
    if(k==="go"){ if(!prDone() && !SET.fs && !(((MG.rec().t||{}).arena||{}).play|0) && !killsAll()){ SET.fs=1; saveSet(); return card("first"); }   /* 처음 온 아이 = 연습장부터 권함 (한 번만) */ if(SET.map==="any") setMap(mapPick()); if(SET.co){ U2.off(); return goCo(); } lob2Off(); return beginSolo(); }
    if(k==="again"){ if(CO){ return api.restart({mode:"co", quick:1}); } podOff(); lob2Off(); if(SET.map==="any") setMap(mapPick()); return beginSolo(); } if(k==="lob") return api.restart({}); }
  if(window.AUI){ try{ U2=window.AUI({root:api.ui, WP, api}); U2.pick=pick2; disp.push(U2); if(["team","duel","gun"].indexOf(SET.mode)<0) SET.mode="team"; if(me.sk && lvOf(killsAll()).l<skLv(me.sk)) me.sk=null; }catch(e){ U2=null; console.warn("arena ui", e); } }
  let introT=0, introSt=0, orbA=.5, padFx=0, cardK="";
  const cFromP=new V3(), cFromQ=new THREE.Quaternion(), _cP=new V3(), _cQ=new THREE.Quaternion();
  const SHOW=new THREE.Group(); scene.add(SHOW); let showC=null;
  try{ showC=buildAvatar(api.av||{}); showC.t=0; showC.blinkT=2; showC.act="idle"; showC.g.scale.setScalar(AVK); SHOW.add(showC.g); showC.g.traverse(m=>{ if(m.isMesh) m.castShadow=!api.low; });
    if(showC.armR){ const gg=new THREE.Group(); showC.armR.add(gg); gg.position.set(.05,-.235,0); gg.scale.setScalar(.7); gunModel(gg, 0, true); SHOW.userData.gun=gg; } }catch(e){ showC=null; }
  function placeShow(){ const s=MAPS[MAPK].show; SHOW.position.set(s[0],s[1],s[2]); }
  /* 가로 = 캐릭터가 오른쪽 (왼쪽은 메뉴) · 세로 = 캐릭터가 위 (아래는 메뉴) */
  /* 캐릭터는 맵 가운데 쪽을 등지고 섬 · 카메라는 바깥에서 살짝 좌우로 흔들리며 → 뒤로 맵이 보임 */
  const camA=()=>Math.sin(orbA*.9)*.5;
  function menuCam(){ const s=SHOW.position, asp=cam.aspect||1.5, f=50, d=asp>=1.05?(demoOn && innerHeight>520?7.4:5.6):(demoOn?(asp<.6?10.6:8.6):7.4), A=camA(), hy=1.15;
    if(Math.abs(cam.fov-f)>.01){ cam.fov=f; cam.updateProjectionMatrix(); }
    cam.position.set(s.x+Math.sin(A)*d, s.y+hy+.85, s.z+Math.cos(A)*d);
    const hh=Math.tan(f/2*D2R)*d, hw=hh*asp, rx=Math.cos(A), rz=-Math.sin(A), ls=asp>=1.05, sp=demoOn && ls && innerHeight<=520, ox=ls?(demoOn?(sp?.4*hw:-.24*hw):-.42*hw):0, oy=ls?(demoOn && !sp?-.36*hh:0):(demoOn?-.13*hh:-.4*hh);   /* (v766) 새 첫 화면: 가로 휴대폰 = 판이 오른쪽 → 물싸움은 왼쪽 · 가로 패드 = 판이 아래 가운데 → 물싸움은 위 가운데 */
    cam.lookAt(s.x+rx*ox, s.y+hy+oy, s.z+rz*ox); cam.updateMatrixWorld(); }
  /* (v766) 사용자: 「모션 블럭 맘에들긴하네」 → 첫 화면 뒤 = 진짜 맵에서 블록 사람 셋이 물싸움 (보여 주기만 · 판·기록·소리와 무관 · 물줄기와 물보라는 게임 효과 그대로) */
  let demoOn=false, demoT=0, demoN=0; const DMO=[[-1.3,-1.1,2],[1.35,-1.9,3],[.1,-4.1,0]];
  function demoSet(on){ on=!!on; if(on===demoOn) return; demoOn=on; BOTL.forEach((a,i)=>{ if(a.tag) a.tag.visible=!on; if(i>=3) return; if(on){ a.alive=true; a.soak=0; a.fl=0; if(a.bub) a.bub.visible=false; try{ gunModel(a.gun, DMO[i][2], true); }catch(e){} } else { a.soak=0; a.fl=0; if(!ACT.includes(a)) a.G.visible=false; try{ gunModel(a.gun, a.wi|0, true); }catch(e){} } }); }
  function demoTick(dt){ if(!demoOn) return; demoT+=dt; const s=MAPS[MAPK].show, L=BOTL.slice(0,3); if(!L.every(a=>a.bk)) return;
    L.forEach((a,i)=>{ const o=DMO[i], B=a.bk, w=Math.sin(demoT*1.35+i*1.9), mv=i<2 && Math.abs(Math.cos(demoT*1.35+i*1.9))>.25, jy=i===2?Math.max(0, Math.sin(demoT*2.3))*.95:0;
      a.p.set(s[0]+o[0], s[1]+jy, s[2]+o[1]+(i<2?w*.6:0)); a.onG=jy<=0; const t=L[i===0?1:0]; a.yaw=Math.atan2(-(t.p.x-a.p.x), -(t.p.z-a.p.z)); a.pitch=0; a.G.visible=true; a.G.position.set(a.p.x, a.p.y, a.p.z);
      B.t+=dt*(mv?9:0); const sw=mv?Math.sin(B.t)*.8:0; B.legL.rotation.x=a.onG?sw:-.55; B.legR.rotation.x=a.onG?-sw:.35; B.g.rotation.set(0, a.yaw+Math.PI, 0); B.g.position.y=mv?Math.abs(Math.cos(B.t))*.05:0;
      B.head.rotation.set(0,0,0); hold(a, 0, 0); bkReact(a, dt); });
    demoN-=dt; if(demoN<=0){ demoN=.42+Math.random()*.3; const k=(Math.random()*3)|0, a=L[k], t=L[k===0?1:k===1?0:(Math.random()<.5?0:1)]; let mz=null; try{ mz=muzzle(a).clone(); }catch(e){} if(!mz) mz=new V3(a.p.x, a.p.y+1.1, a.p.z);
      const end=new V3(t.p.x+(Math.random()-.5)*.3, t.p.y+.95+Math.random()*.35, t.p.z); stream(mz, end, 1, false, false); burst(end, 9, .7); t.fl=.24; t.soak=(t.soak||0)+24; if(t.soak>=100){ t.soak=0; burst(new V3(t.p.x, t.p.y+1, t.p.z), 24, 1.4); } } }
  /* (v774) 기다리는 방 = 놀 맵 앞에 모인 친구들이 블록 사람으로 서 있음 (자리 순서 = 판에서 입을 모습과 같음) */
  const RB=new Map(); let rbT=0, rbX=null, rbY=0;
  function roomOff(){ RB.forEach(rmBody); RB.clear(); rbX=null; rbT=0; }
  function roomTick(dt){ if(!BKJ || !BLOCKY) return false; SHOW.visible=false; rbY+=dt; const s=MAPS[MAPK].show; rbT-=dt;
    if(rbT<=0){ rbT=.35; let L=[]; try{ L=NETR && NETR.phase!=="room" ? NETR.live(true).slice(0,6) : [{k:"me", n:me.nm, me:1}]; }catch(e){} const ks=new Set();
      L.forEach((p,i)=>{ const k=BKS.indexOf(p.me?me.sk:p.sn)>=0?(p.me?me.sk:p.sn):BKS[i%BKS.length], id=p.k+k; ks.add(id); let b=RB.get(id); if(!b){ b=mkBody(k, 0, p.n||"친구"); if(!b) return; b.pi=i; b.t0=rbY; RB.set(id,b); if(RB.size>1) try{ api.sfx.up(); }catch(e){} } b.tx=(i-(L.length-1)/2)*1.3; b.wv=2+i*.7; }); [...RB.keys()].forEach(k=>{ if(!ks.has(k)){ rmBody(RB.get(k)); RB.delete(k); } });
      try{ const e=api.ui.querySelector(".mgRoomP"), r=e && e.getBoundingClientRect(), w=root.clientWidth, h=root.clientHeight; rbX=r && r.width ? (r.left>w*.35 ? {x:r.left/w, y:1} : {x:1, y:Math.max(.25, r.top/h)}) : null; }catch(e){} }
    let W=1; RB.forEach(b=>{ if(b.x===undefined) b.x=b.tx; b.x+=(b.tx-b.x)*Math.min(1,dt*6); W=Math.max(W, Math.abs(b.tx)+1); const g=Math.min(1,(rbY-b.t0)/.45), y=Math.sin(g*Math.PI)*.7, B=b.bk; b.G.position.set(s[0]+b.x, s[1]+y, s[2]); B.g.scale.setScalar(.667); B.g.rotation.set(0, Math.sin(rbY*.9+b.pi)*.22, 0); B.head.rotation.set(Math.sin(rbY*1.4+b.pi)*.05, Math.sin(rbY*.8+b.pi*2)*.25, 0);
      const wv=((rbY+b.wv*1.7)%5)<1.3 || g<1; B.armR.rotation.set(-.35+Math.sin(rbY*1.6+b.pi)*.05,0,0); B.armL.rotation.set(0,0,wv?2.5+Math.sin(rbY*11)*.35:.08+Math.sin(rbY*1.6)*.03); B.legL.rotation.x=B.legR.rotation.x=0; });
    fitCam(s[0], s[1]+1.3, s[2], W+(rbX && rbX.x<1?.75:.3), 1.75, rbX||{x:1,y:.55}, Math.sin(rbY*.3)*.14); seeTick(); return true; }
  function fitCam(cx, cy, cz, W, Hh, bx, A){ const f=44, asp=cam.aspect||1.5, hh0=Math.tan(f/2*D2R), vh=Math.min(.98,bx.y), vw=bx.x, d=Math.max(W/(hh0*asp*vw), Hh/(hh0*vh)), hh=hh0*d, ox=(1-vw)*hh*asp, oy=-(1-vh)*hh; if(Math.abs(cam.fov-f)>.01){ cam.fov=f; cam.updateProjectionMatrix(); } fov=f; cam.position.set(cx+Math.sin(A)*d, cy+.2+d*.05, cz+Math.cos(A)*d); cam.lookAt(cx+Math.cos(A)*ox, cy+oy, cz-Math.sin(A)*ox); cam.updateMatrixWorld(); }
  function menuTick(dt){ if(phase==="room"){ api.I.lx=api.I.ly=0; VM.visible=false; if(roomTick(dt)){ padFx-=dt; if(padFx<=0 && PADS.length){ padFx=1.4; const p=PADS[(Math.random()*PADS.length)|0]; burst(new V3(p[0],.2,p[1]), 22, 1.3); } return; } } if(U2 && phase==="menu" && lob2Tick(dt)){ api.I.lx=api.I.ly=0; VM.visible=false; seeTick(); return; } orbA+=dt*.16; api.I.lx=api.I.ly=0; menuCam(); VM.visible=false; demoTick(dt); seeTick();
    if(showC){ const th=camA()-.35; showC.face=th; showC.moving=false; try{ animChar(showC, dt); }catch(e){} showC.g.rotation.y=th; if(showC.armR) showC.armR.rotation.x=-1.1; }
    padFx-=dt; if(padFx<=0 && PADS.length){ padFx=1.4; const p=PADS[(Math.random()*PADS.length)|0]; burst(new V3(p[0],.2,p[1]), 22, 1.3); } }

  const MU=document.createElement("div"); MU.className="aM"; api.ui.appendChild(MU); MU.addEventListener("pointerdown", e=>e.stopPropagation());
  MU.innerHTML='<div class="aSide"></div><div class="aMe"></div><div class="aVs"></div>';
  const CW=document.createElement("div"); CW.className="aCardW"; CW.innerHTML='<div class="aCard"></div>'; api.ui.appendChild(CW); CW.addEventListener("pointerdown", e=>e.stopPropagation()); const CD=CW.firstChild;
  const PZ=document.createElement("button"); PZ.className="aPzB"; PZ.textContent="☰ 메뉴"; api.ui.appendChild(PZ); PZ.addEventListener("pointerdown", e=>e.stopPropagation());
  PZ.onclick=()=>{ try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){} card("pz"); };
  function menuUI(m){ const U=api.ui; U.classList.toggle("aMenuOn", m!=="play"); U.classList.toggle("aIntro", m==="intro"); U.classList.toggle("aRoom", m==="room"); api.menu=m!=="play";
    SHOW.visible=m==="room" && !BKJ; if(m!=="room") roomOff(); demoSet(m==="main" && !U2); if(m!=="main") lob2Off(); if(m==="main" && U2) lobUI(); else if(m==="main") drawSide(); else { if(U2 && m!=="intro") U2.off(); try{ PUI.menuHide(MU); }catch(e){} } if(m!=="main" && cardK!=="pz") closeCard(); }
  /* (v757) 첫 화면 = 다른 오락실 게임과 같은 틀(PUI.menu + mg-stage.js) — 전엔 여기만 남색 판이라 다른 게임 같았고, 흰 기둥이 캐릭터 옆을 반쯤 가림 */
  function drawSide(){ const r=MG.rec(), b=r.b.arena||{}, t=r.t.arena||{};
    PUI.menu(MU, {g:"arena", cls:"rb", st:false, title:"물총 아레나", sub:"한 명 적실 때마다 다음 물총으로!", av:false, more:'<div class="aHot">'+WP.map((w,i)=>'<i class="'+(i===LAST?"gd":"")+'" style="background-image:url(../assets/mg/arena/w2-'+w.k+'.webp)"><b>'+(i+1)+'</b></i>').join("")+'</div><p class="aHotC"><b>무기 '+WP.length+'단계</b>마지막 뿅망치로 맞히면 우승</p>', stats:[["trophy",t.win|0,"우승"],["💦",t.kills|0,"적신 수"]],
      primary:{k:"solo", label:"혼자 하기", sub:"봇 "+NBOT+"명 · "+DFN[SET.diff], ic:"play", fs:20}, second:{k:"co", label:"친구랑 같이", sub:"최대 6명", pic:PUI.ic3("duo"), fs:20}, primaryTop:true,
      seg:{items:MAPL.map(k=>[k, MAPS[k].ic+" "+MAPS[k].nm.replace("거인 ","")]), on:MAPK, pick:k=>{ SET.map=k; saveSet(); setMap(SET.map); drawSide(); }},
      tiles:[{k:"wp", pic:"../assets/mg/arena/w2-shot.webp", bg:"#dff2ff", nm:"무기"},{k:"rec", pic:PUI.ic3("rec"), bg:"#fff0c4", nm:"기록"},{k:"set", pic:PUI.ic3("set"), bg:"#f1e6fb", nm:"설정"}], n:3,
      pay:MG.payLeft("arena"), onPick:c=>{ if(phase!=="menu") return; try{ api.sfx.tick(); }catch(_){} if(c==="solo") card("solo"); else if(c==="co"){ PUI.menuHide(MU); goCo(); } else card(c); }}); }
  function closeCard(){ CW.classList.remove("on"); cardK=""; if(phase==="play" && !CO) paused=false; }
  CW.addEventListener("click", e=>{ if(e.target===CW) closeCard(); });
  const seg=(k, vals)=>'<div class="aSeg">'+vals.map(([v,t])=>'<button data-s="'+k+'" data-v="'+v+'" class="'+(String(SET[k])===String(v)?"on":"")+'">'+t+'</button>').join("")+'</div>';
  const row=(t, h)=>'<div class="aSet"><span>'+t+'</span>'+h+'</div>';
  function card(k, arg){ cardK=k; let h='<button class="x" data-x="1" aria-label="닫기">✕</button>';
    if(k==="first") h='<h3>처음 왔어요?</h3><div class="sub2">1분 연습하면 코인 5개를 받아요</div><button class="aGo" data-go="prac">연습장 먼저 하기</button><button class="aGo2" data-go="now">바로 시작하기</button>';
    if(k==="prdone") h='<h3>🎉 연습 끝!</h3><div class="sub2">'+(arg?'🪙 +5 코인 · ':'')+'걷기 · 둘러보기 · 쏘기 · 슬라이드 점프 다 했어요<br>이제 진짜 대결이에요!</div><button class="aGo" data-go="solo2">대결 시작</button><button class="aGo2" data-go="menu">로비로</button>';
    if(k==="solo") h+='<h3>▶ 혼자 하기</h3><div class="sub2">봇 '+NBOT+'명과 대결 · '+MAPS[MAPK].ic+' '+MAPS[MAPK].nm+'</div>'+row('🤖 봇 실력', seg("diff",[["easy","🐣 쉬움"],["normal","🙂 보통"],["hard","🔥 어려움"]]))+(prDone()?'<button class="aGo" data-go="solo">▶ 시작!</button><button class="aGo2" data-go="prac">🎯 연습장 다시 하기 (1분)</button>':'<button class="aGo" data-go="prac">🎯 처음이면 연습장부터! (1분 · 🪙5)</button><button class="aGo2" data-go="solo">건너뛰고 바로 시작 ▶</button>');
    else if(k==="set") h+='<h3>⚙ 설정</h3>'+(U2?row('🎥 보는 자리', seg("tps",[[0,"내 눈"],[1,"어깨 너머"]])):'')+row('👀 둘러보기', seg("sens",[[1,"1"],[2,"2"],[3,"3"],[4,"4"],[5,"5"]]))+row('🎯 조준 도움', seg("aim",[[0,"끄기"],[1,"조금"],[2,"많이"]]))+
      row('🔫 자동 쏘기', seg("auto",[[0,"끄기"],[1,"켜기"]]))+row('🔭 시야', seg("fov",[[0,"좁게"],[1,"보통"],[2,"넓게"]]))+row('🔘 버튼 크기', seg("btn",[[0,"작게"],[1,"보통"],[2,"크게"]]))+row('🔊 소리', seg("vol",[[0,"끄기"],[1,"작게"],[2,"크게"]]))+
      '<div class="sub2">이 기기에 저장돼요 · 자동 쏘기 = 적이 조준점 가까이 오면 저절로 쏘고 휘둘러요 (조준도 살짝 도와줘요)</div>'+(phase==="play"?'<button class="aGo" data-go="pz">← 돌아가기</button>':'');
    else if(k==="wp") h+='<h3>🔫 무기 8단계</h3><div class="sub2">한 명을 흠뻑 적시면 다음 무기 · 마지막 🔨 로 맞히면 우승</div><div class="aWpL">'+WP.map((w,i)=>'<div><i>'+w.ic+'</i><span><b>'+(i+1)+'. '+w.nm+'</b>'+WPD[i]+'</span></div>').join("")+'</div>';
    else if(k==="rec"){ const r=MG.rec(), b=r.b.arena||{}, t=r.t.arena||{};
      h+='<h3>🏆 내 기록</h3><div class="aRec">'+[["🏆 우승",(t.win|0)+"번"],["💦 모두 적신 수",(t.kills|0)+"명"],["🎯 한 판 최고",(b.kill|0)+"명"],["🪜 최고 단계",(b.wi|0)+" / 8"],["⚡ 가장 빠른 우승",b.fast?b.fast+"초":"—"],["🪙 오늘 상",MG.payLeft("arena")+"판 남음"]].map(x=>'<div>'+x[0]+'<b>'+x[1]+'</b></div>').join("")+'</div>'; }
    else if(k==="pz") h+='<h3>잠깐 멈춤</h3>'+(CO?'<div class="sub2">같이 하는 중에는 게임이 멈추지 않아요</div>':'<div class="sub2">게임이 잠깐 멈췄어요</div>')+'<button class="aGo" data-go="resume">계속하기</button><div class="aRow2"><button data-go="set">⚙ 설정</button><button data-go="menu">🏠 로비로</button><button data-go="out">🏝 섬으로</button></div>';
    CD.innerHTML=h; CW.classList.add("on"); if(phase==="play" && !CO) paused=true; }
  CD.addEventListener("click", e=>{ const b=e.target.closest("button"); if(!b) return; try{ api.sfx.tick(); }catch(_){}
    if(b.dataset.x){ closeCard(); return; }
    if(b.dataset.s){ const k=b.dataset.s, v=b.dataset.v; SET[k]=k==="diff"?v:+v; saveSet(); applySet(); card(cardK); if(k==="vol") try{ api.sfx.up(); }catch(_){} return; }
    const g=b.dataset.go; if(g==="now"){ closeCard(); return pick2("go"); } if(g==="prac"){ closeCard(); pracStart(); return; } if(g==="solo2"){ closeCard(); pracEnd(); beginSolo(); return; }
    if(g==="solo"){ closeCard(); pracEnd(); lob2Off(); if(SET.map==="any") setMap(mapPick()); beginSolo(); } else if(g==="resume") closeCard(); else if(g==="set") card("set"); else if(g==="pz") card("pz");
    else if(g==="menu"){ closeCard(); api.restart({}); } else if(g==="out"){ closeCard(); MG.exit(); } });
  function applySet(){ if(PT) PT.third=!!SET.tps; const U=api.ui; U.classList.remove("aBs0","aBs1","aBs2"); U.classList.add("aBs"+(SET.btn|0)); try{ api.sfx.vol=[0,.45,1][SET.vol|0]; }catch(e){} }
  /* 시작 연출: 누구랑 붙는지 · 맵 이름 → 하늘에서 내 눈으로 → 3·2·1 */
  function intro(st){ bkPre(); if(U2 && PT && PT.on){ const q=a=>({nm:a.nm, me:!!a.me, w:WP[a.wi].k}); U2.vs({a:(me.tm===0?[me]:[]).concat(ACT.filter(a=>a!==me && a.tm===0)).map(q), b:(me.tm===1?[me]:[]).concat(ACT.filter(a=>a!==me && a.tm===1)).map(q), goal:PT.goal, tip:(SET.tn|0)<4?kOf(2):""}); SET.tn=(SET.tn|0)+1; saveSet(); } else if(U2) U2.off(); phase="intro"; introT=0; introSt=st; time.cd=1e9; cFromP.copy(cam.position); cFromQ.copy(cam.quaternion); fov=cam.fov; menuUI("intro");
    const L=ACT.slice(); MU.querySelector(".aVs").innerHTML='<h2>💦 '+L.length+'명 대결!</h2><div class="mp">'+MAPS[MAPK].ic+' '+MAPS[MAPK].nm+'</div><div class="ps">'+L.map((a,i)=>'<span class="'+(a.me?"me":a.net?"fr":"")+'" style="animation-delay:'+(.2+i*.1).toFixed(2)+'s">'+(a.me?"⭐ ":a.net?"👫 ":"🤖 ")+esc(a.nm)+'</span>').join("")+'</div><div class="rl">🔨 뿅망치로 먼저 맞히면 우승!</div>';
    try{ api.sfx.up(); }catch(e){} }

  /* ════ 나 ════ */
  let camY=0, fov=76, zoom=0, paused=false, roll=0, deadCam=0, scopeN=0;
  ACT.forEach(spawn); me.prot=0; ACT.forEach(a=>{ if(a.bot) a.prot=0; });
  function myTick(dt){ const I=api.I;
    if(zoom>0 && (!me.alive || wpn(me).t!=="snipe")) zoom=Math.max(0, zoom-dt*6);   /* (v774) 저격으로 적셔 다음 무기로 넘어가면 확대가 그대로 굳어 판 끝까지 화면이 좁고 둘러보기가 느렸음 */
    /* 둘러보기 — 터치는 적 위에서 살짝 느려짐 */
    let sens=(I.lock||I.mouse&&!I.touch ? .0023 : .0058)*SENS[Math.max(0,Math.min(4,(SET.sens|0)-1))]; if(zoom>.5) sens*=.4;
    if(I.touch && me.alive && SET.aim){ const e=eyeOf(me), d=dirOf(me.yaw, me.pitch); if(assist(me, e, d, 60, 5)) sens*=SET.aim>1?.55:.78; }
    me.yaw-=I.lx*sens; me.pitch-=I.ly*sens; me.pitch=Math.max(-1.45, Math.min(1.45, me.pitch)); I.lx=I.ly=0;
    if(!me.alive){ me.resp-=dt; deadCam=Math.min(1, deadCam+dt*2.5); if(me.resp<=0){ spawn(me); deadCam=0; } return; } if(KC) kcOff();
    me.prot=Math.max(0, me.prot-dt);
    const f=I.my, r=I.mx, sy=Math.sin(me.yaw), cy=Math.cos(me.yaw); let wx=-sy*f+cy*r, wz=-cy*f-sy*r; const wl=Math.min(1, Math.hypot(wx,wz)); if(wl>0){ wx/=Math.hypot(wx,wz); wz/=Math.hypot(wx,wz); }
    if(I.jumpP) me.jbuf=.14; me.jbuf=Math.max(0, me.jbuf-dt);
    const jump=me.onG && (me.jbuf>0 || I.jump);   /* 점프 꾹 = 땅에 닿자마자 또 (버니합) */
    if(jump) me.jbuf=0;
    if(time.cd>0){ me.v.x=me.v.z=0; } else moveAct(me, wx, wz, wl*(me.spT>0?1.35:1), jump, !!I.slideP, !!I.slide, dt);
    /* 쏘기 */
    me.cd-=dt; const W=wpn(me), e=eyeOf(me), d=PT && PT.on && PT.third ? PT.aim(eyeOf(me)) : dirOf(me.yaw, me.pitch);
    let want=I.fire;
    /* (v736) 사용자: 「자동 공격을 켰는데 멈춰 있어」 — 예전 자동 = 터치에서 조준점이 적 위 2.4° 안일 때만 · 저격·뿅망치는 안 됨 → 아이들이 켜도 거의 안 쏨
       → 켜면 모든 무기: 적이 조준점 가까이(물총 6° · 저격 3° · 뿅망치 = 앞 40° 닿는 거리)면 쏨/휘두름 · 14° 안의 적 쪽으로 조준점이 천천히 따라감 (끌어 둘러보면 아이 손이 이김) */
    let autoF=false;
    if(SET.auto && !want && time.cd<=0 && me.alive){ const mel=W.t==="melee", as=assist(me, e, d, mel?W.rng+.6:W.rng, mel?40:W.t==="snipe"?3:6);
      if(as) autoF=true;
      const tg=as || assist(me, e, d, mel?7:W.rng, 14); if(tg && !mel){ const dx=tg.c.x-e.x, dy=tg.c.y-e.y, dz=tg.c.z-e.z, ty=Math.atan2(-dx,-dz), tp=Math.atan2(dy, Math.hypot(dx,dz)), k=Math.min(1, dt*2.2);
        let dyw=ty-me.yaw; while(dyw>Math.PI) dyw-=Math.PI*2; while(dyw<-Math.PI) dyw+=Math.PI*2; me.yaw+=dyw*k; me.pitch+=(tp-me.pitch)*k; } }
    if(autoF && W.t!=="snipe") want=1;
    if(autoF && W.t==="snipe" && me.cd<=0){ fire(me, e, d, (o,dd,rg)=>assist(me,o,dd,rg,1.8)); me.hold=0; }
    else if(W.t==="snipe"){ if(I.fire){ me.hold+=dt; zoom=Math.min(1, zoom+dt*5); } else { if(me.hold>.12 && me.cd<=0 && time.cd<=0){ fire(me, e, d, I.touch && SET.aim?(o,dd,rg)=>assist(me,o,dd,rg,SET.aim>1?1.8:1):null); } me.hold=0; zoom=Math.max(0, zoom-dt*6); } }
    else if(W.t==="melee"){ if(want && me.cd<=0 && time.cd<=0) fire(me, e, d); }
    else if(want && me.cd<=0 && time.cd<=0){ fire(me, e, d, !SET.aim?null:I.touch?(o,dd,rg)=>assist(me,o,dd,rg,SET.aim>1?3.4:1.8):I.mouse?(o,dd,rg)=>assist(me,o,dd,rg,.9):null); }
    /* 마르기 */
    if(time.t-me.lastHit>3.2) me.soak=Math.max(0, me.soak-34*dt); }
  function botsTick(dt){ for(const a of ACT){ if(a.net || (a.bot && a.rb)){ netVis(a, dt); continue; } if(!a.bot) continue; if(!a.alive){ a.resp-=dt; a.dead+=dt; if(a.c){ a.c.g.rotation.x=-Math.min(1.45, a.dead*4.2); a.c.g.position.y=(a.dead<.45?Math.sin(a.dead/.45*Math.PI)*.45:0)-Math.max(0, a.dead-.6)*.5; }   /* 폴짝 → 벌러덩 */ if(PT && PT.on && PT.flyTick(a, dt)){} else if(a.bk){ const B=a.bk; if(PT && PT.on) a.G.visible=false; B.g.rotation.x=-Math.min(1.5, a.dead*6); B.g.position.y=0; unhold(a); B.armL.rotation.set(-2.6,0,.3); B.armR.rotation.set(-2.6,0,-.3); B.legL.rotation.x=.3; B.legR.rotation.x=-.3; } if(a.dead>1.0) a.G.visible=false; if(a.resp<=0) spawn(a); continue; }
      a.prot=Math.max(0,a.prot-dt); if(time.cd>0){ a.G.position.set(a.p.x,a.p.y,a.p.z); continue; } botTick(a, dt); if(time.t-a.lastHit>3.2) a.soak=Math.max(0, a.soak-30*dt); } }

  /* ════ 판 끝 ════ */
  function win(w){ if(time.over) return; time.over=true; finishMatch(w); }
  function declareWin(w){ if(CO && NETR){ NETR.put("h/win", {n:w.nm, c:idOf(w)}); } win(w); }
  /* (v776) 새 끝 화면이 쓰는 것 — 코인(하루 3판) · 기록 · 단계 (전: 팀 대결은 기록도 코인도 안 남았음) */
  function reward(coins, title, sub, won, upd){ const l0=lvOf(killsAll()); let got=0; try{ got=PUI.award(api, {title, sub, rows:null, coins, again:{mode:CO?"co":"solo", quick:1}, upd:(b,t)=>{ t.kills=(t.kills|0)+me.kills; if(won) t.win=(t.win|0)+1; if(me.kills>(b.kill|0)) b.kill=me.kills; if(upd) upd(b,t); }})|0; }catch(e){ console.warn("award", e); } const v=lvOf(killsAll()); return {coin:got, lv:v.l, xp:v.k, un:BKS.find(k=>skLv(k)>l0.l && skLv(k)<=v.l)||""}; }
  function finishTeam(){ const S=PT.win||PT.sc, a=S[0], b=S[1], mt=me.tm|0, win=S[mt]>S[1-mt], tie=a===b; closeCard(); kcOff(); root.classList.add("aEnd"); eKill.classList.remove("on"); DN.slice().forEach(dnRm); try{ if(document.pointerLockElement) document.exitPointerLock(); win?api.sfx.win():api.sfx.clear(); }catch(e){} const RW=reward(win?15:tie?8:6, win?"이겼어요!":tie?"비겼어요!":"아깝다!", (PT.duel?"1 대 1 결투 ":"팀 대결 ")+a+" : "+b, win); if(U2) U2.flash(win?"승리!":tie?"비겼어요!":"아깝다!", win);
    setTimeout(()=>{ if(gone || !U2 || !time.over) return; api.menu=true; STR.length=0; PAR.length=0; try{ stageOn(win); }catch(e){ console.warn("stage", e); } U2.end(Object.assign({win, tie, a, b, cards:PT.titles(), md:Object.keys(PT.medals).map(k=>[PT.MD[k][0], PT.medals[k], k])}, RW)); }, 1500); }
  function finishMatch(w){ if(PT && PT.on) return finishTeam(); if(w && !ACT.includes(w)) w=ACT.find(a=>a.nm===w.nm)||null; const L=ACT.slice().sort((x,y)=>(y===w)-(x===w) || y.wi-x.wi || y.kills-x.kills || (y===me)-(x===me)), tie=!w && L.length>1 && L[1].wi===L[0].wi && L[1].kills===L[0].kills, rank=L.indexOf(me)+1, won=L[0]===me && !tie;   /* (v734 #50) */
    if(U2) U2.flash(won?"우승!":w?w.nm+" 우승!":"시간 끝!", won); else api.msg(won?'<b class="aUp" style="font-size:clamp(46px,9vmin,76px)">🏆 우승!</b>':w?'🏁 '+esc(w.nm)+' 우승!':tie && L.slice(0,2).includes(me)?'🤝 공동 1등! (시간 끝)':'⏰ 시간 끝!', 1800);
    if(U2){ closeCard(); setTimeout(()=>{ try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){} if(gone || !time.over) return; const RW=reward(won?15:rank<=3?8:5, won?"우승!":rank+"등", "무기 사다리 · 흠뻑 "+me.kills+"명", won, b=>{ if(won && (!b.fast || time.t<b.fast)) b.fast=Math.round(time.t); if(me.wi+1>(b.wi|0)) b.wi=me.wi+1; });
      api.menu=true; root.classList.add("aEnd"); eKill.classList.remove("on"); try{ podOn(L); }catch(e){ console.warn("pod", e); } const T6=L.indexOf(me)>5?L.slice(0,5).concat(me):L.slice(0,6); U2.rank(Object.assign({win:won, t:won?"우승!":tie && rank<=2?"공동 1등!":rank+"등!", rows:T6.map(a=>({n:L.indexOf(a)+1, nm:a.nm, me:!!a.me, w:WP[a.wi].k, s:a.wi+1, k:a.kills}))}, RW));
      const ms=()=>{ try{ const q=U2.el && U2.el.querySelector(".rk"); if(!q || !POD) return; const b=q.getBoundingClientRect(), w=root.clientWidth, h=root.clientHeight; POD.box=w>=h?{x:Math.min(1,b.left/w), y:1}:{x:1, y:Math.min(1,b.top/h)}; }catch(e){} }; ms(); setTimeout(ms,200); const rz=()=>setTimeout(ms,120); addEventListener("resize", rz); disp.push({dispose(){ removeEventListener("resize", rz); }}); }, 1700); return; }
    setTimeout(()=>{ try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){}
      if(gone) return; const coins=won?15:rank<=3?8:5, b0=(()=>{ try{ return Object.assign({}, MG.rec().b.arena||{}); }catch(e){ return {}; } })();
      const got=PUI.award(api, {title:won?'🏆 '+esc(me.nm)+' 우승!':rank<=3?'🎉 '+rank+'등!':'💦 '+rank+'등', sub:'흠뻑 적신 수 '+me.kills+' · 단계 '+(me.wi+1)+'/'+WP.length, rows:null, coins, again:{mode:CO?"co":"solo", quick:1},
        upd:(b,t)=>{ t.kills=(t.kills|0)+me.kills; if(won){ t.win=(t.win|0)+1; if(!b.fast || time.t<b.fast) b.fast=Math.round(time.t); } if(me.kills>(b.kill|0)) b.kill=me.kills; if(me.wi+1>(b.wi|0)) b.wi=me.wi+1; }});
      let left=3; try{ left=MG.payLeft("arena"); }catch(e){}
      root.classList.add("aEnd"); eKill.classList.remove("on"); try{ podOn(L); }catch(e){ console.warn("pod", e); }
      const pr=PUI.result(hud, {res:rank<=3?"win":"lose", stars:won?3:rank===2?2:rank===3?1:0, title:won?"우승!":rank+"등!", av:api.av,
        sub:MAPS[MAPK].ic+" "+MAPS[MAPK].nm+(won?" · "+Math.round(time.t)+"초 만에":w?" · "+esc(w.nm)+" 우승":" · 시간 끝"),
        rewards:[["🪙", got>0?"+"+got:"0", got>0?"코인":"오늘 상 끝"], ["💦", me.kills, "흠뻑 적신 수", me.kills>(b0.kill|0) && me.kills>0], [WP[me.wi].ic, (me.wi+1)+" / "+WP.length, "무기 단계", me.wi+1>(b0.wi|0)]],
        extra:'<div class="puRank">'+(L.indexOf(me)>5?L.slice(0,5).concat(me):L.slice(0,6)).map(a=>[a,L.indexOf(a)]).map(([a,i])=>'<div class="'+(a.me?"me":"")+'"><span>'+(i<3?["🥇","🥈","🥉"][i]:(i+1)+".")+' '+esc((a.net?"👫 ":"")+a.nm)+'</span><b><img alt="" src="../assets/mg/arena/w2-'+WP[a.wi].k+'.webp">'+(a.wi+1)+' · 💦'+a.kills+'</b></div>').join("")+'</div>',
        prog:{t:"오늘 🪙 상 "+(3-left)+" / 3판", v:(3-left)/3},
        onAgain:()=>api.restart({mode:CO?"co":"solo", quick:1}), onMenu:()=>api.restart({})}); if(pr){ pr.classList.add("rb"); const ms=()=>{ try{ const b=pr.querySelector(".box").getBoundingClientRect(), w=root.clientWidth, h=root.clientHeight; if(POD && b.width) POD.box={x:Math.min(1,b.left/w), y:Math.min(1,b.top/h)}; }catch(e){} }; ms(); setTimeout(ms,480); setTimeout(ms,900); const rz=()=>setTimeout(ms,120); addEventListener("resize", rz); disp.push({dispose(){ removeEventListener("resize", rz); }}); } }, 1700); }
  /* (v774) 시상대 — 1·2·3등 블록 사람이 물뿌리기 축하 속에 서 있고 (4등 밖이면 나도 옆에서 손뼉) · 뒤는 놀던 맵 그대로 */
  let POD=null; const _pm=new THREE.Matrix4(), _pq=new THREE.Quaternion(), _pe=new THREE.Euler(), _ps=new V3(), _pp=new V3();
  function podOn(L){ if(POD || !BLOCKY || !BKJ) return; kcOff(); const g=new THREE.Group(), s=MAPS[MAPK].show; g.position.set(s[0], s[1], s[2]); scene.add(g); const by=[], cl=[0xffcf3a,0xb9cbe0,0xe89a5b], X=[0,-1.5,1.5], H=[1.15,.78,.5];
    ACT.forEach(a=>{ if(a.G) a.G.visible=false; }); if(KB) KB.G.visible=false;
    L.slice(0,3).forEach((a,i)=>{ const h=H[i], m=new THREE.Mesh(new THREE.BoxGeometry(1.42,h,1.3), new THREE.MeshStandardMaterial({color:cl[i], roughness:.55})); m.position.set(X[i],h/2,0); m.castShadow=m.receiveShadow=!api.low; g.add(m); const tp=new THREE.Mesh(new THREE.BoxGeometry(1.52,.1,1.4), new THREE.MeshStandardMaterial({color:0xffffff, roughness:.6})); tp.position.set(X[i],h,0); g.add(tp);
      const c=document.createElement("canvas"); c.width=c.height=128; const q=c.getContext("2d"); q.font="900 104px Nunito, sans-serif"; q.textAlign="center"; q.textBaseline="middle"; q.lineJoin="round"; q.lineWidth=16; q.strokeStyle="#14284b"; q.strokeText(i+1,64,70); q.fillStyle="#fff"; q.fillText(i+1,64,70); const tx=new THREE.CanvasTexture(c), z=Math.min(.86,h*.86), n=new THREE.Mesh(new THREE.PlaneGeometry(z,z), new THREE.MeshBasicMaterial({map:tx, transparent:true})); n.position.set(X[i],h/2-.02,.662); g.add(n); disp.push(tx, m.geometry, m.material, tp.geometry, tp.material, n.geometry, n.material);
      const b=mkBody(skinK(a), a.wi, a.nm); if(b){ b.G.position.set(s[0]+X[i], s[1]+h+.05, s[2]); b.pi=i; b.y0=b.G.position.y; by.push(b); } });
    const mi=L.indexOf(me); if(mi>2){ const b=mkBody(skinK(me), me.wi, me.nm); if(b){ b.G.position.set(s[0]+2.75, s[1], s[2]+.35); b.pi=9; b.y0=s[1]; by.push(b); } }
    const N=api.low?26:80, cg=new THREE.PlaneGeometry(.13,.085), cm=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}), cf=new THREE.InstancedMesh(cg, cm, N), C=[0xffd23f,0xff5a9d,0x4fe0a8,0x52d6ff,0xffffff,0xb28dff].map(x=>new THREE.Color(x)), P=[]; for(let i=0;i<N;i++){ cf.setColorAt(i, C[i%C.length]); P.push([(Math.random()-.5)*7, Math.random()*5+3.4, (Math.random()-.5)*3.6+.3, .7+Math.random()*.8, Math.random()*6, 2+Math.random()*4]); } cf.frustumCulled=false; g.add(cf); disp.push(cg, cm); by.forEach(b=>{ if(b.tag) drawTag(b.tag,0,0); });
    POD={g, by, cf, P, t:0, fx:.3, wide:mi>2}; VM.visible=false; vmFl.visible=false; podTick(0); }
  function podOff(){ if(!POD) return; scene.remove(POD.g); POD.g.traverse(o=>{ if(o.geometry) o.geometry.dispose(); if(o.material){ if(o.material.map) o.material.map.dispose(); o.material.dispose(); } });   /* (v776) 「한 판 더」마다 시상대 숫자 그림이 쌓였음 */ POD.by.forEach(rmBody); POD=null; ACT.forEach(a=>{ if(a.bot && a.G) a.G.visible=true; }); }
  function podTick(dt){ const O=POD, s=MAPS[MAPK].show; O.t+=dt; VM.visible=false; const T=O.t;
    O.by.forEach((b,i)=>{ const B=b.bk, w=T*(b.pi===0?5.2:4.2)+b.pi*1.3, j=RDM?0:Math.max(0,Math.sin(w)); B.g.scale.setScalar(.667); B.g.rotation.set(0, Math.sin(T*1.1+b.pi)*.16, 0); B.head.rotation.set(-.08,Math.sin(T*1.7+b.pi)*.14,0); b.G.position.y=b.y0+(b.pi===0?j*.42:b.pi===9?j*.12:j*.2);
      if(b.pi===0){ B.armL.rotation.set(0,0,2.75+Math.sin(w)*.2); B.armR.rotation.set(-2.75+Math.sin(w)*.2,0,0); B.legL.rotation.x=-j*.5; B.legR.rotation.x=j*.35; } else if(b.pi===1){ B.armR.rotation.set(-.5,0,0); B.armL.rotation.set(0,0,2.5+Math.sin(T*8)*.35); } else if(b.pi===2){ B.armR.rotation.set(-.4,0,0); B.armL.rotation.set(-1.3+Math.sin(T*7)*.3,-.2,0); } else { const c=Math.abs(Math.sin(T*6))*.3; B.armL.rotation.set(-1.35,-.45+c,0); B.armR.rotation.set(-1.35,.45-c,0); } });
    if(!RDM) O.P.forEach((p,i)=>{ p[1]-=p[3]*dt; if(p[1]<.05){ p[1]=5.6+Math.random()*1.4; } _pe.set(T*p[5]+p[4], T*p[5]*.7, p[4]); _pq.setFromEuler(_pe); _pm.compose(_pp.set(p[0]+Math.sin(T*1.6+p[4])*.25, p[1], p[2]), _pq, _ps.set(1,1,1)); O.cf.setMatrixAt(i,_pm); }); O.cf.instanceMatrix.needsUpdate=true; O.cf.visible=!RDM;
    O.fx-=dt; if(O.fx<=0){ O.fx=1.15; const sd=((T/1.15)|0)%2?1:-1; burst(new V3(s[0]+sd*2.45, s[1]+.3, s[2]-.3), api.low?12:26, 1.35); }
    const ls=(cam.aspect||1.5)>=1.05, bx=O.box||{x:.56,y:.42}; fitCam(s[0]+(O.wide?.55:0), s[1]+1.92, s[2], (O.wide?3.35:2.5)*(ls?1.17:1), 2.2, ls?{x:Math.max(.3,bx.x),y:.98}:{x:1,y:Math.max(.26,bx.y)}, Math.sin(T*.35)*.12+(ls?.1:0)); seeTick(); }

  /* ════ 한 장면 ════ */
  let lateT=0;   /* (v776) 같이 하기 시간 끝 = 방장이 알린 점수로 모두 같게 (1.6초 안 오면 스스로) */
  function tick(dt){ if(paused && !CO) return; if(FUN) dt=FUN.time(dt); time.t+=dt; if(MAPG && MAPG.userData.sky) MAPG.userData.sky.rotation.y+=dt*.008; if(MAPG && MAPG.userData.caus && !RDM){ MAPG.userData.caus.offset.set(time.t*.03%1, Math.sin(time.t*.35)*.06); }
    if(NETR){ NETR.tick(dt); netApply(dt); if(time.st){ const LN=PT && PT.on ? PT.LEN : MATCH; time.left=Math.max(0, Math.min(LN, LN-(NETR.now()-time.st)/1000)); }
      if(phase==="room" && NETR && NETR.d && NETR.d.h && NETR.d.h.map && NETR.d.h.map!==MAPK) setMap(NETR.d.h.map); }   /* 친구 방에 들어가면 그 방 맵이 뒤에 보임 */
    if(POD){ if(time.over && phase!=="menu" && phase!=="room"){ podTick(dt); if(FUN) FUN.idle(dt); fxTick(dt); return; } podOff(); }
    if(WN && time.over){ stageTick(dt); seeTick(); if(FUN) FUN.idle(dt); fxTick(dt); return; }
    if(phase==="menu" || phase==="room"){ menuTick(dt); if(FUN) FUN.idle(dt); fxTick(dt); pkTick(dt); return; }
    if(phase==="prac"){ prTick(dt); }
    else if(phase==="intro"){ introT+=dt; api.I.lx=api.I.ly=0; const now=NETR?NETR.now():0, done=introSt?now>=introSt+INTRO*1000:introT>=INTRO;
      if(done){ phase="play"; api.menu=false; menuUI("play"); if(PT && PT.on) hintOff2=1; time.cd=introSt?Math.max(.1,(introSt+INTRO*1000+3000-now)/1000):3.2; showHint(); } }
    else if(time.cd>0){ const c0=Math.ceil(time.cd); time.cd-=dt; const c1=Math.ceil(time.cd); eCnt.textContent=time.cd>0?Math.min(3,c1):"GO!"; eCnt.dataset.s=time.cd>0 && PT && PT.on ? PT.goal+"점 먼저 따기!" : ""; if(c1!==c0) api.sfx.tick(); if(time.cd<=0){ api.sfx.up(); setTimeout(()=>{ eCnt.textContent=""; }, 600); hintOff(); } }
    else if(!time.over){ if(!CO) time.left-=dt; if(time.left<=0){ time.left=0; if(CO && PT && PT.on){ if(NETR && NETR.authority()){ PT.tell(); time.over=true; finishTeam(); } else if((lateT+=dt)>1.6){ time.over=true; finishTeam(); } } else { time.over=true; finishMatch(null); } } else lateT=0; }
    if(phase==="play" || phase==="prac") myTick(dt); botsTick(dt);
    if(FUN) FUN.tick(dt); if(PT) PT.tick(dt); pkTick(dt);
    for(const f of FEED) f.t-=dt; if(FEED.length && FEED[FEED.length-1].t<=0){ FEED.pop(); drawFeed(); }
    /* 카메라 */
    const eyeH=me.alive?(me.sl?EYES:EYE):.35, ty=me.p.y+eyeH; if(Math.abs(ty-camY)<.7 && me.onG) camY+=(ty-camY)*Math.min(1,dt*16); else camY=ty;
    cam.position.set(me.p.x, camY, me.p.z); const hs=Math.hypot(me.v.x,me.v.z);
    const asp=cam.aspect||1.5, base=(asp>=1?76:Math.min(100, 76+(1-asp)*55))+FOVA[SET.fov|0];   /* 세로 화면(아이패드 세로)은 위아래 시야를 넓혀 옆이 너무 좁지 않게 */
    const tf=(base+Math.max(0,Math.min(12,(hs-MAXS)*1.4)))*(1-zoom*.55); fov+=(tf-fov)*Math.min(1,dt*8); if(Math.abs(cam.fov-fov)>.05){ cam.fov=fov; cam.updateProjectionMatrix(); }
    roll+=((me.sl?-.06:0)-roll)*Math.min(1,dt*8); camK=Math.max(0, camK-dt*(camK*14+.02)); shk=Math.max(0, shk-dt/.16); const sx=shk>0?(Math.random()-.5)*.022*shk:0, sy=shk>0?(Math.random()-.5)*.022*shk:0;
    cam.rotation.set(me.pitch-deadCam*.5+camK+sy, me.yaw+sx, roll+deadCam*.35);   /* (v730) 쏠 때 살짝 위로 튀었다 돌아옴 · 흠뻑 적실 때 0.16초 흔들림 (조준은 그대로) */
    cam.updateMatrixWorld(); if(!me.alive && !KC && phase==="play" && !time.over) kcOn(null, me.wi); if(KC){ if(me.alive) kcOff(); else kcTick(dt); }
    { if(PT && PT.on && PT.third && me.alive && !KC){ PT.camera(dt, sx, sy); } if(PT && PT.on && PT.third) PT.selfVis(dt); }
    let introK=1; if(phase==="intro"){ const k=Math.min(1, introT/(INTRO*.85)); introK=k*k*(3-2*k); _cP.copy(cam.position); _cQ.copy(cam.quaternion); cam.position.lerpVectors(cFromP, _cP, introK); cam.quaternion.copy(cFromQ).slerp(_cQ, introK); cam.updateMatrixWorld(); }
    /* 내 화면 총 흔들림 · 반동 */
    vmA.bob+=dt*(me.onG && hs>1 ? hs*1.05 : 0); vmA.kick=Math.max(0, vmA.kick-dt*7); vmA.sw=Math.min(1, vmA.sw+dt*4); vmA.swing=Math.max(0, vmA.swing-dt*3.2);
    const bx2=Math.sin(vmA.bob)*.012*Math.min(1,hs/6), by2=Math.abs(Math.cos(vmA.bob))*.014*Math.min(1,hs/6);
    VM.position.set(.24+bx2-zoom*.24, -.22-by2-(1-vmA.sw)*.35+(me.onG?0:.015)-(zoom*.05), -.5+vmA.kick*.05); { const k=(cam.aspect||1.5)<1 && innerWidth>=700 ? .74 : 1; if(VM.scale.x!==k){ VM.scale.setScalar(k); VM.position.x+=.02; } else if(k<1) VM.position.x+=.02; }   /* (v731) 패드 세로 = 물총 작게 (화면 오른쪽 아래를 크게 가렸음) */ VM.rotation.set(.04+vmA.kick*.12+vmA.swing*1.1-(1-vmA.sw)*.6, .2-vmA.swing*.5, -.06+vmA.swing*.4);
    if(VM.userData.sk!==skinK(me)+(BKJ?1:0)) vmSet(VM.userData.wi|0);   /* 캐릭터를 바꾸면 내 팔도 */
    if(FUN) FUN.vm(VM, VMG);
    if(VMG.userData.twin) VMG.userData.twin.position.z=(vmA.side<0?vmA.kick*.06:0); VMG.position.z=vmA.side>0?0:-vmA.kick*.0;
    vmPose(); if(VMG.userData.wi===LAST && VM.userData.arms) hamPose(); { const u=VMG.userData; if(u.wat){ const sl=Math.sin(vmA.bob*1.0)*.12*Math.min(1,hs/6)+vmA.kick*.16; u.wat.rotation.set(vmA.kick*.22, 0, sl*1.4); if(u.bub) u.bub.forEach((q,i)=>{ const k=(time.t*(.5+.13*i)+q.userData.p+(vmA.kick>0?.02:0))%1; q.position.y=q.userData.y0+q.userData.h*k; q.scale.setScalar(k>.86?(1-k)/.14:1); }); } } VM.visible=me.alive && !WN && zoom<.55 && introK>.95 && !(PT && PT.on && PT.third && PT.body);   /* (v774) 조준경이 뜨는 동안 총이 렌즈 안에 겹쳐 보이지 않게 (전 .9) */ vmFlTick(dt); if(!VM.visible) vmFl.visible=false;
    fxTick(dt);   /* (v776) 물은 카메라와 총이 움직인 뒤에 그림 — 전에는 앞 장면의 총구 자리에서 나와 달리면 총 옆 허공에서 나왔음 */ seeTick(); dnTick();
    /* 글자 */
    hitT=Math.max(0,hitT-dt); eHm.style.opacity=hitT>0?1:0; eHm.classList.toggle("hd", hitHead);
    hurtT=Math.max(0,hurtT-dt); eDir.style.opacity=hurtT>0?Math.min(1,hurtT*2):0; if(hurtT>0) eDir.style.transform="rotate("+(-(hurtA-me.yaw)+Math.PI)+"rad)";
    eWet.style.opacity=Math.min(1, me.soak/85); eSoak.style.width=Math.min(100,me.soak)+"%"; eSoak.parentNode.classList.toggle("hot", me.soak>=70); eDead.style.opacity=me.alive?0:1;
    const W=wpn(me), spr=(W.spr||0)+(me.onG?0:1.5)+Math.min(2,hs/6); const g=8+spr*3; eCx.querySelectorAll(".h")[0].style.left=(-10-g)+"px"; eCx.querySelectorAll(".h")[1].style.left=g+"px"; eCx.querySelectorAll(".v")[0].style.top=(-10-g)+"px"; eCx.querySelectorAll(".v")[1].style.top=g+"px"; eCx.style.opacity=zoom>.5?0:1;
    { const so=me.alive && W.t==="snipe" ? Math.max(0, Math.min(1, (zoom-.3)/.45)) : 0; if(eScope._o!==so){ if(so>.5 && !(eScope._o>.5)) scopeN++; eScope._o=so; eScope.style.opacity=so; eHint.style.visibility=so>.3?"hidden":""; eScope.classList.toggle("old", scopeN>3); } }   /* 처음 안내 글이 조준경 글과 겹치지 않게 · 「떼면 쏴요!」 는 처음 세 번만 (조준 도움 없음 — 사용자 「지금 떼요는 너무 한 듯」) */
    const s=Math.max(0,Math.ceil(time.left)); if(s!==eClk._s){ eClk._s=s; eClk.textContent=Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); eClk.classList.toggle("low", s<=30 && !time.over); }
    if(killT>0){ killT-=dt; if(killT<=0) eKill.classList.remove("on"); }
    bdT-=dt; if(bdT<=0){ bdT=.5; drawBoard(); } }
  /* 처음 화면 = 메뉴 (결과의 「한 판 더」 = 바로 시작) */
  if(window.AFUN){ try{ FUN=window.AFUN({scene, cam, me, ACT, WP, time, api, hud, root, disp, toon, RDM, OLDD, HH, BOX, SPAWN, PADS, HT, BL, NC, BAL, BALG, gmat, vmA, groundY, free, sees, raySph, eyeOf, dirOf, hurt, burst, puddle, ringFx, gunModel, esc, wpn, idOf, actorOf, fireIc, vmShow, phase:()=>phase, CO:()=>CO, NETR:()=>NETR, D:()=>D, feed:o=>{ if(NETR) NETR.feed(o); }, shake:v=>{ shk=Math.max(shk,v); }, thr:()=>PT && PT.on ? kOf(1) : "xbal", tint:()=>PT && PT.on && TCL[BTM] || TCW, paint:(p,r,by)=>{ if(by && by.tm!=null) BTM=by.tm; }}); FUN.build(MAPK); }catch(e){ FUN=null; console.warn("arena fun", e); } }
  if(window.ATEAM){ try{ PT=window.ATEAM({scene, cam, me, ACT, BOTL, D:()=>D, CO:()=>CO, NETR:()=>NETR, idOf, actorOf, paused:()=>paused && !CO, WP, time, api, hud, root, disp, toon, OLDD, HH, HT, BL, NC, SPAWN, vmA, vmSet, vmShow, hurt, burst, ringFx, eyeOf, dirOf, trace, rayBox, sees, groundY, gunModel, hold, unhold, gunTip, HMT, HMHIT, mkBody, rmBody, MAPK:()=>MAPK, streak:()=>streak, thr:()=>kOf(1), ultK:()=>kOf(2), BAL, BALG, gmat, skinOf:skinK, camY:()=>camY, shake:v=>{ shk=Math.max(shk,v); }, end:()=>{ if(!time.over){ time.over=true; finishMatch(null); } }, FUN:()=>FUN}); }catch(e){ PT=null; console.warn("arena team", e); } }
  applySet(); placeShow(); menuUI("main"); menuCam();
  if(api.opt.quick){ if(api.opt.mode==="co") goCo(); else beginSolo(); }
  let rmF=false; function render(rn){ if(phase==="room" && BKJ && (rmF=!rmF)) return;   /* (v774) 기다리는 방 = 두 장면에 한 번만 그림 (오래 기다려도 패드가 덜 뜨거움 · 앞 그림이 그대로 남음) */ MG.draw(scene, cam); const va=cam.aspect||1.5, vf=va>=1.3?58:Math.min(92, 58+(1.3-va)*52); if(vmC.aspect!==va || vmC.fov!==vf){ vmC.aspect=va; vmC.fov=vf; vmC.updateProjectionMatrix(); } rn.autoClear=false; rn.clearDepth(); rn.render(vmS, vmC); rn.autoClear=true; }
  function dispose(){ gone=true; try{ api.sfx.vol=1; }catch(e){} if(NETR){ try{ NETR.dispose(); }catch(e){} } if(MAPG) MAPG.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); try{ vmS.traverse(o=>{ if(o.geometry) o.geometry.dispose(); }); XB.slice().forEach(rmBody); }catch(e){}   /* (v776) 손에 든 물총 장면은 따로라 메뉴로 나갈 때마다 남았음 */ disp.forEach(x=>{ try{ x.dispose(); }catch(e){} }); GX.dispose(); Object.values(GM).forEach(m=>{ try{ m.dispose(); }catch(e){} }); BAL.forEach(b=>scene.remove(b.m)); }
  return {get FUN(){ return FUN; }, get PT(){ return PT; }, lobSp, get U2(){ return U2; }, BKS, gunModel, mkBody, rmBody, hold, unhold, gunTip, armOf:()=>{ let r=null; VMG.traverse(o=>{ if(o.name==="vmArms" && !r) o.traverse(q=>{ if(q.isMesh && q.material.map) r=BKS.find(k=>BKC[k] && BKC[k].tx===q.material.map)||"?"; }); }); return r; }, skinK, beginSolo, saveSet, get root(){ return root; }, wpn, STR, BAL, get streak(){ return streak; }, set streak(v){ streak=v; }, killFx, get ol(){ return OLI.visible?OLI.count:0; }, get kc(){ return KC && {a:KC.a, t:KC.t, r:KC.r}; }, get pod(){ return POD && {n:POD.by.length, by:POD.by, box:POD.box}; }, get xb(){ return XB.length; }, get rb(){ return RB.size; }, RESP, get STRN(){ return STR.length; }, get DROPN(){ return DROP.count; }, PKS, pkSpawn, pkTake, reactVis, scene, cam, tick, render, dispose, pause:(v)=>{ paused=!!v; }, vmSet, VM, me, ACT, PEER, get NETR(){ return NETR; }, WP, time, BOX, fire, hurt, spawn, PADS, SPAWN, moveAct, up, win, path, sees, get D(){ return D; }, vmA, get zoom(){ return zoom; },
    get phase(){ return phase; }, get camK(){ return camK; }, get shk(){ return shk; }, get zoomK(){ return zoom; }, vmFl, beginSolo, get demo(){ return {on:demoOn, vis:BOTL.filter(a=>a.G.visible).length, bk:BOTL.filter(a=>a.bk).length, tags:BOTL.filter(a=>a.tag && a.tag.visible).length, p:BOTL.slice(0,3).map(a=>[+a.p.x.toFixed(2), +a.p.y.toFixed(2), +a.p.z.toFixed(2)])}; }, goCo, setMap, get MAPK(){ return MAPK; }, MAPS, MAPL, SET, applySet, menuUI, card, HT, BL, NC, pracStart, get PR(){ return PR; }, groundY, muzzle, vmC, vmTip, fireIc, drawLadder, drawBoard, drawFeed, feedAdd}; }

MG.reg("arena", {ic:"💦", nm:"물총 아레나", tag:"1인칭 · 아레나 무브 · 무기 8단계", bg:"linear-gradient(135deg,#7fd3ff,#2f7fff)", big:"🔫💦",
  how:[["🛢️","<b>빨간 물통</b>을 쏘면 펑! · 🎁 <b>보급 상자</b>를 먼저 주우면 무지개 물대포 · 🎈 물풍선 던지기"],["🎯","한 명을 흠뻑 적실 때마다 <b>다음 무기</b>로 (8단계)"],["🔨","마지막 <b>뿅망치</b>로 맞히면 우승! · 5분이 지나면 가장 멀리 간 사람"],["🛝","달리다 <b>슬라이드</b> → 빨라짐 · 슬라이드 중 점프 = 속도 그대로"],["🐇","땅에 닿는 순간 점프(점프 꾹) = 속도 유지 · 💧 분수 발판 = 높이 점프"],["👐","왼손 = 움직이기 · 오른손 = 끌어서 둘러보기 · 💦 누른 채 끌면 조준"]],
  menu:true,   /* (v599) 탑 → 바로 아레나 메뉴 화면 (혼자 · 같이 · 맵 · 설정 · 무기 · 기록) */
  payTxt:"우승 🪙15 · 3등 안 🪙8 · 참가 🪙5",
  bestTxt:(b,t)=>'🏆 우승 '+(t.win|0)+'번 · 💦 모두 '+(t.kills|0)+'명'+(b.fast?' · 가장 빠른 우승 '+b.fast+'초':'')+(b.wi?' · 최고 '+b.wi+'단계':''),
  ui:{look:true, btns:[{b:"fire", ic:"🔫"}, {b:"jump", ic:"점프"}, {b:"slide", ic:"슬라이드"}, {b:"bal", ic:"🎈"}]},
  start});
})();
