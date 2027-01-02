/* ═════════ (v789) 🍔 변신 숨바꼭질 — OX 자리에 넣을 새 놀이 (시험판: 나 + 봇 5)
   사용자: 「o/x 너무 재미없어보이는데」 → 「그냥 재미자체가 없어보여 새로운 시안들이」 → 「2번으로하면좋긴하겠네 재미도있을거고」
   규칙
   · 숨는 쪽 = 물건 옆에서 「변신」 → 그 물건이 됨 · 가만히 있으면 진짜 물건과 똑같음 · 움직이면 통통 뜀
     점수 = 버틴 시간 + ⭐별사탕 줍기 + 「까꿍」(술래가 가까울수록 많이) + 끝까지 살아남기
   · 술래 = 방을 먼저 외움 → 눈 감음 → 뿅망치로 수상한 물건을 침. 진짜 물건을 치면 망치 힘이 한 칸 줄어듦(아무거나 못 침)
   · 처음 들키면 펑! 3초 동안 빨라져 도망 → 다시 변신 가능 (하트 2) · 두 번째 = 술래 편이 됨 (구경만 하는 아이 없음)
   · 세 판: 역할을 바꿔 가며 · 점수 합계로 순위
   성능: 물건 = InstancedMesh(종류마다 1번 그리기) · 벽·바닥 = 합친 덩어리 · 그림자 = 느린 기기는 바닥 얼룩만 */
(()=>{
const KEY="hide", DFKEY="hyeng_proto_hidedf";
/* ── 물건 (pack, model, 크기, 이름, 반지름) ── 반지름·키는 불러온 뒤 상자에서 다시 잼 */
const KIND={
  chair:["furniture","chair_A",.88,"나무 의자"], chair2:["furniture","chair_B",.88,"파란 의자"], stool:["furniture","chair_stool",1.05,"동그란 의자"],
  tbl:["furniture","table_small",.86,"작은 탁자"], cab:["furniture","cabinet_small",.9,"서랍장"], arm:["furniture","armchair",.76,"안락의자"], arm2:["furniture","armchair_pillows",.76,"노란 안락의자"],
  cact:["furniture","cactus_medium_A",1,"선인장"], lamp:["furniture","lamp_standing",.74,"스탠드"], books:["furniture","book_set",1.45,"책 묶음"],
  pump:["hw","pumpkin_orange",.98,"호박"], lant:["hw","lantern_standing",1.15,"등불"],
  bush:["city","bush",3.3,"화분 나무"], hyd:["city","firehydrant",4.8,"소화전"], box:["city","box_A",4.3,"택배 상자"],
  barrel:["town","barrel",4.5,"나무통"], crate:["town","crate_A_big",4.1,"나무 상자"], bucket:["town","bucket_water",5.8,"물통"],
  burger:["food","burger",2.5,"햄버거"], cake:["food","cake-birthday",1.65,"케이크"], donut:["food","donut-sprinkles",3.5,"도넛"], melon:["food","watermelon",1.8,"수박"],
  soda:["food","soda-can",2.9,"음료수 캔"], pine:["food","pineapple",2.5,"파인애플"], cup:["food","cupcake",2.15,"컵케이크"], pot:["food","pot",1.3,"냄비"], mush:["food","mushroom",5.4,"버섯"],
  gift:["xmas","present_A_red",1.3,"빨간 선물"], gift2:["xmas","present_B_green",1,"초록 선물"], snow:["xmas","snowman_A",.6,"눈사람"]
};
const KS=Object.keys(KIND);
/* ── 방 (x 오른쪽 · z 아래쪽) ── */
const ROOM=[
  {id:"bed",  nm:"침실",   x0:-13,x1:-4, z0:-9,z1:0, n:13, pool:["cab","lamp","chair2","stool","books","cact","gift","arm"]},
  {id:"play", nm:"놀이방", x0:-4, x1:5,  z0:-9,z1:0, n:14, pool:["box","gift","gift2","books","stool","arm2","donut","pump","cup"]},
  {id:"kit",  nm:"부엌",   x0:5,  x1:14, z0:-9,z1:0, n:15, pool:["burger","cake","cup","soda","pot","melon","pine","barrel","chair"]},
  {id:"liv",  nm:"거실",   x0:-13,x1:3,  z0:0, z1:9, n:25, pool:["arm","arm2","chair","tbl","cact","lamp","cab","stool","soda","donut"]},
  {id:"yard", nm:"마당",   x0:3,  x1:14, z0:0, z1:9, n:18, pool:["bush","hyd","pump","crate","barrel","bucket","snow","lant","mush"]}
];
const X0=-13, X1=14, Z0=-9, Z1=9;
/* 안쪽 벽: [x0,z0,x1,z1] — 문 자리는 비워 둠 */
const WALLS=[
  [-4,-9,-4,-6.1],[-4,-3.5,-4,0],  [5,-9,5,-6.4],[5,-3.8,5,0],
  [-13,0,-10.4,0],[-7.8,0,-1.6,0],[1,0,7.8,0],[10.4,0,14,0],
  [3,0,3,2.9],[3,5.6,3,9]
];
const DOOR=[[-4,-4.8],[5,-5.1],[-9.1,0],[-.3,0],[9.1,0],[3,4.25]];
/* 못 변하는 큰 가구: [pack, model, x, z, 회전(90도 단위), 크기, 막음] */
const BIG=[
  ["furniture","bed_double_A",-10.4,-7.55,0,.82,1],["furniture","cabinet_medium_decorated",-6.1,-8.4,0,.92,1],["furniture","rug_oval_A",-8.4,-3.6,0,1.15,0],
  ["furniture","table_medium",.5,-4.6,0,.8,1],["furniture","rug_rectangle_stripes_B",.5,-4.6,0,1.35,0],["furniture","cabinet_medium",2.9,-8.45,0,.92,1],
  ["furniture","table_medium_long",9.6,-3.9,0,.8,1],["furniture","cabinet_medium",7.2,-8.45,0,.95,1],["furniture","cabinet_medium_decorated",9.3,-8.45,0,.95,1],["furniture","cabinet_medium",11.4,-8.45,0,.95,1],
  ["furniture","couch_pillows",-6.2,3.1,0,.86,1],["furniture","rug_rectangle_stripes_A",-6.2,5.1,0,1.4,0],["furniture","table_medium",-6.2,5.1,0,.62,1],["furniture","couch",-11.9,5.2,1,.8,1],
  ["city","bench",10.6,1.0,0,5.2,1]
];
/* ── 난이도 (봇) ── base = 가만히 있는 물건을 의심하는 빠르기 · mv = 움직이는 것을 보는 눈 · hid = 숨는 봇의 솜씨 */
const DF={ easy:{nm:"쉬움", d:"술래가 느긋해요", base:.12, mv:.75, sp:3.75, hid:.25, err:6.5}, normal:{nm:"보통", d:"눈치가 있어요", base:.23, mv:1.1, sp:4.1, hid:.55, err:5.2}, hard:{nm:"어려움", d:"작은 움직임도 봐요", base:.36, mv:1.6, sp:4.45, hid:.85, err:4.4} };
const BOT=[
  {nm:"토토",   av:{skin:0,hair:"short",hc:3,style:"hoodie",top:4,pc:1,sc:2,hat:"none",expr:"grin"}},
  {nm:"별사탕", av:{skin:1,hair:"long",hc:6,style:"dress",top:3,pc:2,sc:1,hat:"none",expr:"smile"}},
  {nm:"콩콩",   av:{skin:2,hair:"short",hc:0,style:"overalls",top:2,pc:3,sc:0,hat:"none",expr:"smile"}},
  {nm:"몽글",   av:{skin:0,hair:"long",hc:5,style:"tee",top:5,pc:1,sc:3,hat:"none",expr:"grin"}},
  {nm:"뭉치",   av:{skin:1,hair:"short",hc:7,style:"hoodie",top:1,pc:0,sc:1,hat:"none",expr:"smile"}}
];
const T={look:12, dark:5, hide:18, seek:75, fin:20, rest:9};
const PR=.3, REACH=1.2, EMAX=6;

/* ── 작은 도우미 ── */
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, hyp=Math.hypot, PI=Math.PI;
const angD=(a,b)=>{ let d=(b-a)%(2*PI); if(d>PI) d-=2*PI; if(d<-PI) d+=2*PI; return d; };
function rng(s){ let a=s>>>0; return ()=>{ a=(a+0x6D2B79F5)>>>0; let t=a; t=Math.imul(t^(t>>>15), t|1); t^=t+Math.imul(t^(t>>>7), t|61); return ((t^(t>>>14))>>>0)/4294967296; }; }
const lin=h=>new THREE.Color(h).convertSRGBToLinear();
function canvas(w,h,f){ const c=document.createElement("canvas"); c.width=w; c.height=h; f(c.getContext("2d"),w,h); return c; }
function tex(c, rep){ const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; if(rep){ t.wrapS=t.wrapT=THREE.RepeatWrapping; } return t; }
const escH=s=>String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* 상자들을 한 덩어리로 (꼭짓점 색) */
function Boxes(){ const P=[],N=[],C=[],I=[]; const F=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
  return { add(x,y,z,w,h,d,col,lo){ const c=lin(col), c2=lo?lin(lo):c; F.forEach(([n,u,v])=>{ const b=P.length/3; [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,e])=>{ const q=[0,1,2].map(i=>n[i]+u[i]*a+v[i]*e); P.push(x+q[0]*w/2, y+q[1]*h/2, z+q[2]*d/2); N.push(n[0],n[1],n[2]); const k=q[1]<0?c2:c; C.push(k.r,k.g,k.b); }); I.push(b,b+1,b+2,b,b+2,b+3); }); return this; },
    mesh(mat){ const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.Float32BufferAttribute(P,3)); g.setAttribute("normal",new THREE.Float32BufferAttribute(N,3)); g.setAttribute("color",new THREE.Float32BufferAttribute(C,3)); g.setIndex(I); return new THREE.Mesh(g,mat); } }; }

/* ── 바닥 그림 ── */
const FLOOR={
  bed:(g,w,h)=>{ g.fillStyle="#b8a3dc"; g.fillRect(0,0,w,h); for(let i=0;i<2600;i++){ g.fillStyle=i%2?"rgba(255,255,255,.07)":"rgba(70,40,120,.09)"; g.fillRect((i*97.3)%w,(i*57.7)%h,2,3); } g.fillStyle="rgba(255,255,255,.16)"; for(let y=0;y<4;y++) for(let x=0;x<4;x++){ g.beginPath(); g.arc(x*w/4+(y%2?w/8:0)+w/16, y*h/4+h/8, 5, 0, 7); g.fill(); } },
  play:(g,w,h)=>{ const c=["#ffd98a","#ffb7a5","#a8dcc4","#a9cdf2"], s=w/4; for(let y=0;y<4;y++) for(let x=0;x<4;x++){ const k=c[(x+y*2)%4]; g.fillStyle=k; g.fillRect(x*s,y*s,s,s); g.fillStyle="rgba(255,255,255,.18)"; g.fillRect(x*s,y*s,s,5); g.fillRect(x*s,y*s,5,s); g.fillStyle="rgba(70,40,60,.16)"; g.fillRect(x*s,(y+1)*s-5,s,5); g.fillRect((x+1)*s-5,y*s,5,s); } },
  kit:(g,w,h)=>{ const s=w/4; for(let y=0;y<4;y++) for(let x=0;x<4;x++){ g.fillStyle=(x+y)%2?"#f4ead6":"#7fb9a9"; g.fillRect(x*s,y*s,s,s); g.fillStyle="rgba(255,255,255,.22)"; g.fillRect(x*s+4,y*s+4,s-8,4); g.strokeStyle="rgba(60,50,60,.22)"; g.lineWidth=3; g.strokeRect(x*s,y*s,s,s); } },
  liv:(g,w,h)=>{ const n=8, ph=h/n, c=["#dcbd97","#d2b189","#e3c7a3","#cdaa82","#d9b891"]; for(let i=0;i<n;i++){ const o=(i*137)%w; for(let k=-1;k<3;k++){ const x=k*w/2+o%(w/2); g.fillStyle=c[(i*3+k*2+10)%5]; g.fillRect(x,i*ph,w/2,ph); g.fillStyle="rgba(110,70,40,.3)"; g.fillRect(x,i*ph,2.5,ph); g.strokeStyle="rgba(90,50,20,.14)"; g.lineWidth=1.5; for(let q=0;q<3;q++){ g.beginPath(); g.moveTo(x+6,i*ph+8+q*8); g.bezierCurveTo(x+w*.15,i*ph+4+q*8,x+w*.32,i*ph+13+q*8,x+w/2-6,i*ph+8+q*8); g.stroke(); } } g.fillStyle="rgba(110,70,40,.36)"; g.fillRect(0,i*ph,w,2.5); g.fillStyle="rgba(255,235,200,.13)"; g.fillRect(0,i*ph+3,w,2.5); } },
  yard:(g,w,h)=>{ g.fillStyle="#6fb765"; g.fillRect(0,0,w,h); for(let i=0;i<5;i++){ g.fillStyle=i%2?"rgba(150,215,120,.22)":"rgba(40,110,60,.14)"; g.beginPath(); g.ellipse((i*211)%w,(i*149)%h,w*.2,h*.14,i,0,7); g.fill(); } for(let i=0;i<900;i++){ g.fillStyle=i%2?"rgba(200,245,150,.26)":"rgba(25,85,45,.24)"; g.fillRect((i*97.3)%w,(i*57.7)%h,2,7); } [["#fff",60,90],["#ffd75e",300,210],["#ff9ec0",420,420],["#fff",170,360]].forEach(([c,x,y])=>{ for(let k=0;k<5;k++){ g.fillStyle=c; g.beginPath(); g.arc(x+Math.cos(k*1.257)*6,y+Math.sin(k*1.257)*6,4.6,0,7); g.fill(); } g.fillStyle="#f6a821"; g.beginPath(); g.arc(x,y,3.6,0,7); g.fill(); }); }
};
const PAPER={ bed:["#8f7cc4","#9d8ad0","dot"], play:["#f0a35e","#f5b374","stripe"], kit:["#5fa9a0","#6fb7ad","tile"] };
function paper(k){ const [a,b,t]=PAPER[k]; return canvas(256,256,(g,w,h)=>{ g.fillStyle=a; g.fillRect(0,0,w,h); g.fillStyle=b; if(t==="stripe") for(let x=0;x<w;x+=64) g.fillRect(x,0,32,h); else if(t==="dot"){ for(let y=0;y<5;y++) for(let x=0;x<5;x++){ g.beginPath(); g.arc(x*64+(y%2?32:0),y*64+20,9,0,7); g.fill(); } } else { for(let y=0;y<4;y++) for(let x=0;x<4;x++) g.fillRect(x*64+4,y*64+4,56,56); } const q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,"rgba(255,240,210,.18)"); q.addColorStop(1,"rgba(30,10,50,.3)"); g.fillStyle=q; g.fillRect(0,0,w,h); }); }

