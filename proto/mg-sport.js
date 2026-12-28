/* ═════════ 🎳🎯 볼링 · 다트 — 🎡 놀이 섬 볼링장
   (v638) 사용자: 「5번은 한 번씩 좋다」 = 한 건물에서 🎳 볼링 · 🎯 다트 하나 골라 한 판
   · 🎳 볼링 5프레임: 레인을 위로 쓱 밀면(빠르기 · 방향) 굴러감 · 콕 누르면 그쪽으로 · 🛡 범퍼(도랑 막기) 켜고 끄기
       핀끼리 부딪혀 넘어짐(원 충돌) · 스트라이크 X · 스페어 / · 점수 = 진짜 볼링 셈(5프레임)
   · 🎯 다트 3라운드 × 3개: 손가락으로 조준점을 옮기고 떼면 던짐(조준점이 살짝 흔들림) · 트리플 · 더블 · 불
       맞힌 숫자는 영어로 (triple twenty! → 60) — 숫자 영어 말하기 연습
   · 상: MG 공통 하루 3판 🪙 (볼링 40/70/100 · 다트 90/180/300 넘으면 5/7/9 · 그 밑 3)
   · (v731) 🎳 옆 레인 대결: 🤖 Tom(왼쪽) · Lily(오른쪽)가 같이 굴림(쉬움 · 보통 · 잘함 · 혼자) · 점수판 3줄 · 「Tom 스트라이크!」
       핀 손맛: 맞은 핀이 튀어 오르며 돎 · 핀 정리 막대 · 핀 세우는 판 · 스트라이크 다시 보기(느리게) · 더블 · 터키 · 부딪히는 소리
   시험 손잡이: MG.run.mode · .bw(볼링 상태) · .dt(다트 상태) · .throwBall(x, vx, vz) · .dart(x, y) · .fast · .menuGo(k) · .ready · .score */
(function(){
"use strict";
if(!window.MG) return;
const st=(k,v)=>{ try{ return typeof store==="function" ? store(k,v) : (v===undefined?JSON.parse(localStorage.getItem(k)||"null"):localStorage.setItem(k,JSON.stringify(v))); }catch(e){ return null; } };
const sayW=w=>{ try{ say(w); }catch(e){} };
const NUMW=["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty"];
const SEG=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
const NF=5;
const esc=x=>String(x==null?"":x).replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));
/* 볼링 점수 (NF 프레임) → [프레임별 누계(null=아직)] · 표시 글자 */
function bowlScore(rolls){ const out=[], marks=[]; let i=0, tot=0;
  for(let f=0;f<NF;f++){ const last=f===NF-1, a=rolls[i], b=rolls[i+1], c=rolls[i+2];
    if(a===undefined){ out.push(null); marks.push([]); continue; }
    if(!last){ if(a===10){ marks.push(["X"]); if(b!==undefined && c!==undefined){ tot+=10+b+c; out.push(tot); } else out.push(null); i+=1; }
      else { marks.push([a===0?"-":String(a), b===undefined?"":(a+b===10?"/":b===0?"-":String(b))]); if(b===undefined){ out.push(null); i+=1; continue; } if(a+b===10){ if(c!==undefined){ tot+=10+c; out.push(tot); } else out.push(null); } else { tot+=a+b; out.push(tot); } i+=2; } }
    else { const m=[]; const r=[a,b,c].filter(x=>x!==undefined); let pinsLeft=10;
      r.forEach((x,k)=>{ if(x===10 && pinsLeft===10){ m.push("X"); pinsLeft=10; } else if(pinsLeft<10 && x===pinsLeft){ m.push("/"); pinsLeft=10; } else { m.push(x===0?"-":String(x)); pinsLeft=pinsLeft===10?10-x:10; } });
      marks.push(m); const need=(a===10 || (b!==undefined && a+b===10))?3:2; if(r.length>=need){ tot+=r.slice(0,need).reduce((s,x)=>s+x,0); out.push(tot); } else out.push(null); i+=3; } }
  return {out, marks, total:tot}; }
function bowlDone(rolls){ let i=0; for(let f=0;f<NF-1;f++){ if(rolls[i]===undefined) return false; i+=rolls[i]===10?1:2; } const r=rolls.slice(i); if(r.length<2) return false; if(r[0]===10 || r[0]+r[1]===10) return r.length>=3; return true; }
function rollsInFrame(rolls){ /* 지금 프레임에서 몇 번째 굴림인지 · 핀을 새로 세울지 */ let i=0, f=0; while(f<NF-1){ if(i>=rolls.length) return {f, k:0, reset:true}; if(rolls[i]===10){ i++; f++; continue; } if(i+1>=rolls.length) return {f, k:1, reset:false}; i+=2; f++; }
  const r=rolls.slice(i), k=r.length; let reset=true; if(k===1) reset=r[0]===10; else if(k===2) reset=(r[0]===10&&r[1]===10)||(r[0]!==10&&r[0]+r[1]===10)||(r[0]===10&&false); if(k===2 && r[0]===10 && r[1]<10) reset=false; return {f:NF-1, k, reset:k===0?true:reset}; }

function css(){ if(document.getElementById("spCss")) return; const s=document.createElement("style"); s.id="spCss"; s.textContent=`
#mgUI .spR{position:absolute;inset:0;pointer-events:none;font-family:var(--kr);color:#fff} #mgUI.spOn .mgJoyH,#mgUI.spOn .mgJoy{display:none!important}
#mgUI .spHit{position:absolute;inset:0;pointer-events:auto;touch-action:none}
#mgUI .spSc{position:absolute;left:50%;top:calc(56px + env(safe-area-inset-top));transform:translateX(-50%);display:flex;gap:4px;pointer-events:none;background:#FFF6E3;border:3px solid #4A2E1F;border-radius:16px;padding:5px;max-width:96vw;box-shadow:0 0 0 3px #fff,0 5px 0 3px rgba(74,46,31,.35)}
#mgUI .spSc div{width:54px;background:#fff;color:#4A2E1F;border:2px solid #4A2E1F;border-radius:9px;text-align:center;font-family:var(--en);font-weight:900;overflow:hidden}
#mgUI .spSc div.cur{box-shadow:0 0 0 3px #FFC53D;background:#fffbe8}
#mgUI .spSc div small{display:block;background:#4A2E1F;color:#fff;font-size:10px;font-weight:700;padding:1px 0}
#mgUI .spSc div .m{display:flex;justify-content:flex-end;gap:4px;font-size:13px;min-height:18px;padding:1px 3px} #mgUI .spSc div .m span{min-width:12px} #mgUI .spSc div .t{font-size:17px;min-height:22px}
#mgUI .spSc div.tot{width:64px;background:#FFC53D}
#mgUI .spBig{position:absolute;left:50%;top:38%;transform:translate(-50%,-50%) scale(.6);opacity:0;font-family:var(--kr);font-size:62px;color:#FFC53D;-webkit-text-stroke:9px #4A2E1F;paint-order:stroke fill;filter:drop-shadow(0 6px 0 #4A2E1F);transition:all .25s;pointer-events:none;white-space:nowrap;text-align:center}
#mgUI .spBig.dt{top:auto;bottom:calc(76px + env(safe-area-inset-bottom));transform:translate(-50%,0) scale(.6);transform-origin:50% 100%}   /* 다트 = 판 아래 (꽂힌 다트를 안 가리게) · (v761) 안내 글 바로 위에 붙임 — 전엔 패드에서 아래로 잘리고 안내 글과 겹침 */
#mgUI .spBig.on{opacity:1;transform:translate(-50%,-50%) scale(1)} #mgUI .spBig.dt.on{transform:translate(-50%,0) scale(1)} #mgUI .spBig small{display:block;font-size:24px;font-family:var(--kr);color:#fff;-webkit-text-stroke:6px #4A2E1F}
#mgUI .spSay{position:absolute;left:50%;bottom:calc(22px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#4A2E1F;color:#fff;border-radius:16px;padding:9px 18px;font-size:16.5px;white-space:nowrap;pointer-events:none;box-shadow:0 0 0 3px #fff}
#mgUI .spBtn{position:absolute;right:calc(14px + env(safe-area-inset-right));bottom:calc(74px + env(safe-area-inset-bottom));pointer-events:auto;font:inherit;font-family:var(--kr);border:3px solid #4A2E1F;border-radius:16px;padding:8px 12px;min-height:46px;background:#fff;color:#4A2E1F;font-size:15px;box-shadow:0 4px 0 #4A2E1F}
#mgUI .spAim{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 2px rgba(0,0,0,.4),inset 0 0 0 2px rgba(0,0,0,.3);pointer-events:none;display:none}
#mgUI .spAim::before,#mgUI .spAim::after{content:"";position:absolute;background:#ff4d5e;left:50%;top:50%} #mgUI .spAim::before{width:2px;height:56px;margin:-28px 0 0 -1px} #mgUI .spAim::after{height:2px;width:56px;margin:-1px 0 0 -28px}
/* (v754 P6-0b) 꾹 고리 (1.2초 차면 주황 → 그 뒤 빨강 = 손이 떨려요) · 세기 띠 · 라운드 목표 칩 */
#mgUI .spAim .rg{position:absolute;inset:-11px;border-radius:50%;display:none;text-decoration:none;background:conic-gradient(#7CFF9A calc(var(--k,0)*360deg),rgba(255,255,255,.18) 0);-webkit-mask:radial-gradient(circle,transparent 62%,#000 64%);mask:radial-gradient(circle,transparent 62%,#000 64%)}
#mgUI .spAim.hold .rg{display:block} #mgUI .spAim.hot .rg{background:#ff8a3d;animation:spHot .5s ease-in-out infinite alternate} #mgUI .spAim.hot{border-color:#ffb2a8}
@keyframes spHot{to{background:#ff4d5e}}
#mgUI .spPw{position:absolute;right:calc(16px + env(safe-area-inset-right));top:50%;transform:translateY(-50%);width:22px;height:170px;border-radius:12px;background:rgba(255,246,227,.92);border:3px solid #4A2E1F;box-shadow:0 3px 0 rgba(74,46,31,.35);pointer-events:none}
#mgUI .spPw i{position:absolute;left:2px;right:2px;background:#3fc46a;border-radius:6px;transition:top .3s,height .3s}
#mgUI .spPw b{position:absolute;left:-7px;right:-7px;height:6px;margin-top:-3px;border-radius:3px;background:#ff4d5e;box-shadow:0 0 0 2px #fff} #mgUI .spPw b.ok{background:#2f8cff}
#mgUI .spPw small{position:absolute;left:50%;bottom:-30px;transform:translateX(-50%);font-size:12.5px;line-height:1;padding:4px 6px;border-radius:9px;background:#4A2E1F;color:#fff6e3;white-space:nowrap}
#mgUI .spGoal{position:absolute;left:50%;top:calc(126px + env(safe-area-inset-top));transform:translateX(-50%);padding:5px 14px;border-radius:999px;background:#FFF6E3;border:2.5px solid #4A2E1F;color:#4A2E1F;font-size:14px;white-space:nowrap;pointer-events:none;box-shadow:0 3px 0 rgba(74,46,31,.35)}
#mgUI .spGoal b{font-weight:400;color:#c2410c} #mgUI .spGoal i{font-style:normal;font-family:var(--en);font-weight:900;color:#3fc46a;margin-left:2px}
#mgUI .spGoal.vs{top:calc(158px + env(safe-area-inset-top))} #mgUI .spSc.dvs{gap:8px} #mgUI .spSc.dvs div.dv{width:min(42vw,170px)} #mgUI .spSc.dvs .dv small{font-size:13px;padding:3px 0;font-family:var(--kr)} #mgUI .spSc.dvs .dv .t{font-size:30px;line-height:1.15;min-height:34px} #mgUI .spSc.dvs .dv .m{justify-content:center;gap:12px;color:#8a6a4a}
#mgUI .spGoal.ok{background:#e3f8e6;border-color:#2f8a4a} #mgUI .spGoal.v3{font-size:15px} #mgUI .spGoal.v3 b{font-family:var(--en);font-weight:900;font-size:18px;color:#4A2E1F}
#mgUI .spSc div .t em{font-style:normal;font-size:11px;color:#3fc46a;margin-left:2px}
#mgUI .spSc div .m,#mgUI .spSc div .t{width:auto;white-space:nowrap}   /* 안쪽 칸이 54px 로 좁아 「60」 이 두 줄로 갈라지던 것 */
@media (prefers-reduced-motion:reduce){ #mgUI .spAim.hot .rg{animation:none;background:#ff4d5e} }
#mgUI .spMenu{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:12px;pointer-events:auto;padding:calc(60px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));background:rgba(20,16,50,.55)}
#mgUI .spMenu.on{display:flex} #mgUI .spMenu h2{margin:0;font-weight:400;font-size:32px;text-shadow:0 3px 0 rgba(0,0,0,.3)} #mgUI .spMenu .sub{font-size:14px;opacity:.9;text-align:center}
#mgUI .spMenu .g{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(100%,460px)}
#mgUI .spMenu .g button{font:inherit;border:0;border-radius:20px;background:#fff;color:#1d2450;box-shadow:0 5px 0 #9aa6d8;padding:12px 8px;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:20px}
#mgUI .spMenu .g button .e{font-size:54px} #mgUI .spMenu .g button small{font-size:12.5px;opacity:.7}
#mgUI .spMenu .g button:active{transform:translateY(4px);box-shadow:0 1px 0 #9aa6d8}
#mgUI .spMenu .tg{font:inherit;border:0;border-radius:14px;padding:8px 14px;min-height:44px;background:rgba(255,255,255,.2);color:#fff;font-size:15px} #mgUI .spMenu .tg.on{background:#3fc46a}
#mgUI .spMenu .out{font:inherit;border:0;border-radius:14px;padding:9px 20px;min-height:44px;background:rgba(255,255,255,.18);color:#fff;font-size:15px}
/* (v731) 점수판 3줄 (나 · Tom · Lily) · 친구 소식 · 다시 보기 표 */
#mgUI .spSc.multi{flex-direction:column;gap:3px;padding:5px 6px}
#mgUI .spSc.multi .rw{display:flex;gap:3px;align-items:stretch}
#mgUI .spSc.multi .rw{border-radius:9px;padding:1px}
#mgUI .spSc.multi .nm{width:54px;align-self:center;font-family:var(--kr);font-size:14px;color:#4A2E1F;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;text-align:left;padding-left:2px}
#mgUI .spSc.multi .nm i{font-style:normal;display:inline-block;width:15px;font-size:12px} #mgUI .spSc.multi .nm i.go{animation:spBob .5s ease-in-out infinite alternate}
@keyframes spBob{to{transform:translateY(-3px)}}
#mgUI .spSc.multi .rw.me{background:#ffe3cc} #mgUI .spSc.multi .rw.me .nm{color:#d4472c}
#mgUI .spSc.multi .rw.hot{animation:spHot 1.3s ease-out} @keyframes spHot{0%,40%{background:#FFC53D}100%{background:transparent}}
#mgUI .spSc.multi .rw.me.hot{animation-name:spHotMe} @keyframes spHotMe{0%,40%{background:#FFC53D}100%{background:#ffe3cc}}
#mgUI .spSc.multi .f{width:40px;background:#fff;color:#4A2E1F;border:2px solid #4A2E1F;border-radius:8px;text-align:center;font-family:var(--en);font-weight:900;display:flex;flex-direction:column;justify-content:center;line-height:1.08;padding:1px 0}
#mgUI .spSc.multi .f i{font-style:normal;font-size:11.5px;min-height:13px;display:block;white-space:nowrap} #mgUI .spSc.multi .f b{font-size:13.5px;min-height:14px;display:block}
#mgUI .spSc.multi .f.cur{box-shadow:0 0 0 2px #FFC53D;background:#fffbe8}
#mgUI .spSc.multi .f.tot{width:42px;background:#fff1c9;font-size:17px}
#mgUI .spSc.multi .rw.lead .f.tot{background:#FFC53D}
#mgUI .spPop{position:absolute;left:50%;top:150px;transform:translate(-50%,-8px) scale(.9);opacity:0;background:#FFC53D;color:#4A2E1F;border:3px solid #4A2E1F;border-radius:999px;padding:5px 16px;font-size:18px;white-space:nowrap;pointer-events:none;box-shadow:0 4px 0 #4A2E1F;transition:opacity .2s,transform .25s cubic-bezier(.34,1.56,.64,1)}
#mgUI .spPop.on{opacity:1;transform:translate(-50%,0) scale(1)}
#mgUI .spRp{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(24px + env(safe-area-inset-bottom));white-space:nowrap;display:none;background:#ff3b5c;color:#fff;border-radius:999px;padding:6px 14px;font-size:15px;pointer-events:none;box-shadow:0 0 0 3px #fff}
#mgUI .spRp.on{display:block}
#mgUI .spPip{position:absolute;display:none;border:3px solid #4A2E1F;border-radius:14px;box-shadow:0 0 0 2px #fff,0 4px 0 2px rgba(74,46,31,.35);pointer-events:none}
#mgUI .spPip.on{display:block}
#mgUI .spPip b{position:absolute;left:50%;top:-12px;transform:translateX(-50%);background:#FFF6E3;color:#4A2E1F;border:2px solid #4A2E1F;border-radius:999px;padding:0 9px;font-size:13px;font-weight:400;white-space:nowrap;font-family:var(--kr)}
@media (prefers-reduced-motion:reduce){ #mgUI .spPop{transition:opacity .2s} #mgUI .spSc.multi .nm i.go{animation:none} }
#mgUI .puM.spMenuVs .puSeg{gap:4px} #mgUI .puM.spMenuVs .puSeg button{flex:1 1 0;min-width:0;padding:4px 2px;white-space:nowrap;font-size:14px}   /* 상대 5개가 한 줄 (좁은 휴대폰에서 두 줄로 꺾여 메뉴가 넘쳤음) */
@media (max-width:370px){ #mgUI .puM.spMenuVs .puSeg button{font-size:12.5px} }
@media (orientation:landscape) and (max-height:620px){ #mgUI .spBig.dt{zoom:.6;left:calc(176px + env(safe-area-inset-left));bottom:42%} #mgUI .spSc{top:calc(8px + env(safe-area-inset-top))} #mgUI .spMenu .g button{min-height:110px}
  #mgUI .spSc.multi{left:auto;right:calc(10px + env(safe-area-inset-right));transform:none} }
@media (min-width:700px) and (min-height:900px), (min-width:1000px) and (min-height:700px){ #mgUI .spSc{zoom:1.3} #mgUI .spGoal{zoom:1.25;top:calc(150px + env(safe-area-inset-top))} #mgUI .spPw{zoom:1.3} #mgUI .spSay{zoom:1.25} #mgUI .spBtn{zoom:1.25} #mgUI .spBig{zoom:1.3} #mgUI .spRp{zoom:1.25} #mgUI .spPop{font-size:23px;padding:7px 20px} }`;   /* (v729) 패드 크게 */ document.head.appendChild(s); }

