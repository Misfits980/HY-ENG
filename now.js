/* (v753 P1-B) 🟢 지금 접속 — 아이 기기가 「지금 무엇을 하나」를 /hy/now/<아이> 에 쓰고, 선생님 말(/hy/msg/<아이>)을 받아 작은 띠로 보여 줌
   게임(index.html)과 My Town(proto/house.html)이 같이 씀 (chat.js 처럼 <script> 한 줄)
   누가 씀: 이름이 정해진 아이 기기 — 아이 id = 게임 Kid.me().id(HyDay · /hy/day 와 같은 id) · My Town mtId()
     안 씀: 🧑‍🏫 선생님 기기 · 이름을 안 고른 공용 패드 · 쉬는 탭(HY_TAB.off) · 인터넷이 없을 때 · 자동 시험(navigator.webdriver — HYNOW.force=1 일 때만)
   한 줄 /hy/now/<id> = {n, t(반), w:'s'공부|'r'달리기|'m'My Town|'c'수업 게임|'h'쉬는 중,
        m:'d30|gram|life|read|ph|exam|hw|quick'(공부만) · d:'G5-6 6-2'(공부) · 'Stage 4'(달리기) · '⛲ 광장'(My Town) · '⚔️ 레이드'(수업),
        q(지금 몇 번째) tot ok ng h:'1101110111'(최근 10문제 · 1 맞음 0 틀림) — 문제 푸는 중만,
        x:{w 단어, a 고른 답, k:2 같은 문제 2번 틀림 | 1 한 문제 60초↑, s 그 문제 시작 시각} — 막혔을 때만,
        li(마지막으로 화면을 만진 때) · p:[x,z](섬만 · 정수 · 섬 지도 자리 = 월드 − ISLE.OX/OZ) · f:[같은 곳 친구 이름 ≤3](섬만) · sc(달리기 점수) · at}
   쓰기: 15초 + 0~5초 흔들기(아이마다 흩어지게) · 화면이 보일 때만 · 처음은 PUT 으로 다 · 그 뒤엔 바뀐 칸만 PATCH (?print=silent = 쓴 값을 돌려받지 않음)
         하는 곳(w·m)이 바뀌거나 🆘(x)가 생기고 풀릴 때는 바로(3초 간격) · 화면을 숨기거나 pagehide = DELETE(keepalive) · 실패해도 조용히(다음엔 PUT 다시)
   🆘: 같은 문제 2번 틀림 = k:2(「한 번 더 골라 볼까요?」 뒤 또 틀림 · 한 번 더가 없는 문제는 바로 다시(retry)에서 또 틀림) · 한 문제에 60초 넘게 = k:1
       맞히거나 다른 단어 문제로 가면 풀림(같은 단어 바로 다시는 그대로) · 3분 지나면 저절로 풀림 · x.s = 그 문제를 시작한 때(선생님 화면 「1분 20초」)
   선생님 말 /hy/msg/<id>/<mid> = {e:'clap|tip|come|bye', g:0|5, at}: 화면이 보일 때 20초마다 GET · 받으면 화면 위쪽에 작은 띠 3초(🧑‍🏫 + 말 · 💎+5)
         g=5 → 💎+5 (한 아이 하루 3번까지 · 이 기기 기록) · 받은 줄은 DELETE · 20분 넘은 말은 띄우지 않고 지움 · 매일 뜨는 창이 아님(선생님이 보낼 때만)
   띠 자리(시안 P1-1e 3차): Daily 30 문제 = 진행 막대와 싸움 그림 사이(그림을 8px 넘게 안 덮음) · My Town = 보석·코인 줄 바로 밑 · 그 밖 = 화면 위 가운데
   친구 상태(chat.js /kchat/on)와 「지금 무엇을 하나」 판단은 HYNOW.mode() 하나 — 길은 둘(친구용 짧은 상태 · 선생님용 자세한 것) */
