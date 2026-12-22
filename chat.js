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
   (v757) 🏝 사용자(12-22): 「채팅 마이타운이랑 합치고」 → 채팅은 이 창 하나 · My Town 의 옛 「마을에서 말하기」 창과 공개 줄(/hy/day/vc)은 없앰
          My Town 에서는 작은 창(#hyc.tw)이 화면 위쪽에 떠서 마을을 보며·걸으며 말함 · 유치부 = 같은 창에서 스티커·정해진 말만(#hyc.kd) · 집·마당에서도 💬(#hycFab.tw)
          정해진 말은 한 벌(QUICK + QTOWN) · 🎣 큰 물고기 소식 = 가운데 작은 줄(sys) · 접속한 친구를 누르면 「둘이 말하기 · My Town 가기」
   지키기: 60자 · 3초에 한 마디 · 같은 말 되풀이 쉬기 · 나쁜 말·전화번호·주소·링크 *** · 「선생님·관리자」 이름 막기 · 밤 10시~아침 7시 쉼 · 꾹 → 🚩 알리기 / 🙈 숨기기 */
(function(){
"use strict";
if(window.HYCHAT) return;
const FBU="https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app";
const BASE=/\/proto\//.test(location.pathname) ? "../" : "";
const TOWN=!!BASE || window.HY_IN_TOWN===1;   /* (v757) My Town 안 (주소가 proto 가 아닌 견본 묶음은 HY_IN_TOWN) */
const CH=["hero","explorer","archer","mage","knight","scholar","ghost","cat","wolf"];
const BAD=["씨발","시발","씨빨","씨바","시바","씹","ㅅㅂ","ㅆㅂ","ㅄ","병신","븅신","빙신","ㅂㅅ","개새","새끼","새기","색기","ㅅㄲ","존나","졸라","좆","ㅈㄴ","지랄","ㅈㄹ","미친","미쳤","ㅁㅊ","꺼져","닥쳐","닥처","엠창","느금","니애미","니엄마","니미","애미","애비","썅","등신","찐따","멍청","장애","죽어","죽을래","뒤져","뒈져","fuck","fuk","fck","shit","bitch","asshole","dick","pussy","stupid","idiot","dumb","ugly","loser","kill"];
const STAFF=/선\s*생\s*님|쌤|관\s*리\s*자|운\s*영\s*자|원\s*장\s*님|teacher|admin|staff|manager/i;
const YOUNG=/유치|씨앗|킨더|새싹반|kinder|seed|🧸|🌰/i;
const QUICK=["👋 안녕!","🎮 같이 하자!","👍 좋아!","Good job!","Let's play!","Thank you!","See you!","😂"];
/* (v757) My Town 말하기의 정해진 말을 여기로 옮김 — 마을에서는 앞에, 게임에서는 뒤에 (t = 마을에서만 뜻이 통하는 말) */
const QTOWN=[["Hi! 👋","안녕"],["Hello, friends!","친구들 안녕"],["Let's play!","같이 놀자"],["Follow me!","따라와",1],["Come here!","이리 와",1],["Wait for me!","기다려 줘",1],["Let's go to the tower!","타워 가자",1],["Let's go fishing!","낚시 가자",1],["Visit my house!","우리 집 놀러 와",1],["Nice house!","집 멋지다",1],["Good job! 👍","잘했어"],["Thank you!","고마워"],["Sorry!","미안해"],["How are you?","잘 지내?"],["I'm good!","잘 지내"],["Yes!","응"],["No!","아니"],["See you! 👋","또 봐"]];
const SYS=/^🎣 .+ — .+!$/;
/* (v754 P4-E) 🌟 스티커 한 세트 20 — 우체국 편지 스티커 8개 순서 그대로 앞 · 컵 응원(Cup.EM) · 마을 감정(TW_EMO) · 말하기(VC_EMO) · 방명록(STK) 이 모두 여기서 고름
   m 이 이 중 하나와 똑같으면 말풍선 없이 크게 그림(새 칸 없음 — v752 기기는 그냥 글로 봄) */
const HY_STK=["🌟","💖","🌈","🐶","🍦","🎉","🌸","⚽","👋","👍","👏","💪","🔥","⭐","😀","😆","😍","😢","😮","🐟"];
window.HY_STK=HY_STK;
const EMO=HY_STK;
const MAX=60, GAP=3000, Q="orderBy=%22%24key%22&limitToLast=";
const QS=k=>"orderBy=%22%24key%22&startAt="+encodeURIComponent(JSON.stringify(String(k)));   /* (v754 P4-B) 지난번 다음 글만 */
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const jget=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||"null"); return v==null?d:v; }catch(e){ return d; } };
const jset=(k,v)=>{ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const $=id=>document.getElementById(id);
const tone=(f,d)=>{ try{ if(window.SFX && SFX.tone){ SFX.tone(f, d||.06, "triangle", .04); } }catch(e){} };
function acct(){ const a=jget("hyeng_acct", null); return a && a.uid && a.tok && a.dk && Date.now()<(a.exp||0)-60000 ? a : null; }
/* (v754 P4-J) 🧑‍🏫 선생님 채팅 출입증 hyeng_tchat = {uid t_<n>, tok, dk, exp, n, ds?, own?} — 주인 기기(관리 💬 · chatTok) · 코드로 연결한 「채팅 전용」 기기(chatRedeem) */
function tch(){ const a=jget("hyeng_tchat", null); return a && /^t_\d{1,3}$/.test(String(a.uid||"")) && a.tok && a.dk && Date.now()<(a.exp||0)-60000 ? a : null; }
const me=()=>(S.tOpen && tch()) || acct() || tch();   /* 선생님으로 연 창(관리 💬 「선생님으로 말하기」)은 이 기기에 아이 계정이 있어도 선생님 출입증 */
const isT=v=>/^t_/.test(String(v && v.u || ""));
const kst=()=>new Date(Date.now()+9*3600e3);
const today=()=>kst().toISOString().slice(0,10).replace(/-/g,"");
function night(){ if(window.HY_CHAT_NIGHT!=null) return !!window.HY_CHAT_NIGHT; const h=kst().getUTCHours(); return h>=22 || h<7; }
function myFace(){ const s=jget("hyeng_setup_v1", null), i=CH.indexOf(s && s.char); return i<0 ? 0 : i; }
function myCode(){ const v=jget("hyeng_proto_code", null); return typeof v==="string" ? v.slice(0,20) : ""; }
const nm=n=>{ n=String(n||"친구").replace(/^👤\s*/,"").slice(0,12); return STAFF.test(n) ? "친구" : n; };
const nmv=v=>/^t_/.test(String(v && v.u || "")) ? String(v.n||"").slice(0,12) : nm(v && v.n);   /* (v754 P4-J) 선생님(t_) 글은 이름 그대로 + ✓선생님 배지 */
const face=i=>'background-image:url('+BASE+'assets/chars/char-portraits.webp);background-size:900% 100%;background-position:'+(Math.max(0,Math.min(8,i|0))*12.5)+'% 0';
/* (v754 · 4차 시안 P0b-HUD) 🖼 「내 그림」 — 캐릭터 9 · 꾸민 얼굴 · 펫 · 스티커 + 테두리 색 6 (사진 올리기 없음)
   값 = 짧은 글자: c<0-8> 캐릭터 · a<피부 0-3><머리색 0-7><윗옷 0-7> My Town 얼굴 · p<0-5> 펫 · s<0-2> 스티커 · 끝 .<0-5> 테두리 색
   (규칙 /kchat/on · /kchat/a 의 p 와 같은 모양 — 새 규칙을 안 올린 서버면 p 없이 다시 씀) · 기기에 아이마다 (hyeng_pic) */
const PIC_RE=/^(c[0-8]|a[0-3][0-7][0-7]|p[0-5]|s[0-2])\.[0-5]$/;
const PIC_B=["#ff6e9e","#4ea8ff","#2fbf71","#ffc53d","#a77bff","#ff8a4c"], PIC_S=["🌟","🌈","🌸"], PIC_P=["🐥","🐶","🐱","🐰","🦊","🐼"];
const PIC_SK=["#ffe0c2","#f3c79a","#c98b5a","#8d5524"], PIC_HC=["#3b2a20","#7a4a26","#e8c26b","#d9573b","#2c2c3a","#9b7be8","#ff9ec0","#6ec3ff"], PIC_TP=["#ff7a7a","#6ec3ff","#7be39a","#ffd23f","#b28dff","#ffffff","#ff9ed2","#3d4f7a"];
const picOk=p=>typeof p==="string" && PIC_RE.test(p);
function picSvg(p){ const sk=PIC_SK[+p[1]]||PIC_SK[0], hc=PIC_HC[+p[2]]||PIC_HC[0], tp=PIC_TP[+p[3]]||PIC_TP[0];
  return '<svg class="hpS" viewBox="0 0 40 40"><rect width="40" height="40" fill="#bfe6ff"/><path d="M5 40c2-8 8-11 15-11s13 3 15 11" fill="'+tp+'" stroke="#3b2433" stroke-width="2"/><circle cx="20" cy="19" r="10.5" fill="'+sk+'" stroke="#3b2433" stroke-width="2"/>'
    +'<path d="M9.6 18.5c0-7 4.6-10 10.4-10s10.4 3 10.4 10c-3-3.6-7-4.6-10.4-4.6S12.6 15 9.6 18.5z" fill="'+hc+'" stroke="#3b2433" stroke-width="1.6"/><circle cx="16.2" cy="20.5" r="1.6" fill="#3b2433"/><circle cx="23.8" cy="20.5" r="1.6" fill="#3b2433"/><path d="M17 24.4q3 2.6 6 0" fill="none" stroke="#3b2433" stroke-width="1.6" stroke-linecap="round"/></svg>'; }
/* v = {p, f} (글 · 접속 줄 · 나) → <i> 의 style 과 안에 넣을 것 (p 가 없거나 틀리면 예전처럼 캐릭터 얼굴 f) */
function picSt(v){ const p=v && v.p; if(!picOk(p)) return face(v && v.f); const b=';border-color:'+PIC_B[+p.slice(-1)];
  return p[0]==="c" ? face(+p[1])+b : 'background:'+(p[0]==="a" ? "#bfe6ff" : "#fff7e6")+b; }
function picIn(v){ const p=v && v.p; if(!picOk(p)) return ""; return p[0]==="a" ? picSvg(p) : p[0]==="s" ? '<b class="hpE">'+PIC_S[+p[1]]+'</b>' : p[0]==="p" ? '<b class="hpE">'+PIC_P[+p[1]]+'</b>' : ""; }
function picKey(){ const a=acct(); return a && a.uid ? a.uid : "_"; }
function myPic(){ const m=jget("hyeng_pic", null), p=m && typeof m==="object" ? m[picKey()] : null; return picOk(p) ? p : ""; }
function setPic(p){ const m=jget("hyeng_pic", null)||{}, k=picKey(); if(picOk(p)) m[k]=p; else delete m[k]; try{ localStorage.setItem("hyeng_pic", JSON.stringify(m)); }catch(e){} ON.at=0; try{ onPut(true); }catch(e){} try{ paint(); }catch(e){} return myPic(); }
const myF=()=>{ const p=myPic(); return p && p[0]==="c" ? +p[1] : myFace(); };   /* 캐릭터를 고르면 예전 기기(그림 칸 모름)에도 그 캐릭터 얼굴 */
const picUse=()=>!S.noP && !S.noLast;   /* 새 규칙(p · last)이 올라간 서버에서만 p 를 보냄 */
/* 거르기 (My Town vcClean 과 같은 뜻 · 60자) */
function clean(s, max){ s=String(s||"").replace(/[\u0000-\u001f<>]/g,"").replace(/\s+/g," ").trim().slice(0,max||MAX); const a=s.split(""), keep=[]; let n="";
  a.forEach((ch,i)=>{ if(/[가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z]/.test(ch)){ keep.push(i); n+=ch.toLowerCase(); } });
  let bad=false; BAD.forEach(w=>{ let k=n.indexOf(w); while(k>=0){ bad=true; for(let j=k;j<k+w.length;j++) a[keep[j]]="*"; k=n.indexOf(w, k+1); } });
  let m=a.join("");
  m=m.replace(/\d[\d\s.\-]{2,}\d/g, x=>{ if(x.replace(/\D/g,"").length>=4){ bad=true; return "***"; } return x; });
  m=m.replace(/(https?:\/\/|www\.)\S*|\S+\.(com|net|kr|co|me|io|gg|app)\b\S*|\S+@\S+/gi, ()=>{ bad=true; return "***"; });
  m=m.replace(/(카톡|카카오|인스타|insta|틱톡|tiktok|디코|discord)\s*(아이디|id|:)?\s*[a-z0-9_.]{3,}/gi, x=>{ bad=true; return x.replace(/[a-z0-9_.]{3,}$/i, "***"); });
  return {m, bad}; }
/* 반 구분 — 게임 Teams.grpT 와 같은 뜻(반의 g · 없으면 이름으로 짐작) · 반 이름
   (v751) HyBoss 는 index 의 const 라 window.HyBoss 로는 안 보임 → typeof 로 · 켤 때 로그인 전이던 기기(학원 패드 · 처음 로그인)는 mount 가 반 정보를 받아 온 뒤 💬 */
const S={msgs:{}, day:"", es:null, pt:0, ut:0, open:false, W:[], seen:"", un:0, last:0, rep:[], cool:0, fail:{}, pend:null, mine:{}, pc:null, ot:0, wt:0, pct:0, pk:"", esDead:0, noLast:false, B:[], cf:null, cfAt:0, mu:0, muAt:0, tt:0, ttAt:0};
const TEAM={};
function teamNow(t){ if(!t) return null; if(TEAM[t]) return TEAM[t]; try{ const HB=typeof HyBoss!=="undefined" ? HyBoss : window.HyBoss, x=HB && HB.teams && HB.teams()[t]; if(x) return TEAM[t]=x; }catch(e){} const c=jget("hyeng_chat_team", null); if(c && c.t===t && c.v) return TEAM[t]=c.v; return null; }
async function teamGet(t){ const x=teamNow(t); if(x) return x; if(!t) return null; try{ const r=await fetch(FBU+"/hy/roster/t/"+encodeURIComponent(t)+".json", {cache:"no-store"}); const v=r.ok ? await r.json() : null; if(v && typeof v==="object"){ TEAM[t]=v; jset("hyeng_chat_team", {t, at:Date.now(), v}); return v; } }catch(e){} return null; }
const grpOf=x=>!x ? "e" : (x.g==="k"||x.g==="e"||x.g==="m") ? x.g : YOUNG.test(String(x.e||"")+" "+String(x.n||"")) ? "k" : "e";
function kinder(){ const a=acct(); if(!a) return false; const x=teamNow(a.t); return x ? grpOf(x)==="k" : false; }
const isPad=()=>{ const p=jget("hyeng_acpad", null); return !!(p && /^[0-9a-f]{32}$/.test(String(p.ps||""))); };
function can(){ const a=acct(); if(!a){ const T=tch(); return !!(T && T.co); }   /* (v754 P4-J) 채팅 전용 선생님 기기(코드로 연결)도 💬 창 · 주인 기기는 관리 💬 안에서 */
  if(isPad() && S.pc!==true) return false; if(a.t && !teamNow(a.t)) return false; return !kinder(); }
const canSend=()=>acct() ? can() : !!tch();
/* (v751) 🏫 학원 패드 채팅 = 선생님 관리 화면 스위치 /hy/acon/pc (1 = 켬 · 기본 끔) · 켤 때 · 5분마다 */
/* (v754 P4-C) ⚙️ 채팅 설정 /kchat/cfg {cl 수업 중 잠금(없으면 켬), pc 학원 패드} — 선생님 chatCfg 만 씀 · + 지금 수업 반 /hy/roster/now {t, at, until} · 60초 저장
   규칙을 아직 안 올린 서버(401) = 칸 없음 → 기본(잠금 켬 · pc 는 예전 /hy/acon/pc) */
async function cfg(force){ const now=Date.now(); if(!force && S.cf && now-S.cfAt<60000) return S.cf; if(S.cfP) return S.cfP;
  S.cfP=(async ()=>{ let c=null, rn=null; const r=await fb("/kchat/cfg", "GET"); if(r.ok && r.v && typeof r.v==="object") c=r.v;
    try{ if(typeof FB!=="undefined" && FB.get){ await FB.ready(); rn=await FB.get("/hy/roster/now"); } else { const x=await fetch(FBU+"/hy/roster/now.json", {cache:"no-store"}); if(x.ok) rn=await x.json(); } }catch(e){}
    S.cf={cl:c && c.cl===0 ? 0 : 1, pc:c && (c.pc===0 || c.pc===1) ? c.pc : null, now:rn && typeof rn==="object" && rn.t ? rn : null}; S.cfAt=Date.now(); return S.cf; })();
  try{ return await S.cfP; }finally{ S.cfP=null; } }
/* 🔒 수업 중 잠금 = 선생님 스위치 켬(cl≠0) · 지금 수업 반 = 내 반 · 끝 시각 전 (선생님·유치부 화면 아님) */
function locked(){ const a=acct(); if(!a || !a.t || !S.cf || S.cf.cl===0) return null; const n=S.cf.now; if(!n || n.t!==a.t) return null; const until=+n.until||0; if(until && Date.now()>=until) return null;
  const x=teamNow(a.t)||{}; return {t:n.t, until, tn:((x.e||"")+" "+(x.n||"")).trim()}; }
/* (v754 P4-D) 🔇 쉬기 /kchat/mute/<나> = 끝 시각 — 열 때 · 보내기 전 · 60초 저장 */
async function muGet(force){ const a=me(); if(!a || /^t_/.test(a.uid)) return 0; const now=Date.now(); if(!force && now-S.muAt<60000) return S.mu>now ? S.mu : 0;
  const r=await fb("/kchat/mute/"+a.uid, "GET"); S.muAt=now; if(r.ok) S.mu=+r.v||0; return S.mu>now ? S.mu : 0; }
function muted(){ return S.mu>Date.now() ? S.mu : 0; }
const hmK=ms=>new Date((+ms||0)+9*3600e3).toISOString().slice(11,16).replace(/^0/,"");
/* 읽기는 로그인 계정 모두(유치부 포함 — 마을 말풍선) · 선생님 채팅 기기 */
function canRead(){ return !!me(); }
async function padCfg(){ if(!isPad()) return; const c=await cfg(true); if(c && c.pc!=null){ S.pc=c.pc===1; return; } try{ let v; if(typeof FB!=="undefined" && FB.get){ await FB.ready(); v=await FB.get("/hy/acon/pc"); } else { const r=await fetch(FBU+"/hy/acon/pc.json", {cache:"no-store"}); if(!r.ok) return; v=await r.json(); } S.pc=(v===1 || v===true); }catch(e){} }   /* 게임 첫 화면 = FB(같은 연결) · My Town = 바로 읽기 */

/* ── 서버 ── */
async function fb(path, method, val, qs){ const a=me(); if(!a) return {ok:false, err:"tok"};
  try{ const r=await fetch(FBU+path+".json?auth="+encodeURIComponent(a.tok)+(qs?"&"+qs:""), method==="GET" ? {cache:"no-store"} : {method, headers:{"Content-Type":"application/json"}, body:JSON.stringify(val)});
    if(r.status===401) return {ok:false, err:"deny"}; if(!r.ok) return {ok:false, err:"http"+r.status}; if(r.status===204) return {ok:true, v:null}; return {ok:true, v:await r.json()}; }catch(e){ return {ok:false, err:"net"}; } }   /* (v754) 204 = print=silent(응답 0B) */
function seen(){ const o=jget("hyeng_chat_seen", {}); return o.d===S.day ? (o.k||"") : ""; }
function setSeen(k){ jset("hyeng_chat_seen", {d:S.day, k}); }
function hidden(){ return jget("hyeng_chat_hide", {}); }
function newDay(){ const d=today(); if(d!==S.day){ S.day=d; S.msgs={}; S.fail={}; return true; } return false; }
/* 받은 글 하나 — 새 글이면 마을(말풍선)에 알림 */
function got(id, v, init){ if(!v || typeof v!=="object" || typeof v.m!=="string") return; const isNew=!S.msgs[id]; S.msgs[id]=v; if(!isNew) return;
  if(!init && !hidden()[v.u]) S.W.forEach(f=>{ try{ f(v, id); }catch(e){} }); }   /* (v754 P4-B) 🙈 숨긴 친구 말은 마을 말풍선·띠에도 안 감 */
function apply(path, data, patch){ const P=String(path||"/").split("/").filter(Boolean);
  if(!P.length){ const d=data||{}; if(!patch) Object.keys(S.msgs).forEach(k=>{ if(!(k in d) && !S.mine[k]) delete S.msgs[k]; }); const first=!S.ready; Object.keys(d).sort().forEach(k=>{ if(d[k]==null) delete S.msgs[k]; else got(k, d[k], first); }); S.ready=true; }
  else if(P.length===1){ if(data==null) delete S.msgs[P[0]]; else got(P[0], data, false); }
  else { const o=S.msgs[P[0]]; if(o){ if(data==null) delete o[P[1]]; else o[P[1]]=data; } }
  draw(); count(); }
/* (v754 P4-B) 줄이기: 처음 30개(전 40) · 실시간이 끊기면 10초마다 「마지막 키 다음」 새 글만(전 4초마다 40개) · 1분 뒤 실시간 다시 열기 · 실시간이 열려 있으면 첫 읽기를 따로 안 함 */
const lastKey=()=>{ let k=""; for(const id in S.msgs) if(!S.fail[id] && id>k) k=id; return k; };   /* 못 보낸 내 글(S.fail)은 서버에 없으니 빼고 */
async function poll(){ if(S.es) return; newDay(); const k=S.ready ? lastKey() : "";
  const r=await fb("/kchat/a/"+S.day, "GET", null, k ? QS(k) : Q+"30"); if(r.ok) apply("/", r.v||{}, !!k); }
function openES(){ const a=me(); if(!a || S.es || typeof EventSource==="undefined" || window.HY_CHAT_POLL) return false;
  try{ const es=new EventSource(FBU+"/kchat/a/"+S.day+".json?auth="+encodeURIComponent(a.tok)+"&"+Q+"30");
    ["put","patch"].forEach(k=>es.addEventListener(k, e=>{ try{ const o=JSON.parse(e.data); apply(o.path, o.data, k==="patch"); }catch(er){} }));
    const dead=()=>{ try{ es.close(); }catch(e){} if(S.es===es){ S.es=null; S.esDead=Date.now(); poll(); } };   /* 끊기면 바로 한 번 새 글만 · 그 뒤 10초마다 */
    es.addEventListener("cancel", dead); es.addEventListener("auth_revoked", dead); es.onerror=()=>{ if(es.readyState===2) dead(); };
    S.es=es; return true; }catch(e){ S.es=null; S.esDead=Date.now(); return false; } }
function listen(){ if(!me()) return; if(newDay()){ S.ready=false; stopListen(); } if(S.es || S.pt) return;
  if(!openES()) poll();
  S.pt=setInterval(()=>{ if(newDay()){ S.ready=false; stopListen(); listen(); return; } if(S.es) return; if(S.esDead && Date.now()-S.esDead>60000){ S.esDead=Date.now(); if(openES()) return; } poll(); }, 10000); }
function stopListen(){ if(S.es){ try{ S.es.close(); }catch(e){} S.es=null; } clearInterval(S.pt); S.pt=0; S.esDead=0; }
function need(){ if((S.open && (can() || S.tOpen || S.kd)) || (S.W.length && canRead())) listen(); else stopListen(); }   /* (v754 P4-H) 마을은 유치부도 들음(말풍선 · 띠) */
/* 안 읽은 수 — 닫혀 있을 때 30초마다 마지막 글 10개만 (첫 화면이 보일 때만) */
function count(){ const a=me(); if(!a){ S.un=0; badge(); return; } const k=S.open ? "" : seen(), H=hidden();
  S.un=S.open || locked() ? 0 : Object.keys(S.msgs).filter(id=>id>k && S.msgs[id] && S.msgs[id].u!==a.uid && !H[S.msgs[id].u]).length; badge(); }
async function peek(){ if(S.open || S.W.length || document.hidden || !(can() || (S.sp==="twn" && acct() && canRead()))) return; const hb=$("hycBtn"); if(!(hb && hb.offsetParent) && !S.sp) return;   /* (v751) 💬 단추가 보일 때(첫 화면 캡슐 · 쉬는 화면 단추 · Daily 30 지도 칩)만 — 달리기·문제 푸는 중엔 안 읽음 */ newDay();
  /* (v754 P4-B) 마지막 글 1개만 보고 키가 바뀌었을 때만 10개 (전: 30초마다 10개) */
  const r1=await fb("/kchat/a/"+S.day, "GET", null, Q+"1"); if(!r1.ok) return; const k1=Object.keys(r1.v||{})[0]||""; if(k1===S.pk && S.pkd===S.day) return; S.pk=k1; S.pkd=S.day; if(!k1){ if(S.pv===undefined) S.pv="";   /* 아직 아무 말도 없음 = 다음 말부터 미리보기 */ count(); return; }
  const r=await fb("/kchat/a/"+S.day, "GET", null, Q+"10"); if(r.ok){ const d=r.v||{}; const H=hidden(); Object.keys(d).forEach(k=>{ if(d[k] && !H[d[k].u]) S.msgs[k]=d[k]; }); count(); preview(); } }

/* ── (v751) 👫 친구 상태 — 사용자: 「아이들이 무슨 상태인지 체크도 · 온라인-데일리30중 · 마이타운중」 → 시안 A(얼굴 줄) ── */
const ON_ST={town:["🏝","My Town","#3fd28a"], d30:["📚","Daily 30","#ffb84a"], run:["🏃","달리기","#5ab8ff"], class:["🎮","수업 게임","#ff7ab6"], home:["🏠","쉬는 중","#b9aee0"]}, ON_ORD=["town","d30","run","class","home"], ON_TTL=150000;
const ON={last:"", at:0, list:{}, rt:0, busy:false};
function stNow(){ try{ if(window.HYNOW) return HYNOW.mode(); }catch(e){}   /* (v753 P1-B) 「지금 무엇을 하나」 판단은 now.js 하나 (선생님 /hy/now 와 같음 · 아래는 now.js 가 없을 때) */ if(TOWN) return "town"; const on=id=>{ const e=$(id); return !!(e && e.classList.contains("on")); };
  if(on("scRaid")) return "class";
  try{ if((typeof G!=="undefined" && G.running) || on("scVs") || on("scVsOver") || on("scOver") || on("scPause")) return "run"; }catch(e){}
  return on("scStudy") ? "d30" : "home"; }
async function onPut(force){ if(document.hidden || !acct() || !can()) return; try{ if(window.HY_TAB && HY_TAB.off()) return; }catch(e){}   /* (v751) 쉬는 탭은 친구 상태를 안 씀 */ const a=acct(), s=stNow(), now=Date.now(); if(!force && s===ON.last && now-ON.at<60000) return;
  ON.last=s; ON.at=now; const x=teamNow(a.t)||{}, v={n:nm(a.n), s, at:now, f:myF()}; if(x.n) v.tn=String(x.n).slice(0,12); const pc=myPic(); if(pc && picUse()) v.p=pc;
  let r=await fb("/kchat/on/"+a.uid, "PUT", v, "print=silent");
  if(!r.ok && r.err==="deny" && v.p){ delete v.p; r=await fb("/kchat/on/"+a.uid, "PUT", v, "print=silent"); if(r.ok) S.noP=true; }   /* (v754) 「내 그림」 칸(p)이 없는 옛 규칙 */
  if(!r.ok) ON.at=now-45000; }   /* 못 쓰면 15초 뒤 다시 · (v754) 응답 0B */
function onGone(){ const a=acct(); if(!a || !ON.last) return; ON.last=""; ON.at=0; try{ fetch(FBU+"/kchat/on/"+a.uid+"/at.json?auth="+encodeURIComponent(a.tok), {method:"PUT", body:"0", keepalive:true, headers:{"Content-Type":"application/json"}}).catch(()=>{}); }catch(e){} }
async function onGet(){ if(ON.busy) return ON.list; ON.busy=true; try{ const r=await fb("/kchat/on", "GET"); if(r.ok){ ON.list=(r.v && typeof r.v==="object") ? r.v : {}; ON.rt=Date.now(); } }finally{ ON.busy=false; } return ON.list; }
function onOf(u){ const v=ON.list && ON.list[u], now=Date.now(); return v && typeof v==="object" && typeof v.at==="number" && now-v.at<ON_TTL && ON_ST[v.s] ? v : null; }
function friends(){ const a=acct(), me=a && a.uid, H=hidden(); return Object.keys(ON.list||{}).filter(u=>u!==me && !H[u]).map(u=>{ const v=onOf(u); return v ? Object.assign({u}, v) : null; }).filter(Boolean)
  .sort((x,y)=>ON_ORD.indexOf(x.s)-ON_ORD.indexOf(y.s) || String(x.n).localeCompare(String(y.n), "ko")); }
/* (v754 P4-J) 🧑‍🏫 선생님 칩 — /kchat/tch/<t_n> {n, on} · 60초 저장 · 「지금 n명」에는 안 셈 */
async function tchGet(){ const now=Date.now(); if(S.tt && now-S.ttAt<60000) return S.tt; const r=await fb("/kchat/tch", "GET"); S.ttAt=now; S.tt=r.ok && r.v && typeof r.v==="object" ? r.v : {}; return S.tt; }
/* (v757) 친구를 누르면 = 지금 무엇을 하는지 + 👫 둘이 말하기 · 🏝 My Town 가기(그 친구가 섬에 있을 때 · 게임 첫 화면에서만) */
function whoRow(L){ const v=S.who && L.find(x=>x.u===S.who); if(!v){ S.who=null; return ''; } const s=ON_ST[v.s];
  return '<div class="pzW"><b>'+esc(nm(v.n))+(v.tn?' <small>'+esc(v.tn)+'</small>':'')+'</b><span>'+s[0]+' '+s[1]+(v.s==="home"||v.s==="town"?'':' 하는 중')+(v.s==="town" && TOWN?' · 같이 있어요':'')+'</span><div>'+(S.kd || !acct()?'':'<button type="button" data-c="dm" data-u="'+esc(v.u)+'">👫 둘이 말하기</button>')
    +(v.s==="town" && !TOWN && document.querySelector('#selRule [data-v="town"]')?'<button type="button" class="g" data-c="go2">🏝 My Town 가기</button>':'')+'</div></div>'; }
function paintOn(){ const el=$("hycOn"); if(!el || !S.open) return; const pn=$("hycPn"); if(pn) pn.textContent=friends().length||""; const L=friends(), a=me(), TL=Object.keys(S.tt||{}).filter(u=>/^t_\d+$/.test(u) && S.tt[u] && S.tt[u].on===1 && (!a || u!==a.uid));
  const tc=TL.map(u=>'<button type="button" class="pc tc" data-tc="'+esc(u)+'" style="--c:#3fd2b2"><i>🧑‍🏫</i><b>'+esc(String(S.tt[u].n||"").slice(0,12))+'</b><small>✓선생님</small></button>').join("");
  el.innerHTML=L.length || tc ? '<div class="pzH'+(L.length?'':' off')+'"><i></i>'+(L.length ? '지금 접속한 친구 '+L.length+'명' : '지금은 접속한 친구가 없어요')+'</div><div class="pzL">'+tc+L.map(v=>{ const s=ON_ST[v.s]; return '<button type="button" class="pc" data-on="'+esc(v.u)+'" style="--c:'+s[2]+'"><i style="'+picSt(v)+'">'+picIn(v)+'<u>'+s[0]+'</u></i><b>'+esc(nm(v.n))+'</b><small>'+s[1]+'</small></button>'; }).join("")+'</div>'+whoRow(L)
    : '<div class="pzH off"><i></i>지금은 접속한 친구가 없어요</div>'; }
/* 「무엇을 할까요?」 My Town 카드 = 지금 섬에 있는 친구 수 (0명이면 안 보임 · 잠긴 카드엔 안 붙임) */
async function townTag(){ const sc=$("scSetup"), t=document.querySelector("#selRule .c-town"); if(!sc || !t) return; let g=t.querySelector(".hycTown");
  if(!sc.classList.contains("on") || document.hidden || !can() || t.classList.contains("twLock") || t.classList.contains("closed") || t.classList.contains("acLkC")){ if(g && !can()) g.remove(); return; }
  if(Date.now()-ON.rt>60000) await onGet(); const n=friends().filter(v=>v.s==="town").length;   /* (v754) 15초 → 60초 */
  g=t.querySelector(".hycTown"); if(!n){ if(g) g.remove(); return; } if(!g){ g=document.createElement("span"); g.className="townTag hycTown"; t.insertBefore(g, t.firstChild); } g.textContent="👫 친구 "+n+"명 놀고 있어요"; }

/* ── 보내기 ── */
function toast(t){ try{ if(window.hyToast) return hyToast(t); }catch(e){} const n=$("hycNote"); if(n){ n.innerHTML=t; n.classList.add("on"); clearTimeout(n._t); n._t=setTimeout(()=>n.classList.remove("on"), 1800); } }
async function send(raw, opt){ const a=me(); if(!a || !(canSend() || (opt && opt.k && acct()))) return false; const T=/^t_/.test(a.uid);
  if(!T && night()){ toast("🌙 밤에는 채팅이 쉬어요 · 아침 7시에 열려요"); return false; }
  if(!T){ const L=locked(); if(L){ toast("🔒 지금은 수업 시간이에요"+(L.until ? " · "+hmK(L.until)+"에 열려요" : "")); return false; }
    const mu=await muGet(); if(mu){ toast("🔇 선생님이 채팅을 잠깐 쉬게 했어요 · "+hmK(mu)+" 까지"); paint(); return false; } }
  const now=Date.now(); if(now<S.cool){ toast("🙊 잠깐 쉬었다가 말해요"); return false; } if(now-S.last<GAP){ toast("🐢 천천히 말해요 · 3초에 한 번"); return false; }
  const stk=HY_STK.indexOf(String(raw||"").trim())>=0; const {m, bad}=stk ? {m:String(raw).trim(), bad:false} : clean(raw); if(!m.replace(/[\s*]/g,"")){ if(bad) toast("🙅 그 말은 보낼 수 없어요"); return false; }
  S.rep=S.rep.filter(r=>now-r[1]<30000); if(S.rep.filter(r=>r[0]===m).length>=2){ S.cool=now+15000; S.rep=[]; toast("🙊 같은 말을 너무 많이 했어요 · 15초 쉬어요"); return false; } S.rep.push([m, now]);
  newDay(); S.last=now; const x=T ? {} : (teamNow(a.t)||{}); const id=now.toString(36)+"_"+Math.random().toString(36).slice(2,8);
  const v={u:a.uid, n:T ? String(a.n||"").slice(0,12) : nm(a.n), m, at:now}; if(!T){ if(a.t) v.t=String(a.t).slice(0,20); if(x.n) v.tn=String(x.n).slice(0,12); const c=myCode(); if(c) v.c=c; v.f=myF(); const pc=myPic(); if(pc && picUse()) v.p=pc; } if(bad) v.b=1;
  S.mine[id]=1; S.msgs[id]=v; S.W.forEach(f=>{ try{ f(v, id); }catch(e){} }); setSeen(id); draw(true); tone(880,.05);
  if(bad) toast("🙅 나쁜 말·전화번호·주소는 *** 로 바꿨어요");
  /* (v754 P4-B) 큰 방 글 + /kchat/last/<나>(서버 시각 · 규칙 3초)를 한 번에 — 선생님(t_)은 3초 안 걸림(last 안 씀)
     규칙을 아직 안 올린 서버(v753 규칙)는 last 칸이 없어 PATCH 가 401 → 예전처럼 PUT 한 번 더 (되면 이 기기는 last 안 씀) */
  const pv={["a/"+S.day+"/"+id]:v}; if(!T && !S.noLast) pv["last/"+a.uid]={".sv":"timestamp"};
  let r=await fb("/kchat", "PATCH", pv, "print=silent");
  if(!r.ok && r.err==="deny" && pv["last/"+a.uid] && now-(S.prev||0)<4500){ await new Promise(z=>setTimeout(z, 700)); pv["a/"+S.day+"/"+id]=Object.assign({}, v); r=await fb("/kchat", "PATCH", pv, "print=silent"); }   /* 서버 시계로 3초가 살짝 모자람(망 지연) → 한 번 더 */
  if(!r.ok && r.err==="deny" && pv["last/"+a.uid]){ const v2=Object.assign({}, v); delete v2.p; const r2=await fb("/kchat/a/"+S.day+"/"+id, "PUT", v2, "print=silent"); if(r2.ok){ S.noLast=true; r=r2; } }   /* 옛 규칙엔 p 칸도 없음 */
  if(!r.ok && T && r.err==="deny"){ S.fail[id]=1; S.tOff=true; draw(); paint(); toast("🔒 채팅 권한이 꺼졌어요 · 주인 선생님께 물어봐요"); return false; }   /* (v754 P4-J) 주인이 끈 기기(kdev 지움) */
  if(!r.ok){ S.fail[id]=1; draw(); if(r.err==="deny"){ const mu=await muGet(true); toast(mu ? "🔇 선생님이 채팅을 잠깐 쉬게 했어요 · "+hmK(mu)+" 까지" : now-S.prev<6000 ? "🐢 천천히 말해요 · 3초에 한 번" : "⚠️ 지금은 보낼 수 없어요 · 다시 로그인해 봐요"); if(mu) paint(); } else toast("📡 인터넷이 잠깐 안 돼요 · 못 보냈어요"); S.prev=now; return false; }
  S.prev=now;
  if(bad) fb("/kchat/r/"+S.day+"/"+id, "PUT", {u:a.uid, m:String(raw).slice(0,80)}, "print=silent");
  try{ window.tEv && tEv("chat"); }catch(e){} return true; }
/* 🚩 key = 큰 방 id · (v754 P4-D) 둘이 방 'd~'+pair+'~'+id · 편지 'm~'+받는uid+'~'+id (Code.gs chatRep 이 풀어 봄) */
async function report(key){ const a=acct(); if(!a) return false; newDay(); const r=await fb("/kchat/rep/"+S.day+"/"+key+"/"+a.uid, "PUT", Date.now(), "print=silent"); toast(r.ok ? "🚩 선생님께 알렸어요 · 고마워요" : "📡 못 알렸어요 · 다시 해 봐요"); return r.ok; }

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
#hyc i>.hpS,#hycTip i>.hpS,#hycMe>.hpS{display:block;width:100%;height:100%;border-radius:50%}
#hyc i>.hpE,#hycTip i>.hpE,#hycMe>.hpE{display:flex;align-items:center;justify-content:center;width:100%;height:100%;font-size:21px;font-weight:400;line-height:1;font-style:normal}
#hyc .pc i>.hpE{font-size:26px}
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
@media (prefers-reduced-motion:reduce){#hycNote{transition:none}}
/* (v754 P4-C·D·E·J) 🔒 수업 중 잠금 · 🔇 쉬기 · 🌟 스티커 · 🧑‍🏫 선생님 말 */
#hyc .lkc{display:none;margin:6px 12px;padding:16px 14px;border-radius:20px;background:linear-gradient(180deg,#2f2470,#211a55);border:2px solid #ffe58a;text-align:center}
#hyc.lk .lkc{display:block}
#hyc.lk .list,#hyc.lk .qk,#hyc.lk .em,#hyc.lk .in,#hyc.lk .cnt,#hyc.lk .ngt{display:none}
#hyc .lkc b{display:block;font-size:40px;line-height:1.1}
#hyc .lkc h3{margin:6px 0 2px;font-size:21px;font-weight:900;color:#fff3c4}
#hyc .lkc p{margin:0;font-size:15.5px;font-weight:800;color:#d9d0ff;line-height:1.45}
#hyc .lkc small{display:inline-block;margin-top:8px;font-size:14px;font-weight:900;color:#3a2300;background:#ffd970;border-radius:12px;padding:4px 10px}
#hyc .mut{display:none;margin:0 12px 6px;padding:9px 12px;border-radius:14px;background:rgba(255,140,120,.16);border:1.5px solid rgba(255,170,150,.6);font-size:14.5px;font-weight:900;color:#ffd9cf}
#hyc.mu .mut{display:block}
#hyc .em{max-height:140px;overflow-y:auto}
#hyc .em button{width:48px;height:48px;font-size:28px}
#hyc .m .bb.stk{background:none!important;box-shadow:none;padding:0 4px;font-size:56px;line-height:1.05}
#hyc .m.t i{border-color:#3fd2b2}
#hyc .m.t .bb{background:#d9fff3;color:#0e4a3c;border:2px solid #3fd2b2}
#hyc .m.t .n{color:#7fffe0}
#hyc .m .n .tb{font-style:normal;font-size:11px;font-weight:900;margin-left:5px;padding:1px 7px;border-radius:9px;background:#3fd2b2;color:#08362c}
#hyc .pc.tc i{border-color:#3fd2b2;background:#d9fff3;display:grid;place-items:center;font-size:22px;font-style:normal}
#hyc .pc.tc small{color:#7fffe0}
#hyc .pro .hd2{width:100%;height:46px;margin:0 0 10px;border-radius:14px;border:1.5px solid rgba(255,229,138,.5);background:rgba(255,255,255,.06);color:#fff3c4;font:900 15px inherit}
#hycBtn .lk,#hycFab .lk,#hycChip .lk{position:absolute;left:-6px;bottom:-6px;font-size:15px;line-height:1;filter:drop-shadow(0 1px 1px rgba(0,0,0,.5))}
#hycChip .lk{position:static;margin-left:2px}
/* (v754 P4-F) 🎒 학원 친구들 / 👫 둘이 방 탭 (사용자 시안 P4-M2) */
#hyc .tabs{display:flex;gap:6px;margin:0 12px 6px}
#hyc .tabs button{flex:1;min-height:46px;border-radius:16px;border:2px solid rgba(255,229,138,.35);background:rgba(255,255,255,.06);color:#e8e0ff;font:900 15.5px inherit;display:flex;align-items:center;justify-content:center;gap:6px;position:relative}
#hyc .tabs button.on{background:linear-gradient(180deg,#ffd970,#f2a93a);color:#3a2300;border-color:#ffe58a;box-shadow:0 3px 0 #b8741f}
#hyc .tabs button.pr{flex:none;width:52px}
#hyc .tabs .bd{min-width:20px;height:20px;border-radius:10px;background:#ff3b5c;color:#fff;font:900 12px/20px "Pretendard",sans-serif;padding:0 5px}
#hyc .tabs .bd[hidden]{display:none}
#hyc .tabs .lb{flex:1;justify-content:flex-start;padding:0 12px;border:none;background:linear-gradient(180deg,#ffd970,#f2a93a);color:#3a2300;box-shadow:0 3px 0 #b8741f}
#hyc .tabs small{font-size:11.5px;font-weight:800;opacity:.85}
/* (v757) 소식 줄 · 친구 누름 · 정해진 말 뜻 */
#hyc .sy{align-self:center;max-width:94%;text-align:center;font-size:13px;font-weight:800;color:#bfe9ff;background:rgba(90,184,255,.14);border-radius:12px;padding:5px 11px;line-height:1.35}
#hyc .sy b{color:#ffd970}
#hyc .pzW{display:flex;flex-wrap:wrap;align-items:center;gap:4px 8px;margin-top:6px;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.25)}
#hyc .pzW b{font-size:14.5px;font-weight:900;color:#fff}#hyc .pzW b small{font-size:11.5px;color:#a99ed0}
#hyc .pzW span{font-size:13px;font-weight:800;color:#c9f5d9;flex:1;min-width:90px}
#hyc .pzW div{display:flex;gap:6px;width:100%}#hyc .pzW div:empty{display:none}
#hyc .pzW button{flex:1;min-height:44px;border-radius:12px;border:1.5px solid rgba(255,229,138,.5);background:rgba(255,255,255,.08);color:#fff3c4;font:900 14px inherit;padding:0 8px}
#hyc .pzW button.g{background:linear-gradient(180deg,#8fe6b4,#3fbf7d);border-color:#d9ffe9;color:#083a20}
#hyc .qk button small{margin-left:6px;font-size:11.5px;font-weight:700;color:#b9aee0}
#hyc .tabs .on2{display:none}
/* (v757) 🏝 My Town = 위쪽에 뜨는 작은 창 — 아래 조이스틱·점프가 비어 있어 걸으며 말함 · 글자판이 올라와도 안 가림 */
#hyc.tw{inset:auto;left:0;right:0;top:0;height:0}
#hyc.tw .dim{display:none}
#hyc.tw .box{left:calc(8px + env(safe-area-inset-left,0px));right:calc(8px + env(safe-area-inset-right,0px));width:auto;bottom:auto;top:calc(8px + env(safe-area-inset-top,0px));height:min(400px,52vh);padding:0;border:2px solid #b8902e;border-radius:22px;overflow:hidden;background:linear-gradient(180deg,rgba(36,27,86,.93),rgba(17,13,44,.88));box-shadow:0 8px 24px rgba(10,5,30,.45)}
#hyc.tw .hd{padding:7px 8px 5px 10px;gap:8px}
#hyc.tw .hd i{width:32px;height:32px;border-width:2px}
#hyc.tw .hd h2{font-size:18px;display:flex;align-items:baseline;gap:8px}#hyc.tw .hd h2 small{display:inline;min-width:0}
#hyc.tw .x{width:44px;height:44px;font-size:18px}
#hyc.tw .tabs{margin:0 8px 5px}#hyc.tw .tabs button{min-height:44px;font-size:14.5px;border-radius:14px}
#hyc.tw .tabs .on2{display:flex;width:auto;padding:0 10px}#hyc.tw .tabs .on2 b{color:#7fe3a0;font-size:14.5px}
#hyc.tw .pz{display:none;margin:0 8px 5px}#hyc.tw.pzo .pz{display:block}
#hyc.tw .list{padding:2px 10px 6px;gap:7px}
#hyc.tw .m i{width:30px;height:30px}#hyc.tw .m .bb{font-size:15px;padding:6px 11px}#hyc.tw .m .bb.stk{font-size:42px;padding:0 4px}
#hyc.tw .qk{padding:4px 8px 0}#hyc.tw .em{padding:4px 8px 0;max-height:104px}
#hyc.tw .in{padding:6px 8px 8px}#hyc.tw .in .eb{width:44px;height:44px}#hyc.tw .in input,#hyc.tw .in .go{height:44px}
#hyc.tw .cnt{display:none}
#hyc.tw .pro{position:absolute}#hyc.tw.pro .box{height:auto;min-height:min(470px,86vh)}
#hyc.kd .in,#hyc.kd .tabs [data-tab],#hyc.kd .tabs [data-c=pro],#hyc.kd .cnt{display:none}
#hyc.kd .em{display:flex}#hyc.kd .em button{width:54px;height:54px;font-size:32px}#hyc.kd .em{padding-bottom:8px;max-height:132px}
@media (min-width:700px) and (min-height:600px){#hyc.tw .box{right:auto;width:400px;height:min(540px,54vh)}}
@media (max-height:520px){#hyc.tw .box{left:calc(158px + env(safe-area-inset-left,0px));right:auto;width:min(390px,calc(100vw - 300px));height:calc(100vh - 16px - env(safe-area-inset-bottom,0px))}#hyc.tw .tabs button{min-height:38px}#hyc.tw .hd{padding:4px 8px 3px 10px}}
body.hycOn #vcFeed{display:none}
#hycFab.tw{left:auto;right:calc(env(safe-area-inset-right,0px) + 12px);bottom:calc(env(safe-area-inset-bottom,0px) + 128px);width:54px;height:54px;border:3px solid #3b2433;background:#fffdf7;box-shadow:0 3px 0 #3b2433}`;
function css(){ if($("hycCss")) return; const st=document.createElement("style"); st.id="hycCss"; st.textContent=CSS; document.head.appendChild(st); }
/* 정해진 말 한 벌 — 같은 말은 한 번만 (마을 = 마을 말 먼저) */
function quick(){ const A=QUICK.map(q=>[q,""]), B=QTOWN.filter(q=>TOWN || !q[2]), U={}; return (TOWN ? B.concat(A) : A.concat(B)).filter(q=>{ const k=q[0].replace(/[^a-z가-힣]/gi,"").toLowerCase()||q[0]; if(U[k]) return false; U[k]=1; return true; }); }
function build(){ let d=$("hyc"); if(d) return d; css();
  d=document.createElement("div"); d.id="hyc"; if(TOWN) d.className="tw"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","학원 친구들 채팅");
  d.innerHTML='<div class="dim"></div><div class="box"><div class="hd"><i id="hycMe"></i><h2>💬 채팅<small id="hycSub"></small></h2><button class="x" data-c="x" aria-label="닫기">✕</button></div>'
    +'<div class="tabs" id="hycTabs"><button type="button" data-tab="a" class="on">🎒 학원 친구들</button><button type="button" data-tab="d" hidden>👫 둘이 방<b class="bd" hidden>0</b></button><button type="button" class="pr on2" data-c="pz" aria-label="접속한 친구">🟢<b id="hycPn"></b></button><button type="button" class="pr" data-c="pro" aria-label="채팅 약속">📜</button></div>'
    +'<div class="pz" id="hycOn"></div>'
    +'<div class="ngt">🌙 밤 10시 ~ 아침 7시는 채팅이 쉬어요 · 읽기만 돼요</div>'
    +'<div class="mut" id="hycMu"></div>'
    +'<div class="lkc" id="hycLk"></div>'
    +'<div class="list" id="hycList" aria-live="polite"></div>'
    +'<div class="qk">'+quick().map(q=>'<button data-q="'+esc(q[0])+'">'+esc(q[0])+(q[1]?'<small>'+esc(q[1])+'</small>':'')+'</button>').join("")+'</div>'
    +'<div class="em">'+EMO.map(e=>'<button data-e="'+e+'">'+e+'</button>').join("")+'</div>'
    +'<div class="in"><button class="eb" data-c="emo" aria-label="스티커">🌟</button><input id="hycTx" maxlength="'+MAX+'" placeholder="친구들에게 말해요…" autocomplete="off" enterkeyhint="send"><button class="go" data-c="go">보내기</button></div><div class="cnt" id="hycCnt"></div>'
    +'<div id="hycNote"></div></div>'
    +'<div class="pro"><div class="cd"><div class="bg">💬</div><h3>채팅 약속</h3><p>우리 학원 초등·중등 친구들과 이야기해요</p><ol>'
    +'<li><span>💖</span>친구 마음을 아프게 하는 말은 안 해요</li><li><span>🙅</span>전화번호 · 주소 · 사진은 안 보내요</li><li><span>🚩</span>이상한 말은 꾹 눌러 선생님께 알려요</li></ol>'
    +'<div class="sf">🛡 학원 선생님들이 채팅을 안전하게 지켜 줘요</div><button class="hd2" data-c="unhide" hidden></button><button class="ok" data-c="ok">약속할게요!</button></div></div>';
  document.body.appendChild(d);
  const tx=d.querySelector("#hycTx"), go=d.querySelector('[data-c=go]');
  const upd=()=>{ const n=tx.value.length; $("hycCnt").textContent=n ? n+"/"+MAX : ""; };
  tx.addEventListener("input", upd); tx.addEventListener("keydown", e=>{ if(e.key==="Enter" && !e.isComposing){ e.preventDefault(); go.click(); } });
  let lp=null;
  d.addEventListener("click", async e=>{ const t=e.target; const c=t.closest("[data-c]"), q=t.closest("[data-q]"), em=t.closest("[data-e]"), pb=t.closest("[data-p]");
    if(t.classList.contains("dim")){ close(); return; }
    if(c){ const k=c.dataset.c; if(k==="x"){ close(); return; } if(k==="pro"){ proPaint(); d.classList.add("pro"); return; } if(k==="ok"){ jset("hyeng_chat_ok", 1); d.classList.remove("pro"); tone(1046,.12); setTimeout(()=>{ try{ tx.focus(); }catch(e){} }, 50); return; }
      if(k==="emo"){ d.classList.toggle("emo"); return; } if(k==="pz"){ d.classList.toggle("pzo"); return; }   /* (v757) 마을 작은 창 = 접속한 친구 줄은 눌러서 폄 */
      if(k==="dm"){ const u=c.dataset.u; S.who=null; kit().then(K=>K.friends2()).then(L=>{ const x=(L||[]).find(y=>y.u===u); if(x) return kit().then(K=>K.openDM(u)); toast("🏝 My Town 에서 친구를 맺으면 둘이 말할 수 있어요"); }).catch(()=>toast("📡 인터넷이 잠깐 안 돼요")); return; }
      if(k==="go2"){ close(); const b=document.querySelector('#selRule [data-v="town"]'); if(b) b.click(); return; }
      if(k==="go"){ const v=tx.value; if(!v.trim()) return; if(await send(v)){ tx.value=""; upd(); } return; } }
    const tb=t.closest("[data-tab]"); if(tb){ tab(tb.dataset.tab); return; }
    if(c && c.dataset.c==="unhide"){ jset("hyeng_chat_hide", {}); proPaint(); draw(); toast("🙈 숨긴 친구 말이 다시 보여요"); return; }
    if(q){ S.kd ? sendK(q.dataset.q) : send(q.dataset.q); return; } if(em){ if(await (S.kd ? sendK(em.dataset.e) : send(em.dataset.e)) && !S.kd) d.classList.remove("emo"); return; }   /* (v754 P4-E) 스티커 = 누르면 바로 보냄 */
    if(pb){ const id=S.pend; S.pend=null; const k=pb.dataset.p; if(k==="rep" && id) report(id); if(k==="hide" && id && S.msgs[id]){ const H=hidden(); H[S.msgs[id].u]=1; jset("hyeng_chat_hide", H); toast("🙈 이 친구 말은 안 보여요 · 📜 약속에서 다시 볼 수 있어요"); } draw(); count(); return; }
    const tcb=t.closest("[data-tc]"); if(tcb){ const x=(S.tt||{})[tcb.dataset.tc]||{}; toast("🧑‍🏫 "+esc(String(x.n||""))+" 선생님이 채팅방에 있어요"); return; }
    const oc=t.closest("[data-on]"); if(oc){ S.who=S.who===oc.dataset.on ? null : oc.dataset.on; paintOn(); return; }
    const mm=t.closest(".m[data-id]"); if(mm && !mm.classList.contains("me") && !mm.classList.contains("t")){ S.pend=S.pend===mm.dataset.id ? null : mm.dataset.id; draw(); return; }
    if(S.pend){ S.pend=null; draw(); } });
  /* 꾹 누르기(0.5초)도 같은 메뉴 */
  d.addEventListener("pointerdown", e=>{ const mm=e.target.closest(".m[data-id]"); if(!mm || mm.classList.contains("me") || mm.classList.contains("t") || !acct()) return; clearTimeout(lp); lp=setTimeout(()=>{ S.pend=mm.dataset.id; draw(); }, 500); });
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>d.addEventListener(ev, ()=>clearTimeout(lp)));
  document.addEventListener("keydown", e=>{ if(e.key==="Escape" && S.open) close(); });
  return d; }
function hm(at){ return new Date((+at||0)+9*3600e3).toISOString().slice(11,16); }
function draw(stick){ if(!S.open) return; const d=$("hyc"); if(!d) return; const a=me(); if(!a) return; const L=$("hycList"), H=hidden();
  const nearBottom=stick || L.scrollHeight-L.scrollTop-L.clientHeight<80;
  const ids=Object.keys(S.msgs).sort().filter(k=>!H[(S.msgs[k]||{}).u]).slice(-80);
  let h=""; ids.forEach(k=>{ const v=S.msgs[k], mine=v.u===a.uid, tc=isT(v), stk=HY_STK.indexOf(v.m)>=0;
    const st=(o=>o?'<em style="color:'+ON_ST[o.s][2]+'">'+ON_ST[o.s][0]+' '+ON_ST[o.s][1]+'</em>':'')(mine||tc?null:onOf(v.u));
    if(!tc && SYS.test(v.m)){ h+='<div class="sy"><b>'+esc(nmv(v))+'</b> '+esc(v.m)+'</div>'; return; }   /* (v757) 🎣 큰 물고기 소식 */
    h+='<div class="m'+(mine?' me':'')+(tc?' t':'')+(S.fail[k]?' fail':'')+(S.pend===k?' sel':'')+'" data-id="'+esc(k)+'"><i style="'+(tc?'':picSt(v))+'">'+(tc?'🧑‍🏫':picIn(v))+'</i><div class="bx"><span class="n">'+(tc?'✓ ':'')+esc(nmv(v))+(tc?'<em class="tb">선생님</em>':'')+(v.tn&&!tc?'<small>'+esc(String(v.tn).slice(0,12))+'</small>':'')+st+'</span><span class="bb'+(stk?' stk':'')+'">'+esc(v.m)+'</span></div><span class="tm">'+hm(v.at)+'</span></div>';
    if(S.pend===k) h+='<div class="pop"><button data-p="rep">🚩 선생님께 알리기</button><button data-p="hide">🙈 이 친구 말 숨기기</button><button data-p="x">닫기</button></div>'; });
  L.innerHTML=h || '<div class="emp">아직 오늘은 아무도 말하지 않았어요<br>먼저 인사해 봐요! 👋</div>';
  if(nearBottom) L.scrollTop=L.scrollHeight;
  if(ids.length) setSeen(ids[ids.length-1]); }
/* (v754 P4-F) 👫 둘이 방 탭 — 로그인 아이(유치부 빼고)만 · 새 길이 401(규칙 전)이면 조용히 숨김 · 화면은 chat-kit.js */
function tabPaint(k){ const T=$("hycTabs"); if(!T) return; const dm=T.querySelector('[data-tab=d]'), show=!!acct() && !S.dmOff && !kinder(); if(dm) dm.hidden=!show; S.tab=show ? k : "a";
  T.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("on", b.dataset.tab===(show ? k : "a")));
  const e=dm && dm.querySelector(".bd"); if(e){ e.hidden=!S.dun; e.textContent=S.dun>9 ? "9+" : String(S.dun||0); } }
function tab(k){ if(k==="d" && (!acct() || S.dmOff)) k="a"; tabPaint(k); const d=$("hyc"); if(d) d.classList.remove("emo");
  if(k==="d") return kit().then(K=>K.tab("d")).catch(()=>{ tabPaint("a"); toast("📡 인터넷이 잠깐 안 돼요"); });
  if(window.HYCHATKIT) HYCHATKIT.tab("a"); draw(true); }
/* 👫 안 읽은 둘이 방 — /kchat/dl/<나> = {pair:{at,n}} · 60초에 한 번 (창을 열 때는 바로) */
async function dmPeek(force){ const a=acct(); if(!a || S.dmOff || kinder() || document.hidden) return; const now=Date.now(); if(!force && now-(S.dlAt||0)<60000) return; S.dlAt=now;
  const r=await fb("/kchat/dl/"+a.uid, "GET"); if(!r.ok){ if(r.err==="deny"){ S.dmOff=true; tabPaint("a"); } return; }
  S.dl=r.v && typeof r.v==="object" ? r.v : {}; const seen=jget("hyeng_dm_seen", {});
  S.dun=Object.keys(S.dl).filter(p=>{ const x=S.dl[p]; return x && +x.at>(+seen[p]||0) && now-(+x.at)<7*864e5; }).length; badge(); tabPaint(S.tab||"a"); }
/* (v754) 📜 약속 카드 — 🙈 숨긴 친구 n명 · 다시 보기 */
function proPaint(){ const b=document.querySelector('#hyc [data-c=unhide]'); if(!b) return; const n=Object.keys(hidden()).length; b.hidden=!n; b.textContent="🙈 숨긴 친구 "+n+"명 · 다시 보기"; }
function paint(){ const d=$("hyc"); if(!d) return; const a=me(); if(!a) return; const T=!acct(), x=T ? {} : (teamNow(a.t)||{}), n=!T && night();
  const mv={p:myPic(), f:myF()}; $("hycMe").setAttribute("style", T ? "" : picSt(mv)); $("hycMe").innerHTML=T ? "🧑‍🏫" : picIn(mv); $("hycSub").textContent=T ? nmv({u:a.uid, n:a.n})+" · ✓선생님" : nm(a.n)+(x.n?" · "+x.n:"");
  const L=T ? null : locked(), mu=T ? 0 : muted();
  d.classList.toggle("ngt", n && !L); d.classList.toggle("lk", !!L); d.classList.toggle("mu", !!mu && !L);
  const lk=$("hycLk"); if(lk) lk.innerHTML=L ? '<b>🔒</b><h3>지금은 수업 시간이에요</h3><p>수업이 끝나면 다시 이야기해요</p>'+(L.tn||L.until ? '<small>'+esc(L.tn)+(L.until ? (L.tn?' · ':'')+hmK(L.until)+'에 열려요' : '')+'</small>' : '') : '';
  const mt=$("hycMu"); if(mt) mt.textContent=mu ? "🔇 선생님이 채팅을 잠깐 쉬게 했어요 · "+hmK(mu)+" 까지" : "";
  const off=n || !!L || !!mu || (T && !!S.tOff); d.querySelector("#hycTx").disabled=off; d.querySelector('[data-c=go]').disabled=off; d.querySelector('[data-c=emo]').disabled=off;
  d.querySelectorAll(".qk button").forEach(b=>{ b.disabled=off; }); }
function open(o){ const tOpen=!!(o && o.t && tch()), kd=!!TOWN && !tOpen && !can() && !!acct() && kinder() && canRead();   /* (v757) 🐣 유치부 = My Town 에서만 · 스티커·정해진 말 */
  if(!can() && !tOpen && !kd){ const a=acct(); say1(a ? "💬 채팅은 초등·중등 친구들이 해요" : "🔑 로그인하면 친구들과 채팅해요"); return false; } S.kd=kd; S.who=null;
  if(tOpen!==!!S.tOpen){ stopListen(); S.msgs={}; S.ready=false; } S.tOpen=tOpen || (!acct() && !!tch());
  const d=build(); S.open=true; document.body.classList.add("hycOn"); newDay(); d.classList.add("on"); d.classList.toggle("kd", kd); d.classList.toggle("emo", kd); d.classList.remove("pzo"); d.classList.toggle("pro", !kd && !!acct() && !jget("hyeng_chat_ok", 0)); paint(); draw(true); need(); count();
  Promise.all([cfg(), muGet(true)]).then(()=>{ paint(); badge(); }); tabPaint("a"); dmPeek(true);
  paintOn(); onPut(); Promise.all([onGet(), tchGet()]).then(()=>{ paintOn(); draw(); }); clearInterval(S.ot); S.ot=setInterval(()=>{ if(!S.open || document.hidden) return; onGet().then(()=>{ paintOn(); draw(); }); cfg().then(()=>paint()); }, 30000);   /* (v754) 15초 → 30초 */
  try{ if(window.Pop && Pop.close) Pop.close(); }catch(e){} tone(660,.06); tipOff(); place(); try{ if(window.HYCHATKIT && HYCHATKIT.opened) HYCHATKIT.opened(); }catch(e){} return true; }
/* 창이 없을 때 하는 짧은 말 — 마을은 마을 알림 글 (게임은 hyToast) */
function say1(t){ if(TOWN && typeof window.HY_SAY1==="function") return window.HY_SAY1(t); toast(t); }
function close(){ const d=$("hyc"); if(d) d.classList.remove("on","emo","kd","pzo"); S.kd=false; document.body.classList.remove("hycOn"); if(S.tOpen && acct()){ S.tOpen=false; stopListen(); S.msgs={}; S.ready=false; } try{ if(window.HYCHATKIT) HYCHATKIT.closed(); }catch(e){} tabPaint("a"); S.open=false; clearInterval(S.ot); S.ot=0; setTimeout(place, 0); S.pend=null; need(); count(); }

/* ── (v751) 💬 첫 화면 밖에서도 — 사용자: 「채팅이 나가야만 보이면 너무 메인 화면만 보는 거 아닐까?」 · 「달리기랑 데일리30 하는 중엔 못 하게 · 데일리30 스테이지 선택 창에서 나오면 좋겠는데 위치가 거기만 다른 곳」
   (12-07 「결과 창은 두 개 다 치워야겠다」 → 달리기 결과엔 없음) 쉬는 화면(무엇을 할까요? · 랭킹) = 왼쪽 아래 떠 있는 💬(#hycFab · My Town 「말하기」와 같은 쪽) · Daily 30 지도(스테이지 고르기) = 위 칩 줄 오른쪽 「💬 채팅」(#hycChip)
   없음 = 첫 화면(캡슐 💬) · 달리기 결과 · 달리는 중 · 멈춤 · Daily 30 문제 푸는 중 · 수업 게임 · 2인 대결 · 창·시트가 덮을 때 · My Town(자기 단추)
   새 말 = 4초 미리보기(#hycTip · 누를 수 없음 — 밑의 단추를 가리지 않게) · 빨간 수는 숨어 있는 동안 안 읽고 나오면 바로 다시 셈 */
function spot(){ if(TOWN){ if(S.open || !(can() || (acct() && kinder() && canRead()))) return ""; let P=""; try{ P=window.HY_TOWN_SPOT ? window.HY_TOWN_SPOT() : ""; }catch(e){} return P ? "twn" : ""; }   /* (v757) 집·마당·친구 집에서도 💬 (섬은 자기 단추) */
  if(!can()) return ""; const on=id=>{ const e=$(id); return !!(e && e.classList.contains("on")); };
  if(on("scStart") || on("scRaid") || on("scVs") || on("scVsOver") || on("scPause") || S.open) return "";
  try{ if(typeof G!=="undefined" && G.running) return ""; }catch(e){}
  if(document.querySelector(".sheet.on, .modal.on, #acctUI.on, #acIdle")) return "";
  if(on("scStudy")){ const L=$("stLesson"), C=$("sbChips"); return (!L || L.style.display==="none") && C && C.offsetParent ? "chip" : ""; }
  return (on("scSetup") || on("scRank")) ? "fab" : ""; }
function place(){ const k=spot(); let f=$("hycFab"), c=$("hycChip");
  if(k!=="fab" && k!=="twn" && f) f.remove(); if(k!=="chip" && c) c.remove(); if(!k){ tipOff(); S.sp=""; return; } css();
  if(k==="fab" || k==="twn"){ if(!f){ f=document.createElement("button"); f.id="hycFab"; f.type="button"; if(TOWN) f.className="tw"; f.setAttribute("aria-label","말하기"); f.innerHTML='<span>💬</span><b class="bd" hidden>0</b>'; f.addEventListener("click", e=>{ e.stopPropagation(); open(); }); document.body.appendChild(f); }
  }
  if(k==="chip"){ const C=$("sbChips"); if(!c || c.parentNode!==C){ if(c) c.remove(); c=document.createElement("button"); c.id="hycChip"; c.type="button"; c.className="sbChip"; c.innerHTML='💬 채팅<b class="bd" hidden>0</b>'; c.addEventListener("click", e=>{ e.stopPropagation(); open(); }); C.appendChild(c); } }
  const was=S.sp; S.sp=k; if(!was) peek(); badge(); }
function tipOff(){ const t=$("hycTip"); if(t) t.classList.remove("on"); }
function tip(v){ const k=S.sp==="twn" ? "fab" : S.sp, b=k==="fab" ? $("hycFab") : k==="chip" ? $("hycChip") : null; if(!b || !v) return; css(); let t=$("hycTip"); if(!t){ t=document.createElement("div"); t.id="hycTip"; t.setAttribute("aria-live","polite"); document.body.appendChild(t); }
  const o=onOf(v.u), s=o ? ON_ST[o.s] : null; t.innerHTML='<i style="'+picSt(v)+'">'+picIn(v)+'</i><div><b>'+esc(nm(v.n))+(s ? ' · '+s[0]+' '+s[1] : '')+'</b><span>'+esc(v.m)+'</span></div>';
  const r=b.getBoundingClientRect(); t.className=k==='fab' ? 'tF' : 'tC'; t.style.left=t.style.right=t.style.top=t.style.bottom="";
  if(k==="fab"){ t.style.left=Math.max(12, r.left)+"px"; t.style.bottom=(innerHeight-r.top+10)+"px"; } else { t.style.right=Math.max(12, innerWidth-r.right)+"px"; t.style.top=(r.bottom+8)+"px"; }
  requestAnimationFrame(()=>t.classList.add("on")); clearTimeout(S.tt); S.tt=setTimeout(tipOff, 4000); tone(990,.05); }
/* 새 말 미리보기 — 안 읽은 것 중 가장 새것 · 5분 안 · 한 번만 (켤 때 이미 있던 말은 안 띄움) */
function preview(){ if(!S.sp || locked()) return; const a=acct(); if(!a) return; const H=hidden(), k=seen(), now=Date.now();
  const ids=Object.keys(S.msgs).sort().filter(id=>id>k && S.msgs[id] && S.msgs[id].u!==a.uid && !H[S.msgs[id].u]); const last=ids[ids.length-1];
  if(S.pv===undefined){ S.pv=last||""; return; } if(!last || last<=S.pv) return; S.pv=last; const v=S.msgs[last]; if(now-(+v.at||0)<5*60000) tip(v); }

/* ── 첫 화면 왼쪽 위 캡슐 단추 (acct.js Chip 이 부름) ── */
function mount(w){ let b=$("hycBtn"); if(!w || !can()){ if(b) b.remove(); const a=w && acct(); if(a && a.t && !teamNow(a.t) && !S.tg){ S.tg=1; teamGet(a.t).then(()=>{ S.tg=0; if(can() && w.isConnected) mount(w); }); } return; } css();
  if(!b){ b=document.createElement("button"); b.id="hycBtn"; b.type="button"; b.innerHTML='<span>💬</span><b class="bd" hidden>0</b>'; b.addEventListener("click", e=>{ e.stopPropagation(); open(); }); }
  if(b.parentNode!==w) w.appendChild(b); badge(); }
/* (v754 P4-H) 안 읽은 수 알림 — My Town 💬 말하기 단추 등 (큰 방 + 👫 둘이 방) */
function onBadge(fn){ if(typeof fn==="function" && S.B.indexOf(fn)<0){ S.B.push(fn); try{ fn(S.un+(S.dun||0)); }catch(e){} } }
function badge(){ const lk=!!locked(), n=lk ? 0 : S.un+(S.dun||0); S.B.forEach(f=>{ try{ f(n); }catch(e){} });
  ["hycFab","hycChip","hycBtn"].forEach(id=>{ const x=$(id); if(!x) return; let l=x.querySelector(".lk"); if(lk && !l){ l=document.createElement("b"); l.className="lk"; l.textContent="🔒"; x.appendChild(l); } else if(!lk && l) l.remove(); });   /* (v754 P4-C) 수업 중 🔒 */
  ["hycFab","hycChip"].forEach(id=>{ const x=$(id), e=x && x.querySelector(".bd"); if(e){ e.hidden=!n; e.textContent=n>9 ? "9+" : String(n); } }); const b=$("hycBtn"); if(!b) return; const el=b.querySelector(".bd"); el.hidden=!n; el.textContent=n>9 ? "9+" : String(n); b.classList.toggle("ngt", night());
  b.setAttribute("aria-label", "학원 친구들 채팅"+(n?" · 안 읽은 말 "+n+"개":"")+(lk?" · 수업 중에는 쉬어요":night()?" · 밤에는 쉬어요":"")); }

/* 마을(My Town) — 마을에 있는 동안 듣고 새 글마다 cb(v, id) (말풍선 · 아래 띠) */
function watch(cb){ if(typeof cb!=="function" || S.W.indexOf(cb)>=0) return; S.W.push(cb); need(); }
function unwatch(cb){ S.W=S.W.filter(f=>f!==cb); need(); }

/* 켤 때: 반 정보 받아 두기(유치부인지) → 단추 · 30초마다 안 읽은 수 */
/* (v754 P4-J) 채팅 전용 선생님 기기 — 출입증(7일)이 2일 안 남으면 기기 비밀(ds)로 다시 (Code.gs chatRenew) · 꺼졌으면 그대로(창이 안 열림) */
async function tRenew(){ const T=jget("hyeng_tchat", null); if(!T || !T.co || !T.ds || !T.uid || (T.exp||0)-Date.now()>2*864e5 || typeof Online==="undefined" || !Online.submit) return;
  try{ const r=await Online.submit({type:"chatRenew", uid:T.uid, dev:T.dk, ds:T.ds}); if(r && r.ok){ jset("hyeng_tchat", Object.assign({}, T, {tok:r.tok, exp:r.exp, n:r.n||T.n})); } else if(r && r.err==="gone"){ try{ localStorage.removeItem("hyeng_tchat"); }catch(e){} } }catch(e){} }
async function boot(){ await tRenew(); const a=acct(); await padCfg(); if(a && a.t) await teamGet(a.t); try{ const w=$("topPl"); if(w) mount(w); }catch(e){} if(a) await cfg(); peek(); dmPeek(true); badge();
  clearInterval(S.ut); S.ut=setInterval(()=>{ try{ const w=$("topPl"); if(w) mount(w); }catch(e){} if(acct() && !document.hidden) cfg().then(()=>{ count(); }); peek(); dmPeek(); badge(); }, 30000);   /* (v754) 잠금 = 60초 저장 */
  clearInterval(S.plt); S.plt=setInterval(()=>{ if(!document.hidden) place(); }, 1000); place();
  onPut(true); clearInterval(S.wt); S.wt=setInterval(()=>{ onPut(); townTag(); }, 15000);
  clearInterval(S.pct); S.pct=setInterval(()=>{ if(isPad()) padCfg().then(()=>{ try{ const w=$("topPl"); if(w) mount(w); }catch(e){} }); }, 5*60000); }
document.addEventListener("visibilitychange", ()=>{ if(!document.hidden){ peek(); onPut(true); } else onGone(); });
window.addEventListener("pagehide", onGone);
document.addEventListener("click", e=>{ if(e.target && e.target.closest && e.target.closest("#btnGo, #btnBack")) setTimeout(()=>{ onPut(); townTag(); }, 400); }, true);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", ()=>setTimeout(boot, 900)); else setTimeout(boot, 900);
/* (v754 P4-E) 🐣 유치부(·게스트 아닌 로그인 아이) 보내기 = 스티커 · 정해진 말만 → 큰 방 /kchat/a (마을 💬 말하기 판) */
const QUICK_K=()=>QUICK.concat(QTOWN.map(x=>x[0]));
/* (v757) 🎣 마을 소식(큰 물고기 · 대회 1등) — isle-play.js 가 정한 한 줄만 · 밤·수업 중·쉬는 중이면 조용히 안 보냄 */
async function sys(m){ m=String(m||"").slice(0,MAX); if(!acct() || !SYS.test(m) || kinder() || night() || locked() || muted() || Date.now()-S.last<GAP) return false; return send(m, {k:1, sys:1}); }
async function sendK(m){ m=String(m||"").trim(); if(!acct() || (HY_STK.indexOf(m)<0 && QUICK_K().indexOf(m)<0)) return false; return send(m, {k:1}); }
/* (v754 P4-B) 👫 둘이 방 · 📮 편지 화면 = chat-kit.js — 처음 쓸 때 한 번만 받음 */
function kit(){ if(window.HYCHATKIT) return Promise.resolve(window.HYCHATKIT); if(S.kitP) return S.kitP;
  S.kitP=new Promise((ok, no)=>{ const s=document.createElement("script"); s.src=BASE+"chat-kit.js"; s.onload=()=>window.HYCHATKIT ? ok(window.HYCHATKIT) : no(new Error("kit")); s.onerror=()=>{ S.kitP=null; no(new Error("kit")); }; document.head.appendChild(s); });
  return S.kitP; }
window.HYCHAT={sys, quick, SYS, picOk, picSt, picIn, myPic, setPic, myF, PIC_B, PIC_S, PIC_P, PIC_SK, PIC_HC, PIC_TP, can, kinder, open, close, isOpen:()=>S.open, spot, place, preview, peek, send, watch, unwatch, mount, badge, clean, night, boot, teamGet, S, _apply:apply, ON, onPut, onGet, friends, stNow, townTag, padCfg,
  HY_STK, cfg, locked, muted, muGet, canRead, canSend, onBadge, kit, sendK, report, me, tch, fb, acct, nm, nmv, hidden, esc, face, myFace, myCode, toast, tone, hmK, FBU, BASE, tchGet, tab, dmPeek,
  openDM:x=>kit().then(K=>K.openDM(x)), friends2:f=>kit().then(K=>K.friends2(f)), mailSend:(u, m, st, c)=>kit().then(K=>K.mailSend(u, m, st, c)), mailGet:()=>kit().then(K=>K.mailGet())};
})();
