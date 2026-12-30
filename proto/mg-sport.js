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
/* (v777) 🧩 옛 화면 + 새 게임 파일 섞임 막기 — 마을에 있는 동안 새 버전이 깔리면 옛 mg-core 가 새 게임 파일을 받음(볼링이 「안 열렸어요」만 되풀이) → 마을을 한 번 새로 엶 (1분에 한 번만 · 새 mg-core 는 MG.fresh 가 있음) */
(function(){ try{ if(!window.MG || MG.fresh) return; var t=+sessionStorage.getItem("hy_rl")||0; if(Date.now()-t<60000) return; sessionStorage.setItem("hy_rl", String(Date.now())); location.reload(); }catch(e){} })();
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
  /* (v777) 옆 벽(범퍼): 단추로 고른 적이 있으면 그대로(bu) · 없으면 들어올 때마다 정함 — 유치부 = 켬 · 나머지 = 도랑이 있는 진짜 레인
     (한 번 정해 저장하면, 반 정보가 늦게 온 유치부 아이가 끔으로 굳거나 공용 패드에서 앞 아이 것이 남음) */
  const SET=Object.assign({}, st("hyeng_proto_spset")||{}); delete SET.v7; SET.bump=(SET.bu===0 || SET.bu===1) ? SET.bu : (()=>{ try{ return window.HYCHAT && HYCHAT.kinder && HYCHAT.kinder() ? 1 : 0; }catch(e){ return 0; } })();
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
  const BOWL=new THREE.Group(); scene.add(BOWL); let W=null;   /* 🎳 볼링장 · 화면 = mg-bowl.js */
  const LW=2.0, LZ=-12.5, HZ=-10.3, BR=.24, PR=.12, BMIN=3.2;
  const BUMP=[]; [-1,1].forEach(s=>{ const b=new THREE.Mesh(GE(new THREE.CylinderGeometry(.08,.08,-LZ-1,10)), MS(0xe03a18)); b.rotation.x=Math.PI/2; b.position.set(s*(LW/2+.06),.1,LZ/2); BOWL.add(b); BUMP.push(b); });
  /* 핀 — (v731) 한 덩어리(빨간 띠 = 꼭짓점 색 · 전엔 핀 하나 = 3개) · 가운데(높이 PC)가 축 = 맞으면 돌며 튀어 오름 */
  const PC=.3, AX=new THREE.Vector3();
  const pinGeo=(()=>{ const pts=[[0,0],[.07,0],[.11,.08],[.12,.22],[.1,.36],[.055,.47],[.05,.52],[.0509,.525],[.0603,.575],[.0613,.58],[.0632,.59],[.0641,.595],[.065,.6],[.0688,.645],[.0692,.65],[.07,.66],[.05,.72],[0,.75]].map(([x,y])=>new THREE.Vector2(x,y));
    const g=new THREE.LatheGeometry(pts,16), P=g.attributes.position, C=new Float32Array(P.count*3), W=new THREE.Color(0xfffaf2), Rd=new THREE.Color(0xff5436);
    for(let i=0;i<P.count;i++){ const y=P.getY(i), c=(y>.522&&y<.578)||(y>.592&&y<.648)?Rd:W; C[i*3]=c.r; C[i*3+1]=c.g; C[i*3+2]=c.b; }
    g.setAttribute("color", new THREE.BufferAttribute(C,3)); g.translate(0,-PC,0); return GE(g); })();
  const pinM=MS(0xffffff,{roughness:.3, vertexColors:true});
  const barGeo=GE(new THREE.BoxGeometry(LW+.24,.14,.07)), barM=MS(0xff5436,{emissive:0x551a10}), deckGeo=GE(new THREE.BoxGeometry(LW-.1,.07,1.75)), deckM=MS(0x33438f,{emissive:0x0d1640});
  const ballGeo=GE(new THREE.SphereGeometry(BR,28,20));
  /* 레인 하나 = 그룹(옆 레인은 x0 만큼 옆) · 핀 10 · 공 · 핀 정리 막대 · 핀 세우는 판 · (옆 레인) 전광판 */
  function mkLane(x0, bm, side){ const G=new THREE.Group(); G.position.x=x0; BOWL.add(G); const pins=[];
    for(let k=0;k<4;k++) for(let i=0;i<=k;i++){ const g=new THREE.Group(), m=new THREE.Mesh(pinGeo,pinM); m.castShadow=!LOW; g.add(m); G.add(g); pins.push({g, hx:(i-k/2)*.5, hz:HZ-k*.45, x:0,z:0,vx:0,vz:0, down:false, up:true, rot:0, ta:0, y:0, vy:0, spin:0, air:false, lift:0}); }
    bm.castShadow=!LOW; G.add(bm);
    const bar=new THREE.Mesh(barGeo,barM); bar.visible=false; G.add(bar); const deck=new THREE.Mesh(deckGeo,deckM); deck.position.set(0,1.75,HZ-.68); deck.visible=false; G.add(deck);
    const L={x0, G, pins, ball:bm, bar, deck, rolls:[], ph:"idle", bx:0, vx:0, vz:0, t:0, gutter:false, camZ:3.4, hit:false, rec:null, rp:null, sw:null, stk:0, on:false, wait:0, P:null, A:null, tag:null, nm:"", sk:"easy", pk:1, inS:1};
    pins.forEach(p=>{ p.x=p.hx; p.z=p.hz; placePin(p); }); return L; }
  function placePin(p){ const c=Math.abs(Math.cos(p.rot)), s=Math.abs(Math.sin(p.rot)); p.g.position.set(p.x, Math.max(.12, PC*c+.12*s)+p.y+(p.lift||0), p.z); AX.set(Math.cos(p.ta),0,-Math.sin(p.ta)); p.g.quaternion.setFromAxisAngle(AX, p.rot); }
  const ball=new THREE.Mesh(ballGeo, MS(0xffffff,{roughness:.2, map:ballTex("#ff7be0","#6a3cff","#3ec2ff")}));
  const BW=mkLane(0, ball, false), PINS=BW.pins; BW.on=true; ball.position.set(0,BR,.3);
  /* 🤖 옆 레인 친구 (v731) — 왼쪽 Tom · 오른쪽 Lily · 공 색 다름 · pk = 겨냥하는 「포켓」 쪽 · inS = 캐릭터가 서는 쪽(가운데 레인 쪽) */
  const BOTV=[{nm:"톰", col:"#d9661c", bc:0xff9a3d, av:{skin:1, hair:"short", hc:1, style:"overalls", top:3, pc:2, hat:"straw", acc:"none"}}, {nm:"릴리", col:"#e0529c", bc:0x3dd9b0, av:{skin:0, hair:"bun", hc:6, style:"dress", top:6, pc:5, hat:"none", acc:"ribbon"}}];
  const SIDE=[-3.1,3.1].map((x,i)=>{ const v=BOTV[i], m=MS(0xffffff,{roughness:.2, map:i?ballTex("#ff9ad0","#e0529c","#7a3cf0"):ballTex("#ffe27a","#ff9a3d","#ff5a5f")}), L=mkLane(x, new THREE.Mesh(ballGeo, m), true); L.bv=v; L.nm=v.nm; L.pk=i?-1:1; L.inS=i?-1:1; L.ball.visible=false; return L; });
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
  function tagSpr(t, col){ const tx=tex(256,76,(g,w,h)=>{ const r=30, x=6, y=6, W=w-12, H=h-12; g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+W,y,x+W,y+H,r); g.arcTo(x+W,y+H,x,y+H,r); g.arcTo(x,y+H,x,y,r); g.arcTo(x,y,x+W,y,r); g.closePath(); g.fillStyle="#0b1233"; g.fill();
      g.fillStyle="#fff"; g.font="400 40px 'HY Juice',Jua,sans-serif"; g.textAlign="center"; g.textBaseline="middle"; g.fillText(t, w/2, h/2+2); });
    const m=new THREE.SpriteMaterial({map:tx, depthTest:false, transparent:true}); disp.push(m); const s=new THREE.Sprite(m); s.scale.set(.78,.23,1); s.renderOrder=5; return s; }
  function botAv(L){ const av=L.co?(L.fav||{}):L.bv.av, key=JSON.stringify(av);
    if(L.P && L.avk!==key){ try{ BOWL.remove(L.P.g); }catch(e){} try{ avFree(L.P); }catch(e){} L.P=null; }   /* 친구 = 친구 캐릭터 */
    if(!L.P){ try{ const P=buildAvatar(av); P.g.rotation.y=Math.PI; P.g.scale.setScalar(.7); BOWL.add(P.g); P.armR.rotation.set(.2,0,0); L.P=P; L.avk=key; }catch(e){} }
    L.A={sw:0, cheer:0, sad:0, t:Math.random()*5};
    if(L.tag && L.tagN!==L.nm){ try{ BOWL.remove(L.tag); }catch(e){} L.tag=null; } if(!L.tag){ L.tag=tagSpr(L.nm, L.bv.col); L.tagN=L.nm; BOWL.add(L.tag); } }
  const arrowM=new THREE.Mesh(GE(new THREE.ConeGeometry(.12,.4,4)), new THREE.MeshBasicMaterial({color:0xffe14d, transparent:true, opacity:.85})); disp.push(arrowM.material); arrowM.rotation.x=-Math.PI/2; BOWL.add(arrowM);
  /* ── 다트 ── */
  const DART=new THREE.Group(); scene.add(DART); DART.visible=false;
  const DB={y:1.5, z:-5.2, R:.55}, DS=.86, DTL=.265*DS-.035;   /* 사용자 「너무크네」: 판 지름 = 사람 키의 3/4 (전엔 사람보다 컸음) · DS 다트 크기 · DTL 꽂힌 깊이 */
  let bdDraw=null; { const bt=tex(1024,1024,bdDraw=(g,w)=>{ const c=w/2, R=w/2*.8; g.fillStyle="#12161d"; g.fillRect(0,0,w,w);
      const ring=(r0,r1,cols)=>{ for(let i=0;i<20;i++){ const a0=-Math.PI/2+(i-.5)*Math.PI/10, a1=a0+Math.PI/10; g.beginPath(); g.arc(c,c,r1*R,a0,a1); g.arc(c,c,r0*R,a1,a0,true); g.closePath(); g.fillStyle=cols[i%2]; g.fill(); } };
      ring(.094,1,["#1b1f27","#f6e7c4"]); ring(.582,.629,["#e5383b","#1f9d6b"]); ring(.953,1,["#e5383b","#1f9d6b"]);
      g.beginPath(); g.arc(c,c,.094*R,0,7); g.fillStyle="#1f9d6b"; g.fill(); g.beginPath(); g.arc(c,c,.037*R,0,7); g.fillStyle="#e5383b"; g.fill();
      { const r=GX.rnd?GX.rnd(3):Math.random; for(let i=0;i<9000;i++){ const a=r()*6.283, q=Math.sqrt(r())*R; g.fillStyle=r()<.5?"rgba(255,255,255,.07)":"rgba(0,0,0,.11)"; g.fillRect(c+Math.cos(a)*q,c+Math.sin(a)*q,2,2); } }   /* 삼베 결 */
      
      { const lg=g.createRadialGradient(c*.8,c*.62,20,c,c,R*1.02); lg.addColorStop(0,"rgba(255,255,255,.20)"); lg.addColorStop(.6,"rgba(255,255,255,0)"); lg.addColorStop(1,"rgba(10,0,40,.32)"); g.fillStyle=lg; g.beginPath(); g.arc(c,c,R,0,7); g.fill(); }
      g.fillStyle="#fff3d6"; g.font="400 76px 'HY Juice',Jua,sans-serif"; g.textAlign="center"; g.textBaseline="middle"; SEG.forEach((n,i)=>{ const a=-Math.PI/2+i*Math.PI/10; g.fillText(n, c+Math.cos(a)*R*1.115, c+Math.sin(a)*R*1.115); }); });
    try{ document.fonts.load("40px 'HY Juice'","20").then(()=>{ if(gone) return; bdDraw(bt.image.getContext("2d"), 1024, 1024); bt.needsUpdate=true; }); }catch(e){}
    const bd=new THREE.Mesh(GE(new THREE.CircleGeometry(DB.R*1.25,64)), MS(0xffffff,{map:bt, roughness:.9})); bd.position.set(0,DB.y,DB.z); DART.add(bd);
    const rimm=new THREE.Mesh(GE(new THREE.TorusGeometry(DB.R*1.25,.016,8,72)), MS(0xb9c3d0,{roughness:.3})); rimm.position.copy(bd.position); DART.add(rimm);
  }
  const dartGeo=(()=>{ const g=new THREE.Group(); return g; })();
  /* 진짜 다트처럼: 뾰족한 침 · 금속 몸통(손잡이 홈) · 검은 대 · 별 무늬 날개 4장 */
  const DG_={}; const dg=(k,f)=>DG_[k]||(DG_[k]=GE(f())); const FLT={}; const flTex=c=>FLT[c]||(FLT[c]=tex(64,64,(g)=>{ g.fillStyle="#"+new THREE.Color(c).getHexString(); g.fillRect(0,0,64,64); g.fillStyle="rgba(255,255,255,.92)"; g.beginPath(); for(let i=0;i<10;i++){ const a=i/10*Math.PI*2-Math.PI/2, q=i%2?9:20; g.lineTo(32+Math.cos(a)*q,32+Math.sin(a)*q); } g.fill(); g.strokeStyle="rgba(0,0,0,.25)"; g.lineWidth=5; g.strokeRect(0,0,64,64); }));
  const DMM={}; function dartMesh(c){ const g=new THREE.Group(), M=DMM[c]||(DMM[c]={t:MS(0xdfe6ee,{roughness:.25,metalness:.2}), b:MS(0xb9c3d0,{roughness:.3,metalness:.2}), r:MS(0x6b7688,{roughness:.4}), s:MS(0x2b2233), f:MS(0xffffff,{map:flTex(c), side:THREE.DoubleSide})});
    const cy=(k,r0,r1,h,z,m)=>{ const o=new THREE.Mesh(dg(k,()=>new THREE.CylinderGeometry(r0,r1,h,10)), m); o.rotation.x=Math.PI/2; o.position.z=z; g.add(o); return o; };
    const tip=new THREE.Mesh(dg("tip",()=>new THREE.ConeGeometry(.0065,.1,8)), M.t); tip.rotation.x=-Math.PI/2; tip.position.z=-.215; g.add(tip);
    cy("ba",.021,.013,.05,-.15,M.b); cy("bb",.023,.021,.12,-.066,M.b); [-.1,-.075,-.05,-.025].forEach((z,i)=>cy("bg",.0245,.0245,.008,z,M.r)); cy("bc",.013,.022,.03,.008,M.b); cy("sh",.0075,.0095,.12,.08,M.s);
    const fg=dg("fl",()=>{ const q=new THREE.Shape(); q.moveTo(0,0); q.lineTo(.028,.062); q.lineTo(.125,.066); q.lineTo(.15,.045); q.lineTo(.15,0); q.lineTo(0,0); const e=new THREE.ShapeGeometry(q), U=e.attributes.uv, P=e.attributes.position; for(let i=0;i<U.count;i++) U.setXY(i,P.getX(i)/.15,P.getY(i)/.066); return e; });
    for(let i=0;i<4;i++){ const w=new THREE.Group(); w.rotation.z=i*Math.PI/2+Math.PI/4; const f=new THREE.Mesh(fg,M.f); f.rotation.y=-Math.PI/2; f.position.z=.1; w.add(f); g.add(w); } g.scale.setScalar(DS); return g; }
  const hand=new THREE.Group(), handD=dartMesh(0xe5383b); handD.scale.setScalar(1); hand.add(handD); hand.scale.setScalar(DS*1.08); hand.visible=false; DART.add(hand);   /* 쥔 다트 + 내 손(mg-dart.js) */
  /* ══ 화면 ══ */
  const U=api.ui, R=document.createElement("div"); R.className="spR"; U.insertBefore(R, U.querySelector(".mgTop"));
  R.innerHTML='<div class="spHit"></div><div class="spSc"></div><div class="spGoal" style="display:none"></div><div class="spPw" style="display:none" aria-hidden="true"><i></i><b></b><small>세기</small></div><div class="spAim"><s class="rg"></s></div><div class="spBig"></div><div class="spSay"></div><button class="spBtn"></button><div class="spPop"></div><div class="spRp">🔁 다시 보기 · 느리게</div><div class="spMenu"></div>';
  ["pointerdown","pointermove","pointerup"].forEach(t=>R.addEventListener(t, e=>e.stopPropagation()));
  const $=s=>R.querySelector(s), HIT=$(".spHit"), SC=$(".spSc"), AIM=$(".spAim"), BIG=$(".spBig"), SAY=$(".spSay"), BTN=$(".spBtn"), MENU=$(".spMenu"), POP=$(".spPop"), RP=$(".spRp");
  const say=t=>{ SAY.textContent=t||""; SAY.style.display=t?"":"none"; clearTimeout(say.h); if(t && !(mode==="bowl" && BW.ph==="done")) say.h=setTimeout(()=>{ if(mode==="dart" || mode==="bowl") SAY.style.display="none"; }, 3200); };
  function big(t, sub, s){ BIG.style.fontSize=String(t).length>7 ? Math.max(26, Math.min(62, Math.round(Math.min(innerWidth,820)*1.45/String(t).length)))+"px" : ""; BIG.classList.toggle("dt", mode==="dart"); BIG.innerHTML=t+(sub?'<small>'+sub+'</small>':''); BIG.classList.add("on"); clearTimeout(big.h); big.h=setTimeout(()=>BIG.classList.remove("on"), (s||1.2)*1000*(fast?.05:1)); }
  /* ══ 메뉴 ══ */
  function menuShow(){ mode="menu"; TM.length=0; if(A) A.off(); coQuit(); endAll(); SC.style.display="none"; BTN.style.display="none"; AIM.style.display="none"; say(""); BOWL.visible=true; DART.visible=false; W.hub(); }
  const endAll=()=>{ if(BW.rp){ BW.rp=null; RP.classList.remove("on"); } LANES.forEach(L=>{ L.sw=null; L.bar.visible=L.deck.visible=false; }); };
  /* 볼링 첫 화면 — 옆 레인 둘이 저절로 굴림 */
  function bowlLobby(){ mode="bowlL"; coQuit(); endAll(); BOWL.visible=true; DART.visible=false; SC.style.display="none"; BTN.style.display="none"; AIM.style.display="none"; say(""); BW.ch=null; BW.rolls=[]; BW.stk=0; BW.ph="idle"; BUMP.forEach(b=>b.visible=false); setPins(BW,true); ball.visible=true; ball.position.set(-.55,BR,.9); arrowM.visible=false; guide.visible=false; camP=null; W.useBall();
    SIDE.forEach(L=>{ L.on=true; L.co=null; L.fav=null; L.nm=L.bv.nm; L.sk="hard"; L.rolls=[]; L.stk=0; L.dm=null; setPins(L,true); botAv(L); L.P && (L.P.g.visible=true); if(L.tag) L.tag.visible=false; readyLane(L); W.scr(L); }); BW.on=true; W.lobby(); W.scr(BW); }
  let A=null;   /* 🎯 다트 화면 · 방 · 대회 = mg-dart.js */
  function menuGo(k){ TM.length=0; CONF.forEach(m=>scene.remove(m)); CONF.length=0; PUI.menuHide(U); if(k==="bowlL"){ A.off(); bowlLobby(); } else if(k==="bowlC"){ A.off(); endAll(); chStart(); } else if(k==="bowl"){ A.off(); endAll(); if(vsOf()==="co") coRoom(); else { CO=false; bowlStart(); } } else { W.off(); if(k==="dartL") dartLobby(); else A.go(k==="d301"?"solo":"nine"); } }
  function dartLobby(){ mode="dart"; BOWL.visible=false; DART.visible=true; SC.style.display="none"; BTN.style.display="none"; AIM.style.display="none"; say(""); DT.darts.forEach(d=>DART.remove(d.m)); DT.darts=[]; DT.fly=null; DT.n=0; DT.vs=0; DT.turn=0; DT.over=1; DT.cr=null; DT.v301=false; DT.zm=null; hand.visible=false; glowSet(null); A.lobby(); DT.foe=A.FOE[A.CUPR[A.cupI()].f]; try{ dAvs(); }catch(e){} }
  BTN.addEventListener("click", ()=>{ if(mode==="bowl"){ SET.bump=SET.bu=SET.bump?0:1; st("hyeng_proto_spset", SET); BTN.textContent="범퍼 "+(SET.bump?"켬":"끔"); BUMP.forEach(b=>b.visible=!!SET.bump); } });

  /* ══ 🎳 볼링 ══ (v731) 레인 셋 — 나(가운데) · 🤖 Tom(왼쪽) · 🤖 Lily(오른쪽)가 같이 굴림 · 봇은 내 프레임보다 앞서지 않음 */
  const VSK=["0","easy","normal","hard","co"], vsOf=()=>VSK.indexOf(SET.vs)>=0?SET.vs:"easy";
  /* 봇 실력: sx = 서는 자리 흔들림 · sv = 옆으로 휘는 정도 · v0~v1 = 세기 · w0~w1 = 굴리기 전 기다림(초) */
  const SKILL={easy:{sx:.5, sv:.3, v0:6, v1:10, w0:1.4, w1:2.6}, normal:{sx:.38, sv:.21, v0:7, v1:11.5, w0:1.1, w1:2.2}, hard:{sx:.11, sv:.06, v0:9.5, v1:13, w0:.9, w1:1.8}};
  const gauss=()=>{ let s=0; for(let i=0;i<3;i++) s+=Math.random()*2-1; return s; };   /* 표준편차 1 */
  let endQ=false, shk=0;
  const RDM=(()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } })();
  const clampX=x=>Math.max(-LW/2+BR, Math.min(LW/2-BR, x));
  function bowlStart(){ mode="bowl"; BOWL.visible=true; DART.visible=false; SC.style.display="none"; W.play(); BW.ch=null; if(MEAV) MEAV.g.rotation.y=Math.PI; BTN.style.display=""; BTN.textContent="범퍼 "+(SET.bump?"켬":"끔"); BUMP.forEach(b=>b.visible=!!SET.bump);
    const vs=CO?"co":(vsOf()==="co"?"easy":vsOf()); endQ=false; shk=0;
    SIDE.forEach((L,i)=>{ const fr=CO?COL[i]:null; L.co=fr?fr.k:null; L.fav=fr?fr.av:null; L.nm=fr?fr.n:L.bv.nm; L.on=CO?!!fr:vs!=="0"; L.sk=vs; L.seen=-1; L.gone=0; L.left=0; L.bump=false; L.cw=0;
      L.rolls=[]; L.stk=0; L.sw=null; L.bar.visible=L.deck.visible=false; L.ph="idle"; setPins(L,true); L.ball.visible=false; if(L.on) botAv(L); if(L.P) L.P.g.visible=L.on; if(L.tag) L.tag.visible=false;   /* 이름 = 레인 위 전광판 */ sidePaint(L); if(L.on) readyLane(L); });
    BW.rolls=[]; BW.mk=[]; BW.th=null; BW.stk=0; BW.sw=null; BW.rp=null; BW.bar.visible=BW.deck.visible=false; setPins(BW,true); readyBall(); sheet(); }
  function setPins(L, all){ L.pins.forEach(p=>{ if(all) p.up=true; if(p.up){ Object.assign(p,{down:false, x:p.hx, z:p.hz, vx:0, vz:0, rot:0, ta:0, y:0, vy:0, spin:0, air:false, lift:0}); p.g.visible=true; placePin(p); } else p.g.visible=false; }); }
  function readyBall(){ BW.ph="aim"; BW.bx=0; BW.vx=BW.vz=0; BW.t=0; BW.gutter=false; BW.hit=false; BW.rec=null; ball.position.set(0,BR,.3); ball.rotation.set(0,0,0); guide.visible=false; camP=null; ball.visible=true; arrowM.visible=true; BW.camZ=3.4; W.head(); say((SET.sph|0)<3 || !BW.rolls.length ? "공을 옆으로 옮기고, 위로 쓱 밀어요" : ""); }
  function readyLane(L){ L.ph="aim"; L.aim=L.co?[0,0,9]:botAim(L); L.bx=L.aim[0]; L.vx=L.vz=0; L.t=0; L.gutter=false; L.hit=false; L.ball.position.set(L.bx,BR,.3); L.ball.visible=true; const S=SKILL[L.sk]||SKILL.easy; L.wait=(S.w0+Math.random()*(S.w1-S.w0))*(fast?.02:1); }
  function sheet(){ if(W) W.sheet(); }
  function sidePaint(L, big){ if(W) W.scr(L, big); }
  /* (v754 P6-0d) 🎳 세기 띠 — 딱 좋은 세기(10~12.5)면 핀끼리 잘 넘김(carry 1) · 느리거나 너무 세면 덜 넘김 (포켓만 맞히면 95% 스트라이크이던 것) */
  const BWB=[10, 13]; function carryOf(v){ v=Math.abs(v); return v<BWB[0] ? Math.max(.7, 1-(BWB[0]-v)*.1) : v>BWB[1] ? Math.max(.7, 1-(v-BWB[1])*.1) : 1; }
  /* 느린 공 = 가벼운 것처럼 첫 핀에 튕겨 나감(mf) · 너무 센 공 = 핀이 서로 덜 섞임(carry) */
  /* 🌀 스핀 (12-22) — 사용자: 「볼링은 스핀이나 이런 거 하나도 신경 안 쓰면 재미가 없고」
     굴러가는 동안 손가락을 옆으로 밀면 휨 · 앞쪽(기름 바른 곳)은 미끄러워 거의 안 휘고 핀 가까이에서 확 휨 = 진짜 볼링
     휘어서 옆에서 파고들면 핀이 더 잘 섞임(hk) · 곧게만 굴리면 한두 개가 남기 쉬움 */
  const BT={m0:.42, m1:.78, c0:.82, c1:.24};   /* 곧은 공 / 휜 공이 핀을 섞는 힘 */
  const SPA=4.6, OIL=.38; const oilK=z=>{ const t=(.3-z)/(.3-HZ); return t<OIL ? .16 : Math.min(1,.16+(t-OIL)/(1-OIL)*1.5); };
  function spinStep(L, h){ if(!L.spT && !L.sp) return; L.sp+=(L.spT-L.sp)*Math.min(1,h*9); const z=L.ball.position.z; if(!L.gutter && z>HZ-.4){ L.vx+=L.sp*SPA*(L===BW?W.ballOf().s:1)*oilK(z)*h; L.vx=Math.max(-2.6,Math.min(2.6,L.vx)); L.hk=Math.min(1,Math.abs(L.vx)/1.15); } L.ball.rotation.z-=L.sp*h*11; }
  const massOf=L=>Math.abs(L.vz0||0)<BWB[0] ? (L.carry||1)*(L.carry||1) : 1, pinCarry=L=>Math.abs(L.vz0||0)>BWB[1] ? (L.carry||1) : 1;
  function throwLane(L, x, vx, vz){ L.bx=clampX(x); L.vx=Math.max(-1.6,Math.min(1.6,vx)); L.vz=-Math.max(5, Math.min(16, vz)); L.carry=carryOf(L.vz); L.vz0=L.vz; L.band=Math.abs(L.vz)>=BWB[0] && Math.abs(L.vz)<=BWB[1]; L.ph="roll"; L.sp=0; L.spT=0; L.hk=0; L.ball.rotation.z=0; L.t=0; L.hit=false; L.gutter=false; L.ball.position.set(L.bx, BR, .3); L.ball.visible=true; if(L.A) L.A.sw=.55; try{ SFX.noise(1.2, L===BW?.05:.016, 300, .5, 150); }catch(e){} if(SIDE.some(S=>S.on)) sheet(); }
  function throwBall(x, vx, vz){ if(mode!=="bowl" || BW.ph!=="aim") return false; throwLane(BW, x, vx, vz*W.ballOf().v); BW.th={i:BW.rolls.length, x:+BW.bx.toFixed(3), vx:+BW.vx.toFixed(3), vz:+(-BW.vz).toFixed(3)}; BW.rec=[]; arrowM.visible=false; guide.visible=false; AV.sw=.55; say(""); TRL.length=0; if(!fast && (SET.sph|0)<4){ SET.sph=(SET.sph|0)+1; st("hyeng_proto_spset", SET); later(.12, ()=>{ if(BW.ph==="roll") say("지금 손가락을 옆으로 밀면 공이 휘어요"); }); } return true; }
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
          else if(Math.abs(b.x)>LW/2-BR*.4 && b.z>HZ+.4){ L.gutter=true; L.vx=0; b.x=Math.sign(b.x)*(LW/2+.16); b.y=BR-.12; if(me) big("도랑!", "", 1); } }
        if(b.z<LZ+.1){ L.vz=0; L.vx=0; L.ball.visible=false; }
        else if(L.vz>-BMIN){ L.vz=-BMIN; }   /* (v729) 핀에 부딪혀도 공은 앞으로 (전: 느린 공이 거의 멈춰 5초 · 가끔 거꾸로 굴러와 19초 기다림) */
        /* 공 → 핀 */
        if(!L.gutter && L.ball.visible) P.forEach(p=>{ if(!p.g.visible) return; const dx=p.x-b.x, dz=p.z-b.z, d=Math.hypot(dx,dz), rr=BR+PR; if(d<rr && d>0){ const nx=dx/d, nz=dz/d, ov=rr-d; p.x+=nx*ov; p.z+=nz*ov; const vn=(L.vx-p.vx)*nx+(L.vz-p.vz)*nz;
          if(vn>0){ const mb=6*massOf(L)*(me ? (BT.m0+BT.m1*(L.hk||0))*W.ballOf().m : 1), j=1.5*vn/(1/mb+1/1.5); p.vx+=j*nx/1.5; p.vz+=j*nz/1.5; L.vx-=j*nx/mb; L.vz-=j*nz/mb;   /* (v754 P6-0d) 세기가 띠 밖이면 공이 가볍게 = 첫 핀에 더 튕겨 나가 덜 섞임 */ pop(p, j/1.5); if(!L.hit){ L.hit=true; L.vx+=gauss()*.3; crash(L, vn); } hitSnd(L); } } }); }   /* (v754 P6-0d) 첫 핀에서 공이 조금씩 다르게 튐 — 같은 자리·같은 세기가 늘 같은 결과이던 것 */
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
  /* 스페어 도전 — 핀 모양 열 개 · 공 14개 안에 몇 개까지 */
  function chStart(){ CO=false; const v=SET.vs; SET.vs="0"; bowlStart(); SET.vs=v; BW.ch={i:0, n:W.CHB, t:0}; chPins(); W.sheet(); W.head(); say("서 있는 핀만 모두 쓰러뜨려요"); }
  function chPins(){ const S=W.CH[BW.ch.i]; BW.pins.forEach((p,i)=>{ p.up=S.indexOf(i)>=0; p.down=false; }); setPins(BW,false); }
  function chCount(){ const c=BW.ch; BW.pins.forEach(p=>{ if(p.up && p.down) p.up=false; }); const left=BW.pins.filter(p=>p.up).length; c.n--; c.t++; let next=false;
    if(!left){ c.i++; next=true; const w=c.t===1; c.t=0; big(w?"한 번에!":"성공!", c.i<W.CH.length?c.i+"번째 모양 끝":"열 개 다 했어요!", 1.3); W.led(0xc6f135,1.6); fx(w?"한 번에!":"성공!", w?70:36); try{ SFX.clear(); }catch(e){} } else { big(left+"개 남음", "", 1); }
    W.sheet(); if(c.i>=W.CH.length || c.n<=0){ later(fast?.05:1.5, chEnd); return; }
    later(fast?.05:.5, ()=>sweep(BW, false, ()=>{ if(next) chPins(); readyBall(); W.head(); W.sheet(); })); }
  function chEnd(){ const c=BW.ch, r=REC(), best=c.i>(r.ch|0); r.ch=Math.max(r.ch|0,c.i); st("hyeng_proto_spr", r); const coins=c.i>=9?9:c.i>=6?7:c.i>=3?5:3, got=PUI.award(api, {title:c.i+"개 성공", sub:"볼링 스페어 도전", rows:null, coins, again:{go:"bowlC"}}); BW.ph="idle"; W.end({win:c.i>=6||best, title:c.i>=W.CH.length?"모두 성공!":c.i+"개 성공!", sub:best?"내 최고 기록이에요":"최고 기록은 "+(r.ch|0)+"개", got, chips:["남은 공 "+c.n+"개"], again:"다시 도전", go:"bowlC"}); }
  function countPins(L){ const me=L===BW; if(me && BW.ch){ chCount(); return; } let fgot=null;
    if(L.co){ const p=coP(L), ro=(p && p.ro)||[], i=L.rolls.length; if(ro.length<=i){ if(++L.cw<40 && L.on && !L.left){ later(.25, ()=>countPins(L)); return; } } else { L.cw=0; fgot=ro[i]; coMask(L, (p.mk||[])[i]); } }   /* 친구 결과가 올 때까지 (8초) */
    const fr0=rollsInFrame(L.rolls), before=L.pins.filter(p=>p.up).length; L.pins.forEach(p=>{ if(p.up && p.down) p.up=false; }); const after=L.pins.filter(p=>p.up).length, got=fgot!=null?fgot:before-after; L.rolls.push(got);
    if(me){ let ms=0; L.pins.forEach((p,j)=>{ if(p.up) ms|=1<<j; }); (BW.mk||(BW.mk=[])).push(ms); }
    const strike=got===10 && before===10 && fr0.reset,   /* (v734 #34) */ spare=!strike && after===0; L.stk=strike?L.stk+1:0; if(strike||spare) L.hot=performance.now();
    if(me){ const r=REC();
      if(strike){ const k=L.stk, T=k>=3?"터키!":k===2?"더블!":"스트라이크!"; big(T, k>=2?"스트라이크 "+k+"번 연속":"", 1.6); W.led(0xc6f135, 2.2); r.strikes++; st("hyeng_proto_spr", r); try{ SFX.win(); }catch(e){} fx(T, k>=3?120:k===2?95:70); }
      else if(spare){ big("스페어!", "", 1.4); W.led(0xf4f8ff, 1.4); try{ SFX.clear(); }catch(e){} fx("스페어!", 36); }
      else if(got===0){ big("0", "괜찮아요!", 1); AV.sad=1.4; if(MEAV) MEAV.setExpr("wow"); }
      else { big(String(got), got>=7?"좋아요!":"핀 "+got+"개", 1); if(got>=7){ AV.cheer=.8; if(MEAV) MEAV.setExpr("grin"); try{ SFX.tone(660,.12,"triangle",.05); SFX.tone(990,.16,"triangle",.05,0,.09); }catch(e){} } } }
    else botSay(L, strike, spare, got);
    sheet(); if(!me) sidePaint(L, strike?"스트라이크!":spare?"스페어!":null); if(!me && (strike||spare)) later(1.6, ()=>sidePaint(L));
    const fin=bowlDone(L.rolls), nf=fin?null:rollsInFrame(L.rolls);
    const go=()=>{ if(fin){ laneDone(L); return; } later(fast?.05:.3, ()=>sweep(L, nf.reset, ()=>{ if(me){ readyBall(); sheet(); } else readyLane(L); })); };
    if(me && strike && !fast && BW.rec && BW.rec.length>=8){ later(.95, ()=>{ if(!rpStart(go)) go(); }); return; }   /* STRIKE 글자가 사라질 즈음 다시 보기 */
    go(); }
  function laneDone(L){ L.ph="done"; L.ball.visible=false; sheet(); if(L===BW){ BW.camZ=3.4; if(SIDE.some(S=>S.on && S.ph!=="done")) say("친구들이 마지막 프레임을 굴려요"); } checkEnd(); }
  function checkEnd(){ if(endQ || !LANES.every(L=>!L.on || L.ph==="done")) return; endQ=true; later(fast?.05:1.6, ()=>{ say(""); bowlEnd(); }); }
  function botSay(L, strike, spare, got){ if(mode!=="bowl"){ if(strike||spare){ L.A.cheer=1.2; } return; } const A=L.A||{}; let t="";
    if(strike){ t=L.stk>=3?L.nm+" 터키!":L.stk===2?L.nm+" 더블!":L.nm+" 스트라이크!"; A.cheer=1.4; if(L.P) L.P.setExpr("grin"); }
    else if(spare){ t=L.nm+" 스페어!"; A.cheer=1; }
    else if(got===0 && !L.co && Math.random()<.6){ t=L.nm+" 앗, 0개"; A.sad=1.2; if(L.P) L.P.setExpr("wow"); }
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
  function fx(t, n){ confetti(0,.8,HZ-.6,LOW?Math.round(n/2):n); AV.cheer=1.6; if(MEAV) MEAV.setExpr("grin"); W.scr(BW, t); later(fast?.05:1.6, ()=>W.scr(BW)); }
  function bowlEnd(){ const s=bowlScore(BW.rolls).total, r=REC(), best=s>r.bw; r.bw=Math.max(r.bw,s); const coins=s>=100?9:s>=70?7:s>=40?5:3, sk=bowlScore(BW.rolls).marks.reduce((n,m)=>n+m.filter(x=>x==="X").length,0);
    const act=LANES.filter(L=>L.on), vs=act.length>1, tot=act.map(L=>[L, bowlScore(L.rolls).total]).sort((a,b)=>b[1]-a[1]), rank=1+tot.filter(x=>x[1]>s).length;
    if(vs && rank===1) r.vw=(r.vw|0)+1; st("hyeng_proto_spr", r);
    const got=PUI.award(api, {title:s+"점", sub:"볼링", rows:null, coins, again:{go:"bowl"}, upd:(b,t)=>{ b.bw=Math.max(b.bw|0,s); }}), left=MG.payLeft("bowl");
    W.end({win:!vs || rank===1, title:vs?(rank===1?"1등!":rank+"등"):s+"점!", sub:best?"내 최고 기록이에요":"최고 기록은 "+r.bw+"점", got, list:vs?tot.map(([L,q])=>[L===BW?(api.nick||"나"):L.nm, L===BW?api.av:(L.fav||L.bv.av), L===BW?"#2ad4ff":L.bv.col, q, L===BW]):null, chips:["스트라이크 "+sk+"번"].concat(vs?[]:[SET.bump?"범퍼 켬":"범퍼 없이"]), go:"bowl"}); if(vs && rank===1) try{ confetti(0,1.4,-3,LOW?40:100); }catch(e){} }
  /* ══ 👫 친구랑 (v731) — 방(MG.room) · 셋까지 · 내 레인은 내 기기가 굴리고, 옆 레인 = 친구가 보낸 「던진 값」을 그대로 굴려 보여 줌 · 핀은 친구가 보낸 결과(남은 핀)로 맞춤 ══ */
  let RM=null, CO=false, COL=[];
  function coRoom(){ mode="bowl"; CO=false; COL=[]; PUI.menuHide(U); W.off(); SC.style.display="none"; BTN.style.display="none"; say(""); BOWL.visible=true; DART.visible=false; BW.ph="idle"; BW.rolls=[]; BW.mk=[]; BW.th=null;   /* (v777) 지난 판 점수가 새 방으로 나가서, 친구 화면이 그것을 새 판으로 다시 굴리던 것 */ arrowM.visible=false; ball.position.set(0,BR,.3); ball.visible=true; camP=null;
    SIDE.forEach(L=>{ L.on=false; L.ph="idle"; L.ball.visible=false; if(L.P) L.P.g.visible=false; if(L.tag) L.tag.visible=false; sidePaint(L); });
    if(RM){ try{ RM.dispose(); }catch(e){} RM=null; }
    RM=MG.room(api, {pre:"mgb", title:"볼링 같이 하기", ic:"🎳", max:3, fill:false, wait:6000, send:.25, poll:.3, back:()=>{ coQuit(); bowlLobby(); }});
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
    if(mode==="bowl" && BW.ph==="aim"){ if(dy>40){ const sp=dy/dt*1000/innerHeight; if(throwBall(BW.bx, dx/Math.max(dy,1)*3.2, 6+sp*7)) say(BW.band ? "딱 좋은 세기!" : Math.abs(BW.vz)<BWB[0] ? "조금 더 세게!" : "조금 살살!"); }
      else { const p=lanePt(e); if(p && p.z<-2){ const dist=-p.z; throwBall(BW.bx, (p.x-BW.bx)/dist*8+gauss()*.12, 8); } } }   /* (v754 P6-0d) 레인을 톡 = 그 자리로 곧장 가서 포켓을 톡 하면 90% 스트라이크이던 것 → 손이 조금 흔들림 · 세기는 밀어야 고를 수 있음 */
    if(mode==="dart") dartUp(e); pd=null; guide.visible=false; });

  /* ══ 🎯 다트 ══ (v777 두 번째) 사용자: 「어느 것 하나 변한 거 없고 너무 쉽기만 하고 그래픽은 아쉽고」
     ① 조준 원 = 다트가 꽂히는 범위 그대로: 손가락이 움직이면 커지고 · 가만히 버티면 작아지고 · 1.9초 넘게 끌면 다시 떨림 · 「맞히면 끝」이면 심장처럼 두근
     ② 세기: 떼기 직전 80ms 위로 튕긴 빠르기 ÷ P0 = p · 띠 밖이면 위아래로 빗나감 (띠 밖 오차 × .55 · 띠 안도 × .12) · 옆으로 비껴 튕기면 옆으로
     ③ 대회 다섯 판 — 둘째 판부터는 진짜 규칙대로 「더블 칸(또는 한가운데)으로 끝내기」 · 상대도 같은 규칙
     ④ 크리켓: 15~20 · 한가운데를 세 번씩 맞혀 차지 → 차지한 칸은 상대가 막기 전까지 점수 · 열 라운드
     점수판 · 판 크기 · 301 셈은 진짜 다트 그대로 (사용자: 「고유성을 깨면 안 된다」) */
  const DT={n:0, darts:[], sum:0, rnd:[], aimX:0, aimY:0, hold:false, fly:null, wob:0, ht:0, ph:[0,0,0,0,0,0], v301:false, left:301, t0:301, rb:[], max:9, pw:null, shk:0, last:null, vs:0, turn:0, b:null, zm:null, slow:0, sp:.26, mv:0, dbl:0, cr:null, th:0};
  const KIDS=(()=>{ try{ return !!(window.HYCHAT && HYCHAT.kinder && HYCHAT.kinder()); }catch(e){ return false; } })();
  const DN=9, P0=1.6, KP=KIDS?.9:1.6, KI=KIDS?.4:.9, KS=.48, BAND=[.08,.055,.045], AMP=[.14,.19,.21], SP={max:.42, min:.095, kid:.06, idle:.36};   /* (12-30) 사용자 「거의 맞는 수준급이네」: 눈으로 보고 따라가는 자동 선수로 잼 — 노린 숫자에 맞는 비율 처음 45 → 27% · 보통 55 → 46% · 잘함 65 → 61%, 트리플 20 은 반으로, 세 발 평균 33 · 43 · 50점. KS = 세기를 크게 틀려도 판 밖으로 나가는 건 보통 솜씨 열두 발에 한 발쯤. 원은 천천히 크게 흔들리고(따라가면 보답), 세기 · 방향이 어긋나면 크게 빗나감 */
  const GOALS=[{t:"트리플 20", b:30, ok:q=>q.k==="t" && q.n===20}, {t:"더블 아무거나", b:20, ok:q=>q.k==="d"}, {t:"정확히 7", b:15, ok:q=>q.k==="s" && q.n===7}];
  const CRN=[20,19,18,17,16,15,25], CRR=10;
  /* 🎯 지금 노리면 좋은 칸 — 남은 점수 → [n, k] · dbl = 더블로 끝내기 */
  function sug(left, dn, dbl){ if(left===50) return {k:"bull"}; if(dbl){ if(left<=40 && left%2===0) return {k:"d", n:left/2}; if(left<40){ for(const w of [32,40,16,24,8,20,12,4,2,36,28]) if(left-w>=1 && left-w<=20) return {k:"s", n:left-w}; return {k:"s", n:1}; } for(const w of [32,40,16,24,36,20,8,28,12,4]) if(left-w>=1 && left-w<=20) return {k:"s", n:left-w}; if(left<=98) for(let n=20;n>=11;n--){ const r=left-3*n; if(r>=2 && r<=40 && r%2===0) return {k:"t", n}; } return {k:"t", n:20}; }
    if(left===25) return {k:"b25"}; if(left<=20) return {k:"s", n:left}; if(left<=40 && left%2===0) return {k:"d", n:left/2}; if(left<=60 && left%3===0) return {k:"t", n:left/3}; if(left<60){ const n=Math.max(1, Math.min(20, left-40)); return {k:"s", n:left-n<=40 && (left-n)%2===0 ? n : Math.max(1, Math.min(20, n+1))}; } return {k:"t", n:20}; }
  const sugT=g=>!g?"":g.k==="bull"?"한가운데 50":g.k==="b25"?"초록 가운데 25":g.k==="t"?"트리플 "+g.n:g.k==="d"?"더블 "+g.n:g.n+"번 칸";
  const RG={t:[.582,.629], d:[.953,1], s:[.629,.953], bull:[0,.037], b25:[.037,.094]};
  function sugXY(g){ if(!g || g.k==="bull") return [0,0]; if(g.k==="b25") return [0,.066]; const i=SEG.indexOf(g.n), a=i*Math.PI/10, q=(RG[g.k][0]+RG[g.k][1])/2; return [Math.sin(a)*q, Math.cos(a)*q]; }
  /* 크리켓에서 노릴 칸 — 내가 아직 못 차지한 큰 칸 · 점수가 뒤지면 내가 차지하고 상대가 못 막은 칸 */
  function crSug(who){ const C=DT.cr, m=C.m[who], o=C.m[1-who], open=CRN.filter(n=>m[n]>=3 && o[n]<3), todo=CRN.filter(n=>m[n]<3), n=(C.p[who]<C.p[1-who]-15 || !todo.length) && open.length ? open[0] : todo[0]; return n==null ? null : n===25 ? {k:"bull"} : {k:"t", n}; }
  const dN=()=>DT.turn ? DT.b.n : DT.n;   /* 지금 던질 사람이 던진 수 — 내 수로만 재면 마지막 라운드에서 상대가 못 던져 경기가 멈춤 */
  const goalOf=who=>DT.cr ? crSug(who) : DT.v301 ? sug(who?DT.b.left:DT.left, 0, DT.dbl) : null;
  const finOf=who=>{ if(!DT.v301) return false; const l=who?DT.b.left:DT.left, g=goalOf(who); return !!g && (g.k==="bull"?50:g.k==="b25"?25:({s:1,d:2,t:3})[g.k]*g.n)===l; };
  const glowM=new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.5, depthWrite:false}); disp.push(glowM); const glow=new THREE.Mesh(new THREE.BufferGeometry(), glowM); glow.position.set(0,DB.y,DB.z+.012); glow.visible=false; glow.renderOrder=2; DART.add(glow);
  function glowSet(g){ const key=g?g.k+(g.n||0):""; if(glow._k===key) return; glow._k=key; glow.geometry.dispose(); if(!g){ glow.visible=false; glow.geometry=new THREE.BufferGeometry(); return; } const [r0,r1]=RG[g.k]; if(g.n){ const i=SEG.indexOf(g.n), a=Math.PI/2-i*Math.PI/10; glow.geometry=new THREE.RingGeometry(r0*DB.R,r1*DB.R,10,1,a-Math.PI/20,Math.PI/10); } else glow.geometry=new THREE.RingGeometry(Math.max(.0001,r0*DB.R),r1*DB.R,28,1); glow.visible=true; }
  function glowPaint(){ if(mode!=="dart" || !DT.on || DT.over || (!DT.cr && dN()>=DT.max) || (DT.v301 && DT.left<=0)){ glowSet(null); return; } if(DT.cr || DT.v301){ glowSet(goalOf(DT.turn)); return; } const q=rndOf(); glowSet(q===0?{k:"t",n:20}:q===2?{k:"s",n:7}:null); }
  let wgc=null; function wingSet(c){ const k=c!=null?c:DT.turn&&DT.foe?DT.foe.bc:A.wing().c; if(k===wgc) return; wgc=k; handD.children.slice().forEach(o=>handD.remove(o)); dartMesh(k).children.slice().forEach(o=>handD.add(o)); }
  const rndOf=()=>DT.v301||DT.cr?1:Math.min(2, Math.floor(DT.n/3)), bandOf=(r, kid)=>BAND[r]*((kid==null?KIDS:kid)?2:1), ampOf=(r, kid)=>AMP[r]*((kid==null?KIDS:kid)?.5:1);
  function newPh(){ DT.ph=DT.ph.map(()=>Math.random()*Math.PI*2); }
  /* 손 떨림 — t = 흐르는 시간(모양) · h = 꾹 누른 시간(1.4초 넘으면 커짐) */
  function wobAt(t, h, ph, A){ const g=h>1.4 ? Math.min(2.4, 1+.9*(h-1.4)) : 1, a=A*g, P=ph||DT.ph;
    return [a*(Math.sin(t*1.3+P[0])*.9+Math.sin(t*2.9+P[1])*.3+Math.sin(t*5.3+P[2])*.1), a*(Math.sin(t*1.1+P[3])*.9+Math.sin(t*3.3+P[4])*.3+Math.sin(t*4.7+P[5])*.1)]; }
  function wob(){ return wobAt(DT.wob, DT.hold?DT.ht:0, DT.ph, ampOf(rndOf())); }
  /* 조준 원 반지름(판 = 1) — h = 버틴 시간 · mv = 손가락이 움직인 만큼 · fin = 마지막 한 발 */
  function spGoal(h, mv, fin, kid){ return Math.min(SP.max, ((kid==null?KIDS:kid)?SP.kid:SP.min)+Math.min(.26, Math.max(0,mv-.05)*1.3)+Math.max(0,h-1.9)*.09+(fin?.015*Math.sin(h*6.5):0)); }
  const spStep=(r, goal, dt)=>r+(goal-r)*(1-Math.exp(-dt*(goal>r?13:1.7)));
  /* 원 안 어디 — 가운데 쪽에 더 많이 */
  const inRing=r=>{ const a=Math.random()*Math.PI*2, q=r*Math.pow(Math.random(),.62); return [Math.cos(a)*q, Math.sin(a)*q]; };
  /* 세기 오차 → 위아래 (센 것 = +y 위로) */
  function powDy(p, r, kid){ const e=p-1, b=bandOf(r, kid); let dy=e*KI; if(Math.abs(e)>b) dy+=(e-Math.sign(e)*b)*KP; return KS*Math.tanh(dy/KS); }
  /* 시험·봇용: 떨어질 자리 계산만 (o = {ax, ay, hold, t, pow, kid, ph, sp}) */
  function land(o){ const r=o.r!=null?o.r:rndOf(), h=o.hold||0, w=wobAt(o.t!=null?o.t:h, h, o.ph||null, ampOf(r, o.kid)); let s=o.sp; if(s==null){ s=SP.idle; for(let t=0;t<h;t+=.05) s=spStep(s, spGoal(t,0,o.fin,o.kid), .05); } const n=o.noise===0?[0,0]:inRing(s);
    const x=(o.ax||0)+w[0]+n[0], y=(o.ay||0)+w[1]+n[1]+powDy(o.pow!=null?o.pow:1, r, o.kid); return {x, y, sp:s, sc:scoreAt(x, y)}; }
  const DAV=[null,null], DPA=[{sw:0,cheer:0,sad:0,t:0,th:-1},{sw:0,cheer:0,sad:0,t:2,th:-1}];
  function dAvs(){ const put=(i,av)=>{ const key=JSON.stringify(av||{}); if(DAV[i] && DAV[i].k===key) return; if(DAV[i]){ try{ DART.remove(DAV[i].P.g); avFree(DAV[i].P); }catch(e){} DAV[i]=null; } try{ const P=buildAvatar(av||{}); P.g.rotation.y=Math.PI; DART.add(P.g); DAV[i]={k:key, P}; }catch(e){} };
    put(0, api.av); if(DT.foe) put(1, DT.foe.av); }
  /* 던지는 팔: 귀 옆으로 당겼다가 앞으로 (0~.36 당김 · .5 놓음 · .75 끝) */
  function dArm(P, a){ const t=a.th; if(t<0) return; const E=(x,p,q)=>{ const k=Math.max(0,Math.min(1,(x-p)/(q-p))); return k*k*(3-2*k); }; const r=t<.36 ? -2.45*E(t,0,.3) : t<.5 ? -2.45+1.1*E(t,.38,.5) : -1.35+1.2*E(t,.62,.95); P.armR.rotation.set(r,0,-.1); P.body.rotation.x=t<.36?-.06*E(t,0,.3):.1*(1-E(t,.6,.95)); }
  function dAvStep(dt){ DAV.forEach((D,i)=>{ if(!D) return; const P=D.P, a=DPA[i], q=A.place(i); P.g.visible=!!q; if(!q) return; avOne(P, a, 0, false, dt); if(a.th>=0){ a.th+=dt; dArm(P, a); if(a.th>1){ a.th=-1; P.body.rotation.x=0; } } const y=P.g.position.y; P.g.position.set(q[0], y*q[4], q[1]); P.g.rotation.y=q[2]; P.g.scale.setScalar(q[4]); }); }
  /* o = {start, foe, cup, duo, dbl, cr} */
  function dartStart(v301, o){ o=o||{}; mode="dart"; DT.on=1; R.classList.add("dtOn"); BOWL.visible=false; DART.visible=true; SC.style.display="none"; BTN.style.display="none"; DT.darts.forEach(d=>DART.remove(d.m)); if(DT.fly){ try{ DART.remove(DT.fly.m); }catch(e){} }
    const F=o.foe||null, S0=o.start||301, mk=()=>{ const m={}; CRN.forEach(n=>m[n]=0); return m; }; Object.assign(DT,{foe:F, cup:o.cup!=null?o.cup:null, duo:!!o.duo, start:S0, dbl:o.dbl?1:0, cr:o.cr?{m:[mk(),mk()], p:[0,0]}:null, clr:0, n:0, darts:[], sum:0, rnd:[], rb:[], aimX:0, aimY:-.2, fly:null, hold:false, ht:0, sp:SP.idle, mv:0, th:0, v301:!!v301, left:S0, t0:S0, max:o.cr?CRR*3:v301?(F?36:45):DN, pw:null, last:null, vs:F ? 1 : 0, turn:0, b:{left:S0, t0:S0, n:0, rnd:[]}, zm:null, slow:0, over:0}); newPh(); wingSet(); try{ dAvs(); }catch(e){}
    AIM.style.display="block"; dsheet(); goalPaint(); pwPaint(); say(DT.cr ? "15부터 20, 한가운데를 세 번씩 맞혀 차지해요" : v301 ? (DT.dbl ? "마지막은 꼭 더블 칸으로 끝내요" : DT.vs ? "먼저 정확히 0점을 만들면 이겨요" : S0+"점을 정확히 0점으로 만들어요") : "흔들리는 원이 노린 칸에 올 때 위로 쓱 튕겨요"); }
  function dsheet(){ glowPaint(); if(A) A.sheet(); }
  function goalPaint(){ if(A) A.head(); }
  /* 오른쪽 세기 띠 — 초록 칸 = 이번 라운드 띠 (p 0.4~1.6 을 세로로) · 던진 뒤 1.4초 동안 내 세기 표시 */
  function pwPaint(){ const el=R.querySelector(".spPw"); if(!el) return; if(mode!=="dart" || !DT.on || (!DT.cr && dN()>=DT.max) || (DT.turn && !DT.duo) || DT.over){ el.style.display="none"; return; } el.style.display="";
    const b=bandOf(rndOf()), Y=p=>Math.max(0, Math.min(100, (1.6-p)/1.2*100)); const z=el.querySelector("i"), m=el.querySelector("b");
    z.style.top=Y(1+b)+"%"; z.style.height=(Y(1-b)-Y(1+b))+"%"; if(DT.pw){ m.style.display=""; m.style.top=Y(DT.pw.p)+"%"; m.className=DT.pw.ok?"ok":""; } else m.style.display="none"; }
  const toBoard=(px,py)=>{ /* 화면 → 판 (반지름 1 = 판 끝) */ const v=new THREE.Vector3(0,DB.y,DB.z).project(cam), e=new THREE.Vector3(DB.R,DB.y,DB.z).project(cam), W=innerWidth, H=innerHeight; const cx=(v.x+1)/2*W, cy=(1-v.y)/2*H, rr=((e.x+1)/2*W)-cx; return [(px-cx)/rr, -(py-cy)/rr, cx, cy, rr]; };
  const toScr=(bx,by)=>{ const v=new THREE.Vector3(bx*DB.R,DB.y+by*DB.R,DB.z).project(cam); return [(v.x+1)/2*innerWidth, (1-v.y)/2*innerHeight]; };
  const myTurn=()=>DT.on && !DT.fly && !DT.clr && !DT.over && (!DT.turn || DT.duo) && (DT.cr || dN()<DT.max);
  function dartDown(e){ if(!myTurn()) return; DT.hold=true; DT.ht=0; DT.mv=.1; const b=toBoard(e.clientX, e.clientY-70); DT.aimX=b[0]; DT.aimY=b[1]; }
  function dartMove(e){ if(!DT.hold) return; const b=toBoard(e.clientX, e.clientY-70), x=Math.max(-1.4,Math.min(1.4,b[0])), y=Math.max(-1.4,Math.min(1.4,b[1])); DT.mv=Math.min(.4, DT.mv+Math.hypot(x-DT.aimX,y-DT.aimY)*.55); DT.aimX=x; DT.aimY=y; DT.hist=DT.hist||[]; DT.hist.push([performance.now(),x,y,DT.sp]); if(DT.hist.length>40) DT.hist.shift(); }
  /* 떼기 = 마지막 80ms 위로 튕긴 빠르기(옛 아이패드는 pointermove 간격이 들쭉날쭉 → 80ms 안 점들의 처음·끝으로 평균) */
  function flickPow(){ const L=trail, now=performance.now(); if(L.length<2) return 0; const b=L[L.length-1]; if(now-b.t>250) return 0;   /* 멈췄다가 떼면 = 튕기지 않음 */
    const pts=L.filter(q=>b.t-q.t<=80), a=pts.length>=2 ? pts[0] : L[L.length-2]; if(!a || a===b) return 0; const dt=Math.max(16, b.t-a.t); return (a.y-b.y)/dt*1000/(innerHeight||800); }
  function dartUp(e){ if(!DT.hold) return; const lt=trail[trail.length-1]; if(e && e.clientY!=null && lt && Math.abs(lt.y-e.clientY)>1) trail.push({x:e.clientX, y:e.clientY, t:performance.now()}); const v=flickPow(), weak=v<.25, p=weak ? .5 : v/P0;
    /* 튕기는 움직임 때문에 조준점과 원이 끌려가지 않게 — 튕기기 직전(0.11초 전)의 자리와 원 크기로 던짐 */
    const H=DT.hist||[], t0=performance.now()-110; if(!weak && H.length){ let k=null; for(let i=H.length-1;i>=0;i--) if(H[i][0]<=t0){ k=H[i]; break; } k=k||H[0]; DT.aimX=k[1]; DT.aimY=k[2]; DT.sp=Math.min(DT.sp, k[3]); } DT.hist=[]; throwP(p, weak, weak ? 0 : flickSide()); }
  /* 옆으로 비껴 튕긴 만큼 옆으로 (위로 간 만큼에 견준 기울기 · 곧게 튕기면 0) */
  function flickSide(){ const L=trail; if(L.length<2) return 0; const b=L[L.length-1], pts=L.filter(q=>b.t-q.t<=110), a=pts.length>=2 ? pts[0] : L[L.length-2]; if(!a || a===b) return 0; const dy=Math.max(12, a.y-b.y), k=(b.x-a.x)/dy, z=.08, d=Math.abs(k)<z ? 0 : k-Math.sign(k)*z; return Math.max(-.6, Math.min(.6, d*(KIDS?.55:.8))); }   /* 엄지로 튕기면 원래 10~15도 휘므로 너무 세게 벌주지 않음 */
  function throwP(p, weak, sd){ sd=sd||0; const r=rndOf(), w=wob(), dy=powDy(p, r), n=inRing(DT.sp), ax=DT.aimX+w[0], ay=DT.aimY+w[1]; DT.hold=false; DT.pw={p, ok:Math.abs(p-1)<=bandOf(r), t:1.4}; pwPaint();
    if(weak) say("위로 쓱 튕기며 떼야 멀리 날아가요"); else if(Math.abs(sd)>.08) say(sd>0?"오른쪽으로 비껴 튕겼어요":"왼쪽으로 비껴 튕겼어요"); else if(p>1+bandOf(r)) say("너무 세서 위로 떴어요"); else if(p<1-bandOf(r)) say("약해서 아래로 떨어졌어요");
    A.ghost(ax, ay, DT.sp); dart(ax+n[0]+sd, ay+n[1]+dy); }
  /* 시험 손잡이: flick({ax, ay, hold, pow}) = 그 자리·세기로 진짜 던짐 */
  function flick(o){ if(mode!=="dart" || !myTurn()) return null; DT.aimX=o.ax||0; DT.aimY=o.ay||0; const p=o.pow!=null?o.pow:1, L=land({ax:DT.aimX, ay:DT.aimY, hold:o.hold||0, t:DT.wob, pow:p, fin:finOf(DT.turn)}); DT.hold=false; DT.sp=L.sp; DT.pw={p, ok:Math.abs(p-1)<=bandOf(rndOf()), t:1.4}; pwPaint(); return dart(L.x, L.y); }
  function scoreAt(x,y){ const r=Math.hypot(x,y); if(r<=.037) return {s:50, t:"BULL'S-EYE!", w:"fifty", k:"bull"}; if(r<=.094) return {s:25, t:"BULL!", w:"twenty-five", k:"bull"}; if(r>1) return {s:0, t:"MISS", w:"", k:"miss"};
    let a=Math.atan2(x,y); if(a<0) a+=Math.PI*2; const i=Math.round(a/(Math.PI/10))%20, n=SEG[i];
    if(r>=.582 && r<=.629) return {s:n*3, t:"TRIPLE "+NUMW[n].toUpperCase()+"!", w:"triple "+NUMW[n], k:"t", n}; if(r>=.953) return {s:n*2, t:"DOUBLE "+NUMW[n].toUpperCase()+"!", w:"double "+NUMW[n], k:"d", n}; return {s:n, t:NUMW[n].toUpperCase()+"!", w:NUMW[n], k:"s", n}; }
  /* bot: 1 = 상대가 던짐 · 2 = 둘이서 할 때 친구 손 */
  function dart(x, y, bot){ if(!bot && DT.duo && DT.turn) bot=2; if(mode!=="dart" || !DT.on || DT.over || DT.fly || (bot!==1 && DT.clr) || (!bot && DT.turn) || (!DT.cr && dN()>=DT.max)) return null; const m=dartMesh(bot ? DT.foe.bc : A.wing().c); let from=null; if(bot===1){ const P=DAV[1] && DAV[1].P; from=P && P.g.visible ? P.g.position.clone().add(new THREE.Vector3(-.16,1.12*P.g.scale.x,-.3)) : new THREE.Vector3(.3,1.2,-2.8); } else { hand.updateMatrixWorld(true); from=hand.localToWorld(new THREE.Vector3(0,0,0)); DT.th=.34; } m.position.copy(from); DART.add(m); A.trail(m, bot ? DT.foe.bc : A.wing().c);
    /* 꽂힌 다트를 정통으로 맞히면 옆으로 튕김 */
    let hitD=null; DT.darts.forEach(d=>{ if(Math.hypot(d.x-x,d.y-y)<.022) hitD=d; }); if(hitD){ const a=Math.atan2(y-hitD.y,x-hitD.x)||Math.random()*6.28; x=hitD.x+Math.cos(a)*.055; y=hitD.y+Math.sin(a)*.055; hitD.q=.6; }
    const to=new THREE.Vector3(x*DB.R, DB.y+y*DB.R, DB.z+DTL), sc=scoreAt(x,y), who=bot?1:0, left=who?DT.b.left:DT.left, hot=!fast && !RDM && (sc.k==="bull" || sc.k==="t" || (DT.v301 && sc.s===left && sc.s>0 && (!DT.dbl || sc.k==="d" || sc.s===50)) || (DT.v301 && finOf(who) && Math.hypot(x-sugXY(goalOf(who))[0],y-sugXY(goalOf(who))[1])<.12)); DT.fly={m, from, to, t:0, x, y, bot:who, hot, tw:Math.random()*6}; try{ SFX.noise(.18,.05,1800,.6,900); }catch(e){} return sc; }
  /* 상대 차례 — 3개 (노리는 칸 + 실력만큼 흔들림) · 둘이서 = 옆 친구가 같은 패드로 던짐 */
  function turnTo(k){ DT.turn=k; DT.clr=k && !DT.duo ? 1 : 0; if(k) DT.b.t0=DT.b.left; else DT.t0=DT.left; DT.sp=SP.idle; newPh(); wingSet(); dsheet(); goalPaint(); pwPaint(); }
  function botTurn(){ turnTo(1); if(DT.duo){ say("친구 차례예요. 패드를 넘겨 주세요"); return; } say(DT.foe.nm+" 차례예요"); later(fast?.03:.75, botThrow); }
  function botThrow(){ if(gone || mode!=="dart" || DT.turn!==1 || DT.over) return; const s0=DT.foe.sg||.15, sg=s0*(finOf(1)?1.12:1), g=goalOf(1), p=sugXY(g); DPA[1].th=0; later(fast?.02:.46, ()=>{ if(gone || mode!=="dart" || DT.turn!==1 || DT.over) return; dart(p[0]+gauss()*sg*.8, p[1]+gauss()*sg*.8, 1); }); }
  const sum3=(L,n)=>L.slice(Math.floor((n-1)/3)*3, n).reduce((s,q)=>s+(q.bust?0:q.s|0),0);
  function backDarts(fn, t){ const old=DT.darts.slice(); later(fast?.05:t, ()=>{ if(gone || mode!=="dart") return; old.forEach(d=>DART.remove(d.m)); DT.darts=DT.darts.filter(d=>old.indexOf(d)<0); DT.zm=null; fn(); }); }
  /* 한 발 셈 — who: 0 나 · 1 상대. 돌려줌: {sc, end(차례 끝), over} */
  function tally(who, sc){ const b=who?DT.b:DT, L=b.rnd; b.n++; if(DT.cr){ const C=DT.cr, n=sc.k==="bull"?25:sc.n, v=n===25?(sc.s===50?2:1):(n>=15?({s:1,d:2,t:3})[sc.k]|0:0), m=C.m[who], o=C.m[1-who]; let mk=0, pt=0; if(sc.s && v && m[n]!=null){ const need=Math.max(0,3-m[n]), add=Math.min(need,v), ov=v-add; m[n]+=add; mk=add; if(ov && o[n]<3){ pt=ov*n; C.p[who]+=pt; mk+=ov; } if(add && m[n]===3) sc=Object.assign({},sc,{got:n}); } sc=Object.assign({},sc,{mk, pt}); L.push(sc);
      const all=CRN.every(q=>m[q]>=3); return {sc, end:b.n%3===0, over:all && C.p[who]>=C.p[1-who] ? 1 : 0}; }
    const nx=b.left-sc.s, okEnd=!DT.dbl || sc.k==="d" || sc.s===50; if(nx<0 || (nx===0 && !okEnd) || (DT.dbl && nx===1)){ sc=Object.assign({},sc,{bust:1, why:nx===0||nx===1?"dbl":""}); b.left=b.t0; L.push(sc); while(b.n%3){ b.n++; L.push({s:0,k:"skip",bust:1}); } return {sc, end:true, over:0}; }
    b.left=nx; L.push(sc); return {sc, end:b.n%3===0, over:nx===0?1:0}; }
  const crTot=w=>CRN.reduce((s,n)=>s+DT.cr.m[w][n],0);
  function dartLand(){ const f=DT.fly; DT.fly=null; let sc=scoreAt(f.x,f.y); const who=f.bot; DT.darts.push({m:f.m, x:f.x, y:f.y, q:.45}); if(!RDM && !fast) DT.shk=.13; try{ SFX.noise(.05,.14,900,.8,300); SFX.tone(sc.s?160:90,.09,"sine",.09); if(sc.k==="t"||sc.k==="d"||sc.k==="bull") [880,1175,1568].forEach((h,i)=>SFX.tone(h,.09,"triangle",.045,0,.05+i*.06)); }catch(e){}
    if((sc.k==="t" || sc.k==="bull") && !fast){ try{ confetti(f.to.x, f.to.y, f.to.z+.2, LOW?10:18); }catch(e){} }
    if(!who && sc.k==="bull"){ const r=REC(); r.bulls++; st("hyeng_proto_spr", r); }
    if(DT.v301 || DT.cr){ const T=tally(who, sc); sc=T.sc; DPA[who][sc.bust||!sc.s?"sad":"cheer"]=sc.bust?1.3:sc.k==="t"||sc.k==="bull"?1.1:0; if(sc.bust) say(sc.why==="dbl" ? "마지막은 더블 칸이어야 해요. 이번 차례는 무효" : "점수가 넘쳐서 이번 차례는 무효예요"); else if(!DT.vs && sc.w && sc.k!=="miss") sayW(sc.w);
      A.pop(sc, f.x, f.y); A.hit(sc, f.x, f.y); dsheet(); goalPaint();
      let over=T.over ? who+1 : 0; if(!over && DT.cr && who===1 && DT.b.n>=CRR*3){ const C=DT.cr; over=C.p[0]>C.p[1]||(C.p[0]===C.p[1] && crTot(0)>=crTot(1))?1:2; } if(!over && !DT.cr && !who && DT.n>=DT.max && !DT.vs) over=2; if(!over && !DT.cr && DT.vs && who===1 && DT.b.n>=DT.max) over=DT.left<=DT.b.left?1:2;
      if(over){ DT.over=over; DT.clr=1; dsheet(); goalPaint(); pwPaint(); if(over===1){ DPA[0].cheer=9; DPA[1].sad=2; } else { DPA[1].cheer=9; DPA[0].sad=2; } A.cheer(2.2); if(over===1 && !fast) try{ confetti(0, DB.y+.6, DB.z+.5, LOW?40:90); }catch(e){} later(fast?.05:1.7, dartEnd); return; }
      if(!T.end){ if(who && !DT.duo) later(fast?.03:.55, botThrow); return; }
      DT.clr=1; if(!sc.bust){ if(DT.cr) A.callM((who?DT.b:DT).rnd.slice(-3).reduce((s,q)=>s+(q.mk|0),0), who?DT.foe.nm:""); else A.call(sum3(who?DT.b.rnd:DT.rnd, who?DT.b.n:DT.n), who?DT.foe.nm:""); }
      if(!who) DT.t0=DT.left; if(!who && DT.vs) backDarts(botTurn, 1.35); else backDarts(()=>{ turnTo(0); say(DT.vs && DT.v301 && DT.n===DT.max-3 ? "마지막 라운드! 남은 점수가 적은 쪽이 이겨요" : DT.duo?"내 차례예요. 패드를 넘겨 주세요":DT.vs?"내 차례!":""); }, 1.35); return; }
    /* 9개 던지기 */
    DT.n++; if(sc.k==="t"||sc.k==="bull") DPA[0].cheer=1.1; else if(!sc.s) DPA[0].sad=1; DT.rnd.push(sc); DT.sum+=sc.s; if(sc.w && sc.k!=="miss") sayW(sc.w); A.pop(sc, f.x, f.y); A.hit(sc, f.x, f.y);
    const r=Math.floor((DT.n-1)/3), x=DT.rnd.slice(r*3, r*3+3), G=GOALS[r];
    if(G && G.ok(sc) && x.filter(q=>G.ok(q)).length===1){ DT.rb[r]=(DT.rb[r]|0)+G.b; DT.sum+=G.b; say("목표 성공! 보너스 "+G.b+"점"); try{ SFX.tone(1568,.12,"triangle",.05,0,.05); }catch(e){} }
    if(DT.n%3===0 && x.length===3 && x.every(q=>q.k==="t" || q.k==="bull")){ DT.rb[r]=(DT.rb[r]|0)+25; DT.sum+=25; say("완벽한 라운드! 보너스 25점"); }
    dsheet(); goalPaint(); if(DT.n%3===0) A.call(sum3(DT.rnd, DT.n)); if(DT.n>=DN){ DT.over=1; later(fast?.05:1.6, dartEnd); return; } if(DT.n%3===0){ DT.clr=1; backDarts(()=>{ DT.clr=0; newPh(); dsheet(); goalPaint(); pwPaint(); say(Math.floor(DT.n/3)+1+"라운드!"); }, 1.4); } }
  function dartEnd(){ if(gone || mode!=="dart") return; const r=REC(); AIM.style.display="none"; pwPaint(); glowSet(null); say(""); DT.darts.forEach(d=>DART.remove(d.m)); DT.darts=[]; DT.zm=null; const L=DT.rnd, top=L.length?Math.max(...L.map(q=>q.bust?0:q.s|0)):0, bull=L.filter(q=>q.k==="bull" && !q.bust).length;
    if(DT.v301 || DT.cr){ const z0=DT.v301 && DT.left===0, win=DT.over===1, nd=DT.n, best=z0 && !DT.vs && DT.start===301 && (!r.d301 || nd<r.d301); if(best) r.d301=nd; st("hyeng_proto_spr", r);
      const coins=DT.duo ? 3 : win ? (DT.cup!=null ? [5,6,7,8,9][DT.cup] : DT.cr ? 8 : nd<=18?9:nd<=27?7:5) : 3;
      const got=PUI.award(api, {title:DT.cup!=null?A.CUPR[DT.cup].nm+(win?" 이김":" 도전"):DT.cr?"크리켓 "+(win?"이김":"짐"):win?DT.start+" 끝! "+nd+"개":DT.start+" · 남은 "+DT.left, sub:DT.cup!=null?"다트 대회":DT.duo?"다트 둘이서":DT.cr?"다트 크리켓":"다트 301", rows:null, coins, again:{go:"d301"}, upd:(b,t)=>{ if(best) b.d301=b.d301 ? Math.min(b.d301, nd) : nd; }});
      A.end({win, best, got, top, bull}); return; }
    const s=DT.sum, best=s>(r.dt3|0); r.dt3=Math.max(r.dt3|0,s); st("hyeng_proto_spr", r); const coins=s>=150?9:s>=85?7:s>=50?5:3;
    const got=PUI.award(api, {title:s+"점", sub:"다트", rows:null, coins, again:{go:"dart"}, upd:(b,t)=>{ b.dt3=Math.max(b.dt3|0,s); }}); A.end({win:s>=50, best, got, top, bull}); }
  W=ABOWL({scene, BOWL, BW, SIDE, LANES, ball, R, U, api, DT, disp, LOW, RDM, SFX, later, REC, st, SET, tex, MS, GE, BM, GX, cam, LW, LZ, HZ, BR, NF, bowlScore, rollsInFrame, bowlDone, ballTex, confetti, say, menuGo, menuShow, throwLane, rp:()=>BW.rp, clear:()=>{ TM.length=0; }});
  A=ADART({scene, DART, DB, R, U, api, DT, disp, LOW, RDM, SFX, later, confetti, REC, st, dartStart, SEG, tex, MS, GE, BM, GX, sug, sugT, goalOf, finOf, GOALS, CRN, CRR, SET, toScr, scoreAt, stick, dartMesh, DTL, wingSet, menuShow, hand, handD, cam:()=>cam, lobby:()=>menuGo('dartL'), clear:()=>{ TM.length=0; }});
  /* 꽂힘 — 끝은 맞은 자리에 두고, 꼬리를 조금 늘어뜨려 날개가 보이게 */
  function stick(m, x, y){ m.rotation.set(.3+Math.random()*.14, (Math.random()-.5)*.5, Math.random()*6.28); m.updateMatrix(); const e=new THREE.Vector3(0,0,1).applyEuler(m.rotation); m.position.set(x*DB.R, DB.y+y*DB.R, DB.z).addScaledVector(e, DTL); }
  function dartStep(dt){ fitCam(); DT.wob+=dt; if(DT.shk>0) DT.shk=Math.max(0, DT.shk-dt); if(DT.pw){ DT.pw.t-=dt; if(DT.pw.t<=0){ DT.pw=null; pwPaint(); } }
    if(DT.hold){ DT.ht+=dt; DT.mv*=Math.exp(-dt*7); DT.sp=spStep(DT.sp, spGoal(DT.ht, DT.mv, finOf(DT.turn)), dt); } else { DT.mv=0; DT.sp=spStep(DT.sp, SP.idle, dt*1.4); }
    DT.darts.forEach(d=>{ if(d.q>0){ d.q=Math.max(0,d.q-dt); const a=Math.sin(d.q*70)*d.q*.35; if(!d.r0) d.r0=[d.m.rotation.x,d.m.rotation.y]; d.m.rotation.x=d.r0[0]+a; d.m.rotation.y=d.r0[1]+a*.5; } });   /* 꽂힌 다트가 부르르 */
    if(glow.visible){ const bg=glow._k && glow._k.charAt(0)==="s"; glowM.opacity=(bg?.34:.72)+(bg?.18:.28)*Math.sin(DT.wob*3.4); }
    if(DT.fly){ const f=DT.fly, sl=f.hot && f.t>.4 ? .27 : 1; f.t=Math.min(1,f.t+dt*(fast?20:f.bot?2.7:3.2)*sl); const p=f.from.clone().lerp(f.to,f.t); p.y+=Math.sin(f.t*Math.PI)*.2; f.m.position.copy(p); f.m.rotation.set(Math.cos(f.t*Math.PI)*.2,0,f.tw+f.t*7); if(f.hot && f.t>.4) DT.zm={x:f.to.x, y:f.to.y, k:Math.min(1,(f.t-.4)*2.2), h:.75};
      if(f.t>=1){ A.trail(f.m, null); stick(f.m, f.x, f.y); dartLand(); } }
    else if(DT.zm){ DT.zm.h-=dt; if(DT.zm.h<=0 || DT.hold){ DT.zm.k=Math.max(0,DT.zm.k-dt*4.5); if(!DT.zm.k) DT.zm=null; } }
    try{ dAvStep(dt); }catch(e){} A.step(dt, cam);
    const on=mode==="dart" && myTurn(); DT.th=Math.max(0,DT.th-dt); hand.visible=on || (DT.th>0 && (!DT.turn || DT.duo)); handD.visible=on;
    if(hand.visible){ const w=on?wob():[0,0], pl=DT.hold?Math.min(1,DT.ht*5):0, ft=DT.th>0?1-DT.th/.34:0, go=DT.th>0?Math.sin(Math.min(1,ft*1.6)*Math.PI*.5)*(1-Math.max(0,ft-.6)*1.2):0, ax=(DT.aimX+w[0])*DB.R, ay=DB.y+(DT.aimY+w[1])*DB.R, z0=1.2;
      const u=A.vpx(z0), px=innerWidth, H=innerHeight; hand.position.set(cam.position.x+A.offX(z0)+.15+(DT.aimX+w[0])*.06, cam.position.y+A.offY(z0)-(H*u*.5-.155)+(DT.aimY+w[1])*.04+pl*.03+go*.07, cam.position.z-z0+pl*.2-go*.26); hand.lookAt(ax, ay, DB.z); hand.rotateY(Math.PI); if(go) hand.rotateX(-go*.55); }   /* 쥔 다트 — 누르면 귀 쪽으로 당기고, 놓으면 팔이 앞으로 뻗음 */
    if(on && (!DT.zm || DT.hold)){ const w=wob(), s=toScr(DT.aimX+w[0], DT.aimY+w[1]), e=toScr(DT.aimX+w[0]+DT.sp, DT.aimY+w[1]), d=Math.max(22,(e[0]-s[0])*2); AIM.style.left=s[0]+"px"; AIM.style.top=s[1]+"px"; AIM.style.display="block"; AIM.style.width=AIM.style.height=d.toFixed(1)+"px"; const c=DT.hold ? (DT.ht>1.9?"hot":DT.sp<.145?"good":"") : "idle"; if(AIM._c!==c){ AIM._c=c; AIM.className="spAim "+c; } }
    else AIM.style.display="none"; }
  /* ══ 카메라 ══ */
  let camP=null, camT=null;
  function fitCam(){ const w=innerWidth, h=innerHeight, asp=w/h; cam.aspect=asp;
    if(mode==="bowlL"){ fitCam.dv=1; const p=h>w, D=p?Math.max(.52,Math.min(1.3,w/760,h/1100)):Math.max(.56,Math.min(1.3,w/1000,h/740)), bx=p?0:D*540, by=p?(W.lobH||h*.5):0; cam.fov=p?63:36; cam.position.set(0,1.75,7.4); cam.lookAt(0,1.05,-2); cam.setViewOffset(w,h,bx/2,by/2,w,h); cam.updateProjectionMatrix(); return; }   /* 볼링 첫 화면 */
    if(mode!=="dart" && fitCam.dv){ fitCam.dv=0; BW.vs=0; BW.vo=0; cam.clearViewOffset(); }
    if(mode==="dart"){ fitCam.dv=1; A.fit(cam, DT.zm); if(DT.shk>0){ const k=DT.shk/.12; cam.position.x+=(Math.random()-.5)*.05*k; cam.position.y+=(Math.random()-.5)*.04*k; } }
    else { const b=ball.position, portrait=asp<.9; cam.fov=portrait?62:50;
      if(BW.rp){ const S=BW.rp, k=Math.min(1,(S.t-S.t0)/Math.max(.01,S.t1-S.t0)); cam.position.set(.86-.5*k, .98-.06*k, HZ+2.5-.45*k); cam.lookAt(-.06,.3,HZ-.7); if(BW.vs){ cam.clearViewOffset(); BW.vs=0; BW.vo=0; } cam.updateProjectionMatrix(); return; }   /* 🔁 다시 보기 = 옆에서 가까이 */
      const pinCam=(BW.ph==="roll"||BW.ph==="count") && (b.z<HZ+3.4 || !ball.visible) && !BW.gutter, vsW=!portrait && SIDE.some(L=>L.on), wait=BW.ph==="done";
      const z=BW.ph==="roll"||BW.ph==="count"?Math.max(-6.2, Math.min(BW.camZ, b.z+3.4)):BW.camZ; BW.camZ=z;
      const swc=pinCam && BW.sw, des=swc?new THREE.Vector3(.75, 1.3, HZ+3.1):pinCam?new THREE.Vector3(.9, .95, HZ+2.6):wait?new THREE.Vector3(0, portrait?3.4:2.5, portrait?5.6:5.4):new THREE.Vector3(0, portrait?2.05:(vsW?1.9:1.6), z+(portrait?.9:(vsW?1.3:.3))), tgt=swc?new THREE.Vector3(-.05,.62,HZ-.7):pinCam?new THREE.Vector3(-.1,.3,HZ-.6):wait?new THREE.Vector3(0,.2,-6):new THREE.Vector3(0,.1,z-8);   /* (v731) 옆 레인 친구가 보이게 가로 화면은 한 걸음 뒤 · 다 굴리고 기다릴 땐 넓게 */
      if(!camP || fast || BW.ph==="aim"){ camP=des.clone(); camT=tgt.clone(); } else { camP.lerp(des, pinCam?.08:wait?.05:.25); camT.lerp(tgt, pinCam?.08:wait?.05:.25); } cam.position.copy(camP); cam.lookAt(camT);
      if(shk>0){ cam.position.x+=(Math.random()-.5)*shk*.09; cam.position.y+=(Math.random()-.5)*shk*.06; }
      /* (v757) 세로 화면: 핀을 볼 때 아래 절반이 빈 나무 바닥이고 핀이 친구 작은 화면·점수판에 바짝 붙었음 → 그림을 통째로 조금 내림 */
      { const to=portrait && (BW.ph==="roll"||BW.ph==="count") ? (pinCam?.15:.05) : 0; BW.vo=fast?to:(BW.vo||0)+(to-(BW.vo||0))*.08; if(BW.vo>.002){ cam.setViewOffset(w,h,0,-BW.vo*h,w,h); BW.vs=1; } else if(!portrait){ const D=Math.max(.56,Math.min(1.3,w/1000,h/740)), to2=pinCam?.35:1; BW.vx2=BW.vx2==null||fast?to2:BW.vx2+(to2-BW.vx2)*.08; cam.setViewOffset(w,h,-D*96*BW.vx2,0,w,h); BW.vs=1; } else if(BW.vs){ cam.clearViewOffset(); BW.vs=0; } } }   /* 가로 = 왼쪽 점수 카드만큼 그림을 오른쪽으로 */
    if(mode==="dart" && BW.vs){ cam.clearViewOffset(); BW.vs=0; BW.vo=0; }
    cam.updateProjectionMatrix(); }
  /* ══ 틀 ══ */
  function tick(dt){ if(gone || paused) return; if(fast) dt=Math.min(.1, dt*4); if(RM) coTick(dt);
    for(let i=TM.length-1;i>=0;i--){ TM[i].t-=dt; if(TM[i].t<=0){ const f=TM[i].fn; TM.splice(i,1); try{ f(); }catch(e){ console.warn("SP", e); } } }
    if(mode==="bowlL"){ SIDE.forEach(L=>laneStep(L, dt)); LANES.forEach(L=>sweepStep(L, dt)); avStep(dt); if(MEAV){ MEAV.g.position.set(-.1,MEAV.g.position.y,2.3); MEAV.g.rotation.y=.25; } W.step(dt); }
    if(mode==="bowl"){ W.step(dt); const slow=!fast && BW.ph==="roll" && ball.visible && !BW.gutter && ball.position.z<HZ+2.4 && ball.position.z>LZ+.3;
      if(BW.rp) rpStep(dt); else { const ap=!fast && BW.ph==="roll" && ball.visible && !BW.hit && !BW.gutter && ball.position.z>HZ+2.4; laneStep(BW, dt*(slow?.42:ap?.66:1)); trailPaint(); }   /* 굴러가는 동안 조금 느리게 = 휘게 할 시간 */
      SIDE.forEach(L=>{ if(!L.on) return; if(!L.co) botTick(L, dt); laneStep(L, dt); }); LANES.forEach(L=>sweepStep(L, dt)); avStep(dt); if(MEAV) MEAV.g.visible=!(BW.ph!=="aim" && (cam.position.z<3.3 || BW.rp)); if(shk>0) shk=Math.max(0, shk-dt*2.4); } if(mode==="dart") dartStep(dt); confStep(dt); }
  /* 📺 세로 화면 작은 화면 (v731) — 세로 휴대폰은 옆 레인이 화면 밖이라, 친구·봇이 굴리는 동안만 구석에 그 레인을 따로 그림 (사용자 「세로 폰: 옆 레인 친구도 보이게」) · 낮은 기기는 안 함 */
  const PIPC=new THREE.PerspectiveCamera(46, .8, .05, 60), PIPE=[0,1].map(()=>{ const d=document.createElement("div"); d.className="spPip"; d.innerHTML="<b></b>"; R.insertBefore(d, R.querySelector(".spMenu")); return d; });
  const pipOn=L=>L.on && (L.ph==="roll" || L.ph==="count" || !!(L.sw && L.sw.t<.45));   /* 낮은 기기 = 한 번에 하나만 (나중에 굴린 레인) */
  function pipDraw(rn){ const portrait=innerWidth/innerHeight<.9; let any=false; const one=LOW && pipOn(SIDE[0]) && pipOn(SIDE[1]) ? ((SIDE[0].t||0)<(SIDE[1].t||0) ? 0 : 1) : -1;
    SIDE.forEach((L,i)=>{ const E=PIPE[i], show=!!rn && mode==="bowl" && portrait && innerWidth<600 && !BW.rp && pipOn(L) && (one<0 || one===i); if(!show){ if(E._on){ E.classList.remove("on"); E._on=0; } return; }
      const u=U.getBoundingClientRect(), sc=(R.querySelector('.bwL2')||SC).getBoundingClientRect(), w=Math.round(Math.min(u.width>=700?190:132, u.width*.31)), h=Math.round(w*1.2), top=Math.round(Math.max(sc.bottom-u.top+58, u.height*.47)), left=i===0?8:Math.round(u.width-8-w), k=w+","+top+","+left+","+L.nm;
      if(!E._on || E._k!==k){ E._k=k; Object.assign(E.style, {left:left+"px", top:top+"px", width:w+"px", height:h+"px"}); E.querySelector("b").textContent=L.nm; E.classList.add("on"); E._on=1; }
      const b=L.ball.position, x0=L.x0, near=!L.ball.visible || b.z<HZ+3.4 || L.ph!=="roll";
      if(near){ PIPC.position.set(x0+.5, 1.0, HZ+2.7); PIPC.lookAt(x0-.05, .32, HZ-.65); } else { PIPC.position.set(x0+b.x*.3, 1.2, b.z+2.3); PIPC.lookAt(x0+b.x*.5, .22, b.z-4); }
      PIPC.aspect=w/h; PIPC.updateProjectionMatrix();
      const cv=rn.domElement, cr=cv.getBoundingClientRect(), H=cv.clientHeight||innerHeight, x=Math.round(u.left-cr.left+left+3), y=Math.round(H-(u.top-cr.top+top+3)-(h-6));
      rn.setScissorTest(true); rn.setScissor(x, y, w-6, h-6); rn.setViewport(x, y, w-6, h-6); rn.render(scene, PIPC); any=true; });
    if(any){ const cv=rn.domElement; rn.setScissorTest(false); rn.setViewport(0, 0, cv.clientWidth||innerWidth, cv.clientHeight||innerHeight); } }
  function render(rn){ fitCam(); MG.draw(scene, cam); try{ pipDraw(rn); }catch(e){} }
  function dispose(){ gone=true; TM.length=0; coQuit(); try{ R.remove(); }catch(e){} disp.forEach(x=>{ try{ x.dispose(); }catch(e){} }); }
  fitCam(); const O=api.opt||{}; if(O.join){ SET.vs="co"; menuGo("bowl"); } else if(O.go==="bowl"||O.go==="dart"||O.go==="d301"||O.go==="dartL"||O.go==="bowlL"||O.go==="bowlC") menuGo(O.go); else menuShow(); ready=true;   /* (v754 4차 P3-mgfriend) 섬 「같이 하기」 = 바로 같이 → 친구 방 */
  return {scene, cam, tick, render, dispose, pause:v=>{ paused=!!v; },
    get mode(){ return mode; }, get bw(){ return BW; }, get dt(){ return DT; }, get ready(){ return ready; }, get pins(){ return PINS; }, set fast(v){ fast=v?1:0; },
    menuGo, menuShow, get A(){ return A; }, get W(){ return W; }, throwBall, sug, sugXY, BT, spin:v=>{ BW.spT=v; }, dart:(x,y)=>dart(x,y), dart0:(x,y,c)=>{ const m=dartMesh(c); stick(m,x,y); DART.add(m); return m; }, flick, flickSide, throwP, land, wobAt, powDy, spGoal, spStep, SP, goalOf, finOf, crSug, handG:hand, GOALS, KIDS, BAND, AMP, get trail(){ return trail; }, flickPow, scoreAt, bowlScore, bowlDone, rollsInFrame, get SET(){ return SET; }, fitCam,
    lanes:LANES, SKILL, botAim, get rp(){ return BW.rp; }, get shk(){ return shk; }, get endQ(){ return endQ; }, get RM(){ return RM; }, get CO(){ return CO; }, PIPE };
}
MG.reg("bowl", {ic:"🎳", nm:"볼링 · 다트", tag:"🎳 볼링 5프레임 · 🎯 다트 9개", bg:"linear-gradient(135deg,#5b3aff,#ff5ce1 55%,#ffd23f)", big:"🎳🎯", menu:true,
  how:[["🎳","레인을 위로 쓱! 굴러갈 때 옆으로 밀면 휘어요"],["🎯","조준하고 위로 쓱 튕기며 떼요 · 오래 누르면 손이 떨려요"]], payTxt:"점수 따라 🪙 3~9",
  bestTxt:(b,t)=>'🎳 '+(b.bw|0)+'점 · 🎯 '+(b.dt3|0)+'점'+(b.d301?' · 301 '+b.d301+'개':''), ui:{look:false, btns:[]}, start});
})();