/* ── 화면 글꼴·모양 ── */
function css(){ if(document.getElementById("hdCss")) return; const s=document.createElement("style"); s.id="hdCss"; s.textContent=`
#mgUI.hydeUI{--ink:#1d1230;--pl:#2a1b47;--yl:#ffd23f;--mint:#35e0b0;--red:#ff5a5f;--hj:"HY Juice","Jua",var(--kr)}
#mgUI.hydeUI .mgJoyH{display:none}
#mgUI.hydeUI .mgTop{z-index:7}
.hdTm{position:absolute;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;pointer-events:none;z-index:5}
.hdTm b{font-family:var(--hj);font-weight:400;font-size:40px;line-height:1;color:#fff;-webkit-text-stroke:7px var(--ink);paint-order:stroke fill;font-variant-numeric:tabular-nums}
.hdTm.hot b{color:var(--yl)}
.hdTm span{margin-top:3px;background:var(--ink);color:#fff;font-size:14px;border-radius:9px;padding:3px 11px;white-space:nowrap}
.hdPl{position:absolute;right:max(8px,env(safe-area-inset-right));top:calc(8px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:4px;pointer-events:none;z-index:4}
.hdPl div{display:flex;align-items:center;gap:6px;justify-content:flex-end;background:rgba(29,18,48,.78);border-radius:9px;padding:3px 8px 3px 10px;font-size:12.5px;color:#fff;min-width:80px;line-height:1.25}
.hdPl div.me{background:var(--yl);color:var(--ink)}
.hdPl i{font-style:normal;width:10px;height:10px;border-radius:50%;background:var(--mint);flex:none;border:2px solid var(--ink)}
.hdPl .s i{background:var(--red)}
.hdPl em{font-style:normal;font-variant-numeric:tabular-nums;opacity:.95;min-width:22px;text-align:right}
.hdBn{position:absolute;left:50%;top:calc(92px + env(safe-area-inset-top));transform:translate(-50%,-8px);opacity:0;transition:opacity .16s,transform .16s;font-family:var(--hj);font-size:27px;line-height:1.15;color:#fff;-webkit-text-stroke:6px var(--ink);paint-order:stroke fill;text-align:center;width:min(92vw,620px);pointer-events:none;z-index:5;word-break:keep-all}
.hdBn.on{opacity:1;transform:translate(-50%,0)}
.hdBn small{display:block;font-family:var(--kr);font-size:15px;-webkit-text-stroke:4px var(--ink);margin-top:3px}
.hdBt{position:absolute;right:calc(18px + env(safe-area-inset-right));bottom:calc(22px + env(safe-area-inset-bottom));display:flex;align-items:flex-end;gap:14px;z-index:5;pointer-events:none}
#mgUI.hydeUI .mgB{position:relative;border:4px solid var(--ink);border-radius:26px;background:var(--yl);color:var(--ink);box-shadow:0 5px 0 var(--ink);font-family:var(--hj);width:118px;height:118px;padding:0;overflow:visible;transition:transform .06s,box-shadow .06s,filter .12s}
#mgUI.hydeUI .mgB.dn{transform:translateY(4px);box-shadow:0 1px 0 var(--ink);background:var(--yl)}
#mgUI.hydeUI .mgB.sm{width:92px;height:92px;background:#ff8fb8}
#mgUI.hydeUI .mgB.sm.dn{background:#ff8fb8}
#mgUI.hydeUI .mgB.hm{background:var(--red);color:#fff;width:126px;height:126px}
#mgUI.hydeUI .mgB.off{filter:saturate(.25) brightness(.78)}
#mgUI.hydeUI .mgB .ic{display:flex;align-items:center;justify-content:center}
#mgUI.hydeUI .mgB img{width:74px;height:74px;object-fit:contain;pointer-events:none;margin-bottom:-4px}
#mgUI.hydeUI .mgB svg{width:58px;height:58px;pointer-events:none}
#mgUI.hydeUI .mgB.sm svg{width:42px;height:42px}
#mgUI.hydeUI .mgB u{text-decoration:none;font-size:20px;line-height:1.05;white-space:nowrap}
#mgUI.hydeUI .mgB.sm u{font-size:17px}
#mgUI.hydeUI .mgB s{text-decoration:none;position:absolute;left:0;right:0;bottom:0;height:0;background:rgba(29,18,48,.5);border-radius:0 0 21px 21px;pointer-events:none}
.hdNm{position:absolute;right:0;bottom:calc(100% + 9px);background:var(--ink);color:#fff;font-size:15px;border-radius:9px;padding:4px 10px;white-space:nowrap;font-family:var(--kr)}
.hdLo{position:absolute;left:max(10px,env(safe-area-inset-left));top:calc(58px + env(safe-area-inset-top));align-items:flex-start;display:flex;flex-direction:column;gap:6px;pointer-events:none;z-index:4}
.hdLo>div{display:flex;align-items:center;gap:8px;background:rgba(29,18,48,.82);color:#fff;border-radius:12px;padding:5px 10px;font-size:14px;white-space:nowrap}
.hdPw{display:flex;gap:3px}.hdPw i{width:10px;height:17px;border-radius:4px;background:#57467a}.hdPw i.f{background:var(--yl)}
.hdHt{font-size:17px;letter-spacing:1px}.hdHt i{font-style:normal;opacity:.25;filter:grayscale(1)}.hdHt i.f{opacity:1;filter:none}
.hdSt{display:flex;gap:2px}.hdSt i{width:15px;height:15px;background:#57467a;clip-path:polygon(50% 0,62% 36%,100% 36%,69% 58%,81% 96%,50% 73%,19% 96%,31% 58%,0 36%,38% 36%)}.hdSt i.f{background:var(--mint)}
.hdTg{position:absolute;left:0;top:0;transform:translate(-50%,-100%);font-size:14px;color:#fff;-webkit-text-stroke:3.5px var(--ink);paint-order:stroke fill;white-space:nowrap;pointer-events:none;will-change:transform}
.hdTg.s{color:#ffb0b2}.hdTg.me{color:var(--yl)}
.hdBb{position:absolute;left:0;top:0;background:#fff;color:var(--ink);font-family:var(--hj);font-size:21px;border:3.5px solid var(--ink);border-radius:15px;padding:3px 12px;white-space:nowrap;pointer-events:none}
.hdFl{position:absolute;left:0;top:0;font-family:var(--hj);font-size:25px;color:var(--yl);-webkit-text-stroke:5px var(--ink);paint-order:stroke fill;white-space:nowrap;pointer-events:none}
.hdFl.b{color:#fff}.hdFl.r{color:#ff9a9d}
.hdAr{position:absolute;left:0;top:0;width:44px;height:44px;margin:-22px;pointer-events:none;z-index:3}
.hdAr svg{width:100%;height:100%}
.hdVg{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 90px 26px rgba(255,40,60,.95);opacity:0}
.hdDk{position:absolute;inset:0;background:#140b26;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;opacity:0;pointer-events:none;transition:opacity .25s;z-index:6;text-align:center}
.hdDk.on{opacity:1}.hdDk b{font-family:var(--hj);font-weight:400;font-size:120px;line-height:1;color:var(--yl)}.hdDk span{font-family:var(--hj);font-size:29px;margin-bottom:12px}.hdDk small{font-size:16px;opacity:.85;margin-top:12px}
.hdCd{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(20,11,38,.62);z-index:8;padding:16px;pointer-events:auto}
.hdCd.on{display:flex}
.hdCd .bx{background:var(--pl);border:4px solid var(--ink);border-radius:24px;box-shadow:0 7px 0 var(--ink);width:min(440px,100%);max-height:94%;overflow:auto;padding:18px 18px 20px;color:#fff;text-align:center;touch-action:pan-y}
.hdCd h3{font-family:var(--hj);font-weight:400;font-size:30px;margin:0 0 4px}
.hdCd p{margin:0 0 10px;font-size:16px;opacity:.92;word-break:keep-all}
.hdCd ol{list-style:none;margin:0 0 14px;padding:0;display:flex;flex-direction:column;gap:5px}
.hdCd li{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.08);border-radius:11px;padding:8px 13px;font-size:17px;text-align:left}
.hdCd li.me{background:var(--yl);color:var(--ink)}
.hdCd li b{font-family:var(--hj);font-weight:400;font-size:20px;width:22px}.hdCd li span{flex:1}.hdCd li small{opacity:.8;font-size:13px}.hdCd li em{font-style:normal;font-family:var(--hj);font-size:21px}
.hdGo{border:4px solid var(--ink);background:var(--yl);color:var(--ink);font-family:var(--hj);font-size:25px;border-radius:18px;box-shadow:0 5px 0 var(--ink);padding:11px 26px;min-height:58px;cursor:pointer;touch-action:manipulation}
.hdGo:active{transform:translateY(4px);box-shadow:0 1px 0 var(--ink)}
.hdMn{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:calc(62px + env(safe-area-inset-top)) 16px calc(20px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(20,11,38,.72) 0,rgba(20,11,38,.1) 30%,rgba(20,11,38,0) 48%,rgba(20,11,38,.82) 88%)}
.hdMn h1{font-family:var(--hj);font-weight:400;font-size:min(15vw,74px);line-height:.98;margin:0;text-align:center;color:var(--yl);-webkit-text-stroke:11px var(--ink);paint-order:stroke fill;transform:rotate(-2.5deg)}
.hdMn h1 em{font-style:normal;color:#fff}
.hdMn .sb{margin-top:12px;font-size:17px;text-align:center;-webkit-text-stroke:4px var(--ink);paint-order:stroke fill;word-break:keep-all}
.hdMn .bt{width:min(430px,100%);display:flex;flex-direction:column;gap:11px}
.hdMn .rw{display:flex;gap:10px}.hdMn .rw>*{flex:1}
.hdMn .hdGo.h{background:var(--mint)}.hdMn .hdGo.s{background:var(--red);color:#fff}
.hdMn .hdGo small{display:block;font-family:var(--kr);font-size:13px;margin-top:2px}
.hdMn .df{display:flex;background:var(--ink);border-radius:15px;padding:5px;gap:5px}
.hdMn .df button{flex:1;border:0;border-radius:11px;background:transparent;color:#cdbdf0;font:inherit;font-size:17px;min-height:46px;cursor:pointer;touch-action:manipulation}
.hdMn .df button.on{background:#fff;color:var(--ink)}
.hdMn .hw{border:0;background:transparent;color:#fff;font:inherit;font-size:16px;text-decoration:underline;text-underline-offset:4px;min-height:44px;cursor:pointer}
.hdHw{display:flex;flex-direction:column;gap:9px;margin:10px 0 16px;text-align:left}
.hdHw div{display:flex;gap:12px;align-items:center;background:rgba(255,255,255,.08);border-radius:14px;padding:9px 12px;font-size:16px;line-height:1.35;word-break:keep-all}
.hdHw img{width:52px;height:52px;object-fit:contain;flex:none}
.hdHw b{color:var(--yl);font-weight:400}
@media (max-width:480px){ .hdLo{top:calc(86px + env(safe-area-inset-top))} .hdBn{top:calc(172px + env(safe-area-inset-top))} }
@media (max-height:520px){ .hdMn{padding-top:calc(10px + env(safe-area-inset-top));padding-bottom:calc(10px + env(safe-area-inset-bottom))} .hdMn h1{font-size:44px} .hdMn .sb{margin-top:5px;font-size:15px} .hdMn .bt{width:min(620px,86%);gap:7px} .hdBn{top:calc(80px + env(safe-area-inset-top));font-size:23px} #mgUI.hydeUI .mgB{width:96px;height:96px} #mgUI.hydeUI .mgB.hm{width:104px;height:104px} #mgUI.hydeUI .mgB.sm{width:78px;height:78px} #mgUI.hydeUI .mgB img{width:56px;height:56px} #mgUI.hydeUI .mgB svg{width:44px;height:44px} .hdPl{flex-flow:row wrap;justify-content:flex-end;max-width:36vw} .hdPl div{min-width:0} .hdHw{display:grid;grid-template-columns:1fr 1fr} .hdCd .bx{width:min(640px,100%)} .hdCd ol{display:grid;grid-template-columns:1fr 1fr} }
@media (min-width:700px) and (min-height:700px){ .hdTm b{font-size:56px} .hdTm span{font-size:17px} .hdPl div{font-size:16px;padding:5px 11px;min-width:118px} .hdBn{font-size:38px;top:calc(120px + env(safe-area-inset-top))} .hdBn small{font-size:20px} #mgUI.hydeUI .mgB{width:142px;height:142px} #mgUI.hydeUI .mgB.hm{width:152px;height:152px} #mgUI.hydeUI .mgB.sm{width:112px;height:112px} #mgUI.hydeUI .mgB img{width:92px;height:92px} #mgUI.hydeUI .mgB svg{width:72px;height:72px} #mgUI.hydeUI .mgB u{font-size:24px} #mgUI.hydeUI .mgB.sm u{font-size:20px} .hdLo{top:calc(66px + env(safe-area-inset-top))} .hdLo>div{font-size:18px;padding:7px 14px} .hdPw i{width:14px;height:23px} .hdSt i{width:20px;height:20px} .hdHt{font-size:22px} .hdTg{font-size:17px} }
@media (prefers-reduced-motion:reduce){ .hdBn,.hdDk{transition:none} }`; document.head.appendChild(s); }

