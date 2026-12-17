/* (v754 P4-F · P4-G) 💬 채팅 덧붙이 — 👫 친구 둘이 방 · 📮 편지(자유 쓰기) 서버 길
   chat.js(HYCHAT.kit()) 가 처음 쓸 때 한 번만 받음 · 게임 첫 화면과 My Town(house.html) 둘 다
   사용자: 「(둘이 방) My Town 친구끼리」 · 「7일 지나면 사라져요」 — 약속 = tools/plan753/helpers/P4/api_contract.json · 규칙 = server/firebase-rules.json /kchat
   👫 둘이 방: My Town 친구(/hy/life/fr/<내 집 코드> — 서로 수락한 친구) 중 계정 있는 아이(/kchat/cu/<집 코드> = uid)
     pair = 'k_작은~k_큰' · 둘 다 /kchat/dk/<pair>/<나>=true 여야 글 · /kchat/d/<pair>/<id> {u,n,f,m≤60,at,b} · 걸린 말 원래 글 /kchat/dr · 받는 아이 알림 /kchat/dl/<받는uid>/<pair> {at,n}
     방이 열려 있는 동안만 듣기(실시간 · 안 되면 5초마다 새 글만) · 7일 지난 글은 안 보임(서버 chatArc 가 지움)
   📮 편지: /kchat/m/<받는uid>/<id> {u,n,c,f,m≤100,st,at,b} · 걸린 말 /kchat/mr · 받은 아이만 읽고 지움 · 하루 3통 · 같은 친구 1통(town-fac.js 가 셈)
   선생님(t_)은 둘이 방·편지에 안 씀 — 관리 💬 에서 읽기만(Code.gs chatGet kind d · m) */
