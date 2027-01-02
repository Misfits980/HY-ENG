/* (v623) 🛡 GUARD — 오류 기록 · 멈춤 막기 · 렉 줄이기 (게임 index.html · 마을 proto/house.html 같이 씀)
   사용자(11-07): 「우리 게임 안정성이랑 렉 대비해서 장치를 해야겠지? 그리고 오류를 대비하고 싶어」
   · 오류 기록: 처음 보는 오류만(한 판에 8개까지) → 서버 /hy/day/er<날짜>/<자동 키> (규칙 /hy/day/$d/$k 쓰기 가능 — 규칙 안 바꿈)
     → 선생님은 err.html 에서 날짜별로 봄 (같은 오류 묶음 · 기기 · 버전 · 몇 번)
   · 튕김 알아채기: 화면이 보이는 동안 꺼지면(아이패드 메모리 부족 등) 다음에 켤 때 「튕김」으로 적고 그 기기는 한 단계 가볍게
   · 멈춤 막기(마을): 한 프레임에서 오류가 나도 다음 프레임은 계속 · 2초에 30번 넘게 나면 「다시 시작」 카드
   · 렉(마을): 그리는 프레임이 3초 동안 평균 25fps 아래면 한 단계 가볍게(PERF 0→3) — 이 기기에 기억 · ?perf=0 이면 되돌림
   · 그래픽 끊김(webglcontextlost): 「다시 시작」 카드
   자동 시험(navigator.webdriver)에서는 서버로 안 보냄(GUARD.sent 에만 쌓음) · 렉 자동 낮춤도 끔(?perf=auto 면 켬) */
/* (v777) 옛 아이패드(iOS 15 사파리)의 캔버스에는 roundRect 가 없음 — 「이달의 나 → 📸 사진으로 저장」이 거기서 멈췄음(대비가 없던 곳) → 없으면 채워 넣음 (숫자 · [숫자] · [넷]) */
(function(){ try{ var P=window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype; if(!P || P.roundRect) return;
  P.roundRect=function(x, y, w, h, r){ var a=r==null ? [0] : (typeof r==="number" ? [r] : [].slice.call(r)).map(function(v){ return Math.max(0, +v||0); }); if(!a.length) a=[0];
    var m=Math.min(Math.abs(w), Math.abs(h))/2, t=[a[0], a.length>1?a[1]:a[0], a.length>2?a[2]:a[0], a.length>3?a[3]:(a.length>1?a[1]:a[0])].map(function(v){ return Math.min(v, m); });
    if(w<0){ x+=w; w=-w; } if(h<0){ y+=h; h=-h; }
    this.moveTo(x+t[0], y); this.lineTo(x+w-t[1], y); this.arcTo(x+w, y, x+w, y+t[1], t[1]); this.lineTo(x+w, y+h-t[2]); this.arcTo(x+w, y+h, x+w-t[2], y+h, t[2]);
    this.lineTo(x+t[3], y+h); this.arcTo(x, y+h, x, y+h-t[3], t[3]); this.lineTo(x, y+t[0]); this.arcTo(x, y, x+t[0], y, t[0]); this.closePath(); }; }catch(e){} })();
/* (v700) 🧪 점검 모드 — 주소에 ?qa=1 (이 탭만, sessionStorage hyeng_qa · 마을로 넘어가도 이어짐)
   사용자(11-17): QA 때 크롬 iframe 으로 막다가 마을로 넘어가는 순간 막는 장치가 빠져 테스트 기록이 서버에 올라간 사고 →
   게임이 스스로: Firebase 쓰기(PUT·POST·PATCH·DELETE) · 구글 시트(Apps Script) POST·조치(act=1) · sendBeacon = 보내지 않고 가짜 성공.
   읽기(랭킹·주간 보스·친구 위치)는 진짜. 이 기기 저장(localStorage hyeng*)은 들어올 때 sessionStorage 에 두었다가 「끝내기」(= ?qa=0)로 되돌림.
   되돌리기는 다음 페이지가 시작할 때(이 파일 맨 앞) 함 — 페이지를 닫을 때(pagehide) 게임이 다시 쓰는 것까지 지우려고. */
