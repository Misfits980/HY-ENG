/* ═════════ (v590) 🎮 놀이 공원 게임 타워 — 미니 게임 틀
   사용자: 「놀이터가 너무 재미가 없다는 피드백」 → 「타워처럼 뭔가 하나씩 게임 입장이 있어야」 → 「애들 이미 아레나랑 다른 거 다 해 본 애들이야」
          → 「1번은 아스날(1인칭 · 아레나 무브) · 2번은 발판 게임(초록 = 안전 · 파랑 = 밟아서 지우기 · 빨강이 오면 점프하거나 피하기)」
   · 섬 🎡 놀이 공원 입구 양옆에 게임 타워 2채 (isle.js → MG.build · MG.labels)
   · 들어가면 섬은 그대로 멈춰 두고(house.html loop 맨 앞 `if(MG.on) return`) 게임 장면을 따로 그림 → 나오면 섬 그 자리
   · 화면 조작(왼손 조이스틱 · 오른손 화면 끌어 보기 · 버튼) · 키보드/마우스 · 결과 창 · 오늘 🪙 (하루 3판) · 내 기록
   게임은 MG.reg(k, def) 로 붙음 — mg-arena.js(💦 물총 아레나) · mg-grid.js(🟦 발판 게임)
   (v753) 게임 파일은 house.html 이 처음부터 받지 않고 이 파일이 들어갈 때 받음 — META · need(k) · 「준비 중」/「다시」 카드 · 섬 뜬 뒤 15초 미리 받기 (아래 reg 옆) */