(function(){
"use strict";
const H=window.HYCHAT; if(!H || window.HYCHATKIT) return;
const $=id=>document.getElementById(id), esc=H.esc;
const jget=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||"null"); return v==null?d:v; }catch(e){ return d; } };
const jset=(k,v)=>{ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const DAY7=7*864e5, Q="orderBy=%22%24key%22&limitToLast=", QS=k=>"orderBy=%22%24key%22&startAt="+encodeURIComponent(JSON.stringify(String(k)));
const pairOf=(a,b)=>[a,b].sort().join("~");
const other=(pair, me)=>String(pair).split("~").filter(x=>x!==me)[0]||"";
const K={fr:null, frAt:0, cu:null, cuAt:0, room:null, msgs:{}, es:null, pt:0, ok:null, list:[], pend:null, off:false};

/* 공개 길(/hy …) 읽기 — 게임 = FB(같은 연결) · My Town = house 가 준 HY_PUBGET · 그 밖 = 바로 */
async function pub(p){ try{ if(window.HY_PUBGET) return await window.HY_PUBGET(p); if(typeof FB!=="undefined" && FB.get){ await FB.ready(); return await FB.get(p); }
  const r=await fetch(H.FBU+p+".json", {cache:"no-store"}); return r.ok ? await r.json() : null; }catch(e){ return null; } }
/* 내 집 코드 주인 = 나 (/kchat/cu/<코드> · 처음 쓴 아이만) — 기기마다 한 번 */
async function regCode(){ const a=H.acct(), c=H.myCode(); if(!a || !/^[A-Z2-9]{5}$/.test(c)) return false; const f=jget("hyeng_chat_cu", ""); if(f===c+":"+a.uid) return true;
  const r=await H.fb("/kchat/cu/"+c, "PUT", a.uid, "print=silent"); if(r.ok){ jset("hyeng_chat_cu", c+":"+a.uid); return true; } return false; }   /* 401 = 이미 다른 아이 코드(옛 기기에서 옮긴 집) 또는 규칙 전 */
/* 👫 친구 중 계정 있는 아이 [{code, u, n, f, on, pair}] — 5분 저장 · 둘이 방 허락(dk/<pair>/<나>)을 저절로 씀(서로 친구 = Q2) */
async function friends2(force){ const a=H.acct(); if(!a) return []; const now=Date.now(), c=H.myCode();
  if(!force && K.fr && now-K.frAt<300000) return K.fr;
  await regCode();
  const fr=/^[A-Z2-9]{5}$/.test(c) ? (await pub("/hy/life/fr/"+c)) || {} : {};
  if(force || !K.cu || now-K.cuAt>300000){ const r=await H.fb("/kchat/cu", "GET"); if(r.ok){ K.cu=r.v||{}; K.cuAt=now; } else if(r.err==="deny"){ K.off=true; K.cu={}; } else K.cu=K.cu||{}; }
  const dkf=jget("hyeng_chat_dk", {}), out=[];
  for(const code of Object.keys(fr)){ const u=K.cu[code]; if(!u || u===a.uid || !/^k_[0-9a-z]{6,40}$/.test(u)) continue; const pair=pairOf(a.uid, u), v=fr[code]||{};
    if(!dkf[pair]){ const r=await H.fb("/kchat/dk/"+pair+"/"+a.uid, "PUT", true, "print=silent"); if(r.ok){ dkf[pair]=1; jset("hyeng_chat_dk", dkf); } }
    const on=(H.ON.list||{})[u]; out.push({code, u, n:H.nm(v.n||""), f:on && on.f, on:on && on.at && now-on.at<150000 ? on.s : "", pair}); }
  K.fr=out; K.frAt=now; return out; }

/* ── 창 (chat.js #hyc 안 · 👫 탭) ── */
const CSS=`
#hyc .dmv{display:none;flex:1;min-height:0;flex-direction:column}
#hyc.dm .dmv{display:flex}
#hyc.dm .list,#hyc.dm .qk,#hyc.dm .em,#hyc.dm .in,#hyc.dm .cnt,#hyc.dm .pz,#hyc.dm .ngt,#hyc.dm .mut{display:none!important}
#hyc .dmv .dmH{margin:2px 12px 6px;font-size:13.5px;font-weight:800;color:#b9aee0;line-height:1.4}
#hyc .dmv .dmL{flex:1;overflow-y:auto;padding:0 12px 10px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}
#hyc .dmv .fr{display:flex;align-items:center;gap:10px;width:100%;min-height:64px;border-radius:18px;border:1.5px solid rgba(255,229,138,.28);background:rgba(255,255,255,.06);color:#fff;padding:8px 12px;font:inherit;text-align:left;cursor:pointer}
#hyc .dmv .fr i{width:44px;height:44px;border-radius:50%;border:3px solid #8f7be0;background-color:#3d6db3;flex:none;position:relative}
#hyc .dmv .fr i u{position:absolute;right:-6px;bottom:-5px;font-size:13px;text-decoration:none}
#hyc .dmv .fr div{flex:1;min-width:0}
#hyc .dmv .fr b{display:block;font-size:16.5px;font-weight:900}
#hyc .dmv .fr small{display:block;font-size:13.5px;font-weight:700;color:#c9bff0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#hyc .dmv .fr em{font-style:normal;min-width:22px;height:22px;border-radius:11px;background:#ff3b5c;color:#fff;font:900 12.5px/22px "Pretendard",sans-serif;text-align:center;padding:0 6px}
#hyc .dmv .emp2{margin:auto;text-align:center;color:#b9aee0;font-weight:800;font-size:15px;line-height:1.6;padding:20px}
#hyc .dmv .rH{display:flex;align-items:center;gap:8px;margin:0 12px 6px}
#hyc .dmv .rH button{height:42px;border-radius:21px;border:1.5px solid rgba(255,229,138,.45);background:#2c2062;color:#fff3c4;font:900 15px inherit;padding:0 14px;flex:none}
#hyc .dmv .rH b{font-size:17px;font-weight:900;color:#fff3c4;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#hyc .dmv .rH small{font-size:12.5px;font-weight:800;color:#7fe3a0;white-space:nowrap}
#hyc .dmv .rNote{margin:0 12px 6px;padding:8px 10px;border-radius:12px;background:rgba(120,140,255,.15);border:1px solid rgba(160,170,255,.5);font-size:13.5px;font-weight:800;color:#d9e0ff}
#hyc .dmv .rL{flex:1;overflow-y:auto;padding:4px 12px 8px;display:flex;flex-direction:column;gap:9px;-webkit-overflow-scrolling:touch}
#hyc .dmv .rS{display:flex;gap:6px;padding:6px 12px 0;overflow-x:auto;scrollbar-width:none}
#hyc .dmv .rS::-webkit-scrollbar{display:none}
#hyc .dmv .rS button{flex:none;width:46px;height:46px;border-radius:12px;border:none;background:rgba(255,255,255,.08);font-size:26px}
#hyc .dmv .rI{display:flex;gap:8px;align-items:center;padding:8px 12px 12px}
#hyc .dmv .rI input{flex:1;min-width:0;height:48px;border-radius:24px;border:none;background:#fff;color:#231a3a;padding:0 14px;font:600 16px inherit;outline:none}
#hyc .dmv .rI input:disabled{background:#cfc9e8}
#hyc .dmv .rI button{height:48px;border-radius:24px;border:none;background:linear-gradient(180deg,#ffd970,#f2a93a);color:#3a2300;font:900 16px inherit;padding:0 16px;box-shadow:0 3px 0 #b8741f;flex:none}
#hyc .dmv .rI button:disabled{filter:grayscale(.8);opacity:.6}`;
function css(){ if($("hycKitCss")) return; const st=document.createElement("style"); st.id="hycKitCss"; st.textContent=CSS; document.head.appendChild(st); }
function box(){ const d=$("hyc"); if(!d) return null; css(); let v=$("hycDm"); if(!v){ v=document.createElement("div"); v.className="dmv"; v.id="hycDm"; const L=$("hycList"); L.parentNode.insertBefore(v, L); bind(v); } return v; }
const onTxt=s=>{ return s==="town" ? "🏝 My Town" : s==="d30" ? "📚 Daily 30" : s==="run" ? "🏃 달리기" : s==="class" ? "🎮 수업 게임" : s==="home" ? "🏠 쉬는 중" : ""; };
const unread=pair=>{ const dl=(H.S.dl||{})[pair], seen=jget("hyeng_dm_seen", {}); return dl && +dl.at>(+seen[pair]||0) && Date.now()-(+dl.at)<DAY7 ? 1 : 0; };
/* 👫 목록 */
async function showList(){ const v=box(); if(!v) return; closeRoom(); K.view="list";
  v.innerHTML='<div class="dmH">👫 My Town 친구끼리 둘이 이야기해요 · 7일 지나면 사라져요</div><div class="dmL" id="hycDmL"><div class="emp2">⏳ 친구를 찾는 중…</div></div>';
  const L=await friends2(); if(K.view!=="list") return; const el=$("hycDmL"); if(!el) return;
  if(K.off){ el.innerHTML='<div class="emp2">👫 둘이 방은 곧 열려요</div>'; return; }
  if(!L.length){ el.innerHTML='<div class="emp2">🏝 My Town 에서 친구를 맺으면<br>둘이 이야기할 수 있어요</div>'; return; }
  el.innerHTML=L.map(x=>'<button type="button" class="fr" data-pair="'+esc(x.pair)+'"><i style="'+H.face(x.f)+'">'+(x.on?'<u>'+onTxt(x.on).split(" ")[0]+'</u>':'')+'</i><div><b>'+esc(x.n)+'</b><small>'+(x.on ? onTxt(x.on) : "💤 지금은 없어요")+((H.S.dl||{})[x.pair] ? ' · '+H.hmK((H.S.dl||{})[x.pair].at) : '')+'</small></div>'+(unread(x.pair)?'<em>N</em>':'')+'</button>').join(""); }
/* 👫 방 */
function closeRoom(){ if(K.es){ try{ K.es.close(); }catch(e){} K.es=null; } clearInterval(K.pt); K.pt=0; K.room=null; K.msgs={}; K.pend=null; }
async function openRoom(pair){ const a=H.acct(); if(!a || !/^k_[0-9a-z]{6,40}~k_[0-9a-z]{6,40}$/.test(pair) || pair.split("~").indexOf(a.uid)<0) return false;
  const v=box(); if(!v) return false; closeRoom(); K.view="room"; K.room=pair; K.ok=null;
  const fr=(K.fr||[]).find(x=>x.pair===pair)||{n:"친구", u:other(pair, a.uid)};
  v.innerHTML='<div class="rH"><button type="button" data-k="back">‹ 친구들</button><b>👫 '+esc(fr.n)+'</b>'+(fr.on?'<small>'+onTxt(fr.on)+'</small>':'')+'</div><div class="rNote" id="hycDmN" hidden></div>'
    +'<div class="rL" id="hycDmR" aria-live="polite"></div><div class="rS">'+H.HY_STK.map(e=>'<button type="button" data-s="'+e+'">'+e+'</button>').join("")+'</div>'
    +'<div class="rI"><input id="hycDmTx" maxlength="60" placeholder="'+esc(fr.n)+'에게 말해요…" autocomplete="off" enterkeyhint="send"><button type="button" data-k="go">보내기</button></div>';
  const seen=jget("hyeng_dm_seen", {}); seen[pair]=Date.now(); jset("hyeng_dm_seen", seen); try{ H.dmPeek && H.dmPeek(true); }catch(e){}
  const dk=await H.fb("/kchat/dk/"+pair, "GET"); if(K.room!==pair) return false; K.ok=!!(dk.ok && dk.v && dk.v[a.uid]===true && dk.v[other(pair, a.uid)]===true);
  if(!K.ok){ const n=$("hycDmN"); if(n){ n.hidden=false; n.textContent="🌱 "+fr.n+"(이)가 💬 채팅을 열면 둘이 이야기할 수 있어요"; } }
  paintRoom(); await load(true); listenRoom(); return true; }
function paintRoom(){ const a=H.acct(); if(!a || !K.room) return; const L=$("hycDmR"); if(!L) return; const near=L.scrollHeight-L.scrollTop-L.clientHeight<80, Hd=H.hidden(), now=Date.now();
  const ids=Object.keys(K.msgs).sort().filter(k=>K.msgs[k] && !Hd[K.msgs[k].u] && now-(+K.msgs[k].at||0)<DAY7).slice(-60);
  L.innerHTML=ids.length ? ids.map(k=>{ const v=K.msgs[k], me=v.u===a.uid, stk=H.HY_STK.indexOf(v.m)>=0;
      return '<div class="m'+(me?' me':'')+(K.pend===k?' sel':'')+'" data-id="'+esc(k)+'"><i style="'+H.face(v.f)+'"></i><div class="bx"><span class="n">'+esc(H.nm(v.n))+'</span><span class="bb'+(stk?' stk':'')+'">'+esc(v.m)+'</span></div><span class="tm">'+H.hmK(v.at)+'</span></div>'
        +(K.pend===k ? '<div class="pop"><button data-k="rep">🚩 선생님께 알리기</button><button data-k="x">닫기</button></div>' : ''); }).join("")
    : '<div class="emp">아직 둘이 한 말이 없어요<br>먼저 인사해 봐요! 👋</div>';
  if(near) L.scrollTop=L.scrollHeight;
  const off=!K.ok || H.night() || !!H.locked() || !!H.muted(); const tx=$("hycDmTx"); if(tx) tx.disabled=off; document.querySelectorAll("#hycDm .rI button, #hycDm .rS button").forEach(b=>{ b.disabled=off; }); }
function got(d, patch){ Object.keys(d||{}).forEach(k=>{ if(d[k]==null) delete K.msgs[k]; else if(d[k] && typeof d[k].m==="string") K.msgs[k]=d[k]; }); }
async function load(first){ const p=K.room; if(!p) return; const ks=Object.keys(K.msgs).sort(), last=ks[ks.length-1];
  const r=await H.fb("/kchat/d/"+p, "GET", null, first || !last ? Q+"30" : QS(last)); if(K.room!==p) return; if(r.ok){ got(r.v||{}); paintRoom(); } else if(r.err==="deny" && first){ const n=$("hycDmN"); if(n){ n.hidden=false; n.textContent="👫 둘이 방은 곧 열려요"; } } }
function listenRoom(){ const a=H.acct(), p=K.room; if(!a || !p) return;
  if(typeof EventSource!=="undefined" && !window.HY_CHAT_POLL){ try{ const es=new EventSource(H.FBU+"/kchat/d/"+p+".json?auth="+encodeURIComponent(a.tok)+"&"+Q+"30");
      ["put","patch"].forEach(k=>es.addEventListener(k, e=>{ try{ const o=JSON.parse(e.data), P=String(o.path||"/").split("/").filter(Boolean); if(K.room!==p) return;
        if(!P.length) got(o.data||{}, k==="patch"); else if(P.length===1){ const x={}; x[P[0]]=o.data; got(x); } paintRoom(); seenNow(); }catch(er){} }));
      const dead=()=>{ try{ es.close(); }catch(e){} if(K.es===es){ K.es=null; } }; es.addEventListener("cancel", dead); es.onerror=()=>{ if(es.readyState===2) dead(); }; K.es=es; }catch(e){ K.es=null; } }
  clearInterval(K.pt); K.pt=setInterval(()=>{ if(!K.room || document.hidden) return; if(!K.es) load(false).then(seenNow); }, 5000); }
function seenNow(){ if(!K.room) return; const s=jget("hyeng_dm_seen", {}); s[K.room]=Date.now(); jset("hyeng_dm_seen", s); }
/* 보내기 — 큰 방과 같은 거르기 · 3초(같은 last) · 쉬기 · 수업 중 잠금 · 밤 */
async function sendDM(raw){ const a=H.acct(), p=K.room; if(!a || !p || !K.ok) return false;
  if(H.night()){ H.toast("🌙 밤에는 채팅이 쉬어요 · 아침 7시에 열려요"); return false; }
  const L=H.locked(); if(L){ H.toast("🔒 지금은 수업 시간이에요"); return false; }
  const mu=await H.muGet(); if(mu){ H.toast("🔇 선생님이 채팅을 잠깐 쉬게 했어요 · "+H.hmK(mu)+" 까지"); return false; }
  const now=Date.now(); if(now-(H.S.last||0)<3000){ H.toast("🐢 천천히 말해요 · 3초에 한 번"); return false; }
  const stk=H.HY_STK.indexOf(String(raw||"").trim())>=0, c=stk ? {m:String(raw).trim(), bad:false} : H.clean(raw, 60); if(!c.m.replace(/[\s*]/g,"")){ if(c.bad) H.toast("🙅 그 말은 보낼 수 없어요"); return false; }
  H.S.last=now; const id=now.toString(36)+"_"+Math.random().toString(36).slice(2,8), to=other(p, a.uid);
  const v={u:a.uid, n:H.nm(a.n), m:c.m, at:now, f:H.myFace()}; if(c.bad) v.b=1;
  const pv={["d/"+p+"/"+id]:v, ["last/"+a.uid]:{".sv":"timestamp"}, ["dl/"+to+"/"+p]:{at:now, n:H.nm(a.n)}}; if(c.bad) pv["dr/"+p+"/"+id]={u:a.uid, m:String(raw).slice(0,120)};
  K.msgs[id]=v; paintRoom(); H.tone(880,.05); if(c.bad) H.toast("🙅 나쁜 말·전화번호·주소는 *** 로 바꿨어요");
  const r=await H.fb("/kchat", "PATCH", pv, "print=silent");
  if(!r.ok){ delete K.msgs[id]; paintRoom(); H.toast(r.err==="deny" ? "⚠️ 지금은 보낼 수 없어요" : "📡 인터넷이 잠깐 안 돼요 · 못 보냈어요"); return false; }
  seenNow(); try{ window.tEv && tEv("chat"); }catch(e){} return true; }
let lp=null;
function bind(v){
  v.addEventListener("click", async e=>{ const t=e.target, k=t.closest("[data-k]"), fr=t.closest("[data-pair]"), s=t.closest("[data-s]");
    if(fr){ openRoom(fr.dataset.pair); return; }
    if(s){ sendDM(s.dataset.s); return; }
    if(k){ const x=k.dataset.k;
      if(x==="back"){ showList(); return; }
      if(x==="go"){ const tx=$("hycDmTx"); if(tx && tx.value.trim() && await sendDM(tx.value)) tx.value=""; return; }
      if(x==="rep"){ const id=K.pend; K.pend=null; if(id && K.room) H.report("d~"+K.room+"~"+id); paintRoom(); return; }
      if(x==="x"){ K.pend=null; paintRoom(); return; } }
    const mm=t.closest(".m[data-id]"); if(mm && !mm.classList.contains("me")){ K.pend=K.pend===mm.dataset.id ? null : mm.dataset.id; paintRoom(); return; }
    if(K.pend){ K.pend=null; paintRoom(); } });
  v.addEventListener("keydown", e=>{ if(e.target && e.target.id==="hycDmTx" && e.key==="Enter" && !e.isComposing){ e.preventDefault(); const b=v.querySelector('[data-k=go]'); if(b) b.click(); } });
  v.addEventListener("pointerdown", e=>{ const mm=e.target.closest(".m[data-id]"); if(!mm || mm.classList.contains("me")) return; clearTimeout(lp); lp=setTimeout(()=>{ K.pend=mm.dataset.id; paintRoom(); }, 500); });
  ["pointerup","pointercancel","pointerleave"].forEach(ev=>v.addEventListener(ev, ()=>clearTimeout(lp))); }
/* 탭 바꾸기 (chat.js 가 부름) */
function tab(k){ const d=$("hyc"); if(!d) return; if(k==="d"){ d.classList.add("dm"); showList(); } else { d.classList.remove("dm"); closeRoom(); K.view=""; } }
function closed(){ closeRoom(); K.view=""; const d=$("hyc"); if(d) d.classList.remove("dm"); }
/* 친구 집 코드나 uid 로 바로 둘이 방 (My Town 👫 내 친구 줄 「💬 둘이」) */
async function openDM(x){ const a=H.acct(); if(!a) return false; if(!H.isOpen() && !H.open()) return false; H.tab("d");
  const L=await friends2(true), f=L.find(y=>y.code===x || y.u===x); if(!f){ H.toast("👫 이 친구는 아직 채팅 계정이 없어요"); return false; } return openRoom(f.pair); }

/* ── 📮 편지 (town-fac.js 우체국 ✏️ 내 말로 쓰기) ── */
async function mailSend(toUid, raw, st, code){ const a=H.acct(); if(!a || !H.canSend()) return {ok:false, err:"who"}; if(!/^k_[0-9a-z]{6,40}$/.test(String(toUid||"")) || toUid===a.uid) return {ok:false, err:"to"};
  const L=H.locked(); if(L) return {ok:false, err:"lock"}; const mu=await H.muGet(); if(mu) return {ok:false, err:"mute", until:mu};
  const now=Date.now(); if(now-(H.S.last||0)<3000) return {ok:false, err:"slow"};
  const c=H.clean(raw, 100); if(!c.m.replace(/[\s*]/g,"")) return {ok:false, err:c.bad ? "bad" : "empty"};
  H.S.last=now; const id=now.toString(36)+"_"+Math.random().toString(36).slice(2,8), my=H.myCode();
  const v={u:a.uid, n:H.nm(a.n), m:c.m, at:now, f:H.myFace(), st:Math.max(0, Math.min(39, (+st|0)))}; if(/^[A-Z2-9]{5}$/.test(code||my)) v.c=code||my; if(c.bad) v.b=1;
  const pv={["m/"+toUid+"/"+id]:v, ["last/"+a.uid]:{".sv":"timestamp"}}; if(c.bad) pv["mr/"+toUid+"/"+id]={u:a.uid, m:String(raw).slice(0,160)};
  const r=await H.fb("/kchat", "PATCH", pv, "print=silent"); return r.ok ? {ok:true, id, m:c.m, bad:c.bad} : {ok:false, err:r.err==="deny" ? "deny" : "net"}; }
async function mailGet(){ const a=H.acct(); if(!a) return []; const r=await H.fb("/kchat/m/"+a.uid, "GET"); if(!r.ok) return null; const o=r.v||{}, now=Date.now();
  return Object.keys(o).map(id=>Object.assign({id}, o[id])).filter(x=>x && typeof x.m==="string" && now-(+x.at||0)<DAY7).sort((x,y)=>(+y.at||0)-(+x.at||0)); }
async function mailDel(id){ const a=H.acct(); if(!a || !/^[a-z0-9_]{6,40}$/.test(String(id||""))) return false; const r=await H.fb("/kchat/m/"+a.uid+"/"+id, "DELETE", null, "print=silent"); return r.ok; }
/* 받는 사람 uid (집 코드 → /kchat/cu) */
async function uidOf(code){ if(!K.cu || Date.now()-K.cuAt>300000){ const r=await H.fb("/kchat/cu", "GET"); if(r.ok){ K.cu=r.v||{}; K.cuAt=Date.now(); } } return (K.cu||{})[code]||""; }

window.HYCHATKIT={tab, closed, showList, openRoom, openDM, friends2, mailSend, mailGet, mailDel, uidOf, regCode, sendDM, K, opened(){}};
})();