(function(){
  let on=false, ss=null, ls=null; try{ ss=window.sessionStorage; }catch(e){} try{ ls=window.localStorage; }catch(e){}
  const BK="hyeng_qa_bak", BKK="hyeng_qa_bakk", alive=k=>/^hyeng_alive_/.test(k), own=k=>k===BK || k===BKK;
  /* (v734 #4) 되돌리기 = 점검 탭이 바꾼 칸만 (BKK 목록) — 예전: 기기 저장 전체를 점검 전으로 → 그사이 다른 탭(보통 모드)에서 한 공부·마을 기록까지 사라짐
     목록이 없는 옛 백업만 예전처럼 전체 */
  const restore=(S, T)=>{ try{ if(!S || !ls) return false;
      if(Array.isArray(T)){ T.forEach(k=>{ if(!/^hyeng/.test(k) || own(k) || alive(k)) return; if(k in S) ls.setItem(k, S[k]); else ls.removeItem(k); });
        for(let i=ls.length-1;i>=0;i--){ const k=ls.key(i); if(k && alive(k)) ls.removeItem(k); } return true; }   /* 접속 표시(튕김 알아채기)는 예전처럼 지움 — 점검 뒤에 「튕김」으로 잘못 세지 않게 */
      const K=[]; for(let i=0;i<ls.length;i++){ const k=ls.key(i); if(/^hyeng/.test(k) && !own(k)) K.push(k); }
      K.forEach(k=>{ if(!(k in S) || alive(k)) ls.removeItem(k); }); Object.keys(S).forEach(k=>{ if(!alive(k) && !own(k)) ls.setItem(k, S[k]); }); return true; }catch(e){ return false; } };
  const touched=()=>{ try{ const a=JSON.parse((ss && ss.getItem("hyeng_qa_keys")) || (ls && ls.getItem(BKK)) || "null"); return Array.isArray(a) ? a : null; }catch(e){ return null; } };
  const parse=t=>{ try{ return JSON.parse(t||"null"); }catch(e){ return null; } };
  try{ const q=location.search, inQa=!!ss && ss.getItem("hyeng_qa")==="1";
    if(/[?&]qa=0(&|$)/.test(q)){ const S=parse(ss && ss.getItem("hyeng_qa_snap")) || parse(ls && ls.getItem(BK)); if(S) window.HY_QA_RESTORED=restore(S, touched()); if(ss){ ss.removeItem("hyeng_qa"); ss.removeItem("hyeng_qa_snap"); ss.removeItem("hyeng_qa_keys"); } if(ls){ ls.removeItem(BK); ls.removeItem(BKK); }
      /* (v702) 크롬 점검: 「끝내기」 뒤 ?qa=0 이 게임을 보통 모드로 바로 켜서(서버에 쓰기 시작) 점검이 끝나자마자 기록이 나갔음 → 여기서 멈추고 「끝냈어요 · 게임 열기」만 보여 줌 */
      try{ window.stop(); }catch(e){} window.HY_QA_END=true;
      const home=location.pathname.replace(/[^/]*$/, "")+"index.html";
      try{ document.documentElement.innerHTML='<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>점검 끝</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#1d1830;color:#fff;font:16px/1.55 sans-serif;text-align:center"><div style="padding:24px"><div style="font-size:42px">🧪</div><b style="font-size:20px">점검 모드를 끝냈어요</b><p style="opacity:.85;margin:8px 0 16px">이 기기 저장을 점검 전으로 되돌렸어요'+(S ? '' : ' (되돌릴 것이 없었어요)')+'</p><a id="hyQaHome" href="'+home+'" style="display:inline-block;padding:12px 22px;border-radius:12px;background:#ffd25e;color:#2a2340;font-weight:800;text-decoration:none">게임 열기</a></div></body>'; }catch(e){} }
    else { if(!inQa && ls && ls.getItem(BK)){ let T=null; try{ T=JSON.parse(ls.getItem(BKK)||"null"); }catch(e){} window.HY_QA_RESTORED=restore(parse(ls.getItem(BK)), Array.isArray(T)?T:null); ls.removeItem(BK); ls.removeItem(BKK); }   /* 점검하던 탭을 「끝내기」 없이 닫았으면 → 다음에 열 때(이 기기 어느 탭이든) 점검 전으로 되돌림 */
      if(/[?&]qa=1(&|$)/.test(q) && ss) ss.setItem("hyeng_qa","1"); }
    on=!!ss && ss.getItem("hyeng_qa")==="1"; }catch(e){}
  window.HY_QA=on; if(!on) return;
  try{ if(!ss.getItem("hyeng_qa_snap")){ const S={}; for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(/^hyeng/.test(k) && !alive(k) && !own(k)) S[k]=localStorage.getItem(k); } const j=JSON.stringify(S); ss.setItem("hyeng_qa_snap", j); ss.setItem("hyeng_qa_keys", "[]"); try{ localStorage.setItem(BK, j); localStorage.setItem(BKK, "[]"); }catch(e){} } }catch(e){}
  /* (v734 #4) 이 탭이 바꾸는 기기 저장 칸을 적어 둠 (끝내기 때 이 칸만 되돌림) */
  try{ const SP=Storage.prototype, oSet=SP.setItem, oDel=SP.removeItem, oClr=SP.clear; const TK=new Set(touched()||[]);
    const mark=k=>{ k=String(k); if(!/^hyeng/.test(k) || own(k) || alive(k) || TK.has(k)) return; TK.add(k); const j=JSON.stringify([...TK]); try{ oSet.call(ss, "hyeng_qa_keys", j); }catch(e){} try{ oSet.call(ls, BKK, j); }catch(e){} };
    SP.setItem=function(k, v){ if(this===ls) mark(k); return oSet.call(this, k, v); };
    SP.removeItem=function(k){ if(this===ls) mark(k); return oDel.call(this, k); };
    SP.clear=function(){ if(this===ls){ for(let i=0;i<ls.length;i++) mark(ls.key(i)); } return oClr.call(this); }; }catch(e){}
  const FBH=/firebasedatabase\.app|firebaseio\.com/, GAS=/script\.google(usercontent)?\.com/, LOG=window.HY_QA_LOG=[];
  const fake=o=>Promise.resolve(new Response(JSON.stringify(o===undefined?null:o), {status:200, headers:{"Content-Type":"application/json"}}));
  const of=window.fetch ? window.fetch.bind(window) : null;
  if(of) window.fetch=function(u, o){ const url=String((u && u.url) || u), m=String((o && o.method) || (u && u.method) || "GET").toUpperCase();
    if(FBH.test(url) && m!=="GET"){ LOG.push([m, url.split("?")[0].replace(/^https:\/\/[^/]+/, "")]); let b=null; try{ b=o && o.body ? JSON.parse(o.body) : null; }catch(e){}
      if(b && typeof b==="object" && b[".sv"]) b=Date.now(); return fake(m==="POST" ? {name:"-qa"+Date.now().toString(36)} : b); }
    if(GAS.test(url) && (m!=="GET" || /[?&]act=1/.test(url))){ LOG.push([m, "sheet"]); return fake(/[?&]act=1/.test(url) ? {ok:true, list:[]} : {ok:true, qa:1}); }
    return of(u, o); };
  try{ const sb=navigator.sendBeacon && navigator.sendBeacon.bind(navigator); if(sb) navigator.sendBeacon=function(u, d){ if(FBH.test(String(u)) || GAS.test(String(u))){ LOG.push(["BEACON", ""]); return true; } return sb(u, d); }; }catch(e){}
  const badge=()=>{ if(document.getElementById("hyQa")) return; const b=document.createElement("div"); b.id="hyQa";
    b.style.cssText="position:fixed;left:6px;bottom:6px;z-index:2147483000;background:#7a1fa2;color:#fff;font:700 12px/1.2 sans-serif;padding:6px 8px;border-radius:10px;box-shadow:0 2px 6px rgba(0,0,0,.3);display:flex;gap:6px;align-items:center;opacity:.92";
    b.innerHTML='🧪 점검 모드 · 서버에 안 씀 <button type="button" style="font:700 12px sans-serif;border:0;border-radius:7px;padding:3px 7px;background:#fff;color:#7a1fa2;cursor:pointer">끝내기</button>';
    b.querySelector("button").onclick=e=>{ e.stopPropagation(); const town=/house\.html/.test(location.pathname); location.href=(town ? "../index.html" : location.pathname)+"?qa=0"; };
    b.title="누르면 반대쪽 구석으로"; b.onclick=()=>{ const t=b.dataset.top!=="1"; b.dataset.top=t?"1":""; b.style.top=t?"6px":""; b.style.bottom=t?"":"6px"; b.style.left=t?"":"6px"; b.style.right=t?"6px":""; };   /* (v702) 시험지 아래 칸을 가려서 — 누르면 오른쪽 위로 */
    document.body.appendChild(b); };
  if(document.body) badge(); else document.addEventListener("DOMContentLoaded", badge);
})();
(function(){
  "use strict";
  if(window.GUARD) return;
  const PAGE=/house\.html/.test(location.pathname) ? "town" : "game";
  const WD=!!navigator.webdriver;
  const URLS=["https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"];   // (v722) 우리 서버만
  const ls={ get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }, set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }, del(k){ try{ localStorage.removeItem(k); }catch(e){} } };
  const day=()=>{ const d=new Date(Date.now()+9*3600e3); return d.toISOString().slice(0,10).replace(/-/g,""); };   /* 한국 날짜 */
  const dev=()=>{ const u=navigator.userAgent||""; let os=/iPad|Macintosh.*Mobile|Macintosh/.test(u) && navigator.maxTouchPoints>1 ? "iPad" : /iPhone/.test(u) ? "iPhone" : /Android/.test(u) ? (/Mobile/.test(u)?"Android폰":"Android패드") : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : "기타";
    const iv=(u.match(/OS (\d+)[._](\d+)/)||[])[1], cv=(u.match(/Chrome\/(\d+)/)||[])[1], sv=(u.match(/Version\/(\d+)/)||[])[1];
    return os+(iv?" "+iv:"")+(cv?" · 크롬 "+cv:sv?" · 사파리 "+sv:"")+" · "+(screen.width||0)+"×"+(screen.height||0)+" · 코어 "+(navigator.hardwareConcurrency||"?")+(navigator.deviceMemory?" · "+navigator.deviceMemory+"GB":""); };
  let ver=window.GAME_VER||"";
  try{ if(!ver && window.caches) caches.keys().then(K=>{ const k=K.find(x=>/^hyeng-v\d+$/.test(x)); if(k && !ver) ver=k.slice(6); }).catch(()=>{}); }catch(e){}
  const seen={}; let n=0;
  const GD={ PAGE, sent:[], lv:0, errs:0, fatal:false };
  function who(){ try{ return (ls.get("hyeng_nick")||"").slice(0,16); }catch(e){ return ""; } }
  function where(){ try{ if(PAGE==="town" && typeof place!=="undefined" && typeof PL!=="undefined"){ for(const k in PL) if(PL[k]===place) return k; } }catch(e){} try{ if(PAGE==="game" && typeof G!=="undefined" && G && G.running) return "run"; }catch(e){} return ""; }
  /* 📮 기록 보내기 — 같은 것은 한 번 · 한 판에 8개까지 */
  GD.report=function(kind, msg, extra){
    try{
      msg=String(msg||"").replace(/\s+/g," ").slice(0,220); const key=kind+"|"+msg; if(seen[key]) { seen[key]++; return; } seen[key]=1; if(n>=8) return; n++;
      const rec={k:kind, m:msg, p:PAGE, pl:where(), v:String(window.GAME_VER||ver||""), d:dev(), w:who(), t:Date.now()};
      if(extra) for(const x in extra) rec[x]=typeof extra[x]==="string" ? extra[x].slice(0,600) : extra[x];
      send(rec);
    }catch(e){}
  };
  function send(rec){
    try{
      GD.sent.push(rec); if(WD && !window.HY_GUARD_SEND) return;
      const base=ls.get("hyeng_fb_url"); let u=(base && URLS.includes(base) ? base : URLS[0])+"/hy/day/er"+day()+".json";
      try{ const a=JSON.parse(ls.get("hyeng_fb_auth")||"null"); if(a && a.t && Date.now()<(+a.e||0)) u+="?auth="+encodeURIComponent(a.t); }catch(e){}   /* 로그인 규칙(auth != null)일 때 — 게임이 받아 둔 토큰 */
      const body=JSON.stringify(rec);
      if(document.visibilityState==="hidden" && navigator.sendBeacon){ try{ navigator.sendBeacon(u, new Blob([body],{type:"text/plain"})); return; }catch(e){} }   /* sendBeacon = POST */
      fetch(u, {method:"POST", body, keepalive:true, headers:{"Content-Type":"text/plain"}}).catch(()=>{});
    }catch(e){}
  }
  const stackOf=e=>{ try{ return String(e && e.stack || "").split("\n").slice(0,4).map(s=>s.trim().replace(/https?:\/\/[^/]+\/[^ )]*?\/(?=[^/ )]+:\d)/,"")).join(" | "); }catch(_){ return ""; } };
  addEventListener("error", e=>{ if(e && e.target && e.target!==window) return; GD.errs++; GD.report("err", e && e.message, {s:(e && e.filename ? String(e.filename).split("/").pop()+":"+e.lineno+":"+e.colno : ""), st:stackOf(e && e.error)}); });
  addEventListener("unhandledrejection", e=>{ const r=e && e.reason; const m=r && (r.message||r.name) || String(r||""); if(/NotAllowedError|AbortError|play\(\)|interrupted|The operation was aborted/i.test(m)) return; GD.report("promise", m, {st:stackOf(r)}); });
  /* 💥 튕김 알아채기 — 화면이 보이는 동안 꺼졌으면 다음에 켤 때 적음 (숨겨진 뒤 꺼진 건 셈 안 함) */
  const AK="hyeng_alive_"+PAGE;
  try{ const a=ls.get(AK); if(a){ const o=JSON.parse(a); if(o && Date.now()-o.t<15*60e3){ GD.crashed=o; setTimeout(()=>GD.report("crash", "화면이 보이는 중에 꺼짐 (메모리 부족·튕김 추정)", {pl:o.pl||"", up:Math.round((o.t-o.s)/1000)}), 1500); if(PAGE==="town"){ const L=+(ls.get("hyeng_perf_lv")||0); if(L<2) ls.set("hyeng_perf_lv", String(L+1)); } } } }catch(e){}
  let s0=Date.now(); const alive=()=>ls.set(AK, JSON.stringify({t:Date.now(), s:s0, pl:where()}));
  alive(); setInterval(()=>{ if(document.visibilityState!=="hidden") alive(); }, 20000);
  addEventListener("visibilitychange", ()=>{ if(document.visibilityState==="hidden") ls.del(AK); else alive(); });
  addEventListener("pagehide", ()=>ls.del(AK));
  /* 🧯 「다시 시작」 카드 */
  GD.fatalCard=function(title, sub, why){ if(GD.fatal) return; GD.fatal=true; GD.report("fatal", why||title);
    const d=document.createElement("div"); d.id="gdFatal"; d.setAttribute("style","position:fixed;inset:0;z-index:99;display:grid;place-items:center;background:rgba(30,18,40,.55);padding:16px;font-family:system-ui,sans-serif");
    d.innerHTML='<div style="background:#fff8ea;border:3px solid #3b2433;border-radius:22px;box-shadow:0 5px 0 #3b2433;padding:20px 18px;max-width:340px;text-align:center;color:#3b2433"><div style="font-size:44px">🛠️</div><b style="font-size:19px">'+title+'</b><p style="margin:8px 0 14px;font-size:15px;color:#6b5a4e">'+(sub||"다시 시작하면 대부분 괜찮아져요. 모은 것은 그대로예요.")+'</p><button id="gdRe" style="font:800 17px system-ui;padding:12px 22px;border-radius:14px;border:3px solid #3b2433;background:#7bd389;box-shadow:0 3px 0 #3b2433">🔄 다시 시작</button></div>';
    document.body.appendChild(d); d.querySelector("#gdRe").onclick=()=>location.reload(); };
  /* 🧱 프레임 오류 — 마을 loop 가 부름 */
  let fe=[];
  GD.frameErr=function(e){ const now=performance.now(); fe.push(now); while(fe.length && now-fe[0]>2000) fe.shift(); GD.report("frame", e && e.message || String(e), {st:stackOf(e)});
    if(fe.length===1){ try{ console.warn("[GUARD] frame", e); }catch(_){} }
    if(fe.length>30) GD.fatalCard("앗, 마을이 멈췄어요", "다시 시작하면 괜찮아져요. 집·가방·보석은 그대로예요.", "frame x30: "+(e && e.message)); };
  /* 🎞 그래픽 끊김 */
  GD.watchGL=function(canvas){ try{ canvas.addEventListener("webglcontextlost", ev=>{ ev.preventDefault(); GD.report("gl", "webglcontextlost"); setTimeout(()=>{ if(!GD.glBack) GD.fatalCard("그래픽이 잠깐 끊겼어요", "다시 시작하면 돌아와요. 모은 것은 그대로예요.", "webglcontextlost"); }, 2500); }, false);
    canvas.addEventListener("webglcontextrestored", ()=>{ GD.glBack=true; }, false); }catch(e){} };
  /* 🐢 렉 줄이기 (마을) — 단계: 0 그대로 · 1 화소 1.5 + 테두리 끔 · 2 화소 1 + 그림자 끔 + 안개 가깝게 · 3 화소 0.8 */
  const q=new URLSearchParams(location.search);
  if(q.get("perf")==="0") ls.set("hyeng_perf_lv","0");
  GD.lv=Math.max(0, Math.min(3, +(ls.get("hyeng_perf_lv")||0)));
  GD.auto=(!WD || q.get("perf")==="auto") && q.get("perf")!=="off";
  let acc=0, cnt=0, since=0, lastChange=0;
  GD.onLevel=null;   /* 페이지가 단계 바꾸는 함수를 넣음 */
  GD.setLevel=function(l, why){ l=Math.max(0,Math.min(3,l)); if(l===GD.lv) return; const up=l>GD.lv; GD.lv=l; ls.set("hyeng_perf_lv", String(l)); lastChange=performance.now(); try{ GD.onLevel && GD.onLevel(l, why); }catch(e){} if(up && why) GD.report("perf", "가볍게 "+l+"단계", {fps:why}); };
  /* 그린 프레임마다 부름 (ms = 지난 프레임부터 걸린 시간) */
  GD.frame=function(ms){ if(!GD.auto || document.visibilityState==="hidden" || ms>400) { acc=0; cnt=0; since=0; return; } acc+=ms; cnt++; since+=ms;
    if(since<3000) return; const avg=acc/cnt, now=performance.now(); acc=0; cnt=0; since=0;
    if(avg>40 && GD.lv<3 && now-lastChange>6000){ GD.setLevel(GD.lv+1, Math.round(1000/avg)+"fps"); } };
  /* (v721) 🌐 연결 재기 — 사용자: 「게임이 끊기기도 하고 렉이 너무 심해 · 다른 게임들을 만들 때 아이들이 힘들 것 같아서」 (한국 서버로 옮길지 정하기 전에 숫자로)
     수업 게임·오락실·섬에 있는 동안 20초마다 ① 게임 서버(Firebase · 싱가포르)까지 한 번 주고받는 시간 ② 2초 동안 화면 속도(fps)·멈칫(0.1초 넘는 프레임)
     ③ 페이지마다 한 번: 참고 서버 서울·싱가포르(AWS ping, 내용 없음)까지 시간 — 「서울 서버면 얼마나 빨라질까」
     페이지가 HY_NETTAG()(지금 게임 이름 · 없으면 "") · HY_NETD(실시간 연결 끊김 수)를 줌 → 게임이 바뀌거나 화면을 끄거나 5분마다 한 줄(k:"net") → err.html 「🌐 연결」 */
  const NM={S:null, busy:0, n:0, ref:0, refV:null};
  const srt=a=>a.slice().sort((x,y)=>x-y), med=a=>a.length ? Math.round(srt(a)[Math.floor(a.length/2)]) : 0, pct=(a,p)=>a.length ? Math.round(srt(a)[Math.min(a.length-1, Math.floor(a.length*p))]) : 0;
  /* 걸린 시간 = 브라우저 네트워크가 잰 값(Resource Timing duration) — 패드가 바빠 화면이 멈칫해도 그만큼 늘지 않게 · 없으면 직접 잰 값 */
  async function ping(u){ let c=null; try{ c=new AbortController(); }catch(e){} const to=setTimeout(()=>{ try{ c && c.abort(); }catch(e){} }, 6000), t=performance.now(),
      url=u+(u.indexOf("?")<0?"?":"&")+"_="+Date.now().toString(36)+Math.random().toString(36).slice(2,5);
    try{ try{ if(performance.getEntriesByType("resource").length>200) performance.clearResourceTimings(); }catch(e){}
      await fetch(url, Object.assign({cache:"no-store", credentials:"omit", mode:"no-cors"}, c?{signal:c.signal}:{})); const t1=performance.now();
      let d=0; for(let k=0;k<3 && !d;k++){ try{ const E=performance.getEntriesByName(url); const x=E && E[E.length-1]; if(x && x.duration>0) d=x.duration; }catch(e){} if(!d) await new Promise(r=>setTimeout(r,30)); }
      return Math.round(d || (t1-t)); }
    catch(e){ return -1; } finally{ clearTimeout(to); } }
  const best=async u=>{ let m=-1; for(let i=0;i<3;i++){ const r=await ping(u); if(r>=0 && (m<0 || r<m)) m=r; } return m; };   /* 세 번 중 가장 빠른 것 = 거리 */
  const fpsWin=ms=>new Promise(res=>{ if(!window.requestAnimationFrame) return res(null); let n=0, t0=0, last=0, jank=0, done=0; const end=v=>{ if(!done){ done=1; res(v); } };
    const f=t=>{ if(done) return; if(!t0){ t0=last=t; } else { n++; if(t-last>100) jank++; last=t; } if(t-t0<ms) requestAnimationFrame(f); else end({fps:n*1000/Math.max(1,t-t0), jank}); };
    requestAnimationFrame(f); setTimeout(()=>end(null), ms+1500); });
  const fbBase=()=>{ const b=ls.get("hyeng_fb_url"); return b && URLS.includes(b) ? b : URLS[0]; };
  const nmTag=()=>{ try{ return String((window.HY_NETTAG && window.HY_NETTAG()) || "").slice(0,40); }catch(e){ return ""; } }, nmD=()=>{ try{ return +window.HY_NETD||0; }catch(e){ return 0; } };
  const avg=a=>a.length ? Math.round(a.reduce((x,y)=>x+y,0)/a.length) : null;
  function nmFlush(){ const S=NM.S; NM.S=null; if(!S || S.r.length+S.f<2 || NM.n>=12) return; NM.n++;
    send({k:"net", m:S.tag, p:PAGE, v:String(window.GAME_VER||ver||""), d:dev(), w:who(), t:Date.now(), t0:S.t0, sec:Math.round((Date.now()-S.t0)/1000),
      n:S.r.length, rtt:med(S.r), p90:pct(S.r,.9), mx:S.r.length?Math.max(...S.r):0, fail:S.f, fb3:S.fb3, sel:S.sel, sg:S.sg,
      fps:avg(S.fp), fpsMin:S.fp.length?Math.round(Math.min(...S.fp)):null, jank:S.j, drop:Math.max(0, nmD()-S.d0)}); }
  async function nmTick(){ if(NM.busy || (WD && !window.HY_NETMON) || window.HY_FB_LOCAL) return;
    const tag=document.visibilityState==="hidden" ? "" : nmTag();
    if(NM.S && (NM.S.tag!==tag || Date.now()-NM.S.t0>300e3)) nmFlush(); if(!tag) return;
    NM.busy=1;
    try{ if(!NM.S) NM.S={tag, t0:Date.now(), r:[], f:0, fp:[], j:0, d0:nmD(), fb3:null, sel:null, sg:null}; const S=NM.S;
      if(!NM.ref){ NM.ref=1; const fb=await best(fbBase()+"/.json?shallow=true"), se=await best("https://dynamodb.ap-northeast-2.amazonaws.com/ping"), sg=await best("https://dynamodb.ap-southeast-1.amazonaws.com/ping"); NM.refV=[fb, se, sg]; }
      if(NM.refV && S.sel==null){ S.fb3=NM.refV[0]; S.sel=NM.refV[1]; S.sg=NM.refV[2]; }
      const r=await ping(fbBase()+"/.json?shallow=true"); if(r>=0) S.r.push(r); else S.f++;
      const F=await fpsWin(2000); if(F){ S.fp.push(F.fps); S.j+=F.jank; }
    }catch(e){} finally{ NM.busy=0; } }
  GD.net={tick:nmTick, flush:nmFlush, get S(){ return NM.S; }, get ref(){ return NM.refV; }};
  try{ setInterval(nmTick, +window.HY_NETMS || 20000); setTimeout(nmTick, 4000);
    document.addEventListener("visibilitychange", ()=>{ if(document.visibilityState==="hidden") nmFlush(); });
    addEventListener("pagehide", ()=>nmFlush()); }catch(e){}
  window.GUARD=GD;
})();
/* (v751) 💾 저장 공간이 꽉 참 알리기 — 사용자(12-07) 「우리 이제 서버로 돌아가는 거라 확인 꼼꼼히」 · 1차 점검 B(audit_b_save_fail_silent) · C(audit_c_storage_fail_silent)
   같은 주소(misfits980.github.io)의 다른 기록 등으로 localStorage 가 꽉 차면 게임 저장이 말없이 실패해 💎·공부 기록이 사라졌음 →
   setItem 이 QuotaExceededError 를 내면(던지는 건 그대로 · 부르는 쪽 처리 그대로) 화면 위에 빨간 띠 · 켤 때 2KB 시험 쓰기로 미리 알아챔 · window.HY_FULL
   (계정 기록을 받다 못 넣은 칸이 있으면 acct.js 가 「다 못 받음」으로 적고 서버에 올리지 않음) */
