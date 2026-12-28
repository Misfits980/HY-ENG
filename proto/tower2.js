/* (v754) ☁️ 새 하늘 타워 — 사용자 12-17: 「하늘 타워 새 디자인도 2주차에 넣어 줘」 · 「1번은 2단계까지 · 2번은 새로운 신규모드로」
   디자인 페이지(하늘 타워 새 디자인)의 정한 것:
   · 떨어지면 구역 쉼터부터 + 구름 방울(구역마다 한 번 → 그 칸 처음) · 시간 제한 없음(목표 시간 안이면 별) · 한 주 같은 탑, 바람만 날마다
   · 점프 간격 = 점프의 70~95% · 함정 하나를 긴 길에서 여러 번(배우기 → 해 보기 → 꼬기) · 사라지는 발판 0.6초
   · 위로 갈수록 넓어지는 역피라미드 (1구역 너비 10m → 꼭대기 34m · 층마다 30cm 바깥으로)
   새 모드 2개 (예전 쉬움·어려움·도전·유치부는 그대로): t2c = 도전 탑 40층 · t2p = 연습 탑 20층(1~2구역 · 칸마다 저장)
   탑 움직임(twStep · 부딪힘 · 카메라)은 house.html 것을 그대로 쓰고, 여기서는 탑 짓기 · 규칙 · 화면만 함.
   house.html 은 이 파일을 들어갈 때 처음 받음 (TW2need) — 섬 켤 때 무겁지 않게. */
(function(){
"use strict";
const T2 = window.TW2 = {ver:1};
/* (v773) 사용자 12-28 「40층이 아니라 최소 80층까진 있어야한다는 느낌이라」 → 도전 탑 80층 · 여덟 구역 (1~40층은 그대로 · 41층부터 새 구역 넷 = 새 기믹만) */
const MODES = {t2c:{n:80, nm:"도전 탑", zones:8, star:28*60, half:4}, t2p:{n:20, nm:"연습 탑", zones:2, star:6*60}};
T2.MODES = MODES;
T2.is = m => !!MODES[m];
/* 구역 — 이름·색은 지금 탑 10층 테마 그대로 · 칸 모음 · 문지기 · 새로 익히는 것 (디자인 페이지 표) */
const ZN = [
  {nm:"꽃 들판", ic:"🌼", c:"#4fbf62", sky:0xbfe8ff, pool:["gaps","mover","bounce","beam","steps"], gate:["mover","fade"], gnm:"열기구 + 잠꾸러기 유령", learn:"보고 기다리기", title:"꽃 들판 등반가", strat:[null,"fork"]},   /* 1구역은 면이 짧아서 작전 하나 (바람길은 3구역에) */
  {nm:"사탕 구름", ic:"🍭", c:"#ff6fae", sky:0xffd9ee, pool:["spinner","pend","crumble","conveyor","tiptoe"], gate:["turn","pend"], gnm:"빙글 원판 + 사탕 공", learn:"박자 맞추기", title:"사탕 구름 모험가", strat:["color","hole"]},
  {nm:"얼음 하늘", ic:"🧊", c:"#3fa8f5", sky:0xd6efff, pool:["ice","laser","sweep","brick","wall"], gate:["ice","laser"], gnm:"떠다니는 얼음 + 빛 커튼", learn:"미끄럼과 멈추기", title:"얼음 하늘 탐험가", strat:["seesaw","windR"]},
  {nm:"노을 하늘", ic:"🌇", c:"#f08a3a", sky:0xffd6b0, pool:["ghost","sweep3","door","mix"], gate:["fade","sweep"], gnm:"노을 다리 (잠꾸러기 유령 + 시계 막대)", learn:"모두 섞기", title:"노을 하늘 정복자", strat:["beat","hole2"]},
  /* (v773) 41층부터 — 점프를 더 어렵게가 아니라 「규칙」이 새로움 (틈은 3구역만큼) · 문지기 = 이 구역 기믹 셋을 다 섞음 */
  {nm:"별밤 축제", ic:"🎆", c:"#7a5cf0", sky:0x5a3f9f, pool:["cannon","mugung","swing"], gate:["swing","mugung","cannon"], gnm:"별밤 서커스", learn:"몸을 날리기", title:"별밤 곡예사", strat:["beat","color"]},
  {nm:"오로라 눈밭", ic:"🌌", c:"#16b8a6", sky:0x1f8f8a, pool:["penguin","snow","piano"], gate:["snow","piano","penguin"], gnm:"눈사태와 별 피아노", learn:"따라가고 도망가기", title:"오로라 탐험대", strat:["windR","seesaw"]},
  {nm:"태엽 공장", ic:"⚙️", c:"#c98a3a", sky:0xd9c48a, pool:["echo","flip","crate"], gate:["flip","crate","echo"], gnm:"공장장의 시험", learn:"머리로 풀기", title:"태엽 공장장", strat:["hole2","beat"]},
  {nm:"별나라 우주", ic:"🪐", c:"#4a6cff", sky:0x2a1a5e, pool:["jet","ufo","moon"], gate:["moon","jet","ufo"], gnm:"우주 정거장", learn:"둥둥 떠서 조종하기", title:"별나라 우주인", strat:["color","windR"]}];
T2.ZN = ZN;
/* 점프에 딱 맞게 — 점프(꾹 누름)는 달려서 발판 끝에서 끝까지 약 3.6m (몸 반 폭 0.24 × 2 포함 · 발판 벗어난 뒤 0.13초는 빼고)
   틈 = 70 · 80 · 88 · 94 % · 발판 1.3 → 0.8m (디자인 「점프는 딱 맞게」 표) */
const JMAX = 3.62, GAP = [0.70, 0.80, 0.88, 0.94, 0.80, 0.82, 0.84, 0.86].map(k => +(JMAX*k).toFixed(2)), PAD = [1.3, 1.1, 0.9, 0.8, 1.1, 1.05, 1.0, 1.0], SPD = [1, 1.12, 1.25, 1.38, 1.12, 1.16, 1.2, 1.25];
T2.GAP = GAP; T2.PAD = PAD; T2.JMAX = JMAX;
const R0 = 5, DR = 0.3;   /* 1구역 반 너비 5m · 층마다 0.3m 바깥 */
/* 이름표 — 칸에 들어설 때 2초 (이름 + 한 줄) */
const NM = {gaps:["🌼","꽃봉오리 다리","활짝 폈을 때 밟아요 · 오므라들면 쏙!"], mover:["🎈","열기구","내려오면 타고 · 다 올라가면 내려요"], bounce:["🚀","뿅 스프링","올라서서 불 세 개… 뿅!"], beam:["🐝","통나무와 벌","통나무는 폴짝 · 벌은 뛰지 말기!"],
  steps:["🍄","버섯 승강기","내려왔을 때 올라타요"], spinner:["🌀","빙글 막대","낮은 막대는 톡! 높은 막대는 그냥"], pend:["🍬","사탕 공 셋","사이에서 기다렸다 하나씩"], crumble:["🍪","갓 구운 쿠키","첫 쿠키가 나오면 멈추지 말고!"],
  conveyor:["➡️","왔다 갔다 벨트","화살표 반대로 버텨요"], tiptoe:["✨","반짝 찾기","반짝 젤리만 진짜 · 자리가 바뀌어요"], ice:["🧊","떠다니는 얼음","가까이 올 때 뛰어요"], laser:["🔴","빛 커튼","빨간불이면 멈춰요"],
  sweep:["🕐","시계 막대","바늘 바로 앞에서 톡!"], brick:["🔥","달아오르는 바닥","파랄 때 한 줄씩 · 주황이면 곧!"], wall:["🧗","벽 점프","벽에 붙으면 점프!"], ghost:["🏮","등불 길","번쩍할 때 자리를 외워요"],
  sweep3:["🕐","세 바늘","얇은 바늘 판으로 건너요"], door:["🚪","번갈아 열리는 문","초록 등이 켜진 문으로"], mix:["🎲","두 함정 섞기","둘 다 조심!"], fade:["👻","잠꾸러기 유령","잘 때만 밟아요 · 눈 뜨면 사라져요"],
  turn:["🎠","빙글 원판","널빤지가 출구를 볼 때 뛰어요"], fork:["🔀","갈림길","짧고 어려운 길? 길고 쉬운 길?"], windR:["🚩","바람 읽기","깃발 반대쪽으로 꺾어 뛰어요"], color:["🔴","색 바꾸기 스위치","스위치를 밟으면 색이 바뀌어요"],
  seesaw:["⚖️","시소 발판","올라간 순간 뛰어요"], beat:["🥁","박자 발판","쿵! 할 때 켜져요"], hole:["🧱","다가오는 구멍 벽","구멍 앞에 서서 기다려요"], hole2:["🧱","구멍 벽 둘","구멍 자리가 달라요"],
  flip:["🔄","뒤집기 발판","지금 비어 있는 판으로 뛰어요"], cannon:["🎪","대포 발사","고리가 과녁에 올 때 점프!"], penguin:["🐧","펭귄 등불","등불 빛 안에 있어요! 밖은 꽁꽁"], mugung:["🌺","무궁화 꽃이 피었습니다","꽃이 피면 얼음!"], echo:["👥","3초 전의 나","오래 밟은 만큼 다리가 열려요"],   /* (v771) */
  swing:["🪢","공중그네","초록불일 때 점프!"], snow:["☃️","눈사태","뚫린 칸으로 도망쳐요!"], piano:["🎹","별 피아노","별이 친 차례대로 밟아요"], crate:["📦","방패 상자","상자 뒤에 딱 붙어 밀어요"], jet:["🚀","제트팩","꾹 = 위로 · 놓으면 아래로"], ufo:["🛸","UFO 숨바꼭질","외계인이 탄 UFO 를 쫓아 봐요"], moon:["🌙","달 걷기","빨간 그림자를 피해 내려앉아요"],   /* (v773) */
  gate:["🔔","문지기 칸","구역에서 가장 어려운 길 · 끝에서 종을 쳐요"]};
T2.NM = NM;
/* 깜짝 함정 7가지 — 함정 도감 (처음 만나서 속으면 그물 → 그 칸 처음 · 방울 안 씀 · 두 번째부터는 그물 없음) */
const SUR = {lid:["🕳️","열리는 뚜껑 발판","가장자리에 사뿐, 아니면 닿자마자 또 점프"], head:["🧱","숨은 머리 블록","톡! 짧게 뛰면 밑으로 지나가요"], dodge:["💨","도망가는 발판","피하는 쪽으로 미리 꺾어 뛰어요"],
  thud:["💥","쿵 천장","멈추지 말고 달려요"], rev:["🔄","거꾸로 점프대","스프링 색이 아주 조금 달라요"], petal:["🌸","꽃잎 길","꽃잎을 따라 뛰어요"], troph:["🏆","날아가는 트로피","마지막 점프 하나 더!"]};
T2.SUR = SUR;
/* 오늘의 바람 (날마다 하나) */
const WINDS = [{k:"side", nm:"옆바람", ic:"🌬️", tip:"한쪽으로 살짝 밀려요"}, {k:"feather", nm:"깃털 바람", ic:"🪶", tip:"점프가 높고 길어져요"}, {k:"fast", nm:"빠른 바람", ic:"⚡", tip:"함정이 조금 빨라요"},
  {k:"night", nm:"밤바람", ic:"🌙", tip:"발판만 빛나요"}, {k:"calm", nm:"잔잔한 날", ic:"🍃", tip:"기록 내기 좋은 날"}];
T2.WINDS = WINDS;

/* ── 날짜 · 주 ── */
function wkKey(dk){ const d=new Date((dk||dayKey())+"T00:00:00Z"), w=(d.getUTCDay()+6)%7; d.setUTCDate(d.getUTCDate()-w); return d.toISOString().slice(0,10); }   /* 월요일 */
T2.wkKey = wkKey;
function windOf(dk){ const h=hashf("t2wind|"+(dk||dayKey())); return WINDS[Math.floor(h*WINDS.length)%WINDS.length]; }
T2.windOf = windOf;

/* ── 면(층) 틀 — 층 f = 기둥 둘레 한 면 · 모서리에서 다음 모서리로 d · 바깥 n · v(미터) w(미터) ── */
/* (v773) 40층까지 넓어지다가(17m) 50층까지 살짝 좁아지고 그 위는 곧게(15m) — 계속 넓히면 80층 한 면이 58m */
const RF = f => f<=40 ? R0+DR*f : f<=50 ? 17-0.2*(f-40) : 15;
function FR(f){ const R=RF(f), d=TDIR[f%4], cs=[Math.sign(TCOR[f%4][0]), Math.sign(TCOR[f%4][1])], n0=[-d[1], d[0]], n=(cs[0]*n0[0]+cs[1]*n0[1])>0 ? n0 : [-n0[0],-n0[1]], cx=TWC+cs[0]*R, cz=TWC+cs[1]*R;
  return {f, R, L:2*R, d, n, cx, cz, P:(v,w)=>[cx+d[0]*v+n[0]*w, cz+d[1]*v+n[1]*w]}; }
T2.FR = FR;
/* 색 약속: 흰·민트 = 밟는 곳 · 빨강 = 위험 · 노랑 = 점프대·별 · 하늘색 = 미끄러움 */
const COL = {walk:"#f6fffb", mint:"#bff2e2", rest:"#d9f7ec", rail:"#ffffff", spring:"#ffd23f", ice:"#9fdcff", wood:"#d9a46c", red:"#ff4f5e", blue:"#5b8cff"};
const MC = {};
/* (v755) 구역마다 판 무늬 — 사용자 12-18 「보이는 디자인이 아쉬워」 → 꽃 들판 풀 · 사탕 구름 분홍 줄무늬 · 얼음 하늘 얼음 판 · 노을 하늘 나무판 · 노랑·검정 띠 → 빨강·흰 줄무늬 (빨강 = 위험) */
const ZPAT = ["grass", "t2candy", "t2ice", "t2plank", "t2plank", "t2ice", "t2plank", "t2ice"];
const tDecal = (s, k, r) => { if(s) s.t2pat=k; return twDecal(s, k==="grass" ? ZPAT[(B && B.z)||0] : k==="warn" ? "t2stripe" : k, r); };   /* (v769) t2pat = 무슨 판인지 (tower2-art.js 가 보고 모양을 입힘) */
function mc(col, o){ const k=col+(o?JSON.stringify(o):""); if(!MC[k]){ MC[k]=twMat(col, o); MC[k].userData.mc=1; } return MC[k]; }
let B = null;   /* 짓는 중 상태 */
function tagS(s){ if(!s) return s; s.fl=B.f; s.ln=B.ln; s.zn=B.z; if(s.mesh) s.mesh.userData.fl=B.f; return s; }
function BX(W, v0,v1, w0,w1, y0,y1, kind, col, o){ const a=W.F.P(v0,w0), b=W.F.P(v1,w1);
  const s=twBox([Math.min(a[0],b[0]),y0,Math.min(a[1],b[1])],[Math.max(a[0],b[0]),y1,Math.max(a[1],b[1])], kind, kind==="kill"||kind==="fade" ? null : "#ffffff", o);
  if(kind!=="kill" && kind!=="fade") s.mesh.material=mc(col||COL.walk, (o && o.glow) ? {emissiveIntensity:.25} : undefined);
  return tagS(s); }
/* 길 차례 (자동 선수 · 시험용) — 밟고 지나가는 판을 차례대로 */
function rt(s, act, o){ if(!B.route) return s; const n=Object.assign({s, act:act||"go", f:B.f, ln:B.ln}, o||{}); B.route.push(n); if(s) s.onRt=1; return s; }
/* 걷는 판 (윗면 무늬) — o.noRt = 길 차례에 안 넣음 (갈림길 긴 길 등) */
function walk(W, v0, v1, y, wd, o){ wd=wd||0.8; const c=(o && o.c)||0; const s=BX(W, v0, v1, c-wd, c+wd, y-0.35, y, "solid", (o && o.col)||COL.walk, o); if(!(o && o.noDecal)) tDecal(s, (o && o.pat)||"grass", 1.0); if(!(o && o.noRt)) rt(s, (o && o.act)||"go"); return s; }
const post2=(k,m,z,h)=>{ (B.artPosts=B.artPosts||[]).push({k:k==="pend0"?"beam":k, m, z, h}); };   /* (v769) 흔들 공·레이저 기둥 — 그림 입히기용 */
function addG(o){ towerG.add(o); o.userData.fl=B.f; return o; }
/* 나무 팻말 바탕 = house.html twBoardBg (옛 탑과 같이 씀) */
const boardBg=(g,W,H,c)=>twBoardBg(g,W,H,c);
/* 칸 시작 팻말 — (v770) 사용자 「설명때문에 화면이 안보이는경우도많아」 → 글씨 판(가로 2.5m)이 다음에 밟을 꽃·유령을 가렸음 → 그림만 있는 작은 팻말을 길 왼쪽 옆 낮은 곳에 (글은 위쪽 한 줄 안내에만) */
/* (v773) 사용자 12-28 「그 표지판이랑 이런게 너무 안보이게해서」 → 길 옆 그림 팻말을 없앰. 지금 기믹 그림은 위쪽 층수 옆에 (T2.hud) */
function laneSign(){ return null; }
/* 그물 (깜짝 함정·작전 연습 밑) — 닿으면 정한 자리에서 다시 */
/* (v755) 사용자 12-18 「바닥에 유리 같은 게 있는데 어색해」 = 반투명 분홍 그물 → 하얀 구름 그물 (안 비침) · 깜짝 함정 그물은 그 함정을 처음 만날 때만 (B.noNet) */
let netMat=null, netTop=null;
function net(W, v0, v1, y, to, kind, hw){ hw=hw||1.8; if(B.noNet) return null; v0=Math.max(v0, 1.2); v1=Math.min(v1, W.F.L-1.2); if(v1<=v0+0.1) return null;
  if(!netMat){ netMat=new THREE.MeshStandardMaterial({color:0xffffff, roughness:1, emissive:0xe6eeff, emissiveIntensity:.5});
    const tx=canvasTex(256,128,(g,Wd,H)=>{ for(let k=0;k<22;k++){ const x=10+((k*67)%236), yy=16+((k*41)%96), r=20+(k*13)%16, gr=g.createRadialGradient(x,yy,0,x,yy,r); gr.addColorStop(0,"rgba(255,255,255,1)"); gr.addColorStop(.65,"rgba(255,255,255,.95)"); gr.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gr; g.beginPath(); g.arc(x,yy,r,0,7); g.fill(); } });
    tx.wrapS=THREE.RepeatWrapping; netTop=new THREE.MeshStandardMaterial({map:tx, transparent:true, alphaTest:.35, roughness:1, emissive:0xf2f6ff, emissiveIntensity:.45}); }
  const s=BX(W, v0, v1, -hw, hw, y-1.45, y-1.3, "solid", null, {noWalk:1}); s.mesh.material=netMat; s.mesh.visible=false; s.t2net={to, kind};   /* 판은 안 보이고 구름만 */
  const a=W.F.P((v0+v1)/2, 0), Lv=v1-v0+0.5, pm=new THREE.Mesh(new THREE.PlaneGeometry(Lv, hw*2+0.6), netTop.clone()); pm.material.map=netTop.map.clone(); pm.material.map.needsUpdate=true; pm.material.map.repeat.set(Math.max(1, Math.round(Lv/2.6)), 1);
  pm.rotation.x=-Math.PI/2; pm.rotation.z=Math.atan2(-W.F.d[1], W.F.d[0]); pm.position.set(a[0], y-1.27, a[1]); addG(pm); s.t2netM=pm; return s; }

/* ══════ 함정 한 번 (encounter) — (W, ph) : ph 0 배우기 · 1 해 보기 · 2 꼬기 · W.v 끝에서 시작 → W.v·W.y 를 다음 끝으로 ══════ */
const E = {};
const gz = W => GAP[W.z]*(W.wf||1), pz = W => PAD[W.z], sz = W => SPD[W.z]*(B.spd||1);
const GL = z => GAP[z]*((B && B.wf)||1);   /* 자리 계산용 틈 (바람 포함) — len() 은 make() 와 똑같이 */
/* (v755) 함정 안 틈 — 사용자 12-18 「너무 쉬워」: 1구역(점프 거리 배우는 곳)은 함정 안 틈이 기준의 50~82% 라 점프의 35~57% 뿐이었음
   → 구역마다 기준 쪽으로 당김 (1구역 55% · 2구역 15%) · 늘 점프의 95% 아래 · 함정(E)만 (작전·깜짝 함정은 그대로) */
const ZK = [0.55, 0.15, 0, 0, 0, 0, 0, 0], FK = (z, f) => f + (1 - f) * ZK[z];
const GZ = (W, f) => Math.min(gz(W)*FK(W.z, f), JMAX*0.95*(W.wf||1)), GLF = (z, f) => Math.min(GL(z)*FK(z, f), JMAX*0.95*((B && B.wf)||1));
/* ══════ (v769) 기믹 — 사용자 12-26 「봇도 그냥 기다리는 텀 없이 점프만 하면 될 정도」 · 「유령 발판은 그림이 있고 그냥 넘어가지고 · 투명 발판은 투명이 아니고 · 기믹이라는 게 존재하지 않고 · 그래픽은 그거에 안 맞는 것 같아」
   → 함정마다 규칙 하나를 새로: 보고 → 기다리고 → 뛰기. 그림(tower2-art.js cyShow)이 지금 상태를 그대로 보여 줌
   주기 판 cy = {per 한 바퀴 · on 괜찮은 시간(그중 끝 wn 초는 「곧 바뀜」 신호) · ph · ty 모양}  · 상태 0 괜찮음 · 1 곧 바뀜 · 2 안 됨 ══════ */
const tcOf = t => t*((TW.t2 && TW.t2.slow) ? 0.6 : 1);
function cySt(s, t){ const c=s.cy, u=((tcOf(t)+c.ph)%c.per+c.per)%c.per; return u<c.on-c.wn ? 0 : u<c.on ? 1 : 2; }
function cyLeft(s, t){ const c=s.cy, u=((tcOf(t)+c.ph)%c.per+c.per)%c.per; return u<c.on ? c.on-u : -(c.per-u); }   /* + = 괜찮은 시간이 남음 · − = 이만큼 뒤에 괜찮아짐 */
T2.cySt=cySt; T2.cyLeft=cyLeft;
const cyc = (s, ty, per, on, wn, ph) => { s.cy={ty, per, on, wn, ph}; return s; };
/* 움직이는 판의 자리 — 나룻배(양 끝에서 dw 초 쉼) · 옆으로 · 위아래(vy) */
function mvOff(m, t){ if(m.dw==null) return Math.sin(tcOf(t)*m.sp+m.ph)*m.amp; const P=2*(m.dw+m.tm), u=((tcOf(t)+m.ph)%P+P)%P, ss=q=>q*q*(3-2*q), k=u<m.dw ? 0 : u<m.dw+m.tm ? ss((u-m.dw)/m.tm) : u<2*m.dw+m.tm ? 1 : 1-ss((u-2*m.dw-m.tm)/m.tm); return (k*2-1)*m.amp; }
T2.mvBox = (s, t) => { const m=s.mv2, o=mvOff(m,t); if(m.vy) return {x0:m.c[0]-m.hx, x1:m.c[0]+m.hx, z0:m.c[1]-m.hz, z1:m.c[1]+m.hz, y:m.y+o}; const cx=m.c[0]+m.ax[0]*o, cz=m.c[1]+m.ax[1]*o; return {x0:cx-m.hx, x1:cx+m.hx, z0:cz-m.hz, z1:cz+m.hz, y:m.y+(m.ay?o/m.amp*m.ay:0)}; };
/* 굴러오는 통나무 · 움직이는 빛의 자리 (칸 앞에서부터 몇 m) — 통나무가 없을 때 = null */
T2.lasU = (s, t) => { if(!s.roll) return s.u+Math.sin(t*s.sp+s.ph)*s.amp; const r=s.roll, u=((tcOf(t)+r.ph)%r.per+r.per)%r.per; return u<r.tr ? r.v1-(r.v1-r.v0)*u/r.tr : null; };
const land = (W, g, wd) => { walk(W, W.v+g, W.v+g+0.8, W.y, wd||0.75); W.v+=g+0.8; };   /* 한 번 끝 = 쉬는 판 (다음 것을 보고 기다리는 자리) */
/* 🌼 꽃봉오리 다리 — 활짝 폈을 때만 밟을 수 있음 · 오므라들면 떨어짐 · 앞 꽃이 핀 뒤 1.3초 지나야 다음 꽃이 핌 */
E.gaps = {len:(z,ph)=>ph?1.35*3+1.1*2+0.8:1.6*2+1.25+0.8, make(W, ph){ const n=ph?2:1, p=ph?1.1:1.25, g=ph?1.35:1.6, S=W.R()*3.4; for(let i=0;i<n;i++){ const w=ph?(i%2?-0.35:0.35):0, s=rt(BX(W, W.v+g, W.v+g+p, w-p/2, w+p/2, W.y-0.3, W.y, "solid", "#ff9ab0")); tDecal(s,"bud",1); cyc(s,"bud",3.4,ph===2?1.85:2.1,0.5,-(S+i*1.3)); W.v+=g+p; } land(W,g); }};
/* 🎈 열기구 — 낮은 이쪽 → 높은 저쪽(3.2m 위)을 오감. 내려왔을 때 타고 · 다 올라가면 내림 (중간에는 높아서 못 타고 못 내림 = 꼭 기다려야 함) */
E.mover = {len:()=>4.6+0.8, make(W, ph){ const g=4.6, hv=0.72, y=W.y, up=3.2, s=mv(W, W.v+g/2, 0, y+up/2, hv, 0.8, "v", (g-2*hv-0.6)/2, 0, W.R()*5, "#e8a050"); Object.assign(s.mv2,{dw:[1.2,1.0,0.8][ph], tm:[2.0,1.8,1.6][ph]/SPD[W.z], ay:up/2}); s.t2pat="ferry"; W.y=y+up; land(W,g); }};
/* 🚀 뿅 스프링 — 올라서서 1.6초마다 「뿅!」 할 때까지 기다림(불 세 개) → 공중에서 높은 발판 쪽으로 */
E.bounce = {len:(z,ph)=>0.4+0.9+(ph===2?2.4:1.8)+(ph===2?0.9:1.2), make(W, ph){ const y=W.y; walk(W, W.v, W.v+0.4, y, 0.8); const sp=BX(W, W.v+0.4, W.v+1.3, -0.6, 0.6, y-0.35, y+0.05, "solid", COL.spring); sp.pow=ph===2?16.8:16.0; sp.pop={per:1.6, ph:W.R()*1.6}; tDecal(sp,"pop",1); rt(sp, "spring");
  const far=ph===2 ? 2.4 : 1.8, L=ph===2 ? 0.9 : 1.2, y2=y+2.6; walk(W, W.v+1.3+far, W.v+1.3+far+L, y2, ph===2?0.55:0.8, {pat:"stone", c:ph ? (W.side=-(W.side||1))*(ph===2?1.1:0.8) : 0}); W.v+=1.3+far+L; W.y=y2; }};
/* 🪵 통나무와 벌 — 좁은 다리 저쪽에서 통나무(낮음 = 폴짝)와 뚱뚱한 벌(머리 높이 = 뛰지 말기)이 번갈아 옴 · 맞으면 튕겨 떨어짐 (아무 때나 뛰면 벌에 맞음) */
E.beam = {len:()=>4.8+0.8, make(W, ph){ const bw=[0.55,0.46,0.38][ph], y=W.y, v0=W.v, L=4.8; walk(W, v0, v0+L, y, bw, {col:COL.wood, pat:"wood"}); const per=[3.4,3.0,2.6][ph], p0=W.R()*per; logRoll(W, v0-0.1, v0+L+0.3, y, per, per*0.7, p0, bw+0.12); const b=logRoll(W, v0-0.1, v0+L+0.3, y, per, per*0.7, p0+per*0.5, bw+0.12); b.bee=1; b.y0=y+1.32; b.y1=y+1.85; W.v+=L; walk(W, W.v, W.v+0.8, y, 0.75); W.v+=0.8; }};
/* 🍄 버섯 승강기 — 오르락내리락 · 내려왔을 때 올라타고, 내가 올라갔을 때 다음으로 (높을 때는 안 닿음) */
E.steps = {len:(z,ph)=>(ph&&z?3:2)*(0.9+1.15)+0.9+0.8, make(W, ph){ const n=ph&&W.z?3:2, g=0.9, d=1.15, y0=W.y, p0=W.R()*6.28; for(let k=0;k<n;k++){ const s=mv(W, W.v+g+d/2, (k%2?0.3:-0.3)*(ph?1:0), y0+0.45*(k+1)+0.6, d/2, d/2, "v", 1.2, ([0.95,1.1,1.25][ph])*sz(W), p0+k*Math.PI*0.95, "#e8505c"); s.mv2.vy=1; s.t2pat="mush"; W.v+=g+d; } W.y=y0+0.45*n+0.9; land(W,g); }};
/* 🌀 빙글 막대 — 판 위 낮은 막대 · 꼬기 = 머리 높이 막대가 반대로 (걸으면 지나감 · 뛰면 닿음) */
E.spinner = {len:()=>4.6+0.2, make(W, ph){ const y=W.y, v0=W.v, L=3.6; walk(W, v0, v0+L, y, 1.4, {pat:"warn"}); const c=W.F.P(v0+L/2, 0), sp=(ph?1.9:1.4)*sz(W), dir=W.R()<0.5?1:-1;   /* (v769) 2.2/1.5 → 1.9/1.4 */
  spinBar(c, y, 1.5, 0.3, 0.56, dir*sp*(ph===2?0.82:1), 0xff3b30); if(ph===2) spinBar(c, y, 1.5, 1.3, 1.55, -dir*sp*0.55, 0x9b6bff, true, 0.75); walk(W, v0+L, v0+L+1.0, y, 0.8); W.v=v0+L+1.0; }};   /* 꼬기: 높은 막대는 천천히 (걸어서 지나갈 틈) */   /* 막대 끝은 발판 안 0.3m · 다음 판까지 1m = 기다리는 자리 (막대 둘 사이 0.9m 안전) */
/* 🔨 사탕 공 셋 — 큰 공 세 개가 엇갈려 흔들림 · 공 사이 멈춤 자리에서 기다렸다 하나씩 */
E.pend = {len:()=>6.4, make(W, ph){ const y=W.y, v0=W.v, wd=[1.0,0.8,0.6][ph], p0=W.R()*6.28; walk(W, v0, v0+6.4, y, wd, {pat:"warn"}); for(let k=0;k<3;k++) pend(W, v0+1.0+k*2.2, y, [1.5,1.8,2.1][ph]*sz(W), 0.6, p0+k*1.35, 0.62); W.v=v0+6.4; }};
/* 🍪 갓 구운 쿠키 — 쿠키가 앞에서부터 「통 통 통」 차례로 나왔다가 바스락 부서짐 → 첫 쿠키가 나올 때 출발해서 멈추지 말고 따라가기 (왼쪽 오른쪽 지그재그) */
E.crumble = {len:(z,ph)=>(ph?4:3)*(1.15+0.95)+1.15+0.8, make(W, ph){ const n=ph?4:3, dl=0.82, on=[1.5,1.35,1.25][ph], per=n*dl+1.5, S=W.R()*per; for(let k=0;k<n;k++){ const w=(k%2?-1:1)*[0.45,0.7,0.9][ph], v=W.v+1.15, s=rt(BX(W, v, v+0.95, w-0.52, w+0.52, W.y-0.3, W.y, "solid", "#e0a060"), "hurry"); tDecal(s,"crack",1.2); cyc(s,"cookie",per,on,0.45,-(S+k*dl)); W.v+=1.15+0.95; } land(W,1.15); }};
/* ➡️ 미는 길 — 옆으로 밀림 · 꼬기 = 머리 위 빨간 막대(뛰면 닿음) + 뒤로도 · (v755) 폭 1.2m · 힘 1.6배 = 반대로 버텨야 지나감 */
E.conveyor = {len:()=>3.9, make(W, ph){ const y=W.y, v0=W.v, L=3.6, s=rt(BX(W, v0, v0+L, -0.6, 0.6, y-0.3, y, "conv", "#6b7280"), "conv"), pw=(W.R()<0.5?1:-1)*(ph?1.4:1.0)*1.6*sz(W), back=ph===2?1.4:0;
  s.push=[W.F.n[0]*pw-W.F.d[0]*back, W.F.n[1]*pw-W.F.d[1]*back]; if(ph) s.cvr={per:2.6, ph:W.R()*2.6, b:s.push.slice()};   /* (v769) 해 보기부터 = 1.3초마다 미는 쪽이 바뀜 (화살표를 보고 반대로) */
  const sh=new THREE.Shape(); sh.moveTo(0,0.24); sh.lineTo(0.22,-0.1); sh.lineTo(0.07,-0.1); sh.lineTo(0.07,-0.26); sh.lineTo(-0.07,-0.26); sh.lineTo(-0.07,-0.1); sh.lineTo(-0.22,-0.1); sh.lineTo(0,0.24); const ag=new THREE.ShapeGeometry(sh), am=new THREE.MeshBasicMaterial({color:0xffd23f});
  for(let k=0;k<2;k++){ const a=new THREE.Mesh(ag, am), c=W.F.P(v0+0.9+k*1.8,0); a.rotation.x=-Math.PI/2; a.rotation.z=Math.atan2(-W.F.n[0]*Math.sign(pw),-W.F.n[1]*Math.sign(pw)); a.position.set(c[0], y+0.012, c[1]); addG(a); s.arrows=(s.arrows||[]).concat(a); }
  if(ph===2){ [0.9,2.7].forEach(u=>{ const b=BX(W, v0+u-0.08, v0+u+0.08, -0.95, 0.95, y+1.28, y+1.5, "kill"); b.noJump=1; }); s.t2noJ=1; }
  W.v=v0+L; walk(W, W.v, W.v+0.3, y, 0.7); W.v+=0.3; }};
/* ✨ 반짝 찾기 — 세 젤리 중 진짜 하나 · 2.6초마다 진짜만 반짝! → 기다렸다 보고 밟기 (가짜 = 쏙 → 그물)
   (v770) 사용자 「11층 그냥 점프하면 되는 거구나」 = 맞는 말: ① 첫 칸은 젤리 줄(1.2m)을 통째로 뛰어넘어졌고 ② 떨어져도 진짜 자리가 그대로 · 깨진 가짜는 없어진 채라 아무거나 찍으면 됐음
     → ① 줄 앞뒤 틈 1.4m (한 줄 = 3.8m · 점프는 3.6m) ② 다시 서면 젤리가 다 돌아오고 진짜 자리가 바뀜 (jelMix) ③ 가짜는 가장자리를 밟아도 쏙 */
const JG=1.4, JD=1.0, JW=0.92;
E.tiptoe = {len:(z,ph)=>(ph+1)*(JG+JD)+JG+0.8, make(W, ph){ const y=W.y, rows=ph+1, tm=mc("#bfe9ff",{emissiveIntensity:.15}), v0=W.v; let v=W.v;
  for(let r=0;r<rows;r++){ const ok=Math.floor(W.R()*3); v+=JG; const J={c:[], ok, per:2.6, ph:2.6-0.7*r, /* 앞줄 → 뒷줄 차례로 반짝 */ f:B.f, y, v0:v, v1:v+JD, F:W.F}; for(let k=0;k<3;k++){ const w=(k-1)*JW, s=BX(W, v, v+JD, w-JW/2+0.04, w+JW/2-0.04, y-0.3, y, "solid", "#bfe9ff", k===ok?null:{fake:1, noWalk:1}); s.mesh.material=tm; tDecal(s,"quest",1.0); s.spk={J, k:0}; J.c.push(s); (B.spk=B.spk||[]).push(s); if(k===ok) J.n=(rt(s,"go"), B.route && B.route[B.route.length-1]); } (B.jel=B.jel||[]).push(J); v+=JD; }
  net(W, v0, v, y, "lane", "tiptoe"); W.v=v; land(W,JG,0.8); }};
/* 젤리 다시 채우고 진짜 자리 바꾸기 — 전부 다시 섰을 때(떨어짐 · 그물)만. 서 있는 동안에는 안 바뀜 */
function jelMix(T){ (T.jel||[]).forEach(J=>{ J.ok=(J.ok+1+(!TW.bot && Math.random()<.5 ? 1 : 0))%3; J.c.forEach((s,k)=>{ const r=k===J.ok; s.fake=r?0:1; s.noWalk=r?0:1; s.on=true; s.mesh.visible=true; s.spk.k=0; if(r && J.n){ if(J.n.s){ s.rti=J.n.s.rti; J.n.s.rti=null; J.n.s.onRt=0; } J.n.s=s; s.onRt=1; } }); }); }
/* 🧊 떠다니는 얼음 — 용암 위 얼음배가 옆으로 떠다님(미끄러움) · 가까이 올 때 뛰어 타고, 가운데로 오면 내림 */
E.ice = {len:(z,ph)=>(ph?2:1)*(1.95+1.8)+1.95+0.8, make(W, ph){ const n=ph?2:1, g=1.95, y=W.y, amp=[1.9,2.2,2.5][ph], p0=W.R()*6.28; BX(W, W.v+0.05, W.v+(n*(g+1.8)+g)-0.05, -amp-1.0, amp+1.0, y-1.0, y-0.75, "kill");
  for(let k=0;k<n;k++){ const s=mv(W, W.v+g+0.9, 0, y, 0.9, 1.0, "w", amp, [0.8,0.85,1.0][ph], p0+k*1.3, COL.ice); s.kind="ice"; s.slip=[6,5,4.2][ph]; s.t2pat="floe"; W.v+=g+1.8; } land(W,g); }};
/* 🔴 빛 커튼 — 배우기 = 앞뒤로 오는 낮은 빛(점프) · 해 보기부터 = 바닥부터 천장까지 빛 커튼이 켜졌다 꺼졌다 (빨간불이면 멈춤) */
E.laser = {len:(z,ph)=>[4.8,4.4,6.2][ph], make(W, ph){ const y=W.y, v0=W.v, L=[4.6,4.4,6.2][ph]; walk(W, v0, v0+L, y, 1.1, {pat:"metal"});
  if(!ph) laser(W, v0+L/2, 1.2, 0.8*sz(W), W.R()*6.28, y+0.08, y+0.36); else { const S=W.R()*2.6; for(let k=0;k<ph+1;k++) curtain(W, v0+1.1+k*(ph===2?2.0:2.2), y, 2.6, 1.25, 0.35, -(S+k*1.35)); } W.v=v0+L; }};
/* 🕐 시계 막대 — 배우기·해 보기 = 지름 3.2m 낮은 바늘 · 꼬기 = 지름 5.2m · 바늘 높이 1m · 두께 0.4m */
E.sweep = {len:(z,ph)=>ph===2?6.8:5.0, make(W, ph){ const big=ph===2, r=big?2.6:1.6, y=W.y, v0=W.v, c=W.F.P(v0+0.8+r, 0);
  walk(W, v0, v0+0.8, y, 0.8); clock(c, y, r, (W.R()<0.5?1:-1)*(big?1.7:ph?1.9:1.3)*sz(W), big); W.v=v0+0.8+2*r; walk(W, W.v, W.v+0.8, y, 0.8); W.v+=0.8; }};   /* 바늘 끝 밖 = 기다리는 자리 */
/* 🔥 달아오르는 바닥 — 줄마다 파랑(시원) → 주황(곧!) → 빨강(뜨거워) 물결 · 앞줄이 식으면 한 줄씩 */
/* (v770) 첫 칸 3장(3.15m)은 통째로 뛰어넘어졌음 → 4장(4.2m) */
E.brick = {len:(z,ph)=>[4,4,5][ph]*1.05+0.8, make(W, ph){ const y=W.y, n=[4,4,5][ph], S=W.R()*3.2; for(let i=0;i<n;i++){ const s=rt(BX(W, W.v+i*1.05+0.02, W.v+(i+1)*1.05-0.02, -1.1, 1.1, y-0.35, y, "solid", "#8fd0fb"), "hot"); tDecal(s,"hot",1); cyc(s,"hot",3.2,[2.0,1.85,1.75][ph],0.45,-(S+i*0.62)); } W.v+=n*1.05; walk(W, W.v, W.v+0.8, y, 0.8); W.v+=0.8; }};
/* 🧗 벽 점프 — 마주 보는 두 벽 */
E.wall = {len:()=>3.6, make(W, ph){ const y=W.y, v0=W.v, top=[2.25,2.6,3.0][ph]; walk(W, v0, v0+2.6, y, 0.9);
  const A=BX(W, v0+1.15, v0+1.42, -1.0, 1.0, y+1.35, y+top+0.7, "wall", "#e8e4ff", {noWalk:1}); const Bw=BX(W, v0+2.6, v0+3.6, -1.0, 1.0, y-0.35, y+top, "wall", COL.walk, {wallTop:1}); tDecal(A,"holds",1.0); rt(Bw, "wall", {A});
  W.v=v0+3.6; W.y=y+top; }};
/* 🏮 등불 길 — 진짜로 안 보이는 발판 · 등불이 3.4초마다 번쩍할 때만 0.9초 보임 → 자리를 외워서 뛰기 (밟고 있는 판은 보임) */
E.ghost = {len:(z,ph,n)=>(n||[2,3,4][ph])*(GLF(z,0.62)+0.95)+GLF(z,0.62)+0.8, make(W, ph, nn){ const n=nn||[2,3,4][ph], g=GZ(W,0.62), L=[]; for(let k=0;k<n;k++){ const w=(W.R()<0.5?-1:1)*[0.85,0.92,1.0][ph], s=rt(BX(W, W.v+g, W.v+g+0.95, w-0.55, w+0.55, W.y-0.3, W.y, "solid", "#ffe9b0")); s.t2inv=1; s.mesh.material=new THREE.MeshStandardMaterial({color:0xffe9b0, transparent:true, opacity:0, roughness:.4, emissive:0xffb84d, emissiveIntensity:.5}); tDecal(s,"lamp",1); if(s.decal){ s.mesh.remove(s.decal); s.decal=null; } L.push(s); W.v+=g+0.95; } const q=W.F.P(W.v-(n*(g+0.95))-0.35, -1.0); (B.lamps=B.lamps||[]).push({L, per:3.4, on:0.9, ph:W.R()*3.4, x:q[0], y:W.y, z:q[1], fl:B.f}); land(W,g); }};
/* 🕐🕐🕐 세 바늘 — 꼬기 = 셋 중 하나만 1m 두꺼운 바늘 (얇은 판으로 건너요) */
E.sweep3 = {len:()=>5.4, make(W, ph){ const y=W.y, v0=W.v, sp=(ph?1.3:1.05)*sz(W), dir=W.R()<0.5?1:-1, A=W.F.P(v0+1.9,0), Bp=W.F.P(v0+3.6,-1.0), Cp=W.F.P(v0+3.6,1.0), thick=ph===2 ? Math.floor(W.R()*3) : -1;
  walk(W, v0, v0+0.6, y, 0.8); const pl=[]; [[A,1.3],[Bp,1.1],[Cp,1.1]].forEach(([c,r],k)=>{ clock(c, y, r, (k?(k===1?1:-1):-1)*dir*sp*(k?1:1.1), k===thick, true); pl.push(TW.S[TW.S.length-2]); }); rt(pl[0], "clock"); rt(pl[thick===1?2:1], "clock"); W.v=v0+4.8; walk(W, W.v, W.v+0.6, y, 0.8); W.v+=0.6; }};
/* 🚪 번갈아 열리는 문 — 문 셋이 차례로 하나씩만 열림(초록 등) · 노란 등 = 곧 열림 → 그 앞에 가서 기다리기 */
E.door = {len:(z,ph)=>0.9+(ph===2?5.2:3.3), make(W, ph){ W.v+=0.9; const y=W.y, v0=W.v, rows=ph===2?2:1, LL=ph===2?5.2:3.3; walk(W, v0, v0+LL, y, 1.3, {pat:"carpet", act:"door"}); const Wd=[[-1.3,-0.44],[-0.43,0.43],[0.44,1.3]];
  for(let r=0;r<rows;r++){ const u=v0+2.4+r*1.9, od=[0,1,2].sort(()=>W.R()-0.5), S=W.R()*3.6, op=[1.3,1.1,1.0][ph]; Wd.forEach(([w0,w1],j)=>{ const s=BX(W, u-0.12, u+0.12, w0+0.02, w1-0.02, y, y+2.2, "door", null); s.mesh.material=mc(["#ffd23f","#6ec3ff","#ff7aa8"][j],{emissiveIntensity:.18}); cyc(s,"door",3.6,op,0.25,-(S+od.indexOf(j)*1.2)); s.dr={r,u}; }); } W.v=v0+LL; }};
/* 🎲 두 함정 섞기 (4구역) — 투명 발판 다음 시계 */
E.mix = {len:(z,ph)=>E.ghost.len(z,0,ph?2:1)+E.sweep.len(z,Math.min(1,ph)), make(W, ph){ E.ghost.make(W, 0, ph?2:1); E.sweep.make(W, Math.min(1,ph)); }};
/* 👻 잠꾸러기 유령 — 눈 감고 자면(zZ) 밟을 수 있고 · 눈을 뜨면 스르륵 사라짐 · 다음 유령은 조금 뒤에 잠듦 */
E.fade = {len:(z,ph)=>z ? [2,3,4][ph]*(GLF(z,[0.6,0.66,0.72][ph])+1.05)+GLF(z,[0.6,0.66,0.72][ph])+0.8 : (ph?2:1)*(1.4+1.05)+1.4+0.8, make(W, ph){ const n=W.z?[2,3,4][ph]:ph?2:1, g=W.z?GZ(W,[0.6,0.66,0.72][ph]):1.4, S=W.R()*3.4; for(let k=0;k<n;k++){ const w=(k%2?0.3:-0.3), s=rt(BX(W, W.v+g, W.v+g+1.05, w-0.55, w+0.55, W.y-0.3, W.y, "solid", "#d9d2ff")); s.mesh.material=new THREE.MeshStandardMaterial({color:0xffffff, transparent:true, opacity:.96, roughness:.6}); tDecal(s,"ghost",1); if(s.decal){ s.mesh.remove(s.decal); s.decal=null; } cyc(s,"ghost",3.4,[2.1,2.0,1.9][ph],0.5,-(S+k*1.3)); W.v+=g+1.05; } land(W,g); }};
/* 🎠 빙글 원판 — 출구는 하나 (옆으로 비스듬히 2.4m) · 원판이 태워서 돌다가 출구 쪽 끝에 왔을 때 뛰기 */
E.turn = {len:(z,ph)=>0.3+1.45+Math.cos((ph===2?55:35)*Math.PI/180)*(1.45+2.9)+1.3, make(W, ph){ const y=W.y, v0=W.v, rr=1.45, vc=v0+0.3+rr, c=W.F.P(vc, 0), w=(W.R()<0.5?1:-1)*(ph?1.1:0.7)*sz(W), side=W.R()<0.5?1:-1, ang=(ph===2?55:35)*Math.PI/180;
  const s=twBox([c[0]-rr,y-0.42,c[1]-rr],[c[0]+rr,y,c[1]+rr],"solid","#ffffff",{rot:{c, w}}); tagS(s); s.mesh.geometry=new THREE.CylinderGeometry(rr*1.06, rr*1.06, 0.42, 32); s.mesh.material=mc(B.zc,{emissiveIntensity:.18}); s.t2disc=1;
  const st=new THREE.Mesh(new THREE.BoxGeometry(rr*2, 0.03, 0.18), new THREE.MeshBasicMaterial({color:0xffffff})); st.position.y=0.22; s.mesh.add(st); const st2=st.clone(); st2.rotation.y=Math.PI/2; s.mesh.add(st2); rt(s, "disc");
  /* 출구 판 (원판 끝에서 2.4m) → 옆에서 길로 돌아오는 다리 */ const R0=rr+2.4+0.5, ev=vc+Math.cos(ang)*R0, ew=side*Math.sin(ang)*R0;
  walk(W, ev-0.5, ev+0.5, y, 0.5, {c:ew, act:"go"}); const w0=Math.min(0, ew), w1=Math.max(0, ew), wb=BX(W, ev+0.5, ev+1.3, w0-0.5, w1+0.5, y-0.35, y, "solid", COL.walk); tDecal(wb,"grass",1.0); rt(wb);
  W.v=ev+1.3; }};
/* ── 움직이는 것 도우미 ── */
/* mv2: 직접 움직이는 발판 (ax "w" = 옆 · "v" = 앞뒤) — TW2.step 이 움직이고 태워 줌 */
function mv(W, vc, wc, y, hv, hw, ax, amp, sp, ph, col){ const s=BX(W, vc-hv, vc+hv, wc-hw, wc+hw, y-0.3, y, "solid", col||"#ffb84d"); tDecal(s,"arrows",1.6); rt(s, "mover");
  const c=W.F.P(vc, wc), dir=ax==="v" ? W.F.d : W.F.n; s.mv2={c, y, ax:[dir[0],dir[1]], amp, sp, ph, hx:(s.max.x-s.min.x)/2, hz:(s.max.z-s.min.z)/2}; s.dx=s.dz=0; return s; }
function spinBar(c, y, len, y0, y1, sp, col, high, r0){ const bar=new THREE.Group(); bar.position.set(c[0],y,c[1]); addG(bar);
  const bm=new THREE.MeshStandardMaterial({color:col, emissive:col, emissiveIntensity:.5});
  if(!high){ const hub=new THREE.Mesh(cyl(0.25,0.3,0.6,12), M(0x8a8f99)); hub.position.y=0.3; bar.add(hub); }
  if(r0){ [-1,1].forEach(sg=>{ const b=new THREE.Mesh(rbox(len-r0,y1-y0,0.18,0.06), bm); b.position.set(sg*(r0+len)/2,(y0+y1)/2,0); bar.add(b); const k=new THREE.Mesh(sph(0.13), bm); k.position.set(sg*r0,(y0+y1)/2,0); bar.add(k); }); }   /* 가운데가 빈 막대 (가운데에서는 뛰어도 안 닿음) */
  else { const b=new THREE.Mesh(rbox(len*2,y1-y0,0.18,0.06), bm); b.position.y=(y0+y1)/2; bar.add(b); }
  const s={kind:"spin", mesh:bar, c, y0:y+y0, y1:y+y1, len, sp, r0:r0||0, on:true, min:new THREE.Vector3(), max:new THREE.Vector3()}; TW.S.push(tagS(s)); return s; }
/* 🪵 굴러오는 통나무 (레이저처럼 자리로 판정 · 맞으면 튕김) */
function logRoll(W, v0, v1, y, per, tr, ph, hw){ const g=new THREE.Group(), m=new THREE.Mesh(cyl(0.24,0.24,hw*2,12), M(0x9a6236)); if(Math.abs(W.F.d[0])>.5) m.rotation.x=Math.PI/2; else { m.rotation.order='ZYX'; m.rotation.z=Math.PI/2; } g.add(m); addG(g); const s={kind:"laser", mesh:g, F:W.F, u:v0, amp:0, sp:0, ph:0, y0:y, y1:y+0.42, roll:{v0, v1, per, tr, ph}, hw, on:true, min:new THREE.Vector3(), max:new THREE.Vector3()}; TW.S.push(tagS(s)); return s; }
/* 🔴 빛 커튼 — cy 의 「괜찮음」 = 꺼짐(지나갈 수 있음) */
function curtain(W, v, y, per, on, wn, ph){ const a=W.F.P(v-0.05,-1.15), b=W.F.P(v+0.05,1.15), m=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(a[0]-b[0]),2.4,Math.abs(a[1]-b[1])), new THREE.MeshBasicMaterial({color:0xff2a3d, transparent:true, opacity:.75, depthWrite:false})); m.position.set((a[0]+b[0])/2,y+1.25,(a[1]+b[1])/2); addG(m);
  const s=cyc({kind:"t2curt", mesh:m, F:W.F, u:v, y, on:true, min:new THREE.Vector3(Math.min(a[0],b[0]),y,Math.min(a[1],b[1])), max:new THREE.Vector3(Math.max(a[0],b[0]),y+2.45,Math.max(a[1],b[1]))},"curt",per,on,wn,ph); TW.S.push(tagS(s)); [-1,1].forEach(sg=>{ const q=W.F.P(v, sg*1.25), post=new THREE.Mesh(cyl(0.08,0.1,2.6,8), M(0x54619c)); post.position.set(q[0], y+1.3, q[1]); addG(post); post2("curt", post, W.z, 2.6); (s.posts=s.posts||[]).push(post); }); return s; }
function pend(W, v, y, sp, rad, ph, amp0){ const c=W.F.P(v,0), L=2.9, py=y+3.4, G=new THREE.Group(); G.position.set(c[0], py, c[1]); addG(G);
  const arm=new THREE.Group(); G.add(arm); const rod=new THREE.Mesh(cyl(0.03,0.03,L,6), M(0x8a8f99)); rod.position.y=-L/2; arm.add(rod); const ball=new THREE.Mesh(sph(rad), M(0xff9a3d,{roughness:.4})); ball.position.y=-L; arm.add(ball);
  const band=new THREE.Mesh(cyl(rad*1.02,rad*1.02,0.12,16), M(0xffffff)); band.position.y=-L; arm.add(band);
  const a=W.F.P(v,-2.1), b=W.F.P(v,2.1), beam=new THREE.Mesh(new THREE.BoxGeometry(Math.abs(a[0]-b[0])+0.12, 0.12, Math.abs(a[1]-b[1])+0.12), M(0x8a5a34)); beam.position.set((a[0]+b[0])/2, py+0.05, (a[1]+b[1])/2); addG(beam); post2("pend0", beam, W.z, 0);
  [-1,1].forEach(sg=>{ const q=W.F.P(v, sg*2.1), post=new THREE.Mesh(cyl(0.06,0.06,3.5,6), M(0x8a5a34)); post.position.set(q[0], y+1.7, q[1]); addG(post); post2("pend", post, W.z, 3.5); });
  const s={kind:"pend", F:W.F, u:v, G, arm, bm:beam, L, rad, py, fy:y, amp:amp0||1.0, sp, ph, on:true, hitT:0, min:new THREE.Vector3(), max:new THREE.Vector3()}; TW.S.push(tagS(s)); return s; }
function laser(W, v, amp, sp, ph, y0, y1){ const m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1), new THREE.MeshStandardMaterial({color:0xff2a3d, emissive:0xff0a1a, emissiveIntensity:1.1, transparent:true, opacity:.9})); addG(m);
  const s={kind:"laser", mesh:m, F:W.F, u:v, amp, sp, ph, y0, y1, on:true, min:new THREE.Vector3(), max:new THREE.Vector3()}; TW.S.push(tagS(s)); twLaserPos(s, 0);
  [-1,1].forEach(sg=>{ const q=W.F.P(v, sg*1.25), post=new THREE.Mesh(cyl(0.07,0.07,y1-W.y+0.3,6), M(0x636a79)); post.position.set(q[0], (W.y+y1)/2, q[1]); addG(post); post2("laser", post, W.z, y1-W.y+0.3); }); return s; }
/* 둥근 시계 (판 + 바늘) — big = 높이 1m · 두께 0.4m 바늘 */
function clock(c, y, r, sp, big, noPlate){ const s0=twRound(c, y-0.35, y, r); tagS(s0); if(!noPlate) rt(s0, "clock"); s0.mesh.material=[mc("#ffd9a0"), new THREE.MeshStandardMaterial({map:twClockMake(), roughness:.6}), mc("#ffd9a0")];
  const bar=new THREE.Group(); bar.position.set(c[0],y,c[1]); addG(bar); const L=r*0.98, hh=big?1.0:0.2, th=big?0.4:0.2;
  const hub=new THREE.Mesh(cyl(0.2,0.24,big?1.1:0.5,14), M(0xffd23f,{metalness:.3})); hub.position.y=(big?1.1:0.5)/2; bar.add(hub);
  const hand=new THREE.Mesh(rbox(L,hh,th,0.06), new THREE.MeshStandardMaterial({color:0xff4f6d, emissive:0xa01030, emissiveIntensity:.35})); hand.position.set(L/2, 0.2+hh/2, 0); bar.add(hand);
  const tip=new THREE.Mesh(new THREE.ConeGeometry(Math.max(0.17,th*0.6),0.32,4), M(0xff4f6d)); tip.position.set(L+0.08, 0.2+hh/2, 0); tip.rotation.z=-Math.PI/2; bar.add(tip);
  const s={kind:"sweep", mesh:bar, c, y0:y+0.2, y1:y+0.2+hh, len:L+0.15, len2:0, sp, th:th/2, on:true, hitT:0, min:new THREE.Vector3(), max:new THREE.Vector3()}; TW.S.push(tagS(s)); return s; }
/* 빙글 원판 널빤지 — 원판과 같이 돎 (작은 판 3개를 돌려 가며) */
function plank(disc, c, y, rr, len, w){ const segs=[]; for(let k=0;k<3;k++){ const s=twBox([c[0],y-0.25,c[1]],[c[0]+0.4,y,c[1]+0.4],"solid","#ffffff"); tagS(s); s.mesh.material=mc(COL.spring); s.pl={c, r:rr+0.2+k*0.4+0.2, disc}; s.dx=s.dz=0; segs.push(s); }
  disc.planks=segs; }

/* ══════ (v771) 새 기믹 다섯 — 사용자 12-28 「새기믹도 짜봐 이참에 그리고 참신했으면좋겠어」
   지금까지 = 거의 다 「보고 → 기다리고 → 뛰기」. 새 것은 아이가 하는 동작 자체가 다름:
   🔄 flip 거꾸로 생각하기 · 🎪 cannon 날아가기 · 🐧 penguin 따라가기 · 🌺 mugung 멈추기 · 👥 echo 나랑 협동
   · 아직 구역 모음(ZN.pool)에 안 넣음 — TW2.force 로만 지어짐 (사용자가 고른 뒤 넣기)
   · 물건마다 tick(dt,Tc,p,v,on) = 한 걸음 · draw(dt,Tc) = 한 장면 · reset() = 다시 설 때 · 걸리면 그 기믹 처음으로 (방울 안 씀) ══════ */
const nwAdd = (W, o) => { o.fl=B.f; o.F=W.F; if(o.y==null) o.y=W.y; (B.nw=B.nw||[]).push(o); return o; };
const uvOf = (F, p) => [(p.x-F.cx)*F.d[0]+(p.z-F.cz)*F.d[1], (p.x-F.cx)*F.n[0]+(p.z-F.cz)*F.n[1]];
const nwSp = (W, v, y) => { const q=W.F.P(v,0); return {x:q[0], y:y==null?W.y:y, z:q[1], f:W.F.f}; };
const noArt = m => { m.userData.art=1; m.castShadow=false; return m; };
const nwM = (geo, mat, x, y, z, par) => { const m=noArt(new THREE.Mesh(geo, mat)); m.position.set(x,y,z); (par||towerG).add(m); if(!par) m.userData.fl=B.f; return m; };
const ryOf = F => Math.atan2(F.d[0], F.d[1]);   /* 가는 쪽(d)을 보는 방향 */
const edgeOf = s => { const g=new THREE.EdgesGeometry(new THREE.BoxGeometry(s.max.x-s.min.x-.02, s.max.y-s.min.y-.02, s.max.z-s.min.z-.02)), l=new THREE.LineSegments(g, new THREE.LineBasicMaterial({color:0xffffff, transparent:true, opacity:.95})); l.raycast=()=>{}; s.mesh.add(l); return l; };
let nwT = {};
/* (v773) 색만 다른 안 움직이는 조각들을 한 덩어리로 (그리기 횟수 줄이기 — 공장 구역 300 → 절반) · list 없으면 그 묶음 바로 아래의 mc() 색 조각만 */
const FUM=()=>nwT.fum||(nwT.fum=new THREE.MeshStandardMaterial({vertexColors:true, roughness:.55}));
const fuse = (par, list, mat) => { list=list||par.children.filter(m=>m.isMesh && !m.children.length && m.material && m.material.userData && m.material.userData.mc); if(list.length<2) return null; const L=list.map(m=>{ m.updateMatrix(); const g=m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone(); g.applyMatrix4(m.matrix); return [g, m.material.color]; }); let n=0; L.forEach(q=>{ n+=q[0].attributes.position.count; }); const P=new Float32Array(n*3), N=new Float32Array(n*3), C=new Float32Array(n*3); let o=0; L.forEach(([g,c])=>{ const k=g.attributes.position.count; P.set(g.attributes.position.array,o*3); N.set(g.attributes.normal.array,o*3); for(let i=0;i<k;i++){ C[(o+i)*3]=c.r; C[(o+i)*3+1]=c.g; C[(o+i)*3+2]=c.b; } o+=k; g.dispose(); });
  const G=new THREE.BufferGeometry(); G.setAttribute("position",new THREE.BufferAttribute(P,3)); G.setAttribute("normal",new THREE.BufferAttribute(N,3)); G.setAttribute("color",new THREE.BufferAttribute(C,3)); G.computeBoundingSphere(); list.forEach(m=>par.remove(m)); const m=noArt(new THREE.Mesh(G, mat||FUM())); par.add(m); return m; };
/* 바닥 색판 — 틈(gp 에서 gw 만큼)은 비움: 구멍 위까지 덮으면 바닥인 줄 알고 밟음 */
const tint = (F, y, v0, a, b, gp, gw, wd, mat, ord) => { let p=a; const out=[]; gp.map(q=>v0+q).concat([b]).forEach((e,i)=>{ const q=Math.min(e,b); if(q>p+.05){ const c=F.P((p+q)/2,0), m=nwM(new THREE.PlaneGeometry(wd, q-p), mat, c[0], y, c[1]); m.rotation.x=-Math.PI/2; m.rotation.z=Math.abs(F.d[0])>.5?Math.PI/2:0; m.renderOrder=ord; out.push(m); } p=e+gw; }); return out; };

/* 🔄 뒤집기 발판 — 내가 점프할 때마다 빨강 ↔ 파랑이 뒤집힘 → 지금 「비어 있는」 판으로 뛰어야 밟힘 (지금 있는 판으로 뛰면 공중에서 사라짐)
   꼬기 = 가운데 하얀 쉬는 판 + 두 판이 같은 색인 줄 (제자리 점프로 먼저 뒤집기) */
const FG = 1.5, FD = 1.0;
E.flip = {len:(z,ph)=>[2,3,3][ph]*(FG+FD)+(ph===2?FG+0.9:0)+FG+0.8, make(W, ph){ const y=W.y, v0=W.v, G={k:"flip", on:"r", r:[], b:[], t:0, sp:nwSp(W, v0-0.4)};
  const face=k=>nwT["f"+k]||(nwT["f"+k]=canvasTex(128,128,(g)=>{ g.fillStyle=k==="r"?"#ff4f68":"#3f86ff"; g.fillRect(0,0,128,128); g.strokeStyle="#fff"; g.lineWidth=9; g.strokeRect(9,9,110,110); g.fillStyle="#fff"; g.beginPath(); if(k==="r") g.arc(64,64,26,0,7); else { g.moveTo(64,32); g.lineTo(96,90); g.lineTo(32,90); g.closePath(); } g.fill(); }));
  const row=(cs)=>{ W.v+=FG; cs.forEach((k,j)=>{ const w=j?0.62:-0.62, s=BX(W, W.v, W.v+FD, w-0.52, w+0.52, y-0.3, y, "solid", "#ffffff"); noArt(s.mesh); s.t2fp=k; const cm=new THREE.MeshStandardMaterial({color:k==="r"?0xe8203f:0x1f5fe8, transparent:true, roughness:.5, emissive:k==="r"?0xa00020:0x0a34b0, emissiveIntensity:.45}), tm=new THREE.MeshBasicMaterial({map:face(k), transparent:true}); s.mesh.material=cm; const tq=nwM(new THREE.PlaneGeometry(0.94,0.9), tm, 0,0.156,0, s.mesh); tq.rotation.x=-Math.PI/2; tq.rotation.z=Math.atan2(-W.F.d[0],-W.F.d[1]); s.fm=[cm,tm]; s.eg=edgeOf(s); s.eg.material.color.setHex(k==="r"?0xff2f50:0x2f6cff); rt(s,"flip"); G[k].push(s); }); W.v+=FD; };
  const two=()=>W.R()<0.5?["r","b"]:["b","r"]; for(let i=0;i<(ph===1?3:2);i++) row(two()); if(ph===2){ walk(W, W.v+FG, W.v+FG+0.9, y, 0.75); W.v+=FG+0.9; row(["b","b"]); }
  G.v0=v0-1.0; G.v1=W.v+0.3; G.ve=W.v+FG+0.2; net(W, v0, W.v+FG, y, G.sp, "flip"); land(W, FG);
  G.set=q=>{ G.on=q; ["r","b"].forEach(k=>G[k].forEach(s=>{ const o=G.on===k; s.on=o; s.fm.forEach(m=>{ m.opacity=o?1:.13; m.depthWrite=o; }); s.eg.visible=!o; })); G.t=1; };
  G.set("r"); G.reset=()=>G.set("r");
  G.tick=(dt,Tc,p,v,on)=>{ const was=G.was; G.was=on; if(was && !on && v.y>4){ const [a,w]=uvOf(G.F,p); if(a>G.v0 && a<G.v1 && Math.abs(w)<2.4 && Math.abs(p.y-y)<1){ G.set(G.on==="r"?"b":"r"); if(!TW.bot||TW.nwS){ tone(G.on==="r"?523:698,.13,.09,"square"); fx(p.x,y+.1,p.z,G.on==="r"?0xff4f68:0x3f86ff,6,1.8); } } } };
  G.draw=dt=>{ if(G.t>0){ G.t=Math.max(0,G.t-dt*5); const k=1+Math.sin(G.t*Math.PI)*.12; G.r.concat(G.b).forEach(s=>s.mesh.scale.set(k,1,k)); } };
  nwAdd(W, G); }};

/* 🎪 대포 발사 — 대포에 쏙 들어가면 대포가 좌우로 흔들림 · 점선 끝 고리가 과녁에 올 때 점프 = 발사! (해 보기부터 = 대포에서 대포로) */
const CNR = 4.4, CNV = 9.8;
E.cannon = {len:(z,ph)=>0.9+0.75+CNR*(ph?2:1)+0.7+1.0+1.5, make(W, ph){ const y=W.y, v0=W.v, F=W.F, sp=nwSp(W, v0+0.45), n=ph?2:1; walk(W, v0, v0+0.9, y, 0.8, {col:COL.rest}); let v=v0+1.65, w=0, sg=W.R()<0.5?-1:1;
  const red=mc("#ff4f68",{roughness:.4}), gold=mc("#ffc933",{metalness:.3, roughness:.35}), dark=mc("#3a2f55",{roughness:.6}), L=[]; let prev=null;
  for(let i=0;i<n;i++){ const c=F.P(v,w), base=BX(W, v-0.5, v+0.5, w-0.5, w+0.5, y-0.35, y, "solid", COL.mint); rt(base,"cannon"); noArt(base.mesh); base.mesh.geometry=cyl(0.62,0.56,0.35,28); base.mesh.material=[mc("#8a4a2c",{roughness:.7}), mc("#b06a3c",{roughness:.7}), mc("#5a2e1c")]; { const c9=nwM(new THREE.TorusGeometry(.61,.045,8,32), gold, 0,.16,0, base.mesh); c9.rotation.x=Math.PI/2; }
    const g=new THREE.Group(); g.position.set(c[0], y, c[1]); addG(g); const ar=new THREE.Group(); ar.position.y=0.42; g.add(ar); const br=new THREE.Group(); br.rotation.x=0.72; ar.add(br);
    nwM(cyl(0.5,0.42,1.0,20), red, 0,0.16,0, br); nwM(cyl(0.56,0.56,0.16,20), gold, 0,0.66,0, br); nwM(cyl(0.45,0.45,0.05,20), dark, 0,0.73,0, br); nwM(cyl(0.53,0.53,0.12,20), gold, 0,-0.12,0, br); nwM(sph(0.42), red, 0,-0.34,0, br);
    [-1,1].forEach(q=>{ const wh=nwM(cyl(0.34,0.34,0.14,18), gold, q*0.58,-0.12,0, ar); wh.rotation.z=Math.PI/2; const h=nwM(cyl(0.12,0.12,0.17,10), red, q*0.59,-0.12,0, ar); h.rotation.z=Math.PI/2; const sk=mc("#a8741c"); for(let k=0;k<6;k++){ const a=k*Math.PI/3, t=nwM(new THREE.BoxGeometry(.03,.2,.05), sk, q*.655,-.12+Math.cos(a)*.21,Math.sin(a)*.21, ar); t.rotation.x=-a; } }); { const wt=mc("#fff3c4"), S5=new THREE.Shape(); for(let k=0;k<10;k++){ const r=k%2?.09:.21, a=-Math.PI/2+k*Math.PI/5; S5[k?"lineTo":"moveTo"](Math.cos(a)*r,-Math.sin(a)*r); } [0,Math.PI].forEach(a=>{ const st=nwM(new THREE.ExtrudeGeometry(S5,{depth:.03,bevelEnabled:false}), wt, Math.sin(a)*.455,.28,Math.cos(a)*.455, br); st.rotation.y=a; st.rotation.x=.08*(a?-1:1)*0; }); for(let k=0;k<10;k++){ const a=k*Math.PI/5+.15; nwM(sph(.045), wt, Math.cos(a)*.56,.66,Math.sin(a)*.56, br); nwM(sph(.035), wt, Math.cos(a)*.53,-.12,Math.sin(a)*.53, br); } nwM(cyl(.025,.025,.2,6), dark, 0,-.78,0, br); } fuse(br); fuse(ar);
    const G={k:"cannon", c, y, v, w, sp, om:[1.65,1.8,2.1][ph], ph:W.R()*6.28, A:0.62, base, ar, br, i, rc:0}; L.push(G); if(prev) prev.next=G; prev=G;
    const a=sg*(0.24+W.R()*0.2); sg=-sg; if(i===0) { v+=CNR*Math.cos(a); w+=CNR*Math.sin(a); if(n===1){ G.tv=v; G.tw=w; } } else { const a2=-Math.sign(w)*Math.asin(Math.min(.6,(Math.abs(w)+[0,0.55,0.7][ph])/CNR)); v+=CNR*Math.cos(a2); w+=CNR*Math.sin(a2); G.tv=v; G.tw=w; } }
  const G9=L[L.length-1], r=[0.7,0.68,0.6][ph], T9=BX(W, G9.tv-r, G9.tv+r, G9.tw-r, G9.tw+r, y-0.35, y, "solid", "#ffffff"); rt(T9,"bull"); noArt(T9.mesh); T9.mesh.geometry=cyl(r*1.12,r*0.95,0.35,28);
  if(!nwT.bull) nwT.bull=canvasTex(256,256,g=>{ ["#ff4f68","#fff","#ff4f68","#fff","#ffd23f"].forEach((c,k)=>{ g.fillStyle=c; g.beginPath(); g.arc(128,128,[128,102,76,50,26][k],0,7); g.fill(); }); }); T9.mesh.material=[mc("#d83a52"), new THREE.MeshStandardMaterial({map:nwT.bull, roughness:.6}), mc("#d83a52")];
  const vE=v0+0.9+0.75+CNR*n+0.7; net(W, v0+0.9, vE+1.0, y, sp, "cannon", 4.8); G9.ve=vE+1.1; W.v=vE; walk(W, W.v+1.0, W.v+2.5, y, 1.7); W.v+=2.5;   /* (v773) 0.8 → 1.5m: 과녁에서 뛰면 지나쳐 떨어졌음 */
  /* 점선 + 착지 고리 (하나를 돌려 씀) */ const dots=[]; for(let k=0;k<9;k++) dots.push(nwM(sph(0.09), new THREE.MeshBasicMaterial({color:0xff7a1a}), 0,-90,0)); const rg=nwM(new THREE.TorusGeometry(0.45,0.09,8,28), new THREE.MeshBasicMaterial({color:0xffffff}), 0,-90,0); rg.rotation.x=Math.PI/2;
  const IN=0.66, S=(CNR-IN)/((CNV+Math.sqrt(CNV*CNV+2*TG*0.5))/TG); /* 앞으로 IN · 0.5 위에서 나가 바닥에 닿을 때 딱 CNR */
  const dirOf=(G,a)=>[F.d[0]*Math.cos(a)+F.n[0]*Math.sin(a), F.d[1]*Math.cos(a)+F.n[1]*Math.sin(a)];
  L.forEach(G=>{ G.ang=t=>G.A*Math.sin(tcOf(t)*G.om+G.ph); G.good=a=>{ const x=G.v+CNR*Math.cos(a), z=G.w+CNR*Math.sin(a); return G.next ? Math.hypot(x-G.next.v,z-G.next.w)<0.75 : Math.max(Math.abs(x-G9.tv),Math.abs(z-G9.tw))<r; };
    G.reset=()=>{ G.in=false; G.fly=null; G.cd=0; }; G.reset();
    G.tick=(dt,Tc,p,v2,on)=>{ G.cd=Math.max(0,(G.cd||0)-dt); const a=G.ang(Tc); G.a=a;
      if(G.fly){ TW.t2.nwF=.05; G.fly.t+=dt; if((on && G.fly.t>0.1) || G.fly.t>1.6){ G.fly=null; if(on){ v2.x*=.1; v2.z*=.1; } /* 사뿐 — 과녁에서 미끄러져 떨어지지 않게 */ } else { v2.x=G.fly.d[0]*S; v2.z=G.fly.d[1]*S; TW.jcut=false; } return false; }
      if(!G.in && !G.cd && !TW.climb && Math.hypot(p.x-c0(G),p.z-c1(G))<(on?0.42:0.8) && p.y>y-0.35 && p.y<y+1.0 && v2.y<=0.1){ G.in=true; G.inT=0; L.forEach(q=>{ if(q!==G) q.fly=null; }); if(!TW.bot||TW.nwS) tone(300,.12,.12,"triangle"); }
      if(!G.in) return false;
      G.inT+=dt; const d=dirOf(G,a); { const k=G.inT<.16?Math.min(1,dt*22):1, tx=c0(G)+d[0]*IN, tz=c1(G)+d[1]*IN; p.set(p.x+(tx-p.x)*k, p.y+(y+0.42-p.y)*k, p.z+(tz-p.z)*k); } v2.set(0,0,0); TW.onG=false; TW.gnd=null; TW.coy=0; TW.wallT=0; hero.face=Math.atan2(d[0],d[1]); TW.lastGY=null; TW.t2.lastY=y; hero.g.position.copy(p); hero.act="idle"; TW.blob.position.set(p.x, y+0.015, p.z);   /* 여기서 끝나서 몸 그리기도 여기서 */
      if(TW.buf>0 && G.inT>0.15){ TW.buf=0; G.in=false; G.cd=0.7; G.rc=1; p.y=y+0.5; G.fly={d, t:0}; TW.t2.nwF=.05; v2.set(d[0]*S, CNV, d[1]*S); TW.jcut=false; if(!TW.bot||TW.nwS){ tone(110,.3,.25,"sawtooth"); tone(70,.35,.25,"square"); fx(p.x+d[0]*.5,y+1.1,p.z+d[1]*.5,0xffffff,10,2.4); fx(p.x+d[0]*.5,y+1.1,p.z+d[1]*.5,0xffa52e,5,3.2); } return false; }
      return "hold"; };
    G.draw=(dt,Tc)=>{ const a=G.ang(Tc), d=dirOf(G,a); ar_(G).rotation.y=Math.atan2(d[0],d[1]); G.rc=Math.max(0,G.rc-dt*3); if(G.fly) TW.camY=Math.min(TW.camY, y+0.6);   /* 날아가는 동안 카메라가 따라 올라가면 윗길 밑바닥이 화면을 가림 */ G.br.scale.set(1+G.rc*.18,1-G.rc*.22,1+G.rc*.18);
      if(G.in){ const T1=(CNR-IN)/S, ok=G.good(a); dots.forEach((m,k)=>{ const t=(k+1)/10*T1; m.position.set(c0(G)+d[0]*(IN+S*t), y+0.9+CNV*t-TG*t*t/2-0.85*t/T1, c1(G)+d[1]*(IN+S*t)); m.material.color.setHex(ok?0x18c95a:0xff7a1a); }); rg.position.set(c0(G)+d[0]*CNR, y+0.06, c1(G)+d[1]*CNR); rg.material.color.setHex(ok?0x18c95a:0xff7a1a); rg.scale.setScalar(ok?1.25:1); rg.userData.G=G; }
      else if(rg.userData.G===G){ rg.userData.G=null; dots.forEach(m=>{ m.position.y=-90; }); rg.position.y=-90; } };
    nwAdd(W, G); }); }};
const c0=G=>G.c[0], c1=G=>G.c[1], ar_=G=>G.ar;

/* 🐧 펭귄 등불 — 눈보라 길. 등불 든 펭귄의 따뜻한 빛 안에만 있기 (밖에 있으면 몸이 얼음으로 덮임 → 꽁꽁) · 펭귄은 멈췄다 · 되돌아갔다 · 틈을 폴짝 */
const PGF=0.8, PGL=[8.2,9.8,12.0], PGR=[1.5,1.4,1.3], PGS=[[[2.6,1.9],[0,.8],[2.4,1.9],[0,.7],[9,1.9]], [[3.2,2.1],[0,.5],[-1.4,2.0],[0,.5],[9,2.1]], [[4.4,2.4],[0,.4],[1.8,2.4],[0,.35],[-1.4,2.2],[0,.35],[9,2.4]]];
E.penguin = {len:(z,ph)=>PGL[ph]+0.9, make(W, ph){ const y=W.y, v0=W.v, F=W.F, L=PGL[ph], G={k:"penguin", ve:v0+PGL[ph]+0.2, sp:nwSp(W, v0+0.45), v0, L, r:PGR[ph], cold:0}, gp=ph===0?[]:ph===1?[5.6]:[4.0,8.2], gw=1.35;
  walk(W, v0, v0+0.9, y, 0.9, {col:COL.rest}); let a=v0+0.9; gp.forEach(q=>{ walk(W, a, v0+q, y, 1.05, {pat:"t2ice"}); a=v0+q+gw; }); walk(W, a, v0+L, y, 1.05, {pat:"t2ice"}); if(gp.length) net(W, v0+0.9, v0+L, y, G.sp, "penguin"); walk(W, v0+L, v0+L+0.9, y, 0.9, {col:COL.rest}); W.v=v0+L+0.9;
  /* 펭귄 (길 왼쪽에서 걸음 — 아이 몸에 안 가리게) */ const g=new THREE.Group(); g.scale.setScalar(1.3); addG(g); const navy=mc("#27335e",{roughness:.6}), white=mc("#ffffff"), org=mc("#ff9a2e"), scarf=mc("#ff4f68"); const bd=nwM(sph(0.36), navy, 0,0.42,0, g); bd.scale.set(.95,1.15,.88); const bl=nwM(sph(0.3), white, 0,0.38,0.11, g); bl.scale.set(.86,1.08,.8); const hd=new THREE.Group(); hd.position.set(0,0.86,0); g.add(hd);
  nwM(sph(0.25), navy, 0,0,0, hd); const fc=nwM(sph(0.2), white, 0,-0.02,0.08, hd); fc.scale.set(.95,.8,.9); [-1,1].forEach(q=>{ nwM(sph(0.04), mc("#1c1830"), q*0.1,0.03,0.245, hd); const f=nwM(sph(0.1), org, q*0.14,0.04,0.12, g); f.scale.set(1,.4,1.5); const fl=nwM(sph(0.16), navy, q*0.36,0.48,0.02, g); fl.scale.set(.35,1.2,.7); fl.rotation.z=q*.35; }); const bk=nwM(new THREE.ConeGeometry(0.06,0.14,8), org, 0,-0.04,0.32, hd); bk.rotation.x=Math.PI/2; const sc=nwM(new THREE.TorusGeometry(0.2,0.06,8,18), scarf, 0,0.7,0.01, g); sc.rotation.x=Math.PI/2;
  const rod=nwM(cyl(0.025,0.025,1.0,6), mc("#8a5a34"), -0.42,0.72,0.16, g); rod.rotation.x=.18; const lan=new THREE.Group(); lan.position.set(-0.42,1.2,0.3); g.add(lan); nwM(cyl(0.12,0.12,0.24,10), new THREE.MeshBasicMaterial({color:0xfff0a0}), 0,0,0, lan); nwM(cyl(0.16,0.17,0.05,10), mc("#e8384f"), 0,-.14,0, lan); { const rf=nwM(new THREE.ConeGeometry(0.2,0.13,10), mc("#e8384f"), 0,.19,0, lan); const hk=nwM(new THREE.TorusGeometry(0.06,0.018,6,14), mc("#ffc933"), 0,.29,0, lan); for(let k=0;k<4;k++){ const a=k*Math.PI/2+.78; nwM(cyl(0.015,0.015,0.26,5), mc("#8a2a3c"), Math.cos(a)*.125,0,Math.sin(a)*.125, lan); } } if(!nwT.glow) nwT.glow=canvasTex(128,128,q=>{ const r=q.createRadialGradient(64,64,4,64,64,62); r.addColorStop(0,"rgba(255,236,150,.95)"); r.addColorStop(.35,"rgba(255,200,90,.5)"); r.addColorStop(1,"rgba(255,180,60,0)"); q.fillStyle=r; q.fillRect(0,0,128,128); }); const hl=new THREE.Sprite(new THREE.SpriteMaterial({map:nwT.glow, transparent:true, depthWrite:false, fog:false})); hl.scale.set(1.15,1.15,1); hl.raycast=()=>{}; lan.add(hl); fuse(g); fuse(hd);
  /* (v773) 사용자 12-28 「펭귄은 저 동그라미가 매우 거슬리고 어떻게 판정하는지도 알아야하고」 — 전: 주황 접시가 길 밖 허공까지 떠 있었음 → 빛은 길 위에만. 빛 안 = 녹은 길 · 밖 = 서리 낀 언 길 (경계 = 판정하는 자리 그대로) */
  const wm=nwFrost(), segs=[]; { let q0=v0+0.9; gp.concat([null]).forEach(q=>{ const q1=q==null?v0+L:v0+q; if(q1>q0){ const c=F.P((q0+q1)/2,0), al=Math.abs(F.d[0])>.5, m=nwM(new THREE.PlaneGeometry(al?q1-q0:2.08, al?2.08:q1-q0), wm, c[0],y+.024,c[1]); m.rotation.x=-Math.PI/2; m.renderOrder=2; segs.push(m); } q0=q==null?q0:v0+q+gw; }); }
  /* 몸의 온기 = 머리 위 불꽃 (빛 밖에 있으면 줄어듦 · 꺼지면 꽁꽁) */ const fm=new THREE.Sprite(new THREE.SpriteMaterial({map:nwFlame(), transparent:true, depthWrite:false, depthTest:false, fog:false})), cr=new THREE.Sprite(new THREE.SpriteMaterial({map:nwCrys(), transparent:true, depthWrite:false, depthTest:false, fog:false})); [fm,cr].forEach(q=>{ q.renderOrder=9; q.visible=false; q.raycast=()=>{}; addG(q); });
  const N=70, ps=new Float32Array(N*3), rnd2=[]; for(let i=0;i<N;i++) rnd2.push([W.R(),W.R(),W.R()]); const sg=new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(ps,3)); const sn=new THREE.Points(sg, new THREE.PointsMaterial({map:nwDot(), color:0xffffff, size:.13, transparent:true, opacity:.95, depthWrite:false})); sn.frustumCulled=false; sn.raycast=()=>{}; addG(sn);
  const ice=nwM(rbox(0.86,1.35,0.86,0.12), new THREE.MeshStandardMaterial({color:0x9fe0ff, transparent:true, opacity:.55, roughness:.15, emissive:0x2a90d8, emissiveIntensity:.35, depthWrite:false}), 0,-90,0); ice.renderOrder=5;
  G.reset=()=>{ G.pv=v0+1.5; G.i=0; G.left=null; G.go=false; G.cold=0; G.wt=0; G.mv=0; G.end=0; G.fz=0; }; G.reset();
  const hop=v=>{ let h=0; gp.forEach(q=>{ const u=(v-(v0+q-0.25))/(gw+0.5); if(u>0&&u<1) h=Math.sin(u*Math.PI)*0.8; }); return h; };
  G.tick=(dt,Tc,p,v)=>{ if(G.fz>0){ G.fz-=dt; G.cold=1; v.set(0,0,0); hero.g.position.copy(p); hero.act="idle"; if(G.fz<=0){ G.fz=0; caught({to:G.sp, kind:"penguin"}); } return "hold"; }
    const [a,w]=uvOf(F,p), near=Math.abs(p.y-y)<3 && Math.abs(w)<2.5 && a>v0-1.5 && a<v0+L+2, S=PGS[ph], vE=v0+L+0.45; if(!near && !G.go) return;
    if(!G.go){ if(near && Math.hypot(a-G.pv,w)<1.7) { G.go=true; G.wt=0.35; if(!TW.bot||TW.nwS){ tone(620,.1,.1,"square"); tone(820,.14,.1,"square"); } } G.mv=0; }
    else if(G.wt>0) G.wt-=dt;
    else if(G.pv<vE-0.01){ const s=S[Math.min(G.i,S.length-1)]; if(G.left==null) G.left=s[0]?Math.abs(s[0]):s[1]; if(s[0]===0){ G.mv=0; G.left-=dt; } else { const d=s[1]*dt*(TW.t2&&TW.t2.slow?.75:1); G.mv=Math.sign(s[0]); G.pv=Math.min(vE, G.pv+G.mv*d); G.left-=d; } if(G.left<=0 && G.i<S.length-1 && !(hop(G.pv)>0)){ G.i++; G.left=null; } }
    else { G.mv=0; G.end+=dt; if(a<v0+0.95 && G.end>1.2) G.reset(); }
    if(near && a>v0+1.05 && a<v0+L){ const out=Math.hypot(a-G.pv, w)>G.r; G.out=out; G.cold=Math.max(0, Math.min(1, G.cold+(out?dt/PGF:-dt/0.4))); if(G.cold>=1){ G.fz=0.75; if(!TW.bot||TW.nwS){ fx(p.x,p.y+.7,p.z,0x9fe0ff,10,2.4); tone(1500,.12,.1,"square"); tone(900,.3,.1,"triangle"); } } } else { G.out=false; G.cold=Math.max(0,G.cold-dt*2); } };
  G.draw=(dt,Tc)=>{ const q=F.P(G.pv, 0), qp=F.P(G.pv+0.1, -0.62), h=hop(G.pv), t=Tc; g.position.set(qp[0], y+h, qp[1]); g.rotation.y=angTo(g.rotation.y, ryOf(F)+(G.mv<0?Math.PI:G.mv===0?Math.PI*0.82:0), Math.min(1,dt*10)); g.rotation.z=G.mv?Math.sin(t*13)*.14:0; hd.rotation.y=G.mv?0:Math.sin(t*2.4)*.35; lan.rotation.z=Math.sin(t*5)*.2;
    wm.uniforms.uC.value.set(q[0],q[1]); wm.uniforms.uR.value=G.r; wm.uniforms.uT.value=t;
    { const act=G.go && G.end<=0 || G.fz>0, k=G.cold, up=TW.p.y+1.95+Math.sin(t*5)*.03; if(act && k>.02 && G.fz<=0){ const z=.62*(1-k*.72)*(G.out?1+Math.sin(t*26)*.07:1); fm.visible=true; fm.scale.set(z,z,1); fm.position.set(TW.p.x,up,TW.p.z); } else fm.visible=false; cr.visible=G.fz>0; if(cr.visible){ cr.scale.set(.7,.7,1); cr.position.set(TW.p.x,up,TW.p.z); } if(act && (k>.02||G.fz>0)) frost(G.fz>0?1:k); if(act && G.out && G.fz<=0) strip("🔥 등불 빛으로!", true); }
    const P=sg.attributes.position.array; for(let i=0;i<N;i++){ const r=rnd2[i], u=((r[0]+t*.42*(1+r[2]*.4))%1), c=F.P(v0+0.6+((r[1]+u*.25)%1)*L, 2.4-u*4.8); P[i*3]=c[0]; P[i*3+1]=y+0.15+((r[2]*2.6-u*1.1+2.6)%2.6); P[i*3+2]=c[1]; if(Math.hypot(P[i*3]-camera.position.x,P[i*3+1]-camera.position.y,P[i*3+2]-camera.position.z)<5) P[i*3+1]=-90; } sg.attributes.position.needsUpdate=true;
    if(G.cold>.45){ ice.position.set(TW.p.x, TW.p.y+.02+.675*(G.cold-.45)/.55, TW.p.z); ice.scale.set(1,(G.cold-.45)/.55,1); ice.material.opacity=.2+.4*G.cold; } else ice.position.y=-90; };
  nwAdd(W, G); }};

/* 🌺 무궁화 꽃이 피었습니다 — 꽃봉오리일 때만 달리고, 꽃이 활짝 피면 얼음! (피었을 때 움직이거나 공중이면 후~ 날려 감) */
const MGL=[8.6,10.4,12.4], MGA=[[1.05,1.35],[0.9,1.3],[0.75,1.2]];
E.mugung = {len:(z,ph)=>MGL[ph]+0.9, make(W, ph){ const y=W.y, v0=W.v, F=W.F, L=MGL[ph], G={k:"mugung", ve:v0+MGL[ph]+0.2, sp:nwSp(W, v0+0.45), v0, L, seq:[], op:0}, gp=ph===0?[]:ph===1?[5.4]:[4.2,8.4], gw=1.5, WN=[.6,.54,.46][ph], LK=1.05; let P=0;
  for(let i=0;i<7;i++){ const a=MGA[ph][0]+W.R()*(MGA[ph][1]-MGA[ph][0]); G.seq.push([P,a]); P+=a+WN+LK; } G.P=P;
  walk(W, v0, v0+0.9, y, 0.9, {col:COL.rest}); let a=v0+0.9; const rug=(p0,p1)=>walk(W, p0, p1, y, 1.0, {pat:"carpet"}); gp.forEach(q=>{ rug(a, v0+q); a=v0+q+gw; }); rug(a, v0+L); if(gp.length) net(W, v0+0.9, v0+L, y, G.sp, "mugung"); walk(W, v0+L, v0+L+0.9, y, 0.9, {col:COL.rest}); W.v=v0+L+0.9;
  /* 꽃 (끝에서 이쪽을 봄 · 줄기는 옆에서 휘어 올라옴) */ const q=F.P(v0+L+0.2,0), g=new THREE.Group(); g.position.set(q[0], y+2.75, q[1]); g.rotation.y=ryOf(F)+Math.PI; addG(g); const hd=new THREE.Group(); hd.rotation.x=.12; g.add(hd);
  const pk=mc("#ff8fc0",{roughness:.55, emissiveIntensity:.12}), pk2=mc("#e0276f",{roughness:.5}), cr=mc("#fff3d6"), gr=mc("#4fae52",{roughness:.7}), blk=mc("#2a1b30"), pet=[]; for(let k=0;k<5;k++){ const pv=new THREE.Group(); pv.rotation.z=k*Math.PI*2/5; hd.add(pv); const hin=new THREE.Group(); hin.position.set(0,0.42,0); pv.add(hin); const m=nwM(sph(0.62), pk, 0,0.5,0, hin); m.scale.set(.98,1.05,.2); const m2=nwM(sph(0.3), pk2, 0,0.12,0.09, hin); m2.scale.set(.9,1.1,.25); fuse(hin); pet.push(hin); }
  const face=new THREE.Group(); hd.add(face); const fc=nwM(sph(0.58), cr, 0,0,0.1, face); fc.scale.set(1.05,1,.55); const eyes=new THREE.Group(); eyes.position.set(0,0.08,0.39); face.add(eyes); [-1,1].forEach(s=>{ const w=nwM(sph(0.19), mc("#ffffff"), s*0.22,0,0, eyes); w.scale.set(.95,1.1,.45); nwM(sph(0.115), blk, s*0.2,-0.01,0.05, eyes); nwM(sph(0.035), mc("#ffffff"), s*0.2+0.04,0.05,0.155, eyes); const ck=nwM(sph(0.09), mc("#ff9fb8"), s*0.38,-0.19,0.34, face); ck.scale.set(1.1,.7,.3); }); fuse(eyes); const mo=nwM(sph(0.09), mc("#c22a52"), 0,-0.24,0.4, face); mo.scale.set(1,1,.4);
  const cup=nwM(sph(0.62), gr, 0,-0.05,-0.22, hd); cup.scale.set(1,1,.6); { const s0=F.P(v0+L+0.55, 1.75); const cv=new THREE.CatmullRomCurve3([new THREE.Vector3(s0[0],y-0.6,s0[1]), new THREE.Vector3(s0[0],y+1.6,s0[1]), new THREE.Vector3((s0[0]+q[0])/2+F.d[0]*.3,y+3.0,(s0[1]+q[1])/2+F.d[1]*.3), new THREE.Vector3(q[0]+F.d[0]*.35,y+2.75,q[1]+F.d[1]*.35)]); nwM(new THREE.TubeGeometry(cv,18,0.11,8), gr, 0,0,0); }
  /* 글자 — 한 글자씩 켜짐 (남은 시간) */ const TX="무궁화 꽃이 피었습니다"; const sy=[...TX].filter(c=>c!==" ").length; const song=n=>{ let i=0, o=""; [...TX].forEach(c=>{ if(c===" "){ o+=" "; return; } i++; o+=i<=n?"<b>"+c+"</b>":c; }); return o; };
  const barM=new THREE.MeshBasicMaterial({color:0xff2f55, transparent:true, opacity:0, depthWrite:false}); tint(F, y+0.025, v0, v0+0.9, v0+L, gp, gw, 2.0, barM, 2);
  G.st=t=>{ let u=((tcOf(t))%G.P+G.P)%G.P, i=0; while(i<6 && u>=G.seq[i+1][0]) i++; u-=G.seq[i][0]; const A=G.seq[i][1]; return u<A ? {s:0,k:u/A,left:A+WN-u} : u<A+WN ? {s:1,k:(u-A)/WN,left:A+WN-u} : {s:2,k:(u-A-WN)/LK,u:u-A-WN,left:A+WN+LK-u}; };
  G.reset=()=>{ G.bl=0; }; G.tick=(dt,Tc,p,v,on)=>{ if(G.bl>0){ G.bl-=dt; v.x=-F.d[0]*8.5; v.z=-F.d[1]*8.5; TW.kick=0.1; TW.jcut=false; if(G.bl<=0){ G.bl=0; caught({to:G.sp, kind:"mugung"}); return true; } return; }
    const [a,w]=uvOf(F,p); if(Math.abs(p.y-y)>3 || Math.abs(w)>2.4 || a<v0-1 || a>v0+L+1){ G.n=null; return; } const S=G.st(Tc), snd=!TW.bot||TW.nwS;
    if(S.s===0){ const n=Math.min(sy,Math.floor(S.k*sy)+1); if(G.n!==n){ G.n=n; if(snd) tone([392,392,440,392,330,392,392,440,392,330][(n-1)%10],.09,.07,"triangle"); } } else if(S.s===1 && G.s0===0 && snd) tone(880,.18,.1,"square"); G.s0=S.s;
    if(S.s===2 && S.u>0.2 && a>v0+1.0 && a<v0+L-0.02 && (!on || Math.hypot(v.x,v.z)>1.0)){ if(snd){ tone(180,.4,.16,"sawtooth"); fx(p.x,p.y+.7,p.z,0xff8fc0,12,3.2); } G.bl=0.55; v.y=6.2; TW.onG=false; TW.coy=0; TW.buf=0; } };
  G.draw=(dt,Tc)=>{ const S=G.st(Tc), tgt=S.s===0?0:1; G.op+=(tgt-G.op)*Math.min(1,dt*(tgt?11:9)); const o=G.op; pet.forEach(h=>{ h.rotation.x=(1-o)*1.98; h.scale.setScalar(.8+.2*o); }); face.visible=o>.45; eyes.scale.set(1,Math.max(.1,Math.min(1,(o-.45)*2.2)),1); hd.position.y=S.s===0?Math.sin(S.k*sy*Math.PI)*.05:0; hd.rotation.z=S.s===0?Math.sin(S.k*sy*Math.PI/2)*.12:0; const kk=1+(S.s===2?Math.max(0,.12-S.k*.4):0)+(G.bl>0?Math.sin(G.bl*28)*.1+.1:0); hd.scale.setScalar((.86+.24*o)*kk); mo.scale.set(S.s===2?1.3:.7,S.s===2?1.5:.5,.4);
    { const [a,w]=uvOf(F,TW.p); if(a>v0-.6 && a<v0+L+.3 && Math.abs(w)<2.4 && Math.abs(TW.p.y-y)<3){ const n=S.s===0?Math.min(sy,Math.floor(S.k*sy)+1):sy; strip(S.s===2?"✋ 얼음!":song(n), S.s===2); } } barM.opacity=S.s===2?.42:S.s===1?.22*S.k:0; };
  nwAdd(W, G); }};

/* 👥 3초 전의 나 — 파란 단추를 밟고 있는 동안만 유리 다리가 생김 · 3초 뒤 파란 「나」가 와서 똑같이 밟아 줌 → 오래 밟을수록 다리가 오래 열림 */
const ECD=3, ECL=[4.5,5.8,8.7];
E.echo = {len:(z,ph)=>2.3+ECL[ph]+0.9, make(W, ph){ const y=W.y, v0=W.v, F=W.F, L=ECL[ph], G={k:"echo", sp:nwSp(W, v0+0.4), v0, vb:v0+2.3, L, br:[], me:0, lit:0};
  walk(W, v0, v0+2.3, y, 1.25, {pat:"stone"}); const pc=F.P(v0+1.3,0), ring=nwM(cyl(0.62,0.7,0.12,28), mc("#2a3560"), pc[0],y+0.03,pc[1]), pm=new THREE.MeshStandardMaterial({color:0x39c8ff, emissive:0x1690e0, emissiveIntensity:.35, roughness:.35}), pl=nwM(cyl(0.5,0.52,0.14,28), pm, pc[0],y+0.09,pc[1]);
  /* 불 6개 = 밟은 시간 (0.5초마다 하나) */ const lam=[]; for(let k=0;k<6;k++){ const q=F.P(v0+0.55+k*0.3, -1.05); nwM(cyl(0.05,0.07,0.3,8), mc("#2a3560"), q[0],y+0.15,q[1]); lam.push(nwM(sph(0.11), new THREE.MeshBasicMaterial({color:0x4a5578}), q[0],y+0.38,q[1])); }
  const n=ph===2?3:1, g=1.5, wd=(L-(n-1)*g)/n, flowT=nwFlow().clone(); flowT.needsUpdate=true; flowT.wrapS=flowT.wrapT=THREE.RepeatWrapping; flowT.repeat.set(1,Math.max(1,Math.round(wd/1.1))); const flowM=lampC(0xffffff,{map:flowT, transparent:true, opacity:.9, depthWrite:false}); G.flT=flowT; for(let k=0;k<n;k++){ const a=G.vb+k*(wd+g), s=BX(W, a+0.02, a+wd-0.02, -0.75, 0.75, y-0.2, y, "solid", "#ffffff"); noArt(s.mesh); const m=new THREE.MeshStandardMaterial({color:0x4fd2ff, emissive:0x0f9cf0, emissiveIntensity:.6, transparent:true, opacity:.88, roughness:.15}); s.mesh.material=m; s.eg=edgeOf(s); s.eg.material.color.setHex(0xbff0ff); rt(s,"echo"); s.on=false; G.br.push(s); const q9=F.P(a+wd/2,0), fw=nwM(new THREE.PlaneGeometry(1.4,wd-.12), flowM, q9[0],y+.012,q9[1]); fw.rotation.x=-Math.PI/2; fw.rotation.z=Math.atan2(-F.d[0],-F.d[1]); fw.renderOrder=3; s.fw=fw; }
  { const ft=nwM(new THREE.PlaneGeometry(.62,.62), lampC(0x1a2550,{map:nwFeet(), transparent:true, depthWrite:false}), 0,.074,0, pl); ft.rotation.x=-Math.PI/2; ft.rotation.z=Math.atan2(-F.d[0],-F.d[1]); ft.renderOrder=3; }
  net(W, G.vb, G.vb+L, y, G.sp, "echo"); G.ve=G.vb+L+0.2; W.v=G.vb+L; walk(W, W.v, W.v+0.9, y, 0.9, {col:COL.rest}); W.v+=0.9;
  const N=Math.round(ECD*90), H=new Float32Array(N*5); G.ec={x:0,y:-90,z:0,f:0,g:0,ok:false};
  G.reset=()=>{ G.i=0; G.n=0; G.me=0; G.lit=0; G.gr=0; G.open=false; G.ec.ok=false; }; G.reset();
  const onP=(x,yy,z)=>Math.hypot(x-pc[0],z-pc[1])<0.62 && Math.abs(yy-y)<0.12;
  G.tick=(dt,Tc,p,v,on)=>{ const [a,w]=uvOf(F,p), near=Math.abs(p.y-y)<4 && Math.abs(w)<3 && a>v0-1.2 && a<G.vb+L+2.5; if(!near){ if(G.n) G.reset(); if(G.open){ G.open=false; } G.br.forEach(s=>{ s.on=false; }); return; }
    if(G.n>=N){ const o=G.i*5; G.ec.x=H[o]; G.ec.y=H[o+1]; G.ec.z=H[o+2]; G.ec.f=H[o+3]; G.ec.g=H[o+4]; G.ec.ok=true; } const o=G.i*5; H[o]=p.x; H[o+1]=p.y; H[o+2]=p.z; H[o+3]=hero.face; H[o+4]=on?1:0; G.i=(G.i+1)%N; G.n=Math.min(N,G.n+1);
    const me=on && onP(p.x,p.y,p.z), ec=G.ec.ok && G.ec.g && onP(G.ec.x,G.ec.y,G.ec.z); if(me && !G.wm){ G.lit=0; if(!TW.bot||TW.nwS) tone(523,.12,.1,"sine"); } if(ec && !G.we && (!TW.bot||TW.nwS)) { tone(784,.16,.1,"sine"); tone(1046,.2,.08,"sine"); } G.wm=me; G.we=ec; if(me) G.lit=Math.min(ECD,G.lit+dt); else if(ec) G.lit=Math.max(0,G.lit-dt);
    G.gr=(me||ec)?0.3:Math.max(0,G.gr-dt); const op=me||ec||G.gr>0; if(op!==G.open){ G.open=op; if(op) try{ (!TW.bot||TW.nwS) && tone(660,.1,.06,"triangle"); }catch(e){} } G.warn=!me && (ec ? G.lit<0.45 : op); G.br.forEach(s=>{ s.on=op; }); G.who=me?1:ec?2:0; };
  G.draw=(dt,Tc)=>{ const T=TW.t2, sh=G.n>0 && G.ec.ok; G.flT.offset.y=-(Tc*.9)%1; G.br.forEach(s=>{ s.fw.visible=!!s.on; }); let c=T.ecAv; if(G.n>0 && !c){ try{ const cm=new THREE.MeshBasicMaterial({color:0x4fd8ff, transparent:true, opacity:.55, depthWrite:false}); c=buildAvatarLo(av); c.g.traverse(m=>{ if(m.isMesh||m.isSprite){ if(m.userData.ol || m.isSprite){ m.visible=false; return; } m.material=cm; m.castShadow=false; m.raycast=()=>{}; } }); Object.assign(c,{face:0,t:0,act:"idle",moving:false,blinkT:9}); c.g.userData.core=1; towerG.add(c.g); T.ecAv=c; }catch(e){ T.ecAv=c={g:new THREE.Group(), bad:1}; } }
    if(c && (sh || c.own===G)){ c.own=sh?G:null; c.g.visible=sh; if(sh && !c.bad){ const d=Math.hypot(G.ec.x-c.g.position.x,G.ec.z-c.g.position.z); c.moving=d>dt*0.8; c.face=G.ec.f; c.g.position.set(G.ec.x,G.ec.y,G.ec.z); animChar(c,dt); } }
    const dn=G.who?0.05:0.09; pl.position.y+=(y+dn-pl.position.y)*Math.min(1,dt*14); pm.color.setHex(G.who===1?0xffe14d:G.who===2?0x7dffb0:0x39c8ff); pm.emissive.setHex(G.who===1?0xc08a00:G.who===2?0x10a050:0x1690e0); const nl=Math.ceil(G.lit/0.5-0.02); lam.forEach((m,k)=>m.material.color.setHex(k<nl?(G.who===2?0x7dffb0:0xffe14d):0x4a5578));
    const bk=G.warn?(Math.sin(Tc*30)>0?.85:.35):.82; G.br.forEach(s=>{ const o=G.open?bk:.0, m=s.mesh.material; m.opacity+=(o-m.opacity)*Math.min(1,dt*18); m.depthWrite=G.open; s.mesh.visible=true; s.eg.material.opacity=G.open?.95:.45; }); };
  nwAdd(W, G); }};

/* ══════ 작전 6가지 ══════ */
/* ══════ (v773) 새 기믹 일곱 더 — 사용자 12-28 「조금더 다듬어줄래? 좋긴한데 더 있어야해 40층이 아니라 최소 80층까진 있어야한다는 느낌이라」
   🪢 swing 매달리기 · ☃️ snow 도망치기 · 🎹 piano 외워서 연주하기 · 📦 crate 밀기(뒤에 숨기) · 🚀 jet 꾹 눌러 날기 · 🛸 ufo 눈으로 쫓기 · 🌙 moon 둥둥 떠서 피하기
   규칙은 앞의 다섯과 같음: 걸리면 그 기믹 처음으로 (방울 안 씀) ══════ */
const nwSnd = () => !TW.bot || TW.nwS;
const bset = (F, s, v0, v1, w0, w1) => { const a=F.P(v0,w0), b=F.P(v1,w1), ox=s.min.x, oz=s.min.z; s.min.x=Math.min(a[0],b[0]); s.max.x=Math.max(a[0],b[0]); s.min.z=Math.min(a[1],b[1]); s.max.z=Math.max(a[1],b[1]); s.mesh.position.x=(s.min.x+s.max.x)/2; s.mesh.position.z=(s.min.z+s.max.z)/2; return [s.min.x-ox, s.min.z-oz]; };
/* 아이가 미는 쪽 (카메라 기준 → 세상 기준) */
const inDir = () => { let x=TW.inp.x, y=TW.inp.y; const K=TW.key||{}; if(K.l) x-=1; if(K.r) x+=1; if(K.u) y+=1; if(K.d) y-=1; const l=Math.hypot(x,y); if(l>1){ x/=l; y/=l; } const fx=-Math.sin(TW.yaw), fz=-Math.cos(TW.yaw); return [-fz*x+fx*y, fx*x+fz*y]; };
/* k = 한 걸음에 다가가는 정도 (1 = 바로) — 잡힐 때 툭 튀지 않고 빨려 들어가게 */
const holdAt = (x, y, z, act, k) => { if(k!=null && k<1){ const q=TW.p; x=q.x+(x-q.x)*k; y=q.y+(y-q.y)*k; z=q.z+(z-q.z)*k; } TW.p.set(x,y,z); TW.v.set(0,0,0); TW.onG=false; TW.gnd=null; TW.coy=0; TW.wallT=0; TW.lastGY=null; hero.g.position.copy(TW.p); hero.moving=false; hero.act=act||"idle"; TW.blob.position.set(x, y-0.9, z); };
const lampC = (c, k) => new THREE.MeshBasicMaterial(Object.assign({color:c}, k||{}));

/* 🪢 공중그네 — 그네가 가까이 올 때 뛰면 저절로 잡고 매달림 · 앞으로 나갈 때(손잡이가 초록) 점프 = 날아감 · 해 보기부터 그네 둘 */
const SWH=5.4, SWL=4.0, SWA=0.78;
E.swing = {len:(z,ph)=>ph?17.0:10.4, make(W, ph){ const y=W.y, v0=W.v, F=W.F, sp=nwSp(W, v0+0.4), n=ph?2:1, X=SWL*Math.sin(SWA), G={k:"swing", sp, v0, w:0, om:[1.95,2.05,2.2][ph], ph:W.R()*6.28, h:-1, fly:null, L:[]};
  walk(W, v0, v0+1.5, y, 0.95, {col:COL.rest}); const p0=v0+1.5+0.2+X; for(let i=0;i<n;i++) G.L.push({v:p0+i*(2*X+1.05), i}); const last=G.L[n-1].v; const e0=last+3.15; net(W, v0+1.5, e0, y, sp, "swing", 2.4); walk(W, e0, v0+E.swing.len(0,ph), y, [1.2,1.1,1.0][ph]); W.v=v0+E.swing.len(0,ph); G.ve=e0+0.4;
  const ax=new THREE.Vector3(-F.d[1],0,F.d[0]), gold=mc("#ffc933",{metalness:.3,roughness:.35});
  G.L.forEach(r=>{ const rope=new THREE.MeshBasicMaterial({color:0xfff0c8, transparent:true}); r.rope=rope; const c=F.P(r.v,0), top=new THREE.Group(); top.position.set(c[0], y+SWH, c[1]); addG(top); /* 별 등 (풍선은 카메라 바로 앞에 와서 화면을 가렸음) */ const sm=new THREE.SpriteMaterial({map:nwStar(), transparent:true, depthWrite:false, fog:false}), ss=new THREE.Sprite(sm); ss.scale.set(0.55,0.55,1); ss.raycast=()=>{}; top.add(ss); r.sm=sm; (r.tb=nwM(cyl(0.05,0.05,0.9,8), gold, 0,0,0, top)).quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(F.n[0],0,F.n[1])); const g=new THREE.Group(); top.add(g); [-0.42,0.42].forEach(q=>{ const l=nwM(cyl(0.028,0.028,SWL,6), rope, F.n[0]*q,-SWL/2,F.n[1]*q, g); }); const bm=lampC(0xff9a2e,{transparent:true}), bar=nwM(cyl(0.075,0.075,1.15,10), bm, 0,-SWL,0, g); bar.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(F.n[0],0,F.n[1])); { const tp=new THREE.Group(); tp.quaternion.copy(bar.quaternion); tp.position.set(0,-SWL,0); g.add(tp); [-.34,-.17,0,.17,.34].forEach(q=>nwM(cyl(.08,.08,.07,12), mc("#fff6e0"), 0,q,0, tp)); fuse(tp); r.tp=tp; } r.kn=[-0.6,0.6].map(q=>nwM(sph(0.12), gold, F.n[0]*q,-SWL,F.n[1]*q, g));
    const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:nwGlow(), color:0x3dff8a, transparent:true, opacity:0, depthWrite:false, fog:false})); halo.scale.set(2.1,1.3,1); halo.position.set(0,-SWL,0); halo.raycast=()=>{}; g.add(halo); r.g=g; r.bm=bm; r.halo=halo; r.cd=0; });
  /* 날아갈 길 점선 + 내려앉을 고리 (초록불일 때) · 양옆 만국기 */ const dots=[]; for(let k=0;k<7;k++) dots.push(nwM(sph(0.085), lampC(0x18e06a), 0,-90,0)); const rg=nwM(new THREE.TorusGeometry(0.46,0.09,8,28), lampC(0x18e06a), 0,-90,0); rg.rotation.x=Math.PI/2;
  { const fg=new THREE.Group(); addG(fg); const C=["#ff4f68","#ffd23f","#3fd08a","#4f9bff","#ff8fc0"], a0=v0+0.6, a1=v0+E.swing.len(0,ph)-0.4, n2=Math.round((a1-a0)/.75); [-2.7,2.7].forEach(w=>{ [a0,(a0+a1)/2,a1].forEach(v=>{ const c=F.P(v,w); nwM(cyl(.05,.06,3.0,7), mc("#ffd45a"), c[0],y+.9,c[1], fg); nwM(sph(.13), mc("#ff4f68"), c[0],y+2.45,c[1], fg); }); for(let k=0;k<n2;k++){ const u=(k+.5)/n2, v=a0+(a1-a0)*u, h=2.3-Math.sin(((u*2)%1)*Math.PI)*.55, c=F.P(v,w), m=nwM(new THREE.ConeGeometry(.17,.36,3), mc(C[k%5]), c[0],y+h-.2,c[1], fg); m.rotation.x=Math.PI; m.scale.set(Math.abs(F.d[0])>.5?1:.25,1,Math.abs(F.d[1])>.5?1:.25); } }); fuse(fg); }
  const arc=(r,Tc)=>{ const a=th(r,Tc), qd=dth(r,Tc), vt=SWL*qd, vx=Math.max(.4,vt*Math.cos(a)), vy=Math.max(2.6,vt*Math.sin(a)+4.2), q=at(r,Tc), h0=q[1]-1.32-y, T1=(vy+Math.sqrt(vy*vy+2*TG*Math.max(0,h0)))/TG; return {v:q[0], h:h0, vx, vy, T1}; };
  const th=(r,t)=>SWA*Math.sin(tcOf(t)*G.om+G.ph+r.i*Math.PI), dth=(r,t)=>SWA*G.om*Math.cos(tcOf(t)*G.om+G.ph+r.i*Math.PI), at=(r,t)=>{ const a=th(r,t); return [r.v+SWL*Math.sin(a), y+SWH-SWL*Math.cos(a)]; };
  G.good=(r,t)=>{ const a=th(r,t), q=dth(r,t); if(q<=0.15) return false; if(r.i<n-1) return a>0.34; return a>0.13 && a<0.7; }; G.th=th; G.dth=dth; G.at=at;
  G.reset=()=>{ G.h=-1; G.fly=null; G.w=0; G.L.forEach(r=>{ r.cd=0; }); if(hero.act==="yay") hero.act="idle"; }; G.reset();
  G.tick=(dt,Tc,p,v,on)=>{ G.L.forEach(r=>{ r.cd=Math.max(0,r.cd-dt); }); const [a,w]=uvOf(F,p);
    if(G.h>=0){ const r=G.L[G.h], q=at(r,Tc), ang=th(r,Tc), qd=dth(r,Tc); G.w*=1-Math.min(1,dt*6); const c=F.P(q[0],G.w); holdAt(c[0], q[1]-1.32, c[1], "yay", G.ht<.14?dt*26:1); hero.face=Math.atan2(F.d[0],F.d[1]); TW.t2.lastY=y; TW.blob.position.y=y+0.015; G.ht+=dt;
      if(TW.buf>0 && G.ht>0.12){ TW.buf=0; const vt=SWL*qd*(TW.t2.slow?1:1), vx=Math.max(0.4, vt*Math.cos(ang)), vy=Math.max(2.6, vt*Math.sin(ang)+4.2); G.fly={vx, t:0}; TW.t2.nwF=.05; G.h=-1; r.cd=0.7; v.set(F.d[0]*vx, vy, F.d[1]*vx); TW.jcut=false; hero.act="idle"; if(nwSnd()){ tone(520,.1,.1,"triangle"); tone(780,.16,.1,"triangle"); fx(c[0],q[1],c[1],0xffe14d,7,2.2); } return false; }
      return "hold"; }
    if(G.fly){ TW.t2.nwF=.05; G.fly.t+=dt; if(on || G.fly.t>1.5){ G.fly=null; if(on){ v.x*=.25; v.z*=.25; } } else { const lat=v.x*F.n[0]+v.z*F.n[1]; v.x=F.d[0]*G.fly.vx+F.n[0]*lat; v.z=F.d[1]*G.fly.vx+F.n[1]*lat; TW.jcut=false; } }
    if(!on && !TW.climb && a>v0-0.5 && a<last+4 && Math.abs(w)<1.0 && p.y>y-1.2) for(const r of G.L){ if(r.cd>0) continue; const q=at(r,Tc), d=Math.hypot(a-q[0], (p.y+1.25)-q[1]); if(d<(G.fly?1.05:0.98)){ G.h=r.i; G.ht=0; G.fly=null; G.w=w; TW.buf=0; if(nwSnd()) tone(392,.12,.12,"triangle"); break; } } };
  G.draw=(dt,Tc)=>{ G.L.forEach(r=>{ r.g.quaternion.setFromAxisAngle(ax, th(r,Tc)); const ok=G.good(r,Tc), me=G.h===r.i; r.bm.color.setHex(ok&&me?0x18e06a:me?0xffd23f:0xff9a2e); r.halo.material.opacity+=((ok&&me?.95:0)-r.halo.material.opacity)*Math.min(1,dt*16); const past=!me && uvOf(F,TW.p)[0]>r.v+1.2 ? .16 : 1; r.rope.opacity=r.bm.opacity=past; const c=camera.position, d=Math.hypot(c.x-r.g.parent.position.x, c.y-r.g.parent.position.y, c.z-r.g.parent.position.z); r.sm.opacity=past<1?0:Math.max(0,Math.min(1,(d-6)/3)); r.tb.visible=past===1 && d>5.5; r.kn.forEach(m=>{ m.visible=past===1; }); r.tp.visible=past===1; });
    { const r=G.h>=0?G.L[G.h]:null, ok=r && r.i===n-1 && G.good(r,Tc); if(ok){ const A=arc(r,Tc); dots.forEach((m,k)=>{ const t=(k+1)/8*A.T1, c=F.P(A.v+A.vx*t,0); m.position.set(c[0], y+A.h+A.vy*t-TG*t*t/2+.5, c[1]); }); const c=F.P(A.v+A.vx*A.T1,0); rg.position.set(c[0],y+.06,c[1]); } else if(rg.position.y>-50){ dots.forEach(m=>{ m.position.y=-90; }); rg.position.y=-90; } } if(G.h>=0||G.fly) TW.t2.camT={d:1.2, p:-.06, y:y+0.9}; };
  nwAdd(W, G); }};
const nwDot = () => nwT.dot || (nwT.dot=canvasTex(32,32,q=>{ const r=q.createRadialGradient(16,16,1,16,16,15); r.addColorStop(0,"rgba(255,255,255,1)"); r.addColorStop(.55,"rgba(255,255,255,.95)"); r.addColorStop(1,"rgba(255,255,255,0)"); q.fillStyle=r; q.fillRect(0,0,32,32); }));
const nwFlame = () => nwT.flame || (nwT.flame=canvasTex(128,128,g=>{ const d=(c,k,yy)=>{ g.fillStyle=c; g.beginPath(); g.moveTo(64,yy); g.bezierCurveTo(64+18*k,yy+26*k,64+46*k,yy+44*k,64+38*k,yy+74*k); g.bezierCurveTo(64+32*k,yy+100*k,64-32*k,yy+100*k,64-38*k,yy+74*k); g.bezierCurveTo(64-44*k,yy+52*k,64-16*k,yy+44*k,64,yy); g.closePath(); g.fill(); }; g.lineWidth=9; g.strokeStyle="#fff"; g.lineJoin="round"; d("#ff6a2b",1.1,8); g.stroke(); d("#ffa52e",.82,34); d("#ffe75a",.52,62); }));
const nwCrys = () => nwT.crys || (nwT.crys=canvasTex(128,128,g=>{ g.translate(64,64); g.lineCap="round"; [["#2f7fd0",20],["#dff6ff",10]].forEach(([c,w])=>{ g.strokeStyle=c; g.lineWidth=w; for(let k=0;k<6;k++){ g.save(); g.rotate(k*Math.PI/3); g.beginPath(); g.moveTo(0,0); g.lineTo(0,-46); g.moveTo(0,-28); g.lineTo(12,-40); g.moveTo(0,-28); g.lineTo(-12,-40); g.stroke(); g.restore(); } }); }));
/* 앞으로 가는 화살 (꺾쇠 둘) */ const nwBang = () => nwT.bang || (nwT.bang=canvasTex(128,128,g=>{ g.lineJoin="round"; g.beginPath(); g.moveTo(64,14); g.lineTo(118,110); g.lineTo(10,110); g.closePath(); g.lineWidth=14; g.strokeStyle="#fff"; g.stroke(); g.fillStyle="#ff2f46"; g.fill(); g.fillStyle="#fff"; g.beginPath(); g.moveTo(55,46); g.lineTo(73,46); g.lineTo(69,82); g.lineTo(59,82); g.fill(); g.beginPath(); g.arc(64,95,7,0,7); g.fill(); }));
/* 모서리 둥근 네모 (ho>0 = 테두리만) */ function rrGeo(w,h,r,ho){ const mk=(S,w,h,r)=>{ const x=-w/2,y=-h/2; S.moveTo(x+r,y); S.lineTo(x+w-r,y); S.quadraticCurveTo(x+w,y,x+w,y+r); S.lineTo(x+w,y+h-r); S.quadraticCurveTo(x+w,y+h,x+w-r,y+h); S.lineTo(x+r,y+h); S.quadraticCurveTo(x,y+h,x,y+h-r); S.lineTo(x,y+r); S.quadraticCurveTo(x,y,x+r,y); return S; }; const S=mk(new THREE.Shape(),w,h,r); if(ho) S.holes.push(mk(new THREE.Path(),w-ho*2,h-ho*2,Math.max(.02,r-ho))); return new THREE.ShapeGeometry(S,4); }
const nwFlow = () => nwT.flow || (nwT.flow=canvasTex(128,128,g=>{ g.clearRect(0,0,128,128); g.lineCap=g.lineJoin="round"; g.strokeStyle="rgba(255,255,255,.85)"; g.lineWidth=13; g.beginPath(); g.moveTo(34,86); g.lineTo(64,54); g.lineTo(94,86); g.stroke(); g.strokeStyle="rgba(255,255,255,.55)"; g.lineWidth=5; [8,120].forEach(x=>{ g.beginPath(); g.moveTo(x,0); g.lineTo(x,128); g.stroke(); }); g.fillStyle="rgba(255,255,255,.22)"; for(let i=0;i<4;i++) g.fillRect(16,i*32+2,96,2); }));
const nwFeet = () => nwT.feet || (nwT.feet=canvasTex(128,128,g=>{ g.fillStyle="#fff"; [[42,70],[86,52]].forEach(([x,y])=>{ g.beginPath(); g.ellipse(x,y,14,20,0,0,7); g.fill(); g.beginPath(); g.ellipse(x,y+30,10,9,0,0,7); g.fill(); }); }));
const nwChev = () => nwT.chev || (nwT.chev=canvasTex(128,128,g=>{ g.lineCap=g.lineJoin="round"; [["rgba(8,96,52,.55)",30],["#5dffa0",18]].forEach(([c,w])=>{ g.strokeStyle=c; g.lineWidth=w; [62,102].forEach(y=>{ g.beginPath(); g.moveTo(26,y); g.lineTo(64,y-36); g.lineTo(102,y); g.stroke(); }); }); }));
/* 서리 낀 길 + 등불 빛 (빛 = 녹은 자리) */ function nwFrost(){ if(!nwT.frost){ nwT.frost=canvasTex(256,256,g=>{ g.fillStyle="#000"; g.fillRect(0,0,256,256); let sd=7; const r=()=>(sd=sd*16807%2147483647)/2147483647; g.lineCap="round"; for(let i=0;i<16;i++){ const x=r()*256, y=r()*256, n=14+r()*20; for(const ox of [-256,0,256]) for(const oy of [-256,0,256]){ g.save(); g.translate(x+ox,y+oy); g.rotate(i); g.strokeStyle="rgba(255,255,255,"+(.35+.4*((i*7%5)/5))+")"; g.lineWidth=2.4; for(let k=0;k<6;k++){ g.rotate(Math.PI/3); g.beginPath(); g.moveTo(0,0); g.lineTo(0,-n); g.moveTo(0,-n*.55); g.lineTo(n*.22,-n*.8); g.moveTo(0,-n*.55); g.lineTo(-n*.22,-n*.8); g.stroke(); } g.restore(); } } }); nwT.frost.wrapS=nwT.frost.wrapT=THREE.RepeatWrapping; }
  const L=h=>new THREE.Color(h).convertSRGBToLinear(); return new THREE.ShaderMaterial({transparent:true, depthWrite:false, fog:false, uniforms:{uC:{value:new THREE.Vector2()}, uR:{value:1.4}, uT:{value:0}, uM:{value:nwT.frost}, c0:{value:L("#2c6fb8")}, c1:{value:L("#dff4ff")}, w0:{value:L("#ffae1c")}, w1:{value:L("#fff28c")}},
    vertexShader:"varying vec2 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.0); vW=w.xz; gl_Position=projectionMatrix*viewMatrix*w; }",
    fragmentShader:"uniform vec2 uC; uniform float uR,uT; uniform sampler2D uM; uniform vec3 c0,c1,w0,w1; varying vec2 vW; void main(){ vec2 q=vW-uC; float d=length(q), a=atan(q.y,q.x), e=d-uR+.035*sin(a*7.0+uT*1.7)+.02*sin(a*13.0-uT*2.3); float o=smoothstep(-.05,.07,e), f=texture2D(uM,vW*.42).r; vec3 cold=mix(c0,c1,clamp(f*1.1+.5*smoothstep(.55,.0,e),0.0,1.0)); float g=1.0-d/uR; vec3 warm=mix(w0,w1,clamp(g,0.0,1.0)); float wa=.70+.14*clamp(g,0.0,1.0); float rim=smoothstep(.11,.0,abs(e+.05)); gl_FragColor=vec4(mix(mix(warm,cold,o),w1,rim*.9),mix(mix(wa,.80,o),.95,rim*.9));\n#include <encodings_fragment>\n}"}); }
/* 화면 가장자리가 어는 것 (0~1) */ function frost(k){ const T=TW.t2; if(!T) return; T.frT=.12; T.frK=Math.max(T.frK||0,0); T.frG=k; }
function frostTick(dt){ const T=TW.t2, e=el("t2Fr"); if(!e) return; if(!(T.frT>0)) T.frG=0; else T.frT-=dt; const k=T.frK=(T.frK||0)+((T.frG||0)-(T.frK||0))*Math.min(1,dt*12), o=k<.02?0:Math.round(k*20)/20; if(T.frO!==o){ T.frO=o; e.style.opacity=o; } }
const nwGlow = () => nwT.glow2 || (nwT.glow2=canvasTex(128,128,q=>{ const r=q.createRadialGradient(64,64,2,64,64,62); r.addColorStop(0,"rgba(255,255,255,1)"); r.addColorStop(.3,"rgba(255,255,255,.6)"); r.addColorStop(1,"rgba(255,255,255,0)"); q.fillStyle=r; q.fillRect(0,0,128,128); }));

/* ☃️ 눈사태 — 줄을 넘으면 뒤에서 커다란 눈덩이가 쿵! 굴러 옴 · 얼음벽마다 뚫린 칸이 다름 → 앞을 미리 보고 옆으로 빠지며 도망 */
const SNN=[3,4,5], SNG=2.9, SNS=[2.6,2.95,3.2], SNR=1.25;
E.snow = {len:(z,ph)=>1.6+2.2+SNN[ph]*SNG+1.7, make(W, ph){ const y=W.y, v0=W.v, F=W.F, n=SNN[ph], G={k:"snow", sp:nwSp(W, v0+0.5), v0, vl:v0+1.6, st:0, bv:0, W:[]}, vE=v0+1.6+2.2+n*SNG-0.7; G.ve=vE+0.4;
  walk(W, v0, v0+1.6, y, 1.1, {col:COL.rest}); let a=v0+1.6; const gap=ph===2 ? v0+1.6+2.2+2*SNG+0.75 : null; if(gap){ walk(W, a, gap, y, 1.5, {pat:"t2ice"}); a=gap+1.25; } walk(W, a, vE, y, 1.5, {pat:"t2ice"}); if(gap) net(W, gap, a, y, G.sp, "snow"); walk(W, vE, v0+E.snow.len(0,ph), y, 1.1, {col:COL.rest}); W.v=v0+E.snow.len(0,ph);
  /* 출발 줄 */ tint(F, y+0.022, v0, 1.42, 1.6, [], 0, 2.2, lampC(0xff4f68,{transparent:true, opacity:.9, depthWrite:false}), 2);
  const WM=new THREE.MeshStandardMaterial({vertexColors:true, transparent:true, opacity:.97, roughness:.4}), arm=lampC(0xffffff,{map:nwChev(), transparent:true, opacity:.95, depthWrite:false}); let o=W.R()<0.5?0:2; for(let i=0;i<n;i++){ const v=v0+1.6+2.2+i*SNG, bs=[], wm=WM.clone(); G.W.push({v, o, bs, wm, on:true}); [0,1,2].forEach(k=>{ if(k===o) return; const w0=-1.5+k, s=BX(W, v-0.17, v+0.17, w0+0.01, w0+0.99, y, y+2.0, "solid", "#ffffff", {noWalk:1}); noArt(s.mesh); const al=Math.abs(F.n[0])>.5, bg=new THREE.Group(); s.mesh.material=new THREE.MeshBasicMaterial({visible:false}); s.mesh.add(bg); for(let r=0;r<4;r++){ const cut=r%2?.5:.32; [[0,cut],[cut,1]].forEach(([p0,p1],q)=>{ const m=nwM(rbox((p1-p0)*.98-.03,.44,.34,.06), mc((r+q)%2?"#a4dcff":"#79bdf2",{roughness:.3}), (p0+p1)/2*.98-.49,-.76+r*.47,0, bg); }); } const c=nwM(sph(0.5), mc("#e6f8ff"), 0,1.0,0, bg); c.scale.set(1.02,.34,.5); const c2=nwM(sph(0.26), mc("#e6f8ff"), .2,1.12,0, bg); c2.scale.set(1,.6,.7); bg.rotation.y=al?0:Math.PI/2; const fm=fuse(bg); fm.material=wm; bs.push(s); });
      /* 뚫린 칸 = 초록 문틀 */ const gf=[]; [[-.46,0,.07,2.0],[.46,0,.07,2.0]].forEach(([dw,_,t,h])=>{ const c=F.P(v,o-1+dw), m=nwM(cyl(t,t,h,8), lampC(0x2fe08a), c[0],y+h/2,c[1]); gf.push(m); }); { const c=F.P(v,o-1), m=nwM(cyl(.07,.07,.98,8), lampC(0x2fe08a), c[0],y+2.0,c[1]); m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(F.n[0],0,F.n[1])); gf.push(m); } G.W[G.W.length-1].gf=gf;
      /* 뚫린 칸 앞 초록 화살 */ const q=F.P(v-0.75, o-1), t=nwM(new THREE.PlaneGeometry(0.86,0.86), arm, q[0],y+0.03,q[1]); t.rotation.x=-Math.PI/2; t.rotation.z=Math.atan2(-F.d[0],-F.d[1]); t.renderOrder=2;
      let nx=[0,1,2].filter(k=>k!==o); if(o!==1) nx=[1,2-o,2-o]; o=nx[Math.floor(W.R()*nx.length)]; }
  const ball=new THREE.Group(); addG(ball); const snow=mc("#f4fbff",{roughness:.9}), sh=mc("#b9d4ee",{roughness:.95}), BM=new THREE.MeshStandardMaterial({vertexColors:true, roughness:.92, transparent:true}); nwM(new THREE.IcosahedronGeometry(SNR,2), snow, 0,0,0, ball); for(let k=0;k<16;k++){ const u=k*2.39996, h=1-2*(k+.5)/16, r=Math.sqrt(1-h*h); const m=nwM(sph(0.36), k%3?sh:snow, Math.cos(u)*r*SNR*.86, h*SNR*.86, Math.sin(u)*r*SNR*.86, ball); m.scale.setScalar(.7+(k%4)*.12); } [["#8a5a34",.95],["#ff8a3a",-.9],["#e8384f",.2]].forEach(([c,q],k)=>{ const m=nwM(cyl(0.06,0.06,0.8,6), mc(c), Math.cos(k*2+1)*SNR*.95,q*.8,Math.sin(k*2+1)*SNR*.95, ball); m.rotation.set(k+.6,0,k*1.3+.5); }); fuse(ball, null, BM);
  /* 안 구르는 것 — 털모자 · 목도리 · 흔드는 나뭇가지 팔 */ const wr=new THREE.Group(); addG(wr); wr.rotation.y=ryOf(F); { const red=mc("#ff4f68",{roughness:.8}), wh=mc("#ffffff",{roughness:.9}), br=mc("#8a5a34"); const h=nwM(new THREE.SphereGeometry(.62,24,10,0,Math.PI*2,0,Math.PI/2), red, 0,SNR*.86,0, wr); h.scale.y=1.05; const b=nwM(new THREE.TorusGeometry(.6,.13,8,28), wh, 0,SNR*.88,0, wr); b.rotation.x=Math.PI/2; nwM(sph(.2), wh, 0,SNR*.86+.72,0, wr); fuse(wr,null,BM); }
  const arms=[-1,1].map(q=>{ const a=new THREE.Group(); a.position.set(q*SNR*.86,SNR*.35,0); wr.add(a); const br=mc("#7a4c2a"); const m=nwM(cyl(.05,.075,1.1,6), br, 0,.5,0, a); [-.3,.3].forEach((r,i)=>{ const f=nwM(cyl(.03,.045,.38,5), br, r*.4,.95-i*.12,0, a); f.rotation.z=-r*2.4; }); fuse(a,null,BM); a.rotation.z=-q*.75; return a; });
  const shd=nwM(new THREE.CircleGeometry(1.15,24), lampC(0x1a3f70,{transparent:true, opacity:0, depthWrite:false}), 0,-90,0); shd.rotation.x=-Math.PI/2; shd.renderOrder=2;
  G.reset=()=>{ G.st=0; G.bv=v0-0.4; G.by=y+.3; G.gs=.2; G.t=0; G.fz=0; G.W.forEach(q=>{ q.on=true; q.bs.forEach(s=>{ s.on=true; s.mesh.visible=true; }); }); }; G.reset();
  G.tick=(dt,Tc,p,v,on)=>{ if(G.fz>0){ G.fz-=dt; v.set(0,0,0); const [a]=uvOf(F,p), c=F.P(G.bv+SNR*.75,0); G.bv+=dt*2.2; holdAt(c[0], y+0.5, c[1], "yay", G.fz>.3?dt*14:dt*30); if(G.fz<=0){ caught({to:G.sp, kind:"snow"}); } return "hold"; }
    const [a,w]=uvOf(F,p), near=Math.abs(p.y-y)<3 && Math.abs(w)<2.6 && a>v0-1.5; if(!near && !G.st) return; const sl=TW.t2&&TW.t2.slow?.75:1;
    if(!G.st){ if(near && a>G.vl && a<vE){ G.st=1; G.t=0; G.gs=.2; G.by=y+.3; if(nwSnd()) tone(90,.5,.25,"sawtooth"); } return; }
    G.t+=dt; if(G.st===1){ const k=Math.min(1,G.t/0.42); G.gs=.2+.8*k; G.by=y+SNR*G.gs; G.bv=v0-1.1+.9*k; if(k>=1){ G.st=2; G.t=0; if(nwSnd()){ tone(60,.4,.35,"square"); const c=F.P(G.bv,0); fx(c[0],y+.3,c[1],0xffffff,12,3); shake(1); } } return; }
    if(G.st===2){ G.gs=1; G.by=y+SNR; G.bv+=SNS[ph]*sl*dt*Math.min(1,.35+G.t*1.2); G.W.forEach(q=>{ if(q.on && G.bv>q.v-SNR*.8){ q.on=false; q.bs.forEach(s=>{ s.on=false; s.mesh.visible=false; }); if(nwSnd()){ tone(700,.12,.1,"square"); const c=F.P(q.v,0); fx(c[0],y+1,c[1],0x9fe4ff,12,3.4); } } });
      if(near && a<vE && a<G.bv+SNR*.78 && a>G.bv-SNR && p.y<y+2*SNR){ G.fz=0.7; if(nwSnd()){ tone(150,.35,.2,"sawtooth"); } return; }
      if(G.bv>vE-SNR*.6){ G.st=3; G.t=0; if(nwSnd()){ const c=F.P(G.bv,0); fx(c[0],y+1,c[1],0xffffff,22,4.5); shake(1); tone(80,.4,.25,"square"); } } return; }
    if(G.st===3 && a<v0+1.0 && G.t>1) G.reset(); };
  G.draw=(dt,Tc)=>{ const vis=G.st===1||G.st===2, c=F.P(G.bv,0); ball.visible=vis; wr.visible=vis; if(vis){ ball.scale.setScalar(G.gs||1); wr.scale.setScalar(G.gs||1); wr.position.set(c[0], G.by+Math.abs(Math.sin(Tc*9))*.05, c[1]); arms.forEach((a,i)=>{ a.rotation.z=(i?-1:1)*(.75+Math.sin(Tc*11+i)*.28); }); ball.position.set(c[0], G.by, c[1]); if(G.st===2){ const ax=new THREE.Vector3(F.d[1],0,-F.d[0]); ball.rotateOnWorldAxis(ax, SNS[ph]*dt/SNR); } } if(vis && G.st) TW.t2.camT={d:3.0, p:.3, y:y+1.2}; const pa=uvOf(F,TW.p)[0]; G.W.forEach(q=>{ const ps=pa>q.v+.35, o=ps?.13:.97; q.wm.opacity+=(o-q.wm.opacity)*Math.min(1,dt*10); q.wm.depthWrite=!ps; q.gf.forEach(m=>{ m.visible=!ps && q.on; }); }); if(vis){ const o=G.fz>0?.95:inWay(ball.position,SNR*.9)?.34:1; BM.opacity+=(o-BM.opacity)*Math.min(1,dt*16); BM.depthWrite=BM.opacity>.6; } shd.position.set(c[0], vis?y+0.03:-90, c[1]); shd.material.opacity=BM.opacity<.6?0:G.st===1?Math.min(.5,G.t*1.4):.3; };
  nwAdd(W, G); }};

/* 🎹 별 피아노 — 별이 폴짝폴짝 치는 차례를 보고, 같은 차례로 밟기 → 오로라 다리가 열림 (틀려도 안 떨어짐 · 다시 들려줌) */
const PIN=[2,3,4], PIC=[[0xff2f5a,523,"♥"],[0xffb200,659,"★"],[0x10b86a,784,"♣"],[0x2f7bff,988,"♦"]];
E.piano = {len:(z,ph)=>0.8+4.6+4.5+1.0, make(W, ph){ const y=W.y, v0=W.v, F=W.F, G={k:"piano", sp:nwSp(W, v0+0.4), v0, K:[], seq:[], st:"idle", i:0, t:0}, vb=v0+5.4; G.ve=vb+4.6;
  walk(W, v0, v0+0.8, y, 0.9, {col:COL.rest}); walk(W, v0+0.8, vb, y, 1.75, {pat:"stone"}); net(W, vb, vb+4.5, y, G.sp, "piano"); for(let i=0;i<3;i++){ const a=vb+0.02+i*1.5, s=BX(W, a, a+1.46, -0.7, 0.7, y-0.18, y, "solid", "#ffffff"); noArt(s.mesh); const m=new THREE.MeshStandardMaterial({color:[0x7dffd0,0x9fd0ff,0xd2a8ff][i], emissive:[0x18c890,0x2f7fe0,0x8a4fe0][i], emissiveIntensity:.5, transparent:true, opacity:0, roughness:.2}); s.mesh.material=m; s.eg=edgeOf(s); s.on=false; rt(s,"piano"); (G.br=G.br||[]).push(s); } W.v=vb+4.5; walk(W, W.v, W.v+1.0, y, 0.9, {col:COL.rest}); W.v+=1.0;
  [[2.7,-1.12],[2.7,1.12],[4.6,-1.12],[4.6,1.12]].forEach((q,k)=>{ const c=F.P(v0+q[0],q[1]), [col,fq,ch]=PIC[k], m=new THREE.MeshStandardMaterial({color:col, emissive:col, emissiveIntensity:.12, roughness:.4}), b=nwM(rbox(1.14,0.16,1.14,0.07), m, c[0],y+0.06,c[1]); const tx=canvasTex(128,128,g=>{ g.clearRect(0,0,128,128); g.font="108px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.lineWidth=10; g.strokeStyle="rgba(0,0,0,.25)"; g.strokeText(ch,64,70); g.fillStyle="#fff"; g.fillText(ch,64,70); }); const t=nwM(new THREE.PlaneGeometry(0.96,0.96), lampC(0xffffff,{map:tx, transparent:true, depthWrite:false}), 0,0.09,0, b); t.rotation.x=-Math.PI/2; t.rotation.z=Math.atan2(-F.d[0],-F.d[1]); t.renderOrder=2;
    /* 빛기둥 */ const pm=lampC(col,{transparent:true, opacity:0, depthWrite:false, side:THREE.DoubleSide, map:nwBeam(), fog:false}), pl=nwM(new THREE.CylinderGeometry(0.5,0.46,1.3,24,1,true), pm, c[0],y+.78,c[1]); pl.renderOrder=4; G.K.push({c, v:v0+q[0], w:q[1], m, b, pm, fq, k:0, in:false}); });
  /* 오선 + 건반 둘레 */ { const pg=new THREE.Group(); addG(pg); const ln=mc("#58b8b0",{roughness:.8}), wh=mc("#ffffff",{roughness:.4}), al=Math.abs(F.d[0])>.5; for(let k=0;k<5;k++){ const w=-.28+k*.14, c=F.P(v0+3.65,w); nwM(new THREE.BoxGeometry(al?3.9:.025,.012,al?.025:3.9), ln, c[0],y+.012,c[1], pg); } G.K.forEach(q=>{ nwM(rbox(1.3,.1,1.3,.09), wh, q.c[0],y+.02,q.c[1], pg); }); fuse(pg); }
  let last=-1; for(let i=0;i<PIN[ph];i++){ let k; do{ k=Math.floor(W.R()*4); }while(k===last); G.seq.push(k); last=k; }
  /* 치는 별 */ const star=new THREE.Sprite(new THREE.SpriteMaterial({map:nwStar(), transparent:true, depthWrite:false, fog:false})); star.scale.set(0.8,0.8,1); star.raycast=()=>{}; star.renderOrder=6; addG(star); const c0_=F.P(v0+3.65,0);
  /* 몇 개 남았는지 = 점 */ const dots=G.seq.map((k,i)=>{ const q=F.P(vb-0.12, (i-(G.seq.length-1)/2)*0.42); return nwM(sph(0.17), lampC(0x5a6aa8), q[0],y+0.2,q[1]); });
  const SH=0.62, note=(k,vol)=>{ if(nwSnd()){ tone(G.K[k].fq,.4,vol||.14,"triangle"); tone(G.K[k].fq*2,.25,.04,"sine"); } G.K[k].k=1; };
  G.reset=()=>{ G.st="idle"; G.i=0; G.t=0; G.n=-1; G.id=0; G.op=0; G.br.forEach(s=>{ s.on=false; }); }; G.reset();
  G.tick=(dt,Tc,p,v,on)=>{ const [a,w]=uvOf(F,p), near=Math.abs(p.y-y)<3 && Math.abs(w)<3 && a>v0-1.2 && a<vb+7; if(!near){ if(G.st!=="idle"){ G.reset(); } return; } G.t+=dt*(TW.t2.slow?.75:1);
    if(G.st==="idle"){ if(a>v0+0.75 && on){ G.st="show"; G.t=-0.45; G.n=-1; } return; }
    if(G.st==="show"){ const i=Math.floor(G.t/SH); if(G.t>=0 && i!==G.n && i<G.seq.length){ G.n=i; note(G.seq[i]); } if(G.t>SH*G.seq.length){ G.st="play"; G.i=0; G.id=0; G.K.forEach(q=>{ q.in=true; }); } }
    if(G.st==="bad"){ if(G.t>0.8){ G.st="show"; G.t=-0.25; G.n=-1; G.i=0; } }
    if(G.st==="play"){ G.id+=dt; G.K.forEach((q,k)=>{ const h=on && Math.abs(a-q.v)<0.42 && Math.abs(w-q.w)<0.42 && Math.abs(p.y-y)<0.2; if(h && !q.in){ G.id=0; if(G.seq[G.i]===k){ G.i++; note(k,.18); if(nwSnd()) fx(q.c[0],y+.4,q.c[1],PIC[k][0],8,2.4); if(G.i>=G.seq.length){ G.st="open"; G.t=0; G.op=0; } } else { G.st="bad"; G.t=0; q.k=.6; if(nwSnd()) tone(130,.4,.16,"sawtooth"); } } q.in=h; }); if(G.id>7 && G.st==="play"){ G.st="show"; G.t=-0.2; G.n=-1; G.i=0; } }
    if(G.st==="open"){ const k=Math.min(3,Math.floor(G.t/0.22)+1); if(k>G.op){ G.op=k; G.br[k-1].on=true; if(nwSnd()) tone([784,988,1319][k-1],.35,.12,"triangle"); } } };
  G.draw=(dt,Tc)=>{ G.K.forEach(q=>{ q.k=Math.max(0,q.k-dt*2.1); q.m.emissiveIntensity=.12+q.k*.95; q.pm.opacity=q.k*(Math.hypot(TW.p.x-q.c[0],TW.p.z-q.c[1])<1.1?.16:.6); q.b.position.y=y+0.06-(q.in&&G.st!=="show"?0.06:0); }); const show=G.st==="show"; star.visible=show; if(show){ const u=Math.max(0,G.t)/SH, i=Math.min(G.seq.length-1,Math.floor(u)), f=Math.min(1,(u-i)), A=G.t<0||i===0&&f<.0?c0_:G.K[G.seq[i]].c, Bn=G.seq[i+1]!=null?G.K[G.seq[i+1]].c:A, e=Math.max(0,(f-.45)/.55); star.position.set(A[0]+(Bn[0]-A[0])*e, y+0.75+Math.sin(Math.min(1,e)*Math.PI)*1.0+Math.abs(Math.sin(f*Math.PI))*.15, A[1]+(Bn[1]-A[1])*e); star.material.rotation=Math.sin(Tc*8)*.3; }
    dots.forEach((m,i)=>m.material.color.setHex(G.st==="bad"?0xff3b4e:(G.st==="open"||i<G.i)?0x3dffa0:0x5a6aa8)); if(G.st==="show") strip("👀 잘 봐요"); else if(G.st==="play") strip("👉 내 차례 "+G.seq.map((k,i)=>i<G.i?"●":"○").join("")); else if(G.st==="bad") strip("🔁 다시 볼까요?", true); G.br.forEach((s,i)=>{ const o=s.on?.92:0; s.mesh.material.opacity+=(o-s.mesh.material.opacity)*Math.min(1,dt*10); s.mesh.material.depthWrite=s.on; s.eg.material.opacity=s.on?.95:.28; }); };
  nwAdd(W, G); }};
const nwHaz = () => nwT.haz || (nwT.haz=canvasTex(256,128,q=>{ q.fillStyle="rgba(255,50,80,.55)"; q.fillRect(0,0,256,128); q.strokeStyle="rgba(255,190,200,.7)"; q.lineWidth=12; for(let i=-4;i<10;i++){ q.beginPath(); q.moveTo(i*32,140); q.lineTo(i*32+90,-10); q.stroke(); } }));
const nwBeam = () => nwT.beam || (nwT.beam=canvasTex(16,128,q=>{ const r=q.createLinearGradient(0,0,0,128); r.addColorStop(0,"rgba(255,255,255,0)"); r.addColorStop(1,"rgba(255,255,255,1)"); q.fillStyle=r; q.fillRect(0,0,16,128); }));
const nwStar = () => nwT.star || (nwT.star=canvasTex(128,128,g=>{ g.translate(64,64); g.beginPath(); for(let k=0;k<10;k++){ const r=k%2?26:56, a=-Math.PI/2+k*Math.PI/5; g.lineTo(Math.cos(a)*r, Math.sin(a)*r); } g.closePath(); g.fillStyle="#ffe14d"; g.fill(); g.lineWidth=7; g.lineJoin="round"; g.strokeStyle="#fff"; g.stroke(); g.fillStyle="#5a3a00"; g.beginPath(); g.arc(-11,-2,5,0,7); g.arc(11,-2,5,0,7); g.fill(); g.lineWidth=4; g.strokeStyle="#5a3a00"; g.beginPath(); g.arc(0,5,9,.3,2.84); g.stroke(); }));

/* 📦 방패 상자 — 화로가 뜨거운 김을 뿜는 길. 상자 뒤에 딱 붙어 밀고 가면 안 뜨거움 · 옆에서 나오는 김은 멈췄다가 지나가기 · 뛰면 머리가 나와서 앗 뜨거 */
const CRL=[7.4,8.8,10.6], CRV=[[0.42,0.8],[0.36,0.72],[0.3,0.55,0.82]], CRP=2.7, CRO=1.2, CRS=2.3;
E.crate = {len:(z,ph)=>1.0+CRL[ph]+1.6+1.0, make(W, ph){ const y=W.y, v0=W.v, F=W.F, L=CRL[ph], G={k:"crate", sp:nwSp(W, v0+0.4), v0, hot:0, V:CRV[ph].map((q,i)=>({v:v0+1.0+L*q+0.6, ph:0}))}, vD=v0+1.0+L+0.2; /* 첫 김을 안 멈추고 지나온 아이는 다음 김에 걸리게 박자를 맞춤 (밀기만 하면 되는 길이 안 되게) */ { let q=W.R()*CRP; G.V.forEach((x,i)=>{ if(i) q+=1.3-(x.v-G.V[i-1].v)/CRS; x.ph=((q%CRP)+CRP)%CRP; }); } G.ve=v0+E.crate.len(0,ph)-0.8;
  walk(W, v0, v0+1.0, y, 0.95, {col:COL.rest}); walk(W, v0+1.0, v0+1.0+L+1.6, y, 0.95, {pat:"metal"}); walk(W, v0+1.0+L+1.6, v0+E.crate.len(0,ph), y, 0.95, {col:COL.rest}); W.v=v0+E.crate.len(0,ph);
  /* 상자 (얼굴은 아이 쪽) */ const s=BX(W, v0+1.9, v0+3.0, -0.72, 0.72, y, y+1.34, "solid", "#ffffff", {noWalk:1}); noArt(s.mesh); s.mesh.geometry=rbox(Math.abs(F.d[0])>.5?1.1:1.44,1.34,Math.abs(F.d[0])>.5?1.44:1.1,0.09); s.mesh.material=mc("#4fb3c8",{roughness:.45}); { const g=new THREE.Group(); g.rotation.y=ryOf(F)+Math.PI; s.mesh.add(g); const br=mc("#ffc24a",{metalness:.25,roughness:.4}), blk=mc("#1c2440"); [[-.66,0],[.66,0]].forEach(q=>nwM(new THREE.BoxGeometry(0.14,1.36,1.14), br, q[0],0,0, g)); [-.6,.6].forEach(q=>nwM(new THREE.BoxGeometry(1.5,0.14,1.16), br, 0,q*1.022,0, g)); [-.24,.24].forEach(q=>{ const w=nwM(sph(0.17), mc("#ffffff"), q,.12,.55, g); w.scale.z=.45; const b=nwM(sph(0.09), blk, q,.12,.62, g); b.scale.z=.5; }); const mo=nwM(new THREE.TorusGeometry(0.15,0.035,6,14,Math.PI), blk, 0,-.12,.56, g); mo.rotation.z=Math.PI; const key=new THREE.Group(); key.position.set(0,0.72,0); g.add(key); nwM(cyl(0.05,0.05,0.22,8), br, 0,.1,0, key); [-.15,.15].forEach(q=>{ const m=nwM(new THREE.TorusGeometry(0.13,0.05,6,14), br, q,.28,0, key); }); fuse(key); { const wd=mc("#8fdcea",{roughness:.5}), dk=mc("#2f7f96"), gd=br; [-.4,0,.4].forEach(q=>nwM(new THREE.BoxGeometry(.05,1.0,1.12), dk, q,0,0, g)); [[-.66,-.6],[.66,-.6],[-.66,.6],[.66,.6]].forEach(q=>[-.585,.585].forEach(zz=>nwM(sph(.05), dk, q[0],q[1],zz, g))); const hb=nwM(cyl(.045,.045,.86,12), gd, 0,.2,-.66, g); hb.rotation.z=Math.PI/2; [-.4,.4].forEach(q=>{ const c=nwM(cyl(.04,.04,.14,8), gd, q,.2,-.6, g); c.rotation.x=Math.PI/2; }); [-1,1].forEach(q=>{ const sd=nwM(cyl(.34,.34,.05,18), gd, q*.735,0,0, g); sd.rotation.z=Math.PI/2; const s2=nwM(cyl(.2,.2,.07,14), dk, q*.735,0,0, g); s2.rotation.z=Math.PI/2; for(let k=0;k<8;k++){ const a=k*Math.PI/4, t=nwM(new THREE.BoxGeometry(.05,.12,.12), gd, q*.735,Math.cos(a)*.37,Math.sin(a)*.37, g); t.rotation.x=-a; } }); const lid=nwM(new THREE.BoxGeometry(1.2,.03,.9), wd, 0,.7,0, g); } fuse(g); G.key=key; }
  /* 화로 문 */ const gt=BX(W, v0+1.0+L+1.15, v0+1.0+L+1.45, -1.0, 1.0, y, y+2.3, "solid", "#ffffff", {noWalk:1}); noArt(gt.mesh); gt.mesh.material=mc("#7a4a2a",{roughness:.5}); const face=new THREE.Group(); { const c=F.P(v0+1.0+L+1.12,0); face.position.set(c[0],y,c[1]); face.rotation.y=ryOf(F)+Math.PI; addG(face); } const cop=mc("#d98a3a",{metalness:.3,roughness:.4}), hotM=lampC(0xff5a1f), rm=nwM(new THREE.TorusGeometry(0.62,0.14,10,28), cop, 0,1.15,.06, face), mouth=nwM(new THREE.CircleGeometry(0.6,26), hotM, 0,1.15,.07, face); [-.78,.78].forEach(q=>nwM(cyl(0.14,0.14,2.5,10), cop, q,1.25,0, face)); nwM(new THREE.BoxGeometry(2.1,0.2,0.3), cop, 0,2.38,0, face); { const dk=mc("#4a2c1c",{roughness:.6}), gl=mc("#ffc24a",{metalness:.3,roughness:.35}), wt=mc("#fff6e0"); for(let k=0;k<10;k++){ const a=k*Math.PI/5+.3; nwM(sph(.055), gl, Math.cos(a)*.62,1.15+Math.sin(a)*.62,.2, face); } [-.3,-.1,.1,.3].forEach(q=>nwM(cyl(.03,.03,1.0,6), dk, q,1.15,.14, face)); [-.78,.78].forEach(q=>[.35,1.15,1.95].forEach(h=>nwM(cyl(.18,.18,.1,12), gl, q,h,0, face))); const dl=nwM(cyl(.24,.24,.08,20), gl, 0,2.38,.12, face); dl.rotation.x=Math.PI/2; const df=nwM(cyl(.19,.19,.09,20), wt, 0,2.38,.13, face); df.rotation.x=Math.PI/2; const nd=nwM(new THREE.BoxGeometry(.03,.16,.02), mc("#e8384f"), .04,2.43,.19, face); nd.rotation.z=-.6; [-.55,.55].forEach(q=>{ nwM(cyl(.13,.17,.55,12), cop, q,2.72,0, face); nwM(cyl(.18,.18,.09,12), gl, q,3.0,0, face); }); } const flM=[[-.24,.42,0xffb03a],[.02,.6,0xffd75a],[.26,.4,0xffb03a]].map(([q,h,cl])=>{ const m=nwM(new THREE.ConeGeometry(.17,h,8), lampC(cl), q,.66+h/2,.1, face); return m; }); G.flM=flM; fuse(face);
  /* 단추 (상자가 들어갈 자리) */ const pd=nwM(new THREE.BoxGeometry(Math.abs(F.d[0])>.5?1.2:1.5,0.05,Math.abs(F.d[0])>.5?1.5:1.2), lampC(0xffd23f), 0,0,0); { const c=F.P(vD,0); pd.position.set(c[0],y+0.02,c[1]); }
  /* 시원한 자리 (상자 뒤 그늘) */ const cool=nwM(new THREE.PlaneGeometry(1.7,1.9), lampC(0x3fd0ff,{transparent:true, opacity:.6, depthWrite:false}), 0,-90,0); cool.rotation.x=-Math.PI/2; cool.rotation.z=Math.abs(F.d[0])>.5?Math.PI/2:0; cool.renderOrder=2;
  /* 옆 김 구멍 */ const vg=new THREE.Group(); addG(vg); G.V.forEach(q=>{ const c=F.P(q.v,-1.05), b=nwM(cyl(0.24,0.3,0.5,12), cop, c[0],y+0.55,c[1], vg); b.rotation.set(Math.abs(F.n[1])>.5?Math.PI/2:0,0,Math.abs(F.n[0])>.5?Math.PI/2:0); q.lm=lampC(0x35e07a); const l=F.P(q.v,-1.2); nwM(sph(0.15), q.lm, l[0],y+1.15,l[1]); nwM(cyl(0.05,0.05,1.2,6), cop, l[0],y+0.5,l[1], vg); q.zm=lampC(0xff3b2e,{transparent:true, opacity:0, depthWrite:false}); const z=F.P(q.v,0), t=nwM(new THREE.PlaneGeometry(1.9,0.86), q.zm, z[0],y+0.03,z[1]); t.rotation.x=-Math.PI/2; t.rotation.z=Math.abs(F.d[0])>.5?Math.PI/2:0; t.renderOrder=3; }); fuse(vg);
  const N=lowSpec()?50:110, ps=new Float32Array(N*3), rd=[]; for(let i=0;i<N;i++) rd.push([W.R(),W.R()*2-1,W.R()]); const sg=new THREE.BufferGeometry(); sg.setAttribute("position", new THREE.BufferAttribute(ps,3)); const st=new THREE.Points(sg, new THREE.PointsMaterial({map:nwPuff(), color:0xfff1e0, size:.95, transparent:true, opacity:.55, depthWrite:false})); st.frustumCulled=false; st.raycast=()=>{}; st.renderOrder=5; addG(st);
  G.vst=(q,t)=>{ const u=(tcOf(t)+q.ph)%CRP; return u<CRO?{s:0,left:CRO-u}:u<CRO+0.4?{s:1,left:0}:{s:2,left:0,wait:CRP-u}; }; G.s=s; G.vD=vD;
  const put=()=>bset(F, s, G.cv-0.55, G.cv+0.55, -0.72, 0.72);
  G.reset=()=>{ G.cv=v0+2.45; G.st=0; G.hot=0; G.t=0; G.bl=0; s.on=true; s.mesh.position.y=y+0.67; s.min.y=y; s.max.y=y+1.34; gt.on=true; G.gy=0; put(); }; G.reset();
  G.tick=(dt,Tc,p,v,on)=>{ if(G.bl>0){ G.bl-=dt; v.x=-F.d[0]*7; v.z=-F.d[1]*7; TW.kick=.1; if(G.bl<=0){ caught({to:G.sp, kind:"crate"}); return true; } return; }
    const [a,w]=uvOf(F,p), near=Math.abs(p.y-y)<3 && Math.abs(w)<2.2 && a>v0-1.2 && a<v0+1.0+L+3.4; if(!near){ if(G.cv>v0+2.5) G.reset(); return; } G.near=near;
    if(G.st===0){ const d=inDir(), f=d[0]*F.d[0]+d[1]*F.d[1]; G.push=false; if(on && f>.35 && a+THX>G.cv-0.55-0.07 && a<G.cv-0.4 && Math.abs(w)<0.95){ G.push=true; G.cv=Math.min(vD, G.cv+CRS*dt); put(); if(G.cv>=vD-1e-3){ G.st=1; G.t=0; if(nwSnd()){ tone(110,.25,.25,"square"); tone(330,.2,.12,"triangle"); } } }
      else if(ph===2 && G.cv>v0+2.45 && !(a+THX>G.cv-0.62 && a<G.cv)){ G.cv=Math.max(v0+2.45, G.cv-0.35*dt); put(); } }
    else { G.t+=dt; const k=Math.min(1,G.t/0.5); const h=-1.32*k; s.min.y=y+h; s.max.y=y+1.34+h; s.mesh.position.y=y+0.67+h; G.gy=Math.min(1,G.t/0.7); if(G.gy>.55) gt.on=false; if(k>=1 && s.max.y<=y+0.03) s.on=false; }
    let ex=false, why=0; if(G.st===0 && a>v0+1.12 && a<v0+1.0+L+1.3){ const beh=G.cv-0.55-a, safe=beh>-0.1 && beh<1.75 && p.y-y<0.42; if(!safe) ex=true; }
    for(const q of G.V){ const S=G.vst(q,Tc); if(G.st===0 && S.s===2 && Math.abs(a-q.v)<0.43+THX*.5 && Math.abs(w)<1.1 && p.y<y+1.7){ ex=true; why=1; } }
    G.ex=ex; G.hot=Math.max(0,Math.min(1,G.hot+(ex?dt/(why?0.12:0.3):-dt*3))); if(G.hot>=1){ G.bl=0.45; v.y=5.4; TW.onG=false; TW.coy=0; TW.buf=0; if(nwSnd()){ tone(220,.3,.16,"sawtooth"); fx(p.x,p.y+.6,p.z,0xff7a2e,14,3); } } };
  G.draw=(dt,Tc)=>{ const on=G.st===0; mouth.material.color.setHex(on?(Math.sin(Tc*18)>0?0xff5a1f:0xff8a2e):0x4a3a34); pd.material.color.setHex(on?0xffd23f:0x3dff8a); face.position.y=y-2.5*(G.gy||0); gt.mesh.position.y=y+1.15-2.5*(G.gy||0); G.key.rotation.y+=dt*(G.push?6:.6);
    const cc=F.P(G.cv-0.55-0.92,0); cool.position.set(cc[0], on?y+0.028:-90, cc[1]); G.V.forEach(q=>{ const S=G.vst(q,Tc); q.S=S.s; q.lm.color.setHex(on?[0x35e07a,0xffd23f,0xff3b4e][S.s]:0x35e07a); q.zm.opacity=on?[0,.35,.6][S.s]:0; });
    const P=sg.attributes.position.array, M=N>>1, x0=v0+1.0, x1=v0+1.0+L+1.1; st.visible=on; if(on) for(let i=0;i<N;i++){ const r=rd[i]; let vv, ww, hh; if(i<M){ const u=(r[0]+Tc*(.42+r[2]*.2))%1; vv=x1-(x1-x0)*u; ww=r[1]*.75; hh=.35+r[2]*1.5; const f=G.cv+.55; if(vv<f+.5){ const k=Math.min(1,(f+.5-vv)/1.0); hh+=k*1.5; ww=ww>=0?ww+k*.9:ww-k*.9; if(vv<f-.6) hh=-60; } } else { const q=G.V[i%G.V.length]; if(q.S===0) hh=-60; else { const u=(r[0]+Tc*1.9)%1, a=q.S===1?.28:1; vv=q.v+r[1]*.22*(1+u); ww=-1.0+u*2.4*a; hh=.55+u*r[1]*.45; } } if(hh<-9){ P[i*3+1]=-99; continue; } const c=F.P(vv,ww); P[i*3]=c[0]; P[i*3+1]=y+hh; P[i*3+2]=c[1]; } sg.attributes.position.needsUpdate=true; };
  nwAdd(W, G); }};
const nwPuff = () => nwT.puff || (nwT.puff=canvasTex(64,64,q=>{ const r=q.createRadialGradient(32,32,2,32,32,31); r.addColorStop(0,"rgba(255,255,255,1)"); r.addColorStop(.55,"rgba(255,255,255,.7)"); r.addColorStop(1,"rgba(255,255,255,0)"); q.fillStyle=r; q.fillRect(0,0,64,64); }));

/* 🚀 제트팩 — 꾹 = 위로, 놓으면 아래로. 운석 사이 고리로 지나가기 (해 보기부터 고리가 오르내림) */
const JTL=[8.6,12.4,16.0], JTG=[1,2,3], JTH=[2.5,2.3,2.15];
E.jet = {len:(z,ph)=>1.1+JTL[ph]+2.6, make(W, ph){ const y=W.y, v0=W.v, F=W.F, L=JTL[ph], G={k:"jet", sp:nwSp(W, v0+0.45), v0, eq:false, g:[]}, v1=v0+1.1+L; G.ve=v1+0.4; G.v1=v1;
  walk(W, v0, v0+1.1, y, 0.95, {pat:"stone"}); net(W, v0+1.1, v1, y, G.sp, "jet", 2.6); walk(W, v1, v1+2.6, y, 1.25); W.v=v1+2.6;
  const wp=mc("#dfe5ff",{roughness:.4}), rk=mc("#8a7fc4",{roughness:.95}), rk2=mc("#5d529c",{roughness:.95}), gl=[0xffd23f,0x4de0ff,0xff7ad9]; let hi=W.R()<0.5; for(let i=0;i<JTG[ph];i++){ const gv=v0+1.1+L*((i+1)/(JTG[ph]+1))+(ph?0:.3), h=hi?1.75+W.R()*.4:0.05+W.R()*.3, gp=JTH[ph]; hi=!hi; const o={v:gv, h, gp}; G.g.push(o);
    /* 빨간 빛막 (전: 운석 벽 — 카메라 앞을 통째로 막았음) */ o.pn=[]; const pan=(yA,yB)=>{ if(yB-yA<.12) return; const c=F.P(gv,0), m=nwM(new THREE.PlaneGeometry(3.7,yB-yA), lampC(0xffffff,{map:nwHaz(), transparent:true, opacity:.5, depthWrite:false, side:THREE.DoubleSide}), c[0],(yA+yB)/2,c[1]); m.rotation.y=ryOf(F)+Math.PI; m.renderOrder=4; o.pn.push(m); const e=nwM(new THREE.BoxGeometry(3.8,.09,.09), lampC(0xff3b4e), c[0],yA<y+h-.1?yB:yA,c[1]); e.rotation.y=ryOf(F); o.pn.push(e); }; pan(y-1.1, y+h-.05); pan(y+h+gp+.05, y+4.9); [-1.95,1.95].forEach(w=>{ const c=F.P(gv,w), pg=new THREE.Group(); pg.position.set(c[0],y+1.9,c[1]); addG(pg); for(let k=0;k<8;k++) nwM(cyl(.1,.1,.775,12), k%2?mc("#ff5d73"):wp, 0,-2.71+k*.775,0, pg); nwM(cyl(.16,.2,.2,12), mc("#3a3f66"), 0,-3.1,0, pg); nwM(sph(.17), mc("#ffd23f",{emissiveIntensity:.7}), 0,3.2,0, pg); fuse(pg); o.pn.push(pg); }); [-3.1,3.3].forEach((w,q)=>{ const c=F.P(gv+(q?1.4:-1.1),w), m=nwM(new THREE.IcosahedronGeometry(.5,0), q?rk:rk2, c[0],y+.4+q*1.7,c[1]); m.scale.set(1.2,.85,1); });
    const c=F.P(gv,0), r=nwM(new THREE.TorusGeometry(gp*.46,0.1,8,34), lampC(gl[i%3]), c[0],y+h+gp/2,c[1]); r.rotation.y=ryOf(F); o.r=r; }
  /* 등에 메는 제트팩 */ const pk=new THREE.Group(); addG(pk); const wh=mc("#f2f5ff",{roughness:.35}), rd=mc("#ff4f68"); const nv=mc("#3a3f66",{roughness:.5}), sk=mc("#4fc3ff",{roughness:.35}); nwM(rbox(.3,.34,.12,.05), nv, 0,.56,-.21, pk); nwM(sph(.05), lampC(0x6dff9a), 0,.64,-.275, pk); [-.17,.17].forEach(q=>{ nwM(cyl(0.095,0.095,0.34,14), wh, q,.56,-.27, pk); nwM(cyl(0.098,0.098,0.06,14), sk, q,.5,-.27, pk); const nc=nwM(new THREE.ConeGeometry(0.096,.15,14), rd, q,.8,-.27, pk); nwM(cyl(0.05,0.085,0.09,12), nv, q,.35,-.27, pk); const fi=nwM(rbox(.03,.16,.12,.01), rd, q*1.62,.45,-.28, pk); fi.rotation.z=q>0?-.35:.35; }); fuse(pk); const fl=[-.17,.17].map(q=>{ const m=nwM(new THREE.ConeGeometry(0.1,0.7,12), lampC(0xff8a2a,{transparent:true, opacity:.92, depthWrite:false}), q,0,-.27, pk); m.rotation.x=Math.PI; const n=nwM(new THREE.ConeGeometry(0.055,0.44,10), lampC(0xfff3a0,{depthWrite:false}), 0,-.11,0, m); n.renderOrder=3; return m; });
  G.reset=()=>{ G.eq=false; G.bl=0; G.th=0; G.g.forEach(q=>{ q.ok=0; }); }; G.reset();
  G.tick=(dt,Tc,p,v,on)=>{ if(G.bl>0){ G.bl-=dt; v.x=-F.d[0]*4.5; v.z=-F.d[1]*4.5; TW.kick=.1; TW.jcut=false; hero.g.rotation.x=0; if(G.bl<=0){ caught({to:G.sp, kind:"jet"}); return true; } return; }
    const [a,w]=uvOf(F,p), hh=p.y-y; if(a>v0-0.1 && a<v0+1.3 && on && Math.abs(hh)<.3 && Math.abs(w)<1.5){ if(!G.eq && nwSnd()){ tone(440,.08,.08,"square"); tone(660,.1,.08,"square"); } G.eq=true; } else if(a<v0-0.8 || a>v1+2.7 || Math.abs(w)>4 || hh<-3 || hh>7) G.eq=false;
    if(!G.eq) return; if(a>v1+0.2 && on){ G.th=0; return; }
    if(!on && !TW.climb && a>v0+0.4){ TW.jcut=false; TW.t2.nwF=.05; const u=!!TW.jh; G.th+=((u?1:0)-G.th)*Math.min(1,dt*14); v.y+=TG*dt+(u?15:-11.5)*dt; v.y=Math.max(-4.0,Math.min(4.3,v.y)); if(hh>4.3 && v.y>0) v.y=0; if(u && nwSnd()){ G.sn=(G.sn||0)-dt; if(G.sn<=0){ G.sn=.11; tone(95+Math.random()*30,.13,.06,"sawtooth"); } }
      if(Math.abs(w)>1.75){ const k=Math.sign(w)*(Math.abs(w)-1.75); p.x-=F.n[0]*k; p.z-=F.n[1]*k; }
      for(const q of G.g){ const dv=a-q.v; if(Math.abs(dv)<0.72 && (hh<q.h-0.12 || hh+THY>q.h+q.gp+0.14)){ G.bl=0.5; v.y=2.5; if(nwSnd()){ tone(140,.35,.2,"sawtooth"); fx(p.x,p.y+.6,p.z,0xffe14d,12,3); } return; } if(!q.ok && dv>0.7){ q.ok=1; q.r.userData.t=1; if(nwSnd()){ tone(880,.1,.1,"triangle"); tone(1320,.18,.1,"triangle"); fx(q.r.position.x,q.r.position.y,q.r.position.z,0xffffff,10,3); } } } }
    else G.th*=1-Math.min(1,dt*10); };
  G.draw=(dt,Tc)=>{ pk.visible=G.eq && !TW.fp; if(G.eq){ pk.position.copy(hero.g.position); pk.rotation.y=hero.g.rotation.y; const k=G.th*(.78+Math.sin(Tc*55)*.16); fl.forEach(m=>{ m.scale.set(.6+k*.5,k,.6+k*.5); m.position.y=.31-.35*k; m.visible=k>.1; }); } G.g.forEach((q,i)=>{ const t=q.r.userData.t||0; if(t>0) q.r.userData.t=Math.max(0,t-dt*2); q.r.scale.setScalar(1+Math.sin(Tc*4+i)*.03+t*.35); q.r.material.color.setHex(q.ok?0x3dff8a:gl[i%3]); const pa=uvOf(F,TW.p)[0]; q.pn.forEach(m=>{ m.visible=pa<q.v+.6; }); q.r.visible=pa<q.v+1.2; }); const pa=uvOf(F,TW.p)[0]; if(G.eq && pa>v0+.5 && pa<v1+.6 && Math.abs(TW.p.y-y)<6) TW.t2.camT={d:.6, p:-.27, y:y+1.5}; };
  nwAdd(W, G); }};

/* 🛸 UFO 숨바꼭질 — 꼬마 외계인이 탄 UFO 를 눈으로 쫓기 → 그 UFO 에 올라타면 건너편까지 태워 줌 (다른 UFO 는 텅 비어서 쏙) */
const UFN=[3,4,6], UFD=[0.8,0.64,0.5], UFL=5.4;
E.ufo = {len:(z,ph)=>2.4+0.1+0.75+UFL+0.7+1.8, make(W, ph){ const y=W.y, v0=W.v, F=W.F, G={k:"ufo", sp:nwSp(W, v0+0.6), v0, U:[], st:0, t:0, sw:[]}, vA=v0+2.4+0.1+0.75, vB=vA+UFL; G.ve=vB+1.0; G.vA=vA;
  walk(W, v0, v0+2.4, y, 1.95, {pat:"stone"}); net(W, v0+2.4, vB+0.8, y, G.sp, "ufo", 3.0); const wv=mc("#c9d3ff",{metalness:.35,roughness:.3}), dk=mc("#5663c4",{roughness:.5}), gls=new THREE.MeshStandardMaterial({color:0x9fe8ff, transparent:true, opacity:.42, roughness:.05, depthWrite:false});
  for(let i=0;i<3;i++){ const w=(i-1)*1.42, s=BX(W, vA-0.6, vA+0.6, w-0.6, w+0.6, y-0.3, y, "solid", "#ffffff"); noArt(s.mesh); s.mesh.material=mc("#eef1ff"); s.mesh.geometry=cyl(0.5,0.5,0.1,20); s.on=false; const g=new THREE.Group(); s.mesh.add(g); const b=nwM(sph(0.7), wv, 0,-.08,0, g); b.scale.set(1.05,.3,1.05); const r=nwM(cyl(0.45,0.62,0.12,22), dk, 0,.06,0, g); fuse(g); const lm=[0,1].map(h=>{ const L=[]; for(let k=h;k<8;k+=2){ const a=k/8*6.283; L.push(nwM(sph(0.075), lampC([0xff5d7a,0xffd23f,0x3dff8a,0x4de0ff][k%4]), Math.cos(a)*.66,-.05,Math.sin(a)*.66, g)); } return fuse(g, L, nwT.lb||(nwT.lb=new THREE.MeshBasicMaterial({vertexColors:true}))); }); const dm=nwM(new THREE.SphereGeometry(0.42,18,10,0,Math.PI*2,0,Math.PI/2), gls, 0,.1,0, g); dm.renderOrder=4; const cv=nwM(new THREE.SphereGeometry(0.43,18,10,0,Math.PI*2,0,Math.PI/2), mc("#ff7ac0",{roughness:.4}), 0,.1,0, g); cv.visible=false; G.U.push({s, g, dm, cv, i, w, v:vA, h:0, lm}); rt(s,"ufo"); }
  walk(W, vB+0.7, vB+2.5, y, 1.95); W.v=vB+2.5;
  /* 외계인 */ const al=new THREE.Group(); addG(al); const gr=mc("#5fe06a",{roughness:.5}), bk=mc("#16203a"), wt=mc("#ffffff"); const bd=nwM(sph(0.2), gr, 0,.17,0, al); bd.scale.set(1,1.05,.95); const e=nwM(sph(0.12), wt, 0,.24,.14, al); nwM(sph(0.06), bk, 0,.24,.235, al); [-.08,.08].forEach(q=>{ nwM(cyl(0.015,0.015,.18,5), gr, q,.42,0, al); nwM(sph(0.045), lampC(0xffe14d), q,.52,0, al); }); fuse(al); const arm=nwM(sph(0.06), gr, .21,.2,0, al);
  G.home=Math.floor(W.R()*3); let cur=[0,1,2]; for(let k=0;k<UFN[ph];k++){ let a,b; do{ a=Math.floor(W.R()*3); b=Math.floor(W.R()*3); }while(a===b); G.sw.push([a,b]); }
  const slotW=k=>(k-1)*1.42, D=UFD[ph];
  G.reset=()=>{ G.st=0; G.t=0;  G.at=[0,1,2]; G.r=-1; G.U.forEach((u,i)=>{ u.w=slotW(i); u.v=vA; u.h=0; u.s.on=false; u.tilt=0; }); G.put(true); }; G.put=z=>{ G.U.forEach(u=>{ bset(F,u.s,u.v-0.6,u.v+0.6,u.w-0.6,u.w+0.6); u.s.min.y=y-0.3+u.h; u.s.max.y=y+u.h; u.s.mesh.position.y=y-0.05+u.h; }); }; G.reset();
  /* 자리 a·b 에 있는 UFO 를 서로 바꿈 */ G.tick=(dt,Tc,p,v,on)=>{ const [a,w]=uvOf(F,p), near=Math.abs(p.y-y)<4 && Math.abs(w)<3.6 && a>v0-1.5 && a<vB+3.5; if(!near){ if(G.st) G.reset(); return; } const sl=TW.t2.slow?.7:1; G.t+=dt*sl;
    if(G.st===0){ if(a>v0+0.35 && on){ G.st=1; G.t=0; if(nwSnd()){ tone(880,.1,.08,"square"); tone(1175,.14,.08,"square"); } } return; }
    if(G.st===1){ if(G.t>1.25){ G.st=2; G.t=0;  } return; }
    if(G.st===2){ const lift=0.95; if(G.t<0.3){ G.U.forEach(u=>{ u.h=lift*G.t/0.3; }); G.put(); return; } const T1=G.t-0.3, k=Math.floor(T1/D); if(k<G.sw.length){ if(k!==G.kk){ if(G.kk>=0 && G.kk<k) G.fin(G.kk); G.kk=k; if(nwSnd()) tone(300+k*30,.09,.06,"square"); } const [sa,sb]=G.sw[k], ua=G.U[G.at.indexOf(sa)], ub=G.U[G.at.indexOf(sb)], q=(T1-k*D)/D, e=q*q*(3-2*q), wa=slotW(sa), wb=slotW(sb); ua.w=wa+(wb-wa)*e; ub.w=wb+(wa-wb)*e; ua.v=vA+Math.sin(q*Math.PI)*.55; ub.v=vA-Math.sin(q*Math.PI)*.42; ua.h=lift+Math.sin(q*Math.PI)*.35; ub.h=lift; G.put(); return; }
      if(G.kk>=0){ G.fin(G.sw.length-1); G.kk=-1; } const q=Math.min(1,(T1-G.sw.length*D)/0.35); G.U.forEach(u=>{ u.v=vA; u.h=lift*(1-q); }); G.put(); if(q>=1){ G.st=3; G.t=0; G.U.forEach(u=>{ u.h=0; u.s.on=true; }); G.put(); if(nwSnd()) tone(660,.15,.1,"triangle"); } return; }
    if(G.st===3){ if(on && TW.gnd && G.U.some(u=>u.s===TW.gnd)){ G.r=G.U.findIndex(u=>u.s===TW.gnd); G.st=G.r===G.home?4:5; G.t=0; if(nwSnd()){ if(G.st===4){ tone(784,.12,.12,"triangle"); tone(1175,.2,.12,"triangle"); } else tone(170,.45,.16,"sawtooth"); } } return; }
    if(G.st===4){ const u=G.U[G.r], q=Math.min(1,Math.max(0,(G.t-0.25)/1.9)), e=q*q*(3-2*q); u.v=vA+UFL*e; const wt=slotW(G.at[G.r])*(1-e); u.w=wt; const d=bset(F,u.s,u.v-0.6,u.v+0.6,u.w-0.6,u.w+0.6); if(on && TW.gnd===u.s){ p.x+=d[0]; p.z+=d[1]; } if(q>=1 && a<v0+1.6 && G.t>3.2) G.reset(); return; }
    if(G.st===5){ const u=G.U[G.r]; if(G.t>0.42) u.s.on=false; u.h=G.t>0.42?-Math.min(3,(G.t-.42)*(G.t-.42)*9):Math.sin(G.t*60)*.03; G.put(); if(G.t>0.42 && on && TW.gnd===u.s) TW.onG=false; } };
  G.kk=-1; G.fin=k=>{ const [sa,sb]=G.sw[k], i=G.at.indexOf(sa), j=G.at.indexOf(sb); G.at[i]=sb; G.at[j]=sa; G.U[i].w=slotW(sb); G.U[j].w=slotW(sa); G.U[i].v=G.U[j].v=vA; }; const rs=G.reset; G.reset=()=>{ G.kk=-1; rs(); };
  G.draw=(dt,Tc)=>{ if(G.st===1||G.st===2) strip("👀 외계인을 따라가요"); else if(G.st===3) strip("👉 어디 탔을까?"); const shut=G.st===2 || G.st===3 || (G.st===1 && G.t>0.95), me=G.U[G.home]; G.U.forEach((u,i)=>{ u.cv.visible=shut && !(G.st===3&&false); u.dm.visible=!u.cv.visible; u.g.rotation.y=Tc*1.5+i; u.g.position.y=Math.sin(Tc*3+i*2)*.02; u.lm.forEach((m,k)=>{ m.visible=((Math.floor(Tc*5+i)+k)%2)===0; }); }); if(G.st===5){ G.U.forEach(u=>{ u.cv.visible=false; u.dm.visible=true; }); }
    al.visible=!me.cv.visible; const c=F.P(me.v,me.w), jump=G.st===1?Math.abs(Math.sin(G.t*9))*.28:G.st===4?.05:0; if(G.st===4){ /* 태워 줄 때는 앞쪽 끝에 */ const q=F.P(me.v+.42,me.w+.3); al.position.set(q[0], y+me.h+.02, q[1]); al.scale.setScalar(.85); } else { al.position.set(c[0], y+me.h+.06+jump, c[1]); al.scale.setScalar(1.25); } al.rotation.y=ryOf(F)+(G.st===4?0:Math.PI); arm.position.y=.22+Math.sin(Tc*16)*.09; if(G.st===4){ me.dm.visible=false; } if(G.st>0 && G.st<5) TW.t2.camT={d:1.2, p:0, y:y+1.0}; };
  nwAdd(W, G); }};

/* 🌙 달 걷기 — 둥둥 높이 떠서 멀리 뜀. 떠 있는 동안 옆으로 움직여 유성 그림자(빨간 동그라미)가 없는 반쪽에 내려앉기 */
const MOG=3.9, MOP=2.5, MON=[1,2,2], MOC=[3.2,2.9,2.4], MOW=1.05;
E.moon = {len:(z,ph)=>1.2+MON[ph]*(MOG+MOP)+MOG+1.9, make(W, ph){ const y=W.y, v0=W.v, F=W.F, n=MON[ph], per=MOC[ph], G={k:"moon", sp:nwSp(W, v0+0.5), v0, P:[], per}, vE=v0+1.2+n*(MOG+MOP)+MOG; G.ve=vE+0.4;
  walk(W, v0, v0+1.2, y, 0.95, {pat:"stone"}); net(W, v0+1.2, vE, y, G.sp, "moon", 3.4); let sg=W.R()<0.5?-1:1; const wt=lampC(0xff3b4e,{transparent:true, opacity:.75, depthWrite:false}), fire=mc("#ff8a3a",{emissiveIntensity:.8}), rock=mc("#8d7488",{roughness:.9});
  for(let i=0;i<n;i++){ const a=v0+1.2+MOG+i*(MOG+MOP), c=sg*1.35; sg=-sg; const ms=walk(W, a, a+MOP, y, 1.0, {c, noDecal:1}); noArt(ms.mesh); { const al=Math.abs(F.d[0])>.5, X=al?MOP:2.0, Z=al?2.0:MOP; ms.mesh.geometry=rbox(X,.4,Z,.17); ms.mesh.material=mc("#efe6c4",{roughness:.95}); ms.mesh.position.y=y-.2; const cg=new THREE.Group(); { const q=F.P(a+MOP/2,c); cg.position.set(q[0],y,q[1]); } addG(cg); const g1=mc("#cfc39a",{roughness:.95}), g2=mc("#a89a74",{roughness:.95}), g3=mc("#fbf5dc",{roughness:.9}); [[0,-.55,0,1.0,.5],[.45,-.75,.2,.62,.5],[-.5,-.72,-.25,.66,.5],[.1,-1.15,-.1,.5,.55]].forEach(([x,yy,zz,r,h],k)=>{ const m=nwM(new THREE.IcosahedronGeometry(1,1), k%2?g2:g1, x*X*.4,yy,zz*Z*.5, cg); m.scale.set(r*X*.42,h,r*Z*.42); m.rotation.y=k; }); [[-.62,.3,.27],[.55,-.52,.22],[.78,.55,.15],[-.2,-.72,.16],[-.95,-.5,.13]].forEach(([u,w,r])=>{ const x=al?u*F.d[0]:w*F.n[0], z=al?w*F.n[1]:u*F.d[1]; const m=nwM(cyl(r,r,.02,18), g1, x,.012,z, cg), t=nwM(new THREE.TorusGeometry(r,.045,6,18), g3, x,.012,z, cg); t.rotation.x=Math.PI/2; t.scale.z=.7; }); fuse(cg); }
    const o={v:a+MOP/2, a, c, ph:W.R()*per, z:[]}; [-1,1].forEach(h=>{ /* (v773) 빨간 칸 = 진짜 맞는 자리 (반쪽 전체) — 전: 타원이라 어디까지가 위험한지 헷갈렸음 */ const q=F.P(a+MOP/2, c+h*.5), al=Math.abs(F.d[0])>.5, X9=al?MOP*.95:.95, Z9=al?.95:MOP*.95, rg=nwM(rrGeo(X9,Z9,.13,.07), wt.clone(), q[0],y+.035,q[1]), ds=nwM(rrGeo(X9-.1,Z9-.1,.1,0), wt.clone(), q[0],y+.03,q[1]), wa=nwM(new THREE.PlaneGeometry(.62,.62), lampC(0xffffff,{map:nwBang(), transparent:true, depthWrite:false}), q[0],y+.045,q[1]); [rg,ds,wa].forEach(m=>{ m.rotation.x=-Math.PI/2; m.renderOrder=3; }); wa.rotation.z=Math.atan2(-F.d[0],-F.d[1]); wa.renderOrder=4; const mt=new THREE.Group(); mt.position.set(q[0],-90,q[1]); addG(mt); /* (v773) 금색 고깔처럼 보이던 운석 → 구덩이 난 돌 + 끝이 사라지는 불꼬리 */ const rk=new THREE.Group(); mt.add(rk); nwM(new THREE.IcosahedronGeometry(.44,1), rock, 0,0,0, rk); [[.3,.22,.2,.2],[-.3,-.1,.24,.24],[.05,-.34,-.2,.2],[-.16,.3,-.24,.18]].forEach(c=>nwM(new THREE.IcosahedronGeometry(c[3],1), rock, c[0],c[1],c[2], rk)); [[.2,-.1,.38,.12],[-.36,.16,.1,.1],[.1,.36,.18,.1],[.36,.02,-.2,.11]].forEach(c=>nwM(sph(c[3]), fire, c[0],c[1],c[2], rk)); fuse(rk); [[.47,1.9,.78,0xff6a22,.85],[.33,1.35,.56,0xffc23a,.9]].forEach(([r,h,yy,cl,op])=>{ const m=nwM(new THREE.ConeGeometry(r,h,20,1,true), lampC(cl,{map:nwBeam(), transparent:true, opacity:op, depthWrite:false, side:THREE.DoubleSide}), 0,yy,0, mt); m.renderOrder=4; }); o.z.push({h, q, rg, ds, mt, wa}); }); G.P.push(o); }
  walk(W, vE, vE+1.9, y, 1.2); W.v=vE+1.9;
  /* 반쪽 h 의 때: 0 = 괜찮음 · 1 = 그림자(곧) · 2 = 쿵 */ G.zs=(o,h,t)=>{ const u=(tcOf(t)+o.ph+(h>0?per/2:0))%per; return u<MOW ? {s:1,k:u/MOW,left:MOW-u} : u<MOW+.22 ? {s:2,k:(u-MOW)/.22,left:0} : {s:0,k:0,left:per-u+MOW}; };
  G.reset=()=>{ G.bl=0; }; G.reset();
  G.tick=(dt,Tc,p,v,on)=>{ if(G.bl>0){ G.bl-=dt; v.x=-F.d[0]*4; v.z=-F.d[1]*4; TW.kick=.1; TW.jcut=false; if(G.bl<=0){ caught({to:G.sp, kind:"moon"}); return true; } return; }
    const [a,w]=uvOf(F,p); if(Math.abs(w)>3.6 || a<v0-0.3 || a>vE+1.6 || p.y<y-3 || p.y>y+5.6) return; if(!on && !TW.climb && a>v0+0.1 && a<vE+0.9) v.y+=TG*(TW.t2.wind.k==="feather"?.38:.5)*dt;   /* 깃털 바람과 겹쳐도 똑같이 뜸 */ 
    for(const o of G.P) for(const z of o.z){ const S=G.zs(o,z.h,Tc); if(S.s===2 && z.s0!==2 && nwSnd() && Math.abs(a-o.v)<9){ tone(70,.28,.2,"square"); fx(z.q[0],y+.2,z.q[1],0xffb03a,12,3.6); if(Math.abs(a-o.v)<4) shake(.7); } z.s0=S.s; if(S.s===2 && Math.abs(a-o.v)<1.25 && (w-o.c)*z.h>-0.08 && Math.abs(w-o.c)<1.7 && p.y<y+1.1 && p.y>y-.4){ G.bl=0.55; v.y=6.5; TW.onG=false; TW.coy=0; TW.buf=0; if(nwSnd()) tone(150,.4,.18,"sawtooth"); return; } } };
  G.draw=(dt,Tc)=>{ { const [a,w]=uvOf(F,TW.p); if(a>v0+.3 && a<vE+.8 && Math.abs(w)<4 && TW.p.y>y-3 && TW.p.y<y+5.6) TW.t2.camT={d:2.2, p:.02, y:y+1.2}; } for(const o of G.P) for(const z of o.z){ const S=G.zs(o,z.h,Tc); z.rg.visible=S.s>0; z.ds.visible=S.s===1||S.s===2; z.wa.visible=S.s===1 && (S.k<.55 || Math.floor(S.k*22)%2===0); const k=S.s===1?.12+.88*S.k:1; z.ds.scale.set(k,k,1); z.ds.material.opacity=S.s===2?.97:.5+.35*k; z.rg.material.opacity=.98; z.ds.material.color.setHex(S.s===2?0xffd23f:0xff3b4e); if(S.s===1){ const h=7.5*(1-S.k*S.k); z.mt.position.y=y+.35+h; z.mt.visible=!inWay(z.mt.position,1.1) && camera.position.distanceTo(z.mt.position)>5.5; z.mt.children[0].rotation.set(Tc*5,Tc*4,0); } else z.mt.visible=false; } };
  nwAdd(W, G); }};

/* (v773) 카메라와 아이 사이를 가리거나 카메라 코앞인가 — 그때만 비치게 */
const _iwA=new THREE.Vector3(), _iwB=new THREE.Vector3();
function inWay(c, r){ const cam=camera.position; _iwA.set(TW.p.x-cam.x, TW.p.y+.7-cam.y, TW.p.z-cam.z); const L=_iwA.length()||1; _iwA.multiplyScalar(1/L); _iwB.set(c.x-cam.x,c.y-cam.y,c.z-cam.z); if(_iwB.length()<3.6) return true; const t=_iwB.dot(_iwA); if(t<0 || t>L-.2) return false; return _iwB.addScaledVector(_iwA,-t).length()<r+.35; }
/* (v773) ✨ 작은 알갱이 효과 (먼지 · 반짝 · 불똥) — 28개를 돌려 씀 · 자동 선수일 때는 안 함 */
const lowSpec = () => { try{ return LOW || OLDDEV || PLV()>=2; }catch(e){ return false; } };
function fx(x,y,z,col,n,sp){ const T=TW.t2; if(!T || (TW.bot && !TW.nwS)) return; if(!T.fx || !T.fx.g.parent){ const g=new THREE.Group(); g.userData.core=1; towerG.add(g); T.fx={g,i:0,L:[]}; for(let k=0;k<28;k++){ const m=new THREE.Mesh(sph(0.1), new THREE.MeshBasicMaterial({color:0xffffff})); m.visible=false; m.raycast=()=>{}; g.add(m); T.fx.L.push({m,t:9,v:[0,0,0]}); } }
  n=lowSpec()?Math.ceil(n/2):n; sp=sp||2.5; for(let k=0;k<n;k++){ const q=T.fx.L[T.fx.i++%T.fx.L.length], a=Math.random()*6.283, u=.3+Math.random()*.9; q.t=0; q.l=.45+Math.random()*.3; q.v=[Math.cos(a)*sp*u*.7, sp*(.5+Math.random()*.9), Math.sin(a)*sp*u*.7]; q.m.position.set(x,y,z); q.m.material.color.setHex(col); q.s=.7+Math.random()*.9; q.m.visible=true; } }
const RMO=()=>{ try{ return matchMedia("(prefers-reduced-motion:reduce)").matches; }catch(e){ return false; } };
function shake(k){ const T=TW.t2; if(!T || !T.camK || (TW.bot && !TW.nwS) || RMO()) return; T.camK.s=Math.max(T.camK.s||0,k); }   /* 쿵! (0.3초) */
function fxTick(dt){ const X=TW.t2.fx; if(!X) return; for(const q of X.L){ if(q.t>=9) continue; q.t+=dt; if(q.t>q.l){ q.t=9; q.m.visible=false; continue; } q.v[1]-=7*dt; q.m.position.x+=q.v[0]*dt; q.m.position.y+=q.v[1]*dt; q.m.position.z+=q.v[2]*dt; q.m.scale.setScalar(q.s*(1-q.t/q.l)); } }
/* (v773) 🛟 안전장치 — 사용자 12-28 「기믹마다 버그가 있을 확률이 무조건 있단말이지?」
   기믹 하나에서 오류가 나도 탑이 안 멈춤: 그 기믹만 끄고, 그 자리에 노란 다리를 놓고, 기믹 앞에서 다시 · 오류는 GUARD 가 기록 (선생님 관리창에서 보임) */
function nwRep(g, e){ try{ GUARD.report("t2gim", g.k+" "+(e && e.message), {f:g.fl, st:String(e && e.stack||"").slice(0,300)}); }catch(_){ } console.warn("t2 기믹 고장", g.k, e); }
function nwBroke(g, e){ const T=TW.t2, p=TW.p; nwRep(g, e); g.dead=1; const bad=!isFinite(p.x+p.y+p.z+TW.v.x+TW.v.y+TW.v.z), pa=bad?0:uvOf(g.F,p)[0], me=bad || (TW.cp===g.fl && Math.abs(p.y-g.y)<6 && pa>(g.v0!=null?g.v0:g.v)-1.5 && pa<(g.ve!=null?g.ve:0)+3);   /* me = 내가 지금 이 기믹에 있음 (다른 층 것이 고장 나면 조용히 다리만) */ try{ hero.act="idle"; const v0=(g.v0!=null?g.v0:g.v)+0.2, v1=(g.ve!=null?g.ve:v0+16)+0.4, a=g.F.P(v0,-0.7), b=g.F.P(v1,0.7), y=g.y; const keep=B && B.f; B.f=g.fl; const s=tagS(twBox([Math.min(a[0],b[0]),y-0.24,Math.min(a[1],b[1])],[Math.max(a[0],b[0]),y+0.02,Math.max(a[1],b[1])],"solid",null)); B.f=keep; s.fl=g.fl; s.mesh.material=mc("#ffd23f"); s.mesh.userData.art=1; s.mesh.userData.fl=g.fl; if(T.flG[g.fl]) T.flG[g.fl].add(s.mesh); if(T.flS[g.fl]) T.flS[g.fl].push(s); if(T.Sall!==TW.S) T.Sall.push(s); if(TW.S.indexOf(s)<0) TW.S.push(s);
    /* 길을 막던 벽(얼음벽 · 화로 문)은 치움 */ T.Sall.forEach(q=>{ if(q!==s && q.fl===g.fl && q.min && q.kind==="solid" && q.max.y>y+0.6 && q.min.y<y+1.2){ const c=uvOf(g.F,{x:(q.min.x+q.max.x)/2, z:(q.min.z+q.max.z)/2}); if(c[0]>v0-0.5 && c[0]<v1+0.5 && Math.abs(c[1])<2){ q.on=false; q.mesh.visible=false; } } }); }catch(x){ console.warn("t2 다리", x); }
  if(!isFinite(p.x+p.y+p.z)){ p.set(0,0,0); TW.v.set(0,0,0); } if(!me) return false; const sp=TW.cp===g.fl && g.sp; if(sp) spawnAt(sp.x, sp.y, sp.z, sp.f, true); else padSpawn(TW.cp, true); if(!TW.bot){ hint("sur","🛠️","기믹이 고장 났어요 — 다리를 놓았어요!",2600); } return true; }
T2.nwBroke=nwBroke;
/* 새 기믹을 넘으면 — 금빛 반짝 + 도레미 (한 번) */
function nwOk(){ const T=TW.t2, p=TW.p; if(!TW.onG) return; for(const G of T.nw){ if(G.okd || G.ve==null || G.fl!==TW.cp) continue; const [a,w]=uvOf(G.F,p); if(a>G.ve && a<G.ve+3 && Math.abs(w)<2.4 && Math.abs(p.y-G.y)<.6){ G.okd=1; [523,659,784].forEach((f,i)=>setTimeout(()=>tone(f,.16,.09,"triangle"), i*85)); fx(p.x,p.y+1.3,p.z,0xffd23f,10,3); fx(p.x,p.y+1.0,p.z,0xffffff,5,2.4); } } }

const ST = {};
/* 🔀 갈림길 — 안쪽 = 짧고 어려운 길(큰 틈 둘) · 바깥 = 길고 쉬운 길(작은 틈 넷) · 다시 만남 */
ST.fork = {len:z=>0.8+2*(Math.min(GAP[z]+0.25, JMAX*0.95)+0.6)+0.9, make(W){ const y=W.y, v0=W.v, gH=Math.min(GAP[W.z]+0.25, JMAX*0.95);
  walk(W, v0, v0+0.8, y, 1.6, {pat:"grass"});
  /* 짧고 어려운 길 (안쪽 w=-1.0 · 큰 틈 둘) */ let v=v0+0.8; for(let k=0;k<2;k++){ v+=gH; walk(W, v, v+0.6, y, 0.35, {c:-1.0, col:"#ffe0e6", pat:"warn", noRt:W.forkLong}); v+=0.6; }
  /* 길고 쉬운 길 (바깥으로 크게 돌아감 · 작은 틈 넷) */ const n=4, step=(v-(v0+0.8))/n; let u=v0+0.8; [1.4,2.4,2.4,1.4].forEach((c,k)=>{ const a=u+step*0.35, b=u+step; walk(W, a, b, y, 0.5, {c, col:COL.mint, noRt:!W.forkLong}); if(k===1||k===2){ walk(W, a, b, y, 0.5, {c:c+0.9, col:COL.mint, noRt:true}); } u=b; });
  const end=v; walk(W, end, end+0.9, y, 1.6, {pat:"grass"}); W.v=end+0.9;
  /* (v773) 한가운데 떠 있던 글 표지판(화면의 11%) → 바닥에 그린 화살표 두 개: 빨강 🔥 짧은 길 · 초록 🙂 쉬운 길 */ [[-1.0,"#ff4f68","🔥"],[1.0,"#1fbf6a","🙂"]].forEach(([w,c,e])=>{ const k="fk"+e; if(!nwT[k]) nwT[k]=canvasTex(128,128,g=>{ g.fillStyle=c; g.beginPath(); g.moveTo(64,4); g.lineTo(120,58); g.lineTo(92,58); g.lineTo(92,124); g.lineTo(36,124); g.lineTo(36,58); g.lineTo(8,58); g.closePath(); g.fill(); g.lineWidth=6; g.lineJoin="round"; g.strokeStyle="#fff"; g.stroke(); g.font="44px sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(e,64,86); }); const q=W.F.P(v0+0.42,w*.85), m=nwM(new THREE.PlaneGeometry(.78,.78), new THREE.MeshBasicMaterial({map:nwT[k], transparent:true, depthWrite:false}), q[0],y+.022,q[1]); m.rotation.x=-Math.PI/2; m.rotation.z=Math.atan2(-W.F.d[0],-W.F.d[1]); m.renderOrder=2; }); }};
/* 🚩 바람 읽기 — 깃발이 날리는 쪽으로 세게 미는 돌풍 · 틈 위에서 반대로 꺾기 (위로 갈수록 셈)
   (v755) 사용자 12-18 「옆으로 점프하라했던건 그냥 지나가지게 되어버렸어」 → 발판을 바람 반대쪽 0.35 → 0.7m · 폭 1.1 → 1.0m · 돌풍 1.3 → 2.0초(2.2초마다) · 1.15배 */
/* (v765) 사용자 12-24 「새하늘타워 28층 도전 바람이 너무 쌔서 애들이 못깨는데?」 — 3구역 돌풍 2.76m/초(달리기 4.4)가 2.2초 중 2.0초 → 바람을 1/4만 버티는 아이는 8번에 4번 넘게 떨어짐(재 봄)
   → 위 구역만 약하게 [1.61, 2.19, 2.76, 3.22] → [1.61, 2.0, 2.2, 2.4] · 2.6초 중 1.8초(쉬는 틈 0.8초) · 쉴 때 깃발이 처짐. 발판은 그대로 바람 반대쪽 0.7m 라 안 꺾으면 여전히 못 건넘 */
const GUST=[1.61,2.0,2.2,2.4,2.0,2.1,2.1,2.2], GUSTT=[2.6,1.8]; T2.GUST=GUST; T2.GUSTT=GUSTT;   /* 돌풍 세기(구역마다 m/초) · [주기, 부는 시간] */
ST.windR = {len:z=>(z?3:2)*(GL(z)*0.78+1.2)+1.0, make(W){ const y=W.y, v0=W.v, dir=W.R()<0.5?1:-1, pw=GUST[W.z];
  walk(W, v0, v0+1.0, y, 0.8); let v=v0+1.0; const g=gz(W)*0.78; const zone={min:null, max:null, push:[W.F.n[0]*dir*pw, W.F.n[1]*dir*pw], per:GUSTT[0], on:GUSTT[1], ph:W.R()*2};
  for(let k=0;k<(W.z?3:2);k++){ v+=g; walk(W, v, v+1.2, y, 0.5, {c:-dir*0.7}); v+=1.2; }
  const a=W.F.P(v0+1.0,-2.0), b=W.F.P(v, 2.0); zone.min=[Math.min(a[0],b[0]), y-2, Math.min(a[1],b[1])]; zone.max=[Math.max(a[0],b[0]), y+4, Math.max(a[1],b[1])];
  zone.flags=[]; for(let k=0;k<2;k++){ const q=W.F.P(v0+1.2+k*(v-v0-1.6), -1.4), f=flag(q, y, dir, W.F.n); zone.flags.push(f); }
  (B.gusts=B.gusts||[]).push(zone); zone.fl=B.f; W.v=v; }};
/* 🔴🔵 색 바꾸기 스위치 — 빨강·파랑 중 한쪽만 · 스위치(가운데 노란 판)를 밟을 때마다 바뀜 */
ST.color = {len:()=>0.8+3*(1.2+0.9)+2*(0.9+1.0)+0.8, make(W){ const y=W.y, v0=W.v, grp={r:[], b:[], sw:[], on:"r"}; walk(W, v0, v0+0.8, y, 0.8);
  const seq=["r","sw","b","sw","r"]; let v=v0+0.8; seq.forEach((k,j)=>{ const g=k==="sw"?0.9:1.2; v+=g; if(k==="sw"){ const s=walk(W, v, v+1.0, y+0.05, 0.6, {col:COL.spring, pat:"warn", act:"switch"}); s.t2sw=grp; grp.sw.push(s); v+=1.0; return; }
      const s=BX(W, v, v+0.9, -0.55, 0.55, y-0.3, y, "solid", k==="r"?COL.red:COL.blue); s.mesh.material=new THREE.MeshStandardMaterial({color:k==="r"?0xff5d6c:0x5b8cff, transparent:true, opacity:1, roughness:.5, emissive:k==="r"?0x801020:0x102080, emissiveIntensity:.25}); s.t2col=k; grp[k].push(s); rt(s, "color"); v+=0.9; });
  (B.colors=B.colors||[]).push(grp); grp.fl=B.f; W.v=v; walk(W, v, v+0.8, y, 0.8); W.v+=0.8; }};
/* ⚖️ 시소 — 한쪽에 서면 반대쪽이 올라감(천천히) · 올라간 끝에서 높은 발판으로 */
ST.seesaw = {len:()=>7.8, make(W){ const y=W.y, v0=W.v, L=4.4, N=17, seg=L/N, tilt=0.3;   /* 기울기 0.3 (끝 +0.6m) · 칸 0.26m = 한 칸 턱 0.08 미만이라 걸어 오름 · 높은 발판 +1.85 = 평평하면 못 닿음 */ walk(W, v0, v0+0.5, y, 0.8);
  const sw={segs:[], a:tilt, v0:v0+0.5, L, y, F:W.F, tilt}; for(let k=0;k<N;k++){ const s=BX(W, v0+0.5+k*seg, v0+0.5+(k+1)*seg, -0.6, 0.6, y-0.25, y, "solid", COL.mint); s.ss=sw; s.k=k; s.dx=s.dz=0; sw.segs.push(s); } rt(sw.segs[0], "saw0", {sw}); rt(sw.segs[N-1], "saw1", {sw});
  const piv=W.F.P(v0+0.5+L/2, 0), base=new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.9, 4), M(0x8a8f99)); base.position.set(piv[0], y-0.75, piv[1]); addG(base);
  const vh=v0+0.5+L+1.5, yh=y+1.85; walk(W, vh, vh+1.4, yh, 0.7, {pat:"stone", act:"sawTop"}); (B.saws=B.saws||[]).push(sw); sw.fl=B.f; W.v=vh+1.4; W.y=yh; }};
/* 🥁 박자 발판 — 쿵! 소리마다 두 무리가 번갈아 켜짐 · 켜지기 직전에 뛰기 (4구역: 바람·색과 섞음) */
ST.beat = {len:z=>4*(GL(z)*0.6+1.3)+0.8, make(W){ const y=W.y, v0=W.v, per=1.6, g=gz(W)*0.6; let v=v0; const L=[];   /* 판 1.3m = 꾹 점프(3.15m)로 내려앉아도 판 위 */
  for(let k=0;k<4;k++){ v+=g; const s=BX(W, v, v+1.3, -0.55, 0.55, y-0.3, y, "solid", "#fff07a"); s.mesh.material=new THREE.MeshStandardMaterial({color:0xfff07a, transparent:true, opacity:1, emissive:0x806000, emissiveIntensity:.2}); s.beat={per, grp:k%2, on:true}; L.push(s); rt(s, "beat"); v+=1.3; }
  (B.beats=B.beats||[]).push({L, per, fl:B.f}); W.v=v; walk(W, v, v+0.8, y, 0.8); W.v+=0.8; }};
/* 🧱 다가오는 구멍 벽 — 3m 벽이 저쪽에서 천천히 · 구멍(바닥 / 높은 곳)에 맞춰 서거나 뛰어 들어가기 · 부딪히면 밀려남 */
function holeWall(W, n){ const y=W.y, v0=W.v, L=9.0, wd=0.8; walk(W, v0, v0+L, y, wd, {pat:"metal", act:"hole"}); const walls=[];
  for(let i=0;i<n;i++){ const holes=[]; const hs=W.R()<0.5 ? [["low",-0.6],["high",0.25]] : [["high",-0.45],["low",0.4]]; hs.forEach(h=>holes.push(h));
    walls.push({holes, v1:v0+L-0.2, v0:v0-0.25, sp:0.9*SPD[W.z], ph:i*0.5, boxes:[]}); }   /* 끝까지 지나감 (입구에서 기다려도 벽이 지나감) */
  walls.forEach(wl=>{ /* 벽 = 구멍 사이 조각들 (w −0.8 ~ 0.8 · 높이 3m) */ const cut=[]; wl.holes.forEach(([k,c])=>cut.push({k, w0:c-0.3, w1:c+0.3, y0:k==="low"?0:0.9, y1:k==="low"?1.55:2.15}));
    const mk=(w0,w1,y0,y1)=>{ if(w1-w0<0.02 || y1-y0<0.02) return; const s=twBox([0,0,0],[0.3,0.3,0.3],"solid","#ffffff",{noWalk:1}); tagS(s); s.mesh.material=mc("#ff9a3d"); s.hw={wl, w0, w1, y0, y1}; s.dx=s.dz=0; s.min.y=-90; s.max.y=-89.7; s.mesh.position.y=-90;   /* (v769) 제자리로 가기 전에 출발 판 옆(0,0)에 분홍 조각으로 보이던 것 */ wl.boxes.push(s); };
    let w=-wd; cut.sort((a,b)=>a.w0-b.w0).forEach(h=>{ mk(w, h.w0, 0, 3.0); mk(h.w0, h.w1, 0, h.y0); mk(h.w0, h.w1, h.y1, 3.0); w=h.w1; }); mk(w, wd, 0, 3.0); wl.F=W.F; wl.y=y; });
  (B.walls=B.walls||[]).push(...walls.map(w=>Object.assign(w,{fl:B.f}))); W.v=v0+L; }
ST.hole = {len:()=>9.9, make(W){ holeWall(W, 1); walk(W, W.v, W.v+0.9, W.y, 0.8); W.v+=0.9; }};   /* (v769) 끝에 쉬는 판 — 다음 함정을 보고 기다릴 자리 (벽 길에서 기다리면 벽에 밀림) */
ST.hole2 = {len:()=>9.9, make(W){ holeWall(W, 2); walk(W, W.v, W.v+0.9, W.y, 0.8); W.v+=0.9; }};

/* ══════ 깜짝 함정 7가지 ══════ */
const XS = {};
/* 🕳️ 열리는 뚜껑 발판 — 가운데에 내려앉으면 쏙 · 가장자리(0.5m · 4구역 0.3m)는 안 열림 */
XS.lid = {len:z=>GL(z)*0.8+2.2, make(W){ const g=gz(W)*0.8, y=W.y+0.1, e=W.z>=3?0.3:0.5, v=W.v+g, L=2.2; walk(W, v, v+e, y, 0.8, {noDecal:1}); walk(W, v+L-e, v+L, y, 0.8, {noDecal:1});
  const lid=BX(W, v+e, v+L-e, -0.8, 0.8, y-0.35, y, "solid", COL.walk); tDecal(lid,"grass",1.0); lid.t2lid=1; [v+e, v+L-e].forEach(u=>{ const q=BX(W, u-0.01, u+0.01, -0.8, 0.8, y-0.02, y+0.005, "solid", "#3d9a4e", {noWalk:1}); q.on=false; });
  net(W, W.v, v+L, y, "lane", "lid"); W.v=v+L; W.y=y; }};
/* 🧱 숨은 머리 블록 — 꾹 점프면 머리가 닿아 떨어짐 · 톡 짧게 뛰면 밑으로 */
XS.head = {len:()=>1.2+2.5+1.2, make(W){ const y=W.y, ex=TW.t2 && TW.t2.wind.k==="side" ? 0.5 : 0; walk(W, W.v, W.v+1.2+ex, y, 0.8); const v=W.v+1.2+ex, g=2.5-ex;   /* (v769) 옆바람 날 = 맞바람이면 톡 점프로 2.5m 를 못 건너 아예 못 깨던 것 → 틈 2.0m */
 
  const blk=BX(W, v+0.3, v+g-0.4, -0.9, 0.9, y+2.3, y+2.8, "solid", "#fff07a", {noWalk:1}); blk.mesh.visible=false; blk.on=false; blk.t2head={v0:v-1.4, v1:v, F:W.F, y};
  walk(W, v+g, v+g+1.2, y, 0.8, {act:"tap"}); net(W, v, v+g, y, "lane", "head"); W.v=v+g+1.2; }};
/* 💨 도망가는 발판 — 내려앉기 직전 옆으로 스르륵 (늘 같은 쪽) · 미리 꺾어 뛰면 잡힘 */
XS.dodge = {len:z=>GL(z)*0.7+1.2+0.6, make(W){ const y=W.y, g=gz(W)*0.7, v=W.v+g, side=W.R()<0.5?1:-1; const s=BX(W, v, v+1.2, -0.55, 0.55, y-0.3, y, "solid", COL.walk); tDecal(s,"grass",1.0); rt(s, "dodge");
  s.t2dodge={c0:[s.min.x, s.min.z, s.max.x, s.max.z], dir:[W.F.n[0]*side*1.9, W.F.n[1]*side*1.9], t:0, go:0}; s.dx=s.dz=0; net(W, W.v, v+1.2, y, "lane", "dodge"); W.v=v+1.2; walk(W, W.v, W.v+0.6, y, 0.7); W.v+=0.6; }};
/* 💥 쿵 천장 — 지나가면 위에서 블록이 쿵 · 멈칫하면 맞음 */
XS.thud = {len:()=>3.4, make(W){ const y=W.y, v0=W.v; walk(W, v0, v0+3.4, y, 0.9, {pat:"stone", act:"run"}); const c=W.F.P(v0+2.0, 0), m=new THREE.Mesh(rbox(1.6,0.7,1.6,0.08), M(0xa6aebe)); m.position.set(c[0], y+4.5, c[1]); addG(m);
  const s={kind:"t2thud", mesh:m, c, y, trig:W.F.P(v0+2.0,0), F:W.F, st:0, t:0, on:true, min:new THREE.Vector3(c[0]-0.8, y+4.15, c[1]-0.8), max:new THREE.Vector3(c[0]+0.8, y+4.85, c[1]+0.8)}; TW.S.push(tagS(s)); W.v=v0+3.4; }};
/* 🔄 거꾸로 점프대 — 똑같아 보이는 점프대 둘 (스프링 색이 아주 조금 다름) · 하나는 뒤로 퉁 */
XS.rev = {len:()=>5.0, make(W){ const y=W.y, v0=W.v, bad=W.R()<0.5?0:1; walk(W, v0, v0+0.5, y, 1.3);
  [-0.65, 0.65].forEach((c,k)=>{ const sp=BX(W, v0+0.5, v0+1.5, c-0.5, c+0.5, y-0.35, y+0.05, "bounce", COL.spring); sp.pow=16.0; sp.t2rev=k===bad?1:0; if(k!==bad) rt(sp, "spring"); const q=W.F.P(v0+1.0, c), spr=new THREE.Mesh(cyl(0.36,0.36,0.06,16), M(k===bad?0xffb3d9:0xff64ae)); spr.position.set(q[0], y+0.08, q[1]); addG(spr); });
  const y2=y+2.6; walk(W, v0+3.6, v0+5.0, y2, 1.0, {pat:"stone"}); net(W, v0-1.0, v0+3.6, y, "lane", "rev"); W.v=v0+5.0; W.y=y2; }};
/* 🌸 꽃잎 길 — 안 보이는 길 위에 쌓인 꽃잎 */
XS.petal = {len:z=>(z?3:2)*(GL(z)*0.55+1.0), make(W){ let y=W.y; const g=gz(W)*0.55, pm=new THREE.MeshBasicMaterial({color:0xff8fbf, side:THREE.DoubleSide}), pg=new THREE.CircleGeometry(0.07, 6);
  const np=W.z?3:2; for(let k=0;k<np;k++){ y+=0.15; const w=(W.R()-0.5)*0.9, s=BX(W, W.v+g, W.v+g+1.0, w-0.5, w+0.5, y-0.3, y, "solid", "#ffffff"); s.mesh.material=new THREE.MeshStandardMaterial({color:0xffffff, transparent:true, opacity:.02}); rt(s);
    for(let q=0;q<9;q++){ const p=new THREE.Mesh(pg, pm), c=W.F.P(W.v+g+0.1+W.R()*0.8, w-0.4+W.R()*0.8); p.rotation.x=-Math.PI/2; p.rotation.z=W.R()*6; p.position.set(c[0], y+0.01, c[1]); addG(p); } W.v+=g+1.0; }
  net(W, W.v-np*(g+1.0), W.v, W.y, "lane", "petal"); W.y=y; }};

/* 깃발 · 글 팻말 */
function flag(q, y, dir, n){ const G=new THREE.Group(); G.position.set(q[0], y, q[1]); addG(G); const pole=new THREE.Mesh(cyl(0.04,0.04,2.2,6), M(0xffffff)); pole.position.y=1.1; G.add(pole);
  const pv=new THREE.Group(); pv.position.set(0,2.15,0); G.add(pv); const cl=new THREE.Mesh(new THREE.PlaneGeometry(0.9,0.5), new THREE.MeshBasicMaterial({color:0xff4f6d, side:THREE.DoubleSide})); cl.position.set(0.45,-0.25,0); pv.add(cl); G.rotation.y=Math.atan2(-n[1]*dir, n[0]*dir); return {G, cl, pv}; }
function signTxt(x, y, z, txt, col){ const t=canvasTex(560,112,(g,Wd,H)=>{ boardBg(g,Wd,H,col||"#7b6bd6"); g.fillStyle="#4a2f1b"; g.font='38px "Jua","Apple SD Gothic Neo","Noto Sans KR",sans-serif'; g.textAlign="center"; g.textBaseline="middle"; g.fillText(txt,Wd/2,H/2-3,Wd-50); });
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t, depthWrite:false})); s.scale.set(2.4,0.48,1); s.position.set(x,y,z); s.renderOrder=3; addG(s); TW.signs.push(s); return s; }

T2.E = E; T2.ST = ST; T2.XS = XS;

/* ══════ 탑 짓기 ══════ */
/* 층 시작 발판 (모서리) — 아래가 🪜 사다리 기둥 */
function pad(f, y, yLow, kind){ const F=FR(f), W={F}; const climb=yLow!=null && y-yLow>0.7;
  const s=BX(W, -1, 1, -1, 1, yLow!=null ? yLow : y-0.4, y, kind||"cp", B.zc, {i:f, pad:1, climb}); tDecal(s, "grass", 1.0); rt(s, climb ? "climb" : "go");
  if(climb){ const h=y-0.4-yLow; s.mesh.geometry=new THREE.BoxGeometry(1.96,h,1.96); s.mesh.position.y=yLow+h/2; s.mesh.material=twLadder(h); if(s.decal){ s.mesh.remove(s.decal); s.decal=null; }
    const cap=new THREE.Mesh(rbox(2.02,0.4,2.02,0.06), mc(B.zc)); cap.position.set(s.mesh.position.x, y-0.2, s.mesh.position.z); addG(cap); s.t2cap=cap; tDecal({mesh:cap, min:new THREE.Vector3(0,0,0), max:new THREE.Vector3(2.02,0.4,2.02)}, "grass", 1.0); }
  return s; }
/* ☁️ 구름 쉼터 — 지금 넓은 땅을 10·20·30층에 · 둘레 구름 (평평한 그림) · 밑에서는 비쳐 보임 */
let cloudTex=null;
T2.shW = z => z<4 ? 1.6 : 2.9;   /* (v773) 새 기믹은 길이 넓어서(UFO 셋이 나란히) 쉼터 울타리를 바깥으로 */
function shelter(f, y, z){ const F=FR(f), Fp=FR(f-1), Ro=F.R+T2.shW(z), C=TWC, y0=y-0.4, L=[];
  const mat=new THREE.MeshStandardMaterial({color:0x8fdc6a, roughness:.9, emissive:0x1d5a14, emissiveIntensity:.12, transparent:true, opacity:1});
  /* 땅 = 네모 − 사다리 자리(아래층 끝) − 이 층 길 띠 (길 밑에 있는 함정이 땅에 묻히지 않게) */
  const rect=(a,b)=>[Math.min(a[0],b[0]), Math.min(a[1],b[1]), Math.max(a[0],b[0]), Math.max(a[1],b[1])];
  const cuts=[rect(Fp.P(-1.2,-2.4), Fp.P(Fp.L+0.1,2.6)), rect(F.P(1.0,-2.4), F.P(F.L-0.9,2.6))];   /* 아래 면(점프대가 머리를 박지 않게) · 이 층 길 */
  const xs=[C-Ro, C+Ro], zs=[C-Ro, C+Ro]; cuts.forEach(c=>{ [c[0],c[2]].forEach(x=>{ if(x>C-Ro && x<C+Ro) xs.push(x); }); [c[1],c[3]].forEach(z=>{ if(z>C-Ro && z<C+Ro) zs.push(z); }); }); xs.sort((a,b)=>a-b); zs.sort((a,b)=>a-b);
  const inCut=(x,zz)=>cuts.some(c=>x>c[0] && x<c[2] && zz>c[1] && zz<c[3]);
  for(let j=0;j<zs.length-1;j++){ const z0=zs[j], z1=zs[j+1]; if(z1-z0<0.05) continue; let run=null;
    for(let i=0;i<=xs.length-1;i++){ const x0=xs[i], x1=xs[i+1], ok=i<xs.length-1 && x1-x0>0.01 && !inCut((x0+x1)/2,(z0+z1)/2);
      if(ok){ if(run==null) run=x0; } else if(run!=null){ const s=tagS(twBox([run,y0,z0],[x0,y,z1],"solid",null,{noWalk:1})); s.mesh.material=mat; s.t2sh=z; L.push(s); run=null; } } }
  const D=new THREE.Group(); addG(D); const rim=new THREE.MeshStandardMaterial({color:0xffffff, roughness:.8, transparent:true, opacity:1, emissive:0xdfe8ff, emissiveIntensity:.35});
  if(!cloudTex) cloudTex=canvasTex(256,128,(g,W,H)=>{ g.fillStyle="#fff"; [[60,80,46],[118,62,58],[180,82,44],[128,92,40]].forEach(([x,yy,r])=>{ g.beginPath(); g.arc(x,yy,r,0,7); g.fill(); }); });
  const cm=new THREE.SpriteMaterial({map:cloudTex, depthWrite:false, transparent:true});
  for(let k=0;k<16;k++){ const sd=TDIR[k%4], t=((k>>2)-1.5)/1.5*(Ro-1.2), x=C+sd[0]*(Ro+0.3)+(sd[1]?t:0), zz=C+sd[1]*(Ro+0.3)+(sd[0]?t:0), sp=new THREE.Sprite(cm.clone()); sp.scale.set(3.2,1.6,1); sp.position.set(x, y-0.2, zz); D.add(sp); (B.clouds=B.clouds||[]).push(sp); }
  [[C-Ro,C+Ro,C-Ro,C-Ro+0.18],[C-Ro,C+Ro,C+Ro-0.18,C+Ro],[C-Ro,C-Ro+0.18,C-Ro,C+Ro],[C+Ro-0.18,C+Ro,C-Ro,C+Ro]].forEach(([x0,x1,z0,z1])=>{ const s=tagS(twBox([x0,y,z0],[x1,y+0.3,z1],"solid",null,{noWalk:1})); s.mesh.material=rim; });
  /* (v773) 「40층 구름 쉼터」 글자판도 뺌 — 닿으면 위쪽 한 줄로 알려 줌 */
  (TW.grounds=TW.grounds||[]).push({gi:f, y, mat, rim, D, hide:1}); return L; }   /* (v755) hide = 밑에서는 비치지 않고 숨김 (house.html twStep) */
/* 🔔 종 (문지기 칸 끝) */
function bell(W, v, y, z){ const q=W.F.P(v, -1.15), G=new THREE.Group(); G.position.set(q[0], y, q[1]); addG(G); const post=new THREE.Mesh(cyl(0.06,0.06,2.0,6), M(0x8a5a34)); post.position.y=1.0; G.add(post);
  const arm=new THREE.Mesh(new THREE.BoxGeometry(0.6,0.07,0.07), M(0x8a5a34)); arm.position.set(0.25,1.95,0); G.add(arm);
  const b=new THREE.Mesh(new THREE.SphereGeometry(0.28,14,10,0,Math.PI*2,0,Math.PI*0.62), M(0xffd23f,{metalness:.5, side:THREE.DoubleSide})); b.position.set(0.45,1.78,0); b.rotation.x=Math.PI; G.add(b); G.rotation.y=Math.atan2(W.F.d[0], W.F.d[1]);
  const o={x:q[0], y, z:q[1], zn:z, G, b, rung:false}; (B.bells=B.bells||[]).push(o); return o; }
/* ⭐ 숨은 별 — 길 바깥 작은 발판 위 */
function starAt(W, v0, y, i){ const F=W.F, box=(v, w0, w1)=>{ const a=F.P(v-0.7, w0), b=F.P(v+0.7, w1); return [Math.min(a[0],b[0]), Math.min(a[1],b[1]), Math.max(a[0],b[0]), Math.max(a[1],b[1])]; };
  /* 별 받침 자리 — 길·함정과 겹치지 않는 옆자리 (빙글 원판 출구 같은 옆길 피하기) */
  const free=(v, sg)=>{ const q=box(v, sg>0?1.95:-3.35, sg>0?3.35:-1.95); return !TW.S.some(s=>s.min && s.kind!=="floor" && !s.t2sh && s.max.y>y-1.2 && s.min.y<y+2.6 && s.max.x>q[0] && s.min.x<q[2] && s.max.z>q[1] && s.min.z<q[3]); };
  let v=v0, w=2.65; outer: for(const dv of [0,-1,-2,1,-3,-4,2,-5]) for(const sg of [1,-1]){ const vv=v0+dv; if(vv<1.5 || vv>F.L-2.5) continue; if(free(vv, sg)){ v=vv; w=2.65*sg; break outer; } }
  const s=BX(W, v-0.3, v+0.3, w-0.3, w+0.3, y+0.15, y+0.45, "solid", "#ffe680", {noWalk:1, starPad:1});
  if(!window.__t2starTex) window.__t2starTex=canvasTex(128,128,(g,Wd,H)=>{ g.translate(Wd/2,H/2); g.beginPath(); for(let k=0;k<10;k++){ const r=k%2?24:56, a=-Math.PI/2+k*Math.PI/5; g.lineTo(Math.cos(a)*r, Math.sin(a)*r); } g.closePath(); g.fillStyle="#ffd23f"; g.fill(); g.lineWidth=7; g.strokeStyle="#fff"; g.stroke(); });
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:window.__t2starTex, depthWrite:false})); sp.scale.set(0.7,0.7,1); const c=W.F.P(v, w); sp.position.set(c[0], y+1.1, c[1]); sp.renderOrder=4; addG(sp);
  (TW.stars=TW.stars||[]).push({i, sp, x:c[0], y:y+1.1, z:c[1], got:false}); }
/* 칸 계획: 구역마다 칸 2개(모음에서 이번 주 2개) + 문지기 · 면 수 = 섞어서 (긴·짧은·가장 긴 문지기) */
function plan(wk, n){ const Z=[], nz=Math.ceil(n/10);
  for(let z=0; z<nz; z++){ const R=twRand("t2|"+wk+"|z"+z), pool=ZN[z].pool.slice(), a=pool.splice(Math.floor(R()*pool.length),1)[0], b=pool.splice(Math.floor(R()*pool.length),1)[0];
    const lens=(z<2 || z>3 ? [[3,3],[3,3],[3,3]] : [[3,3],[2,4],[4,2]])[Math.floor(R()*3)], f0=z*10, surN=z<4 ? z+1 : 1;   /* 1·2구역은 면이 짧아서 3·3 */
    const lanes=[{k:a, nf:lens[0], strat:null}, {k:b, nf:lens[1], strat:ZN[z].strat[0]}, {k:"gate", gk:ZN[z].gate, nf:4, strat:ZN[z].strat[1]}];   /* 첫 칸 = 함정만 (배우기) · 둘째 칸 = 작전 하나 · 관문 = 작전 하나 */
    let f=f0; lanes.forEach((L,i)=>{ L.f0=f; L.f1=f+L.nf-1; L.z=z; L.i=i; f+=L.nf; });
    /* 깜짝 함정 자리 — 쉼터 바로 앞뒤 면은 빼고 (구역마다 z+1개) */
    const SURZ=[["petal","head"],["lid","dodge"],["lid","thud","rev"],["lid","head","petal","dodge"],["petal","lid"],["head","dodge"],["thud","lid"],["dodge","petal"]][z], sur=[]; const cand=[];
    lanes.forEach((L,i)=>{ if((i===0 && z<2) || (i<2 && z>3)) return;   /* (v773) 새 구역은 문지기 칸에만 하나 (기믹 자리를 뺏지 않게) */ for(let ff=L.f0; ff<=L.f1; ff++){ if((z>0 && ff===f0) || (ff===f0+9 && z<nz-1 && z!==3 /* 1~40층은 예전 40층 탑과 똑같이 */) || ff===L.f0) continue; cand.push(ff); } });   /* 1·2구역 첫 칸은 좁아서 깜짝 함정 없음 */
    for(let k=0;k<surN && cand.length;k++){ const j=Math.floor(R()*cand.length); sur.push({f:cand.splice(j,1)[0], k:SURZ[k%SURZ.length]}); }
    Z.push({z, lanes, sur}); }
  if(T2.force) Z.forEach(q=>{ if(T2.force.z===q.z){ q.lanes[0].k=T2.force.k; q.lanes[0].strat=null; if(q.sur) q.sur=q.sur.filter(x=>x.f>q.lanes[0].f1); } });   /* 재기 도구가 함정 하나를 골라 지음 */
  return Z; }
T2.plan = plan;
T2.build = function(mode){
  /* (v773) 🎯 연습 = 도전 탑과 똑같은 탑에서 고른 칸부터 (T2.pracF = 시작 층) · 자동 선수·시험은 예전 20층 연습 탑 그대로 */
  const PR=mode==="t2p" && T2.pracF!=null && !TW.bot; const MD=PR ? MODES.t2c : MODES[mode]; twFree(); while(towerG.children.length){ const c=towerG.children[0]; towerG.remove(c); }
  Object.assign(TW, {signs:[], stars:[], hiG:null, S:[], cps:[], words:[], mode, hitL:[], secR:[], grounds:[], flatAt:[], secs:[], secsB:[], fr:null, frEnd:[]});
  const wk=TW.seed ? wkKey(TW.seed) : wkKey(), dk=TW.seed||dayKey(), wind=TW.t2wind ? WINDS.find(w=>w.k===TW.t2wind)||windOf(dk) : windOf(dk), n=MD.n, P=plan(wk, n);
  const T=TW.t2={mode, prac:PR ? {f0:T2.pracF|0, max:pracMax()} : null, wk, dk, wind, n, zones:P, lanes:[], laneOf:[], flY:[], shelters:{}, segs:[], tags:[], encs:[], bells:[], gusts:[], colors:[], saws:[], beats:[], walls:[], sur:[], flObj:[], flS:[], top:null};
  B={f:0, ln:-1, z:0, zc:ZN[0].c, seen:{}, seenX:{}, noNet:false, route:[], spd:wind.k==="fast"?1.15:1, wf:wind.k==="feather"?1.08:1, segStart:(W, v, y)=>{ const q=W.F.P(v,0), sp={x:q[0], y, z:q[1], f:W.F.f}; T.segs.push(sp); B.lastSeg=sp; return sp; }};
  const fl=twBox([TWC-40,-0.5,TWC-40],[TWC+40,0,TWC+40],"floor","#7c6cf0"); fl.mesh.visible=false; twIsland(); T.isl0=towerG.children[towerG.children.length-1];
  let y=0.4; const frTop={}, wTop={}; const ys=[];
  const cut=(c0,s0,f)=>{ for(let j=c0;j<towerG.children.length;j++) towerG.children[j].traverse(o=>{ if(o.userData.fl==null) o.userData.fl=f; }); for(let j=s0;j<TW.S.length;j++){ const s=TW.S[j]; if(s.fl==null) s.fl=f; const my=s.max && (s.mv2 && s.mv2.vy ? s.mv2.y+s.mv2.amp : s.mv2 && s.mv2.ay ? s.mv2.y+s.mv2.ay : s.max.y); if(s.max && my<900) frTop[f]=Math.max(frTop[f]==null?-99:frTop[f], my); if(s.max && s.onRt && s.kind!=="cp") wTop[f]=Math.max(wTop[f]==null?-99:wTop[f], my); } };   /* wTop = 밟는 길 가장 높은 곳 */
  let c0=towerG.children.length, s0=TW.S.length; B.f=0; B.z=0; B.zc=ZN[0].c;
  TW.cps[0]=pad(0, y, null, "cp"); cut(c0, s0, 0);
  let laneI=0, starI=0;
  P.forEach(Zo=>{ Zo.lanes.forEach(L=>{ L.id=laneI++; T.lanes.push(L); const LR=twRand("t2|"+wk+"|L"+L.z+"."+L.i); B.ln=L.id; B.z=L.z; B.zc=ZN[L.z].c;
      /* 이 칸 짜기 — ① 면마다 자리(쉼 길 3m · 깜짝 함정 자리 빼고) ② 작전은 들어가는 면 중 가운데에 가까운 곳 ③ 함정 수 = 차례대로 다 들어가는 가장 큰 수 (배우기 → 해 보기 → 꼬기) */
      const faces=[]; for(let f=L.f0; f<=L.f1 && f<n; f++) faces.push(f); if(!faces.length) return;
      const ks=L.k==="gate" ? L.gk : [L.k], surOf=f=>Zo.sur.filter(x=>x.f===f && (mode!=="t2p" || PR || x===P[0].sur[0]));
      const restL=f=>f===0?0.8:2.2;   /* 칸 첫 면 쉼 길 (맨 아래층은 출발 판이 쉼 자리) */
      const room0=faces.map((f,i)=>FR(f).L-2.6-(i===0?restL(f):0)-surOf(f).reduce((a,x)=>a+XS[x.k].len(L.z)+0.6,0));   /* 면 끝 1.6m = 빈 길 (다음 층 길이 머리 위라서 거기서는 함정 없음) */
      let sFace=-1; if(L.strat){ const sl=ST[L.strat].len(L.z)+0.2, mid=(faces.length-1)/2; faces.forEach((f,i)=>{ if(room0[i]>=sl && (sFace<0 || Math.abs(i-mid)<Math.abs(sFace-mid))) sFace=i; }); if(sFace>=0) room0[sFace]-=sl; else console.warn("t2 작전 자리 없음", L.strat, L.f0); }
      const phOf=(j,c)=>{ const nl=Math.max(1, Math.round(c*0.3)), nt=Math.max(1, Math.round(c*0.25)); return j<nl?0:j>=c-nt?2:1; };
      const sim=c=>{ let fi=0, room=room0[0]; for(let j=0;j<c;j++){ const len=E[ks[j%ks.length]].len(L.z, phOf(j,c))+0.2; while(len>room){ fi++; if(fi>=faces.length) return false; room=room0[fi]; } room-=len; } return true; };
      const most=()=>{ let c=L.k==="gate"?9:8; while(c>1 && !sim(c)) c--; return sim(c)?c:0; }; let cnt=most();
      if(L.z>3 && sFace>=0 && cnt<3){ const sl=ST[L.strat].len(L.z)+0.2; room0[sFace]+=sl; const c2=most(); if(c2>cnt){ cnt=c2; sFace=-1; L.strat=null; } else room0[sFace]-=sl; }   /* (v773) 새 기믹은 길어서(달 걷기 19m) 작전까지 넣으면 한 칸에 하나뿐인 주가 있었음 → 그럴 때는 작전을 뺌 */   /* 하나도 안 들어가면 이 칸은 쉼 길만 (면 끝을 넘지 않게) */
      const items=[]; for(let j=0;j<cnt;j++) items.push({k:ks[j%ks.length], ph:phOf(j,cnt)}); L.items=items.map(x=>x.k+x.ph); L.sFace=sFace;
      let fRoom=room0.slice();
      faces.forEach((f, fi)=>{ c0=towerG.children.length; s0=TW.S.length; B.f=f; T.laneOf[f]=L.id; const F=FR(f), W={F, v:1.0, y, z:L.z, R:LR, f};
        T.flY[f]=y; ys[f]=y;
        if(fi===0){ /* 쉼 길 2.2m + 이름 판 */ const rl=restL(f); walk(W, 1.0, 1.0+rl, y, 1.0, {col:COL.rest, pat:"grass"}); laneSign(W, Math.min(1.6, 0.6+rl), y, L.k, B.zc); W.v=1.0+rl; T.tags.push({f, k:L.k, ln:L.id}); }
        const surF=surOf(f), placeSur=()=>{ const x=surF.shift(), sv=W.v; B.noNet=!!B.seenX[x.k]; B.seenX[x.k]=1; XS[x.k].make(W); B.noNet=false; T.sur.push({f, v:sv, k:x.k}); };
        const strat=()=>{ const vs=W.v, ys0=W.y; T.tags.push({f, v:vs, k:L.strat, ln:L.id}); ST[L.strat].make(W); const sp=B.segStart(W, Math.max(1.2, vs-0.4), ys0); sp.k=L.strat; if(!B.seen[L.strat]){ B.seen[L.strat]=1; net(W, vs+0.3, W.v, ys0, sp, L.strat); } };
        /* 이 면 = 함정 몇 개 (자리만큼) + 작전(가운데쯤) + 깜짝 함정(뒤쪽) */
        let room=fRoom[fi]; const mine=[]; while(items.length){ const len=E[items[0].k].len(L.z, items[0].ph)+0.2; if(len>room) break; room-=len; mine.push(items.shift()); }
        const half=Math.ceil(mine.length/2);
        mine.forEach((it,j)=>{ if(j===half && fi===sFace) strat(); if(j===Math.max(1,mine.length-1) && surF.length) placeSur(); const vs=W.v; E[it.k].make(W, it.ph); T.encs.push({f, v:vs, ph:it.ph, k:it.k}); });
        if(fi===sFace && mine.length<=half) strat();
        while(surF.length) placeSur();
        if(fi===Math.floor(faces.length/2)) starAt(W, Math.min(W.v-0.5, F.L-2.5), W.y, starI++);
        /* 면 끝까지 걷는 길 → 다음 층 사다리 */
        (T.fEnd||(T.fEnd=[]))[f]=[+W.v.toFixed(2), +(F.L-1.6).toFixed(2), mine.map(x=>x.k+x.ph).join(","), fi===sFace?L.strat:"", (Zo.sur.filter(x=>x.f===f).map(x=>x.k)).join(","), +W.y.toFixed(2)];
        if(W.v<F.L-0.6) { walk(W, W.v, F.L-0.6, W.y, 0.7); W.v=F.L-0.6; }
        if(L.k==="gate" && fi===faces.length-1) bell(W, F.L-1.6, W.y, L.z);
        cut(c0, s0, f); c0=towerG.children.length; s0=TW.S.length;
        const nf=f+1, shN=nf<n && nf%10===0, top=nf===n; let yq=Math.max(y+1.2, W.y+(shN?2.8:2.2)+(L.z>3?0.6:0));   /* (v773) 새 구역 = 높이 나는 기믹이라 윗층을 조금 더 높이 */ for(let g=nf-4; g<=nf-3; g++) if(frTop[g]!=null) yq=Math.max(yq, frTop[g]+2.9);
        if(shN){ for(let g=nf-4; g<nf; g++) if(wTop[g]!=null) yq=Math.max(yq, wTop[g]+0.4+2.95); }   /* 쉼터 구름판은 안쪽을 다 덮음 → 아래 네 면 어디서 뛰어도 머리가 안 닿게 (점프 머리 높이 2.81m) */
        B.f=nf; if(shN){ B.z=nf/10; B.zc=ZN[B.z].c; }
        if(top){ T.topY=yq; const tp=pad(nf, yq, W.y-0.4, "top"); TW.cps[nf]=tp; trophy(tp, nf, yq, mode==="t2c" || PR); }
        else { TW.cps[nf]=pad(nf, yq, W.y-0.4, "cp"); if(shN){ T.shelters[nf]=shelter(nf, yq, B.z); } }
        cut(c0, s0, nf); y=yq; }); }); });
  T.flY[n]=y; ys[n]=y; TW.top=TW.cps[n]; TW.hy=y; TW.ys=ys; TW.secs=[]; for(let f=0;f<n;f++){ const L=T.lanes[T.laneOf[f]]; TW.secs[f]=L ? L.k : "gaps"; }
  ["gusts","colors","saws","beats","walls","bells","route","clouds","lamps","spk","jel","nw"].forEach(k=>{ T[k]=B[k]||[]; }); T.route.forEach((n,i)=>{ if(n.s) n.s.rti=i; });
  /* 가운데 곧은 기둥 */
  c0=towerG.children.length; twBox([TWC-TCORE,-0.5,TWC-TCORE],[TWC+TCORE,y+3,TWC+TCORE],"solid",null).mesh.visible=false;
  for(let i=0;i<n;i++){ const h=ys[i+1]-ys[i], m=new THREE.Mesh(new THREE.BoxGeometry(TCORE*2, h, TCORE*2), mc("#"+new THREE.Color(twCol(i)).lerp(new THREE.Color(0xffffff), 0.45).getHexString(),{emissiveIntensity:.15, roughness:.8})); m.position.set(TWC, ys[i]+h/2, TWC); m.userData.fl=i; m.userData.core=1; towerG.add(m); TW.hitL.push(m); }
  { const m=new THREE.Mesh(new THREE.BoxGeometry(TCORE*2, ys[0]+0.5, TCORE*2), mc("#ffffff")); m.position.set(TWC, (ys[0]-0.5)/2, TWC); m.userData.core=1; towerG.add(m); TW.hitL.push(m); }
  const capT=new THREE.Mesh(new THREE.ConeGeometry(TCORE*1.5, 2.6, 4), mc("#ffd23f",{emissiveIntensity:.4})); capT.rotation.y=Math.PI/4; capT.position.set(TWC, y+4.3, TWC); capT.userData.core=1; towerG.add(capT);
  TW.blob=twBlob(); TW.blob.rotation.x=-Math.PI/2; TW.blob.renderOrder=3; towerG.add(TW.blob);
  seaMake(T); towerG.traverse(m=>{ if(m.isMesh) m.castShadow=false; });
  /* (v769) 🎨 구역마다 다른 세상 입히기 (tower2-art.js) — 부딪힘은 그대로 · 못 입히면 예전 모습 */ T.Sall=TW.S; T.artPosts=B.artPosts||[]; if(window.T2ART) try{ T2ART.dress(T); }catch(e){ console.warn("t2art", e); }
  /* 층마다 물건 목록 (구역만 그리기 · 움직이기) */
  T.flG=[]; for(let f=0; f<=n; f++){ const G=new THREE.Group(); G.userData.flG=f; T.flG[f]=G; T.flS[f]=[]; }
  towerG.children.slice().forEach(o=>{ const f=o.userData.fl; if(f!=null && !o.userData.core && o!==TW.blob && T.flG[f]) T.flG[f].add(o); }); T.flG.forEach(G=>towerG.add(G));
  TW.S.forEach(s=>{ if(s.fl!=null && T.flS[s.fl]) T.flS[s.fl].push(s); }); T.Sall=TW.S; T.cullZ=-1;
  if(wind.k==="night") T2.nightOn(true);
  return T; };
/* 🏆 꼭대기 — 도전 탑 = 잡으려는 순간 한 층 위로 뿅 (날아가는 트로피) */
function trophy(tp, f, y, fly){ const c=tp.mesh.position, G=new THREE.Group(); G.position.set(c.x, y, c.z); addG(G);
  const base=new THREE.Mesh(cyl(0.18,0.24,0.18,12), M(0xffd23f,{metalness:.4})); base.position.y=0.09; G.add(base); const st=new THREE.Mesh(cyl(0.06,0.06,0.3,8), M(0xffd23f,{metalness:.4})); st.position.y=0.33; G.add(st);
  const cup=new THREE.Mesh(new THREE.SphereGeometry(0.3,16,10,0,Math.PI*2,Math.PI/2,Math.PI/2), M(0xffd23f,{metalness:.5, side:THREE.DoubleSide})); cup.position.y=0.78; cup.rotation.x=Math.PI; G.add(cup); tp.trophy=G;
  if(fly){ /* 진짜 꼭대기 = 한 층 위 작은 판 (처음엔 숨김) */ const F=FR(f), q=F.P(3.0, 0), y2=y+1.3; const s=tagS(twBox([q[0]-0.6,y2-0.35,q[1]-0.6],[q[0]+0.6,y2,q[1]+0.6],"top",null,{i:f+1})); s.mesh.material=mc("#ffd23f"); s.on=false; s.mesh.visible=false; s.mesh.userData.fl=f;
    tp.kind="cp"; rt(s, "top"); tp.t2fly={s, G, x:q[0], y:y2, z:q[1], st:0, t:0}; TW.t2.fly=tp.t2fly; TW.t2.sur.push({f, v:0, k:"troph"}); } }
T2.nightOn = on => { [COL.walk, COL.mint, COL.rest, COL.spring, COL.ice].forEach(c=>{ const m=mc(c); m.emissive.copy(m.color); m.emissiveIntensity=on?0.6:0.03; }); };

/* ══════ 놀이 (규칙) ══════ */
const RK="hyeng_proto_tw2";
function rec(){ const r=store(RK)||{}; r.w=r.w||{}; r.dex=r.dex||{}; r.ti=r.ti||{};
  if(r.ly!==773){ const old=r.ly===769; r.ly=773; const w=r.w[wkKey()]; if(w) Object.keys(w).forEach(m=>{ if(old && m!=="t2c") return; /* 연습 탑은 그대로 */ const q=w[m]; if(q) ["best","gh","zt","zf"].forEach(k=>delete q[k]); }); store(RK, r); }   /* (v769) 함정을 새로 짠 주 — 옛 모양으로 세운 이번 주 시간·👻 만 비움 (별 · 칭호 · 도감 · 구름 발자국은 그대로) */
  return r; }
function recSave(r){ const ks=Object.keys(r.w).sort(); ks.slice(0,-4).forEach(k=>delete r.w[k]); store(RK, r); }
function recWk(r, wk, mode){ const w=r.w[wk]||(r.w[wk]={}); return w[mode]||(w[mode]={}); }
T2.rec = rec;
/* (v773) 사용자 12-28 「연습을 하면 몇층부터 연습할지 근데 아이가 꺤곳까지는 연습을 할 수 있게 해야」
   mx = 도전에서 닿아 본 가장 높은 층(번호) — 주가 바뀌어도 남음. 처음 20층은 누구나 (예전 연습 탑과 같음) */
function mxOf(r){ if(r.mx==null){ let m=0; Object.keys(r.ti||{}).forEach(z=>{ m=Math.max(m,(+z+1)*10); }); Object.values(r.w||{}).forEach(w=>{ const q=w && w.t2c; if(q) m=Math.max(m, q.best?40:0, q.fl|0, q.sv?(q.sv.z|0)*10:0); }); try{ Object.values(TW.rec||{}).forEach(d=>{ if(d && d.t2c) m=Math.max(m, d.t2c.fl|0); }); }catch(e){} r.mx=Math.min(m,79); } return r.mx; }
function lanesNow(){ return [].concat(...plan(wkKey(), MODES.t2c.n).map(Z=>Z.lanes)); }
/* 열린 칸 = 첫 층이 mx 까지인 칸 (막힌 그 칸도 연습할 수 있게) · 끝 = 그 칸 끝 */
function pracMax(){ const m=Math.max(19, mxOf(rec())), L=lanesNow().filter(l=>l.f0<=m).pop(); return L ? L.f1 : 19; }
T2.pracMax=pracMax; T2.mxOf=()=>mxOf(rec());
const zoneOf = f => Math.floor(Math.max(0, Math.min(f, (TW.t2 ? TW.t2.n : 80)-1))/10);
T2.zoneOf = zoneOf;
let AC=null; function tone(fq, dur, vol, type){ try{ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume(); const o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime; o.type=type||"sine"; o.frequency.setValueAtTime(fq,t); g.gain.setValueAtTime(vol||0.12,t); g.gain.exponentialRampToValueAtTime(0.001,t+(dur||0.2)); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+(dur||0.2)+0.02); }catch(e){} }
const el = id => document.getElementById(id);
function elapsed(){ return ((TW.fin ? TW.tEnd*1000 : performance.now()-TW.t0))/1000; }
/* 다시 서기 (자리 + 층) — 모서리 발판이면 발판 가운데 */
function spawnAt(x, y, z, f, quiet){ const p=TW.p; p.set(x, y+0.001, z); TW.v.set(0,0,0); TW.onG=true; TW.gnd=null; TW.coy=0; TW.buf=0; TW.climb=false; TW.kick=0; TW.jcut=false;
  hero.g.position.copy(p); const d=TDIR[f%4]; hero.face=Math.atan2(d[0],d[1]); hero.g.rotation.y=hero.face; TW.side=FR(f).n.slice(); TW.yawTo=Math.atan2(-d[0],-d[1]); if(!TW.bot){ TW.snap=1; } TW.cp=f; TW.t2.lastY=y;
  if(!quiet){ TW.dead++; TW.flash=0.5; try{ SND.plop(); }catch(e){} } TW.lastGY=null; T2.cull(zoneOf(f));
  const T=TW.t2; T.swLast=null; T.colors.forEach(G=>{ if(G.on!=="r"){ G.on="r"; colorSet(G); } }); T.saws.forEach(sw=>{ sw.a=sw.tilt; }); jelMix(T); T.nw.forEach(g=>{ if(g.dead) return; try{ g.reset(); }catch(e){ nwRep(g,e); } }); }   /* 다시 서면 색 스위치·시소도 처음대로 */
function padSpawn(f, quiet){ const c=TW.cps[f]; spawnAt((c.min.x+c.max.x)/2, c.max.y, (c.min.z+c.max.z)/2, f, quiet); }
T2.padSpawn = padSpawn;
function laneNow(){ const T=TW.t2; return T.lanes[T.laneOf[Math.min(TW.cp, T.n-1)]]; }
/* 떨어짐 · 빨간 것 — 도전: 구름 방울(구역마다 한 번 → 그 칸 처음) · 없으면 구역 쉼터 / 연습: 늘 그 칸 처음 */
/* (v769) 떨어진 까닭 — 지금 자리의 함정 규칙 한 줄 (「앗! 떨어졌어요」 만으로는 무엇을 봐야 하는지 몰랐음) */
function whyFall(){ const T=TW.t2, f=Math.min(TW.cp, T.n-1), F=FR(f), v=(TW.p.x-F.cx)*F.d[0]+(TW.p.z-F.cz)*F.d[1]; let b=null; T.encs.concat(T.tags.filter(t=>t.v!=null)).forEach(e=>{ if(e.f===f && e.v-1<=v && (!b || e.v>b.v)) b=e; }); const N=b && NM[b.k]; return N ? N[0]+" "+N[2] : ""; }
T2.whyFall=whyFall; T2.fadeTick=()=>fadeTick();
T2.die = function(msg){ const T=TW.t2; if(!T || TW.fin) return; const L=laneNow(), z=zoneOf(TW.cp), why=TW.bot?"":whyFall(); T.ev=(T.ev||[]).slice(-30); T.ev.push(["die", msg, TW.cp, +TW.p.x.toFixed(1), +TW.p.y.toFixed(1), +TW.p.z.toFixed(1)]);
  T.falls++; T.fallLane[L.id]=(T.fallLane[L.id]|0)+1; T.zf[z]=(T.zf[z]|0)+1; TW.fall++;
  if(TW.bot){ padSpawn(L.f0, true); return; }
  if(T.mode==="t2p"){ padSpawn(L.f0); card("fall", "칸 처음부터 다시!", why||((NM[L.k]||[,""])[1]+" 칸 — 연습 탑은 칸마다 저장돼요")); }
  else if(T.bub[z]){ T.bub[z]=false; padSpawn(L.f0); card("fall", "구름 방울이 받아 줬어요!", why||((L.k==="gate"?"문지기":(NM[L.k]||[,""])[1])+" 칸 처음부터 다시")); try{ tone(660,.18,.1); tone(990,.25,.08); }catch(e){} }
  else { const sf=z*10; padSpawn(sf); card("fall", (sf ? sf+"층 구름 쉼터부터" : "맨 아래부터")+" 다시!", why||((msg?msg+" · ":"")+"방울은 다음 쉼터에서 다시 차요")); }
  if(T.fallLane[L.id]>=4 && !T.slow && !T.slowAsk[L.id]){ T.slowAsk[L.id]=1; setTimeout(slowOffer, 1600); }
  try{ twEmote("😱", true); }catch(e){} T2.hud(); };
/* 깜짝 함정 · 작전 연습 그물 — 방울 안 씀 · 떨어짐으로 안 셈 */
function caught(nt){ const T=TW.t2, L=laneNow(); T.ev=(T.ev||[]).slice(-30); T.ev.push(["net", nt.kind, TW.cp, +elapsed().toFixed(1)]); if(nt.to==="lane") padSpawn(L.f0, TW.bot); else spawnAt(nt.to.x, nt.to.y, nt.to.z, nt.to.f, TW.bot);
  if(TW.bot) return; const k=nt.kind; if(T.nw.length && !SUR[k]){ const n=T.gN||(T.gN={}), id=TW.cp+k; n[id]=(n[id]|0)+1; if(n[id]===6 && !T.slow && !T.slowAsk["g"+L.id]){ T.slowAsk["g"+L.id]=1; setTimeout(slowOffer, 1500); } }
  if(SUR[k]){ const r=rec(), first=!r.dex[k]; r.dex[k]=(r.dex[k]|0)+1; recSave(r); T.caught[k]=1; card("sur", "헉! "+SUR[k][1], first ? "함정 도감에 새로 모았어요 · "+SUR[k][2] : SUR[k][2]); try{ twEmote("😮", true); }catch(e){} }
  else card("fall", "바로 앞에서 다시!", (NM[k]||["","",""])[0]+" "+(NM[k]||[,,""])[2]); }
T2.caught = caught;
/* 층 발판 도착 */
function reach(g){ const T=TW.t2, f=g.i; if(f==null || f<=TW.cp) return; TW.cp=f; TW.best=Math.max(TW.best|0, f);
  if(g.t2fly && !g.t2fly.st){ flyGo(g.t2fly); }
  if(T.prac && f>T.prac.max){ pracEnd(); return; }
  if(!T.prac && !TW.bot && T.mode==="t2c"){ const r=rec(), m=mxOf(r); if(f>m){ r.mx=Math.min(79,f); recSave(r); } }
  if(T.prac && !TW.bot && T.prac.f0===0 && f===20){ const d=dayKey(), R0=TW.rec[d]||(TW.rec[d]={}); if(!R0.pay){ R0.pay=1; try{ TECO.addCoin(30); saveBag(); }catch(e){} store("hyeng_proto_tower", TW.rec); card("bell","20층까지 연습 끝! · 🪙 +30"); } }
  if(g.kind==="top"){ T2.win(); return; }
  /* (v769) 새 면에 올라서면 카메라가 새 길 쪽으로 저절로 돎 — 전: 떨어졌을 때만 돌아서, 층마다(길이 90도 꺾임) 손으로 화면을 끌어야 했고 구멍 벽은 옆에서만 보여 구멍이 안 보였음
     · 방금(1.2초 안) 손으로 화면을 돌리는 중이면 안 건드림 · 1인칭은 그대로 */
  if(!TW.bot && !TW.fp && !TW.cam && performance.now()-(TW.dragAt||0)>1200 && f<T.n){ const d=TDIR[f%4]; TW.side=FR(f).n.slice(); TW.yawTo=Math.atan2(-d[0],-d[1]); TW.snap=1; }
  const L=T.lanes[T.laneOf[Math.min(f, T.n-1)]]; if(f%10===0 && f>0 && f<T.n) shelterAt(f/10);
  else if(L && L.f0===f) tag(L.k, L.k==="gate" ? 2 : 0, L);
  try{ SND.sparkle(); }catch(e){} T2.hud(); }
/* (v773) 80층은 한 번에 하기엔 긺(잘해도 25분쯤) → 쉼터에 닿을 때마다 적어 두고, 나갔다 와도 그 쉼터부터 이어서 (시간·떨어진 횟수도 이어짐 · 이번 주 탑만) */
function svPut(z){ const T=TW.t2; if(TW.bot || T.mode!=="t2c") return; const r=rec(), W=recWk(r, T.wk, T.mode); W.sv={z, t:+elapsed().toFixed(1), f:T.falls, s:T.slow?1:0, zt:T.zt.slice(), zf:T.zf.slice(), rg:Object.keys(T.rung).map(Number), g:T.gh}; recSave(r); }
function svGet(mode){ if(mode!=="t2c") return null; const W=recWk(rec(), wkKey(), mode), q=W.sv; return q && q.z>=1 && q.z<MODES[mode].n/10 ? q : null; }
function svDel(){ const T=TW.t2, r=rec(), W=recWk(r, T.wk, T.mode); if(W.sv){ delete W.sv; recSave(r); } }
T2.svGet=svGet;
function svLoad(q){ const T=TW.t2, z=q.z; TW.t0=performance.now()-q.t*1000; T.t0=TW.t0; T.falls=q.f|0; T.zt=(q.zt||[]).slice(); T.zf=(q.zf||[]).slice(); T.zStart=[]; let a=0; for(let k=0;k<=z;k++){ T.zStart[k]=a; a+=+T.zt[k]||0; } T.zStart[z]=q.t; T.zs=z; T.gh=q.g||""; (q.rg||[]).forEach(k=>{ T.rung[k]=1; }); T.bells.forEach(b=>{ if(T.rung[b.zn]) b.rung=true; }); T.slow=!!q.s; T2.cull(z); padSpawn(z*10, true); TW.best=z*10; if(T.slow) slowOn(); }
/* 🎆 40층 = 반쪽 꼭대기 — 예전 꼭대기(40층) 상은 그대로 여기서 받음 */
function half(){ const T=TW.t2; if(TW.bot) return; const d=dayKey(), R0=TW.rec[d]||(TW.rec[d]={}), m=R0[T.mode]||(R0[T.mode]={}); m.fl=Math.max(m.fl|0, T.n/2); let coin=0; if(!R0.pay){ R0.pay=1; coin=75; try{ TECO.addCoin(coin); }catch(e){} try{ saveBag(); }catch(e){} } store("hyeng_proto_tower", TW.rec);
  card("bell", "🎆 "+(T.n/2)+"층! 절반 왔어요"+(coin?" · 🪙 +"+coin:"")); try{ SND.big(); twConfetti(); twEmote("🎉"); }catch(e){} try{ twSocT=0; publish().catch(()=>{}); }catch(e){} }
function shelterAt(z){ const T=TW.t2; if(T.zs>=z) return; T.zs=z; const t=elapsed(); T.zt[z-1]=+(t-T.zStart[z-1]).toFixed(1); T.zStart[z]=t; const had=T.bub[z]; T.bub[z]=true; T2.cull(z);
  svPut(z); if(z===MODES[T.mode].half) half();
  if(T.prac) card("save", (z*10)+"층 구름 쉼터!"); else if(z!==MODES[T.mode].half) card("save", (z*10)+"층 구름 쉼터, 저장!", "방울이 "+(had?"있어요":"다시 찼어요")+". 다음은 "+ZN[z].nm); try{ SND.win(); }catch(e){} }
/* 🔔 종 */
function ring(b){ const T=TW.t2; if(b.rung) return; b.rung=true; T.rung[b.zn]=1; let i=0; const sw=()=>{ if(!b.G.parent) return; b.b.rotation.z=Math.sin(i*0.9)*0.5*Math.max(0,1-i/24); if(++i<26) setTimeout(sw, 40); }; sw();
  tone(784,.5,.12,"triangle"); setTimeout(()=>tone(1175,.6,.1,"triangle"),160);
  if(TW.bot) return; if(T.prac){ card("bell","🔔 "+(b.zn+1)+"구역 문지기 연습 성공!"); return; } const r=rec(), first=!r.ti[b.zn]; r.ti[b.zn]=1; recSave(r);
  card("bell", "🔔 "+(b.zn+1)+"구역 통과!", first ? "새 칭호 · "+ZN[b.zn].title : ZN[b.zn].nm+" 문지기를 넘었어요");
  try{ if(TWN.on && TWN.path) NET.put(TWN.path+"/"+myCode+"/z", [b.zn+1, Date.now()]).catch(()=>{}); }catch(e){} }
/* 🏆 날아가는 트로피 */
function flyGo(F){ F.st=1; F.t=0; F.sx=F.G.position.x; F.sy=F.G.position.y; F.sz=F.G.position.z; F.s.on=true; F.s.mesh.visible=true; try{ tone(1046,.25,.1); }catch(e){} if(!TW.bot){ const r=rec(), first=!r.dex.troph; r.dex.troph=(r.dex.troph|0)+1; recSave(r); TW.t2.caught.troph=1; card("sur", "뿅! 트로피가 날아갔어요", first ? "함정 도감에 새로 모았어요 · 마지막 점프 하나 더!" : "마지막 점프 하나 더!"); } }
/* 밟은 것 — true = 여기서 끝 (다시 섰음) */
T2.land = function(g, p, v){ const T=TW.t2; if(!T) return false;
  if(g.t2net){ caught(g.t2net); return true; }
  if(g.t2sh!=null && TW.cp<g.t2sh*10){ reach(TW.cps[g.t2sh*10]); }
  if(g.fl!=null && g.fl<TW.cp && T.lastY!=null && T.lastY-g.max.y>1.6){ T2.die("앗! 떨어졌어요"); return true; }   /* 아래층 길·쉼터 땅에 떨어져도 = 떨어짐 */
  if(g.t2lid && g.on){ g.on=false; g.mesh.visible=false; g.lidT=1.6; TW.onG=false; try{ SND.snap(); }catch(e){} }
  if(g.kind==="bounce" && g.t2rev===1){ v.y=g.pow; TW.jcut=false; const d=FR(g.fl).d; v.x=-d[0]*5.2; v.z=-d[1]*5.2; TW.kick=0.7; TW.onG=false; try{ SND.plop(); }catch(e){} return false; }
  if(g.t2sw){ if(T.swLast!==g){ T.swLast=g; const G=g.t2sw; G.on=G.on==="r"?"b":"r"; colorSet(G); tone(G.on==="r"?520:700,.12,.1,"square"); } } else T.swLast=null;
  if((g.kind==="cp"||g.kind==="top") && g.i!=null && g.i>TW.cp) reach(g);
  T.lastY=g.max.y; return false; };
function colorSet(G){ ["r","b"].forEach(k=>G[k].forEach(s=>{ const on=G.on===k; s.on=on; s.mesh.material.opacity=on?1:0.18; s.mesh.material.depthWrite=on; })); }
/* 그림 파일이 없을 때 (예전 모습) — 상태를 진하기·색으로만 */
function cyPlain(s, st){ const m=s.mesh.material; if(!m || Array.isArray(m)) return; if(s.cy.ty==="door"){ s.mesh.visible=st===2; return; } if(!m.userData.own){ s.mesh.material=m.clone(); s.mesh.material.userData.own=1; s.mesh.material.transparent=true; } const q=s.mesh.material; if(s.cy.ty==="hot"){ q.color.set(["#7fd0ff","#ffb040","#ff3b20"][st]); return; } q.opacity=s.cy.ty==="curt" ? [0.05,0.25,0.75][st] : [0.96,0.6,0.12][st]; }
/* 등불 · 반짝 젤리 (보이는 것만) */
function showTick(Tc){ const T=TW.t2; for(const L of T.lamps){ if(L.fl<T.cz0 || L.fl>T.cz1) continue; const u=(tcOf(Tc)+L.ph)%L.per, k=u<L.on ? Math.min(1,u/0.12,(L.on-u)/0.3) : 0; if(k>0 && !(L.k>0) && !TW.bot && Math.abs(L.y-TW.p.y)<3 && Math.hypot(L.x-TW.p.x,L.z-TW.p.z)<9) tone(880,.22,.05,"triangle");   /* 🏮 번쩍 = 딩 (고개를 돌리고 있어도 때를 앎) */ L.k=k; L.L.forEach(s=>{ const me=TW.onG && TW.gnd===s; s.lit=me ? 1 : Math.max(0,(s.lit||0)-0.03); const o=Math.max(k*0.95, s.lit*0.95), m=s.mesh.material; if(Math.abs(m.opacity-o)>0.01){ m.opacity=o; s.mesh.visible=o>0.02; } }); }
  /* (v770) 가짜 젤리 가장자리(몸이 0.24m 걸친 곳 · 젤리 사이 틈)에 서면 안 깨져서 그냥 건널 수 있었음 → 진짜를 안 밟고 가짜에만 걸치면 쏙 */
  if(TW.onG) for(const J of T.jel){ const p=TW.p; if(Math.abs(p.y-J.y)>0.05) continue; const X=0.2, on=s=>s.on && p.x+X>s.min.x && p.x-X<s.max.x && p.z+X>s.min.z && p.z-X<s.max.z; const hit=J.c.filter(on); if(hit.length && !hit.some(s=>!s.fake)){ hit.forEach(s=>{ s.on=false; twShatter(s); }); TW.onG=false; try{ SND.snap(); }catch(e){} } }
  for(const s of T.spk){ if(s.fl<T.cz0 || s.fl>T.cz1) continue; const J=s.spk.J, u=(tcOf(Tc)+J.ph)%J.per; const k1=!s.fake && u<0.8 ? Math.sin(u/0.8*Math.PI) : 0; if(k1>0 && !(s.spk.k>0) && !TW.bot && Math.abs(s.max.y-TW.p.y)<2 && Math.hypot(s.mesh.position.x-TW.p.x,s.mesh.position.z-TW.p.z)<4) tone(1320,.12,.035,"sine"); s.spk.k=k1; if(!s.art){ if(!s.own){ s.own=1; s.mesh.material=s.mesh.material.clone(); } s.mesh.material.emissiveIntensity=0.05+s.spk.k*0.9; } } }
const SIDE=[0.35,0.5,0.65,0.8,0.5,0.55,0.55,0.5]; T2.SIDE=SIDE;   /* 옆바람 세기 */
/* 한 걸음 (1/90초) — 바람 · 직접 움직이는 것 · 떨어짐 */
T2.step = function(dt, Tc, p, v){ const T=TW.t2; if(!T) return false; const z=zoneOf(TW.cp), on=TW.onG;
  const noW=T.nwF>0; if(noW) T.nwF-=dt;   /* (v773) 대포·그네로 날아가는 동안은 오늘의 바람을 안 받음 — 고리·초록불이 알려 준 곳에 그대로 내려앉게 */
  let px=0, pz=0; if(T.wind.k==="side" && !TW.climb && !noW){ const k=SIDE[z]*(on?0.45*Math.min(1,Math.hypot(v.x,v.z)/1.5):1); px+=T.wdir[0]*k; pz+=T.wdir[1]*k; }   /* 사다리에서는 바람 없음 · (v769) 가만히 서 있으면 안 밀림 — 함정을 보고 기다리는 동안 슬금슬금 밀려 떨어지던 것 */
  for(const gu of T.gusts){ if(!gu.flags || gu.fl<T.cz0 || gu.fl>T.cz1) continue; const blow=((Tc+gu.ph)%gu.per)<gu.on, to=blow?Math.sin(Tc*11)*0.1:-1.25; gu.flags.forEach(f=>{ if(f.pv) f.pv.rotation.z+=(to-f.pv.rotation.z)*Math.min(1,dt*9); }); }   /* (v765) 바람이 쉬면 깃발이 처짐 */
  if(!TW.climb) for(const gu of T.gusts){ if(gu.fl<T.cz0 || gu.fl>T.cz1) continue; if(p.x>gu.min[0] && p.x<gu.max[0] && p.y>gu.min[1] && p.y<gu.max[1] && p.z>gu.min[2] && p.z<gu.max[2] && ((Tc+gu.ph)%gu.per)<gu.on){ const k=on?0.5:1; px+=gu.push[0]*k; pz+=gu.push[1]*k; } }
  if(px||pz){ p.x+=px*dt; p.z+=pz*dt; }
  if(T.wind.k==="feather" && !on && !TW.climb && !noW) v.y+=TG*0.12*dt;
  const sl=T.slow?0.6:1; showTick(Tc);
  for(const s of TW.S){
    if(s.mv2){ const m=s.mv2, o=mvOff(m,Tc); if(m.vy){ const y1=m.y+o; s.min.y=y1-0.3; s.max.y=y1; s.mesh.position.set(m.c[0], y1-0.15, m.c[1]); s.dx=s.dz=0; if(on && TW.gnd===s) p.y=y1; continue; }
      const cx=m.c[0]+m.ax[0]*o, cz=m.c[1]+m.ax[1]*o, ox=s.min.x, oz=s.min.z; s.min.x=cx-m.hx; s.max.x=cx+m.hx; s.min.z=cz-m.hz; s.max.z=cz+m.hz; const y1=m.y+(m.ay?o/m.amp*m.ay:0); if(m.ay){ s.min.y=y1-0.3; s.max.y=y1; } s.mesh.position.set(cx, y1-0.15, cz); s.dx=s.min.x-ox; s.dz=s.min.z-oz; if(on && TW.gnd===s){ p.x+=s.dx; p.z+=s.dz; if(m.ay) p.y=y1; } }
    else if(s.cy){ const c=s.cy, st=cySt(s,Tc);
      if(c.ty==="hot"){ if(st===2 && on && Math.abs(p.y-s.max.y)<0.05 && p.x>s.min.x && p.x<s.max.x && p.z>s.min.z && p.z<s.max.z){ s.hT=(s.hT||0)+dt; if(s.hT>0.12){ s.hT=0; T2.die("🔥 앗, 뜨거워!"); return true; } } else s.hT=0; }
      else if(c.ty==="curt"){ if(st===2 && twOverlap(s, p.x, p.y, p.z, 0.1)){ T2.die("🔴 빛에 닿았어요!"); return true; } }
      else if(c.ty==="door"){ const op=st!==2; if(op) s.on=false; else if(!s.on && !twOverlap(s,p.x,p.y,p.z)) s.on=true; s.bT=Math.max(0,(s.bT||0)-dt); if(st===2 && s.on && !s.bT && twOverlap(s,p.x,p.y,p.z,-0.03)){ const d=TW2.FR(s.fl).d, sg=(p.x-(s.min.x+s.max.x)/2)*d[0]+(p.z-(s.min.z+s.max.z)/2)*d[1]<0?-1:1; if(sg<0){ s.bT=0.5; s.bump=1; v.x=-d[0]*6.4; v.z=-d[1]*6.4; v.y=3.6; TW.onG=false; TW.kick=0.5; try{ SND.plop(); }catch(e){} } } }   /* 닫힌 문 = 퉁! 튕김 (밀고 서 있기 안 됨) */
      else { const o=st!==2; if(o && !s.on){ if(!twOverlap(s,p.x,p.y,p.z)) s.on=true; } else if(!o) s.on=false; }
      if(c.st!==st){ c.st=st; if(!s.art) cyPlain(s, st); if(st===1 && c.ty!=="door" && on && TW.gnd===s) try{ tone(330,.08,.07,"triangle"); }catch(e){} } }
    else if(s.pop){ const c=s.pop, u=(tcOf(Tc)+c.ph)%c.per; if(on && TW.gnd===s && c.u!=null && u<c.u){ v.y=s.pow; TW.jcut=false; TW.coy=0; TW.buf=0; TW.onG=false; TW.gnd=null; try{ SND.sparkle(); }catch(e){} } c.u=u; }
    else if(s.cvr){ const c=s.cvr, u=((tcOf(Tc)+c.ph)%c.per)/c.per, k=u<0.42?1:u<0.5?0:u<0.92?-1:0; if(c.k!==k){ c.k=k; s.push=[c.b[0]*k, c.b[1]*k]; if(k) (s.arrows||[]).forEach(a=>{ if(a.userData.r0==null) a.userData.r0=a.rotation.z; a.rotation.z=a.userData.r0+(k<0?Math.PI:0); a.visible=true; }); else (s.arrows||[]).forEach(a=>{ a.visible=false; }); } }
    else if(s.pl){ const a=s.pl.disc.mesh.rotation.y, cx=s.pl.c[0]+Math.cos(a)*s.pl.r, cz=s.pl.c[1]-Math.sin(a)*s.pl.r, ox=s.min.x, oz=s.min.z; s.min.x=cx-0.22; s.max.x=cx+0.22; s.min.z=cz-0.22; s.max.z=cz+0.22; s.mesh.position.set(cx, (s.min.y+s.max.y)/2, cz); s.mesh.rotation.y=a; s.dx=s.min.x-ox; s.dz=s.min.z-oz; if(on && TW.gnd===s){ p.x+=s.dx; p.z+=s.dz; } }
    else if(s.t2dodge){ const D=s.t2dodge, c=s.mesh.position, dx=p.x-c.x, dz=p.z-c.z, hd=Math.hypot(dx,dz);
      if(!D.go && !on && v.y<0 && p.y>s.max.y-0.1 && p.y<s.max.y+1.2 && hd<2.5){ D.go=1; D.t=0;   /* (v755) 내려앉기 바로 전 · 1.9m · 0.15초 */ try{ tone(420,.15,.08,"sawtooth"); }catch(e){} }
      if(D.go===1){ D.t=Math.min(0.15, D.t+dt); const k=D.t/0.15, ox=s.min.x, oz=s.min.z; s.min.x=D.c0[0]+D.dir[0]*k; s.max.x=D.c0[2]+D.dir[0]*k; s.min.z=D.c0[1]+D.dir[1]*k; s.max.z=D.c0[3]+D.dir[1]*k; s.mesh.position.x=(s.min.x+s.max.x)/2; s.mesh.position.z=(s.min.z+s.max.z)/2; s.dx=s.min.x-ox; s.dz=s.min.z-oz; if(D.t>=0.15) D.go=2; }
      else if(D.go===2 && hd>4.5){ D.go=0; s.min.x=D.c0[0]; s.max.x=D.c0[2]; s.min.z=D.c0[1]; s.max.z=D.c0[3]; s.mesh.position.x=(s.min.x+s.max.x)/2; s.mesh.position.z=(s.min.z+s.max.z)/2; } }
    else if(s.t2head){ const H=s.t2head; if(!s.on && !on){ const vp=(p.x-H.F.cx)*H.F.d[0]+(p.z-H.F.cz)*H.F.d[1], wp=(p.x-H.F.cx)*H.F.n[0]+(p.z-H.F.cz)*H.F.n[1]; if(vp>H.v0 && vp<H.v1+0.6 && Math.abs(wp)<1.3 && p.y>H.y-0.2 && p.y<H.y+1.5){ s.on=true; s.mesh.visible=true; try{ tone(300,.1,.12,"square"); }catch(e){} } } }
    else if(s.kind==="t2thud"){ const hx=p.x-s.trig[0], hz=p.z-s.trig[1];
      if(!s.st && Math.hypot(hx,hz)<0.6 && Math.abs(p.y-s.y)<1.2){ s.st=1; s.t=0; try{ tone(220,.12,.1,"square"); }catch(e){} }
      if(s.st){ s.t+=dt; let yy=s.y+4.5; if(s.st===1 && s.t>0.35){ s.st=2; s.t=0; } if(s.st===2){ const k=Math.min(1, s.t/0.25); yy=s.y+4.5-4.15*k*k; if(k>=1){ s.st=3; s.t=0; try{ SND.snap(); }catch(e){} } } else if(s.st===3){ yy=s.y+0.35; if(s.t>1.2){ s.st=4; s.t=0; } } else if(s.st===4){ yy=s.y+0.35+4.15*Math.min(1,s.t/1.0); if(s.t>1.0){ s.st=0; } }
        s.mesh.position.y=yy; if(s.st===2 && Math.abs(p.x-s.c[0])<0.8+THX && Math.abs(p.z-s.c[1])<0.8+THX && p.y+THY>yy-0.35 && p.y<yy+0.35){ s.st=3; s.t=0; caught({to:"lane", kind:"thud"}); return true; } } }
    else if(s.t2lid && !s.on && s.lidT!=null){ s.lidT-=dt; if(s.lidT<=0 && !twOverlap(s,p.x,p.y,p.z)){ s.on=true; s.mesh.visible=true; s.lidT=null; } }
  }
  /* ⚖️ 시소 */
  for(const sw of T.saws){ if(sw.fl<T.cz0 || sw.fl>T.cz1) continue; let tgt=sw.tilt; const gs=on && TW.gnd && TW.gnd.ss===sw;
    if(gs){ const vp=(p.x-sw.F.cx)*sw.F.d[0]+(p.z-sw.F.cz)*sw.F.d[1], u=(vp-sw.v0)/sw.L; tgt=u<0.45?sw.tilt:u>0.55?-sw.tilt:sw.a; }
    const da=Math.max(-0.12*dt, Math.min(0.12*dt, tgt-sw.a)); sw.a+=da; const N=sw.segs.length, seg=sw.L/N, sn=Math.sin(sw.a), d=sw.F.d;
    sw.segs.forEach((s,k)=>{ const off=(k+0.5)*seg-sw.L/2, h=sw.y+off*sn; s.min.y=h-0.25; s.max.y=h; s.mesh.position.y=h-0.125; if(d[1]) s.mesh.rotation.x=-sw.a*d[1]; else s.mesh.rotation.z=sw.a*d[0]; }); }
  /* 🥁 박자 */
  for(const bt of T.beats){ if(bt.fl<T.cz0 || bt.fl>T.cz1) continue; const ph=((Tc*sl)%bt.per)<bt.per/2 ? 0 : 1; if(bt.ph!==ph){ bt.ph=ph; const s0=bt.L[0]; if(Math.hypot(p.x-s0.mesh.position.x, p.z-s0.mesh.position.z)<10) tone(ph?98:131,.16,.18,"sine"); }
    /* (v769) 꺼질 때 0.25초 더 버팀(깜빡) — 딱 맞춰 뛰어도 발밑이 사라지던 것 */ const lt=((Tc*sl)%bt.per)%(bt.per/2);
    bt.L.forEach(s=>{ const me=s.beat.grp===ph, o=me || lt<0.25; if(s.on!==o){ s.on=o; s.mesh.material.depthWrite=o; } const op=me?1:o?0.55:0.2; if(s.mesh.material.opacity!==op) s.mesh.material.opacity=op; }); }
  /* 🧱 다가오는 구멍 벽 */
  for(const wl of T.walls){ if(wl.fl<T.cz0 || wl.fl>T.cz1) continue; const D=wl.v1-wl.v0, vv=wl.v1-((Tc*wl.sp*sl+wl.ph*D)%D);
    for(const s of wl.boxes){ const h=s.hw, a=wl.F.P(vv-0.15, h.w0), b=wl.F.P(vv+0.15, h.w1), ox=s.min.x, oz=s.min.z; s.min.set(Math.min(a[0],b[0]), wl.y+h.y0, Math.min(a[1],b[1])); s.max.set(Math.max(a[0],b[0]), wl.y+h.y1, Math.max(a[1],b[1]));
      s.mesh.position.set((s.min.x+s.max.x)/2, (s.min.y+s.max.y)/2, (s.min.z+s.max.z)/2); s.mesh.scale.set((s.max.x-s.min.x)/0.3, (s.max.y-s.min.y)/0.3, (s.max.z-s.min.z)/0.3); s.dx=s.min.x-ox; s.dz=s.min.z-oz;
      if(on && TW.gnd===s){ p.x+=s.dx; p.z+=s.dz; }
      else if(twOverlap(s, p.x, p.y, p.z, 0.04) && !(p.y>=s.max.y-0.08)){ const d=wl.F.d; v.x=-d[0]*3.4; v.z=-d[1]*3.4; v.y=Math.max(v.y,3.2); TW.kick=0.5; TW.onG=false; p.x-=d[0]*0.12; p.z-=d[1]*0.12; try{ SND.plop(); }catch(e){} } } }
  /* 🏆 날아가는 트로피 */
  if(T.fly && T.fly.st===1){ const F=T.fly, G=F.G; F.t+=dt; const k=Math.min(1, F.t/0.7); G.position.set(F.sx+(F.x-F.sx)*k, F.sy+(F.y-F.sy)*k+Math.sin(k*Math.PI)*1.2, F.sz+(F.z-F.sz)*k); G.rotation.y+=dt*8; if(k>=1){ G.position.set(F.x, F.y, F.z); F.st=2; } }
  for(const g of T.nw){ if(g.fl<T.cz0 || g.fl>T.cz1) continue; if(g.dead) continue; let q; try{ q=g.tick(dt,Tc,p,v,on); if(!isFinite(p.x+p.y+p.z+v.x+v.y+v.z)) throw new Error("이상한 숫자"); }catch(e){ if(nwBroke(g,e)) return true; } if(q) return true; }   /* (v771) 새 기믹 · true = 여기서 끝 (다시 섰거나 대포 안) */
  /* 떨어짐 — 지금 층 시작보다 3.2m 아래 */
  if(!TW.onG && !TW.climb && p.y < (T.flY[TW.cp]!=null ? T.flY[TW.cp] : 0)-3.2){ T2.die("앗! 떨어졌어요"); return true; }
  return false; };

/* ══════ 들어가기 · 매 프레임 · 나가기 ══════ */
/* (v755) 점프 단추 글자 = 「점프」 (디자인 페이지) · 옛 하늘 타워는 그대로 JUMP */
function jumpTxt(on){ const b=el("twJump"), sp=b && b.querySelector("span"); if(sp) sp.textContent=on ? "점프" : "JUMP"; }
/* 판 시작 상태 (들어갈 때 · 자동 선수) */
T2.reset = function(){ const T=TW.t2; if(!T) return;
  T.nw.forEach(g=>{ g.okd=0; }); Object.assign(T, {nwF:0, falls:0, fallLane:{}, slowAsk:{}, zf:[], zt:[], zStart:[0], bub:[], zs:0, slow:false, caught:{}, rung:{}, gh:"", gAcc:0, lastY:TW.p.y, tagT:0, fade:[], fadeT:0, zSeen:{}, swLast:null, cullZ:-1});
  for(let k=0;k<T.n/10;k++) T.bub[k]=true; T.t0=TW.t0;
  { const a=hashf("t2wdir|"+T.dk)*Math.PI*2; T.wdir=[Math.cos(a), Math.sin(a)]; }
  T.colors.forEach(G=>{ G.on="r"; colorSet(G); }); T.saws.forEach(sw=>{ sw.a=sw.tilt; }); T.bells.forEach(b=>{ b.rung=false; }); };
T2.enter = function(){ const T=TW.t2; if(!T) return; TW.pit=0.58; /* (v770) 조금 더 위에서 — 바로 앞 꽃·유령이 내 머리에 가려 안 보였음 */ T2.reset(); T.foot=!!rec().foot;
  sharp(true); ui(); document.body.classList.add("tw2"); jumpTxt(true); T2.cull(0); padSpawn(0, true); const sv=!TW.bot && T2.resume ? svGet(T.mode) : null; T2.resume=false; if(sv) svLoad(sv); if(T.prac){ const f=T.prac.f0, z=zoneOf(f); T.zs=z; for(let k=0;k<=z;k++) T.zStart[k]=0; T2.cull(z); padSpawn(f, true); TW.best=f; } TW.yaw=TW.yawTo; T2.hud();
  if(T.wind.k==="night"){ try{ skyPaint(0x0b1534, 0x26386a); scene.background=new THREE.Color(0x26386a).convertSRGBToLinear(); }catch(e){} }
  const r=rec(); if(sv){ card("save", (sv.z*10)+"층 쉼터부터 이어서!"); } else if(T.prac){ const L=laneNow(); hint("save","🎯",(T.prac.f0+1)+"층부터 연습! 떨어지면 이 칸부터",2400); setTimeout(()=>{ if(TW.on && TW.t2===T && TW.cp===L.f0) tag(L.k, 0, L); }, 2600); } else if(!r.rules && !TW.bot){ rules(true); } else { const L0=T.lanes[0]; if(T.wind.k!=="calm" && !TW.bot){ hint("wind", T.wind.ic, T.wind.tip, 1900); setTimeout(()=>{ if(TW.on && TW.t2===T && TW.cp===L0.f0) tag(L0.k, 0, L0); }, 2100); } else tag(L0.k, 0, L0); }
  { const h=el("t2Hint"); if(h){ const r=rec(); r.hj=(r.hj|0)+1; recSave(r); h.style.display = r.hj>3 ? "none" : ""; } } };   /* (v770) 들어갈 때 뜨던 두 줄 안내는 뺌 — 고르는 창에 이미 있고, 칸 안내와 겹쳐 길을 가렸음 */
const sharp = on => { try{ if(!!window.__twSharp===on) return; window.__twSharp=on; if(PLV()>=3){ renderer.setPixelRatio(PERF_PR(PLV())); resize(); } }catch(e){} };
T2.exit = function(){ sharp(false); document.body.classList.remove("tw2"); const T=TW.t2; { const e=el("t2Strip"); if(e) e.className="t2strip"; const fr=el("t2Fr"); if(fr) fr.style.opacity=0; const c=el("t2Card"); if(c) c.classList.remove("on"); const w=el("t2Slow"); if(w) w.classList.remove("on"); } hero.act="idle"; hero.moving=false; hero.g.rotation.x=hero.g.rotation.z=0; TW.key={}; if(T){ T2.nightOn(false); fadeReset(); if(T.sea) T.sea.visible=false; if(window.T2ART) T2ART.hide(T); } try{ envApply(true); }catch(e){} jumpTxt(false); ["t2Sel","t2Res","t2Rule","t2Dex"].forEach(i=>{ const e=el(i); if(e) e.classList.remove("on"); }); };
/* 구역만 그리기 · 움직이기 — 지금 구역(+앞 1층) 그림 + 다음 구역 그림 · 움직임은 지금 구역 + 다음 3층 */
/* (v755) 구역 하늘색 (ZN.sky 는 있었는데 안 쓰였음) + 발밑 구름 바다 (높이감) — 밤바람 날은 밤하늘 그대로 */
const ZSKY = [[0x5fb3ee, 0xd6f1fb], [0x8cc2f5, 0xffe8f4], [0x4f9fe8, 0xe0f4ff], [0x7d86d8, 0xffcf9e], [0x1b1f5e, 0x8a5fc0], [0x0a2f55, 0x2fa59a], [0x2a5a60, 0xe0c88e], [0x070a22, 0x37246e]];
/* (v773) 탑 안에서 바깥 때·날씨가 바뀌어 하늘을 다시 칠했을 때 → 우리 구역 하늘로 */ T2.skyAgain = function(){ try{ if(window.T2ART && T2ART.again && T2ART.again()) return; }catch(e){} const T=TW.t2; if(!T || !TW.on) return; if(T.wind && T.wind.k==="night"){ T2.nightOn(false); T2.nightOn(true); } else T2.sky(T.cullZ||0); };
T2.sky = function(z){ const T=TW.t2; if(!T) return; if(window.T2ART && T2ART.on && T2ART.zone(z)) return; if(T.wind.k!=="night"){ try{ const q=ZSKY[Math.min(7,z)]; skyPaint(q[0], q[1]); scene.background=new THREE.Color(q[1]).convertSRGBToLinear(); }catch(e){} }
  if(T.sea){ const y0=(T.flY[z*10]!=null ? T.flY[z*10] : TW.p.y); T.sea.position.set(TWC, y0-24, TWC); T.sea.visible=true; } };
function seaMake(T){ const tx=canvasTex(256,256,(g,Wd,H)=>{ for(let k=0;k<30;k++){ const x=((k*97)%Wd), yy=((k*57)%H), r=26+(k*17)%30; [[0,0],[Wd,0],[0,H],[-Wd,0],[0,-H]].forEach(([dx,dy])=>{ const gr=g.createRadialGradient(x+dx,yy+dy,0,x+dx,yy+dy,r); gr.addColorStop(0,"rgba(255,255,255,1)"); gr.addColorStop(.7,"rgba(255,255,255,.85)"); gr.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gr; g.beginPath(); g.arc(x+dx,yy+dy,r,0,7); g.fill(); }); } });
  tx.wrapS=tx.wrapT=THREE.RepeatWrapping; tx.repeat.set(8,8); const m=new THREE.Mesh(new THREE.PlaneGeometry(640,640), new THREE.MeshBasicMaterial({map:tx, transparent:true, opacity:.9, depthWrite:false, fog:false}));
  m.rotation.x=-Math.PI/2; m.renderOrder=-1; m.userData.core=1; m.visible=false; towerG.add(m); T.sea=m; }
T2.cull = function(z){ const T=TW.t2; if(!T || T.cullZ===z) return; T.cullZ=z; T2.sky(z); const a=z*10-1, b=z*10+19, a2=z*10-1, b2=z*10+12; T.cz0=a2; T.cz1=b2;
  T.flG.forEach((G,f)=>{ G.visible=f>=a && f<=b; });
  const S=[]; T.Sall.forEach(s=>{ if(s.fl==null || (s.fl>=a2 && s.fl<=b2)) S.push(s); }); TW.S=S; };
/* 카메라가 윗길 판에 가리면 그 판만 반투명 */
const rcF=new THREE.Raycaster();
function fadeReset(){ const T=TW.t2; if(!T) return; T.fade.forEach(m=>{ if(m.userData.m0){ m.material=m.userData.m0; m.userData.m0=null; } }); T.fade=[]; }
/* (v771) 사용자 「확실하게 아이들이 시야를 방해하는 요소 … 없어?」 — 전: 카메라 → 내 몸 한 줄만 봐서, 20층·30층(윗층 쉼터 테두리)과 뛸 때 윗길 밑바닥이 앞길을 통째로 덮었음
   → 카메라에서 내 몸 · 앞길(10m) · 길 양옆 · 앞쪽 위(함정 높이)까지 15줄을 보고, 걸리는 윗층 물건은 다 비침. 상자로 재서 가벼움 (아주 큰 묶음 그림만 진짜 모양으로) */
const fBox=new THREE.Box3(), fRay=new THREE.Ray(), fV=new THREE.Vector3(), fMat=new Map();
const fMatN=new Map(); function fadeN(o){ let c=fMatN.get(o); if(!c){ c=o.clone(); c.transparent=true; c.opacity=0.07; c.depthWrite=false; if(fMatN.size>80) fMatN.clear(); fMatN.set(o,c); } return c; }
function fadeM(o){ let c=fMat.get(o); if(!c){ c=o.clone(); c.transparent=true; c.opacity=0; c.depthWrite=false; c.visible=false; /* (v773) 0.12 → 0: 큰 바닥이 화면에 가로 띠·조각으로 깔렸음 */ if(fMat.size>160) fMat.clear(); fMat.set(o,c); } return c; }
function fBB(m){ const e=m.matrixWorld.elements, k=e[12]+e[13]*7.13+e[14]*3.71+e[0]*.37, u=m.userData; if(!u.fb || u.fbk!==k){ if(!m.geometry.boundingBox) m.geometry.computeBoundingBox(); u.fb=(u.fb||new THREE.Box3()).copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld); u.fbk=k; } return u.fb; }
function fadeTick(){ const T=TW.t2, f=Math.min(TW.cp,T.n-1), F=FR(f), p=TW.p, c=camera.position, L=[], y=T.flY[f]!=null?Math.max(p.y,T.flY[f]):p.y; for(let g=f+1; g<=f+6 && g<T.flG.length; g++) if(T.flG[g].visible) T.flG[g].traverse(o=>{ if(o.isMesh && o.visible && o.geometry) L.push(o); });
  const [v,w]=[(p.x-F.cx)*F.d[0]+(p.z-F.cz)*F.d[1], (p.x-F.cx)*F.n[0]+(p.z-F.cz)*F.n[1]], end=Math.max(0, F.L-1.8-v), pts=[[0,0,.8],[0,-1.4,.4],[0,1.4,.4],[-1.4,0,.1],[-2.4,0,.1]]; [1.5,3.5,6,9].forEach(a=>{ if(a<end) pts.push([a,0,.3]); }); [3.5,7].forEach(a=>{ if(a<end){ pts.push([a,-1.4,.3],[a,1.4,.3]); } }); [5,8].forEach(a=>{ if(a<end) pts.push([a,0,2.4]); }); if(6<end) pts.push([6,3.2,2.0],[6,-3.2,2.0],[3,2.6,2.6]);
  const hit=new Set(); for(const q of pts){ const P=F.P(v+q[0], (q[0]?0:w)+q[1]); fV.set(P[0], y+q[2], P[1]).sub(c); const dist=fV.length()-.4; fRay.origin.copy(c); fRay.direction.copy(fV).normalize();
    for(const m of L){ if(hit.has(m)) continue; const b=fBB(m); if(b.min.y>c.y+.2 && b.min.y>y+3) continue; const h=b.containsPoint(c) ? c : fRay.intersectBox(b, fBox.min); if(!h || h.distanceTo(c)>dist) continue;
      if(b.max.x-b.min.x>9 && b.max.z-b.min.z>9){ rcF.set(c, fRay.direction); rcF.near=0.02; rcF.far=dist; if(!rcF.intersectObject(m,false).length) continue; } hit.add(m); } }
  /* (v773) 카메라 코앞에 선 것 (지나온 기둥 · 가로등) — 화면 앞을 크게 막았음 → 비침 */ const nr=new Set(), pd=Math.hypot(p.x-c.x,p.y+.7-c.y,p.z-c.z), dx=(p.x-c.x)/pd, dy=(p.y+.7-c.y)/pd, dz=(p.z-c.z)/pd; for(let g=Math.max(0,f-1); g<=f; g++) if(T.flG[g] && T.flG[g].visible) T.flG[g].traverse(o=>{ if(!o.isMesh || !o.visible || !o.geometry || o.isInstancedMesh || hit.has(o)) return; const b=fBB(o), h=b.max.y-b.min.y; if(h<1.1 || h>6 || b.max.x-b.min.x>4 || b.max.z-b.min.z>4 || b.max.y<p.y+.6) return; if(b.distanceToPoint(c)>5.6) return; const mx=(b.min.x+b.max.x)/2-c.x, my=(b.min.y+b.max.y)/2-c.y, mz=(b.min.z+b.max.z)/2-c.z; if(mx*dx+my*dy+mz*dz<pd-1.7){ hit.add(o); nr.add(o); } });
  T.fade.forEach(m=>{ if(!hit.has(m) && m.userData.m0){ m.material=m.userData.m0; m.userData.m0=null; } }); T.fade=T.fade.filter(m=>m.userData.m0);
  hit.forEach(m=>{ if(m.userData.m0) return; const o=Array.isArray(m.material) ? m.material[0] : m.material; if(!o || !o.clone) return; m.userData.m0=m.material; m.material=nr.has(m)?fadeN(o):fadeM(o); T.fade.push(m); }); }
T2.tick = function(dt){ const T=TW.t2; if(!T || !TW.on) return; const p=TW.p; if(window.T2ART) T2ART.tick(dt); fxTick(dt); stripTick(dt); frostTick(dt); if(!TW.bot || TW.nwS) nwOk(); T.camT=null; if(T.camK && T.camK.s>0) T.camK.s=Math.max(0,T.camK.s-dt*3.5); for(const g of T.nw) if(g.draw && !g.dead && g.fl>=T.cz0 && g.fl<=T.cz1){ try{ g.draw(dt, TW.clk||0); }catch(e){ if(!g.drE){ g.drE=1; nwRep(g,e); } } }
  { const K=T.camK||(T.camK={d:0,p:0,s:0}), C=T.camT, k=Math.min(1,dt*3.2); K.d+=((C&&C.d||0)-K.d)*k; K.p+=((C&&C.p||0)-K.p)*k; if(C && C.y!=null) TW.camY=Math.min(TW.camY, C.y); }
  T.zNow=zoneOf(TW.cp); if(T.cullZ!==T.zNow) T2.cull(T.zNow);
  if(!TW.fin && !TW.bot){ T.gAcc+=dt; if(T.gAcc>=2){ T.gAcc-=2; if(T.gh.length<1800) T.gh+=String.fromCharCode(48+Math.min(78, twFloorAt())); } }
  for(const b of T.bells){ if(!b.rung && Math.abs(p.x-b.x)<1.4 && Math.abs(p.z-b.z)<1.4 && Math.abs(p.y-b.y)<1.6) ring(b); }
  /* 작전 칸 이름표 (지나갈 때) · 배우기/해 보기/꼬기 점 */
  const f=TW.cp, F=FR(Math.min(f, T.n-1)), vp=(p.x-F.cx)*F.d[0]+(p.z-F.cz)*F.d[1];
  if(Math.abs(p.y-(T.flY[f]||0))<4){ T.tags.forEach(t=>{ if(t.f===f && t.v!=null && !t.shown && vp>t.v-0.6 && vp<t.v+2){ t.shown=1; tag(t.k, -1); } });
    let ph=null; T.encs.forEach(e=>{ if(e.f===f && vp>=e.v-0.4) ph=e.ph; }); if(ph!=null && ph!==T.phNow){ T.phNow=ph; } }
  T.fadeT+=dt; if(T.fadeT>0.15){ T.fadeT=0; if(!TW.fp) fadeTick(); else fadeReset();
    /* 카메라 바로 앞 쉼터 구름은 옅게 (길을 가리지 않게) */ const cp=camera.position; for(const c of T.clouds){ if(!c.parent || !c.parent.parent || !c.parent.parent.visible) continue; const d=c.position.distanceTo(cp), o=Math.max(0.15, Math.min(1, (d-3)/6)); if(Math.abs(c.material.opacity-o)>0.02) c.material.opacity=o; } }
  /* 친구 종 알림 */
  try{ Object.keys(TWN.tree).forEach(k=>{ if(k===myCode) return; const d=TWN.tree[k]; if(!d || !d.z || !d.i) return; const at=+d.z[1]||0; if(T.zSeen[k]==null){ T.zSeen[k]=at; return; } if(at>T.zSeen[k]){ T.zSeen[k]=at; if(Date.now()-at<60000) toast("🔔 <b>"+esc(d.i.n||"친구")+"</b>이(가) "+(d.z[0]|0)+"구역을 넘었어요!", 2000); } }); }catch(e){}
  /* ☁️ 구름 발자국 (별 3개 상) — 달릴 때 발밑에 작은 구름이 퐁퐁 · 14개를 돌려 씀 */
  if(T.foot && !TW.fp){ if(!T.footG || !T.footG.parent){ if(!window.__t2puff) window.__t2puff=canvasTex(64,64,(g,W,H)=>{ const gr=g.createRadialGradient(32,32,4,32,32,30); gr.addColorStop(0,"rgba(255,255,255,1)"); gr.addColorStop(0.6,"rgba(240,236,255,.85)"); gr.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=gr; g.beginPath(); g.arc(32,32,30,0,Math.PI*2); g.fill(); });
      T.footG=new THREE.Group(); towerG.add(T.footG); T.puffs=[]; for(let i=0;i<14;i++){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:window.__t2puff, transparent:true, depthWrite:false, opacity:0})); sp.visible=false; T.footG.add(sp); T.puffs.push({sp, t:9}); } T.puffI=0; T.puffT=0; }
    T.puffT+=dt; const spd=Math.hypot(TW.v.x, TW.v.z); if(TW.onG && spd>1.5 && T.puffT>0.11){ T.puffT=0; const q=T.puffs[T.puffI++%T.puffs.length]; q.t=0; q.sp.position.set(p.x+(Math.random()-0.5)*0.2, p.y+0.12, p.z+(Math.random()-0.5)*0.2); q.sp.visible=true; }
    for(const q of T.puffs){ if(q.t>=0.9){ if(q.sp.visible) q.sp.visible=false; continue; } q.t+=dt; const k=Math.min(1,q.t/0.9), s=0.3+0.35*k; q.sp.scale.set(s, s*0.7, 1); q.sp.material.opacity=0.85*(1-k); q.sp.position.y+=dt*0.25; } }
  /* 점프 링 */
  { const rg=el("t2RingC"); if(rg){ const k=TW.jh && TW.jhT ? Math.min(1,(performance.now()-TW.jhT)/400) : 0; rg.setAttribute("stroke-dasharray", (k*289).toFixed(0)+" 300"); } }
  T.hT=(T.hT||0)+dt; if(T.hT>0.25){ T.hT=0; T2.hud(); } };

/* ══════ 화면 ══════ */
const IC={
 cloud:(c,s)=>`<svg width="${s||24}" height="${s||24}" viewBox="0 0 24 24"><path d="M7 18h10a4 4 0 0 0 .6-8 5.5 5.5 0 0 0-10.6 1.6A3.3 3.3 0 0 0 7 18z" fill="${c||'#fff'}"/></svg>`,
 clock:(c,s)=>`<svg width="${s||18}" height="${s||18}" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8.5" fill="none" stroke="${c||'#30365a'}" stroke-width="2.6"/><path d="M12 8.5V13l3 2" stroke="${c||'#30365a'}" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M9.5 2.5h5" stroke="${c||'#30365a'}" stroke-width="2.6" stroke-linecap="round"/></svg>`,
 bub:(s,empty)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="${empty?'#e8eef5':'#7fe3ff'}" stroke="${empty?'#b9c6d6':'#22b0ec'}" stroke-width="2" ${empty?'stroke-dasharray="3 2.5"':''}/>${empty?'':'<path d="M7.5 9.5a5 5 0 0 1 4-3.5" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round"/>'}</svg>`,
 star:(s,on)=>`<svg width="${s}" height="${s}" viewBox="0 0 56 56"><path d="M28 4l6.9 14.6 16 1.9-11.8 11 3.1 15.9L28 39.6 13.8 47.4l3.1-15.9L5.1 20.5l16-1.9z" fill="${on?'#ffc93c':'#e2dccf'}" stroke="${on?'#e09a00':'#c8bfae'}" stroke-width="2.8" stroke-linejoin="round"/>${on?'<path d="M19 22l5-1" stroke="#fff3c4" stroke-width="3" stroke-linecap="round"/>':''}</svg>`,
 wind:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M3 9h11a3 3 0 1 0-3-3M3 14h15a3 3 0 1 1-3 3M3 19h7" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
 check:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 x:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke="#3a4066" stroke-width="3" stroke-linecap="round"/></svg>`,
 home:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" fill="#3a3560"/></svg>`,
 retry:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.1-5" stroke="#4a2a00" stroke-width="2.8" fill="none" stroke-linecap="round"/><path d="M18.5 3.5v4.4h-4.4" stroke="#4a2a00" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 coin:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5" fill="#ffcf3a" stroke="#d49a00" stroke-width="2"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#e8ae10" stroke-width="2"/></svg>`,
 badge:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 2l3 3h4v4l3 3-3 3v4h-4l-3 3-3-3H5v-4l-3-3 3-3V5h4z" fill="#ff6fae"/><path d="M8.5 12l2.5 2.5 4.5-5" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 foot:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M6 18h12a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6 1.4A3 3 0 0 0 6 18z" fill="#b8a8d8"/><rect x="9" y="3" width="6" height="7" rx="2" fill="none" stroke="#8a7aa8" stroke-width="2"/></svg>`,
 safe:s=>`<svg width="${s}" height="${s}" viewBox="0 0 40 40"><path d="M5 17v8l15 8v-8z" fill="#a5714a"/><path d="M35 17v8l-15 8v-8z" fill="#8a5a38"/><path d="M4 14l16-8 16 8v4l-3 3-3-1.5-3 4.5-3-1.5-4 4-4-4-3 1.500-3-4.500-3 1.500-3-3z" fill="#4c9e48"/><path d="M4 14l16-8 16 8-16 8z" fill="#8fd672"/></svg>`,
 danger:s=>`<svg width="${s}" height="${s}" viewBox="0 0 40 40"><rect x="4" y="15" width="32" height="10" rx="5" fill="#ff4d5e" stroke="#b81f35" stroke-width="2"/><path d="M12 15l-4 10M20 15l-4 10M28 15l-4 10" stroke="#fff" stroke-width="3"/></svg>`,
 book:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" fill="#ffd56e" stroke="#b58a12" stroke-width="1.6"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z" fill="#fff" stroke="#b58a12" stroke-width="1.6"/><path d="M9 8h7M9 11h5" stroke="#8a6500" stroke-width="1.8" stroke-linecap="round"/></svg>`,
 q:s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#fff" stroke="#3a4066" stroke-width="2"/><path d="M9.3 9.2a2.8 2.8 0 1 1 3.7 2.7c-.7.3-1 .8-1 1.6v.5" stroke="#3a4066" stroke-width="2.2" fill="none" stroke-linecap="round"/><circle cx="12" cy="17.2" r="1.3" fill="#3a4066"/></svg>`};
T2.IC = IC;
const CSS = `
body.tw2 .twInfo,body.tw2 #twPeers,body.tw2 #twRe,body.tw2 #twMeter,body.tw2 .twHelp{display:none!important}
#t2H{display:none}body.tw2 #t2H{display:block}
#t2H{--k:1;font-family:inherit;color:#16213d}
.t2pill{position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top));z-index:7;display:flex;align-items:center;gap:8px;background:rgba(255,255,255,.95);border:3px solid #fff;border-radius:999px;padding:5px 14px 5px 6px;box-shadow:0 5px 14px rgba(40,60,120,.22);pointer-events:none;max-width:calc(100vw - 150px)}
.t2pill .zc{width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;flex:none;box-shadow:inset 0 -3px 0 rgba(0,0,0,.12)}
.t2pill small{display:block;font-size:11px;font-weight:800;color:#5b6488;white-space:nowrap}.t2pill b{display:block;font-size:19px;font-weight:900;line-height:1.05;white-space:nowrap}.t2pill b em{font-style:normal;font-size:13px;color:#8a93b8}
.t2pill .gi{font-style:normal;font-size:24px;line-height:1}
.t2strip{position:fixed;left:50%;top:calc(66px + env(safe-area-inset-top));transform:translateX(-50%);z-index:8;display:none;background:rgba(43,27,66,.88);border-radius:999px;padding:6px 16px;font-size:19px;font-weight:900;color:#fff;white-space:nowrap;pointer-events:none}.t2strip.on{display:block}.t2fr{position:fixed;left:0;top:0;right:0;bottom:0;z-index:6;pointer-events:none;opacity:0;background:radial-gradient(ellipse 62% 58% at 50% 50%,rgba(210,240,255,0) 58%,rgba(190,232,255,.55) 86%,rgba(240,252,255,.96) 118%)}.t2strip b{color:#ffe14d;font-weight:900}.t2strip.hot{background:rgba(224,32,80,.94)}
.t2pill .tm{display:flex;align-items:center;gap:4px;font-size:15px;font-weight:800;font-variant-numeric:tabular-nums;padding-left:8px;border-left:2px solid #e3e8f4}
@media (max-width:560px){ .t2pill{left:126px;transform:none;padding:5px 10px;gap:6px}.t2pill .zc,.t2pill .tm svg{display:none}.t2pill .gi{font-size:21px}.t2pill .tm{padding-left:6px;font-size:14px} }   /* 휴대폰: 왼쪽 단추 두 개(깃발·시점) 옆에서 시작 · 가리지 않게 */
.t2bub{position:fixed;right:12px;top:calc(12px + env(safe-area-inset-top));z-index:7;display:flex;align-items:center;gap:3px;background:rgba(255,255,255,.95);border-radius:999px;padding:6px 10px 6px 7px;font-weight:900;font-size:16px;box-shadow:0 4px 10px rgba(40,60,120,.2);pointer-events:none}
.t2bub.no{display:none}
.t2map{position:fixed;right:16px;top:calc(76px + env(safe-area-inset-top));bottom:230px;width:12px;border-radius:10px;background:linear-gradient(#ff6fae,#4fbf62);opacity:.92;z-index:6;pointer-events:none;box-shadow:0 0 0 3px rgba(255,255,255,.85)}
.t2map>u{position:absolute;left:0;right:0;top:0;border-radius:10px 10px 0 0;background:rgba(30,24,66,.62)}.t2map>i{position:absolute;left:-5px;right:-5px;height:3px;background:#fff;border-radius:2px}
.t2map .mk{position:absolute;left:50%;transform:translate(-50%,50%);width:26px;height:26px;border-radius:50%;border:2.5px solid #fff;font-size:11px;font-weight:900;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 4px rgba(0,0,0,.25);transition:bottom .25s}
.t2map .mk.me{width:32px;height:32px;background:#ff5f9e;font-size:12px;z-index:3}.t2map .mk.gh{background:rgba(150,160,200,.75);border-style:dashed}.t2map .mk.fr{width:22px;height:22px;font-size:10px}
.t2card{position:fixed;left:50%;top:calc(66px + env(safe-area-inset-top));transform:translateX(-50%) translateY(-8px);z-index:7;display:flex;align-items:center;gap:7px;background:rgba(255,255,255,.94);border-radius:999px;padding:5px 14px 5px 7px;box-shadow:0 4px 12px rgba(40,60,120,.2);opacity:0;transition:opacity .2s,transform .2s;pointer-events:none;width:max-content;max-width:min(80vw,440px);box-sizing:border-box}
.t2card.on{opacity:1;transform:translateX(-50%)}
.t2card i{font-style:normal;font-size:20px;line-height:1;width:26px;height:26px;display:flex;align-items:center;justify-content:center;flex:none}.t2card i svg{width:24px;height:24px}
.t2card b{font-size:14.5px;font-weight:900;line-height:1.2;color:#2a3358}
.t2card.fall{background:rgba(63,178,238,.95)}.t2card.save{background:rgba(63,184,90,.95)}.t2card.sur{background:rgba(255,111,174,.95)}.t2card.bell{background:rgba(255,200,40,.96)}.t2card.wind{background:rgba(90,168,255,.95)}
.t2card.fall b,.t2card.save b,.t2card.sur b,.t2card.wind b{color:#fff}.t2card.bell b{color:#5a3a00}
.t2ring{position:fixed;right:10px;bottom:calc(20px + env(safe-area-inset-bottom));width:148px;height:148px;z-index:8;pointer-events:none}
.t2hint{position:fixed;right:30px;bottom:calc(168px + env(safe-area-inset-bottom));z-index:7;font-size:12px;font-weight:900;color:#fff;background:rgba(40,50,90,.55);padding:3px 9px;border-radius:999px;pointer-events:none}
body.tw2 #twEmo{bottom:calc(196px + env(safe-area-inset-bottom))}
.t2slow{position:fixed;left:50%;bottom:calc(200px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9;display:none;align-items:center;gap:8px;background:#fff;border-radius:18px;padding:8px 10px 8px 14px;box-shadow:0 6px 18px rgba(40,60,120,.28);font-weight:800;font-size:14px}
.t2slow.on{display:flex}.t2slow button{border:0;border-radius:12px;padding:8px 12px;font-weight:900;font-size:14px}.t2slow .y{background:#7fe3ff;color:#06425e}.t2slow .n{background:#eef1f8;color:#5b6488}
.t2ov{position:fixed;inset:0;z-index:40;display:none;align-items:flex-end;justify-content:center;background:rgba(20,30,60,.35)}
.t2ov.on{display:flex}
.t2sheet{width:min(560px,100vw);max-height:94vh;overflow-y:auto;background:#f7f9ff;border-radius:26px 26px 0 0;box-shadow:0 -8px 30px rgba(20,30,60,.3);padding-bottom:calc(14px + env(safe-area-inset-bottom));-webkit-overflow-scrolling:touch}
.t2ban{position:relative;height:200px;border-radius:26px 26px 0 0;overflow:hidden;background:linear-gradient(#7cc7f7,#cfeeff 70%,#f2fbff)}
.t2ban svg.tw{position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);height:190px}
.t2ban .ttl{position:absolute;left:18px;top:16px;font-size:30px;font-weight:900;color:#fff;text-shadow:0 3px 0 rgba(30,80,140,.35)}
.t2ban .sub{position:absolute;left:20px;top:56px;font-size:13px;font-weight:800;color:#fff;background:rgba(30,90,160,.35);padding:3px 9px;border-radius:999px}
.t2ban .best{position:absolute;left:18px;bottom:14px;font-size:14px;font-weight:900;color:#5a3a00;background:#ffd23f;padding:5px 11px;border-radius:999px;box-shadow:0 3px 0 #c99700}
.t2x{position:absolute;right:12px;top:12px;width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center;box-shadow:0 3px 8px rgba(0,0,0,.15)}
.t2bd{padding:12px 14px 4px;display:flex;flex-direction:column;gap:12px}
.t2wind{display:flex;align-items:center;gap:10px;background:linear-gradient(90deg,#5aa8ff,#7ad0ff);color:#fff;border-radius:18px;padding:10px 12px}
.t2wind .ic{width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.25);display:flex;align-items:center;justify-content:center;font-size:24px}
.t2wind b{display:block;font-size:16px}.t2wind span{font-size:13px;font-weight:700;opacity:.95}
.t2modes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.t2mode{position:relative;background:#fff;border:3px solid #e3e8f4;border-radius:20px;padding:10px 12px;text-align:left;font:inherit;color:inherit}
.t2mode.on{border-color:#ff6fae;box-shadow:0 0 0 3px rgba(255,111,174,.18)}
.t2mode .tag{display:inline-block;color:#fff;font-size:12px;font-weight:900;padding:3px 9px;border-radius:999px}
.t2mode .big{font-size:26px;font-weight:900;margin-top:4px}.t2mode .big em{font-style:normal;font-size:13px;color:#8a93b8;margin-left:4px}
.t2mode .ln{font-size:12px;font-weight:700;color:#5b6488}.t2mode .rec{font-size:12px;font-weight:800;color:#3a4066;margin-top:4px}
.t2mode .dots{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}.t2mode .dots i{width:14px;height:14px;border-radius:50%;background:#e3e8f4}
.t2mode .chk{position:absolute;right:10px;top:10px;width:26px;height:26px;border-radius:50%;background:#ff6fae;display:none;align-items:center;justify-content:center}.t2mode.on .chk{display:flex}
.t2rls{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.t2rl{background:#fff;border-radius:16px;padding:8px 6px;text-align:center;font-size:12.5px;font-weight:800;color:#3a4066;display:flex;flex-direction:column;align-items:center;gap:4px}
.t2brd{background:#fff;border-radius:18px;padding:8px 12px}.t2brd h4{margin:0 0 4px;font-size:13px;color:#5b6488}
.t2rk{display:flex;align-items:center;gap:8px;padding:4px 0;font-weight:800;font-size:14px}.t2rk i{width:24px;height:24px;border-radius:50%;color:#fff;font-style:normal;font-size:12px;display:flex;align-items:center;justify-content:center}.t2rk small{margin-left:auto;color:#5b6488;font-variant-numeric:tabular-nums}
.t2row{display:flex;gap:8px}.t2row button{flex:1;border:0;border-radius:16px;background:#fff;padding:10px;font-weight:900;font-size:14px;color:#3a4066;display:flex;align-items:center;justify-content:center;gap:6px;box-shadow:0 3px 0 #dfe5f2}
.t2cta{border:0;border-radius:20px;background:linear-gradient(#ffd75a,#ffb800);color:#4a2a00;font-size:20px;font-weight:900;padding:15px;box-shadow:0 5px 0 #c98a00;margin:4px 14px 0;width:calc(100% - 28px)}
.t2cta:active,.t2row button:active,.t2mode:active{transform:translateY(3px)}
.t2sel .t2ft{position:sticky;bottom:calc(-14px - env(safe-area-inset-bottom));z-index:3;background:linear-gradient(rgba(247,249,255,0),#f7f9ff 26%);padding:8px 0 calc(14px + env(safe-area-inset-bottom));margin-bottom:calc(-14px - env(safe-area-inset-bottom))}.t2sel.pr .t2ban{height:104px}.t2sel.pr .t2ban svg.tw,.t2sel.pr .t2ban .best,.t2sel.pr .t2brd,.t2sel.pr .t2row{display:none}
.t2pk{background:#fff;border-radius:18px;padding:10px 12px 12px}.t2pk h4{margin:0 0 8px;font-size:15px;color:#3a4066}.t2zs{display:grid;grid-template-columns:repeat(4,1fr);gap:7px}.t2zs button{border:3px solid #e3e8f4;background:#f7f9ff;border-radius:14px;padding:5px 2px 6px;min-height:58px;font:inherit;font-size:13px;font-weight:900;color:#3a4066}.t2zs button i{display:block;font-style:normal;font-size:22px;line-height:1.2}.t2zs button.on{border-color:var(--c);background:#fff;box-shadow:0 0 0 3px rgba(80,90,200,.12)}.t2zs button.lk,.t2ls button.lk{opacity:.42}
.t2ls{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:9px}.t2ls button{border:3px solid #e3e8f4;background:#fff;border-radius:16px;padding:8px 4px;min-height:92px;font:inherit;color:#2a3358}.t2ls button i{display:block;font-style:normal;font-size:28px;line-height:1.15}.t2ls button b{display:block;font-size:17px;font-weight:900}.t2ls button small{display:block;font-size:12px;font-weight:800;color:#5b6488}.t2ls button.on{border-color:var(--c);background:var(--c)}.t2ls button.on b,.t2ls button.on small{color:#fff}.t2pe{font-size:64px;line-height:1.2}.t2pq{background:#fff;border-radius:18px;padding:14px;text-align:center;font-size:16px;font-weight:800;color:#3a4066;line-height:1.5}
.t2alt{display:block;margin:8px auto 0;border:0;background:none;color:#5b6488;font-size:15px;font-weight:900;padding:10px 22px;min-height:44px}
.t2res .top{padding:18px 14px 6px;text-align:center;background:linear-gradient(#7cc7f7,#dff4ff);border-radius:26px 26px 0 0}
.t2res .rt{font-size:30px;font-weight:900;color:#fff;text-shadow:0 3px 0 rgba(30,80,140,.35)}
.t2stars{display:flex;justify-content:center;align-items:flex-end;gap:10px;margin-top:8px}.t2st{display:flex;flex-direction:column;align-items:center;font-weight:900;font-size:12.5px;color:#16213d;width:96px}.t2st small{font-size:11px;color:#5b6488;font-weight:700}.t2st.no{opacity:.75}
.t2tim{text-align:center;margin:6px 0 2px}.t2tim b{font-size:34px;font-weight:900;font-variant-numeric:tabular-nums}.t2tim span{display:block;font-size:13px;font-weight:800;color:#2f9b57}
.t2zl{background:#fff;border-radius:18px;padding:8px 12px}.t2zl h4{margin:0 0 4px;font-size:13px;color:#5b6488}.t2zr{display:grid;grid-template-columns:92px 1fr 52px 64px;align-items:center;gap:6px;font-size:12.5px;font-weight:800;padding:3px 0}.t2zr .tr{height:10px;border-radius:6px;background:#eef1f8;overflow:hidden}.t2zr .tr i{display:block;height:100%;border-radius:6px}.t2zr .t{font-variant-numeric:tabular-nums;text-align:right}.t2zr .f{color:#5b6488;font-weight:700}
.t2rw{display:flex;flex-wrap:wrap;gap:6px}.t2rw span{display:flex;align-items:center;gap:5px;background:#fff;border-radius:999px;padding:6px 11px;font-weight:900;font-size:13px}.t2rw span.lk{opacity:.6}
.t2btns{display:grid;grid-template-columns:1fr 1.3fr;gap:10px;padding:4px 14px 0}.t2btns button{border:0;border-radius:18px;padding:14px;font-size:17px;font-weight:900;display:flex;align-items:center;justify-content:center;gap:6px}.t2btns .w{background:#fff;color:#3a3560;box-shadow:0 4px 0 #dfe5f2}.t2btns .y{background:linear-gradient(#ffd75a,#ffb800);color:#4a2a00;box-shadow:0 4px 0 #c98a00}
.t2cards{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:16px}.t2rc{background:#fff;border-radius:20px;padding:14px 8px;text-align:center;font-weight:900;font-size:15px;display:flex;flex-direction:column;align-items:center;gap:8px}.t2rc small{font-size:12px;color:#5b6488;font-weight:700}
.t2dex{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;padding:14px}.t2dx{background:#fff;border-radius:18px;padding:10px;display:flex;gap:10px;align-items:center}.t2dx .e{font-size:32px;width:46px;height:46px;border-radius:14px;background:#fff0f6;display:flex;align-items:center;justify-content:center;flex:none}.t2dx b{display:block;font-size:14px}.t2dx small{font-size:11.5px;color:#5b6488;font-weight:700}.t2dx.no .e{background:#eef1f8;filter:grayscale(1);opacity:.5}.t2dx.no b{color:#8a93b8}
.t2h2{font-size:20px;font-weight:900;padding:16px 16px 0;display:flex;align-items:center;gap:8px}
@media (min-width:700px) and (min-height:700px){ .t2pill{padding:7px 18px 7px 8px}.t2pill .zc{width:46px;height:46px}.t2pill small{font-size:13px}.t2pill b{font-size:24px}.t2pill .tm{font-size:18px}
  .t2card .ib{width:60px;height:60px;font-size:36px}.t2card .nm{font-size:22px}.t2card .tp{font-size:15px}.t2map{width:20px;right:20px}.t2map .mk.me{width:38px;height:38px}
  .t2sheet{width:min(680px,100vw)}.t2ban{height:260px}.t2ban svg.tw{height:250px}.t2ban .ttl{font-size:40px}.t2mode .big{font-size:32px}.t2cta{font-size:24px;padding:18px}.t2wind b{font-size:19px}.t2rl{font-size:14px} }
@media (prefers-reduced-motion:reduce){ .t2card{transition:none} }`;
let uiOn=false;
function ui(){ if(uiOn){ ["t2Strip","t2Card"].forEach(k=>{ const e=el(k); if(e) e.classList.remove("on"); }); { const e=el("t2Fr"); if(e) e.style.opacity=0; } return; } uiOn=true; const st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
  const H=document.createElement("div"); H.id="t2H"; H.innerHTML=`<div class="t2pill"><div class="zc" id="t2Zc">${IC.cloud("#fff",24)}</div><div><small id="t2Zn"></small><b id="t2Fl"></b></div><i class="gi" id="t2Gi"></i><div class="tm">${IC.clock("#30365a",17)}<span id="t2Tm">0:00</span></div></div>
    <div class="t2bub" id="t2Bub"></div><div class="t2map" id="t2Map"></div><div class="t2card" id="t2Card"></div><div class="t2strip" id="t2Strip"></div><div class="t2fr" id="t2Fr"></div>
    <svg class="t2ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,.5)" stroke-width="6"/><circle id="t2RingC" cx="50" cy="50" r="46" fill="none" stroke="#3fd07a" stroke-width="6" stroke-linecap="round" stroke-dasharray="0 300" transform="rotate(-90 50 50)"/></svg>
    <div class="t2hint" id="t2Hint">꾹 = 높이</div><div class="t2slow" id="t2Slow"></div>`;
  (el("twUI")||document.body).appendChild(H); }
let cardT=0;
/* (v770) 안내 = 위쪽 한 줄 (이름 · 설명 · 단계 세 줄이던 카드가 화면을 가렸음). tag = 함정 규칙 한 줄 · 이미 세 번 본 함정은 안 보여 줌 */
function hint(kind, ic, tx, ms){ const c=el("t2Card"); if(!c || !tx) return; c.className="t2card on "+kind; c.innerHTML='<i>'+ic+'</i><b>'+tx+'</b>'; clearTimeout(cardT); cardT=setTimeout(()=>c.classList.remove("on"), ms||2000); }
T2.hint = hint;
/* 위쪽 한 줄 글 (무궁화 노래) — tick 마다 부르고, 안 부르면 저절로 사라짐 */
function strip(h, hot){ const T=TW.t2, e=el("t2Strip"); if(!e || !T) return; T.stT=.25; if(T.stH!==h){ T.stH=h; e.innerHTML=h; } const c="t2strip on"+(hot?" hot":""); if(e.className!==c) e.className=c; }
function stripTick(dt){ const T=TW.t2; if(!(T.stT>0)){ if(T.stH===undefined){ T.stH=null; const e=el("t2Strip"); if(e) e.className="t2strip"; } return; } T.stT-=dt; if(T.stT<=0){ T.stH=null; const e=el("t2Strip"); if(e) e.className="t2strip"; } }
function card(kind, nm, tp, ic){ const I={fall:IC.bub(24), save:IC.cloud("#fff",24), sur:"😮", bell:"🔔", tag:ic||"🗼"}[kind]||ic||""; const t=kind==="tag"||kind==="fall"||kind==="sur" ? (tp||nm) : nm; const m=(kind==="fall"||kind==="sur") && t.match(/^(\S{1,3}) (.+)$/), em=m && !/[가-힣0-9a-z]/i.test(m[1]); hint(kind, em ? m[1] : I, em ? m[2] : t, kind==="tag" ? 2000 : 2200); }
T2.card = card;
function tag(k, ph, L){ const gate=k==="gate" && L, N=gate ? ["🔔","","문지기 · "+ZN[L.z].gnm] : NM[k]; if(!N) return; TW.t2.phNow=ph; if(!TW.bot){ const r=rec(); r.hn=r.hn||{}; const kk=gate?"g"+L.z:k; if((r.hn[kk]|0)>=3) return; r.hn[kk]=(r.hn[kk]|0)+1; recSave(r); } card("tag", N[1], N[2], N[0], ph); }
T2.hud = function(){ const T=TW.t2; if(!T || !el("t2Fl")) return; const z=Math.min(T.zNow!=null?T.zNow:zoneOf(TW.cp), Math.ceil(T.n/10)-1), Z=ZN[z], fl=Math.min(T.n, Math.min(twFloorAt(), TW.cp)+1), sh=TW.cp>0 && TW.cp%10===0 && TW.cp<T.n && Math.abs(TW.p.y-T.flY[TW.cp])<1.2;
  el("t2Zn").textContent=(T.prac?"연습 · ":"")+(sh ? "구름 쉼터" : (z+1)+"구역 "+Z.nm); el("t2Fl").innerHTML=(TW.fin && !T.prac?T.n:fl)+"층 <em>/ "+T.n+"</em>"; el("t2Zc").style.background=sh?"#7cc0ef":Z.c; { let k=null; const f=Math.min(TW.cp,T.n-1), F=FR(f), vp=(TW.p.x-F.cx)*F.d[0]+(TW.p.z-F.cz)*F.d[1]; T.encs.concat(T.tags.filter(t=>t.v!=null)).forEach(e=>{ if(e.f===f && e.v-1.4<=vp && (!k || e.v>k.v)) k=e; }); const L=T.lanes[T.laneOf[f]], N=NM[k?k.k:L&&L.k!=="gate"?L.k:"gate"], ic=TW.fin && !T.prac?"🏆":N?N[0]:""; const g=el("t2Gi"); if(g && g.textContent!==ic) g.textContent=ic; }
  const t=elapsed(), m=Math.floor(t/60), s=Math.floor(t%60); el("t2Tm").textContent=T.prac ? "🎯" : m+":"+(s<10?"0":"")+s;
  const bb=el("t2Bub"); if(T.mode==="t2p"){ bb.classList.add("no"); } else { bb.classList.remove("no"); const has=T.bub[z]; bb.innerHTML=IC.bub(24, !has)+'<b>'+(has?1:0)+'</b>'; }
  /* 탑 지도 */ const mp=el("t2Map"); if(mp){ const n=T.n, Y=f=>Math.max(0,Math.min(100,(f-0.5)/n*100)).toFixed(1)+"%"; let h='<u style="bottom:'+Y(TW.cp+.5)+'"></u>'; for(let k=10;k<n;k+=10) h+='<i style="bottom:'+(k/n*100)+'%"></i>';
    const r=rec(), best=recWk(r, T.wk, T.mode); if(best.gh && !TW.fin && !T.prac){ const gi=Math.min(best.gh.length-1, Math.floor(t/2)); if(gi>=0) h+='<div class="mk gh" style="bottom:'+Y(best.gh.charCodeAt(gi)-48+1)+'">👻</div>'; }
    let nf=0; try{ Object.keys(TWN.tree).forEach(k=>{ if(k===myCode || nf>=8) return; const d=TWN.tree[k]; if(!d || !d.p || !d.i) return; const py=+d.p[1]||0; let f=0; (TW.ys||[]).forEach((yy,i)=>{ if(py>=yy-0.35) f=i; }); nf++; const nm=String(d.i.n||"?"); h+='<div class="mk fr" style="bottom:'+Y(f+1)+';background:'+["#ff7a59","#7b61ff","#2fbf71","#ff9f1c","#3fa8f5","#e056fd","#00b894","#fd79a8"][nf%8]+'">'+esc(nm.slice(0,1))+'</div>'; }); }catch(e){}
    h+='<div class="mk me" style="bottom:'+Y(fl)+'">나</div>'; if(!mp.style.background || mp.dataset.n!=n){ mp.dataset.n=n; const zs=ZN.slice(0,n/10); mp.style.background="linear-gradient(0deg,"+zs.map((q,i)=>q.c+" "+(i/zs.length*100)+"%,"+q.c+" "+((i+1)/zs.length*100)+"%").join(",")+")"; } mp.innerHTML=h; } };
function slowOn(){ (TW.t2.Sall||TW.S).forEach(x=>{ if(x.rot) x.rot.w*=0.6; if(x.kind==="spin"||x.kind==="sweep") x.sp*=0.6; if(x.kind==="laser"||x.kind==="pend") x.sp*=0.6; }); }   /* (v773) 전: 지금 구역 것만 느려지고 다음 구역은 그대로였음 */
function slowOffer(){ const s=el("t2Slow"); if(!s || TW.fin || !TW.on) return; s.innerHTML='🍃 천천히 바람을 불러 볼까요? <button class="y">불러요</button><button class="n">괜찮아요</button>'; s.classList.add("on");
  s.querySelector(".y").onclick=()=>{ s.classList.remove("on"); TW.t2.slow=true; slowOn(); toast("🍃 <b>천천히 바람</b> — 함정이 느려졌어요<br><small>이번 판은 세 번째 별을 못 받아요</small>", 2400); };
  s.querySelector(".n").onclick=()=>s.classList.remove("on"); setTimeout(()=>s.classList.remove("on"), 9000); }
/* 🎯 연습 끝 (열린 칸을 다 했을 때) */
function pracEnd(){ const T=TW.t2; if(TW.fin) return; TW.fin=true; TW.tEnd=elapsed(); try{ SND.win(); act("yay"); }catch(e){} let ov=el("t2Res"); if(!ov){ ov=document.createElement("div"); ov.id="t2Res"; ov.className="t2ov"; document.body.appendChild(ov); }
  const top=T.prac.max>=T.n-1; ov.innerHTML='<div class="t2sheet t2res"><div class="top"><div class="rt">연습 끝!</div><div class="t2pe">🎯</div><div class="t2tim"><span style="font-size:16px">'+(top?"80층까지 다 연습했어요":(T.prac.max+1)+"층까지 연습했어요")+'</span></div></div><div class="t2bd"><div class="t2pq">'+(top?"이제 도전에서 기록을 세워 봐요!":"여기부터는 도전에서 직접 올라가 봐요.<br>올라간 만큼 연습할 층이 더 열려요.")+'</div></div>'
    +'<button class="t2cta" id="t2PC">🗼 도전하러 가기</button><div class="t2btns" style="margin-top:10px"><button class="w" id="t2PH">'+IC.home(20)+'마을로</button><button class="w" id="t2PA">'+IC.retry(20)+'다시 연습</button></div></div>';
  setTimeout(()=>ov.classList.add("on"), 700); el("t2PH").onclick=()=>{ ov.classList.remove("on"); twLeave(); }; el("t2PA").onclick=()=>{ ov.classList.remove("on"); twEnterGo("t2p"); }; el("t2PC").onclick=()=>{ ov.classList.remove("on"); T2.pracF=null; T2.resume=!!svGet("t2c"); twEnterGo("t2c"); }; T2.hud(); }
/* 🏆 꼭대기 — 별 3개 · 구역별 기록 · 받은 것 */
T2.win = function(){ if(TW.fin) return; if(TW.t2.prac){ pracEnd(); return; } const T=TW.t2; const t=elapsed(); TW.fin=true; TW.tEnd=t; const zl=Math.ceil(T.n/10)-1; T.zt[zl]=+(t-(T.zStart[zl]!=null?T.zStart[zl]:t)).toFixed(1);
  if(TW.bot){ T.botWin=t; return; }
  const MD=MODES[T.mode], st=[true, t<=MD.star, T.falls<=5 && !T.slow], ns=st.filter(Boolean).length, r=rec(), W=recWk(r, T.wk, T.mode), prev=W.best, first=!prev, better=!first && t<prev;
  W.n=(W.n|0)+1; W.st=Math.max(W.st|0, ns); W.fl=T.n; if(first || better){ W.best=+t.toFixed(1); W.zt=T.zt.slice(); W.zf=T.zf.slice(); W.gh=T.gh; }
  if(ns===3) r.foot=1; recSave(r);
  const d=dayKey(), R0=TW.rec[d]||(TW.rec[d]={}), m=R0[T.mode]||(R0[T.mode]={}), dfirst=!m.best; m.best=dfirst?t:Math.min(m.best,t); m.n=(m.n|0)+1; m.fl=T.n;
  svDel(); let coin=0; if(T.mode==="t2c" ? !R0.pay8 : !R0.pay){ if(T.mode==="t2c"){ coin=75; R0.pay8=1; if(!R0.pay){ R0.pay=1; coin=150; } } else { R0.pay=1; coin=30; } try{ TECO.addCoin(coin); }catch(e){} try{ saveBag(); }catch(e){} } store("hyeng_proto_tower", TW.rec);
  /* (v769) 끝나면 카메라가 앞으로 돌아 얼굴이 보이게 */ if(!TW.fp){ TW.yawTo=hero.face; TW.snap=1; TW.pit=0.24; }
  try{ SND.big(); }catch(e){} try{ act("yay"); emote(hero,"🏆"); say("I did it!"); twConfetti(); }catch(e){} try{ twEmote("🎉"); }catch(e){}
  if(dfirst || better){ try{ twSocT=0; publish().catch(()=>{}); }catch(e){} }
  setTimeout(()=>result({t, st, prev, first, better, coin, ns}), 1100); T2.hud(); };
function zoneTime(s){ s=Math.max(0,+s||0); return Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"); }
function result(o){ const T=TW.t2, MD=MODES[T.mode], r=rec(), nz=Math.ceil(T.n/10); let ov=el("t2Res"); if(!ov){ ov=document.createElement("div"); ov.id="t2Res"; ov.className="t2ov"; document.body.appendChild(ov); }
  const sd=(on,b,sm)=>'<div class="t2st'+(on?'':' no')+'">'+IC.star(on?84:64,on)+'<b>'+b+'</b><small>'+sm+'</small></div>';
  const tgt=Math.round(MD.star/60), mx=Math.max(1,...T.zt.slice(0,nz).map(x=>+x||0));
  const zl=ZN.slice(0,nz).map((Z,i)=>'<div class="t2zr"><span>'+Z.ic+' '+Z.nm+'</span><div class="tr"><i style="width:'+Math.round((+T.zt[i]||0)/mx*100)+'%;background:'+Z.c+'"></i></div><span class="t">'+zoneTime(T.zt[i])+'</span><span class="f">떨어짐 '+(T.zf[i]|0)+'</span></div>').join("");
  const ti=Object.keys(T.rung).map(z=>ZN[z].title), cs=Object.keys(T.caught);
  ov.innerHTML='<div class="t2sheet t2res"><div class="top"><div class="rt">꼭대기 도착!</div><div class="t2stars">'+sd(o.st[0],"꼭대기",T.n+"층 도착")+sd(o.st[1],tgt+"분 안",twTime(o.t))+sd(o.st[2],"떨어짐 5번 이하",T.slow?"천천히 바람을 썼어요":(T.falls+"번 떨어짐"))+'</div>'
    +'<div class="t2tim"><b>'+twTime(o.t)+'</b><span>'+(o.first?"이번 주 첫 기록!":o.better?"내 최고보다 "+(o.prev-o.t).toFixed(1)+"초 빨라요 · 새 기록!":"이번 주 내 최고 "+twTime(o.prev))+'</span></div></div>'
    +'<div class="t2bd"><div class="t2zl"><h4>구역별 기록</h4>'+zl+'</div><div><h4 style="margin:0 0 6px;font-size:13px;color:#5b6488">받은 것</h4><div class="t2rw">'+(o.coin?'<span>'+IC.coin(18)+'+'+o.coin+'</span>':'<span class="lk">'+IC.coin(18)+'꼭대기 코인은 하루 한 번</span>')
    +ti.map(x=>'<span>'+IC.badge(18)+'칭호 '+x+'</span>').join("")+(o.ns===3?'<span>'+IC.foot(18)+'구름 발자국!</span>':'<span class="lk">'+IC.foot(18)+'별 3개면 구름 발자국</span>')+(cs.length?'<span>📖 함정 도감 '+cs.length+'개</span>':'')+'</div></div></div>'
    +'<div class="t2btns"><button class="w" id="t2Home">'+IC.home(20)+'마을로</button><button class="y" id="t2Again">'+IC.retry(20)+'다시 오르기</button></div></div>';
  ov.classList.add("on"); el("t2Home").onclick=()=>{ ov.classList.remove("on"); twLeave(); }; el("t2Again").onclick=()=>{ ov.classList.remove("on"); twEnterGo(T.mode); }; }
/* 처음 한 번 — 그림 규칙 세 장 */
function rules(first){ let ov=el("t2Rule"); if(!ov){ ov=document.createElement("div"); ov.id="t2Rule"; ov.className="t2ov"; document.body.appendChild(ov); }
  ov.innerHTML='<div class="t2sheet"><div class="t2h2">☁️ 새 하늘 타워 약속 세 가지</div><div class="t2cards"><div class="t2rc">'+IC.safe(64)+'판<small>밟아요</small></div><div class="t2rc">'+IC.danger(64)+'빨강·용암<small>닿으면 떨어져요</small></div><div class="t2rc">'+IC.bub(64)+'파란 방울<small>한 번 받아 줘요</small></div></div>'
    +'<div class="t2cards" style="padding-top:0"><div class="t2rc">🟡<small>노랑 = 점프대 · 별</small></div><div class="t2rc">👀<small>보고 · 기다렸다 뛰기</small></div><div class="t2rc">⬆️<small>톡 = 낮게 · 꾹 = 높이</small></div></div><button class="t2cta" id="t2RuleOk">알겠어요!</button></div>';
  ov.classList.add("on"); el("t2RuleOk").onclick=()=>{ ov.classList.remove("on"); if(first){ const r=rec(); r.rules=1; recSave(r); } if(TW.t2 && TW.on) tag(TW.t2.lanes[0].k, 0, TW.t2.lanes[0]); }; }
T2.rules = rules;
/* 📖 함정 도감 */
function dex(){ let ov=el("t2Dex"); if(!ov){ ov=document.createElement("div"); ov.id="t2Dex"; ov.className="t2ov"; document.body.appendChild(ov); } const r=rec(), ks=Object.keys(SUR), got=ks.filter(k=>r.dex[k]).length;
  ov.innerHTML='<div class="t2sheet"><div class="t2h2">'+IC.book(26)+'함정 도감 <small style="font-size:14px;color:#5b6488">'+got+' / '+ks.length+'</small></div><div class="t2dex">'+ks.map(k=>{ const o=r.dex[k]; return '<div class="t2dx'+(o?'':' no')+'"><div class="e">'+(o?SUR[k][0]:'❓')+'</div><div><b>'+(o?SUR[k][1]:'아직 몰라요')+'</b><small>'+(o?SUR[k][2]+' · '+o+'번 속음':'속으면 여기에 모여요')+'</small></div></div>'; }).join("")+'</div><button class="t2cta" id="t2DexX">닫기</button></div>';
  ov.classList.add("on"); el("t2DexX").onclick=()=>ov.classList.remove("on"); }
T2.dex = dex;
/* 탑 그림 (고르기 위) — 위로 갈수록 넓어지는 탑 */
function towerSvg(){ let s=''; const W=360, cx=W/2; for(let f=0; f<80; f+=2){ const w=26+RF(f)*6.6, y=200-f*2.3, c=ZN[Math.floor(f/10)].c; s+='<rect x="'+(cx-w/2)+'" y="'+y+'" width="'+w+'" height="3.8" rx="1.9" fill="'+c+'" opacity="'+(0.55+0.45*(f%4===0))+'"/>'; if(f%10===8 && f<78) s+='<ellipse cx="'+cx+'" cy="'+(y-3)+'" rx="'+(w/2+16)+'" ry="4.5" fill="#fff" opacity=".95"/>'; }
  return '<svg class="tw" viewBox="0 0 360 214"><rect x="'+(cx-9)+'" y="10" width="18" height="200" rx="4" fill="#ffffff" opacity=".85"/>'+s+'<g transform="translate('+(cx-12)+',0)"><path d="M3 5h18v5q0 9-9 11q-9-2-9-11z" fill="#ffd23f" stroke="#c99a10" stroke-width="1.5"/></g></svg>'; }
/* 고르기 화면 */
T2.ask = function(pick){ let ov=el("t2Sel"); if(!ov){ ov=document.createElement("div"); ov.id="t2Sel"; ov.className="t2ov"; document.body.appendChild(ov); } ui();
  const r=rec(), wk=wkKey(), dk=dayKey(), wd=windOf(dk), Wc=recWk(r, wk, "t2c"), Wp=recWk(r, wk, "t2p"), sel=pick||T2.pick||"t2c", sv=svGet(sel); T2.pick=sel;
  const d=new Date(wk+"T00:00:00Z"), wl=(d.getUTCMonth()+1)+"월 "+d.getUTCDate()+"일 주";
  const pm=pracMax(), LN=lanesNow(), open=LN.filter(l=>l.f1<=pm); let pl=open.find(l=>l.f0===T2.pickF); if(!pl) pl=open[open.length-1]; const pz=T2.pickZ!=null && open.some(l=>l.z===T2.pickZ) ? T2.pickZ : pl.z; if(pl.z!==pz) pl=open.filter(l=>l.z===pz).pop(); T2.pickF=pl.f0;
  const md=(k, W, tg, col, big, ln, nz, rc)=>'<button class="t2mode'+(sel===k?' on':'')+'" data-m="'+k+'"><div class="chk">'+IC.check(14)+'</div><span class="tag" style="background:'+col+'">'+tg+'</span><div class="big">'+big+(nz?'<em>'+nz+'구역</em>':'')+'</div><div class="ln">'+ln+'</div><div class="dots">'+ZN.slice(0,nz).map((Z,i)=>'<i style="'+(r.ti[i]?'background:'+Z.c:'')+'"></i>').join("")+'</div><div class="rec">'+(rc?rc:W.best?'내 기록 '+twTime(W.best)+' · '+'★'.repeat(W.st|0):'아직 기록 없음')+'</div></button>';
  let L=[]; try{ const seen={}; const add=(c,n,tw)=>{ if(!tw || tw.d!==dk || seen[c] || !(tw.c||tw.cf)) return; seen[c]=1; L.push({n, c:tw.c, cf:tw.cf}); }; add(myCode, kidInfo().n, twPub()); Object.entries(SOC.cls||{}).forEach(([c,h])=>{ if(h) add(c, h.n, h.tw); }); Object.entries(SOC.who||{}).forEach(([c,h])=>{ if(h) add(c, h.n, h.tw); }); }catch(e){}
  L.sort((a,b)=>(a.c||1e9)-(b.c||1e9) || (b.cf|0)-(a.cf|0)); const rk=L.slice(0,3).map((x,i)=>'<div class="t2rk"><i style="background:'+["#ffb020","#9aa6c0","#d08a50"][i]+'">'+(i+1)+'</i>'+esc(x.n)+'<small>'+(x.c?twTime(x.c):(x.cf|0)+'층')+'</small></div>').join("") || '<div class="t2rk" style="color:#8a93b8">오늘 아직 아무도 없어요 — 첫 번째가 되어 봐요!</div>';
  const best=Math.max(Wc.fl|0, Wp.fl|0), got=Object.keys(SUR).filter(k=>r.dex[k]).length;
  ov.innerHTML='<div class="t2sheet t2sel'+(sel==="t2p"?" pr":"")+'"><div class="t2ban">'+towerSvg()+'<div class="ttl">하늘 타워</div><div class="sub">'+wl+' · 이번 주 탑</div>'+(Wc.best?'<div class="best">내 최고 '+twTime(Wc.best)+'</div>':best?'<div class="best">내 최고 '+best+'층</div>':'')+'<button class="t2x" id="t2SelX" aria-label="닫기">'+IC.x(18)+'</button></div>'
    +'<div class="t2bd"><div class="t2wind"><div class="ic">'+wd.ic+'</div><div><b>오늘의 바람: '+wd.nm+'</b><span>'+wd.tip+'</span></div></div>'
    +'<div class="t2modes">'+md("t2p", {}, "연습", "#4fbf62", "골라서", "올라가 본 층까지 · 기록 없음", 0, (pm+1)+"층까지 열려 있어요")+md("t2c", Wc, "도전 탑", "#ff6fae", MODES.t2c.n+"층", "쉼터마다 저장 · 이어하기", MODES.t2c.zones)+'</div>'
    +(sel==="t2p" ? '<div class="t2pk"><h4>몇 층부터 연습할까요?</h4><div class="t2zs">'+ZN.map((Z,i)=>{ const ok=open.some(l=>l.z===i); return '<button data-z="'+i+'" class="'+(i===pz?'on':'')+(ok?'':' lk')+'" style="--c:'+Z.c+'"'+(ok?'':' disabled')+'><i>'+(ok?Z.ic:'🔒')+'</i>'+(i*10+1)+'층~</button>'; }).join("")+'</div><div class="t2ls">'+LN.filter(l=>l.z===pz).map(l=>{ const ok=l.f1<=pm, N=NM[l.k]; return '<button data-f="'+l.f0+'" class="'+(l.f0===pl.f0?'on':'')+(ok?'':' lk')+'" style="--c:'+ZN[pz].c+'"'+(ok?'':' disabled')+'><i>'+(ok?N[0]:'🔒')+'</i><b>'+(l.f0+1)+'층</b><small>'+(l.k==="gate"?"문지기":N[1].replace("무궁화 꽃이 피었습니다","무궁화"))+'</small></button>'; }).join("")+'</div></div>' : '')
    +(sel==="t2p" ? '' : '<div class="t2rls"><div class="t2rl">'+IC.safe(36)+'밟아요</div><div class="t2rl">'+IC.danger(36)+'닿으면 떨어져요</div><div class="t2rl">'+IC.bub(36)+'한 번 받아 줘요</div></div>')
    +'<div class="t2brd"><h4>오늘 우리 반</h4>'+rk+'</div><div class="t2row"><button id="t2DexB">'+IC.book(20)+'함정 도감 '+got+'/7</button><button id="t2RuleB">'+IC.q(20)+'약속</button></div></div>'
    +'<div class="t2ft">'+(sv ? '<button class="t2cta" id="t2Go2">'+(sv.z*10)+'층 쉼터부터 이어서 <small style="font-size:.62em;font-weight:800;opacity:.8">'+ZN[sv.z].ic+' '+ZN[sv.z].nm+'</small></button><button class="t2alt" id="t2Go">처음부터 다시</button>' : '<button class="t2cta" id="t2Go">'+(sel==="t2c"?"도전 탑 오르기":(pl.f0+1)+"층부터 연습하기")+'</button>')+'</div></div>';
  ov.classList.add("on"); el("t2SelX").onclick=()=>ov.classList.remove("on");
  ov.querySelectorAll(".t2mode").forEach(b=>b.onclick=()=>T2.ask(b.getAttribute("data-m")));
  ov.querySelectorAll(".t2zs button").forEach(b=>b.onclick=()=>{ T2.pickZ=+b.dataset.z; T2.pickF=null; T2.ask("t2p"); }); ov.querySelectorAll(".t2ls button").forEach(b=>b.onclick=()=>{ T2.pickF=+b.dataset.f; T2.ask("t2p"); });
  el("t2DexB").onclick=dex; el("t2RuleB").onclick=()=>rules(false);
  el("t2Go").onclick=()=>{ ov.classList.remove("on"); T2.resume=false; T2.pracF=T2.pick==="t2p" ? T2.pickF : null; twEnterGo(T2.pick); }; if(el("t2Go2")) el("t2Go2").onclick=()=>{ ov.classList.remove("on"); T2.resume=true; twEnterGo(T2.pick); }; try{ twBoardLoad(); }catch(e){} };

T2._p = {FR, BX, walk, net, COL, mc, ZN, NM, laneSign, signTxt, flag, spawnAt, rec};
})();
