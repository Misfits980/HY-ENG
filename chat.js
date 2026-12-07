/* (v748) 💬 학원 친구들 채팅 — 게임 첫 화면(왼쪽 위 💬)과 My Town(💬 말하기)이 같은 방
   사용자(12-04): 「채팅은 왼쪽 상단 · 자유 입력 · 그냥 말 그대로 자유롭게 연락하는 대신 어드민 룸에서 볼 수 있게」 · 「유치부를 제외하면 초등부끼리는 이야기」 ·
                 「초등방에 같이 넣고(중등도)」 · 「선생님이 볼 수 있다 이런 멘트를 하면 애들이 말할까?」 → 늘 띄우지 않고 처음 한 번 「채팅 약속」 카드 ·
                 「채팅 기록 보관은 1주일 · 나한테는 구글 시트에」(서버 v31 chatArc) · 「마이타운에서도 이게 이어질 수 있게」
   누가: 로그인한 아이 계정(출입증)만 · 유치부(반 구분 k) 빼고 · 선생님 기기·게스트·공용 패드는 없음
   서버: /kchat/a/<YYYYMMDD>/<id> = {u, n, t, tn, c(집 코드 → 마을 말풍선), f(얼굴), m, at, b}  (규칙: 로그인 기기만 읽고 · 새 글만 씀 · 지우기는 선생님 서버만)
         /kchat/r/<날>/<id> = {u, m} 거르기 전 원래 글(아이는 못 읽음) · /kchat/rep/<날>/<id>/<uid> = 🚩 신고 시각
   연결: 창을 열었을 때만 듣기(1줄) · 닫혀 있으면 30초마다 마지막 글 몇 개만 읽어 안 읽은 수 · My Town 은 마을에 있는 동안 듣기(옛 마을 대화 줄 대신 — 줄 수 그대로)
   (v751) 👫 친구 상태 /kchat/on/<uid> = {n, tn, f, s, at} — s = home 쉬는 중 · d30 Daily 30 · run 달리기 · town My Town · class 수업 게임 · 바뀔 때 + 1분마다(화면이 보일 때만) · 2.5분 지나면 안 보임
          읽기 = 창을 열었을 때 15초마다 + 「무엇을 할까요?」 My Town 카드 친구 수 · 🏫 학원 패드 = 선생님이 켜야 채팅(/hy/acon/pc · 기본 끔)
   지키기: 60자 · 3초에 한 마디 · 같은 말 되풀이 쉬기 · 나쁜 말·전화번호·주소·링크 *** · 「선생님·관리자」 이름 막기 · 밤 10시~아침 7시 쉼 · 꾹 → 🚩 알리기 / 🙈 숨기기 */