(function(){ try{
  const LS=window.localStorage, P=Storage.prototype; if(!LS || P.__hyFull) return; P.__hyFull=1; const o=P.setItem;
  const isQ=e=>!!e && (e.name==="QuotaExceededError" || e.name==="NS_ERROR_DOM_QUOTA_REACHED" || e.code===22 || e.code===1014 || /quota/i.test(String(e.message||"")));
  let shown=0;
  function bar(){ window.HY_FULL=1; if(shown) return; shown=1; const go=()=>{ if(!document.body){ setTimeout(go, 300); return; } if(document.getElementById("hyFull")) return;
      const b=document.createElement("div"); b.id="hyFull"; b.setAttribute("role","alert");
      b.style.cssText="position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 8px);transform:translateX(-50%);z-index:99999;width:max-content;max-width:min(560px,calc(100vw - 20px));padding:9px 14px;border-radius:14px;background:#b3261e;color:#fff;font:800 14px/1.35 'Pretendard','Noto Sans KR',sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.45);text-align:center;cursor:pointer";
      b.textContent="⚠️ 이 기기 저장 공간이 꽉 찼어요 — 💎·공부 기록이 저장되지 않아요 · 선생님께 말해 줘요";
      b.onclick=()=>{ b.style.display="none"; setTimeout(()=>{ b.style.display=""; }, 60000); }; document.body.appendChild(b); }; go(); }
  P.setItem=function(k, v){ try{ return o.call(this, k, v); }catch(e){ if(this===LS && isQ(e)){
      /* (v789) 캐시부터 비우고 한 번 더 · 그래도 안 되면 여벌 칸(IndexedDB)에 두었다가 다음에 켤 때 넣음 */
      try{ if(window.HYSAFE && HYSAFE.free()){ const r=o.call(this, k, v); try{ window.GUARD && GUARD.report && GUARD.report("save", "꽉 참 — 캐시를 비우고 저장함"); }catch(_){} return r; } }catch(_){}
      bar(); try{ window.HYSAFE && HYSAFE.pend(String(k), v); }catch(_){} } throw e; } };
  try{ o.call(LS, "_hyq", "x".repeat(2048)); LS.removeItem("_hyq"); }catch(e){ if(isQ(e)) bar(); }
  window.HYFULL={bar, isQ};
}catch(e){} })();
/* (v789) 🛟 저장 지킴이 — 사용자(01-03): 「저장오류도 있을 경우를 대비해서 같이고쳐줘」
   ① 저장 칸이 깨졌으면(글이 잘림 · 모양이 다름) 예전엔 💎0 · ★0 으로 시작해 그대로 저장하고 계정 서버까지 덮었음 → 그 칸은 잠그고 서버 저장도 멈춘 뒤, 이 기기의 여벌(IndexedDB) → 서버 기록 순서로 되살리고 새로 켬
   ② 저장 칸이 저절로 사라졌거나(브라우저가 비움) 모은 💎 이 줄었으면 같은 길로 되살림 · 우리가 지운 것(로그아웃 · 기록 받기 · 선생님이 지우기)은 그대로 (rb 표시)
   ③ 저장 공간이 꽉 차면 다시 받을 수 있는 것(랭킹 캐시 …)부터 비우고 다시 저장 · 그래도 안 되면 여벌 칸에 두었다가 다음에 켤 때 넣음
   ④ 여벌 = 켠 지 20초 뒤 · 2분마다 · 화면을 내릴 때 (바뀐 게 있을 때만) · 오늘 · 어제 · 그제 첫 기록도 (아이마다 따로)
   점검 모드(?qa=1)와 자동 시험에서는 쉼 (시험은 window.HY_SAFE_T 를 켬) */