(function(){
"use strict";
if(window.HYNOW) return;
const FBU="https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app";
const TOWN=/\/proto\//.test(location.pathname);
const STAFF=/선\s*생\s*님|쌤|관\s*리\s*자|운\s*영\s*자|원\s*장\s*님|teacher|admin|staff|manager/i;
/* 시간(ms) — 시험이 줄여 씀 */
const C={TICK:15000, JIT:5000, GAP:3000, POLL:20000, STUCK:60000, XTTL:180000, BAND:3000, MTTL:20*60000, GEMS:3};
const E={clap:["👏","잘하고 있어!"], tip:["💡","천천히 다시 읽어 봐"], come:["🙋","선생님한테 와 볼래?"], bye:["🌙","오늘은 여기까지!"]};
const W={d30:"s", run:"r", town:"m", "class":"c", home:"h"};
const S={id:"", sent:null, last:0, busy:false, again:false, st:0, tt:0, pt:0, ac:null, n:0, b:0, li:Date.now(), md:"", fk:"",
  t0:-1, h:"", qa:0, qr:null, hq:null, x:null, xAt:0, xq:null, mb:false, Q:[], shown:false, on:false};
const $=id=>document.getElementById(id);
const on=id=>{ const e=$(id); return !!(e && e.classList.contains("on")); };
const vis=id=>{ const e=$(id); return !!(e && e.style.display!=="none"); };
const day=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
const jget=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||"null"); return v==null ? d : v; }catch(e){ return d; } };
const jset=(k,v)=>{ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const cut=(s,n)=>String(s==null?"":s).replace(/[\u0000-\u001f]/g,"").replace(/\s+/g," ").trim().slice(0,n);
const nick=()=>{ let n=""; try{ n=(localStorage.getItem("hyeng_nick")||"").trim(); }catch(e){} return /^player$/i.test(n) ? "" : n; };
const nm=s=>{ s=cut(String(s||"").replace(/^👤\s*/,""), 12); return (!s || STAFF.test(s)) ? "친구" : s; };

/* ── 지금 무엇을 하나 (chat.js stNow 와 같은 판단 — 친구 상태도 이것을 씀) ── */
function mode(){ if(TOWN) return "town";
  if(on("scRaid")) return "class";
  try{ if((typeof G!=="undefined" && G.running) || on("scVs") || on("scVsOver") || on("scOver") || on("scPause")) return "run"; }catch(e){}
  return on("scStudy") ? "d30" : "home"; }

/* 나는 누구 — {id, n, t} · 쓰면 안 되는 기기는 null */
function who(){
  if(TOWN){ let D={}; try{ D=HY_DEVK(); if(D.teacher) return null; }catch(e){} let id="", K={}; try{ id=mtId(); K=kidInfo(); }catch(e){ return null; }
    if(!K.rid && (D.acpad || !nick())) return null;   /* 🏫 학원 패드 로그인 전 · 이름이 없는 기기 = 안 씀 */
    return id ? {id, n:K.n, t:K.t||""} : null; }
  try{ if(Kid.teacher()) return null; const m=Kid.me(); if(!m || !m.id || m.teacher) return null; let t=m.t||"";
    if(Kid.acPad() && !(window.Acct && Acct.on())) return null;   /* 🏫 학원 패드 — 아이가 로그인하기 전(반 → 얼굴 화면) = 안 씀 */
    if(m.tmp && !nick()) return null;   /* 이름도 명단 연결도 없는 기기(「플레이어」) = 안 씀 */
    if(t==="all"){ try{ t=(HyBoss.kids()[m.id]||{}).t||""; }catch(e){ t=""; } }
    return {id:String(m.id).replace(/[.#$\[\]\/]/g,"").slice(0,40), n:m.n, t:t==="all" ? "" : t}; }catch(e){ return null; } }
function can(){ if(navigator.webdriver && !HYNOW.force) return false; if(document.hidden) return false; try{ if(window.HY_TAB && HY_TAB.off()) return false; }catch(e){} return true; }

/* ── 공부 자세히 (StudyUI 가 가진 값만 읽음) ── */
function sub(U){ try{ if(U.ex) return "exam"; if(U.rdMode) return "read"; if(U.retryMode) return "quick";
    try{ const c=HyHW.on() && HyHW.c; if(c && c.set===U.set){ const k=Study.lessons(U.set).indexOf(U.les); if(k>=(c.from|0) && k<=(c.to|0)) return "hw"; } }catch(e){}
    if(typeof WORD_SETS!=="undefined" && WORD_SETS[U.set] && WORD_SETS[U.set].phonics) return "ph"; }catch(e){} return "d30"; }
function study(o){ const U=(typeof StudyUI!=="undefined") ? StudyUI : null; if(!U) return;
  if(vis("stGram")){ o.m="gram"; try{ const GU=window.GramUI||{}, g=GU.g;   /* 문법 묶음(js/gramui.js · 나중 받기)이 화면에 있을 때만 · 대역이면 g 없음 → 곳 이름만 */
      if(g && g.t) o.d=cut("📒 "+g.t, 30); if(GU.mode==="quiz" && GU.n>0){ o.q=Math.min(GU.n, (GU.qi|0)+1); o.tot=GU.n|0; } }catch(e){} return; }
  if(vis("stLife")){ o.m="life"; return; }
  o.m=sub(U); try{ if(U.set) o.d=cut(String(Study.label(U.set)).replace(/^\S+\s+/,"").replace(/Grade\s*/,"G")+(U.les && U.les.n!=null && vis("stLesson") ? " "+Study.stageNo(U.set, U.les.n) : ""), 30); }catch(e){}
  if(!vis("stLesson") || !U.qs || !U.qs.length) return;   /* 지도 · 끝 화면 = 어디인지만 */
  if(U.t0!==S.t0) fresh(U);
  o.tot=Math.max(1, U.total|0); o.q=Math.min(o.tot, (U.done|0)+1); o.ok=U.nOk|0; o.ng=U.wrong|0; if(S.h) o.h=S.h;
  if(S.x) o.x=S.x; }
function fresh(U){ S.t0=U.t0; S.h=""; S.x=null; S.xq=null; S.qr=null; S.hq=null; S.qa=Date.now(); }
const word=q=>cut((q && q.w && q.w.en) || (q && (q.form || q.ans)) || "", 24);
function picked(U){ try{ if(U.sel==null || U.sel<0) return ""; const b=document.querySelectorAll("#stQ .stOpt")[U.sel]; return b ? cut(b.textContent, 20) : ""; }catch(e){ return ""; } }
function unstuck(){ if(S.x){ S.x=null; S.xAt=0; soon(); } }
/* StudyUI.show 가 부름 — 새 문제(또는 카드)가 나옴 · 다른 단어로 넘어가면 🆘 풀림 (같은 단어 「바로 한 번 더」(retry)는 그대로 둠) */
function qOn(U, q){ if(U.t0!==S.t0) fresh(U); if(q===S.qr) return; S.qr=q; S.qa=Date.now(); if(S.x && word(q)!==S.x.w) unstuck(); }
/* StudyUI.result 가 부름(t2 없음) · StudyUI.try2 가 부름(t2=1 · 처음 틀림 → 「한 번 더 골라 볼까요?」)
   h = 문제마다 한 칸(한 번에 맞힘 1 · 틀림이나 두 번째에 맞힘 0 · 「바로 한 번 더」(retry)는 같은 문제라 안 셈)
   🆘 k:2 = 같은 문제 2번 틀림 — 한 번 더(try2) 뒤에 또 틀림(정답을 보기 직전) · 한 번 더가 없는 문제(OX·철자…)는 바로 다시(retry)에서 또 틀림 */
function ans(U, ok, t2){ const q=U.qs && U.qs[U.i]; if(!q || q.t==="intro") return; if(U.t0!==S.t0) fresh(U);
  if(!q.retry && S.hq!==q){ S.h=(S.h+(ok && !q.t2 && !t2 ? "1" : "0")).slice(-10); S.hq=q; }
  if(ok){ unstuck(); return; }
  if(t2 || !(q.t2 || q.retry)) return;
  const w=word(q), a=picked(U);
  if(S.x && S.x.w===w){ S.x.k=2; if(a) S.x.a=a; } else S.x={w, a, k:2, s:S.qa||Date.now()};
  S.xAt=Date.now(); S.xq=q; soon(); }

/* ── 달리기 · 수업 · My Town ── */
function run(o){ try{ if(typeof Battle!=="undefined" && Battle.role==="kid"){ o.w="c"; o.d="🏫 교실 배틀"; return; } o.d="Stage "+(G.stage|0); o.sc=Math.max(0, Math.min(1e7, G.score|0)); }catch(e){} }
function cls(o){ try{ o.d = (typeof Battle!=="undefined" && Battle.role==="kid") ? "🏫 교실 배틀" : (typeof BoardPad!=="undefined" && BoardPad.room) ? "🎲 파티 보드" : "⚔️ 레이드"; }catch(e){} }
function town(o){ try{
    const mg=window.MG; if(mg && mg.on){ const g=(mg.GM && mg.GM[mg.k]) || (mg.META && mg.META[mg.k]);   /* My Town 오락실(mg-core.js) — 게임 쪽 MG(js/class.js)와 다른 것 */ o.d=cut("🕹 오락실"+(g && g.nm ? " · "+g.nm : ""), 30); return; }
    const isle=typeof PL!=="undefined" && PL.isle && place===PL.isle;
    if(!isle){ o.d=cut((place && place.name) || "🏝 My Town", 30); return; }
    const w=document.querySelector("#ihMe small"); o.d=cut((w && w.textContent) || "🏝 우리 마을", 30);   /* isle-hud where() 가 그려 둔 곳 이름 */
    const h=typeof hero!=="undefined" && hero && hero.g && hero.g.position; if(!h) return; const ox=(window.ISLE && ISLE.OX)||0, oz=(window.ISLE && ISLE.OZ)||0;
    o.p=[Math.round(h.x-ox), Math.round(h.z-oz)];
    if(typeof VLN!=="undefined" && VLN.on && VLN.tree){ const now=Date.now(), F=[];
      Object.keys(VLN.tree).forEach(k=>{ if(F.length>=3 || (typeof myCode!=="undefined" && k===myCode)) return; const d=VLN.tree[k]; const p=d && d.p;
        if(!p || !d.i || !(now-(+p[4]||0)<60000) || (p[0]-h.x)*(p[0]-h.x)+(p[1]-h.z)*(p[1]-h.z)>64) return; F.push(nm(d.i.n)); });
      if(F.length) o.f=F; } }catch(e){} }

/* 지금 한 줄 (쓰지 않음 — 시험이 봄) */
function row(k){ k=k||who(); if(!k) return null; const md=mode(), o={n:nm(k.n), w:W[md]||"h"}; const t=cut(k.t, 24); if(t) o.t=t;
  if(md==="d30") study(o); else if(md==="run") run(o); else if(md==="class") cls(o); else if(md==="town") town(o);
  o.li=Math.floor(S.li/1000)*1000; o.at=Date.now(); return o; }
function diff(a, b){ const p={}; Object.keys(b).forEach(k=>{ if(JSON.stringify(a[k])!==JSON.stringify(b[k])) p[k]=b[k]; }); Object.keys(a).forEach(k=>{ if(!(k in b)) p[k]=null; }); return p; }

/* ── 서버 — 게임 = FB(이 기기 흉내 HY_FB_LOCAL 이면 FB 그대로 · 인터넷이 없으면 안 씀) · My Town = 바로 ── */
async function io(m, p, v, keep){
  let base=FBU, auth=false;
  if(TOWN){ if(typeof NET==="undefined") return false; let md=null; try{ md=await NET.ready(); }catch(e){} if(md!=="fb") return false; }
  else { if(typeof FB==="undefined") return false; let md=null; try{ md=await FB.ready(); }catch(e){}
    if(md!=="fb"){ if(md!=="local" || !window.HY_FB_LOCAL) return false;   /* 시험(기기 안 흉내)만 */
      if(m==="GET") return FB.get(p); return (await FB[m==="PATCH" ? "update" : "set"](p, m==="DELETE" ? null : v))!==false; }
    base=FB.base()||FBU; auth=true; }
  let u=base+p+".json"+(m==="GET" ? "" : "?print=silent");
  if(auth){ try{ if(typeof FBAuth!=="undefined" && FBAuth.on()){ if(!keep) await FBAuth.token(); u=FBAuth.q(u); } }catch(e){} }
  const o={method:m, cache:"no-store"}; if(m==="PUT" || m==="PATCH"){ o.body=JSON.stringify(v); o.headers={"Content-Type":"application/json"}; }
  if(keep) o.keepalive=true; else if(m!=="GET" && S.ac) o.signal=S.ac.signal;
  const r=await fetch(u, o); if(!r.ok) throw r.status; return m==="GET" ? r.json() : true; }
const path=id=>"/hy/now/"+id;

async function write(){ clearTimeout(S.st); S.st=0; if(S.busy){ S.again=true; return; }
  const k=can() ? who() : null; if(!k){ if(S.id) gone(); S.on=false; loop(); return; }   /* 아직 쓸 아이가 없어도 15초마다 다시 봄 (학원 패드 로그인 · 이름 고르기 뒤에 시작) */
  if(k.id!==S.id){ if(S.id && S.sent) del(S.id); S.id=k.id; S.sent=null; }
  S.on=true; const r=row(k), old=S.sent; S.busy=true; S.last=Date.now(); try{ S.ac=new AbortController(); }catch(e){ S.ac=null; }
  const body=old ? diff(old, r) : r; S.n++; S.b+=JSON.stringify(body).length;   /* 쓴 번수 · 글자 수 (시험이 셈) */
  try{ const ok=await io(old ? "PATCH" : "PUT", path(k.id), body); S.sent=ok ? r : null; }
  catch(e){ S.sent=null; }   /* 못 씀 → 다음엔 다 다시 (PUT) */
  finally{ S.busy=false; S.ac=null; }
  loop(); if(S.again){ S.again=false; soon(); } }
function soon(){ if(S.st || !S.on) return; S.st=setTimeout(write, Math.max(150, C.GAP-(Date.now()-S.last))); }
function loop(){ clearTimeout(S.tt); S.tt=setTimeout(()=>{ if(!document.hidden) write(); else loop(); }, C.TICK+Math.random()*C.JIT); }
function del(id){ io("DELETE", path(id), null, true).catch(()=>{}); }
/* 화면을 숨김 · 나감 — 지움 (쓰는 중인 것은 멈춤 · 다시 보이면 처음부터 PUT) */
function gone(){ clearTimeout(S.st); S.st=0; try{ if(S.ac) S.ac.abort(); }catch(e){} if(S.id && (S.sent || S.busy)) del(S.id); S.sent=null; }

/* 1초마다(화면이 보일 때 · 쓰는 기기만) — 하는 곳이 바뀌면 바로 · 한 문제 60초 = 🆘 · 3분 지나면 풀림 (가벼운 값만 봄) */
function watch(){ if(document.hidden || !S.on) return; const md=mode(); let fk=md;
  if(TOWN){ try{ fk+="|"+(place && place.key)+"|"+(window.MG && window.MG.on ? window.MG.k : ""); }catch(e){} }
  else if(md==="d30") fk+="|"+(vis("stGram") ? "g" : vis("stLife") ? "l" : vis("stLesson") ? "q" : "p");
  if(fk!==S.fk){ const first=!S.fk; S.fk=fk; if(!first) soon(); }
  const now=Date.now(); if(S.x && now-S.xAt>C.XTTL){ S.x=null; S.xAt=0; soon(); }
  if(md==="d30" && !S.x && S.qr && vis("stLesson")){ try{ const U=StudyUI, q=U.qs[U.i];
      if(q===S.qr && q.t!=="intro" && !U.locked && S.xq!==q && now-S.qa>C.STUCK){ S.x={w:word(q), a:"", k:1, s:S.qa}; S.xAt=now; S.xq=q; soon(); } }catch(e){} } }

/* ── 선생님 말 받기 ── */
async function poll(){ if(S.mb || !S.on || !S.id || !can()) return; const id=S.id; S.mb=true;
  try{ const v=await io("GET", "/hy/msg/"+id); if(!v || typeof v!=="object") return; const seen=jget("hyeng_now_seen", {}), now=Date.now();
    Object.keys(seen).forEach(k=>{ if(now-(+seen[k]||0)>2*86400e3) delete seen[k]; });
    Object.keys(v).sort().forEach(mid=>{ const m=v[mid]; io("DELETE", "/hy/msg/"+id+"/"+mid).catch(()=>{});
      if(seen[mid] || !m || typeof m!=="object" || !E[m.e] || !(typeof m.at==="number") || now-m.at>C.MTTL) return; seen[mid]=now;
      const g=(m.g|0)===5 && gem(id); S.Q.push({e:m.e, g}); });
    jset("hyeng_now_seen", seen); next(); }
  catch(e){} finally{ S.mb=false; } }
/* 💎+5 — 한 아이 하루 3번까지 (이 기기 기록) */
function gem(id){ const d=day(); let o=jget("hyeng_now_gem", null); if(!o || o.d!==d) o={d, k:{}}; const n=o.k[id]|0; if(n>=C.GEMS) return false;
  let ok=false; const why="🧑‍🏫 선생님 칭찬";
  if(TOWN) ok=townGem(5, why); else { try{ Wallet.addGems(5, why); ok=true; }catch(e){} }
  if(ok){ o.k[id]=n+1; jset("hyeng_now_gem", o); } return ok; }
function townGem(n, why){ try{ if(typeof WAL!=="undefined" && !WAL.on) return false; }catch(e){}   /* 이름 고른 공용 패드 아이 = 마을 보석 따로 → 안 줌 */
  const K="hyeng_wallet_v1"; let a=jget(K, null); if(!a || typeof a!=="object") a={gems:0, pts:0, owned:[], wear:{}, paid:{}, earned:0};
  a.gems=(a.gems|0)+n; a.earned=(a.earned|0)+n; a.log=a.log||[]; a.log.push([Date.now(), n, why, a.gems]); if(a.log.length>200) a.log.splice(0, a.log.length-200);
  try{ localStorage.setItem(K, JSON.stringify(a)); }catch(e){ return false; }
  try{ dispatchEvent(new StorageEvent("storage", {key:K})); }catch(e){}   /* My Town 지갑이 다시 읽음(다른 탭에서 바뀐 것과 같은 길) */
  return true; }

/* ── 띠 (시안 P1-1e 3차: 한 줄 · 휴대폰 26px · 패드 32px · 글 13.5/16px · 테 2px · 남은 시간 줄은 띠 안 아래 2px) ── */
const CSS="#hyTch{position:fixed;left:50%;top:56px;z-index:2147483001;display:flex;align-items:center;gap:5px;box-sizing:border-box;height:26px;padding:0 11px 0 7px;border-radius:999px;background:rgba(255,253,247,.97);border:2px solid #f0b43c;box-shadow:0 2px 0 rgba(59,36,51,.28),0 4px 10px rgba(0,0,0,.22);color:#2a1650;font:900 13.5px/1 var(--font,system-ui,sans-serif);white-space:nowrap;overflow:hidden;max-width:calc(100vw - 40px);pointer-events:none;opacity:0;-webkit-transform:translate(-50%,-10px);transform:translate(-50%,-10px);transition:opacity .25s,transform .25s}"
  +"#hyTch.on{opacity:1;-webkit-transform:translate(-50%,0);transform:translate(-50%,0)}#hyTch[hidden]{display:none}"
  +"#hyTch .ic{font-size:14px;line-height:1}#hyTch .gm{display:inline-flex;align-items:center;height:17px;padding:0 6px;border-radius:99px;background:linear-gradient(180deg,#7fe6ff,#3fb6e8);color:#06324a;font-size:11.5px;font-weight:900;margin-left:1px}"
  +"#hyTch .tm{position:absolute;left:12px;right:12px;bottom:1px;height:2px;border-radius:2px;background:rgba(42,22,80,.1);overflow:hidden}"
  +"#hyTch .tm::after{content:\"\";position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:2px;background:#f0b43c;-webkit-transform-origin:0 50%;transform-origin:0 50%}"
  +"#hyTch.on .tm::after{-webkit-animation:hyTchT var(--bt,3s) linear forwards;animation:hyTchT var(--bt,3s) linear forwards}"
  +"@-webkit-keyframes hyTchT{from{-webkit-transform:scaleX(1)}to{-webkit-transform:scaleX(0)}}@keyframes hyTchT{from{transform:scaleX(1)}to{transform:scaleX(0)}}"
  +"@media (min-width:700px){#hyTch{height:32px;font-size:16px;padding:0 14px 0 9px;gap:6px}#hyTch .ic{font-size:17px}#hyTch .gm{height:21px;font-size:13px;padding:0 8px}}"
  +"@media (prefers-reduced-motion:reduce){#hyTch{transition:none}}";
function el(){ let b=$("hyTch"); if(b) return b;
  if(!$("hyTchCss")){ const s=document.createElement("style"); s.id="hyTchCss"; s.textContent=CSS; (document.head||document.documentElement).appendChild(s); }
  b=document.createElement("div"); b.id="hyTch"; b.hidden=true; b.setAttribute("role", "status"); b.setAttribute("aria-live", "polite"); document.body.appendChild(b); return b; }
const R=e=>{ if(!e) return null; const r=e.getBoundingClientRect(); return r.width || r.height ? r : null; };
/* 띠 위 끝(px) — 문제 화면 = 진행 막대와 싸움 그림 사이 · My Town = 보석·코인 줄 밑 · 그 밖 = 위쪽 */
function top(h){ if(TOWN){ const r=R($("ihRes")); return r ? Math.round(r.bottom+8) : 64; }
  if(on("scStudy") && vis("stLesson")){ const p=R(document.querySelector("#stLesson .stProg")), s=R($("stBt"));
    let t=s ? s.top-h+8 : (p ? p.bottom+6 : 50); if(p) t=Math.max(t, p.bottom+3); return Math.round(t); }
  return 56; }
function next(){ if(S.shown || !S.Q.length || document.hidden) return; const m=S.Q.shift(), b=el(), e=E[m.e];
  b.innerHTML='<span class="ic">🧑‍🏫</span><span class="tx">'+e[0]+" "+e[1]+"</span>"+(m.g ? '<span class="gm">💎+5</span>' : "")+'<i class="tm"></i>';
  b.style.setProperty("--bt", (C.BAND/1000)+"s"); b.className=""; b.hidden=false; S.shown=true;
  b.style.top=top(b.offsetHeight||26)+"px"; void b.offsetWidth; b.className="on";
  try{ if(TOWN){ if(typeof ding==="function") ding(1320); } else if(typeof SFX!=="undefined") SFX.tone(1320, .16, "sine", .05); }catch(e){}   /* 짧은 딩 하나 */
  setTimeout(()=>{ b.className=""; setTimeout(()=>{ b.hidden=true; S.shown=false; next(); }, 300); }, C.BAND); }

/* ── 켜기 ── */
function touch(){ S.li=Date.now(); }
function boot(){ ["pointerdown", "keydown", "touchstart"].forEach(k=>{ try{ document.addEventListener(k, touch, {capture:true, passive:true}); }catch(e){} });
  setInterval(watch, 1000); write();
  clearInterval(S.pt); S.pt=setInterval(()=>{ if(!document.hidden) poll(); }, C.POLL); setTimeout(poll, 4000); }
document.addEventListener("visibilitychange", ()=>{ if(document.hidden) gone(); else { S.sent=null; S.fk=""; setTimeout(()=>{ write(); setTimeout(poll, 1500); }, 300); } });
addEventListener("pagehide", gone);
setTimeout(boot, TOWN ? 4000 : 3000);
/* 선생님 기기가 보냄 (관리 화면) — /hy/msg/<id>/<mid> = {e, g, at} · g 는 0 또는 5 */
function tell(id, e, g){ if(!E[e] || !id || typeof FB==="undefined") return Promise.resolve(false);
  return FB.set("/hy/msg/"+String(id).replace(/[.#$\[\]\/]/g,"")+"/"+FB.id(), {e, g:g===5 ? 5 : 0, at:Date.now()}); }
window.HYNOW={mode, row, who, write, poll, gone, qOn, ans, tell, E, C, S, force:0, now:()=>Object.assign({id:S.id, writes:S.n, bytes:S.b}, S.sent||{}), _next:next, _watch:watch};
})();