function start(api){
  const SFX=api.sfx, LOW=!!api.low; api.menu=true; css(); api.ui.classList.add("spOn");
  let gone=false, paused=false, fast=0, mode="menu", ready=false;
  const SET=Object.assign({bump:1}, st("hyeng_proto_spset")||{});
  const REC=()=>Object.assign({bw:0, dt:0, dt3:0, d301:0, strikes:0, bulls:0}, st("hyeng_proto_spr")||{});   /* (v754 P6-0b) dt3 = 새 다트 9개 최고 · d301 = 301 가장 적은 다트 수 · dt = 예전 다트(「예전」으로만) */
  const TM=[]; const later=(s,fn)=>TM.push({t:fast?Math.min(s,.03):s, fn});
  /* ══ 3D ══ */
  const scene=new THREE.Scene(); scene.background=new THREE.Color(0x2a2150); scene.fog=new THREE.Fog(0x2a2150, 30, 60);
  const cam=new THREE.PerspectiveCamera(50, 1, .05, 60);
  scene.add(new THREE.HemisphereLight(0xfff0ff, 0x3a2a60, .7)); const sun=new THREE.DirectionalLight(0xffffff,.7); sun.position.set(2,8,4); scene.add(sun);
  if(!LOW){ sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); Object.assign(sun.shadow.camera,{left:-4,right:4,top:4,bottom:-18,near:1,far:30}); }
  const disp=[]; const toon=m=>{ try{ TOON.mat(m); }catch(e){} return m; };
  const MS=(c,o)=>{ const m=toon(new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.6},o||{}))); disp.push(m); return m; };
  const GE=g=>{ disp.push(g); return g; };
  function tex(w,h,draw){ const c=document.createElement("canvas"); c.width=w; c.height=h; try{ draw(c.getContext("2d"),w,h); }catch(e){ console.warn("MGX 그림", e); } const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; disp.push(t); return t; }
  /* (v761) 🎨 볼링장·다트 방 그림 — 규칙·공·핀·판 크기는 그대로 */
  const GX=window.MGX||{join:l=>l[0][0].clone(), rr:(g,x,y,w,h)=>{ g.beginPath(); g.rect(x,y,w,h); }, star:g=>g.beginPath(), heart:g=>g.beginPath(), mix:c=>c}, BM=(t,o)=>{ const m=new THREE.MeshBasicMaterial(Object.assign({map:t},o||{})); disp.push(m); return m; };
  const ballTex=(a,b,c)=>tex(512,256,(g,w,h)=>{ const q=g.createLinearGradient(0,0,w,h); q.addColorStop(0,a); q.addColorStop(.5,b); q.addColorStop(1,c); g.fillStyle=q; g.fillRect(0,0,w,h); const r=GX.rnd(12);
    for(let i=0;i<9;i++){ const x=r()*w, y=h*(.2+r()*.6), R=40+r()*70; [0,w,-w].forEach(d=>{ const s=g.createRadialGradient(x+d,y,2,x+d,y,R); s.addColorStop(0,i%2?"rgba(255,255,255,.4)":"rgba(40,0,90,.35)"); s.addColorStop(1,"rgba(255,255,255,0)"); g.fillStyle=s; g.fillRect(0,0,w,h); }); }
    g.strokeStyle="rgba(255,255,255,.3)"; g.lineWidth=7; for(let k=0;k<3;k++){ g.beginPath(); for(let x=0;x<=w;x+=8) g.lineTo(x,h*(.28+k*.22)+Math.sin(x/w*Math.PI*4+k*2)*h*.07); g.stroke(); }
    g.fillStyle="#fff"; for(let i=0;i<34;i++){ g.globalAlpha=.5+r()*.5; g.beginPath(); g.arc(r()*w,r()*h,1+r()*2.2,0,7); g.fill(); } g.globalAlpha=1; g.fillStyle="#fff6c8"; [[60,150,20],[330,92,24],[430,176,16]].forEach(([x,y,R])=>{ GX.star(g,x,y,R); g.fill(); });
    [[200,80],[248,72],[224,124]].forEach(([x,y])=>{ g.fillStyle="rgba(255,255,255,.35)"; g.beginPath(); g.arc(x,y+2,15,0,7); g.fill(); g.fillStyle="#1a1036"; g.beginPath(); g.arc(x,y,13,0,7); g.fill(); }); });
  /* ── 볼링 레인 ── */
  const BOWL=new THREE.Group(); scene.add(BOWL); let RET=null;
  const LW=2.0, LZ=-12.5, HZ=-10.3, BR=.24, PR=.12, BMIN=3.2;
  { const lt=tex(256,2048,(g,w,h)=>{ GX.planks(g,0,0,w,h,{n:14,v:1,c:"#e9b673",cut:3,s:7}); const gl=g.createLinearGradient(0,0,0,h); gl.addColorStop(0,"rgba(255,170,240,.34)"); gl.addColorStop(.16,"rgba(255,245,225,.3)"); gl.addColorStop(.6,"rgba(255,255,255,.1)"); gl.addColorStop(1,"rgba(120,60,20,.1)"); g.fillStyle=gl; g.fillRect(0,0,w,h);
      g.save(); g.globalAlpha=.16; g.fillStyle="#fff"; g.fillRect(w*.3,0,w*.1,h*.78); g.fillRect(w*.43,0,w*.03,h*.78); g.restore();   /* 기름칠한 레인에 비친 불빛 */
      g.fillStyle="#ff4d5e"; g.strokeStyle="rgba(255,255,255,.85)"; g.lineWidth=2.5; [-2,-1,0,1,2].forEach(k=>{ const x=w/2+k*32, y=h*.8; g.beginPath(); g.moveTo(x,y-36); g.lineTo(x-12,y); g.lineTo(x,y-7); g.lineTo(x+12,y); g.closePath(); g.stroke(); g.fill(); }); g.fillStyle="#2f8cff"; for(let k=-4;k<=4;k++) { g.beginPath(); g.arc(w/2+k*24, h*.93, 6, 0, 7); g.fill(); }
      const e=g.createLinearGradient(0,0,w,0); e.addColorStop(0,"rgba(90,40,20,.4)"); e.addColorStop(.06,"rgba(90,40,20,0)"); e.addColorStop(.94,"rgba(90,40,20,0)"); e.addColorStop(1,"rgba(90,40,20,.4)"); g.fillStyle=e; g.fillRect(0,0,w,h); g.fillStyle="#2b2233"; g.fillRect(0,h-12,w,12); });
    const lane=new THREE.Mesh(GE(new THREE.PlaneGeometry(LW, -LZ+1)), MS(0xffffff,{map:lt, roughness:.35})); lane.rotation.x=-Math.PI/2; lane.position.set(0,0,LZ/2+.5); lane.receiveShadow=true; BOWL.add(lane);
    const gm=MS(0xffffff,{map:tex(32,8,(g,w,h)=>{ const q=g.createLinearGradient(0,0,w,0); q.addColorStop(0,"#5a4a9a"); q.addColorStop(.5,"#2a2154"); q.addColorStop(1,"#5a4a9a"); g.fillStyle=q; g.fillRect(0,0,w,h); })});
    const wtx=tex(1024,64,(g,w,h)=>{ const q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,"#9a7cf5"); q.addColorStop(1,"#5a3fc4"); g.fillStyle=q; g.fillRect(0,0,w,h); for(let i=0;i<16;i++){ g.fillStyle=["#ff8fd0","#7fe8ff","#ffe27a"][i%3]; (i%2?GX.heart:GX.star)(g,32+i*64,h*.52,13); g.fill(); } }), wsm=MS(0xffffff,{map:wtx}), wtp=MS(0xb59cff);
    [-1,1].forEach(s=>{ const gt=new THREE.Mesh(GE(new THREE.BoxGeometry(.32,.04,-LZ+1)), gm); gt.position.set(s*(LW/2+.16),-.06,LZ/2+.5); BOWL.add(gt); const wg=GE(new THREE.BoxGeometry(.18,.5,-LZ+1)); wg.clearGroups(); wg.addGroup(0,12,0); wg.addGroup(12,24,1); const wall=new THREE.Mesh(wg, [wsm,wtp]); wall.position.set(s*(LW/2+.41),.2,LZ/2+.5); wall.castShadow=true; BOWL.add(wall);
      const nl=new THREE.Mesh(GE(new THREE.BoxGeometry(.05,.03,-LZ+1)), BM(null,{color:s<0?0xff7be0:0x5ad7ff})); nl.position.set(s*(LW/2+.41),.462,LZ/2+.5); BOWL.add(nl); });
    const pitM=MS(0xffffff,{map:tex(64,128,(g,w,h)=>{ const q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,"#0e0930"); q.addColorStop(.62,"#1b1250"); q.addColorStop(1,"#3a2a8a"); g.fillStyle=q; g.fillRect(0,0,w,h); g.fillStyle="rgba(0,0,0,.25)"; for(let i=0;i<8;i++) g.fillRect(i*8,0,3,h); })});
    const pit=new THREE.Mesh(GE(new THREE.BoxGeometry(LW+1.2,2.4,.3)), pitM); pit.position.set(0,1,LZ-.4); BOWL.add(pit);
    /* 핀 위 큰 벽화 — 눈 오는 우주 볼링 (전엔 영어 간판) */
    { const mu=tex(LOW?1024:2048,LOW?164:328,(g,W,H)=>{ const q=g.createLinearGradient(0,0,0,H); q.addColorStop(0,"#241a78"); q.addColorStop(.6,"#6a3fd0"); q.addColorStop(1,"#ff8fd6"); g.fillStyle=q; g.fillRect(0,0,W,H); const r=GX.rnd(21), u=H/10; g.fillStyle="#fff"; for(let i=0;i<150;i++){ g.globalAlpha=.35+r()*.65; g.beginPath(); g.arc(r()*W,r()*H*.8,u*(.05+r()*.13),0,7); g.fill(); } g.globalAlpha=1;
        [[.09,.36,1.5,"#ffd23f","#ff9a3d"],[.91,.34,1.4,"#7fe8ff","#3ea2ff"],[.31,.22,.8,"#ff9ad8","#ff5ce1"],[.7,.24,.8,"#9dffcf","#3fc46a"]].forEach(([x,y,R,a,b],i)=>{ const X=W*x,Y=H*y,Q=u*R; const s=g.createRadialGradient(X-Q*.35,Y-Q*.4,Q*.1,X,Y,Q); s.addColorStop(0,"#fff"); s.addColorStop(.3,a); s.addColorStop(1,b); g.fillStyle=s; g.beginPath(); g.arc(X,Y,Q,0,7); g.fill(); if(i<2){ g.strokeStyle="rgba(255,255,255,.8)"; g.lineWidth=u*.22; g.beginPath(); g.ellipse(X,Y,Q*1.7,Q*.42,-.3,-.25,Math.PI+.25); g.stroke(); } });
        g.fillStyle="#f3ecff"; g.beginPath(); g.moveTo(0,H); for(let i=0;i<=24;i++) g.lineTo(W*i/24,H*(.86-.07*Math.sin(i*1.3)-.03*Math.sin(i*3.1))); g.lineTo(W,H); g.fill();
        const pin=(X,Y,S,a)=>{ g.save(); g.translate(X,Y); g.rotate(a); g.scale(S,S); g.beginPath(); g.moveTo(-.22,0); g.bezierCurveTo(-.5,-.62,-.3,-.95,-.15,-1.28); g.bezierCurveTo(-.24,-1.6,-.18,-1.86,0,-1.86); g.bezierCurveTo(.18,-1.86,.24,-1.6,.15,-1.28); g.bezierCurveTo(.3,-.95,.5,-.62,.22,0); g.closePath(); g.fillStyle="#fffaf0"; g.fill(); g.save(); g.clip(); g.fillStyle="#ff4d5e"; g.fillRect(-1,-1.42,2,.1); g.fillRect(-1,-1.25,2,.1); g.fillStyle="rgba(120,80,200,.2)"; g.fillRect(.12,-2,1,2); g.restore(); g.lineWidth=.06; g.strokeStyle="#3a2468"; g.stroke(); g.fillStyle="#3a2468"; [-1,1].forEach(s=>{ g.beginPath(); g.ellipse(s*.12,-.72,.045,.065,0,0,7); g.fill(); }); g.lineWidth=.045; g.beginPath(); g.arc(0,-.64,.07,.2,2.94); g.stroke(); g.restore(); };
        [.5,.17,.83].forEach((c,k)=>{ const X=W*c, S=u*(k?2.6:3.1); pin(X-S*1.15,H*.93,S*.92,-.22); pin(X+S*1.15,H*.93,S*.92,.22); pin(X,H*.95,S*1.08,0); g.fillStyle="#ffe14d"; g.strokeStyle="#3a2468"; g.lineWidth=u*.16; [[-2.1,-1.5,.3],[2.1,-1.5,.3],[-2.6,-.6,.2],[2.6,-.6,.2]].forEach(([a,b,R])=>{ GX.star(g,X+S*a,H*.93+S*b*.9,S*R); g.fill(); g.stroke(); }); });
        g.strokeStyle="#ffd36b"; g.lineWidth=u*.5; g.strokeRect(0,0,W,H); });
      const mural=new THREE.Mesh(GE(new THREE.PlaneGeometry(9.3,1.49)), BM(mu)); mural.position.set(0,1.7,LZ-.2); BOWL.add(mural); BOWL.userData.sign=mural; }
    const floor=new THREE.Mesh(GE(new THREE.PlaneGeometry(14,30)), MS(0x33246a)); floor.rotation.x=-Math.PI/2; floor.position.set(0,-.08,-8); floor.receiveShadow=true; BOWL.add(floor);
    /* (개선) 네온 볼링장: 뒤쪽 우주 무늬 카펫 · 옆 레인 2개(핀 서 있음) · 천장 네온 줄 · 공 돌아오는 기계 · 의자 · 옆 벽 별빛 */
    const ct=tex(1024,1024,(g,w,h)=>{ g.fillStyle="#2a1a63"; g.fillRect(0,0,w,h); const C=["#ff7be0","#5af0b0","#ffd23f","#5ab8ff","#ff9a5a"], r=GX.rnd(33), P=[]; for(let t=0;t<900 && P.length<44;t++){ const x=r()*w, y=r()*h, R=26+r()*34; if(P.every(p=>{ const dx=Math.min(Math.abs(p[0]-x),w-Math.abs(p[0]-x)), dy=Math.min(Math.abs(p[1]-y),h-Math.abs(p[1]-y)); return dx*dx+dy*dy>(p[2]+R+16)*(p[2]+R+16); })) P.push([x,y,R]); }
      P.forEach(([x,y,R],i)=>{ const c=C[i%5], k=i%6, a=r()*6; [0,w,-w].forEach(dx=>[0,h,-h].forEach(dy=>{ g.save(); g.translate(x+dx,y+dy); g.rotate(a); g.fillStyle=g.strokeStyle=c; g.lineWidth=7; g.lineCap="round"; if(k===0){ GX.star(g,0,0,R); g.fill(); } else if(k===1){ g.beginPath(); g.arc(0,0,R*.6,0,7); g.fill(); g.strokeStyle="#fff"; g.lineWidth=5; g.beginPath(); g.ellipse(0,0,R,R*.3,.4,0,7); g.stroke(); } else if(k===2){ g.beginPath(); for(let q=0;q<26;q++){ const s=q*.42, z=R*q/26; g.lineTo(Math.cos(s)*z,Math.sin(s)*z); } g.stroke(); } else if(k===3){ for(let q=0;q<3;q++){ g.rotate(Math.PI/3); g.beginPath(); g.moveTo(-R*.8,0); g.lineTo(R*.8,0); g.stroke(); [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(s*R*.4,-R*.2); g.lineTo(s*R*.58,0); g.lineTo(s*R*.4,R*.2); g.stroke(); }); } } else if(k===4){ g.beginPath(); for(let q=0;q<5;q++) g.lineTo(-R+q*R*.5,q%2?-R*.35:R*.35); g.stroke(); } else { GX.heart(g,0,0,R*.62); g.fill(); } g.restore(); })); });
      g.fillStyle="rgba(255,255,255,.5)"; for(let i=0;i<120;i++){ g.beginPath(); g.arc(r()*w,r()*h,2+r()*2.5,0,7); g.fill(); } });
    ct.wrapS=ct.wrapT=THREE.RepeatWrapping; ct.repeat.set(4,1.43); ct.anisotropy=8; const cp=new THREE.Mesh(GE(new THREE.PlaneGeometry(14,5)), MS(0xffffff,{map:ct, roughness:.95})); cp.rotation.x=-Math.PI/2; cp.position.set(0,-.07,3.2); cp.receiveShadow=true; BOWL.add(cp);
    const foul=new THREE.Mesh(GE(new THREE.BoxGeometry(LW+.8,.02,.06)), new THREE.MeshBasicMaterial({color:0xff3b5c})); disp.push(foul.material); foul.position.set(0,.01,.55); BOWL.add(foul);
    const laneM=MS(0xffffff,{map:lt, roughness:.35});
    [-3.1,3.1].forEach(x=>{ const l2=new THREE.Mesh(GE(new THREE.PlaneGeometry(LW, -LZ+1)), laneM); l2.rotation.x=-Math.PI/2; l2.position.set(x,0,LZ/2+.5); l2.receiveShadow=true; BOWL.add(l2);
      const pit2=new THREE.Mesh(GE(new THREE.BoxGeometry(LW+1.2,2.4,.3)), pitM); pit2.position.set(x,1,LZ-.4); BOWL.add(pit2); });
    const NC=[0xff5ce1,0x3dff9a,0x3ea2ff,0xffd23f]; for(let i=0;i<9;i++){ const nm=new THREE.MeshBasicMaterial({color:NC[i%4]}); disp.push(nm); const n=new THREE.Mesh(GE(new THREE.BoxGeometry(6.8,.05,.05)), nm); n.position.set(0,3.9,1.5-i*1.6); BOWL.add(n); }
    [-1.55,1.55].forEach(x=>{ const nm=new THREE.MeshBasicMaterial({color:x<0?0xff5ce1:0x3ea2ff}); disp.push(nm); const n=new THREE.Mesh(GE(new THREE.BoxGeometry(.05,.05,-LZ+2)), nm); n.position.set(x,3.85,LZ/2); BOWL.add(n); });
    /* 옆 벽 (별·네온) · 뒷벽 위 */
    { const sw=tex(1024,512,(g,w,h)=>{ const q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,"#1d1454"); q.addColorStop(1,"#4a35a8"); g.fillStyle=q; g.fillRect(0,0,w,h); const r=GX.rnd(5); g.fillStyle="#fff"; for(let i=0;i<90;i++){ g.globalAlpha=.25+r()*.6; g.beginPath(); g.arc(r()*w,r()*h*.8,1+r()*2.4,0,7); g.fill(); } g.globalAlpha=1; for(let i=0;i<6;i++){ const x=85+i*170, y=h*(.36+(i%2)*.16), c=["#ff7be0","#5ad7ff","#ffe27a"][i%3]; [[16,.22],[7,1]].forEach(([l,a])=>{ g.globalAlpha=a; g.strokeStyle=c; g.lineWidth=l; g.lineJoin="round"; (i%2?GX.heart:GX.star)(g,x,y,46); g.stroke(); }); g.globalAlpha=1; } });
      const sm=BM(sw); [-1,1].forEach(s=>{ const m=new THREE.Mesh(GE(new THREE.PlaneGeometry(17,4.6)), sm); m.position.set(s*4.95,2.2,-5); m.rotation.y=-s*Math.PI/2; BOWL.add(m); }); }
    const rt=new THREE.Group(); rt.position.set(1.85,0,1.5); BOWL.add(rt); RET=rt; { const b=new THREE.Mesh(GE(new THREE.BoxGeometry(.7,.55,1.1)), MS(0x5b3aff)); b.position.y=.28; rt.add(b); const hood=new THREE.Mesh(GE(new THREE.SphereGeometry(.38,16,10,0,Math.PI*2,0,Math.PI/2)), MS(0x9ad8ff,{transparent:true,opacity:.6})); hood.position.set(0,.55,-.2); rt.add(hood);
      [[0xff5ce1,-.15],[0x3dff9a,.15],[0xffd23f,.42]].forEach(([c,z])=>{ const bb=new THREE.Mesh(GE(new THREE.SphereGeometry(.15,14,10)), MS(c,{roughness:.2})); bb.position.set(0,.66,z); rt.add(bb); }); const em=new THREE.Mesh(GE(new THREE.PlaneGeometry(.5,.36)), BM(tex(128,92,(g,w,h)=>{ g.fillStyle="#7a5cff"; g.fillRect(0,0,w,h); g.fillStyle="#ffe14d"; GX.star(g,w/2,h/2+3,36); g.fill(); g.strokeStyle="#fff"; g.lineWidth=5; GX.rr(g,4,4,w-8,h-8,14); g.stroke(); }))); em.position.set(0,.29,.556); rt.add(em); }
    [-2.2,2.6].forEach((x,i)=>{ const sg=new THREE.Group(); sg.position.set(x,0,3.0); BOWL.add(sg); const c=MS(i?0x3ea2ff:0xff5ce1); const s1=new THREE.Mesh(GE(new THREE.BoxGeometry(1.4,.4,.5)), c); s1.position.y=.3; sg.add(s1); const s2=new THREE.Mesh(GE(new THREE.BoxGeometry(1.4,.6,.15)), c); s2.position.set(0,.7,.25); sg.add(s2); }); }
  /* 점수 전광판 (레인 끝 위) */
  const monC=document.createElement("canvas"); monC.width=512; monC.height=160; const monG=monC.getContext("2d"); const monT=new THREE.CanvasTexture(monC); monT.encoding=THREE.sRGBEncoding; disp.push(monT);
  { const mm=new THREE.MeshBasicMaterial({map:monT}); disp.push(mm); const mon=new THREE.Mesh(GE(new THREE.PlaneGeometry(3.2,1.0)), mm); mon.position.set(0,3.0,LZ+.2); BOWL.add(mon); const fr=new THREE.Mesh(GE(new THREE.BoxGeometry(3.35,1.15,.08)), MS(0x111122)); fr.position.set(0,3.0,LZ+.15); BOWL.add(fr); }
  /* (v761) 전광판 글자는 한국어로 · 별 하늘 바탕 */
  const MKO={"STRIKE!":"스트라이크!","SPARE!":"스페어!","DOUBLE!":"더블!","TURKEY!":"터키!"};
  function monBg(g,w,h){ const q=g.createLinearGradient(0,0,0,h); q.addColorStop(0,"#130c40"); q.addColorStop(1,"#2c1d7a"); g.fillStyle=q; g.fillRect(0,0,w,h); g.fillStyle="rgba(255,255,255,.55)"; for(let i=0;i<34;i++){ g.globalAlpha=.25+((i*37)%10)/14; g.fillRect((i*83)%w,(i*47)%h,2,2); } g.globalAlpha=1; }
  function monBigT(g,w,h,big){ const t=MKO[big]||big, c=big==="STRIKE!"?"#ffd23f":big==="SPARE!"?"#3dff9a":"#ff7be0"; g.textAlign="center"; g.textBaseline="middle"; g.font="900 "+(t.length>5?80:94)+"px Jua,sans-serif"; g.lineJoin="round"; g.lineWidth=16; g.strokeStyle="#0d0730"; g.strokeText(t,w/2,h/2+6); g.fillStyle=c; g.shadowColor=c; g.shadowBlur=24; g.fillText(t,w/2,h/2+6); g.shadowBlur=0; g.fillStyle="#fff6c8"; [[34,34],[w-34,34],[34,h-34],[w-34,h-34]].forEach(([x,y])=>{ GX.star(g,x,y,16); g.fill(); }); g.textBaseline="alphabetic"; }
  function monPaint(big){ const g=monG, w=512, h=160; monBg(g,w,h);
    if(big) monBigT(g,w,h,big);
    else { const sc=bowlScore(BW.rolls); g.textAlign="center"; for(let i=0;i<NF;i++){ const x=12+i*82; g.fillStyle="rgba(140,200,255,.14)"; GX.rr(g,x,20,76,118,12); g.fill(); g.strokeStyle="#5ab8ff"; g.lineWidth=3; g.stroke(); g.fillStyle="#9ad8ff"; g.font="bold 21px sans-serif"; g.fillText(i+1,x+38,44); g.fillStyle="#fff"; g.font="bold 24px sans-serif"; g.fillText((sc.marks[i]||[]).join(" "),x+38,78); g.fillStyle="#ffd23f"; g.font="bold 31px sans-serif"; g.fillText(sc.out[i]==null?"":sc.out[i],x+38,120); }
      g.fillStyle="#ff7be0"; g.font="900 46px sans-serif"; g.fillText(sc.total, 465, 96); }
    monT.needsUpdate=true; }
  const BUMP=[]; [-1,1].forEach(s=>{ const b=new THREE.Mesh(GE(new THREE.CylinderGeometry(.08,.08,-LZ-1,10)), MS(0xff5ce1,{emissive:0x551144})); b.rotation.x=Math.PI/2; b.position.set(s*(LW/2+.06),.1,LZ/2); BOWL.add(b); BUMP.push(b); });
  /* 핀 — (v731) 한 덩어리(빨간 띠 = 꼭짓점 색 · 전엔 핀 하나 = 3개) · 가운데(높이 PC)가 축 = 맞으면 돌며 튀어 오름 */
  const PC=.3, AX=new THREE.Vector3();
  const pinGeo=(()=>{ const pts=[[0,0],[.07,0],[.11,.08],[.12,.22],[.1,.36],[.055,.47],[.05,.52],[.0509,.525],[.0603,.575],[.0613,.58],[.0632,.59],[.0641,.595],[.065,.6],[.0688,.645],[.0692,.65],[.07,.66],[.05,.72],[0,.75]].map(([x,y])=>new THREE.Vector2(x,y));
    const g=new THREE.LatheGeometry(pts,16), P=g.attributes.position, C=new Float32Array(P.count*3), W=new THREE.Color(0xfffaf2), Rd=new THREE.Color(0xff4d5e);
    for(let i=0;i<P.count;i++){ const y=P.getY(i), c=(y>.522&&y<.578)||(y>.592&&y<.648)?Rd:W; C[i*3]=c.r; C[i*3+1]=c.g; C[i*3+2]=c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(C,3)); g.translate(0,-PC,0); return GE(g); })();
  const pinM=MS(0xffffff,{roughness:.3, vertexColors:true});
  const barGeo=GE(new THREE.BoxGeometry(LW+.24,.14,.07)), barM=MS(0xff5ce1,{emissive:0x551144}), deckGeo=GE(new THREE.BoxGeometry(LW-.1,.07,1.75)), deckM=MS(0xa597f2,{emissive:0x2a1866});
  const ballGeo=GE(new THREE.SphereGeometry(BR,28,20));
  /* 레인 하나 = 그룹(옆 레인은 x0 만큼 옆) · 핀 10 · 공 · 핀 정리 막대 · 핀 세우는 판 · (옆 레인) 전광판 */
  function mkLane(x0, bm, side){ const G=new THREE.Group(); G.position.x=x0; BOWL.add(G); const pins=[];
    for(let k=0;k<4;k++) for(let i=0;i<=k;i++){ const g=new THREE.Group(), m=new THREE.Mesh(pinGeo,pinM); m.castShadow=!LOW; g.add(m); G.add(g); pins.push({g, hx:(i-k/2)*.5, hz:HZ-k*.45, x:0,z:0,vx:0,vz:0, down:false, up:true, rot:0, ta:0, y:0, vy:0, spin:0, air:false, lift:0}); }
    bm.castShadow=!LOW; G.add(bm);
    const bar=new THREE.Mesh(barGeo,barM); bar.visible=false; G.add(bar); const deck=new THREE.Mesh(deckGeo,deckM); deck.position.set(0,1.75,HZ-.68); deck.visible=false; G.add(deck);
    const L={x0, G, pins, ball:bm, bar, deck, rolls:[], ph:"idle", bx:0, vx:0, vz:0, t:0, gutter:false, camZ:3.4, hit:false, rec:null, rp:null, sw:null, stk:0, on:false, wait:0, P:null, A:null, tag:null, nm:"", sk:"easy", pk:1, inS:1};
    if(side){ L.mc=document.createElement("canvas"); L.mc.width=512; L.mc.height=160; L.mg=L.mc.getContext("2d"); L.mt=new THREE.CanvasTexture(L.mc); L.mt.encoding=THREE.sRGBEncoding; disp.push(L.mt);
      const mm=new THREE.MeshBasicMaterial({map:L.mt}); disp.push(mm); L.mon=new THREE.Mesh(GE(new THREE.PlaneGeometry(3.2,1.0)), mm); L.mon.position.set(0,3.0,LZ+.2); G.add(L.mon); const fr=new THREE.Mesh(GE(new THREE.BoxGeometry(3.35,1.15,.08)), MS(0x111122)); fr.position.set(0,3.0,LZ+.15); G.add(fr); }
    pins.forEach(p=>{ p.x=p.hx; p.z=p.hz; placePin(p); }); return L; }
  function placePin(p){ const c=Math.abs(Math.cos(p.rot)), s=Math.abs(Math.sin(p.rot)); p.g.position.set(p.x, Math.max(.12, PC*c+.12*s)+p.y+(p.lift||0), p.z); AX.set(Math.cos(p.ta),0,-Math.sin(p.ta)); p.g.quaternion.setFromAxisAngle(AX, p.rot); }
  const ball=new THREE.Mesh(ballGeo, MS(0xffffff,{roughness:.2, map:ballTex("#ff7be0","#6a3cff","#3ec2ff")}));
  const BW=mkLane(0, ball, false), PINS=BW.pins; BW.on=true; ball.position.set(0,BR,.3);
  /* 🤖 옆 레인 친구 (v731) — 왼쪽 Tom · 오른쪽 Lily · 공 색 다름 · pk = 겨냥하는 「포켓」 쪽 · inS = 캐릭터가 서는 쪽(가운데 레인 쪽) */
  const BOTV=[{nm:"Tom", col:"#d9661c", bc:0xff9a3d, av:{skin:1, hair:"short", hc:1, style:"overalls", top:3, pc:2, hat:"straw", acc:"none"}}, {nm:"Lily", col:"#13997a", bc:0x3dd9b0, av:{skin:0, hair:"bun", hc:6, style:"dress", top:6, pc:5, hat:"none", acc:"ribbon"}}];
  const SIDE=[-3.1,3.1].map((x,i)=>{ const v=BOTV[i], m=MS(0xffffff,{roughness:.2, map:i?ballTex("#b8ffe0","#1fbf95","#2f8cff"):ballTex("#ffe27a","#ff9a3d","#ff5a5f")}), L=mkLane(x, new THREE.Mesh(ballGeo, m), true); L.bv=v; L.nm=v.nm; L.pk=i?-1:1; L.inS=i?-1:1; L.ball.visible=false; return L; });
  const LANES=[BW, ...SIDE];
  /* (개선) 내 캐릭터 (공 오른쪽 · 등이 보이게) · 굴리는 팔 동작 · 겨냥 점선 · 꽃가루 */
  let MEAV=null; try{ MEAV=buildAvatar(api.av||{}); MEAV.g.rotation.y=Math.PI; MEAV.g.scale.setScalar(.7); BOWL.add(MEAV.g); MEAV.armR.rotation.set(.2,0,0); }catch(e){}
  const AV={sw:0, cheer:0, sad:0, t:0};
  const guide=new THREE.Group(); BOWL.add(guide); { const gm=new THREE.MeshBasicMaterial({color:0xff2f8a, transparent:true, opacity:.92}); disp.push(gm); const gg=GE(new THREE.CircleGeometry(.085,14));   /* (v729) 분홍 · 크게 (노란 레인 위 노란 점은 안 보였음) */ for(let i=0;i<14;i++){ const d=new THREE.Mesh(gg,gm); d.rotation.x=-Math.PI/2; guide.add(d); } } guide.visible=false;
  function guideTo(tx, tz){ const n=guide.children.length; guide.children.forEach((d,i)=>{ const t=(i+1)/n; d.position.set(BW.bx+(tx-BW.bx)*t, .02, .3+(tz-.3)*t); }); guide.visible=true; }
  /* 휘는 길 — 지나온 자리에 하늘색 점 (겨냥 점선과 같은 점을 다시 씀) */
  const trlG=new THREE.Group(); BOWL.add(trlG); { const tm=new THREE.MeshBasicMaterial({color:0x35d6ff, transparent:true, opacity:.8, depthWrite:false}); disp.push(tm); const gg=GE(new THREE.CircleGeometry(.07,12)); for(let i=0;i<22;i++){ const d=new THREE.Mesh(gg,tm); d.rotation.x=-Math.PI/2; d.visible=false; trlG.add(d); } }
  function trailPaint(){ const b=ball.position; if(BW.ph==="roll" && ball.visible && !BW.gutter && b.z>HZ){ const l=TRL[TRL.length-1]; if(!l || l[1]-b.z>.46){ TRL.push([b.x,b.z,BW.sp||0]); if(TRL.length>22) TRL.shift(); } } else if(BW.ph!=="roll" && BW.ph!=="count") TRL.length=0; trlG.children.forEach((d,i)=>{ const p=TRL[i]; d.visible=!!p; if(p){ d.position.set(p[0],.022,p[1]); d.scale.setScalar(.6+Math.abs(p[2])*1.1); } }); }
  const CONF=[]; function confetti(x,y,z,n){ const g=GE(new THREE.PlaneGeometry(.09,.14)); for(let i=0;i<n;i++){ const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:[0xff5ce1,0xffd23f,0x3dff9a,0x3ea2ff,0xffffff][i%5],side:THREE.DoubleSide})); disp.push(m.material);
      const a=Math.random()*Math.PI*2, sp=1+Math.random()*2.5; m.position.set(x,y,z); m.userData={vx:Math.cos(a)*sp, vy:2+Math.random()*3, vz:Math.sin(a)*sp*.6, s:(Math.random()-.5)*8, life:2.4}; scene.add(m); CONF.push(m); } }
  function confStep(dt){ for(let i=CONF.length-1;i>=0;i--){ const m=CONF[i], u=m.userData; u.vy-=4*dt; u.vx*=1-dt; m.position.x+=u.vx*dt; m.position.y+=u.vy*dt; m.position.z+=u.vz*dt; m.rotation.x+=u.s*dt; m.rotation.y+=dt*3; u.life-=dt; if(u.life<=0 || m.position.y<0){ scene.remove(m); CONF.splice(i,1); } } }
  function avOne(P, A, x, aim, dt){ A.t+=dt; P.g.position.set(x, 0, 1.05);
    if(A.sw>0){ A.sw=Math.max(0,A.sw-dt); const k=A.sw/.55; P.armR.rotation.set(-1.5+2.6*k*k,0,0); P.body.rotation.x=.18*(1-k); }
    else if(A.cheer>0){ A.cheer-=dt; P.armL.rotation.set(-2.7,0,.4); P.armR.rotation.set(-2.7,0,-.4); P.g.position.y=Math.abs(Math.sin(A.t*9))*.12; if(A.cheer<=0){ P.setExpr(P.expr0||"smile"); } }
    else if(A.sad>0){ A.sad-=dt; P.head.rotation.x=.35; P.armL.rotation.set(0,0,.1); P.armR.rotation.set(0,0,-.1); if(A.sad<=0){ P.head.rotation.x=0; P.setExpr(P.expr0||"smile"); } }
    else { P.body.rotation.x=0; P.armL.rotation.set(0,0,.12); P.armR.rotation.set(aim?.25+Math.sin(A.t*2)*.05:0,0,-.12); P.g.position.y=0; } }
  function avStep(dt){ if(MEAV) avOne(MEAV, AV, Math.max(-.4,Math.min(1.1,BW.bx+.7)), BW.ph==="aim", dt);   /* (v729) 조금 더 옆 · 작게 = 세로 휴대폰에서 레인·점선을 덜 가림 */
    SIDE.forEach(L=>{ if(!L.on || !L.P) return; const x=L.x0+(L.inS>0?Math.max(-.4,Math.min(1.1,L.bx+.7)):Math.max(-1.1,Math.min(.4,L.bx-.7))); avOne(L.P, L.A, x, L.ph==="aim", dt); if(L.tag) L.tag.position.set(x, 1.32, 1.05); }); }
  /* 이름표 (캔버스 글자 — 그림 문자 안 씀) */
  function tagSpr(t, col){ const tx=tex(256,76,(g,w,h)=>{ const r=30, x=6, y=6, W=w-12, H=h-12; g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+W,y,x+W,y+H,r); g.arcTo(x+W,y+H,x,y+H,r); g.arcTo(x,y+H,x,y,r); g.arcTo(x,y,x+W,y,r); g.closePath(); g.fillStyle="#FFF6E3"; g.fill(); g.lineWidth=6; g.strokeStyle="#4A2E1F"; g.stroke();
      g.fillStyle=col; g.font="900 42px Jua,sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(t, w/2, h/2+2); });
    const m=new THREE.SpriteMaterial({map:tx, depthTest:false, transparent:true}); disp.push(m); const s=new THREE.Sprite(m); s.scale.set(.78,.23,1); s.renderOrder=5; return s; }
  function botAv(L){ const av=L.co?(L.fav||{}):L.bv.av, key=JSON.stringify(av);
    if(L.P && L.avk!==key){ try{ BOWL.remove(L.P.g); }catch(e){} try{ avFree(L.P); }catch(e){} L.P=null; }   /* 친구 = 친구 캐릭터 */
    if(!L.P){ try{ const P=buildAvatar(av); P.g.rotation.y=Math.PI; P.g.scale.setScalar(.7); BOWL.add(P.g); P.armR.rotation.set(.2,0,0); L.P=P; L.avk=key; }catch(e){} }
    L.A={sw:0, cheer:0, sad:0, t:Math.random()*5};
    if(L.tag && L.tagN!==L.nm){ try{ BOWL.remove(L.tag); }catch(e){} L.tag=null; } if(!L.tag){ L.tag=tagSpr(L.nm, L.bv.col); L.tagN=L.nm; BOWL.add(L.tag); } }
  const arrowM=new THREE.Mesh(GE(new THREE.ConeGeometry(.12,.4,4)), new THREE.MeshBasicMaterial({color:0xffe14d, transparent:true, opacity:.85})); disp.push(arrowM.material); arrowM.rotation.x=-Math.PI/2; BOWL.add(arrowM);
  /* ── 다트 ── */
  const chC=document.createElement("canvas"); chC.width=256; chC.height=330; const chG=chC.getContext("2d"); const chT=new THREE.CanvasTexture(chC); chT.encoding=THREE.sRGBEncoding; disp.push(chT);
  const DART=new THREE.Group(); scene.add(DART); DART.visible=false;
  const DB={y:1.7, z:-5.2, R:1.0};
  { const bt=tex(1024,1024,(g,w)=>{ const c=w/2, R=w/2*.8; g.fillStyle="#1d1640"; g.fillRect(0,0,w,w); g.beginPath(); g.arc(c,c,w/2*.98,0,7); g.fillStyle="#2b2233"; g.fill();
      const ring=(r0,r1,cols)=>{ for(let i=0;i<20;i++){ const a0=-Math.PI/2+(i-.5)*Math.PI/10, a1=a0+Math.PI/10; g.beginPath(); g.arc(c,c,r1*R,a0,a1); g.arc(c,c,r0*R,a1,a0,true); g.closePath(); g.fillStyle=cols[i%2]; g.fill(); } };
      ring(.094,1,["#fff6e0","#2b2233"]); ring(.582,.629,["#ff4d5e","#3fc46a"]); ring(.953,1,["#ff4d5e","#3fc46a"]); ring(.1,.582,["#ffd84a","#5b3aff"]); ring(.629,.953,["#ffd84a","#5b3aff"]);
      g.beginPath(); g.arc(c,c,.094*R,0,7); g.fillStyle="#3fc46a"; g.fill(); g.beginPath(); g.arc(c,c,.037*R,0,7); g.fillStyle="#ff4d5e"; g.fill();
      g.strokeStyle="rgba(255,255,255,.5)"; g.lineWidth=2; for(let i=0;i<20;i++){ const a=-Math.PI/2+(i-.5)*Math.PI/10; g.beginPath(); g.moveTo(c+Math.cos(a)*.094*R,c+Math.sin(a)*.094*R); g.lineTo(c+Math.cos(a)*R,c+Math.sin(a)*R); g.stroke(); }
      g.strokeStyle="rgba(235,240,248,.9)"; g.lineWidth=3; [.037,.094,.582,.629,.953,1].forEach(q=>{ g.beginPath(); g.arc(c,c,q*R,0,7); g.stroke(); });   /* 진짜 판처럼 철사 고리 */
      { const lg=g.createRadialGradient(c*.8,c*.62,20,c,c,R*1.02); lg.addColorStop(0,"rgba(255,255,255,.20)"); lg.addColorStop(.6,"rgba(255,255,255,0)"); lg.addColorStop(1,"rgba(10,0,40,.32)"); g.fillStyle=lg; g.beginPath(); g.arc(c,c,R,0,7); g.fill(); }
      g.fillStyle="#fff"; g.font="900 54px Jua,sans-serif"; g.textAlign="center"; g.textBaseline="middle"; SEG.forEach((n,i)=>{ const a=-Math.PI/2+i*Math.PI/10; g.fillText(n, c+Math.cos(a)*R*1.1, c+Math.sin(a)*R*1.1); }); });
    const bd=new THREE.Mesh(GE(new THREE.CircleGeometry(DB.R*1.25,64)), MS(0xffffff,{map:bt, roughness:.9})); bd.position.set(0,DB.y,DB.z); DART.add(bd);
    const rimm=new THREE.Mesh(GE(new THREE.TorusGeometry(DB.R*1.25,.06,8,64)), MS(0xa8682f)); rimm.position.copy(bd.position); DART.add(rimm);
    /* 벽 (라벤더 벽지 · 눈 오는 창 · 나무 판벽 · 둥근 나무 받침) — 첫 화면과 같은 방 */
    { const WW=8, WH=5.4, wt=tex(LOW?1024:1600,LOW?691:1080,(g,W,H)=>{ const S=W/WW, X=x=>W/2+x*S, Y=y=>H-y*S; GX.wall(g,W,H,{a:"#d3c0f6",b:"#e0d2fb",sw:S*.3,ic:["s","c"],ici:"rgba(255,255,255,.9)",wy:1-.62/WH,w:"#b07fe0",t:"#fff3dc",s:6});
        [-2.55,2.95].forEach((x,i)=>{ if(!i) GX.snowWin(g,X(x-.42),Y(2.5),S*.84,S*1.0,{s:12,f:"#c98f58",cur:"#ff8fb0"}); });
        [-.92,.92].forEach((x,k)=>{ GX.shelf(g,X(x-.42),Y(3.72),S*.84,S*.05); [0,1,2].forEach(i=>{ const px=x-.26+i*.26, c=["#ffd23f","#ff9a5a","#8fd3ff"][(i+k)%3]; g.fillStyle=c; g.strokeStyle="rgba(100,60,20,.45)"; g.lineWidth=S*.012; g.beginPath(); g.moveTo(X(px-.075),Y(4.0)); g.lineTo(X(px+.075),Y(4.0)); g.quadraticCurveTo(X(px+.07),Y(3.86),X(px+.02),Y(3.84)); g.lineTo(X(px+.02),Y(3.79)); g.lineTo(X(px+.06),Y(3.76)); g.lineTo(X(px+.06),Y(3.725)); g.lineTo(X(px-.06),Y(3.725)); g.lineTo(X(px-.06),Y(3.76)); g.lineTo(X(px-.02),Y(3.79)); g.lineTo(X(px-.02),Y(3.84)); g.quadraticCurveTo(X(px-.07),Y(3.86),X(px-.075),Y(4.0)); g.closePath(); g.fill(); g.stroke(); g.fillStyle="#fff"; GX.star(g,X(px),Y(3.93),S*.03); g.fill(); }); });
        g.save(); g.fillStyle="rgba(70,40,110,.28)"; g.beginPath(); g.arc(X(.03),Y(DB.y-.08),S*1.86,0,7); g.fill(); g.beginPath(); g.arc(X(0),Y(DB.y),S*1.82,0,7); g.clip(); GX.planks(g,X(-1.82),Y(DB.y+1.82),S*3.64,S*3.64,{n:8,v:1,c:"#c98a52",cut:0,s:3}); const q=g.createRadialGradient(X(0),Y(DB.y),S*1.25,X(0),Y(DB.y),S*1.82); q.addColorStop(0,"rgba(80,35,10,.5)"); q.addColorStop(.35,"rgba(80,35,10,.05)"); q.addColorStop(1,"rgba(80,35,10,.25)"); g.fillStyle=q; g.fillRect(0,0,W,H); g.restore(); g.strokeStyle="#8a5230"; g.lineWidth=S*.07; g.beginPath(); g.arc(X(0),Y(DB.y),S*1.82,0,7); g.stroke(); g.strokeStyle="#ffd98a"; g.lineWidth=S*.02; g.beginPath(); g.arc(X(0),Y(DB.y),S*1.775,0,7); g.stroke();
        for(let i=0;i<8;i++){ const a=i/8*6.283+.39; g.fillStyle="#ffd36b"; g.beginPath(); g.arc(X(Math.cos(a)*1.7),Y(DB.y+Math.sin(a)*1.7),S*.035,0,7); g.fill(); }
        GX.bulbs(g,X(-4),Y(3.5),X(-1.4),Y(3.42),S*.14,12,S*.032); GX.bulbs(g,X(-1.4),Y(3.42),X(1.4),Y(3.42),S*.12,12,S*.032); GX.bulbs(g,X(1.4),Y(3.42),X(4),Y(3.5),S*.14,12,S*.032); });
      const w=new THREE.Mesh(GE(new THREE.PlaneGeometry(WW,WH)), BM(wt)); w.position.set(0,WH/2,DB.z-.04); DART.add(w); const bk=new THREE.Mesh(GE(new THREE.PlaneGeometry(26,14)), BM(null,{color:0xcdb9f2})); bk.position.set(0,5,DB.z-.06); DART.add(bk); }
    const ftx=tex(512,512,(g,w,h)=>GX.planks(g,0,0,w,h,{n:5,v:1,c:"#c99a68",cut:1,s:8})); ftx.wrapS=ftx.wrapT=THREE.RepeatWrapping; ftx.repeat.set(4,4); const fl=new THREE.Mesh(GE(new THREE.PlaneGeometry(14,10)), MS(0xffffff,{map:ftx})); fl.rotation.x=-Math.PI/2; fl.position.set(0,0,-.25); DART.add(fl);
    { const rg=new THREE.Mesh(GE(new THREE.CircleGeometry(1.35,48)), MS(0xffffff,{map:tex(512,512,(g,w)=>{ const c=w/2; [["#5a3a98",1],["#ffd98a",.96],["#7a55c4",.92],["#5a3a98",.66],["#8d68d8",.6],["#5a3a98",.3]].forEach(([k,r])=>{ g.fillStyle=k; g.beginPath(); g.arc(c,c,c*r,0,7); g.fill(); }); for(let i=0;i<18;i++){ const a=i/18*6.283; g.save(); g.translate(c+Math.cos(a)*c*.79,c+Math.sin(a)*c*.79); g.rotate(a+1.57); g.fillStyle=i%2?"#ff9ad8":"#fff3dc"; (i%2?GX.heart:GX.star)(g,0,0,i%2?13:17); g.fill(); g.restore(); } g.fillStyle="#ffe14d"; GX.star(g,c,c,56); g.fill(); })})); rg.rotation.x=-Math.PI/2; rg.position.set(0,.012,-3.7); DART.add(rg);
      const oc=new THREE.Mesh(GE(new THREE.BoxGeometry(2.6,.03,.07)), new THREE.MeshBasicMaterial({color:0xfff6e0})); disp.push(oc.material); oc.position.set(0,.02,-2.45); DART.add(oc); }
    [[1.42,0xff5ce1],[1.56,0x3ea2ff]].forEach(([r,c])=>{ const nm=new THREE.MeshBasicMaterial({color:c}); disp.push(nm); const t=new THREE.Mesh(GE(new THREE.TorusGeometry(r,.035,6,72)), nm); t.position.set(0,DB.y,DB.z+.01); DART.add(t); });
    const ch=new THREE.Mesh(GE(new THREE.PlaneGeometry(1.25,1.6)), new THREE.MeshBasicMaterial({map:chT})); disp.push(ch.material); ch.position.set(2.55,DB.y,DB.z+.02); DART.add(ch); const chf=new THREE.Mesh(GE(new THREE.BoxGeometry(1.35,1.7,.04)), MS(0x6e4430)); chf.position.set(2.55,DB.y,DB.z); DART.add(chf); }
  function chPaint(){ const g=chG, w=256, h=330; g.fillStyle="#1f3b2c"; g.fillRect(0,0,w,h); g.strokeStyle="rgba(255,255,255,.12)"; g.lineWidth=2; for(let i=0;i<8;i++){ g.beginPath(); g.moveTo(Math.random()*w,Math.random()*h); g.lineTo(Math.random()*w,Math.random()*h); g.stroke(); }
    g.fillStyle="#fff"; g.font="bold 30px Jua,sans-serif"; g.textAlign="center"; g.fillText("점수판", w/2, 40); g.font="bold 26px sans-serif"; for(let r=0;r<3;r++){ const x=DT.rnd.slice(r*3,r*3+3); g.fillStyle="#ffe14d"; g.textAlign="left"; g.fillText((r+1)+".", 16, 92+r*62); g.fillStyle="#fff"; g.fillText(x.map(q=>q.s).join(" · "), 52, 92+r*62); }
    g.fillStyle="#ff9ad8"; g.textAlign="center"; g.font="bold 40px sans-serif"; g.fillText(DT.sum, w/2, 305); chT.needsUpdate=true; }
  const dartGeo=(()=>{ const g=new THREE.Group(); return g; })();
  /* 진짜 다트처럼: 뾰족한 침 · 금속 몸통(손잡이 홈) · 검은 대 · 별 무늬 날개 4장 */
  const DG_={}; const dg=(k,f)=>DG_[k]||(DG_[k]=GE(f())); const FLT={}; const flTex=c=>FLT[c]||(FLT[c]=tex(64,64,(g)=>{ g.fillStyle="#"+new THREE.Color(c).getHexString(); g.fillRect(0,0,64,64); g.fillStyle="rgba(255,255,255,.92)"; g.beginPath(); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2-Math.PI/2, q=i%2?9:20; g.lineTo(32+Math.cos(a)*q,32+Math.sin(a)*q); } g.fill(); g.strokeStyle="rgba(0,0,0,.25)"; g.lineWidth=5; g.strokeRect(0,0,64,64); }));
  const DMM={}; function dartMesh(c){ const g=new THREE.Group(), M=DMM[c]||(DMM[c]={t:MS(0xdfe6ee,{roughness:.25,metalness:.2}), b:MS(0xb9c3d0,{roughness:.3,metalness:.2}), r:MS(0x6b7688,{roughness:.4}), s:MS(0x2b2233), f:MS(0xffffff,{map:flTex(c), side:THREE.DoubleSide})});
    const cy=(k,r0,r1,h,z,m)=>{ const o=new THREE.Mesh(dg(k,()=>new THREE.CylinderGeometry(r0,r1,h,10)), m); o.rotation.x=Math.PI/2; o.position.z=z; g.add(o); return o; };
    const tip=new THREE.Mesh(dg("tip",()=>new THREE.ConeGeometry(.0065,.1,8)), M.t); tip.rotation.x=-Math.PI/2; tip.position.z=-.215; g.add(tip);
    cy("ba",.021,.013,.05,-.15,M.b); cy("bb",.023,.021,.12,-.066,M.b); [-.1,-.075,-.05,-.025].forEach((z,i)=>cy("bg",.0245,.0245,.008,z,M.r)); cy("bc",.013,.022,.03,.008,M.b); cy("sh",.0075,.0095,.12,.08,M.s);
    const fg=dg("fl",()=>{ const q=new THREE.Shape(); q.moveTo(0,0); q.lineTo(.028,.062); q.lineTo(.125,.066); q.lineTo(.15,.045); q.lineTo(.15,0); q.lineTo(0,0); const e=new THREE.ShapeGeometry(q), U=e.attributes.uv, P=e.attributes.position; for(let i=0;i<U.count;i++) U.setXY(i,P.getX(i)/.15,P.getY(i)/.066); return e; });
    for(let i=0;i<4;i++){ const w=new THREE.Group(); w.rotation.z=i*Math.PI/2+Math.PI/4; const f=new THREE.Mesh(fg,M.f); f.rotation.y=-Math.PI/2; f.position.z=.1; w.add(f); g.add(w); } g.scale.setScalar(1.9); return g; }
  const hand=dartMesh(0xff4d5e); hand.scale.setScalar(1.45); hand.visible=false; DART.add(hand);
  /* ══ 화면 ══ */
  const U=api.ui, R=document.createElement("div"); R.className="spR"; U.insertBefore(R, U.querySelector(".mgTop"));
  R.innerHTML='<div class="spHit"></div><div class="spSc"></div><div class="spGoal" style="display:none"></div><div class="spPw" style="display:none" aria-hidden="true"><i></i><b></b><small>세기</small></div><div class="spAim"><s class="rg"></s></div><div class="spBig"></div><div class="spSay"></div><button class="spBtn"></button><div class="spPop"></div><div class="spRp">🔁 다시 보기 · 느리게</div><div class="spMenu"></div>';
  ["pointerdown","pointermove","pointerup"].forEach(t=>R.addEventListener(t, e=>e.stopPropagation()));
  const $=s=>R.querySelector(s), HIT=$(".spHit"), SC=$(".spSc"), AIM=$(".spAim"), BIG=$(".spBig"), SAY=$(".spSay"), BTN=$(".spBtn"), MENU=$(".spMenu"), POP=$(".spPop"), RP=$(".spRp");
  const say=t=>{ SAY.textContent=t||""; SAY.style.display=t?"":"none"; };
  function big(t, sub, s){ BIG.style.fontSize=String(t).length>7 ? Math.max(26, Math.min(62, Math.round(Math.min(innerWidth,820)*1.45/String(t).length)))+"px" : ""; BIG.classList.toggle("dt", mode==="dart"); BIG.innerHTML=t+(sub?'<small>'+sub+'</small>':''); BIG.classList.add("on"); clearTimeout(big.h); big.h=setTimeout(()=>BIG.classList.remove("on"), (s||1.2)*1000*(fast?.05:1)); }
  /* ══ 메뉴 ══ */
  function menuShow(){ mode="menu"; TM.length=0; SC.style.display="none"; BTN.style.display="none"; AIM.style.display="none"; say(""); BOWL.visible=true; DART.visible=false; const r=REC();
    PUI.menu(U, {g:"bowl", title:"볼링 · 다트", sub:"누구랑 할지 고르고, 게임을 눌러요", cls:"spMenuVs", av:api.av, nick:api.nick, stats:[["🎳",r.bw,"최고"],["🎯",r.dt3|0,"최고"],["star",r.strikes,"스트라이크"]],
      tiles:[{k:"bowl", emoji:"🎳", pic:PUI.ic3("bowl"), bg:"#ece4fb", nm:"볼링", sub:({"0":"5프레임", co:"👫 친구랑"}[vsOf()]||"🤖 대결")+" · 최고 "+r.bw}, {k:"dart", emoji:"🎯", pic:PUI.ic3("dart"), bg:"#ffe6dd", nm:"다트", sub:"9개 · 최고 "+(r.dt3|0)+(r.dt?" · 예전 "+r.dt:"")}, {k:"d301", emoji:"🎯", pic:PUI.ic3("d301"), bg:"#fff0c4", nm:"다트 301", sub:(vsOf()==="0"?"0 만들기":"🤖 대결")+" · "+(r.d301?"최고 "+r.d301+"개":"처음!")}], n:3,
      seg:{items:[["0","🙋 혼자"],["easy","🤖 쉬움"],["normal","🤖 보통"],["hard","🤖 잘함"],["co","👫 친구"]], on:vsOf(), pick:v=>{ SET.vs=v; st("hyeng_proto_spset", SET); menuShow(); }},   /* (v731) 볼링 상대 (범퍼는 게임 안 단추) */
      pay:MG.payLeft("bowl"), onPick:k=>menuGo(k)}); }
  function menuGo(k){ TM.length=0; CONF.forEach(m=>scene.remove(m)); CONF.length=0; PUI.menuHide(U); if(k==="bowl"){ if(vsOf()==="co") coRoom(); else { CO=false; bowlStart(); } } else dartStart(k==="d301"); }
  BTN.addEventListener("click", ()=>{ if(mode==="bowl"){ SET.bump=SET.bump?0:1; st("hyeng_proto_spset", SET); BTN.textContent="🛡 범퍼 "+(SET.bump?"켬":"끔"); BUMP.forEach(b=>b.visible=!!SET.bump); } });

  /* ══ 🎳 볼링 ══ (v731) 레인 셋 — 나(가운데) · 🤖 Tom(왼쪽) · 🤖 Lily(오른쪽)가 같이 굴림 · 봇은 내 프레임보다 앞서지 않음 */
  const VSK=["0","easy","normal","hard","co"], vsOf=()=>VSK.indexOf(SET.vs)>=0?SET.vs:"easy";
  /* 봇 실력: sx = 서는 자리 흔들림 · sv = 옆으로 휘는 정도 · v0~v1 = 세기 · w0~w1 = 굴리기 전 기다림(초) */
  const SKILL={easy:{sx:.5, sv:.3, v0:6, v1:10, w0:1.4, w1:2.6}, normal:{sx:.38, sv:.21, v0:7, v1:11.5, w0:1.1, w1:2.2}, hard:{sx:.11, sv:.06, v0:9.5, v1:13, w0:.9, w1:1.8}};
  const gauss=()=>{ let s=0; for(let i=0;i<3;i++) s+=Math.random()*2-1; return s; };   /* 표준편차 1 */
  let endQ=false, shk=0;
  const RDM=(()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } })();
  const clampX=x=>Math.max(-LW/2+BR, Math.min(LW/2-BR, x));
  function bowlStart(){ mode="bowl"; BOWL.visible=true; DART.visible=false; SC.style.display=""; BTN.style.display=""; BTN.textContent="🛡 범퍼 "+(SET.bump?"켬":"끔"); BUMP.forEach(b=>b.visible=!!SET.bump);
    const vs=CO?"co":(vsOf()==="co"?"easy":vsOf()); endQ=false; shk=0;
    SIDE.forEach((L,i)=>{ const fr=CO?COL[i]:null; L.co=fr?fr.k:null; L.fav=fr?fr.av:null; L.nm=fr?fr.n:L.bv.nm; L.on=CO?!!fr:vs!=="0"; L.sk=vs; L.seen=-1; L.gone=0; L.left=0; L.bump=false; L.cw=0;
      L.rolls=[]; L.stk=0; L.sw=null; L.bar.visible=L.deck.visible=false; L.ph="idle"; setPins(L,true); L.ball.visible=false; if(L.on) botAv(L); if(L.P) L.P.g.visible=L.on; if(L.tag) L.tag.visible=L.on; sidePaint(L); if(L.on) readyLane(L); });
    BW.rolls=[]; BW.mk=[]; BW.th=null; BW.stk=0; BW.sw=null; BW.rp=null; BW.bar.visible=BW.deck.visible=false; if(RET) RET.visible=vs==="0"; setPins(BW,true); readyBall(); sheet(); }   /* 공 돌아오는 기계는 혼자일 때만 (오른쪽 Lily 를 가림) */
  function setPins(L, all){ L.pins.forEach(p=>{ if(all) p.up=true; if(p.up){ Object.assign(p,{down:false, x:p.hx, z:p.hz, vx:0, vz:0, rot:0, ta:0, y:0, vy:0, spin:0, air:false, lift:0}); p.g.visible=true; placePin(p); } else p.g.visible=false; }); }
  function readyBall(){ BW.ph="aim"; BW.bx=0; BW.vx=BW.vz=0; BW.t=0; BW.gutter=false; BW.hit=false; BW.rec=null; ball.position.set(0,BR,.3); ball.rotation.set(0,0,0); guide.visible=false; camP=null; ball.visible=true; arrowM.visible=true; BW.camZ=3.4; const f=rollsInFrame(BW.rolls); say((f.f+1)+"프레임 "+(f.k+1)+"번째 · "+(SIDE.some(L=>L.on)?"다 같이! 위로 쓱 👆":"위로 쓱! 또는 콕 👆")); }
  function readyLane(L){ L.ph="aim"; L.aim=L.co?[0,0,9]:botAim(L); L.bx=L.aim[0]; L.vx=L.vz=0; L.t=0; L.gutter=false; L.hit=false; L.ball.position.set(L.bx,BR,.3); L.ball.visible=true; const S=SKILL[L.sk]||SKILL.easy; L.wait=(S.w0+Math.random()*(S.w1-S.w0))*(fast?.02:1); }
  function sheet(){ const act=LANES.filter(L=>L.on);
    if(act.length<2){ SC.classList.remove("multi"); const s=bowlScore(BW.rolls), f=rollsInFrame(BW.rolls).f; SC.innerHTML=s.marks.map((m,i)=>'<div class="'+(i===f && mode==="bowl"?"cur":"")+'"><small>'+(i+1)+'</small><div class="m">'+m.map(x=>'<span>'+x+'</span>').join("")+'</div><div class="t">'+(s.out[i]==null?"":s.out[i])+'</div></div>').join("")+'<div class="tot"><small>합계</small><div class="m"></div><div class="t">'+s.total+'</div></div>'; }
    else { SC.classList.add("multi"); const T=act.map(L=>bowlScore(L.rolls).total), top=Math.max(...T);
      SC.innerHTML=act.map((L,j)=>{ const s=bowlScore(L.rolls), f=bowlDone(L.rolls)?-1:rollsInFrame(L.rolls).f; const hot=L.hot && performance.now()-L.hot<1300, ic=L.ph==="roll"||L.ph==="count"?'<i class="go">🎳</i>':L.ph==="done"?'<i>🏁</i>':'<i></i>';
        return '<span class="rw'+(L===BW?' me':'')+(T[j]===top && top>0?' lead':'')+(hot?' hot':'')+'"><span class="nm">'+ic+esc(L===BW?(api.nick||"나"):L.nm)+'</span>'+s.marks.map((m,i)=>'<span class="f'+(i===f?' cur':'')+'"><i>'+m.join(" ")+'</i><b>'+(s.out[i]==null?"":s.out[i])+'</b></span>').join("")+'<span class="f tot">'+s.total+'</span></span>'; }).join(""); }
    if(!monBig) monPaint(); }
  let monBig=0;
  function sidePaint(L, big){ if(!L.mg) return; const g=L.mg, w=512, h=160; monBg(g,w,h); g.textAlign="center"; g.textBaseline="middle";
    if(!L.on){ g.fillStyle="#4a3f80"; g.font="900 64px Jua,sans-serif"; g.fillText("BOWLING", w/2, h/2+4); }
    else if(big){ monBigT(g,w,h,big); g.textBaseline="middle"; }
    else { const sc=bowlScore(L.rolls); g.fillStyle=L.bv.col; g.font="900 44px Jua,sans-serif"; g.textAlign="left"; g.fillText(L.nm, 22, 46); g.textAlign="center"; g.font="bold 24px sans-serif";
      for(let i=0;i<NF;i++){ const x=22+i*74; g.strokeStyle="#3ea2ff"; g.lineWidth=2; g.strokeRect(x,84,68,58); g.fillStyle="#fff"; g.fillText((sc.marks[i]||[]).join(" "),x+34,104); g.fillStyle="#ffd23f"; g.fillText(sc.out[i]==null?"":sc.out[i],x+34,130); }
      g.fillStyle="#ff5ce1"; g.font="900 64px sans-serif"; g.textAlign="right"; g.fillText(sc.total, w-22, 52); }
    L.mt.needsUpdate=true; }
  /* (v754 P6-0d) 🎳 세기 띠 — 딱 좋은 세기(10~12.5)면 핀끼리 잘 넘김(carry 1) · 느리거나 너무 세면 덜 넘김 (포켓만 맞히면 95% 스트라이크이던 것) */
  const BWB=[10, 13]; function carryOf(v){ v=Math.abs(v); return v<BWB[0] ? Math.max(.7, 1-(BWB[0]-v)*.1) : v>BWB[1] ? Math.max(.7, 1-(v-BWB[1])*.1) : 1; }
  /* 느린 공 = 가벼운 것처럼 첫 핀에 튕겨 나감(mf) · 너무 센 공 = 핀이 서로 덜 섞임(carry) */
  /* 🌀 스핀 (12-22) — 사용자: 「볼링은 스핀이나 이런 거 하나도 신경 안 쓰면 재미가 없고」
     굴러가는 동안 손가락을 옆으로 밀면 휨 · 앞쪽(기름 바른 곳)은 미끄러워 거의 안 휘고 핀 가까이에서 확 휨 = 진짜 볼링
     휘어서 옆에서 파고들면 핀이 더 잘 섞임(hk) · 곧게만 굴리면 한두 개가 남기 쉬움 */
  const BT={m0:.42, m1:.78, c0:.82, c1:.24};   /* 곧은 공 / 휜 공이 핀을 섞는 힘 */
  const SPA=4.6, OIL=.38; const oilK=z=>{ const t=(.3-z)/(.3-HZ); return t<OIL ? .16 : Math.min(1,.16+(t-OIL)/(1-OIL)*1.5); };
  function spinStep(L, h){ if(!L.spT && !L.sp) return; L.sp+=(L.spT-L.sp)*Math.min(1,h*9); const z=L.ball.position.z; if(!L.gutter && z>HZ-.4){ L.vx+=L.sp*SPA*oilK(z)*h; L.vx=Math.max(-2.6,Math.min(2.6,L.vx)); L.hk=Math.min(1,Math.abs(L.vx)/1.15); } L.ball.rotation.z-=L.sp*h*11; }
  const massOf=L=>Math.abs(L.vz0||0)<BWB[0] ? (L.carry||1)*(L.carry||1) : 1, pinCarry=L=>Math.abs(L.vz0||0)>BWB[1] ? (L.carry||1) : 1;
  function throwLane(L, x, vx, vz){ L.bx=clampX(x); L.vx=Math.max(-1.6,Math.min(1.6,vx)); L.vz=-Math.max(5, Math.min(16, vz)); L.carry=carryOf(L.vz); L.vz0=L.vz; L.band=Math.abs(L.vz)>=BWB[0] && Math.abs(L.vz)<=BWB[1]; L.ph="roll"; L.sp=0; L.spT=0; L.hk=0; L.ball.rotation.z=0; L.t=0; L.hit=false; L.gutter=false; L.ball.position.set(L.bx, BR, .3); L.ball.visible=true; if(L.A) L.A.sw=.55; try{ SFX.noise(1.2, L===BW?.05:.016, 300, .5, 150); }catch(e){} if(SIDE.some(S=>S.on)) sheet(); }
  function throwBall(x, vx, vz){ if(mode!=="bowl" || BW.ph!=="aim") return false; throwLane(BW, x, vx, vz); BW.th={i:BW.rolls.length, x:+BW.bx.toFixed(3), vx:+BW.vx.toFixed(3), vz:+(-BW.vz).toFixed(3)}; BW.rec=[]; arrowM.visible=false; guide.visible=false; AV.sw=.55; say(""); TRL.length=0; if(!fast && (SET.sph|0)<4){ SET.sph=(SET.sph|0)+1; st("hyeng_proto_spset", SET); later(.12, ()=>{ if(BW.ph==="roll") say("↔ 지금 손가락을 옆으로 밀면 공이 휘어요!"); }); } return true; }
  const TRL=[];   /* 공이 지나온 자리 (휘는 길이 보이게) */
  /* 봇 겨냥: 처음 공 = 포켓(가운데 살짝 옆) · 두 번째 공 = 남은 핀 가운데 · 실력만큼 흔들림 */
  function botAim(L){ const S=SKILL[L.sk]||SKILL.easy, up=L.pins.filter(p=>p.up && p.g.visible), tx=up.length>=10||!up.length ? L.pk*.16 : up.reduce((s,p)=>s+p.hx,0)/up.length;
    return [clampX(tx+gauss()*S.sx), gauss()*S.sv, S.v0+Math.random()*(S.v1-S.v0)]; }
  function botTick(L, dt){ if(L.ph!=="aim") return; const mf=bowlDone(BW.rolls)?NF:rollsInFrame(BW.rolls).f, lf=rollsInFrame(L.rolls).f; if(lf>mf) return;   /* 내 프레임보다 앞서지 않음 */
    L.wait-=dt*(lf<mf?2.2:1); if(L.wait>0) return; const a=L.aim||botAim(L); throwLane(L, a[0], a[1], a[2]); }
  /* 맞으면 튀어 오르며 돎 (dv = 핀이 받은 빠르기) */
  function pop(p, dv){ if(dv<2) return; const k=Math.min(1,(dv-2)/8); if(!p.air){ p.vy=.8+k*2.5+Math.random()*.5; p.air=true; } else p.vy=Math.max(p.vy, .5+k*1.4); p.spin=(Math.random()<.5?-1:1)*(5+k*10+Math.random()*3); p.down=true; p.ta=Math.atan2(p.vx,p.vz)||p.ta||0; }
  function laneStep(L, dt){ const me=L===BW;
    if(L.ph==="aim"){ if(me){ const t=performance.now()/1000; arrowM.position.set(BW.bx, .03, -1.0+Math.sin(t*4)*.08); } return; }
    if(L.ph!=="roll" && L.ph!=="count" || L.sw) return; const roll=L.ph==="roll", H=1/240, b=L.ball.position, P=L.pins; let n=Math.ceil(dt/H); const h=dt/n;
    while(n--){
      if(roll){ L.t+=h; if(me) spinStep(L, h);
        if(L.vz<0 || Math.abs(L.vx)>0){ b.x+=L.vx*h; b.z+=L.vz*h; L.ball.rotation.x+=L.vz*h/BR; }
        if(!L.gutter){ if(me ? SET.bump : L.bump){ if(b.x<-LW/2+BR){ b.x=-LW/2+BR; L.vx=Math.abs(L.vx)*.6; try{ SFX.tone(240,.05,"square",.03); }catch(e){} } if(b.x>LW/2-BR){ b.x=LW/2-BR; L.vx=-Math.abs(L.vx)*.6; try{ SFX.tone(240,.05,"square",.03); }catch(e){} } }
          else if(Math.abs(b.x)>LW/2-BR*.4 && b.z>HZ+.4){ L.gutter=true; L.vx=0; b.x=Math.sign(b.x)*(LW/2+.16); b.y=BR-.12; if(me) big("😅 도랑!", "", 1); } }
        if(b.z<LZ+.1){ L.vz=0; L.vx=0; L.ball.visible=false; }
        else if(L.vz>-BMIN){ L.vz=-BMIN; }   /* (v729) 핀에 부딪혀도 공은 앞으로 (전: 느린 공이 거의 멈춰 5초 · 가끔 거꾸로 굴러와 19초 기다림) */
        /* 공 → 핀 */
        if(!L.gutter && L.ball.visible) P.forEach(p=>{ if(!p.g.visible) return; const dx=p.x-b.x, dz=p.z-b.z, d=Math.hypot(dx,dz), rr=BR+PR; if(d<rr && d>0){ const nx=dx/d, nz=dz/d, ov=rr-d; p.x+=nx*ov; p.z+=nz*ov; const vn=(L.vx-p.vx)*nx+(L.vz-p.vz)*nz;
          if(vn>0){ const mb=6*massOf(L)*(me ? BT.m0+BT.m1*(L.hk||0) : 1), j=1.5*vn/(1/mb+1/1.5); p.vx+=j*nx/1.5; p.vz+=j*nz/1.5; L.vx-=j*nx/mb; L.vz-=j*nz/mb;   /* (v754 P6-0d) 세기가 띠 밖이면 공이 가볍게 = 첫 핀에 더 튕겨 나가 덜 섞임 */ pop(p, j/1.5); if(!L.hit){ L.hit=true; L.vx+=gauss()*.3; crash(L, vn); } hitSnd(L); } } }); }   /* (v754 P6-0d) 첫 핀에서 공이 조금씩 다르게 튐 — 같은 자리·같은 세기가 늘 같은 결과이던 것 */
      /* 핀 → 핀 */
      for(let i=0;i<P.length;i++){ const a=P[i]; if(!a.g.visible) continue; for(let j=i+1;j<P.length;j++){ const c=P[j]; if(!c.g.visible) continue; const dx=c.x-a.x, dz=c.z-a.z, d=Math.hypot(dx,dz), rr=PR*2*(a.down||c.down?1.15:1); if(d<rr && d>0){ const nx=dx/d, nz=dz/d, ov=rr-d; a.x-=nx*ov/2; a.z-=nz*ov/2; c.x+=nx*ov/2; c.z+=nz*ov/2; const vn=(a.vx-c.vx)*nx+(a.vz-c.vz)*nz; if(vn>0){ const jj=vn*.75*pinCarry(L)*(me ? BT.c0+BT.c1*(L.hk||0) : 1); a.vx-=jj*nx; a.vz-=jj*nz; c.vx+=jj*nx; c.vz+=jj*nz; if(jj>2.4){ pop(c, jj*.7); pop(a, jj*.45); } hitSnd(L); } } } }
      P.forEach(p=>{ if(!p.g.visible) return; p.x+=p.vx*h; p.z+=p.vz*h; const sp=Math.hypot(p.vx,p.vz); if(sp>0){ const k=Math.max(0,sp-(p.air?2.4:3.5)*h)/sp; p.vx*=k; p.vz*=k; } if(!p.down && (sp>.9 || Math.hypot(p.x-p.hx,p.z-p.hz)>.16)){ p.down=true; p.ta=Math.atan2(p.vx,p.vz)||0; }
        if(p.air){ p.y+=p.vy*h; p.vy-=9.8*h; p.rot+=p.spin*h; if(p.y<=0){ p.y=0; if(p.vy<-1.2){ p.vy=-p.vy*.3; p.spin*=.45; try{ if(me) SFX.tone(700+Math.random()*300,.04,"triangle",.02); }catch(e){} } else { p.vy=0; p.air=false; } } }
        if(Math.abs(p.x)>LW/2+.3 || p.z<LZ){ p.vx*=.5; p.vz*=.5; } }); }
    P.forEach(p=>{ if(!p.g.visible) return; if(p.down && !p.air){ const tg=Math.PI/2+Math.round((p.rot-Math.PI/2)/Math.PI)*Math.PI, d=tg-p.rot; p.rot+=Math.sign(d)*Math.min(Math.abs(d), dt*7); } placePin(p); });
    if(!roll) return;
    if(me && L.rec && !fast && L.rec.length<480 && (L.hit || b.z<HZ+2.6)) L.rec.push(snap(L));
    const moving=P.some(p=>p.g.visible && (p.air || Math.hypot(p.vx,p.vz)>.05));
    if((b.z<LZ+.2 || L.vz===0) && (!moving || L.t>7) || L.t>9){ L.ph="count"; later(fast?.02:.6, ()=>countPins(L)); } }
  let hitT=0; function hitSnd(L){ const n=performance.now(); if(n-hitT<45) return; hitT=n; const v=L===BW?1:.3; try{ SFX.tone(900+Math.random()*500,.05,"square",.03*v); SFX.noise(.08,.05*v,2200); }catch(e){} }
  function crash(L, sp){ const v=(L===BW?.12:.035)*Math.min(1, sp/11); try{ SFX.noise(.5, v, 1300, .6, 240); SFX.tone(120, .22, "sine", v, 55); }catch(e){} if(L===BW && sp>8 && !RDM) shk=Math.max(shk,.35); }
  function countPins(L){ const me=L===BW; let fgot=null;
    if(L.co){ const p=coP(L), ro=(p && p.ro)||[], i=L.rolls.length; if(ro.length<=i){ if(++L.cw<40 && L.on && !L.left){ later(.25, ()=>countPins(L)); return; } } else { L.cw=0; fgot=ro[i]; coMask(L, (p.mk||[])[i]); } }   /* 친구 결과가 올 때까지 (8초) */
    const fr0=rollsInFrame(L.rolls), before=L.pins.filter(p=>p.up).length; L.pins.forEach(p=>{ if(p.up && p.down) p.up=false; }); const after=L.pins.filter(p=>p.up).length, got=fgot!=null?fgot:before-after; L.rolls.push(got);
    if(me){ let ms=0; L.pins.forEach((p,j)=>{ if(p.up) ms|=1<<j; }); (BW.mk||(BW.mk=[])).push(ms); }
    const strike=got===10 && before===10 && fr0.reset,   /* (v734 #34) */ spare=!strike && after===0; L.stk=strike?L.stk+1:0; if(strike||spare) L.hot=performance.now();
    if(me){ const r=REC();
      if(strike){ const k=L.stk, T=k>=3?"TURKEY!":k===2?"DOUBLE!":"STRIKE!"; big(T, k>=3?"스트라이크 "+k+"번 연속! 🦃":k===2?"스트라이크 2번 연속 🔥":"스트라이크 🎉", 1.6); r.strikes++; st("hyeng_proto_spr", r); try{ SFX.win(); }catch(e){} fx(T, k>=3?120:k===2?95:70); }
      else if(spare){ big("SPARE!", "스페어 👏", 1.4); try{ SFX.clear(); }catch(e){} fx("SPARE!", 36); }
      else if(got===0){ big("0", "괜찮아요!", 1); AV.sad=1.4; if(MEAV) MEAV.setExpr("wow"); }
      else { big(String(got), got>=7?"좋아요!":"핀 "+got+"개", 1); if(got>=7){ AV.cheer=.8; if(MEAV) MEAV.setExpr("grin"); try{ SFX.tone(660,.12,"triangle",.05); SFX.tone(990,.16,"triangle",.05,0,.09); }catch(e){} } } }
    else botSay(L, strike, spare, got);
    sheet(); if(!me) sidePaint(L, strike?"STRIKE!":spare?"SPARE!":null); if(!me && (strike||spare)) later(1.6, ()=>sidePaint(L));
    const fin=bowlDone(L.rolls), nf=fin?null:rollsInFrame(L.rolls);
    const go=()=>{ if(fin){ laneDone(L); return; } later(fast?.05:.3, ()=>sweep(L, nf.reset, ()=>{ if(me){ readyBall(); sheet(); } else readyLane(L); })); };
    if(me && strike && !fast && BW.rec && BW.rec.length>=8){ later(.95, ()=>{ if(!rpStart(go)) go(); }); return; }   /* STRIKE 글자가 사라질 즈음 다시 보기 */
    go(); }
  function laneDone(L){ L.ph="done"; L.ball.visible=false; sheet(); if(L===BW){ BW.camZ=3.4; if(SIDE.some(S=>S.on && S.ph!=="done")) say("🎳 친구들이 마지막 프레임을 굴려요…"); } checkEnd(); }
  function checkEnd(){ if(endQ || !LANES.every(L=>!L.on || L.ph==="done")) return; endQ=true; later(fast?.05:1.6, ()=>{ say(""); bowlEnd(); }); }
  function botSay(L, strike, spare, got){ const A=L.A||{}; let t="";
    if(strike){ t=L.stk>=3?L.nm+" 터키! 🦃":L.stk===2?L.nm+" 더블! 🔥":L.nm+" 스트라이크! 🎳"; A.cheer=1.4; if(L.P) L.P.setExpr("grin"); }
    else if(spare){ t=L.nm+" 스페어! 👏"; A.cheer=1; }
    else if(got===0 && !L.co && Math.random()<.6){ t=L.nm+" 앗, 0개 😅"; A.sad=1.2; if(L.P) L.P.setExpr("wow"); }
    if(t) popMsg(t); }
  function popMsg(t){ POP.textContent=t; try{ const r=SC.getBoundingClientRect(), u=U.getBoundingClientRect(), multiR=SC.classList.contains("multi") && innerWidth>innerHeight && innerHeight<=620; POP.style.top=Math.round((multiR?r.top:r.bottom)-u.top+(multiR?0:8))+"px"; POP.style.left=multiR?Math.round(Math.min(u.width/2, r.left-u.left-POP.offsetWidth/2-10))+"px":""; }catch(e){}   /* 가로 = 오른쪽 위 점수판 왼쪽에 */ POP.classList.add("on"); clearTimeout(popMsg.h); popMsg.h=setTimeout(()=>POP.classList.remove("on"), 1800*(fast?.05:1)); }
  /* 핀 정리 (v731) — 판이 내려와 서 있는 핀을 들고 · 막대가 쓰러진 핀을 쓸어 내고 · 핀(새로 10개 또는 남은 핀)을 내려놓음 */
  const SWT=.8, EZ=(t,a,b)=>{ const k=Math.max(0,Math.min(1,(t-a)/(b-a))); return k*k*(3-2*k); };
  function sweep(L, reset, cb){ if(fast){ setPins(L, reset); cb(); return; } L.sw={t:0, reset, cb, set:false}; L.deck.visible=L.bar.visible=true; L.deck.position.y=1.75; L.bar.position.set(0,1.5,HZ+.75); }
  function sweepStep(L, dt){ const S=L.sw; if(!S) return; S.t+=dt/SWT; const t=S.t, P=L.pins;
    const dy=t<.22?1.75-.92*EZ(t,0,.22):t<1?.83+.47*EZ(t,.22,.42):t<1.25?1.3-.47*EZ(t,1,1.25):.83+.92*EZ(t,1.25,1.45); L.deck.position.y=dy;
    if(t>=1 && !S.set){ S.set=true; setPins(L, S.reset); }
    const bar=L.bar.position; if(t<.5){ bar.y=1.5-1.41*EZ(t,.3,.5); bar.z=HZ+.75; } else if(t<.95){ bar.y=.09; bar.z=HZ+.75+(LZ+.15-HZ-.75)*EZ(t,.5,.95); } else { bar.y=.09+1.41*EZ(t,.95,1.1); }
    const lift=t>=.22 && t<1.25 ? dy-.83 : 0;
    P.forEach(p=>{ if(!p.g.visible) return; if(p.up && !p.down){ if(p.lift!==lift){ p.lift=lift; placePin(p); } return; }
      if(t<.95){ if(bar.y<.3 && p.z>bar.z-.15){ p.z=bar.z-.15; placePin(p); } } else if(!S.set) p.g.visible=false; });
    if(t>=.95 && L.ball.visible && L.ph!=="aim") L.ball.visible=false;
    if(t>=1.45){ L.sw=null; L.deck.visible=L.bar.visible=false; P.forEach(p=>{ p.lift=0; if(p.g.visible) placePin(p); }); S.cb(); } }
  /* 🔁 스트라이크 다시 보기 (v731) — 굴리는 동안 핀 쪽 장면을 적어 두었다가 옆에서 느리게 · 누르면 건너뜀 */
  const RPS=.3;
  function snap(L){ const P=L.pins, a=new Float32Array(5+P.length*8), b=L.ball.position; a[0]=b.x; a[1]=b.y; a[2]=b.z; a[3]=L.ball.visible?1:0; a[4]=L.ball.rotation.x;
    P.forEach((p,i)=>{ const o=5+i*8, g=p.g; a[o]=g.position.x; a[o+1]=g.position.y; a[o+2]=g.position.z; a[o+3]=g.quaternion.x; a[o+4]=g.quaternion.y; a[o+5]=g.quaternion.z; a[o+6]=g.quaternion.w; a[o+7]=g.visible?1:0; }); return {t:L.t, a, h:L.hit}; }
  function rpApply(s){ const a=s.a; ball.position.set(a[0],a[1],a[2]); ball.visible=!!a[3]; ball.rotation.x=a[4]; PINS.forEach((p,i)=>{ const o=5+i*8, g=p.g; g.position.set(a[o],a[o+1],a[o+2]); g.quaternion.set(a[o+3],a[o+4],a[o+5],a[o+6]); g.visible=!!a[o+7]; }); }
  function rpStart(cb){ const R=BW.rec; if(fast || !R || R.length<8) return false; const h=R.find(s=>s.h); if(!h) return false; const t0=Math.max(R[0].t, h.t-.12), t1=Math.min(R[R.length-1].t, h.t+1.5);
    BW.rp={t:t0, t0, t1, i:0, cb, b:ball.position.clone(), bv:ball.visible, br:ball.rotation.x, pv:PINS.map(p=>p.g.visible)}; RP.classList.add("on"); BIG.classList.remove("on"); camP=null; return true; }
  function rpStep(dt){ const S=BW.rp, R=BW.rec; S.t+=dt*RPS; while(S.i+1<R.length && R[S.i+1].t<=S.t) S.i++; rpApply(R[S.i]); if(S.t>=S.t1) rpEnd(); }
  function rpEnd(){ const S=BW.rp; if(!S) return; BW.rp=null; RP.classList.remove("on"); ball.position.copy(S.b); ball.visible=S.bv; ball.rotation.x=S.br; PINS.forEach((p,i)=>{ p.g.visible=S.pv[i]; placePin(p); }); camP=null; S.cb(); }
  function fx(t, n){ confetti(0,.8,HZ-.6,LOW?Math.round(n/2):n); AV.cheer=1.6; if(MEAV) MEAV.setExpr("grin"); monBig=1; monPaint(t); later(fast?.05:1.6, ()=>{ monBig=0; monPaint(); }); }
  function bowlEnd(){ const s=bowlScore(BW.rolls).total, r=REC(), best=s>r.bw; r.bw=Math.max(r.bw,s); const coins=s>=100?9:s>=70?7:s>=40?5:3, sk=bowlScore(BW.rolls).marks.reduce((n,m)=>n+m.filter(x=>x==="X").length,0);
    const act=LANES.filter(L=>L.on), vs=act.length>1, tot=act.map(L=>[L, bowlScore(L.rolls).total]).sort((a,b)=>b[1]-a[1]), rank=1+tot.filter(x=>x[1]>s).length;
    if(vs && rank===1) r.vw=(r.vw|0)+1; st("hyeng_proto_spr", r);
    const got=PUI.award(api, {title:s+"점", sub:"볼링", rows:null, coins, again:{go:"bowl"}, upd:(b,t)=>{ b.bw=Math.max(b.bw|0,s); }}), left=MG.payLeft("bowl");
    const who=tot.map(([L,t])=>(L===BW?"나":esc(L.nm))+" "+t).join(" · ");
    PUI.result(U, {res:vs&&rank>1?"draw":"win", stars:s>=100?3:s>=70?2:s>=40?1:0, title:vs?(rank===1?(best?"1등! 내 최고 기록!":"1등! 🏆"):rank+"등 · "+s+"점"):(best?"내 최고 기록!":s+"점!"),
      sub:vs?(CO?"👫 친구랑":"🤖 "+({easy:"쉬움",normal:"보통",hard:"잘함"}[act[1].sk]||""))+" · "+who:"볼링 5프레임 · "+(SET.bump?"🛡 범퍼":"범퍼 없이"), av:api.av,
      rewards:[["🪙", got>0?"+"+got:"0", got>0?"코인":"오늘 상 끝"],["🎳", s, "점", best],["star", sk, "스트라이크"]], prog:{t:"오늘 🪙 상 "+(3-left)+" / 3판", v:(3-left)/3},
      onAgain:()=>api.restart({go:"bowl"}), onMenu:()=>api.restart({}), onOut:()=>MG.exit()}); }
  /* ══ 👫 친구랑 (v731) — 방(MG.room) · 셋까지 · 내 레인은 내 기기가 굴리고, 옆 레인 = 친구가 보낸 「던진 값」을 그대로 굴려 보여 줌 · 핀은 친구가 보낸 결과(남은 핀)로 맞춤 ══ */
  let RM=null, CO=false, COL=[];
  function coRoom(){ mode="bowl"; CO=false; COL=[]; PUI.menuHide(U); SC.style.display="none"; BTN.style.display="none"; say(""); BOWL.visible=true; DART.visible=false; BW.ph="idle"; arrowM.visible=false; ball.position.set(0,BR,.3); ball.visible=true; camP=null;
    SIDE.forEach(L=>{ L.on=false; L.ph="idle"; L.ball.visible=false; if(L.P) L.P.g.visible=false; if(L.tag) L.tag.visible=false; sidePaint(L); });
    if(RM){ try{ RM.dispose(); }catch(e){} RM=null; }
    RM=MG.room(api, {pre:"mgb", title:"볼링 같이 하기", ic:"🎳", max:3, fill:false, wait:6000, send:.25, poll:.3, back:()=>{ coQuit(); menuShow(); }});
    RM.node=()=>({av:api.av||null, ro:BW.rolls.slice(), mk:(BW.mk||[]).slice(), th:BW.th||null, bp:SET.bump?1:0, dn:CO && BW.ph==="done"?1:0});
    { const st0=RM.start; RM.start=async()=>{ const d=RM.d||{}, t=RM.now(); let ro=Object.keys(d.p||{}).filter(k=>k===RM.code || (d.p[k] && t-(d.p[k].t||0)<20000)); if(ro.indexOf(RM.code)<0) ro.push(RM.code); ro=ro.sort().slice(0,3);   /* (v729 컬러팡처럼) 느린 와이파이 친구도 20초 */
      if(ro.length<2){ api.msg("친구가 들어오면 시작할 수 있어요 👫", 1500); return; } try{ NET.patch(RM.path+"/h", {ro}).catch(()=>{}); }catch(e){} if(RM.d && RM.d.h) RM.d.h.ro=ro; return st0(); }; }
    RM.onStart=(h, Lv)=>coBegin(h, Lv); }
  function coQuit(){ if(RM){ try{ RM.dispose(); }catch(e){} } RM=null; CO=false; COL=[]; }
  function coBegin(h, Lv){ const ro=(h.ro && h.ro.length ? h.ro : Lv.map(p=>p.k)).slice(0,3), PD=(RM.d && RM.d.p)||{};
    if(ro.indexOf(RM.code)<0){ api.msg("🙈 시작할 때 자리에 못 들어갔어요<small>다음 판에 같이 해요</small>", 2200); try{ RM.leave(true); }catch(e){} return; }
    COL=ro.filter(c=>c!==RM.code).map(k=>({k, n:String((PD[k] && PD[k].n)||(Lv.find(q=>q.k===k)||{}).n||"친구").slice(0,8), av:(PD[k] && PD[k].av)||{}}));
    CO=true; bowlStart(); }
  const coP=L=>RM && RM.d && RM.d.p ? RM.d.p[L.co] : null;
  /* 친구 결과(남은 핀 묶음)로 내 화면 핀을 맞춤 — 비트 j = j번 핀이 서 있음 */
  function coMask(L, ms){ if(typeof ms!=="number") return; L.pins.forEach((p,j)=>{ if(!p.up) return; const st=!!((ms>>j)&1); if(!st && !p.down){ p.down=true; p.ta=Math.random()*6.28; } else if(st && p.down){ p.down=false; } }); }
  /* 많이 밀렸거나 다시 붙었을 때: 굴리는 모습 없이 점수 · 핀만 바로 맞춤 */
  function coSync(L, p){ L.rolls=(p.ro||[]).slice(); L.stk=0; for(let i=L.rolls.length-1;i>=0 && L.rolls[i]===10;i--) L.stk++; L.sw=null; L.bar.visible=L.deck.visible=false; L.seen=L.rolls.length-1;
    if(bowlDone(L.rolls)){ sheet(); sidePaint(L); laneDone(L); return; }
    const nf=rollsInFrame(L.rolls), ms=(p.mk||[])[L.rolls.length-1]; if(nf.reset || typeof ms!=="number") setPins(L,true); else { L.pins.forEach((q,j)=>{ q.up=!!((ms>>j)&1); }); setPins(L,false); }
    readyLane(L); sheet(); sidePaint(L); }
  function coTick(dt){ if(!RM) return; try{ RM.tick(dt); }catch(e){} if(!CO || mode!=="bowl") return; const live=RM.live(true).map(p=>p.k);
    SIDE.forEach(L=>{ if(!L.on || !L.co || L.ph==="done") return; const p=coP(L);
      L.gone=(!p || live.indexOf(L.co)<0) ? (L.gone||0)+dt : 0;
      if(L.gone>12){ popMsg(L.nm+" 나갔어요 👋"); L.left=1; laneDone(L); sheet(); return; }
      if(!p) return; const ro=p.ro||[]; L.bump=!!p.bp;
      if(ro.length>L.rolls.length+1 || (L.ph==="aim" && ro.length>L.rolls.length)){ coSync(L, p); return; }
      if(L.ph==="aim" && p.th && p.th.i===L.rolls.length && p.th.i!==L.seen){ L.seen=p.th.i; throwLane(L, p.th.x, p.th.vx, p.th.vz); } }); }
  /* 볼링 조작: 위로 쓱(빠르기 · 방향) · 콕 = 그쪽으로 */
  const ray=new THREE.Raycaster(), v2=new THREE.Vector2(), pl=new THREE.Plane(new THREE.Vector3(0,1,0),0), hitP=new THREE.Vector3();
  function lanePt(e){ const r=HIT.getBoundingClientRect(); v2.set((e.clientX-r.left)/r.width*2-1, -((e.clientY-r.top)/r.height*2-1)); ray.setFromCamera(v2,cam); return ray.ray.intersectPlane(pl,hitP)?hitP.clone():null; }
  let pd=null, trail=[];
  HIT.addEventListener("pointerdown", e=>{ e.preventDefault(); if(mode==="bowl" && BW.rp){ BW.rp.t=BW.rp.t1; return; }   /* 다시 보기 건너뛰기 */ if(pd && pd.id!==e.pointerId && performance.now()-pd.t<4000) return; pd={x:e.clientX, y:e.clientY, t:performance.now(), id:e.pointerId}; trail=[pd]; if(mode==="dart") dartDown(e); if(mode==="bowl" && BW.ph==="roll"){ pd.sp0=BW.spT||0; pd.sx=e.clientX; } });   /* (v734 #55) 처음 누른 손가락만 */
  ["pointercancel","lostpointercapture"].forEach(t=>HIT.addEventListener(t, e=>{ if(pd && pd.id===e.pointerId){ pd=null; DT.hold=false; try{ guide.visible=false; }catch(_){} } }));
  HIT.addEventListener("pointermove", e=>{ if(!pd || pd.id!==e.pointerId) return; trail.push({x:e.clientX,y:e.clientY,t:performance.now()}); if(trail.length>12) trail.shift();
    if(mode==="bowl" && BW.ph==="roll"){ if(pd.sx==null){ pd.sx=e.clientX; pd.sp0=BW.spT||0; } BW.spT=Math.max(-1,Math.min(1,pd.sp0+(e.clientX-pd.sx)/Math.min(150,innerWidth*.2))); return; }
    if(mode==="bowl" && BW.ph==="aim"){ const p=lanePt(e); if(p && p.z>-2.5) { BW.bx=Math.max(-LW/2+BR, Math.min(LW/2-BR, p.x)); ball.position.x=BW.bx; } const p0=trail[0], dy=p0.y-e.clientY, dx=e.clientX-p0.x; if(dy>20){ const vx=dx/Math.max(dy,1)*3.2; guideTo(BW.bx+vx*HZ/-11, HZ+1.2); } else if(p && p.z<-2) guideTo(p.x, p.z); else guide.visible=false; } if(mode==="dart") dartMove(e); });
  HIT.addEventListener("pointerup", e=>{ if(!pd || pd.id!==e.pointerId) return; if(pd.sx!=null){ pd=null; return; } const p0=trail[0], dy=p0.y-e.clientY, dx=e.clientX-p0.x, dt=Math.max(30, performance.now()-p0.t);
    if(mode==="bowl" && BW.ph==="aim"){ if(dy>40){ const sp=dy/dt*1000/innerHeight; if(throwBall(BW.bx, dx/Math.max(dy,1)*3.2, 6+sp*7)) say(BW.band ? "💨 딱 좋은 세기!" : Math.abs(BW.vz)<BWB[0] ? "🐢 조금 더 세게!" : "🚀 조금 살살!"); }
      else { const p=lanePt(e); if(p && p.z<-2){ const dist=-p.z; throwBall(BW.bx, (p.x-BW.bx)/dist*8+gauss()*.12, 8); } } }   /* (v754 P6-0d) 레인을 톡 = 그 자리로 곧장 가서 포켓을 톡 하면 90% 스트라이크이던 것 → 손이 조금 흔들림 · 세기는 밀어야 고를 수 있음 */
    if(mode==="dart") dartUp(e); pd=null; guide.visible=false; });

  /* ══ 🎯 다트 ══ (v754 P6-0b) 사용자: 「다트는 자기가 던진 방향 그대로 가서 bull 나오니까」 — 예전: 가운데에 두고 아무 때나 떼도 80% 가 BULL 이상
     ① 세기: 떼기 직전 80ms 동안 위로 튕긴 빠르기(화면/초) ÷ P0 = p · 라운드마다 좁아지는 초록 띠(±.16 · ±.11 · ±.07 · 유치부 2배) 밖이면 약하면 아래로 · 세면 위로
        (띠 밖 오차 × .55 · 띠 안도 × .12) · 튕기지 않고 그냥 떼면 「약하게」(아래로 처짐)
     ② 손 떨림: 사인 3개(던질 때마다 위상 무작위) + 떼는 순간 작은 무작위 · 1.2초 넘게 꾹 누르면 커짐(최대 2.4배) · 유치부 × .5
     ③ 라운드 목표 칩(한국어만): 트리플 20 +30 · 더블 아무거나 +20 · 정확히 7 +15 · 한 라운드 3개 다 트리플 이상 +25
     ④ 🎯 301: 3개씩 · 정확히 0 · 넘기면 그 라운드 무효(버스트) · 기록 = 가장 적은 다트 수 (30개까지)
     ⑤ 손맛: 꽂히면 판 흔들림 0.12초(움직임 줄이기면 끔) · 트리플·불 꽃가루 · 🪙 문턱 = 별 문턱 170/100/55 (모의 🪙 평균 7.2 ≈ 예전 7.5 · 💎 는 그대로 안 줌)
     ⑦ (12-22) 사용자: 「진짜 다트가 아니게 돼 버렸네 · 타이밍 원툴 · 고유성을 깨면 안 된다」 → 진짜 다트 그대로 두고 살만 붙임:
        · 튕기는 방향도 셈(옆으로 비껴 튕기면 옆으로 감) · 🤝 301 은 Tom · Lily 와 번갈아 3개씩 대결(볼링과 같은 상대 고르기) · 지금 노리면 좋은 칸이 판에서 은은하게 빛남(남은 점수 셈)
        · 좋은 칸으로 날아가면 느리게 + 가까이 · 꽂힌 다트 날개가 부르르 · 꽂힌 다트를 정통으로 맞히면 옆으로 튕김
     ⑥ 새 기록: dt3(새 9개) · d301(가장 적은 다트 수) — 예전 dt 는 「예전」으로만 보여 줌 */
  const DT={n:0, darts:[], sum:0, rnd:[], aimX:0, aimY:0, hold:false, fly:null, wob:0, ht:0, ph:[0,0,0,0,0,0], v301:false, left:301, t0:301, rb:[], max:9, pw:null, shk:0, last:null, vs:0, turn:0, b:null, zm:null, slow:0};
  const DN=9, P0=1.6, KP=.55, KI=.12, BAND=[.16,.11,.07], AMP=[.10,.125,.15];
  const KIDS=(()=>{ try{ return !!(window.HYCHAT && HYCHAT.kinder && HYCHAT.kinder()); }catch(e){ return false; } })();
  const GOALS=[{t:"트리플 20", b:30, ok:q=>q.k==="t" && q.n===20}, {t:"더블 아무거나", b:20, ok:q=>q.k==="d"}, {t:"정확히 7", b:15, ok:q=>q.k==="s" && q.n===7}];
  /* 🎯 지금 노리면 좋은 칸 (301) — 남은 점수 → [n, k] · 9개 모드는 라운드 목표 */
  function sug(left, dn){ if(left===50) return {k:"bull"}; if(left===25) return {k:"b25"}; if(left<=20) return {k:"s", n:left}; if(left<=40 && left%2===0) return {k:"d", n:left/2}; if(left<=60 && left%3===0) return {k:"t", n:left/3}; if(left<60){ const n=Math.max(1, Math.min(20, left-40)); return {k:"s", n:left-n<=40 && (left-n)%2===0 ? n : Math.max(1, Math.min(20, n+1))}; } return {k:"t", n:20}; }
  const sugT=g=>!g?"":g.k==="bull"?"한가운데 50":g.k==="b25"?"초록 가운데 25":g.k==="t"?"트리플 "+g.n:g.k==="d"?"더블 "+g.n:g.n+"번 칸";
  const RG={t:[.582,.629], d:[.953,1], s:[.629,.953], bull:[0,.037], b25:[.037,.094]};
  function sugXY(g){ if(!g || g.k==="bull") return [0,0]; if(g.k==="b25") return [0,.066]; const i=SEG.indexOf(g.n), a=i*Math.PI/10, q=(RG[g.k][0]+RG[g.k][1])/2; return [Math.sin(a)*q, Math.cos(a)*q]; }
  const glowM=new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.5, depthWrite:false}); disp.push(glowM); const glow=new THREE.Mesh(new THREE.BufferGeometry(), glowM); glow.position.set(0,DB.y,DB.z+.012); glow.visible=false; glow.renderOrder=2; DART.add(glow);
  function glowSet(g){ const key=g?g.k+(g.n||0):""; if(glow._k===key) return; glow._k=key; glow.geometry.dispose(); if(!g){ glow.visible=false; glow.geometry=new THREE.BufferGeometry(); return; } const [r0,r1]=RG[g.k]; if(g.n){ const i=SEG.indexOf(g.n), a=Math.PI/2-i*Math.PI/10; glow.geometry=new THREE.RingGeometry(r0*DB.R,r1*DB.R,10,1,a-Math.PI/20,Math.PI/10); } else glow.geometry=new THREE.RingGeometry(Math.max(.0001,r0*DB.R),r1*DB.R,28,1); glow.visible=true; }
  function glowPaint(){ if(mode!=="dart" || DT.n>=DT.max || (DT.v301 && DT.left<=0)){ glowSet(null); return; } if(DT.v301){ glowSet(DT.turn ? sug(DT.b.left) : sug(DT.left)); return; } const q=rndOf(); glowSet(q===0?{k:"t",n:20}:q===2?{k:"s",n:7}:null); }
  const rndOf=()=>Math.min(2, Math.floor(DT.n/3)), bandOf=(r, kid)=>BAND[r]*((kid==null?KIDS:kid)?2:1), ampOf=(r, kid)=>AMP[r]*((kid==null?KIDS:kid)?.5:1);
  function newPh(){ DT.ph=DT.ph.map(()=>Math.random()*Math.PI*2); }
  /* 손 떨림 — t = 흐르는 시간(모양) · h = 꾹 누른 시간(1.2초 넘으면 커짐) */
  function wobAt(t, h, ph, A){ const g=h>1.2 ? Math.min(2.4, 1+.9*(h-1.2)) : 1, a=A*g, P=ph||DT.ph;
    return [a*(Math.sin(t*1.3+P[0])*.8+Math.sin(t*2.9+P[1])*.45+Math.sin(t*5.3+P[2])*.25), a*(Math.sin(t*1.1+P[3])*.8+Math.sin(t*3.3+P[4])*.45+Math.sin(t*4.7+P[5])*.25)]; }   /* 무게 .8·.45·.25 = 모의(2만 개) 가운데+아무 때나 BULL 이상 27% · 잘함/대충 2.2배 */
  function wob(){ return wobAt(DT.wob, DT.hold?DT.ht:0, DT.ph, ampOf(rndOf())); }
  /* 세기 오차 → 위아래 (센 것 = +y 위로) */
  function powDy(p, r, kid){ const e=p-1, b=bandOf(r, kid); let dy=e*KI; if(Math.abs(e)>b) dy+=(e-Math.sign(e)*b)*KP; return Math.max(-.9, Math.min(.9, dy)); }
  /* 시험·봇용: 떨어질 자리 계산만 (o = {ax, ay, hold, t, pow, kid, ph}) */
  function land(o){ const r=o.r!=null?o.r:rndOf(), w=wobAt(o.t!=null?o.t:(o.hold||0), o.hold||0, o.ph||null, ampOf(r, o.kid)), n=o.noise===0?[0,0]:[gauss()*.03, gauss()*.03];
    const x=(o.ax||0)+w[0]+n[0], y=(o.ay||0)+w[1]+n[1]+powDy(o.pow!=null?o.pow:1, r, o.kid); return {x, y, sc:scoreAt(x, y)}; }
  /* 🤝 상대 — 볼링과 같은 고르기(혼자 · 쉬움 · 보통 · 잘함) · 흔들림(판 반지름 1) */
  const DBOT={easy:{sg:.30, i:0}, normal:{sg:.19, i:1}, hard:{sg:.125, i:0}};
  const DAV=[null,null], DPA=[{sw:0,cheer:0,sad:0,t:0},{sw:0,cheer:0,sad:0,t:2}];
  function dAvs(){ const put=(i,av)=>{ const key=JSON.stringify(av||{}); if(DAV[i] && DAV[i].k===key) return; if(DAV[i]){ try{ DART.remove(DAV[i].P.g); avFree(DAV[i].P); }catch(e){} DAV[i]=null; } try{ const P=buildAvatar(av||{}); P.g.rotation.y=Math.PI; P.g.scale.setScalar(.78); DART.add(P.g); DAV[i]={k:key, P}; }catch(e){} };
    put(0, api.av); if(DT.vs) put(1, BOTV[DBOT[DT.vs].i].av); if(DAV[1]) DAV[1].P.g.visible=!!DT.vs; }
  function dAvStep(dt){ DAV.forEach((D,i)=>{ if(!D || !D.P.g.visible) return; const P=D.P, A=DPA[i], me=i===0, act=DT.vs ? (DT.turn===i) : me; avOne(P, A, 0, act && !DT.fly, dt); const y=P.g.position.y; const pt=cam.aspect<.8, sx=pt?.74:1.75; P.g.position.set(me?-sx:sx, y, act?-3.35:-3.05); P.g.rotation.y=Math.PI+(act?0:(me?-.9:.9)); }); }
  function dartStart(v301){ mode="dart"; BOWL.visible=false; DART.visible=true; SC.style.display=""; BTN.style.display="none"; DT.darts.forEach(d=>DART.remove(d.m)); if(DT.fly){ try{ DART.remove(DT.fly.m); }catch(e){} }
    const vk=vsOf(); Object.assign(DT,{clr:0, n:0, darts:[], sum:0, rnd:[], rb:[], aimX:0, aimY:-.2, fly:null, hold:false, ht:0, v301:!!v301, left:301, t0:301, max:v301?(vk!=="0"?45:30):DN, pw:null, last:null, vs:v301 && vk!=="0" ? (vk==="co"?"easy":vk) : 0, turn:0, b:{left:301, t0:301, n:0, rnd:[]}, zm:null, slow:0, over:0}); newPh(); try{ dAvs(); }catch(e){}
    AIM.style.display="block"; dsheet(); goalPaint(); pwPaint(); chPaint(); say(v301 ? (DT.vs ? BOTV[DBOT[DT.vs].i].nm+" 보다 먼저 301 을 0 으로! 🎯" : "301 을 정확히 0 으로! 넘치면 그 라운드는 무효 🎯") : "조준하고 위로 쓱 튕기며 떼요 🎯"); }
  function dsheet(){ glowPaint(); SC.classList.toggle("dvs", !!(DT.v301 && DT.vs));
    if(DT.v301 && DT.vs){ const B=BOTV[DBOT[DT.vs].i], row=(nm,left,L,n,on,col)=>{ const k=Math.floor(n/3)*3, x=n && n%3===0 && !on ? L.slice(n-3,n) : L.slice(k,k+3); return '<div class="dv'+(on?' cur':'')+'"><small style="background:'+col+'">'+esc(nm)+'</small><div class="t">'+left+'</div><div class="m">'+[0,1,2].map(i=>'<span>'+(x[i]?(x[i].bust?'✕':x[i].s):'·')+'</span>').join("")+'</div></div>'; };
      SC.innerHTML=row(api.nick||"나", DT.left, DT.rnd, DT.n, DT.turn===0, "#4A2E1F")+row(B.nm, DT.b.left, DT.b.rnd, DT.b.n, DT.turn===1, B.col); return; }
    if(DT.v301){ const r0=Math.max(0, Math.floor((DT.n-1)/3)-1), R3=[r0, r0+1, r0+2];
      SC.innerHTML=R3.map(r=>{ const x=DT.rnd.slice(r*3, r*3+3); return '<div class="'+(Math.floor(DT.n/3)===r?"cur":"")+'" style="width:84px"><small>'+(r+1)+'라운드</small><div class="m">'+x.map(q=>'<span>'+(q.bust?'✕':q.s)+'</span>').join(" ")+'</div><div class="t">'+(x.length?(x.some(q=>q.bust)?"버스트":x.reduce((s,q)=>s+q.s,0)):"")+'</div></div>'; }).join("")
        +'<div class="tot"><small>남은 점수</small><div class="m"></div><div class="t">'+DT.left+'</div></div>'; return; }
    const R3=[0,1,2].map(r=>DT.rnd.slice(r*3,r*3+3)); SC.innerHTML=R3.map((x,i)=>'<div class="'+(Math.floor(DT.n/3)===i?"cur":"")+'" style="width:84px"><small>'+(i+1)+'라운드</small><div class="m">'+x.map(q=>'<span>'+q.s+'</span>').join(" ")+'</div><div class="t">'+(x.length?x.reduce((s,q)=>s+q.s,0)+(DT.rb[i]?'<em>+'+DT.rb[i]+'</em>':''):"")+'</div></div>').join("")+'<div class="tot"><small>합계</small><div class="m"></div><div class="t">'+DT.sum+'</div></div>'; }
  function goalPaint(){ const g=R.querySelector(".spGoal"); if(!g) return; if(mode!=="dart" || DT.n>=DT.max){ g.style.display="none"; return; } g.style.display="";
    if(DT.v301){ g.className="spGoal v3"+(DT.vs?" vs":""); const w=DT.turn===1; g.innerHTML=w ? '🎯 '+BOTV[DBOT[DT.vs].i].nm+' 차례' : '💡 '+sugT(sug(DT.left))+(DT.left<=60 && DT.left===({s:1,d:2,t:3}[sug(DT.left).k]||0)*(sug(DT.left).n||0) || DT.left===50 || DT.left===25 ? ' 맞히면 <b>끝!</b>' : ' 노려요'); return; }
    const r=rndOf(), G=GOALS[r], x=DT.rnd.slice(r*3, r*3+3), done=x.some(q=>G.ok(q)); g.className="spGoal"+(done?" ok":""); g.innerHTML=(done?'✓ ':'🎯 ')+(r+1)+'라운드 목표 · <b>'+G.t+'</b> <i>+'+G.b+'</i>'; }
  /* 오른쪽 세기 띠 — 초록 칸 = 이번 라운드 띠 (p 0.4~1.6 을 세로로) · 던진 뒤 1.4초 동안 내 세기 표시 */
  function pwPaint(){ const el=R.querySelector(".spPw"); if(!el) return; if(mode!=="dart" || DT.n>=DT.max || DT.turn){ el.style.display="none"; return; } el.style.display="";
    const b=bandOf(rndOf()), Y=p=>Math.max(0, Math.min(100, (1.6-p)/1.2*100)); const z=el.querySelector("i"), m=el.querySelector("b");
    z.style.top=Y(1+b)+"%"; z.style.height=(Y(1-b)-Y(1+b))+"%"; if(DT.pw){ m.style.display=""; m.style.top=Y(DT.pw.p)+"%"; m.className=DT.pw.ok?"ok":""; } else m.style.display="none"; }
  const toBoard=(px,py)=>{ /* 화면 → 판 (반지름 1 = 판 끝) */ const v=new THREE.Vector3(0,DB.y,DB.z).project(cam), e=new THREE.Vector3(DB.R,DB.y,DB.z).project(cam), W=innerWidth, H=innerHeight; const cx=(v.x+1)/2*W, cy=(1-v.y)/2*H, rr=((e.x+1)/2*W)-cx; return [(px-cx)/rr, -(py-cy)/rr, cx, cy, rr]; };
  const toScr=(bx,by)=>{ const t=toBoard(0,0); return [t[2]+bx*t[4], t[3]-by*t[4]]; };
  function dartDown(e){ if(DT.fly || DT.clr || DT.n>=DT.max) return; DT.hold=true; DT.ht=0; const b=toBoard(e.clientX, e.clientY-70); DT.aimX=b[0]; DT.aimY=b[1]; }
  function dartMove(e){ if(!DT.hold) return; const b=toBoard(e.clientX, e.clientY-70); DT.aimX=Math.max(-1.4,Math.min(1.4,b[0])); DT.aimY=Math.max(-1.4,Math.min(1.4,b[1])); }
  /* 떼기 = 마지막 80ms 위로 튕긴 빠르기(옛 아이패드는 pointermove 간격이 들쭉날쭉 → 80ms 안 점들의 처음·끝으로 평균) */
  function flickPow(){ const L=trail, now=performance.now(); if(L.length<2) return 0; const b=L[L.length-1]; if(now-b.t>250) return 0;   /* 멈췄다가 떼면 = 튕기지 않음 */
    const pts=L.filter(q=>b.t-q.t<=80), a=pts.length>=2 ? pts[0] : L[L.length-2]; if(!a || a===b) return 0; const dt=Math.max(16, b.t-a.t); return (a.y-b.y)/dt*1000/(innerHeight||800); }
  function dartUp(e){ if(!DT.hold) return; const lt=trail[trail.length-1]; if(e && e.clientY!=null && lt && Math.abs(lt.y-e.clientY)>1) trail.push({x:e.clientX, y:e.clientY, t:performance.now()}); const v=flickPow(), weak=v<.25, p=weak ? .5 : v/P0; throwP(p, weak, weak ? 0 : flickSide()); }
  /* 옆으로 비껴 튕긴 만큼 옆으로 (위로 간 만큼에 견준 기울기 · 곧게 튕기면 0) */
  function flickSide(){ const L=trail; if(L.length<2) return 0; const b=L[L.length-1], pts=L.filter(q=>b.t-q.t<=110), a=pts.length>=2 ? pts[0] : L[L.length-2]; if(!a || a===b) return 0; const dy=Math.max(12, a.y-b.y), k=(b.x-a.x)/dy, d=Math.abs(k)<.08 ? 0 : k-Math.sign(k)*.08; return Math.max(-.6, Math.min(.6, d*.55)); }
  function throwP(p, weak, sd){ sd=sd||0; const r=rndOf(), w=wob(), dy=powDy(p, r); DT.hold=false; DT.pw={p, ok:Math.abs(p-1)<=bandOf(r), t:1.4}; pwPaint();
    if(weak) say("위로 쓱 튕기며 떼야 멀리 날아가요 ☝️");
    else if(Math.abs(sd)>.12) say(sd>0?"오른쪽으로 비껴 튕겼어요 👉":"왼쪽으로 비껴 튕겼어요 👈");
    dart(DT.aimX+w[0]+gauss()*.03+sd, DT.aimY+w[1]+gauss()*.03+dy); }
  /* 시험 손잡이: flick({ax, ay, hold, pow}) = 그 자리·세기로 진짜 던짐 */
  function flick(o){ if(mode!=="dart" || DT.fly || DT.clr || DT.n>=DT.max) return null; DT.aimX=o.ax||0; DT.aimY=o.ay||0; DT.hold=true; DT.ht=o.hold||0; const p=o.pow!=null?o.pow:1, L=land({ax:DT.aimX, ay:DT.aimY, hold:DT.ht, t:DT.wob, pow:p});
    DT.hold=false; DT.pw={p, ok:Math.abs(p-1)<=bandOf(rndOf()), t:1.4}; pwPaint(); return dart(L.x, L.y); }
  function scoreAt(x,y){ const r=Math.hypot(x,y); if(r<=.037) return {s:50, t:"BULL'S-EYE!", w:"fifty", k:"bull"}; if(r<=.094) return {s:25, t:"BULL!", w:"twenty-five", k:"bull"}; if(r>1) return {s:0, t:"MISS", w:"", k:"miss"};
    let a=Math.atan2(x,y); if(a<0) a+=Math.PI*2; const i=Math.round(a/(Math.PI/10))%20, n=SEG[i];
    if(r>=.582 && r<=.629) return {s:n*3, t:"TRIPLE "+NUMW[n].toUpperCase()+"!", w:"triple "+NUMW[n], k:"t", n}; if(r>=.953) return {s:n*2, t:"DOUBLE "+NUMW[n].toUpperCase()+"!", w:"double "+NUMW[n], k:"d", n}; return {s:n, t:NUMW[n].toUpperCase()+"!", w:NUMW[n], k:"s", n}; }
  function dart(x, y, bot){ if(mode!=="dart" || DT.fly || (!bot && (DT.clr || DT.turn)) || DT.n>=DT.max) return null; const m=dartMesh(bot ? BOTV[DBOT[DT.vs].i].bc : [0xff4d5e,0x3fc46a,0x3ea2ff][Math.floor(DT.n/3)%3]); m.position.copy(bot ? new THREE.Vector3(-.3,1.15,-1.9) : hand.position); DART.add(m); hand.visible=false;
    /* 꽂힌 다트를 정통으로 맞히면 옆으로 튕김 */
    let hitD=null; DT.darts.forEach(d=>{ if(Math.hypot(d.x-x,d.y-y)<.022) hitD=d; }); if(hitD){ const a=Math.atan2(y-hitD.y,x-hitD.x)||Math.random()*6.28; x=hitD.x+Math.cos(a)*.055; y=hitD.y+Math.sin(a)*.055; hitD.q=.6; }
    const to=new THREE.Vector3(x*DB.R, DB.y+y*DB.R, DB.z+.41), sc=scoreAt(x,y), left=bot?DT.b.left:DT.left, G=glow._k, hot=!fast && !RDM && (sc.k==="bull" || sc.k==="t" || (DT.v301 && sc.s===left && sc.s>0)); DT.fly={m, from:m.position.clone(), to, t:0, x, y, bot:!!bot, hot, tw:Math.random()*6}; DPA[bot?1:0].sw=.55; try{ SFX.noise(.18,.04,1800,.6,900); }catch(e){} return sc; }
  function roundEnd(){ const old=DT.darts.slice(), rn=Math.floor(DT.n/3)+1; DT.clr=1; if(DT.vs){ later(fast?.05:1.3, ()=>{ old.forEach(d=>DART.remove(d.m)); DT.darts=[]; DT.zm=null; botTurn(); }); return; } later(fast?.05:1.4, ()=>{ old.forEach(d=>DART.remove(d.m)); DT.darts=DT.darts.filter(d=>old.indexOf(d)<0); DT.clr=0; newPh(); goalPaint(); pwPaint(); say(DT.v301 ? rn+"라운드 · 남은 "+DT.left+"점" : rn+"라운드!"); }); }   /* (v734 #54) */
  /* 🤖 상대 차례 — 3개 (남은 점수에 맞는 칸을 노리고, 실력만큼 흔들림) */
  function botTurn(){ DT.turn=1; DT.b.t0=DT.b.left; dsheet(); goalPaint(); pwPaint(); say(BOTV[DBOT[DT.vs].i].nm+" 차례예요 👀"); later(fast?.03:.8, botThrow); }
  function botThrow(){ if(gone || mode!=="dart" || DT.turn!==1 || DT.over) return; const S=DBOT[DT.vs], g=sug(DT.b.left), p=sugXY(g), big_=g.k==="t" && DT.b.left>60; const tx=big_ && S.sg>.15 ? [Math.sin(0)*.35, .35+Math.random()*.3] : p; dart(tx[0]+gauss()*S.sg*.8, tx[1]+gauss()*S.sg*.8, 1); }
  function botLand(sc){ const b=DT.b, B=BOTV[DBOT[DT.vs].i]; b.n++; const nx=b.left-sc.s; let end=b.n%3===0; if(nx<0){ sc=Object.assign({},sc,{bust:1}); b.left=b.t0; b.rnd.push(sc); while(b.n%3){ b.n++; b.rnd.push({s:0,bust:1}); } end=true; popMsg(B.nm+" 버스트! 😅"); DPA[1].sad=1.2; } else { b.left=nx; b.rnd.push(sc); if(sc.k==="bull"||sc.k==="t"){ popMsg(B.nm+" "+(sc.k==="bull"?"불!":"트리플 "+sc.n+"!")+" "+sc.s+"점"); DPA[1].cheer=1; } }
    big(sc.bust?"버스트!":String(sc.s||"빗나감"), B.nm+" · 남은 "+b.left, .9); dsheet(); goalPaint();
    if(b.left===0){ DT.over=2; later(fast?.05:1.5, dartEnd); return; } if(!end){ later(fast?.03:.75, botThrow); return; }
    const old=DT.darts.slice(); later(fast?.05:1.3, ()=>{ old.forEach(d=>DART.remove(d.m)); DT.darts=[]; DT.zm=null; DT.turn=0; DT.clr=0; newPh(); dsheet(); goalPaint(); pwPaint(); say("내 차례! 남은 "+DT.left+"점 🎯"); }); }
  function dartLand(){ const f=DT.fly; DT.fly=null; let sc=scoreAt(f.x,f.y); DT.darts.push({m:f.m, x:f.x, y:f.y, q:.45}); if(f.bot){ if(!RDM && !fast) DT.shk=.12; try{ SFX.noise(.05,.09,900,.8,300); SFX.tone(sc.s?900:200,.05,"square",.03); }catch(e){} botLand(sc); return; } DT.n++; if(sc.k==="t"||sc.k==="bull"){ DPA[0].cheer=1.1; } else if(!sc.s) DPA[0].sad=1; try{ SFX.noise(.05,.12,900,.8,300); }catch(e){}
    if(!RDM && !fast) DT.shk=.12;   /* 판 흔들림 0.12초 */
    try{ SFX.tone(sc.s?1200:200,.06,"square",.04); }catch(e){}
    if(sc.k==="bull"){ const r=REC(); r.bulls++; st("hyeng_proto_spr", r); }
    if((sc.k==="t" || sc.k==="bull") && !fast){ try{ confetti(f.to.x, f.to.y, f.to.z+.2, LOW?12:26); }catch(e){} }
    if(DT.v301){ const nx=DT.left-sc.s;
      if(nx<0){ sc=Object.assign({}, sc, {bust:1}); DT.rnd.push(sc); DT.left=DT.t0; DPA[0].sad=1.2; big("버스트!", "넘쳤어요 · 이번 라운드 무효", 1.3); try{ SFX.tone(180,.2,"sawtooth",.04); }catch(e){}
        while(DT.n%3) { DT.n++; DT.rnd.push({s:0, k:"skip", bust:1}); } }
      else { DT.rnd.push(sc); DT.left=nx; big(sc.t, sc.s?(sc.s+"점 · 남은 "+nx):"괜찮아요!", 1.2); if(sc.w && sc.k!=="miss") sayW(sc.w); }
      dsheet(); goalPaint(); chPaint();
      if(DT.left===0 || DT.n>=DT.max){ DT.over=1; DT.clr=1; if(DT.left===0){ DPA[0].cheer=2.4; if(!fast) try{ confetti(0, DB.y+.6, DB.z+.5, LOW?40:90); }catch(e){} } later(fast?.05:1.6, dartEnd); return; }
      if(DT.n%3===0){ DT.t0=DT.left; roundEnd(); } return; }
    DT.rnd.push(sc); DT.sum+=sc.s; big(sc.t, sc.s?(sc.s+"점"):"괜찮아요!", 1.2); if(sc.w && sc.k!=="miss") sayW(sc.w);
    /* 라운드 목표 · 3개 다 트리플 이상 */
    const r=Math.floor((DT.n-1)/3), x=DT.rnd.slice(r*3, r*3+3), G=GOALS[r];
    if(G && G.ok(sc) && x.filter(q=>G.ok(q)).length===1){ DT.rb[r]=(DT.rb[r]|0)+G.b; DT.sum+=G.b; later(fast?.01:.9, ()=>big("목표 성공!", "+"+G.b+"점 보너스", 1.2)); try{ SFX.tone(1568,.12,"triangle",.05,0,.05); }catch(e){} }
    if(DT.n%3===0 && x.length===3 && x.every(q=>q.k==="t" || q.k==="bull")){ DT.rb[r]=(DT.rb[r]|0)+25; DT.sum+=25; later(fast?.01:1.2, ()=>big("완벽한 라운드!", "+25점", 1.3)); }
    dsheet(); goalPaint(); chPaint(); if(DT.n>=DN){ later(fast?.05:1.6, dartEnd); return; } if(DT.n%3===0) roundEnd(); }
  function dartEnd(){ const r=REC(); AIM.style.display="none"; goalPaint(); pwPaint();
    glowSet(null); if(DT.v301){ const ok=DT.left===0 || !!(DT.vs && DT.b.left>0 && DT.left<=DT.b.left), nd=DT.n, z0=DT.left===0, best=z0 && (!r.d301 || nd<r.d301); if(best) r.d301=nd; st("hyeng_proto_spr", r);
      const coins=ok ? (nd<=15?9:nd<=21?7:5) : 3;
      const got=PUI.award(api, {title:ok?"301 끝! "+nd+"개":"301 · 남은 "+DT.left, sub:"다트 301", rows:null, coins, again:{go:"d301"}, upd:(b,t)=>{ if(z0) b.d301=b.d301 ? Math.min(b.d301, nd) : nd; }}), left=MG.payLeft("bowl");
      const BN=DT.vs ? BOTV[DBOT[DT.vs].i].nm : ""; PUI.result(U, {res:ok?"win":"lose", stars:ok ? (nd<=12?3:nd<=18?2:1) : 0, title:DT.vs ? (ok?(best?"이겼어요! 최고 기록!":"이겼어요! 🏆"):BN+" 승리! 다음엔 꼭 이겨요") : best?"내 최고 기록!":ok?"0 을 만들었어요!":"다음엔 0 까지!", sub:DT.vs ? "나 남은 "+DT.left+" · "+BN+" 남은 "+DT.b.left+(ok?" · 다트 "+nd+"개":"") : ok ? "다트 "+nd+"개로 301 → 0" : "남은 점수 "+DT.left+" · 30개 다 던졌어요", av:api.av,
        rewards:[["🪙", got>0?"+"+got:"0", got>0?"코인":"오늘 상 끝"],["🎯", ok?nd:"-", "개", best],["star", DT.rnd.filter(q=>q.k==="bull").length, "불"]],
        prog:{t:"오늘 🪙 상 "+(3-left)+" / 3판", v:(3-left)/3}, onAgain:()=>api.restart({go:"d301"}), onMenu:()=>api.restart({}), onOut:()=>MG.exit()}); return; }
    const s=DT.sum, best=s>(r.dt3|0); r.dt3=Math.max(r.dt3|0,s); st("hyeng_proto_spr", r); const coins=s>=170?9:s>=100?7:s>=55?5:3, top=Math.max(...DT.rnd.map(q=>q.s));
    const got=PUI.award(api, {title:s+"점", sub:"다트", rows:null, coins, again:{go:"dart"}, upd:(b,t)=>{ b.dt3=Math.max(b.dt3|0,s); }}), left=MG.payLeft("bowl");
    PUI.result(U, {res:"win", stars:s>=170?3:s>=100?2:s>=55?1:0, title:best?"내 최고 기록!":s+"점!", sub:"다트 9개 · 가장 큰 한 방 "+top+"점"+(DT.rb.some(Boolean)?" · 보너스 "+DT.rb.reduce((a,b)=>a+(b|0),0):""), av:api.av,
      rewards:[["🪙", got>0?"+"+got:"0", got>0?"코인":"오늘 상 끝"],["🎯", s, "점", best],["star", DT.rnd.filter(q=>q.k==="bull").length, "불"]],
      extra:DT.rnd.filter(q=>q.w).map(q=>'<b style="font-family:var(--en)">'+q.w+'</b>').join(" · "), prog:{t:"오늘 🪙 상 "+(3-left)+" / 3판", v:(3-left)/3},
      onAgain:()=>api.restart({go:"dart"}), onMenu:()=>api.restart({}), onOut:()=>MG.exit()}); }
  function dartStep(dt){ DT.wob+=dt; if(DT.hold) DT.ht+=dt; if(DT.shk>0) DT.shk=Math.max(0, DT.shk-dt); if(DT.pw){ DT.pw.t-=dt; if(DT.pw.t<=0){ DT.pw=null; pwPaint(); } }
    DT.darts.forEach(d=>{ if(d.q>0){ d.q=Math.max(0,d.q-dt); const a=Math.sin(d.q*70)*d.q*.35; if(!d.r0) d.r0=[d.m.rotation.x,d.m.rotation.y]; d.m.rotation.x=d.r0[0]+a; d.m.rotation.y=d.r0[1]+a*.5; } });   /* 꽂힌 다트가 부르르 */
    if(glow.visible){ const bg=glow._k && glow._k.charAt(0)==="s"; glowM.opacity=(bg?.34:.72)+(bg?.18:.28)*Math.sin(DT.wob*3.4); }
    if(DT.fly){ const f=DT.fly, sl=f.hot && f.t>.45 ? .3 : 1; f.t=Math.min(1,f.t+dt*(fast?20:3.4)*sl); const p=f.from.clone().lerp(f.to,f.t), q0=.30*Math.PI; p.y+=Math.sin(f.t*Math.PI)*.3; f.m.position.copy(p); f.m.rotation.set(Math.cos(f.t*Math.PI)*.2,0,f.tw+f.t*7); if(f.hot && f.t>.45) DT.zm={x:f.to.x, y:f.to.y, k:Math.min(1,(f.t-.45)*2.6), h:.9};
      if(f.t>=1){ f.m.position.copy(f.to); f.m.rotation.set(.1+Math.random()*.12,(Math.random()-.5)*.3,f.tw); dartLand(); } }
    else if(DT.zm){ DT.zm.h-=dt; if(DT.zm.h<=0){ DT.zm.k=Math.max(0,DT.zm.k-dt*3); if(!DT.zm.k) DT.zm=null; } }
    try{ dAvStep(dt); }catch(e){}
    const on=mode==="dart" && !DT.fly && DT.n<DT.max && !DT.turn && !DT.over;
    if(on){ hand.visible=true; const w=wob(); const ax=(DT.aimX+w[0])*DB.R, ay=DB.y+(DT.aimY+w[1])*DB.R; const pl=DT.hold?Math.min(1,DT.ht*5):0; hand.position.set(cam.position.x+.03+(DT.aimX+w[0])*.12, cam.position.y-.36+(DT.aimY+w[1])*.08, cam.position.z-1.25+pl*.22); hand.lookAt(ax, ay, DB.z); hand.rotateY(Math.PI); }   /* 쥔 다트 — 누르면 뒤로 당김 */ else hand.visible=false;
    if(on){ const w=wob(), s=toScr(DT.aimX+w[0], DT.aimY+w[1]); AIM.style.left=s[0]+"px"; AIM.style.top=s[1]+"px"; AIM.style.display="block";
      const k=DT.hold ? Math.min(1, DT.ht/1.2) : 0, hot=DT.hold && DT.ht>1.2; if(AIM._k!==Math.round(k*20) || AIM._h!==hot){ AIM._k=Math.round(k*20); AIM._h=hot; AIM.style.setProperty("--k", k.toFixed(2)); AIM.classList.toggle("hot", hot); AIM.classList.toggle("hold", DT.hold); } }
    else AIM.style.display="none"; }
  /* ══ 카메라 ══ */
  let camP=null, camT=null;
  function fitCam(){ const w=innerWidth, h=innerHeight, asp=w/h; cam.aspect=asp;
    if(mode==="dart"){ const need=DB.R*2.9, t=Math.tan(cam.fov*Math.PI/360), d=Math.max(need/2/t, need/2/t/asp); const Z=DT.zm, k=Z?Z.k*Z.k*(3-2*Z.k):0; cam.position.set((Z?Z.x:0)*k*.8, DB.y+(Z?(Z.y-DB.y)*k*.8:0), DB.z+d*(1-k*.52)); cam.lookAt((Z?Z.x:0)*k, DB.y-.05+(Z?(Z.y-DB.y+.05)*k:0), DB.z); if(DT.shk>0){ const k=DT.shk/.12; cam.position.x+=(Math.random()-.5)*.05*k; cam.position.y+=(Math.random()-.5)*.04*k; } }
    else { const b=ball.position, portrait=asp<.9; cam.fov=portrait?62:50;
      if(BW.rp){ const S=BW.rp, k=Math.min(1,(S.t-S.t0)/Math.max(.01,S.t1-S.t0)); cam.position.set(2.45-.45*k, 1.25-.1*k, HZ+2.05-.25*k); cam.lookAt(-.08,.28,HZ-.7); if(BW.vs){ cam.clearViewOffset(); BW.vs=0; BW.vo=0; } cam.updateProjectionMatrix(); return; }   /* 🔁 다시 보기 = 옆에서 가까이 */
      const pinCam=(BW.ph==="roll"||BW.ph==="count") && (b.z<HZ+3.4 || !ball.visible) && !BW.gutter, vsW=!portrait && SIDE.some(L=>L.on), wait=BW.ph==="done";
      const z=BW.ph==="roll"||BW.ph==="count"?Math.max(-6.2, Math.min(BW.camZ, b.z+3.4)):BW.camZ; BW.camZ=z;
      const swc=pinCam && BW.sw, des=swc?new THREE.Vector3(.75, 1.3, HZ+3.1):pinCam?new THREE.Vector3(.9, .95, HZ+2.6):wait?new THREE.Vector3(0, portrait?3.4:2.5, portrait?5.6:5.4):new THREE.Vector3(0, portrait?2.05:(vsW?1.9:1.6), z+(portrait?.9:(vsW?1.3:.3))), tgt=swc?new THREE.Vector3(-.05,.62,HZ-.7):pinCam?new THREE.Vector3(-.1,.3,HZ-.6):wait?new THREE.Vector3(0,.2,-6):new THREE.Vector3(0,.1,z-8);   /* (v731) 옆 레인 친구가 보이게 가로 화면은 한 걸음 뒤 · 다 굴리고 기다릴 땐 넓게 */
      if(!camP || fast || BW.ph==="aim"){ camP=des.clone(); camT=tgt.clone(); } else { camP.lerp(des, pinCam?.08:wait?.05:.25); camT.lerp(tgt, pinCam?.08:wait?.05:.25); } cam.position.copy(camP); cam.lookAt(camT);
      if(shk>0){ cam.position.x+=(Math.random()-.5)*shk*.09; cam.position.y+=(Math.random()-.5)*shk*.06; }
      /* (v757) 세로 화면: 핀을 볼 때 아래 절반이 빈 나무 바닥이고 핀이 친구 작은 화면·점수판에 바짝 붙었음 → 그림을 통째로 조금 내림 */
      { const to=portrait && (BW.ph==="roll"||BW.ph==="count") ? (pinCam?.15:.05) : 0; BW.vo=fast?to:(BW.vo||0)+(to-(BW.vo||0))*.08; if(BW.vo>.002){ cam.setViewOffset(w,h,0,-BW.vo*h,w,h); BW.vs=1; } else if(BW.vs){ cam.clearViewOffset(); BW.vs=0; } } }
    if(mode==="dart" && BW.vs){ cam.clearViewOffset(); BW.vs=0; BW.vo=0; }
    cam.updateProjectionMatrix(); }
  /* ══ 틀 ══ */
  function tick(dt){ if(gone || paused) return; if(fast) dt=Math.min(.1, dt*4); if(RM) coTick(dt);
    for(let i=TM.length-1;i>=0;i--){ TM[i].t-=dt; if(TM[i].t<=0){ const f=TM[i].fn; TM.splice(i,1); try{ f(); }catch(e){ console.warn("SP", e); } } }
    if(mode==="bowl"){ const slow=!fast && BW.ph==="roll" && ball.visible && !BW.gutter && ball.position.z<HZ+2.4 && ball.position.z>LZ+.3;
      if(BW.rp) rpStep(dt); else { const ap=!fast && BW.ph==="roll" && ball.visible && !BW.hit && !BW.gutter && ball.position.z>HZ+2.4; laneStep(BW, dt*(slow?.42:ap?.66:1)); trailPaint(); }   /* 굴러가는 동안 조금 느리게 = 휘게 할 시간 */
      SIDE.forEach(L=>{ if(!L.on) return; if(!L.co) botTick(L, dt); laneStep(L, dt); }); LANES.forEach(L=>sweepStep(L, dt)); avStep(dt); if(shk>0) shk=Math.max(0, shk-dt*2.4); } if(mode==="dart") dartStep(dt); confStep(dt); }
  /* 📺 세로 화면 작은 화면 (v731) — 세로 휴대폰은 옆 레인이 화면 밖이라, 친구·봇이 굴리는 동안만 구석에 그 레인을 따로 그림 (사용자 「세로 폰: 옆 레인 친구도 보이게」) · 낮은 기기는 안 함 */
  const PIPC=new THREE.PerspectiveCamera(46, .8, .05, 60), PIPE=[0,1].map(()=>{ const d=document.createElement("div"); d.className="spPip"; d.innerHTML="<b></b>"; R.insertBefore(d, R.querySelector(".spMenu")); return d; });
  const pipOn=L=>L.on && (L.ph==="roll" || L.ph==="count" || !!(L.sw && L.sw.t<.45));   /* 낮은 기기 = 한 번에 하나만 (나중에 굴린 레인) */
  function pipDraw(rn){ const portrait=innerWidth/innerHeight<.9; let any=false; const one=LOW && pipOn(SIDE[0]) && pipOn(SIDE[1]) ? ((SIDE[0].t||0)<(SIDE[1].t||0) ? 0 : 1) : -1;
    SIDE.forEach((L,i)=>{ const E=PIPE[i], show=!!rn && mode==="bowl" && portrait && !BW.rp && pipOn(L) && (one<0 || one===i); if(!show){ if(E._on){ E.classList.remove("on"); E._on=0; } return; }
      const u=U.getBoundingClientRect(), sc=SC.getBoundingClientRect(), w=Math.round(Math.min(u.width>=700?190:132, u.width*.31)), h=Math.round(w*1.2), top=Math.round(sc.bottom-u.top+58), left=i===0?8:Math.round(u.width-8-w), k=w+","+top+","+left+","+L.nm;
      if(!E._on || E._k!==k){ E._k=k; Object.assign(E.style, {left:left+"px", top:top+"px", width:w+"px", height:h+"px"}); E.querySelector("b").textContent=L.nm; E.classList.add("on"); E._on=1; }
      const b=L.ball.position, x0=L.x0, near=!L.ball.visible || b.z<HZ+3.4 || L.ph!=="roll";
      if(near){ PIPC.position.set(x0+.5, 1.0, HZ+2.7); PIPC.lookAt(x0-.05, .32, HZ-.65); } else { PIPC.position.set(x0+b.x*.3, 1.2, b.z+2.3); PIPC.lookAt(x0+b.x*.5, .22, b.z-4); }
      PIPC.aspect=w/h; PIPC.updateProjectionMatrix();
      const cv=rn.domElement, cr=cv.getBoundingClientRect(), H=cv.clientHeight||innerHeight, x=Math.round(u.left-cr.left+left+3), y=Math.round(H-(u.top-cr.top+top+3)-(h-6));
      rn.setScissorTest(true); rn.setScissor(x, y, w-6, h-6); rn.setViewport(x, y, w-6, h-6); rn.render(scene, PIPC); any=true; });
    if(any){ const cv=rn.domElement; rn.setScissorTest(false); rn.setViewport(0, 0, cv.clientWidth||innerWidth, cv.clientHeight||innerHeight); } }
  function render(rn){ fitCam(); MG.draw(scene, cam); try{ pipDraw(rn); }catch(e){} }
  function dispose(){ gone=true; TM.length=0; coQuit(); try{ R.remove(); }catch(e){} disp.forEach(x=>{ try{ x.dispose(); }catch(e){} }); }
  fitCam(); const O=api.opt||{}; if(O.join){ SET.vs="co"; menuGo("bowl"); } else if(O.go==="bowl"||O.go==="dart"||O.go==="d301") menuGo(O.go); else menuShow(); ready=true;   /* (v754 4차 P3-mgfriend) 섬 「같이 하기」 = 바로 같이 → 친구 방 */
  return {scene, cam, tick, render, dispose, pause:v=>{ paused=!!v; },
    get mode(){ return mode; }, get bw(){ return BW; }, get dt(){ return DT; }, get ready(){ return ready; }, get pins(){ return PINS; }, set fast(v){ fast=v?1:0; },
    menuGo, menuShow, throwBall, sug, sugXY, BT, spin:v=>{ BW.spT=v; }, dart:(x,y)=>dart(x,y), flick, flickSide, land, wobAt, powDy, GOALS, KIDS, BAND, AMP, get trail(){ return trail; }, flickPow, scoreAt, bowlScore, bowlDone, rollsInFrame, get SET(){ return SET; }, fitCam,
    lanes:LANES, SKILL, botAim, get rp(){ return BW.rp; }, get shk(){ return shk; }, get endQ(){ return endQ; }, get RM(){ return RM; }, get CO(){ return CO; }, PIPE };
}
MG.reg("bowl", {ic:"🎳", nm:"볼링 · 다트", tag:"🎳 볼링 5프레임 · 🎯 다트 9개", bg:"linear-gradient(135deg,#5b3aff,#ff5ce1 55%,#ffd23f)", big:"🎳🎯", menu:true,
  how:[["🎳","레인을 위로 쓱! 굴러갈 때 옆으로 밀면 휘어요"],["🎯","조준하고 위로 쓱 튕기며 떼요 · 오래 누르면 손이 떨려요"]], payTxt:"점수 따라 🪙 3~9",
  bestTxt:(b,t)=>'🎳 '+(b.bw|0)+'점 · 🎯 '+(b.dt3|0)+'점'+(b.d301?' · 301 '+b.d301+'개':''), ui:{look:false, btns:[]}, start});
})();