(function(){ try{
  const LS=window.localStorage, P=Storage.prototype, none=()=>{}, no=()=>false;
  const S=window.HYSAFE={on:false, hold:no, bad:{}, pend:none, rebase:none, rb:no, free:no, snap:()=>Promise.resolve(false), fix:()=>Promise.resolve(false), more:null, sums:null, shrunk:no, cloudOk:no, cloudDone:none};
  if(!LS || P.__hySafe) return;
  const raw=k=>{ try{ return LS.getItem(k); }catch(e){ return null; } }, obj=t=>{ try{ const v=JSON.parse(t); return v && typeof v==="object" ? v : null; }catch(e){ return null; } };
  /* 모은 것 — e = 지금까지 모은 💎(줄지 않음) · st = ★ 받은 Stage 수 */
  const sumOf=g=>{ const W=obj(g("hyeng_wallet_v1"))||{}, T=obj(g("hyeng_study_v1"))||{}, L=T.lv && typeof T.lv==="object" ? T.lv : {}; return {e:W.earned|0, g:W.gems|0, st:Object.keys(L).filter(k=>L[k]>0).length}; };
  const less=(a, b)=>!!b && ((b.e|0)>(a.e|0) || ((b.st|0)>=5 && (a.st|0)<(b.st|0)*.7));
  S.sums=()=>sumOf(raw); S.less=less;
  /* 비워도 되는 것 — 다시 받거나 다시 만들어지는 캐시만 (기록은 안 건드림) */
  const TRASH=/^hyeng_(rkc_|admin_rep$|perf$|perf_last$|bcn_|acpad_kids$)/;
  let frAt=0; S.free=()=>{ if(Date.now()-frAt<5000) return false; frAt=Date.now(); let n=0; try{ const K=[]; for(let i=0;i<LS.length;i++){ const k=LS.key(i); if(TRASH.test(k)) K.push(k); } K.forEach(k=>{ n+=(raw(k)||"").length; P.removeItem.call(LS, k); }); }catch(e){} return n>0; };
  if(window.HY_QA || (navigator.webdriver && !window.HY_SAFE_T) || !/(\/|index\.html|house\.html)$/.test(location.pathname)) return;
  P.__hySafe=1; S.on=true;
  const TOWN=/house\.html$/.test(location.pathname), RB="hyeng_acct_rb", CRB="hyeng_acct_crb", ND="hyeng_acct_need", oSet=P.setItem, oDel=P.removeItem, oClr=P.clear;
  const CORE=/^hyeng_(wallet_v1|study_v1|dex_v1|stats_v1|unlock_v1|wstat_v1|gram_v1)(@[\w-]+)?$/;
  const TK=/^hyeng_proto_(?:@[\w-]+_)?(album|bag|mailr|plots|plotxy|stamps|av|avown|c4r|cookdex|dq|dwset|exch|fish|fishr|full|mats|mg|mine|npc|res|room|rosa|sold|spr|sto|stk|tower|tut|vil)$/;
  const core=k=>CORE.test(k) || TK.test(k), broke=(k, t)=>t!=null && t!=="null" && core(k) && !obj(t);
  const keep=k=>/^(hyeng|wgr)_/.test(k) && !/^hyeng_(acct|acpad|admin_|qa|fb_|alive_|cloud_|move_|kid$|teacher_dev$|rkc_|perf|sheetq$)/.test(k);
  const own=()=>{ const a=obj(raw("hyeng_acct")), m=obj(raw("hyeng_me")); return a && a.uid ? String(a.uid) : m && m.id ? "m"+m.id : "d"+String(raw("hyeng_dev")||"").slice(0,16); };
  const day=t=>new Date((t||Date.now())+9*3600e3).toISOString().slice(0,10).replace(/-/g,"");
  const say=(m, x)=>{ try{ window.GUARD && GUARD.report && GUARD.report("save", m, x); }catch(e){} };
  /* ── 여벌 칸 (IndexedDB) — 안 열리거나 1.5초 넘게 답이 없으면 없는 것으로 ── */
  let dbP=null; const wait=(p, ms, d)=>Promise.race([p, new Promise(r=>setTimeout(()=>r(d), ms))]);
  const db=()=>dbP || (dbP=wait(new Promise(r=>{ try{ const q=indexedDB.open("hySafe", 1); q.onupgradeneeded=()=>{ try{ q.result.createObjectStore("s"); }catch(e){} }; q.onsuccess=()=>r(q.result); q.onerror=q.onblocked=()=>r(null); }catch(e){ r(null); } }), 1500, null));
  const tx=async (mode, f)=>{ const d=await db(); if(!d) return null; return wait(new Promise(r=>{ try{ const t=d.transaction("s", mode), q=f(t.objectStore("s")); let v=null; if(q) q.onsuccess=()=>{ v=q.result; }; t.oncomplete=()=>r(mode==="readonly" ? (v===undefined ? null : v) : true); t.onerror=t.onabort=()=>r(mode==="readonly" ? null : false); }catch(e){ r(mode==="readonly" ? null : false); } }), 3000, mode==="readonly" ? null : false); };
  const iGet=k=>tx("readonly", s=>s.get(k)), iPut=(k, v)=>tx("readwrite", s=>s.put(v, k)), iDel=k=>tx("readwrite", s=>s.delete(k)), iKeys=()=>tx("readonly", s=>s.getAllKeys());
  S._={iGet, iPut, iDel, iKeys, own, day, clear:()=>tx("readwrite", s=>s.clear())};
  /* ── 깨진 칸 찾기 (게임이 읽기 전 · 바로) ── */
  const fresh=raw("hyeng_dev")==null && raw("hyeng_nick")==null && raw("hyeng_wallet_v1")==null;   /* 기기 저장이 통째로 비었음 (처음 켠 기기이거나 · 브라우저가 지움) */
  let had={}; try{ for(let i=0;i<LS.length;i++) had[LS.key(i)]=1; }catch(e){}   /* 켠 순간 있던 칸 — 여벌을 찾는 사이 게임이 빈 기록을 새로 써도 「사라졌음」을 알게 */
  let hold=false; try{ for(let i=0;i<LS.length;i++){ const k=LS.key(i), t=raw(k); if(broke(k, t)) S.bad[k]=t; } }catch(e){} if(Object.keys(S.bad).length) hold=true;
  S.hold=()=>hold;
  S.rb=()=>raw(RB)==="1"; S.rebase=()=>{ try{ oSet.call(LS, RB, "1"); oSet.call(LS, CRB, "1"); }catch(e){} later(3000); };
  /* ── 저장 칸 지키기 ── */
  let pd=null; /* {칸:값} 꽉 차서 못 넣은 것 */
  P.setItem=function(k, v){ if(this!==LS) return oSet.call(this, k, v); k=String(k); if(hold && k in S.bad) return;   /* 되살리는 동안 빈 기록으로 덮지 않음 */
    const r=oSet.call(this, k, v); if(pd && k in pd){ delete pd[k]; iPut("pend|"+own(), {at:Date.now(), d:pd}); } return r; };
  P.removeItem=function(k){ if(this===LS){ k=String(k); if(k===RB || k===CRB) return; if(!hold && core(k) && raw(k)!=null) S.rebase(); } return oDel.call(this, k); };
  P.clear=function(){ if(this===LS) S.rebase(); return oClr.call(this); };
  S.pend=(k, v)=>{ if(!CORE.test(k) || hold) return;   /* 마을 칸은 빼고 — 은행처럼 「저장 안 됨」을 보고 되돌리는 곳이 있어서 */ pd=pd||{}; if(pd[k]==null) say("저장 공간이 꽉 참 — 여벌 칸에 둠 ("+k.slice(6, 24)+")"); pd[k]=String(v); iPut("pend|"+own(), {at:Date.now(), d:pd}); };
  /* ── 여벌 만들기 ── */
  let tmr=0, lastH="", busy=false; const later=ms=>{ clearTimeout(tmr); tmr=setTimeout(()=>S.snap(), ms); };
  const all=()=>{ const o={}; for(let i=0;i<LS.length;i++){ const k=LS.key(i); if(keep(k)) o[k]=raw(k); } return o; };
  const hsh=t=>{ let h=2166136261; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h, 16777619)>>>0; } return h.toString(36)+"."+t.length; };
  S.snap=async ()=>{ if(hold || busy || !ready) return false; busy=true; try{ const o=own(), d=all(), t=JSON.stringify(d), h=o+hsh(t); if(h===lastH && !S.rb()) return true; if(t.length>4500000) return false;
      if(Object.keys(d).some(k=>broke(k, d[k]))) return false;
      const sm=sumOf(k=>d[k]), old=await iGet("now|"+o); if(old && !S.rb() && less(sm, old.sm)){ find(); return false; }   /* 갑자기 줄었으면 여벌을 덮지 않고 되살리기로 */
      if(old && old.d && day(old.at)!==day()) await iPut("d"+day(old.at)+"|"+o, old);   /* 날이 바뀌면 어제 마지막 것을 남김 */
      const rb=S.rb(), put=await iPut("now|"+o, {at:Date.now(), o, sm, d});
      /* 우리가 지운 뒤 = 지금 것이 새 기준 (여벌 칸이 안 되는 기기에서도) · 계정이 「줄었다」고 되돌리지 않게 맞춘 값도 지금 것으로 */
      if(rb){ try{ const A=obj(raw("hyeng_acct_sync")); if(A && A.sm && less(sm, A.sm)){ A.sm=Object.assign({}, A.sm, {e:sm.e, st:sm.st}); oSet.call(LS, "hyeng_acct_sync", JSON.stringify(A)); } oDel.call(LS, RB); }catch(e){} }
      if(!put) return false; lastH=h;
      const K=(await iKeys())||[], lim=day(Date.now()-3*864e5); for(const k of K){ const m=String(k).match(/^d(\d{8})\|/); if(m && m[1]<lim) await iDel(k); }
      return true; }catch(e){ return false; }finally{ busy=false; } };
  /* ── 사라진 것 · 줄어든 것 찾기 → 되살리기 ── */
  const cover=()=>{ if(document.getElementById("hySafe")) return; const go=()=>{ if(!document.body){ setTimeout(go, 60); return; } if(!hold || document.getElementById("hySafe")) return; const d=document.createElement("div"); d.id="hySafe"; d.setAttribute("role","status");
      d.style.cssText="position:fixed;inset:0;z-index:2147483100;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:linear-gradient(#2f2369,#5a43cf);color:#fff;text-align:center;font-family:'Pretendard','Noto Sans KR',sans-serif;touch-action:none";
      d.innerHTML='<div style="font-size:56px;line-height:1">🛟</div><b style="font-size:22px;font-weight:900">기록을 되살리고 있어요</b><span style="font-size:16px;font-weight:700;color:#e3dbff">잠깐만 기다려 줘요</span>'; document.body.appendChild(d); }; go(); };
  const uncover=()=>{ const d=document.getElementById("hySafe"); if(d) d.remove(); };
  /* 「먼저 놀기」로 새로 시작한 칸 — 인터넷이 되면 서버 것을 받아 그사이 번 것과 합침 */
  const join=(k, a, b)=>{ const A=obj(a), B=obj(b); if(!A) return b; if(!B) return a; const o=Object.assign({}, B, A);
    if(/wallet_v1/.test(k)){ o.gems=(A.gems|0)+(B.gems|0); o.earned=(A.earned|0)+(B.earned|0); o.owned=[...new Set([].concat(A.owned||[], B.owned||[]))]; o.paid=Object.assign({}, B.paid, A.paid); o.log=[].concat(A.log||[], B.log||[]).slice(-200); }
    else if(/study_v1/.test(k)){ o.lv=Object.assign({}, A.lv); Object.keys(B.lv||{}).forEach(x=>{ o.lv[x]=Math.max(o.lv[x]|0, B.lv[x]|0); }); o.seen=Object.assign({}, B.seen, A.seen); } return JSON.stringify(o); };
  async function need(){ let L=null; try{ L=JSON.parse(raw(ND)||"null"); }catch(e){} if(!Array.isArray(L) || navigator.onLine===false) return false; for(let i=0;i<30 && !S.more;i++) await new Promise(r=>setTimeout(r, 200));
    let m=null; try{ m=S.more ? await wait(S.more(L), 9000, "late") : "late"; }catch(e){ m="late"; } if(m==="late") return false; let n=0; if(m) L.forEach(k=>{ if(typeof m[k]==="string" && !broke(k, m[k])){ try{ oSet.call(LS, k, join(k, m[k], raw(k))); n++; }catch(e){} } });
    try{ oDel.call(LS, ND); }catch(e){} if(!n) return false; say("나중에 되살림 (서버) "+n); return again("🛟 기록을 되살렸어요"); }
  addEventListener("online", ()=>{ if(!hold && raw(ND)) setTimeout(()=>need(), 1500); });
  let fixing=null; function find(){ return fixing || (fixing=run().catch(()=>false).then(v=>{ fixing=null; return v; })); }
  S.fix=find;
  async function run(){ const o=own(), rb=S.rb(), B=S.bad, bk=Object.keys(B), now=S.sums(), got={}, H=had, gone=k=>H ? !(k in H) : raw(k)==null; had=null;
    /* 꽉 차서 못 넣고 두었던 것 */
    const pn=await iGet("pend|"+o); let pn1=0; if(pn && pn.d && Object.keys(pn.d).length){ let ok=!rb; if(ok) for(const k of Object.keys(pn.d)){ try{ oSet.call(LS, k, pn.d[k]); pn1++; }catch(e){ if(S.free()){ try{ oSet.call(LS, k, pn.d[k]); pn1++; continue; }catch(e2){} } ok=false; break; } }
      if(ok || rb) await iDel("pend|"+o); if(ok && pn1){ say("꽉 차서 두었던 기록을 넣음"); return again("💾 지난번에 못 넣은 기록을 저장했어요"); } }
    let sn=await iGet("now|"+o); const lost=bk.slice();
    /* 기기 저장이 통째로 사라졌는데 여벌은 남음 → 마지막에 쓰던 아이 것으로 (로그인은 다시) */
    if(fresh && !sn && !bk.length){ const K=((await iKeys())||[]).filter(k=>/^now\|/.test(k)); let b=null; for(const k of K){ const v=await iGet(k); if(v && v.d && v.d.hyeng_nick && (!b || v.at>b.at)) b=v; }
      if(b){ hold=true; cover(); let n=0; Object.keys(b.d).forEach(k=>{ if(core(k) || raw(k)==null || k==="hyeng_dev" || k==="hyeng_nick"){ try{ oSet.call(LS, k, b.d[k]); n++; }catch(e){} } }); say("저장이 통째로 사라짐 — 여벌로 되살림 ("+n+"칸)"); return again("🛟 기록을 되살렸어요"); } }
    if(sn && sn.d && !rb){ const dn=less(now, sn.sm); Object.keys(sn.d).forEach(k=>{ if(!core(k) || lost.indexOf(k)>=0 || broke(k, sn.d[k])) return; if(gone(k)) lost.push(k); });
      if(dn) ["hyeng_wallet_v1","hyeng_study_v1"].forEach(k=>{ if(lost.indexOf(k)<0 && sn.d[k] && raw(k)!==sn.d[k] && less(sumOf(x=>x===k ? raw(k) : sn.d[x]), sn.sm)) lost.push(k); });
      if(lost.length>bk.length) Object.keys(sn.d).forEach(k=>{ if(!core(k) && gone(k)) lost.push(k); }); }   /* 큰 칸이 사라졌으면 같이 사라진 작은 칸(🪙 · 설정)도 */
    if(!lost.length) return raw(ND) ? await need() : false;
    hold=true; cover(); const src=[];
    if(sn && sn.d) src.push(sn.d); for(let i=1;i<=3 && lost.some(k=>!src.some(d=>d[k] && !broke(k, d[k])));i++){ const y=await iGet("d"+day(Date.now()-i*864e5)+"|"+o); if(y && y.d) src.push(y.d); }
    lost.forEach(k=>{ const d=src.find(x=>x[k] && !broke(k, x[k])); if(d) got[k]=d[k]; });
    let left=lost.filter(k=>!got[k]), from="여벌";
    if(left.length){ for(let i=0;i<30 && !S.more;i++) await new Promise(r=>setTimeout(r, 200)); if(S.more){ let m=null; try{ m=await wait(S.more(left), 9000, null); }catch(e){} if(m) left.forEach(k=>{ if(typeof m[k]==="string" && !broke(k, m[k])){ got[k]=m[k]; from="서버"; } }); } left=lost.filter(k=>!got[k]); }
    if(bk.length) await iPut("bad|"+o, {at:Date.now(), d:B});   /* 깨진 글도 남겨 둠 (선생님이 살펴볼 수 있게) */
    let fail=0; Object.keys(got).forEach(k=>{ try{ oSet.call(LS, k, got[k]); }catch(e){ fail++; } });
    const offl=left.some(k=>bk.indexOf(k)>=0) && navigator.onLine===false;
    if(offl && !Object.keys(got).length){ say("저장 칸이 깨짐 — 인터넷이 없어 기다림", {st:lost.join(",").slice(0,300)}); const d=document.getElementById("hySafe"); 
      const go=await new Promise(r=>{ addEventListener("online", ()=>r(1), {once:true}); if(!d) return; d.querySelector("span").textContent="인터넷에 연결해 줘요 · 서버에 있는 기록을 가져올게요"; const b=document.createElement("button"); b.type="button"; b.textContent="먼저 놀기 (나중에 되살리기)"; b.style.cssText="margin-top:10px;min-height:52px;padding:0 22px;border:0;border-radius:16px;background:#fff;color:#3a2a78;font:800 17px 'Pretendard','Noto Sans KR',sans-serif;cursor:pointer"; b.onclick=()=>r(0); d.appendChild(b); });
      if(go) return again(""); bk.forEach(k=>{ try{ oDel.call(LS, k); }catch(e){} }); try{ oSet.call(LS, ND, JSON.stringify(bk)); }catch(e){} return again(""); }   /* 새로 시작해도 서버 기록은 안 덮음(줄어든 기록은 안 올림) → 인터넷이 되면 서버 것으로 */
    left.forEach(k=>{ if(k in B) try{ oDel.call(LS, k); }catch(e){} });   /* 어디에도 없으면 그 칸만 새로 시작 */
    say(Object.keys(got).length ? "되살림 ("+from+")"+(left.length ? " · 못 찾음 "+left.length : "")+(fail ? " · 못 넣음 "+fail : "") : "저장 칸이 깨짐 — 되살릴 것이 없음", {st:lost.join(",").slice(0,300)});
    if(!Object.keys(got).length && !bk.length){ hold=false; uncover(); return false; }
    return again(Object.keys(got).length && !fail ? "🛟 기록을 되살렸어요" : "⚠️ 기록 일부를 되살리지 못했어요 · 선생님께 말해 줘요"); }
  /* 새로 켬 (1분 안에 세 번까지 — 되풀이 막기) */
  function again(m){ let n=[]; try{ n=(JSON.parse(sessionStorage.getItem("hyeng_safe_n")||"[]")||[]).filter(t=>Date.now()-t<60000); }catch(e){} if(n.length>=3){ hold=false; S.bad={}; uncover(); return false; }
    try{ n.push(Date.now()); sessionStorage.setItem("hyeng_safe_n", JSON.stringify(n)); if(m) sessionStorage.setItem("hyeng_safe_msg", m); }catch(e){} hold=true; cover(); setTimeout(()=>location.reload(), 300); return true; }
  const msg=()=>{ let m=""; try{ m=sessionStorage.getItem("hyeng_safe_msg")||""; sessionStorage.removeItem("hyeng_safe_msg"); }catch(e){} if(!m) return; S.last=m; const go=()=>{ if(!document.body){ setTimeout(go, 200); return; } const b=document.createElement("div"); b.id="hySafeMsg"; b.setAttribute("role","status"); b.textContent=m;
      b.style.cssText="position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 12px);transform:translateX(-50%);z-index:99997;max-width:calc(100vw - 24px);padding:11px 18px;border-radius:16px;background:#1f7f45;color:#fff;font:800 16px/1.4 'Pretendard','Noto Sans KR',sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.35);text-align:center"; if(/^⚠️/.test(m)) b.style.background="#b3261e"; document.body.appendChild(b); setTimeout(()=>b.remove(), /^⚠️/.test(m) ? 9000 : 5000); }; go(); };
  /* ── 서버 저장 막기 — 마지막으로 맞춘 것(sm)보다 모은 것이 줄었으면 올리지 않음 (우리가 지운 것은 빼고) ── */
  S.cloudOk=()=>raw(CRB)==="1"; S.cloudDone=()=>{ try{ oDel.call(LS, CRB); }catch(e){} };
  S.shrunk=sm=>{ if(S.rb()) return false; return less(S.sums(), sm); };
  let ready=false; S.ready=()=>ready; if(hold) cover();
  msg(); find().then(v=>{ if(v) return; if(hold){ hold=false; S.bad={}; uncover(); } ready=true; later(+window.HY_SAFE_MS||20000); setInterval(()=>{ if(!document.hidden) S.snap(); }, 120000); });
  document.addEventListener("visibilitychange", ()=>{ if(document.hidden) S.snap(); });
}catch(e){} })();
/* (v751) 🗂 같은 기기에서 게임 탭(창) 두 개 — 1차 점검 audit_c_two_tab_stale (B1) · 사용자(12-07) 「보안·탭 두 개 문제 올리기 전에 고치자」
   미리 열어 둔 탭은 공부·보석 기록을 메모리에 들고 있다가 그대로 다시 써서, 다른 탭에서 새로 한 것(★·만난 단어·💎)을 덮고 계정 서버까지 올렸음
   → 마지막으로 연 탭 · 만진 탭만 기록을 씀. 다른 탭은 「다른 곳에서 켜져 있어요」 덮개 + 기록 칸 쓰기 막음(조용히 버림) → 누르거나 다시 보면 새로 켜서(지금 기록으로) 이어 함
   · 계정으로 로그인한 아이 기기만 (선생님 기기·TV·관리 화면은 탭 여러 개를 같이 씀 → 그대로) · 기기 칸(효과음·화질 …)·계정 칸(hyeng_acct*)은 막지 않음 (계정 맞춤 표시 hyeng_acct_sync 는 막음)
   · 알림 = localStorage "hytab" (모든 브라우저 · 다른 탭에만 storage 소식이 감) · 시험(자동 브라우저)은 window.HY_TAB_LOCK 을 켤 때만 */