const MG=(()=>{
  const GM={}, ORDER=[];
  const S={on:false, k:null, run:null, raf:0, last:0, pr0:1, sun:null, api:null, busy:false};
  const $$=id=>document.getElementById(id);
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const nick=()=>{ let n=""; try{ n=(localStorage.getItem("hyeng_nick")||"").trim(); }catch(e){} try{ if(typeof PAD!=="undefined" && PAD.kid && PAD.kid.n) n=PAD.kid.n; }catch(e){} return (n||"나").slice(0,8); };
  const today=()=>{ try{ return dayKey(); }catch(e){ return new Date().toISOString().slice(0,10); } };
  function reg(k, def){ def.k=k; GM[k]=def; if(ORDER.indexOf(k)<0) ORDER.push(k); const m=META[k]; if(m && (m.nm!==def.nm || m.ic!==def.ic)) console.warn("MG META 이름·아이콘이 게임과 달라요", k); }

  /* ── (v753) 0-4 ④ 오락실 게임 파일은 들어갈 때 받기 (mg-*.js 9개 ≈ 640KB 를 섬이 처음부터 받던 것)
     · 섬은 이름·아이콘 표(META)만 있으면 게임 집·이름표를 그림 (build · labels)
     · need(k) = 그 게임 파일을 차례로 <script> 로 넣음 · 같은 파일은 한 번만 · 실패면 지워 두어 다음에 다시
     · lobby(k) = 아직 없으면 「준비 중」 카드 → 다 받으면 로비/메뉴 · 실패면 「못 받았어요 · 🔄 다시 · ◀ 섬으로」 카드 (한국어만)
     · 미리 받기 = 섬이 뜨고 15초 뒤 한 파일씩 fetch 만 (실행 안 함 → 서비스 워커·HTTP 캐시만 채움) · 데이터 절약·게임 중이면 안 함
       (사파리 15 에는 requestIdleCallback 이 없어서 setTimeout)
     · 예전처럼 처음부터 다 받기 = ?lite=0(기기에 기억) · ?mglazy=0 · 자동 시험(webdriver)인데 ?mglazy=1 이 없을 때 (MG.GM 을 바로 쓰는 시험들) */
  const META={arena:{ic:"💦", nm:"물총 아레나", f:["mg-ui","mg-stage","mg-arena-fun","mg-arena-team","mg-arena-ui","mg-arena"]}, grid:{ic:"🟦", nm:"발판 게임", f:["mg-ui","mg-stage","mg-grid"]},
    card:{ic:"🃏", nm:"컬러팡", f:["mg-ui","mg-stage","mg-card-art","mg-card"]}, draw:{ic:"🎨", nm:"그림 맞히기", f:["mg-ui","mg-stage","mg-draw"]},
    fruit:{ic:"🍉", nm:"과일 합치기", f:["mg-ui","mg-stage","mg-fruit"]}, c4:{ic:"🔴", nm:"4줄 팡", f:["mg-ui","mg-stage","mg-card-art","mg-c4"]}, bowl:{ic:"🎳", nm:"볼링 · 다트", f:["mg-ui","mg-stage","mg-dart","mg-bowl","mg-sport"]},
    hide:{ic:"🍔", nm:"변신 숨바꼭질", f:["mg-ui","mg-hide-room","mg-hide-maps","mg-hide"]}};   /* (v789) 놀이 공원 OX 자리 */
  /* (v757) 버그: 4줄 팡의 봇 이름·얼굴(토리·모모·별이)은 mg-card-art 에 있는데 v753 부터 같이 안 받아서, 컬러팡을 먼저 안 열면 셋 다 「봇」 + 같은 얼굴이었음 → c4 도 mg-card-art 를 받음 */
  const FILES=["mg-ui","mg-stage","mg-arena-fun","mg-arena-team","mg-arena-ui","mg-arena","mg-grid","mg-card-art","mg-card","mg-draw","mg-fruit","mg-c4","mg-dart","mg-bowl","mg-sport","mg-hide-room","mg-hide-maps","mg-hide"];
  /* 받은 뒤 「잘 붙었나」 — 공통 화면 = window.PUI · 컬러팡 그림 = window.CPA · 게임 파일 = MG.reg 됨 */
  const FOK={"mg-ui":()=>!!window.PUI, "mg-stage":()=>!!window.MST, "mg-card-art":()=>!!window.CPA, "mg-arena-fun":()=>!!window.AFUN, "mg-arena-team":()=>!!window.ATEAM, "mg-arena-ui":()=>!!window.AUI, "mg-dart":()=>!!window.ADART, "mg-bowl":()=>!!window.ABOWL, "mg-hide-room":()=>!!window.HYROOM, "mg-hide-maps":()=>!!window.HYMAPS}; Object.keys(META).forEach(k=>{ const f=META[k].f; FOK[f[f.length-1]]=()=>!!GM[k]; });
  const LAZY=(()=>{ const q=location.search; let lite=true; try{ lite=typeof LITE==="undefined" || !!LITE; }catch(e){}
    if(!lite || /[?&]mglazy=0/.test(q)) return false; if(navigator.webdriver && !/[?&]mglazy=1/.test(q)) return false; return true; })();
  const LD={};
  function js(n){ if(LD[n]) return LD[n];
    const p=new Promise((ok, no)=>{ const s=document.createElement("script"); s.src=n+".js"; s.async=false;
      const bad=why=>{ try{ s.remove(); }catch(e){} if(LD[n]===p) delete LD[n]; no(new Error("MG "+n+" "+why)); };
      s.onload=()=>{ const c=FOK[n]; if(c && !c()) bad("안 붙음"); else ok(); }; s.onerror=()=>bad("못 받음");
      (document.head||document.documentElement).appendChild(s); });
    LD[n]=p; return p; }
  function need(k){ if(GM[k]) return Promise.resolve(GM[k]); const m=META[k]; if(!m) return Promise.reject(new Error("MG "+k));
    if(window.HYNEW && HYNEW()) return new Promise(()=>{});   /* (v777) 마을을 켠 뒤 새 버전이 깔림 → 섞이지 않게 마을을 새로 엶 */
    return m.f.reduce((p, n)=>p.then(()=>js(n)), Promise.resolve()).then(()=>{ if(!GM[k]) throw new Error("MG "+k+" 안 붙음"); return GM[k]; }); }
  /* 예전처럼 다 받기 — 차례(async=false)를 지켜 한꺼번에 · 이미 있는 것(쪽 안에 <script> 로 직접 넣은 시험 쪽)은 건너뜀 */
  function eager(){ FILES.forEach(n=>{ if(FOK[n] && FOK[n]()) LD[n]=Promise.resolve(); else js(n).catch(e=>console.warn(e && e.message)); }); }
  if(!LAZY){ if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", eager); else eager(); }
  /* 미리 받기 — 섬이 처음 뜨고 15초 뒤 · 한 파일씩 · 받기만 */
  const PF={at:0, go:0, end:0, stop:"", done:[]};
  const saveData=()=>{ try{ const c=navigator.connection; return !!(c && c.saveData); }catch(e){ return false; } };
  function prefetch(){ if(PF.go) return; PF.go=Date.now(); let i=0;
    const next=()=>{ if(saveData()){ PF.stop="saveData"; return; } if(S.on || S.busy){ setTimeout(next, 4000); return; }
      while(i<FILES.length && LD[FILES[i]]) i++; if(i>=FILES.length){ PF.end=Date.now(); return; } const n=FILES[i++];
      let p; try{ p=fetch(n+".js", {credentials:"same-origin"}).then(r=>(r && r.ok) ? r.arrayBuffer() : null); }catch(e){ p=Promise.resolve(null); }
      p.then(b=>{ if(b) PF.done.push(n); }, ()=>{}).then(()=>setTimeout(next, 300)); };
    next(); }
  function pfArm(){ if(!LAZY || saveData()) { PF.stop=LAZY?"saveData":"eager"; return; }
    const look=()=>{ let on=false; try{ on=!!(PL.isle && place===PL.isle && document.body.classList.contains("isleOn")); }catch(e){}
      if(on){ PF.at=Date.now(); setTimeout(prefetch, 15000); } else setTimeout(look, 1000); };
    setTimeout(look, 1000); }
  pfArm();

  /* ── 기록 · 오늘 상 (하루 3판까지 🪙) ── */
  const DAY_PAY=3;
  /* (v754 P2 B20) 오늘 판 수(🪙 하루 3판)를 날짜별로 기억(nd · 최근 7일) — 날짜 하나만 기억하면 기기 날짜를 내일↔오늘 바꿀 때마다 판 수가 0 으로 */
  function rec(){ let r=null; try{ r=store("hyeng_proto_mg"); }catch(e){} const O=x=>x && typeof x==="object" && !Array.isArray(x) ? x : {};   /* (v777) 저장값이 깨지면 오락실 게임이 다 안 열렸음 */ r=O(r); r.b=O(r.b); r.t=O(r.t); const d=today(); r.nd=O(r.nd);
    if(r.d && r.n && !r.nd[r.d]) r.nd[r.d]=r.n;   /* 예전 모양 옮기기 */
    r.d=d; r.n=r.nd[d]=r.nd[d]||{}; const ks=Object.keys(r.nd).sort(); while(ks.length>7) delete r.nd[ks.shift()]; return r; }
  function recSave(r){ try{ store("hyeng_proto_mg", r); }catch(e){} }
  function payLeft(k){ return Math.max(0, DAY_PAY-((rec().n[k])|0)); }
  /* 한 판 끝 — 기록 합치기 + 🪙 (오늘 3판까지) · 반환 = 받은 🪙 */
  function finish(k, coins, upd){ const r=rec(); const left=DAY_PAY-((r.n[k])|0); r.n[k]=((r.n[k])|0)+1; r.b[k]=r.b[k]||{}; r.t[k]=r.t[k]||{}; r.t[k].play=((r.t[k].play)|0)+1;
    try{ if(upd) upd(r.b[k], r.t[k]); }catch(e){ console.warn(e); } recSave(r); let got=0;
    if(left>0 && coins>0){ try{ got=TECO.addCoin(coins)|0; }catch(e){ got=0; } }
    try{ tEv("mg"); tEv("mg_"+k); }catch(e){} return got; }

  /* ── 소리 (물소리 · 맞힘 · 올라감) — 게임 버튼을 누른 뒤라 아이패드도 소리 남 ── */
  const SFX=(()=>{ let ac=null, mute=false, vol=1, mgn=null; const out=a=>{ if(!mgn){ mgn=a.createGain(); mgn.gain.value=vol; mgn.connect(a.destination); } return mgn; };   /* (v599) 소리 크기 */ const ctx=()=>{ if(mute) return null; if(!ac){ try{ ac=new (window.AudioContext||window.webkitAudioContext)(); }catch(e){} } if(ac && ac.state==="suspended"){ try{ ac.resume(); }catch(e){} } return ac; };
    function tone(f, d, type, vol, f2, at){ const a=ctx(); if(!a) return; try{ const o=a.createOscillator(), g=a.createGain(), t=a.currentTime+(at||0); o.type=type||"sine"; o.frequency.setValueAtTime(f,t); if(f2) o.frequency.exponentialRampToValueAtTime(f2,t+d); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(vol||.05,t+.008); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g); g.connect(out(a)); o.start(t); o.stop(t+d+.02); }catch(e){} }
    const nb={};
    function noise(d, vol, fr, q, f2){ const a=ctx(); if(!a) return; try{ const key=Math.round(d*100); let b=nb[key]; if(!b){ const n=Math.floor(a.sampleRate*d); b=a.createBuffer(1,n,a.sampleRate); const c=b.getChannelData(0); for(let i=0;i<n;i++) c[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.6); nb[key]=b; }
        const s=a.createBufferSource(); s.buffer=b; const f=a.createBiquadFilter(); f.type="bandpass"; const t=a.currentTime; f.frequency.setValueAtTime(fr||1200,t); if(f2) f.frequency.exponentialRampToValueAtTime(f2,t+d); f.Q.value=q||.8; const g=a.createGain(); g.gain.value=vol||.08; s.connect(f); f.connect(g); g.connect(out(a)); s.start(); }catch(e){} }
    let lastShot=0;
    return { ctx, set mute(v){ mute=!!v; }, get mute(){ return mute; }, set vol(v){ vol=Math.max(0,+v||0); if(mgn) mgn.gain.value=vol; }, get vol(){ return vol; }, tone, noise,
      shot(k, far){ const n=performance.now(); if(n-lastShot<40) return; lastShot=n; const v=far?.022:.07;
        if(k==="shot"||k==="wave"){ noise(.26,v*1.4,900,.6,400); } else if(k==="snipe"){ noise(.32,v*1.2,1800,.9,600); tone(320,.18,"sine",v*.5,120); } else if(k==="balloon"){ tone(260,.16,"sine",v*.9,520); noise(.12,v*.6,1600); } else if(k==="hammer"){ tone(880,.1,"square",v*.35,1500); tone(1500,.12,"triangle",v*.4,900,.08); } else noise(.14,v,2600,.8,1400); },
      hit(head){ tone(head?2200:1700,.06,"square",.035); if(head) tone(2900,.12,"sine",.05,3300,.04); },
      splash(){ noise(.3,.06,700,.7,300); }, soak(){ tone(300,.25,"sine",.07,900); noise(.35,.06,600); }, hurt(){ noise(.18,.05,500); },
      up(){ [523,659,784,1046].forEach((f,i)=>tone(f,.18,"triangle",.05,0,i*.07)); }, win(){ [392,523,659,784,1046,1318].forEach((f,i)=>tone(f,.24,"triangle",.06,0,i*.09)); },
      jump(){ tone(420,.12,"sine",.03,700); }, land(){ noise(.08,.03,500); }, slide(){ noise(.35,.04,1200,.5,500); }, pad(){ tone(300,.35,"sine",.06,1200); noise(.3,.05,900); },
      tile(i){ tone(660*Math.pow(1.06,Math.min(14,i|0)),.12,"triangle",.05); }, bad(){ tone(200,.3,"sawtooth",.04,90); noise(.2,.06,400); }, tick(){ tone(1200,.04,"square",.02); }, clear(){ [659,784,988,1318].forEach((f,i)=>tone(f,.2,"triangle",.055,0,i*.08)); } }; })();

  /* ── 화면 (게임 중 섬 UI 는 숨김) ── */
  function css(){ if($$("mgCss")) return; const st=document.createElement("style"); st.id="mgCss"; st.textContent=`
/* (v777) 게임 안에서도 보여야 하는 것: 그래픽 끊김 「다시 시작」(gdFatal) · 다른 탭 쉬는 중(hyTab — 안 보이면 저장이 멈춘 채 계속 놂) · 넘어가는 중(hyGo) · 선생님 말 띠(hyTch — 소리만 나고 안 보였음) */
body.mgOn > :not(#mgUI):not(#cv):not(#fade):not(#mgCur):not(#mgLob):not(#mgRes):not(#gdFatal):not(#hyTab):not(#hyGo):not(#hyTch):not(script):not(style){visibility:hidden !important}
#mgUI{position:fixed;inset:0;z-index:30;touch-action:none;user-select:none;-webkit-user-select:none;font-family:var(--kr);color:#fff;display:none;overflow:hidden}
#mgUI.on{display:block}
#mgUI .mgTop{position:absolute;left:0;right:0;top:0;padding:calc(8px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 0 max(10px,env(safe-area-inset-left));display:flex;align-items:flex-start;gap:8px;pointer-events:none}
#mgUI .mgX{pointer-events:auto;border:2.5px solid #3b2433;background:rgba(255,253,247,.94);color:#3b2433;font:inherit;font-size:15px;border-radius:999px;padding:5px 13px;min-height:40px;box-shadow:0 2.5px 0 #3b2433;white-space:nowrap;flex:none}   /* (v741) 360 폭 컬러팡: 「✕ 나가기」가 두 줄로 꺾여 아래 소식 줄을 가림 */
#mgUI .mgB{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:50%;border:3px solid rgba(255,255,255,.85);background:rgba(20,40,80,.38);color:#fff;font-size:26px;line-height:1;pointer-events:auto;touch-action:none;transition:transform .06s}
#mgUI .mgB small{font-size:11px;margin-top:3px;opacity:.95}
#mgUI .mgB.tx{font-family:var(--en);font-weight:900;font-size:15px;letter-spacing:.04em}
#mgUI .mgB.dn{transform:scale(.9);background:rgba(255,255,255,.35)}
#mgUI .mgJoy{position:absolute;width:120px;height:120px;margin:-60px 0 0 -60px;border-radius:50%;border:3px solid rgba(255,255,255,.55);background:rgba(20,40,80,.18);pointer-events:none;display:none}
#mgUI .mgJoy i{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;background:rgba(255,255,255,.8)}
#mgUI .mgJoy.on{display:block}
#mgUI .mgJoyH{position:absolute;left:calc(26px + env(safe-area-inset-left));bottom:calc(30px + env(safe-area-inset-bottom));width:110px;height:110px;border-radius:50%;border:3px dashed rgba(255,255,255,.4);pointer-events:none;display:flex;align-items:center;justify-content:center;font-size:12px;color:rgba(255,255,255,.75);text-align:center}
#mgUI.joyOn .mgJoyH{display:none}
#mgUI .mgMsg{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%) scale(.8);opacity:0;transition:all .18s;font-size:30px;text-align:center;text-shadow:0 3px 0 rgba(0,0,0,.35),0 0 18px rgba(0,0,0,.25);pointer-events:none;white-space:nowrap}
#mgUI .mgMsg small{display:table;font-size:16px;margin:8px auto 0;padding:5px 14px;border-radius:999px;background:rgba(20,16,40,.72);text-shadow:none}
#mgUI .mgMsg.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
#mgUI .mgConf{position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(10,20,40,.45);pointer-events:auto}
#mgUI .mgConf.on{display:flex}
#mgUI .mgConf div{background:#fff8ea;color:#4b3527;border-radius:22px;padding:18px 20px;text-align:center;font-size:18px;min-width:240px;border:3px solid #cfae7e}
#mgUI .mgConf button,#mgRes button,#mgLob button{font:inherit;border:0;border-radius:16px;padding:12px 18px;font-size:17px;margin:12px 4px 0;min-height:48px;background:#e9dcc4;color:#4b3527}
#mgUI .mgConf button.go,#mgRes button.go,#mgLob button.go{background:#ff8466;color:#fff;box-shadow:0 4px 0 #d9604a}
/* (v757) 🎪 들어갈 때·나올 때 = 검은 화면 대신 그 게임 색 줄무늬 막이 닫혔다 열림 (가운데 나무 간판) */
#mgCur{position:fixed;inset:0;z-index:60;overflow:hidden;pointer-events:none;visibility:hidden;transition:visibility 0s .45s;font-family:var(--kr)} #mgCur.on{visibility:visible;transition:none;pointer-events:auto}
#mgCur i{position:absolute;top:-2%;bottom:-2%;width:51%;background:linear-gradient(90deg,rgba(60,30,20,.16),rgba(60,30,20,0) 12% 88%,rgba(60,30,20,.16)),repeating-linear-gradient(90deg,var(--aw) 0 32px,#fffaf0 32px 64px);transition:transform .42s cubic-bezier(.5,0,.2,1);will-change:transform} #mgCur .l{left:0;transform:translateX(-103%);box-shadow:6px 0 18px rgba(60,30,20,.25)} #mgCur .r{right:0;transform:translateX(103%);box-shadow:-6px 0 18px rgba(60,30,20,.25)} #mgCur.on i{transform:none;transition:transform .26s cubic-bezier(.3,.7,.4,1)}
#mgCur .sg{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%) scale(0);transition:transform .2s ease-in;min-width:190px;padding:14px 26px 15px;border:7px solid #a9683c;border-radius:24px;background:repeating-linear-gradient(#fff6e0 0 21px,#f8ebcc 21px 23px);box-shadow:0 7px 0 #7d4a28,0 18px 30px rgba(60,30,20,.3);text-align:center;color:#5a3522;font-size:28px;white-space:nowrap} #mgCur.on .sg{transform:translate(-50%,-50%) scale(1);transition:transform .34s cubic-bezier(.3,1.7,.5,1) .1s}
#mgCur .sg img,#mgCur .sg em{display:block;width:104px;height:104px;margin:0 auto 2px;object-fit:contain;font-style:normal;font-size:72px;line-height:104px;animation:mgCurB .7s ease-in-out infinite alternate} @keyframes mgCurB{from{transform:translateY(3px) rotate(-5deg)}to{transform:translateY(-7px) rotate(5deg)}}
@media (min-width:700px) and (min-height:700px){ #mgCur .sg{font-size:42px;padding:22px 44px 24px;border-width:10px;border-radius:32px} #mgCur .sg img,#mgCur .sg em{width:168px;height:168px;line-height:168px;font-size:116px} }
@media (prefers-reduced-motion:reduce){ #mgCur i,#mgCur .sg,#mgCur.on i,#mgCur.on .sg{transition:none} #mgCur .sg img,#mgCur .sg em{animation:none} }
#mgRes,#mgLob{position:fixed;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(10,20,40,.55);font-family:var(--kr);touch-action:none}
#mgRes.on,#mgLob.on{display:flex}
#mgRes .bx,#mgLob .bx{width:min(440px,calc(100vw - 28px));max-height:calc(100% - 40px);overflow:auto;background:#fff8ea;color:#4b3527;border-radius:26px;border:3px solid #cfae7e;padding:18px 18px 16px;text-align:center;box-shadow:0 10px 0 rgba(0,0,0,.15)}
#mgRes h3,#mgLob h3{margin:2px 0 4px;font-size:26px;font-weight:400}
#mgRes .sub,#mgLob .sub{color:#9a7e63;font-size:15px}
#mgRes table{width:100%;border-collapse:collapse;margin:12px 0 4px;font-size:16px}
#mgRes td{padding:6px 4px;border-bottom:1px dashed #e4cda8;text-align:left}
#mgRes td.r{text-align:right;white-space:nowrap}
#mgRes tr.me td{background:#fff0c8;font-weight:700}
#mgRes .coin{display:inline-block;margin-top:10px;background:#fff3c4;border:2px solid #f2b33d;border-radius:14px;padding:6px 12px;font-size:17px}
#mgLob .hero{height:120px;border-radius:18px;margin:10px 0 12px;display:flex;align-items:center;justify-content:center;font-size:64px}
#mgLob ul{list-style:none;padding:0;margin:0 0 6px;text-align:left;font-size:15.5px;line-height:1.45}
#mgLob li{padding:5px 0 5px 30px;position:relative}
#mgLob li i{position:absolute;left:0;top:4px;font-style:normal;font-size:18px}
@media (max-height:560px){ #mgLob .hero{height:64px;font-size:40px;margin:6px 0 8px} #mgLob h3{font-size:22px} #mgLob li{padding:3px 0 3px 28px;font-size:14.5px} }
#mgLob .opt{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:8px 0 2px}
#mgLob .opt button{margin:0;padding:8px 12px;font-size:15px;min-height:42px;background:#f0e4cc}
#mgLob .opt button.on{background:#5aa7ff;color:#fff;box-shadow:0 3px 0 #2f7fb3}
#mgLob .bst{font-size:14.5px;color:#7a5f45;background:#f5e8d0;border-radius:12px;padding:8px 10px;margin-top:8px}
/* (v753) 0-4 ④ 「준비 중」 · 「못 받았어요 — 다시」 카드 (시안 P0b-m1) */
#mgLob .bx.mgWait{padding:22px 18px 18px}
#mgLob .mgBig{font-size:28px;margin:14px 0 4px}
#mgLob .mgDots{display:flex;gap:12px;justify-content:center;margin:16px 0 12px}
#mgLob .mgDots i{width:14px;height:14px;border-radius:50%;background:#ff8466;display:block;opacity:.2;animation:mgDot 1.2s infinite}
#mgLob .mgDots i:nth-child(2){animation-delay:.2s} #mgLob .mgDots i:nth-child(3){animation-delay:.4s}
@keyframes mgDot{0%,70%,100%{opacity:.2} 25%{opacity:1}}
#mgLob .mgIco{font-size:58px;line-height:1.1;margin-top:8px}
#mgLob .sub2{color:#9a7e63;font-size:16px;line-height:1.45;margin-top:2px}
#mgLob .mgRow{display:flex;flex-direction:column;align-items:center;margin-top:8px}
#mgLob .mgRow button.go{min-width:210px;min-height:58px;font-size:22px}
/* (v754 · 4차 시안 P0b-m1) 받는 중 = 섬 단추 줄(돈 칸 왼쪽)에 붙는 작은 알약 — 섬을 가리지 않음 · 받는 중(흰) → 받았어요(초록 ✓ · 1.5초) / 다시 받기(주황 ↻ · 누르면 다시) */
#mgPill{position:fixed;z-index:5;display:none;align-items:center;gap:6px;height:30px;padding:0 10px 0 8px;box-sizing:border-box;border-radius:999px;border:2.5px solid #3b2433;background:#fffdf7;box-shadow:0 2px 0 #3b2433;font:800 14px var(--kr,sans-serif);color:#3b2433;white-space:nowrap;cursor:default;-webkit-tap-highlight-color:transparent}
#mgPill.on{display:flex}#mgPill::before{content:"";position:absolute;left:-6px;right:-6px;top:-9px;bottom:-9px}
#mgPill .gi{font-size:16px}#mgPill .bars{display:inline-flex;align-items:flex-end;gap:2px;height:12px}#mgPill .bars i{width:3px;background:#9bd36b;border-radius:2px;animation:mgBar 1s infinite}
#mgPill .bars i:nth-child(1){height:5px}#mgPill .bars i:nth-child(2){height:8px;animation-delay:.15s}#mgPill .bars i:nth-child(3){height:12px;animation-delay:.3s}
@keyframes mgBar{0%,100%{opacity:.35}50%{opacity:1}}
#mgPill.ok{border-color:#2f9e55;background:#eafbe9;color:#1f6b39}#mgPill.fail{border-color:#e8742a;background:#fff3e8;color:#b4521a;cursor:pointer}
#mgPill b{width:18px;height:18px;border-radius:50%;display:grid;place-items:center;font-size:11px;color:#fff;font-style:normal}#mgPill.ok b{background:#2f9e55}#mgPill.fail b{background:#e8742a}
@media (min-width:700px) and (min-height:700px){ #mgPill{height:36px;font-size:16px;padding:0 12px 0 10px} }
@media (prefers-reduced-motion:reduce){ #mgPill .bars i{animation:none;opacity:1} }
#mgLob .mgRow button.no{font-size:16px;padding:8px 18px;margin-top:14px}

/* (v754 · 4차 시안 P3-mgfriend) 🎮 오락실 문 위 칩 · 누가 하는지 판 */
.tl .mgW{position:absolute;left:50%;bottom:calc(100% + 10px);transform:translateX(-50%);display:flex;align-items:center;gap:3px;height:30px;padding:0 9px 0 7px;border-radius:999px;border:2.5px solid #3b2433;background:#fffdf7;box-shadow:0 2px 0 #3b2433;color:#3b2433;font:400 17px/1 var(--kr,sans-serif);text-decoration:none;text-shadow:none;white-space:nowrap;cursor:pointer;pointer-events:auto}
.tl .mgW b{min-width:20px;height:20px;border-radius:999px;background:#ff8a4c;color:#fff;font:800 12.5px/20px var(--en,sans-serif);text-align:center}
.tl.far .mgW{bottom:calc(100% + 4px);scale:1.28}
#mgWho{position:fixed;z-index:30;display:none;width:min(320px,calc(100vw - 16px));box-sizing:border-box;padding:8px 10px 6px;border-radius:20px;border:3px solid #3b2433;background:#fffdf7;box-shadow:0 4px 0 #3b2433;color:#3b2433;font-family:var(--kr,sans-serif);text-align:left}
#mgWho.on{display:block;animation:pop .22s cubic-bezier(.2,.9,.3,1.3)}
#mgWho .hd{display:flex;align-items:center;gap:7px;padding:0 0 6px;border-bottom:2px dashed #eadfcb}
#mgWho .hd b{font-size:16px;font-weight:400} #mgWho .hd small{font-size:11.5px;color:#8a6a4a}
#mgWho .x{margin-left:auto;width:32px;height:32px;border-radius:50%;border:2.5px solid #3b2433;background:#fff;padding:0;font-size:13px;color:#3b2433}
#mgWho .rw{display:flex;align-items:center;gap:9px;padding:7px 0}#mgWho .rw+.rw{border-top:1.5px solid #f1e8d6}
#mgWho .pc{flex:none;width:40px;height:40px;border-radius:50%;border:3px solid #8f7be0;box-sizing:border-box;overflow:hidden;background-color:#3d6db3;font-style:normal}
#mgWho .pc.df{display:flex;align-items:center;justify-content:center;background:#bfe6ff;border-color:#3b2433;font-size:22px}
#mgWho .pc>.hpS{display:block;width:100%;height:100%} #mgWho .pc>.hpE{display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-size:22px;font-style:normal;font-weight:400;line-height:1}
#mgWho .tx{flex:1;min-width:0} #mgWho .tx b{display:block;font-size:15px;font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mgWho .tx small{display:flex;align-items:center;gap:4px;font-size:12px;color:#9a8a7a} #mgWho .tx small s{width:8px;height:8px;border-radius:50%;background:#b9ada0} #mgWho .tx small.g{color:#2f9a4a} #mgWho .tx small.g s{background:#3fc45e}
#mgWho .rw button{flex:none;min-width:86px;height:40px;padding:0 12px;border-radius:14px;border:2.5px solid #3b2433;font-family:var(--kr,sans-serif);font-size:14px;box-shadow:0 2.5px 0 #3b2433}
#mgWho .jn{background:linear-gradient(180deg,#ff8fb4,#ff5f95);color:#fff} #mgWho .mt{background:#fff7e6;color:#3b2433}
@media (min-width:700px) and (min-height:700px){ #mgWho{width:360px;padding:10px 12px 8px} #mgWho .hd b{font-size:18px} #mgWho .rw button{height:44px;font-size:15px} .tl .mgW{height:34px;font-size:19px} }
@media (prefers-reduced-motion:reduce){ #mgWho.on{animation:none} }
`; document.head.appendChild(st); }

  /* ── 입력: 조이스틱(왼쪽 아무 곳) · 화면 끌기(오른쪽) · 버튼 · 키보드 · 마우스(잠금) ── */
  const I={mx:0,my:0, lx:0,ly:0, fire:0, jump:0, slide:0, jumpP:0, slideP:0, fireP:0, touch:false, mouse:false, lock:false, k:{}};
  const PT=new Map(); let ROOT=null, joyEl=null, joyR=48, cfg=null;
  function resetI(){ I.mx=I.my=I.lx=I.ly=0; I.fire=I.jump=I.slide=I.bal=0; I.jumpP=I.slideP=I.fireP=I.balP=0; I.k={}; PT.clear(); }
  function btnSet(b, v){ if(v && !I[b]) I[b+"P"]=1; I[b]=v?1:0; const el=ROOT && ROOT.querySelector('[data-b="'+b+'"]'); if(el) el.classList.toggle("dn", !!v); }
  function onDown(e){ if(!S.on || !ROOT) return; const bt=e.target.closest && e.target.closest("[data-b]"), x=e.clientX, y=e.clientY;
    if(e.target.closest && e.target.closest(".mgX,.mgConf")) return;
    if(S.api && S.api.menu) return;   /* (v599) 게임 메뉴 화면 = 조이스틱·둘러보기 없음 (그냥 누르기) */
    e.preventDefault();
    if(e.pointerType==="mouse"){ I.mouse=true; if(bt){ btnSet(bt.dataset.b,1); PT.set(e.pointerId,{r:"b", b:bt.dataset.b, x, y}); return; }
      if(cfg && cfg.look){ if(I.lock){ if(e.button===0) btnSet("fire",1); else if(e.button===2) btnSet("slide",1); return; }
        try{ const p=ROOT.requestPointerLock && ROOT.requestPointerLock(); if(p && p.catch) p.catch(()=>{}); }catch(_){} PT.set(e.pointerId,{r:"look", x, y}); return; }
      PT.set(e.pointerId,{r:"look", x, y}); return; }
    I.touch=true;
    if(bt){ const b=bt.dataset.b; btnSet(b,1); PT.set(e.pointerId,{r:"b", b, x, y, look:b==="fire" && cfg && cfg.look}); return; }
    const look=!!(cfg && cfg.look);
    if(!look || x<innerWidth*0.45){ for(const [id,q] of [...PT]) if(q.r==="joy") PT.delete(id);   /* (v597) 버그: 화면을 돌리면 손 뗀 신호가 안 와서 조이스틱이 잠김 → 새로 누르면 예전 것은 버림 */ PT.set(e.pointerId,{r:"joy", ox:x, oy:y}); joyEl.style.left=x+"px"; joyEl.style.top=y+"px"; joyEl.classList.add("on"); ROOT.classList.add("joyOn"); joyMove(0,0); return; }
    PT.set(e.pointerId,{r:"look", x, y}); }
  function joyMove(dx, dy){ const d=Math.hypot(dx,dy), k=d>joyR?joyR/d:1; dx*=k; dy*=k; joyEl.firstChild.style.transform="translate("+dx+"px,"+dy+"px)"; let mx=dx/joyR, my=-dy/joyR; const m=Math.hypot(mx,my); if(m<0.12){ mx=my=0; } I.mx=mx; I.my=my; }
  function onMove(e){ if(!S.on) return; if(I.lock && e.pointerType==="mouse"){ I.lx+=e.movementX||0; I.ly+=e.movementY||0; return; } const p=PT.get(e.pointerId); if(!p) return; e.preventDefault();
    if(p.r==="joy"){ joyMove(e.clientX-p.ox, e.clientY-p.oy); return; }
    if(p.r==="look" || p.look){ I.lx+=e.clientX-p.x; I.ly+=e.clientY-p.y; p.x=e.clientX; p.y=e.clientY; } }
  function onUp(e){ if(I.lock && e.pointerType==="mouse"){ if(e.button===0) btnSet("fire",0); if(e.button===2) btnSet("slide",0); } const p=PT.get(e.pointerId); if(!p) return; PT.delete(e.pointerId);
    if(p.r==="joy"){ I.mx=I.my=0; joyEl.classList.remove("on"); if(![...PT.values()].some(q=>q.r==="joy")) ROOT.classList.remove("joyOn"); }
    if(p.r==="b"){ if(![...PT.values()].some(q=>q.r==="b" && q.b===p.b)) btnSet(p.b,0); } }
  const KM={KeyW:"f",ArrowUp:"f",KeyS:"b",ArrowDown:"b",KeyA:"l",ArrowLeft:"l",KeyD:"r",ArrowRight:"r"};
  function keyAx(){ const k=I.k; if(PT.size && [...PT.values()].some(q=>q.r==="joy")) return; I.mx=(k.r?1:0)-(k.l?1:0); I.my=(k.f?1:0)-(k.b?1:0); const m=Math.hypot(I.mx,I.my); if(m>1){ I.mx/=m; I.my/=m; } }
  function onKey(e, dn){ if(!S.on) return; if(KM[e.code]){ I.k[KM[e.code]]=dn; keyAx(); e.preventDefault(); return; }
    if(e.code==="Space"){ btnSet("jump", dn); e.preventDefault(); return; }
    if(e.code==="ShiftLeft"||e.code==="ShiftRight"||e.code==="KeyC"||e.code==="ControlLeft"){ btnSet("slide", dn); e.preventDefault(); return; }
    if(e.code==="KeyF"||e.code==="Enter"){ btnSet("fire", dn); e.preventDefault(); return; }
    if((e.code==="KeyE"||e.code==="KeyQ"||e.code==="KeyG") && cfg && (cfg.btns||[]).some(b=>b.b==="bal")){ btnSet("bal", dn); e.preventDefault(); return; }   /* (v775) 물총 아레나 = 물풍선 던지기 */
    if(dn && e.code==="Escape" && !I.lock){ confirmExit(); } }
  addEventListener("pointermove", onMove, {passive:false}); addEventListener("pointerup", onUp); addEventListener("pointercancel", onUp);
  addEventListener("keydown", e=>onKey(e,1)); addEventListener("keyup", e=>onKey(e,0));
  /* (v734 #52) 「게임을 그만할까요?」 창이 떠 있으면 키보드가 뒤의 게임으로 안 감 (과일 스페이스 · 4줄 팡 1~7 · 그림 글자) · Esc = 계속하기 */
  addEventListener("keydown", e=>{ if(!S.on || !ROOT) return; const c=ROOT.querySelector(".mgConf"); if(!c || !c.classList.contains("on")) return; e.stopImmediatePropagation(); if(e.key==="Escape"){ e.preventDefault(); const b=c.querySelector(".no"); if(b) b.click(); } else if(e.key!=="Tab" && e.key!=="Enter") e.preventDefault(); }, true);
  document.addEventListener("pointerlockchange", ()=>{ I.lock=!!ROOT && document.pointerLockElement===ROOT; if(!I.lock) btnSet("fire",0); });
  addEventListener("blur", ()=>{ if(S.on) resetI(); });
  const unstick=()=>{ if(!S.on) return; resetI(); if(joyEl){ joyEl.classList.remove("on"); } if(ROOT) ROOT.classList.remove("joyOn"); ROOT && ROOT.querySelectorAll(".mgB.dn").forEach(b=>b.classList.remove("dn")); };
  addEventListener("orientationchange", unstick); let lastW=innerWidth; addEventListener("resize", ()=>{ if(Math.abs(innerWidth-lastW)>40){ lastW=innerWidth; unstick(); } });   /* 가로 ↔ 세로 */ document.addEventListener("visibilitychange", unstick);
  try{ if(screen.orientation) screen.orientation.addEventListener("change", unstick); }catch(e){}

  function mkUI(def){ css(); let u=$$("mgUI"); if(u) u.remove(); u=document.createElement("div"); u.id="mgUI"; document.body.appendChild(u); ROOT=u; cfg=def.ui||{};
    const B=(cfg.btns||[]).map(b=>'<div class="mgB '+(b.cls||"")+'" data-b="'+b.b+'" style="'+b.st+'">'+b.ic+(b.t?'<small>'+b.t+'</small>':'')+'</div>').join("");
    u.innerHTML='<div class="mgHud"></div><div class="mgJoy"><i></i></div><div class="mgJoyH">여기를 끌어<br>움직여요</div>'+B+'<div class="mgTop"><button class="mgX">✕ 나가기</button><div class="mgTopR" style="flex:1"></div></div><div class="mgMsg"></div><div class="mgConf"><div>게임을 그만할까요?<br><small style="color:#9a7e63">이번 판 기록은 남지 않아요</small><br><button class="no">계속하기</button><button class="go">나가기</button></div></div>';
    joyEl=u.querySelector(".mgJoy");
    u.addEventListener("pointerdown", onDown, {passive:false});
    u.addEventListener("contextmenu", e=>e.preventDefault());
    u.querySelector(".mgX").onclick=()=>confirmExit();
    u.querySelector(".mgConf .no").onclick=()=>{ u.querySelector(".mgConf").classList.remove("on"); if(S.run && S.run.pause) S.run.pause(false); };
    u.querySelector(".mgConf .go").onclick=()=>{ u.querySelector(".mgConf").classList.remove("on"); exit(); };
    u.classList.add("on"); return u; }
  function confirmExit(){ if(!ROOT) return; try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){} ROOT.querySelector(".mgConf").classList.add("on"); if(S.run && S.run.pause) S.run.pause(true); resetI(); }
  let msgT=0; function msg(h, ms){ if(!ROOT) return; const m=ROOT.querySelector(".mgMsg"); m.innerHTML=h; m.classList.add("on"); clearTimeout(msgT); msgT=setTimeout(()=>m.classList.remove("on"), ms||1400); }

  /* ── 들어가기 · 나가기 ── */
  const AW={bowl:"#8a6fe0", fruit:"#ee5a63", c4:"#4f7df0", draw:"#2fa896", grid:"#5a64d8", card:"#a65bb8", arena:"#2f9fe0", hide:"#ff8a4c"};
  function curtain(k, on){ css(); let c=$$("mgCur"); if(!c){ c=document.createElement("div"); c.id="mgCur"; c.setAttribute("aria-hidden","true"); document.body.appendChild(c); }
    if(on){ if(c.dataset.k!==k){ c.dataset.k=k; const m=META[k]||{}; let p=""; try{ p=window.PUI && PUI.ic3 ? PUI.ic3("g_"+k) : ""; }catch(e){} c.style.setProperty("--aw", AW[k]||"#8a6fe0"); c.innerHTML='<i class="l"></i><i class="r"></i><div class="sg">'+(p?'<img alt="" src="'+p+'">':'<em>'+(m.ic||"🎮")+'</em>')+esc(m.nm||"")+'</div>'; } void c.offsetWidth; c.classList.add("on"); }
    else requestAnimationFrame(()=>requestAnimationFrame(()=>c.classList.remove("on"))); }
  function canEnter(){ try{ if(typeof F!=="undefined" && F.st!=="idle") return false; if(typeof trip!=="undefined" && trip.busy) return false; if(typeof TW!=="undefined" && TW.on) return false; }catch(e){} return !S.on && !S.busy; }
  function enter(k, opt){ const def=GM[k]; if(!def || !canEnter()) return false; S.busy=true; try{ SFX.ctx(); }catch(e){}
    try{ hero.path=[]; hero.moving=false; }catch(e){}
    curtain(k, true);
    setTimeout(()=>{ try{
        S.k=k; S.on=true; document.body.classList.add("mgOn"); try{ TOON.near(0); }catch(e){} resetI(); mkUI(def);   /* (v687) 섬의 「카메라 앞 비침」은 끔 — 게임 안에선 섬 그리기(updCam)가 멈춰 값이 남음 */
        try{ S.sun=[sun.intensity, sun.color.getHex()]; sun.intensity=.95; sun.color.setHex(0xfff0d8); TOON.light(); }catch(e){ S.sun=null; }   /* 툰 그림자 기준 = 낮 (섬이 밤이어도 게임은 밝게) */
        S.pr0=renderer.getPixelRatio(); const pr=Math.min(S.pr0, (typeof LOW!=="undefined" && LOW) ? 1 : 1.5); if(pr!==S.pr0){ renderer.setPixelRatio(pr); try{ TOON.resize(); }catch(e){} }
        S.api={I, ui:ROOT, hud:ROOT.querySelector(".mgHud"), topR:ROOT.querySelector(".mgTopR"), msg, sfx:SFX, nick:nick(), av:(typeof av!=="undefined"?Object.assign({},av):{}), opt:opt||{}, renderer, end:(r)=>result(k, r), low:typeof LOW!=="undefined" && LOW, restart:(o)=>restart(k, o)};
        PW.k=k; PW.s="m"; PW.r=""; PW.c=0; PW.x=0; pwSend(true);   /* (v754 4차 P3-mgfriend) 🎮 누가 하는지 */
        S.run=def.start(S.api); S.last=performance.now(); cancelAnimationFrame(S.raf); S.raf=requestAnimationFrame(frame);
        try{ if(window.HOUSE && HOUSE.vlPause) HOUSE.vlPause(true); }catch(e){}   /* (v753 P3-1) 게임 안 = 섬 친구 받기 멈춤 (내 칸엔 🎮 한 번) */
      }catch(e){ console.warn("MG", e); try{ window.GUARD && GUARD.report && GUARD.report("err", "MG "+k+" "+(e && e.message), {st:String(e && e.stack||"").slice(0,400)}); }catch(_){} leave(k); try{ toast("🎮 게임이 안 열렸어요 — 문 앞에서 한 번 더 눌러 봐요", 2400); }catch(_){} }
      S.busy=false; curtain(k, false); }, 300);
    return true; }
  /* (v684) QA: 게임에 들어갔다 나올 때마다(한 판 더 포함) 그 판의 도형이 GPU 에 남음 — 컬러팡 한 판 ≈ 20개, 아레나 ≈ 10개 (오래 하면 패드 탭이 다시 불러와짐)
     → 다 쓴 장면의 도형을 풀어 줌 (섬과 같이 쓰는 도형이어도 다음에 그릴 때 저절로 다시 올라가서 안전) */
  function freeScene(sc){ if(!sc || !sc.traverse) return; const seen=new Set(); try{ sc.traverse(o=>{ const g=o.geometry; if(g && !seen.has(g) && g.dispose){ seen.add(g); try{ g.dispose(); }catch(e){} } }); }catch(e){} }
  /* (v599) 같은 게임을 처음부터 (메뉴로 · 한 판 더) */
  function restart(k, o){ const def=GM[k]; if(!S.on || !def || S.out) return; try{ window.MST && MST.hide(); }catch(e){} $$("mgRes") && $$("mgRes").classList.remove("on"); try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){}
    keepProg(); const sc0=S.run && S.run.scene; try{ if(S.run && S.run.dispose) S.run.dispose(); }catch(e){} freeScene(sc0); resetI(); mkUI(def); S.api.ui=ROOT; S.api.hud=ROOT.querySelector(".mgHud"); S.api.topR=ROOT.querySelector(".mgTopR"); S.api.menu=false; S.api.opt=o||{}; S.run=null;
    try{ S.run=def.start(S.api); }catch(e){ console.warn("MG", e); try{ window.GUARD && GUARD.report && GUARD.report("err", "MG 다시 "+k+" "+(e && e.message), {st:String(e && e.stack||"").slice(0,400)}); }catch(_){} leave(k); } }
  function frame(now){ if(!S.on) return; S.raf=requestAnimationFrame(frame); const dt=Math.min(0.05, Math.max(0,(now-S.last)/1000)); S.last=now; step(dt, true); if(now-PW.chk>1000){ PW.chk=now; pwSend(false); } }
  function step(dt, show){ const R=S.run; if(!R) return; try{ R.tick(dt); }catch(e){ console.warn("MG tick", e); }
    I.jumpP=I.slideP=I.fireP=I.balP=0;
    if(show){ const cv=renderer.domElement, w=cv.clientWidth||innerWidth, h=cv.clientHeight||innerHeight; if(R.cam && Math.abs(R.cam.aspect-w/h)>1e-3){ R.cam.aspect=w/h; R.cam.updateProjectionMatrix(); }
      try{ const T=window.MST; if(T && T.on){ T.tick(dt); draw(T.scene, T.cam); }   /* (v757) 첫 화면 = 게임마다 자기 방 */ else if(R.render) R.render(renderer); else draw(R.scene, R.cam); }catch(e){ console.warn("MG draw", e); } } }
  /* 섬과 같은 툰 테두리 (TOON 의 깊이 테두리 후처리를 게임 장면에도) — 느린 기기는 테두리 없이 */
  function draw(sc, cm){ let T=null; try{ T=TOON; }catch(e){} if(T && T.edge && T.post){ try{ if(!T.rt) T.resize(); }catch(e){} }
    if(T && T.edge && T.rt && T.post){ const u=T.post.material.uniforms; u.n.value=cm.near; u.f.value=cm.far; renderer.setRenderTarget(T.rt); renderer.render(sc, cm); renderer.setRenderTarget(null); renderer.render(T.ps, T.pc); }
    else renderer.render(sc, cm); }
  /* (v762) 🧊 게임이 끝날 때 재질을 버리면 그래픽 프로그램도 지워져, 들어갈 때마다 다시 만드느라 0.4초(PC) 굳었음 → 한 번 만든 것은 남겨 둠 (종류 수십 개 · 크기 작음) */
  function keepProg(){ try{ (renderer.info.programs||[]).forEach(p=>{ if(!p._hyKeep){ p._hyKeep=1; p.usedTimes++; } }); }catch(e){} }
  /* (v762) 🧹 정리는 한곳에서 — 전엔 게임이 열리다 실패하면 게임 화면만 남고 「나가기」도 안 들었음(앱이 멈춘 것처럼) · 나가기를 연타하면 정리가 두 번 돎 */
  function leave(ck){ keepProg(); const sc0=S.run && S.run.scene; try{ if(S.run && S.run.dispose) S.run.dispose(); }catch(e){ console.warn(e); } freeScene(sc0); try{ window.MST && MST.drop(); }catch(e){} S.run=null; S.on=false; cancelAnimationFrame(S.raf); PW.k=""; pwSend(true); try{ if(window.HOUSE && HOUSE.vlPause) HOUSE.vlPause(false); }catch(e){}   /* (v753 P3-1) 섬 친구 받기 다시 */
      $$("mgRes") && $$("mgRes").classList.remove("on"); const u=ROOT||$$("mgUI"); if(u) u.remove(); ROOT=null; document.body.classList.remove("mgOn"); resetI();
      try{ if(S.sun){ sun.intensity=S.sun[0]; sun.color.setHex(S.sun[1]); TOON.light(); S.sun=null; } }catch(e){}
      try{ renderer.setRenderTarget(null); renderer.autoClear=true; if(S.pr0 && renderer.getPixelRatio()!==S.pr0) renderer.setPixelRatio(S.pr0); resize(); }catch(e){}
      try{ dirty=true; last=performance.now(); }catch(e){} try{ drawLabels(); }catch(e){} S.out=0; }
  function exit(){ if(!S.on){ if(ROOT && !S.busy) leave(S.k); return; } if(S.out) return; S.out=1; const ck=S.k; curtain(ck, true); try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){}
    setTimeout(()=>{ try{ leave(ck); }finally{ S.out=0; S.on=false; curtain(ck, false); } }, 300); }

  /* ── 결과 창 ── r = {k, title, sub, rows:[[이름, 오른쪽 글, me]], coins, upd(best,tot)} ── */
  function result(k, r){ const def=GM[k]; if(!S.on) return; css(); try{ if(document.pointerLockElement) document.exitPointerLock(); }catch(e){}
    const got=finish(k, r.coins|0, r.upd); let el=$$("mgRes"); if(!el){ el=document.createElement("div"); el.id="mgRes"; document.body.appendChild(el); }
    const rows=(r.rows||[]).map((x,i)=>'<tr class="'+(x[2]?"me":"")+'"><td>'+(i<3?["🥇","🥈","🥉"][i]:(i+1)+".")+' '+esc(x[0])+'</td><td class="r">'+x[1]+'</td></tr>').join("");
    const left=payLeft(k);
    el.innerHTML='<div class="bx"><h3>'+r.title+'</h3><div class="sub">'+(r.sub||"")+'</div>'+(rows?'<table>'+rows+'</table>':'')+(r.extra||"")+
      (got>0?'<div class="coin">🪙 +'+got+' <small>(오늘 '+(DAY_PAY-left)+'/'+DAY_PAY+'판)</small></div>':'<div class="sub" style="margin-top:10px">오늘 🪙 상은 다 받았어요 — 그래도 기록은 남아요!</div>')+
      '<div><button class="out">🏝 섬으로</button>'+(def.menu?'<button class="mn">'+def.ic+' 메뉴</button>':'')+'<button class="go">🔁 한 판 더</button></div></div>';
    el.classList.add("on"); try{ SFX.win(); }catch(e){}
    el.querySelector(".out").onclick=()=>{ el.classList.remove("on"); exit(); };
    el.querySelector(".go").onclick=()=>{ el.classList.remove("on"); restart(k, Object.assign({}, S.api && S.api.opt, r.again||{})); };
    if(def.menu) el.querySelector(".mn").onclick=()=>{ el.classList.remove("on"); restart(k, {}); };
    return got; }

  /* ── (v753) 0-4 ④ 게임 파일 받는 동안 「준비 중」 카드 · 실패면 「다시」 카드 (#mgLob 같은 틀 · 시안 P0b-m1) ── */
  let waitK="", waitT=0;
  function lobEl(){ css(); let el=$$("mgLob"); if(!el){ el=document.createElement("div"); el.id="mgLob"; document.body.appendChild(el); } return el; }
  /* (v754 · 4차 시안 P0b-m1) 가운데 큰 카드 대신 섬 단추 줄의 작은 알약 #mgPill — 돈 칸(#ihRes) 바로 왼쪽 · 같은 높이 · 받는 중에도 섬은 그대로 움직임 */
  let pillT=0;
  function pillEl(){ css(); let p=$$("mgPill"); if(!p){ p=document.createElement("div"); p.id="mgPill"; p.setAttribute("role","status"); p.setAttribute("aria-live","polite"); document.body.appendChild(p); } return p; }
  function pillPlace(p){ const r=$$("ihRes") && $$("ihRes").getBoundingClientRect(); if(r && r.width){ p.style.top=Math.round(r.top+(r.height-p.offsetHeight)/2)+"px"; p.style.right=Math.round(innerWidth-r.left+6)+"px"; } else { p.style.top="calc(68px + env(safe-area-inset-top))"; p.style.right="12px"; } }
  function pill(k, st){ const p=pillEl(); clearTimeout(pillT); p.className="on"+(st==="load"?"":" "+st); p.dataset.st=st; p.dataset.k=k;
    p.innerHTML='<span class="gi">🎮</span><span class="tx">'+(st==="ok"?"받았어요":st==="fail"?"다시 받기":"받는 중")+'</span>'+(st==="load"?'<span class="bars"><i></i><i></i><i></i></span>':st==="ok"?'<b>✓</b>':'<b>↻</b>');
    p.setAttribute("aria-label", META[k] ? META[k].nm+" "+p.querySelector(".tx").textContent : p.querySelector(".tx").textContent);
    p.onclick=st==="fail" ? e=>{ e.stopPropagation(); wait(k); } : null; pillPlace(p);
    if(st==="ok") pillT=setTimeout(()=>{ p.className=""; delete p.dataset.st; }, 1500); }
  function waitHide(){ const p=$$("mgPill"); if(p && p.dataset.st==="load"){ p.className=""; delete p.dataset.st; } }
  function waitEnd(){ waitK=""; clearTimeout(waitT); waitHide(); }
  function waitCard(k, fail){ pill(k, fail ? "fail" : "load"); }
  function nearDoor(k){ try{ const D=DOOR[k], h=window.HOUSE && HOUSE.hero && HOUSE.hero(); if(!D || !h || !h.g) return true; return Math.hypot(D[0]-h.g.position.x, D[1]-h.g.position.z)<7; }catch(e){ return true; } }
  function wait(k){ waitK=k; clearTimeout(waitT); waitCard(k, false);
    waitT=setTimeout(()=>{ if(waitK===k) waitCard(k, true); }, 25000);   /* 아주 느린 와이파이 — 25초면 「다시」 카드 (그 뒤에 다 받으면 그대로 로비) */
    need(k).then(()=>{ if(waitK===k){ pill(k, "ok"); if(nearDoor(k)) lobby(k); else waitK=""; } }, e=>{   /* 받는 동안 문에서 멀리 갔으면 알약만 (다음에 문 앞에서 바로) */ console.warn(e && e.message); if(waitK===k){ clearTimeout(waitT); waitCard(k, true); } }); }

  /* ── 입구 안내 창 (게임 고르기 전) ── */
  function lobby(k){ const def=GM[k]; if(!def){ if(META[k] && !S.on) wait(k); return; }   /* (v753) 아직 안 받은 게임 = 받고 나서 */
    if(def.menu){ const w=waitK===k, ok=enter(k, {}); if(w && ok){ waitK=""; clearTimeout(waitT); setTimeout(()=>{ if(!waitK) waitHide(); }, 260); } else waitEnd(); return; }   /* (v599) 자기 메뉴 화면이 있는 게임은 바로 · (v753) 「준비 중」 카드는 화면이 어두워진 뒤 닫음 */
    waitEnd(); const el=lobEl();
    const r=rec(), b=r.b[k]||{}, t=r.t[k]||{}, opt={}; (def.opts||[]).forEach(o=>{ let v=null; try{ v=(store("hyeng_proto_mgopt")||{})[k+"."+o.k]; }catch(e){} opt[o.k]=v!=null?v:o.d; });
    const draw=()=>{ const left=payLeft(k);
      el.innerHTML='<div class="bx"><h3>'+def.ic+' '+def.nm+'</h3><div class="sub">'+def.tag+'</div><div class="hero" style="background:'+def.bg+'">'+def.big+'</div><ul>'+def.how.map(h=>'<li><b>'+h[0]+'</b>'+h[1]+'</li>').join("")+'</ul>'+
        (def.opts||[]).map(o=>'<div class="sub" style="margin-top:6px">'+o.t+'</div><div class="opt">'+o.v.map(v=>'<button data-o="'+o.k+'" data-v="'+v[0]+'" class="'+(String(opt[o.k])===String(v[0])?"on":"")+'">'+v[1]+'</button>').join("")+'</div>').join("")+
        '<div class="bst">'+(def.bestTxt?def.bestTxt(b,t):"")+'<br>오늘 🪙 상: '+(left>0?'<b>'+left+'판</b> 남음 ('+def.payTxt+')':'다 받았어요 (기록 도전은 계속!)')+'</div>'+
        '<div><button class="no">돌아가기</button><button class="go">▶ 시작!</button></div></div>';
      el.querySelectorAll("[data-o]").forEach(bn=>bn.onclick=()=>{ const v=bn.dataset.v; opt[bn.dataset.o]=(v==="1"||v==="0")?+v:v; try{ const s=store("hyeng_proto_mgopt")||{}; s[k+"."+bn.dataset.o]=opt[bn.dataset.o]; store("hyeng_proto_mgopt", s); }catch(e){} draw(); });
      el.querySelector(".no").onclick=()=>el.classList.remove("on");
      el.querySelector(".go").onclick=()=>{ el.classList.remove("on"); enter(k, Object.assign({}, opt)); }; };
    draw(); el.classList.add("on"); }

  /* ── 섬 놀이 공원 입구 양옆 게임 타워 2채 ── */
  const SPOT={}, DG={}, DOOR={}, DOOR_V=(window.BLD && !BLD.off()) ? {card:2.06, draw:1.98, fruit:1.88, c4:1.8, bowl:1.88, arena:2.4, grid:1.98} : {card:1.99, draw:1.89, fruit:1.79, c4:1.71, bowl:1.78, arena:2.33, grid:1.89}, DOOR_U={bowl:-.7};
  let DOOR_GEO=null; const DOOR_G=()=>DOOR_GEO||(DOOR_GEO=new THREE.PlaneGeometry(1.35,2.0));
  let glowK="", glowT=0;
  /* (v749) 가까운 게임 집 문 빛 — k = 지금 가까운 게임(없으면 "") · 반환 = 그리는 중인지 (섬이 다시 그리게) */
  function glow(k, dt){ glowT+=dt||0; if(k && k!==glowK && DG[k]){ try{ SFX.tone(988,.08,"triangle",.035); SFX.tone(1319,.16,"triangle",.035,0,.07); }catch(e){} } glowK=k||""; let on=false;
    Object.keys(DG).forEach(n=>{ const D=DG[n], to=n===glowK ? 1 : 0; D.v+=(to-D.v)*Math.min(1,(dt||.016)*(to?10:12)); if(D.v<.02 && !to){ D.v=0; if(D.m.visible) D.m.visible=false; return; }
      D.m.visible=true; D.m.material.opacity=D.v*(.74+.14*Math.sin(glowT*5.5)); D.m.scale.set(1, .97+.03*Math.sin(glowT*5.5), 1); on=true; }); return on; }
  const GATES=[{k:"arena", at:[46.5,11.5], face:Math.PI*.12}, {k:"grid", at:[65.5,11.5], face:-Math.PI*.12}, {k:"card", at:null, face:-Math.PI/2, sp:"mgCard"}, {k:"draw", at:null, face:-Math.PI/2, sp:"mgDraw"}, {k:"fruit", at:null, face:0, sp:"mgFruit"}, {k:"c4", at:null, face:Math.PI, sp:"mgC4"}, {k:"bowl", at:null, face:Math.PI/2, sp:"mgBowl"}, {k:"hide", at:null, face:0}];   /* (v789) hide = 놀이 공원의 집 (자리·문은 isle.js 가 정함) */   /* (v635) 🎨 그림 공방 = 놀이 섬 동쪽 */   /* (v633) 🃏 카드 카페 = 새 섬 놀이 섬 가운데만 */
  function build(ctx){ const {G, OX, OZ, busy, cols, vcMerge}=ctx; if(!vcMerge) return; const L=[], GL=[], QY=new THREE.Quaternion(), UPV=new THREE.Vector3(0,1,0);
    { const SPm=ctx.MAP && ctx.MAP.spots; if(SPm && SPm.mgArena){ GATES[0].at=SPm.mgArena; GATES[1].at=SPm.mgGrid; GATES[0].face=GATES[1].face=Math.PI; } GATES.forEach(g=>{ if(g.sp) g.at=(SPm && SPm[g.sp]) || null; }); }   /* (v607~) 새 섬 5판 = 🎡 놀이 섬 */
    const add=(geo, col, x, y, z, o)=>{ o=o||{}; const m=new THREE.Matrix4(), q=new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx||0, o.ry||0, o.rz||0)); if(o.f) q.premultiply(QY.setFromAxisAngle(UPV, o.f));   /* (v757) 건물 방향은 바깥에서 돌림 — 전엔 rx·ry 가 섞여 카드 카페 문 위 둥근 판·차양이 비스듬히 튀어나와 있었음 */ m.compose(new THREE.Vector3(x,y,z), q, new THREE.Vector3(o.sx||1,o.sy||1,o.sz||1)); (o.glow?GL:L).push({g:geo, col, m}); };
    const SGN=[];
    const BX=(w,h,d)=>new THREE.BoxGeometry(w,h,d), CY=(a,b,h,n)=>new THREE.CylinderGeometry(a,b,h,n||20), SP=(r)=>new THREE.SphereGeometry(r,18,12);
    const SEG=[]; GATES.forEach(g=>{ if(!g.at || !(GM[g.k] || META[g.k])) return; const i0=L.length; const [gx,gz]=g.at, X=gx+OX, Z=gz+OZ, f=g.face, c=Math.cos(f), s=Math.sin(f), P=(u,y,v,geo,col,o)=>{ o=Object.assign({},o||{}); o.f=f; add(geo,col, X+u*c+v*s, y, Z-u*s+v*c, o); };
      busy.push([gx,gz,4.2]); cols.push([X,Z,2.3]);
      ctx.disc && ctx.disc(gx,gz,3.3,g.k==="arena"?0xbfe6ff:g.k==="draw"?0xffe2c4:g.k==="fruit"?0xd8f5c8:g.k==="c4"?0xcfdcff:g.k==="bowl"?0xe3d6ff:0xd6d0ff,1);
      /* (v757) 🏠 마을 건물과 같은 부품으로 지은 몸 (town-bld.js) */
      let bd=false; if(window.BLD && !BLD.off()){ const n0=L.length, n1=GL.length; try{ const M0=new THREE.Matrix4().makeRotationY(f).setPosition(X,0,Z), K=BLD.kit((geo,col,m)=>L.push({g:geo, col, m:new THREE.Matrix4().multiplyMatrices(M0,m)}), {seed:41+g.k.charCodeAt(0)*3+g.k.length}); bd=BLD.game(g.k, K, (u,y,v,geo,col,o)=>P(u,y,v,geo,col,o)); if(bd) K.signs.forEach(s2=>SGN.push(Object.assign({},s2,{m:new THREE.Matrix4().multiplyMatrices(M0,s2.m)}))); }catch(e){ console.warn("bld", g.k, e); bd=false; L.length=n0; GL.length=n1; } }
      if(bd) SPOT[g.k]=[X, {card:4.2,draw:4.2,fruit:4.6,c4:5.2,bowl:5.0,arena:3.9,grid:3.9}[g.k]||4.2, Z];
      else if(g.k==="card"){   /* (v633) 🃏 카드 카페 — 크림색 집 · 4색 줄무늬 차양 · 지붕 위 부채꼴 카드 4장(빛남) · 창문 · 문 · 입간판 */
        P(0,1.5,0, BX(4.4,3,3.8), 0xfff1dc); P(0,.12,0, BX(4.6,.24,4), 0x8a5a3c); P(0,3.12,0, BX(4.7,.26,4.1), 0x5b3a7a); P(0,3.34,0, BX(4.3,.18,3.7), 0x7a4fa0);
        for(let i=0;i<8;i++) P(-1.925+i*.55,2.62,2.25, BX(.55,.16,.95), [0xff5a5f,0xffc83d,0x3fc46a,0x3ea2ff][i%4], {rx:.42});
        P(0,1.0,1.92, BX(1.2,1.9,.12), 0x6e4430); P(0,1.95,1.92, CY(.6,.6,.12,18,1,false), 0x6e4430, {rx:Math.PI/2}); P(.38,1.0,2.0, SP(.07), 0xffd36b);
        [-1.45,1.45].forEach(u=>{ P(u,1.55,1.92, BX(1.05,.95,.1), 0xffe9a8, {glow:1}); P(u,1.55,1.95, BX(.08,.95,.06), 0x8a5a3c); P(u,1.55,1.95, BX(1.05,.08,.06), 0x8a5a3c); P(u,1.0,2.02, BX(1.2,.1,.22), 0x8a5a3c); });
        [[0xff5a5f,-.42],[0xffc83d,-.14],[0x3fc46a,.14],[0x3ea2ff,.42]].forEach(([cc,a],i)=>{ P(Math.sin(a)*.9,4.35+Math.cos(a)*.35-.35,.0+i*.02, BX(.95,1.35,.06), 0xfff8ea, {rz:-a}); P(Math.sin(a)*.9,4.35+Math.cos(a)*.35-.35,.04+i*.02, BX(.8,1.2,.04), cc, {rz:-a, glow:1}); });
        P(0,3.55,0, CY(.08,.1,.6,8), 0x8a5a3c);
        P(2.7,.55,2.1, BX(.7,1.0,.08), 0x3b2433, {rx:-.18}); P(2.7,.62,2.15, BX(.55,.7,.04), 0xffe14d, {rx:-.18, glow:1});
        SPOT.card=[X,4.2,Z];
      } else if(g.k==="draw"){   /* (v635) 🎨 그림 공방 — 하얀 벽 · 물감 흘러내림 · 파란 문 · 동그란 창 · 지붕 위 이젤(그림: 해·언덕·집) · 큰 연필 · 물감 통 */
        P(0,.12,0, BX(4.4,.24,3.9), 0x8a5a3c); P(0,1.55,0, BX(4.2,2.9,3.6), 0xfffaf0); P(0,3.1,0, BX(4.5,.24,3.9), 0x5b3a7a); P(0,3.28,0, BX(4.1,.14,3.5), 0x7a4fa0);
        const PC=[0xff5a5f,0xffd23f,0x3fc46a,0x3ea2ff,0x9a6bff,0xff9a3d];
        for(let i=0;i<8;i++){ const hh=.35+((i*37)%5)*.12; P(-1.85+i*.53,2.98-hh/2,1.82, BX(.36,hh,.06), PC[i%6]); P(-1.85+i*.53,2.98-hh,1.83, SP(.18), PC[i%6], {sz:.35}); }
        P(0,1.0,1.82, BX(1.15,1.85,.12), 0x3ea2ff); P(0,1.0,1.9, BX(.95,1.65,.04), 0x5ab8ff); P(.36,1.0,1.94, SP(.07), 0xffd36b);
        [-1.45,1.45].forEach(u=>{ P(u,1.5,1.83, SP(.5), 0x8a5a3c, {sz:.12}); P(u,1.5,1.86, SP(.42), 0xffe9a8, {sz:.1, glow:1}); });
        [-.85,.85].forEach((u,j)=>P(u,4.25,-.35, BX(.12,2.5,.12), 0x8a5a3c, {rz:j?-.12:.12})); P(0,4.0,-.75, BX(.12,1.9,.12), 0x6e4430); P(0,3.75,0, BX(2.4,.12,.45), 0x8a5a3c);
        P(0,4.65,-.2, BX(2.5,1.85,.08), 0x8a5a3c); P(0,4.65,-.14, BX(2.3,1.65,.06), 0xffffff);
        P(-.65,5.05,-.09, SP(.28), 0xffd23f, {sz:.12, glow:1}); P(.35,4.15,-.09, SP(.85), 0x3fc46a, {sy:.42, sz:.08, glow:1}); P(.55,4.55,-.08, BX(.42,.34,.04), 0xff5a5f, {glow:1}); P(.55,4.78,-.075, BX(.5,.14,.04), 0x9a6bff, {rz:.0, glow:1}); P(.45,5.1,-.08, SP(.2), 0x7fe0ff, {sz:.12, glow:1});
        P(2.5,1.6,1.25, CY(.22,.22,2.7,6), 0xffd23f); P(2.5,3.22,1.25, new THREE.ConeGeometry(.22,.55,6), 0xf3c99b); P(2.5,3.44,1.25, SP(.075), 0x3b2433); P(2.5,.32,1.25, CY(.23,.23,.18,6), 0xc8c8d0); P(2.5,.13,1.25, CY(.22,.22,.22,6), 0xff7eb6);
        P(-2.45,.27,1.55, CY(.36,.3,.52,14), 0x3ea2ff); P(-2.45,.55,1.55, CY(.33,.33,.04,14), 0xff5a5f, {glow:1}); P(-2.1,.18,2.0, CY(.25,.21,.36,12), 0xffd23f); P(-2.1,.37,2.0, CY(.23,.23,.03,12), 0x3fc46a, {glow:1});
        SPOT.draw=[X,4.2,Z];
      } else if(g.k==="fruit"){   /* (v636) 🍉 과일 가게 — 노란 벽 · 수박 지붕(둥근 초록 + 빨간 띠) · 빨강·하양 차양 · 과일 진열대 · 지붕 위 큰 체리 2알 · 📟 형광판 간판 */
        P(0,.12,0, BX(4.4,.24,3.7), 0x8a5a3c); P(0,1.4,0, BX(4.1,2.6,3.4), 0xfff2c4);
        P(0,2.72,0, SP(2.35), 0x38b25a, {sy:.62}); P(0,2.72,0, CY(2.36,2.36,.32,28), 0xff4d5e); P(0,2.9,0, CY(2.2,2.36,.06,28), 0xfff6e8);
        for(let i=0;i<7;i++){ const a=i/7*Math.PI*2; P(Math.cos(a)*1.55,3.55,Math.sin(a)*1.55, SP(.42), 0x1d6e35, {sy:.5, ry:-a}); }
        for(let i=0;i<8;i++) P(-1.84+i*.525,2.25,1.95, BX(.52,.14,.8), i%2?0xffffff:0xff4d5e, {rx:.4});
        P(0,.95,1.72, BX(1.1,1.75,.1), 0x6e4430); P(.36,.95,1.79, SP(.07), 0xffd36b);
        [-1.45,1.45].forEach((u,j)=>{ P(u,.55,1.95, BX(1.05,.7,.5), 0xb07a50); [[0xff9a3d,-.3],[0xf2453d,0],[0xffd84a,.3]].forEach(([cc,du],k)=>P(u+du,1.02,1.95+(k%2)*.08, SP(.17), j?[0x9466ee,0x38b25a,0xff4d5e][k]:cc)); });
        [[-.45,0],[.45,.25]].forEach(([u,dz])=>{ P(u,4.55,dz, SP(.55), 0xe8344e, {glow:1}); P(u-.15,4.75,dz-.2, SP(.13), 0xffffff, {glow:1}); });
        P(0,5.35,.1, BX(.08,.9,.08), 0x3f9a4a, {rz:.5}); P(.22,5.32,.2, BX(.08,.9,.08), 0x3f9a4a, {rz:-.45}); P(.08,5.75,.1, SP(.24), 0x4cc36a, {sx:1.6, sy:.5});
        P(2.55,1.25,1.4, BX(.12,2.5,.12), 0x3b2433); P(2.55,2.35,1.48, BX(1.0,.7,.08), 0x06090f); P(2.55,2.35,1.53, BX(.84,.12,.02), 0x3dff9a, {glow:1}); P(2.55,2.5,1.53, BX(.6,.08,.02), 0xff5ce1, {glow:1}); P(2.55,2.2,1.53, BX(.7,.08,.02), 0xffe14d, {glow:1});
        SPOT.fruit=[X,4.6,Z];
      } else if(g.k==="c4"){   /* (v637) 🔴 4줄 탑 — 하늘색 집 · 지붕 위 큰 파란 판(빨강·노랑 알 · 4알 줄이 빛남) · 노란 줄무늬 · 문 */
        P(0,.12,0, BX(4.3,.24,3.5), 0x8a5a3c); P(0,1.2,0, BX(4,2.2,3.2), 0xeaf0ff); P(0,2.38,0, BX(4.2,.2,3.4), 0x2a4fd0);
        for(let i=0;i<5;i++) P(-1.6+i*.8,1.2,1.62, BX(.36,2.1,.05), 0xffd23f);
        P(0,.95,1.64, BX(1.1,1.7,.1), 0x2a4fd0); P(.35,.95,1.71, SP(.07), 0xffd36b);
        P(0,3.9,.2, BX(3.7,2.9,.34), 0x3b6cff); [-1.95,1.95].forEach(u=>P(u,3.4,.2, BX(.22,3.9,.5), 0x2a4fd0)); P(0,2.55,.2, BX(4.2,.2,.7), 0xffc83d);
        const PAT=["ryry","yrry","ryyr"]; for(let r=0;r<3;r++) for(let c=0;c<4;c++){ const k=PAT[r][c], hot=(r===2-c+0 && c<3)||false; P(-1.26+c*.84, 3.05+r*.84, .4, SP(.33), k==="r"?0xff4d5e:0xffd23f, {sz:.3, glow:1}); }
        [[0,0],[1,1],[2,2]].forEach(([c,r])=>P(-1.26+c*.84, 3.05+r*.84, .5, SP(.14), 0xffffff, {sz:.3, glow:1}));
        P(1.5,5.75,.2, SP(.5), 0xff4d5e, {sz:.3, glow:1}); P(1.5,5.75,.32, SP(.2), 0xffffff, {sz:.2, glow:1}); P(.9,5.6,.2, SP(.35), 0xffd23f, {sz:.3, glow:1});
        SPOT.c4=[X,5.2,Z];
      } else if(g.k==="bowl"){   /* (v638) 🎳 볼링장 — 보라 집 · 지붕 위 큰 볼링 핀 + 공 · 앞벽에 큰 다트판 · 네온 줄 */
        P(0,.12,0, BX(4.4,.24,3.7), 0x8a5a3c); P(0,1.35,0, BX(4.1,2.5,3.4), 0x5b3aff); P(0,2.68,0, BX(4.3,.18,3.6), 0x3a2290);
        P(0,2.4,1.72, BX(4.1,.08,.04), 0xff5ce1, {glow:1}); P(0,.42,1.72, BX(4.1,.08,.04), 0x3dff9a, {glow:1});
        P(-.7,.95,1.71, BX(1.0,1.7,.1), 0x1d1640); P(-.38,.95,1.78, SP(.07), 0xffd36b);
        [[1.0,0xffffff],[.82,0x2b2233],[.62,0xff4d5e],[.48,0x3fc46a],[.3,0xffd84a],[.14,0xff4d5e]].forEach(([r,cc],i)=>P(1.1,1.45,1.72+i*.012, SP(r*.62), cc, {sz:.04, glow:i>=2?1:0}));
        P(.0,3.15,-.3, SP(.62), 0xfffaf2, {sy:1.25}); P(0,3.95,-.3, CY(.26,.36,.6,16), 0xfffaf2); P(0,4.45,-.3, SP(.36), 0xfffaf2); [4.0,4.15].forEach(y=>P(0,y,-.3, CY(.29,.3,.07,16), 0xff4d5e));
        P(1.25,3.35,.5, SP(.62), 0xff5ce1, {glow:1}); [[1.05,3.6,.98],[1.3,3.68,1.05],[1.18,3.4,1.1]].forEach(([u,y,v])=>P(u,y,v, SP(.09), 0x1d1640));
        P(-1.4,3.0,.6, SP(.4), 0xfffaf2, {sy:1.2}); P(-1.4,3.55,.6, SP(.22), 0xfffaf2); P(-1.4,3.42,.6, CY(.17,.18,.05,12), 0xff4d5e);
        SPOT.bowl=[X,5.0,Z];
      } else if(g.k==="arena"){   /* 💦 물총 아레나 — 둥근 경기장 · 줄무늬 · 문 · 꼭대기 큰 물방울 · 옆에 큰 물총 */
        P(0,1.3,0, CY(2.1,2.25,2.6,28), 0x5ab8ff); P(0,2.68,0, CY(2.18,2.18,.18,28), 0xffffff); P(0,1.0,0, CY(2.27,2.3,.22,28), 0xffffff);
        P(0,3.15,0, CY(1.75,2.1,.8,28), 0x3d8fe0); P(0,3.62,0, CY(1.8,1.8,.16,28), 0xffd23f);
        P(0,4.7,0, SP(.95), 0x7fe0ff, {sy:1.0, glow:1}); P(0,5.85,0, new THREE.ConeGeometry(.66,1.25,18), 0x7fe0ff, {glow:1}); P(.32,4.95,.72, SP(.22), 0xffffff, {glow:1});
        P(0,.95,2.05, BX(1.35,1.9,.5), 0x2a3550); P(0,1.95,2.12, CY(.68,.68,.5,18,1,false), 0x2a3550, {rx:Math.PI/2}); P(0,2.1,2.35, BX(1.9,.32,.2), 0xffd23f);
        [-1,1].forEach(k=>P(k*.95,1.1,2.25, BX(.26,2.2,.26), 0xff8466));
        /* 큰 물총 (주황 몸 · 파란 물통 · 손잡이) */
        P(-2.5,2.2,.8, BX(.5,.55,1.9), 0xff9a3d, {rx:-.2}); P(-2.5,2.75,.6, CY(.33,.33,.95,16), 0x46b3ff, {rx:Math.PI/2-.2}); P(-2.5,1.75,.2, BX(.36,.75,.36), 0xff9a3d, {rx:.3}); P(-2.5,2.42,1.85, CY(.11,.14,.5,10), 0xffd23f, {rx:Math.PI/2-.2});
        [0,1,2,3,4,5,6,7].forEach(i=>{ const a=i/8*Math.PI*2; P(Math.cos(a)*2.24,1.6,Math.sin(a)*2.24, BX(.12,.9,.12), 0xffffff, {ry:-a}); });
        SPOT.arena=[X,3.9,Z];
      } else {   /* 🟦 발판 게임 — 남색 네모 건물 · 앞면 LED 칸(파랑·초록·빨강) · 지붕 빛 테두리 · 위에 떠 있는 발판 3장 */
        P(0,1.7,0, BX(4,3.4,3.6), 0x2c2f5a); P(0,3.48,0, BX(4.2,.18,3.8), 0x1d1f3d);
        const T=[0x46b3ff,0x46b3ff,0x5ee36b,0x46b3ff,0xff4d6d,0x46b3ff,0x5ee36b,0x46b3ff,0x46b3ff,0xff4d6d,0x46b3ff,0x5ee36b,0x46b3ff,0x46b3ff,0x46b3ff,0x5ee36b];
        for(let i=0;i<4;i++) for(let j=0;j<4;j++){ if(j<2 && (i===1||i===2)) continue; P(-1.35+i*.9, .55+j*.78, 1.82, BX(.78,.66,.06), T[i*4+j], {glow:1}); }
        P(0,1.0,1.84, BX(1.5,1.9,.06), 0x0f1024);
        [[-2.05,0],[2.05,0]].forEach(([u])=>P(u,3.58,0, BX(.1,.1,3.8), 0x7fe0ff, {glow:1})); [[1.85],[-1.85]].forEach(([v])=>P(0,3.58,v, BX(4.2,.1,.1), 0x7fe0ff, {glow:1}));
        [[0,4.45,0,0x46b3ff,.2],[-.9,5.05,.3,0x5ee36b,-.25],[.85,5.6,-.2,0xff4d6d,.35]].forEach(([u,y,v,cc,r])=>{ P(u,y,v, BX(1.1,.16,1.1), cc, {glow:1, ry:r}); P(u,y-.11,v, BX(1.16,.06,1.16), 0x1d1f3d, {ry:r}); });
        P(0,4.05,0, CY(.08,.08,1.3,8), 0x9aa0c8);
        SPOT.grid=[X,3.9,Z];
      }
      /* (v749) 🚪 문 빛 — 가까이 가면 그 게임 집 문이 빛나며 「띠링」 (MG.glow · isle-hud 가 매 프레임 가장 가까운 것을 알려 줌) · 평소엔 안 그림 */
      { const v=DOOR_V[g.k]||1.9, u=DOOR_U[g.k]||0, gm=new THREE.Mesh(DOOR_G(), new THREE.MeshBasicMaterial({color:0xffd23f, transparent:true, opacity:0, depthWrite:false, toneMapped:false}));
        gm.position.set(X+u*c+v*s, 1.0, Z-u*s+v*c); gm.rotation.y=f; gm.visible=false; gm.renderOrder=3; gm.name="mgDoor_"+g.k; G.add(gm); DG[g.k]={m:gm, v:0}; DOOR[g.k]=[X+u*c+(v+.6)*s, Z-u*s+(v+.6)*c]; } SEG.push([g.k, i0, L.length]); });
    /* (v767) 사용자 「모순적인 부분들도 찾아서」 — 오락실 집은 한 덩어리라 못 흐려지고 나만 보라색 그림자로 보였음(가게·학교는 건물이 흐려짐) → 집마다 따로 두어 가리면 그 집만 흐려짐 */
    const BG=window.BLD && !BLD.off(), used=new Set(); SEG.forEach(([k,i0,i1])=>{ if(i1<=i0) return; const gm=vcMerge(L.slice(i0,i1)); gm.name="mgGate_"+k; gm.userData.solo=1; for(let i=i0;i<i1;i++) used.add(i); try{ if(BG) BLD.ground(gm); }catch(e){} G.add(gm); });
    { const rest=L.filter((q,i)=>!used.has(i)), r=new THREE.Group(); r.name="mgGates"; if(rest.length){ const rm=vcMerge(rest); try{ if(BG) BLD.ground(rm); }catch(e){} r.add(rm); } G.add(r); }
    try{ if(BG){ const sm=BLD.signMesh(SGN); if(sm) G.add(sm); } }catch(e){}
    if(GL.length){ const gm=vcMerge(GL, new THREE.MeshBasicMaterial({vertexColors:true, toneMapped:false})); gm.castShadow=false; gm.receiveShadow=false; G.add(gm); } }
  function walkNear(p, then){ try{ const x=Math.floor(p[0]), z=Math.floor(p[2]); let best=null; for(let r=2;r<6 && !best;r++) for(let dx=-r;dx<=r && !best;dx++) for(let dz=-r;dz<=r;dz++){ if(Math.max(Math.abs(dx),Math.abs(dz))!==r) continue; if(!ISLE.blocked(x+dx,z+dz)){ best=[x+dx,z+dz]; break; } }
      const hp=hero.g.position; if(Math.hypot(hp.x-p[0],hp.z-p[2])<4.2 || !best){ then(); return; } walkTo(best[0],best[1],then); }catch(e){ then(); } }
  /* (v749) 이름표 = 문 앞(지붕 높이) · 가까움은 문에서 잼 — 아레나 문 앞이 볼링장 한가운데보다 가까워서 「🎳 볼링」 단추가 뜨던 것 (게임 집끼리 붙어 있음) */
  function labels(L){ GATES.forEach(g=>{ const p=SPOT[g.k], d=GM[g.k] || META[g.k]; if(!p || !d) return;   /* (v753) 안 받은 게임도 이름표 (META) */ const D=DOOR[g.k], q=D ? [D[0], p[1], D[1]] : p; L.push({k:"mg_"+g.k, ic:d.ic, t:d.nm, p:q, r:D?3.2:4.4, act:()=>walkNear(q, ()=>lobby(g.k))}); }); }

  /* ══ (v754 · 4차 시안 P3-mgfriend) 🎮 오락실 문 위 칩 — 누르면 누가 하는지 · 「같이 하기」(기다리는 방 → 방 목록 없이 바로) / 「나도 하기」
     내가 게임 안에 있으면 /hy/day/mgw<날>/<내 코드> = {k 게임, n, pc 내 그림, s m(메뉴·혼자)|w(기다리는 방)|p(한 판 중), r 방, c 사람, x 최대, at} — 바뀔 때 · 20초마다 · 나오면 지움
     섬에선 오락실 문 가까이(30m) 있을 때만 6초마다 한 번 읽음 (그날 게임 중인 아이만 들어 있어 작음) ══ */
  const MULTI={arena:6, grid:8, card:4, draw:6, c4:2, bowl:3};
  const PW={k:"", s:"m", r:"", c:0, x:0, t:0, chk:0, sent:"", L:{}, rt:-1e9, busy:false, open:"", cnt:""};
  const myC=()=>{ try{ return typeof myCode==="string" ? myCode : ""; }catch(e){ return ""; } };
  const wNow=()=>{ try{ return srvNow(); }catch(e){ return Date.now(); } };
  const pwBase=()=>"/hy/day/mgw"+today().replace(/\D/g,"");
  function pwSend(force){ if(typeof NET==="undefined") return; const c=myC(); if(!/^[A-Z2-9]{5}$/.test(c)) return; const t=Date.now();
    if(!S.on || !PW.k){ if(PW.sent){ PW.sent=""; NET.del(pwBase()+"/"+c).catch(()=>{}); } return; }
    let pc=""; try{ pc=HYCHAT.myPic(); }catch(e){}
    const v={k:PW.k, n:nick(), s:PW.s, at:wNow()}; if(PW.r) v.r=PW.r; if(PW.c) v.c=PW.c; if(PW.x) v.x=PW.x; if(pc) v.pc=pc;
    const j=JSON.stringify([v.k, v.n, v.s, v.r, v.c, v.x, v.pc]); if(!force && j===PW.sent && t-PW.t<20000) return;
    PW.sent=j; PW.t=t; NET.put(pwBase()+"/"+c, v).catch(()=>{}); }
  function playSet(o){ if(!S.on) return; Object.assign(PW, o||{}); pwSend(false); }
  function whoList(k){ const L=PW.L[k]||[]; return L.slice().sort((a,b)=>(a.s==="w"?0:1)-(b.s==="w"?0:1) || (a.n<b.n?-1:1)); }
  function whoTick(){ if(S.on || typeof NET==="undefined") return; let near=false; try{ const h=hero.g.position; near=Object.keys(DOOR).some(k=>Math.hypot(DOOR[k][0]-h.x, DOOR[k][1]-h.z)<30); }catch(e){}
    if(!near){ if(PW.cnt){ PW.L={}; chips(); } return; }
    const t=performance.now(); if(PW.busy || t-PW.rt<6000) return; PW.busy=true; PW.rt=t;
    NET.get(pwBase()).then(d=>{ const now=wNow(), me=myC(), L={}; let cut=0;
      Object.keys(d||{}).forEach(c=>{ const v=d[c]; if(!v || typeof v!=="object" || !META[v.k]) return; const age=now-(+v.at||0);
        if(age>10*60000){ if(cut<4 && c!==me){ cut++; NET.del(pwBase()+"/"+c).catch(()=>{}); } return; }
        if(c===me || age>45000) return; (L[v.k]=L[v.k]||[]).push({c, n:String(v.n||"친구").slice(0,12), s:v.s==="w"||v.s==="p" ? v.s : "m", r:String(v.r||""), cn:+v.c||0, x:+v.x||MULTI[v.k]||0, pc:String(v.pc||"")}); });
      PW.L=L; chips(); if(PW.open) whoDraw(PW.open); }).catch(()=>{}).then(()=>{ PW.busy=false; }); }
  function chips(){ const key=Object.keys(PW.L).map(k=>k+PW.L[k].length).join("|"); if(key===PW.cnt && key!=="") return; PW.cnt=key; if(key) css(); let L=[]; try{ L=LBL; }catch(e){}
    L.forEach(o=>{ const m=/^mg_(\w+)$/.exec((o.d && o.d.k)||""); if(!m) return; const n=(PW.L[m[1]]||[]).length; let u=o.el.querySelector(".mgW");
      if(!n){ if(u){ u.remove(); try{ lblKick(); }catch(e){} } return; }
      if(!u){ u=document.createElement("u"); u.className="mgW"; u.setAttribute("role","button"); u.addEventListener("click", e=>{ e.stopPropagation(); e.preventDefault(); whoOpen(m[1], u); }); o.el.appendChild(u); }
      u.innerHTML='🎮<b>'+n+'</b>'; u.setAttribute("aria-label", n+"명이 "+META[m[1]].nm+" 하는 중"); try{ lblKick(); }catch(e){} });
    if(PW.open && !(PW.L[PW.open]||[]).length) whoClose(); }
  function whoEl(){ css(); let el=$$("mgWho"); if(!el){ el=document.createElement("div"); el.id="mgWho"; document.body.appendChild(el); ["pointerdown","pointerup","wheel"].forEach(ev=>el.addEventListener(ev, e=>e.stopPropagation()));
      el.addEventListener("click", e=>{ e.stopPropagation(); const b=e.target.closest("[data-w]"); if(!b) return; const k=PW.open; if(b.dataset.w==="x"){ whoClose(); return; } const p=(PW.L[k]||[]).find(x=>x.c===b.dataset.c); whoClose(); if(!p) return;
        if(b.dataset.w==="join") joinFriend(k, p); else meToo(k); });
      document.addEventListener("pointerdown", e=>{ if(!PW.open) return; const t=e.target; if(t && t.closest && t.closest("#mgWho,.mgW")) return; whoClose(); }, true); }
    return el; }
  const esc3=x=>String(x==null?"":x).replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));
  function whoDraw(k){ const el=whoEl(), m=META[k], multi=!!MULTI[k], L=whoList(k); let H=null; try{ H=HYCHAT; }catch(e){}
    el.innerHTML='<div class="hd"><b>'+m.ic+' '+m.nm+'</b><small>'+(multi?"여럿이 하는 게임":"혼자 하는 게임")+'</small><button type="button" class="x" data-w="x" aria-label="닫기">✕</button></div>'
      +L.map(p=>{ const can=multi && p.s==="w" && p.r && p.cn<p.x, fc=H && H.picOk(p.pc) ? '<i class="pc" style="'+H.picSt({p:p.pc})+'">'+H.picIn({p:p.pc})+'</i>' : '<i class="pc df">🙂</i>';
        return '<div class="rw">'+fc+'<div class="tx"><b>'+esc3(p.n)+'</b><small class="'+(can?"g":"")+'"><s></s>'+(p.s==="w" ? "기다리는 방 · "+(p.cn||1)+"/"+p.x : "지금 하는 중")+'</small></div><button type="button" class="'+(can?"jn":"mt")+'" data-w="'+(can?"join":"me")+'" data-c="'+p.c+'">'+(can?"같이 하기":"나도 하기")+'</button></div>'; }).join(""); }
  function whoOpen(k, anchor){ PW.open=k; whoDraw(k); const el=whoEl(); el.classList.add("on"); const r=anchor.getBoundingClientRect(), w=el.offsetWidth;
    el.style.left=Math.round(Math.max(8, Math.min(innerWidth-w-8, r.left+r.width/2-w/2)))+"px"; el.style.top=Math.round(Math.min(innerHeight-el.offsetHeight-8, r.bottom+8))+"px"; try{ SFX.tone(880,.05,"triangle",.03); }catch(e){} }
  function whoClose(){ PW.open=""; const el=$$("mgWho"); if(el) el.classList.remove("on"); }
  function goDoor(k, then){ const p=SPOT[k], D=DOOR[k], q=D && p ? [D[0], p[1], D[1]] : p; if(!q){ then(); return; } walkNear(q, then); }
  function meToo(k){ goDoor(k, ()=>lobby(k)); }
  /* 같이 하기 = 그 게임을 「같이」로 열고 친구 방 번호를 넘김 (게임마다 opt.join → 같이 화면 → room() 이 바로 R.join) */
  function joinFriend(k, p){ const o={join:p.r, mode:"co", quick:1, go:"co"}; goDoor(k, ()=>{ if(GM[k]){ enter(k, o); return; } wait(k); need(k).then(()=>{ waitEnd(); enter(k, o); }).catch(()=>waitCard(k, true)); }); }

  /* ══ (v598) 👫 같이 하기 방 — 방 목록 · 대기방 · 방장 시작 → 10초 · 위치 보내기 · 사건(맞음·잡음) 주고받기 ══
     /hy/day/<pre><날>/<방>/{h:{c 방장, n, st, seed, hb, …}, p:{<코드>:상태}, e:{<코드>:{<id>:사건}}, fd:{<id>:소식}, b: 봇(방장)} — 서버 규칙 /hy/day/$d/$k 그대로 */
  function room(api, cfg){ const MAX=cfg.max||6, mxOf=h=>(h && h.mx|0)||MAX,   /* (v776) 방마다 자리 수 (1 대 1 = 2) */  WAITMS=cfg.wait||10000, OK=typeof NET!=="undefined", WS=Math.round(WAITMS/1000);   /* (v734 #47) 안내 「10초 뒤」 = 실제 기다림(4줄 팡 4초 · 컬러팡 8초) */
    const code=(()=>{ try{ return myCode; }catch(e){ return "ME"+Math.floor(Math.random()*999); } })(), nm=api.nick;
    const now=()=>{ try{ return srvNow(); }catch(e){ return Date.now(); } }, day=()=>{ try{ return dayKey().replace(/\D/g,""); }catch(e){ return "0"; } };
    const BASE=()=>"/hy/day/"+cfg.pre+day(), esc2=x=>String(x==null?"":x).replace(/[<>&"]/g,c=>({"<":"&lt;",">":"&gt;","&":"&amp;",'"':"&quot;"}[c]));
    const R={code, phase:"room", id:null, path:null, d:null, host:false, rooms:[], busy:false, listT:0, pollT:0, sendT:0, hbT:0, last:null, seenE:{}, seenF:{}, onEv:null, onFeed:null, onStart:null, node:null};
    const P=document.createElement("div"); P.className="mgRoomP"+(cfg.own?" rb":""); api.ui.appendChild(P); P.addEventListener("pointerdown", e=>e.stopPropagation());
    if(!$$("mgRoomCss")){ const st=document.createElement("style"); st.id="mgRoomCss"; st.textContent=`#mgUI .mgRoomP{--aw:#8a6fe0;--pl:#e2c49a;--ps:rgba(110,72,36,.18);position:absolute;box-sizing:border-box;left:50%;bottom:0;transform:translateX(-50%);width:min(100%,560px);background:#fff9ee;border:2.5px solid var(--pl);border-bottom:0;border-radius:25px 25px 0 0;box-shadow:0 -8px 26px rgba(60,30,20,.2);padding:42px 16px calc(18px + env(safe-area-inset-bottom));pointer-events:auto;text-align:center;font-size:16px;color:#4a3228;z-index:21}
#mgUI .mgRoomP::before{content:"";position:absolute;left:-1px;right:-1px;top:-1px;height:31px;border-radius:23px 23px 0 0;pointer-events:none;background:radial-gradient(circle at 14px 0,var(--aw) 13.5px,transparent 14px) 0 16px/56px 15px repeat-x,radial-gradient(circle at 14px 0,#fffdf6 13.5px,transparent 14px) 28px 16px/56px 15px repeat-x,repeating-linear-gradient(90deg,var(--aw) 0 28px,#fffdf6 28px 56px) 0 0/100% 17px no-repeat}
#mgUI .mgRoomP h4{margin:0 0 4px;font-size:23px;font-weight:400} #mgUI .mgRoomP h4 small{color:#8d6f58} #mgUI .mgRoomP .sub{font-size:14px;color:#8d6f58;margin:4px 0;line-height:1.35}
#mgUI .mgRoomP button{font:inherit;border:2.5px solid var(--pl);border-radius:17px;padding:9px 16px;margin:8px 3px 0;min-height:50px;background:#fffefa;color:#4a3228;font-size:17px;box-shadow:0 4px 0 var(--ps)} #mgUI .mgRoomP button:active{transform:translateY(3px);box-shadow:0 1px 0 var(--ps)} #mgUI .mgRoomP button.go{background:linear-gradient(#ffc257,#f7932f);border-color:#d9781f;color:#fff;text-shadow:0 2px 0 rgba(150,70,0,.45);box-shadow:inset 0 3px 0 rgba(255,255,255,.4),0 5px 0 #c4660f}
#mgUI .mgRoomP .rl{display:flex;flex-direction:column;gap:8px;margin:10px 0;max-height:30vh;overflow:auto} #mgUI .mgRoomP .rl button{margin:0;width:100%;text-align:left;border-color:var(--aw)} #mgUI .mgRoomP .rl .no{border:2.5px dashed var(--pl);border-radius:17px;padding:14px 8px;margin:0}
#mgUI .mgRoomP .pl{display:flex;flex-wrap:wrap;gap:8px 10px;justify-content:center;margin:12px 0 6px} #mgUI .mgRoomP .pl span{width:76px;font-size:14px;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} #mgUI .mgRoomP .pl span i{display:flex;align-items:center;justify-content:center;width:64px;height:64px;box-sizing:border-box;margin:0 auto 3px;border-radius:50%;border:3px solid var(--pl);background:#eef6ff center/cover;font-style:normal;font-size:28px} #mgUI .mgRoomP .pl span.me i{border-color:#f7932f} #mgUI .mgRoomP .pl span.bt{color:#a58d78} #mgUI .mgRoomP .pl span.bt i{border-style:dashed;background:#fbf3e2}
@media (min-width:700px) and (min-height:700px){ #mgUI .mgRoomP{bottom:28px;width:min(620px,calc(100% - 56px));border-bottom:2.5px solid var(--pl);border-radius:28px;padding:52px 24px 24px;font-size:19px} #mgUI .mgRoomP h4{font-size:31px} #mgUI .mgRoomP .sub{font-size:18px} #mgUI .mgRoomP button{font-size:22px;min-height:62px;padding:10px 24px} #mgUI .mgRoomP .pl span{width:104px;font-size:18px} #mgUI .mgRoomP .pl span i{width:92px;height:92px;font-size:40px} #mgUI .mgRoomP .pl.n6 span{width:85px;font-size:17px} #mgUI .mgRoomP .pl.n6 span i{width:78px;height:78px;font-size:35px} }
@media (orientation:landscape) and (max-height:620px){ #mgUI .mgRoomP{left:auto;right:max(8px,env(safe-area-inset-right));transform:none;width:min(48%,460px);max-height:calc(100% - 6px);overflow-y:auto;padding:36px 12px calc(10px + env(safe-area-inset-bottom))}
  #mgUI .mgRoomP h4{font-size:20px;margin:0 0 2px} #mgUI .mgRoomP .sub{font-size:12.5px;margin:2px 0;line-height:1.3} #mgUI .mgRoomP button{min-height:44px;margin:6px 3px 0;padding:6px 14px;font-size:16px}
  #mgUI .mgRoomP .rl{gap:6px;margin:6px 0;max-height:calc(100vh - 176px)} #mgUI .mgRoomP .rl .no{padding:8px}
  #mgUI .mgRoomP .pl{flex-wrap:nowrap;gap:5px;margin:6px 0 3px} #mgUI .mgRoomP .pl span{flex:1 1 0;min-width:0;width:auto;max-width:64px;font-size:12.5px} #mgUI .mgRoomP .pl span i{width:100%;max-width:46px;height:auto;aspect-ratio:1;font-size:21px} }   /* (v765) 가로로 든 휴대폰: 자리 한 줄 · 단추 한 줄 → 스크롤 없이 「게임 시작」까지 보임 (전: 화면보다 길면 위가 잘림) */
#mgUI .mgRoomP .op{display:flex;gap:8px;justify-content:center;margin:8px 0 2px} #mgUI .mgRoomP .op button{margin:0;flex:1;max-width:210px;min-height:48px;padding:6px 10px} #mgUI .mgRoomP .op button.on{background:var(--aw);color:#fff;border-color:var(--aw)}
#mgUI .mgRoomCnt{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-size:84px;font-family:var(--en);font-weight:900;text-shadow:0 5px 0 rgba(0,0,0,.35);pointer-events:none;color:#fff}`; document.head.appendChild(st); }
    const CNT=document.createElement("div"); CNT.className="mgRoomCnt"; api.ui.appendChild(CNT);
    function live(withMe){ const d=R.d||{}, t=now(), L=[]; Object.keys(d.p||{}).forEach(k=>{ const p=d.p[k]; if(!p) return; if(k!==code && t-(p.t||0)>10000) return; if(!withMe && k===code) return; L.push(Object.assign({}, p, {k})); }); if(withMe && !L.some(p=>p.k===code)) L.push({k:code, n:nm}); return L.sort((a,b)=>a.k<b.k?-1:1); }
    /* (v757) 기다리는 방 = 첫 화면과 같은 무대 + 종이 판 · 온 친구는 얼굴로 (전: 남색 작은 상자가 게임 화면 위에 겹쳐 뜸) */
    let stOn=false; function stage(v){ if(cfg.own) return;   /* (v774) 물총 아레나 = 뒤에 진짜 맵과 모인 친구들(블록 사람) */ try{ if(v){ if(!stOn){ stOn=true; const c=window.MST && MST.show(S.k, {av:api.av, low:api.low}); if(c) api.ui.classList.add("puOn"); } P.style.setProperty("--aw", AW[S.k]||"#8a6fe0"); if(window.MST && MST.cur){ const r=P.getBoundingClientRect(), land=innerWidth>innerHeight && innerHeight<=620; MST.cur.setBox(land ? {x:0,y:0,w:Math.max(80,r.left),h:innerHeight} : {x:0,y:8,w:innerWidth,h:Math.max(80,r.top-8)}); } } else if(stOn){ stOn=false; api.ui.classList.remove("puOn"); window.MST && MST.hide(); } }catch(e){} }
    const seat=(p,h)=>{ let u=""; try{ const a=p.k===code ? api.av : p.av; u=a && window.PUI ? PUI.av(a,"bust") : ""; }catch(e){} return '<span class="'+(p.k===code?"me":"")+'"><i style="'+(u?"background-image:url("+u+")":"")+'">'+(u?"":"🙂")+'</i>'+(p.k===h.c?"👑 ":"")+esc2(p.n)+'</span>'; };
    function ui(){ ui0(); stage(R.phase==="room" || R.phase==="wait"); }
    function ui0(){ if(R.phase!=="room" && R.phase!=="wait"){ P.style.display="none"; return; } P.style.display="";
      if(R.phase==="room"){ P.innerHTML='<h4>👫 '+cfg.title+' <small style="font-size:13px;opacity:.8">(최대 '+MAX+'명)</small></h4><div class="sub">친구 방에 들어가거나, 내 방을 만들어요</div><div class="rl">'+(R.rooms.length?R.rooms.map(r=>'<button data-j="'+r.id+'">'+cfg.ic+' '+esc2(r.n)+'의 방 · '+(cfg.tag?cfg.tag(r.h)+' · ':'')+r.c+'/'+mxOf(r.h)+'명</button>').join(""):'<div class="sub no">아직 열린 방이 없어요<br>내가 먼저 만들면 친구가 들어올 수 있어요</div>')+'</div><button class="go" data-mk="1">＋ 내 방 만들기</button>'+(cfg.back?'<button class="gr" data-bk="1">← 뒤로</button>':''); }
      else { const h=(R.d&&R.d.h)||{}, ps=live(true), MX=mxOf(h), OP=cfg.opts && !h.st ? cfg.opts(h) : []; P.innerHTML='<h4>'+cfg.ic+' '+esc2(h.n||"")+'의 방</h4><div class="pl'+(MX>=6?" n6":"")+'">'+ps.map(p=>seat(p,h)).join("")+Array.from({length:Math.max(0,MX-ps.length)},()=>cfg.fill?'<span class="bt"><i>🤖</i>봇</span>':'<span class="bt"><i>＋</i>빈자리</span>').join("")+'</div><div class="sub">'+(cfg.tag?cfg.tag(h)+' · ':'')+ps.length+' / '+MX+'명'+(cfg.fill?' · 빈자리는 봇이 채워요':'')+'</div>'+OP.map(o=>R.host?'<div class="op">'+o.v.map(q=>'<button data-ok="'+o.k+'" data-ov="'+q[0]+'" class="'+(String(h[o.k]||o.v[0][0])===q[0]?"on":"")+'">'+q[1]+'</button>').join("")+'</div>':'<div class="sub">'+((o.v.find(q=>q[0]===String(h[o.k]||""))||o.v[0])[1])+'</div>').join("")+
        (h.st?'<div class="sub">곧 시작해요!</div>':R.host?'<button class="go" data-st="1">▶ 게임 시작 ('+WS+'초 뒤)</button>':'<div class="sub">방장(👑)이 「게임 시작」을 누르면 '+WS+'초 뒤 시작해요</div>')+'<button class="gr" data-lv="1">방 나가기</button>'; } }
    P.addEventListener("click", e=>{ const b=e.target.closest("button"); if(!b || R.busy) return; if(b.dataset.mk) R.make(); else if(b.dataset.j) R.join(b.dataset.j); else if(b.dataset.ok){ if(R.host && R.path && R.d && R.d.h && !R.d.h.st){ R.d.h[b.dataset.ok]=b.dataset.ov; NET.patch(R.path+"/h", {[b.dataset.ok]:b.dataset.ov}).catch(()=>{}); ui(); } } else if(b.dataset.st) R.start(); else if(b.dataset.lv) R.leave(true); else if(b.dataset.bk && cfg.back) cfg.back(); });
    R.list=async()=>{ if(!OK) return; let d=null; try{ d=await NET.get(BASE()); }catch(e){ return; } const t=now(), L=[];
      let cut=0; Object.keys(d||{}).forEach(id=>{ const r=d[id];
        /* (v736) 사용자: 「물총 3판 넘으면 렉」 — 끝난 방이 그날 내내 남아서 방 목록(1.5초마다 그날 방 전부 받기)이 판마다 커졌음 → 오래된 방은 보는 사람이 지움 (시작 40분 · 대기 10분) */
        if(r && r.h && cut<4 && ((r.h.st && t-r.h.st>40*60000) || (!r.h.st && t-(r.h.hb||r.h.at||0)>10*60000))){ cut++; NET.del(BASE()+"/"+id).catch(()=>{}); return; }
        if(!r || !r.h || r.h.st) return; if(t-(r.h.hb||0)>15000) return; const c=Object.values(r.p||{}).filter(p=>p && t-(p.t||0)<10000).length; if(c<mxOf(r.h)) L.push({id, n:r.h.n||"친구", c, h:r.h}); });
      R.rooms=L.sort((a,b)=>b.c-a.c).slice(0,6); if(R.phase==="room") ui(); };
    R.make=async()=>{ if(!OK){ api.msg("서버에 연결이 안 돼요", 1500); return; } R.busy=true; const id=code+"_"+(Date.now()%100000); R.id=id; R.path=BASE()+"/"+id; R.host=true;
      const h=Object.assign({c:code, n:nm, st:0, hb:now(), at:now()}, (typeof cfg.h==="function"?cfg.h():cfg.h)||{}); const me=Object.assign({n:nm, t:now()}, R.node?R.node():{});
      try{ await NET.put(R.path, {h, p:{[code]:me}}); }catch(e){ R.id=R.path=null; R.host=false; R.busy=false; api.msg("방을 못 만들었어요 — 와이파이를 보고 다시 눌러요 📶", 1800); ui(); return; }   /* (v734 #9) 예전: 저장이 실패해도 대기실로 → 친구 화면엔 방이 없음 */
      R.d={h, p:{[code]:me}}; R.phase="wait"; R.busy=false; ui(); live0(); playSet({s:"w", r:id, c:1, x:mxOf(h)}); };
    R.join=async(id)=>{ R.busy=true; const path=BASE()+"/"+id; let d=null; try{ d=await NET.get(path); }catch(e){} const t=now(), c=d && d.p ? Object.values(d.p).filter(p=>p && t-(p.t||0)<10000).length : 0;
      if(!d || !d.h || d.h.st || c>=mxOf(d.h)){ R.busy=false; api.msg(!d?"방을 못 찾았어요 — 와이파이를 보고 다시 눌러요 📶":d.h && d.h.st?"이미 시작한 방이에요":"방이 꽉 찼어요 (최대 "+mxOf(d && d.h)+"명)", 1500); R.list(); return; }
      try{ await NET.put(path+"/p/"+code, Object.assign({n:nm, t:now()}, R.node?R.node():{})); }catch(e){ R.busy=false; api.msg("방에 못 들어갔어요 — 와이파이를 보고 다시 눌러요 📶", 1800); R.list(); return; }   /* (v734 #9) */
      if(mxOf(d.h)<MAX || mxOf(d.h)<=2){ try{ const d2=await NET.get(path), t2=now(), n2=d2 && d2.p ? Object.keys(d2.p).filter(k=>d2.p[k] && t2-(d2.p[k].t||0)<10000).length : 0; if(n2>mxOf(d.h)){ NET.del(path+"/p/"+code).catch(()=>{}); R.busy=false; api.msg("방이 꽉 찼어요 (최대 "+mxOf(d.h)+"명)", 1500); R.list(); return; } }catch(e){} }   /* (v776) 자리가 둘뿐인 방에 셋이 거의 같이 누르면 「3 / 2명」이 됐음 */
      R.id=id; R.path=path; R.host=false; R.d=d; R.phase="wait"; R.busy=false; ui(); live0(); playSet({s:"w", r:id, c:c+1, x:mxOf(d.h)}); };
    R.start=async()=>{ if(!R.host || !R.path) return; const at=now()+WAITMS, seed=(Math.random()*4294967296)>>>0; try{ await NET.patch(R.path+"/h", {st:at, seed}); }catch(e){} R.d.h=Object.assign({}, R.d.h, {st:at, seed}); ui(); };
    R.leave=(toList)=>{ liveStop(); if(R.path && OK){ const last=!!(R.d && R.d.h && R.d.h.st) && !live(false).length;   /* (v736) 시작한 방에서 마지막으로 나가는 아이 = 방을 지움 (끝난 방이 쌓이지 않게) */
        if(last || (R.host && R.phase==="wait")) NET.del(R.path).catch(()=>{}); else NET.del(R.path+"/p/"+code).catch(()=>{}); } R.id=R.path=null; R.d=null; R.host=false; playSet({s:"m", r:"", c:0}); if(toList){ R.phase="room"; R.list(); ui(); } };
    R.live=live; R.now=now;
    R.authority=()=>{ if(R.lost() && !(R.lost(20000) && !ST.wk)) return false;   /* (v764) 소식을 못 받는 동안은 방장 아님 (20초 넘게 혼자면 예전처럼 혼자 이어서) */ const h=(R.d&&R.d.h)||{}, L=live(true).map(p=>p.k); return L.indexOf(h.c)>=0 ? h.c===code : L[0]===code; };
    R.ev=(to, o)=>{ if(!R.path || !OK) return; const id=Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36); NET.put(R.path+"/e/"+to+"/"+id, Object.assign({at:now()}, o)).catch(()=>{}); };
    R.feed=(o)=>{ if(!R.path || !OK) return; const id=Date.now().toString(36)+Math.floor(Math.random()*1e4).toString(36); R.seenF[id]=1; NET.put(R.path+"/fd/"+id, o).catch(()=>{}); };
    /* (v718) 컬러팡 끝이 안 오던 것 — 방장이 일마다 g 를 PUT(겹쳐 보냄) → 늦게 도착한 옛 g 가 「끝」 g 를 덮고 방장이 바로 나가면 그대로 남음 → 같은 칸은 하나씩 · 밀리면 가장 새것만 */
    const PQ={}; R.put=(sub, v)=>{ if(!R.path || !OK) return; const path=R.path+"/"+sub, q=PQ[path]||(PQ[path]={busy:0, nx:null});
      let j; try{ j=JSON.stringify(v); }catch(e){ return; }   /* 부른 순간 모습 그대로 보냄 (NET.put 은 토큰을 기다린 뒤 글로 바꿔서, 같은 배열이 그사이 바뀌면 섞였음) */
      if(q.busy){ q.nx=j; return; } q.busy=1;
      const go=y=>{ let o; try{ o=JSON.parse(y); }catch(e){ q.busy=0; return; } NET.put(path, o).catch(()=>{}).then(()=>{ if(q.nx!=null){ const z=q.nx; q.nx=null; go(z); } else q.busy=0; }); }; go(j); };
    /* (v714) 🔌 친구끼리 끊김 — 예전: 0.25초마다 방 전체를 GET(겹쳐 보내기 막음 없음 → 늦은 답이 새 답을 덮어 친구가 뒤로 튐) + 0.1초마다 내 칸 PUT(앞 PUT 이 안 끝나도 또 보냄)
       → 방을 「계속 받기」(Firebase 스트리밍 · 바뀐 칸만 · 순서 그대로)로 · 안 되면(막힌 망·옛 기기) 예전처럼 받되 하나 끝나야 다음 · 보내기도 하나씩(가장 새것만) */
    const ST={es:null, ok:false, dead:false, t0:0, last:0, echo:0, sent:0, dirty:false, polling:false, putting:false, pend:null, seq:0, at:Date.now(), wk:false, tk:0, put:0, was:false, rt:0};
    function setAt(path, data, patch){ setAt0(path, data, patch); avFill(); }
    function avFill(){ const d=R.d; if(!d || !d.p || !d.a) return; for(const k in d.p){ const p=d.p[k]; if(p && typeof p==="object" && !p.av && d.a[k]) p.av=d.a[k]; } }   /* (v736) 옷 정보 = a/<아이> */
    function setAt0(path, data, patch){ const ks=String(path||"/").split("/").filter(Boolean);
      if(!ks.length){ if(patch) R.d=Object.assign(R.d||{}, data||{}); else R.d=data; return; }
      let o=R.d||(R.d={}); for(let i=0;i<ks.length-1;i++){ const k=ks[i]; if(!o[k] || typeof o[k]!=="object") o[k]={}; o=o[k]; } const k=ks[ks.length-1];
      if(patch){ const t=(o[k] && typeof o[k]==="object") ? o[k] : (o[k]={}); Object.keys(data||{}).forEach(x=>{ if(data[x]===null) delete t[x]; else t[x]=data[x]; }); }
      else if(data===null || data===undefined) delete o[k]; else o[k]=data; }
    function liveStop(){ if(ST.es){ try{ ST.es.close(); }catch(e){} } ST.es=null; ST.ok=false; ST.seq++; }
    async function live0(){ liveStop(); if(!OK || !R.path || ST.dead || !NET.stream) return; const seq=ST.seq, path=R.path; ST.t0=performance.now(); ST.echo=ST.t0;
      try{ const es=await NET.stream(path, (k, m)=>{ if(seq!==ST.seq || !R.path || !m) return; ST.last=performance.now(); ST.at=Date.now();
          const pth=m.path||"/"; setAt(pth, m.data, k==="patch"); if(pth==="/"){ ST.wk=false; if(!ST.ok){ ST.ok=true; ST.echo=ST.last; } }
          if(pth.indexOf("/p/"+code)===0){ ST.echo=ST.last; ST.was=true; }   /* 내가 보낸 것이 돌아옴 = 받기가 살아 있음 */
          ST.dirty=true; });
        if(seq!==ST.seq){ try{ es.close(); }catch(e){} return; } ST.es=es;
        es.onerror=()=>{ if(seq!==ST.seq) return; if(es.readyState===2){ ST.ok=false; ST.es=null; if(performance.now()-ST.t0<4000 && !again()) ST.dead=true; else setTimeout(()=>{ if(seq===ST.seq && R.path) live0(); }, 1500); } };
        ["auth_revoked","cancel"].forEach(k=>es.addEventListener(k, ()=>{ if(seq!==ST.seq) return; try{ es.close(); }catch(e){} ST.es=null; ST.ok=false; setTimeout(()=>{ if(seq===ST.seq && R.path) live0(); }, 800); }));
      }catch(e){ if(again()) setTimeout(()=>{ if(seq===ST.seq && R.path) live0(); }, 3000); else ST.dead=true; } }
    const again=()=>ST.was && ST.rt++<4;   /* (v764) 이 방에서 잘 되던 받기 = 와이파이가 잠깐 끊긴 것 → 몇 번 다시 이음 (전: 한 번 끊기면 판이 끝날 때까지 느린 받기) */
    R.net=()=>({stream:ST.ok, dead:ST.dead, echo:Math.round(performance.now()-ST.echo)});
    /* (v734 #40) 내 쪽 받기가 살아 있나 — 마지막으로 서버에서 받은 뒤 몇 ms (계속 받기 = 내 칸이 돌아옴 · 예전 받기 = GET 성공) */
    R.fresh=()=>{ if(!ST.last) return R.path ? performance.now()-(ST.t0||performance.now()) : 0; return performance.now()-ST.last; };
    /* (v764) 🔋 패드가 꺼졌다 켜지거나 와이파이가 끊긴 동안 = 방 소식을 못 받는 중 → 그동안 방장 노릇을 멈춤
       (전: 방장 패드가 잠깐 잠겼다 켜지면 옛 판을 그대로 보내서 · 그림 맞히기가 1판으로 되돌아가고 점수가 사라짐 · 물총 아레나 봇이 옛 자리·옛 단계로) */
    R.lost=(ms)=>!!R.path && (ST.wk || Date.now()-ST.at>(ms||6000));
    function wake(){ const n=Date.now(), g=ST.tk?n-ST.tk:0; ST.tk=n; if(g>4000 && R.path){ ST.wk=true; ST.echo=performance.now(); ST.put=0; if(!ST.dead) live0(); R.pollT=0; } }   /* 켜지면 방을 처음부터 다시 받음 (전: 잠든 동안 답이 없던 것을 「막힌 망」으로 알고 끝까지 느린 받기로) */
    /* 방장이 사라지면 이어받은 아이를 방에 적음 → 옛 방장이 돌아와도 방장은 그대로 (컬러팡 v734 #41 과 같은 생각) */
    function keepHost(dt){ const h=R.d && R.d.h; if(!cfg.keep || R.phase!=="play" || !h || !h.c || h.c===code || R.lost()){ R.goT=0; return; } const L=live(true).map(p=>p.k); if(L.indexOf(h.c)>=0 || L[0]!==code){ R.goT=0; return; }
      R.goT=(R.goT||0)+dt; if(R.goT>1.5){ R.goT=0; h.c=code; h.n=nm; NET.patch(R.path+"/h", {c:code, n:nm}).catch(()=>{}); } }
    function process(){ const d=R.d;
      if(!d || !d.h){ if(R.phase==="wait"){ api.msg("방이 닫혔어요", 1400); R.leave(true); } return; }
      const my=(d.e||{})[code]||{}; Object.keys(my).forEach(id=>{ if(R.seenE[id]) return; R.seenE[id]=1; NET.del(R.path+"/e/"+code+"/"+id).catch(()=>{}); try{ R.onEv && R.onEv(my[id]); }catch(e){ console.warn(e); } });
      Object.keys(d.fd||{}).forEach(id=>{ if(R.seenF[id]) return; R.seenF[id]=1; try{ R.onFeed && R.onFeed(d.fd[id]); }catch(e){} });
      if(R.phase==="wait"){ if(R.host && d.h.c && d.h.c!==code) R.host=false;   /* (v764) 자는 동안 다른 아이가 방장이 됨 → 「게임 시작」은 한 명만 */ if(d.h.st) R.phase="count";
        else if(!R.host && d.h.c && d.h.c!==code && now()-(d.h.hb||0)>12000){ const L=live(true).map(p=>p.k); if(L.indexOf(d.h.c)<0 && L[0]===code){   /* (v734 #10) 예전: 방장이 끊기면 남은 아이는 「게임 시작」이 없어 계속 기다림 */
            R.host=true; d.h.c=code; d.h.n=nm; d.h.hb=now(); NET.patch(R.path+"/h", {c:code, n:nm, hb:d.h.hb}).catch(()=>{}); api.msg("방장이 나가서 내가 👑 방장이 됐어요", 1800); } }
        ui(); playSet({c:live(true).length}); } }
    async function poll(){ if(!R.path || R.busy || ST.polling) return; ST.polling=true; const path=R.path; let d=null;
      try{ d=await NET.get(path); }catch(e){ ST.polling=false; return; } ST.polling=false; ST.last=performance.now(); ST.at=Date.now(); ST.wk=false; if(!R.path || R.path!==path || ST.ok) return;   /* 그사이 계속 받기가 붙었으면 이 (더 옛) 답은 버림 */
      R.d=d; avFill(); process(); }
    /* 내 칸 보내기 — 앞 것이 아직 가는 중이면 가장 새것만 남겨 두었다가 끝나면 바로 */
    /* 셋까지 동시에 (받는 쪽은 보낸 시각으로 옛것을 버림) · 더 밀리면 가장 새것만 남겨 두었다가 */
    function putMe(m){ if((ST.putting|0)>=3){ ST.pend=m; return; } ST.putting=(ST.putting|0)+1; ST.sent=performance.now(); const path=R.path;
      NET.put(path+"/p/"+code, m).then(()=>{ ST.put=performance.now(); }).catch(()=>{}).then(()=>{ ST.putting=Math.max(0,(ST.putting|0)-1); const n=ST.pend; ST.pend=null; if(n && R.path===path) putMe(n); }); }
    R.tick=(dt)=>{ if(!OK) return;
      if(R.phase==="room"){ R.listT-=dt; if(R.listT<=0){ R.listT=1.5; R.list(); } return; }
      if(!R.path){ ST.tk=0; return; }
      wake(); keepHost(dt);
      R.sendT-=dt; if(R.sendT<=0){ R.sendT=cfg.send||.1; const m=Object.assign({n:nm, t:now()}, R.node?R.node():{});
        /* (v736) 사용자: 「한 시간 하면 얼마나?」 → 옷 정보(av)가 0.1초마다 같이 가서 보내는 글의 절반이었음 → 옷은 a/<나> 에 바뀔 때만 한 번 · 자리 글에서는 뺌 (받는 쪽은 avFill 로 p.av 를 채워 게임 코드는 그대로) */
        if("av" in m){ const aj=JSON.stringify(m.av||null); const tn=Date.now(); if((aj!==R._avS || R._avP!==R.path || tn-(R._avT||0)>15000) && R.path){ R._avS=aj; R._avP=R.path; R._avT=tn; R.put("a/"+code, m.av||null); }   /* (v736 점검) 처음 한 번이 인터넷 끊김으로 안 가면 친구 화면에 끝까지 기본 옷 → 15초마다 한 번 더 (작은 글) */ delete m.av; } const s0=R.last; if(!s0 || JSON.stringify(Object.assign({},s0,{t:0}))!==JSON.stringify(Object.assign({},m,{t:0})) || m.t-s0.t>1500){ R.last=m; putMe(m); } }
      /* 받기 살아 있나: 내가 보낸 것이 4초 넘게 안 돌아오면(막힌 망 · 몰아서 오는 망) 예전 받기로 */
      if(ST.ok && ST.put-ST.echo>3000 && performance.now()-ST.echo>4000 && performance.now()-ST.put<3000){ if(again()) live0(); else { liveStop(); ST.dead=true; } }   /* (v764) 보낸 것이 「잘 갔는데」 안 돌아올 때만 (전: 와이파이가 끊겨 못 보낸 것도 막힌 망으로 봄) */
      if(ST.ok){ if(ST.dirty){ ST.dirty=false; process(); } }
      else { R.pollT-=dt; if(R.pollT<=0){ R.pollT=cfg.poll||.25; poll(); } }
      if(R.host && R.phase==="wait"){ R.hbT-=dt; if(R.hbT<=0){ R.hbT=3; NET.put(R.path+"/h/hb", now()).catch(()=>{}); } }
      if(R.phase==="count"){ const left=((R.d.h.st||0)-now())/1000; CNT.textContent=left>0?Math.ceil(left):""; if(left<=3 && left>0 && Math.ceil(left)!==R.lc){ R.lc=Math.ceil(left); try{ api.sfx.tick(); }catch(e){} }
        if(left<=0){ CNT.textContent=""; R.phase="play"; playSet({s:"p"}); try{ R.onStart && R.onStart(R.d.h, live(true)); }catch(e){ console.warn(e); } } } };
    R.dispose=()=>{ stage(false); R.leave(false); try{ P.remove(); CNT.remove(); }catch(e){} };
    R.list(); ui();
    /* (v754 · 4차 시안 P3-mgfriend) 섬에서 친구의 「같이 하기」로 들어옴 = 방 목록 없이 바로 그 방 */
    const jn=api.opt && api.opt.join; if(jn && !api._joined){ api._joined=1; setTimeout(()=>{ if(R.phase==="room" && !R.path) R.join(jn); }, 60); }
    return R; }

  /* (v714) 받은 자리를 부드럽게 — 보낸 시각으로 간격을 맞추고(기기 시계가 달라도 친구마다 차이를 따로 잼) 조금 늦게(지금 − 지연) 두 자리 사이를 이어 그림 · 늦으면 잠깐만 앞으로 */
  function track(o){ o=o||{}; const T={b:[], off:null, dl:o.delay||.12, j:0, lastA:0,
    /* st = 보낸 쪽 시각(ms) · 버퍼에는 보낸 시각 그대로 두고, 그릴 때만 「이 친구 시계 차이(off)」로 바꿈 → off 가 바뀌어도 앞뒤가 안 어긋남 */
    push(st, v, at){ at=(at==null?performance.now():at)/1000; st=(+st||0)/1000; const b=T.b, L=b[b.length-1]; if(L && st<=L.st+1e-4) return;   /* 늦게 온 옛것 */
      const o2=at-st; if(T.off==null || o2<T.off) T.off=o2; else T.off+=Math.min(o2-T.off, .002);   /* 가장 빨리 온 것 기준 · 아주 천천히 따라감 */
      if(T.lastA){ const gap=at-T.lastA; T.j=T.j*.9+Math.min(.3, Math.abs(gap-.1))*.1; } T.lastA=at;
      if(L && st-L.st>.35){ const P=b[b.length-2], still=!P || Math.hypot(L.v[0]-P.v[0], (L.v[2]||0)-(P.v[2]||0))/Math.max(1e-3,L.st-P.st)<.3; if(still) b.push({st:st-.1, v:L.v.slice()}); }   /* 서 있다가 움직이기 시작 (달리던 중 늦게 온 것은 그대로 잇기) */
      b.push({st, v:v.slice()}); while(b.length>14) b.shift(); },
    delay(){ return Math.min(.3, T.dl+T.j*1.5); },
    sample(now, ang){ const b=T.b; if(!b.length) return null; const rt=(now==null?performance.now():now)/1000-T.delay()-T.off;
      if(b.length===1 || rt<=b[0].st) return b[0].v;
      for(let i=b.length-1;i>0;i--){ const A=b[i-1], B=b[i]; if(rt>=A.st && rt<=B.st){ const k=(rt-A.st)/Math.max(1e-4,B.st-A.st); return A.v.map((x,n)=>ang && ang[n] ? x+angD(B.v[n]-x)*k : x+(B.v[n]-x)*k); } }
      const A=b[b.length-2], B=b[b.length-1], dt2=Math.max(1e-3,B.st-A.st), ex=dt2<.5 ? Math.min(.22, rt-B.st) : 0;   /* 늦음 → 0.22초까지만 같은 빠르기로 */
      return B.v.map((x,n)=>ang && ang[n] ? x+angD(B.v[n]-A.v[n])/dt2*ex : x+(x-A.v[n])/dt2*ex); },
    /* 튐 없애기: 새 자리가 갑자기 건너뛰면(늦게 온 뒤) 그 차이를 0.12초 동안 서서히 메움 */
    smooth(now, ang){ const r=T.sample(now, ang); if(!r) return null; const t=(now==null?performance.now():now)/1000;
      if(!T.pr || r.length!==T.pr.length || t-T.ot>1){ T.pr=r.slice(); T.e=r.map(()=>0); T.vp=r.map(()=>0); T.ot=t; return r; }
      const dt=Math.max(1e-3, t-T.ot); T.ot=t; const k=Math.exp(-dt/.12), out=[];
      for(let n=0;n<r.length;n++){ let dr=r[n]-T.pr[n]; if(ang && ang[n]) dr=angD(dr); const ex=dr-T.vp[n]*dt;
        if(Math.abs(ex)>(ang && ang[n] ? .5 : .18)) T.e[n]-=ex; else T.vp[n]=T.vp[n]*.7+(dr/dt)*.3;
        T.e[n]*=k; if(Math.abs(T.e[n])>3) T.e[n]=0; out.push(r[n]+T.e[n]); }
      T.pr=r.slice(); return out; },
    speed(now){ const b=T.b; if(b.length<2) return 0; const rt=(now==null?performance.now():now)/1000-T.delay()-T.off; let i=b.length-1; while(i>1 && b[i-1].st>rt) i--; const A=b[i-1], B=b[i];
      if(rt-B.st>.25) return 0; return Math.hypot(B.v[0]-A.v[0], B.v[2]-A.v[2])/Math.max(1e-3,B.st-A.st); },
    clear(){ T.b.length=0; T.off=null; T.pr=null; T.j=0; T.lastA=0; } };   /* (v753) 비우기 — 보내는 사람(방장)이 바뀌면 시계 차이·튐 메움도 새로 */
    return T; }
  const angD=a=>{ a=(a+Math.PI)%(Math.PI*2); if(a<0) a+=Math.PI*2; return a-Math.PI; };
  /* (v714) 자기 방 틀을 쓰는 게임(🟦 발판 게임)도 같은 「계속 받기」 + 하나씩 보내기 — R = {path, d} · code = 내 칸 · 붙이면 sync.ok 동안은 받기(GET)를 건너뜀 */
  function liveSync(R, code){ const ST={es:null, ok:false, dead:false, t0:0, last:0, echo:0, sent:0, dirty:false, seq:0, polling:false, putting:false, pend:null}, OK=typeof NET!=="undefined";
    function setAt(path, data, patch){ const ks=String(path||"/").split("/").filter(Boolean);
      if(!ks.length){ if(patch) R.d=Object.assign(R.d||{}, data||{}); else R.d=data; return; }
      let o=R.d||(R.d={}); for(let i=0;i<ks.length-1;i++){ const k=ks[i]; if(!o[k] || typeof o[k]!=="object") o[k]={}; o=o[k]; } const k=ks[ks.length-1];
      if(patch){ const t=(o[k] && typeof o[k]==="object") ? o[k] : (o[k]={}); Object.keys(data||{}).forEach(x=>{ if(data[x]===null) delete t[x]; else t[x]=data[x]; }); }
      else if(data===null || data===undefined) delete o[k]; else o[k]=data; }
    function stop(){ if(ST.es){ try{ ST.es.close(); }catch(e){} } ST.es=null; ST.ok=false; ST.seq++; ST.putting=0; ST.pend=null; }
    async function start(){ stop(); if(!OK || !R.path || ST.dead || !NET.stream) return; const seq=ST.seq, path=R.path; ST.t0=performance.now(); ST.echo=ST.t0;
      try{ const es=await NET.stream(path, (k, m)=>{ if(seq!==ST.seq || R.path!==path || !m) return; ST.last=performance.now(); const pth=m.path||"/"; setAt(pth, m.data, k==="patch");
          if(pth==="/" && !ST.ok){ ST.ok=true; ST.echo=ST.last; } if(pth.indexOf("/p/"+code)===0) ST.echo=ST.last; ST.dirty=true; });
        if(seq!==ST.seq){ try{ es.close(); }catch(e){} return; } ST.es=es;
        es.onerror=()=>{ if(seq!==ST.seq) return; if(es.readyState===2){ ST.ok=false; ST.es=null; if(performance.now()-ST.t0<4000) ST.dead=true; else setTimeout(()=>{ if(seq===ST.seq && R.path===path) start(); }, 1500); } };
        ["auth_revoked","cancel"].forEach(k=>es.addEventListener(k, ()=>{ if(seq!==ST.seq) return; try{ es.close(); }catch(e){} ST.es=null; ST.ok=false; setTimeout(()=>{ if(seq===ST.seq && R.path===path) start(); }, 800); }));
      }catch(e){ ST.dead=true; } }
    function put(sub, m){ if(!OK || !R.path) return; if((ST.putting|0)>=3){ ST.pend=[sub, m]; return; } ST.putting=(ST.putting|0)+1; ST.sent=performance.now(); const path=R.path, seq=ST.seq;
      NET.put(path+"/"+sub, m).catch(()=>{}).then(()=>{ if(seq!==ST.seq) return; ST.putting=Math.max(0,(ST.putting|0)-1); const n=ST.pend; ST.pend=null; if(n && R.path===path) put(n[0], n[1]); }); }
    async function poll(after){ if(!OK || !R.path || ST.polling) return; ST.polling=true; const path=R.path; let d=null;
      try{ d=await NET.get(path); }catch(e){ ST.polling=false; return; } ST.polling=false; if(R.path!==path || ST.ok) return; R.d=d; try{ after && after(); }catch(e){ console.warn(e); } }
    /* 한 프레임마다: 살아 있으면 바뀐 게 있을 때만 after() · 아니면 every 초마다 poll */
    let pt=0; function tick(dt, every, after){ if(ST.ok && ST.sent && performance.now()-ST.echo>4000 && performance.now()-ST.sent<3000){ stop(); ST.dead=true; }
      if(ST.ok){ if(ST.dirty){ ST.dirty=false; try{ after && after(); }catch(e){ console.warn(e); } } return; } pt-=dt; if(pt<=0){ pt=every||.3; poll(after); } }
    return {start, stop, put, poll, tick, setAt, get ok(){ return ST.ok; }, get dead(){ return ST.dead; }, ST}; }
  return {fresh:1, reg, GM, ORDER, META, need, prefetch, PF, get lazy(){ return LAZY; }, draw, room, track, liveSync, build, labels, lobby, enter, exit, step, result, rec, payLeft, SFX, I, SPOT, GATES, glow, DG, DOOR, whoTick, playSet, PW, whoOpen, whoClose, MULTI, get on(){ return S.on; }, get k(){ return S.k; }, get run(){ return S.run; }, get k(){ return S.k; }, msg, DAY_PAY};
})();
window.MG=MG;