const SVG={
  ham:'<svg viewBox="0 0 64 64"><g transform="rotate(-38 32 32)"><rect x="28" y="30" width="8" height="30" rx="4" fill="#ffd23f" stroke="#1d1230" stroke-width="3.5"/><rect x="9" y="9" width="46" height="23" rx="7" fill="#fff" stroke="#1d1230" stroke-width="3.5"/><rect x="19" y="9" width="6" height="23" fill="#ff8f93"/><rect x="39" y="9" width="6" height="23" fill="#ff8f93"/></g></svg>',
  boo:'<svg viewBox="0 0 64 64"><circle cx="32" cy="34" r="22" fill="#fff" stroke="#1d1230" stroke-width="4"/><path d="M19 29q5-7 10 0M35 29q5-7 10 0" fill="none" stroke="#1d1230" stroke-width="4" stroke-linecap="round"/><path d="M21 38h22q-2 11-11 11t-11-11z" fill="#1d1230"/><path d="M29 43h7v5q0 4-3.500 4t-3.500-4z" fill="#ff6f91"/></svg>',
  poof:'<svg viewBox="0 0 64 64"><path d="M32 6l6 13 14-4-4 14 12 6-13 6 4 14-14-4-5 12-6-12-14 4 4-14-12-6 12-6-4-14 14 4z" fill="#fff" stroke="#1d1230" stroke-width="4" stroke-linejoin="round"/></svg>',
  arr:c=>'<svg viewBox="0 0 44 44"><path d="M22 4L38 36 22 28 6 36z" fill="'+c+'" stroke="#1d1230" stroke-width="4" stroke-linejoin="round"/></svg>'
};