(function(){ try{
  const LS=window.localStorage, P=Storage.prototype; if(!LS || P.__hyTab) return; P.__hyTab=1;
  if(navigator.webdriver && !window.HY_TAB_LOCK) return;
  if(!/(\/|index\.html|house\.html)$/.test(location.pathname)) return;   /* 게임 · My Town 만 (err.html 같은 선생님 화면은 빼고) */
  const KEY="hytab", ID=Date.now().toString(36)+Math.random().toString(36).slice(2,8), oSet=P.setItem, oDel=P.removeItem;
  let off=false, lastC=0, blocked=0, el=null;
  const acct=()=>{ try{ const a=JSON.parse(LS.getItem("hyeng_acct")||"null"); return !!(a && a.uid && a.ds); }catch(e){ return false; } };
  const data=k=>{ k=String(k); if(k==="hyeng_acct_sync") return true; if(!/^(hyeng|wgr)_/.test(k) || /^hyeng_(cloud_|move_)/.test(k)) return false;
    const H=window.HYSYNC; try{ if(H && (H.SKIP.test(k) || H.DEV.test(k))) return false; }catch(e){} return !/^hyeng_acct/.test(k); };
  P.setItem=function(k, v){ if(off && this===LS && data(k)){ blocked++; return; } return oSet.call(this, k, v); };
  P.removeItem=function(k){ if(off && this===LS && data(k)){ blocked++; return; } return oDel.call(this, k); };
  function claim(force){ if(off) return; const t=Date.now(); if(!force && t-lastC<1500) return; lastC=t; try{ oSet.call(LS, KEY, ID+"|"+t); }catch(e){} }
  function wake(){ if(!off) return; try{ el && (el.querySelector("b").textContent="⏳ 새로 켜는 중…"); }catch(e){} location.reload(); }
  function sleep(){ if(off) return; off=true; window.HY_TAB_OFF=1;
    const go=()=>{ if(!document.body){ setTimeout(go, 200); return; } if(el) return; el=document.createElement("div"); el.id="hyTab"; el.setAttribute("role","alertdialog");
      el.style.cssText="position:fixed;inset:0;z-index:99998;display:flex;align-items:center;justify-content:center;background:rgba(12,8,34,.86);font-family:'Pretendard','Noto Sans KR',sans-serif;cursor:pointer;touch-action:none";
      el.innerHTML='<div style="width:min(380px,calc(100vw - 32px));border-radius:22px;padding:22px 18px 18px;text-align:center;color:#fff;background:linear-gradient(180deg,#3f2f7e,#241a55);border:2px solid #e0b24a;box-shadow:0 14px 34px rgba(0,0,0,.6)">'
        +'<div style="font-size:44px;line-height:1">📱</div><b style="display:block;margin:10px 0 6px;font:900 22px/1.35 Pretendard,&quot;Noto Sans KR&quot;,sans-serif;color:#fff3c4">다른 탭에서 게임이 켜져 있어요</b>'
        +'<p style="margin:0 0 16px;font:700 16px/1.5 Pretendard,&quot;Noto Sans KR&quot;,sans-serif;color:#d9d2ef">기록이 섞이지 않게 여기는 쉬고 있어요<br>여기서 하려면 눌러요</p>'
        +'<button type="button" style="width:100%;min-height:54px;border:3px solid #2a1650;border-radius:16px;background:linear-gradient(180deg,#fff4a8,#ffcf3d 45%,#e39700);color:#2a1650;font:900 20px Pretendard,&quot;Noto Sans KR&quot;,sans-serif;box-shadow:0 5px 0 #2a1650">▶ 여기서 할래요</button></div>';
      el.addEventListener("pointerdown", e=>{ e.preventDefault(); e.stopPropagation(); wake(); }, true);
      document.body.appendChild(el); }; go(); }
  addEventListener("storage", e=>{ if(e.key!==KEY || !e.newValue) return; const id=String(e.newValue).split("|")[0]; if(id && id!==ID && acct()) sleep(); });
  /* 만지면 「지금 여기」 (1.5초에 한 번까지) · 쉬는 탭은 덮개만 받음 */
  ["pointerdown","keydown"].forEach(ev=>document.addEventListener(ev, ()=>claim(), {capture:true, passive:true}));
  document.addEventListener("visibilitychange", ()=>{ if(document.hidden) return; if(off) wake(); else claim(true); });
  addEventListener("pageshow", e=>{ if(e.persisted && !document.hidden) claim(true); });
  if(!document.hidden) claim(true);
  window.HY_TAB={off:()=>off, id:ID, blocked:()=>blocked, sleep, wake, claim};
}catch(e){} })();
/* (v762) 🚪 넘어가는 중 화면 — 마을 ↔ 게임으로 나갈 때 누르는 순간 바로 덮어서 「멈춘 것」처럼 안 보이게 · 그동안 막 누른 것이 다음 화면 단추를 누르지 않게
   HYGO(주소) = 덮개를 띄우고 넘어감 · <a href="…index.html"> 은 저절로 · 되돌아오거나(pageshow) 12초가 지나면 걷음 */