(function(){
"use strict";
if(window.HYCHAT) return;
const FBU="https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app";
const BASE=/\/proto\//.test(location.pathname) ? "../" : "";
const CH=["hero","explorer","archer","mage","knight","scholar","ghost","cat","wolf"];
const BAD=["씨발","시발","씨빨","씨바","시바","씹","ㅅㅂ","ㅆㅂ","ㅄ","병신","븅신","빙신","ㅂㅅ","개새","새끼","새기","색기","ㅅㄲ","존나","졸라","좆","ㅈㄴ","지랄","ㅈㄹ","미친","미쳤","ㅁㅊ","꺼져","닥쳐","닥처","엠창","느금","니애미","니엄마","니미","애미","애비","썅","등신","찐따","멍청","장애","죽어","죽을래","뒤져","뒈져","fuck","fuk","fck","shit","bitch","asshole","dick","pussy","stupid","idiot","dumb","ugly","loser","kill"];
const STAFF=/선\s*생\s*님|쌤|관\s*리\s*자|운\s*영\s*자|원\s*장\s*님|teacher|admin|staff|manager/i;
const YOUNG=/유치|씨앗|킨더|새싹반|kinder|seed|🧸|🌰/i;
const QUICK=["👋 안녕!","🎮 같이 하자!","👍 좋아!","Good job!","Let's play!","Thank you!","See you!","😂"];
const EMO=["😀","😆","😍","🥲","😮","👍","❤️","🎉","🔥","🐟","⚔️","🏠"];
const MAX=60, GAP=3000, Q="orderBy=%22%24key%22&limitToLast=";
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const jget=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||"null"); return v==null?d:v; }catch(e){ return d; } };
const jset=(k,v)=>{ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const $=id=>document.getElementById(id);
const tone=(f,d)=>{ try{ if(window.SFX && SFX.tone){ SFX.tone(f, d||.06, "triangle", .04); } }catch(e){} };
function acct(){ const a=jget("hyeng_acct", null); return a && a.uid && a.tok && a.dk && Date.now()<(a.exp||0)-60000 ? a : null; }
const kst=()=>new Date(Date.now()+9*3600e3);
const today=()=>kst().toISOString().slice(0,10).replace(/-/g,"");
function night(){ if(window.HY_CHAT_NIGHT!=null) return !!window.HY_CHAT_NIGHT; const h=kst().getUTCHours(); return h>=22 || h<7; }
function myFace(){ const s=jget("hyeng_setup_v1", null), i=CH.indexOf(s && s.char); return i<0 ? 0 : i; }
function myCode(){ const v=jget("hyeng_proto_code", null); return typeof v==="string" ? v.slice(0,20) : ""; }
const nm=n=>{ n=String(n||"친구").replace(/^👤\s*/,"").slice(0,12); return STAFF.test(n) ? "친구" : n; };
const face=i=>'background-image:url('+BASE+'assets/chars/char-portraits.webp);background-size:900% 100%;background-position:'+(Math.max(0,Math.min(8,i|0))*12.5)+'% 0';
/* 거르기 (My Town vcClean 과 같은 뜻 · 60자) */
function clean(s){ s=String(s||"").replace(/[\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim().slice(0,MAX); const a=s.split(""), keep=[]; let n="";
  a.forEach((ch,i)=>{ if(/[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z]/.test(ch)){ keep.push(i); n+=ch.toLowerCase(); } });
  let bad=false; BAD.forEach(w=>{ let k=n.indexOf(w); while(k>=0){ bad=true; for(let j=k;j<k+w.length;j++) a[keep[j]]="*"; k=n.indexOf(w, k+1); } });
  let m=a.join("");
  m=m.replace(/\d[\d\s.\-]{2,}\d/g, x=>{ if(x.replace(/\D/g,"").length>=4){ bad=true; return "***"; } return x; });
  m=m.replace(/(https?:\/\/|www\.)\S*|\S+\.(com|net|kr|co|me|io|gg|app)\b\S*|\S+@\S+/gi, ()=>{ bad=true; return "***"; });
  m=m.replace(/(카톡|카카오|인스타|insta|틱톡|tiktok|디코|discord)\s*(아이디|id|:)?\s*[a-z0-9_.]{3,}/gi, x=>{ bad=true; return x.replace(/[a-z0-9_.]{3,}$/i, "***"); });
  return {m, bad}; }
/* 반 구분 — 게임 Teams.grpT 와 같은 뜻(반의 g · 없으면 이름으로 짐작) · 반 이름
   (v751) HyBoss 는 index 의 const 라 window.HyBoss 로는 안 보임 → typeof 로 · 켤 때 로그인 전이던 기기(학원 패드 · 처음 로그인)는 mount 가 반 정보를 받아 온 뒤 💬 */
const S={msgs:{}, day:"", es:null, pt:0, ut:0, open:false, W:[], seen:"", un:0, last:0, rep:[], cool:0, fail:{}, pend:null, mine:{}, pc:null, ot:0, wt:0, pct:0};
const TEAM={};
function teamNow(t){ if(!t) return null; if(TEAM[t]) return TEAM[t]; try{ const HB=typeof HyBoss!=="undefined" ? HyBoss : window.HyBoss, x=HB && HB.teams && HB.teams()[t]; if(x) return TEAM[t]=x; }catch(e){} const c=jget("hyeng_chat_team", null); if(c && c.t===t && c.v) return TEAM[t]=c.v; return null; }
async function teamGet(t){ const x=teamNow(t); if(x) return x; if(!t) return null; try{ const r=await fetch(FBU+"/hy/roster/t/"+encodeURIComponent(t)+".json", {cache:"no-store"}); const v=r.ok ? await r.json() : null; if(v && typeof v==="object"){ TEAM[t]=v; jset("hyeng_chat_team", {t, at:Date.now(), v}); return v; } }catch(e){} return null; }
const grpOf=x=>!x ? "e" : (x.g==="k"||x.g==="e"||x.g==="m") ? x.g : YOUNG.test(String(x.e||"")+" "+String(x.n||"")) ? "k" : "e";
function kinder(){ const a=acct(); if(!a) return false; const x=teamNow(a.t); return x ? grpOf(x)==="k" : false; }
const isPad=()=>{ const p=jget("hyeng_acpad", null); return !!(p && /^[0-9a-f]{32}$/.test(String(p.ps||""))); };
function can(){ const a=acct(); if(!a) return false; if(isPad() && S.pc!==true) return false; if(a.t && !teamNow(a.t)) return false; return !kinder(); }
/* (v751) 🏫 학원 패드 채팅 = 선생님 관리 화면 스위치 /hy/acon/pc (1 = 켬 · 기본 끔) · 켤 때 · 5분마다 */
async function padCfg(){ if(!isPad()) return; try{ let v; if(typeof FB!=="undefined" && FB.get){ await FB.ready(); v=await FB.get("/hy/acon/pc"); } else { const r=await fetch(FBU+"/hy/acon/pc.json", {cache:"no-store"}); if(!r.ok) return; v=await r.json(); } S.pc=(v===1 || v===true); }catch(e){} }   /* 게임 첫 화면 = FB(같은 연결) · My Town = 바로 읽기 */

/* ── 서버 ── */
async function fb(path, method, val, qs){ const a=acct(); if(!a) return {ok:false, err:"tok"};
  try{ const r=await fetch(FBU+path+".json?auth="+encodeURIComponent(a.tok)+(qs?"&"+qs:""), method==="GET" ? {cache:"no-store"} : {method, headers:{"Content-Type":"application/json"}, body:JSON.stringify(val)});
    if(r.status===401) return {ok:false, err:"deny"}; if(!r.ok) return {ok:false, err:"http"+r.status}; return {ok:true, v:await r.json()}; }catch(e){ return {ok:false, err:"net"}; } }
function seen(){ const o=jget("hyeng_chat_seen", {}); return o.d===S.day ? (o.k||"") : ""; }
function setSeen(k){ jset("hyeng_chat_seen", {d:S.day, k}); }
function hidden(){ return jget("hyeng_chat_hide", {}); }
function newDay(){ const d=today(); if(d!==S.day){ S.day=d; S.msgs={}; S.fail={}; return true; } return false; }
/* 받은 글 하나 — 새 글이면 마을(말풍선)에 알림 */
function got(id, v, init){ if(!v || typeof v!=="object" || typeof v.m!=="string") return; const isNew=!S.msgs[id]; S.msgs[id]=v; if(!isNew) return;
  if(!init) S.W.forEach(f=>{ try{ f(v, id); }catch(e){} }); }
function apply(path, data, patch){ const P=String(path||"/").split("/").filter(Boolean);
  if(!P.length){ const d=data||{}; if(!patch) Object.keys(S.msgs).forEach(k=>{ if(!(k in d) && !S.mine[k]) delete S.msgs[k]; }); const first=!S.ready; Object.keys(d).sort().forEach(k=>{ if(d[k]==null) delete S.msgs[k]; else got(k, d[k], first); }); S.ready=true; }
  else if(P.length===1){ if(data==null) delete S.msgs[P[0]]; else got(P[0], data, false); }
  else { const o=S.msgs[P[0]]; if(o){ if(data==null) delete o[P[1]]; else o[P[1]]=data; } }
  draw(); count(); }
function listen(){ if(!acct()) return; if(newDay()){ S.ready=false; stopListen(); } if(S.es || S.pt) return; const a=acct();
  const poll=async ()=>{ if(!S.es){ newDay(); const r=await fb("/kchat/a/"+S.day, "GET", null, Q+"40"); if(r.ok) apply("/", r.v||{}, false); } };
  try{ if(typeof EventSource!=="undefined" && !window.HY_CHAT_POLL){ const es=new EventSource(FBU+"/kchat/a/"+S.day+".json?auth="+encodeURIComponent(a.tok)+"&"+Q+"40");
      ["put","patch"].forEach(k=>es.addEventListener(k, e=>{ try{ const o=JSON.parse(e.data); apply(o.path, o.data, k==="patch"); }catch(er){} }));
      const dead=()=>{ try{ es.close(); }catch(e){} if(S.es===es){ S.es=null; poll(); } };   /* 끊기면 바로 한 번 읽고 4초마다 */
      es.addEventListener("cancel", dead); es.addEventListener("auth_revoked", dead); es.onerror=()=>{ if(es.readyState===2) dead(); };
      S.es=es; } }catch(e){ S.es=null; }
  poll(); S.pt=setInterval(()=>{ if(newDay()){ S.ready=false; stopListen(); listen(); return; } if(!S.es) poll(); }, 4000); }
function stopListen(){ if(S.es){ try{ S.es.close(); }catch(e){} S.es=null; } clearInterval(S.pt); S.pt=0; }
function need(){ if((S.open || S.W.length) && can()) listen(); else stopListen(); }
/* 안 읽은 수 — 닫혀 있을 때 30초마다 마지막 글 10개만 (첫 화면이 보일 때만) */
function count(){ const a=acct(); if(!a){ S.un=0; badge(); return; } const k=S.open ? "" : seen(), H=hidden();
  S.un=S.open ? 0 : Object.keys(S.msgs).filter(id=>id>k && S.msgs[id] && S.msgs[id].u!==a.uid && !H[S.msgs[id].u]).length; badge(); }
async function peek(){ if(S.open || S.W.length || document.hidden || !can()) return; const hb=$("hycBtn"); if(!(hb && hb.offsetParent) && !S.sp) return;   /* (v751) 💬 단추가 보일 때(첫 화면 캡슐 · 쉬는 화면 단추 · Daily 30 지도 칩)만 — 달리기·문제 푸는 중엔 안 읽음 */ newDay(); const r=await fb("/kchat/a/"+S.day, "GET", null, Q+"10"); if(r.ok){ const d=r.v||{}; Object.keys(d).forEach(k=>{ if(d[k]) S.msgs[k]=d[k]; }); count(); preview(); } }

/* ── (v751) 👫 친구 상태 — 사용자: 「아이들이 무슨 상태인지 체크도 · 온라인-데일리30중 · 마이타운중」 → 시안 A(얼굴 줄) ── */
const ON_ST={town:["🏝","My Town","#3fd28a"], d30:["📚","Daily 30","#ffb84a"], run:["🏃","달리기","#5ab8ff"], class:["🎮","수업 게임","#ff7ab6"], home:["🏠","쉬는 중","#b9aee0"]}, ON_ORD=["town","d30","run","class","home"], ON_TTL=150000;
const ON={last:"", at:0, list:{}, rt:0, busy:false};
function stNow(){ if(BASE) return "town"; const on=id=>{ const e=$(id); return !!(e && e.classList.contains("on")); };
  if(on("scRaid")) return "class";
  try{ if((typeof G!=="undefined" && G.running) || on("scVs") || on("scVsOver") || on("scOver") || on("scPause")) return "run"; }catch(e){}
  return on("scStudy") ? "d30" : "home"; }
async function onPut(force){ if(document.hidden || !can()) return; const a=acct(), s=stNow(), now=Date.now(); if(!force && s===ON.last && now-ON.at<60000) return;
  ON.last=s; ON.at=now; const x=teamNow(a.t)||{}, v={n:nm(a.n), s, at:now, f:myFace()}; if(x.n) v.tn=String(x.n).slice(0,12);
  const r=await fb("/kchat/on/"+a.uid, "PUT", v); if(!r.ok) ON.at=now-45000; }   /* 못 쓰면 15초 뒤 다시 */
function onGone(){ const a=acct(); if(!a || !ON.last) return; ON.last=""; ON.at=0; try{ fetch(FBU+"/kchat/on/"+a.uid+"/at.json?auth="+encodeURIComponent(a.tok), {method:"PUT", body:"0", keepalive:true, headers:{"Content-Type":"application/json"}}).catch(()=>{}); }catch(e){} }
async function onGet(){ if(ON.busy) return ON.list; ON.busy=true; try{ const r=await fb("/kchat/on", "GET"); if(r.ok){ ON.list=(r.v && typeof r.v==="object") ? r.v : {}; ON.rt=Date.now(); } }finally{ ON.busy=false; } return ON.list; }
function onOf(u){ const v=ON.list && ON.list[u], now=Date.now(); return v && typeof v==="object" && typeof v.at==="number" && now-v.at<ON_TTL && ON_ST[v.s] ? v : null; }
function friends(){ const a=acct(), me=a && a.uid, H=hidden(); return Object.keys(ON.list||{}).filter(u=>u!==me && !H[u]).map(u=>{ const v=onOf(u); return v ? Object.assign({u}, v) : null; }).filter(Boolean)
  .sort((x,y)=>ON_ORD.indexOf(x.s)-ON_ORD.indexOf(y.s) || String(x.n).localeCompare(String(y.n), "ko")); }
function paintOn(){ const el=$("hycOn"); if(!el || !S.open) return; const L=friends();
  el.innerHTML=L.length ? '<div class="pzH"><i></i>지금 접속한 친구 '+L.length+'명</div><div class="pzL">'+L.map(v=>{ const s=ON_ST[v.s]; return '<button type="button" class="pc" data-on="'+esc(v.u)+'" style="--c:'+s[2]+'"><i style="'+face(v.f)+'"><u>'+s[0]+'</u></i><b>'+esc(nm(v.n))+'</b><small>'+s[1]+'</small></button>'; }).join("")+'</div>'
    : '<div class="pzH off"><i></i>지금은 접속한 친구가 없어요</div>'; }
/* 「무엇을 할까요?」 My Town 카드 = 지금 섬에 있는 친구 수 (0명이면 안 보임 · 잠긴 카드엔 안 붙임) */
async function townTag(){ const sc=$("scSetup"), t=document.querySelector("#selRule .c-town"); if(!sc || !t) return; let g=t.querySelector(".hycTown");
  if(!sc.classList.contains("on") || document.hidden || !can() || t.classList.contains("twLock") || t.classList.contains("closed") || t.classList.contains("acLkC")){ if(g && !can()) g.remove(); return; }
  if(Date.now()-ON.rt>15000) await onGet(); const n=friends().filter(v=>v.s==="town").length;
  g=t.querySelector(".hycTown"); if(!n){ if(g) g.remove(); return; } if(!g){ g=document.createElement("span"); g.className="townTag hycTown"; t.insertBefore(g, t.firstChild); } g.textContent="👫 친구 "+n+"명 놀고 있어요"; }

/* ── 보내기 ── */
function toast(t){ try{ if(window.hyToast) return hyToast(t); }catch(e){} const n=$("hycNote"); if(n){ n.innerHTML=t; n.classList.add("on"); clearTimeout(n._t); n._t=setTimeout(()=>n.classList.remove("on"), 1800); } }
async function send(raw){ const a=acct(); if(!a || !can()) return false; if(night()){ toast("🌙 밤에는 채팅이 쉬어요 · 아침 7시에 열려요"); return false; }
  const now=Date.now(); if(now<S.cool){ toast("🙊 잠깐 쉬었다가 말해요"); return false; } if(now-S.last<GAP){ toast("🐢 천천히 말해요 · 3초에 한 번"); return false; }
  const {m, bad}=clean(raw); if(!m.replace(/[\s*]/g,"")){ if(bad) toast("🙅 그 말은 보낼 수 없어요"); return false; }
  S.rep=S.rep.filter(r=>now-r[1]<30000); if(S.rep.filter(r=>r[0]===m).length>=2){ S.cool=now+15000; S.rep=[]; toast("🙊 같은 말을 너무 많이 했어요 · 15초 쉬어요"); return false; } S.rep.push([m, now]);
  newDay(); S.last=now; const x=teamNow(a.t)||{}; const id=now.toString(36)+"_"+Math.random().toString(36).slice(2,8);
  const v={u:a.uid, n:nm(a.n), m, at:now}; if(a.t) v.t=String(a.t).slice(0,20); if(x.n) v.tn=String(x.n).slice(0,12); const c=myCode(); if(c) v.c=c; v.f=myFace(); if(bad) v.b=1;
  S.mine[id]=1; S.msgs[id]=v; S.W.forEach(f=>{ try{ f(v, id); }catch(e){} }); setSeen(id); draw(true); tone(880,.05);
  if(bad) toast("🙅 나쁜 말·전화번호·주소는 *** 로 바꿨어요");
  const r=await fb("/kchat/a/"+S.day+"/"+id, "PUT", v); if(!r.ok){ S.fail[id]=1; draw(); toast(r.err==="deny" ? "⚠️ 지금은 보낼 수 없어요 · 다시 로그인해 봐요" : "📡 인터넷이 잠깐 안 돼요 · 못 보냈어요"); return false; }
  if(bad) fb("/kchat/r/"+S.day+"/"+id, "PUT", {u:a.uid, m:String(raw).slice(0,80)});
  try{ window.tEv && tEv("chat"); }catch(e){} return true; }
async function report(id){ const a=acct(); if(!a) return; const r=await fb("/kchat/rep/"+S.day+"/"+id+"/"+a.uid, "PUT", Date.now()); toast(r.ok ? "🚩 선생님께 알렸어요 · 고마워요" : "📡 못 알렸어요 · 다시 해 봐요"); }

/* ── 창 ── */
const CSS=`
#hyc{position:fixed;inset:0;z-index:9000;display:none;font-family:"Pretendard","Noto Sans KR",var(--font,sans-serif)}
#hyc.on{display:block}
#hyc .dim{position:absolute;inset:0;background:rgba(8,5,24,.6)}
#hyc .box{position:absolute;top:0;left:0;bottom:0;width:100%;display:flex;flex-direction:column;background:linear-gradient(180deg,#241b56 0%,#16113a 40%,#110d2c 100%);color:#fff;box-shadow:8px 0 30px rgba(0,0,0,.5);padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
@media (min-width:700px){#hyc .box{width:440px;border-right:2px solid #b8902e;border-radius:0 26px 26px 0}}
#hyc .hd{display:flex;align-items:center;gap:10px;padding:12px 12px 8px}
#hyc .hd i{width:40px;height:40px;border-radius:50%;border:3px solid #ffd54a;background-color:#3d6db3;flex:none}
#hyc .hd h2{margin:0;font-size:22px;font-weight:900;color:#fff3c4;flex:1;letter-spacing:-.3px;min-width:0}
#hyc .hd h2 small{display:block;font-size:12px;color:#b9aee0;font-weight:700;letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#hyc .x{width:46px;height:46px;border-radius:50%;border:2px solid rgba(255,229,138,.5);background:#2c2062;color:#fff3c4;font-size:20px;font-weight:900;flex:none}
#hyc .rm{display:flex;align-items:center;gap:8px;margin:0 12px 6px;padding:8px 10px;border-radius:16px;background:linear-gradient(180deg,#ffd970,#f2a93a);color:#3a2300;font-weight:900;font-size:16px;box-shadow:0 3px 0 #b8741f}
#hyc .rm small{font-size:12px;font-weight:800;opacity:.85}
#hyc .rm button{margin-left:auto;height:32px;border-radius:16px;border:none;background:rgba(58,35,0,.15);color:#3a2300;font:900 12.5px inherit;padding:0 10px}
#hyc .ngt{margin:0 12px 6px;padding:8px 10px;border-radius:12px;background:rgba(120,140,255,.15);border:1px solid rgba(160,170,255,.5);font-size:13.5px;font-weight:800;color:#d9e0ff;display:none}
#hyc.ngt .ngt{display:block}
#hyc .list{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:4px 12px 8px;display:flex;flex-direction:column;gap:9px;-webkit-overflow-scrolling:touch}
#hyc .emp{margin:auto;text-align:center;color:#b9aee0;font-weight:800;font-size:15px;line-height:1.6}
#hyc .m{display:flex;gap:8px;align-items:flex-end;max-width:88%}
#hyc .m i{width:36px;height:36px;border-radius:50%;border:2px solid #8f7be0;background-color:#3d6db3;flex:none}
#hyc .m .bx{display:flex;flex-direction:column;gap:2px;min-width:0}
#hyc .m .n{font-size:12.5px;font-weight:900;color:#ffd970;padding-left:4px}
#hyc .m .n small{font-size:11px;font-weight:800;color:#a99ed0;margin-left:4px}
#hyc .m .bb{background:#f4f0ff;color:#231a3a;font-size:16px;font-weight:600;line-height:1.38;padding:8px 12px;border-radius:4px 16px 16px 16px;word-break:break-word;white-space:pre-wrap;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#hyc .m .tm{font-size:11px;color:#8f85b8;font-weight:700;white-space:nowrap;padding-bottom:3px}
#hyc .m.me{align-self:flex-end;flex-direction:row-reverse}
#hyc .m.me .bb{background:linear-gradient(180deg,#ffe48a,#ffc94a);border-radius:16px 4px 16px 16px;color:#3a2300}
#hyc .m.me .n{display:none}
#hyc .m.fail .bb{opacity:.55}
#hyc .m.fail .tm::before{content:"⚠️ 못 보냄 ";color:#ffb4a8}
#hyc .m.sel .bb{outline:3px solid #ff8fb3}
#hyc .pop{align-self:flex-start;margin:-4px 0 0 44px;display:flex;gap:6px;background:#2c2062;border:2px solid #ffe58a;border-radius:14px;padding:6px}
#hyc .pop button{height:42px;border-radius:11px;border:none;background:rgba(255,255,255,.1);color:#fff;font:800 14px inherit;padding:0 10px}
#hyc .qk{display:flex;gap:6px;padding:6px 12px 0;overflow-x:auto;scrollbar-width:none}
#hyc .qk::-webkit-scrollbar{display:none}
#hyc .qk button{flex:none;height:38px;border-radius:19px;border:1.5px solid rgba(255,229,138,.4);background:rgba(255,255,255,.07);color:#fff3c4;font:800 14px inherit;padding:0 12px}
#hyc .em{display:none;flex-wrap:wrap;gap:6px;padding:6px 12px 0}
#hyc.emo .em{display:flex}
#hyc .em button{width:44px;height:44px;border-radius:12px;border:none;background:rgba(255,255,255,.08);font-size:24px}
#hyc .in{display:flex;gap:8px;align-items:center;padding:8px 12px 12px}
#hyc .in .eb{width:48px;height:48px;border-radius:50%;border:2px solid rgba(255,229,138,.4);background:#2c2062;font-size:22px;flex:none}
#hyc .in input{flex:1;min-width:0;height:48px;border-radius:24px;border:none;background:#fff;color:#231a3a;padding:0 14px;font:600 16px inherit;outline:none}
#hyc .in input:disabled{background:#cfc9e8}
#hyc .in .go{height:48px;border-radius:24px;border:none;background:linear-gradient(180deg,#ffd970,#f2a93a);color:#3a2300;font:900 16px inherit;padding:0 16px;box-shadow:0 3px 0 #b8741f;flex:none}
#hyc .in .go:disabled{filter:grayscale(.8);opacity:.6}
#hyc .cnt{font-size:11.5px;color:#a99ed0;font-weight:800;text-align:right;padding:0 20px;margin-top:-6px;height:14px}
#hyc .pro{position:absolute;inset:0;z-index:2;background:rgba(8,5,24,.72);display:none;place-items:center;padding:16px}
#hyc.pro .pro{display:grid}
#hyc .pro .cd{width:min(340px,100%);border-radius:26px;background:linear-gradient(180deg,#3a2a80,#1d1650);border:3px solid #ffe58a;box-shadow:0 10px 0 #120c30,0 0 40px rgba(170,110,255,.5);padding:18px 16px 16px;text-align:center}
#hyc .pro .bg{font-size:46px;line-height:1}
#hyc .pro h3{margin:6px 0 4px;font-size:24px;font-weight:900;color:#fff3c4}
#hyc .pro p{margin:0 0 10px;font-size:14px;color:#d9d0ff;font-weight:700}
#hyc .pro ol{list-style:none;margin:0 0 12px;padding:0;text-align:left;display:flex;flex-direction:column;gap:8px}
#hyc .pro li{display:flex;gap:10px;align-items:center;background:rgba(255,255,255,.07);border-radius:14px;padding:9px 10px;font-size:15.5px;font-weight:800;line-height:1.3}
#hyc .pro li span{font-size:24px;flex:none}
#hyc .pro .sf{font-size:13.5px;color:#7fe3a0;font-weight:800;margin-bottom:12px}
#hyc .pro .ok{width:100%;height:56px;border-radius:18px;border:none;background:linear-gradient(180deg,#ffd970,#f2a93a);color:#3a2300;font:900 19px inherit;box-shadow:0 4px 0 #b8741f}
#hycNote{position:absolute;left:50%;bottom:96px;transform:translateX(-50%);z-index:3;background:#fff3c4;color:#3a2300;font-weight:800;font-size:14px;padding:8px 14px;border-radius:14px;box-shadow:0 4px 12px rgba(0,0,0,.4);opacity:0;pointer-events:none;transition:opacity .2s;max-width:86%;text-align:center}
#hycNote.on{opacity:1}
#hyc .pz{margin:0 12px 6px;padding:8px 10px 6px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,229,138,.22)}
#hyc .pzH{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:900;color:#c9f5d9;margin-bottom:6px}
#hyc .pzH i{width:9px;height:9px;border-radius:50%;background:#3fd28a;box-shadow:0 0 0 3px rgba(63,210,138,.25)}
#hyc .pzH.off{color:#a99ed0;margin-bottom:2px}#hyc .pzH.off i{background:#6d6690;box-shadow:none}
#hyc .pzL{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px;-webkit-overflow-scrolling:touch}
#hyc .pzL::-webkit-scrollbar{display:none}
#hyc .pc{flex:none;width:62px;display:flex;flex-direction:column;align-items:center;gap:1px;border:none;background:none;padding:0;color:inherit;font:inherit;cursor:pointer}
#hyc .pc i{position:relative;width:44px;height:44px;border-radius:50%;border:3px solid var(--c);background-color:#3d6db3}
#hyc .pc i u{position:absolute;right:-7px;bottom:-5px;width:22px;height:22px;border-radius:50%;background:#1d1650;border:2px solid var(--c);display:grid;place-items:center;font-size:12px;text-decoration:none;font-style:normal}
#hyc .pc b{font-size:12.5px;color:#fff;font-weight:900;margin-top:3px;max-width:62px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#hyc .pc small{font-size:10.5px;color:var(--c);font-weight:900;white-space:nowrap}
#hyc .m .n em{font-style:normal;font-size:11px;font-weight:900;margin-left:5px;padding:1px 6px;border-radius:8px;background:rgba(255,255,255,.08)}
#scSetup .townTag.hycTown{background:#d9ffe9;color:#0d5a32}
#hycFab{position:fixed;left:calc(env(safe-area-inset-left,0px) + 16px);bottom:calc(env(safe-area-inset-bottom,0px) + 18px);z-index:7;width:58px;height:58px;border-radius:50%;border:3px solid #ffe58a;background:linear-gradient(180deg,#6a52c4,#2c2062);display:grid;place-items:center;font-size:27px;padding:0;box-shadow:0 4px 0 #1a1238,0 6px 18px rgba(0,0,0,.45);cursor:pointer;-webkit-tap-highlight-color:transparent}
#hycFab:active{transform:translateY(2px)}
#hycFab .bd,#hycChip .bd{position:absolute;top:-6px;right:-8px;min-width:21px;height:21px;padding:0 5px;border-radius:11px;background:#ff3b5c;color:#fff;font:900 12px/21px "Pretendard",sans-serif;box-shadow:0 0 0 2px #1a1238}
#hycFab .bd[hidden],#hycChip .bd[hidden]{display:none}
#sbChips #hycChip{margin-left:auto;position:relative;display:inline-flex;align-items:center;gap:4px;border:2px solid #ffe58a;background:linear-gradient(180deg,#6a52c4,#2c2062);color:#fff3c4;font-weight:900;box-shadow:0 2px 0 #1a1238;cursor:pointer}
#sbChips #hycChip .bd{position:static;box-shadow:none;margin-left:2px}
#hycTip{position:fixed;z-index:7;display:flex;align-items:center;gap:8px;max-width:min(320px,calc(100vw - 28px));padding:7px 12px 7px 7px;background:#f4f0ff;color:#231a3a;box-shadow:0 6px 18px rgba(0,0,0,.45);font:600 14.5px/1.3 "Pretendard","Noto Sans KR",sans-serif;pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .18s,transform .18s}
#hycTip.tF{border-radius:18px 18px 18px 4px}#hycTip.tC{z-index:9;border-radius:18px 4px 18px 18px;transform:translateY(-6px)}   /* Daily 30 화면(scStudy)은 z 8 */
#hycTip.on{opacity:1;transform:none}
#hycTip i{flex:none;width:34px;height:34px;border-radius:50%;border:2px solid #8f7be0;background-color:#3d6db3}
#hycTip div{min-width:0}#hycTip b{display:block;font-size:12px;color:#7a5bd8;font-weight:900}
#hycTip span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
@media (prefers-reduced-motion:reduce){#hycTip{transition:none;transform:none}}
#hycBtn{position:relative;width:42px;height:42px;border-radius:50%;border:2px solid #ffe58a;background:linear-gradient(180deg,#6a52c4,#2c2062);display:grid;place-items:center;font-size:21px;box-shadow:0 2px 0 #1a1238;padding:0;flex:none;cursor:pointer}
#hycBtn .bd{position:absolute;top:-6px;right:-8px;min-width:19px;height:19px;padding:0 5px;border-radius:10px;background:#ff3b5c;color:#fff;font:900 11.5px/19px "Pretendard",sans-serif;box-shadow:0 0 0 2px #1a1238}
#hycBtn .bd[hidden]{display:none}
#hycBtn.ngt{filter:saturate(.5) brightness(.85)}
#hycBtn:active{transform:translateY(2px)}
@media (prefers-reduced-motion:reduce){#hycNote{transition:none}}`;
function css(){ if($("hycCss")) return; const st=document.createElement("style"); st.id="hycCss"; st.textContent=CSS; document.head.appendChild(st); }
function build(){ let d=$("hyc"); if(d) return d; css();
  d=document.createElement("div"); d.id="hyc"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","학원 친구들 채팅");
  d.innerHTML='<div class="dim"></div><div class="box"><div class="hd"><i id="hycMe"></i><h2>💬 채팅<small id="hycSub"></small></h2><button class="x" data-c="x" aria-label="닫기">✕</button></div>'
    +'<div class="rm">🎒 학원 친구들 <small>초등·중등</small><button data-c="pro">📜 약속</button></div>'
    +'<div class="pz" id="hycOn"></div>'
    +'<div class="ngt">🌙 밤 10시 ~ 아침 7시는 채팅이 쉬어요 · 읽기만 돼요</div>'
    +'<div class="list" id="hycList" aria-live="polite"></div>'
    +'<div class="qk">'+QUICK.map(q=>'<button data-q="'+esc(q)+'">'+esc(q)+'</button>').join("")+'</div>'
    +'<div class="em">'+EMO.map(e=>'<button data-e="'+e+'">'+e+'</button>').join("")+'</div>'
    +'<div class="in"><button class="eb" data-c="emo" aria-label="이모지">😀</button><input id="hycTx" maxlength="'+MAX+'" placeholder="친구들에게 말해요…" autocomplete="off" enterkeyhint="send"><button class="go" data-c="go">보내기</button></div><div class="cnt" id="hycCnt"></div>'
    +'<div id="hycNote"></div></div>'
    +'<div class="pro"><div class="cd"><div class="bg">💬</div><h3>채팅 약속</h3><p>우리 학원 초등·중등 친구들과 이야기해요</p><ol>'
    +'<li><span>💖</span>친구 마음을 아프게 하는 말은 안 해요</li><li><span>🙅</span>전화번호 · 주소 · 사진은 안 보내요</li><li><span>🚩</span>이상한 말은 꾹 눌러 선생님께 알려요</li></ol>'
    +'<div class="sf">🛡 학원 선생님들이 채팅을 안전하게 지켜 줘요</div><button class="ok" data-c="ok">약속할게요!</button></div></div>';
  document.body.appendChild(d);
  const tx=d.querySelector("#hycTx"), go=d.querySelector('[data-c=go]');
  const upd=()=>{ const n=tx.value.length; $("hycCnt").textContent=n ? n+"/"+MAX : ""; };
  tx.addEventListener("input", upd); tx.addEventListener("keydown", e=>{ if(e.key==="Enter" && !e.isComposing){ e.preventDefault(); go.click(); } });
  let lp=null;
  d.addEventListener("click", async e=>{ const t=e.target; const c=t.closest("[data-c]"), q=t.closest("[data-q]"), em=t.closest("[data-e]"), pb=t.closest("[data-p]");
    if(t.classList.contains("dim")){ close(); return; }
    if(c){ const k=c.dataset.c; if(k==="x"){ close(); return; } if(k==="pro"){ d.classList.add("pro"); return; } if(k==="ok"){ jset("hyeng_chat_ok", 1); d.classList.remove("pro"); tone(1046,.12); setTimeout(()=>{ try{ tx.focus(); }catch(e){} }, 50); return; }
      if(k==="emo"){ d.classList.toggle("emo"); return; }
      if(k==="go"){ const v=tx.value; if(!v.trim()) return; if(await send(v)){ tx.value=""; upd(); } return; } }
    if(q){ send(q.dataset.q); return; } if(em){ if(tx.value.length+em.dataset.e.length<=MAX){ tx.value+=em.dataset.e; upd(); } return; }
    if(pb){ const id=S.pend; S.pend=null; const k=pb.dataset.p; if(k==="rep" && id) report(id); if(k==="hide" && id && S.msgs[id]){ const H=hidden(); H[S.msgs[id].u]=1; jset("hyeng_chat_hide", H); toast("🙈 이 친구 말은 안 보여요 · 다시 보려면 선생님께"); } draw(); return; }
    const oc=t.closest("[data-on]"); if(oc){ const v=onOf(oc.dataset.on); if(v){ const s=ON_ST[v.s]; toast(esc(nm(v.n))+(v.tn?" · "+esc(v.tn):"")+" · "+s[0]+" "+s[1]+(v.s==="home"?"":" 하는 중")); } return; }
    const mm=t.closest(".m[data-id]"); if(mm && !mm.classList.contains("me")){ S.pend=S.pend===mm.dataset.id ? null : mm.dataset.id; draw(); return; }
    if(S.pend){ S.pend=null; draw(); } });
  /* 꾹 누르기(0.5초)도 같은 메뉴 */
  d.addEventListener("pointerdown", e=>{ const mm=e.target.closest(".m[data-id]"); if(!mm || mm.classList.contains("me")) return; clearTimeout(lp); lp=setTimeout(()=>{ S.pend=mm.dataset.id; draw(); }, 500); });
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>d.addEventListener(ev, ()=>clearTimeout(lp)));
  document.addEventListener("keydown", e=>{ if(e.key==="Escape" && S.open) close(); });
  return d; }
function hm(at){ return new Date((+at||0)+9*3600e3).toISOString().slice(11,16); }
function draw(stick){ if(!S.open) return; const d=$("hyc"); if(!d) return; const a=acct(); if(!a) return; const L=$("hycList"), H=hidden();
  const nearBottom=stick || L.scrollHeight-L.scrollTop-L.clientHeight<80;
  const ids=Object.keys(S.msgs).sort().filter(k=>!H[(S.msgs[k]||{}).u]).slice(-80);
  let h=""; ids.forEach(k=>{ const v=S.msgs[k], me=v.u===a.uid;
    h+='<div class="m'+(me?' me':'')+(S.fail[k]?' fail':'')+(S.pend===k?' sel':'')+'" data-id="'+esc(k)+'"><i style="'+face(v.f)+'"></i><div class="bx"><span class="n">'+esc(nm(v.n))+(v.tn?'<small>'+esc(String(v.tn).slice(0,12))+'</small>':'')+((o=>o?'<em style="color:'+ON_ST[o.s][2]+'">'+ON_ST[o.s][0]+' '+ON_ST[o.s][1]+'</em>':'')(me?null:onOf(v.u)))+'</span><span class="bb">'+esc(v.m)+'</span></div><span class="tm">'+hm(v.at)+'</span></div>';
    if(S.pend===k) h+='<div class="pop"><button data-p="rep">🚩 선생님께 알리기</button><button data-p="hide">🙈 이 친구 말 숨기기</button><button data-p="x">닫기</button></div>'; });
  L.innerHTML=h || '<div class="emp">아직 오늘은 아무도 말하지 않았어요<br>먼저 인사해 봐요! 👋</div>';
  if(nearBottom) L.scrollTop=L.scrollHeight;
  if(ids.length) setSeen(ids[ids.length-1]); }
function paint(){ const d=$("hyc"); if(!d) return; const a=acct(); if(!a) return; const x=teamNow(a.t)||{}, n=night();
  $("hycMe").setAttribute("style", face(myFace())); $("hycSub").textContent=nm(a.n)+(x.n?" · "+x.n:"");
  d.classList.toggle("ngt", n); d.querySelector("#hycTx").disabled=n; d.querySelector('[data-c=go]').disabled=n; }
function open(){ if(!can()){ const a=acct(); toast(a ? "💬 채팅은 초등·중등 친구들이 해요" : "🔑 로그인하면 친구들과 채팅해요"); return false; }
  const d=build(); S.open=true; newDay(); d.classList.add("on"); d.classList.toggle("pro", !jget("hyeng_chat_ok", 0)); paint(); draw(true); need(); count();
  paintOn(); onPut(); onGet().then(()=>{ paintOn(); draw(); }); clearInterval(S.ot); S.ot=setInterval(()=>{ if(!S.open || document.hidden) return; onGet().then(()=>{ paintOn(); draw(); }); }, 15000);
  try{ if(window.Pop && Pop.close) Pop.close(); }catch(e){} tone(660,.06); tipOff(); place(); return true; }
function close(){ const d=$("hyc"); if(d) d.classList.remove("on","emo"); S.open=false; clearInterval(S.ot); S.ot=0; setTimeout(place, 0); S.pend=null; need(); count(); }

/* ── (v751) 💬 첫 화면 밖에서도 — 사용자: 「채팅이 나가야만 보이면 너무 메인 화면만 보는 거 아닐까?」 · 「달리기랑 데일리30 하는 중엔 못 하게 · 데일리30 스테이지 선택 창에서 나오면 좋겠는데 위치가 거기만 다른 곳」
   쉬는 화면(무엇을 할까요? · 랭킹 · 달리기 결과) = 왼쪽 아래 떠 있는 💬(#hycFab · My Town 「말하기」와 같은 쪽) · Daily 30 지도(스테이지 고르기) = 위 칩 줄 오른쪽 「💬 채팅」(#hycChip)
   없음 = 첫 화면(캡슐 💬) · 달리는 중 · 멈춤 · Daily 30 문제 푸는 중 · 수업 게임 · 2인 대결 · 창·시트가 덮을 때 · My Town(자기 단추)
   새 말 = 4초 미리보기(#hycTip · 누를 수 없음 — 밑의 단추를 가리지 않게) · 빨간 수는 숨어 있는 동안 안 읽고 나오면 바로 다시 셈 */
function spot(){ if(BASE || !can()) return ""; const on=id=>{ const e=$(id); return !!(e && e.classList.contains("on")); };
  if(on("scStart") || on("scRaid") || on("scVs") || on("scVsOver") || on("scPause") || S.open) return "";
  try{ if(typeof G!=="undefined" && G.running) return ""; }catch(e){}
  if(document.querySelector(".sheet.on, .modal.on, #acctUI.on, #acIdle")) return "";
  if(on("scStudy")){ const L=$("stLesson"), C=$("sbChips"); return (!L || L.style.display==="none") && C && C.offsetParent ? "chip" : ""; }
  return (on("scSetup") || on("scRank") || on("scOver")) ? "fab" : ""; }
function place(){ const k=spot(); let f=$("hycFab"), c=$("hycChip");
  if(k!=="fab" && f) f.remove(); if(k!=="chip" && c) c.remove(); if(!k){ tipOff(); S.sp=""; return; } css();
  if(k==="fab"){ if(!f){ f=document.createElement("button"); f.id="hycFab"; f.type="button"; f.innerHTML='<span>💬</span><b class="bd" hidden>0</b>'; f.addEventListener("click", e=>{ e.stopPropagation(); open(); }); document.body.appendChild(f); }
    let lift=0; const R=document.querySelector("#scOver.on .resBar"); if(R && R.offsetParent){ const r=R.getBoundingClientRect(); if(r.left<86 && r.bottom>innerHeight-90) lift=Math.max(0, innerHeight-r.top+10-18); }
    f.style.bottom=lift ? "calc(env(safe-area-inset-bottom,0px) + "+(18+lift)+"px)" : ""; }
  if(k==="chip"){ const C=$("sbChips"); if(!c || c.parentNode!==C){ if(c) c.remove(); c=document.createElement("button"); c.id="hycChip"; c.type="button"; c.className="sbChip"; c.innerHTML='💬 채팅<b class="bd" hidden>0</b>'; c.addEventListener("click", e=>{ e.stopPropagation(); open(); }); C.appendChild(c); } }
  const was=S.sp; S.sp=k; if(!was) peek(); badge(); }
function tipOff(){ const t=$("hycTip"); if(t) t.classList.remove("on"); }
function tip(v){ const k=S.sp, b=k==="fab" ? $("hycFab") : k==="chip" ? $("hycChip") : null; if(!b || !v) return; css(); let t=$("hycTip"); if(!t){ t=document.createElement("div"); t.id="hycTip"; t.setAttribute("aria-live","polite"); document.body.appendChild(t); }
  const o=onOf(v.u), s=o ? ON_ST[o.s] : null; t.innerHTML='<i style="'+face(v.f)+'"></i><div><b>'+esc(nm(v.n))+(s ? ' · '+s[0]+' '+s[1] : '')+'</b><span>'+esc(v.m)+'</span></div>';
  const r=b.getBoundingClientRect(); t.className=k==='fab' ? 'tF' : 'tC'; t.style.left=t.style.right=t.style.top=t.style.bottom="";
  if(k==="fab"){ t.style.left=Math.max(12, r.left)+"px"; t.style.bottom=(innerHeight-r.top+10)+"px"; } else { t.style.right=Math.max(12, innerWidth-r.right)+"px"; t.style.top=(r.bottom+8)+"px"; }
  requestAnimationFrame(()=>t.classList.add("on")); clearTimeout(S.tt); S.tt=setTimeout(tipOff, 4000); tone(990,.05); }
/* 새 말 미리보기 — 안 읽은 것 중 가장 새것 · 5분 안 · 한 번만 (켤 때 이미 있던 말은 안 띄움) */
function preview(){ if(!S.sp) return; const a=acct(); if(!a) return; const H=hidden(), k=seen(), now=Date.now();
  const ids=Object.keys(S.msgs).sort().filter(id=>id>k && S.msgs[id] && S.msgs[id].u!==a.uid && !H[S.msgs[id].u]); const last=ids[ids.length-1];
  if(S.pv===undefined){ S.pv=last||""; return; } if(!last || last<=S.pv) return; S.pv=last; const v=S.msgs[last]; if(now-(+v.at||0)<5*60000) tip(v); }

/* ── 첫 화면 왼쪽 위 캡슐 단추 (acct.js Chip 이 부름) ── */
function mount(w){ let b=$("hycBtn"); if(!w || !can()){ if(b) b.remove(); const a=w && acct(); if(a && a.t && !teamNow(a.t) && !S.tg){ S.tg=1; teamGet(a.t).then(()=>{ S.tg=0; if(can() && w.isConnected) mount(w); }); } return; } css();
  if(!b){ b=document.createElement("button"); b.id="hycBtn"; b.type="button"; b.innerHTML='<span>💬</span><b class="bd" hidden>0</b>'; b.addEventListener("click", e=>{ e.stopPropagation(); open(); }); }
  if(b.parentNode!==w) w.appendChild(b); badge(); }
function badge(){ const n=S.un; ["hycFab","hycChip"].forEach(id=>{ const x=$(id), e=x && x.querySelector(".bd"); if(e){ e.hidden=!n; e.textContent=n>9 ? "9+" : String(n); } }); const b=$("hycBtn"); if(!b) return; const el=b.querySelector(".bd"); el.hidden=!n; el.textContent=n>9 ? "9+" : String(n); b.classList.toggle("ngt", night());
  b.setAttribute("aria-label", "학원 친구들 채팅"+(n?" · 안 읽은 말 "+n+"개":"")+(night()?" · 밤에는 쉬어요":"")); }

/* 마을(My Town) — 마을에 있는 동안 듣고 새 글마다 cb(v, id) (말풍선 · 아래 띠) */
function watch(cb){ if(typeof cb!=="function" || S.W.indexOf(cb)>=0) return; S.W.push(cb); need(); }
function unwatch(cb){ S.W=S.W.filter(f=>f!==cb); need(); }

/* 켤 때: 반 정보 받아 두기(유치부인지) → 단추 · 30초마다 안 읽은 수 */
async function boot(){ const a=acct(); await padCfg(); if(a && a.t) await teamGet(a.t); try{ const w=$("topPl"); if(w) mount(w); }catch(e){} peek();
  clearInterval(S.ut); S.ut=setInterval(()=>{ try{ const w=$("topPl"); if(w) mount(w); }catch(e){} peek(); badge(); }, 30000);
  clearInterval(S.plt); S.plt=setInterval(()=>{ if(!document.hidden) place(); }, 1000); place();
  onPut(true); clearInterval(S.wt); S.wt=setInterval(()=>{ onPut(); townTag(); }, 15000);
  clearInterval(S.pct); S.pct=setInterval(()=>{ if(isPad()) padCfg().then(()=>{ try{ const w=$("topPl"); if(w) mount(w); }catch(e){} }); }, 5*60000); }
document.addEventListener("visibilitychange", ()=>{ if(!document.hidden){ peek(); onPut(true); } else onGone(); });
window.addEventListener("pagehide", onGone);
document.addEventListener("click", e=>{ if(e.target && e.target.closest && e.target.closest("#btnGo, #btnBack")) setTimeout(()=>{ onPut(); townTag(); }, 400); }, true);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", ()=>setTimeout(boot, 900)); else setTimeout(boot, 900);
window.HYCHAT={can, kinder, open, close, isOpen:()=>S.open, spot, place, preview, peek, send, watch, unwatch, mount, badge, clean, night, boot, teamGet, S, _apply:apply, ON, onPut, onGet, friends, stNow, townTag, padCfg};
})();