/* ═════════ 시작 ═════════ */
function start(api){
  css(); try{ window.PUI && PUI.css && PUI.css(); }catch(e){}
  const ui=api.ui, hud=api.hud, I=api.I, X=api.sfx, LOW=api.low; ui.classList.add("hydeUI");
  const el=(c,h,p)=>{ const d=document.createElement("div"); d.className=c; if(h) d.innerHTML=h; (p||hud).appendChild(d); return d; };
  let dfk=DF[api.opt.df]?api.opt.df:(()=>{ try{ const v=localStorage.getItem(DFKEY); return DF[v]?v:"normal"; }catch(e){ return "normal"; } })();
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(46,1,.5,90), disp=[], keep=x=>{ disp.push(x); return x; };
  scene.background=lin("#1b2448"); scene.fog=new THREE.Fog(scene.background.getHex(), 34, 62);
  scene.add(new THREE.HemisphereLight(0xfff0e0, 0x6a5a8a, .78));
  const sunL=new THREE.DirectionalLight(0xffe2b8, .92); sunL.position.set(-7,15,8); scene.add(sunL); scene.add(sunL.target);
  if(!LOW){ sunL.castShadow=true; sunL.shadow.mapSize.set(1024,1024); const c=sunL.shadow.camera; c.left=c.bottom=-15; c.right=c.top=15; c.near=1; c.far=46; sunL.shadow.bias=-.0012; sunL.shadow.normalBias=.03; }
  const toon=m=>{ try{ TOON.mat(m); }catch(e){} return m; };
  /* 겨울 섬의 눈 덮임 · 밤 창문 빛은 집 안 놀이에선 끔 (마당 물건만 하얘지던 것) → 나갈 때 되돌림 */
  let sn0=0, gl0=0; try{ sn0=TOON.snowV(); gl0=TOON.glowV(); TOON.snow(0); TOON.glow(0); }catch(e){}
  const st={ready:false, ph:"load", t:0, left:0, round:0, rounds:3, over:false, paused:false, seed:(api.opt.seed||Date.now())>>>0, shake:0, hb:0, star:3, itch:0};
  let R=rng(st.seed);
  const W={props:[], inst:{}, big:[], star:[]};
  const KD={};   /* 종류마다 {g, mat, s, r, h, nm, off} */

  /* ── 방 만들기 (한 번만) ── */
  const vcm=toon(keep(new THREE.MeshStandardMaterial({vertexColors:true, roughness:.9})));
  function buildHouse(){
    const gt=keep(tex(canvas(256,256,(g,w,h)=>{ g.fillStyle="#2f5f63"; g.fillRect(0,0,w,h); for(let i=0;i<7;i++){ g.fillStyle=i%2?"rgba(70,130,110,.28)":"rgba(28,52,84,.28)"; g.beginPath(); g.ellipse((i*97)%w,(i*71)%h,38,24,i,0,7); g.fill(); } for(let i=0;i<260;i++){ g.fillStyle=i%2?"rgba(120,190,150,.3)":"rgba(20,45,70,.3)"; g.fillRect((i*97.3)%w,(i*57.7)%h,2.5,7); } for(let i=0;i<7;i++){ g.fillStyle="rgba(255,230,150,.75)"; g.beginPath(); g.arc((i*83+20)%w,(i*139+30)%h,2.6,0,7); g.fill(); } }),true)); gt.repeat.set(22,22); const gm=new THREE.Mesh(keep(new THREE.PlaneGeometry(120,120)), keep(new THREE.MeshBasicMaterial({map:gt}))); gm.rotation.x=-PI/2; gm.position.set(0,-.34,0); scene.add(gm);
    ROOM.forEach(r=>{ const w=r.x1-r.x0, d=r.z1-r.z0, t=keep(tex(canvas(512,512,FLOOR[r.id]),true)), sz=r.id==="liv"?4:r.id==="yard"?5:4.5; t.repeat.set(w/sz,d/sz);
      const m=new THREE.Mesh(keep(new THREE.PlaneGeometry(w,d)), toon(keep(new THREE.MeshStandardMaterial({map:t, roughness:.95})))); m.rotation.x=-PI/2; m.position.set((r.x0+r.x1)/2,0,(r.z0+r.z1)/2); m.receiveShadow=true; scene.add(m); });
    const b=Boxes(), cap="#9a6238", H=.95, wl=(x0,z0,x1,z1,h,c,c2)=>{ const vx=x0===x1, L=vx?z1-z0:x1-x0, x=(x0+x1)/2, z=(z0+z1)/2, th=.24; b.add(x,h/2,z, vx?th:L+(vx?0:.24), h, vx?L+.24:th, c, c2); b.add(x,h+.06,z, vx?th+.13:L+.36, .12, vx?L+.36:th+.13, cap); };
    WALLS.forEach(w=>wl(w[0],w[1],w[2],w[3],H,"#f3dfbd","#d9bd94"));
    /* 바깥: 왼쪽·오른쪽·앞은 낮게, 마당은 흰 울타리 */
    wl(X0,Z0,X0,Z1,H,"#f3dfbd","#d9bd94"); wl(X1,Z0,X1,0,H,"#f3dfbd","#d9bd94"); wl(X0,Z1,3,Z1,.42,"#f3dfbd","#d9bd94");
    for(let x=3.35;x<X1;x+=.62) b.add(x,.34,Z1,.36,.68,.1,"#fff6e6","#e2d2bd"); b.add(8.6,.42,Z1,10.9,.12,.06,"#fff6e6");
    for(let z=.35;z<Z1;z+=.62) b.add(X1,.34,z,.1,.68,.36,"#fff6e6","#e2d2bd"); b.add(X1,.42,4.5,.06,.12,8.9,"#fff6e6");
    /* 집 밑단 */
    b.add(.5,-.17,0,27.9,.33,18.9,"#7a5a4e","#4b3a4b");
    /* 북쪽 벽(높음) — 벽지 + 창 */
    const NH=2.75; [["bed",-13,-4],["play",-4,5],["kit",5,14]].forEach(([k,a,c])=>{ const t=keep(tex(paper(k),true)); t.repeat.set((c-a)/2.4,1); const m=new THREE.Mesh(keep(new THREE.PlaneGeometry(c-a,NH)), toon(keep(new THREE.MeshStandardMaterial({map:t, roughness:.95})))); m.position.set((a+c)/2,NH/2,Z0+.02); m.receiveShadow=true; scene.add(m); });
    b.add(.5,NH/2,Z0-.14,27.3,NH,.24,"#e9d2ac"); b.add(.5,NH+.07,Z0-.08,27.5,.16,.42,cap); b.add(.5,.13,Z0+.06,27,.26,.08,"#fff1da"); [-4,5].forEach(x=>b.add(x,NH/2,Z0+.1,.26,NH,.3,"#f3dfbd","#d9bd94"));
    /* 창문(밤하늘) + 커튼 · 액자 · 선반 */
    const win=keep(new THREE.MeshBasicMaterial({map:keep(tex(canvas(128,128,(g,w,h)=>{ const q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,"#2a3a86"); q.addColorStop(1,"#8d7ad0"); g.fillStyle=q; g.fillRect(0,0,w,h); g.fillStyle="#fff3c4"; g.beginPath(); g.arc(90,36,13,0,7); g.fill(); for(let i=0;i<22;i++){ g.fillStyle="rgba(255,255,255,.85)"; g.fillRect((i*37)%w,(i*53)%90,2,2); } })))})), wg=keep(new THREE.PlaneGeometry(1.5,1.15));
    [[-8.2,"#ff9ec0"],[-1.9,"#ffd23f"],[4.0,"#ffd23f",1],[12.9,"#ffffff",1]].forEach(([x,c,sm])=>{ if(sm) return; const m=new THREE.Mesh(wg,win); m.position.set(x,1.72,Z0+.06); scene.add(m); b.add(x,1.72,Z0+.08,1.66,.07,.05,"#fff1da"); b.add(x,1.72,Z0+.08,.07,1.2,.05,"#fff1da"); [[0,.62,1.72,.1],[0,-.62,1.9,.14]].forEach(([,y,w,h])=>b.add(x,1.72+y,Z0+.1,w,h,.14,"#fff1da")); [-1,1].forEach(s=>b.add(x+s*.86,1.7,Z0+.13,.34,1.4,.12,c)); b.add(x,2.42,Z0+.13,2.2,.1,.16,cap); });
    [[-11.7,"#ffd23f","#ff8f93"],[1.4,"#7fd6c0","#fff"],[6.4,"#ffb26b","#fff"]].forEach(([x,c,d])=>{ b.add(x,1.9,Z0+.07,.8,.62,.06,cap); b.add(x,1.9,Z0+.1,.64,.46,.04,c); b.add(x-.08,1.84,Z0+.12,.2,.2,.03,d); });
    [[9.3],[12.2]].forEach(([x])=>{ b.add(x,1.85,Z0+.24,1.7,.08,.4,cap); [["#ff8f93",.3],["#7fd6c0",.42],["#ffd23f",.26],["#a9cdf2",.36]].forEach(([c,h],i)=>b.add(x-.6+i*.4,1.89+h/2,Z0+.24,.24,h,.24,c)); });
    const hm=b.mesh(vcm); hm.castShadow=!LOW; hm.receiveShadow=true; disp.push(hm.geometry); scene.add(hm);
    /* 벽 밑 어둠 + 등불 빛 웅덩이 (그림 한 장씩) */
    const sh=keep(new THREE.MeshBasicMaterial({map:keep(new THREE.CanvasTexture(canvas(8,64,(g,w,h)=>{ const q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,"rgba(30,12,50,.5)"); q.addColorStop(1,"rgba(30,12,50,0)"); g.fillStyle=q; g.fillRect(0,0,w,h); }))), transparent:true, depthWrite:false}));
    const shg=keep(new THREE.PlaneGeometry(1,1)), sA=(x,z,w,d,ry)=>{ const m=new THREE.Mesh(shg,sh); m.rotation.set(-PI/2,0,ry||0); m.scale.set(w,d,1); m.position.set(x,.012,z); m.renderOrder=1; scene.add(m); };
    sA(.5,Z0+.6,27,1.2); WALLS.forEach(w=>{ if(w[1]===w[3]) sA((w[0]+w[2])/2,w[1]+.5,w[2]-w[0]+.2,.8); else sA(w[0]+.45,(w[1]+w[3])/2,w[3]-w[1]+.2,.7,PI/2); });
    const gl=keep(new THREE.MeshBasicMaterial({map:keep(new THREE.CanvasTexture(canvas(128,128,(g)=>{ const q=g.createRadialGradient(64,64,2,64,64,64); q.addColorStop(0,"rgba(255,206,120,.62)"); q.addColorStop(.5,"rgba(255,180,90,.2)"); q.addColorStop(1,"rgba(255,170,80,0)"); g.fillStyle=q; g.fillRect(0,0,128,128); }))), transparent:true, depthWrite:false, blending:THREE.AdditiveBlending, opacity:.55}));
    [[-8.5,-4.5,8],[.5,-4.6,8],[9.5,-4.2,8.5],[-6.2,4.6,10.5],[8.6,4.6,7]].forEach(([x,z,r])=>{ const m=new THREE.Mesh(shg,gl); m.rotation.x=-PI/2; m.scale.set(r,r,1); m.position.set(x,.016,z); m.renderOrder=1; scene.add(m); });
    /* 큰 가구 */
    BIG.forEach(([p,k,x,z,ry,s,solid])=>{ const m=KK.mesh(p,k,{s}); if(!m) return; const g=new THREE.Group(); g.add(m); g.position.set(x,solid?0:.008,z); g.rotation.y=ry*PI/2; m.castShadow=!LOW && !!solid; scene.add(g); const q=KK.R[p].G[k].boundingBox, w=(q.max.x-q.min.x)*s, d=(q.max.z-q.min.z)*s, a=ry%2?d:w, c=ry%2?w:d; if(solid) W.big.push([x-a/2,z-c/2,x+a/2,z+c/2]); });
  }
  const SOLID=[]; function solids(){ SOLID.length=0; const t=.12; WALLS.concat([[X0,Z0,X0,Z1],[X1,Z0,X1,Z1],[X0,Z0,X1,Z0],[X0,Z1,X1,Z1]]).forEach(w=>SOLID.push([w[0]-t,w[1]-t,w[2]+t,w[3]+t])); W.big.forEach(b=>SOLID.push(b)); }
  const roomAt=(x,z)=>{ for(let i=0;i<ROOM.length;i++){ const r=ROOM[i]; if(x>=r.x0 && x<r.x1 && z>=r.z0 && z<r.z1) return i; } return -1; };

  /* ── 물건 놓기 (판마다 새로) ── */
  const _m=new THREE.Matrix4(), _q=new THREE.Quaternion(), _p=new THREE.Vector3(), _s=new THREE.Vector3(), _e=new THREE.Euler();
  let blob=null;
  function setInst(p, lift, rx, rz){ const k=KD[p.k], im=W.inst[p.k]; _e.set(rx||0, p.ry, rz||0); _q.setFromEuler(_e); _p.set(k.ox,k.oy,k.oz).applyQuaternion(_q); _p.x+=p.x; _p.y+=lift||0; _p.z+=p.z; _s.setScalar(k.s); _m.compose(_p,_q,_s); im.setMatrixAt(p.i,_m); im.instanceMatrix.needsUpdate=true; }
  function layout(){ R=rng((st.seed+st.round*7919)>>>0); W.props.length=0; grid(); flood(); const cnt={};
    ROOM.forEach((r,ri)=>{ const pool=r.pool.slice(); for(let i=pool.length-1;i>0;i--){ const j=(R()*(i+1))|0; [pool[i],pool[j]]=[pool[j],pool[i]]; }
      const use=pool.slice(0,Math.min(pool.length, ri>=3?7:6)); let n=0, tr=0; while(n<r.n && tr++<900){ const k=use[n<use.length?n:(R()*use.length)|0], q=KD[k]; let x,z; const m=q.r+.3;
          if(R()<(ri===3?.42:.6)){ const e=(R()*4)|0; x=e===0?r.x0+m:e===1?r.x1-m:lerp(r.x0+m,r.x1-m,R()); z=e===2?r.z0+m+.05:e===3?r.z1-m:lerp(r.z0+m,r.z1-m,R()); } else { x=lerp(r.x0+m,r.x1-m,R()); z=lerp(r.z0+m,r.z1-m,R()); }
          if(!spot(x,z,q.r,.42)) continue; if(!fits(x,z,q.r)) continue; W.props.push({k, x, z, ry:((R()*4)|0)*PI/2+(R()-.5)*.3, r:q.r, rm:ri, w:0, i:(cnt[k]=(cnt[k]|0)+1)-1}); n++; } });
    KS.forEach(k=>{ const im=W.inst[k]; im.count=cnt[k]|0; im.visible=im.count>0; }); W.props.forEach(p=>setInst(p,0)); blobs(); }
  /* 놓아도 되나: 벽·큰 가구·문 앞·다른 물건 */
  function spot(x,z,r,gap){ for(const s of SOLID){ const dx=x-clamp(x,s[0],s[2]), dz=z-clamp(z,s[1],s[3]); if(dx*dx+dz*dz<(r+.06)*(r+.06)) return false; } for(const d of DOOR) if(hyp(x-d[0],z-d[1])<1.35+r*.5) return false; for(const p of W.props) if(hyp(x-p.x,z-p.z)<r+p.r+gap) return false; return true; }
  function blobs(){ const n=W.props.length; W.props.forEach((p,i)=>{ _q.setFromAxisAngle(_p.set(1,0,0),-PI/2); _s.set(p.r*2.9,p.r*2.9,1); _m.compose(_p.set(p.x,.02,p.z),_q,_s); blob.setMatrixAt(i,_m); }); blob.count=n; blob.instanceMatrix.needsUpdate=true; }

  /* ── 길 찾기 (0.5칸 격자) ── */
  const GS=.5, GW=Math.round((X1-X0)/GS), GH=Math.round((Z1-Z0)/GS), blk=new Uint8Array(GW*GH), gc=new Float32Array(GW*GH), gp=new Int32Array(GW*GH), gs=new Int32Array(GW*GH); let gsn=0;
  const cx=i=>X0+(i%GW+.5)*GS, cz=i=>Z0+((i/GW|0)+.5)*GS, ci=(x,z)=>clamp(((z-Z0)/GS)|0,0,GH-1)*GW+clamp(((x-X0)/GS)|0,0,GW-1);
  function grid(){ for(let i=0;i<blk.length;i++){ const x=cx(i), z=cz(i); let b=0; for(const s of SOLID){ const dx=x-clamp(x,s[0],s[2]), dz=z-clamp(z,s[1],s[3]); if(dx*dx+dz*dz<.1){ b=1; break; } } if(!b) for(const p of W.props) if(hyp(x-p.x,z-p.z)<p.r+.26){ b=1; break; } blk[i]=b; } }
  /* 시작 자리(현관)에서 걸어서 갈 수 있는 칸 세기 — 물건을 하나 놓을 때마다 확인해서, 못 들어가는 구석이나 못 만지는 물건이 안 생김 */
  const seen=new Uint8Array(GW*GH), stk=new Int32Array(GW*GH*4); let freeN=0;
  function flood(){ seen.fill(0); let n=0, c=0; for(let k=0;k<4 && !n;k++){ const i=ci(-.3+k*.5-.5,1.3); if(!blk[i]){ stk[n++]=i; seen[i]=1; } } while(n){ const i=stk[--n], x=i%GW; c++; if(x>0 && !blk[i-1] && !seen[i-1]){ seen[i-1]=1; stk[n++]=i-1; } if(x<GW-1 && !blk[i+1] && !seen[i+1]){ seen[i+1]=1; stk[n++]=i+1; } if(i>=GW && !blk[i-GW] && !seen[i-GW]){ seen[i-GW]=1; stk[n++]=i-GW; } if(i<GW*(GH-1) && !blk[i+GW] && !seen[i+GW]){ seen[i+GW]=1; stk[n++]=i+GW; } } freeN=0; for(let i=0;i<blk.length;i++) if(!blk[i]) freeN++; return c; }
  const touch=(x,z,r)=>{ for(let a=0;a<12;a++) if(seen[ci(x+Math.cos(a*PI/6)*(r+.5), z+Math.sin(a*PI/6)*(r+.5))]) return true; return false; };
  function fits(x,z,r){ const ch=[], R_=r+.26, a=ci(x-R_,z-R_), b=ci(x+R_,z+R_); for(let j=(a/GW|0);j<=(b/GW|0);j++) for(let i=a%GW;i<=b%GW;i++){ const k=j*GW+i; if(!blk[k] && hyp(x-cx(k),z-cz(k))<R_){ blk[k]=1; ch.push(k); } } const c=flood(); if(c===freeN && touch(x,z,r) && W.props.every(p=>Math.abs(p.x-x)>2.6||Math.abs(p.z-z)>2.6||touch(p.x,p.z,p.r))) return true; ch.forEach(k=>{ blk[k]=0; }); return false; }
  function near(i){ if(!blk[i]) return i; const x=i%GW, y=i/GW|0; for(let r=1;r<7;r++) for(let a=-r;a<=r;a++) for(let b=-r;b<=r;b++){ if(Math.max(Math.abs(a),Math.abs(b))!==r) continue; const X_=x+a, Y=y+b; if(X_<0||Y<0||X_>=GW||Y>=GH) continue; if(!blk[Y*GW+X_]) return Y*GW+X_; } return i; }
  const heap=[]; function hpush(i,f){ heap.push([f,i]); let c=heap.length-1; while(c>0){ const p=(c-1)>>1; if(heap[p][0]<=heap[c][0]) break; [heap[p],heap[c]]=[heap[c],heap[p]]; c=p; } } function hpop(){ const t=heap[0], l=heap.pop(); if(heap.length){ heap[0]=l; let c=0; for(;;){ let k=c*2+1; if(k>=heap.length) break; if(k+1<heap.length && heap[k+1][0]<heap[k][0]) k++; if(heap[c][0]<=heap[k][0]) break; [heap[c],heap[k]]=[heap[k],heap[c]]; c=k; } } return t[1]; }
  function path(x0,z0,x1,z1){ const a=near(ci(x0,z0)), b=near(ci(x1,z1)); gsn++; heap.length=0; gc[a]=0; gs[a]=gsn; gp[a]=-1; hpush(a,0); const bx=b%GW, by=b/GW|0; let n=0, ok=false; while(heap.length && n++<4000){ const i=hpop(); if(i===b){ ok=true; break; } const x=i%GW, y=i/GW|0; for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++){ if(!dx&&!dy) continue; const X_=x+dx, Y=y+dy; if(X_<0||Y<0||X_>=GW||Y>=GH) continue; const j=Y*GW+X_; if(blk[j]) continue; if(dx&&dy&&(blk[y*GW+X_]||blk[Y*GW+x])) continue; const c=gc[i]+(dx&&dy?1.414:1); if(gs[j]!==gsn || c<gc[j]-1e-4){ gs[j]=gsn; gc[j]=c; gp[j]=i; hpush(j, c+hyp(bx-X_,by-Y)); } } }
    if(!ok) return null; const o=[]; for(let i=b;i!==-1;i=gp[i]) o.push([cx(i),cz(i)]); o.reverse(); const q=[o[0]]; let c=0; while(c<o.length-1){ let k=Math.min(o.length-1,c+14); while(k>c+1 && !clear(o[c],o[k])) k--; q.push(o[k]); c=k; } q.shift(); return q; }
  function clear(a,b){ const d=hyp(b[0]-a[0],b[1]-a[1]), n=Math.ceil(d/.22); for(let i=0;i<=n;i++){ const t=i/n; if(blk[ci(a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)]) return false; } return true; }
  /* 벽에 가려 안 보이나 (낮은 벽이지만 봇은 벽 너머를 못 봄) */
  function seeThru(ax,az,bx,bz){ for(let i=0;i<WALLS.length;i++){ const w=WALLS[i]; if(w[0]===w[2]){ if((ax-w[0])*(bx-w[0])<0){ const z=az+(bz-az)*(w[0]-ax)/(bx-ax); if(z>w[1]&&z<w[3]) return false; } } else if((az-w[1])*(bz-w[1])<0){ const x=ax+(bx-ax)*(w[1]-az)/(bz-az); if(x>w[0]&&x<w[2]) return false; } } return true; }

  /* ── 사람 ── */
  const PL_=[]; const eyeG={w:keep(new THREE.SphereGeometry(.105,14,10)), b:keep(new THREE.SphereGeometry(.058,12,8)), wm:keep(new THREE.MeshBasicMaterial({color:0xffffff})), bm:keep(new THREE.MeshBasicMaterial({color:lin("#1d1230")}))};
  const hamM=Boxes(); hamM.add(0,-.02,.17,.06,.06,.42,"#ffc533"); const HG=hamM.mesh(vcm).geometry; disp.push(HG);
  const headG=keep(new THREE.CylinderGeometry(.135,.135,.36,14)), headM=toon(keep(new THREE.MeshStandardMaterial({color:lin("#ff4d54"), roughness:.55}))), ringG=keep(new THREE.CylinderGeometry(.148,.148,.05,14)), ringM=toon(keep(new THREE.MeshStandardMaterial({color:lin("#fff3e0"), roughness:.6})));
  function hammer(){ const g=new THREE.Group(); g.add(new THREE.Mesh(HG,vcm)); const h=new THREE.Group(); h.position.z=.4; const a=new THREE.Mesh(headG,headM); h.add(a); [-.17,0,.17].forEach(y=>{ const r=new THREE.Mesh(ringG,ringM); r.position.y=y; h.add(r); }); g.add(h); g.userData.h=h; g.traverse(o=>{ o.castShadow=!LOW; }); return g; }
  function mk(i, nm, av, me){ const P=buildAvatar(av); P.t=Math.random()*9; P.blinkT=1+Math.random()*3; P.moving=false; P.face=0; P.g.scale.setScalar(1.08); scene.add(P.g); P.g.traverse(o=>{ if(o.isMesh) o.castShadow=!LOW && !o.userData.ol; });
    const c={i, nm, me:!!me, P, x:0, z:0, vx:0, vz:0, face:0, sp:0, team:"h", k:"", dg:new THREE.Group(), ey:new THREE.Group(), hp:2, inv:0, boost:0, stun:0, swing:0, cd:0, en:EMAX, sc:0, rs:0, hop:0, boo:0, booCd:0, live:true, turn:0, still:0, blend:0, squash:0, out:0, show:true, ai:{path:null, pi:0, t:0, sus:{}, tgt:null}};
    c.ham=hammer(); c.ham.position.set(0,-.3,.05); c.ham.rotation.x=.35; c.ham.scale.setScalar(1.4); (P.armR||P.g).add(c.ham); c.ham.visible=false;
    c.dm=new THREE.Mesh(new THREE.BufferGeometry(), vcm); c.dm.castShadow=!LOW; c.dm.receiveShadow=true; c.dg.add(c.dm); [-1,1].forEach(s=>{ const w=new THREE.Mesh(eyeG.w,eyeG.wm), b=new THREE.Mesh(eyeG.b,eyeG.bm); w.position.set(s*.13,0,0); b.position.set(s*.12,0,.066); c.ey.add(w); c.ey.add(b); }); c.dg.add(c.ey); c.dg.visible=false; scene.add(c.dg);
    const bm=new THREE.Mesh(blob.geometry, blob.material); bm.rotation.x=-PI/2; bm.position.y=.021; bm.renderOrder=2; scene.add(bm); c.bm=bm; c.tag=el("hdTg"+(me?" me":""), escH(nm)); c.tag.style.display="none"; PL_.push(c); return c; }
  let ME=null, meR=null, tgR=null;
  function disguise(c, k, quiet){ const q=KD[k]; c.k=k; c.dm.geometry=q.g; c.dm.material=q.mat; c.dm.scale.setScalar(q.s); c.dm.position.set(q.ox,q.oy,q.oz); c.eh=Math.min(q.h*.66, q.h-.16); c.ef=q.fz; c.ey.scale.setScalar(clamp(q.r*1.75,.75,1.25)); c.dg.visible=true; c.P.g.visible=false; c.squash=1; c.still=0; if(!quiet) poof(c.x,c.z,q.h*.6,"#fff"); setBlend(c); }
  function undis(c){ c.k=""; c.dg.visible=false; c.P.g.visible=true; c.squash=1; }
  /* 감쪽같음 0~1: 같은 방에 같은 물건이 있나 · 문 앞이 아닌가 · 벽·물건 곁인가 */
  function setBlend(c){ if(!c.k){ c.blend=0; return; } const rm=roomAt(c.x,c.z); let n=0, near_=9; for(const p of W.props){ const d=hyp(p.x-c.x,p.z-c.z); if(p.k===c.k && p.rm===rm) n++; if(d-p.r<near_) near_=d-p.r; } let wall=9; for(const s of SOLID){ const d=hyp(c.x-clamp(c.x,s[0],s[2]), c.z-clamp(c.z,s[1],s[3])); if(d<wall) wall=d; } let door=9; for(const d of DOOR) door=Math.min(door, hyp(c.x-d[0],c.z-d[1]));
    c.blend=clamp((n?.5:0)+(n>1?.12:0)+(Math.min(wall,near_)<1.0?.3:Math.min(wall,near_)<1.6?.14:0)+.1-(door<1.5?.45:0),0,1); }

  /* ── 연기 · 조각 · 글자 ── */
  const PF=[], pfG=keep(new THREE.IcosahedronGeometry(.2,1)), pfM=toon(keep(new THREE.MeshStandardMaterial({color:0xffffff, roughness:1}))); let pfI=null;
  function poof(x,z,y,col,n,sp){ n=n||12; for(let i=0;i<n;i++){ const a=i/n*2*PI+Math.random()*.5, v=(sp||2.1)*(.6+Math.random()*.7); PF.push({x,y:y||.4,z,vx:Math.cos(a)*v,vy:1+Math.random()*1.8,vz:Math.sin(a)*v,t:0,d:.42+Math.random()*.25,s:.7+Math.random()*.8,c:col}); } while(PF.length>72) PF.shift(); }
  const FL=[]; function float(x,y,z,txt,cls,d){ const e=el("hdFl "+(cls||""),txt); FL.push({e,x,y,z,t:0,d:d||.95}); if(FL.length>10){ const o=FL.shift(); o.e.remove(); } }
  const BB=[]; function bubble(c,txt,d){ const e=el("hdBb",txt); BB.push({e,c,t:0,d:d||1.1}); }
  const RG=[]; const rgG=keep(new THREE.RingGeometry(.86,1,40)), rgM=()=>new THREE.MeshBasicMaterial({color:lin("#ffd23f"), transparent:true, depthWrite:false}); function ring(x,z,r,col){ let o=RG.find(q=>q.t>=q.d); if(!o){ if(RG.length>8) return; const m=new THREE.Mesh(rgG,keep(rgM())); m.rotation.x=-PI/2; m.renderOrder=3; scene.add(m); o={m}; RG.push(o); } o.m.position.set(x,.05,z); o.m.material.color.copy(lin(col||"#ffd23f")); o.r=r; o.t=0; o.d=.75; o.m.visible=true; }
  /* 별사탕 */
  let starG=null, starM=null; function stars(){ const s=new THREE.Shape(); for(let i=0;i<10;i++){ const a=i*PI/5+PI/2, r=i%2?.13:.28; s[i?"lineTo":"moveTo"](Math.cos(a)*r,Math.sin(a)*r); } starG=keep(new THREE.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1})); starG.center(); starM=keep(new THREE.MeshStandardMaterial({color:lin("#ffd23f"), emissive:lin("#b57400"), roughness:.4})); toon(starM); const olM=keep(new THREE.MeshBasicMaterial({color:lin("#5a2a10"),side:THREE.BackSide})); for(let i=0;i<4;i++){ const m=new THREE.Mesh(starG,starM), o=new THREE.Mesh(starG,olM); o.scale.set(1.22,1.22,1.5); m.add(o); m.visible=false; scene.add(m); W.star.push({m,on:false,x:0,z:0,t:0}); } }
  function dropStar(){ const s=W.star.find(q=>!q.on); if(!s) return; const H=PL_.filter(c=>c.team==="h"); if(!H.length) return; for(let n=0;n<40;n++){ const c=H[(Math.random()*H.length)|0], a=Math.random()*2*PI, d=2.5+Math.random()*4, x=c.x+Math.cos(a)*d, z=c.z+Math.sin(a)*d; if(x<X0+.7||x>X1-.7||z<Z0+.7||z>Z1-.7||blk[ci(x,z)]) continue; if(W.star.some(q=>q.on && hyp(q.x-x,q.z-z)<3)) continue; s.on=true; s.x=x; s.z=z; s.t=0; s.m.visible=true; s.m.position.set(x,.5,z); return; } }

  /* ── 화면 ── */
  const H={};
  function buildHud(){ H.dk=el("hdDk","<span>눈 감았어요!</span><b>5</b><small>친구들이 물건으로 변하고 있어요</small>"); H.vg=el("hdVg"); H.tm=el("hdTm","<b>0</b><span></span>"); H.tb=H.tm.querySelector("b"); H.ts=H.tm.querySelector("span"); H.pl=el("hdPl"); H.bn=el("hdBn"); H.ar=el("hdAr",SVG.arr("#ff5a5f")); H.ar.style.display="none"; H.ar2=el("hdAr",SVG.arr("#ffd23f")); H.ar2.style.display="none"; H.lo=el("hdLo",'<div class="l1"></div><div class="l2"></div>'); H.l1=H.lo.children[0]; H.l2=H.lo.children[1];
    H.bt=el("hdBt",'<div class="mgB sm" data-b="fire">'+SVG.boo+'<u>까꿍</u><s></s></div><div class="mgB" data-b="jump"><span class="ic">'+SVG.poof+'</span><u>변신</u><span class="hdNm"></span></div><div class="mgB hm" data-b="bal">'+SVG.ham+'<u>뿅!</u><s></s></div>',ui); H.boo=H.bt.children[0]; H.tr=H.bt.children[1]; H.hm=H.bt.children[2]; H.nm=H.tr.querySelector(".hdNm"); H.ic=H.tr.querySelector(".ic"); H.cd=el("hdCd","",ui); [H.tm,H.pl,H.lo,H.bt].forEach(e=>{ e.style.display="none"; }); }
  let bnT=0; function banner(h,ms){ H.bn.innerHTML=h; H.bn.classList.add("on"); bnT=(ms||1700)/1000; }
  const ICO={}; function icon(k){ if(ICO[k]) return ICO[k]; const q=KD[k], r=api.renderer, N=148; try{ const rt=new THREE.WebGLRenderTarget(N,N); rt.texture.encoding=THREE.sRGBEncoding; const s=new THREE.Scene(); s.add(new THREE.HemisphereLight(0xffffff,0xa99cc8,.95)); const d=new THREE.DirectionalLight(0xffffff,.75); d.position.set(-2,4,4); s.add(d); const m=new THREE.Mesh(q.g,q.mat); m.scale.setScalar(q.s); m.position.set(q.ox,q.oy-q.h/2,q.oz); const g=new THREE.Group(); g.add(m); g.rotation.y=.5; s.add(g); const e=Math.max(q.r*1.18,q.h*.66), c=new THREE.OrthographicCamera(-e,e,e,-e,.1,30); c.position.set(0,4,7); c.lookAt(0,0,0); const cc=new THREE.Color(); r.getClearColor(cc); const ca=r.getClearAlpha(); r.setClearColor(0,0); r.setRenderTarget(rt); r.clear(); r.render(s,c); const b=new Uint8Array(N*N*4); r.readRenderTargetPixels(rt,0,0,N,N,b); r.setRenderTarget(null); r.setClearColor(cc,ca); ICO[k]=canvas(N,N,g2=>{ const im=g2.createImageData(N,N); for(let y=0;y<N;y++) im.data.set(b.subarray((N-1-y)*N*4,(N-y)*N*4),y*N*4); g2.putImageData(im,0,0); }).toDataURL(); rt.dispose(); }catch(e){ ICO[k]=""; } return ICO[k]; }
  const set=(e,p,v)=>{ if(e["_"+p]!==v){ e["_"+p]=v; if(p==="html") e.innerHTML=v; else if(p==="txt") e.textContent=v; else e.style[p]=v; } };
  let plKey=""; function drawList(){ const k=PL_.map(c=>c.nm+c.team+(c.sc|0)).join("|"); if(k===plKey) return; plKey=k; H.pl.innerHTML=PL_.slice().sort((a,b)=>b.sc-a.sc).map(c=>'<div class="'+(c.me?"me ":"")+(c.team==="s"?"s":"")+'"><i></i>'+escH(c.nm)+'<em>'+(c.sc|0)+'</em></div>').join(""); }
  function give(c,n,txt){ c.sc+=n; c.rs+=n; if(c.me && txt!==0){ float(c.x,(c.k?KD[c.k].h:1.35)+(c.boo>0?1.15:.25),c.z,"+"+n+(txt?" "+txt:"")); } }

  /* ── 메뉴 ── */
  function menu(){ api.menu=true; st.ph="menu"; ui.querySelector(".mgTopR").textContent=""; const ic=["burger","cake","pine"].map(icon);
    const m=el("hdMn",'<div><h1>변신 <em>숨바꼭질</em></h1><div class="sb">햄버거가 될래? 소파가 될래?<br>가만히 있으면 아무도 몰라요</div></div><div class="bt"><div class="df">'+Object.keys(DF).map(k=>'<button data-df="'+k+'" class="'+(k===dfk?"on":"")+'">'+DF[k].nm+'</button>').join("")+'</div><div class="rw"><button class="hdGo h">숨기부터<small>물건으로 변신해요</small></button><button class="hdGo s">술래부터<small>뿅망치로 찾아요</small></button></div><button class="hw">어떻게 해요?</button></div>',ui);
    m.querySelectorAll("[data-df]").forEach(b=>b.onclick=()=>{ dfk=b.dataset.df; try{ localStorage.setItem(DFKEY,dfk); }catch(e){} m.querySelectorAll("[data-df]").forEach(q=>q.classList.toggle("on",q===b)); X.tick(); });
    const go=r=>{ X.up(); m.remove(); api.menu=false; begin(r); }; m.querySelector(".h").onclick=()=>go("h"); m.querySelector(".s").onclick=()=>go("s"); m.querySelector(".hw").onclick=()=>how(ic); H.mn=m; }
  function how(ic){ card('<h3>이렇게 놀아요</h3><div class="hdHw"><div><img src="'+ic[0]+'" alt=""><span>물건 옆에서 <b>변신</b>! 같은 물건이 많은 방에 숨으면 더 감쪽같아요.</span></div><div><img src="'+ic[1]+'" alt=""><span><b>까꿍</b>을 하면 점수를 받아요. 술래가 가까울수록 많이 받지만 들키기 쉬워요.</span></div><div><img src="'+ic[2]+'" alt=""><span>한 번 들키면 펑! <b>3초 동안 빨라져요.</b> 도망가서 다시 변신해요.</span></div><div><span style="width:52px;text-align:center;flex:none"><svg viewBox="0 0 64 64" width="48" height="48">'+SVG.ham.replace(/<\/?svg[^>]*>/g,"")+'</svg></span><span>술래는 방을 <b>잘 외워 두세요.</b> 진짜 물건을 치면 망치 힘이 줄어요.</span></div></div><button class="hdGo">알겠어요</button>',()=>{ H.cd.classList.remove("on"); }); }
  function card(h,cb){ H.cd.innerHTML='<div class="bx">'+h+'</div>'; H.cd.classList.add("on"); const b=H.cd.querySelector(".hdGo"); let d=0; if(b) b.onclick=()=>{ if(d) return; d=1; X.tick(); cb&&cb(); }; }

  /* ── 판 ── */
  function begin(role){ st.first=role; st.round=0; st.over=false; PL_.forEach(c=>{ c.sc=0; }); [H.tm,H.pl,H.lo,H.bt].forEach(e=>{ e.style.display=""; }); newRound(); }
  const myRole=()=>{ const o=st.first==="s"?["s","h","s"]:["h","s","h"]; return o[st.round]; };
  function newRound(){ H.cd.classList.remove("on"); layout(); W.star.forEach(s=>{ s.on=false; s.m.visible=false; }); st.star=6; st.itch=0; st.end=false; const mine=myRole(); const sk=mine==="s"?0:1+((st.round*2+((st.seed>>>3)%5))%5);
    PL_.forEach((c,i)=>{ undis(c); c.team=i===sk?"s":"h"; c.hp=2; c.inv=c.boost=c.stun=c.swing=c.cd=c.booCd=c.boo=c.out=0; c.en=EMAX; c.rs=0; c.found=0; c.vx=c.vz=0; c.still=0; c.P.g.rotation.set(0,0,0); c.ham.visible=c.team==="s"; c.ai={path:null,pi:0,t:Math.random(),sus:{},tgt:null,room:-1,see:{},wait:0,next:3+Math.random()*4,booT:8+Math.random()*10,nerv:0}; c.live=true; const p=free(-.3+(i-2.5)*.9,1.9); c.x=p[0]; c.z=p[1]; c.face=c.P.g.rotation.y=PI; });
    setHam(); if(mine==="s"){ st.ph="look"; st.left=T.look; PL_.forEach(c=>{ c.show=c.me; }); banner("술래예요!<small>친구들이 들어오기 전에 물건 자리를 외워요</small>",3200); } else { st.ph="hide"; st.left=T.hide; PL_.forEach(c=>{ c.show=c.team==="h"; }); PL_.forEach(c=>{ if(c.team==="h" && (!c.me||st.auto)) botPick(c); }); banner("숨어요!<small>물건 옆에서 변신을 눌러요</small>",2600); }
    X.up(); role(); camJump=true; }
  function free(x,z){ const i=near(ci(x,z)); return [cx(i),cz(i)]; }
  function setHam(){ PL_.forEach(c=>{ c.ham.visible=c.team==="s"; c.tag.className="hdTg"+(c.me?" me":"")+(c.team==="s"?" s":""); }); }
  function role(){ const s=ME.team==="s"; set(H.boo,"display",s?"none":""); set(H.tr,"display",s?"none":""); set(H.hm,"display",s?"":"none"); H.l1._html=H.l2._html=null; }
  function goSeek(){ st.ph="seek"; st.left=T.seek; PL_.forEach(c=>{ c.show=true; if(c.team==="s" && !c.me){ const p=free(-.3,1.2); c.x=p[0]; c.z=p[1]; c.face=PI; } }); H.dk.classList.remove("on"); banner(ME.team==="s"?"찾아라!<small>수상한 물건을 뿅망치로 쳐요</small>":"술래가 출발했어요!",2000); X.win(); }
  function endRound(all){ if(st.end) return; st.end=true; st.ph="end"; st.left=1.6; PL_.forEach(c=>{ if(c.team==="h"){ give(c,30,c.me?"끝까지 살았다!":0); if(c.k){ poof(c.x,c.z,.6,"#ffe58a"); undis(c); } c.P.act="yay"; } }); banner(all?"모두 찾았다!":"시간 끝!<small>"+(ME.team==="h"?"끝까지 안 들켰어요":"숨은 친구가 나와요")+"</small>",1800); X.clear(); }
  function between(){ st.ph="card"; const L=PL_.slice().sort((a,b)=>b.sc-a.sc), last=st.round>=st.rounds-1; PL_.forEach(c=>{ c.P.act=""; });
    if(last){ finish(L); return; } const nx=(st.round++, myRole()); card('<h3>'+st.round+'판 끝!</h3><p>다음은 <b style="color:#ffd23f;font-weight:400">'+(nx==="s"?"내가 술래":"숨는 차례")+'</b></p><ol>'+L.map((c,i)=>'<li class="'+(c.me?"me":"")+'"><b>'+(i+1)+'</b><span>'+escH(c.nm)+' <small>이번 판 +'+(c.rs|0)+'</small></span><em>'+(c.sc|0)+'</em></li>').join("")+'</ol><button class="hdGo">다음 판</button>',()=>newRound()); st.left=T.rest; }
  function finish(L){ if(st.over) return; st.over=true; st.ph="done"; const rk=L.indexOf(ME)+1, sc=ME.sc|0; api.end({title:rk===1?"🏆 1등!":rk+"등이에요", sub:"변신 숨바꼭질 · "+sc+"점", rows:L.map(c=>[c.nm,(c.sc|0)+"점",c.me]), coins:clamp(Math.round(6+sc/12+(rk===1?6:rk===2?3:0)),4,30), upd:(b)=>{ b.hi=Math.max(b.hi|0,sc); }, again:{mode:"solo", role:st.first, df:dfk}}); }

  /* ── 몸 움직이기 (밀어내기) ── */
  function rad(c){ return (c.k?Math.min(KD[c.k].r*.8,.36):PR)*(c.slim>0?.45:1); }   /* 큰 물건으로 변해도 사람이 지나간 틈은 지나감 (끼임 막기) */
  const hitR=c=>c.k?KD[c.k].r:PR;
  function push(c){ const r=rad(c); for(let n=0;n<2;n++){ for(const p of W.props){ const dx=c.x-p.x, dz=c.z-p.z, m=r+p.r*.9, d2=dx*dx+dz*dz; if(d2<m*m){ const d=Math.sqrt(d2)||.001; c.x=p.x+dx/d*m; c.z=p.z+dz/d*m; } }
      if(c.team==="s") for(const o of PL_){ if(o===c || !o.k || !o.show) continue; const dx=c.x-o.x, dz=c.z-o.z, m=r+KD[o.k].r*.9, d2=dx*dx+dz*dz; if(d2<m*m){ const d=Math.sqrt(d2)||.001; c.x=o.x+dx/d*m; c.z=o.z+dz/d*m; } }
      for(const s of SOLID){ const qx=clamp(c.x,s[0],s[2]), qz=clamp(c.z,s[1],s[3]), dx=c.x-qx, dz=c.z-qz, d2=dx*dx+dz*dz; if(d2>=r*r) continue; if(d2>1e-8){ const d=Math.sqrt(d2); c.x=qx+dx/d*r; c.z=qz+dz/d*r; } else { const a=[c.x-s[0],s[2]-c.x,c.z-s[1],s[3]-c.z], k=a.indexOf(Math.min(...a)); if(k===0) c.x=s[0]-r; else if(k===1) c.x=s[2]+r; else if(k===2) c.z=s[1]-r; else c.z=s[3]+r; } } }
    c.x=clamp(c.x,X0+.12+r,X1-.12-r); c.z=clamp(c.z,Z0+.12+r,Z1-.12-r); }
  function move(c,mx,mz,dt){ let m=hyp(mx,mz); if(m>1){ mx/=m; mz/=m; m=1; } const d=DF[dfk]; let v=c.team==="s"?(c.me?4.5:d.sp):c.boost>0?5.9:c.k?2.75:4.3; if(c.stun>0||c.out>0) v=0; if(c.swing>0) v*=.45; const k=Math.min(1,dt*(c.k?9:14)); c.vx+=(mx*v-c.vx)*k; c.vz+=(mz*v-c.vz)*k; const ox=c.x, oz=c.z; c.x+=c.vx*dt; c.z+=c.vz*dt; push(c); c.sp=hyp(c.x-ox,c.z-oz)/Math.max(dt,1e-4); if(m>.15 && v>0) c.face=Math.atan2(mx,mz); if(c.sp<.25) c.still+=dt; else c.still=0;
    /* 밀고 있는데 안 움직임 = 구석에 낌 → 0.7초 홀쭉해져서 빠져나옴 */ if(c.slim>0) c.slim-=dt; if(m>.4 && v>0 && c.sp<.15){ c.jam=(c.jam||0)+dt; if(c.jam>.35){ c.jam=0; c.slim=.7; } } else c.jam=0; }

  /* ── 뿅망치 ── */
  function swing(c){ if(c.cd>0||c.stun>0||c.out>0||st.ph!=="seek") return false; if(c.en<1){ if(c.me){ banner("망치가 힘들대요<small>잠깐 기다리면 다시 차요</small>",1100); X.bad(); c.cd=.5; } return false; } c.swing=.34; c.cd=.52; c.hit=false; if(c.me) X.tone(700,.1,"sine",.04,300); return true; }
  function aim(c){ const fx=Math.sin(c.face), fz=Math.cos(c.face); let best=null, bs=9; const tr=(o,x,z,r,who)=>{ const dx=x-c.x, dz=z-c.z, d=hyp(dx,dz), g=d-r; if(g>REACH) return; const a=Math.abs(angD(c.face,Math.atan2(dx,dz))); if(a>1.2 && g>.35) return; const s=Math.max(0,g)+a*.75-(who&&!o.k?.5:0); if(s<bs){ bs=s; best={o,who}; } };
    for(const p of W.props) if(Math.abs(p.x-c.x)<2.4 && Math.abs(p.z-c.z)<2.4) tr(p,p.x,p.z,p.r,false); for(const h of PL_) if(h.team==="h" && h.show && h.inv<=0 && h.out<=0 && seeThru(c.x,c.z,h.x,h.z)) tr(h,h.x,h.z,hitR(h),true); return best; }
  const nearMe=(x,z)=>hyp(x-ME.x,z-ME.z)<11;
  function land(c){ const b=aim(c), sx=c.x+Math.sin(c.face)*.95, sz=c.z+Math.cos(c.face)*.95; if(!b){ if(nearMe(sx,sz)) X.noise(.08,.03,900); return; }
    if(!b.who){ const p=b.o; p.w=.5; c.en=Math.max(0,c.en-1); c.stun=.32; if(nearMe(p.x,p.z)){ X.tone(300,.12,"square",.035,180); X.tone(900,.09,"sine",.05,1500); } poof(p.x,p.z,.5,"#d8c8f0",5,1.2); float(p.x,KD[p.k].h+.3,p.z,"진짜 "+KD[p.k].nm+"!","r",.9); c.ai.tgt=null; return; }
    const h=b.o; h.hp--; c.en=Math.min(EMAX,c.en+2); st.shake=c.me||h.me?.3:0; if(nearMe(h.x,h.z)||h.me){ X.tone(900,.12,"square",.05,1900); X.noise(.16,.07,1500); } ring(h.x,h.z,1.9,"#ff5a5f"); const nm=h.k?KD[h.k].nm:""; if(h.k) undis(h); poof(h.x,h.z,.6,"#fff",16,3);
    if(h.hp>0){ h.boost=3; h.inv=1.15; h.stun=0; give(c,15); h.ai.path=null; h.ai.flee=3.4; if(h.me){ banner("들켰다! 도망가!<small>3초 동안 빨라요. 다시 변신해요</small>",1700); X.hurt(); } else float(h.x,1.6,h.z,nm?nm+((nm.charCodeAt(nm.length-1)-0xAC00)%28?"이었네!":"였네!"):"찾았다!","b",1.1); c.ai.tgt=h; }
    else { h.out=1.25; h.vx=h.vz=0; give(c,30,"잡았다"); h.found=st.t; c.ai.tgt=null; if(h.me){ banner("잡혔어요!<small>이제 술래 편이에요. 같이 찾아요</small>",2200); X.hurt(); } else { bubble(h,"들켰다!",1.2); if(c.me) X.up(); } } }

  /* ── 까꿍 ── */
  function boo(c){ if(c.booCd>0||c.out>0||c.team!=="h"||st.ph!=="seek") return; c.boo=.95; c.booCd=5; let d=99; PL_.forEach(s=>{ if(s.team==="s"){ d=Math.min(d,hyp(s.x-c.x,s.z-c.z)); } }); const n=d<3?15:d<5.5?10:d<9?6:3; give(c,n,c.me?(d<3?"심장 쿵!":""):0); bubble(c,["까꿍!","메롱~","나 여기~"][(Math.random()*3)|0],1); ring(c.x,c.z,3.2,"#ff8fb8"); const q=nearMe(c.x,c.z)?.05:.022; [0,.1,.2].forEach((a,i)=>X.tone(620+i*140,.09,"triangle",q,820+i*160,a));
    PL_.forEach(s=>{ if(s.team==="s" && !s.me && s.out<=0 && !(s.ai.tgt && s.ai.tgt.nm)){ const D=hyp(s.x-c.x,s.z-c.z); if(D<15 && Math.random()<(D<6?.85:.5)){ const e=D*.24; s.ai.path=null; s.ai.goal=[clamp(c.x+(Math.random()-.5)*2*e,X0+1,X1-1), clamp(c.z+(Math.random()-.5)*2*e,Z0+1,Z1-1)]; s.ai.wait=0; if(D<5) s.ai.sus[c.i]=(s.ai.sus[c.i]||0)+.42; } } }); }

  /* ── 봇 ── */
  function go(c,x,z){ c.ai.path=path(c.x,c.z,x,z); c.ai.pi=0; c.ai.stk=0; return !!c.ai.path; }
  function follow(c,dt){ const A=c.ai; if(!A.path) return false; const q=A.path[A.pi]; if(!q){ A.path=null; return false; } const dx=q[0]-c.x, dz=q[1]-c.z, d=hyp(dx,dz); if(d<.24){ A.pi++; if(A.pi>=A.path.length){ A.path=null; move(c,0,0,dt); return false; } return follow2(c,dt); } move(c,dx/d,dz/d,dt); if(c.sp<.5 && c.stun<=0){ A.stk=(A.stk||0)+dt; if(A.stk>.7){ A.path=null; A.stk=0; } } else A.stk=0; return true; }
  function follow2(c,dt){ const q=c.ai.path[c.ai.pi], dx=q[0]-c.x, dz=q[1]-c.z, d=hyp(dx,dz)||1; move(c,dx/d,dz/d,dt); return true; }
  /* 숨을 곳 고르기: 솜씨가 좋을수록 같은 물건이 있는 방 · 벽 곁 */
  function botPick(c){ const d=DF[dfk]; let best=null, bs=-9; const rm=(Math.random()*ROOM.length)|0; for(let n=0;n<34;n++){ const r=ROOM[Math.random()<.5?rm:(Math.random()*ROOM.length)|0], ri=ROOM.indexOf(r), own=W.props.filter(p=>p.rm===ri), any=W.props; const p=(Math.random()<.35+d.hid*.6?own:any)[(Math.random()*(Math.random()<.5?own.length:any.length))|0]||own[0]; if(!p) continue; const q=KD[p.k], x=lerp(r.x0+.8,r.x1-.8,Math.random()), z=lerp(r.z0+.8,r.z1-.8,Math.random()); if(!spot(x,z,q.r,.22)) continue; if(PL_.some(o=>o!==c && o.ai.hx!=null && hyp(o.ai.hx-x,o.ai.hz-z)<2.4)) continue; const t={x:c.x,z:c.z,k:c.k}; c.x=x; c.z=z; c.k=p.k; setBlend(c); const s=c.blend*d.hid+Math.random()*(1-d.hid*.7); c.x=t.x; c.z=t.z; c.k=t.k; c.blend=0; if(s>bs){ bs=s; best={x,z,k:p.k}; } }
    if(best){ c.ai.hx=best.x; c.ai.hz=best.z; c.ai.hk=best.k; c.ai.path=null; } }
  function settle(c){ const A=c.ai; if(A.hk){ c.x=A.hx; c.z=A.hz; push(c); disguise(c,A.hk,!c.show); c.face=c.turn=((Math.random()*4)|0)*PI/2+(Math.random()-.5)*.3; } }
  function botHider(c,dt){ const A=c.ai; if(c.out>0){ move(c,0,0,dt); return; } let sd=99, sk=null; PL_.forEach(s=>{ if(s.team==="s" && s.show){ const d=hyp(s.x-c.x,s.z-c.z); if(d<sd){ sd=d; sk=s; } } });
    if(st.ph==="hide"){ if(A.hk && !c.k){ const d=hyp(A.hx-c.x,A.hz-c.z); if(d<.5 || st.left<2.2){ settle(c); return; } if(!A.path && !go(c,A.hx,A.hz)){ settle(c); return; } follow(c,dt); } else move(c,0,0,dt); return; }
    if(st.ph!=="seek") { move(c,0,0,dt); return; }
    /* 들켜서 도망 → 술래에게서 먼 곳 → 가까운 물건으로 다시 변신 */
    if(!c.k){ A.flee=(A.flee||0)-dt; if(!A.path){ let b=null, bs=-99; for(let n=0;n<14;n++){ const a=Math.random()*2*PI, r=3+Math.random()*6, x=clamp(c.x+Math.cos(a)*r,X0+1,X1-1), z=clamp(c.z+Math.sin(a)*r,Z0+1,Z1-1); if(blk[ci(x,z)]) continue; const s=(sk?hyp(x-sk.x,z-sk.z):0)-(sk?Math.cos(Math.abs(angD(Math.atan2(x-c.x,z-c.z),Math.atan2(sk.x-c.x,sk.z-c.z))))*3:0); if(s>bs){ bs=s; b=[x,z]; } } if(b) go(c,b[0],b[1]); } follow(c,dt); if(A.flee<1.5 && (sd>4.2 || (sk && !seeThru(sk.x,sk.z,c.x,c.z)) || A.flee<-1.2)){ const p=closest(c,2.4); if(p){ disguise(c,p.k); c.face=c.turn=p.ry; A.path=null; A.next=4+Math.random()*5; } } return; }
    /* 가만히 · 가끔 까꿍 · 술래가 안 볼 때 별사탕 */
    A.booT-=dt; if(A.booT<=0){ A.booT=11+Math.random()*13; if(sd>2.6||Math.random()<.5) boo(c); }
    if(A.path){ if(sd<4.6 && sk && seeThru(sk.x,sk.z,c.x,c.z)){ A.path=null; A.next=2+Math.random()*3; move(c,0,0,dt); return; } follow(c,dt); if(!A.path) setBlend(c); return; }
    move(c,0,0,dt); A.next-=dt; if(A.next<=0){ A.next=5+Math.random()*7; if(sd>6.5){ const s=W.star.filter(q=>q.on && hyp(q.x-c.x,q.z-c.z)<6.5)[0]; if(s) go(c,s.x,s.z); else if(Math.random()<.3) go(c,c.x+(Math.random()-.5)*3,c.z+(Math.random()-.5)*3); } }
    /* 술래가 코앞이면 살짝 떪 — 잘 보면 들킴 */
    if(sd<2.3 && c.still>.5){ A.nerv-=dt; if(A.nerv<=0){ A.nerv=1+Math.random()*(1.2+DF[dfk].hid*2.4); c.itch=.34; } } }
  function botSeeker(c,dt){ const A=c.ai, d=DF[dfk]; if(c.out>0||st.ph!=="seek"){ move(c,0,0,dt); return; }
    A.t-=dt; if(A.t<=0){ A.t=.12; for(const h of PL_){ if(h.team!=="h"||h.out>0) continue; const dx=h.x-c.x, dz=h.z-c.z, D=hyp(dx,dz); let s=A.sus[h.i]||0; if(D<7.5 && seeThru(c.x,c.z,h.x,h.z)){ const fr=Math.abs(angD(c.face,Math.atan2(dx,dz)))<1.35; if(!h.k){ if(fr||D<2.5) s=1.3; } else { const mv=h.sp>.4||h.itch>0; if(mv && fr) s+=.12*d.mv*clamp(1.25-D/8,.2,1); else if(mv) s+=.12*d.mv*.18; if(D<5) s+=.12*d.base*(1.5-h.blend*1.05)*(D<2.4?1.7:1)*(fr?1:.35); } } else s=Math.max(0,s-.12*.05); A.sus[h.i]=s; if(s>=1 && !(A.tgt && A.tgt.nm && A.tgt!==h)) A.tgt=h; } }
    A.fake=(A.fake==null?d.err*(.5+Math.random()):A.fake)-dt; if(A.fake<=0 && !A.tgt && c.en>=2){ A.fake=d.err*(.7+Math.random()*.9); const p=W.props.filter(q=>hyp(q.x-c.x,q.z-c.z)<4 && seeThru(c.x,c.z,q.x,q.z)); if(p.length) A.tgt=p[(Math.random()*p.length)|0]; A.tt=3; }
    const g=A.tgt; if(g){ const who=!!g.nm; if(who && (g.team!=="h"||g.out>0)){ A.tgt=null; return; } if(!who){ A.tt-=dt; if(A.tt<=0){ A.tgt=null; A.path=null; return; } } const r=who?hitR(g):g.r, D=hyp(g.x-c.x,g.z-c.z); if(who && !seeThru(c.x,c.z,g.x,g.z)){ A.lost=(A.lost||0)+dt; if(g.k && A.lost>.6){ A.sus[g.i]=.45; A.tgt=null; A.goal=[g.x+(Math.random()-.5)*3,g.z+(Math.random()-.5)*3]; A.path=null; A.lost=0; return; } } else A.lost=0;
      if(D-r<.85 && seeThru(c.x,c.z,g.x,g.z)){ c.face=Math.atan2(g.x-c.x,g.z-c.z); move(c,0,0,dt); c.face=Math.atan2(g.x-c.x,g.z-c.z); if(!(who && g.inv>0)) if(!swing(c) && c.en<1) A.tgt=null; return; }
      A.rp=(A.rp||0)-dt; if(!A.path||A.rp<=0){ A.rp=.4; go(c,g.x,g.z); } if(!follow(c,dt)){ const q=D||1; move(c,(g.x-c.x)/q,(g.z-c.z)/q,dt); } return; }
    if(A.goal){ go(c,A.goal[0],A.goal[1]); A.goal=null; } if(A.path){ follow(c,dt); if(!A.path) A.wait=.35+Math.random()*.8; return; } move(c,0,0,dt); A.wait-=dt; c.face+=Math.sin(st.t*2.3+c.i)*dt*1.1; if(A.wait>0) return;
    /* 안 가 본 지 오래된 방부터 */
    let b=0, bs=-1; ROOM.forEach((r,i)=>{ const s=st.t-(A.see[i]||0)+Math.random()*12; if(s>bs){ bs=s; b=i; } }); const rm=ROOM[A.stay>0?A.room:b]; if(!(A.stay>0)){ A.room=b; A.stay=2+((Math.random()*2)|0); } A.stay--; A.see[A.room]=st.t; for(let n=0;n<12;n++){ const x=lerp(rm.x0+1,rm.x1-1,Math.random()), z=lerp(rm.z0+1,rm.z1-1,Math.random()); if(!blk[ci(x,z)] && go(c,x,z)) break; } }
  function closest(c,rng_){ let b=null, bd=rng_; for(const p of W.props){ const d=hyp(p.x-c.x,p.z-c.z)-p.r; if(d<bd){ bd=d; b=p; } } return b; }

  /* ── 나 ── */
  let tgt=null, hitT=null; function mine(dt){ const c=ME, sk=c.team==="s", can=st.ph==="hide"||st.ph==="seek"||st.ph==="look"; let mx=0, mz=0; if(can && st.ph!=="dark"){ mx=I.mx; mz=-I.my; } move(c,mx,mz,dt);
    if(!sk && c.out<=0 && (st.ph==="hide"||st.ph==="seek")){ tgt=closest(c,1.15); if(tgt && c.k===tgt.k) tgt=null; if(I.jumpP){ if(tgt){ disguise(c,tgt.k); c.face=c.turn=tgt.ry; X.tone(420,.14,"sine",.06,1100); X.noise(.14,.05,1400); } else if(!c.k){ banner("물건 옆으로 가요",800); X.bad(); } } if(I.fireP) boo(c); } else tgt=null;
    hitT=null; if(sk && st.ph==="seek" && c.out<=0){ const b=aim(c); if(b) hitT=b.who?{x:b.o.x,z:b.o.z,r:b.o.k?KD[b.o.k].r:PR}:b.o; } if(sk && (I.balP||I.fireP||I.jumpP)) swing(c);
    if(st.ph==="seek" && !sk){ let d=99; PL_.forEach(s=>{ if(s.team==="s") d=Math.min(d,hyp(s.x-c.x,s.z-c.z)); }); const k=clamp(1-(d-1.5)/5.5,0,1); st.near=k; if(k>.05){ st.hb-=dt; if(st.hb<=0){ st.hb=lerp(1.05,.42,k); X.tone(64,.12,"sine",.05+k*.09,46); X.tone(58,.12,"sine",.04+k*.07,42,.15); st.pulse=1; } } } else st.near=0; st.pulse=Math.max(0,(st.pulse||0)-dt*3); }

  /* ── 그리기 값 ── */
  function pose(c,dt){ c.P.g.position.set(c.x,0,c.z); c.dg.position.set(c.x,0,c.z); const vis=c.show&&!(st.ph==="look"&&!c.me); c.P.g.visible=vis&&!c.k; c.dg.visible=vis&&!!c.k; c.squash=Math.max(0,c.squash-dt*3.2); const sq=Math.sin(c.squash*PI*2.2)*c.squash*.28;
    if(c.k){ const q=KD[c.k]; c.turn+=angD(c.turn,c.face)*Math.min(1,dt*9); const mv=c.sp>.35; if(mv) c.hop+=dt*11; else c.hop=0; const h=mv?Math.abs(Math.sin(c.hop)):0; c.itch=Math.max(0,(c.itch||0)-dt); const it=c.itch>0?Math.sin(st.t*46)*.07:0; c.dg.rotation.set(mv?Math.sin(c.hop*.5)*.06:0, c.turn, (mv?Math.sin(c.hop)*.11:0)+it); c.dg.position.y=h*.17; c.dg.scale.set(1-sq*.6,1+sq,1-sq*.6); c.boo=Math.max(0,c.boo-dt); const pal=ME.team==="h" && st.ph!=="end"; c.ey.visible=c.boo>0||pal; if(c.boo>0){ const b=Math.sin(Math.min(1,(.95-c.boo)*5)*PI/2); c.dg.position.y+=Math.abs(Math.sin(c.boo*14))*.22; c.ey.scale.setScalar(clamp(q.r*1.75,.75,1.25)*(1+b*.55)); } else { c.ey.scale.setScalar(clamp(q.r*1.75,.75,1.25)); c.ey.scale.y*=(st.t*.37+c.i*.31)%1<.035?.15:1; } c.ey.rotation.y=-c.turn; c.ey.position.set(-Math.sin(c.turn)*c.ef, c.eh, Math.cos(c.turn)*c.ef); c.bm.scale.set(q.r*2.9,q.r*2.9,1); }
    else { const P=c.P; P.face=c.face; P.moving=c.sp>.4; try{ animChar(P,dt); }catch(e){} P.g.rotation.y=c.out>0?P.g.rotation.y+dt*13:P.g.rotation.y; if(c.me||c.boost>0) P.g.rotation.y+=angD(P.g.rotation.y,c.face)*Math.min(1,dt*9); P.g.scale.set(1.08*(1-sq*.5),1.08*(1+sq),1.08*(1-sq*.5)); P.g.position.y=c.out>0?Math.sin(clamp(1-c.out/1.25,0,1)*PI)*.9:0; if(c.team==="s" && P.armR){ if(c.swing>0){ const t=1-c.swing/.34; P.armR.rotation.x=t<.35?lerp(-.9,-2.9,t/.35):lerp(-2.9,-.55,Math.min(1,(t-.35)/.25)); } else P.armR.rotation.x=lerp(P.armR.rotation.x,-.95,.5); } c.bm.scale.set(1.05,1.05,1); if(c.inv>0 && ((st.t*16)|0)%2) P.g.visible=false; }
    c.bm.visible=vis; c.bm.position.x=c.x; c.bm.position.z=c.z; if(c.me && meR){ meR.visible=vis; const e=(c.k?KD[c.k].r*1.3:.5)*(1+Math.sin(st.t*4)*.035); meR.scale.set(e,1,e); meR.position.set(c.x,.03,c.z); const a=tgt||hitT; tgR.visible=!!a&&vis; if(a){ const q=a.r*1.3*(1+Math.sin(st.t*7)*.05); tgR.scale.set(q,1,q); tgR.position.set(a.x,.03,a.z); tgR.children[1].material.color.copy(tgt?TC[0]:TC[1]); } } }

  /* ── 카메라 ── */
  const TC=[lin("#35e0b0"),lin("#ff5a5f")]; let camJump=true; const ct={x:0,z:0,d:15}, cv=new THREE.Vector3(); function camera(dt){ const asp=cam.aspect||1, tn=Math.tan(cam.fov*PI/360); let d=Math.max(11.4, 4.9/(tn*asp)); d=Math.min(d,21.5); if(st.ph==="menu"||st.ph==="load"){ const t=st.t*.12; ct.x=Math.sin(t)*5.5; ct.z=-1.6+Math.cos(t*.8)*2.6; d=Math.min(d*1.02,17); } else { const k=camJump?1:Math.min(1,dt*6.5), hw=d*tn*asp*.8, tx=clamp(ME.x+ME.vx*.16,X0+Math.min(hw,13)-1.3,X1-Math.min(hw,13)+1.3), tz=clamp(ME.z+ME.vz*.14,Z0+2.6,Math.max(2.6,Z1-d*(asp<1?.285:.22))); ct.x=lerp(ct.x,tx,k); ct.z=lerp(ct.z,tz,k); camJump=false; } ct.d=d; st.shake=Math.max(0,st.shake-dt); const sh=st.shake*.35; cam.position.set(ct.x+(Math.random()-.5)*sh, d*.8, ct.z+d*.62+(Math.random()-.5)*sh); cam.lookAt(ct.x,.3,ct.z-.3); cam.updateMatrixWorld(); if(!LOW){ sunL.position.set(ct.x-7,15,ct.z+8); sunL.target.position.set(ct.x,0,ct.z); } }
  function scr(x,y,z){ cv.set(x,y,z).project(cam); return [(cv.x+1)/2*innerWidth,(1-cv.y)/2*innerHeight,cv.z<1]; }

  function arrow(e,x,z){ const [a,b]=scr(x,.6,z), m=46, on=a>m&&a<innerWidth-m&&b>m+40&&b<innerHeight-m; if(on){ set(e,"display","none"); return; } set(e,"display",""); const cx_=innerWidth/2, cy_=innerHeight/2, an=Math.atan2(b-cy_,a-cx_), k=Math.min((innerWidth/2-m)/Math.max(.001,Math.abs(Math.cos(an))),(innerHeight/2-m-50)/Math.max(.001,Math.abs(Math.sin(an)))); e.style.transform="translate("+(cx_+Math.cos(an)*k)+"px,"+(cy_+Math.sin(an)*k)+"px) rotate("+(an+PI/2)+"rad)"; }

  function hudTick(dt){ const c=ME, sk=c.team==="s"; set(H.tb,"txt",String(Math.max(0,Math.ceil(st.left)))); const hot=st.ph==="seek"&&st.left<=T.fin; H.tm.classList.toggle("hot",hot); const nh=PL_.filter(q=>q.team==="h").length; set(H.ts,"txt",st.ph==="look"?"외우는 시간":st.ph==="hide"?"숨는 시간":st.ph==="dark"?"눈 감기":"숨은 친구 "+nh+"명"); drawList();
    if(bnT>0){ bnT-=dt; if(bnT<=0) H.bn.classList.remove("on"); }
    if(sk){ let s=""; for(let i=0;i<EMAX;i++) s+='<i class="'+(i<Math.floor(c.en)?"f":"")+'"></i>'; set(H.l1,"html",'망치 힘 <span class="hdPw">'+s+'</span>'); set(H.l2,"display","none"); H.hm.classList.toggle("off",c.en<1||st.ph!=="seek"); }
    else { let s=""; for(let i=0;i<2;i++) s+='<i class="'+(i<c.hp?"f":"")+'">❤️</i>'; set(H.l1,"html",'<span class="hdHt">'+s+'</span>'); if(c.k){ if(c.still>.2 && ((st.t*4)|0)!==st.bt){ st.bt=(st.t*4)|0; setBlend(c); } const n=c.sp>.4?0:c.blend>.75?3:c.blend>.45?2:1; set(H.l2,"display",""); set(H.l2,"html",'감쪽같음 <span class="hdSt"><i class="'+(n>0?"f":"")+'"></i><i class="'+(n>1?"f":"")+'"></i><i class="'+(n>2?"f":"")+'"></i></span>'); } else set(H.l2,"display","none");
      const k=tgt?tgt.k:""; if(H.tr._k!==k){ H.tr._k=k; H.ic.innerHTML=k&&icon(k)?'<img alt="" src="'+icon(k)+'">':SVG.poof; H.nm.textContent=k?KD[k].nm:""; H.nm.style.display=k?"":"none"; H.tr.classList.toggle("off",!k); } const cd=H.boo.querySelector("s"); set(cd,"height",c.booCd>0?Math.round(c.booCd/5*100)+"%":"0"); H.boo.classList.toggle("off",st.ph!=="seek"); }
    H.vg.style.opacity=st.near>0?(st.near*.34+(st.pulse||0)*st.near*.36).toFixed(2):0;
    for(const p of PL_){ const vis=p.show && st.ph!=="look" && st.ph!=="dark" && (p.me ? true : p.team==="s" || ME.team==="h" || !p.k); if(!vis){ set(p.tag,"display","none"); continue; } const q=scr(p.x,(p.k?KD[p.k].h:1.36)+.22,p.z); if(!q[2]||q[0]<-40||q[0]>innerWidth+40||q[1]<0||q[1]>innerHeight+30){ set(p.tag,"display","none"); continue; } set(p.tag,"display",""); p.tag.style.transform="translate(-50%,-100%) translate("+q[0].toFixed(1)+"px,"+q[1].toFixed(1)+"px)"; }
    if(st.ph==="seek" && !sk){ let b=null, bd=99; PL_.forEach(s=>{ if(s.team==="s"){ const d=hyp(s.x-c.x,s.z-c.z); if(d<bd){ bd=d; b=s; } } }); if(b) arrow(H.ar,b.x,b.z); else set(H.ar,"display","none"); const s=W.star.filter(q=>q.on).sort((a,d)=>hyp(a.x-c.x,a.z-c.z)-hyp(d.x-c.x,d.z-c.z))[0]; if(s) arrow(H.ar2,s.x,s.z); else set(H.ar2,"display","none"); } else { set(H.ar,"display","none"); const b=BB.find(q=>!q.c.me); if(b && sk) arrow(H.ar2,b.c.x,b.c.z); else set(H.ar2,"display","none"); }
    for(let i=FL.length-1;i>=0;i--){ const f=FL[i]; f.t+=dt; if(f.t>=f.d){ f.e.remove(); FL.splice(i,1); continue; } const q=scr(f.x,f.y+f.t*.9,f.z), s=f.t<.12?f.t/.12*1.2:f.t<.2?1.2-(f.t-.12)*2.5:1; f.e.style.transform="translate(-50%,-100%) translate("+q[0].toFixed(1)+"px,"+q[1].toFixed(1)+"px) scale("+s.toFixed(2)+")"; f.e.style.opacity=f.t>f.d-.25?((f.d-f.t)/.25).toFixed(2):1; }
    for(let i=BB.length-1;i>=0;i--){ const f=BB[i]; f.t+=dt; if(f.t>=f.d){ f.e.remove(); BB.splice(i,1); continue; } const q=scr(f.c.x,(f.c.k?KD[f.c.k].h:1.4)+.5,f.c.z), s=f.t<.14?f.t/.14*1.15:1; f.e.style.transform="translate(-50%,-100%) translate("+clamp(q[0],60,innerWidth-60).toFixed(1)+"px,"+clamp(q[1],110,innerHeight-60).toFixed(1)+"px) scale("+s.toFixed(2)+")"; } }

  /* ── 한 걸음 ── */
  function tick(dt){ if(st.paused) return; st.t+=dt; if(!st.ready) return;
    if(st.ph==="menu"){ menuShow(dt); fx(dt); camera(dt); return; } if(st.ph==="done"){ camera(dt); PL_.forEach(c=>pose(c,dt)); return; }
    if(st.ph==="card"){ st.left-=dt; if(st.left<=0){ newRound(); } camera(dt); PL_.forEach(c=>pose(c,dt)); hudTick(dt); return; }
    const l0=st.left; st.left-=dt; if(Math.ceil(st.left)!==Math.ceil(l0) && st.left<=5 && st.left>0 && st.ph!=="end") X.tick();
    if(st.left<=0){ if(st.ph==="look"){ st.ph="dark"; st.left=T.dark; H.dk.classList.add("on"); H.dk.querySelector("b").textContent=T.dark; } else if(st.ph==="dark"){ PL_.forEach(c=>{ if(c.team==="h"){ botPick(c); settle(c); } }); const p=free(-.3,1.3); ME.x=p[0]; ME.z=p[1]; ME.vx=ME.vz=0; camJump=true; goSeek(); } else if(st.ph==="hide"){ PL_.forEach(c=>{ if(c.team==="h"&&!c.me&&!c.k) settle(c); }); goSeek(); } else if(st.ph==="seek"){ endRound(false); } else if(st.ph==="end"){ between(); return; } }
    if(st.ph==="dark"){ const n=Math.max(1,Math.ceil(st.left)); set(H.dk.querySelector("b"),"txt",String(n)); }
    PL_.forEach(c=>{ ["inv","boost","stun","cd","booCd"].forEach(k=>{ if(c[k]>0) c[k]-=dt; }); if(c.team==="s") c.en=Math.min(EMAX,c.en+dt/3.4);
      if(c.swing>0){ const a=c.swing; c.swing-=dt; if(a>.14 && c.swing<=.14 && !c.hit){ c.hit=true; land(c); } }
      if(c.out>0){ c.out-=dt; if(c.out<=0){ c.team="s"; c.hp=0; c.en=EMAX; c.ai.tgt=null; c.ai.path=null; c.ai.sus={}; c.ai.see={}; c.ai.wait=.3; setHam(); poof(c.x,c.z,.6,"#ff9a9d"); if(c.me) role(); } }
      if(st.ph==="seek" && c.team==="h" && c.out<=0){ c.acc=(c.acc||0)+dt; if(c.acc>=2){ c.acc-=2; give(c,1,0); } } });
    if(st.ph!=="end"){ if(st.auto){ if(st.ph!=="look"){ if(ME.team==="s") botSeeker(ME,dt); else botHider(ME,dt); } } else mine(dt); PL_.forEach(c=>{ if(c.me) return; if(!c.show){ return; } if(c.team==="s") botSeeker(c,dt); else botHider(c,dt); }); } else PL_.forEach(c=>{ c.vx=c.vz=0; c.sp=0; });
    if(st.ph==="seek"){ if(!PL_.some(c=>c.team==="h")) endRound(true); st.star-=dt; if(st.star<=0){ st.star=5.5; dropStar(); }
      W.star.forEach(s=>{ if(!s.on) return; for(const c of PL_) if(c.team==="h" && c.out<=0 && hyp(c.x-s.x,c.z-s.z)<.62+rad(c)*.5){ s.on=false; s.m.visible=false; give(c,8,c.me?"별사탕":0); poof(s.x,s.z,.5,"#ffd23f",7,1.6); if(c.me) X.up(); break; } });
      if(st.left<=T.fin){ if(!st.itch){ st.itch=.01; banner("마지막 "+T.fin+"초!<small>물건들이 근질근질해요</small>",1700); } st.itch-=dt; if(st.itch<=0){ st.itch=4.5; PL_.forEach(c=>{ if(c.team==="h"&&c.k){ c.itch=.55; ring(c.x,c.z,1.25,"#35e0b0"); } }); } } }
    W.props.forEach(p=>{ if(p.w>0){ p.w-=dt; const a=Math.max(0,p.w)/.5; setInst(p,Math.abs(Math.sin(a*PI*2))*.1*a,Math.sin(a*26)*.16*a,Math.cos(a*22)*.13*a); } });
    PL_.forEach(c=>pose(c,dt)); fx(dt); camera(dt); hudTick(dt); }
  function fx(dt){ W.star.forEach(s=>{ if(s.on){ s.t+=dt; s.m.rotation.y=s.t*2.4; s.m.position.y=.55+Math.sin(s.t*3)*.09; s.m.scale.setScalar(Math.min(1,s.t*4)*1.15); } }); let n=0; for(let i=PF.length-1;i>=0;i--){ const p=PF[i]; p.t+=dt; if(p.t>=p.d){ PF.splice(i,1); continue; } p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt; p.vx*=1-3*dt; p.vz*=1-3*dt; p.vy-=3.5*dt; } for(const p of PF){ const k=p.t/p.d, s=p.s*(k<.25?k*4:1-(k-.25)/.75); _m.makeScale(s,s,s); _m.setPosition(p.x,p.y,p.z); pfI.setMatrixAt(n,_m); pfI.setColorAt(n,p.cc||(p.cc=lin(p.c||"#fff"))); n++; } pfI.count=n; pfI.visible=n>0; if(n){ pfI.instanceMatrix.needsUpdate=true; if(pfI.instanceColor) pfI.instanceColor.needsUpdate=true; }
    RG.forEach(o=>{ if(o.t<o.d){ o.t+=dt; const k=o.t/o.d, s=o.r*(1-Math.pow(1-k,2.4)); o.m.scale.set(s,s,1); o.m.material.opacity=1-k; if(k>=1) o.m.visible=false; } }); }
  /* 메뉴 뒤 = 방 안 물건들이 몰래 움직임 */
  function menuShow(dt){ st.mt=(st.mt||0)-dt; PL_.forEach((c,i)=>{ if(c.me){ c.show=false; pose(c,dt); return; } const A=c.ai; c.show=true; if(!c.k){ const k=["burger","cake","pine","gift","melon"][i-1]; const p=free([-7,-1,3,-9,8][i-1],[6.8,6.4,-2.2,-2.4,6][i-1]); c.x=p[0]; c.z=p[1]; disguise(c,k,true); A.mw=i*.7; } A.mw-=dt; if(A.path) follow(c,dt); else { move(c,0,0,dt); c.face=0; if(A.mw<=0){ A.mw=1.4+Math.random()*2.6; if(Math.random()<.4) c.boo=.95; else { const a=Math.random()*6.28; go(c,clamp(c.x+Math.cos(a)*3.4,X0+1,X1-1),clamp(c.z+Math.sin(a)*3.4,-4,Z1-1)); } } } pose(c,dt); c.ey.visible=true; }); }

  /* ── 불러오기 → 시작 ── */
  const packs=[...new Set(KS.map(k=>KIND[k][0]).concat(BIG.map(b=>b[0])))]; buildHud(); const ld=el("hdDk on","<span>방을 꾸미는 중…</span>"); ld.style.zIndex=7;
  let gone=false; Promise.all(packs.map(p=>KK.R[p]?1:KK.load(p))).then(()=>{ if(gone) return; const miss=packs.filter(p=>!KK.R[p]); if(miss.length){ packs.forEach(p=>{ if(!KK.R[p]) delete KK.P[p]; }); ld.innerHTML='<span>방을 못 불러왔어요</span><button class="hdGo" style="pointer-events:auto">다시</button>'; ld.style.pointerEvents="auto"; ld.querySelector("button").onclick=()=>api.restart({}); return; }
    const t0=Date.now(), pic=()=>packs.every(p=>{ const im=KK.R[p].tex && KK.R[p].tex.image; return im && (im.complete===undefined || im.complete) && (im.width||im.naturalWidth); }), wait=()=>{ if(gone) return; if(!pic() && Date.now()-t0<6000){ setTimeout(wait,60); return; } setup(); ld.classList.remove("on"); setTimeout(()=>ld.remove(),300); }; wait(); }).catch(e=>{ console.warn("hide", e); ld.innerHTML='<span>방을 못 불러왔어요</span><button class="hdGo" style="pointer-events:auto">다시</button>'; ld.style.pointerEvents="auto"; ld.querySelector("button").onclick=()=>api.restart({}); });
  function setup(){ KS.forEach(k=>{ const [p,m,s,nm]=KIND[k], G=KK.R[p].G[m], b=G.boundingBox; toon(KK.R[p].mat); const w=(b.max.x-b.min.x)*s, d=(b.max.z-b.min.z)*s; KD[k]={k,nm,g:G,mat:KK.R[p].mat,s,r:k==="lamp"?.3:Math.max(.26,(w+d)/4),h:(b.max.y-b.min.y)*s,ox:-(b.min.x+b.max.x)/2*s,oy:-b.min.y*s,oz:-(b.min.z+b.max.z)/2*s,fz:k==="lamp"?.2:Math.max(w,d)/2*(k==="box"||k==="crate"||k==="gift"||k==="tbl"||k==="cab"?1.04:.93)}; const im=new THREE.InstancedMesh(G,KK.R[p].mat,24); im.frustumCulled=false; im.castShadow=!LOW; im.receiveShadow=true; im.count=0; scene.add(im); W.inst[k]=im; });
    const bt=keep(new THREE.CanvasTexture(canvas(64,64,g=>{ const q=g.createRadialGradient(32,32,3,32,32,32); q.addColorStop(0,"rgba(38,14,56,.62)"); q.addColorStop(.55,"rgba(38,14,56,.34)"); q.addColorStop(1,"rgba(38,14,56,0)"); g.fillStyle=q; g.fillRect(0,0,64,64); }))); blob=new THREE.InstancedMesh(keep(new THREE.PlaneGeometry(1,1)), keep(new THREE.MeshBasicMaterial({map:bt, transparent:true, depthWrite:false})), 110); blob.frustumCulled=false; blob.renderOrder=2; scene.add(blob);
    pfI=new THREE.InstancedMesh(pfG,pfM,72); pfI.frustumCulled=false; pfI.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(72*3).fill(1),3);   /* r128: count=0 일 때 색 칸이 0개로 만들어져 연기가 까맣게 나옴 → 미리 만듦 */ pfI.count=0; scene.add(pfI);
    buildHouse(); solids(); stars(); ME=mk(0,api.nick||"나",api.av||{},true); const rg=(a,b,c,y)=>new THREE.Mesh(keep(new THREE.RingGeometry(a,b,44)),keep(new THREE.MeshBasicMaterial({color:lin(c),transparent:true,depthWrite:false}))); meR=new THREE.Group(); tgR=new THREE.Group(); [[meR,"#ffffff"],[tgR,"#35e0b0"]].forEach(([g,c])=>{ const a=rg(.82,1.04,"#1d1230"), b=rg(.87,.99,c); a.rotation.x=b.rotation.x=-PI/2; a.renderOrder=3; b.renderOrder=4; b.position.y=.004; g.add(a); g.add(b); g.visible=false; scene.add(g); }); BOT.forEach((b,i)=>mk(i+1,b.nm,b.av)); layout(); st.ready=true; if(api.opt.mode){ api.menu=false; begin(api.opt.role||"h"); } else menu(); }
  function dispose(){ gone=true; try{ TOON.snow(sn0); TOON.glow(gl0); }catch(e){} ui.classList.remove("hydeUI"); disp.forEach(x=>{ try{ x.dispose(); }catch(e){} }); Object.keys(W.inst).forEach(k=>{ try{ W.inst[k].dispose(); }catch(e){} }); [blob,pfI].forEach(x=>{ try{ x&&x.dispose(); }catch(e){} }); }
  return {scene, cam, tick, dispose, pause:v=>{ st.paused=!!v; }, st, PL:PL_, W, KD, T, DF, H, begin, menu, newRound, closest, disguise, setBlend, boo, swing, aim, path, blk, ci, spot, roomAt, botPick, settle, get me(){ return ME; }, get df(){ return dfk; }, set df(v){ dfk=v; }, icon};
}
MG.reg(KEY, {menu:true, ic:"🍔", nm:"변신 숨바꼭질", tag:"물건으로 변신해서 숨고, 뿅망치로 찾아요", ui:{look:false, btns:[]}, start});
})();