(function(){ try{
  const HOME='<path d="M14 34 40 13l26 21v31a5 5 0 0 1-5 5H19a5 5 0 0 1-5-5z" fill="#fff3d6"/><path d="M8 37 40 11l32 26" fill="none" stroke-width="9" stroke="#3b2433"/><path d="M8 37 40 11l32 26" fill="none" stroke-width="4.5" stroke="#ff7a6b"/><path d="M33 70V50a7 7 0 0 1 14 0v20z" fill="#8a5a3c"/>',
    PAD='<path d="M22 28h36c11 0 17 10 17 22 0 10-4 16-11 16-6 0-8-7-13-7H29c-5 0-7 7-13 7C9 66 5 60 5 50c0-12 6-22 17-22z" fill="#7c6cf0"/><path d="M24 38v14M17 45h14" stroke="#fff" stroke-width="5" fill="none"/><circle cx="53" cy="41" r="4" fill="#ffd23f" stroke="none"/><circle cx="61" cy="50" r="4" fill="#ff7a9a" stroke="none"/>';
  let t=0;
  const off=()=>{ clearTimeout(t); const d=document.getElementById("hyGo"); if(d) d.remove(); };
  const on=town=>{ if(document.getElementById("hyGo")) return; const d=document.createElement("div"); d.id="hyGo"; d.setAttribute("role","status");
    d.setAttribute("style","position:fixed;inset:0;z-index:2147483000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:"+(town?"linear-gradient(#bfe6ff,#eaf7ff 60%,#d8f0d0)":"linear-gradient(#3a2a78,#6a4fd0)")+";touch-action:none;color:"+(town?"#3b2433":"#fff"));
    d.innerHTML='<style>@keyframes hyGoB{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}@keyframes hyGoD{0%,80%,100%{opacity:.25;transform:scale(.8)}40%{opacity:1;transform:scale(1)}}#hyGo i{width:12px;height:12px;border-radius:50%;background:currentColor;animation:hyGoD 1s infinite}@media (prefers-reduced-motion:reduce){#hyGo svg{animation:none!important}}</style>'
      +'<svg viewBox="0 0 80 80" width="96" height="96" stroke="#3b2433" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round" style="animation:hyGoB .8s ease-in-out infinite" aria-hidden="true">'+(town?HOME:PAD)+'</svg><b style="font:400 23px Jua,Pretendard,&quot;Noto Sans KR&quot;,sans-serif">'+(town?"마을로 가는 중":"게임으로 가는 중")+'</b><span style="display:flex;gap:8px"><i></i><i style="animation-delay:.15s"></i><i style="animation-delay:.3s"></i></span>';
    ["pointerdown","click","touchstart"].forEach(k=>d.addEventListener(k, e=>{ e.stopPropagation(); if(k!=="touchstart") e.preventDefault(); }, {passive:k==="touchstart"}));
    (document.body||document.documentElement).appendChild(d); clearTimeout(t); t=setTimeout(off, 12000); };
  /* 덮개가 한 번 그려진 다음 넘어감 (바로 넘어가면 브라우저가 옛 화면을 그대로 둠) */
  window.HYGO=function(u){ if(String(u).charAt(0)==="#"){ location.href=u; return; } if(document.getElementById("hyGo")) return; on(/house\.html/.test(u)); let go=0; const f=()=>{ if(go) return; go=1; location.href=u; }; try{ requestAnimationFrame(()=>requestAnimationFrame(f)); }catch(e){} setTimeout(f, 120); };
  window.HYGO.on=on; window.HYGO.off=off;
  addEventListener("pageshow", e=>{ if(e.persisted) off(); });
  document.addEventListener("click", e=>{ if(e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return; const a=e.target && e.target.closest && e.target.closest("a[href]"); if(!a || a.target==="_blank" || a.hasAttribute("download")) return;
    const h=a.getAttribute("href"); if(!/^(\.\.\/index\.html|(\.\/)?proto\/house\.html)(#.*)?$/.test(h)) return; e.preventDefault(); window.HYGO(h); });
}catch(e){} })();
