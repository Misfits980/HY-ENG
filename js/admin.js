"use strict";
/* (v753) 📦 admin — tools/split753.py 가 index.html 에서 옮김 (필요할 때 HYMOD.need('admin') 로 받음) · 이제부터는 이 파일을 고침 */
/* (v757) 사용자(12-22): 「채팅 마이타운이랑 합치고 어드민관리창 쫌 확실하게 정리해줘」 → 💬 채팅 = 탭 하나 · 「마을 대화」 카드(HyVc)는 없앰
   옛 게임(v756 까지)이 마을 공개 줄 /hy/day/vc<날> 에 남긴 말은 🎒 큰 방 목록에 시각 순서로 같이 보임(줄에 「옛 마을」 · 지우기도 됨) */
/* (v748) 💬 아이들 채팅 — 선생님(관리 → 💬 채팅): 학원 친구들 방(chat.js)을 원래 글까지 · 날짜 ◀ ▶ · 거른 말 · 🚩 신고 · 🗑 지우기 · 📄 구글 시트로
   사용자: 「자유롭게 연락하는 대신 어드민 룸에서 볼 수 있게 · 채팅 기록 보관은 1주일 · 나한테는 구글 시트에 남기기로」
   서버 v31(Code.gs chatGet · chatDel · chatArc · chatSetup) — /kchat 은 로그인한 아이 기기만 읽을 수 있어서 시트 서버가 비밀값으로 대신 읽음
   (v754 P4 · 서버 v34 · 시안 P4-M5) 맨 위 🚩 알린 말(7일 · 큰 방·둘이 방·편지) [✓ 괜찮아요][🗑 지우기][🔇 10분][🔇 오늘] · 🔒 수업 중 잠금 · 🏫 학원 패드 채팅 스위치(chatCfg)
     · 🎒 큰 방 / 👫 둘이 방 / 📮 편지 (chatGet kind) · 줄마다 🔇 · 🧑‍🏫 선생님으로 말하기(chatTok → 이 기기 = t_0 · chat.js 창) · 선생님 권한(chatTchList · chatGrant 6자리 30분 · chatRevoke)
     · repN() = P1 맨 위 상태 줄 🚩 수 */
/* (v788) 버그: 남은 시간 · 접속 · 채팅이 저절로 새로 그려지는 순간(1~5초마다)에 누르고 있으면 단추가 통째로 바뀌어 눌림이 사라졌음
   → 손가락이 관리 화면을 누르는 동안은 저절로 그리기를 잠깐 미룸(최대 1.5초 · 뗀 뒤 클릭이 오면 바로 풀림). wait(k, f) = 미룰 때 true, 풀리면 f 를 한 번 */
const AdHold = { t:0, w:{}, on(){ return !!this.t && Date.now()-this.t<1500; },
  wait(k, f){ if(!this.on()) return false; if(!this.w[k]) this.w[k]=setTimeout(()=>{ delete this.w[k]; try{ f(); }catch(e){ console.error(e); } }, 420); return true; } };
document.addEventListener("pointerdown", e=>{ if(e.target && e.target.closest && e.target.closest("#shAdmin")) AdHold.t=Date.now(); }, true);
document.addEventListener("click", ()=>{ AdHold.t=0; }, true);
["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev, ()=>{ const t=AdHold.t; if(t) setTimeout(()=>{ if(AdHold.t===t) AdHold.t=0; }, 350); }, true));
const HyChatT = {
  d:0, L:null, busy:false, err:"", del:"", tk:"", f:"all", arcAt:0, trig:null, note:"", kind:"a", rooms:null, cfg:null, mute:{}, rep:null, rk:"", tl:null, tOpen:false, gForm:false, grant:null,
  E(s){ return String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]); },
  ymd(off){ return new Date(Date.now()+9*3600e3-(off|0)*86400e3).toISOString().slice(0,10).replace(/\D/g,""); },
  dayOf(at){ return new Date((+at||0)+9*3600e3).toISOString().slice(0,10).replace(/\D/g,""); },
  hm(at){ return new Date((+at||0)+9*3600e3).toISOString().slice(11,16); },
  call(o){ try{ return Online.submit(Object.assign({tk:this.tk}, o)).then(r=>r||{ok:false, err:"net"}).catch(()=>({ok:false, err:"net"})); }catch(e){ return Promise.resolve({ok:false, err:"net"}); } },
  why(r){ const e=r && r.err; return e==="type" ? "시트 서버가 아직 예전 버전이에요 — Code.gs v34 를 붙여 넣고 새 버전으로 배포해 주세요" : e==="fb" ? "시트 서버가 Firebase 에 못 닿아요 (FB_SECRET · "+this.E(r.why||"")+")" : e==="badkey"||e==="nokey" ? "선생님 열쇠를 다시 확인해요 (⚙️ 설정)" : e==="pw" ? "관리 비밀번호가 달라요" : e==="name" ? "이름에 「선생님 · 쌤 · teacher」 같은 말은 못 써요 (배지로 따로 보여요)" : "불러오지 못했어요 · 인터넷 확인"; },
  repN(){ return this.rep ? this.rep.length : 0; },
  load(){ if(!this.tk){ this.err="선생님 열쇠가 있어야 볼 수 있어요 (⚙️ 설정)"; this.paint(); return; } this.busy=true; this.paint(); const k=this.ymd(this.d), kind=this.kind;
    this.at=Date.now();
    const old=kind==="a" ? Promise.resolve().then(()=>FB.get("/hy/day/vc"+k)).then(v=>Object.keys(v||{}).map(id=>Object.assign({old:1}, v[id], {id:"v~"+id})).filter(x=>x.m), ()=>[]) : Promise.resolve([]);
    return Promise.all([this.call({type:"chatGet", day:k, kind}), this.call({type:"chatRep"}), old]).then(([r, p, V])=>{ if(k!==this.ymd(this.d) || kind!==this.kind) return;
      if(r && r.ok){ this.L=(r.list||[]).concat(V||[]).sort((a,b)=>(+a.at||0)-(+b.at||0)); if(kind==="a" && this.d===0) this.last3=this.L.slice(-3).reverse(); this.rooms=r.rooms||[]; this.cfg=r.cfg||{}; this.mute=r.mute||{}; this.arcAt=+r.arcAt||0; this.trig=r.trig; this.err=""; } else this.err=this.why(r);
      this.rep=p && p.ok ? (p.list||[]) : this.rep; try{ HyNowT.band(); }catch(e){} }).then(()=>{ this.busy=false; this.paint(); }); },
  muteTag(u){ const e=+(this.mute||{})[u]||0; return e>Date.now() ? '<small class="mu">🔇 '+this.hm(e)+' 까지 <button class="mini" data-ad="chMute" data-u="'+this.E(u)+'" data-min="0">풀기</button></small>' : ''; },
  row(x, T, K, extra){ const E=this.E, tn=(T[x.t]||{}).n||x.t||"", real=x.rid && K[x.rid] ? String(K[x.rid].n||"") : "", tc=x.tch || /^t_/.test(String(x.u||""));
    return '<div class="adVcRow'+(x.b?' bad':'')+(x.rep?' rep':'')+(tc?' tch':'')+'"><span class="adVcT">'+this.hm(x.at)+'</span><b>'+(tc?'✓ ':'')+E(String(x.n||"?").slice(0,12))+'<small> '+(tc?'선생님':x.old?'🏝 옛 마을':E(tn)+(x.aid?' · '+E(x.aid):'')+(real && real!==x.n?' · 명단 '+E(real):''))+'</small></b>'
      +'<span class="adVcM">'+E(x.m)+(x.b && x.r ? '<small>원래: '+E(x.r)+'</small>' : '')+(x.rep ? '<small class="rp">🚩 신고 '+x.rep+'</small>' : '')+(tc?'':this.muteTag(x.u))+'</span>'
      +(tc||!x.u?'':'<button class="mini" data-ad="chMute" data-u="'+E(x.u)+'" data-min="10" title="10분 쉬기">🔇</button>')
      +'<button class="mini" data-ad="chDel" data-id="'+E(x.id)+'"'+(extra||'')+'>'+(this.del===x.id?'정말?':'🗑')+'</button></div>'; },
  html(tk){ if(tk) this.tk=tk; if(this.L===null && !this.busy && !this.err && this.tk) setTimeout(()=>this.load(), 0);
    const E=this.E, k=this.ymd(this.d), day=k.slice(4,6)+"/"+k.slice(6), L=this.L||[], bad=L.filter(x=>x.b).length, rep=L.filter(x=>x.rep).length, who=new Set(L.filter(x=>!x.tch).map(x=>x.u||x.c||x.n)).size;
    let T={}, K={}; try{ T=HyBoss.teams(); K=HyBoss.kids(); }catch(e){}
    let h='<section class="adCard full adCh noAcc"><h3>💬 아이들 채팅 <small>게임과 My Town 이 같은 방 · 원래 글까지 보여요 · 7일 뒤엔 구글 시트에만</small></h3>';
    /* 🚩 알린 말 */
    const R=this.rep||[];
    if(R.length) h+='<div class="adChRep"><b>🚩 알린 말 '+R.length+' <small>아직 안 봄 · 7일</small></b>'+R.slice(0,12).map(x=>'<div class="rr"><span class="adVcT">'+this.hm(x.at)+'</span><span class="m"><b>'+E(x.n||"?")+'</b>'+(x.room?' <small>'+E(x.room)+'</small>':'')+'<br>'+(x.gone?'<i>(지운 글)</i>':E(x.m))+(x.r?'<small>원래: '+E(x.r)+'</small>':'')+'<small class="rp">🚩 '+x.rep+'명</small></span>'
      +'<span class="bt"><button class="mini go" data-ad="chRepOk" data-k="'+E(x.key)+'" data-how="ok">✓ 괜찮아요</button>'+(x.gone?'':'<button class="mini" data-ad="chRepOk" data-k="'+E(x.key)+'" data-how="del">'+(this.rk==="del"+x.key?'정말?':'🗑 지우기')+'</button>')
      +(x.tch||!x.u?'':'<button class="mini" data-ad="chRepOk" data-k="'+E(x.key)+'" data-how="m10">🔇 10분</button><button class="mini" data-ad="chRepOk" data-k="'+E(x.key)+'" data-how="mday">🔇 오늘</button>')+'</span></div>').join("")+'</div>';
    const C=this.cfg||{}, cl=C.cl!==0, pc=C.pc===1;
    h+='<div class="adChTop"><button class="play adGo" data-ad="chTalk">🧑‍🏫 선생님으로 말하기</button></div>';
    if(this.nameAsk) h+='<div class="adPinRow adChName"><input id="adChNm" maxlength="12" placeholder="채팅에 보일 내 이름 (예: Ann · 12자)" value="'+E(this.tn())+'" autocomplete="off"><button class="mini go" data-ad="chName">저장하고 열기</button></div>';
    /* 날짜 · 방 */
    h+='<div class="adChF adChK">'+[["a","🎒 큰 방"],["d","👫 둘이 방"],["m","📮 편지"]].map(([q,t])=>'<button class="mini'+(this.kind===q?' on':'')+'" data-ad="chK" data-k="'+q+'">'+t+'</button>').join("")+'</div>'
      +'<div class="adVcBar"><button class="mini" data-ad="chDay" data-v="1">◀</button><b>'+(this.d===0?"오늘":this.d===1?"어제":day)+' <small>'+day+'</small></b><button class="mini" data-ad="chDay" data-v="-1"'+(this.d===0?' disabled':'')+'>▶</button><button class="mini go" data-ad="chLoad">'+(this.busy?"…":this.L?"↻ 새로":"불러오기")+'</button></div>';
    if(this.err) h+='<p class="adSmall" style="color:#ff8a9a">'+this.err+'</p>';
    if(this.L && this.kind==="a"){ h+='<div class="adChF">'+[["all","전체 "+L.length],["bad","⚠️ 거른 말 "+bad],["rep","🚩 신고 "+rep]].map(([f,t])=>'<button class="mini'+(this.f===f?' on':'')+'" data-ad="chF" data-f="'+f+'">'+t+'</button>').join("")+'<small class="adSmall">아이 '+who+'명</small></div>';
      const V=L.filter(x=>this.f==="bad" ? x.b : this.f==="rep" ? x.rep : true).slice().reverse().slice(0,300);
      h+=V.length ? '<div class="adVcList adChL">'+V.map(x=>this.row(x, T, K)).join('')+'</div>' : '<p class="adSmall">'+(this.f==="all"?"이날은 채팅이 없어요":"해당하는 말이 없어요")+'</p>'; }
    if(this.L && this.kind!=="a"){ const RM=this.rooms||[];
      h+=RM.length ? RM.map(g=>{ const nm=g.who.map(w=>E(w.n||w.aid||w.u)).join(this.kind==="d"?" · ":""), ex=this.kind==="d" ? ' data-pair="'+E(g.pair)+'"' : ' data-to="'+E(g.to)+'"';
          return '<div class="adChRm"><b>'+(this.kind==="d"?"👫 "+nm:"📮 "+nm+" 이(가) 받은 편지")+' <small>'+g.list.length+'</small></b><div class="adVcList adChL">'+g.list.slice().reverse().map(x=>this.row(x, T, K, ex)).join("")+'</div></div>'; }).join("")
        : '<p class="adSmall">이날은 '+(this.kind==="d"?"둘이 방 이야기가":"편지가")+' 없어요</p>'; }
    if(this.note) h+='<p class="adSmall adChNote">'+this.note+'</p>';
    /* ⚙️ 채팅 설정 — 가끔 쓰는 것은 접어 둠 (v757) */
    h+='<button class="adChCfgB" type="button" data-ad="chCfgT" aria-expanded="'+!!this.cOpen+'"><b>⚙️ 채팅 설정</b><small>수업 중 잠금 '+(cl?'켜짐':'꺼짐')+' · 학원 패드 '+(pc?'켜짐':'꺼짐')+(this.trig===false?' · ⚠️ 시트 저장 꺼짐':'')+'</small><i>'+(this.cOpen?'▾':'▸')+'</i></button>';
    if(!this.cOpen) return h+'</section>';
    h+='<div class="adChSw"><button class="mini'+(cl?' on':'')+'" data-ad="chCl">🔒 수업 중 채팅 잠금 <b>'+(cl?'켜짐':'꺼짐')+'</b></button><button class="mini'+(pc?' on':'')+'" data-ad="chPc">🏫 학원 패드 채팅 <b>'+(pc?'켜짐':C.pc===0?'꺼짐':'예전 설정')+'</b></button></div>'
      +'<p class="adSmall">🔒 = ⚔️ 수업 「지금 수업 반」인 동안 그 반 아이들 채팅이 쉬어요 (■ 수업 끝을 누르면 풀려요)</p>';
    /* 🧑‍🏫 선생님 권한 */
    h+='<div class="adChT"><button class="mini" data-ad="chTList">🧑‍🏫 선생님 채팅 권한 '+(this.tOpen?'▾':'▸')+'</button>';
    if(this.tOpen){ const TL=this.tl||[];
      h+=TL.length ? TL.map(t=>'<div class="tr"><b>'+E(t.n)+'</b><small>'+(t.owner?'주인 기기':'')+'</small>'+t.devs.map(x=>'<span class="dv">'+E(x.n)+' · '+(x.u?this.hm(x.u)+(Date.now()-x.u>864e5?' ('+Math.round((Date.now()-x.u)/864e5)+'일 전)':''):'—')+' <button class="mini'+(x.on?' on':'')+'" data-ad="chTOn" data-u="'+E(t.uid)+'" data-dk="'+E(x.dk)+'" data-on="'+(x.on?0:1)+'">'+(x.on?'켜짐':'꺼짐')+'</button></span>').join("")
          +(t.owner?'':'<button class="mini" data-ad="chTDel" data-u="'+E(t.uid)+'">'+(this.rk==="tdel"+t.uid?'정말 빼요?':'빼기')+'</button>')+'</div>').join("") : '<p class="adSmall">'+(this.tl?'아직 권한을 준 선생님이 없어요':'불러오는 중…')+'</p>';
      if(this.grant && Date.now()<this.grant.until) h+='<div class="adChCode"><small>'+E(this.grant.n)+' 선생님 기기에 넣을 코드 · 30분 · 한 번만</small><b>'+E(this.grant.code.slice(0,3)+" "+this.grant.code.slice(3))+'</b><small>① 그 기기에서 관리 단추를 눌러요 ② 비밀번호 칸 아래 「채팅 권한 코드」에 넣어요 → 그 기기는 채팅만 열려요</small></div>';
      else if(this.gForm) h+='<div class="adChG"><input id="adChGn" maxlength="12" placeholder="선생님 이름 (예: Mia · 12자)" autocomplete="off"><input id="adChGp" type="password" maxlength="40" placeholder="관리 비밀번호 한 번 더" autocomplete="off"><button class="mini go" data-ad="chGrantGo">🔢 코드 만들기</button></div>';
      else h+='<button class="mini go" data-ad="chGrant">＋ 다른 선생님 기기에 권한 주기</button>'; }
    h+='</div>';
    const rel=t=>{ if(!t) return "아직 없음"; const m=Math.round((Date.now()-t)/6e4); return m<1?"방금":m<60?m+"분 전":new Date(t+9*3600e3).toISOString().slice(5,16).replace("T"," "); };
    h+='<div class="adChS"><span>📄 구글 시트 「채팅 YYYY-MM」 · 마지막으로 옮긴 때 <b>'+rel(this.arcAt)+'</b>'+(this.trig===true?' · ⏰ 1시간마다 <b class="g">켜짐</b>':this.trig===false?' · ⏰ 1시간마다 <b class="r">꺼짐</b>':'')+'</span>'
      +'<button class="mini go" data-ad="chArc">📄 지금 시트로</button>'+(this.trig===false?'<button class="mini" data-ad="chSetup">⏰ 1시간마다 켜기</button>':'')+'</div>';
    return h+'</section>'; },
  paint(){ const el=document.getElementById("adCh"); if(el && !AdHold.wait("ch", ()=>this.paint())) el.innerHTML=this.html(); },
  tn(){ try{ return localStorage.getItem("hyeng_tchat_n")||""; }catch(e){ return ""; } },
  /* 🧑‍🏫 이 기기(주인) = t_0 출입증 → chat.js 창을 선생님으로 엶 */
  talk(){ const n=this.tn(); if(!n){ this.nameAsk=true; this.paint(); return; }
    let dev=""; try{ dev=localStorage.getItem("hyeng_tchat_dev")||""; if(!dev){ dev=Array.from(crypto.getRandomValues(new Uint8Array(10))).map(b=>b.toString(16).padStart(2,"0")).join(""); localStorage.setItem("hyeng_tchat_dev", dev); } }catch(e){}
    this.note="🧑‍🏫 채팅방에 들어가는 중…"; this.paint();
    return this.call({type:"chatTok", n, dev, dn:"주인 기기"}).then(r=>{ if(!(r && r.ok)){ this.note="⚠️ "+this.why(r); this.paint(); return; }
      try{ localStorage.setItem("hyeng_tchat", JSON.stringify({uid:r.uid, tok:r.tok, dk:r.dk, exp:r.exp, n:r.n, own:1})); }catch(e){}
      this.note=""; this.paint(); try{ if(window.HYCHAT) HYCHAT.open({t:1}); }catch(e){} }); },
  act(a, el){ if(!/^ch(CfgT|Day|Load|F|Del|Arc|Setup|K|RepOk|Mute|Cl|Pc|Talk|Name|TList|TOn|TDel|Grant|GrantGo)$/.test(a)) return false;
    const E=this.E;
    if(a==="chLoad"){ this.load(); return true; } if(a==="chCfgT"){ this.cOpen=!this.cOpen; this.paint(); return true; }
    if(a==="chDay"){ this.d=Math.max(0, Math.min(7, this.d+(+el.dataset.v||0))); this.L=null; this.del=""; this.load(); return true; }
    if(a==="chK"){ this.kind=el.dataset.k||"a"; this.L=null; this.del=""; this.load(); return true; }
    if(a==="chF"){ this.f=el.dataset.f||"all"; this.paint(); return true; }
    if(a==="chDel"){ const id=el.dataset.id; if(this.del!==id){ this.del=id; this.paint(); setTimeout(()=>{ if(this.del===id){ this.del=""; this.paint(); } }, 4000); return true; }
      this.del=""; if(/^v~/.test(id)){ FB.set("/hy/day/vc"+this.ymd(this.d)+"/"+id.slice(2), null).then(()=>{ this.L=(this.L||[]).filter(x=>x.id!==id); this.paint(); }, ()=>{ this.err="지우지 못했어요 · 인터넷 확인"; this.paint(); }); return true; }   /* 옛 마을 줄 */
      const o={type:"chatDel", day:this.ymd(this.d), id, kind:this.kind}; if(el.dataset.pair) o.pair=el.dataset.pair; if(el.dataset.to) o.to=el.dataset.to;
      this.call(o).then(r=>{ if(r && r.ok){ if(this.kind==="a") this.L=(this.L||[]).filter(x=>x.id!==id); else (this.rooms||[]).forEach(g=>{ g.list=g.list.filter(x=>x.id!==id); }); } else this.err=this.why(r); this.paint(); }); return true; }
    if(a==="chRepOk"){ const key=el.dataset.k, how=el.dataset.how, x=(this.rep||[]).find(y=>y.key===key); if(!x) return true;
      if(how==="del" && this.rk!=="del"+key){ this.rk="del"+key; this.paint(); setTimeout(()=>{ if(this.rk==="del"+key){ this.rk=""; this.paint(); } }, 4000); return true; } this.rk="";
      const steps=[]; if(how==="del"){ const o={type:"chatDel", id:x.id, kind:x.kind, day:this.dayOf(x.at)}; if(x.pair) o.pair=x.pair; if(x.to) o.to=x.to; steps.push(this.call(o)); }
      if(how==="m10" || how==="mday") steps.push(this.call({type:"chatMute", uid:x.u, min:how==="m10" ? 10 : "day"}));
      Promise.all(steps).then(rs=>{ const bad=rs.find(r=>!(r && r.ok)); if(bad){ this.err=this.why(bad); this.paint(); return; }
        return this.call({type:"chatRepOk", day:x.day, rk:key, how:how==="del" ? "del" : how==="ok" ? "ok" : "mute"}).then(r=>{ if(r && r.ok){ this.rep=(this.rep||[]).filter(y=>y.key!==key); this.note=how==="ok" ? "✓ 처리했어요" : how==="del" ? "🗑 지웠어요" : "🔇 "+E(x.n)+" 쉬게 했어요"; this.load(); } else { this.err=this.why(r); this.paint(); } }); }); return true; }
    if(a==="chMute"){ const u=el.dataset.u, m=el.dataset.min==="day" ? "day" : +el.dataset.min||0; this.call({type:"chatMute", uid:u, min:m}).then(r=>{ if(r && r.ok){ if(r.until) this.mute[u]=r.until; else delete this.mute[u]; this.note=r.until ? "🔇 "+this.hm(r.until)+" 까지 쉬어요" : "🔊 다시 말할 수 있어요"; } else this.err=this.why(r); this.paint(); }); return true; }
    if(a==="chCl" || a==="chPc"){ const C=this.cfg||{}, o=a==="chCl" ? {cl:C.cl===0 ? 1 : 0} : {pc:C.pc===1 ? 0 : 1};
      this.call(Object.assign({type:"chatCfg"}, o)).then(r=>{ if(r && r.ok){ this.cfg=r.cfg||Object.assign({}, C, o); this.note=a==="chCl" ? (this.cfg.cl===0 ? "🔓 수업 중에도 채팅이 열려요" : "🔒 수업 중에는 그 반 채팅이 쉬어요") : (this.cfg.pc===1 ? "🏫 학원 패드에서도 채팅이 열려요 (패드는 5분 안에)" : "🏫 학원 패드 채팅을 껐어요"); } else this.err=this.why(r); this.paint(); }); return true; }
    if(a==="chTalk"){ this.talk(); return true; }
    if(a==="chName"){ const v=((document.getElementById("adChNm")||{}).value||"").trim().slice(0,12); if(!v || /선\s*생\s*님|쌤|관\s*리\s*자|운\s*영\s*자|원\s*장\s*님|teacher|admin|staff|manager/i.test(v)){ this.note="⚠️ "+this.why({err:"name"}); this.paint(); return true; }
      try{ localStorage.setItem("hyeng_tchat_n", v); }catch(e){} this.nameAsk=false; this.talk(); return true; }
    if(a==="chTList"){ this.tOpen=!this.tOpen; this.paint(); if(this.tOpen) this.call({type:"chatTchList"}).then(r=>{ this.tl=r && r.ok ? r.list||[] : []; if(!(r && r.ok)) this.err=this.why(r); this.paint(); }); return true; }
    if(a==="chTOn" || a==="chTDel"){ const u=el.dataset.u; if(a==="chTDel" && this.rk!=="tdel"+u){ this.rk="tdel"+u; this.paint(); return true; } this.rk="";
      const o=a==="chTDel" ? {type:"chatRevoke", uid:u, del:1} : {type:"chatRevoke", uid:u, dk:el.dataset.dk, on:+el.dataset.on};
      this.call(o).then(r=>{ if(!(r && r.ok)){ this.err=this.why(r); this.paint(); return; } return this.call({type:"chatTchList"}).then(q=>{ this.tl=q && q.ok ? q.list||[] : this.tl; this.paint(); }); }); return true; }
    if(a==="chGrant"){ this.gForm=true; this.grant=null; this.paint(); setTimeout(()=>{ const i=document.getElementById("adChGn"); try{ if(i) i.focus(); }catch(e){} }, 50); return true; }
    if(a==="chGrantGo"){ const n=((document.getElementById("adChGn")||{}).value||"").trim(), pw=((document.getElementById("adChGp")||{}).value||"").trim(); if(!n){ this.note="선생님 이름을 넣어 주세요"; this.paint(); return true; }
      this.call({type:"chatGrant", n, pw}).then(r=>{ if(r && r.ok){ this.grant={code:String(r.code), n:r.n||n, until:Date.now()+(+r.ttl||1800)*1000}; this.gForm=false; this.note=""; } else this.note="⚠️ "+this.why(r); this.paint(); }); return true; }
    if(a==="chArc"){ this.note="📄 시트로 옮기는 중…"; this.paint(); this.call({type:"chatArc"}).then(r=>{ this.note=r && r.ok ? "📄 시트에 "+(r.added|0)+"줄 더했어요"+(r.gone?" · 7일 지난 것 "+r.gone+"개는 서버에서 지웠어요":"")+" (10분 안 된 말은 다음에)" : "⚠️ "+this.why(r); if(r && r.ok) this.arcAt=Date.now(); this.paint(); }); return true; }
    if(a==="chSetup"){ this.note="⏰ 켜는 중…"; this.paint(); this.call({type:"chatSetup"}).then(r=>{ if(r && r.ok){ this.trig=true; this.note="⏰ 1시간마다 저절로 시트에 옮겨요"; } else this.note=r && r.err==="auth" ? "⚠️ 처음 한 번은 Apps Script 편집기에서 <b>chatSetup</b> 을 실행해 권한을 허락해 주세요" : "⚠️ "+this.why(r); this.paint(); }); return true; }
    return false; }
};
/* (v753 P1-C) 🟢 지금 접속 — 선생님 관리 화면 (시안 P1-1a · P1-1b 3차 · P1-1c 3차 · P1-1d)
   아이 기기(now.js · P1-B)가 쓰는 /hy/now/<아이> 를 관리 화면이 열린 동안만 듣고(FB.listen prio — 주간 보스 듣기 4개가 있어도 이것은 실시간) 닫으면 끊음
   · 머리 줄 🟢 띠(모든 탭): 지금 N명 · 📖 · 🏡 · 🏃 · ⚔️ · 🆘 · 🔐 승인 n → 누르면 지금 접속 판(휴대폰 아래 한 장 · 패드 가운데 한 장 · PC 오른쪽 440)
   · 지금 접속 판: 맨 위 빨간 🆘 한 줄(단어 · 몇 번 틀림 · 몇 초째 · [💡 말]) → 묶음(📖 공부 · 🏡 섬 · 🏃 달리기 · ⚔️ 수업 · 💤 쉬는 중) 요약 + 이름 칩 → 누르면 아이마다 줄 · 🏡 은 My Town 지도
   · 한 아이(아이 한 장): 금색 「주기」 줄(📝 숙제 · 🔁 복습 · 💎 보석 · 🪙 코인 → 작은 창) · 지금 하는 중이면 30칸 · 🆘 지금 문제 · 💬 정해진 말 4개(💎+5 는 켤 때만) · ⏰ 오늘 막대 · 📅 이번 주(접힘)
   · 60초 넘게 소식이 없는 줄은 뺌 — 선생님 기기가 받은 때로 셈(아이 기기 시계가 틀릴 수 있음 · 처음 받은 줄만 at 을 봄)
   · 💤 = 2분 넘게 손 안 댐(li) · 첫 화면(w 'h') — N명에 안 셈 · 노랑 = 오늘 공부 0 + My Town 30분 넘게(/hy/day 오늘 ⏰)
   · P1-E 는 HyNowT.cls = ()=>'<span class="cl">⚔️<span class="lg"> 수업 중</span> 2:14</span>' 처럼 띠 오른쪽 칩을 넣음
   · P1-F 는 HyNowT.hwWords({ws, team, kid?, title, due, goal?}, msg) 로 단어 숙제(@words)를 냄 */
const HyNowT = {
  C:{STALE:60000, IDLE:120000, PAINT:500, TICK:5000, DAYRE:60000, GEMS:3, FIRST:600000},
  G:{s:["📖","공부"], m:["🏡","섬"], r:["🏃","달리기"], c:["⚔️","수업"], z:["💤","쉬는 중"]},
  MS:{d30:"Daily 30", gram:"문법", life:"생활 영어", read:"리딩", ph:"파닉스", exam:"시험", hw:"숙제", quick:"빠른 복습"},
  R:{}, rx:{}, js:{}, seen:{}, h:null, B:null, first:true, pt:0, tk:0, pan:false, grp:"", from:"", sent:{}, gem:false, gv:null, mapSt:"", _mb:null, dayAt:0, dayBusy:false, cls:null, wkOpen:false, _kl:null, _dD:null, _dL:null, keyOn:false,
  E(s){ return String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]); },
  $(id){ return document.getElementById(id); },
  K(){ try{ return HyBoss.kids()||{}; }catch(e){ return {}; } },
  T(){ try{ return HyBoss.teams()||{}; }catch(e){ return {}; } },
  dk(){ try{ return HyDay.key(); }catch(e){ return new Date().toISOString().slice(0,10); } },
  hm(t){ const d=new Date(t); return d.getHours()+":"+String(d.getMinutes()).padStart(2,"0"); },
  dur(ms){ const s=Math.max(0, Math.round(ms/1000)); return s<60 ? s+"초" : Math.floor(s/60)+"분"+(s%60 ? " "+(s%60)+"초" : ""); },
  nm(id, r){ const x=this.K()[id]; return String((x && x.n) || (r && r.n) || "?").replace(/^👤\s*/,""); },
  tn(t){ const o=this.T()[t]; return o ? ((o.e||"")+" "+o.n).trim() : ""; },
  /* 이 기기 · 오늘 셈 (💎+5 말 · 보낸 보석 · 보낸 코인) */
  cnt(key, k, add){ const d=this.dk(); let o=null; try{ o=JSON.parse(localStorage.getItem(key)); }catch(e){} if(!o || typeof o!=="object" || o.d!==d || !o.k) o={d, k:{}};
    if(add){ o.k[k]=(o.k[k]|0)+add; try{ localStorage.setItem(key, JSON.stringify(o)); }catch(e){} } return o.k[k]|0; },
  MSG(){ return (window.HYNOW && HYNOW.E) || {clap:["👏","잘하고 있어!"], tip:["💡","천천히 다시 읽어 봐"], come:["🙋","선생님한테 와 볼래?"], bye:["🌙","오늘은 여기까지!"]}; },

  /* ── 듣기 (관리 화면 open → close) ── */
  listen(B){ if(B) this.B=B; if(this.h) return; this.first=true; this.R={}; this.rx={}; this.js={}; this.hid=false; this.visW();
    try{ this.h=FB.listen("/hy/now", v=>this.got(v), {prio:1}); }catch(e){ console.error(e); }
    clearInterval(this.tk); this.tk=setInterval(()=>this.tick(), this.C.TICK); this.day(true); this.paint();
    if(!this.keyOn){ this.keyOn=true; document.addEventListener("keydown", e=>{ if(e.key!=="Escape") return; if(this.tvOn){ this.tv(false); e.stopPropagation(); } else if(this.gv){ this.popX(); e.stopPropagation(); } else if(this.pan && !(this.dock && this.B && this.B.tab && this.B.tab()==="today")){ this.show(false); e.stopPropagation(); } }, true); } },   /* (v753 P1-H) 📺 TV 먼저 · 🏠 오늘에 붙은 판은 Esc 로 안 닫힘 */
  stop(){ try{ this.h && this.h.close(); }catch(e){} this.h=null; this.hid=false; clearInterval(this.tk); this.tk=0; clearTimeout(this.pt); this.pt=0; this.R={}; this.rx={}; this.js={}; this.from=""; this.show(false); this.popX(); this.tv(false); },
  got(v){ const now=Date.now(), R=(v && typeof v==="object") ? v : {};
    Object.keys(R).forEach(id=>{ const r=R[id]; if(!r || typeof r!=="object") return; const js=JSON.stringify(r); if(js===this.js[id]) return; this.js[id]=js;
      const at=+r.at||0; this.rx[id]=(this.first && at && at<=now) ? at : now; this.seen[id]={n:this.nm(id, r), at:this.rx[id]}; });   /* (P1 고침) 처음 받은 줄 = 그 줄의 시각(얼마나 오래됐든) — 예전엔 10분 넘은 남은 줄(지우기 실패 · 꺼진 탭)이 열 때마다 60초 동안 「지금」으로 보였음 · 시각이 없거나 앞선 줄만 지금 */
    Object.keys(this.js).forEach(id=>{ if(!(id in R)){ delete this.js[id]; delete this.rx[id]; } });
    this.R=R; this.first=false; this.soon(); },
  soon(){ if(this.pt) return; this.pt=setTimeout(()=>{ this.pt=0; this.paint(); }, this.C.PAINT); },
  tick(){ const B=this.B; if(!B || !B.on() || document.hidden) return; this.paint(); if(this.pan || B.kidK()) this.day(); },
  /* (P1 고침) 관리 탭 · 앱이 숨으면 쉼 — /hy/now 듣기를 닫고 5초 tick · /hy/day 1분 · 마을 대화 30초 읽기도 안 함 (PC 는 🏠 판이 늘 붙어 있어 뒤 탭에서 하루 종일 받았음)
     다시 보이면 한 번 새로: 같은 자리 다시 듣기(처음 받은 줄 규칙 · 그동안 보이던 줄은 그대로 두었다 바꿈) · 오늘 기록 · 그림 */
  visW(){ if(this.visOn) return; this.visOn=true; document.addEventListener("visibilitychange", ()=>{ try{
      if(document.hidden){ if(!this.h) return; try{ this.h.close(); }catch(e){} this.h=null; this.hid=true; clearInterval(this.tk); this.tk=0; return; }
      if(!this.hid || this.h) return; this.hid=false; const B=this.B; if(!B || !B.on()) return; this.first=true; this.js={};
      try{ this.h=FB.listen("/hy/now", v=>this.got(v), {prio:1}); }catch(e){ console.error(e); } clearInterval(this.tk); this.tk=setInterval(()=>this.tick(), this.C.TICK); this.day(true); this.paint(); }catch(e){ console.error(e); } }); },
  /* (v788) 🏠 오늘 맨 위 — 지금 막힌 아이(최대 3명)를 바로 도와주기 · PC 는 오른쪽 「지금 접속」 칸에 이미 있어 안 보임 */
  tdHtml(){ try{ if(this.dock && this.pan) return ''; const L=this.model().sos, now=Date.now(); if(!L.length) return ''; return '<section class="adCard noAcc tdSos"><h3>🆘 지금 막힌 아이<small>'+L.length+'명 · 💡 = 「천천히 다시 읽어 봐」 쪽지</small></h3>'+L.slice(0,3).map(o=>this.sosLine(o, now)).join('')+(L.length>3 ? '<button class="a2More" type="button" data-ad="nwOpen">나머지 '+(L.length-3)+'명 더 보기</button>' : '')+'</section>'; }catch(e){ return ''; } },
  tdPaint(){ const el=this.$("tdSos"); if(!el) return; const h=this.tdHtml(); if(el._h!==h){ el._h=h; el.innerHTML=h; } },
  paint(){ const B=this.B; if(!B || AdHold.wait("now", ()=>this.paint())) return; try{ this.band(); this.tdPaint(); if(this.pan) this.panPaint(); if(this.tvOn) this.tvPaint(); const k=B.kidK(); if(k){ if(!!this.one(k)!==this._kl) B.kidSheet(); else this.kidPaint(k); } }catch(e){ console.error(e); } },
  /* 오늘 하루 기록(/hy/day/<오늘>) — 노랑 · ⏰ 막대 · 「마지막」 · 판이 열렸거나 아이 한 장일 때 1분마다 */
  day(force){ const now=Date.now(); if(this.dayBusy || (!force && (document.hidden || now-this.dayAt<this.C.DAYRE))) return; this.dayBusy=true; this.dayAt=now; const dk=this.dk();
    FB.get("/hy/day/"+dk, true).then(D=>{ HyDay.D[dk]=(D && typeof D==="object") ? D : (HyDay.D[dk]||{}); }, ()=>{}).then(()=>{ this.dayBusy=false; this.soon(); }); },
  dayL(){ const D=(HyDay.D||{})[this.dk()]; if(this._dD!==D){ this._dD=D; try{ this._dL=D ? HyDay.merge(D) : null; }catch(e){ this._dL=null; } } return this._dL; },
  dayX(id, n){ const L=this.dayL(); if(!L) return null; const nk=String(n||"").replace(/^👤\s*/,"").trim().toLowerCase();
    return L.find(x=>(x.ks||[]).indexOf(id)>=0) || L.find(x=>String(x.n||"").replace(/^👤\s*/,"").trim().toLowerCase()===nk) || null; },
  townMin(x){ if(!x) return 0; try{ return HyDay.spans(x).filter(s=>s.k==="m" && !s.old).reduce((a,s)=>a+Math.round((s.b-s.a)/60000), 0); }catch(e){ return 0; } },
  yel(id, n){ const x=this.dayX(id, n); if(!x) return false; let st=(x.s|0)>0; if(!st){ try{ st=HyDay.spans(x).some(s=>s.k==="s"); }catch(e){} } return !st && this.townMin(x)>=30; },

  /* ── 지금 줄 ── */
  rows(){ const now=Date.now(), K=this.K(), out=[];
    Object.keys(this.R||{}).forEach(id=>{ const r=this.R[id]; if(!r || typeof r!=="object" || now-(this.rx[id]||0)>this.C.STALE) return;
      const li=+r.li||0, ref=Math.max(+r.at||0, li), idle=r.w==="h" || !this.G[r.w] || r.w==="z" || (li>0 && ref-li>this.C.IDLE);
      const x=(r.x && typeof r.x==="object") ? r.x : null, sos=!idle && r.w==="s" && !!x && (x.k===1 || x.k===2), n=this.nm(id, r);
      out.push({id, r, n, t:r.t || (K[id]||{}).t || "", g:idle ? "z" : r.w, sos, x, yel:!idle && this.yel(id, n)}); });
    return out.sort((a,b)=>(b.sos-a.sos) || String(a.n).localeCompare(b.n)); },
  one(k){ return k ? (this.rows().find(o=>o.id===k) || null) : null; },
  model(){ const L=this.rows(), by={s:[], m:[], r:[], c:[], z:[]}; L.forEach(o=>by[o.g].push(o)); return {L, by, N:L.length-by.z.length, sos:L.filter(o=>o.sos)}; },
  lastSeen(){ let b=null; Object.keys(this.seen).forEach(id=>{ const s=this.seen[id]; if(s && (!b || s.at>b.at)) b=s; }); if(b) return b;
    (this.dayL()||[]).forEach(x=>{ const la=+x.la||0; if(la && (!b || la>b.at)) b={n:String(x.n||"").replace(/^👤\s*/,""), at:la}; }); return b; },
  appr(){ try{ const A=window.AcctAdm; return A && typeof A.pendN==="function" ? (A.pendN(this.B && this.B.tk())|0) : 0; }catch(e){ return 0; } },

  /* ── 🟢 띠 (.adTop 머리 줄 밑 · ⚠️ 띠와 탭 위) ── */
  band(B){ if(B) this.B=B; B=this.B; if(!B) return; const hd=document.querySelector("#shAdmin .adHead"); if(!hd) return; let w=this.$("adNowB");
    try{ const now=Date.now(); if(B.ok() && B.tk && B.tk() && now-(HyChatT._rpAt||0)>5*60000){ HyChatT._rpAt=now; HyChatT.tk=HyChatT.tk||B.tk(); HyChatT.call({type:"chatRep"}).then(r=>{ if(r && r.ok){ HyChatT.rep=r.list||[]; this.band(); } }); } }catch(e){}   /* (v754 P4-D) 🚩 알린 말 수 — 관리 화면을 열 때 · 5분마다 */
    if(!B.ok()){ if(w) w.hidden=true; return; }
    if(!w){ w=document.createElement("div"); w.id="adNowB"; w.className="nwBarW"; w.addEventListener("click", e=>this.click(e)); }
    if(w.previousElementSibling!==hd) hd.parentNode.insertBefore(w, hd.nextSibling);
    w.hidden=false; const h=this.barHtml()+(B.wd && B.wd() ? this.xHtml() : ''); if(w._h!==h){ w._h=h; w.innerHTML=h; } },   /* (v753 P1-H) PC · 가로 패드는 띠 오른쪽에 📺 · 👏 */
  barHtml(){ const M=this.model(), E=this.E, by=M.by, up=!!(this.h && this.h.up && this.h.up()), ap=this.appr();
    let cl=""; if(typeof this.cls==="function"){ try{ cl=this.cls()||""; }catch(e){} }
    const apv=ap>0 ? '<span class="apv" data-ad="nwAppr" role="button" title="새 기기 승인 기다림">🔐<span class="lg"> 승인</span> '+ap+'</span>' : '';
    const ot=ap>0 ? 0 : (()=>{ try{ const A=window.AcctAdm; return A && typeof A.openTil==="function" ? (+A.openTil()||0) : 0; }catch(e){ return 0; } })(), od=ot ? new Date(ot) : null;   /* (v753 P1-F) 「처음 기기 승인 없이」 켜진 동안 회색 🔓 칩 (누르면 ⚙️ 🔐 계정) */
    const opv=od ? '<span class="opv" data-ad="nwOpenAc" role="button" title="처음 기기도 승인 없이 들어가는 중">🔓<span class="lg"> 승인 없이</span> ~'+(od.getMonth()+1)+'/'+od.getDate()+'</span>' : '';
    let inner;
    if(M.N){ inner='<i></i><b>지금 '+M.N+'명</b>'+[["s","📖"],["m","🏡"],["r","🏃"],["c","⚔️"]].filter(([g])=>by[g].length).map(([g,ic])=>'<span class="s">·</span><span class="c">'+ic+' '+by[g].length+'</span>').join('')+(M.sos.length ? '<span class="sos">🆘 '+M.sos.length+'</span>' : ''); }
    else { const ls=this.lastSeen(); inner='<i></i><b>지금 0명</b><span class="s">·</span><span class="lt">'+(ls ? '마지막 '+this.hm(ls.at)+' '+E(ls.n) : up ? '아직 들어온 아이가 없어요' : '확인 중…')+'</span>'; }
    const rn=(()=>{ try{ return HyChatT.repN(); }catch(e){ return 0; } })(), rpv=rn>0 ? '<span class="apv rpv" data-ad="nwChRep" role="button" title="아이가 선생님께 알린 채팅">🚩<span class="lg"> 알린 말</span> '+rn+'</span>' : '';   /* (v754 P4-D) */
    return '<button class="nwBar'+(M.N?'':' off')+'" type="button" data-ad="nwOpen" aria-label="지금 접속 자세히">'+inner+'<span class="sp"></span>'+cl+rpv+apv+opv+'<span class="ch">›</span></button>'; },

  /* ── 지금 접속 판 ── */
  show(on){ let S=this.$("adNowSh"); if(!on){ const was=this.pan; this.pan=false; if(S) S.hidden=true; if(was && this.B && this.B.fit) this.B.fit(); return; }
    const B=this.B; if(!B || !B.ok()) return;
    if(!S){ const P=document.querySelector("#shAdmin .sheetIn"); if(!P) return; S=document.createElement("div"); S.id="adNowSh"; S.className="nwSh"; S.hidden=true;
      S.innerHTML='<div class="nwDim" data-ad="nwX"></div><div class="nwPan" role="dialog" aria-label="지금 접속"><div class="n3Grab"></div><div class="n3Hd" id="nwHd"></div><div id="nwSos"></div><div class="n3G" id="nwGs"></div><div id="nwTw"></div><p class="n3Ft" id="nwFt"></p></div>';
      S.addEventListener("click", e=>this.click(e)); P.appendChild(S); }
    const ph=B.ph(), wd=B.wd ? B.wd() : (!ph && innerWidth>=1100); S.classList.toggle("ph", ph); S.classList.toggle("pad", !ph && !wd); S.classList.toggle("pc", !ph && wd);
    this.dock=!ph && wd; S.classList.toggle("dock", this.dock);   /* (v753 P1-H) PC · 가로 패드(1100↑) = 서랍 대신 오른쪽 칸에 붙음 (관리 wdFit 이 자리를 잡음 · 겹침 없음) */
    const was=S.hidden; this.pan=true; S.hidden=false; this.panPaint(); this.day(); if(B.fit) B.fit();
    if(was){ const p=S.querySelector(".nwPan"); if(p) p.scrollTop=0; if(!this.dock){ try{ S.querySelector("#nwHd .x").focus({preventScroll:true}); }catch(e){} } } },
  panPaint(){ const S=this.$("adNowSh"); if(!S || S.hidden) return; const M=this.model(), now=Date.now(), set=(id,h)=>{ const el=this.$(id); if(el && el._h!==h){ el._h=h; el.innerHTML=h; } };
    const gs=["s","m","r","c","z"].filter(g=>M.by[g].length); if(this.grp && !M.by[this.grp].length) this.grp="";
    set("nwHd", '<i></i><b>지금 접속 '+M.N+'명</b><small>· '+this.hm(now)+'</small><span class="sp"></span><button class="x" type="button" data-ad="nwX" aria-label="닫기">✕</button>');
    set("nwSos", M.sos.map(o=>this.sosLine(o, now)).join(''));
    const ls=this.lastSeen();
    set("nwGs", gs.length ? gs.map(g=>this.grpHtml(g, M.by[g])).join('') : '<p class="n3No">지금 게임을 켠 아이가 없어요'+(ls ? '<small>마지막 '+this.hm(ls.at)+' '+this.E(ls.n)+'</small>' : '')+'</p>');
    set("nwTw", this.grp==="m" ? this.town(M.by.m) : '');
    set("nwFt", gs.length ? '묶음을 누르면 아이마다 자세히'+(M.by.z.length ? ' · 💤 는 '+M.N+'명에 안 셈' : '') : '아이 기기가 15초마다 알려 줘요 · 1분 넘게 소식이 없으면 빠져요'); },
  /* (P1 고침) 막힌 지 얼마나 — x.s(아이 기기 시계)를 선생님 시계에서 빼지 않음: (아이가 쓴 때 at − x.s) = 같은 시계끼리 + 받은 뒤 지난 선생님 시간 · 0 ~ 3시간 밖이면 안 보임 */
  sDur(o, now){ const r=o.r||{}, x=o.x||{}, s=+x.s||0, at=+r.at||0; if(!s) return -1; const d=(at>=s ? at-s : 0)+Math.max(0, now-(this.rx[o.id]||now)); return d>=0 && d<=3*3600e3 ? d : -1; },
  sosLine(o, now){ const E=this.E, x=o.x||{}, s=this.sDur(o, now), sn=this.sent[o.id];
    return '<div class="n3Sos" data-ad="nwKid" data-k="'+E(o.id)+'" role="button"><span class="t">🆘 <b>'+E(o.n)+'</b>'+(x.w ? ' · <u>'+E(x.w)+'</u>' : '')+' '+(x.k===2 ? '2번 틀림' : '오래 고민')+'</span>'+(s>=0 ? '<span class="tm">'+this.dur(s)+'</span>' : '')
      +'<button class="go" type="button" data-ad="nwTip" data-k="'+E(o.id)+'">'+(sn && sn.e==="tip" && now-sn.at<60000 ? '✓ 보냄' : '💡 말')+'</button></div>'; },
  gSum(g, L){ const cnt=f=>{ const c={}, o=[]; L.forEach(x=>{ const v=f(x); if(!v) return; if(!c[v]){ c[v]=0; o.push(v); } c[v]++; }); return o.sort((a,b)=>c[b]-c[a]).map(v=>[v, c[v]]); };
    if(g==="s"){ const A=cnt(o=>[this.MS[o.r.m]||"", o.r.d||""].filter(Boolean).join(" · ")); return A.length ? A[0][0]+(A.length>1 ? " 외" : "") : ""; }
    if(g==="m") return cnt(o=>o.r.d||"🏝 My Town").map(([v,n])=>v+" "+n).join(" · ");
    if(g==="r"){ if(L.length===1){ const r=L[0].r; return [r.d||"", r.sc ? Number(r.sc).toLocaleString("ko-KR")+"점" : ""].filter(Boolean).join(" · "); } return cnt(o=>o.r.d||"").map(([v])=>v).join(" · "); }
    if(g==="c") return cnt(o=>o.r.d||"").map(([v,n])=>v+(n>1 ? " "+n : "")).join(" · ");
    return "2분 넘게 손 안 댐"; },
  grpHtml(g, L){ const E=this.E, G=this.G[g], op=this.grp===g;
    const hd='<div class="h"><span class="ic">'+G[0]+'</span><b>'+G[1]+' '+L.length+'</b><small>'+E(this.gSum(g, L))+'</small><span class="ch">›</span></div>';
    if(!op) return '<button class="n3C'+(g==="z"?' z':'')+'" type="button" data-ad="nwGrp" data-g="'+g+'" aria-expanded="false">'+hd+'<div class="nm">'+L.map(o=>'<span'+(o.sos?' class="r"':o.yel?' class="y"':'')+'>'+(o.sos?'🆘 ':'')+E(o.n)+(o.yel?' <small>공부 0</small>':'')+'</span>').join('')+'</div></button>';
    return '<div class="n3C op'+(g==="z"?' z':'')+'"><button class="n3H" type="button" data-ad="nwGrp" data-g="'+g+'" aria-expanded="true">'+hd+'</button>'+L.map(o=>this.kRow(g, o)).join('')+'</div>'; },
  dots(h){ h=String(h||"").replace(/[^01]/g,"").slice(-10); while(h.length<10) h="n"+h; return '<span class="dt">'+h.split("").map(c=>'<i'+(c==="0"?' class="x"':c==="n"?' class="n"':'')+'></i>').join('')+'</span>'; },
  kRow(g, o){ const E=this.E, r=o.r, k=E(o.id); let mid;
    if(g==="s") mid=(r.q && r.tot ? '<small>'+(r.q|0)+'/'+(r.tot|0)+'</small>'+this.dots(r.h) : '<small>'+E([this.MS[r.m]||"공부", r.d||""].filter(Boolean).join(" · "))+'</small><span class="dt"></span>');
    else if(g==="m") mid='<small>'+E(r.d||"🏝 My Town")+(Array.isArray(r.f) && r.f.length ? ' · 👥 '+E(r.f.slice(0,3).join("·")) : '')+'</small><span class="dt"></span>';
    else if(g==="r") mid='<small>'+E(r.d||"달리기")+(r.sc ? ' · '+Number(r.sc).toLocaleString("ko-KR")+'점' : '')+'</small><span class="dt"></span>';
    else if(g==="c") mid='<small>'+E(r.d||"수업 게임")+'</small><span class="dt"></span>';
    else { const li=+r.li||0, ref=Math.max(+r.at||0, li); mid='<small>'+(r.w==="h" ? '첫 화면' : E(r.d||""))+(li && ref-li>=60000 ? ' · '+Math.round((ref-li)/60000)+'분째 쉼' : '')+'</small><span class="dt"></span>'; }
    return '<div class="n3K'+(o.sos?' r':'')+'"><button class="nk" type="button" data-ad="nwKid" data-k="'+k+'">'+(o.sos?'🆘 ':'')+E(o.n)+(o.yel?' <em>공부 0</em>':'')+'</button>'+mid
      +(o.sos ? '<button class="mini" type="button" data-ad="nwTip" data-k="'+k+'" aria-label="💡 천천히 다시 읽어 봐 보내기">💡</button>' : '<button class="mini" type="button" data-ad="nwKid" data-k="'+k+'" aria-label="자세히 · 말 보내기">💬</button>')+'</div>'; },

  /* ── 🏡 My Town 지금 (지도 = proto/isle-map5.js 를 처음 한 번 받음 · 못 받으면 목록만) ── */
  town(L){ const E=this.E, by={}; L.forEach(o=>{ const d=String(o.r.d||"🏝 My Town"); (by[d]=by[d]||[]).push(o); });
    const P=Object.keys(by).sort((a,b)=>by[b].length-by[a].length), Y=L.filter(o=>o.yel), mp=this.mapHtml(L);
    let h='<div class="mtC"><h4>🏡 My Town 지금 · '+L.length+'명<small>15초마다</small></h4>'+(mp ? '<div class="mtMapW">'+mp+'</div>' : '');
    h+='<div class="mtL">'+P.map(d=>{ const m=d.match(/^(\S+)\s+(.+)$/), emo=m && !/[가-힣A-Za-z0-9]/.test(m[1]);
      return '<div class="mtR">'+(emo ? m[1] : '📍')+' <b>'+E(emo ? m[2] : d)+'</b><span>— '+by[d].map(o=>E(o.n)).join(' · ')+'</span><span class="n">'+by[d].length+'명</span></div>'; }).join('')+'</div>';
    h+=Y.map(o=>'<div class="mtY"><div><b>'+E(o.n)+'</b> — 오늘 공부 0 · My Town '+this.townMin(this.dayX(o.id, o.n))+'분</div><button class="mini" type="button" data-ad="nwKid" data-k="'+E(o.id)+'">💬 말 보내기</button></div>').join('');
    const V=this.vcLines();
    h+='<div class="mtV"><h5>💬 채팅 방금<button class="lnk" type="button" data-ad="nwVcAll">전체 보기 ›</button></h5>'+(V===null ? '<p><span class="nn">불러오는 중…</span></p>' : V.length ? V.map(x=>'<p><small>'+this.hm(+x.at||0)+'</small><b>'+E(String(x.n||"?").slice(0,12))+'</b><span>'+E(String(x.m).slice(0,60))+'</span></p>').join('') : '<p><span class="nn">오늘 한 말이 아직 없어요</span></p>')+'</div>';
    return h+'</div>'; },
  /* (v757) 학원 채팅 마지막 3마디 — 시트 서버로 읽으니 2분에 한 번만 */
  vcLines(){ const C=HyChatT; if(!C.busy && !document.hidden && C.tk && C.kind==="a" && C.d===0 && Date.now()-(C.at||0)>=120000) Promise.resolve(C.load()).then(()=>this.soon());
    return C.last3 || (C.tk && !C.err ? null : []); },
  mapLoad(){ if(this.mapSt) return; this.mapSt="load";
    try{ const s=document.createElement("script"); s.src="proto/isle-map5.js"; s.onload=()=>{ this.mapSt=window.ISLE_MAP5 ? "ok" : "fail"; this.soon(); }; s.onerror=()=>{ this.mapSt="fail"; this.soon(); }; document.head.appendChild(s); }catch(e){ this.mapSt="fail"; } },
  /* 섬 · 둘레 섬 · 호수 · 다리 · 도심 · 밭 · 길 · 광장 · 곳 이름 (게임 mapV5 와 같은 색 · 한 번만 만듦) */
  mapBase(){ if(this._mb) return this._mb; const M=window.ISLE_MAP5, f=n=>Math.round(n*10)/10; let a0=1e9, b0=1e9, a1=-1e9, b1=-1e9;
    M.isles.forEach(q=>{ a0=Math.min(a0,q.cx-q.R); b0=Math.min(b0,q.cz-q.R); a1=Math.max(a1,q.cx+q.R); b1=Math.max(b1,q.cz+q.R); });
    a0=Math.min(a0,-80); a1=Math.max(a1,78); b0=Math.min(b0,-72); b1=Math.max(b1,66);
    const isl=(pts,c)=>'<polygon points="'+pts.join(' ')+'" fill="'+c+'" stroke="#f3e2a6" stroke-width="3.2" stroke-linejoin="round"/>'; let g='';
    { const pts=[]; for(let k=0;k<96;k++){ const a=k/96*Math.PI*2, r=M.edge(a); pts.push(f(M.island.cx+Math.cos(a)*r)+','+f(M.island.cz+Math.sin(a)*r)); } g+=isl(pts,'#a6db7f'); }
    M.isles.forEach(q=>{ const pts=[]; for(let k=0;k<48;k++){ const a=k/48*Math.PI*2, r=q.R*(1+.035*Math.sin(3*a+q.s)+.025*Math.sin(5*a+q.s*2)); pts.push(f(q.cx+Math.cos(a)*r)+','+f(q.cz+Math.sin(a)*r)); } g+=isl(pts, q.lock?'#cfd8c6':'#a6db7f'); });
    const S=M.spots||{}; if(S.lake) g+='<ellipse cx="'+f(S.lake.x)+'" cy="'+f(S.lake.z)+'" rx="'+f(S.lake.rx)+'" ry="'+f(S.lake.rz)+'" fill="#6cc8ea"/>';
    (M.links||[]).forEach(b=>{ g+='<line x1="'+b[0]+'" y1="'+b[1]+'" x2="'+b[2]+'" y2="'+b[3]+'" stroke="#b07a40" stroke-width="'+f((b[4]||1.5)*1.1)+'" stroke-linecap="round"/>'; });
    if(M.city) M.city.blocks.forEach(B=>{ g+='<rect x="'+f(B.x0)+'" y="'+f(B.z0)+'" width="'+f(B.x1-B.x0)+'" height="'+f(B.z1-B.z0)+'" rx="1.5" fill="#e9e1f2" stroke="#c9bfd8" stroke-width=".6"/>'; });
    if(M.fields) M.fields.slots.forEach(F=>{ g+='<rect x="'+f(F.x-2.8)+'" y="'+f(F.z-2.3)+'" width="5.6" height="4.6" rx=".8" fill="#c8a066" opacity=".75"/>'; });
    Object.keys(M.roads||{}).forEach(k=>{ const r=M.roads[k]; g+='<polyline points="'+r.p.map(q=>f(q[0])+','+f(q[1])).join(' ')+'" fill="none" stroke="'+(r.asph?'#8a8f9a':'#e8d3a0')+'" stroke-width="'+f(r.asph?r.w*.85:r.w*.7)+'" stroke-linecap="round" stroke-linejoin="round"/>'; });
    (M.hoods||[]).forEach(H=>{ g+='<polyline points="'+H.p.map(q=>f(q[0])+','+f(q[1])).join(' ')+'" fill="none" stroke="#e8d3a0" stroke-width="1.3" stroke-linecap="round"/>'; });
    if(M.plaza) g+='<circle cx="0" cy="0" r="'+f(M.plaza.r)+'" fill="#f3e6c4" stroke="#e0c98e" stroke-width=".8"/>';
    const PL=[["🏙","도심",14,-30],["🎓","배움 언덕",-34,-40],["🏘","1~3동",-46,18],["🏘","4~6동",46,18],["🌾","텃밭 섬",-108,16],["⛏","광산 섬",0,-94],["🏖","등대 섬",0,74]];
    if(S.vil) PL.push(["🍄","버섯 마을",S.vil[0],S.vil[1]]); if(S.lake) PL.push(["🎣","호수 섬",S.lake.x,S.lake.z-13]); if(S.park) PL.push(["🎡","놀이 섬",S.park.x,S.park.z]);
    PL.forEach(p=>{ g+='<text class="pl" x="'+f(p[2])+'" y="'+f(p[3])+'">'+p[0]+' '+p[1]+'</text>'; });
    return (this._mb={vb:[f(a0-3), f(b0-5), f(a1-a0+6), f(b1-b0+10)].join(' '), g}); },
  mapHtml(L){ if(!window.ISLE_MAP5){ this.mapLoad(); return this.mapSt==="fail" ? '' : '<p class="mtNo">🗺 지도 불러오는 중…</p>'; }
    let b; try{ b=this.mapBase(); }catch(e){ console.error(e); return ''; }
    const E=this.E, f=n=>Math.round(n*10)/10, S=this.$("adNowSh"), Kz=S && S.classList.contains("ph") ? 1.6 : S && S.classList.contains("pc") ? 1.3 : 1.0, CO=["#ff8a3d","#25a865","#5b8cff","#b07cff","#e8485e"], G=[];
    L.forEach(o=>{ const p=o.r.p; if(!Array.isArray(p) || !isFinite(p[0]) || !isFinite(p[1])) return; const c=G.find(q=>(q.x-p[0])*(q.x-p[0])+(q.z-p[1])*(q.z-p[1])<100); if(c) c.L.push(o); else G.push({x:+p[0], z:+p[1], L:[o]}); });
    const dot=(q,i)=>{ const x=q.x, z=q.z, n=q.L.length, t=n>1 ? String(n) : String(q.L[0].n).slice(0,1), lb=q.L.slice(0,2).map(o=>o.n).join('·')+(n>2 ? ' 외' : ''), K=Kz, wl=Math.min(16, lb.length);
      return '<g class="kd" data-n="'+n+'"><circle cx="'+f(x)+'" cy="'+f(z)+'" r="'+f(8.6*K)+'" fill="#fff" opacity=".55"/><circle cx="'+f(x)+'" cy="'+f(z)+'" r="'+f(7*K)+'" fill="'+CO[i%CO.length]+'" stroke="#fff" stroke-width="'+f(1.8*K)+'"/><text class="kt" style="font-size:'+f(8*K)+'px" x="'+f(x)+'" y="'+f(z+3*K)+'">'+E(t)+'</text>'
        +'<rect x="'+f(x-(wl*3.6+4)*K)+'" y="'+f(z+9*K)+'" width="'+f((wl*7.2+8)*K)+'" height="'+f(11*K)+'" rx="'+f(5.5*K)+'" fill="#2a1650"/><text class="kn" style="font-size:'+f(7.2*K)+'px" x="'+f(x)+'" y="'+f(z+17.3*K)+'">'+E(lb)+'</text></g>'; };
    return '<svg class="mtMap" viewBox="'+b.vb+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="My Town 지도 · 아이 '+L.length+'명">'+b.g+G.map(dot).join('')+'</svg>'; },

  /* ── 한 아이 지금 (관리 kidSheet 가 부름) — 겉(바뀌는 일이 드묾)은 kid() · 속(#nwKN · 15초마다 바뀜)은 kidPaint() 가 따로 그려서 아래 이번 주 칸(고르기 등)은 그대로 ── */
  kid(k, B){ if(B) this.B=B; const E=this.E, o=this.one(k), x=this.K()[k]||{}, tn=this.tn(x.t || (o && o.t)); this._kl=!!o;
    const top=(tn ? '<span class="knCl">'+E(tn)+'</span>' : '')+'<span class="knSt" id="nwKSt" hidden></span>';
    const give='<div class="gvRow"><span class="lb">주기</span>'+[["hw","📝","숙제"],["rv","🔁","복습"],["gem","💎","보석"],["coin","🪙","코인"]].map(([g,ic,t])=>'<button type="button" data-ad="nwGive" data-g="'+g+'" data-k="'+E(k)+'"><i>'+ic+'</i>'+t+'</button>').join('')+'</div>';
    const wk=v=>{ if(!o) return v; const m=this.B && this.B.km(k), s=m ? [m.days!=null ? '이번 주 '+m.days+'일' : '', m.acc!=null ? '정답률 '+Math.round(m.acc)+'%' : '', m.hw && m.hw.tot!=null ? '숙제 '+m.hw.done+'/'+m.hw.tot : ''].filter(Boolean).join(' · ') : '';
      return '<details class="knWk"'+(this.wkOpen?' open':'')+'><summary data-ad="nwWk"><span><span class="t">📅 이번 주 기록</span>'+(s ? '<small>'+E(s)+'</small>' : '')+'</span><b>›</b></summary>'+v+'</details>'; };
    return {top, give, live:!!o, wk}; },
  stTxt(o){ const r=o.r; return '<i></i>'+(o.g==="s" ? '지금 📖 '+this.E(this.MS[r.m]||"공부") : o.g==="m" ? '지금 🏡 My Town' : o.g==="r" ? '지금 🏃 달리기' : o.g==="c" ? '지금 '+this.E(r.d||"⚔️ 수업") : '💤 쉬는 중'); },
  kidPaint(k){ const el=this.$("nwKN"); if(!el || !k) return; const o=this.one(k), st=this.$("nwKSt");
    if(st){ const t=o ? this.stTxt(o) : ""; st.hidden=!t; st.classList.toggle("z", !!(o && o.g==="z")); if(st._h!==t){ st._h=t; st.innerHTML=t; } }
    const h=o ? this.kidNow(o) : this.kidOff(k); if(el._h!==h){ el._h=h; el.innerHTML=h; } },
  kidNow(o){ const now=Date.now(); let h='';
    if(o.g==="s" && o.r.q && o.r.tot) h+=this.grid(o);
    if(o.sos) h+=this.qCard(o, now);
    h+=this.msgCard(o.id, now);
    const bar=this.barOf(o.id, o.n, o.g); if(bar) h+='<div class="knC"><h4>⏰ 오늘 한 일</h4>'+bar+'</div>';
    return h; },
  kidOff(k){ const bar=this.barOf(k, this.nm(k)); return bar ? '<div class="knC"><h4>⏰ 오늘 한 일</h4>'+bar+'</div>' : ''; },
  barOf(id, n, g){ try{ return HyDay.bar(this.dayX(id, n), {live:(g && g!=="z") ? g : ""}); }catch(e){ return ""; } },
  /* 30칸: h = 최근 10문제(1 맞음 · 0 틀림) — 막혀서 두 번 틀린 문제(x.k 2)는 h 끝이 지금 문제 · 10문제보다 앞은 틀린 수(ng)가 h 안에 다 있으면 ✓ */
  grid(o){ const r=o.r, tot=Math.min(30, Math.max(1, r.tot|0)), q=Math.min(tot, Math.max(1, r.q|0)), h=String(r.h||"").replace(/[^01]/g,"").slice(-10), cur=!!(o.x && o.x.k===2) && /0$/.test(h);
    const z=(h.match(/0/g)||[]).length, oldX=Math.max(0, (r.ng|0)-z), last=cur ? q : q-1; let c='';
    for(let i=1;i<=tot;i++){ let cl='';
      if(i<q || (i===q && cur)){ const j=h.length-1-(last-i); cl=j>=0 ? (h[j]==="1" ? "o" : "x") : (oldX ? "u" : "o"); }
      if(i===q) cl+=(cl ? " " : "")+"now";
      c+='<i'+(cl ? ' class="'+cl+'"' : '')+'>'+(/^o/.test(cl) ? '✓' : /^x/.test(cl) ? '✕' : '')+'</i>'; }
    return '<div class="knC"><div class="knSum"><b>'+this.E(r.d||this.MS[r.m]||"공부")+'</b><span>'+q+'번째 / '+(r.tot|0)+'</span><em>맞힘 '+(r.ok|0)+' · 틀림 '+(r.ng|0)+'</em></div><div class="knGrid">'+c+'</div>'
      +'<div class="knLeg"><span><i class="o"></i>맞힘</span><span><i class="x"></i>틀림</span><span><i class="now"></i>지금</span><span><i></i>남음</span></div></div>'; },
  qCard(o, now){ const E=this.E, x=o.x||{}, w=String(x.w||""), s=this.sDur(o, now); let W=null; try{ W=Study.word(w) || Study.word(w.toLowerCase()); }catch(e){} const ko=W && W.ko ? String(W.ko) : "";
    return '<div class="knC knSos"><h4>🆘 지금 문제'+(s>=0 ? '<small>'+this.dur(s)+'째</small>' : '')+'</h4><div class="knQ"><b>'+E(w||"?")+'</b>'+(ko ? ' 의 뜻은?' : '')+'</div>'
      +'<div class="knOp">'+(ko ? '<span class="ok">'+E(ko)+' <small>정답</small></span>' : '')+(x.a && x.a!==ko ? '<span class="x">'+E(x.a)+' <small>'+(x.k===2 ? '✕ 2번' : '✕')+'</small></span>' : x.k===1 ? '<span class="wt">1분 넘게 고르는 중</span>' : '')+'</div></div>'; },
  msgCard(id, now){ const E=this.E, k=E(id), sn=this.sent[id], M=this.MSG(), left=Math.max(0, this.C.GEMS-this.cnt("hyeng_admin_nowgem", id)), on=this.gem && left>0;
    return '<div class="knC"><h4>💬 정해진 말 보내기<small>아이 화면 위에 3초</small></h4><div class="knMsg">'+Object.keys(M).map(e=>'<button type="button" data-ad="nwMsg" data-e="'+e+'" data-k="'+k+'"'+(sn && sn.e===e && now-sn.at<120000 ? ' class="sent"' : '')+'>'+M[e][0]+' '+E(M[e][1])+'</button>').join('')+'</div>'
      +'<button class="knTg'+(on?' on':'')+'" type="button" role="switch" aria-checked="'+on+'" data-ad="nwGemTg"'+(left>0 ? '' : ' disabled')+'><span class="sw"></span>💎+5 같이 보내기 <small>'+(left>0 ? (on ? '켜짐' : '꺼짐')+' · 오늘 '+left+'번 남음' : '오늘 3번 다 보냈어요')+'</small></button>'
      +(sn ? '<div class="knSent">✓ '+((M[sn.e]||["💬"])[0])+(sn.g===5 ? ' 💎+5' : '')+' 보냄 '+this.hm(sn.at)+'<small>아이 화면이 켜져 있으면 20초 안에 떠요</small></div>' : '')+'</div>'; },
  /* 💬 정해진 말 → /hy/msg/<아이>/<id> {e, g:0|5, at} (now.js HYNOW.tell 과 같은 길 · 관리 화면이 now.js 보다 먼저 받혀도 됨) */
  send(id, e){ const B=this.B, M=this.MSG(); if(!id || !M[e]) return; let g=0; if(this.gem && this.cnt("hyeng_admin_nowgem", id)<this.C.GEMS) g=5;
    const tell=gg=>{ try{ return (window.HYNOW && typeof HYNOW.tell==="function") ? HYNOW.tell(id, e, gg) : FB.set("/hy/msg/"+String(id).replace(/[.#$\[\]\/]/g,"")+"/"+FB.id(), {e, g:gg, at:Date.now()}); }catch(x){ return Promise.resolve(false); } };
    /* (v754 P7 · 점검 F7) 💎+5 = 시트 서버 nowMsg 가 한 곳에서 셈(한 아이 하루 3번 · 기기가 여럿이어도) · 옛 서버(v33)면 예전처럼 이 기기에서 */
    let p; if(g && B && B.tk && B.tk() && !(B.need && B.need(34))){   /* 서버가 v34 보다 예전인 줄 알면 바로 예전 길 */ p=Promise.resolve(Online.submit({type:"nowMsg", tk:B.tk(), k:String(id), e, g:5})).then(r=>{ if(r && r.ok){ if(r.cap && B) B.msg("💎 오늘 3번을 다 보내서 말만 갔어요", false); return true; } if(r && r.err==="wait"){ if(B) B.msg("⏳ 같은 아이에게는 1분에 한 번이에요", false); return true; } return tell(5); }, ()=>tell(5)); }   /* 옛 서버(type) · 시트 서버가 안 닿음 = 예전처럼 바로(이 기기 셈) */
    else p=tell(g);
    if(g){ this.cnt("hyeng_admin_nowgem", id, 1); this.gem=false; }
    this.sent[id]={e, g, at:Date.now()}; try{ SFX.click(); }catch(x){}
    if(B) B.msg(M[e][0]+" 「"+M[e][1]+"」"+(g ? " + 💎5" : "")+" — "+this.nm(id, this.R[id])+"에게 보냈어요", true);
    Promise.resolve(p).then(ok=>{ if(ok===false && B) B.msg("⚠️ 말을 못 보냈어요 — 인터넷을 확인해요", false); }, ()=>{}); this.paint(); },

  /* ── 주기 작은 창 (📝 숙제 · 🔁 복습 · 💎 보석 · 🪙 코인) ── */
  popOpen(k, g){ this.gv={k, g, n:10}; this.popPaint(); },
  popX(){ this.gv=null; const P=this.$("adGv"); if(P){ P.hidden=true; P.innerHTML=""; } document.querySelectorAll("#adKidSh .gvRow button.on").forEach(b=>b.classList.remove("on")); },
  popPaint(){ const gv=this.gv; if(!gv) return; let P=this.$("adGv"); if(!P){ const S=document.querySelector("#shAdmin .sheetIn"); if(!S) return; P=document.createElement("div"); P.id="adGv"; P.className="gvW"; P.addEventListener("click", e=>this.click(e)); S.appendChild(P); }
    P.innerHTML='<div class="gvDim" data-ad="nwPopX"></div><div class="gvPop" role="dialog" aria-label="'+this.E(this.nm(gv.k))+'에게 주기">'+this.popHtml()+'</div>'; P.hidden=false;
    document.querySelectorAll("#adKidSh .gvRow button").forEach(b=>b.classList.toggle("on", b.dataset.g===gv.g)); },
  rvWords(k){ const o=this.one(k), m=this.B && this.B.km(k), out=[], add=w=>{ w=String(w||"").trim().toLowerCase(); if(!w || out.indexOf(w)>=0) return; try{ if(!Study.word(w)) return; }catch(e){ return; } out.push(w); };
    if(o && o.x && o.x.w) add(o.x.w); ((m && m.miss)||[]).forEach(add); return out.slice(0,5); },
  popHtml(){ const gv=this.gv, E=this.E, B=this.B, k=gv.k, x=this.K()[k]||{}, n=E(this.nm(k)), ft=(a,b)=>'<p class="ft"><span>'+a+'</span>'+(b ? '<span>'+b+'</span>' : '')+'</p>';
    let h='<div class="grab"></div><div class="hd"><b>'+n+'에게 주기</b><button class="x" type="button" data-ad="nwPopX" aria-label="닫기">✕</button></div>'
      +'<div class="seg">'+[["hw","📝 숙제"],["rv","🔁 복습"],["gem","💎 보석"],["coin","🪙 코인"]].map(([g,t])=>'<button type="button" data-ad="nwSeg" data-g="'+g+'"'+(g===gv.g?' class="on"':'')+'>'+t+'</button>').join('')+'</div>';
    if(gv.g==="gem" || gv.g==="coin"){ const gem=gv.g==="gem", ic=gem ? "💎" : "🪙", A=gem ? [10,30,50] : [10,20,50], sent=this.cnt(gem ? "hyeng_admin_give_g" : "hyeng_admin_give_c", k), old=!gem && B.need(34), rdy=B.ready();
      if(A.indexOf(gv.n)<0) gv.n=A[0];
      h+='<div class="amt">'+A.map(a=>'<button type="button" data-ad="nwAmt" data-n="'+a+'"'+(a===gv.n?' class="on"':'')+'>'+ic+' +'+a+'</button>').join('')+'</div>'
        +'<button class="go" type="button" data-ad="nwGo"'+(old || !rdy ? ' disabled' : '')+'>'+ic+' +'+gv.n+' 보내기</button>'
        +(old ? ft('🪙 코인은 시트 서버가 새 판(v34)이 되면 보낼 수 있어요', '오늘 '+n+'에게 보낸 코인 '+sent) : !rdy ? ft('서버 열쇠가 ✅ 이어야 보낼 수 있어요', '⚙️ 설정 → 🔑 선생님 열쇠')
          : gem ? ft('아이 화면에 「💎 보석 +'+gv.n+'」', '오늘 '+n+'에게 보낸 보석 '+sent) : ft('My Town 을 열 때 받아요 · 아이마다 하루 200 까지', '오늘 '+n+'에게 보낸 코인 '+sent)); }
    else if(gv.g==="rv"){ const ws=this.rvWords(k);
      h+=ws.length ? '<div class="wd">'+ws.map(w=>'<span>'+E(w)+'</span>').join('')+'</div><div class="how">🔁 두 번 맞히기 · '+(ws.length*2)+'문제 <small>· 이번 주 틀린 단어 '+ws.length+'개</small></div><button class="go" type="button" data-ad="nwGo">🔁 '+n+'에게 복습 내기</button>'+ft('아이 Daily 30 지도 맨 위 「📌 복습」으로', '내일까지 나와요')
        : '<p class="how">이번 주 틀린 단어가 아직 없어요 <small>· 시트 기록(이번 주)이 오거나 문제에서 막히면 생겨요</small></p>'; }
    else h+='<p class="how">📝 숙제 탭을 '+n+'에게 맞춰 열어요 <small>· 📒 문법 숙제는 이 아이 한 명에게 · 📌 Stage 숙제는 '+E(this.tn(x.t)||"반")+' 전체에게</small></p><button class="go" type="button" data-ad="nwGo">📝 숙제 내기 칸 열기</button>';
    return h; },
  popGo(){ const gv=this.gv, B=this.B; if(!gv || !B) return; const k=gv.k, x=this.K()[k]||{}, who=String(x.n || (this.R[k]||{}).n || "").trim(); if(!who) return B.msg("이름을 몰라서 못 보내요", false);
    if(gv.g==="gem"){ const n=gv.n; B.post({type:"actAdd", who, k, kind:"보석", value:"+"+n, memo:""}, ()=>{ this.cnt("hyeng_admin_give_g", k, n); B.msg("「"+who+"」에게 💎 +"+n+" 보냈어요", true); if(this.gv) this.popPaint(); }); return; }
    if(gv.g==="coin"){ const n=gv.n; if(!B.ready()) return B.msg("서버 열쇠가 ✅ 이어야 보낼 수 있어요 (⚙️ 설정 → 🔑)", false); B.msg("보내는 중…");
      const bad=r=>B.msg(r && r.err==="kind" ? "🪙 코인은 시트 서버를 새 판(v34)으로 바꾼 뒤에 보낼 수 있어요" : r && (r.err==="nokey" || r.err==="badkey") ? "서버 열쇠를 확인해 주세요" : "보내지 못했어요. 인터넷을 확인하고 다시 눌러 주세요", false);
      let p; try{ p=Online.submit({tk:B.tk(), type:"actAdd", who:B.toWho(who, k), kind:"코인", value:"+"+n, memo:""}); }catch(e){ p=Promise.resolve(null); }
      Promise.resolve(p).then(r=>{ if(r && r.ok){ this.cnt("hyeng_admin_give_c", k, n); B.msg("「"+who+"」에게 🪙 +"+n+" 보냈어요 — My Town 을 열 때 들어가요", true); if(this.gv) this.popPaint(); } else bad(r); }, ()=>bad(null)); return; }
    if(gv.g==="rv"){ const ws=this.rvWords(k); if(!ws.length) return; B.msg("숙제 내는 중…");
      this.hwWords({ws, kid:k, team:x.t||"all", title:"🔁 복습 · 틀린 단어 "+ws.length+"개", due:HyHW.dueOf("1")}, B.msg).then(ok=>{ if(ok){ B.msg("🔁 「"+who+"」에게 복습 숙제를 냈어요 (단어 "+ws.length+"개 · 두 번 맞히기)", true); this.popX(); } }, ()=>B.msg("⚠️ 숙제를 못 냈어요 — 와이파이를 확인하고 다시 눌러 주세요", false)); return; }
    this.popX(); B.hwFor(k); },
  /* 🔁 단어 숙제 내기 — /hy/hw/cur/<id> {kind:'words', set:'@words', ws, goal:2, from:0, to:ws-1, due, title, team, kid?, on, at} (P1-F 단어 숙제와 같은 모양 · P1-F 반 숙제도 이것을 부름)
     o = {ws:[영단어], team, kid?, title?, due?, goal?} · 같은 대상(kid 또는 반)의 앞 단어 숙제는 끝냄 · 옛 게임은 '@words' 를 모르는 책으로 보고 지나침 · 서버에 들어갔는지 다시 읽어 확인 → true/false */
  hwWords(o, msg){ msg=msg||(()=>{}); o=o||{}; const ws=(o.ws||[]).map(w=>String(w).trim().toLowerCase()).filter((w,i,a)=>w && a.indexOf(w)===i).slice(0,12);
    if(!ws.length){ msg("단어가 없어요", false); return Promise.resolve(false); }
    const c={id:"w"+Date.now().toString(36), on:1, kind:"words", set:"@words", ws, goal:(o.goal|0)||2, from:0, to:ws.length-1, team:o.kid ? "all" : (o.team||"all"), due:o.due||HyHW.dueOf("1"), title:String(o.title||"틀린 단어 "+ws.length+"개").slice(0,30), at:Date.now()};
    if(o.kid) c.kid=o.kid; const tOf=y=>y.kid ? "k:"+y.kid : (y.team||"all"), tg=tOf(c);
    return this.hwFresh().then(()=>{ if(HyHW.rdErr){ msg("⚠️ 숙제 목록을 못 읽어서 안 냈어요 — 와이파이를 확인하고 다시 눌러 주세요", false); return false; }
      const old=(HyHW.L||[]).filter(y=>y.on && y.kind==="words" && tOf(y)===tg), next=(HyHW.L||[]).filter(y=>y.on && old.indexOf(y)<0).concat([c]);
      return this.hwPut(next, c, old).then(()=>HyHW.verify(c.id, true)).then(v=>{ if(!v){ const er=(()=>{ try{ return FB.lastErr(); }catch(e){ return null; } })(); msg("⚠️ 숙제가 서버에 저장되지 않았어요"+(er && er.e ? " (오류 "+er.e+")" : "")+" — 와이파이를 확인하고 다시 눌러 주세요", false); return false; }
        HyHW.L=next; HyHW._at=Date.now(); return true; }); }, ()=>false).catch(()=>{ msg("⚠️ 숙제를 못 냈어요 — 와이파이를 확인하고 다시 눌러 주세요", false); return false; }); },
  /* (P1 고침) 숙제 목록 읽기가 진행 중이면(관리 화면을 막 연 때 · 8초까지) 끝날 때까지 기다렸다 새로 읽음 — 예전엔 check() 가 읽기 전 빈 목록을 바로 돌려줘 그것으로 /hy/hw/cur 를 통째로 써서 다른 반 숙제가 지워질 수 있었음 */
  hwFresh(n){ n=n==null ? 40 : n; return HyHW._busy && n>0 ? new Promise(r=>setTimeout(r, 250)).then(()=>this.hwFresh(n-1)) : HyHW.check(true); },
  /* (P1 고침) 이 숙제 칸만 쓰고 바뀌는 앞 숙제(drop) 칸만 지움 (/hy/hw/cur 통째로 안 씀) · 옛 모양(숙제 하나)일 때만 예전처럼 통째로 (next) */
  hwPut(next, c, drop){ if(HyHW._legacy) return HyHW.save(next); const u={}; u[c.id]=c; (drop||[]).forEach(y=>{ if(y && y.id && y.id!==c.id) u[y.id]=null; }); HyHW._legacy=false; return FB.update("/hy/hw/cur", u); },

  /* ── (v753 P1-H · 시안 P1-6) PC · 가로 패드 띠 오른쪽 [📺 TV 로 크게] [👏 모두에게 칭찬] ──
     📺 = 교실 TV 에 「지금 함께 공부 중」 판 — 이름 · 하는 곳 · 진행 막대만 (정답률 · 🆘 · 틀린 답 · 맞힘/틀림 수 · 💤 는 안 보임 · 아이들이 함께 봄)
          requestFullscreen(안 되면 화면을 꽉 채운 겹) · 「✕ 나가기」 · Esc · 15초마다 새로(받는 대로)
     👏 = 지금 접속한 아이 모두에게 /hy/msg {e:'clap', g:0} (💎 없음 · 💎 스위치와 상관없음) · 이 기기에서 5분에 한 번 */
  CP:{MS:300000, K:"hyeng_admin_clap"}, clapAt:0, tvOn:false, tvFs:false, dock:false,
  xHtml(){ const cl=this.clapLeft();
    return '<button class="nwX2 tv" type="button" data-ad="nwTv" aria-label="지금 접속을 TV 로 크게">📺<span class="lg"> TV 로 크게</span></button>'
      +'<button class="nwX2 cp'+(cl>0 ? ' dn' : '')+'" type="button" data-ad="nwClap"'+(cl>0 ? ' title="5분에 한 번 · '+Math.ceil(cl/60000)+'분 뒤에 다시"' : ' title="지금 접속한 아이 모두에게 👏 잘하고 있어! (💎 없음)"')+'>👏<span class="lg">'+(cl>0 ? ' 칭찬 보냄 ✓' : ' 모두에게 칭찬')+'</span></button>'; },
  clapLeft(){ let t=0; try{ t=+localStorage.getItem(this.CP.K)||0; }catch(e){} t=Math.max(t, this.clapAt||0); const left=this.CP.MS-(Date.now()-t); return t && left>0 && left<=this.CP.MS ? left : 0; },
  praiseAll(){ const B=this.B; if(!B) return; const left=this.clapLeft();
    if(left>0){ const s=Math.ceil(left/1000); B.msg("👏 모두에게 칭찬은 5분에 한 번이에요 — "+(s>=60 ? Math.floor(s/60)+"분 " : "")+(s%60 ? (s%60)+"초 " : "")+"뒤에 다시 보낼 수 있어요", false); return; }
    const L=this.model().L.filter(o=>o.g!=="z"), M=this.MSG(); if(!L.length){ B.msg("지금 접속한 아이가 없어요 — 아이 기기가 켜져 있으면 15초 안에 나와요", false); return; }
    const now=Date.now(); this.clapAt=now; try{ localStorage.setItem(this.CP.K, String(now)); }catch(e){}
    const P=L.map(o=>{ const id=o.id; try{ return (window.HYNOW && typeof HYNOW.tell==="function") ? HYNOW.tell(id, "clap", 0) : FB.set("/hy/msg/"+String(id).replace(/[.#$\[\]\/]/g,"")+"/"+FB.id(), {e:"clap", g:0, at:now}); }catch(x){ return Promise.resolve(false); } });
    L.forEach(o=>{ this.sent[o.id]={e:"clap", g:0, at:now}; }); try{ SFX.click(); }catch(e){}
    B.msg((M.clap||["👏"])[0]+" 「"+((M.clap||[0,"잘하고 있어!"])[1])+"」 — 지금 접속한 "+L.length+"명 모두에게 보냈어요 (💎 없음)", true);
    Promise.all(P.map(p=>Promise.resolve(p).then(v=>v!==false, ()=>false))).then(R=>{ const bad=R.filter(x=>!x).length; if(!bad) return;
      if(bad===R.length){ this.clapAt=0; try{ localStorage.removeItem(this.CP.K); }catch(e){} L.forEach(o=>{ if(this.sent[o.id] && this.sent[o.id].at===now) delete this.sent[o.id]; }); }   /* 하나도 못 보냈으면 5분 기다리지 않고 다시 */
      B.msg("⚠️ "+(bad===R.length ? "칭찬을 못 보냈어요" : bad+"명에게는 못 보냈어요")+" — 인터넷을 확인해요", false); this.paint(); });
    this.paint(); },
  tv(on){ let T=this.$("adTv");
    if(!on){ const fs=this.tvFs; this.tvOn=false; this.tvFs=false; if(T){ T.hidden=true; T.innerHTML=""; T._h=""; }
      try{ if(fs || document.fullscreenElement===T || document.webkitFullscreenElement===T){ if(document.exitFullscreen && document.fullscreenElement) document.exitFullscreen().catch(()=>{}); else if(document.webkitExitFullscreen && document.webkitFullscreenElement) document.webkitExitFullscreen(); } }catch(e){} return; }
    if(!this.B || !this.B.ok()) return;
    if(!T){ T=document.createElement("div"); T.id="adTv"; T.className="nwTv"; T.hidden=true; T.setAttribute("role","dialog"); T.setAttribute("aria-label","지금 함께 공부 중 (TV)");
      T.addEventListener("click", e=>{ const b=e.target.closest("[data-ad]"); if(b && b.dataset.ad==="nwTvX") this.tv(false); });
      const fc=()=>{ const el=document.fullscreenElement||document.webkitFullscreenElement; if(el && el===this.$("adTv")){ this.tvFs=true; this.tvFit(); } else if(this.tvOn && this.tvFs) this.tv(false); };   /* 브라우저 Esc 로 전체 화면을 나오면 TV 도 닫음 */
      document.addEventListener("fullscreenchange", fc); document.addEventListener("webkitfullscreenchange", fc); addEventListener("resize", ()=>{ if(this.tvOn) this.tvFit(); }); document.body.appendChild(T); }
    this.tvOn=true; T.hidden=false; T._h=""; this.tvPaint(); this.day();
    try{ const rq=T.requestFullscreen||T.webkitRequestFullscreen; if(rq){ const p=rq.call(T); if(p && p.catch) p.catch(()=>{}); } }catch(e){}   /* 안 되면(옛 사파리 · 막힘) 꽉 찬 겹 그대로 */
    try{ T.querySelector(".tvX").focus({preventScroll:true}); }catch(e){} },
  tvPaint(){ const T=this.$("adTv"); if(!T || T.hidden) return; const h=this.tvHtml(); if(T._h!==h){ T._h=h; T.innerHTML=h; this.tvFit(); } },
  tvFit(){ const T=this.$("adTv"), G=T && !T.hidden && T.querySelector(".tvG"); if(!G || G.classList.contains("tvNo")) return;   /* 카드가 화면에 다 들어가게: 보통 → sm → xs (TV 비율 · 아이 수 따라) */
    const L=["", "sm", "xs"]; for(let i=0;i<L.length;i++){ G.classList.remove("sm", "xs"); if(L[i]) G.classList.add(L[i]); if(G.scrollHeight<=G.clientHeight+1) return; } },
  tvHtml(){ const E=this.E, M=this.model(), ord={s:0, r:1, c:2, m:3}, L=M.L.filter(o=>o.g!=="z").sort((a,b)=>(ord[a.g]-ord[b.g]) || String(a.n).localeCompare(b.n)), n=L.length;   /* 🆘 먼저 놓지 않음 (누가 막혔는지 TV 로 안 보이게) */
    const cols=n<=1 ? 1 : n<=4 ? 2 : n<=9 ? 3 : n<=12 ? 4 : n<=20 ? 5 : 6;
    const card=o=>{ const r=o.r, g=o.g, tn=this.tn(o.t); let ic, lb, val="", p=-1;
      if(g==="s"){ ic=r.m==="gram" ? "📒" : "📖"; lb=this.MS[r.m]||"공부"; if(r.q && r.tot){ const t=Math.max(1, r.tot|0), q=Math.min(t, Math.max(0, r.q|0)); val=q+" / "+t; p=q/t; } }
      else if(g==="r"){ ic="🏃"; lb="달리기"; val=String(r.d||""); }
      else if(g==="m"){ ic="🏡"; lb="My Town"; val=String(r.d||""); }
      else { ic="⚔️"; lb="수업"; val=String(r.d||"").replace(/^⚔️\s*/,""); }
      return '<div class="tvC '+g+'"><div class="tvT"><i>'+E(String(o.n||"?").slice(0,1))+'</i><div><b>'+E(o.n)+'</b>'+(tn ? '<small>'+E(tn)+'</small>' : '')+'</div></div>'
        +'<div class="tvW"><span>'+ic+'<i class="lb"> '+E(lb)+'</i></span>'+(val ? '<em>'+E(val.slice(0,18))+'</em>' : '')+'</div>'+(p>=0 ? '<div class="tvP"><u style="width:'+Math.round(p*100)+'%"></u></div>' : '')+'</div>'; };
    return '<div class="tvH"><i></i><b>지금 함께 공부 중 <em>'+n+'명</em></b><small>'+this.hm(Date.now())+'</small><span class="sp"></span><button class="tvX" type="button" data-ad="nwTvX">✕ 나가기</button></div>'
      +(n ? '<div class="tvG" style="--tvc:'+cols+'">'+L.map(card).join('')+'</div>' : '<div class="tvG tvNo"><p>지금 게임을 켠 아이가 없어요<small>아이 기기가 켜지면 15초 안에 나와요</small></p></div>')
      +'<div class="tvF"><span>이름 · 하는 곳 · 진행만 보여요</span><span>15초마다 새로</span></div>'; },

  /* ── 누르기 (띠 · 판 · 작은 창은 여기서 · 아이 한 장은 관리 act 를 거쳐 옴) ── */
  click(e){ const b=e.target.closest("[data-ad]"); if(!b || b.disabled || !this.B || !this.B.ok()) return; this.B.touch(); this.act(b.dataset.ad, b); },
  act(a, el){ const B=this.B;
    if(a==="tmPick"){ const k=el && el.dataset.k; if(this.from){ const back=this.from===k && B && B.kidK()===k; this.from=""; if(back) setTimeout(()=>this.show(true), 0); } return false; }   /* 지금 접속 판에서 연 아이 한 장을 닫으면 판으로 돌아감 */
    if(!/^nw[A-Z]/.test(a||"")) return false; if(!B || !B.ok()) return true; const k=el && el.dataset.k;
    if(a==="nwOpen"){ try{ SFX.click(); }catch(e){}
      if(this.dock && B.wd && B.wd()){ if(B.kidK()){ this.from=""; B.unpick(); this.show(true); return true; }   /* (v753 P1-H) 오른쪽 칸에 아이 한 장이 있으면 판으로 바꿈 */
        if(this.pan && B.tab()==="today"){ const p=document.querySelector("#adNowSh .nwPan"); if(p){ p.scrollTop=0; p.classList.remove("nwFl"); void p.offsetWidth; p.classList.add("nwFl"); } return true; } }   /* 🏠 오늘은 늘 붙어 있음 → 반짝 */
      this.show(!this.pan); return true; }
    if(a==="nwTv"){ try{ SFX.click(); }catch(e){} this.tv(true); return true; }
    if(a==="nwTvX"){ this.tv(false); return true; }
    if(a==="nwClap"){ this.praiseAll(); return true; }
    if(a==="nwX"){ this.show(false); return true; }
    if(a==="nwGrp"){ const g=el.dataset.g; this.grp=this.grp===g ? "" : g; this.panPaint(); return true; }
    if(a==="nwKid"){ if(!this.K()[k]){ B.msg("「"+this.nm(k, this.R[k])+"」는 반 명단에 없어요 — 👥 아이들에서 반에 넣으면 자세히 볼 수 있어요", false); return true; } this.from=this.pan && !(el && el.closest && el.closest('#tdSos')) ? k : ""; B.pick(k); this.show(false); return true; }   /* (v753 P1-H) 아이 한 장을 먼저 열고 판을 닫음 (넓은 화면 오른쪽 칸이 비지 않게) */
    if(a==="nwTip"){ this.send(k, "tip"); return true; }
    if(a==="nwMsg"){ this.send(k, el.dataset.e); return true; }
    if(a==="nwGemTg"){ this.gem=!this.gem; this.kidPaint(B.kidK()); return true; }
    if(a==="nwWk"){ const d=el.closest("details"); this.wkOpen=!(d && d.open); return true; }
    if(a==="nwGive"){ if(this.gv && this.gv.k===k && this.gv.g===el.dataset.g) this.popX(); else this.popOpen(k, el.dataset.g); return true; }
    if(a==="nwSeg"){ if(this.gv){ this.gv.g=el.dataset.g; this.popPaint(); } return true; }
    if(a==="nwAmt"){ if(this.gv){ this.gv.n=+el.dataset.n||10; this.popPaint(); } return true; }
    if(a==="nwGo"){ this.popGo(); return true; }
    if(a==="nwPopX"){ this.popX(); return true; }
    if(a==="nwAppr"){ this.show(false); B.appr(); return true; }
    if(a==="nwChRep"){ this.show(false); try{ B.go("chat"); setTimeout(()=>{ const c=document.querySelector("#adCh .adChRep"); if(c) c.scrollIntoView({block:"center"}); }, 400); }catch(e){} return true; }
    if(a==="nwOpenAc"){ this.show(false); B.setSub("acct"); return true; }   /* 🔓 승인 없이 ~날짜 = ⚙️ 설정 → 🔐 계정 */
    if(a==="nwVcAll"){ this.show(false); B.go("chat"); return true; }
    return true; }
};
/* (v348) 사용자: Stage 고르기가 번거로움 — 「부터·까지」 드롭다운 두 개 대신 Stage 칸을 눌러 범위 고르기.
   첫 번째 누름 = 처음 (그 Stage 하나), 두 번째 누름 = 끝 (거꾸로 눌러도 됨). 드롭다운은 숨겨 두고 값만 맞춰서 폼 읽는 코드·기억(prefs)은 그대로 */
/* (v348) 반 명단 중 아직 안 들어온 아이 (이름으로 맞춤) — 배틀·레이드·시험을 연 뒤 「다 들어왔나?」를 한눈에 */
var RosterMiss = {
  names(cls, inNames){ let K={}; try{ K=HyBoss.kids()||{}; }catch(e){} const have={}; (inNames||[]).forEach(n=>{ have[String(n||"").trim().toLowerCase()]=1; });
    return Object.keys(K).filter(k=>!cls || cls==="all" || K[k].t===cls).map(k=>String(K[k].n||"")).filter(n=>n && !have[n.trim().toLowerCase()]).sort((a,b)=>a.localeCompare(b)); },
  html(cls, inNames){ const L=this.names(cls, inNames); if(!L.length){ let any=false; try{ any=Object.keys(HyBoss.kids()||{}).length>0; }catch(e){} return any && (inNames||[]).length ? '<div class="rsMiss all">✅ 명단 아이가 다 들어왔어요</div>' : ''; }
    return '<div class="rsMiss"><b>⏳ 아직 '+L.length+'명</b>'+L.slice(0,40).map(n=>'<span>'+Raid.esc(n)+'</span>').join('')+(L.length>40 ? '<small>외 '+(L.length-40)+'명</small>' : '')+'</div>'; }
};
const StgPick = {
  /* (v349) 사용자 휴대폰: 칸 목록이 안쪽에서만 스크롤돼 앞쪽 줄(2줄 등)을 못 누름 → 안쪽 스크롤 없음.
     ① 줄 번호(교재 Day)를 한눈에 다 보이는 작은 격자로 — 하나 누르면 그 줄 전체, 두 개 누르면 그 사이 전부
     ② 그 아래 「처음 칸 · 끝 칸」 — 처음 줄·끝 줄의 칸만 보여 줘서 세밀하게 ③ ◀ 앞 범위 · 다음 범위 ▶ (지난 범위를 기억하니 다음 주는 한 번) */
  attach(setId, fromId, toId){ const s=$(setId), f=$(fromId), t=$(toId); if(!s || !f || !t || f._sp) return; f._sp=1;
    const rF=f.closest(".adPinRow"), rT=t.closest(".adPinRow"); if(rF) rF.style.display="none"; if(rT) rT.style.display="none";
    const box=document.createElement("div"); box.className="stgPick"; box.id=fromId+"Pick"; (rT||t).after(box);
    let pendG=null, G=[];
    const no=(set,x)=>String(Study.stageNo(set, x.n));
    const groups=set=>{ const L=Study.lessons(set), out=[];
      L.forEach((x,i)=>{ const n=no(set,x), m=n.match(/^(\d+)-(\d+)$/), last=out[out.length-1];
        if(m && last && last.w===m[1]){ last.l=i; last.c.push({i, sub:x.fin?"🚩":m[2]}); }
        else out.push({w:m ? m[1] : "", lab:m ? m[1] : (x.fin ? "🚩" : n), f:i, l:i, c:[{i, sub:x.fin?"🚩":(m?m[2]:n)}]}); });
      return out; };
    const gOf=i=>G.findIndex(g=>i>=g.f && i<=g.l);
    const put=(x, y, keep)=>{ const n=Study.lessons(s.value).length; x=Math.max(0, Math.min(n-1, x)); y=Math.max(x, Math.min(n-1, y));
      f.value=String(x); t.value=String(y); if(!keep) pendG=null; try{ SFX.click(); }catch(er){} f.dispatchEvent(new Event("change")); t.dispatchEvent(new Event("change")); paint(); };
    const paint=()=>{ const set=s.value, L=Study.lessons(set); G=groups(set); if(!L.length){ box.innerHTML=""; return; }
      const a=Math.min(L.length-1, Math.max(0, +f.value||0)), b=Math.min(L.length-1, Math.max(a, +t.value||0)), ga=gOf(a), gb=gOf(b);
      const ws=(()=>{ try{ return Study.examWords({set, from:a, to:b, n:0, seed:1}).length; }catch(e){ return 0; } })(), multi=G.some(g=>g.c.length>1);
      const chips=(g, kind)=>g.c.map(c=>{ const inR=c.i>=a && c.i<=b, edge = kind==="s" ? c.i===a : c.i===b;
        return '<button type="button" class="stgC'+(inR?' in':'')+(edge?' end':'')+(String(c.sub)==="🚩"?' fin':'')+'" data-'+kind+'="'+c.i+'"'+((kind==="s" && c.i>b) || (kind==="e" && c.i<a) ? ' title="범위 밖 — 누르면 범위가 넓어져요"' : '')+'>'+c.sub+'</button>'; }).join('');
      box.innerHTML='<div class="stgHd"><b>Stage '+Raid.esc(no(set,L[a]))+(b>a ? ' ~ '+Raid.esc(no(set,L[b])) : '')+'</b><small>'+(b-a+1)+'칸'+(ws ? ' · 단어 '+ws+'개' : '')+'</small></div>'
        +'<div class="stgQ"><button type="button" data-q="prev"'+(a<=0?' disabled':'')+'>◀ 앞 범위</button><button type="button" data-q="next"'+(b>=L.length-1?' disabled':'')+'>다음 범위 ▶</button></div>'
        +'<small class="stgTip">'+(pendG!=null ? '👉 끝 번호를 누르면 거기까지 (같은 번호를 또 누르면 그것만)' : (multi ? '번호 하나 = 그 줄 전체 · 번호 두 개 = 그 사이 전부' : '번호 하나 = 그 Stage · 번호 두 개 = 그 사이 전부'))+'</small>'
        +'<div class="stgG">'+G.map((g,gi)=>{ const full=g.f>=a && g.l<=b, part=!full && g.l>=a && g.f<=b;
          return '<button type="button" class="stgGB'+(full?' on':part?' part':'')+(pendG===gi?' pend':'')+(g.lab==="🚩"?' fin':'')+'" data-g="'+gi+'">'+Raid.esc(g.lab)+'</button>'; }).join('')+'</div>'
        +(multi && ga>=0 && gb>=0 ? '<div class="stgFine"><div class="stgFR"><span>처음 칸<small>'+Raid.esc(G[ga].lab)+'줄</small></span>'+chips(G[ga],"s")+'</div>'
          +'<div class="stgFR"><span>끝 칸<small>'+Raid.esc(G[gb].lab)+'줄</small></span>'+chips(G[gb],"e")+'</div></div>' : ''); };
    box.addEventListener("click", e=>{ const el=e.target.closest && e.target.closest("button"); if(!el || !box.contains(el) || el.disabled) return;
      const a=+f.value||0, b=Math.max(a, +t.value||0), span=b-a+1;
      if(el.dataset.q==="next") return put(b+1, b+span);
      if(el.dataset.q==="prev") return put(Math.max(0, a-span), a-1);
      if(el.dataset.g!=null){ const gi=+el.dataset.g, g=G[gi];
        if(pendG==null){ pendG=gi; return put(g.f, g.l, true); }
        const p=G[pendG]; return put(Math.min(p.f, g.f), Math.max(p.l, g.l)); }
      if(el.dataset.s!=null){ const i=+el.dataset.s; return put(i, Math.max(i, b)); }
      if(el.dataset.e!=null){ const i=+el.dataset.e; return put(Math.min(a, i), i); } });
    s.addEventListener("change", ()=>{ pendG=null; setTimeout(paint, 0); }); f.addEventListener("change", ()=>setTimeout(paint, 0)); t.addEventListener("change", ()=>setTimeout(paint, 0));
    paint(); }
};
var Admin = (function(){
  const PIN_H="2767bcc0af23670ffa42b9523c2ecb7094b07ede9a55dde9232a3bd379d8bd08", SK="hyeng_admin_ok", TK="hyeng_admin_tk", TB="hyeng_admin_tab";
  const SHEET_URL="https://docs.google.com/spreadsheets/d/1lsio09VZ7pkFgimSa7Jv4s3TlOtVRuSxTTqOlCD5bzA/edit";
  function sha(t){ try{ return crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)).then(b=>Array.from(new Uint8Array(b)).map(x=>x.toString(16).padStart(2,"0")).join("")); }
    catch(e){ return Promise.resolve(""); } }
  const ss=(k,v)=>{ try{ if(v===undefined) return sessionStorage.getItem(k); if(v===null) sessionStorage.removeItem(k); else sessionStorage.setItem(k,v); }catch(e){ return null; } };
  /* (v289) QA: 한 번 열면 앱을 닫을 때까지 비밀번호 없이 다시 들어갔다(선생님이 아이 기기에서 열면 위험) → 마지막으로 쓴 뒤 10분이 지나면 다시 묻는다 */
  /* (v337) QA 보안: 서버 열쇠가 PIN 에서 바로 만들어져서, 공개 코드의 PIN 해시를 몇 초 만에 풀면 열쇠까지 알 수 있었다 (📋 반 보고서·학부모 문자 초안·보석 보내기)
     → 선생님 기기에서 만든 긴 무작위 열쇠(LKEY, 이 기기 localStorage)를 쓴다. 없으면 예전 열쇠(PIN 에서 만든 것) 그대로 (바꾸기 전까지 잘 되게) */
  const LKEY="hyeng_admin_key", goodKey=k=>/^[0-9a-f]{40,}$/.test(String(k||"")), myKey=()=>{ let k=""; try{ k=localStorage.getItem(LKEY)||""; }catch(e){} return goodKey(k) ? k : ""; };
  const keyOf=pin=>myKey() ? Promise.resolve(myKey()) : sha("hyeng-teacher:"+pin);
  const newKey=()=>{ const a=new Uint8Array(24); crypto.getRandomValues(a); return Array.from(a).map(x=>x.toString(16).padStart(2,"0")).join(""); };
  const ADM_TTL=10*60*1000, fresh=()=>{ const t=+(ss(SK)||0); return t>0 && Date.now()-t<ADM_TTL; };
  /* (v341) 사용자: 관리 화면 편의성 싹 — 탭 9개 → 6개 (🏠 홈 · 👥 우리 반 · 🎮 수업 · 📝 시험·숙제 · 👹 주간 보스 · ⚙️ 설정). 예전 탭 이름은 새 탭으로 */
  const OLD_TAB={team:"class", raid:"play", notice:"set", send:"set", fix:"set", move:"set"};
  /* (v392) 사용자: 관리 화면 다 개선 — 탭 6개 → 4개 + ⚙️ (머리 줄 톱니): 🏫 지금 수업(첫 화면 · 큰 타일 3개 한 번에 시작) · 👥 아이들 · 📢 보내기(공지 + 보석·선물) · 📝 숙제·보스
     예전 이름: home·play → now · exam·boss → work · set 의 공지·보내기 → send */
  const normTab=(t,s)=>{ if(t==="send"||t==="notice") return "send"; t=OLD_TAB[t]||t;   /* (v393) QA: 📢 보내기 탭 버튼이 ⚙️ 설정으로 가던 것 */ if(t==="home"||t==="play") return "now"; if(t==="exam") return "work"; if(t==="boss") return "prize"; if(t==="time") return "rec"; if(t==="set" && (s==="notice"||s==="send")) return "send"; if(t==="more") return "set"; return ["now","class","rec","send","work","prize","set","today","chat"].indexOf(t)>=0 ? t : "now"; };
  /* (v728) 📱 사용자 「패드뿐만 아니라 난 휴대폰으로 확인을 많이 해」 — 휴대폰(가로 640 이하)은 아래 탭 5개: 🏠 오늘 · ⚔️ 수업 · 👥 아이들 · 🎯 기록 · ☰ 더보기(숙제·시험 · 뽑기 · 보상 · 보내기 · 설정)
     위는 로고 · 연결 점 하나(누르면 시트 서버 · 게임 서버 · 선생님 열쇠) · 🔒 · ✕. PC·패드는 지금 탭 그대로 (🏠 오늘 · ☰ 더보기는 휴대폰만 → 넓으면 ⚔️ 수업) */
  const PH=()=>{ try{ if(navigator.webdriver && localStorage.getItem("hyeng_admin_ph")==="0") return false; return matchMedia("(max-width:640px)").matches; }catch(e){ return false; } };   /* 자동 시험만 예전 위 탭 모양으로 볼 수 있음 */   /* (v757) 「예전 모양으로 보기」(hyeng_admin_ph) 없앰 — 휴대폰은 늘 아래 탭 */
  const narrow=()=>{ try{ return matchMedia("(max-width:640px)").matches; }catch(e){ return false; } };
  /* (v757) 사용자(12-22): 「어드민관리창 쫌 확실하게 정리해줘」 → 탭 6개로 하나로 통일(휴대폰 아래 · 패드 위 · PC 왼쪽이 같은 차례) · ☰ 더보기 없앰(⚙️ 설정은 늘 머리 줄 톱니)
     👥 아이들 = 명단 + 기록(오늘·이번 주·단어·문법·시트 표) · 💬 채팅 = 새 탭(게임 + My Town 한 방) · 📢 보내기 = 보석·공지·주간 보스·상품
     안쪽 화면 이름(tab)은 그대로: class·rec = 아이들 / send·prize = 보내기 → GRP 이 어느 탭에 불이 켜지는지만 정함 */
  const TABS=[["today","🏠","오늘"],["now","⚔️","수업"],["class","👥","아이들"],["work","📝","숙제"],["chat","💬","채팅"],["send","📢","보내기"]], GRP={rec:"class", prize:"send"}, grp=k=>GRP[k]||k;
  const repTab=()=>/^(class|now|rec|prize|today)$/.test(tab);   // 시트 반 기록(rep)을 쓰는 탭
  let ok = fresh(), tk = ok ? (ss(TK)||"") : "", tab = ss(TB)||(PH() ? "today" : "now"), sub = ss("hyeng_admin_sub")||"key";
  if(OLD_TAB[tab]){ if(tab!=="team" && tab!=="raid") sub=tab; } tab=normTab(tab, sub);
  let srv = null;            // 서버 상태 {v, notices, key:"ok"|"nokey"|"badkey"|null, at}
  /* (v474) 사용자: "관리자 창 정리 · 지저분해짐" → 🏫 수업(레이스·배틀·레이드·파티 보드만) · 👥 아이들(할 일·오늘 한 아이·💬 마을 대화·확인·명단) · ⏰ 언제 했나(새로) · 📝 숙제·시험·보스 · 📢 보내기 */
  /* (v629) 사용자: 「기능 대비 정리도 개선도 없어 · 편의성이 점점 줄어든다」 — 일 순서로 다시 나눔: 수업 · 아이들(명단) · 기록(오늘·언제·반 기록·마을 대화) · 숙제·시험(+🖨 종이) · 보상(주간 보스·보석·상품) · 보내기 */
  const SUBS=[["key","🔌","연결"],["acct","🔐","계정"],["rlv","🏆","랭킹 단계"],["tag","🏷","태그"],["dev","📊","이 기기"],["fix","🛠","고치기"],["move","💾","옮기기"]];   // (v306) 우리 반 = 시트에서 반 전체 · (v753 P1-F) ⚙️ 설정 한 곳 — 🔐 계정 · 🏆 랭킹 단계 · 🏷 태그를 👥 아이들 아래에서 옮김
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
  const two=n=>String(n).padStart(2,"0");
  const when=t=>{ const d=new Date(t); return (d.getMonth()+1)+"/"+d.getDate()+" "+two(d.getHours())+":"+two(d.getMinutes()); };
  function keys(){ const out=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(/^(hyeng|wgr)_/.test(k) && k!=="hyeng_dev" && k!=="hyeng_admin_key") out.push(k);   /* (v337) 선생님 열쇠는 옮기기·백업에 넣지 않음 */ } }catch(e){} return out.sort(); }
  function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  const stat=(v,t,c)=>'<div class="adStat'+(c?' '+c:'')+'"><b>'+v+'</b><small>'+t+'</small></div>';
  const card=(title,inner,sub)=>'<section class="adCard"><h3>'+title+(sub?'<small>'+sub+'</small>':'')+'</h3>'+inner+'</section>';
  function why(s){ return esc(s).replace(/^(달리기 점수|공부|건너뛰기 시험|도감 보상|문지기|구매|관리자|선생님 조치|보물상자|복습)/, '<em>$1</em>'); }

  /* ── 비밀번호 ── */
  /* (v753 P1-A) 비밀번호 칸 · 확인은 index.html 의 AdmPin (관리 파일을 받기 전에도 바로 나오게 — 시안 P0a-m2 3차) */
  function pinBox(why){ return AdmPin.html(why); }

  /* ── ⚔️ 수업 레이드 · 👹 학원 보스 · 반 명단 (v302~v303) ── */
  const TEMO=["🦁","🐬","🦊","🦅","🐯","🐼","🐸","🦄"];
  const btLast=()=>{ try{ const v=JSON.parse(localStorage.getItem("hyeng_bt_last")); return v && v.set ? v : null; }catch(e){ return null; } };   // (v382) 지난번 교실 배틀 설정
  function raid(part){ HyBoss.live(); part=part||"play";
    const BK=Study.BOOKS, opts=Object.keys(BK).filter(k=>k!=="ph").map(k=>'<option value="'+k+'"'+(k==="g34"?' selected':'')+'>'+BK[k].emo+' '+BK[k].nm+'</option>').join('');
    let weak=[]; try{ weak=Stats.topMiss(10).map(m=>m.en).filter(en=>Study.word(en)).slice(0,5); }catch(e){}
    let h=part==="play" ? '' : '<div id="adFbSt" class="adSmall full"></div><div class="adMsg full" id="adMsg"></div>';   /* (v735) ⚔️ 수업은 nowPane 위에 이미 있음 — 같은 id 두 번 */

    const sets=[].concat(...Object.keys(BK).filter(k=>k!=="ph").map(k=>BK[k].sets)), sopt=sets.map(st=>'<option value="'+st+'"'+(st==="g56"?' selected':'')+'>'+esc(Study.label(st))+'</option>').join('');
    /* (v389) 🏃 달리기 레이스 — 교실 배틀 방을 kind "run" 으로 */
    if(part==="play") h+='<div class="adForm" id="adF_rr">'+card('🏃 달리기 레이스 (워드 게이트 러너로 대결)', info('다 같이 달리기 · 같은 단어 · 같은 난이도 · 같은 시간 · 아이 머리 위에 지금 순위(🥇 1등 · 4등 / 12명)만 보여요 · 두 팀이면 팀 1인 평균 점수로 승부 · 참가 💎3 (1등 +2 · 2·3등 +1 · 두 팀: 이긴 팀 💎4 · 진 팀 💎3)')
      +'<div class="adPinRow"><label class="adL">단어</label><select id="adRrSet"><option value="stg" selected>🎯 책 · Stage 골라서 (몇 과까지)</option>'+["basic","elem","g56","mid","mv0","mv1","all"].filter(k=>WORD_SETS[k]).map(k=>'<option value="'+k+'">'+esc(WORD_SETS[k].label)+' 전체</option>').join('')+'</select></div>'
      +'<div id="adRrStg"><div class="adPinRow"><label class="adL">책</label><select id="adRrBk">'+sopt+'</select></div><div class="adPinRow"><label class="adL">Stage 부터</label><select id="adRrFrom"></select></div><div class="adPinRow"><label class="adL">Stage 까지</label><select id="adRrTo"></select></div></div>'
      +'<div class="adPinRow"><label class="adL">방식</label><select id="adRrMode"><option value="score">🏃 개인 레이스 (반 전체 순위)</option><option value="auto">🔴🔵 빨강 vs 파랑 (자동으로 나눠요)</option></select></div>'
      +'<div class="adPinRow"><label class="adL">시간</label><select id="adRrDur"><option value="120">2분</option><option value="180" selected>3분</option><option value="300">5분</option><option value="420">7분</option><option value="600">10분</option><option value="3600">⏹ 선생님이 끝낼 때까지</option></select></div>'
      +'<div class="adPinRow"><label class="adL">난이도</label><select id="adRrDiff"><option value="easy">🐣 쉬움</option><option value="normal" selected>⚡ 보통</option><option value="hard">🔥 어려움</option></select></div>'
      +'<button class="play adGo" data-ad="rrGo">🏃 레이스 방 만들기</button><button class="mini adFavSave" data-ad="favSave" data-k="rr">⭐ 이 설정을 즐겨찾기로 저장</button>')+'</div>';
    if(part==="play") h+='<div class="adForm" id="adF_bt">'+card('🏫 교실 배틀 (5분 타임어택)', info('같은 단어 묶음으로 정해진 시간 동안 누가 많이 맞히나 · TV 에 순위와 달리기 트랙 · 참가 💎3 (1등 +2 · 2·3등 +1) · 맞히면 가끔 🎁 상자')
      +(btLast() ? '<button class="play adGo soft" data-ad="btLast">⚡ 지난번처럼 바로 만들기 <small>('+esc(btLast().lbl||'')+' · '+Math.round((btLast().dur||300)/60)+'분 · '+({score:'개인',auto:'두 팀',flag:'반 대항'}[btLast().mode]||'개인')+')</small></button>' : '')
      +'<div class="adPinRow"><label class="adL">책</label><select id="adBtSet">'+sopt+'</select></div>'
      +'<div class="adPinRow"><label class="adL">Stage 부터</label><select id="adBtFrom"></select></div><div class="adPinRow"><label class="adL">Stage 까지</label><select id="adBtTo"></select></div>'
      +'<div class="adPinRow"><label class="adL">방식</label><select id="adBtMode"><option value="score">🏃 개인 레이스 (누가 많이 맞히나)</option><option value="auto">🔴🔵 두 팀 대결 (들어온 아이를 자동으로 나눠요)</option><option value="flag">🏫 반 대항 (우리 반 명단의 반끼리)</option></select></div>'
      +'<div class="adPinRow"><label class="adL">시간</label><select id="adBtDur"><option value="180">3분</option><option value="300" selected>5분</option><option value="420">7분</option><option value="600">10분</option><option value="3600">⏹ 선생님이 끝낼 때까지</option></select></div>'
      +(Object.keys(HyBoss.teams()).length ? '<div class="adPinRow"><label class="adL">반</label><select id="adBtCls">'+HyExam.teamOpts("all")+'</select></div>' : '<p class="adSmall">👥 반 명단이 아직 없어요 — 교실 배틀은 반 없이도 돼요 (🔴🔵 두 팀 대결은 자동으로 나눠요). 반을 만들려면 <button class="mini" data-ad="go" data-t="class">👥 우리 반 → ➕ 반 만들기</button></p>')
      +'<details class="adMore"><summary>▸ 더 고르기 (반 · 문제 · 목표 · 단어 직접 · 문제 종류)</summary>'
      +(Object.keys(HyBoss.teams()).length ? '' : '<div class="adPinRow"><label class="adL">반</label><select id="adBtCls">'+HyExam.teamOpts("all")+'</select></div>')
      +'<div class="adPinRow"><label class="adL">문제</label><select id="adBtLvl"><option value="exam" selected>📝 시험처럼 (올림피아드 A·B·C · 문제마다 시간)</option><option value="easy">🎈 쉽게 (아래 「문제 종류」)</option></select></div>'
      +'<div class="adPinRow" id="adBtGoalRow"><label class="adL">🚩 목표</label><select id="adBtGoal"><option value="0" selected>자동 (1분에 6개 · 5분이면 30)</option><option value="10">1인 평균 정답 10개</option><option value="15">1인 평균 정답 15개</option><option value="20">1인 평균 정답 20개</option><option value="30">1인 평균 정답 30개</option></select></div>'
      +'<label class="adChk"><input type="checkbox" id="adBtFun" checked> 🎲 재미 문제 섞기 (👀 순간 기억 · 철자 · 빈칸 글자 · ⭕❌ — 「시험처럼」에서도 4문제에 1개)</label>'
      +'<div class="adPinRow"><input id="adBtWords" maxlength="200" value="'+esc(pre.bt)+'" placeholder="(선택) 단어를 직접 — 쉼표로 · 넣으면 위 Stage 대신 이 단어만"><button class="mini" data-ad="weakIn" data-t="adBtWords" data-n="12" title="반이 많이 틀린 단어">📕</button></div>'
      +'<p class="adSmall">문제 종류 — 「🎈 쉽게」 일 때 (섞여서 나와요)</p><div class="adQt">'+Object.keys(Battle.QT).map(k=>'<label class="adChk"><input type="checkbox" class="adBtQt" value="'+k+'"'+(k!=="lsn"&&k!=="lsp"?' checked':'')+'> '+esc(Battle.QT[k])+(k==="lsn"||k==="lsp"?' <small>(이어폰)</small>':'')+'</label>').join('')+'</div>'
      +'<label class="adChk"><input type="checkbox" id="adBtTeam"> 반 대항 점수도 보기 (개인 점수 레이스 · 반마다 1인 평균)</label>'
      +'<p class="adSmall">🚩 깃발 레이스: 반마다 깃발 하나 — 반 아이들 정답 합 ÷ 푼 아이 수만큼 앞으로. 먼저 목표에 닿는 반 우승 (💎4, 나머지 💎3). 반 명단(아래 👥)이 있어야 해요.</p>'+'</details>'
      +'<button class="play adGo" data-ad="btGo">🏫 배틀 방 만들기</button><button class="mini adFavSave" data-ad="favSave" data-k="bt">⭐ 이 설정을 즐겨찾기로 저장</button>')+'</div>';
    if(part==="play") h+='<div class="adForm" id="adF_rd">'+card('⚔️ 실시간 보스 · 수업 레이드 (같은 시간)', info('이 기기가 교실 TV 화면이 돼요. 그 자리에서 다 같이 잡는 보스 (체력 = 들어온 아이 × 아래 체력, 주간 보스와 따로).')
      +'<div class="adPinRow"><label class="adL">반</label><select id="adRdCls">'+HyExam.teamOpts("all")+'</select></div>'
      +'<div class="adPinRow"><label class="adL">📚 단어책</label><select id="adRdBook">'+opts+'</select></div>'
      +'<div class="adPinRow"><label class="adL">⚔️ 보스</label><select id="adRdBoss">'+BOSS_LINE.map((x,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(x.n)+'</option>').join('')+'</select></div>'
      +'<div class="adPinRow"><label class="adL">💪 체력</label><select id="adRdHp"><option value="600">쉬움 (1명 600)</option><option value="900" selected>보통 (1명 900 · 12분)</option><option value="1300">어려움 (1명 1300)</option></select></div>'
      +'<details class="adMore"><summary>▸ 🛡 방패 단어 (비우면 방패 없음)</summary><div class="adPinRow"><input id="adRdWords" maxlength="80" value="'+esc(pre.rd)+'" placeholder="home, gate, smile" autocomplete="off"><button class="mini" data-ad="weakIn" data-t="adRdWords" data-n="5" title="반이 많이 틀린 단어">📕</button></div>'+'</details>'
      +'<button class="play adGo" data-ad="raidGo">⚔️ 레이드 방 만들기</button><button class="mini adFavSave" data-ad="favSave" data-k="rd">⭐ 이 설정을 즐겨찾기로 저장</button>')+'</div>';
    const C=HyBoss.C||{};
    if(part==="boss") h+=card('👹 주간 보스 (집에서 · 월~일)', '<div id="adBossSt"></div><div id="adLine"></div>'
      +info('🗓 <b>매주 월요일 0시(한국 시간)</b>에 새 보스가 자동으로 나오고 <b>일요일 밤 12시</b>에 끝나요 (처음 켜면 그 주 월요일부터 1번 보스). 📺 아이들은 첫 화면 <b>보스 알림</b> · Daily 30 맨 위 <b>보스 카드</b>에서 보고, 집에서도 <b>Daily 30 공부 + 🏃 달리기</b>로 ⚔️ 공격 기회를 모으고(📚·🏃 각각 10까지) 보스 화면에서 <b>⚔️ 공격!</b>으로 휘둘러요 — 보스 공격 때 🛡 막기를 못 하면 기회 -1 (한 명 하루 ⚔️'+HyBoss.CAP+'까지). 일요일까지 쓰러뜨리면 보상 전부, 못 잡으면 도망 — 깎은 % × '+Math.round(HyBoss.ESC*100)+'% 만 나눠요. 보스 '+BOSS_LINE.length+'마리가 차례로 (한 바퀴 돌면 더 세짐). 수업 레이드와 체력은 따로.')
      +'<div class="adPinRow"><label class="adL">나누기</label><select id="adWkS"><option value="eq"'+(C.split!=="prop"?' selected':'')+'>똑같이 나눔 (⚔️3번 이상)</option><option value="prop"'+(C.split==="prop"?' selected':'')+'>공격한 만큼</option></select></div>'
      +'<div class="adPinRow"><label class="adL">💪 체력</label><select id="adWkH">'+[[0.5,"아주 쉬움 ×0.5"],[0.75,"쉬움 ×0.75"],[1,"보통 ×1"],[1.5,"어려움 ×1.5"],[2,"아주 어려움 ×2"]].map(o=>'<option value="'+o[0]+'"'+((+C.hpx||1)===o[0]?' selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>'
      +info('보통 = 1명 '+BOSS_LINE.map(x=>x.per).join('·')+' × 반 인원, <b>최소 '+BOSS_LINE.map(x=>(x.per*HyBoss.FLOOR).toLocaleString()).join('·')+'</b> (보스 차례 · 일주일 동안 같이 잡게). 아이 한 명이 공격 기회 20개를 다 쓰면 ⚔️ 200쯤. 체력 배율은 「설정 저장」을 누르면 <b>이번 주 보스에도 바로</b> 바뀌어요.')
      +'<label class="adChk"><input type="checkbox" id="adWkT"'+(C.team?' checked':'')+'> 반 대항전 (반마다 자기 보스, 반 인원 × 체력)</label>'
      +(C.on ? '<button class="play adGo" data-ad="wkTv">📺 TV에 주간 보스 띄우기 <small>(실시간 · 깎을 때마다 친구가 때려요)</small></button><div class="adPinRow"><button class="mini" data-ad="wkSave">설정 저장 <small>(체력 배율은 바로 · 나누기·반 대항전은 다음 주부터)</small></button><button class="mini warn" data-ad="wkOff">⏸ 주간 보스 끄기</button></div><button class="mini" data-ad="wkRestart">↺ 이번 주부터 1번 보스로 다시</button>'
        : '<button class="play adGo" data-ad="wkOn">▶ 주간 보스 켜기 (이번 주 1번 보스부터)</button>'));
    if(part==="boss") h+=card('🎁 보스 보상 현황표', '<div id="adBossRw"></div>', '누가 받았는지 · 안 받았는지 (보상은 아이가 자기 화면에서 「🎁 보상 받기」를 눌러야 들어가요)');   // (v387)
    setTimeout(paintRaid, 0); return h; }
  /* ── (v340) 👥 반 — 사용자: 반 만들기가 너무 불편 (⚔️ 수업 맨 아래라 찾기 힘듦 · 이름을 하나씩 침 · 치려면 화면이 올라감 · 반 옮기기·이름 고치기 안 됨 · 기기(게임) 이름으로 찾아야 함)
     → 따로 탭 · 시트의 게임 이름(기기별 이름)을 눌러 바로 넣기 + 찾기 · 여러 명 붙여 넣기 · 아이 이름을 누르면 옮기기/고치기/빼기 · 서버 소식이 와도 입력 칸은 다시 그리지 않음 */
  let tmTo="", tmPick="", tmQ="", kQ="", selMode=false, sel={}, gArm="", gArmAt=0, kCls="all";   // (v728) kCls = 📱 반 칩   // (v395) 아이 찾기 · 여러 명 고르기 · 💎 두 번 누르기
  /* (v341) 👥 우리 반 = 반·아이 카드(누르면 그 아이 기록·보내기·옮기기) + ➕ 넣기 + 📊 반 전체 기록 */
  const info=t=>'<details class="adInfo"><summary>ⓘ 설명</summary><p class="adSmall">'+t+'</p></details>';
  function team(){ HyBoss.live(); try{ loadRep(); }catch(e){} const T=HyBoss.teams(), nk=Object.keys(HyBoss.kids()).length;
    if(!tmTo || !T[tmTo]) tmTo=Object.keys(T)[0]||"";
    return '<div id="adFbSt" class="adSmall full"></div><div class="adMsg full" id="adMsg"></div>'
      +'<div class="full adTmTop"><b>👥 '+Object.keys(T).length+'반 · '+nk+'명</b><small>'+(PH() ? '이름 = 자세히 · 💎 두 번 = +10' : '이름 = 그 아이 기록·반 옮기기 · 💎 = 바로 +10')+'</small><button class="mini go" data-ad="tmOpenAdd">➕ 반·아이 넣기</button></div>'
      +(nk ? '<div class="full adKTool"><input id="adKQ" maxlength="20" placeholder="🔍 아이 이름 찾기" autocomplete="off" value="'+esc(kQ)+'"><button class="mini'+(selMode?' go':'')+'" data-ad="selMode">'+(selMode?'✔ 고르기 끝':'☑ 여러 명 골라 보석')+'</button></div>' : '')
      +'<div id="adTmList" class="full"></div>'
      +'<details class="adCard full adTmAdd" id="adTmAdd"'+(nk<3 ? ' open' : '')+'><summary>➕ 반 만들기 · 아이 넣기</summary>'
        +'<div class="adField"><label>🏫 새 반</label><div class="adPinRow"><select id="adTeE">'+(()=>{ const used=Object.values(HyBoss.teams()||{}).map(t=>t.e), f=TEMO.find(e=>used.indexOf(e)<0)||TEMO[0]; return TEMO.map(e=>'<option'+(e===f?' selected':'')+'>'+e+'</option>').join(''); })()+'</select><input id="adTeN" maxlength="10" placeholder="반 이름 (예: 사자반)" autocomplete="off"><button class="mini go" data-ad="teAdd">만들기</button></div></div>'
        +'<div class="adField"><label>넣을 반</label><select id="adTmTo"></select></div>'
        +'<div class="adPinRow"><input id="adTmQ" maxlength="20" placeholder="🔍 게임 이름 찾기" autocomplete="off" value="'+esc(tmQ)+'"></div>'
        +'<p class="adSmall">게임 이름을 누르면 바로 들어가요 · 이미 넣은 아이는 흐리게</p><div id="adTmNicks"></div>'
        +'<details class="adMore"><summary>▸ 여러 명 한 번에 붙여 넣기</summary><textarea id="adTmMany" rows="3" placeholder="민준, 서연, 하준 (쉼표나 줄바꿈)"></textarea><button class="mini go" data-ad="tmMany">넣기</button></details>'
      +'</details>'
      +''; }
  /* 시트 줄에서 그 아이 줄 찾기 (게임 이름 = 명단 이름)
     (v753 핫픽스) 사용자: 「아이들칸에서 …라는 아이가 표시가 안 돼 데일리30을 했는데」 — 시트 A칸은 「실명 (게임 이름)」 꼴이라 명단 이름이 게임 이름만이면 못 찾아 회색 점(📊 이번 주 표는 ✕)이 됐음.
     ① 글자 그대로(앞뒤 빈칸 · 대소문자 무시)가 먼저 · ② 없으면 👤 · 전각 괄호 · 띄어쓰기 · NFC · 보이지 않는 글자를 맞춘 뒤 「괄호 안(게임 이름)」·「괄호 밖(실명)」·명단에 넣을 때 10글자로 잘린 앞부분까지 — 딱 한 줄만 맞을 때만 붙임(두 줄이면 안 붙임) */
  function kidNm(s){ s=String(s==null?"":s); try{ s=s.normalize("NFC"); }catch(e){} return s.replace(/[\u200B-\u200D\u2060\uFEFF]/g,"").replace(/\uFF08/g,"(").replace(/\uFF09/g,")").replace(/^\s*\uD83D\uDC64\s*/,"").replace(/\s+/g," ").trim().toLowerCase(); }
  function kidPt(s){ const a=kidNm(s), m=a.match(/^(.*?)\s*\(([^()]*)\)$/); return m ? [a, m[2].trim(), m[1].trim()].filter(Boolean) : [a]; }
  /* (v789) 🎁 조치 「대상」 — 보낸 보석이 안 간 까닭: 서버는 「대상」이 게임 이름과 글자 그대로 같을 때만 줌 → 「실명 (게임 이름)」 · 명단 이름이 게임 이름과 다른 아이는 영영 못 받았음
     → 아이 번호(#태그)를 알면 번호로(이름을 바꿔도 · 기기를 바꿔도 그 아이), 모르면 괄호 안 게임 이름으로. k = 명단 번호(알면) */
  const tagKey=t=>String(t==null?"":t).replace(/\s+/g,"").toLowerCase();
  function toTag(who, k){ const s=HyBoss.plainN(who), K=HyBoss.kids()||{}; if(!s || s==="모두") return "";
    if(/^#\d{1,4}$/.test(s)) return ("0000"+s.slice(1)).slice(-4);
    if(!k){ const L=Object.keys(K).filter(x=>HyBoss.nkey(K[x].n)===HyBoss.nkey(s)); if(L.length===1) k=L[0]; }
    const names=kidPt(s); if(k && K[k]) kidPt(K[k].n).forEach(x=>names.push(x));
    try{ const D=rep && rep.d ? canonRep(rep.d) : {}; [D.weekly, D.week].forEach(R=>{ const r=kidRow(s, R); if(r) kidPt(r[0]).forEach(x=>names.push(x)); }); }catch(e){}
    try{ const t=window.AcctAdm && AcctAdm.tagOf && AcctAdm.tagOf(k, names); if(t) return t; }catch(e){}
    const T=(rep && rep.d && Array.isArray(rep.d.tags) ? rep.d.tags : Array.isArray(tagL) ? tagL.map(x=>[x.tag, x.nick]) : []).filter(x=>x && /^\d{4}$/.test(String(x[0]||"")) && !/^000[0-5]$/.test(x[0]));
    for(const n of names){ const q=tagKey(n), L=[...new Set(T.filter(x=>q && tagKey(HyBoss.plainN(x[1]))===q).map(x=>String(x[0])))]; if(L.length===1) return L[0]; if(L.length>1) return ""; }
    return ""; }
  function toWho(who, k){ const s=HyBoss.plainN(who), t=toTag(s, k); if(t) return "#"+t; const m=s.replace(/\uFF08/g,"(").replace(/\uFF09/g,")").match(/\(([^()]+)\)\s*$/); return m ? m[1].trim() : s; }
  /* 명단 · 시트 어디에도 없는 이름(잘못 친 이름) — 보내기 전에 물어봄 */
  function toKnown(who){ const q=tagKey(HyBoss.plainN(who)); if(!q || q==="모두" || toTag(who)) return true; try{ if(sendKids().concat(repKids()).some(n=>tagKey(n)===q || kidPt(n).some(x=>tagKey(x)===q))) return true; }catch(e){} return tagKey(get("hyeng_nick"))===q; }
  function kidRow(name, rows){ const R=(rows||[]).filter(r=>r && String(r[0]||"").trim()), n=String(name||"").trim().toLowerCase(); if(!n) return null;
    const ex=R.find(r=>String(r[0]||"").trim().toLowerCase()===n); if(ex) return ex;
    const A=kidPt(name), one=f=>{ const L=R.filter(f); return L.length===1 ? L[0] : null; };
    return one(r=>kidPt(r[0]).some(k=>A.indexOf(k)>=0)) || (A[0].length>=8 ? one(r=>kidNm(r[0]).indexOf(A[0])===0) : null); }
  /* (v753 P1-F) 💬 학부모 문자(pMsg · pmOf · 이번 주 글) 없앰 — 사용자: 「그 기능 없애도 돼 · 아이디 바뀌었다」 · 남김: 계정 카드 「🖨 부모님께 로그인 쪽지」 · 채팅 기록 보관 */

  function kidSum(k){ const K=HyBoss.kids(), x=K[k]; if(!x) return ""; const D=rep && rep.d ? canonRep(rep.d) : {}, W=kidRow(x.n, D.weekly), td=((HyDay.D||{})[HyDay.key()]||{})[k];
    const bits=[]; if(td && ((td.r|0)||(td.s|0))) bits.push('<i class="adDot on" title="오늘 함"></i>'); if(W && W[1]) bits.push(esc(W[1])+'일'); if(W && W[5]) bits.push(esc(W[5])+'%');
    return bits.length ? '<small>'+bits.join(' · ')+'</small>' : ''; }
  /* (v728) 📱 아이 자세히 — 화면을 덮는 한 장 (← 뒤로 = 보던 자리 그대로) · 안은 kidV2 (숫자 · 요일 · 💎 · 반 옮기기 · 이름 · 빼기) */
  function kidSheet(){ const sh=$("adKidSh"); if(!sh) return; const K=HyBoss.kids(), k=tmPick, on=ok && (tab==="class"||tab==="today"||tab==="rec"||(!!k && HyNowT.from===k)) && $("shAdmin").classList.contains("on") && !selMode && k && K[k];   /* (v735) PC·패드 = 오른쪽 서랍 · 🏠 오늘에서도 · (v753 P1-C) 🟢 지금 접속 판에서 연 아이는 어느 탭에서나 */
    if(!on){ if(!sh.hidden){ sh.hidden=true; sh.innerHTML=""; sh._h=""; } wdFit(); return; }   /* (v753 P1-H) 넓은 화면 오른쪽 칸 → 🏠 오늘이면 지금 접속 판으로 */
    const T=HyBoss.teams(), x=K[k], tr=Array.isArray(tagL) ? tagL.find(r=>String(r.nick||"").trim()===String(x.n||"").trim()) : null;
    sh.classList.toggle("wd", !PH()); sh.classList.toggle("wd2", wide());   /* (v753 P1-H) 1100 넘음 = 겹치는 서랍 대신 오른쪽 칸(.wd2 · 목록이 안 가려짐) */
    const nw=HyNowT.kid(k, nowBr());   /* (v753 P1-C) 반 · 지금 칩 · 금색 「주기」 줄 · 지금 하는 중이면 30칸 · 지금 문제 · 정해진 말 · ⏰ (#nwKN) · 이번 주(kidV2)는 접힘 */
    const h='<div class="kshTop"><button class="mini" data-ad="tmPick" data-k="'+esc(k)+'">'+(PH() ? '← 뒤로' : '✕ 닫기')+'</button><b>'+esc(x.n)+'</b>'+nw.top+'</div>'
      +(nw.live ? '' : '<div class="kshHd"><i class="tdyA big">'+esc(String(x.n||"?").replace(/^👤\s*/,"").slice(0,1))+'</i><div><b>'+esc(x.n)+'</b><small>'+[tr ? '#'+esc(tr.tag) : '', esc(T[x.t] ? ((T[x.t].e||"")+" "+T[x.t].n).trim() : "반 없음")].filter(Boolean).join(' · ')+'</small></div></div>')
      +nw.give+'<div class="knW" id="nwKN"></div>'+nw.wk(kidV2(k));
    if(sh._h!==h){ const y=sh.scrollTop; sh._h=h; sh.innerHTML=h; sh.scrollTop=y; } HyNowT.kidPaint(k); if(sh.hidden){ sh.hidden=false; sh.scrollTop=0; try{ sh.querySelector(".kshTop .mini").focus({preventScroll:true}); }catch(e){} } wdFit(); }
  function paintTeam(){ if(!ok || tab!=="class"){ kidSheet(); return; } try{ paintKV2(); mcPaint(1); }catch(e){ console.error(e); }   /* (v753 P1-G) 👥 명단·계정 카드 */ const T=HyBoss.teams(), K=HyBoss.kids(), L=$("adTmList"), N=$("adTmNicks"), S=$("adTmTo"); if(!L){ kidSheet(); return; }
    const st=$("adFbSt"); if(st) st.innerHTML = FB.mode()==="fb" ? '' : FB.mode() ? '🔴 학원 서버(인터넷)에 연결이 안 돼요 — 와이파이를 확인해 주세요' : '⏳ 연결 확인 중…';
    if(!tmTo || !T[tmTo]) tmTo=Object.keys(T)[0]||"";
    const grp=Object.keys(T).concat(Object.keys(K).some(k=>!T[K[k].t]) ? ["_"] : []);
    const q=kQ.trim().toLowerCase(), kidsOf=t=>Object.keys(K).filter(k=>(t==="_" ? !T[K[k].t] : K[k].t===t) && (!q || String(K[k].n).toLowerCase().indexOf(q)>=0)).sort((a,b)=>String(K[a].n).localeCompare(K[b].n));
    /* (v395) 아이 카드 — 이름(누르면 기록) + 💎 (두 번 누르면 +10) · ☑ 고르기 모드면 눌러서 고름 */
    const ph=PH(), tgOf=n=>{ const r=Array.isArray(tagL) ? tagL.find(x=>String(x.nick||"").trim()===String(n||"").trim()) : null; return r ? '#'+r.tag : ''; };
    /* (v728) 📱 아이 한 줄 — 얼굴 · 이름 · #태그 · 이번 주 · › (누르면 화면을 덮는 「아이 자세히」 한 장) · 💎 두 번 = +10 그대로 */
    const row=k=>{ const tg=tgOf(K[k].n), s0=kidSum(k).replace(/^<small>|<\/small>$/g,""), dn=/adDot on/.test(s0), sm=s0.replace(/<i class="adDot on"[^>]*><\/i>( · )?/,"");   /* 오늘 한 아이 = 얼굴에 초록 테 */
      return '<div class="kRow'+(selMode && sel[k]?' sel':'')+'"><button class="kRowB" data-ad="tmPick" data-k="'+esc(k)+'"><i class="tdyA'+(dn?' on':'')+'" title="'+(dn?'오늘 함':'')+'">'+(selMode ? (sel[k]?'☑':'☐') : esc(String(K[k].n||"?").replace(/^👤\s*/,"").slice(0,1)))+'</i><span class="kRowT"><b>'+esc(K[k].n)+(K[k].nw?' 🆕':'')+'</b><small>'+[tg ? esc(tg) : '', sm].filter(Boolean).join(' · ')+'</small></span>'+(selMode ? '' : '<i class="moC">›</i>')+'</button>'
        +(selMode ? '' : '<button class="kcG'+(gArm===k?' armed':'')+'" data-ad="kdGem1" data-k="'+esc(k)+'" aria-label="보석 +10">'+(gArm===k?'💎+10?':'💎')+'</button>')+'</div>'; };
    const chip=k=>ph ? row(k) : '<div class="kcW'+(selMode && sel[k]?' sel':'')+'"><button class="adKid big'+(tmPick===k && !selMode?' on':'')+'" data-ad="tmPick" data-k="'+esc(k)+'"><b>'+(selMode?(sel[k]?'☑ ':'☐ '):'')+esc(K[k].n)+(K[k].nw?' 🆕':'')+'</b>'+kidSum(k)+'</button>'
      +(selMode ? '' : '<button class="kcG'+(gArm===k?' armed':'')+'" data-ad="kdGem1" data-k="'+esc(k)+'" aria-label="보석 +10">'+(gArm===k?'💎+10?':'💎')+'</button>')+'</div>';
    const nt=HyBoss.nowT(), nw=(HyBoss.R||{}).now||{}, hm=x=>{ const d=new Date(x); return d.getHours()+":"+String(d.getMinutes()).padStart(2,"0"); };
    /* (v356) 🏫 지금 수업 반 — 공용 패드가 이 반으로 (이름 고르기에 이 반 먼저 · 이름 안 골라도 이 반 숙제·시험 · 오늘 한 아이에 이 반) */
    const nowBar = Object.keys(T).length ? '<section class="adCard adNow'+(nt?' on':'')+'"><h3>🏫 지금 수업 반<small>공용 패드(한양…·…패드)가 이 반으로 — 이름 고르기에 이 반 먼저 · 이름을 안 골라도 이 반 숙제·시험</small></h3>'
      +(nt ? '<p class="adNowNow"><b>'+esc((T[nt].e||"")+" "+T[nt].n)+'</b> 수업 중 · '+hm(nw.until)+'까지 (저절로 풀려요)</p>' : '<p class="adSmall">지금은 지정 안 됨 — 공용 패드는 모든 반 아이가 다 보여요</p>')
      +'<div class="adNowB">'+Object.keys(T).map(t=>'<button class="mini'+(t===nt?' go':'')+'" data-ad="nowSet" data-t="'+esc(t)+'">'+esc((T[t].e||"")+" "+T[t].n)+'</button>').join('')+(nt?'<button class="mini warn" data-ad="nowOff">■ 수업 끝</button>':'')+'</div></section>' : '';
    /* (v753 P1-G) 겹친 줄 · 공용 패드 이름 · 선생님 이름 줄 = 맨 위 👥 명단·계정 카드(#adFixW · mcCard) 「🧹 정리」 한 번 · 반 없음 칸 「모두 빼기」도 한 번 + ↩️ 10초 */
    const nSel=Object.keys(sel).filter(k=>sel[k] && K[k]).length;
    const selBar = selMode ? '<div class="adSelBar"><b>'+nSel+'명 골랐어요</b><button class="mini" data-ad="selAll">'+(q?'찾은 아이 모두':'모두')+'</button>'+[10,30,50].map(n=>'<button class="mini go" data-ad="selGem" data-n="'+n+'"'+(nSel?'':' disabled')+'>💎+'+n+'</button>').join('')+'<button class="mini" data-ad="selMode">취소</button></div>' : '';
    const NW=Object.keys(K).filter(k=>K[k].nw), newBar = NW.length ? '<div class="adCard dyWarn"><b>🙋 아이가 스스로 넣은 이름 ('+NW.length+'명)</b><p>'+NW.map(k=>esc(HyBoss.plainN(K[k].n))+' <small>('+esc(T[K[k].t] ? (T[K[k].t].e||"")+" "+T[K[k].t].n : "반 없음")+')</small>').join(' · ')+' — 맞으면 ✅ 확인, 아니면 아이 카드(🆕)에서 ✏️ 이름 · 반 옮기기 · 빼기 <button class="mini go" data-ad="nwOk">✅ 모두 확인</button></p></div>' : '';
    if(ph && kCls!=="all" && grp.indexOf(kCls)<0) kCls="all";
    const chips = ph && grp.length>1 ? '<div class="kCls">'+[["all","전체",Object.keys(K).length]].concat(grp.map(t=>[t, t==="_" ? "❔ 반 없음" : ((T[t].e||"")+" "+T[t].n).trim(), Object.keys(K).filter(k=>t==="_" ? !T[K[k].t] : K[k].t===t).length])).map(x=>'<button class="mini'+(x[0]===kCls?' on':'')+'" data-ad="kCls" data-t="'+esc(x[0])+'">'+esc(x[1])+' <b>'+x[2]+'</b></button>').join('')+'</div>' : '';
    const lh = newBar + chips + (grp.length ? grp.filter(t=>!ph || kCls==="all" || t===kCls).map(t=>{ const ks=kidsOf(t); if(q && !ks.length) return '';
        return '<section class="adCard adTm"><h3>'+(t==="_" ? '❔ 반 없음' : esc((T[t].e||"")+" "+T[t].n))+'<small>'+ks.length+'명</small>'+(t!=="_" ? '<span class="adTmBtns"><button class="mini" data-ad="teGrp" data-t="'+esc(t)+'" title="팀 대항전 구분 — 누르면 바뀜">'+esc(Cup.grName(Cup.grpT(t)))+'</button><button class="mini" data-ad="teRn" data-t="'+esc(t)+'">✏️</button><button class="mini warn" data-ad="teDel" data-t="'+esc(t)+'">지우기</button></span>' : (ks.length ? '<span class="adTmBtns"><button class="mini warn" data-ad="nocAll" data-t="_">모두 빼기</button></span>' : ''))+'</h3>'+(t==="_" && ks.length ? '<p class="adSmall">반이 없으면 계정을 못 만들고 💎 보내기에도 안 나와요 · 다른 아이와 같은 아이(예전 기기가 만든 실제 이름 줄 등)면 「모두 빼기」 (되돌리기 있어요)</p>' : '')
          +'<div class="adKids'+(ph?' kList':'')+'">'+(ks.length ? ks.map(chip).join('') : '<span class="adSmall">아직 없어요 — 위 ➕ 반·아이 넣기</span>')+'</div>'
          +'</section>'; }).join('')+(q && !grp.some(t=>kidsOf(t).length) ? '<p class="adSmall">「'+esc(kQ)+'」 아이가 없어요</p>' : '')
      : '<p class="adSmall">아직 반이 없어요 — 위 <b>➕ 반·아이 넣기</b>에서 반을 만들어요</p>') + selBar;
    if(L._h!==lh){ const sc=$("shAdmin").querySelector(".sheetIn"), top=sc?sc.scrollTop:0; L._h=lh; L.innerHTML=lh; if(sc) sc.scrollTop=top; }
    kidSheet();
    if(S){ const sh=Object.keys(T).map(t=>'<option value="'+esc(t)+'"'+(t===tmTo?' selected':'')+'>'+esc((T[t].e||"")+" "+T[t].n)+'</option>').join('') || '<option value="">먼저 반을 만들어요</option>'; if(S._h!==sh){ S._h=sh; S.innerHTML=sh; } }
    if(N){ const have={}; Object.keys(K).forEach(k=>{ have[String(K[k].n).toLowerCase()]=K[k].t; });
      const all=[...new Set(repKids().map(n=>String(n).trim()).filter(Boolean))].sort((a,b)=>a.localeCompare(b)), q=tmQ.trim().toLowerCase(), L2=all.filter(n=>!q || n.toLowerCase().indexOf(q)>=0);
      const nh = !all.length ? '<p class="adSmall">'+(ready() ? '시트에서 게임 이름을 불러오는 중… (안 나오면 아래 📊 반 전체 기록의 🔄 새로고침)' : '시트 연결(⚙️ 설정 → 🔑 서버 열쇠 ✅)이 되면 게임 이름이 여기 나와요 — 아래 「여러 명 붙여 넣기」로도 돼요')+'</p>'
        : '<div class="adKids">'+L2.slice(0,120).map(n=>{ const t=have[n.toLowerCase()]; return '<button class="adKid'+(t!=null?' in':'')+'" data-ad="tmAdd" data-n="'+esc(n)+'"'+(t!=null?' title="이미 있음"':'')+'>'+esc(n)+(t!=null && T[t] ? ' <i>'+esc(T[t].e||"✓")+'</i>' : t!=null ? ' <i>✓</i>' : '')+'</button>'; }).join('')+'</div>'
          +(L2.length>120 ? '<p class="adSmall">'+(L2.length-120)+'명 더 — 위에서 찾아요</p>' : '')+(q && !L2.length ? '<p class="adSmall">「'+esc(tmQ)+'」 게임 이름이 없어요 — 아래 붙여 넣기로 넣어요</p>' : '');
      if(N._h!==nh){ N._h=nh; N.innerHTML=nh; } } }
  function tmPut(names, t){ if(!t) return msg("먼저 반을 만들어요", false); const K=HyBoss.kids(); let n0=0, mv=0;
    { const st=(names||[]).filter(n=>HY_STAFF_NAME.test(HyBoss.plainN(n))); names=(names||[]).filter(n=>!HY_STAFF_NAME.test(HyBoss.plainN(n))); if(st.length && !names.length) return msg("「"+st.join(", ")+"」 — 선생님 이름은 아이 명단에 안 넣어요", false); }   /* (v751) 선생님 이름 줄이 아이 명단에 들어가 보석 보내기·이름 고르기에 남던 것 */
    names.forEach(n=>{ n=HyBoss.plainN(n).slice(0,10);   /* (v365) 👤 떼고 */ if(!n) return; const ex=Object.keys(K).find(k=>HyBoss.plainN(K[k].n).toLowerCase()===n.toLowerCase());
      if(ex){ if(HyBoss.plainN(K[ex].n)!==K[ex].n) FB.update("/hy/roster/k/"+ex, {n}); if(K[ex].t!==t){ FB.update("/hy/roster/k/"+ex, {t}); mv++; } } else { FB.set("/hy/roster/k/"+FB.id(), {n, t}); n0++; } });
    const T=HyBoss.teams(); msg((T[t] ? (T[t].e||"")+" "+T[t].n+" — " : "")+(n0 ? n0+"명 넣었어요" : "")+(mv ? (n0?" · ":"")+mv+"명 옮겼어요" : "")+(!n0 && !mv ? "이미 들어 있어요" : ""), true); }
  /* (v387) 🎁 보스 보상 현황표 — 보스 고르기(이번 주 · 지난주 · 바꾸기 전) + 아이마다 상태 */
  let rwSel="";
  const RW_ST={wait:["🎁 아직 안 받음","no"], got:["✅ 받음","ok"], sw:["⚔️ 3번 못 채움","mid"], fight:["⏳ 싸우는 중",""], none:["—",""]};
  function rwHtml(){ const L=HyBoss.rwBosses(); if(!L.length) return '<p class="adSmall">'+((HyBoss.C||{}).on ? '⏳ 보스 기록 불러오는 중…' : '주간 보스가 꺼져 있어요 — 켜면 여기서 아이마다 보상을 봐요')+'</p>';
    const cur=L.find(x=>x.B.id===rwSel) || L.find(x=>HyBoss.rwRows(x.B, x.D).some(r=>r.st==="wait")) || L[0], R=HyBoss.rwRows(cur.B, cur.D), T=HyBoss.teams();
    const cnt=k=>R.filter(r=>r.st===k).length, W=R.filter(r=>r.st==="wait");
    const ks=Object.keys(cur.B.max||{all:1}), dead=ks.filter(k=>HyBoss.stateOf(cur.B, cur.D, k).dead);
    const how = cur.B===HyBoss.P ? (dead.length===ks.length ? '🎉 쓰러뜨림' : '🏃 '+(dead.length?'일부 반 도망':'도망')+' — 깎은 만큼 작은 보상') : dead.length ? (dead.length===ks.length ? '🎉 쓰러뜨림' : '🎉 '+dead.map(k=>HyBoss.tName(k)).join(' · ')+' 쓰러뜨림') : '⏳ 아직 싸우는 중 — 쓰러뜨리면 받을 수 있어요';
    return (L.length>1 ? '<div class="adRow rwPick">'+L.map(x=>{ const n=HyBoss.rwRows(x.B, x.D).filter(r=>r.st==="wait").length; return '<button class="mini'+(x===cur?' go':'')+'" data-ad="rwSel" data-id="'+esc(x.B.id)+'">'+esc(x.wh)+' · '+esc(x.B.n)+(n?' <b class="rwN">'+n+'</b>':'')+'</button>'; }).join('')+'</div>' : '')
      +'<p class="rwHead"><b>'+esc(cur.wh)+' '+esc(cur.B.n)+'</b> · 💎'+(cur.B.gems|0)+' '+(cur.B.split==="prop"?'공격한 만큼':'똑같이 나눔 (⚔️3번 이상)')+' · '+how+'</p>'
      +'<div class="rwSum"><span class="ok">✅ 받음 '+cnt("got")+'</span><span class="no">🎁 안 받음 '+cnt("wait")+'</span><span class="mid">⚔️ 3번 못 채움 '+cnt("sw")+'</span>'+(cnt("fight")?'<span>⏳ 싸우는 중 '+cnt("fight")+'</span>':'')+'</div>'
      +(W.length ? '<div class="adNote rwTell">🎁 <b>'+W.map(r=>esc(r.n)).join(' · ')+'</b> — 아이 화면 Daily 30 맨 위 👹 보스 카드에서 「🎁 보상 받기」를 누르게 알려 주세요'+(cur.B===HyBoss.P?' (지난주 보상은 이번 주 일요일까지)':'')+'</div>' : '')
      +(R.length ? '<div class="adTbl"><table class="rwTbl"><tr><th>아이</th><th>반</th><th>⚔️ 휘두름</th><th>깎은 체력</th><th>보상</th><th>상태</th></tr>'
        +R.map(r=>'<tr><td>'+esc(r.n)+'</td><td>'+(r.t && T[r.t] ? esc((T[r.t].e||"")+" "+T[r.t].n) : '-')+'</td><td>'+(r.d>0 ? r.sw+'번' : '-')+'</td><td>'+(r.d>0 ? (r.d|0).toLocaleString() : '-')+'</td><td>'+(r.g>0 ? '💎'+r.g : '-')+'</td><td class="'+RW_ST[r.st][1]+'">'+RW_ST[r.st][0]+(r.st==="sw" ? ' <small>('+r.sw+'/'+HyBoss.MIN_SW+')</small>' : '')+'</td></tr>').join('')+'</table></div>'
        : '<p class="adSmall">아직 공격한 아이가 없어요</p>'); }
  function paintRw(){ const el=$("adBossRw"); if(!el) return; const h=rwHtml(); if(el._h!==h){ el._h=h; el.innerHTML=h; } }
  function paintTodo(){ const el=$("adTodo"); if(!el) return; const h=todo(rep && rep.d ? canonRep(rep.d) : null); if(el._h===h) return; const sc=$("shAdmin").querySelector(".sheetIn"), top=sc?sc.scrollTop:0; el.outerHTML=h; const n=$("adTodo"); if(n) n._h=h; if(sc) sc.scrollTop=top; }   // (v387) 서버 소식이 오면 「오늘 할 일」만 다시
  function paintRaid(){ if(AdHold.wait("raid", paintRaid)) return; if(ok && tab==="class"){ paintTodo(); paintTeam(); return; } if(ok && tab==="today"){ paintTodo(); connPaint(); kidSheet(); return; } if(ok && tab==="now"){ try{ rmSync(true); paintRemote(); paintFav(); }catch(e){ console.error(e); } } if(!ok || (tab!=="now" && tab!=="work" && tab!=="prize")) return; const st=$("adFbSt"), R=$("adRoster")||{}, B=$("adBossSt");   /* (v629) 주간 보스 = 🎁 보상 탭 */
    if(st) st.innerHTML = FB.mode()==="fb" ? '' : FB.mode() ? '🔴 학원 서버(인터넷)에 연결이 안 돼요 — 지금 바꾼 명단·방은 이 기기 안에서만 돼요. 와이파이를 확인해 주세요' : '⏳ 연결 확인 중…';
    const T=HyBoss.teams(), K=HyBoss.kids();
    const rh = (Object.keys(T).length ? Object.keys(T).map(t=>{ const ks=Object.keys(K).filter(k=>K[k].t===t);
      return '<div class="adTeam"><div class="adTeamH"><b>'+esc((T[t].e||"")+" "+T[t].n)+'</b><small>'+ks.length+'명</small><button class="mini warn" data-ad="teDel" data-t="'+esc(t)+'">반 지우기</button></div>'
        +'<div class="adChips">'+ks.map(k=>'<span>'+esc(K[k].n)+' <button class="adChipX" data-ad="kdDel" data-k="'+esc(k)+'" aria-label="빼기">✕</button></span>').join('')+'</div>'
        +'<div class="adPinRow"><input id="adKn_'+esc(t)+'" maxlength="60" placeholder="이름 넣기 (쉼표로 여러 명)"><button class="mini" data-ad="kdAdd" data-t="'+esc(t)+'">➕</button></div></div>'; }).join('')
      : '<p class="adSmall">아직 반이 없어요. 아래에서 반을 만들고 이름을 넣어요.</p>');
    if(R._h!==rh){ R._h=rh; R.innerHTML=rh; }   // 같은 내용이면 그대로 (치는 중인 이름 칸이 지워지지 않게)
    paintRw();
    const b=HyBoss.B; if(!B) return;
    const LN=$("adLine"); if(LN){ const TS=!!(b && b.test), i=b && !TS ? b.i%BOSS_LINE.length : -1;
      const nx = !b ? -1 : TS ? b.i%BOSS_LINE.length : (i+1)%BOSS_LINE.length;
      const lh=(!b?'<p class="adSmall adPickH">⚠️ <b>주간 보스가 꺼져 있어요</b> — 아래 「▶ 주간 보스 켜기」를 누르거나, <b>🧪 테스트 슬라임</b>을 누르면 켜면서 이번 주는 테스트로 시작해요</p>':'')+(b?'<p class="adSmall adPickH">👇 <b>보스를 눌러 이번 주 보스를 바꿔요</b> · 🧪 = 이번 주만 테스트 슬라임 · 아이들이 깎은 데미지는 이어지고, 다음 주는 그다음 보스예요</p>':'')+'<div class="adLine">'+(true ? '<button data-ad="wkTest" class="adLineB adLineT'+(TS?(HyBoss.allDead(b)?' now done':' now'):'')+'"><img src="assets/boss/'+BOSS_TEST.img+'.webp" alt=""><b>🧪 '+esc(BOSS_TEST.n)+'</b><small>체력 '+Math.round(BOSS_TEST.hp*((HyBoss.C||{}).hpx||1))+' · 💎'+BOSS_TEST.gems+'</small><i>'+(TS?(HyBoss.allDead(b)?'🎉 처치 · 누르면 끄기':'⚔️ 이번 주 · 누르면 끄기'):b?'이번 주만 시험':'눌러서 켜고 시험')+'</i></button>' : '')+BOSS_LINE.map((x,k)=>{ const cls = i<0 ? '' : k===i ? (HyBoss.allDead(b)?' now done':' now') : '';   /* (v311) 눌러서 고르기 */
          return '<'+(b?'button data-ad="wkPick" data-i="'+k+'"':'span')+' class="adLineB'+cls+(k===nx?' nx':'')+'"><img src="assets/boss/'+x.img+'.webp" alt=""'+(x.hue?' style="filter:hue-rotate('+x.hue+'deg) saturate(1.3)"':'')+'><b>'+(k+1)+'. '+esc(x.n)+'</b><small>'+x.per+'/명 · 💎'+x.gems+'</small><i>'+(k===i?(HyBoss.allDead(b)?'🎉 처치':'⚔️ 이번 주'):k===nx?'⏭ 다음 주':'')+'</i></'+(b?'button':'span')+'>'; }).join('')+'</div>';
      if(LN._h!==lh){ LN._h=lh; LN.innerHTML=lh; } }
    if(!b){ B.innerHTML='<p class="adSmall">'+((HyBoss.C||{}).on ? '⏳ 보스 준비 중…' : '주간 보스가 꺼져 있어요.')+'</p>'; return; }
    const D=HyBoss.D||{}, ks=Object.keys(b.max||{all:1}), P=HyBoss.P;
    let pv=''; if(P){ const pk=Object.keys(P.max||{all:1}); pv='<small class="adSmall">지난주 '+esc(P.n)+': '+pk.map(k=>{ const s=HyBoss.stateOf(P, HyBoss.PD, k); return esc(k==="all"?"":HyBoss.tName(k)+" ")+(s.dead?'🎉 처치':'🏃 도망 ('+Math.round((1-s.pct)*100)+'%)'); }).join(' · ')+'</small>'; }
    B.innerHTML='<div class="adBossH"><b>🏠 이번 주 '+esc(b.n)+'</b><small>'+(b.team?'반 대항전':'반 전체')+' · 보상 💎'+(b.gems|0)+' '+(b.split==="prop"?'공격한 만큼':'똑같이')+' · ⏰ '+HyBoss.leftTxt(b)+'</small></div>'
      +ks.map(k=>{ const s=HyBoss.state(k), pc=Math.round(s.pct*100), top=Object.keys(D).filter(x=>k==="all"||D[x].t===k).sort((x,y)=>(D[y].d|0)-(D[x].d|0));
        return '<div class="adBossT'+(s.dead?' dead':'')+'"><div class="adBossTn">'+esc(k==="all"?"반 전체":HyBoss.tName(k))+(s.dead?' · 🎉'+(s.dead.by?' '+esc(s.dead.by)+' 마지막 일격':' 쓰러뜨림'):'')+'</div><div class="rdHp"><i style="width:'+pc+'%"></i><span>'+s.hp.toLocaleString()+' / '+s.max.toLocaleString()+' · '+pc+'%</span></div>'
          +'<small>공격한 아이 '+top.length+'명'+(top.length?' · '+top.slice(0,6).map(x=>esc(D[x].n)+' '+(D[x].d|0)).join(' · '):'')+'</small></div>'; }).join('')+pv; }
  /* ── (v306) 📋 우리 반 — 시트 요약 탭을 서버(Code.gs v3 report)에서 받아 보여 줌. 받은 것은 기기에 저장(인터넷이 안 되면 마지막 것) ── */
  let rkPer=0;   /* (v667) 📊 랭킹 통계 — 고른 기간 (0 이번 주 · 1 지난주 · 2 이번 달 · 3 지난달) */
  const RK="hyeng_admin_rep"; let rep=null, repBusy=false, repErr="", repFail=0, tagFail=0, pre={bt:"", rd:""};   /* (v687) repFail·tagFail = 실패한 시각 (30초는 저절로 다시 안 부름) */ try{ rep=JSON.parse(localStorage.getItem(RK)); }catch(e){}
  /* (v687) QA: 서버가 오류를 주면 그릴 때마다 또 불러서 1초에 몇 번씩 끝없이 요청 (서버가 바쁠 때 더 바빠짐 · 알림도 계속)
     → 실패하면 30초 동안은 저절로 다시 안 부름 (🔄 다시 불러오기 단추·force 는 바로) */
  function loadRep(force){ if(!ready() || repBusy) return; if(!force && rep && Date.now()-rep.at<60000) return; if(!force && repFail && Date.now()-repFail<30000) return; repBusy=true;
    Online.submit({type:"report", tk}).then(r=>{ repBusy=false;
      if(r && r.ok && r.rep){ rep={at:Date.now(), d:r.rep}; repErr=""; repFail=0; try{ localStorage.setItem(RK, JSON.stringify(rep)); }catch(e){} }
      else { repErr = (r && r.err==="type") ? "old" : "net"; repFail=Date.now(); }
      if(ok && repTab()){ keepScroll=true; draw(); if(repErr==="net" && Date.now()-(loadRep._t||0)>5*60e3){ loadRep._t=Date.now(); msg("시트를 못 불러왔어요 · 인터넷 확인 · 잠시 뒤 다시 불러요", false); } } })   /* (v753 P1-A) 같은 알림은 5분 안에 다시 안 띄움 */.catch(()=>{ repBusy=false; repErr="net"; repFail=Date.now(); }); }
  /* (v361) 사용자: 「반·아이 넣기」 목록에 구글 시트 아이들이 많이 없음 — 예전엔 「기기별 이름」(기기마다 마지막 이름 하나)만 써서,
     공용 패드를 같이 쓰는 아이·이름을 바꾼 아이가 빠지고 👤토토·토토 처럼 겹쳤다 → 시트 여러 탭(주간 체크·주간 리포트·오늘의 30·진도표·기기별 이름)의 아이 이름을 모두 모아
     👤 떼고 · 공용 패드(🏫·한양…·…패드)·PLAYER·플레이어 N 빼고 · 한 번씩 */
  /* (v751) 보석·공지 보낼 아이 = 반이 있는 명단 아이(👤 뗀 이름) — 겹친 줄·선생님 이름 빼고 · 명단이 비었으면 예전처럼 시트 이름 */
  function rosterKids(){ let K={}, T={}; try{ K=HyBoss.kids()||{}; T=HyBoss.teams()||{}; }catch(e){} const dup={}; try{ HyBoss.dupNoClass().forEach(k=>{ dup[k]=1; }); }catch(e){}
    return [...new Set(Object.keys(K).filter(k=>T[K[k].t] && !dup[k] && !HyBoss.padN(K[k].n)).map(k=>HyBoss.plainN(K[k].n)).filter(n=>n && !HY_STAFF_NAME.test(n)))]; }
  function sendKids(){ const ns=rosterKids(); return (ns.length ? ns : repKids()).sort((a,b)=>a.localeCompare(b)); }
  function repKids(){ const d=(rep && rep.d)||{}, out=[], seen={};
    const add=n=>{ n=String(n==null?"":n).replace(/^👤\s*/,"").trim(); if(!n || n.length>20) return; if(/^(PLAYER|아이|이름|학생)$/i.test(n) || /^🏫|^플레이어\s*\d*$|^한양|패드$/.test(n) || HY_STAFF_NAME.test(n)) return;   /* (v751) 선생님 이름은 아이로 안 넣음 */
      const k=n.toLowerCase(); if(seen[k]) return; seen[k]=1; out.push(n); };
    ["week","weekly","today","prog"].forEach(t=>{ (Array.isArray(d[t]) ? d[t] : []).forEach((r,i)=>{ if(i===0 && /아이|이름/.test(String(r && r[0]))) return; add(r && r[0]); }); });
    (Array.isArray(d.nicks) ? d.nicks : []).forEach(add);
    return out; }
  function repWeak(n){ const M=(rep && rep.d && rep.d.miss)||[]; let w=M.filter(r=>r[0] && r[0]!=="단어").map(r=>String(r[0]).trim().toLowerCase()).filter(x=>Study.word(x));
    if(!w.length){ try{ w=Stats.topMiss(15).map(m=>m.en).filter(en=>Study.word(en)); }catch(e){} } return w.slice(0, n||10); }
  /* (v563) 🏝 마을 현황 — 서버 v8 report.town (시트 「마을 현황」 탭: 아이 한 줄) · 이름은 👤·띄어쓰기 떼고 소문자로 맞춤 */
  const townKey=n=>String(n==null?"":n).replace(/^(👤\s*)+/,"").replace(/\s+/g,"").toLowerCase();
  /* (v751) 사용자 「시트에선 다이아가 두 개로 보여 · 마을 코인은 나두고」 — 💎 는 게임 지갑 하나라 마을 칸에서 뺌 (서버 v33 「마을 현황」 = 아이·태그·마지막·코인·미끼·은행 코인·강화·버전)
     머리 줄 이름으로 읽음 → 예전 시트(보석·모은 보석·은행 보석 칸이 있던 것)도 · 새 시트도 같은 자리에 · 같은 아이 줄이 둘이면 마지막에 한 줄 */
  const TOWN_H0=["아이","태그","마지막","보석","모은 보석","코인","미끼","은행 코인","은행 보석","강화","버전"];
  function townRows(D){ const A=(D && Array.isArray(D.town)) ? D.town : [], H=(A.find(r=>r && String(r[0]).trim()==="아이")||TOWN_H0).map(v=>String(v).trim()), by={};
    const pk=(r,n)=>{ const i=H.indexOf(n); return i>=0 && r[i]!=null ? r[i] : ""; };
    const T=A.filter(r=>r && r[0] && String(r[0]).trim()!=="아이").map(r=>({n:r[0], tag:pk(r,"태그"), at:pk(r,"마지막"), coin:pk(r,"코인"), bait:pk(r,"미끼"), bank:pk(r,"은행 코인"), tup:pk(r,"강화"), ver:pk(r,"버전")}));
    T.forEach(r=>{ const k=townKey(r.n); if(k && (!by[k] || String(r.at||"")>String(by[k].at||""))) by[k]=r; }); return {L:Object.keys(by).map(k=>by[k]), by}; }
  const twv=v=>{ const t=String(v==null?"":v).trim(); return t==="" ? '—' : esc(t); };
  function townTds(r){ if(!r) return '<td class="town">—</td><td class="town">—</td><td class="town">—</td>';
    return '<td class="town">'+twv(r.coin)+'</td><td class="town">'+twv(r.bait)+'</td><td class="town">'+twv(r.bank)+'</td>'; }
  function townClassCard(D){ const TW=townRows(D);
    if(!D || !Array.isArray(D.town)) return card('🏝 My Town (반 전체)', (srv && srv.v>0 && srv.v<8 ? '<p class="adSmall">서버(Code.gs)를 <b>v8</b> 이상으로 바꾸면 아이마다 🪙 코인 · 🪱 미끼 · 🏦 은행이 여기와 시트 「마을 현황」 탭에 나와요 (지금 v'+(srv.v|0)+')</p>'
        +'<ol class="adSteps"><li>아래 <b>📋 새 Code.gs 복사</b></li><li>구글 시트 → <b>확장 프로그램 → Apps Script</b> → Code.gs 글을 모두 지우고 붙여 넣기 → 💾 저장</li><li><b>배포 → 배포 관리 → ✏️ → 버전: 새 버전 → 배포</b> (「새 배포」는 누르지 마세요)</li></ol>'
        +'<button class="mini go" data-ad="copyGs">📋 새 Code.gs 복사</button><textarea id="adGsTxt" rows="3" style="display:none;margin-top:8px" readonly></textarea>'
      : '<p class="adSmall">아직 기록이 없어요 — 아이들이 v563 이상에서 한 판 하면 쌓여요</p>'));
    if(!TW.L.length) return card('🏝 My Town (반 전체)', '<p class="adSmall">아직 기록이 없어요 — 아이들이 한 판 하면 시트 「마을 현황」 탭에 쌓여요</p>');
    const SK={}; rosterKids().forEach(n=>{ SK[townKey(n)]=1; }); const L=TW.L.filter(r=>!Object.keys(SK).length || SK[townKey(r.n)]).sort((a,b)=>String(b.at||"").localeCompare(String(a.at||"")));   /* (v751) 명단(반 있는 아이)에 있는 아이만 — 시험 이름·예전 줄은 흔적이라 뺌 */
    return card('🏝 My Town (반 전체) · '+L.length+'명', '<div class="adTbl"><table class="kidSum"><tr><th>아이</th><th>🪙</th><th>🪱</th><th>🏦 코인</th><th>강화</th><th>마지막</th></tr>'
      +L.map(r=>'<tr><td>'+esc(String(r.n).replace(/^👤\s*/,""))+(r.tag?' <small>'+esc(r.tag)+'</small>':'')+'</td><td class="town">'+twv(r.coin)+'</td><td class="town">'+twv(r.bait)+'</td><td class="town">'+twv(r.bank)+'</td><td><small>'+twv(r.tup)+'</small></td><td><small>'+twv(r.at)+'</small></td></tr>').join('')+'</table></div>',
      '시트 「마을 현황」 탭 · 아이마다 마지막 판 기준 · 💎 는 게임과 같은 지갑이라 아이 현황에서'); }
  const cellCls=v=>/^✅/.test(v)?'ok':/^🔸/.test(v)?'mid':/^❌/.test(v)?'no':/^⭐/.test(v)?'we':'';
  function klass(){
    if(!Online.on()) return card('📋 우리 반', '<p class="adSmall">온라인 기록이 꺼져 있어요</p>');
    if(!ready() && !(srv && srv.v<0 && rep)) return '<div class="full">'+offLine()+(srv && srv.v<0 ? '' : setupCard())+'</div>';   /* (v753 P1-A) 연결 줄은 위 ⚠️ 띠 하나 (자세히는 ⚙️ 🔌 연결) */
    if((srv && srv.v>0 && srv.v<3) || repErr==="old") return '<div class="full">'+card('📋 우리 반 — 서버를 한 번만 바꿔 주세요', '<ol class="adSteps"><li>아래 <b>📋 새 Code.gs 복사</b></li><li>구글 시트 → <b>확장 프로그램 → Apps Script</b> → Code.gs 글을 모두 지우고 붙여 넣기 → 💾 저장</li><li><b>배포 → 배포 관리 → ✏️ → 버전: 새 버전 → 배포</b> (「새 배포」는 누르지 마세요)</li><li>여기서 <b>🔄 다시 확인</b></li></ol>'
      +'<button class="play adGo" data-ad="copyGs">📋 새 Code.gs 복사</button><textarea id="adGsTxt" rows="3" style="display:none;margin-top:8px" readonly></textarea><button class="mini" data-ad="recheck" style="width:100%;margin-top:8px">🔄 다시 확인</button>'
      +'<p class="adSmall">한 번만 하면 시트 요약(주간 체크 · 오늘 공부 · 확인 필요 · 틀린 단어 · 진도표)을 여기서 바로 볼 수 있어요. 선생님 열쇠는 그대로예요.</p>')+'</div>';
    const D=rep && rep.d ? canonRep(rep.d) : null; let h='';
    h+='<div class="full adRepTop">'+(D && D.head ? '<b>'+esc(D.head)+'</b>' : '')+'<small>'+(rep && !(srv && srv.v<0) ? when(rep.at)+' 기준' : '')+(repBusy?' · 불러오는 중…':'')+'</small><button class="mini" data-ad="repLoad">🔄 새로고침</button></div>';   /* (v753 P1-A) 끊겼을 때 「마지막으로 받은 것 · 기준」은 위 ⚠️ 띠와 같은 말이라 뺌 */
    if(!D) return h+'<p class="adSmall full">'+(repBusy?'시트에서 불러오는 중…':'🔄 새로고침을 눌러 주세요')+'</p>';
    const W=D.week||[]; if(W.length>1){ const hd=W[0], rows=W.slice(1).filter(r=>r[0]);
      h+='<div class="full">'+card('📅 이번 주 출석'+(D.weekOf?' · '+esc(D.weekOf):''), '<div class="adTbl"><table><tr>'+[0,1,2,3,4,5,6,7,16].map(i=>'<th>'+esc(String(hd[i]||'').replace(/ \d+\/\d+$/,''))+'</th>').join('')+'</tr>'
        +rows.map(r=>'<tr>'+[0,1,2,3,4,5,6,7].map(i=>'<td class="'+(i?cellCls(r[i]||''):'')+'">'+esc(r[i]||'')+'</td>').join('')+'<td class="st">'+esc(r[16]||'')+'</td></tr>').join('')+'</table></div>', '✅ 목표 · 🔸 조금 · ❌ 안 함 · ⭐ 주말')+'</div>'; }
    /* (v667) 📊 랭킹 통계 — 사용자: 「주·월 통계치를 나한테 줘야 해 — 누가 1등을 몇 번 했는지 · 며칠 했는지 · 몇 문제 했는지」 (서버 v23 report.rk) */
    { const K=D.rk; let b='';
      if(!K && srv && srv.v>=23) b='<p class="adSmall">아직 통계가 안 왔어요 — 위 🔄 새로고침을 눌러 주세요</p>';   /* (v735) 서버는 이미 v23 이상 */
      else if(!K && !srvNeed(23)) b=offLine();   /* (v753 P1-A) 확인 중 · 인터넷 끊김 = 서버 버전을 모름 → 「서버를 v23 으로」 대신 한 줄 */
      else if(!K) b='<p class="adSmall">서버(Code.gs)를 <b>v23</b> 으로 바꾸면 주·월 통계(하루 1등 · 한 날 · 푼 문제)와 아이들 화면의 🔥 오늘의 대결이 열려요'+(srv && srv.v>0 ? ' (지금 v'+(srv.v|0)+')' : '')+'</p>'
        +'<ol class="adSteps"><li>아래 <b>📋 새 Code.gs 복사</b></li><li>구글 시트 → <b>확장 프로그램 → Apps Script</b> → Code.gs 글을 모두 지우고 붙여 넣기 → 💾 저장</li><li><b>배포 → 배포 관리 → ✏️ → 버전: 새 버전 → 배포</b> (「새 배포」는 누르지 마세요)</li></ol>'
        +'<button class="mini go" data-ad="copyGs">📋 새 Code.gs 복사</button><textarea id="adGsTxt" rows="3" style="display:none;margin-top:8px" readonly></textarea>';
      else if(K.err || !Array.isArray(K.per) || !K.per.length) b='<p class="adSmall">통계를 계산하지 못했어요'+(K.err ? ' ('+esc(K.err)+')' : '')+' — 🔄 새로고침을 눌러 주세요</p>';
      else { const pi=Math.max(0, Math.min(K.per.length-1, rkPer|0)), p=K.per[pi], mon=/^m/.test(p.k), R=p.rows||[], md=x=>{ const a=String(x||"").split("-"); return (+a[1])+'/'+(+a[2]); }, live=K.today>=p.from && K.today<=p.to, n=v=>(v|0).toLocaleString(), z=v=>v ? '' : ' class="z"';
        b='<div class="adSeg">'+K.per.map((x,i)=>'<button class="'+(i===pi?'on':'')+'" data-ad="rkPer" data-i="'+i+'">'+esc(x.name)+'</button>').join('')+'</div>'
          +'<p class="adSmall">'+md(p.from)+' ~ '+md(p.to)+' · 하루 1등이 정해진 날 '+(p.dn|0)+'일'+(live ? ' (오늘은 밤 12시에 정해져요)' : '')+'</p>'
          +(R.length ? '<div class="adTbl"><table class="rkStat"><tr><th>아이</th><th>🥇 하루 1등</th><th>'+(mon ? '🏆 주 1등' : '주 순위')+'</th><th>📅 한 날</th><th>✏️ 푼 문제</th><th>정답률</th><th>끝낸 판</th><th>점수</th></tr>'
              +R.map(r=>'<tr><td>'+esc(r.n)+(r.g ? ' <small>'+esc(r.g)+'</small>' : '')+'</td><td'+z(r.d1)+'>'+(r.d1 ? '<b>'+r.d1+'번</b>' : '–')+'</td><td'+z(mon ? r.w1 : r.rk)+'>'+(mon ? (r.w1 ? '<b>'+r.w1+'번</b>' : '–') : (r.rk ? r.rk+'위' : '–'))+'</td><td>'+(r.days|0)+'일</td><td><b>'+n(r.q)+'</b></td><td class="'+(r.ok>=90?'ok':r.ok>=75?'mid':r.q?'no':'')+'">'+(r.q ? (r.ok|0)+'%' : '–')+'</td><td>'+n(r.r)+'판</td><td'+z(r.sc)+'>'+(r.sc ? n(r.sc) : '–')+'</td></tr>').join('')
              +'</table></div><div class="adRow"><button class="mini" data-ad="rkCopy">📋 표 복사</button></div>'
            : '<p class="adSmall">이 기간에는 Daily 30 기록이 없어요</p>'); }
      h+='<div class="full">'+card('📊 랭킹 통계', b, '하루 1등 = 그날 점수를 가장 많이 올린 아이 · 푼 문제 = Daily 30·문법 (연습 포함 · 배틀·레이드 제외)')+'</div>'; }
    const T=D.today||[], tr=T.filter(r=>r[0] && r[0]!=="아이"), tOk=T[0] && T[0][0]==="아이";
    h+=card('📚 오늘 공부한 아이'+(tOk?' '+tr.length+'명':''), tOk && !tr.length ? '<p class="adSmall">오늘은 아직 공부한 아이가 없어요</p>' : tOk && tr.length ? '<div class="adTbl"><table><tr><th>아이</th><th>판</th><th>정답률</th><th>분</th><th>마지막</th></tr>'+tr.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td><td>'+esc(r[4])+'</td><td>'+esc(r[5])+'</td><td>'+esc(r[6])+'</td></tr>').join('')+'</table></div>' : '<p class="adSmall">'+esc((T[0]||[])[0]||'아직 없어요')+'</p>');
    /* (v753 P1-A) 📌 확인 필요는 「단어·문법」 보기(checkCard) 한 곳 · 🏠 할 일에는 한 줄 */
    const M=(D.miss||[]).filter(r=>r[0] && r[0]!=="단어").slice(0,12);
    try{ const cl=Cls.adminCard(); if(cl) h+=card('🎮 수업 게임 기록', cl, '레이드 · 배틀 · 보드게임 — 끝날 때 TV 가 적어요 (최근 12판)'); }catch(e){}
    h+=card('📕 반이 많이 틀린 단어', M.length ? '<div class="adWords">'+M.map(r=>'<span>'+esc(r[0])+'<i>×'+esc(r[1])+'</i></span>').join('')+'</div><div class="adRow"><button class="mini" data-ad="weakBt">🏫 이 단어로 배틀</button><button class="mini" data-ad="weakRd">⚔️ 레이드 방패 단어로</button></div>' : '<p class="adSmall">아직 없어요</p>', '최근 며칠');
    /* (v650) ⑤ 🧠 며칠 뒤에도 기억하나 — 복습 날이 된 단어를 처음에 맞힌 비율 (서버 v19 · scores 의 「며칠 뒤 맞힘/푼 수/틀린 단어」 칸) */
    { const L=D.learn; let b='';
      if(!L) b=srvNeed(19) || (srv && srv.v>=19) ? '<p class="adSmall">'+(srv.v>=19 ? '아직 기록이 안 왔어요 — 위 🔄 새로고침을 눌러 주세요' : '서버를 v19 로 올리면 보여요 (Code.gs 붙여 넣고 새 버전으로 배포)')+'</p>' : offLine();   /* (v753 P1-A) */
      else if(!(L.kids||[]).length) b='<p class="adSmall">아직 기록이 없어요 — 아이들이 새 버전으로 복습 단어를 풀면 쌓여요 (며칠 걸려요)</p>';
      else { const K=L.kids, ok=K.reduce((a,k)=>a+(k.ok|0),0), tot=K.reduce((a,k)=>a+(k.tot|0),0), pc=(o,t)=>t ? Math.round(o/t*100)+'%' : '—', W=L.words||[];
        b='<p class="adLearnT">반 전체 <b>'+pc(ok,tot)+'</b> <small>('+ok+'/'+tot+'문제 · 그날 정답률이 아니라 며칠 뒤 첫 번에 맞힌 비율)</small></p>'
          +(W.length ? '<p class="adSmall">📌 반이 안 붙는 단어 — 수업에서 5분만 짚어 주세요</p><div class="adWords">'+W.map(r=>'<span>'+esc(r[0])+'<i>'+esc(r[1])+'명</i></span>').join('')+'</div>' : '')
          +'<div class="adTbl"><table><tr><th>아이</th><th>며칠 뒤 정답률</th><th>안 붙는 단어</th><th>약한 문법</th><th>🎤</th></tr>'+K.map(k=>'<tr><td>'+esc(k.n)+'</td><td'+(k.tot>=5 && k.ok/k.tot<0.6?' class="adLow"':'')+'>'+pc(k.ok,k.tot)+' <small>'+(k.ok|0)+'/'+(k.tot|0)+'</small></td><td>'+((k.w||[]).map(x=>esc(x[0])+(x[1]>1?' ×'+x[1]:'')).join(', ')||'—')+'</td><td>'+(k.g ? esc(String(k.g[0]).replace(/^.*문법 · /,""))+' <small>'+(k.g[1]|0)+'%</small>' : '—')+'</td><td>'+(k.sp|0)+'</td></tr>').join('')+'</table></div>'; }
      /* (v654) 🎮 모드별 사용 시간 — 시트 「모드 사용」 탭 (서버 v21) */
      { const U=D.use; let u='';
        if(!U) u=srvNeed(21) || (srv && srv.v>=21) ? '<p class="adSmall">'+(srv.v>=21 ? '아직 기록이 안 왔어요 — 위 🔄 새로고침을 눌러 주세요' : '서버를 v21 로 올리면 보여요 (Code.gs 붙여 넣고 새 버전으로 배포)')+'</p>' : offLine();   /* (v753 P1-A) */
        else if(!(U.modes||[]).some(r=>r[2]>0)) u='<p class="adSmall">아직 기록이 없어요 — 아이들 기기가 새 버전(v654~)이 되면 쌓여요</p>';
        else { const mx=Math.max(1, ...U.modes.map(r=>r[2])), tot=U.modes.reduce((a,r)=>a+r[2],0), hm=v=>v>=60 ? Math.floor(v/60)+'시간 '+Math.round(v%60)+'분' : Math.round(v)+'분';
          u='<p class="adSmall">최근 '+(U.days|0)+'일 · 아이 '+(U.kids|0)+'명 · 모두 '+hm(tot)+' · 안 쓰는 모드는 0 으로 보여요 (자세히는 시트 「모드 사용」 탭)</p><div class="adUse">'
            +U.modes.map(r=>'<div class="adUseR'+(r[2]>0?'':' zero')+'"><b>'+esc(r[1])+'</b><i><u style="width:'+Math.round(r[2]/mx*100)+'%"></u></i><span>'+hm(r[2])+'</span><small>'+(r[3]|0)+'명 · '+(tot?Math.round(r[2]/tot*100):0)+'%</small></div>').join('')+'</div>'; }
        h+='<div class="full">'+card('🎮 모드별 사용 시간', u, '어디서 시간을 보내나')+'</div>'; }
      h+='<div class="full">'+card('🧠 며칠 뒤에도 기억하나', b, '최근 14일')+'</div>';
      /* (v653) 📒 문법별 정답률 — 낮은 단원부터 (서버 v20) */
      { const Gm=L && L.gram; let g='';
        if(!L || !Gm) g=srvNeed(20) || (srv && srv.v>=20) ? '<p class="adSmall">'+(srv.v>=20 ? '아직 기록이 안 왔어요 — 위 🔄 새로고침을 눌러 주세요' : '서버를 v20 으로 올리면 보여요 (Code.gs 붙여 넣고 새 버전으로 배포)')+'</p>' : offLine();   /* (v753 P1-A) */
        else if(!Gm.length) g='<p class="adSmall">최근 14일에 문법 판 기록이 없어요</p>';
        else g='<p class="adSmall">낮은 단원부터 · 60% 아래는 수업에서 다시 짚어 주세요 · 「📒 이 문법으로 숙제」로 반마다 바로 낼 수 있어요</p><div class="adTbl"><table><tr><th>단원</th><th>정답률</th><th>아이</th><th>판</th></tr>'+Gm.map(r=>'<tr><td>'+esc(r[0])+'</td><td'+(r[3]<60?' class="adLow"':'')+'>'+(r[3]|0)+'%</td><td>'+(r[1]|0)+'명</td><td>'+(r[2]|0)+'</td></tr>').join('')+'</table></div><div class="adRow"><button class="mini go" data-ad="whOpen" data-m="g">📒 이 문법으로 숙제</button></div>';   /* (v753 P1-F) */
        h+='<div class="full">'+card('📒 문법별 정답률', g, '최근 14일')+'</div>'; } }
    /* (v329) 👤 아이별 이번 주 — 시트 「주간 리포트」(공부·정답률·달리기·자주 틀린 단어) + 게임 서버(⚔️ 주간 보스 휘두름 · 📝 최근 시험 점수) */
    { const R=(D.weekly||[]).filter(r=>r[0] && r[0]!=="아이" && !/^🏫/.test(r[0])), BD=(HyBoss.D||{}), byN={}; Object.keys(BD).forEach(k=>{ const x=BD[k]||{}; if(x.n) byN[x.n]=x; });
      const EX=(HyExam._last && HyExam._last.R)||{}, exN={}; Object.keys(EX).forEach(k=>{ const x=EX[k]||{}; if(x.n && x.sc!=null) exN[x.n]=x.sc; });
      const nm=r=>String(r[0]||"").trim(), num=v=>parseFloat(String(v||"").replace(/,/g,""))||0, TW=townRows(D), twOf=n=>TW.by[townKey(n)];
      if(R.length) h+='<div class="full">'+card('👤 아이별 이번 주', '<div class="adTbl"><table class="kidSum"><tr><th>아이</th><th>들어온 날</th><th>공부</th><th>정답률</th><th>달리기</th><th>🪙</th><th>🪱</th><th>🏦</th><th>⚔️ 보스</th>'+(HyExam._last?'<th>📝 '+esc(HyExam._last.t||'시험')+'</th>':'')+'<th>지난주보다</th><th>자주 틀린 단어</th></tr>'
        +R.map(r=>{ const b=byN[nm(r)], ac=num(r[5]), dn=num(r[1]), ex=exN[nm(r)];
          return '<tr><td>'+esc(nm(r))+'</td><td class="'+(dn>=4?'ok':dn>=2?'mid':'no')+'">'+esc(r[1]||'0')+'일</td><td>'+esc(r[2]||'0')+'판 · '+esc(r[4]||'0')+'분</td>'
            +'<td class="'+(ac>=90?'ok':ac>=75?'mid':ac?'no':'')+'">'+(r[5]?esc(r[5])+'%':'-')+'</td><td>'+(num(r[6])?esc(r[6])+'판':'-')+'</td>'
            +townTds(twOf(nm(r)))
            +'<td>'+(b ? (HyBoss.swOf(b)|0)+'번 · '+((b.d|0).toLocaleString()) : '-')+'</td>'+(HyExam._last?'<td class="'+(ex==null?'':ex>=80?'ok':ex>=50?'mid':'no')+'">'+(ex==null?'-':ex+'점')+'</td>':'')
            +'<td>'+esc(r[11]||'')+'</td><td class="st">'+esc(r[10]||'')+'</td></tr>'; }).join('')+'</table></div>', '시트 주간 리포트 + 🏝 My Town (🪙 코인 · 🪱 미끼 · 🏦 은행) + ⚔️ 휘두른 횟수 · 깎은 체력 + 📝 최근 시험')+'</div>'; }
    /* (v629) 🏝 반 전체 보석·마을 돈 → 🎁 보상 탭 */
    const L=(D.lesson||[]).filter(r=>r[0] && r[0]!=="날짜" && !/^아직/.test(r[0]));
    h+=card('🏫 최근 수업 (배틀·레이드)', L.length ? '<div class="adTbl"><table><tr><th>날짜</th><th>아이</th><th>종류</th><th>점수</th><th>순위</th></tr>'+L.slice(0,15).map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[2])+'</td><td>'+esc(r[3])+'</td><td>'+esc(r[4])+'</td><td>'+esc(r[5])+'</td></tr>').join('')+'</table></div>' : '<p class="adSmall">아직 없어요 — ⚔️ 수업 탭에서 배틀·레이드를 하면 쌓여요</p>');
    /* (v629) 🏷 태그 → 👥 아이들 탭 */
    const G=D.prog||[]; if(G.length>1) h+='<div class="full">'+card('🚩 진도표 (책마다 마지막으로 끝낸 Stage)', '<div class="adTbl"><table><tr>'+G[0].map(x=>'<th>'+esc(x)+'</th>').join('')+'</tr>'+G.slice(1).filter(r=>r[0]).map(r=>'<tr>'+r.map((x,i)=>'<td'+(i?' class="st"':'')+'>'+esc(x)+'</td>').join('')+'</tr>').join('')+'</table></div>')+'</div>';
    return h;
  }
  /* (v404) 🏷 태그 카드 — 시트 '태그' 탭 (서버 v4 tags) · 찾기 · 새 기기로 옮기기 */
  let tagL=null, tagBusy=false, tagQ="";
  function loadTags(force){ if(!ready() || tagBusy) return; if(tagL && !force) return; if(!force && tagFail && Date.now()-tagFail<30000) return; tagBusy=true;   /* (v687) 실패 30초 쉼 (loadRep 과 같은 까닭) */
    Online.submit({type:"tags", tk}).then(r=>{ tagBusy=false; const got=(r && r.ok && Array.isArray(r.list)); tagL = got ? r.list : (r && r.err==="type" ? "old" : tagL); tagFail = (got || tagL==="old") ? 0 : Date.now(); if(ok && (tab==="class"||tab==="now"||tab==="set")){ keepScroll=true; draw(); } }).catch(()=>{ tagBusy=false; tagFail=Date.now(); }); }
  /* (v631) 🏆 랭킹 단계 — 사용자: 「애들마다 랭킹 적용 범위를 관리자 창이랑 시트에서」 「위로 올라가는 건 좋아도 아래 걸 하는 걸 방지」
     태그(아이 번호)마다 = 시트 「태그」 탭 「랭킹 단계」 칸 · 정한 단계보다 쉬운 책은 랭킹에 안 셈 · 빼기 = 랭킹에 안 나옴 (서버 v15) */
  let rlvSel={}, rlvQ="", rlvBusy=false;
  const RLV=["자동","유치원","G1-2","G3-4","G5-6","중등","빼기"];
  function rlvCard(){ const T='🏆 랭킹 단계';
    if(srv && srv.v>0 && srv.v<15) return card(T, '<p class="adSmall">아이마다 랭킹 단계를 정하려면 <b>새 Code.gs (v15)</b> 를 붙여 넣어 주세요 — ⚙️ 「📋 새 Code.gs 복사」 → Apps Script 에 붙여 넣기 → 배포 관리 → 새 버전</p>');
    if(tagL==null){ loadTags(); return card(T, '<p class="adSmall">'+(tagBusy?'불러오는 중…':'<button class="mini" data-ad="tagLoad">불러오기</button>')+'</p>'); }
    if(tagL==="old") return card(T, '<p class="adSmall">서버(Code.gs)가 옛날 것이에요 — 새 Code.gs 를 붙여 넣어 주세요</p>');
    const kids=tagL.filter(x=>Number(x.tag)>=6 && x.dev && !/안 씀/.test((x.nick||"")+(x.memo||"")) && !HY_STAFF_NAME.test((x.nick||"")+" "+(x.first||""))).sort((a,b)=>String(a.nick||a.first).localeCompare(String(b.nick||b.first),"ko"));
    const q=rlvQ.trim().toLowerCase(), L=kids.filter(x=>!q || x.tag.indexOf(q.replace(/^#/,""))>=0 || ((x.nick||"")+" "+(x.first||"")).toLowerCase().indexOf(q)>=0);
    const nSet=kids.filter(x=>x.rlv && x.rlv!=="자동").length, sel=Object.keys(rlvSel).filter(k=>rlvSel[k]);
    const opt=(v, auto)=>RLV.map(o=>'<option value="'+o+'"'+(((v||"자동")===o)?' selected':'')+'>'+(o==="자동" ? '자동'+(auto?' ('+esc(auto)+')':'') : o==="빼기" ? '🚫 랭킹 빼기' : o)+'</option>').join('');
    return card(T+' · 정한 아이 '+nSet+'명', '<p class="adSmall">정한 단계보다 <b>쉬운 책</b>은 랭킹에 안 세요 · 높은 단계는 세요 · 자동 = 최근 4주에 가장 많이 푼 학년 · 시트 「태그」 탭 「랭킹 단계」 칸에서도 바꿔요</p>'
      +'<div class="adPinRow"><input id="adRlvQ" maxlength="20" placeholder="🔍 이름이나 #번호" value="'+esc(rlvQ)+'" autocomplete="off"><button class="mini" data-ad="tagLoad">🔄</button></div>'
      +'<div class="adRlvBulk"><label><input type="checkbox" data-ad="rlvAll"'+(L.length && L.every(x=>rlvSel[x.tag])?' checked':'')+'> 모두</label><span>고른 아이 <b>'+sel.length+'</b>명 →</span><select id="adRlvTo">'+opt("G3-4","")+'</select><button class="mini go" data-ad="rlvSet"'+(sel.length && !rlvBusy?'':' disabled')+'>'+(rlvBusy?'바꾸는 중…':'바꾸기')+'</button></div>'
      +(L.length ? '<div class="adTbl adRlv"><table><tr><th></th><th>아이</th><th>랭킹 단계</th></tr>'+L.slice(0,200).map(x=>'<tr'+(x.rlv==="빼기"?' class="off"':'')+'><td><input type="checkbox" data-ad="rlvPick" data-tag="'+esc(x.tag)+'"'+(rlvSel[x.tag]?' checked':'')+'></td><td><b>'+esc(x.nick||x.first||"?")+'</b> <small>#'+esc(x.tag)+'</small></td><td><select data-rlv="'+esc(x.tag)+'"'+(x.rlv && x.rlv!=="자동"?' class="on"':'')+(rlvBusy?' disabled':'')+'>'+opt(x.rlv, x.auto)+'</select></td></tr>').join('')+'</table></div>' : '<p class="adSmall">'+(q?'찾는 아이가 없어요':'아직 태그를 받은 아이가 없어요 (아이가 이름을 정하면 생겨요)')+'</p>')); }
  function rlvSave(tags, lv){ if(!tags.length || rlvBusy) return; rlvBusy=true; keepScroll=true; draw();
    Online.submit({type:"tagLv", tk, tags, lv}).then(r=>{ rlvBusy=false;
      let t, good=false;
      if(r && r.ok){ (tagL||[]).forEach(x=>{ if(tags.indexOf(x.tag)>=0) x.rlv = lv==="자동" ? "" : lv; }); rlvSel={}; good=true; t="🏆 "+tags.length+"명 → "+(lv==="빼기"?"랭킹 빼기":lv)+" · 랭킹에 1분 안에 반영돼요"; }
      else t = r && r.err==="type" ? "서버가 옛날 것이에요 — 새 Code.gs (v15) 를 붙여 넣어 주세요" : "못 바꿨어요 — 다시 해 주세요 ("+((r&&r.err)||"인터넷")+")";
      keepScroll=true; draw(); msg(t, good); }, ()=>{ rlvBusy=false; msg("인터넷이 안 돼요 — 다시 해 주세요"); keepScroll=true; draw(); }); }
  function tagCard(){ if(srv && srv.v>0 && srv.v<4) return card('🏷 태그 (아이 번호)', '<p class="adSmall">태그를 쓰려면 <b>Code.gs 를 한 번 더 바꿔</b> 주세요 — 위 설정의 「📋 새 Code.gs 복사」 → 붙여 넣기 → 배포 관리 → 새 버전</p>');
    if(tagL==null){ loadTags(); return card('🏷 태그 (아이 번호)', '<p class="adSmall">'+(tagBusy?'불러오는 중…':'<button class="mini" data-ad="tagLoad">불러오기</button>')+'</p>'); }
    if(tagL==="old") return card('🏷 태그', '<p class="adSmall">서버(Code.gs)가 옛날 것이에요 — 새 Code.gs 를 붙여 넣어 주세요</p>');
    const q=tagQ.trim().toLowerCase(), L=tagL.filter(x=>!q || x.tag.indexOf(q.replace(/^#/,""))>=0 || (x.nick+" "+x.first).toLowerCase().indexOf(q)>=0);
    return card('🏷 태그 (아이 번호) · '+tagL.filter(x=>x.dev && Number(x.tag)>=6).length+'명', '<div class="adPinRow"><input id="adTagQ" maxlength="20" placeholder="🔍 이름이나 #번호" value="'+esc(tagQ)+'" autocomplete="off"><button class="mini" data-ad="tagLoad">🔄</button></div>'
      +'<div class="adTbl"><table><tr><th>태그</th><th>지금 이름</th><th>처음 이름</th><th>기기</th></tr>'+L.slice(0,200).map(x=>'<tr><td><b>#'+esc(x.tag)+'</b></td><td>'+esc(x.nick||(x.memo||''))+'</td><td>'+esc(x.first)+'</td><td><small>'+esc(x.dev?(x.dev.split(', ').length>1?x.dev.split(', ').length+'대':x.dev.slice(0,8)+'…'):'(비어 있음)')+'</small></td></tr>').join('')+'</table></div>'
      +'<details class="adMore"><summary>▸ 태그에 기기 더하기 (새 기기 · 잘못 받은 번호 · 공용 패드)</summary><p class="adSmall">그 기기의 관리 화면 「📊 이 기기」에서 기기 코드를 복사해 오세요. 더하면 그 기기도 같은 태그가 돼요 (원래 기기도 그대로 · 그 기기가 받았던 다른 번호에서는 빠짐 · 보석·물건은 기기마다 따로). 공용 패드는 #0001~#0005 에 더하면 돼요</p><div class="adPinRow"><input id="adTagT" maxlength="5" inputmode="numeric" placeholder="#0006"><input id="adTagD" maxlength="30" placeholder="새 기기 코드"><button class="mini go" data-ad="tagMove">더하기</button></div></details>',
      '#0000 = 선생님 · #0001~#0005 = 공용 패드 · 아이는 #0006 부터 (이름을 처음 정할 때) · 아이는 태그를 못 바꿔요'); }
  /* (v337) QA: 시트 칸을 번호로 읽어서 선생님이 칸을 하나 넣거나 옮기면 학부모 문자·정답률이 다른 칸 값으로 바뀌었다 → 머리 줄('아이' 줄)의 칸 제목으로 찾아 늘 같은 순서로 맞춤 (제목이 없으면 예전 번호) */
  const REP_COLS={
    weekly:[/^아이$/,/^들어온/,/^오늘의 ?30/,/^끝까지/,/^공부 ?\(분\)/,/^정답률/,/^달리기 판/,/^달리기 최고/,/^짧은/,/^새 도감/,/^자주 틀린/,/^지난주보다/,/^학부모/],
    week:[/^아이$/,/^월/,/^화/,/^수/,/^목/,/^금/,/^토/,/^일/,/^평일 들어/,/^빠진/,/^끝낸/,/^공부 ?\(분\)/,/^정답률/,/★ ?2/,/^주간 시험/,/^자주 틀린/,/^상태/,/^구분/],
    today:[/^아이$/,/^한 횟수/,/^끝까지/,/^푼 문제/,/^정답률/,/^공부 ?\(분\)/,/^마지막/,/Stage/],
    town:[/^아이$/,/^태그/,/^마지막/,/^보석/,/^모은 ?보석/,/^코인/,/^미끼/,/^은행 ?코인/,/^은행 ?보석/,/^강화/,/^버전/]};   /* (v563) 🏝 마을 현황 (서버 v8) */
  function canonRep(d){ const o=Object.assign({}, d);
    Object.keys(REP_COLS).forEach(k=>{ const rows=d[k]; if(!Array.isArray(rows)) return; const hd=rows.find(r=>r && String(r[0]).trim()==="아이"); if(!hd) return;
      const ix=REP_COLS[k].map((re,i)=>{ const j=hd.findIndex(c=>re.test(String(c||"").trim())); return j>=0 ? j : i; });
      o[k]=rows.map(r=>ix.map(j=>r[j])); });
    return o; }
  /* ── 📊 이 기기 ── */
  /* (v417) 🧸 공용 패드 주인 — 이 패드에서 정함 · 🎓 졸업 */
  let padList=null;
  /* (v419) 🔐 Firebase 로그인 · 선생님 기기 등록 (FB_API_KEY 가 있을 때만 보임) */
  function authCard(){ if(!FBAuth.on()) return ''; const u=FBAuth.uid||"";
    return card('🔐 서버 로그인', '<p class="adSmall">이 기기 로그인 번호 <code>'+esc(u.slice(0,10)||"아직")+'…</code>'+(FBAuth.err?' · ⚠️ '+esc(FBAuth.err):'')+'</p><p class="adSmall">선생님 기기는 한 번 「이 기기 = 선생님」 — 명단·보스·시험 열기·숙제·패드 주인을 바꿀 수 있게 돼요 (구글 시트가 열쇠를 확인)</p><div class="adRow"><button class="mini go" data-ad="fbTeacher">🔐 이 기기 = 선생님</button></div>'); }
  /* (v749) 🏫 학원 패드 등록 — 사용자: 「공용패드에선 얼굴로 하고 비밀번호고 · 아이들 실제 계정은 아이들만의 패드에서」
     이 패드에서 등록 → 아이들은 반 → 얼굴 → 비밀번호로 자기 계정에 들어옴 · 「다 했어요」/10분 → 저장하고 비움 · 처음 보는 기기 승인 없음 (서버 v32) */
  function acPadCard(){ const ap=Kid.acPad(); if(!ap) return '';
    return card('🏫 학원 패드', '<p class="adPadNow">이 패드 = <b>'+esc(ap.n||"학원 패드")+'</b> · 얼굴 로그인</p><p class="adSmall">아이들이 <b>반 → 내 얼굴 → 비밀번호</b>로 자기 계정에 들어와요 · 다 하면 「🚪 다 했어요」 · 10분 동안 안 만지면 저장하고 저절로 나가요 · 패드엔 아이 기록이 남지 않아요</p><div class="adRow"><button class="mini warn" data-ad="acPadOff">등록 풀기</button></div>'); }
  function padCard(){ if(Kid.acPad()) return acPadCard(); if(!Kid.shared()) return ''; const o=Kid.owner();
    const L=padList ? '<div class="adPadL">'+(Object.keys(padList).length ? Object.keys(padList).map(d=>{ const p=padList[d]||{}; return '<div><span>'+esc(p.pad||d.slice(0,6))+'</span><b>'+esc(p.n||"?")+'</b></div>'; }).join("") : '<p class="adSmall">아직 정한 패드가 없어요</p>')+'</div>' : '<button class="mini" data-ad="padList">📋 모든 공용 패드 주인 보기</button>';
    return card('🧸 이 패드 주인', '<p class="adPadNow">'+(o ? '지금 주인: <b>'+esc(o.n)+'</b>' : '아직 주인이 없어요')+'</p>'
      +'<p class="adSmall">📱 이름이 「한양…」「…패드」라 <b>학원 공용 패드</b>로 쓰고 있어요. 선생님 패드면 아래 🏷 태그 줄의 <b>이 기기 = #0000 (나)</b>를 눌러요 → 🧑‍🏫 선생님 기기가 돼요</p>'
      +'<p class="adSmall">주인(유치부 아이)이 하면 내 기기처럼 💎·⭐·📖·🏡 가 이 패드에 쌓여요. 다른 아이가 이름을 고르면 <b>수업 모드</b> — 받은 💎·⭐·📖 는 그 아이 기기로 배달돼요.</p>'
      +'<div class="adRow"><button class="mini go" data-ad="padOwn">👤 '+(o?'주인 바꾸기 (기록은 그대로)':'주인 정하기')+'</button>'+(o?'<button class="mini" data-ad="padGrad">🎓 졸업 · 기록 맡기기</button><button class="mini warn" data-ad="padNone">주인 없애기</button>':'')+'</div>'+L
      +'<div class="adPadReg"><p class="adSmall"><b>🏫 학원 패드로 등록</b> = 「이름 고르기」 대신 아이 계정으로 (반 → 얼굴 → 비밀번호) · 이 패드 기록은 서버에 맡기고 비워요'+(o?' · 주인 <b>'+esc(o.n)+'</b> 기록은 '+esc(o.n)+'가 처음 로그인할 때 계정으로':'')+'</p><div class="adRow"><button class="mini go" data-ad="acPadReg">🏫 이 패드를 학원 패드로 등록</button></div></div>'); }
  /* (v563) 🏝 My Town — 이 기기(공용 패드에서 이름 고른 아이면 그 아이 칸) 마을 요약 hyeng_town_sum + 보석 기록 중 「🏝」 줄 */
  function townCard(log){ const S=Town.sum(), inb=Town.inbox(), TL=(log||[]).filter(r=>/^🏝/.test(String(r[2]||""))).slice(-10).reverse();
    const n=v=>{ v=Math.round(Number(v)); return isFinite(v) ? v.toLocaleString() : '—'; };
    const body = S ? '<div class="adStats">'+stat('🪙 '+n(S.coin),'코인')+stat('🪱 '+n(S.bait),'미끼'+(inb?' · 받을 것 +'+inb:''))+stat('🏦 '+n(S.bank),'은행 코인')
        +stat(esc(String(S.tup||'—')).slice(0,40)||'—','강화','tup')+stat(S.at?when(S.at):'—','마지막 저장')+'</div>'
      : '<p class="adSmall">아직 My Town 기록이 없어요 (이 기기에서 My Town 을 한 번 열면 생겨요)'+(inb?' · 받을 미끼 🪱 '+inb:'')+'</p>';
    return card('🏝 My Town', body+(TL.length ? '<div class="adLog adTownLog">'+TL.map(r=>'<div><i>'+when(r[0])+'</i><span>'+esc(r[2])+'</span><b class="'+(r[1]<0?'m':'p')+'">'+(r[1]>0?'+':'')+r[1]+'</b><u>'+r[3]+'</u></div>').join('')+'</div>' : '<p class="adSmall">보석 기록에 🏝 마을 줄이 아직 없어요</p>'), '이 기기 · 🏝 보석 기록 최근 10줄'); }
  function dev(){
    const W=Wallet.raw(), st=Stats.all(), td=Stats.today(), S=Study.load();
    const okK={}; try{ Study.SETS.forEach(st=>Study.lessons(st).forEach(x=>{ okK[Study.key(st,x.n)]=1; })); }catch(e){}   /* (v337) QA: 중등 나눔 전 옛 칸은 세지 않음 */
    const stLv=Object.keys(S.lv||{}).filter(k=>S.lv[k]>0 && (!Object.keys(okK).length || okK[k])), st3=stLv.filter(k=>S.lv[k]>=3).length;
    const chars=CHARACTERS.filter(c=>Unlock.has(c.id)).length;
    const log=Wallet.log(), today=new Date().toDateString();
    let gin=0, gout=0; log.forEach(r=>{ if(new Date(r[0]).toDateString()!==today || r[2]==="관리자") return; if(r[1]>0) gin+=r[1]; else gout-=r[1]; });
    const nick=get("hyeng_nick")||"", dev=get("hyeng_dev")||"-", nc=NameCard.st();
    const tot=st.right+st.wrong, acc=tot?Math.round(st.right/tot*100):0, tt=td.right+td.wrong;
    let sk=0; try{ sk=Study.streak(); }catch(e){}
    let h=padCard()+authCard()+'<section class="adMe"><div class="adMeName"><small>이 기기 아이</small><b>'+esc(nick||"이름 없음")+'</b></div>'
      +'<div class="adMeDev"><small>기기 코드 <i>(시트 명단·조치에 쓰는 값)</i></small><code id="adDev">'+esc(dev)+'</code><button class="mini" data-ad="copyDev">복사</button></div>'
      +'<div class="adMeDev adMeTag"><small>🏷 태그 <i>(아이 번호 · 이름을 바꿔도 그대로)</i></small><code>'+(Tag.get()?'#'+Tag.get():'아직 없음')+'</code>'+(Tag.get()==="0000"?'<span class="adSmall">👑 선생님(나)</span>':'<button class="mini" data-ad="tagMe">이 기기 = #0000 (나)</button>')+'</div>'
      +'<div class="adMeMeta">이름 무료권 '+(nc.free|0)+'장 · 이름 바꾼 횟수 '+(nc.n|0)+' · '+GAME_VER+'</div></section>';
    h+=card('오늘', '<div class="adStats">'
      +stat(td.games|0,'달리기 판')+stat(tt?Math.round(td.right/tt*100)+'%':'-','달리기 정답률')+stat(sk?'🔥 '+sk+'일':'-','연속 공부')
      +stat('+'+gin,'오늘 번 보석','p')+stat('−'+gout,'오늘 쓴 보석','m')+stat(Unlock.daily(),'Daily 30 (누적)')+'</div>');
    const days=Stats.recentDays(7), mx=Math.max(1,...days.map(d=>d.right+d.wrong));
    h+=card('최근 7일 달리기', '<div class="adWeek">'+days.map(d=>{ const t=d.right+d.wrong;
        return '<div class="adDay" title="'+d.label+' 정답 '+d.right+' · 오답 '+d.wrong+'"><div class="adBarBox"><i class="w" style="height:'+(d.wrong/mx*100)+'%"></i><i class="r" style="height:'+(d.right/mx*100)+'%"></i></div><b>'+(t||'')+'</b><small>'+d.label+'</small></div>'; }).join('')
      +'</div><div class="adLegend"><span><i class="r"></i>정답</span><span><i class="w"></i>오답</span></div>');
    h+=card('지금까지', '<div class="adStats">'
      +stat('💎 '+Wallet.gems(),'지금 보석')+stat(Wallet.earned(),'모은 보석')+stat(Wallet.pts()+'/'+GEM.PER,'다음 보석까지')
      +stat(st.games,'달리기 판 수')+stat(acc+'%','정답률 ('+st.right+'/'+tot+')')+stat(chars+'/'+CHARACTERS.length,'열린 캐릭터')
      +stat(stLv.length,'공부한 Stage')+stat(st3,'★3 Stage')+stat(W.owned.length,'산 물건')+'</div>'
      +'<p class="adSmall">도감 '+Dex.BOOKS.map(B=>B.lv+'권 '+Dex.count(B.lv)+'/'+Dex.list(B.lv).length).join(' · ')+' · 받은 보상 '+Object.keys(W.paid||{}).length+'개</p>');
    h+=townCard(log);   /* (v563) 🏝 My Town */
    const tm=Stats.topMiss(10);
    h+=card('자주 틀린 단어', tm.length ? '<div class="adChips">'+tm.map(m=>'<span>'+esc(m.en)+' <i>×'+m.n+'</i></span>').join('')+'</div>' : '<p class="adSmall">아직 없어요</p>', '달리기 기준');
    h+=card('보석 기록', log.length ? '<div class="adLog">'+log.slice(-60).reverse().map(r=>'<div><i>'+when(r[0])+'</i><span>'+why(r[2])+'</span><b class="'+(r[1]<0?'m':'p')+'">'+(r[1]>0?'+':'')+r[1]+'</b><u>'+r[3]+'</u></div>').join('')+'</div>'
      : '<p class="adSmall">아직 기록이 없어요 (v213부터 쌓여요)</p>', '최근 60줄');
    h+='<a class="adLink" href="'+SHEET_URL+'" target="_blank" rel="noopener">📊 구글 시트 열기 (반 전체 기록 · 명단 · 공지 · 조치)</a>';
    return h;
  }

  /* ── 서버(Apps Script) 상태 ── */
  /* (v753 P1-A) 1-7 ① 인터넷이 잠깐 끊기면(srv.v=-1) 「서버를 v23/v21/v19/v20 으로」가 떴음(서버는 이미 v33) → 지금 연결된 서버가 정말 낮을 때만.
     마지막으로 안 서버 버전은 이 기기에 기억(hyeng_admin_srvv · ⚙️ 🔌 연결에 「지난번 vNN」) · 모를 때 카드 안은 「📶 연결되면 보여요」 한 줄 */
  const SRVV="hyeng_admin_srvv", srvNeed=v=>!!(srv && srv.v>0 && srv.v<v), srvLast=()=>{ try{ return +(localStorage.getItem(SRVV)||0)||0; }catch(e){ return 0; } };
  const offLine=()=>'<div class="adOff">'+(!Online.on() ? '📴 온라인 기록이 꺼져 있어요' : srv && srv.v>0 && (!tk || (srv.key && srv.key!=="ok")) ? '🔑 선생님 열쇠가 맞으면 보여요' : '📶 연결되면 보여요')+(rep && rep.at ? '<small>마지막 '+when(rep.at)+'</small>' : '')+'</div>';
  /* (v753 P1-A) 1-7 ② 같은 경고가 탭마다(수업 · 보내기 · 기록 · 더보기) → 머리 줄 바로 아래 「⚠️ 한 줄 띠」 하나 (같은 글은 한 번 · ✕ = 이 탭 동안 안 보임 · 자세한 글은 ⚙️ 🔌 연결) */
  const WX="hyeng_admin_warnx";
  function warnMsg(){ if(!ok) return null;
    if(!Online.on()) return {k:"off", t:"온라인 기록이 꺼져 있어요", go:"key"};
    if(!srv) return null;
    if(srv.v<0) return {k:"net", t:"시트 서버 연결 안 됨", s: rep && rep.at ? "마지막으로 받은 기록 ("+when(rep.at)+")" : "인터넷을 확인해요", go:"re"};
    if(!srv.v) return {k:"old", t:"시트 서버(Apps Script)를 새 버전으로 바꿔야 해요", go:"key"};
    if(!tk) return {k:"tk", t:"이 기기에 선생님 열쇠가 없어요", go:"key"};
    const K=srv.key;
    if(K==="nokey") return {k:"nokey", t:"서버에 선생님 열쇠가 없어요", go:"key"};
    if(K==="wait") return {k:"wait", t:"틀린 열쇠가 여러 번 와서 10분 잠깐 막혔어요", go:"re"};
    if(K==="badkey") return {k:"bad", t: srv.v>=26 ? "이 기기는 아직 선생님 기기로 연결되지 않았어요" : "이 기기의 선생님 열쇠가 서버와 달라요", go:"key"};
    if(K==="ok" && srvNeed(26)) return {k:"v26", t:"6자리 코드 기기 연결을 쓰려면 Code.gs 를 v26 으로", go:"key"};
    return null; }
  function warnStrip(){ const tb=$("adTabs"); if(!tb || !tb.parentNode) return; let w=$("adWarn"); const m=warnMsg(), id=m ? m.k+"|"+m.t : "";
    if(!m || ss(WX)===id){ if(w) w.hidden=true; return; }
    if(!w){ w=document.createElement("div"); w.id="adWarn"; w.className="adWarn"; w.setAttribute("role","status"); tb.parentNode.insertBefore(w, tb);   /* 머리 줄(🟢 띠) 밑 · 위 탭 위 */
      w.addEventListener("click", e=>{ const b=e.target.closest("button"); if(!b) return; if(b.dataset.x){ ss(WX, w.dataset.id||""); w.hidden=true; try{ SFX.click(); }catch(x){} return; } if(b.dataset.ad) act(b.dataset.ad, b); }); }
    const h='<span>⚠️ <b>'+esc(m.t)+'</b>'+(m.s ? ' <small>· '+esc(m.s)+'</small>' : '')+'</span>'
      +(m.go==="re" ? '<button type="button" class="adWarnGo" data-ad="recheck">다시 확인 ›</button>' : '<button type="button" class="adWarnGo" data-ad="tab" data-t="set" data-s="key">🔌 연결 ›</button>')
      +'<button type="button" class="adWarnX" data-x="1" aria-label="닫기">✕</button>';
    if(w._h!==h){ w._h=h; w.innerHTML=h; } w.dataset.id=id; w.hidden=false; }
  function srvLine(){
    if(!Online.on()) return '<div class="adSrv bad">온라인 기록이 꺼져 있어요</div>';
    if(!srv) return '<div class="adSrv">서버 확인 중…</div>';
    if(srv.v<0) return '<div class="adSrv bad">서버에 연결하지 못했어요 · 인터넷을 확인하고 「다시 확인」</div>';
    if(!srv.v) return '<div class="adSrv bad">⚠️ Apps Script를 새 버전으로 바꿔야 해요 (아래 순서대로)</div>';
    if(!tk) return '<div class="adSrv bad">✅ 서버는 새 버전이에요 · 아래에서 열쇠를 만들어 넣어 주세요</div>';
    if(srv.key==="nokey") return '<div class="adSrv bad">⚠️ 서버에 선생님 열쇠가 없어요 <button class="mini" data-ad="tab" data-t="set" data-s="key">🔑 열쇠 넣는 순서 ›</button></div>';
    if(srv.key==="wait") return '<div class="adSrv bad">⏳ 틀린 열쇠가 여러 번 와서 서버가 10분 동안 잠깐 막았어요 · 잠시 뒤 「🔄 다시 확인」</div>';   // (v722)
    if(srv.key==="badkey" && srv.v>=26) return '<div class="adSrv bad">⚠️ 이 기기는 아직 선생님 기기로 연결되지 않았어요 <button class="mini" data-ad="tab" data-t="set" data-s="key">📱 6자리 코드로 연결 ›</button></div>';   // (v722) 옛 열쇠를 끈 뒤
    if(srv.key==="badkey") return '<div class="adSrv bad">⚠️ 이 기기의 선생님 열쇠가 서버와 달라요 — 📊 랭킹 통계·반 전체 기록이 안 나와요 <button class="mini" data-ad="tab" data-t="set" data-s="key">🔑 열쇠 맞추기 ›</button><br><small>다른 기기에서 「새 열쇠」를 만들었다면 그 열쇠를 여기 「다른 선생님 기기에서 만든 열쇠 넣기」에 넣어요</small></div>';   /* (v672) 크롬 점검: 「아래 순서대로」인데 수업 탭 아래엔 안내가 없었음 → 열쇠 칸으로 바로 */
    if(srv.key==="ok") return srv.v<26 ? '<div class="adSrv">🔐 선생님 기기 연결(6자리 코드)을 쓰려면 <b>새 Code.gs (v26)</b> 를 붙여 넣어 주세요 — ⚙️ 설정 「📋 새 Code.gs 복사」 → Apps Script → 배포 관리 → ✏️ → 새 버전</div>' : '';   // (v395) 잘 되면 아무것도 안 보임 · (v690) 서버 v24 전이면 한 줄 · (v722) v26
    return '<div class="adSrv">서버 연결됨 · 열쇠 확인 중…</div>';
  }
  const ready=()=>srv && srv.v>0 && srv.key==="ok" && tk;
  /* (v268) 설정 안내 — 아직 안 됐으면 위쪽에 늘 펼친 카드로 (예전 접는 칸은 아이폰에서 안 열린다는 말이 있었다) */
  function keyBox(){
    if(tk && srv && srv.v>=26 && srv.key==="ok") return '<p class="adSmall">'+(srv.legacy ? '⚠️ 옛 열쇠(비밀번호로 만든 것)를 쓰는 중 — 위 📱 카드에서 이 기기를 연결해 주세요' : '✅ 이 기기는 선생님 기기로 연결돼 있어요 · 열쇠는 이 기기에만 있어요')+'</p>';   // (v722) 열쇠 복사 · 붙여 넣기 대신 6자리 코드
    if(tk) return '<div class="adKeyBig"><small>선생님 열쇠 (아이들에게 보여 주지 마세요)</small><input id="adKeyTxt" type="password" readonly value="'+esc(tk)+'" aria-label="선생님 열쇠" onfocus="this.type=\'text\'" onblur="this.type=\'password\'">'
      +'<button class="play adGo" data-ad="copyKey">🔑 열쇠 복사</button><p class="adSmall">복사가 안 되면 위 칸을 길게 눌러 「전체 선택 → 복사」</p>'
      +(myKey() ? '<p class="adSmall">✅ 이 기기만의 긴 열쇠를 쓰는 중이에요. 다른 선생님 기기에서도 쓰려면 아래 칸에 이 열쇠를 넣어 주세요.</p>'
        : '<p class="adSmall">⚠️ 지금 열쇠는 비밀번호에서 만들어져서, 비밀번호가 알려지면 열쇠도 알려져요. <b>새 열쇠 만들기</b> → 복사 → 스크립트 속성 <code>ADMIN_KEY</code> 값을 바꿔 주세요.</p><button class="mini" data-ad="newKey">🔐 새 열쇠 만들기 (더 안전)</button>')
      +'<details class="adSetup"><summary>다른 선생님 기기에서 만든 열쇠 넣기</summary><div class="adPinRow"><input id="adKeyIn" type="password" autocomplete="off" aria-label="열쇠"><button class="mini go" data-ad="putKey">넣기</button></div></details></div>';
    return '<div class="adKeyBig"><small>열쇠를 만들려면 비밀번호를 한 번 더 넣어 주세요</small>'
      +'<div class="adPinRow"><input id="adPin2" type="password" inputmode="numeric" maxlength="12" autocomplete="off" aria-label="비밀번호"><button class="mini go" data-ad="mkKey">열쇠 만들기</button></div></div>';
  }
  /* (v338) 사용자: 열쇠가 이미 ✅ 이면 설정 카드가 숨어서 「새 열쇠 만들기」가 안 보였다 (맨 아래 접힌 「설정 다시 보기」 안에만 있었음)
     → 아직 비밀번호에서 만든 열쇠를 쓰면 📢 공지 · 📮 보내기 맨 위에 카드로 보여 줌 */
  function keyUp(){
    if(srv && srv.v>=26) return '';   // (v722) 「ADMIN_KEY 바꾸기」 대신 📱 기기 연결
    if(!ready() && myKey() && (!srv || srv.key===null)) return '<section class="adCard adSetupCard"><h3>🔐 새 열쇠</h3>'+keyBox()+'<p class="adSmall">복사해서 스크립트 속성 <code>ADMIN_KEY</code> 에 넣은 뒤 🔄 다시 확인</p><button class="mini" data-ad="recheck" style="width:100%;margin-top:8px">🔄 다시 확인</button></section>';   // 확인하는 동안에도 복사할 수 있게
    if(!ready() || myKey()) return '';
    return '<section class="adCard adSetupCard"><h3>🔐 열쇠를 더 안전하게 바꿔 주세요</h3>'
      +'<p class="adSmall">지금 열쇠는 비밀번호에서 만들어져서, 비밀번호가 알려지면 열쇠도 알려져요 (반 보고서 · 보석 보내기 · 공지).</p>'
      +'<ol class="adSteps"><li>아래 <b>🔐 새 열쇠 만들기</b></li><li>나오는 <b>🔑 열쇠 복사</b></li><li>Apps Script → ⚙ 프로젝트 설정 → 스크립트 속성 <code>ADMIN_KEY</code> 값을 붙여 넣고 저장</li><li>여기서 <b>🔄 다시 확인</b> → ✅</li></ol>'
      +'<button class="play adGo" data-ad="newKey">🔐 새 열쇠 만들기</button>'
      +'<details class="adSetup"><summary>다른 선생님 기기에서 이미 만들었어요</summary><div class="adPinRow"><input id="adKeyIn" type="password" autocomplete="off" aria-label="열쇠"><button class="mini go" data-ad="putKey">넣기</button></div></details></section>'; }
  function setup(){
    if(ready()) return '<details class="adSetup"><summary>설정 다시 보기</summary>'+keyBox()+'<button class="mini" data-ad="recheck">🔄 다시 확인</button></details>';
    return '';
  }
  function setupCard(){
    if(ready()) return '';
    if(srv && srv.v>=26 && (srv.key==="badkey"||srv.key==="wait")) return '';   // (v722) 옛 열쇠를 끈 뒤 연결 안 된 기기 = 📱 6자리 코드 카드만 (ADMIN_KEY 안내 대신)
    if(srv && srv.v<0) return '<button class="mini" data-ad="recheck" style="width:100%">🔄 인터넷 연결 다시 확인</button>';
    if(!srv || (srv.v>0 && tk && srv.key===null)) return '';   // (v308) 확인하는 동안 설정 카드를 띄우지 않음   // (v306) 잠깐 끊긴 것을 '서버 설정' 으로 보이지 않게
    const step = !srv ? 0 : srv.v<=0 ? 1 : 2;
    return '<section class="adCard adSetupCard"><h3>🔑 처음 한 번 — 서버 설정</h3><ol class="adSteps">'
      +'<li'+(step>1?' class="done"':'')+'>Apps Script에 새 <b>Code.gs</b> 붙여 넣기 → <b>배포 관리 → ✏️ → 새 버전 → 배포</b>'+(step>1?' ✅':'')+'</li>'
      +'<li>아래 <b>열쇠 복사</b></li>'
      +'<li>Apps Script 왼쪽 <b>⚙ 프로젝트 설정</b> → 맨 아래 <b>스크립트 속성 → 스크립트 속성 추가</b><br>속성 <code>ADMIN_KEY</code> · 값 = 복사한 열쇠 → <b>저장</b></li>'
      +'<li>여기서 <b>다시 확인</b></li></ol>'
      +keyBox()
      +'<button class="mini" data-ad="recheck" style="width:100%;margin-top:10px">🔄 다시 확인</button>'
      +'<p class="adSmall">열쇠는 아이들에게 보여 주지 마세요. 「새 열쇠 만들기」로 만든 열쇠는 이 기기에만 저장돼요.</p></section>';
  }

  /* ── 📢 공지 ── */
  function notice(bare){
    const L=(srv && srv.notices)||[];
    let h=bare ? '' : setupCard();
    h+=card('새 공지 쓰기', '<textarea id="adNtText" maxlength="300" rows="4" placeholder="예) 이번 주 금요일은 단어 시험이 있어요! Daily 30을 꼭 하고 오세요 📚"></textarea>'
      +'<div class="adCount"><span id="adNtCnt">0</span>/300</div>'
      +'<div class="adField"><label>보이는 기간</label><div class="adSeg" id="adNtDays">'
      +[[1,'오늘만'],[3,'3일'],[7,'일주일'],[0,'계속']].map(([d,t],i)=>'<button type="button" data-ad="ntDays" data-d="'+d+'" class="'+(i===2?'on':'')+'">'+t+'</button>').join('')+'</div></div>'
      +'<button class="play adGo" data-ad="ntPost"'+(ready()?'':' disabled')+'>📢 아이들에게 올리기</button>'+(ready()?'':'<p class="adSmall">⚠️ 위 서버 연결이 ✅ 이어야 올릴 수 있어요</p>')
      +'<p class="adSmall">아이들 게임이 켜질 때(또는 첫 화면으로 돌아올 때) 창으로 한 번 뜨고, 📰 소식지 맨 위에 계속 보여요.</p>');
    h+=card('지금 보이는 공지', L.length ? '<div class="adNtList">'+L.map(n=>'<div class="adNt"><div><small>'+esc(n.date)+(n.until?' ~ '+esc(n.until.slice(5).replace('-','/')):' · 계속')+'</small><p>'+esc(n.text)+'</p></div>'
        +'<button class="mini warn" data-ad="ntOff" data-id="'+esc(n.id)+'"'+(ready()?'':' disabled')+'>내리기</button></div>').join('')+'</div>'
      : '<p class="adSmall">'+(srv && srv.v>0 ? '지금 보이는 공지가 없어요' : '서버를 확인하면 여기에 나와요')+'</p>', '시트 「공지」 탭에서 직접 고쳐도 돼요');
    h+='<div class="adMsg" id="adMsg"></div>';
    return h;
  }

  /* ── 📮 보내기 (원격 조치) ── */
  const KINDS=[["보석","💎 보석 주기·빼기","+50 / -30"],["선물","🎁 물건 선물","물건 코드"],["회수","📦 물건 회수","물건 코드"],["환불회수","↩️ 회수 + 보석 돌려주기","물건 코드"],
               ["캐릭터","🔓 캐릭터 열기","캐릭터 코드"],["이름","✏️ 이름 바꾸기","새 이름"],["이름권","🎫 이름 변경권","장 수"]];
  function send(bare){
    let h=bare ? '' : setupCard();
    h+=card('누구에게', '<div class="adSeg" id="adWhoSeg">'+[["all","모두"],["nick","이름"],["dev","기기 코드"]].map(([k,t],i)=>'<button type="button" data-ad="who" data-k="'+k+'" class="'+(i===1?'on':'')+'">'+t+'</button>').join('')+'</div>'
      +'<div class="adPinRow" id="adWhoRow"><input id="adWho" list="adWhoList" maxlength="30" placeholder="게임 이름 (예: 토토)" autocomplete="off"><button class="mini" data-ad="whoMe">이 기기</button></div>'
      +'<datalist id="adWhoList">'+sendKids().map(n=>'<option value="'+esc(n)+'">').join('')+'</datalist><p class="adSmall">게임 이름 그대로 · 아래 이름을 눌러도 돼요</p>'
      +(()=>{ const ns=sendKids().slice(0,80);   /* (v341) 이름을 치지 않고 눌러서 · (v751) 반 있는 명단 아이만 (예전 닉네임·반 없는 줄·선생님 이름 = 흔적이라 뺌) */
        return ns.length ? '<div class="adKids adWhoPick">'+ns.map(n=>'<button class="adKid" data-ad="whoPick" data-n="'+esc(n)+'">'+esc(n)+'</button>').join('')+'</div>' : ''; })());
    h+=card('무엇을', '<select id="adKind">'+KINDS.map(k=>'<option value="'+k[0]+'">'+k[1]+'</option>').join('')+'</select>'
      +'<div class="adPinRow"><input id="adVal" list="adValList" maxlength="40" placeholder="'+KINDS[0][2]+'" autocomplete="off"></div>'
      +'<div class="adQChips" id="adValQ">'+["+10","+30","+50","+100","-10"].map(v=>'<button type="button" class="mini" data-ad="valQ" data-v="'+v+'">💎'+v+'</button>').join('')+'</div>'   /* (v395) 눌러서 넣기 */
      +'<datalist id="adValList"></datalist>'
      +'<div class="adPinRow"><input id="adMemo" maxlength="60" placeholder="아이에게 보일 말 (선택) 예: 단어 시험 1등 축하해!" autocomplete="off"></div>'
      +'<div class="adQChips">'+["단어 시험 1등 축하해! 🏆","숙제 다 했어요 👏","오늘 최고였어요 ⭐","열심히 했어요 💪"].map(v=>'<button type="button" class="mini" data-ad="memoQ" data-v="'+esc(v)+'">'+esc(v)+'</button>').join('')+'</div>');
    h+='<div class="adSendW"><p class="adSmall" id="adSendQ"></p><button class="play adGo" id="adSendGo" data-ad="sendGo"'+(ready()?'':' disabled')+'>📮 보내기</button></div>'+(ready()?'':'<p class="adSmall">⚠️ 위 서버 연결이 ✅ 이어야 보낼 수 있어요</p>')
      +'<p class="adSmall">시트 「조치」 탭에 한 줄로 들어가요. 그 아이 게임이 켜질 때(또는 첫 화면으로 돌아올 때) 처리되고, 아이 화면에 쪽지로 떠요. 한 기기에서 한 줄은 한 번만 처리돼요.</p>'
      +'<div class="adMsg" id="adMsg"></div>';
    return h;
  }

  /* ── 🛠 고치기 (이 기기) ── */
  function fix(){
    let h='<p class="adNote">여기는 <b>지금 이 기기</b>만 바뀌어요. 다른 아이 기기는 📮 보내기로.</p>';
    h+=card('보석', '<div class="adGemNow">💎 <b>'+Wallet.gems()+'</b></div><div class="adRow"><button class="mini" data-ad="g" data-n="-100">−100</button><button class="mini" data-ad="g" data-n="-10">−10</button><button class="mini" data-ad="g" data-n="10">+10</button><button class="mini" data-ad="g" data-n="100">+100</button></div>'
      +'<div class="adPinRow"><input id="adSet" type="number" inputmode="numeric" placeholder="보석 개수"><button class="mini" data-ad="gset">이 개수로</button></div>');
    h+=card('열기', '<div class="adBtns">'
      +'<button class="mini" data-ad="charAll">🔓 캐릭터 모두 열기</button><button class="mini" data-ad="shopAll">🛍 상점 물건 모두 갖기</button>'
      +'<button class="mini" data-ad="studyAll">📚 공부 Stage 모두 열기</button><button class="mini" data-ad="nameTk">🎫 이름 무료권 +1</button></div>'
      +'<p class="adSmall">상점 물건은 공개된 것만 (비공개 옷은 ?stage= 시험 주소에서 입어 보기).</p>');
    const GB=Study.BOOKS, gopt=Object.keys(GB).filter(g=>Dex.albums().some(A=>A.g===g)).map(g=>'<option value="'+g+'">'+GB[g].emo+' '+GB[g].nm+'</option>').join('');
    const dexN=Dex.albums().reduce((t,A)=>t+A.words.filter(w=>Dex.has(w.en)).length,0), dexT=Dex.albums().reduce((t,A)=>t+A.words.length,0);
    h+=card('도감', '<div class="adGemNow">📖 <b>'+dexN+'</b> / '+dexT+' <small>· 뒤집힌 카드 '+Dex.sealedCount()+'</small></div>'
      +'<select id="adDexG"><option value="">🌈 전체 학년</option>'+gopt+'</select>'
      +'<label class="adChk"><input type="checkbox" id="adDexNoGift" checked> 줄·앨범 보석 보상은 주지 않기</label>'
      +'<div class="adBtns" style="margin-top:8px"><button class="mini" data-ad="dexFill">📖 도감 모두 모으기</button><button class="mini" data-ad="dexOpen">✨ 뒤집힌 카드 모두 열기</button>'
      +'<button class="mini warn" data-ad="dexClear">도감 비우기</button></div>'
      +'<p class="adSmall">학년을 고르면 그 학년 앨범만. 보상 체크를 끄면 아이가 도감에서 「🎁 모두 받기」로 보석을 받을 수 있어요.</p>');
    h+=card('지우기', '<div class="adBtns">'
      +'<button class="mini warn" data-ad="charReset">캐릭터 잠그기</button><button class="mini warn" data-ad="shopReset">산 물건 지우기</button>'
      +'<button class="mini warn" data-ad="studyReset">공부 기록 지우기</button><button class="mini warn" data-ad="paidReset">받은 보상 지우기</button></div>'
      +'<p class="adSmall">받은 보상을 지우면 도감·공부 보석을 다시 받을 수 있어요. 모두 되돌릴 수 없어요.</p>');
    return h+'<div class="adMsg" id="adMsg"></div>';
  }

  /* ── 💾 옮기기 ── */
  function move(){
    let h=card('다른 기기로 옮기기', '<ol class="adSteps"><li>이 기기에서 <b>내보내기</b> → 글이 복사돼요</li><li>새 기기에서 관리자 → 💾 옮기기 → 아래 칸에 붙여 넣기</li><li><b>붙여 넣어 불러오기</b></li></ol>'
      +'<div class="adRow"><button class="mini" data-ad="exp">📤 내보내기 (복사)</button><button class="mini" data-ad="imp">📥 붙여 넣어 불러오기</button></div>'
      +'<textarea id="adData" rows="4" placeholder="내보낸 글이 여기에 나와요 / 다른 기기의 글을 여기에 붙여 넣어요"></textarea>'
      +'<p class="adSmall">보석·옷·도감·공부·학습 기록이 모두 옮겨져요. 기기 코드는 그대로라 시트 명단에서 새 기기 코드를 그 아이 줄에 더해 주세요.</p>');
    h+=card('☁️ 아이 기록 되살리기 (서버 백업)', '<p class="adSmall">자기 기기·주인 패드의 기록은 서버에 저장돼요 (바뀌면 3분마다). 기기를 잃어버렸거나 기록이 지워졌으면 그 아이를 고르고 가져와요.</p>'
      +'<div class="adRow"><button class="mini go" data-ad="cloudPick">👤 아이 고르고 가져오기</button><button class="mini" data-ad="cloudNow">☁️ 지금 저장</button></div>');
    h+=card('이 기기 지우기', '<button class="mini warn" data-ad="wipe">🗑 이 기기 기록 모두 지우기</button><p class="adSmall">두 번 물어봐요. 되돌릴 수 없어요 (먼저 내보내기 해 두세요).</p>');
    h+='<div class="adMsg" id="adMsg"></div><button class="mini adLockBtn" data-ad="lock">🔒 관리자 잠그기</button>';
    return h;
  }

  /* (v341) 🏠 홈 — 서버 상태 · 바로가기 · 오늘 한 아이 · 확인 필요 · 주간 보스 한 줄 */
  /* (v387) 사용자: 관리 편의 — 🏠 홈 맨 위 「오늘 할 일」: 지금 손볼 것만 모아 한 줄씩 + 바로 가는 버튼 (없으면 ✅ 하나) */
  let svL=null, svAt=0; function saveLog(){ if(Date.now()-svAt>600000){ svAt=Date.now(); const dk=i=>new Date(Date.now()+9*3600e3-i*864e5).toISOString().slice(0,10).replace(/-/g,"");
      Promise.all([0,1].map(i=>Promise.resolve().then(()=>FB.get("/hy/day/er"+dk(i))).catch(()=>null))).then(R=>{ const L=[]; R.forEach(o=>{ if(o && typeof o==="object") Object.keys(o).forEach(k=>{ const x=o[k]; if(x && x.k==="save" && x.m) L.push(x); }); }); const ch=!!L.length || !!(svL && svL.length); svL=L; if(ch && ok && tab==="today") paintTodo(); }, ()=>{}); } return svL; }
  function todo(D){ const T=[], it=(ic,t,sub,btn,cls)=>T.push('<div class="tdRow'+(cls?' '+cls:'')+'"><span class="tdIc">'+ic+'</span><div class="tdTx"><b>'+t+'</b>'+(sub?'<small>'+sub+'</small>':'')+'</div>'+(btn||'')+'</div>');
    const go=(lb,t,sec,s2)=>'<button class="mini go" data-ad="go" data-t="'+t+'"'+(sec?' data-sec="'+sec+'"':'')+(s2?' data-s="'+s2+'"':'')+'>'+lb+'</button>';
    const C=HyBoss.C||{}, nm=a=>a.slice(0,5).map(esc).join(' · ')+(a.length>5?' 외 '+(a.length-5)+'명':'');
    /* 🎁 보스 보상 안 받은 아이 */
    const W=HyBoss.rwWait(); if(W.length) it('🎁', '보스 보상을 안 받은 아이 '+W.length+'명', nm(W.map(x=>x.n))+' — 아이가 보스 카드에서 「보상 받기」를 눌러야 들어가요', go('현황표','boss','adBossRw'), 'hot');
    else if(!C.on && HyBoss.ok) it('👹', '주간 보스가 꺼져 있어요', '켜면 아이들이 집에서도 같이 잡아요', go('켜기','boss'));
    /* 🎁 진짜 상품 — 줘야 할 아이 */
    try{ const R=HyBoss.R||{}; PRIZES.forEach(p=>{ const L=Object.keys((R.pz||{})[p.id]||{}).map(k=>R.pz[p.id][k]).filter(x=>x && !x.g); if(L.length) it(p.emo, esc(p.name)+' 줘야 할 아이 '+L.length+'명', nm(L.map(x=>x.n||"?")), '<button class="mini go" data-ad="tdSec" data-sec="adPrize">보기</button>', 'hot'); }); }catch(e){}
    /* 📌 숙제 — 오늘 마감 · 마감 지남(아직 켜져 있음) */
    try{ const now=Date.now(), dk=HyBoss.dayOf(now); (HyHW.L||[]).filter(c=>c && c.on).forEach(c=>{ const late=(c.due||0)<now, today=!late && HyBoss.dayOf(c.due||0)===dk; if(!late && !today) return;
      it('📌', '숙제 「'+esc(c.title||Study.label(c.set))+'」 '+(late?'마감이 지났어요':'오늘 마감'), (c.team && HyBoss.teams()[c.team] ? esc(HyBoss.tName(c.team))+' · ' : '')+(late?'끄거나 새 숙제를 내요 (마감 3일 뒤엔 아이 화면에서 저절로 사라져요)':'오늘까지예요'), go('숙제','exam','adHwSet')); }); }catch(e){}
    /* 👥 명단 정리 — 공용 패드 이름 · 같은 아이 두 번 → (v753 P1-A) 자세한 안내 · 🧹 단추는 👥 아이들 → 🏫 반 관리 한 곳 · 여기는 「👥 정리 › n」 한 줄 */
    const PK=HyBoss.padKids(), K=HyBoss.kids(), nDup=Object.keys(K).filter(k=>/^👤/.test(String(K[k].n||""))).length + HyBoss.dupNoClass().length;
    if(PK.length+nDup) it('👥', '명단에 정리할 줄 '+(PK.length+nDup)+'개', [nDup ? '겹친 줄 '+nDup+'개' : '', PK.length ? '공용 패드 이름 '+PK.length+'개' : '', HyBoss.staffKids().length ? '선생님 이름 줄' : ''].filter(Boolean).join(' · '), go('👥 정리 ›','class','adFixW'));
    /* (v735) 😴 이번 주 아직 안 들어온 아이 → 🏠 오늘 「🚨 챙길 아이」가 아이마다 까닭과 함께 (명단에 없는 시트 이름만 여기) */
    try{ const wd=(new Date(Date.now()+HyBoss.KST).getUTCDay()+6)%7, KN={}; Object.keys(HyBoss.kids()).forEach(k=>{ KN[HyBoss.nkey(HyBoss.kids()[k].n)]=1; }); if(D && wd>=2){ const R=(D.weekly||[]).filter(r=>r[0] && r[0]!=="아이" && !/^🏫/.test(r[0]) && !HyBoss.padN(r[0]) && !KN[HyBoss.nkey(r[0])] && !(parseFloat(r[1])>0)).map(r=>String(r[0]).trim());
      if(R.length) it('😴', '명단에 없는 아이 중 이번 주 안 들어온 아이 '+R.length+'명', nm(R)+' — 👥 아이들 → 🏫 반 관리에서 반에 넣으면 🚨 챙길 아이에 나와요', go('반 관리','class','a2Mgr')); } }catch(e){}
    /* (v789) 🎁 보냈는데 하루가 지나도 안 간 것 (서버 v36 — 대상 이름이 틀렸거나 그 아이가 안 켬) */
    { const A=D && Array.isArray(D.acts) ? D.acts.filter(r=>r && Date.now()-(+r[0]||0)>864e5) : []; if(A.length) it('🎁', '아직 못 받은 선물 '+A.length+'개', A.slice(0,6).map(r=>esc(r[1])+' '+esc(r[2])+' '+esc(r[3])+' <small>('+when(+r[0]).split(" ")[0]+')</small>').join(' · ')+' — 그 아이가 게임을 켜면 들어가요 · 이름이 틀렸으면 다시 보내 주세요'); }
    /* (v789) 🛟 저장에 문제가 있던 기기 (오늘 · 어제 오류 기록 k:"save") */
    try{ const S=saveLog(); if(S && S.length){ const by={}; S.forEach(x=>{ const k=(x.w||"이름 없음")+"|"+(x.d||"").split(" · ")[0]; if(!by[k] || by[k].t<x.t) by[k]=x; }); const L=Object.values(by).sort((a,b)=>b.t-a.t);
        it('🛟', '저장에 문제가 있던 기기 '+L.length+'대', L.slice(0,4).map(x=>esc(x.w||"이름 없음")+' <small>('+esc(String(x.d||"").split(" · ")[0])+' · '+when(x.t)+')</small> '+esc(x.m)).join("<br>")); } }catch(e){}
    /* (v789) 🔐 계정이 있는데 아직 못 들어온 아이 */
    try{ const S=window.AcctAdm && AcctAdm.stuck ? AcctAdm.stuck() : []; if(S.length) it('🔐', '아직 로그인 못 한 아이 '+S.length+'명', S.slice(0,6).map(x=>esc(x.n)+(x.ask ? ' <small>('+esc(x.ask)+' 승인 못 받음)</small>' : '')).join(' · ')+' — 그 아이 기기에서 로그인하면 바로 ✅ 승인해 주세요', go('🔐 계정 ›','set','','acct')); }catch(e){}
    /* 📌 시트 확인 필요 */
    const CK=D ? (D.check||[]).filter(r=>r[0] && r[0]!=="종류" && r[0]!=="✅") : []; if(CK.length) it('🔎', '시트에서 확인할 것 '+CK.length+'건', esc(CK[0][0])+(CK[0][1]?' — '+esc(CK[0][1]):'')+(CK.length>1?' 외 '+(CK.length-1)+'건':''), '<button class="mini go" data-ad="tdSec" data-sec="adCheck">보기</button>');
    return '<section class="adCard full tdCard'+(T.length?'':' clear')+'" id="adTodo"><h3>🗒 오늘 할 일'+(T.length?'<span class="tdN">'+T.length+'</span>':'')+'</h3>'
      +(T.length ? '<div class="tdList">'+T.join('')+'</div>' : '<p class="tdOk">✅ 지금 손볼 것이 없어요'+(D?'':' <small>(시트 기록은 불러오는 중)</small>')+'</p>')+'</section>'; }
  /* (v392) 🏫 지금 수업 — 반 고르기 칩 · 큰 타일 3개 (▶ 바로 시작 = 지난 설정 그대로 · ⚙ 바꾸기 = 그 설정 칸만 펼침) · 진행 중인 시험·숙제 */
  let nowOpen="";
  let scOpen=false;
  const T4=[["rd","raidGo","⚔️ 수업 레이드",1],["rr","rrGo","🏃 달리기 레이스",0],["bt","btGo","🏫 교실 배틀",0],["bd","bdGo","🎲 파티 보드",1]];   /* (v738) 놀이 그림 4개 */
  function nowPane(){ HyBoss.live(); const tv=TvRoom.get(), T=HyBoss.teams(), cur=curCls(), nt=HyBoss.nowT(), nw=(HyBoss.R||{}).now||{};
    let h='<div class="full adNowTop"><div id="adFbSt" class="adSmall"></div></div><div class="adMsg full" id="adMsg"></div>';
    /* (v395) 📡 지금 열린 방 — 이 기기 TV 든 다른 기기 TV 든 여기서 시작·끝·한 판 더 · 들어온 아이 · 안 들어온 아이 · 💎 */
    h+='<div class="full" id="adRemote">'+rmHtml()+'</div>';
    /* (v395) 어느 반 = 공용 패드 반(지금 수업 반)까지 한 번에 */
    /* (v738) 사용자: 「수업만 저런 식으로 · 누르면 어떻게 나오는지」 → 「방탈출 없애고 시안처럼 해 봐」 (시안 v4-3)
       맨 위 = 📚 오늘 단어 한 줄(반 · 책 · 단원) → 「바꾸기」 = 아래에서 올라오는 창(반 · 책 · 단원 번호판 — 예전 🎯 오늘 범위 칸 그대로 옮김)
       그 밑 = 놀이 그림 4개 (⚔️ 레이드 · 🏃 달리기 레이스 · 🏫 교실 배틀 · 🎲 파티 보드) — 누르면 지난 설정 그대로 바로 방(이 기기 = 아이들 화면) · 꾹/⚙ = 이번만 바꾸기 창 */
    const clsRow='<div class="adCls"><b>반</b>'+[["all","👥 전체"]].concat(Object.keys(T).map(t=>[t,(T[t].e||"")+" "+T[t].n])).map(([k,n])=>'<button class="adClsB'+(k===cur?' on':'')+'" data-ad="nowCls" data-c="'+esc(k)+'">'+esc(n)+'</button>').join('')
      +(Object.keys(T).length ? '<small class="adClsSub">📱 공용 패드: '+(nt && T[nt] ? '<b>'+esc((T[nt].e||"")+" "+T[nt].n)+'</b> 아이 먼저 · '+hm(nw.until)+'까지' : '모든 반 아이')+' · 고른 단원은 반마다 기억해요</small>' : '<button class="mini" data-ad="go" data-t="class">➕ 반 만들기</button>')+'</div>';
    let rngRow=''; { const BK=Study.BOOKS, sets=[].concat(...Object.keys(BK).filter(k=>k!=="ph").map(k=>BK[k].sets));   /* (v698) ④ 「단어 범위 고르기 → 놀이 고르기」 */
      rngRow='<div class="adCls adRng"><b>책</b><select id="adNowSet" aria-label="수업 단어 책">'+sets.map(st=>'<option value="'+st+'">'+esc(Study.label(st))+'</option>').join('')+'</select>'
        +'<details class="adRngD" open><summary id="adNowRngTx">Stage</summary><select id="adNowFrom" hidden></select><select id="adNowTo" hidden></select></details></div>'; }
    h+='<div class="full a3Sc"><button class="a3ScT" data-ad="scOpen"><small>📚 오늘 단어 · 네 놀이 모두 같이</small><b class="a2ScSum" id="a2ScSum">…</b></button><button class="a3ScB" data-ad="scOpen">바꾸기</button></div>';
    h+='<div class="full a3RgW" id="a3Rg">'+rngHtml()+'</div>';   /* (v753 P1-E) ⭐ 저장한 범위 칩 (/hy/roster/rng · 8개까지) */
    h+='<div class="a3Sh'+(scOpen?' on':'')+'" id="a3Sh"><div class="a3ShBg" data-ad="scClose"></div><div class="a3ShIn" role="dialog" aria-label="오늘 단어 고르기"><div class="a3ShH"><div><b>📚 오늘 단어 고르기</b><small>네 놀이 모두 이 단어로 · 레이드는 이 책으로</small></div><button class="a3X" data-ad="scClose" aria-label="닫기">✕</button></div>'
      +'<div class="a3ShB">'+clsRow+rngRow+'<p class="a3Wd" id="a3Wd"></p></div><div class="a3ShF"><button class="play" data-ad="scClose">✔ 이 단어로 정하기</button></div></div></div>';
    h+='<div class="full a3G">'+T4.map(([k,go,nm,big])=>'<div class="a3T a3T_'+k+(big?' big':'')+'" data-k="'+k+'" data-go="'+go+'">'+(k==="rd" && recents().length ? '<span class="a3Last">⭐ 지난번 그대로</span>' : '')
      +'<span class="a3Nm"><b>'+nm+'</b><small id="adSum_'+k+'">…</small></span><button class="a3Go" data-ad="'+go+'" aria-label="'+nm+' 바로 시작">▶</button><button class="a3Ed" data-ad="nowEdit" data-k="'+k+'" aria-label="'+nm+' 설정 바꾸기">⚙</button></div>').join('')+'</div>';
    h+='<div class="full" id="adFav">'+favHtml()+'</div>';   /* (v753 P1-E) 🔁 최근 수업 다시 · ⭐ 즐겨찾기 = 놀이 그림 바로 밑 한 줄 */
    h+='<p class="full a3Note"><i>📺</i><span>누르면 <b>이 기기 화면이 바로 아이들 화면(대기실)</b>이 돼요 — 관리 창·아이 기록은 안 보여요 · 그림을 꾹(⚙) = 이번만 설정 바꾸기</span></p>';
    const nmOf=k=>(T4.find(x=>x[0]===k)||[])[2]||"";
    h+='<div class="a3Sh a3EdSh'+(nowOpen?' on':'')+'" id="a3Ed"><div class="a3ShBg" data-ad="nowEdit" data-k="'+nowOpen+'"></div><div class="a3ShIn" role="dialog" aria-label="설정 바꾸기"><div class="a3ShH"><div><b>'+(nowOpen?nmOf(nowOpen)+' · 이번엔 이렇게':'설정')+'</b><small>시간 · 방식만 바꾸면 돼요 · 여기서 바꾼 것은 다음에도 그대로</small></div><button class="a3X" data-ad="nowEdit" data-k="'+nowOpen+'" aria-label="닫기">✕</button></div>'
      +'<div class="a3ShB"><div class="adForms'+(nowOpen?' on':'')+'" id="adForms" data-open="'+nowOpen+'">'+raid("play")+'</div></div></div></div>';
    { const on=BoardKid.padOn(); h+='<button class="full adBdPad'+(on?' on':'')+'" data-ad="bdPad"><span>🪑</span><b>아이들 「한 패드로 같이」 '+(on?'<i class="on">켜짐</i>':'<i>꺼짐</i>')+'</b><small>'+(on?'아이 패드 🎮 수업 게임 창에 「🪑 한 패드로 같이」가 보여요 · 누르면 끔':'누르면 켜요 — 아이들이 패드 하나에 둘러앉아 보드게임')+'</small></button>'; }   /* (v448) 사용자: "한 패드 둘러앉기는 관리자 모드에서 온오프" */
    /* (v474) 바로가기 줄(시험·숙제·공지·보석·보스)은 위 탭과 겹쳐서 뺌 · 📅 오늘 한 아이는 👥 아이들로 */
    /* (v736) 「오늘 할 일 n개」 줄은 뺌 — 🏠 오늘 탭 숫자로 (수업 탭 맨 위가 늘 같은 자리) */
    return h; }
  const hm=x=>{ const d=new Date(x||0); return d.getHours()+":"+String(d.getMinutes()).padStart(2,"0"); };
  function curCls(){ let P={}; try{ P=JSON.parse(localStorage.getItem(PREF_K))||{}; }catch(e){} const c=P.adBtCls||P.adRdCls||"all", T=HyBoss.teams(); return c==="all" || T[c] ? c : "all"; }
  const clsName=c=>{ const T=HyBoss.teams(); return c && c!=="all" && T[c] ? ((T[c].e||"")+" "+T[c].n).trim() : "전체"; };

  /* ── (v395) ⭐ 즐겨찾기 수업 · 🕘 최근 — 누르면 그 설정 그대로 바로 방 만들기 ── */
  const RECENT_K="hyeng_admin_recent";
  let favEdit=false;
  const recents=()=>{ try{ const v=JSON.parse(localStorage.getItem(RECENT_K)); return Array.isArray(v) ? v.filter(x=>x && x.k && x.o) : []; }catch(e){ return []; } };
  function recentAdd(c){ const L=recents().filter(x=>JSON.stringify(x.o)!==JSON.stringify(c.o)); L.unshift({k:c.k, nm:c.nm, o:c.o, at:Date.now()}); try{ localStorage.setItem(RECENT_K, JSON.stringify(L.slice(0,4))); }catch(e){} }
  const favs=()=>{ const F=(HyBoss.R||{}).fav||{}; return Object.keys(F).filter(id=>F[id] && F[id].k && F[id].o).map(id=>Object.assign({id}, F[id])).sort((a,b)=>(a.at||0)-(b.at||0)); };
  function favHtml(){ const F=favs(), fo=F.map(x=>JSON.stringify(x.o)), R=recents().filter(x=>fo.indexOf(JSON.stringify(x.o))<0).slice(0,3);
    if(!F.length && !R.length) return '';
    /* (v753 P1-E) 시안 P1-3: 「🔁 최근 수업 다시 · 누르면 그 설정 그대로 바로 방」 — 한 장 = 이름 · 언제 · ▶ (휴대폰 한 줄에 하나 · 넓으면 3칸) */
    const chip=(x,fav)=>'<span class="adFavC'+(fav?' fav':'')+'"><button data-ad="favGo" data-'+(fav?'id="'+esc(x.id)+'"':'i="'+R.indexOf(x)+'"')+' aria-label="'+esc(x.nm)+' 바로 시작"><b>'+esc(x.nm)+'</b><small>'+(fav?'⭐ 즐겨찾기':agoR(x.at))+'</small><i class="a3Play">▶</i></button>'
      +(fav && favEdit ? '<button class="adFavX" data-ad="favDel" data-id="'+esc(x.id)+'" aria-label="빼기">✕</button>' : !fav ? '<button class="adFavX star" data-ad="favStar" data-i="'+R.indexOf(x)+'" aria-label="즐겨찾기" title="즐겨찾기로">⭐</button>' : '')+'</span>';
    return '<div class="adFav a3Re"><div class="a3ReH"><b>🔁 최근 수업 다시</b><small>누르면 그 설정 그대로 바로 방</small>'+(F.length ? '<button class="mini adFavE" data-ad="favEdit">'+(favEdit?'✔ 다 했어요':'✏️ 정리')+'</button>' : '')+'</div><div class="adFavL">'+F.map(x=>chip(x,true)).join('')+R.map(x=>chip(x,false)).join('')+'</div></div>'; }
  /* (v753 P1-E) 「어제 · 3일 전 · 지난주」 (이 기기 날짜로) */
  const agoR=t=>{ const m=Math.round((Date.now()-(t||0))/60000); if(m<60) return m<1 ? '방금' : m+'분 전';
    const a=new Date(), b=new Date(t||0), dd=Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate())-new Date(b.getFullYear(), b.getMonth(), b.getDate()))/864e5);
    return dd<=0 ? Math.round(m/60)+'시간 전' : dd===1 ? '어제' : dd<7 ? dd+'일 전' : dd<14 ? '지난주' : Math.floor(dd/7)+'주 전'; };
  /* ── (v753 P1-E) ⭐ 저장한 범위 — /hy/roster/rng/<id> {nm, set, f, t, at} · 8개까지(아이 기기도 명단을 읽으니 작게) · 누르면 오늘 단어(adNowSet/From/To)가 그것으로 · 꾹 = 빼기(↩️ 되돌리기) ── */
  const RNG_MAX=8;
  const rngs=()=>{ const R=(HyBoss.R||{}).rng||{}; return Object.keys(R).filter(id=>R[id] && R[id].set).map(id=>Object.assign({id}, R[id])).sort((a,b)=>(a.at||0)-(b.at||0) || (a.id<b.id ? -1 : a.id>b.id ? 1 : 0)).slice(0, RNG_MAX); };
  function rngNow(){ const s=$("adNowSet"), f=$("adNowFrom"), t=$("adNowTo"); if(!s || !f || !t || !s.value) return null; const a=+f.value||0; return {set:s.value, f:a, t:Math.max(a, +t.value||0)}; }
  function rngHtml(){ const L=rngs(), c=rngNow();
    return '<p class="a3RgH">⭐ 저장한 범위 · 누르면 오늘 단어가 바로 이것으로</p><div class="a3Rg">'+L.map(x=>{ const on=!!c && c.set===x.set && c.f===(x.f|0) && c.t===(x.t|0);
        return '<button class="a3RgC'+(on?' on':'')+'" data-ad="rngGo" data-id="'+esc(x.id)+'" title="누르면 오늘 단어 · 꾹 누르면 빼기">⭐ '+esc(x.nm||x.set)+'</button>'; }).join('')
      +(L.length<RNG_MAX ? '<button class="a3RgC add" data-ad="rngSave">＋ 지금 범위 저장</button>' : '<small class="a3RgF">8개 다 찼어요 · 칩을 꾹 = 빼기</small>')+'</div>'; }
  function paintRng(){ const el=$("a3Rg"); if(!el) return; const h=rngHtml(); if(el._h!==h){ el._h=h; el.innerHTML=h; } rngBind(el); }
  /* 꾹(0.55초) = 빼기 — 놀이 그림 꾹(bindTiles)과 같은 방식 · 꾹 뒤에 오는 click 은 삼킴 */
  function rngBind(W){ if(!W || W._b) return; W._b=1; let tm=0, held=false, x0=0, y0=0, cur=null, ts=0;
    const clr=()=>{ clearTimeout(tm); tm=0; if(cur) cur.classList.remove("press"); cur=null; };
    const del=b=>{ clearTimeout(tm); tm=0; held=true; b.classList.remove("press"); try{ navigator.vibrate && navigator.vibrate(25); }catch(er){} act("rngDel", b); cur=null; };
    W.addEventListener("pointerdown", e=>{ held=false; const b=e.target.closest && e.target.closest('[data-ad="rngGo"]'); if(!b) return; clr(); cur=b; ts=e.timeStamp; x0=e.clientX; y0=e.clientY; b.classList.add("press"); tm=setTimeout(()=>del(b), 550); });
    /* (v757) 기기가 바쁘면 0.55초 타이머보다 손 떼기가 먼저 와서 「빼기」 대신 「오늘 단어 바꾸기」가 됐음 → 누른 시간으로 다시 봄 */
    W.addEventListener("pointerup", e=>{ if(tm && cur && e.timeStamp-ts>=550) del(cur); });
    W.addEventListener("pointermove", e=>{ if(tm && Math.hypot(e.clientX-x0, e.clientY-y0)>10) clr(); });
    ["pointerup","pointercancel","pointerleave"].forEach(ev=>W.addEventListener(ev, clr));
    W.addEventListener("contextmenu", e=>{ if(e.target.closest && e.target.closest('[data-ad="rngGo"]')) e.preventDefault(); });
    W.addEventListener("click", e=>{ if(held){ held=false; e.stopPropagation(); e.preventDefault(); } }, true); }
  const ago=t=>{ const m=Math.round((Date.now()-(t||0))/60000); return m<60 ? (m<1?'방금':m+'분 전') : m<1440 ? Math.round(m/60)+'시간 전' : Math.round(m/1440)+'일 전'; };

  /* ── (v395) 방 설정 만들기 · 시작 (▶ 바로 시작 · ⭐ · 🕘 이 같이 씀) ── */
  const wordsIn=id=>{ const all=(($(id)||{}).value||"").split(/[,\n]+/).map(x=>x.trim().toLowerCase().replace(/\s+/g," ")).filter(Boolean), okw=all.filter(x=>Study.word(x)), no=all.filter(x=>!Study.word(x)); if(no.length) hyToast("⚠️ 없는 단어는 뺐어요: "+no.slice(0,6).join(", ")+(no.length>6?" 외 "+(no.length-6)+"개":""), 4000); return okw; };
  function cfgOf(k){
    if(k==="rr"){ let rset=($("adRrSet")||{}).value||"elem"; const dur=+(($("adRrDur")||{}).value||180), mode=($("adRrMode")||{}).value||"score", diff=($("adRrDiff")||{}).value||"normal";
      if(rset==="stg" && $("adRrBk")){ const set=$("adRrBk").value, f=+$("adRrFrom").value, t=Math.max(f, +$("adRrTo").value), L=Study.lessons(set), lb=Study.tag(set)+" Stage "+Study.stageNo(set,L[f].n)+(t>f?"~"+Study.stageNo(set,L[t].n):"");   /* (v409) 몇 과까지 */
        return {k, nm:"🏃 "+lb+" 달리기 "+Battle.durTxt(dur)+(mode==="auto"?" · 두 팀":""), o:{kind:"run", rng:"stg", rset:set, diff, dur, mode, set, from:f, to:t, words:[], lbl:"달리기 · "+lb, cls:"all"}}; }
      if(rset==="stg") rset="elem"; const lb=(WORD_SETS[rset]||{}).label||rset;
      return {k, nm:"🏃 "+lb+" 달리기 "+Battle.durTxt(dur)+(mode==="auto"?" · 두 팀":""), o:{kind:"run", rset, diff, dur, mode, set:"elem", words:[], lbl:"달리기 · "+lb, cls:"all"}}; }
    if(k==="bt"){ const set=$("adBtSet").value, f=+$("adBtFrom").value, t=Math.max(f, +$("adBtTo").value), L=Study.lessons(set), ws=wordsIn("adBtWords"), mode=($("adBtMode")||{}).value||"score", cls=(($("adBtCls")||{}).value||"all");
      const lbl = ws.length ? "직접 고른 단어 "+ws.length+"개" : Study.tag(set)+" Stage "+Study.stageNo(set,L[f].n)+(t>f?"~"+Study.stageNo(set,L[t].n):"");
      const qt=[...document.querySelectorAll(".adBtQt")].filter(x=>x.checked).map(x=>x.value), dur=+$("adBtDur").value;
      return {k, nm:"🏫 "+lbl+" "+Battle.durTxt(dur)+({auto:" · 두 팀", flag:" · 반 대항"}[mode]||"")+(cls!=="all"?" · "+clsName(cls):""),
        o:{set, from:f, to:t, words:ws, dur, team:$("adBtTeam").checked, mode, goal:+(($("adBtGoal")||{}).value||0), qt:qt.length?qt:["mean"], lvl:(($("adBtLvl")||{}).value||"exam"), lbl, cls, fun:!$("adBtFun") || $("adBtFun").checked}}; }
    if(k==="rd"){ const b=($("adRdBook")||{}).value||"g34", bi=+(($("adRdBoss")||{}).value||0), hp=+(($("adRdHp")||{}).value||900), cls=(($("adRdCls")||{}).value||"all"), w=wordsIn("adRdWords");
      return {k, nm:"⚔️ "+((Study.BOOKS[b]||{}).nm||b)+" · "+((BOSS_LINE[bi]||{}).n||"보스")+(cls!=="all"?" · "+clsName(cls):""), o:{b, w, bi, hp, cls}}; }
    return null; }
  function startCfg(c){ if(!c) return;
    if(FB.mode()!=="fb" && !window.HY_FB_LOCAL && !confirm("학원 서버(인터넷)에 연결이 안 돼서 아이들 태블릿이 들어올 수 없어요.\n그래도 이 기기에서 만들까요?")) return;
    if(c.k==="bt" && c.o.mode==="flag" && Object.keys(HyBoss.teams()).length<2 && !confirm("🚩 깃발 레이스는 반이 2개 이상일 때 재밌어요. 반 명단에 반이 "+Object.keys(HyBoss.teams()).length+"개예요.\n그래도 만들까요?")) return;
    const o=JSON.parse(JSON.stringify(c.o)); o.words=o.words||[]; recentAdd(c); pre={bt:"", rd:""};
    try{ $("shAdmin").classList.remove("on"); }catch(e){}
    if(c.k==="bt" && !o.words.length) try{ localStorage.setItem("hyeng_bt_last", JSON.stringify(o)); }catch(e){}   /* (v382) ⚡ 지난번처럼 */
    if(c.k==="rd") freeRoom().then(r=>Raid.host(o.b, o.w||[], o.bi|0, r, o.hp, o.cls)); else freeRoom().then(r=>Battle.host(o, r)); }

  /* ── (v395) 📡 리모컨 — 열린 방마다 /battle·/raids 를 들어서 보여 줌 ── */
  const rmH={}, rmD={};
  function rmSync(on){ const want = on ? LiveRoom.list().slice(0,4).map(x=>x.r+":"+x.k) : [];
    Object.keys(rmH).forEach(id=>{ if(want.indexOf(id)<0){ try{ rmH[id].close(); }catch(e){} delete rmH[id]; delete rmD[id]; } });
    want.forEach(id=>{ if(rmH[id]) return; const [r,k]=id.split(":"); rmH[id]=FB.listen((k==="raid"?"/raids/":"/battle/")+r, v=>{ rmD[id]={v:v||null, at:Date.now()}; paintRemote(); }); });
    clearInterval(rmSync._t); rmSync._t=0; if(want.length) rmSync._t=setInterval(()=>{ if(!ok || (tab!=="now" && !rmBand()) || !$("shAdmin").classList.contains("on")){ clearInterval(rmSync._t); rmSync._t=0; rmSync(false); return; } paintRemote(); if(rmBand()) try{ HyNowT.band(); }catch(e){} }, 1000); }   /* (v753 P1-E) 🟢 띠 「⚔️ 수업 중 2:14」 는 모든 탭이라 탭을 옮겨도 들음 */
  const mmss=ms=>{ ms=Math.max(0, ms|0); const s=Math.ceil(ms/1000); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); };
  let rmArm="", rmArmAt=0, rmOpn={}, rmAll={};
  /* (v753 P1-E) 방 하나의 지금 상태 — ● 진행 중 띠 · 펼친 카드 · 🟢 띠 칩이 같이 씀 (rmD 를 아직 못 받았으면 /hy/roster/live 의 s 만) */
  function rmSt(x){ const id=x.r+":"+x.k, D=rmD[id], V=D && D.v, raid=x.k==="raid", st=(V&&V.st)||{}, cfg=(V&&V.cfg)||{}, s=st.s||x.s||"wait", now=Date.now();
    const left = raid ? (st.t0 ? (st.dur||Raid.DUR)+(st.ex|0)-(((s==="pause"?st.pa:now)||now)-st.t0-(st.pt|0)) : 0) : (st.t0 ? (cfg.dur||300)*1000-(now-st.t0) : 0);
    return {id, D, V, raid, st, cfg, s, left}; }
  function rmHtml(){ rmHook(); const L=LiveRoom.list().slice(0,4), tv=TvRoom.get(), T=HyBoss.teams(), K=HyBoss.kids();
    let h='';
    if(tv && !L.some(x=>x.r===String(tv.r))) h+='<button class="play adGo adTvBack" data-ad="tvBack">📺 방 '+esc(tv.r)+' 다시 열기 <small>('+(tv.k==="battle"?"교실 배틀":"수업 레이드")+' · 새로고침해도 아이들 점수 그대로)</small></button>';
    if(!L.length) return h;
    return h+L.map(x=>{ const R=rmSt(x), id=R.id, D=R.D, V=R.V, raid=R.raid, st=R.st, cfg=R.cfg, P=(V&&V.p)||{}, s=R.s, left=R.left, now=Date.now();
      const ic = raid ? "⚔️" : x.run ? "🏃" : "🏫", mine = tv && String(tv.r)===x.r;
      if(D && !V) return '<section class="adCard adRm gone"><h3>'+ic+' 방 '+esc(x.r)+' <small>끝난 방이에요</small></h3><button class="mini" data-ad="rmDrop" data-r="'+esc(x.r)+'">목록에서 지우기</button></section>';
      const SL={wait:"⏳ 아이들 기다리는 중", count:"3 · 2 · 1", run:"▶ 하는 중", pause:"⏸ 멈춤", end:"🏁 끝"}[s]||s;
      const ps=Object.keys(P).map(k=>({k, n:String((P[k]||{}).n||"?"), v:raid ? ((P[k]||{}).d|0) : ((P[k]||{}).sc|0), on:now-((P[k]||{}).at||0)<60000})).sort((a,b)=>b.v-a.v || a.n.localeCompare(b.n));
      const cls=x.cls||cfg.cls||"all", have={}; ps.forEach(q=>{ have[HyBoss.plainN(q.n).toLowerCase()]=1; });
      const inC=Object.keys(K).filter(k=>(cls==="all" || K[k].t===cls) && !HyBoss.padN(K[k].n));
      const miss=inC.filter(k=>!have[HyBoss.plainN(K[k].n).toLowerCase()]).map(k=>HyBoss.plainN(K[k].n)).sort();
      const B=(c,t,cl)=>'<button class="adRmB'+(cl?' '+cl:'')+(rmArm===id+c?' armed':'')+'" data-ad="rmCmd" data-r="'+esc(x.r)+'" data-k="'+esc(x.k)+'" data-c="'+c+'">'+(rmArm===id+c?'한 번 더 누르면 '+t:t)+'</button>';
      const btns = s==="wait" ? B("start","▶ 시작","go")+(!raid && cfg.tmode==="auto" ? B("shuffle","🔀 팀 섞기") : "")+B("end","⏹ 닫기","warn")
        : s==="count" || s==="run" ? (raid ? B("pause","⏸ 멈춤")+B("plus","➕ 3분")+B("rage", st.rage?"🔥 분노 끄기":"🔥 분노") : "")+B("end","⏹ 끝내기","warn")
        : s==="pause" ? B("pause","▶ 계속","go")+B("plus","➕ 3분")+B("end","⏹ 끝내기","warn")
        : (!raid ? B("again","🔁 한 판 더","go") : "");
      /* (v753 P1-E) ● 진행 중 띠 — 한 줄(휴대폰은 세 줄)로 접어 둠 · 누르면 아래에 지금 카드 · 오른쪽 = 지금 가장 쓸 단추 하나(끝내기는 두 번 그대로) */
      const open=!!rmOpn[id], BL={wait:["기다리는 중","w"], count:["곧 시작","r"], run:["진행 중","r"], pause:["멈춤","w"], end:["끝났어요","e"]}[s]||[s,"w"];
      const tm=(s==="run"||s==="pause") && left>0 ? mmss(left)+" 남음" : s==="count" ? "3 · 2 · 1" : "";
      const main = s==="wait" ? B("start","▶ 시작","go rmMain") : s==="count" || s==="run" || s==="pause" ? B("end","■ 끝내기","warn rmMain") : (!raid ? B("again","🔁 한 판 더","go rmMain") : "");
      const band='<div class="rmBd"><button class="rmBar b_'+BL[1]+'" data-ad="rmOpen" data-id="'+esc(id)+'" aria-expanded="'+open+'"><i class="dot"></i><b class="st">'+BL[0]+'</b> '+(tm?'<b class="tm">'+tm+'</b> ':'')
        +'<span class="nm">'+ic+' '+(raid?"수업 레이드":x.run?"달리기 레이스":"교실 배틀")+' · 방 '+esc(x.r)+(mine?' · 📺':'')+'</span> <span class="kn">들어온 아이 <b>'+ps.length+'</b> / '+esc(clsName(cls))+' '+inC.length+'</span> <span class="ch" aria-hidden="true">'+(open?'▴':'▾')+'</span></button>'+main+'</div>';
      if(!open) return '<div class="rmW s_'+s+'">'+band+'</div>';
      const MK=3, all=!!rmAll[id] || ps.length<=MK+1, sh=all ? ps : ps.slice(0, MK);
      return '<div class="rmW on s_'+s+'">'+band+'<section class="adCard adRm s_'+s+'"><div class="adRmH"><span class="adRmI">'+ic+'</span><div><b>'+esc(x.lbl||(raid?"수업 레이드":"교실 배틀"))+(!raid && cfg.dur && !/분$/.test(String(x.lbl||"")) ? ' '+Math.round(cfg.dur/60)+'분' : '')+'</b><small>방 <b>'+esc(x.r)+'</b> · '+esc(clsName(cls))+(mine?' · 📺 이 기기가 TV':'')+'</small></div>'
        +'<div class="adRmS"><em>'+SL+'</em>'+((s==="run"||s==="pause") && left>0 ? '<b class="adRmT">'+mmss(left)+'<small> 남음</small></b>' : '')+'</div></div>'
        +'<div class="adRmBs">'+btns+(mine ? '<button class="adRmB" data-ad="tvBack">📺 TV 화면</button>' : '')+'</div>'
        +'<div class="adRmK"><small>들어온 아이 <b>'+ps.length+'</b>명'+(ps.length?' · 눌러서 💎 +10':'')+'</small><div class="adKids">'+sh.map(q=>'<button class="adKid rmK'+(q.on?'':' off')+(rmArm==="g:"+q.n?' armed':'')+'" data-ad="rmGem" data-n="'+esc(q.n)+'">'+(rmArm==="g:"+q.n?'💎+10 보낼까요?':esc(q.n)+(q.v?' <i>'+q.v.toLocaleString()+'</i>':''))+'</button>').join('')
        +(all ? '' : '<button class="adKid rmMore" data-ad="rmAll" data-id="'+esc(id)+'">＋ '+(ps.length-MK)+'명</button>')+'</div>'
        +(miss.length && s!=="end" ? '<small class="adRmMiss">😴 아직 안 들어옴 '+miss.length+'명: '+miss.slice(0,12).map(esc).join(' · ')+(miss.length>12?' 외 '+(miss.length-12)+'명':'')+'</small>' : '')+'</div></section></div>'; }).join(''); }
  /* (v753 P1-E) 🟢 지금 접속 띠(P1-C HyNowT · 모든 탭) 오른쪽 칩 「⚔️ 수업 중 · 2:14 남음」(휴대폰 「⚔️ 2:14 남음」) — 열린 방이 없으면 빈 글 */
  function rmChip(){ const L=LiveRoom.list().slice(0,4); rmWatch(L); if(!L.length) return "";
    const S=L.map(rmSt), x=S.find(r=>r.s==="run" || r.s==="count") || S.find(r=>r.s==="pause") || S.find(r=>r.s==="wait"); if(!x) return "";
    const tm=(x.s==="run" || x.s==="pause") && x.left>0 ? mmss(x.left)+" 남음" : "", ic=x.s==="pause" ? "⏸" : "⚔️";
    const t = tm ? '<span class="lg">&nbsp;수업 '+(x.s==="pause"?"멈춤":"중")+' ·</span>&nbsp;'+tm : '&nbsp;'+({wait:"수업 기다리는 중", count:"수업 3·2·1", run:"수업 중", pause:"수업 멈춤"}[x.s]||"수업 중");   /* .cl 은 inline-flex 라 칸 끝 빈칸이 사라짐 → &nbsp; */
    return '<span class="cl rmCl" title="⚔️ 수업 탭에서 자세히">'+ic+t+'</span>'; }
  function rmWatch(L){ if(!ok || !$("shAdmin").classList.contains("on")) return; const want=L.map(x=>x.r+":"+x.k).sort().join(","), have=Object.keys(rmH).sort().join(",");
    if(want!==have || (want && !rmSync._t)) rmSync(true); }
  const rmBand=()=>{ try{ return typeof HyNowT!=="undefined" && !!HyNowT && HyNowT.cls===rmChip; }catch(e){ return false; } };
  function rmHook(){ try{ if(typeof HyNowT!=="undefined" && HyNowT && HyNowT.cls!==rmChip) HyNowT.cls=rmChip; }catch(e){} }
  rmHook();
  function paintRemote(){ const el=$("adRemote"); if(!el || AdHold.wait("rm", paintRemote)) return; if(rmArm && Date.now()-rmArmAt>5000) rmArm=""; const h=rmHtml(); if(el._h!==h){ el._h=h; el.innerHTML=h; } }
  function paintFav(){ paintRng(); const el=$("adFav"); if(!el) return; const h=favHtml(); if(el._h!==h){ el._h=h; el.innerHTML=h; } }   /* (v753 P1-E) ⭐ 범위 칩도 (명단이 바뀌면 paintRaid → 여기) */
  function checkCard(){ const D=rep && rep.d ? canonRep(rep.d) : null, CK=D ? (D.check||[]).filter(r=>r[0] && r[0]!=="종류" && r[0]!=="✅") : [];
    if(D && !CK.length) return '';
    return card('<span id="adCheck"></span>📌 확인 필요'+(CK.length?' '+CK.length+'건':''), !D ? '<p class="adSmall">'+(ready()?'시트에서 불러오는 중…':'시트 연결이 되면 여기 나와요')+'</p>' : '<div class="adChk2">'+CK.slice(0,8).map(r=>'<div><b>'+esc(r[0])+'</b><span>'+esc(r[1])+(r[2]?' — '+esc(r[2]):'')+'</span></div>').join('')+'</div>'+(CK.length>8?'<p class="adSmall">'+(CK.length-8)+'건 더 — 📊 시트 「확인 필요」</p>':'')); }
  const tdCount=()=>{ try{ const m=/class="tdN">(\d+)/.exec(todo(rep && rep.d ? canonRep(rep.d) : null)); return m ? +m[1] : 0; }catch(e){ return 0; } };
  /* 타일 아래 한 줄 = 지금 설정 (펼친 칸의 고른 값 그대로) */
  /* (v698) ④ 「어느 범위?」 — 처음엔 지금 배틀 범위 · 바꾸면 레이스(책·Stage) · 배틀(책·Stage) · 레이드(책) 칸에 같이 넣고 저장(prefs) */
  function nowRng(){ const s=$("adNowSet"), f=$("adNowFrom"), t=$("adNowTo"); if(!s || !f || !t || s._rng) return; s._rng=1;
    const fill=()=>{ const L=Study.lessons(s.value), o=L.map((x,i)=>'<option value="'+i+'">Stage '+Study.stageNo(s.value,x.n)+(x.fin?' 🚩':'')+'</option>').join(''); f.innerHTML=o; t.innerHTML=o; f.value="0"; t.value=String(Math.min(L.length-1, 3)); };
    const bs=$("adBtSet"); if(bs && [...s.options].some(o=>o.value===bs.value)) s.value=bs.value; fill();
    if(bs){ const bf=$("adBtFrom"), bt=$("adBtTo"); if(bf && [...f.options].some(o=>o.value===bf.value)) f.value=bf.value; if(bt && [...t.options].some(o=>o.value===bt.value)) t.value=bt.value; }
    /* (v738) 반마다 고른 단원 기억 (반을 바꾸면 그 반이 하던 곳으로 = nowCls 에서 배틀 칸에 넣고 다시 그림) · 배틀 칸을 바꿔도 이 반 것으로 */
    const RK=NOW_RK, rmap=nowRmap;
    ["adBtSet","adBtFrom","adBtTo"].forEach(id=>{ const e=$(id); if(e && !e._rk){ e._rk=1; e.addEventListener("change", ()=>setTimeout(()=>{ const a=$("adBtSet"), b=$("adBtFrom"), c=$("adBtTo"); if(!a||!b||!c) return; try{ const m=rmap(); m[curCls()]={set:a.value, f:+b.value, t:+c.value}; localStorage.setItem(RK, JSON.stringify(m)); }catch(er){} }, 0)); } });
    const put=(id, v)=>{ const e=$(id); if(e && [...(e.options||[])].some(o=>o.value===v)){ e.value=v; try{ e.dispatchEvent(new Event("change")); }catch(er){} } };
    const lab=()=>{ const x=$("adNowRngTx"), a=f.selectedOptions[0], b=t.selectedOptions[0], rg=(a ? a.textContent : "Stage")+(b && b!==a && b.value!==a.value ? " ~ "+b.textContent.replace(/^Stage /,"") : ""); if(x) x.textContent=rg;
      const R=rngInfo(s.value, +f.value||0, +t.value||0), sm=$("a2ScSum");
      if(sm) sm.textContent=clsName(curCls())+" · "+R.book+" · "+R.unit+(R.n?" · "+R.n+"개":"");
      const wd=$("a3Wd"); if(wd) wd.textContent=R.n ? "단어 "+R.n+"개 · "+R.ws.slice(0,12).join(" · ")+(R.n>12?" …":"") : ""; };
    lab();
    const sync=()=>{ const set=s.value, a=f.value, b=t.value; lab();
      try{ const m=rmap(); m[curCls()]={set, f:+a, t:+b}; localStorage.setItem(RK, JSON.stringify(m)); }catch(e){}
      put("adBtSet", set); put("adBtFrom", a); put("adBtTo", b);
      put("adRrSet", "stg"); put("adRrBk", set); put("adRrFrom", a); put("adRrTo", b);
      let bk=""; try{ bk=Study.bookOf(set); }catch(e){} put("adRdBook", bk);
      setTimeout(paintTiles, 0); setTimeout(paintRng, 0); };   /* (v753 P1-E) 지금 범위와 같은 ⭐ 칩을 노랗게 */
    s.addEventListener("change", ()=>{ fill(); sync(); }); f.addEventListener("change", sync); t.addEventListener("change", sync);
    sync();   /* (v736) 처음 열 때도 한 번 맞춤 — 전: 위 범위 = Grade 5-6 인데 레이드 카드는 Grade 3-4 (따로 기억한 책) */
    try{ StgPick.attach("adNowSet", "adNowFrom", "adNowTo"); }catch(e){} }
  /* (v738) 이번만 바꾸기 창: 단어(책 · Stage)는 접어 둠 — 「📚 단어 · 오늘 단어 그대로 ▸」 를 누르면 그때 펼침 (시간·방식이 먼저 보이게) */
  function wrapRng(){ [["adF_bt",["adBtSet","adBtFrom","adBtTo"]],["adF_rr",["adRrSet","adRrBk","adRrFrom","adRrTo"]],["adF_rd",["adRdBook"]]].forEach(([fid, ids])=>{ const F=$(fid); if(!F || F.querySelector(".a3Rng")) return;
      const rows=[]; ids.forEach(id=>{ const e=$(id), r=e && e.closest(".adPinRow"); if(r && F.contains(r) && rows.indexOf(r)<0) rows.push(r); }); if(!rows.length) return;
      const d=document.createElement("details"); d.className="a3Rng"; d.innerHTML='<summary><span>📚 단어</span><b class="a3RngT"></b><small>바꾸기 ▸</small></summary>'; rows[0].before(d); rows.forEach(r=>d.appendChild(r));
      const sum=()=>{ const t=d.querySelector(".a3RngT"); if(!t) return; const v=id=>($(id)||{}).value; let x="";
        if(fid==="adF_rd"){ const o=($("adRdBook")||{}).selectedOptions; x=o && o[0] ? o[0].textContent : ""; }
        else { const set=fid==="adF_bt" ? v("adBtSet") : (v("adRrSet")==="stg" ? v("adRrBk") : ""), a=+(fid==="adF_bt" ? v("adBtFrom") : v("adRrFrom"))||0, b=+(fid==="adF_bt" ? v("adBtTo") : v("adRrTo"))||0;
          if(set){ const R=rngInfo(set, a, b); x=R.book+" · "+R.unit+(R.n?" · "+R.n+"개":""); } else { const o=($("adRrSet")||{}).selectedOptions; x=o && o[0] ? o[0].textContent : ""; } }
        const nw=$("adNowSet"), same = fid==="adF_rd" ? (nw && Study.bookOf(nw.value)===v("adRdBook")) : (nw && (fid==="adF_bt" ? v("adBtSet") : v("adRrBk"))===nw.value && (fid==="adF_bt" ? v("adBtFrom") : v("adRrFrom"))===($("adNowFrom")||{}).value && (fid==="adF_bt" ? v("adBtTo") : v("adRrTo"))===($("adNowTo")||{}).value);
        t.textContent=(same ? "오늘 단어 그대로 · " : "")+x; };
      F.addEventListener("change", ()=>setTimeout(sum, 0)); F.addEventListener("click", ()=>setTimeout(sum, 0)); setTimeout(sum, 60); }); }
  /* (v738) 놀이 그림: 아무 데나 톡 = ▶ 바로 시작 · 꾹(0.55초) = ⚙ 이번만 바꾸기 (꾹 뒤 손을 떼도 시작 안 함) */
  function bindTiles(){ document.querySelectorAll("#adBody .a3T").forEach(T=>{ if(T._b) return; T._b=1; let tm=0, x0=0, y0=0, held=false;
    const clr=()=>{ clearTimeout(tm); tm=0; T.classList.remove("press"); };
    T.addEventListener("pointerdown", e=>{ if(e.target.closest("button")) return; held=false; x0=e.clientX; y0=e.clientY; T.classList.add("press");
      tm=setTimeout(()=>{ tm=0; held=true; T.classList.remove("press"); try{ navigator.vibrate && navigator.vibrate(25); }catch(er){} act("nowEdit", {dataset:{k:T.dataset.k}, disabled:false}); }, 550); });
    T.addEventListener("pointermove", e=>{ if(tm && Math.hypot(e.clientX-x0, e.clientY-y0)>10) clr(); });
    ["pointerup","pointercancel","pointerleave"].forEach(ev=>T.addEventListener(ev, clr));
    T.addEventListener("contextmenu", e=>e.preventDefault());
    T.addEventListener("click", e=>{ if(e.target.closest("button")) return; if(held){ held=false; return; } act(T.dataset.go, T); }); }); }
  /* (v738) 범위 → 「6단원 · 30개」 (단원 = Stage 앞 번호 · 처음 칸부터 끝 칸까지 다 고르면 단원으로) */
  const NOW_RK="hyeng_now_rng", nowRmap=()=>{ try{ return JSON.parse(localStorage.getItem(NOW_RK))||{}; }catch(e){ return {}; } };
  function rngInfo(set, a, b){ const L=Study.lessons(set)||[], no=i=>String(L[i] ? Study.stageNo(set, L[i].n) : ""), u=i=>(no(i).match(/^(\d+)-/)||[])[1];
    let book=""; try{ const bk=Study.BOOKS[Study.bookOf(set)]||{}; book=((bk.emo||"")+" "+Study.tag(set)).trim(); }catch(e){ book=set; }
    if(!L.length) return {book, unit:"", n:0, ws:[]};
    a=Math.max(0, Math.min(L.length-1, a)); b=Math.max(a, Math.min(L.length-1, b));
    const ua=u(a), ub=u(b), whole = ua && ub && (a===0 || u(a-1)!==ua) && (b===L.length-1 || u(b+1)!==ub);
    const unit = whole ? (ua===ub ? ua+"단원" : ua+"~"+ub+"단원") : "Stage "+no(a)+(b>a?" ~ "+no(b):"");
    const seen={}, ws=[]; for(let i=a;i<=b;i++) (L[i].ws||[]).forEach(w=>{ const en=w && (w.en||w); if(en && !seen[en]){ seen[en]=1; ws.push(en); } });
    return {book, unit, n:ws.length, ws}; }
  function paintTiles(){ const tx=id=>{ const e=$(id); return e && e.selectedOptions && e.selectedOptions[0] ? e.selectedOptions[0].textContent.replace(/\s*\(.*\)\s*$/,"").trim() : ""; }, put=(k,t)=>{ const e=$("adSum_"+k); if(e) e.textContent=t; };
    const rs=$("adRrSet"), rrW = rs && rs.value==="stg" ? [tx("adRrBk"), tx("adRrFrom") ? tx("adRrFrom")+(tx("adRrTo")!==tx("adRrFrom")?" ~ "+tx("adRrTo").replace("Stage ",""):"") : ""].filter(Boolean).join(" · ") : tx("adRrSet");   /* (v558) QA: 「책 · Stage 골라서」 대신 실제 책·Stage */
    put("rr", [rrW, tx("adRrMode"), tx("adRrDur"), tx("adRrDiff")].filter(Boolean).join(" · "));
    put("bt", [tx("adBtSet"), (tx("adBtFrom") ? tx("adBtFrom")+(tx("adBtTo")!==tx("adBtFrom")?" ~ "+tx("adBtTo").replace("Stage ",""):"") : ""), tx("adBtDur"), tx("adBtMode")].filter(Boolean).join(" · "));
    put("rd", [tx("adRdBook"), tx("adRdBoss").replace(/^\d+\.\s*/,""), "체력 "+tx("adRdHp")].filter(Boolean).join(" · "));
    /* (v738) 그림 타일 = 방식 · 시간만 (단어는 맨 위 한 줄) */
    const short=v=>String(v||"").replace(/\s*\(.*$/,"").replace(/^\S+\s/,"").trim();
    put("rr", [short(tx("adRrMode"))||"개인", tx("adRrDur")].filter(Boolean).join(" · "));
    put("bt", [short(tx("adBtMode"))||"개인", tx("adBtDur")].filter(Boolean).join(" · "));
    put("rd", [tx("adRdBoss").replace(/^\d+\.\s*/,""), "다 같이"].filter(Boolean).join(" · "));
    { let P={}; try{ P=JSON.parse(localStorage.getItem("hyeng_board_pref"))||{}; }catch(e){} const r=[10,15,20].indexOf(P.rounds|0)>=0 ? P.rounds|0 : 10; put("bd", r+"라운드 · 약 "+({10:12,15:18,20:25})[r]+"분"); } }
  function dash(){ HyBoss.live(); try{ loadRep(); }catch(e){}
    const B=HyBoss.B, C=HyBoss.C||{}, tv=TvRoom.get(), D=rep && rep.d ? canonRep(rep.d) : null;
    const Q=(ic,t,a,extra,cls)=>'<button class="adQuick'+(cls?' '+cls:'')+'" data-ad="'+a+'"'+(extra||'')+'><span>'+ic+'</span>'+t+'</button>';
    let h='<div class="full">'+srvLine()+'</div><div class="adMsg full" id="adMsg"></div>'+todo(D);
    if(tv) h+='<button class="play adGo full" data-ad="tvBack">📺 방 '+esc(tv.r)+' 다시 열기 <small>('+(tv.k==="battle"?"교실 배틀":"수업 레이드")+' · 새로고침해도 점수 그대로)</small></button>';
    h+='<div class="full adQuickRow">'
      +Q('📝','시험 열기','go',' data-t="exam"')+Q('📌','숙제 내기','go',' data-t="exam" data-sec="adHwSet"')
      +Q('🏫','교실 배틀','go',' data-t="play" data-sec="adBtSet"')+Q('⚔️','수업 레이드','go',' data-t="play" data-sec="adRdBook"')
      +(C.on ? Q('📺','TV 주간 보스','wkTv') : Q('👹','주간 보스 켜기','go',' data-t="boss"'))+Q('📢','공지 쓰기','go',' data-t="set" data-s="notice"')
      +Q('👥','우리 반','go',' data-t="class"')+Q('💎','보석·선물','go',' data-t="set" data-s="send"')+'</div>';
    if(!myKey() && ready()) h+='<div class="full adNote">🔐 열쇠를 더 안전하게 바꿀 수 있어요 — <button class="mini" data-ad="go" data-t="set" data-s="key">⚙️ 설정 → 🔑 서버 열쇠</button></div>';
    h+=Prize.adminCard();   // (v364) 🎁 진짜 상품 산 아이
    h+=HyDay.card();
    const CK=D ? (D.check||[]).filter(r=>r[0] && r[0]!=="종류" && r[0]!=="✅") : [];
    h+=card('<span id="adCheck"></span>📌 확인 필요'+(CK.length?' '+CK.length+'건':''), !D ? '<p class="adSmall">'+(ready()?'시트에서 불러오는 중…':'시트 연결이 되면 여기 나와요')+'</p>' : CK.length ? '<div class="adChk2">'+CK.slice(0,8).map(r=>'<div><b>'+esc(r[0])+'</b><span>'+esc(r[1])+(r[2]?' — '+esc(r[2]):'')+'</span></div>').join('')+'</div>'+(CK.length>8?'<p class="adSmall">'+(CK.length-8)+'건 더 — 👥 우리 반</p>':'') : '<p class="adSmall">✅ 지금 확인할 것이 없어요</p>');
    h+=card('👹 주간 보스', B ? (()=>{ const s=HyBoss.state ? (Object.keys(B.max||{all:1}).length===1 ? HyBoss.state(Object.keys(B.max||{all:1})[0]) : null) : null; const pct=s && s.max ? Math.round(s.hp/s.max*100) : null;
        return '<p><b>'+esc(B.n)+'</b> · ⏰ '+esc(HyBoss.leftTxt(B))+(pct!=null ? ' · 남은 체력 '+pct+'%' : '')+(s && s.dead ? ' · 🎉 쓰러뜨림' : '')+'</p><button class="mini" data-ad="go" data-t="boss">👹 보스 바꾸기 · 설정</button>'; })()
      : '<p class="adSmall">꺼져 있어요</p><button class="mini" data-ad="go" data-t="boss">👹 주간 보스 켜기</button>');
    return h; }
  /* (v341) ⚙️ 설정 — 📢 공지 · 📮 보내기 · 🔑 서버 열쇠 · 📊 이 기기 · 🛠 고치기 · 💾 옮기기 */
  /* (v722) 🔐 선생님 기기 연결 — 관리 비밀번호는 그대로 (사용자) · 예전 비밀번호 확인 값이 공개 저장소 기록에 남아 있어 비밀번호에서 만든 서버 열쇠는 누구나 다시 만들 수 있음
     → 연결된 기기에서 6자리 코드(10분 · 한 번) → 새 기기가 서버에서 자기 무작위 열쇠를 받음(LKEY) · 모든 선생님 기기를 연결한 뒤 「옛 열쇠 끄기」 (서버 v26) */
  let pairCode=null, devL=null, devBusy=false;
  const devName=()=>{ const u=navigator.userAgent||""; const k=/iPhone/.test(u)?"아이폰":(/iPad/.test(u)||(/Macintosh/.test(u)&&"ontouchend" in document))?"아이패드":/Android/.test(u)?(/Mobile/.test(u)?"안드로이드 폰":"안드로이드 패드"):/Windows/.test(u)?"윈도우 PC":/CrOS/.test(u)?"크롬북":/Mac/.test(u)?"맥":/Linux/.test(u)?"리눅스 PC":"기기"; const b=/Edg\//.test(u)?"엣지":/SamsungBrowser/.test(u)?"삼성 인터넷":/CriOS|Chrome\//.test(u)?"크롬":/Safari\//.test(u)?"사파리":"브라우저"; const d=new Date(); return k+" · "+b+" · "+(d.getMonth()+1)+"/"+d.getDate(); };
  function loadDevs(){ if(devBusy || !ready()) return; devBusy=true; Online.submit({type:"devList", tk}).then(r=>{ devBusy=false; if(r && r.ok){ devL=r; if(ok && tab==="set"){ keepScroll=true; draw(); } } }).catch(()=>{ devBusy=false; }); }
  function pairCard(){ if(!(srv && srv.v>=26)) return srv && srv.v>0 && srv.key==="ok" ? card('📱 선생님 기기 연결', '<p class="adSmall">시트 서버를 v26 으로 올리면 보여요 (새 Code.gs → 새 버전 배포)</p>') : '';
    const inBox='<div class="adPinRow"><input id="adPairIn" inputmode="numeric" maxlength="6" autocomplete="off" placeholder="6자리 코드" aria-label="6자리 코드"><button class="mini go" data-ad="pairUse">연결</button></div>';
    if(!ready()) return srv.key==="badkey"||srv.key==="wait" ? card('📱 이 기기를 선생님 기기로 연결', '<p class="adSmall">이미 연결된 선생님 기기의 관리 화면 ⚙️ 설정 → 🔑 「🔢 관리 기기 연결 코드 만들기」 → 그 숫자를 여기 넣어요 (10분 · 한 번)</p>'+inBox) : '';
    if(!devL) setTimeout(loadDevs, 0);
    const L=(devL && devL.list)||[], legacy=srv.legacy, rows=L.map(x=>'<div class="adPinRow"><span style="flex:1">'+(x.me?'✅ ':'📱 ')+esc(x.n)+(x.me?' <b>(이 기기)</b>':'')+'<br><small>연결 '+when(x.at)+(x.u?' · 마지막 '+when(x.u):'')+'</small></span><button class="mini" data-ad="devDel" data-i="'+(x.i|0)+'">빼기</button></div>').join('');
    let h='';
    if(legacy && devL && !L.length) h+='<p class="adSmall">지금은 비밀번호로 만든 <b>옛 열쇠</b>를 써요. 옛 비밀번호 확인 값이 공개 기록에 남아 있어서, 기기마다 따로 열쇠를 받는 게 안전해요.</p><button class="play adGo" data-ad="pairSelf">📱 이 기기를 첫 선생님 기기로 연결</button><p class="adSmall">그다음 다른 선생님 기기(휴대폰 · 패드)는 이 기기에서 만든 6자리 코드로 연결해요.</p>';
    else if(legacy) h+='<p class="adSmall">⚠️ 이 기기는 아직 <b>옛 열쇠</b>예요. 연결된 선생님 기기에서 「🔢 관리 기기 연결 코드 만들기」 → 여기 넣어 주세요.</p>'+inBox;
    else h+='<p class="adSmall">다른 선생님 기기(휴대폰 · 패드)를 <b>관리 기기</b>로 연결하려면 코드를 만들고, 그 기기 관리 화면 ⚙️ 설정 → 🔑 에 넣어요 (10분 · 한 번만) · 채팅만 쓰는 선생님 기기는 💬 채팅 카드 「선생님 채팅 권한」(30분 코드)</p>'
        +(pairCode && Date.now()<pairCode.until ? '<div style="font:900 34px/1.2 var(--font);letter-spacing:8px;text-align:center;margin:8px 0">'+esc(pairCode.code.slice(0,3)+" "+pairCode.code.slice(3))+'</div><p class="adSmall" style="text-align:center">'+Math.max(1,Math.ceil((pairCode.until-Date.now())/60000))+'분 안에 넣어요 · 아이들에게 보여 주지 마세요</p>' : '<button class="play adGo" data-ad="pairMake">🔢 관리 기기 연결 코드 만들기</button><p class="adSmall" style="text-align:center">새 관리 기기 연결 · 10분 · 한 번만</p>');
    if(L.length) h+='<p class="adSmall" style="margin-top:10px">연결된 선생님 기기 '+L.length+'대 — 모르는 기기가 있으면 「빼기」</p>'+rows;
    if(devL && !legacy) h+= devL.off ? '<p class="adSmall" style="margin-top:8px">🔒 옛 열쇠(비밀번호로 만든 것)는 꺼져 있어요 — 연결된 기기만 공지 · 보석 · 반 기록을 써요</p>'
        : '<details class="adOld"><summary>🔒 옛 열쇠(비밀번호로 만든 것)</summary><button class="mini" data-ad="legacyOff" style="width:100%;margin-top:8px">🔒 옛 열쇠 끄기 (모든 선생님 기기를 연결한 뒤에)</button></details>';   /* (v754 P7 · 4차) 접힌 줄 안 */
    return card('📱 선생님 기기 연결', h); }
  function keyPane(){ return connCard()+(srv && srv.v<0 ? '' : setupCard())+keyUp()+pairCard()+(ready() ? card('🔑 선생님 열쇠', keyBox()+'<button class="mini" data-ad="recheck" style="width:100%;margin-top:8px">🔄 다시 확인</button>') : '')+'<div class="adMsg" id="adMsg"></div>'; }
  function sendPane(){ return '<div class="full">'+(srv && srv.v<0 ? '' : setupCard())+'</div>'+sdSec("gem", '<div class="adCol sd2">'+send(true)+'</div>')+sdSec("note", '<div class="adCol">'+notice(true)+'</div>'); }
  function prizePane(){ const D=rep && rep.d ? canonRep(rep.d) : null; let tw=''; try{ tw=D ? townClassCard(D) : card('🏝 보석 · My Town (반 전체)', '<p class="adSmall">'+(ready() ? '시트에서 불러오는 중…' : '시트 연결이 되면 여기 나와요')+'</p>'); }catch(e){}
    return sdSec("boss", '<div class="adCol">'+raid("boss")+'</div>')+sdSec("town", '<div class="adCol">'+Prize.adminCard()+tw+'</div>'); }
  function chatPane(){ let h=''; try{ h=HyChatT.html(tk); }catch(e){ console.error(e); } return '<div class="full" id="adCh">'+h+'</div>'; }
  function setPane(){ if(!SUBS.some(x=>x[0]===sub)) sub="key";
    const cs=(()=>{ try{ return conn().st; }catch(e){ return ""; } })(), ap=apN(), bd={key:cs==="g" ? '<em class="sbOk">✓</em>' : cs==="r" ? '<em class="sbN">!</em>' : '', acct:ap ? '<em class="sbN">🔔'+ap+'</em>' : ''};   /* (v753 P1-F) 칩 표시 — 🔌 연결 ✓ · 🔐 계정 🔔n */
    const nav='<div class="adSub full">'+SUBS.map(([k,i,t])=>'<button class="'+(k===sub?'on':'')+'" data-ad="sub" data-s="'+k+'"><span>'+i+'</span>'+t+(bd[k]||'')+'</button>').join('')+'</div>';
    return nav+({notice, send, key:keyPane, dev, fix, move, acct:acctPane, rlv:()=>'<div class="adMsg full" id="adMsg"></div><div class="full">'+rlvCard()+'</div>', tag:()=>'<div class="adMsg full" id="adMsg"></div><div class="full">'+tagCard()+'</div>'}[sub])(); }   /* 🏆 · 🏷 알림 줄(👥 아이들 맨 위에 있던 것) */
  function acctPane(){ try{ return window.AcctAdm ? '<div class="full">'+AcctAdm.card(tk)+'</div>' : ''; }catch(e){ console.error(e); return ''; } }   /* (v753 P1-F) 🔐 계정 = 승인 카드 + 아이 계정 카드 (acct.js) */
  /* (v728) 📱 연결 점 하나 — 시트 서버 · 게임 서버 · 선생님 열쇠 (g 좋음 · y 확인 중 · r 문제) */
  function conn(){ const L=[], fm=(()=>{ try{ return FB.mode(); }catch(e){ return ""; } })();
    if(!Online.on()) L.push(["📊","시트 서버","r","온라인 기록이 꺼져 있어요"]);
    else if(!srv) L.push(["📊","시트 서버","y","확인 중…"]);
    else if(srv.v<0) L.push(["📊","시트 서버","r","연결 안 됨 · 인터넷 확인"+(srvLast() ? " (지난번 v"+srvLast()+")" : "")]);
    else if(!srv.v) L.push(["📊","시트 서버","r","Apps Script 새 버전이 필요해요"]);
    else L.push(["📊","시트 서버","g","v"+srv.v]);
    L.push(fm==="fb" ? ["🔥","게임 서버","g","연결됨"] : fm ? ["🔥","게임 서버","r","연결 안 됨 · 와이파이 확인"] : ["🔥","게임 서버","y","확인 중…"]);
    if(srv && srv.v>0){ const k=srv.key;
      L.push(!tk ? ["🔑","선생님 열쇠","r","이 기기에 없어요"] : k==="ok" ? (srv.legacy ? ["🔑","선생님 열쇠","y","옛 열쇠 · 6자리 코드로 연결해 주세요"] : ["🔑","선생님 열쇠","g","있음"])
        : k==="wait" ? ["🔑","선생님 열쇠","r","틀린 열쇠가 여러 번 와서 10분 잠깐 막힘"] : k==="badkey" ? ["🔑","선생님 열쇠","r","이 기기는 아직 연결 안 됨"] : k==="nokey" ? ["🔑","선생님 열쇠","r","서버에 열쇠가 없어요"] : ["🔑","선생님 열쇠","y","확인 중…"]); }
    const st=L.some(x=>x[2]==="r") ? "r" : L.some(x=>x[2]==="y") ? "y" : "g";
    return {st, L, t:{g:"연결 좋음", y:"확인 중", r:"연결 문제"}[st]}; }
  function connPaint(){ try{ warnStrip(); }catch(e){ console.error(e); } const b=$("adConn"); if(!b) return; if(!ok){ b.hidden=true; return; } const c=conn(); b.hidden=false; b.className="adConn "+c.st; b.querySelector("span").textContent=c.t; b.title=c.L.map(x=>x[1]+": "+x[3]).join(" · "); }
  /* (v754 P7 · 시안 P7-srvcard 4차) 🔌 서버 연결 — 줄마다 「아이콘 · 이름 · 상태 칩」 한 줄 · 잘 되면 초록 칩 · 아직 예전이면 노랑 칩과 노란 테 · 고치는 법은 그 줄을 누를 때만
     규칙(Firebase · /hy/rv/r753 시험 쓰기 200 = 새 규칙) · 시트 서버(Apps Script v34) · 1시간마다 시트 저장(chatSetup 트리거 · 마지막 시각) · 아이 출입증(FB_SECRET) · 올리는 순서 ①~⑤ */
  let rv=null, rvAt=0, cnOpen="";
  function rvProbe(force){ if(!force && rvAt && Date.now()-rvAt<300000) return; rvAt=Date.now(); try{ Promise.resolve(FB.set("/hy/rv/r753", Date.now())).then(r=>{ rv=r===false ? "old" : "ok"; try{ connCardPaint(); }catch(e){} }, ()=>{ rv="old"; try{ connCardPaint(); }catch(e){} }); }catch(e){ rv="old"; } }
  function connRows(){ const C=HyChatT, hm=t2=>t2 ? new Date(t2+9*3600e3).toISOString().slice(11,16) : "", v=srv && srv.v>0 ? srv.v : 0;
    if(tk && C.L===null && !C.busy && !C.err && v>=31){ C.tk=tk; setTimeout(()=>C.load(), 0); }
    const R=[
      ["rule","🛡","규칙","Firebase", rv==="ok" ? ["g","v753"] : rv==="old" ? ["y","예전"] : ["n","…"], "Firebase 콘솔 → Realtime Database → 규칙 → server/firebase-rules.json 붙여 넣기 → 게시 · 단계 A(옛 앱 같이) · 단계 B(firebase-rules-753b.json)는 2주 뒤"],
      ["gs","📊","시트 서버","Apps Script", v>=34 ? ["g","v"+v] : v ? ["y","v"+v] : ["n","…"], "Apps Script 편집기 → Code.gs 붙여 넣기 → 저장 → 배포 관리 → ✏️ → 버전 「새 버전」 → 배포 (배포 ID 그대로 · 「새 배포」 아님) → v34 이면 🪙 코인 · 🚪 모두 종료 · 🙋 게스트 · 💬 채팅 관리가 켜져요"],
      ["arc","⏰","1시간마다 시트 저장","", C.trig===true ? ["g", C.arcAt ? hm(C.arcAt) : "켜짐"] : C.trig===false ? ["y","꺼짐"] : ["n","…"], "편집기에서 chatSetup 을 한 번 실행해 권한을 허락하거나 💬 채팅 카드 「⏰ 1시간마다 켜기」"],
      ["tok","🔐","아이 출입증","", /FB_SECRET|Firebase 에 못 닿/.test(C.err||"") ? ["y","확인"] : C.L ? ["g","연결"] : ["n","…"], "Apps Script 스크립트 속성에 FB_SECRET 이 있어야 해요 (값은 아무에게도 보내지 마세요)"]];
    const st=[["규칙","콘솔 → 게시", rv==="ok"], ["Apps Script","새 버전", v>=34], ["트리거","chatSetup", C.trig===true], ["태그", GAME_VER, !!tagOk], ["main","게임 올리기", true]];
    return {R, st, n:st.filter(x=>x[2]).length}; }
  let tagOk=null, tagAt=0;
  function tagProbe(){ if(tagAt && Date.now()-tagAt<600000) return; tagAt=Date.now(); try{ fetch("https://cdn.jsdelivr.net/gh/Misfits980/HY-ENG@"+GAME_VER+"/sw.js", {method:"HEAD", cache:"no-store"}).then(r=>{ tagOk=r.ok; try{ connCardPaint(); }catch(e){} }, ()=>{}); }catch(e){} }
  function connCard(){ rvProbe(); tagProbe(); const c=conn(), X=connRows(), chip=s=>'<em class="cc '+s[0]+'">'+(s[0]==="g"?"✓ ":s[0]==="y"?"! ":"")+esc(s[1])+'</em>', bad=X.R.filter(r=>r[4][0]==="y").length+(X.n<5?1:0);
    const tm=new Date(Date.now()+9*3600e3).toISOString().slice(11,16);
    return '<section class="adCard noAcc adConnC adSrvC" id="adConnCard"><h3>🔌 서버 연결<small>'+tm+' 확인</small><button class="mini cnRe" data-ad="recheck" aria-label="다시 확인">🔄</button></h3>'
      +X.R.map(r=>'<div class="cnRow2'+(r[4][0]==="y"?" y":"")+(cnOpen===r[0]?" op":"")+'" data-ad="cnRow" data-k="'+r[0]+'" role="button"><span>'+r[1]+' '+r[2]+(r[3]?'<small> '+r[3]+'</small>':'')+'</span>'+chip(r[4])+'</div>'+(cnOpen===r[0] && r[4][0]!=="g" ? '<p class="cnHow">'+esc(r[5])+'</p>' : '')).join('')
      +'<div class="cnRow2'+(X.n<5?" y":"")+(cnOpen==="st"?" op":"")+'" data-ad="cnRow" data-k="st" role="button"><span>📋 올리는 순서</span>'+chip([X.n===5?"g":"y", X.n+"/5"])+'</div>'
      +(cnOpen==="st" ? '<ol class="cnSt">'+X.st.map((s,i)=>'<li class="'+(s[2]?"g":"")+'"><b>'+(s[2]?"✓":(i+1))+'</b>'+esc(s[0])+'<small>'+esc(s[1])+'</small></li>').join('')+'</ol>' : '')
      +c.L.filter(x=>x[2]==="r").map(x=>'<div class="cnRow r"><i></i><span>'+x[0]+' '+x[1]+'</span><b>'+esc(x[3])+'</b></div>').join('')
      +(c.st==="g" ? '' : srvLine())+'</section>'; }   /* (v753 P1-A) ⚙️ 🔌 연결 맨 위 · (v754 P7) 4차 서버 연결 카드 */
  function connCardPaint(){ const el=$("adConnCard"); if(!el) return; const w=document.createElement("div"); w.innerHTML=connCard(); el.replaceWith(w.firstElementChild); }
  /* ══ (v735) 📋 관리 화면 「내용」 다시 — 사용자: 「일단 관리자 모드 다시 만들고」 (시안 v2 · claude/hy-eng-plan-admin-content.md)
     아이 한 명 = 명단(반) + 시트 이번 주(weekly · week) + 오늘(/hy/day) + 숙제(/hy/hw) → 「챙길 까닭」 → 🏠 오늘 · 👥 아이들 표 · 아이 한 명 */
  const V2K="hyeng_admin_v2", V2S="hyeng_admin_v2s", KD7=["월","화","수","목","금","토","일"];
  function v2(){ let o=null; try{ o=JSON.parse(localStorage.getItem(V2K)); }catch(e){} const d=HyDay.key(); if(!o || typeof o!=="object" || o.d!==d) o={d}; o.ok=o.ok||{}; o.dn=o.dn||{}; return o; }   /* 이 기기 · 오늘만: 「오늘은 괜찮아요」(ok) · 문자 보낸 시각(dn) */
  function v2Put(o){ try{ localStorage.setItem(V2K, JSON.stringify(o)); }catch(e){} }
  function v2Pref(k, v){ let o={}; try{ o=JSON.parse(localStorage.getItem(V2S))||{}; }catch(e){} if(v===undefined) return o[k]; o[k]=v; try{ localStorage.setItem(V2S, JSON.stringify(o)); }catch(e){} }
  const nkey=n=>{ try{ return HyBoss.nkey(n); }catch(e){ return String(n||"").trim().toLowerCase(); } };
  const numv=v=>{ const x=parseFloat(String(v==null?"":v).replace(/,/g,"")); return isNaN(x) ? null : x; };
  const wdNow=()=>(new Date(Date.now()+HyBoss.KST).getUTCDay()+6)%7;   /* 0 = 월 */
  const came=m=>/✅|🔸|⭐/.test(String(m||""));
  const hwLeft=m=>!!(m.hw && m.hw.tot && m.hw.done!=null && m.hw.done<m.hw.tot);
  const ini=n=>esc(String(n||"?").replace(/^👤\s*/,"").slice(0,1));
  const hwOn=()=>(HyHW.L||[]).filter(c=>c && c.on && Date.now()<(c.due||0)+3*864e5);   /* 마감 3일 뒤엔 아이 화면에서도 사라짐 */
  function kModel(){ const T=HyBoss.teams(), K=HyBoss.kids(), D=rep && rep.d ? canonRep(rep.d) : null, dk=HyDay.key(), now=Date.now(), wd=wdNow(), V=v2();
    const TD={}, dl=HyDay.D[dk]; if(dl) HyDay.merge(dl).forEach(x=>{ TD[nkey(x.n)]=x; });
    const HW=hwOn();
    return Object.keys(K).filter(k=>K[k] && !HyBoss.padN(K[k].n)).map(k=>{ const x=K[k], n=x.n, W=D ? kidRow(n, D.weekly) : null, C=D ? kidRow(n, D.week) : null, td=TD[nkey(n)]||null;
      const did=!!(td && (td.la || (td.s|0) || (td.r|0) || (td.c|0))), la=td ? (+td.la||0) : 0;
      const days=W ? numv(W[1]) : null, acc=W ? numv(W[5]) : null, n30=W ? (numv(W[2])||0) : 0;
      const wk=C ? [1,2,3,4,5,6,7].map(i=>String(C[i]||"")) : null;
      let hw=null; HW.forEach(c=>{ if(c.kid ? c.kid!==k : (c.team && c.team!=="all" && c.team!==x.t)) return; let o={c, done:null, tot:null};
        if(HyHW._R[c.id]){ const r=HyHW.rows(c).find(r=>nkey(r.n)===nkey(n)); o={c, done:r?(r.done|0):0, tot:r?(r.tot|0):((c.gids?c.gids.length:(c.to-c.from+1))|0)}; }
        if(!hw || (o.done!=null && (hw.done==null || (o.tot-o.done)>(hw.tot-hw.done)))) hw=o; });
      const miss=W ? String(W[10]||"").split(/[,·]+/).map(s=>s.trim()).filter(Boolean) : [];
      const rq=rkKid(n, k);   /* (v753 P1-D) rk 줄(4주 · 지난주) · 지금 Stage · 지난주 정답률 */
      const R=[];   /* 챙길 까닭 (k = 갈래 · a = 바로 할 일) */
      if(!did){ let last=-1; if(wk) for(let i=wd-1;i>=0;i--){ if(came(wk[i])){ last=i; break; } }
        if(wd>=2 && (wk ? last<0 : days===0) && !(days>0)) R.push({k:"abs", t:"이번 주 아직 안 들어옴", a:"pm"});
        else if(last>=0 && wd-last>=3) R.push({k:"abs", t:(wd-last-1)+"일 안 들어옴 · 마지막 "+KD7[last], a:"pm"}); }
      if(!R.length && !did && days!=null && days>0 && wd>=2 && days<=Math.min(wd, 5)-2) R.push({k:"few", t:"이번 주 "+days+"일만 들어옴", a:"pm"});
      if(hwLeft({hw})){ const left=(hw.c.due||0)-now; if(left<36*36e5) R.push({k:"hw", t:"숙제 "+hw.done+"/"+hw.tot+" · "+(left<0 ? "마감 지남" : HyBoss.dayOf(hw.c.due)===dk ? "오늘 마감" : "내일 마감"), a:"hw"}); }
      if(acc!=null && acc<75 && n30>=3) R.push({k:"acc", t:"정답률 "+Math.round(acc)+"%", a:"kid"});
      return {k, n, t:x.t, tn:T[x.t] ? ((T[x.t].e||"")+" "+T[x.t].n).trim() : "반 없음", W, C, td, did, la, days, acc, n30, wk, hw, miss, R, fine:!!V.ok[k], dn:V.dn[k]||null, rw:rq.rw, st:rq.st, aL:rq.aL}; }); }
  const careLeft=M=>(M||kModel()).filter(m=>m.R.length && !m.fine && !m.dn).length;
  /* (v736) 📊 기록 v2 — 사용자: 「기록 카테고리가 안 변해 있어 · 스크롤이 옆에 생기고」 (시안 v2 ④)
     보기 넷(오늘 · 이번 주 · 단어·문법 · 시트 표) · 반 칩 · 이번 주 출석·공부 표(휴대폰 폭에 맞음 — 옆으로 안 밀림) · 반 평균 줄 · 반이 많이 틀린 단어 → 📌 숙제로
     예전 카드는 그대로 둠(각 보기 안 · 시트 표는 「자세히」 안) — 모두 화면에 있고 고른 보기만 보임 */
  const RV=[["today","오늘"],["week","이번 주"],["town","🏝 마을"],["word","단어·문법"],["sheet","시트 표"]];   /* (v787) 🏝 마을 = 아이마다 마을 놀이 기록 */
  const recV=()=>{ const v=v2Pref("rv"); return RV.some(x=>x[0]===v) ? v : "week"; };
  const recC=()=>{ const v=v2Pref("rc"), T=HyBoss.teams(); return v==="all" || T[v] ? v : (Object.keys(T)[0]||"all"); };
  /* (v753 P1-D) 📊 기록 · 이번 주 보기 — 시안 P1-2 (2차 + 3차 「지난주도 보기」)
     📈 반 4주 흐름(막대 = 들어온 날 평균 · 선 = 정답률 · 작은 글 = 반 전체 끝낸 판 수 · 지난주보다 ▲▼) · 출석 표(지금 Stage · 정답률 옆 지난주보다 ▲▼)
     · 출석 표 · 많이 틀린 단어 카드 머리 [‹ 지난주 | 이번 주 ›] — ‹ 를 누를 때마다 한 주씩 (4주 흐름과 같은 범위 · 3주 전까지) · 카드마다 따로 · 지난주를 보면 노란 꼬리표·테
     자료 = 시트 「주간 체크 · 주간 리포트」(이번 주 표 — 예전 그대로) + report.rk.wk (Code.gs rstat_ · 서버 v34: 4주 · 요일 · 그때 Stage · 그 주 틀린 단어)
     서버가 v33 이면(rk.wk 없음) rk.per[1](지난주)만: 4주 흐름 = 지난주 · 이번 주 2묶음 · ‹ 는 지난주에서 멈춤 · 지난주 틀린 단어 칸은 안 보임 · 「서버를 v34」 글은 띄우지 않음
     아이 ↔ rk 줄 = 명단 이름(nkey) ↔ 줄의 n(명단 탭 이름) · g(게임 이름) · 주는 월요일 시작 */
  let wkA=0, wkW=0, rkIx=null;   /* 보는 주: 0 = 이번 주 · 1 = 지난주 … (출석 표 wkA · 많이 틀린 단어 wkW) */
  function rkD(){ const K=rep && rep.d && rep.d.rk; return K && typeof K==="object" && !K.err ? K : null; }
  function wkHas(){ const K=rkD(); return !!(K && K.wk && Array.isArray(K.wk.rows) && Array.isArray(K.wk.ws) && K.wk.ws.length>1); }
  function wkMax(){ const K=rkD(); if(!K) return 0; if(wkHas()) return Math.min(3, K.wk.ws.length-1); return K.per && K.per[1] && Array.isArray(K.per[1].rows) ? 1 : 0; }
  function rkIdx(){ const K=rkD(); if(!K) return null; if(rkIx && rkIx.K===K) return rkIx;
    const by=rows=>{ const o={}; ["n","g"].forEach(f=>(Array.isArray(rows) ? rows : []).forEach(r=>{ const q=r && r[f] ? nkey(r[f]) : ""; if(q && !o[q]) o[q]=r; })); return o; };
    rkIx={K, w:wkHas() ? by(K.wk.rows) : null, p0:by(K.per && K.per[0] && K.per[0].rows), p1:by(K.per && K.per[1] && K.per[1].rows)}; return rkIx; }
  /* kModel 이 아이마다 붙임: rw = {w: rk.wk 줄 · p0 · p1: rk.per 이번 주·지난주 줄} · st = 지금 Stage (rk.wk st → /hy/now d (P1-C HyNowT) → 시트 「주간 체크」 끝낸 Stage) · aL = 지난주 정답률 */
  function rkKid(n, k){ const I=rkIdx(), q=nkey(n), w=I && I.w ? I.w[q]||null : null, p0=I ? I.p0[q]||null : null, p1=I ? I.p1[q]||null : null;
    let st=w && w.st ? String(w.st) : "";
    if(!st){ try{ const r=typeof HyNowT!=="undefined" && HyNowT && HyNowT.R ? HyNowT.R[k] : null; if(r && r.w==="s" && (!r.m || r.m==="d30") && (r.tot|0)>0 && /\s\d[\d-]*$/.test(String(r.d||""))) st=String(r.d); }catch(e){} }
    const aL=w && Array.isArray(w.q) && w.q[1]>0 ? +w.ok[1] : p1 && p1.q>0 ? +p1.ok : null;
    return {rw:{w, p0, p1}, st, aL}; }
  const bits5=v=>{ let n=0; for(let b=0;b<5;b++) if((v|0)&(1<<b)) n++; return n; };
  const wkMd=s=>{ const m=String(s||"").match(/^\d{4}-(\d{2})-(\d{2})/); return m ? (+m[1])+"/"+(+m[2]) : ""; };
  function wkRange(i){ const d=new Date(Date.now()+HyBoss.KST), dow=(d.getUTCDay()+6)%7, a=new Date(d.getTime()-(dow+7*i)*864e5), b=new Date(a.getTime()+6*864e5), f=x=>(x.getUTCMonth()+1)+"/"+x.getUTCDate(); return f(a)+" ~ "+f(b); }
  /* 한 아이의 i 주 전: {days(월~금) · dm(요일 · v33 은 null) · q · ok · r · st(그 주 끝 Stage) · ws(그 주 틀린 단어 · v33 은 null)} · 기록 없으면 null */
  function wkRow(m, i){ const R=m.rw||{}, w=R.w;
    if(wkHas()) return w && Array.isArray(w.dm) && (w.q[i]|0)>0 ? {days:bits5(w.dm[i]), dm:w.dm[i]|0, q:w.q[i]|0, ok:w.ok[i]|0, r:(w.r||[])[i]|0, st:(w.sw||[])[i]||"", ws:(w.w||[])[i]||[]} : null;
    const p=i===0 ? R.p0 : i===1 ? R.p1 : null; return p && p.q>0 ? {days:p.days|0, dm:null, q:p.q|0, ok:p.ok|0, r:p.r|0, st:"", ws:null} : null; }
  function wkAgg(M, i){ let dd=0, aS=0, aN=0, r=0; M.forEach(m=>{ const x=wkRow(m, i); if(!x) return; dd+=x.days; r+=x.r; aS+=x.ok; aN++; });
    return {d:M.length ? dd/M.length : null, a:aN ? Math.round(aS/aN) : null, r}; }
  function stCell(s){ s=String(s||"").replace(/\s+Stage\s+/i, " ").trim(); if(!s || s==="-") return "—"; const m=s.match(/^(.*\S)\s+(\d[\d-]*)$/);
    return m ? '<span class="stg"><small>'+esc(m[1])+'</small><b>'+esc(m[2])+'</b></span>' : esc(s); }
  const accArw=(a, b)=>{ if(a==null || b==null) return ''; const d=Math.round(a)-Math.round(b); return d>0 ? '<u class="up">▲'+d+'</u>' : d<0 ? '<u class="dn">▼'+(-d)+'</u>' : ''; };
  function wkSw(kind, cur, max){ if(max<1) return ''; const end=cur>=max;
    return '<div class="wkSw" role="group"><button type="button" class="'+(cur>0?'on':'')+(end?' end':'')+'" data-ad="wkSw" data-c="'+kind+'" data-o="'+Math.min(max, cur+1)+'"'+(end?' aria-disabled="true"':'')+'><i class="pv">‹</i> '+(cur>=2 ? cur+'주 전' : '지난주')+'</button>'
      +'<button type="button" class="'+(cur?'':'on')+'" data-ad="wkSw" data-c="'+kind+'" data-o="0"'+(cur?'':' aria-disabled="true"')+'>이번 주 <i class="nx'+(cur?'':' off')+'">›</i></button></div>'; }
  /* 📈 반 4주 흐름 — cur = 이번 주 {d 들어온 날 평균 · a 정답률 · r 판} (출석 표와 같은 수) */
  function wk4Html(C, M, cur){ const K=rkD(); if(!K || !M.length) return ''; const has=wkHas(), mx=wkMax(), L=has ? [3,2,1,0].filter(i=>i<=mx) : mx>=1 ? [1,0] : []; if(L.length<2) return '';
    const E=esc, wd=wdNow();
    const P=L.map(i=>{ if(i===0) return {i, d:cur.d, a:cur.a, r:cur.r|0, lb:'이번 주', sub:(cur.r|0)+'판 · '+KD7[wd]+'까지'};
      const g=wkAgg(M, i), mon=has ? K.wk.ws[i] : (K.per[1]||{}).from; return {i, d:g.d, a:g.a, r:g.r, lb:(wkMd(mon)||i+'주 전')+(wkMd(mon)?'주':''), sub:(g.r|0)+'판'}; });
    const N=P.length, xs=j=>Math.round((j+0.5)/N*1000)/10, As=P.filter(p=>p.a!=null).map(p=>p.a); let lo=As.length ? Math.min.apply(null, As) : 0, hi=As.length ? Math.max.apply(null, As) : 1;
    if(hi-lo<6){ const c=(hi+lo)/2; lo=c-3; hi=c+3; } const y=a=>Math.round((44-(a-lo)/(hi-lo)*22)*10)/10;
    const pts=P.map((p,j)=>p.a==null ? null : xs(j)+','+y(p.a)).filter(Boolean);
    const svg=pts.length>1 ? '<svg class="w4Ln" preserveAspectRatio="none" viewBox="0 0 100 54" aria-hidden="true"><polyline points="'+pts.join(' ')+'" fill="none" stroke="#ffd166" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/></svg>' : '';
    const dots=P.map((p,j)=>p.a==null ? '' : '<span class="w4Dt" style="left:'+xs(j)+'%;top:'+y(p.a)+'px"><i></i><span>'+p.a+'%</span></span>').join('');
    const cols=P.map(p=>{ const v=p.d==null ? null : Math.round(p.d*10)/10, h=v==null ? 0 : Math.max(v>0 ? 6 : 2, Math.min(100, v/5*100)), lb='<b>'+(v==null ? '—' : v.toFixed(1))+'</b>';
      return '<div class="w4C'+(p.i===0?' now':'')+'"><div class="w4Bx">'+(h<24 ? lb.replace('<b>','<b class="out">') : '')+'<div class="w4Br" style="height:'+h+'%">'+(h<24 ? '' : lb)+'</div></div><small>'+E(p.lb)+'</small><em>'+E(p.sub)+'</em></div>'; }).join('');
    const a0=P[N-1].a, a1=P[N-2].a, dA=a0!=null && a1!=null ? Math.round(a0)-Math.round(a1) : null, d0=P[N-1].d;
    const sum='<div class="w4Sum"><div><small>지난주보다 정답률</small><b class="'+(dA>0?'up':dA<0?'dn':'eq')+'">'+(dA==null ? '—' : dA>0 ? '▲'+dA : dA<0 ? '▼'+(-dA) : '그대로')+'</b></div>'
      +'<div class="dy"><small>들어온 날 ('+KD7[wd]+'까지)</small><b>'+(d0==null ? '—' : (Math.round(d0*10)/10).toFixed(1)+'일')+'</b></div></div>';
    return '<section class="adCard full a2Rc4"><div class="a2RcH"><h3>📈 반 '+N+'주 흐름 · '+E(C==="all"?"전체":clsName(C))+'</h3><small>막대 = 들어온 날(평균) · 선 = 정답률</small></div>'
      +'<div class="w4"><div class="w4Ch">'+svg+cols+dots+'</div>'+sum+'</div>'
      +'<div class="w4Lg"><span><i></i>들어온 날 평균 (5일 중)</span><span><i class="l"></i>정답률</span><span>작은 글 = 반 전체 판 수</span></div></section>'; }
  /* 📌 이 단어로 숙제 — P1-F 단어 숙제 한 장(시안 P1-4a)을 엶 (단어 = el.dataset.w 쉼표 · 반 = el.dataset.c · 주 = el.dataset.o · data-m 없음 = 📕 단어 탭) */
  function wkHwGo(el){ whAct("whOpen", el); }
  /* (v787) 🏝 마을 — 사용자(01-01): 「마이타운에 다른게임들도 업데이트된거랑 관리자모드랑 다 이번에 한번다시해줘」
     아이 기기가 올린 한 줄(/hy/day/tn/<아이> · proto/town-rep.js) = 낚시 도감 · 광산 · 하늘 타워 · OX · 오락실 기록 + 오늘 마을에 있던 시간(하루 기록 tl 의 m)
     맨 위 = 오늘 온 아이 · 모두 몇 분 · 많이 한 놀이 → 🏆 칭찬할 기록(놀이마다 1등) → 아이 카드 (누르면 아이 한 명) */
  let TN=null, tnAt=0, tnBusy=false, tnErr=0, tnSort="last";
  const TN_G={f:["🎣","낚시 도감","종"], w:["🗼","하늘 타워","층"], m:["⛏","광산","개"], x:["⭕","OX 마당","연속"], arena:["💦","물총 아레나","승"], grid:["🟦","발판 게임","판"], bowl:["🎳","볼링","점"], dart:["🎯","다트","점"], draw:["🎨","그림 맞히기","점"], card:["🃏","컬러팡","승"], fruit:["🍉","과일 합치기","점"], c4:["🔴","4줄 팡","승"]}, TN_K=Object.keys(TN_G);
  function tnLoad(force){ if(tnBusy || (!force && Date.now()-tnAt<60000)) return; tnBusy=true; Promise.all([FB.get("/hy/day/tn", true), HyDay.load(HyDay.key())]).then(([v])=>{ TN=v && typeof v==="object" ? v : {}; tnErr=0; }, ()=>{ tnErr=1; }).then(()=>{ tnBusy=false; tnAt=Date.now(); tnPaint(); }); }
  const tnN=(v,i)=>Array.isArray(v) ? (+v[i]||0) : 0;
  /* 놀이 하나의 숫자 (없으면 0) */
  const tnV=(o,k)=>!o ? 0 : k==="w" ? +o.w||0 : k==="x" ? +o.x||0 : k==="f" ? tnN(o.f,0) : k==="m" ? tnN(o.m,1) : tnN((o.g||{})[k],1);
  const tnP=(o,k)=>!o ? 0 : k==="f" ? tnN(o.f,1) : k==="m" ? tnN(o.m,1) : tnN((o.g||{})[k],0);   /* 얼마나 많이 */
  function tnOf(m){ if(!TN) return null; if(TN[m.k]) return TN[m.k]; const q=nkey(m.n); let b=null; Object.keys(TN).forEach(k=>{ const x=TN[k]; if(x && x.n && nkey(x.n)===q && (!b || (x.at||0)>(b.at||0))) b=x; }); return b; }
  const tnMin=m=>{ try{ return m.td ? Math.round(HyDay.spans(m.td).filter(s=>s.k==="m" && !s.old).reduce((a,s)=>a+(s.b-s.a),0)/60000) : 0; }catch(e){ return 0; } };
  const tnDay=t=>{ if(!t) return ""; const d=HyBoss.dayOf(t), a=HyDay.key(); if(d===a) return "오늘 "+HyDay.hm(t); const n=Math.round((Date.parse(a)-Date.parse(d))/864e5); return n===1 ? "어제" : n<30 ? n+"일 전" : (+d.slice(5,7))+"/"+(+d.slice(8,10)); };
  const tnNo=v=>v>=10000 ? (v/10000).toFixed(1).replace(/\.0$/,"")+"만" : String(v).replace(/\B(?=(\d{3})+$)/g,",");
  function tnTiles(o, all){ const L=TN_K.filter(k=>tnV(o,k)>0 || tnP(o,k)>0); if(!L.length) return ''; return '<div class="tnG">'+L.slice(0, all?99:L.length>6?5:6).map(k=>{ const g=TN_G[k], v=tnV(o,k), ex=k==="f" && tnN(o.f,2) ? '⭐'+tnN(o.f,2) : k==="m" ? tnN(o.m,0)+'/6종' : tnP(o,k) ? tnP(o,k)+'판' : ''; return '<span class="tnT"><i>'+g[0]+'</i><b>'+tnNo(v)+'<u>'+g[2]+'</u></b><small>'+g[1]+(all && ex ? ' · '+ex : '')+'</small></span>'; }).join('')+(!all && L.length>6 ? '<span class="tnT mo"><b>+'+(L.length-5)+'</b><small>더</small></span>' : '')+'</div>'; }
  function townPane(){ tnLoad(); const T=HyBoss.teams(), C=recC(), E=esc, J=mcJunk(), M=kModel().filter(m=>!J[m.k] && (C==="all" || m.t===C)).map(m=>({m, o:tnOf(m), min:tnMin(m)}));
    const chips='<div class="a2Chips a2RcC">'+Object.keys(T).map(t=>'<button class="mini'+(C===t?' on':'')+'" type="button" data-ad="v2Rc" data-c="'+E(t)+'">'+E(((T[t].e||"")+" "+T[t].n).trim())+'</button>').join('')+'<button class="mini'+(C==="all"?' on':'')+'" type="button" data-ad="v2Rc" data-c="all">전체</button><button class="mini tnRe" type="button" data-ad="tnRe" aria-label="새로 불러오기">'+(tnBusy?'⏳':'↻ 새로')+'</button></div>';
    if(!M.length) return chips+'<section class="adCard full"><p class="adSmall">이 반에 아이가 없어요</p></section>';
    const came=M.filter(x=>x.min>0), mins=came.reduce((a,x)=>a+x.min,0), pop=TN_K.filter(k=>k!=="w" && k!=="x").map(k=>[k, M.reduce((a,x)=>a+(tnP(x.o,k)>0?1:0),0)]).sort((a,b)=>b[1]-a[1])[0], has=M.filter(x=>x.o).length;
    let h=chips+'<div class="full a2Stats tnS"><div class="a2S"><small>오늘 온 아이</small><b>'+came.length+'<i>/'+M.length+'</i></b></div><div class="a2S"><small>모두 논 시간</small><b>'+mins+'<i>분</i></b></div><div class="a2S"><small>많이 하는 놀이</small><b class="tnPop">'+(pop && pop[1] ? TN_G[pop[0]][0]+' <i>'+TN_G[pop[0]][1]+'</i>' : '—')+'</b></div></div>';
    if(!TN) return h+'<section class="adCard full"><p class="adSmall">'+(tnErr ? '⚠ 못 불러왔어요 — 인터넷을 확인하고 「새로」를 눌러요' : '⏳ 마을 기록을 불러오는 중…')+'</p></section>';
    if(!has) return h+'<section class="adCard full tnE"><b>🏝 아직 마을 기록이 없어요</b><p class="adSmall">아이들이 새 버전(v787)으로 마을에 들어와 놀면 여기에 낚시 도감 · 타워 층 · 광산 · 오락실 기록이 저절로 쌓여요. 선생님이 할 일은 없어요.</p></section>';
    /* 🏆 칭찬할 기록 */
    const top=TN_K.map(k=>{ const L=M.filter(x=>tnV(x.o,k)>0).sort((a,b)=>tnV(b.o,k)-tnV(a.o,k)); return L.length ? [k, L[0]] : null; }).filter(Boolean);
    h+='<section class="adCard noAcc full tnTop"><h3>🏆 칭찬할 기록 <small>놀이마다 1등 · 누르면 그 아이</small></h3><div class="tnTs">'+top.map(([k,x])=>'<button type="button" class="tnTc" data-ad="v2Kid" data-k="'+E(x.m.k)+'"><i>'+TN_G[k][0]+'</i><span><small>'+TN_G[k][1]+'</small><b>'+E(x.m.n)+'</b></span><em>'+tnNo(tnV(x.o,k))+'<u>'+TN_G[k][2]+'</u></em></button>').join('')+'</div></section>';
    const so={last:(a,b)=>Math.max((b.o&&b.o.at)||0, b.min?Date.now():0)-Math.max((a.o&&a.o.at)||0, a.min?Date.now():0) || b.min-a.min, min:(a,b)=>b.min-a.min, name:(a,b)=>String(a.m.n).localeCompare(b.m.n)}; M.sort((a,b)=>(!!b.o-!!a.o) || (so[tnSort]||so.last)(a,b) || String(a.m.n).localeCompare(b.m.n));
    h+='<section class="adCard noAcc full tnAll"><h3>👦 아이마다 <small>'+M.length+'명</small><span class="tnSo">'+[["last","최근"],["min","오늘 오래"],["name","이름"]].map(([k,n])=>'<button type="button" class="'+(tnSort===k?'on':'')+'" data-ad="tnSo" data-s="'+k+'">'+n+'</button>').join('')+'</span></h3><div class="tnK">'
      +M.map(x=>'<button type="button" class="tnC'+(x.o?'':' no')+'" data-ad="v2Kid" data-k="'+E(x.m.k)+'"><span class="tnH"><i class="a2Av">'+ini(x.m.n)+'</i><span><b>'+E(x.m.n)+'</b><small>'+E(x.m.tn)+'</small></span><em class="'+(x.min?'y':'')+'">'+(x.min ? '오늘 '+x.min+'분' : x.o && x.o.at ? tnDay(x.o.at) : '아직 안 옴')+'</em></span>'+(x.o ? tnTiles(x.o) : '')+'</button>').join('')+'</div></section>';
    return h; }
  function tnPaint(){ if(!ok) return; const W=document.querySelector('#adBody .a2RcV[data-rv="town"]'); if(W && tab==="rec"){ try{ const h=townPane(); if(W._h!==h){ W._h=h; W.innerHTML=h; } }catch(e){ console.error(e); } } try{ kidSheet(); }catch(e){} }
  function recWeek(){ const T=HyBoss.teams(), C=recC(), wd=wdNow(), E=esc, Mall=kModel(), M=Mall.filter(m=>C==="all" || m.t===C);
    const chips='<div class="a2Chips a2RcC">'+Object.keys(T).map(t=>'<button class="mini'+(C===t?' on':'')+'" data-ad="v2Rc" data-c="'+E(t)+'">'+E(((T[t].e||"")+" "+T[t].n).trim())+'</button>').join('')+'<button class="mini'+(C==="all"?' on':'')+'" data-ad="v2Rc" data-c="all">전체</button></div>';
    if(!rep || !rep.d) return chips+'<section class="adCard full a2RcW"><h3>📅 이번 주 출석 · 공부</h3><p class="adSmall">'+(ready() ? '시트에서 불러오는 중…' : '시트 연결이 되면 여기 나와요 (⚙️ 설정 → 연결)')+'</p></section>';
    const mk=(m,i)=>{ if(i===wd) return m.did ? '<i class="ok">✓</i>' : '<i class="td">◌</i>'; if(i>wd) return '<i class="no">·</i>'; if(!m.wk) return '<i class="no" title="시트 주간 체크에서 이 아이 줄을 못 찾았어요">?</i>'; const v=m.wk[i]; return came(v) ? '<i class="ok">✓</i>' : '<i class="x">✕</i>'; };   /* (v753 핫픽스) 시트 줄을 못 찾은 아이는 ✕(빠짐) 대신 ? */
    const D5=["월","화","수","목","금"], acc=M.filter(m=>m.acc!=null), avgA=acc.length ? Math.round(acc.reduce((a,m)=>a+m.acc,0)/acc.length) : null, dd=M.filter(m=>m.days!=null), avgD=dd.length ? (dd.reduce((a,m)=>a+m.days,0)/dd.length) : null;
    const mx=wkMax(), oA=Math.min(wkA, mx), oW=wkHas() ? Math.min(wkW, mx) : 0, g0=wkAgg(M, 0), g1=wkAgg(M, 1), cN=E(C==="all"?"전체":clsName(C));
    const stg=m=>stCell(m.st || (m.C ? String(m.C[10]||"").trim() : ""));
    let h=chips;
    try{ h+=wk4Html(C, M, {d:avgD!=null ? avgD : g0.d, a:avgA!=null ? avgA : g0.a, r:g0.r}); }catch(e){ console.error(e); }
    /* 📅 출석 · 공부 */
    let tbl='', foot='';
    if(!oA){
      const rows=M.slice().sort((a,b)=>(b.R.length?1:0)-(a.R.length?1:0) || String(a.n).localeCompare(String(b.n),"ko")).map(m=>'<div class="a2RwR'+(m.R.length?' care':'')+'" data-ad="v2Kid" data-k="'+E(m.k)+'"><b>'+E(m.n)+'</b>'+D5.map((d,i)=>'<span>'+mk(m,i)+'</span>').join('')+'<span class="st">'+stg(m)+'</span><span class="ac">'+(m.acc==null?'—':Math.round(m.acc)+'%'+accArw(m.acc, m.aL))+'</span></div>').join('');
      const head='<div class="a2RwR hd"><b>아이</b>'+D5.map((d,i)=>'<span>'+d+(i===wd?'<small>오늘</small>':'')+'</span>').join('')+'<span class="st">지금<br>Stage</span><span class="ac">정답률</span></div>';
      const avg='<div class="a2RwR avg"><b>반 평균</b><span class="dd">'+(avgD==null?'—':avgD.toFixed(1)+'일')+'</span><span class="st"></span><span class="ac">'+(avgA==null?'—':avgA+'%'+accArw(avgA, g1.a))+'</span></div>';
      tbl=head+rows+avg; foot='✓ 들어옴 · ✕ 빠짐 · ◌ 오늘 아직'+(M.some(m=>!m.wk) ? ' · ? 시트에서 줄을 못 찾음('+M.filter(m=>!m.wk).length+'명 · 줄을 눌러 확인)' : '')+(mx ? ' · ▲▼ = 지난주보다 정답률' : '')+' · 줄을 누르면 그 아이 · 붉은 줄 = 🏠 오늘 챙길 아이';
    } else {
      const g=wkAgg(M, oA), pd=!wkHas();
      const rows=M.slice().sort((a,b)=>String(a.n).localeCompare(String(b.n),"ko")).map(m=>{ const x=wkRow(m, oA);
        const mid=pd ? '<span class="dd">'+(x ? x.days+'일' : '0일')+'</span>' : D5.map((d,i)=>'<span>'+(x && (x.dm>>i)&1 ? '<i class="ok">✓</i>' : '<i class="x">✕</i>')+'</span>').join('');
        return '<div class="a2RwR'+(pd?' pd':'')+'" data-ad="v2Kid" data-k="'+E(m.k)+'"><b>'+E(m.n)+'</b>'+mid+'<span class="st">'+(x && x.st ? stCell(x.st) : '—')+'</span><span class="ac">'+(x ? x.ok+'%' : '—')+'</span></div>'; }).join('');
      const head='<div class="a2RwR hd'+(pd?' pd':'')+'"><b>아이</b>'+(pd ? '<span class="dd">들어온 날</span>' : D5.map(d=>'<span>'+d+'</span>').join(''))+'<span class="st">그때<br>Stage</span><span class="ac">정답률</span></div>';
      const avg='<div class="a2RwR avg"><b>반 평균</b><span class="dd">'+(g.d==null?'—':g.d.toFixed(1)+'일')+'</span><span class="st"></span><span class="ac">'+(g.a==null?'—':g.a+'%')+'</span></div>';
      tbl=head+rows+avg; foot='<span class="wkPast">'+(oA>=2 ? oA+'주 전' : '지난주')+'</span> 다 끝난 주 · '+(pd ? '들어온 날 = 그 주에 공부한 날 수' : '✓ 들어옴 · ✕ 빠짐 · Stage = 그 주 끝')+(oA<mx ? ' · ‹ 를 또 누르면 그 전 주 ('+(mx+1)+'주까지)' : '');
    }
    /* (v754 · 2-7 데일리30 ②) 기준 시각 — 시트 「주간 리포트」를 언제 읽었는지 · 못 읽었으면 그대로 보여 주는 것 · 시트 줄을 못 찾은 아이(? 칸) */
    const rAt=+(rep && rep.at)||0, hmL=t2=>{ const d=new Date(t2); return (d.getMonth()+1)+"/"+d.getDate()+" "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }, miss=M.filter(m=>!m.wk).length;
    const base='<p class="a2RcBase'+(repErr||miss?' warn':'')+'">📄 시트 「주간 리포트」 · <b>'+(rAt ? hmL(rAt) : '—')+' 기준</b>'+(repErr==="net" ? ' · ⚠️ 방금 못 읽어서 이 시각 것을 보여 줘요' : repErr==="old" ? ' · ⚠️ 시트 서버가 예전 판이에요' : '')+(miss ? ' · <span title="시트 주간 체크에서 이 아이 줄을 못 찾았어요 (이름·반이 다르거나 새 아이)">? '+miss+'명 = 시트에서 줄을 못 찾음</span>' : '')+(repBusy ? ' · 읽는 중…' : '')+'</p>';
    h+='<section class="adCard full a2RcW'+(oA?' last':'')+'"><div class="a2RcH"><div class="wkT"><h3>📅 출석 · 공부</h3><small>'+(oA ? wkRange(oA) : wkRange(0))+'</small></div>'+wkSw("a", oA, mx)+'</div>'+base
      +(M.length ? '<div class="a2RwT">'+tbl+'</div><p class="adSmall">'+foot+'</p>' : '<p class="adSmall">이 반에 아이가 없어요</p>')+'</section>';
    /* 📕 많이 틀린 단어 (이번 주 = 시트 「주간 리포트」 자주 틀린 단어 · 지난주 … = rk.wk 그 주 틀린 단어) — 아이 수 많은 순 8개 */
    const W={}; M.forEach(m=>{ const L=oW ? ((wkRow(m, oW)||{}).ws||[]) : (m.miss||[]); const seen={}; L.forEach(w=>{ const k=String(w).trim().toLowerCase(); if(!k || seen[k]) return; seen[k]=1; (W[k]=W[k]||{w:oW ? k : String(w).trim(), n:0}).n++; }); });
    const top=Object.values(W).sort((a,b)=>b.n-a.n || a.w.localeCompare(b.w)).slice(0,8), ws=E(top.map(x=>x.w).join(","));
    h+='<section class="adCard full a2RcM'+(oW?' last':'')+'"><div class="a2RcH"><div class="wkT"><h3>📕 많이 틀린 단어</h3><small>'+cN+' · '+(oW ? wkRange(oW) : '이번 주')+'</small></div>'+wkSw("w", oW, wkHas() ? mx : 0)+'</div>'
      +(top.length ? '<div class="a2RcML">'+top.map(x=>'<span><b>'+E(x.w)+'</b><small>'+x.n+'명</small></span>').join('')+'</div>'
        +'<div class="a2WdB"><button type="button" class="y" data-ad="wkHw" data-c="'+E(C)+'" data-o="'+oW+'" data-w="'+ws+'">📌 이 단어로 숙제</button><button type="button" data-ad="weakBt" data-w="'+ws+'">🏫 이 단어로 배틀</button></div><div class="a2WdS"><button class="mini" data-ad="weakRd" data-w="'+ws+'">⚔️ 레이드 방패로</button></div>'
        : '<p class="adSmall">'+(oW ? '이 주에 자주 틀린 단어가 없어요' : '이번 주 자주 틀린 단어가 아직 없어요')+'</p>')+'</section>';
    return h; }
  function recPane(){ const V=recV(), sec=(k, html)=>'<div class="full a2RcV" data-rv="'+k+'"'+(V===k?'':' hidden')+'>'+html+'</div>';
    const tryS=f=>{ try{ return f(); }catch(e){ console.error(e); return ''; } };
    return ''
      +sec("today", tryS(()=>'<div class="full">'+HyDay.card()+'</div>')+tryS(()=>'<div class="full adTimeW">'+HyDay.timeCard()+'</div>'))
      +sec("week", tryS(recWeek))
      +sec("town", tryS(townPane))
      +sec("word", checkCard()||'<section class="adCard full"><h3>📌 확인 필요</h3><p class="adSmall">✅ 지금은 확인할 것이 없어요</p></section>')
      +sec("sheet", '<div class="full adSecH">📊 반 전체 기록 <small>시트에서 · 이번 주 · 표는 옆으로 밀어 봐요</small><a class="mini adShA" href="'+esc(($("adSheetBtn")||{}).href||"#")+'" target="_blank" rel="noopener">구글 시트 열기 ↗</a></div>'+klass()); }
  /* (v757) 화면 맨 위 보기 줄 — 👥 아이들(명단 · 기록 4) · 📢 보내기(4) */
  function segBar(){ const S=(L)=>'<div class="full a2RcTop"><div class="a2Seg" role="tablist">'+L.map(([on,at,n])=>'<button type="button" role="tab" aria-selected="'+!!on+'" class="'+(on?'on':'')+'" '+at+'>'+n+'</button>').join('')+'</div></div>';
    if(tab==="class" || tab==="rec"){ const V=recV(); return S([[tab==="class",'data-ad="segGo" data-t="class"','👥 명단']].concat(RV.map(([k,n])=>[tab==="rec" && V===k,'data-ad="segGo" data-t="rec" data-v="'+k+'"',n]))); }
    if(tab==="send" || tab==="prize"){ const s=sdV(); return S(SD.map(([k,tb,n])=>[tab===tb && s===k,'data-ad="segGo" data-t="'+tb+'" data-v="'+k+'"',n])); }
    return ''; }
  const SD=[["gem","send","💎 보석"],["note","send","📢 공지"],["boss","prize","👹 주간 보스"],["town","prize","🎁 상품"]];
  function sdV(){ const v=v2Pref("sd"), L=SD.filter(x=>x[1]===tab); return L.some(x=>x[0]===v) ? v : (L[0]||["gem"])[0]; }
  /* 어디서 왔는지로 📢 보내기 칸 고르기 — 공지 = 📢 · 주간 보스 켜기 = 👹 · 줄 상품 = 🎁 · 그 밖 = 💎 */
  function sdFor(raw, s){ if(tab==="work"){ if(raw==="exam" || s==="exam") v2Pref("wk", "ex"); return; } if(tab!=="send" && tab!=="prize") return; const k=raw==="notice"||s==="notice" ? "note" : SD.some(x=>x[0]===raw) ? raw : tab==="send" ? "gem" : "boss"; v2Pref("sd", k); }
  const sdSec=(k, h)=>'<div class="full a2Sd" data-sd="'+k+'"'+(sdV()===k?'':' hidden')+'>'+h+'</div>';
  /* (v757) 📝 숙제 — 맨 위 = 지금 나간 숙제·열린 시험 · 밑 = 무엇을 할지 고르면 그 칸 하나만 (전에는 다섯 가지가 한 줄로 길게) */
  const WK=[["hw","📌","단어 숙제"],["gm","📒","문법 숙제"],["ex","📝","시험"],["pp","🖨","종이 뽑기"],["old","📚","지난 시험"]];
  const wkV=()=>{ const v=v2Pref("wk"); return WK.some(x=>x[0]===v) ? v : "hw"; };
  function wkSet(v){ v2Pref("wk", v); document.querySelectorAll("#adBody .a2WkP button").forEach(b=>{ const on=b.dataset.v===v; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); }); document.querySelectorAll("#adBody [data-wk]").forEach(x=>{ x.hidden=x.dataset.wk!==v; }); }
  function workPane(){ const V=wkV(), D=h=>{ const d=document.createElement("div"); d.innerHTML=h; return d; }, H=D(HyHW.pane()), X=D(HyExam.pane()), out=L=>L.map(e=>e.outerHTML).join(''), M=X.querySelector("#adMsg"), hk=[...H.children], xk=[...X.children].filter(e=>e!==M);
    const cur=hk.filter(e=>/\bhwCur\b|\bdyWarn\b/.test(e.className)).concat(xk.filter(e=>/\bexCur\b/.test(e.className))), isG=e=>!!e.querySelector("#adGwUnits, #adGwTeam, #adGwKid, [data-ad=hwGOpen]"), isO=e=>!!e.querySelector("#adExHist"), rest=hk.concat(xk).filter(e=>cur.indexOf(e)<0);
    const G={gm:rest.filter(isG), old:rest.filter(isO), ex:rest.filter(e=>!!e.querySelector("#adExSet"))}; G.hw=rest.filter(e=>G.gm.indexOf(e)<0 && G.old.indexOf(e)<0 && G.ex.indexOf(e)<0);
    const pp='<section class="adCard noAcc adPpC"><h3>🖨 종이로 뽑기<small>A4 · 인쇄 · PDF · A형/B형 · 답안지</small></h3><div class="adPpG"><button type="button" data-ad="paper"><i>📝</i>단어 시험지</button><button type="button" data-ad="paper" data-m="lf"><i>💬</i>생활영어</button><button type="button" data-ad="paper" data-m="gm"><i>📒</i>문법</button><button type="button" data-ad="paperKj"><i>✏️</i>따라쓰기</button></div></section>';
    const W=(k, h)=>'<div class="a2WkS" data-wk="'+k+'"'+(V===k?'':' hidden')+'>'+h+'</div>';
    return (M ? M.outerHTML : '')+'<div class="adCol a2WkNow"><h2 class="adColH">지금 나간 것</h2>'+(cur.length ? out(cur) : '<section class="adCard noAcc a2WkE"><b>🌿</b><span>나간 숙제도 열린 시험도 없어요</span></section>')+'</div>'
      +'<div class="adCol a2WkDo"><h2 class="adColH">새로 하기</h2><div class="a2WkP">'+WK.map(([k,i,n])=>'<button type="button" class="'+(V===k?'on':'')+'" aria-pressed="'+(V===k)+'" data-ad="wkPick" data-v="'+k+'"><i>'+i+'</i>'+n+'</button>').join('')+'</div>'
      +W("hw", out(G.hw))+W("gm", out(G.gm) || '<p class="adSmall">문법 자료를 불러오는 중…</p>')+W("ex", out(G.ex))+W("pp", pp)+W("old", out(G.old))+'</div>'; }
  /* 🏠 오늘 — 지금 하는 중 · 숫자 셋 · 🚨 챙길 아이(까닭 + 바로 할 일 · 「오늘은 괜찮아요」 · 하면 흐리게 밑으로) · 🗒 할 일 · 📊 반별 오늘 · ⚔️ 수업 시작 */
  let careAll=false;   /* (v788) 챙길 아이가 많으면 몇 명만 먼저 — 누르면 다 */
  function todayPane(){ const M=kModel(), E=esc, T=HyBoss.teams(), now=Date.now(), D=rep && rep.d ? canonRep(rep.d) : null, ph=PH(), dk=HyDay.key();
    const dayL=HyDay.D[dk] ? HyDay.merge(HyDay.D[dk]).filter(x=>!HyBoss.padN(x.n)) : null;
    const tot=M.length, did=M.filter(m=>m.did).length, live=(M.length ? M.filter(m=>m.la) : (dayL||[])).filter(m=>now-(m.la||0)<10*60e3).sort((a,b)=>b.la-a.la);
    const H=hwOn(), c0=H[0]; let hf=0, ht=0, hk=false; if(c0 && HyHW._R[c0.id]){ hk=true; const R=HyHW.rows(c0); ht=R.length; hf=R.filter(r=>r.tot>0 && r.done>=r.tot).length; }
    const hwNm=c0 ? (c0.kid ? "한 명" : c0.team && T[c0.team] ? HyBoss.tName(c0.team).trim() : "모두") : "";
    const care=M.filter(m=>m.R.length), shown=care.filter(m=>!m.fine), left=shown.filter(m=>!m.dn), dn=shown.filter(m=>m.dn), hid=care.filter(m=>m.fine);
    const ord=m=>m.R.some(r=>r.k==="abs")?0:m.R.some(r=>r.k==="hw")?1:m.R.some(r=>r.k==="few")?2:3;
    left.sort((a,b)=>ord(a)-ord(b)||String(a.n).localeCompare(b.n)); dn.sort((a,b)=>(a.dn.t||0)-(b.dn.t||0));
    const S=(lb,big,sm,sub,cl,act)=>'<button class="a2S'+(cl?' '+cl:'')+'" type="button" '+act+'><small>'+lb+'</small><b>'+big+(sm?'<i>'+sm+'</i>':'')+'</b>'+(sub?'<em>'+sub+'</em>':'')+'</button>';
    let h='<div class="adMsg full" id="adMsg"></div>'+apprW("today");   /* ↩️ 되돌리기 (할 일 🧹 빼기) · (v753 P1-F) 🔐 새 기기 승인 카드 */
    h+='<div class="full" id="tdSos">'+HyNowT.tdHtml()+'</div>';
    h+='<div class="full a2Stats">'+S('오늘 한 아이', tot ? String(did) : dayL ? String(dayL.length) : '…', tot ? '/'+tot : dayL ? '명' : '', '', '', 'data-ad="v2Flt" data-f="today"')
      +S(c0 ? '숙제 끝 · '+E(hwNm) : '숙제', c0 ? (hk ? String(hf) : '…') : '—', c0 && hk ? '/'+ht : '', c0 ? (H.length>1 ? '숙제 '+H.length+'개' : '') : '나간 숙제 없음', '', 'data-ad="tab" data-t="work"')
      +S('챙길 아이', String(left.length), left.length ? '명 남음' : '', dn.length ? dn.length+'명 했어요' : '', left.length ? 'hot' : '', 'data-ad="tdSec" data-sec="a2Care"')+'</div>';
    const row=(m,isDn)=>{ const acts=[], seen={}; m.R.forEach(r=>{ if(seen[r.a]) return; seen[r.a]=1;
        if(r.a==="kid") acts.push('<button class="mini" type="button" data-ad="v2Kid" data-k="'+E(m.k)+'">📕 틀린 단어 보기</button>'); });
      const pills=m.R.map(r=>'<span class="a2P'+(r.k==="acc"?' a':'')+'">'+E(r.t)+'</span>').join('')+(m.R.some(r=>r.k==="acc") && m.miss[0] ? '<span class="a2P a">자주 틀림 '+E(m.miss[0])+'</span>' : '');
      return '<div class="a2Who'+(isDn?' dn':'')+'" data-k="'+E(m.k)+'"><button class="a2Av" type="button" data-ad="v2Kid" data-k="'+E(m.k)+'" aria-label="'+E(m.n)+' 자세히">'+ini(m.n)+'</button><div class="a2WhoM"><div class="a2WhoH"><button class="a2Nm" type="button" data-ad="v2Kid" data-k="'+E(m.k)+'"><b>'+E(m.n)+'</b><small>'+E(m.tn)+'</small></button>'+(isDn ? '' : '<button class="a2Hide" type="button" data-ad="v2Ok" data-k="'+E(m.k)+'">오늘은 괜찮아요</button>')+'</div>'
        +'<div class="a2Pills">'+pills+'</div><div class="a2Acts">'+(isDn ? '<span class="a2Stamp">✓ '+E(m.dn.w||"했어요")+' '+HyDay.hm(m.dn.t)+'</span>' : acts.join(''))+'</div></div></div>'; };
    const careH='<section class="adCard noAcc a2Care'+(ph?' full':'')+'" id="a2Care"><h3>🚨 오늘 챙길 아이<small>'+(shown.length ? shown.length+'명'+(dn.length ? ' · '+dn.length+'명 했어요' : '') : '')+'</small></h3>'
      +(!M.length ? '<p class="adSmall">아직 명단이 없어요 — 👥 아이들 → 🏫 반 관리에서 반을 만들고 아이를 넣으면 여기서 챙길 아이를 골라 줘요</p>'
        : (shown.length ? (()=>{ const A=left.map(m=>row(m,false)).concat(dn.map(m=>row(m,true))), n=ph ? 4 : 6; return A.length<=n+1 || careAll ? A.join('') : A.slice(0,n).join('')+'<button class="a2More care" type="button" data-ad="v2CareAll">나머지 '+(A.length-n)+'명 더 보기 ▾</button>'; })() : '<p class="a2Clear">✅ 오늘은 챙길 아이가 없어요</p>')
          +(!D ? '<p class="adSmall">📊 '+(ready() ? '시트 기록을 불러오는 중이라 빠진 날 · 정답률은 아직 안 봤어요' : '시트 연결(⚙️ 설정 → 🔌 연결)이 되면 빠진 날 · 정답률도 같이 봐요')+'</p>' : ''))
      +(hid.length ? '<button class="a2More" type="button" data-ad="v2Unhide">「오늘은 괜찮아요」로 숨긴 아이 '+hid.length+'명 · 다시 보기</button>' : '')
      +'<p class="a2Why">빠짐 = 이틀 넘게 안 들어옴(오늘 빼고) · 이번 주 들어온 날이 지난 평일보다 2일 넘게 적음 · 숙제 = 마감이 내일까지인데 남음 · 정답률 = 이번 주 75% 아래 · 「오늘은 괜찮아요」는 이 기기에서 오늘만</p></section>';
    const TK=Object.keys(T), clsH = TK.length ? '<section class="adCard noAcc a2Cls'+(ph?' full':'')+'"><h3>📊 반별 오늘</h3>'+TK.map(t=>{ const ms=M.filter(m=>m.t===t), n=ms.length, d=ms.filter(m=>m.did).length, hc=H.find(c=>!c.kid && c.team===t) || H.find(c=>!c.kid && (!c.team || c.team==="all")), hr=hc && HyHW._R[hc.id] ? HyHW.rows(hc).filter(r=>ms.some(m=>nkey(m.n)===nkey(r.n))) : null, hd=hr ? hr.filter(r=>r.tot>0 && r.done>=r.tot).length : 0, pc=n ? Math.round(d/n*100) : 0;
        return '<div class="a2ClR"><b>'+E(((T[t].e||"")+" "+T[t].n).trim())+'</b><div><small>들어옴 '+d+'/'+n+(hr ? ' · 숙제 끝 '+hd+'/'+hr.length : hc ? ' · 숙제 …' : ' · 숙제 없음')+'</small><i class="a2Bar"><u style="width:'+pc+'%"></u></i>'+(hr ? '<i class="a2Bar y"><u style="width:'+(hr.length ? Math.round(hd/hr.length*100) : 0)+'%"></u></i>' : '')+'</div><span>'+pc+'%</span></div>'; }).join('')+'</section>' : '';
    const todoH='<div class="'+(ph?'full':'a2TodoW')+'" id="adTodoW">'+todo(D)+'</div>';
    h += ph ? careH+todoH+clsH : '<div class="adCol">'+careH+'</div><div class="adCol">'+todoH+clsH+'</div>';
    const cls=curCls(), cn=cls!=="all" && T[cls] ? ((T[cls].e||"")+" "+T[cls].n).trim() : "";
    h+='<div class="full tdyGoW"><button class="play adGo tdyGo" data-ad="tab" data-t="now">⚔️ 지금 수업 시작'+(cn ? ' · '+E(cn) : '')+'</button></div>';
    return h; }
  /* 👥 아이들 — 이름 찾기 · 걸러 보기 칩 · 열 이름 누르면 정렬(한 번 더 = 챙길 아이 먼저) · 오늘 · 이번 주(월~금) · 숙제 · 정답률 · 평균 · 누르면 아이 한 명 */
  let kF="all", kQ2="", kSort=null;
  /* (v753 P1-G) 👥 명단·계정 카드 (시안 P1-5 3차 · 사용자 「글밥 줄이기」) — 👥 아이들 맨 위 · 한 줄 = 아이콘 · 이름 · 숫자 · 두 글자 단추 · 설명은 줄이나 ⓘ 를 누를 때만
     🧹 정리할 줄 n [정리] = 👤 겹친 줄 · 반 있는 아이와 같은 「반 없음」 옛 줄 · 선생님 이름 줄 · 공용 패드 이름 → 한 번 누르면 바로 + 초록 「정리했어요 · ↩️ 되돌리기 10초」
     🔐 계정 없음 n [추가] → ⚙️ 🔐 계정 「＋ 계정 만들기」 · 🔔 새 기기 n 이름 [승인] → 줄 안에 승인 카드(acct.js 와 같은 것)
     🏫 패드 n대 · 로그인 n [모두 종료] → 확인 창 → /hy/acon/out(시각 · 학원 패드가 25초마다 읽고 10초 뒤 저장하고 나감) · 🙋 게스트 켜짐/꺼짐 = /hy/acon/gst (P1 고침: 둘 다 시트 서버 acctAcon 이 씀 · 서버 v34)
     숫자: 목록 전체 = 반별 합 · 계정 있음 + 없음 = 전체 · 정리할 줄은 목록(kidsTbl)에 안 셈 */
  let mcOp={}, mcInf=false, mcDn=null, mcCf=false, mcSay=null; const MCI={fix:1, ac:1};   /* ⓘ = 설명 + 「누구인지」 줄(정리할 줄 · 계정 없음)만 펼침 (시안 3차 ②) */
  function fixPlan(pad){ const T=HyBoss.teams(), K=HyBoss.kids(), has=k=>!!T[K[k].t], del=[], ren=[], full={}, why={};   /* 예전 rsClean 셈 그대로 + 공용 패드 이름(pad) */
    Object.keys(K).forEach(k=>{ if(!/^👤/.test(String(K[k].n||"")) || del.indexOf(k)>=0) return; const others=Object.keys(K).filter(o=>o!==k && HyBoss.sameN(K[o].n, K[k].n) && del.indexOf(o)<0);
      if(!has(k) && others.some(has)){ del.push(k); why[k]=["dup", others.find(has)]; return; }
      others.forEach(o=>{ const on=HyBoss.plainN(K[o].n); if(on.length>HyBoss.plainN(full[k]||K[k].n).length) full[k]=on; });
      others.filter(o=>!has(o) || K[o].t===K[k].t).forEach(o=>{ del.push(o); why[o]=["dup", k]; }); ren.push(k); why[k]=["ren"]; });
    HyBoss.dupNoClass().forEach(k=>{ if(del.indexOf(k)<0 && ren.indexOf(k)<0){ del.push(k); why[k]=[HY_STAFF_NAME.test(HyBoss.plainN(K[k].n)) ? "staff" : "noc"]; } });
    if(pad) HyBoss.padKids().forEach(k=>{ if(del.indexOf(k)<0 && ren.indexOf(k)<0){ del.push(k); why[k]=["pad"]; } });
    return {del, ren, full, why, n:del.length+ren.length}; }
  /* 목록에서 뺄 줄(정리하면 지워질 줄) · 계정 있는 명단 번호(계정을 아직 안 불러왔거나 계정이 하나도 없으면 null = 「🔐 없음」 안 붙임) */
  function mcJunk(){ const J={}; try{ fixPlan(true).del.forEach(k=>{ J[k]=1; }); }catch(e){} return J; }
  function mcAcc(){ try{ const I=window.AcctAdm && AcctAdm.mc ? AcctAdm.mc(tk) : null; return I && I.ok && I.n ? I.rid : null; }catch(e){ return null; } }
  function mcInner(){ const E=esc, K=HyBoss.kids(), T=HyBoss.teams(), P=fixPlan(true), J={}; P.del.forEach(k=>{ J[k]=1; });
    let I=null; try{ I=window.AcctAdm && AcctAdm.mc ? AcctAdm.mc(tk) : null; }catch(e){}
    const kids=Object.keys(K).filter(k=>!J[k] && !HyBoss.padN(K[k].n)), nm=k=>HyBoss.plainN((K[k]||{}).n), ok1=!!(I && I.ok), noAc=ok1 ? kids.filter(k=>!I.rid[k]).sort((a,b)=>nm(a).localeCompare(nm(b))) : null;
    const list=(a, n)=>a.slice(0, n).map(x=>'<b>'+E(x)+'</b>').join(' · ')+(a.length>n ? ' 외 '+(a.length-n)+'명' : '');
    const row=(id, ic, t, btn, ex)=>{ const op=((mcInf && MCI[id]) || mcOp[id]) && ex; return '<div class="mcIt'+(op?' op':'')+'" data-r="'+id+'"><div class="mcRw"><button type="button" class="mcT" data-ad="mcRow" data-r="'+id+'"'+(ex?' aria-expanded="'+(op?'true':'false')+'"':'')+'><i>'+ic+'</i><span>'+t+'</span></button>'+(btn||'')+'</div>'+(op ? '<div class="mcEx">'+ex+'</div>' : '')+'</div>'; };
    let h='<h3>👥 명단·계정<small>아이 '+kids.length+(ok1 ? ' · 계정 '+(kids.length-noAc.length) : '')+'</small><button type="button" class="mcI'+(mcInf?' on':'')+'" data-ad="mcInf" aria-label="설명" aria-pressed="'+mcInf+'">ⓘ</button></h3>';
    if(mcInf) h+='<p class="mcTip">반 명단과 아이 계정을 한곳에서 정리해요. 줄을 누르면 누구인지 나와요.</p>';
    h+='<div class="mcG">';
    /* 🧹 정리할 줄 */
    if(mcDn) h+='<div class="mcIt ok" data-r="fix" role="status"><div class="mcRw"><span class="mcT"><i>✓</i><span><b>정리했어요</b><u>'+mcDn.d+'줄 지움'+(mcDn.r ? ' · '+mcDn.r+'줄 고침' : '')+'</u></span></span><button type="button" class="mini" data-ad="undo">↩️ 되돌리기 <b class="mcCd">'+Math.max(0, Math.ceil((mcDn.until-Date.now())/1000))+'</b>초</button></div></div>';
    else if(P.n){ const W={dup:x=>'— '+E(nm(x[1]))+'와 겹친 줄', ren:()=>'— 👤 떼고 이름만', noc:()=>'옛 줄 — 반 없음', staff:()=>'— 선생님 이름 줄', pad:()=>'— 공용 패드 이름'};
      const ex=P.del.concat(P.ren).slice(0, 8).map(k=>{ const w=P.why[k]||["noc"]; return '<b>'+E(String(K[k].n||""))+'</b> '+(W[w[0]]||W.noc)(w); }).join('<br>')+(P.n>8 ? '<br>외 '+(P.n-8)+'줄' : '')+'<br><small>기록은 이름으로 이어져요 · 누른 뒤 10초 안에 되돌릴 수 있어요</small>';
      h+=row("fix", "🧹", '정리할 줄 <em>'+P.n+'</em>', '<button type="button" class="mini y" data-ad="rsClean">🧹 정리</button>', ex); }
    /* 🔐 계정 없음 */
    if(!I || (!I.ok && !I.err)) h+=row("ac", "🔐", '계정 <u>불러오는 중…</u>', '', '');
    else if(!I.ok) h+=row("ac", "🔐", '계정 <u>· 못 불러왔어요</u>', '<button type="button" class="mini" data-ad="mcRe">↻ 다시</button>', E(I.err==="type" ? "시트 서버를 v27 로 올려야 써요" : I.err==="nokey"||I.err==="badkey" ? "선생님 열쇠를 확인해요 (⚙️ 🔌 연결)" : "인터넷을 확인하고 ↻ 다시"));
    else h+=row("ac", "🔐", '계정 없음 <em>'+noAc.length+'</em>'+(noAc.length ? '' : ' <u>· 모두 있어요</u>'), noAc.length ? '<button type="button" class="mini" data-ad="mcAdd">➕ 추가</button>' : '', noAc.length ? list(noAc.map(nm), 12)+'<br>표에 「🔐 없음」으로 보여요'+(I.on===false ? '<br><small>계정 꺼짐 — ⚙️ 🔐 계정에서 켜요</small>' : '') : '');
    /* 🔔 새 기기 */
    const ap=(()=>{ try{ return window.AcctAdm && AcctAdm.appr ? AcctAdm.appr() : ''; }catch(e){ return ''; } })(), pn=I && I.pend ? I.pend : [];
    if(pn.length || (mcOp.ap && ap)) h+=row("ap", "🔔", pn.length ? '새 기기 <em>'+pn.length+'</em> <u>'+E(pn[0].n)+(pn.length>1 ? ' 외 '+(pn.length-1) : '')+'</u>' : '새 기기 <u>· 들어왔어요</u>',
      pn.length ? '<button type="button" class="mini okB" data-ad="mcRow" data-r="ap">✅ 승인</button>' : '', '<div class="acApprW" data-w="kids">'+ap+'</div>');
    /* 🏫 학원 패드 */
    const pads=I && I.pads, pin=pads ? pads.filter(p=>p.who).length : 0, pc=pads ? pads.length : null;
    const pex=(pads ? (pads.length ? pads.map(p=>'<b>'+E(p.n)+'</b> — '+(p.who ? E(p.who) : '없음')).join('<br>') : '등록한 학원 패드가 없어요 — 그 패드에서 관리 화면 → 🧸 이 패드 → 「학원 패드로 등록」') : I && I.padErr ? '패드 목록을 못 불러왔어요 (시트 서버 v32 부터)' : '패드 목록 불러오는 중…')
      +'<br><small>「모두 종료」 = 하던 것은 저장하고 10초 뒤에 나가요 · 패드는 25초마다 확인해요'+(I && I.out ? ' · 마지막으로 보냄 '+HyDay.hm(I.out) : '')+'</small>';
    h+=row("pad", "🏫", '패드 '+(pc==null ? '' : '<em>'+pc+'</em>')+'대'+(pads ? ' <u>· 로그인 '+pin+'</u>' : ''), (pc===0 ? '' : '<button type="button" class="mini r" data-ad="mcOut">🚪 모두 종료</button>'), pex);
    /* 🙋 게스트 */
    const g=I ? I.gst : null;
    h+=row("gst", "🙋", '게스트 <u>· '+(g==null ? '…' : g ? '켜짐' : '꺼짐')+'</u>', '<button type="button" class="mcSw'+(g?' on':'')+'" data-ad="mcGst" role="switch" aria-checked="'+(g?'true':'false')+'" aria-label="학원 패드 게스트 단추"'+(g==null?' disabled':'')+'><i></i></button>',
      '켜면 학원 패드 로그인 화면에 「🙋 게스트로 하기」가 나와요<br><small>Daily 30 · 달리기만 · My Town · 채팅 · 상점 · 수업 게임은 잠겨요 · 기록은 패드에 안 남아요 · 끄면 다음 친구부터 단추가 없어요</small>');
    h+='</div>'+(mcSay ? '<p class="mcSay'+(mcSay.bad?' bad':'')+'" role="status">'+E(mcSay.t)+'</p>' : '');
    return h; }
  function mcCard(){ return '<section class="adCard noAcc full mcC" id="adFixW">'+mcInner()+'</section>'; }
  function mcPaint(bg){ const c=$("adFixW"); if(c && c.classList.contains("mcC")){ const h=mcInner(); if(c._h!==h){   /* bg = 명단·계정이 바뀌어 다시 그림 — 카드 위쪽이 화면 위로 지나갔으면 밑에서 보던 자리 그대로(paintKV2 와 같음 · 옛 사파리) */
      const sc=bg ? $("shAdmin").querySelector(".sheetIn") : null, nx=$("a2KCard"), sT=sc ? sc.getBoundingClientRect().top : 0, past=!!(sc && nx && c.getBoundingClientRect().top<sT), y0=past ? nx.getBoundingClientRect().top : 0;
      c._h=h; c.innerHTML=h; if(past){ const d=nx.getBoundingClientRect().top-y0; if(Math.abs(d)>1) sc.scrollTop+=d; } } } mcCfPaint(); }
  function mcCfPaint(){ let el=$("adMcCf"); if(!mcCf || !ok || tab!=="class"){ mcCf=false; if(el){ el.classList.remove("on"); el.innerHTML=""; } return; }
    if(!el){ const P=$("shAdmin").querySelector(".sheetIn"); if(!P) return; el=document.createElement("div"); el.id="adMcCf"; el.className="a3Sh mcCfW"; P.appendChild(el);
      el.addEventListener("click", e=>{ const b=e.target.closest("[data-ad]"); if(b && !b.disabled) act(b.dataset.ad, b); });
      document.addEventListener("keydown", e=>{ if(e.key==="Escape" && mcCf){ mcCf=false; mcCfPaint(); e.stopPropagation(); } }, true); }
    if(el.classList.contains("on")) return;
    let I=null; try{ I=AcctAdm.mc(tk); }catch(e){} const n=I && I.pads ? I.pads.length : 0;
    el.innerHTML='<div class="a3ShBg" data-ad="mcCfNo"></div><div class="mcCf" role="alertdialog" aria-modal="true" aria-labelledby="mcCfT"><i class="grab"></i><div class="ic">🚪</div><b id="mcCfT">학원 패드 '+(n ? n+'대를' : '를')+'<br>모두 나가게 할까요?</b><p>하던 것은 저장하고 10초 뒤에 나가요</p><div class="bt"><button type="button" class="no" data-ad="mcCfNo">취소</button><button type="button" class="go" data-ad="mcOutGo">🚪 모두 종료</button></div></div>';
    el.classList.add("on"); try{ el.querySelector(".no").focus({preventScroll:true}); }catch(e){} }
  /* 정리 · 패드 이름 빼기 · 반 없음 모두 빼기 = 한 번 누르면 바로 + ↩️ 되돌리기 10초 (반 지우기 · 아이 한 명 빼기는 예전처럼 두 번) */
  function fixGo(a){ const T=HyBoss.teams(), K=HyBoss.kids(), snap=JSON.parse(JSON.stringify(K)); let del=[], ren=[], full={};
    if(a==="nocAll") del=Object.keys(K).filter(k=>!T[K[k].t]);
    else if(a==="padClean") del=HyBoss.padKids();
    else { const P=fixPlan(true); del=P.del; ren=P.ren; full=P.full; }
    if(!del.length && !ren.length){ msg("정리할 줄이 없어요", true); mcPaint(); return; }
    del.forEach(k=>FB.set("/hy/roster/k/"+k, null)); ren.forEach(k=>FB.update("/hy/roster/k/"+k, {n:full[k] || HyBoss.plainN(K[k].n)}));
    if(del.indexOf(tmPick)>=0) tmPick="";
    const u={kind:"ks", x:snap}; undo=u; try{ SFX.click(); }catch(e){}
    undoMsg(a==="nocAll" ? "반 없는 아이 "+del.length+"명을 뺐어요" : a==="padClean" ? "공용 패드 이름 "+del.length+"개를 명단에서 뺐어요" : "정리했어요 — "+del.length+"줄 지움"+(ren.length ? " · 👤 이름 "+ren.length+"개 고침" : ""));
    clearInterval(fixGo.T); mcDn=a==="rsClean" ? {d:del.length, r:ren.length, until:Date.now()+10000} : null; mcOp.fix=false; mcPaint();
    const end=Date.now()+10000; fixGo.T=setInterval(()=>{ const left=Math.ceil((end-Date.now())/1000); document.querySelectorAll("#adFixW .mcCd").forEach(b=>{ b.textContent=String(Math.max(0, left)); });
      if(left>0 && undo===u) return; clearInterval(fixGo.T); if(undo===u){ undo=null; const m=$("adMsg"); if(m && m.querySelector('[data-ad="undo"]')){ m.textContent=""; m.classList.remove("good"); } } mcDn=null; mcPaint(); }, 250); }
  function mcAct(a, el){
    if(a==="mcInf"){ mcInf=!mcInf; try{ SFX.click(); }catch(e){} mcPaint(); return; }
    if(a==="mcRow"){ const r=el.dataset.r; if(!r) return; const was=!!((mcInf && MCI[r]) || mcOp[r]); if(was && mcInf && MCI[r]){ mcInf=false; Object.keys(MCI).forEach(x=>{ if(x!==r) mcOp[x]=true; }); } mcOp[r]=!was; try{ SFX.click(); }catch(e){} mcPaint(); return; }
    if(a==="mcRe"){ try{ AcctAdm.mc(tk, true); }catch(e){} mcPaint(); return; }
    if(a==="mcAdd"){ const K=HyBoss.kids(), rid=mcAcc()||{}, J=mcJunk(), T=HyBoss.teams(), k=Object.keys(K).filter(x=>!J[x] && !rid[x] && T[K[x].t] && !HyBoss.padN(K[x].n)).sort((x,y)=>HyBoss.plainN(K[x].n).localeCompare(HyBoss.plainN(K[y].n)))[0];
      try{ AcctAdm.mkOpen(k ? K[k].t : ""); }catch(e){} tmPick=""; kidSheet(); tab="set"; sub="acct"; ss(TB,tab); ss("hyeng_admin_sub",sub); after(); draw(); try{ $("shAdmin").querySelector(".sheetIn").scrollTop=0; }catch(e){}
      setTimeout(()=>{ const f=document.querySelector("#acAdm .acMk") || $("acAdm"); if(f){ try{ f.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){} f.classList.add("adFlash"); setTimeout(()=>f.classList.remove("adFlash"), 1400); } }, 200); return; }
    if(a==="mcOut"){ mcCf=true; try{ SFX.click(); }catch(e){} try{ $("adToast").classList.remove("on"); }catch(e){} mcCfPaint(); return; }   /* 아래 알림 띠가 확인 창을 가리지 않게 */
    if(a==="mcCfNo"){ mcCf=false; mcCfPaint(); return; }
    if(a==="mcOutGo"){ mcCf=false; mcCfPaint(); const at=Date.now(); el.disabled=true;
      AcctAdm.mcSet("out", at).then(okk=>{ mcSay=okk===true ? {r:"pad", t:"🚪 보냈어요 — 학원 패드가 40초 안에 저장하고 나가요 ("+HyDay.hm(at)+")"} : {r:"pad", bad:1, t:okk==="old" ? "⚠️ 시트 서버를 새 판(v34)으로 바꾼 뒤에 돼요" : "⚠️ 못 보냈어요 · 인터넷을 확인해요"}; mcPaint(); setTimeout(()=>{ if(mcSay && mcSay.r==="pad"){ mcSay=null; mcPaint(); } }, 8000); setTimeout(()=>{ try{ AcctAdm.mc(tk, true); }catch(e){} }, 45000); }); return; }
    if(a==="mcGst"){ let I=null; try{ I=AcctAdm.mc(tk); }catch(e){} if(!I || I.gst==null) return; const nv=I.gst ? 0 : 1; el.disabled=true;
      AcctAdm.mcSet("gst", nv).then(okk=>{ mcSay=okk===true ? {r:"gst", t:nv ? "🙋 게스트 단추를 켰어요 — 학원 패드 로그인 화면에 나와요" : "🙋 게스트 단추를 껐어요 — 다음 친구부터 안 보여요"} : {r:"gst", bad:1, t:okk==="old" ? "⚠️ 시트 서버를 새 판(v34)으로 바꾼 뒤에 돼요" : "⚠️ 바꾸지 못했어요 · 인터넷을 확인해요"}; mcPaint(); setTimeout(()=>{ if(mcSay && mcSay.r==="gst"){ mcSay=null; mcPaint(); } }, 6000); }); return; } }
  /* (v757) 👥 명단·계정 카드 = 할 것이 있을 때만(🧹 정리할 줄 · 🔔 승인 대기) 맨 위 · 없으면 명단 아래 */
  function mcTop(){ try{ if(fixPlan(true).n>0) return true; }catch(e){} return !!mcDn || apN()>0; }
  function kidsShell(){ const top=mcTop(), h='<section class="adCard noAcc full a2KCard" id="a2KCard"><div class="a2KTop"><input id="a2Q" type="text" enterkeyhint="search" maxlength="20" placeholder="🔍 이름 찾기" autocomplete="off" aria-label="아이 이름 찾기" value="'+esc(kQ2)+'"></div><div id="a2KList">'+kidsTbl()+'</div></section>'; return top ? mcCard()+h : h+mcCard(); }
  function kidsTbl(){ const J=mcJunk(), M=kModel().filter(m=>!J[m.k]), E=esc, T=HyBoss.teams(), wd=wdNow(), q=kQ2.trim().toLowerCase(), now=Date.now(); if(!kSort) kSort=v2Pref("sort")||"care";   /* (v753 P1-G) 정리할 줄(겹친 줄 · 선생님 이름 줄)은 목록에 안 셈 */
    const AC=mcAcc(), F={all:()=>true, care:m=>m.R.length && !m.fine, noac:m=>!!AC && !AC[m.k], today:m=>m.did, notyet:m=>!m.did, hw:m=>hwLeft(m)};   /* AC = 계정 있는 명단 번호 (못 불러왔으면 null = 칩 · 「🔐 없음」 안 붙임) */
    if(!F[kF] && !T[kF] && kF!=="_") kF="all";
    const L=M.filter(m=>(F[kF] ? F[kF](m) : kF==="_" ? !T[m.t] : m.t===kF) && (!q || String(m.n).toLowerCase().indexOf(q)>=0));
    const cf=m=>(m.R.length && !m.fine) ? 1 : 0, so={care:(a,b)=>cf(b)-cf(a) || (a.did-b.did) || String(a.n).localeCompare(b.n), name:(a,b)=>String(a.n).localeCompare(b.n), acc:(a,b)=>((a.acc==null?999:a.acc)-(b.acc==null?999:b.acc)) || String(a.n).localeCompare(b.n), last:(a,b)=>(b.la||0)-(a.la||0) || String(a.n).localeCompare(b.n)};
    L.sort(so[kSort]||so.care);
    const cnt=f=>M.filter(F[f]).length, tc=t=>M.filter(m=>t==="_" ? !T[m.t] : m.t===t).length;
    const chips=[["all","전체 "+M.length],["care","🚨 챙길 "+cnt("care"),"r"]].concat(AC ? [["noac","🔐 계정 없음 "+cnt("noac")]] : []).concat([["today","오늘 함 "+cnt("today")],["notyet","오늘 안 함 "+cnt("notyet")],["hw","숙제 남음 "+cnt("hw")]]).concat(Object.keys(T).map(t=>[t, ((T[t].e||"")+" "+T[t].n).trim()+" "+tc(t)])).concat(M.some(m=>!T[m.t]) ? [["_","❔ 반 없음 "+tc("_")]] : []);
    const hb=(s,lb)=>'<button type="button" data-ad="v2Sort" data-s="'+s+'" class="'+(kSort===s?'on':'')+'">'+lb+'</button>';
    let h='<div class="a2Chips">'+chips.map(c=>'<button class="mini'+(kF===c[0]?' on':'')+(c[2]?' '+c[2]:'')+'" type="button" data-ad="v2F" data-f="'+E(c[0])+'">'+E(c[1])+'</button>').join('')+'</div>';
    h+='<div class="a2Tbl" role="table"><div class="a2KH" role="row"><span></span>'+hb("name","이름")+hb("last","오늘")+'<span>이번 주</span><span>숙제</span>'+hb("acc","정답률")+'</div>';
    if(!M.length) h+='<p class="adSmall">아직 명단이 없어요 — 아래 🏫 반 관리에서 반을 만들고 아이를 넣어요</p>';
    else if(!L.length) h+='<p class="adSmall">'+(q ? '「'+E(kQ2)+'」 아이가 없어요' : '여기에 맞는 아이가 없어요')+'</p>';
    L.forEach(m=>{ const isLive=m.la && now-m.la<10*60e3, flag=m.R.length && !m.fine;
      const dots=KD7.slice(0,5).map((d,i)=>'<i class="'+(i===wd ? (m.did?'y':'t') : i<wd ? (m.wk ? (came(m.wk[i])?'y':'x') : '') : '')+'" title="'+d+'"></i>').join('');
      const hw = m.hw ? (m.hw.done==null ? '…' : (m.hw.done|0)+'/'+m.hw.tot+'<i class="a2Bar'+(m.hw.tot && m.hw.done>=m.hw.tot?' g':'')+'"><u style="width:'+(m.hw.tot?Math.round((m.hw.done|0)/m.hw.tot*100):0)+'%"></u></i>') : '<span class="no">—</span>';
      const ac = m.acc!=null ? Math.round(m.acc)+'%' : '—', acC = m.acc==null ? 'no' : m.acc<75 ? 'dn' : m.acc>=90 ? 'ok' : '';
      h+='<button class="a2KR'+(flag?' flag':'')+(selMode && sel[m.k]?' sel':'')+(!selMode && tmPick===m.k?' on':'')+'" type="button" role="row" data-ad="tmPick" data-k="'+E(m.k)+'"><i class="tdyA'+(m.did?' on':'')+(flag?' cr':'')+'">'+(selMode ? (sel[m.k]?'☑':'☐') : ini(m.n))+'</i>'
        +'<span class="nm"><b>'+E(m.n)+(isLive?'<em class="a2Dot" title="지금 하는 중">●</em>':'')+'</b>'+((t=>AC && !AC[m.k] ? '<small class="na"><span>'+t+'</span><em class="a2NoAc" title="아이 계정이 없어요">🔐 없음</em></small>' : '<small>'+t+'</small>')(E(m.tn)+(m.days!=null?' · '+m.days+'일':'')+(m.dn?' · ✓ 문자':'')))+'</span>'
        +'<span class="td '+(m.did?'y':'n')+'">'+(m.did ? (m.la ? HyDay.hm(m.la) : '✓') : '—')+'</span><span class="a2Dots" aria-label="이번 주">'+dots+'</span><span class="hw">'+hw+'</span><span class="ac '+acC+'">'+ac+'</span></button>'; });
    if(L.length>1){ const A=L.filter(m=>m.acc!=null), D=L.filter(m=>m.days!=null), H=L.filter(m=>m.hw && m.hw.done!=null && m.hw.tot);
      h+='<div class="a2KR avg" role="row"><span></span><span class="nm"><b>'+(kF==="all" && !q ? '전체' : '보이는 아이')+' 평균</b><small>'+L.length+'명</small></span><span class="td">'+L.filter(m=>m.did).length+'명</span><span class="hw">'+(D.length ? (D.reduce((a,m)=>a+m.days,0)/D.length).toFixed(1)+'일' : '—')+'</span><span class="hw">'+(H.length ? '끝 '+H.filter(m=>m.hw.done>=m.hw.tot).length+'/'+H.length : '—')+'</span><span class="ac">'+(A.length ? Math.round(A.reduce((a,m)=>a+m.acc,0)/A.length)+'%' : '—')+'</span></div>'; }
    h+='</div><p class="a2Leg"><i class="y"></i> 들어옴 · <i class="x"></i> 빠짐 · <i class="t"></i> 오늘 아직 (월~금) · 이름 옆 <b class="a2Dot">●</b> = 10분 안에 함 · 오늘 = 마지막으로 한 시각 · 숙제 = 지금 나간 숙제 · 처음엔 🚨 챙길 아이 먼저 (열 이름을 누르면 그 순서 · 한 번 더 = 처음 순서)</p>';
    return h; }
  function paintKV2(force){ const el=$("a2KList"); if(!el) return; const h=kidsTbl(); if(!force && el._h===h) return;
    /* 표 위쪽이 화면 위로 지나갔으면(밑의 🏫 반 관리를 보는 중) 표 길이가 바뀌어도 보던 자리 그대로 — 스크롤 고정이 없는 옛 사파리 */
    const sc=$("shAdmin").querySelector(".sheetIn"), nx=$("a2Mgr"), sT=sc ? sc.getBoundingClientRect().top : 0, past=!!(sc && nx && el.getBoundingClientRect().top<sT), y0=past ? nx.getBoundingClientRect().top : 0;
    el._h=h; el.innerHTML=h;
    if(past){ const d=nx.getBoundingClientRect().top-y0; if(Math.abs(d)>1) sc.scrollTop+=d; } }
  /* 아이 한 명 — ⚠ 요약 · 이번 주 요일 · 숫자 · 📌 숙제 · 📕 자주 틀린 단어 · 💎 · ⋯ 더(반 옮기기 · 이름 · 빼기 · 랭킹 단계 · 태그) */
  function kidV2(k){ const m=kModel().find(x=>x.k===k); if(!m) return ''; const E=esc, T=HyBoss.teams(), K=HyBoss.kids(), x=K[k], W=m.W, td=m.td, wd=wdNow();
    const b=(HyBoss.D||{})[k], st=(()=>{ try{ return HyBoss.stock(k); }catch(e){ return {r:0,s:0}; } })(), EX=(HyExam._last && HyExam._last.R)||{}, ex=EX[k] || Object.values(EX).find(r=>r && nkey(r.n)===nkey(x.n));
    const S=(v,t,c,sub)=>'<div class="adKs'+(c?' '+c:'')+'"><b>'+v+'</b><small>'+t+'</small>'+(sub?'<em>'+sub+'</em>':'')+'</div>';
    let h='<div class="adKidInfo a2Kid">';
    if(m.R.length) h+='<div class="a2Sum'+(m.fine?' fine':'')+'">⚠ '+m.R.map(r=>E(r.t)).join(' · ')+(m.fine?' <small>(오늘은 괜찮아요)</small>':'')+'</div>';
    h+='<div class="a2Days">'+KD7.map((d,i)=>{ const mk=m.wk ? m.wk[i] : "", c=i===wd ? (m.did?'y':'t') : i<wd ? (m.wk ? (came(mk)?'y':(i<5?'x':'')) : '') : '';
      return '<span class="'+c+'"><small>'+d+(i===wd?' 오늘':'')+'</small><b>'+(i===wd ? (m.did?'✓':'◌') : i<wd ? (m.wk ? (came(mk)?'✓':(i<5?'✕':'·')) : '·') : '·')+'</b></span>'; }).join('')+'</div>';
    const tdT=td ? ([(td.s|0)?'📚'+(td.s|0):'', (td.r|0)?'🏃'+(td.r|0):'', (td.c|0)?'🏫':''].filter(Boolean).join(' ')||'✓') : '-';
    h+='<div class="adKsRow">'+S(tdT, '오늘'+(m.la?' · '+HyDay.hm(m.la):''), m.did?'ok':'')
      +S(m.days!=null ? m.days+'일' : '-', '이번 주 들어온 날', m.days==null?'':m.days>=4?'ok':m.days>=2?'mid':'no')
      +S(W && W[2] ? E(W[2])+'판' : '-', '공부'+(W && W[4] ? ' '+E(W[4])+'분' : ''), '', W && W[11] ? '지난주보다 '+E(W[11]) : '')
      +S(m.acc!=null ? Math.round(m.acc)+'%' : '-', '정답률', m.acc==null?'':m.acc>=90?'ok':m.acc>=75?'mid':'no')
      +(W && numv(W[6]) ? S(E(W[6])+'판', '달리기') : '')
      +(b && (HyBoss.swOf(b)|0) ? S((HyBoss.swOf(b)|0)+'번', '⚔️ 보스 · 기회 '+((st.r|0)+(st.s|0))) : '')
      +(ex && ex.sc!=null ? S(ex.sc+'점', '📝 최근 시험', ex.sc>=80?'ok':ex.sc>=50?'mid':'no') : '')+'</div>';
    if(m.hw){ const c=m.hw.c, du=c.due ? new Date(c.due+HyBoss.KST) : null, dl=du ? (du.getUTCMonth()+1)+'/'+du.getUTCDate()+' ('+KD7[(du.getUTCDay()+6)%7]+')' : '', fin=!!(m.hw.tot && m.hw.done>=m.hw.tot), pc=m.hw.tot ? Math.round((m.hw.done|0)/m.hw.tot*100) : 0;
      h+='<div class="a2Box"><div class="a2BoxH">📌 숙제 · '+E(c.title||Study.label(c.set))+'<small>'+(dl ? '마감 '+dl : '')+'</small></div>'
        +(m.hw.done==null ? '<p class="adSmall">숙제 기록 불러오는 중…</p>' : '<i class="a2Bar'+(fin?' g':'')+'"><u style="width:'+pc+'%"></u></i><div class="a2BoxR"><span>'+(m.hw.done|0)+' / '+m.hw.tot+(fin?' · ✓ 다 했어요':'')+'</span>'+'</div>')+'</div>'; }
    if(m.miss.length) h+='<div class="a2Box"><div class="a2BoxH">📕 자주 틀린 단어<small>이번 주</small></div><div class="adWords">'+m.miss.slice(0,8).map(w=>'<span>'+E(w)+'</span>').join('')+'</div></div>';
    { const D=rep && rep.d ? canonRep(rep.d) : {}, tw=townRows(D).by[townKey(x.n)]; const to=tnOf(m), tl=to ? tnTiles(to, true) : ''; if(!TN) tnLoad(); if(tl || tw) h+='<div class="a2Box"><div class="a2BoxH">🏝 마을<small>'+(tnMin(m) ? '오늘 '+tnMin(m)+'분' : to && to.at ? tnDay(to.at) : '')+'</small></div>'+tl+(tw ? '' : '</div>'); if(tw) h+='<p class="adSmall">🪙 <b>'+twv(tw.coin)+'</b> · 🪱 <b>'+twv(tw.bait)+'</b> · 🏦 <b>'+twv(tw.bank)+'</b> 코인'+(String(tw.tup||"").trim()?' · '+twv(tw.tup):'')+' <small>('+twv(tw.at)+')</small></p></div>'; }
    if(!W && !m.C) h+='<p class="adSmall">'+(rep ? '시트에 「'+E(x.n)+'」 줄이 없어요 — 명단 이름을 게임 이름과 같게 하면 기록이 붙어요' : '시트 기록을 불러오는 중…')+'</p>';
    h+='<div class="adKidAct"><span>💎 보내기</span><button class="mini" data-ad="kdGem" data-k="'+E(k)+'" data-n="10">+10</button><button class="mini" data-ad="kdGem" data-k="'+E(k)+'" data-n="30">+30</button><button class="mini" data-ad="kdGem" data-k="'+E(k)+'" data-n="50">+50</button><button class="mini" data-ad="kdSend" data-k="'+E(k)+'">🎁 선물·다른 것…</button></div>';
    h+='<details class="a2KMore"><summary>⋯ 반 옮기기 · 이름 · 빼기 · 랭킹 단계 · 태그</summary><div><div class="adKidAct"><span>반</span><select id="adTmMv" aria-label="옮길 반">'+Object.keys(T).map(t=>'<option value="'+E(t)+'"'+(x.t===t?' selected':'')+'>'+E((T[t].e||"")+" "+T[t].n)+'</option>').join('')+'</select>'
      +'<button class="mini" data-ad="tmMv" data-k="'+E(k)+'">옮기기</button><button class="mini" data-ad="tmRn" data-k="'+E(k)+'">✏️ 이름</button><button class="mini warn" data-ad="kdDel" data-k="'+E(k)+'">빼기</button></div>'
      +'<div class="kshJ"><button class="mini" data-ad="kdJump" data-j="rlv" data-k="'+E(k)+'">🏆 랭킹 단계 ›</button><button class="mini" data-ad="kdJump" data-j="tag" data-k="'+E(k)+'">🏷 기기 · 태그 ›</button></div></div></details>';
    return h+'</div>'; }
  /* (v728) ☰ 더보기 — 큰 줄 하나에 한 가지 · 🖨 뽑기는 바로 · 아래 연결 · (v753 P1-F) 줄마다 오른쪽 알약 = 지금 상태 숫자 (시안 P1-4c · 설명 글은 줄을 바꿔 다 보임) */
  /* (v753 P1-F) ☰ 상태 숫자 한 곳 (시안 P1-4c) — 🏠 오늘(할 일 + 챙길 아이 + 새 기기 승인) · 📝 숙제·시험 · 🎁 보상(todo 와 같은 셈) · 📢 보이는 공지 · ⚙️ 승인 대기 · 연결 */
  function apN(){ try{ return (window.AcctAdm && typeof AcctAdm.pendN==="function") ? (AcctAdm.pendN(tk)|0) : 0; }catch(e){ return 0; } }
  /* (P1 고침) 🏠 숫자 = 할 일 + 챙길 + 승인 — 할 일 · 챙길은 🏠 오늘 화면이면 그 화면과 같은 셈 · 다른 탭은 쓰는 자료(시트 반 기록(못 받았으면 끝난 것으로) · 오늘 기록 · 숙제 목록 · 숙제 결과)가 다 왔을 때만 새로 · 아니면 마지막 값(없으면 승인만)
     예전엔 처음 연 탭마다 자료가 덜 와서 🏠 에서 8 · ⚔️ 수업에서 5 · ⚙️ 에서 2 처럼 달랐음 (P1-4c 「화면마다 다르게 셈」) */
  let tdC=null;
  function tdFull(){ try{ if(!((rep && rep.d) || (repFail && !repBusy)) || !HyDay.D[HyDay.key()] || !HyHW._at || HyHW._busy) return false; return hwOn().every(c=>!!HyHW._R[c.id]); }catch(e){ return false; } }
  function tabNs(){ const o={td:0, w:{hw:0, ex:0, fin:""}, p:{rw:0, pz:0}, nt:0, ap:apN(), cs:""};
    try{ if(tab==="today" || tdFull()) tdC=tdCount()+careLeft(); }catch(e){} o.td=(tdC|0)+o.ap;
    try{ const H=hwOn(), c0=H[0]; o.w.hw=H.length; if(c0 && HyHW._R[c0.id]){ const R=HyHW.rows(c0); if(R.length) o.w.fin=R.filter(r=>r.tot>0 && r.done>=r.tot).length+'/'+R.length; } }catch(e){}
    try{ o.w.ex=(HyExam.L||[]).filter(c=>c && c.on && c.st!=="end").length; }catch(e){}
    try{ o.p.rw=HyBoss.rwWait().length; }catch(e){}
    try{ const R=HyBoss.R||{}; PRIZES.forEach(p=>{ o.p.pz+=Object.keys((R.pz||{})[p.id]||{}).map(k=>R.pz[p.id][k]).filter(x=>x && !x.g).length; }); }catch(e){}
    try{ o.nt=((srv && srv.notices)||[]).length; }catch(e){}
    try{ o.cs=conn().st; }catch(e){}
    return o; }
  function tabN(k, N){ if(!N) return ''; const n = k==="today" ? N.td : k==="work" ? N.w.hw+N.w.ex : k==="send" ? N.p.rw+N.p.pz : k==="chat" ? (HyChatT.repN()|0) : 0;
    return n ? '<em class="adTabN'+(k==="send"?' o':'')+'">'+n+'</em>' : ''; }
  /* 새로 그리지 않고 숫자만 (승인 목록을 다시 불러왔을 때 · ✅ 뒤) */
  function tabNums(){ if(!ok || !$("shAdmin").classList.contains("on")) return; const N=tabNs();
    document.querySelectorAll("#adTabs [data-t], #adNav [data-t]").forEach(b=>{ const e=b.querySelector(".adTabN"), h=tabN(b.dataset.t, N); if(e) e.remove(); if(h) b.insertAdjacentHTML("beforeend", h); });
    try{ $("adGearBtn").classList.toggle("dot", !!(N.ap>0 || N.cs==="r")); }catch(e){}
    const sb=document.querySelector('#adBody .adSub [data-s="acct"]'); if(sb){ const e=sb.querySelector(".sbN"); if(e) e.remove(); if(N.ap) sb.insertAdjacentHTML("beforeend", '<em class="sbN">🔔'+N.ap+'</em>'); }
}
  function apprW(w){ let a=''; try{ a=window.AcctAdm && typeof AcctAdm.appr==="function" ? AcctAdm.appr(w) : ''; }catch(e){} return '<div class="full acApprW" data-w="'+w+'"'+(w==="today"?' id="adApprT"':'')+'>'+a+'</div>'; }
  function apPoll(on){ try{ if(window.AcctAdm && typeof AcctAdm.poll==="function") AcctAdm.poll(!!on, tk, ()=>{ try{ HyNowT.band(nowBr()); }catch(e){} tabNums(); if(ok && tab==="class"){ try{ paintKV2(); mcPaint(1); }catch(e){} } }); }catch(e){} }   /* (v753 P1-G) 👥 명단·계정 카드 · 표 「🔐 없음」 */   /* 열려 있는 동안 30초마다 (숨김이면 쉼) */
  /* ══ (v753 P1-F) 📌 틀린 것으로 숙제 — 한 장 (시안 P1-4a 3차) · [📕 단어 n | 📒 문법 n] · 반 칩 · 다 채워 둠 → 큰 단추 하나
     단어 = 그 반 이번 주 많이 틀린 단어 8개(✕ 로 빼기) · 「🔁 두 번 맞히기」 → HyNowT.hwWords (kind "words" · set "@words")
     문법 = 그 반 정답률 낮은 단원 순(learn.gramT[반] · 없으면(서버 v33) learn.gram + 회색 「반 전체 값」) · 위 3개 골라 둠 · 목표 ★2 · 마감 금요일 → kind "gram" · set "@gram"
     여는 곳: 📊 기록 → 이번 주 「📕 반이 많이 틀린 단어」 · 시트 표 「📒 문법별 정답률」 · 같은 반의 앞 단어(문법) 숙제는 끝나고 바뀜(한 장에 미리 적어 둠) */
  let wh=null;
  const jo=(w,a,b)=>{ const c=String(w||"").charCodeAt(String(w||"").length-1); return (c>=0xAC00 && c<=0xD7A3 && (c-0xAC00)%28) ? a : b; };   /* 받침 있으면 a (반이 · 반에서) */
  function whTeam(){ const T=HyBoss.teams(); let t=wh && wh.t; if(!t || !T[t]){ const c=wh && T[wh.c0] ? wh.c0 : (()=>{ try{ return recC(); }catch(e){ return "all"; } })(), u=curCls(); t=T[c] ? c : T[u] ? u : (Object.keys(T)[0]||""); } return t; }
  function whWords(t){ const W={}; if(wh && wh.ws0 && wh.ws0.length && wh.c0===t) wh.ws0.forEach((w,i)=>{ const k=String(w).trim().toLowerCase(); if(k && !W[k]) W[k]={w:k, n:99-i}; }); else kModel().filter(m=>m.t===t).forEach(m=>(m.miss||[]).forEach(w=>{ const k=String(w).trim().toLowerCase(); if(k) (W[k]=W[k]||{w:k, n:0}).n++; }));
    const has=w=>{ try{ return !!(Study.word(w) || WORD_BANK.some(x=>String(x.en).toLowerCase()===w)); }catch(e){ return true; } };
    return Object.values(W).filter(x=>has(x.w)).sort((a,b)=>b.n-a.n || a.w.localeCompare(b.w)).slice(0,8).map(x=>x.w); }
  function whGram(t){ const D=rep && rep.d ? canonRep(rep.d) : null, L=D && D.learn; if(!L) return {rows:[], all:false};
    const GT=L.gramT && L.gramT[t], src=Array.isArray(GT) ? GT : (L.gram||[]), BK={"중등":"mid", "G5-6":"g56", "G3-4":"g34"}, out=[];
    src.forEach(r=>{ const lb=String((r||[])[0]||""), m=lb.match(/^(중등|G5-6|G3-4) 문법 · (.+)$/); if(!m || /🔀/.test(lb)) return; let g=null; try{ g=Gram.list(BK[m[1]]).find(x=>x.t===m[2].trim()); }catch(e){}
      if(g && !out.some(o=>o.g.id===g.id)) out.push({g, n:r[1]|0, pct:r[3]|0}); });
    out.sort((a,b)=>a.pct-b.pct); return {rows:out.slice(0,12), all:!Array.isArray(GT)}; }
  function whDue(k){ const d=new Date(), mon=((8-d.getDay())%7)||7; return k==="mon" ? HyHW.dueOf(String(mon)) : k==="nfri" ? HyHW.dueOf(String(mon+4)) : HyHW.dueOf("fri"); }
  function whHtml(){ const T=HyBoss.teams(), E=esc, t=wh.t=whTeam(), tn=T[t] ? String(T[t].n||"").trim() : "", isW=wh.m!=="g";
    const ws=whWords(t), wsel=ws.filter(w=>!wh.rm[w]), G=whGram(t); if(!Gram.D && !wh.gl){ wh.gl=1; try{ Gram.load().then(()=>{ if(wh) whPaint(); }, ()=>{}); }catch(e){} }
    if(wh.gs===null && G.rows.length) wh.gs=G.rows.slice(0,3).map(x=>x.g.id); const gsel=(wh.gs||[]).filter(id=>G.rows.some(x=>x.g.id===id));
    const chip=(on,lab,a,ex)=>'<button type="button" class="whC'+(on?' on':'')+'" data-ad="'+a+'"'+(ex||'')+' aria-pressed="'+on+'">'+lab+(on?' ✓':'')+'</button>';
    const cur=(HyHW.L||[]).filter(c=>c && c.on && !c.kid && (c.team||"all")===t && (isW ? c.kind==="words" : HyHW.isG(c)));
    let h='<div class="whTabs" role="tablist"><button type="button" role="tab" class="'+(isW?'on':'')+'" data-ad="whM" data-m="w" aria-selected="'+isW+'">📕 단어 <em>'+wsel.length+'</em></button><button type="button" role="tab" class="'+(isW?'':'on')+'" data-ad="whM" data-m="g" aria-selected="'+!isW+'">📒 문법 <em>'+gsel.length+'</em></button></div>'
      +'<div class="whBox whRow"><span class="whL">반</span><div class="whCs">'+(Object.keys(T).length ? Object.keys(T).map(k=>chip(k===t, E(((T[k].e||"")+" "+T[k].n).trim()), "whT", ' data-t="'+E(k)+'"')).join('') : '<small>반이 없어요 — 👥 아이들 → 🏫 반 관리에서 만들어요</small>')+'</div></div>';
    if(isW) h+='<div class="whBox"><div class="whL">단어 '+wsel.length+'개 <small>✕ 로 빼기 · 이번 주 '+E(tn)+jo(tn,'이','가')+' 틀린 단어</small></div>'
        +(ws.length ? '<div class="whWs">'+wsel.map(w=>'<span>'+E(w)+'<button type="button" data-ad="whRm" data-w="'+E(w)+'" aria-label="'+E(w)+' 빼기">✕</button></span>').join('')+'</div>'+(ws.length>wsel.length ? '<button type="button" class="mini" data-ad="whBack">↩ 뺀 단어 '+(ws.length-wsel.length)+'개 다시 넣기</button>' : '')
          : '<p class="adSmall">'+(rep && rep.d ? '이번 주 '+E(tn)+jo(tn,'이','가')+' 많이 틀린 단어가 아직 없어요' : ready() ? '시트에서 불러오는 중…' : '시트 연결이 되면 여기 나와요 (⚙️ 설정 → 🔌 연결)')+'</p>')+'</div>'
      +'<div class="whBox"><div class="whL">방식</div><div class="whWay"><i>🔁</i><span><b>두 번 맞히기</b><small>단어마다 2문제 · '+(wsel.length*2)+'문제 · 약 '+Math.max(1, Math.round(wsel.length*0.75))+'분</small></span><em>✓</em></div></div>';
    else h+='<div class="whBox"><div class="whL">단원 '+gsel.length+'개 <small>이번 주 '+E(tn)+' 정답률 낮은 순 · 눌러서 넣고 빼기</small>'+(G.all && G.rows.length ? '<span class="whAll" title="서버가 반마다 나눠 주기 전(v33)이라 모든 반을 합친 값">반 전체 값</span>' : '')+'</div>'
        +(G.rows.length ? '<div class="whGs">'+G.rows.map(x=>{ const on=gsel.indexOf(x.g.id)>=0; return '<button type="button" class="whG'+(on?' on':'')+'" data-ad="whG" data-g="'+E(x.g.id)+'" aria-pressed="'+on+'"><i>'+E(x.g.emo||"📒")+'</i><span><b>'+E(x.g.t)+'</b><small>'+E(x.g.sub||"")+(x.n ? ' · '+x.n+'명' : '')+'</small></span><em class="'+(x.pct<60?'lo':x.pct<75?'mid':'')+'">'+x.pct+'%</em><u>'+(on?'✓':'')+'</u></button>'; }).join('')+'</div>'
          : '<p class="adSmall">'+(!(rep && rep.d) ? (ready() ? '시트에서 불러오는 중…' : '시트 연결이 되면 여기 나와요 (⚙️ 설정 → 🔌 연결)') : !Gram.D ? '문법 자료를 불러오는 중…' : '최근 14일에 문법 판 기록이 없어요 — 「📝 숙제」 탭 → 📒 문법 숙제에서 단원을 골라 낼 수 있어요')+'</p>')+'</div>'
      +'<div class="whBox whRow"><span class="whL">목표</span><div class="whCs">'+[1,2,3].map(n=>chip(wh.goal===n, '★'+n, "whGoal", ' data-n="'+n+'"')).join('')+'<small>단원마다</small></div></div>';
    h+='<div class="whBox whRow"><span class="whL">마감</span><div class="whCs">'+[["fri","금요일까지"],["mon","다음 주 월"],["nfri","다음 주 금"]].map(([k,l])=>chip(wh.due===k, l, "whDue", ' data-v="'+k+'"')).join('')+'</div></div>'
      +(cur.length ? '<p class="whNote">지금 '+E(tn)+' '+(isW?'단어':'문법')+' 숙제 「'+E(cur.map(c=>c.title).join(", "))+'」는 끝나고 이것으로 바뀌어요</p>' : '')
      +'<p class="whMsg'+(wh.say && wh.say[1] ? ' bad' : '')+'" id="adWhMsg" role="status">'+E(wh.say ? wh.say[0] : '')+'</p>';
    const n=isW ? wsel.length : gsel.length, can=!!(t && n && !wh.busy);
    return '<div class="a3ShBg" data-ad="whX"></div><div class="a3ShIn" role="dialog" aria-modal="true" aria-label="틀린 것으로 숙제"><div class="a3ShH"><div><b>📌 틀린 것으로 숙제</b><small>다 채워 놨어요 · 확인하고 누르면 끝</small></div><button type="button" class="a3X" data-ad="whX" aria-label="닫기">✕</button></div>'
      +'<div class="a3ShB">'+h+'</div><div class="a3ShF"><button type="button" class="play" data-ad="whGo"'+(can?'':' disabled')+'>'+(wh.busy ? '내는 중…' : isW ? '📌 '+E(tn)+'에 숙제 내기' : '📒 '+E(tn)+'에 문법 숙제 내기')+'</button><small class="whFoot">아이 Daily 30 지도 맨 위에 「'+(isW?'📌 단어 숙제':'📒 문법 숙제')+'」로 나와요</small></div></div>'; }
  function whPaint(){ let el=$("adWh"); if(!wh){ if(el){ el.classList.remove("on"); el.innerHTML=""; } return; }
    if(!el){ const P=$("shAdmin").querySelector(".sheetIn"); if(!P) return; el=document.createElement("div"); el.id="adWh"; el.className="a3Sh whSh"; P.appendChild(el);
      el.addEventListener("click", e=>{ const b=e.target.closest("[data-ad]"); if(b && !b.disabled) act(b.dataset.ad, b); });
      document.addEventListener("keydown", e=>{ if(e.key==="Escape" && wh){ whClose(); e.stopPropagation(); } }, true); }
    const sc=el.querySelector(".a3ShB"), y=sc ? sc.scrollTop : 0; el.innerHTML=whHtml(); el.classList.add("on"); const s2=el.querySelector(".a3ShB"); if(s2) s2.scrollTop=y; }
  function whClose(){ wh=null; whPaint(); }
  function whAct(a, el){ if(a==="whOpen"){ const ds=(el && el.dataset)||{}; wh={m:ds.m==="g"?"g":"w", t:"", c0:String(ds.c||""), ws0:String(ds.w||"").split(",").map(x=>x.trim()).filter(Boolean), rm:{}, gs:null, goal:2, due:"fri"};   /* data-c 반 · data-w 단어(쉼표) — P1-D 📕 카드 「📌 이 단어로 숙제」(wkHwGo)도 이것으로 */ try{ SFX.click(); }catch(e){} whPaint(); setTimeout(()=>{ const b=document.querySelector("#adWh .a3X"); if(b) try{ b.focus({preventScroll:true}); }catch(e){} }, 60); return; }
    if(!wh) return;
    if(a==="whX"){ whClose(); return; }
    if(a==="whGo"){ whGo(); return; }
    if(a==="whM") wh.m=el.dataset.m==="g"?"g":"w";
    else if(a==="whT"){ wh.t=el.dataset.t||""; wh.rm={}; wh.gs=null; }
    else if(a==="whRm") wh.rm[el.dataset.w]=1;
    else if(a==="whBack") wh.rm={};
    else if(a==="whG"){ const id=el.dataset.g, L=(wh.gs||[]).slice(), i=L.indexOf(id); if(i>=0) L.splice(i,1); else if(L.length<12) L.push(id); wh.gs=L; }
    else if(a==="whGoal") wh.goal=+el.dataset.n||2;
    else if(a==="whDue") wh.due=el.dataset.v||"fri";
    wh.say=null; try{ SFX.click(); }catch(e){} whPaint(); }
  function whGo(){ if(!wh || wh.busy) return; const T=HyBoss.teams(), t=whTeam(), tn=T[t] ? String(T[t].n||"").trim() : "", due=whDue(wh.due), W=wh;
    const say=(m, bad)=>{ if(wh!==W) return; W.say=[m, !!bad]; const p=$("adWhMsg"); if(p){ p.textContent=m; p.className="whMsg"+(bad?" bad":""); } };
    const fin=(ok, txt)=>{ W.busy=false; if(wh!==W) return; if(ok){ whClose(); msg(txt, true); keepScroll=true; draw(); after(); } else whPaint(); };
    if(W.m!=="g"){ const ws=whWords(t).filter(w=>!W.rm[w]); if(!t || !ws.length) return say("단어가 없어요", true);
      W.busy=true; W.say=["숙제 내는 중…", false]; whPaint();
      HyNowT.hwWords({ws, team:t, title:"틀린 단어 "+ws.length+"개", due}, (m,g)=>say(m, g===false)).then(ok=>fin(ok, "📌 "+tn+"에 단어 숙제를 냈어요 (단어 "+ws.length+"개 · 두 번 맞히기) — 아이 Daily 30 맨 위에 보여요"), ()=>fin(false));
      return; }
    const G=whGram(t), gids=(W.gs||[]).filter(id=>G.rows.some(x=>x.g.id===id) && Gram.get(id)).slice(0,12); if(!t || !gids.length) return say("단원을 하나 넘게 골라 주세요", true);
    W.busy=true; W.say=["숙제 내는 중…", false]; whPaint();
    const c={id:"g"+Date.now().toString(36), on:1, kind:"gram", set:"@gram", team:t, gids, goal:W.goal|0||2, due, title:gids.map(id=>Gram.get(id).t).join(" · ").slice(0,30), at:Date.now()};
    HyNowT.hwFresh().then(()=>{ if(HyHW.rdErr){ say("⚠️ 숙제 목록을 못 읽어서 안 냈어요 — 와이파이를 확인하고 다시 눌러 주세요", true); return false; }   /* (P1 고침) 읽는 중이면 기다림 · 이 숙제 칸만 씀 (HyNowT.hwPut) */
      const old=(HyHW.L||[]).filter(x=>x.on && HyHW.isG(x) && !x.kid && (x.team||"all")===t), next=(HyHW.L||[]).filter(x=>x.on && old.indexOf(x)<0).concat([c]);
      return HyNowT.hwPut(next, c, old).then(()=>HyHW.verify(c.id, true)).then(v=>{ if(!v){ const er=(()=>{ try{ return FB.lastErr(); }catch(e){ return null; } })(); say("⚠️ 문법 숙제가 서버에 저장되지 않았어요"+(er && er.e ? " (오류 "+er.e+")" : "")+" — 와이파이를 확인하고 다시 눌러 주세요", true); return false; }
        HyHW.L=next; HyHW._at=Date.now(); return true; }); }, ()=>false).then(ok=>fin(ok, "📒 "+tn+"에 문법 숙제를 냈어요 (단원 "+gids.length+"개 · 단원마다 ★"+c.goal+") — 아이 Daily 30 맨 위에 보여요"), ()=>fin(false)); }
  function body(){
    if(!ok) return pinBox();
    const mgrOpen=(()=>{ const v=v2Pref("mgr"); return v==null ? !PH() : !!v; })();   /* (v735) 🏫 반 관리 = 휴대폰은 접힘 · PC·패드는 펼침 (이 기기에 기억) */
    const f={today:todayPane, now:nowPane, class:()=>kidsShell()+'<details class="adCard full a2Mgr" id="a2Mgr"'+(mgrOpen?' open':'')+'><summary>🏫 반 관리 · 아이 넣기 · 여러 명 보석 <small>'+Object.keys(HyBoss.teams()).length+'반 · '+Object.keys(HyBoss.kids()).length+'명</small></summary><div class="a2MgrIn">'+team()+'</div></details>'+(PH() ? '<div class="full adFabW"><button class="adFab" type="button" data-ad="tmOpenAdd" aria-label="반 만들기 · 아이 넣기">＋</button></div>' : ''),
      rec:recPane,
      prize:prizePane, send:sendPane, work:workPane, chat:chatPane, set:setPane}[tab]||nowPane;
    if(tab==="class") try{ loadTags(); }catch(e){}   /* (v753 P1-F) 🏷 카드가 ⚙️ 설정으로 갔어도 👥 아이들 줄 「#태그」 · 아이 한 장 태그는 그대로 (예전엔 이 탭의 태그 카드가 불러옴) */
    return '<div class="adPane wide adP_'+tab+'">'+segBar()+(tab==="set" ? '<div class="full adSetH">⚙️ 설정</div>' : '')+f()+'</div>';
  }
  /* 탭을 열 때 필요한 것 불러오기 */
  function after(){ if(needSrv()) check(); if(tab==="rec"){ HyDay.load(HyDay.day||HyDay.key()).then(()=>{ if(tab==="time"){ keepScroll=true; draw(); } }); }
    clearInterval(after.ch); if(tab==="chat"){ HyChatT.tk=tk; if(HyChatT.L!==null && Date.now()-(HyChatT.at||0)>20000 && !HyChatT.busy) HyChatT.load();   /* (v757) 채팅 탭 = 열 때 새로 · 보고 있는 동안 1분마다(오늘 · 글 쓰는 칸이 없을 때만) */
      after.ch=setInterval(()=>{ const C=HyChatT; if(tab!=="chat" || !$("shAdmin").classList.contains("on")){ clearInterval(after.ch); return; } if(document.hidden || C.busy || C.d || C.del || C.rk || C.gForm || C.nameAsk) return; const sc=$("shAdmin").querySelector(".sheetIn"); if(sc && sc.scrollTop>600) return; C.load(); }, 60000); }
    if(repTab()){ loadRep(); try{ HyBoss.refresh(true).then(()=>Promise.all([HyExam.loadLast(), HyDay.load(HyDay.key()), HyHW.check(true)])).then(()=>{ if(repTab() && $("shAdmin").classList.contains("on")){ keepScroll=true; draw(); } }, ()=>{}); }catch(e){} }
    if(tab==="work") Promise.all([HyExam.check(true), HyHW.check(true)]).then(()=>{ if(tab==="work") draw(); });
    if(repTab()){ const t0=tab;   /* (v735) 숙제 끝낸 아이 — 🏠 오늘 · 👥 아이들 표 (열 때마다 새로) · (P1 고침) 시트 반 기록을 쓰는 다른 탭도 = 🏠 숫자가 탭마다 같게 (그 탭은 숫자만) */
      HyHW.check(true).then(()=>Promise.all((HyHW.L||[]).filter(c=>c && c.on).map(c=>FB.get("/hy/hw/res/"+c.id).then(R=>{ HyHW._R[c.id]=R||{}; }, ()=>{})))).then(()=>{ if(tab!==t0 || !$("shAdmin").classList.contains("on")) return; if(tab==="class"){ paintTeam(); } else if(tab==="today"){ keepScroll=true; draw(); } else tabNums(); }, ()=>{}); }
    try{ FB.ready().then(()=>connPaint(), ()=>connPaint()); }catch(e){} }
  let sendWho="";
  const needSrv=()=>tab==="now"||tab==="class"||tab==="rec"||tab==="prize"||tab==="send"||tab==="today"||tab==="chat"||(tab==="set" && /^(key|rlv|tag)$/.test(sub));   /* (v753 P1-F) 🏆 · 🏷 도 ⚙️ 설정 */
  /* (v306) 알림은 화면 아래 떠오르는 글 (긴 화면 맨 아래 칸은 안 보였다) */
  function msg(t, good){ const m=$("adMsg"); if(m){ m.textContent=t; m.classList.toggle("good", !!good); }
    let el=$("adToast"); if(!el){ el=document.createElement("div"); el.id="adToast"; el.className="adToast"; document.body.appendChild(el); }
    el.textContent=t; el.className="adToast on"+(good===true?" good":good===false?" bad":""); clearTimeout(msg._t); msg._t=setTimeout(()=>{ el.className="adToast"; }, 2600); }
  function draw(){ const ph=PH();
    const sc=$("shAdmin").querySelector(".sheetIn"), top=sc?sc.scrollTop:0, casc=!keepScroll && draw._k!==tab+"|"+sub; draw._k=tab+"|"+sub; if(sc) sc.classList.toggle("okd", !!ok); $("shAdmin").classList.toggle("adPh", !!(ok && ph)); const wd=!!(ok && !ph && wide()); $("shAdmin").classList.toggle("adWd", wd);   /* (v753 P1-H) 1100 넘음 = 왼쪽 세로 레일 + 두 칸 */
    const tb=$("adTabs"); tb.style.display = ok ? "" : "none"; try{ $("adLockBtn").style.display = $("adGearBtn").style.display = ok ? "" : "none"; $("adGearBtn").classList.toggle("on", tab==="set"); }catch(e){}
    const NS = ok ? tabNs() : null;   /* (v735) 🏠 숫자 = 할 일 + 챙길 아이 남음 · (v753 P1-F) + 새 기기 승인 · 📝 숙제·시험 · 🎁 보상 숫자 · ⚙️ 빨간 점 */ try{ $("adGearBtn").classList.toggle("dot", !!(NS && (NS.ap>0 || NS.cs==="r"))); }catch(e){}
    tb.innerHTML = ok ? TABS.map(([k,i,t])=>'<button role="tab" data-ad="tab" data-t="'+k+'" class="'+(k===grp(tab)?'on':'')+'" aria-selected="'+(k===grp(tab))+'"><span>'+i+'</span>'+t+tabN(k, NS)+'</button>').join('')
      +(wd ? '<i class="adRailSp" aria-hidden="true"></i><button type="button" class="rx'+(tab==="set"?' on':'')+(NS && (NS.ap>0 || NS.cs==="r")?' dot':'')+'" data-ad="tab" data-t="set" title="설정 (연결 · 계정 · 랭킹 단계 · 태그 · 이 기기 · 고치기 · 옮기기)"><span>⚙️</span>설정</button><button type="button" class="rx" data-ad="lock" title="관리자 잠그기"><span>🔒</span>잠그기</button>' : '') : '';   /* (v753 P1-H) 레일 아래 ⚙️ 설정(빨간 점 = 머리 줄 톱니와 같은 셈) · 🔒 잠그기 */
    const nv=$("adNav"); if(nv) nv.innerHTML = ok && ph ? TABS.map(([k,i,t])=>{ const on=k===grp(tab); return '<button role="tab" data-ad="tab" data-t="'+k+'" class="'+(on?'on':'')+'" aria-selected="'+on+'"><span>'+i+'</span>'+t+tabN(k, NS)+'</button>'; }).join('') : '';
    connPaint(); try{ HyNowT.band(nowBr()); }catch(e){ console.error(e); }   /* (v753 P1-C) 🟢 지금 접속 띠 (머리 줄 밑 · 모든 탭) */
    $("adBody").innerHTML=body(); const p=$("adPin"); if(p) setTimeout(()=>{ try{ p.focus(); }catch(e){} },50);
    wire(); try{ accAll(casc && ok); tabInd(); jump(); tblFit(); }catch(e){ console.error(e); } if(sc && keepScroll) sc.scrollTop=top; keepScroll=false; kidSheet(); }
  /* (v629) 📊 기록 탭 맨 위 = 카드 바로가기 (누르면 그 카드로 · 접혀 있으면 펼침) */
  function jump(){ const W=document.querySelector("#adBody .adJumpW"); if(!W) return; const C=[...document.querySelectorAll("#adBody .adCard")].filter(c=>c.offsetParent!==null || c.closest(".full"));
    const lab=c=>{ const h=c.querySelector(":scope > h3, :scope > summary"); if(!h) return ""; let t=""; h.childNodes.forEach(n=>{ if(n.nodeType===3 || (n.nodeType===1 && !/^(SMALL|BUTTON|I|EM)$/.test(n.tagName))) t+=n.textContent; }); return t.replace(/\s+/g," ").replace(/\s*·.*$/,"").trim().slice(0,14); };
    const L=C.map((c,i)=>[i, lab(c)]).filter(x=>x[1]); if(L.length<3){ W.innerHTML=""; return; }
    W.innerHTML='<nav class="adJump">'+L.map(x=>'<button data-jmp="'+x[0]+'">'+esc(x[1])+'</button>').join('')+'</nav>';
    W.onclick=e=>{ const b=e.target.closest("[data-jmp]"); if(!b) return; const c=C[+b.dataset.jmp]; if(!c) return; if(c.classList.contains("shut")){ const h=c.querySelector(":scope > h3"); if(h) h.click(); } if(c.tagName==="DETAILS") c.open=true; try{ c.scrollIntoView({behavior:"smooth", block:"start"}); }catch(er){ c.scrollIntoView(); } }; }
  let keepScroll=false;
  /* (v548) 사용자: "관리자 창 편의성 싹 · 촤라락 펼치고 · 이쁘게" — 카드 제목을 누르면 접고 펼침 (이 기기에 기억) · 모두 펼치기·접기 · 탭 바꿀 때 카드가 차례로 · 탭 밑판이 미끄러짐 */
  const ACC_K="hyeng_admin_acc", ACC_SHUT=/마을대화|보상현황|태그|학부모문자|최근수업|많이틀린단어/;   /* (v629) 주간 보스는 🎁 보상 탭 첫 카드라 펼침 */
  const accGet=()=>{ try{ return JSON.parse(localStorage.getItem(ACC_K))||{}; }catch(e){ return {}; } };
  const accKey=h=>{ let t=""; h.childNodes.forEach(n=>{ if(n.nodeType===3 || (n.nodeType===1 && !/^(SMALL|BUTTON|I)$/.test(n.tagName))) t+=n.textContent; }); return tab+":"+t.replace(/[\d\s·,]+/g,"").replace(/다른반|더/g,"").slice(0,18); };   /* (v558) '다른 반 시험 더 열기' 로 제목이 바뀌어도 같은 칸 */
  function accOne(sec, S){ if(sec.querySelector(":scope > .adAcc") || sec.closest(".adForm,.adP_send") || sec.parentElement.closest(".adCard") || /\b(exCur|hwCur|noAcc)\b/.test(sec.className)) return;
    const h=sec.querySelector(":scope > h3"); if(!h || !h.nextSibling || h.querySelector("button,select,input,a")) return; sec.classList.remove("shut","anim","opening");   /* 제목 줄에 단추가 있는 카드(반 명단)는 그대로 */
    const w=document.createElement("div"), inn=document.createElement("div"); w.className="adAcc"; inn.className="adAccIn"; w.appendChild(inn);
    while(h.nextSibling) inn.appendChild(h.nextSibling); sec.appendChild(w); sec.classList.add("acc");
    const k=accKey(h); sec.dataset.acc=k; let on0=false; try{ on0=!!(HyBoss.C||{}).on; }catch(e){} const st=S[k]; if(st===0 || (st==null && ACC_SHUT.test(k) && !(on0 && /보상현황/.test(k)))) sec.classList.add("shut");   /* 보스가 켜져 있으면 보상 현황표는 펼친 채로 */
    h.setAttribute("role","button"); h.tabIndex=0; h.setAttribute("aria-expanded", String(!sec.classList.contains("shut")));
    if(!h.querySelector(":scope > .adAccChev")){ const ch=document.createElement("i"); ch.className="adAccChev"; ch.setAttribute("aria-hidden","true"); h.appendChild(ch); } }
  function accSet(sec, open, save, noScroll){ if(!sec || !sec.classList.contains("acc") || open===!sec.classList.contains("shut")) return;
    sec.classList.add("anim"); sec.classList.toggle("shut", !open); sec.classList.toggle("opening", !!open); const h=sec.querySelector(":scope > h3"); if(h) h.setAttribute("aria-expanded", String(!!open));
    const done=()=>{ clearTimeout(sec._t); sec.classList.remove("anim","opening"); }, w=sec.querySelector(":scope > .adAcc");   /* (v558) QA: 느린 TV 에서 시간보다 애니가 늦으면 내용이 아래 카드 위로 비치던 것 → 애니 끝날 때 */
    if(w){ w.addEventListener("transitionend", function te(e){ if(e.target!==w) return; w.removeEventListener("transitionend", te); done(); }); } clearTimeout(sec._t); sec._t=setTimeout(done, 1500);
    if(save){ const S=accGet(); S[sec.dataset.acc]=open?1:0; try{ localStorage.setItem(ACC_K, JSON.stringify(S)); }catch(e){} }
    if(open && !noScroll) setTimeout(()=>{ try{ const sc=$("shAdmin").querySelector(".sheetIn"), r=sec.getBoundingClientRect(), rs=sc.getBoundingClientRect(), hd=(sc.querySelector(".adTop")||{}).offsetHeight||90; if(r.bottom>rs.bottom-10) sc.scrollBy({top:Math.min(r.bottom-rs.bottom+16, r.top-rs.top-hd-10), behavior:"smooth"}); }catch(e){} }, 380); }   /* (v558) QA: 머리 줄 높이만큼 남김 */   /* 펼친 칸이 화면 아래로 숨으면 살짝 올려 줌 */
  function accAll(casc){ const B=$("adBody"); if(!B || !ok) return; const S=accGet(); B.querySelectorAll("section.adCard").forEach(s=>accOne(s, S));
    const P=B.querySelector(".adPane"); if(!P) return; const n=B.querySelectorAll("section.adCard.acc").length;
    if(n>=3 && !$("adAccBar") && !/^(work|prize|send|chat)$/.test(tab)){ const bar=document.createElement("div"); bar.id="adAccBar"; bar.className="adAccBar full"; bar.innerHTML='<button class="mini" type="button" data-acc="1">▾ 모두 펼치기</button><button class="mini" type="button" data-acc="0">▸ 모두 접기</button>'; const f=P.querySelector(":scope > .adSetH, :scope > .adSub, :scope > .adBackH"), rv=P.querySelector(':scope > .a2RcV[data-rv="today"]');
      if(rv) rv.insertBefore(bar, rv.firstChild); else f ? f.after(bar) : P.insertBefore(bar, P.firstChild); }   /* (v753 P1-A) 📊 기록 = 「오늘」 보기 안에만 (#adBody 의 has 선택자 대신 · 옛 사파리) */
    if(casc){ let i=0; [...P.children].forEach(c=>{ (c.classList.contains("adCol") ? [...c.children] : [c]).forEach(x=>{ if(x.id==="adAccBar") return; x.classList.add("cI"); x.style.setProperty("--ci", Math.min(i++, 12)); }); });
      P.classList.remove("casc"); void P.offsetWidth; P.classList.add("casc"); clearTimeout(accAll._t); accAll._t=setTimeout(()=>{ P.classList.remove("casc"); }, 1400); } }
  /* (v753 P1-A) 1-7 ③ 휴대폰(가로 640 이하)에서 칸이 많은 표(.adTbl — 6칸 넘음 · 옆으로 넘침)는 줄마다 카드로: 첫 칸 = 이름 크게 · 나머지 「머리 값」 2칸 격자 ·
     빈 값(- —)은 빼고 긴 값은 한 줄 전체 (머리 글자는 칸마다 data-h · 모양은 css/admin.css .adTbl.stk). PC·패드는 그대로 */
  function tblFit(root){ root=root||$("adBody"); if(!root) return; const nar=narrow();
    root.querySelectorAll(".adTbl").forEach(w=>{ const t=w.querySelector("table"); if(!t || !t.rows.length) return;
      if(!nar){ if(w.classList.contains("stk")) w.classList.remove("stk"); return; }
      const hr=t.rows[0]; if(!hr.querySelector("th")) return;
      const H=[...hr.cells].map(c=>c.textContent.replace(/\s+/g," ").trim()), many=H.length>6 || w.classList.contains("stk") || (w.offsetParent!==null && t.scrollWidth>w.clientWidth+2);
      if(!many) return;
      if(w._fit!==t.rows.length+"|"+H.join("|")){ w._fit=t.rows.length+"|"+H.join("|"); hr.classList.add("hd");
        [...t.rows].slice(1).forEach(r=>[...r.cells].forEach((c,i)=>{ if(!i) return; const v=c.textContent.replace(/\s+/g," ").trim(); c.setAttribute("data-h", H[i]||""); c.classList.toggle("e", !v || /^[-—–]+%?$/.test(v)); c.classList.toggle("w", (H[i]||"").length+v.length>16); })); }
      w.classList.add("stk"); }); }
  function tabInd(){ const tb=$("adTabs"); if(!tb) return; let i=tb.querySelector(":scope > .adTabInd"); const on=tb.querySelector("button.on");
    if(!on){ tb.classList.remove("ind"); if(i) i.remove(); return; } if(!on.offsetWidth){ requestAnimationFrame(tabInd); return; }
    if(!i){ i=document.createElement("i"); i.className="adTabInd"; tb.insertBefore(i, tb.firstChild); }
    const vt=$("shAdmin").classList.contains("adWd"), tr=v=>(vt ? "translateY(" : "translateX(")+v+"px)";   /* (v753 P1-H) 넓은 화면 = 세로 레일 → 밑판도 위아래로 */
    if(tabInd.v!==vt){ tabInd.v=vt; tabInd.x=null; } const x=vt ? on.offsetTop : on.offsetLeft, w=vt ? on.offsetHeight : on.offsetWidth, px=tabInd.x; i.style.width=vt ? "" : w+"px"; i.style.height=vt ? w+"px" : "";
    if(px!=null && px!==x){ i.style.transition="none"; i.style.transform=tr(px); void i.offsetWidth; i.style.transition=""; } i.style.transform=tr(x); tabInd.x=x; tb.classList.add("ind"); }
  /* (v753 P1-H · 시안 P1-6) PC · 가로 패드(폭 1100 넘음 · 휴대폰 모양 아님) — 왼쪽 세로 레일(#adTabs) + 본문 + 오른쪽 칸 440(아이 한 장 · 지금 접속 판)
     자리는 css/admin.css #shAdmin.adWd (그리드 · 레일은 붙는 머리 줄 안 · 오른쪽 칸은 sticky) · 여기서는 class 와 높이 값(--adTopH · --adInH)만
     🏠 오늘 = 챙길 아이 | 지금 접속(늘 붙음) · 👥 아이들 · 📊 기록 = 목록 | 고른 아이 · 그 밖 탭 = 한 칸(띠를 누르면 오른쪽에 판) · 1100 아래는 예전 그대로(서랍 · 가운데 한 장) */
  function wide(){ try{ return !PH() && matchMedia("(min-width:1100px)").matches; }catch(e){ return false; } }
  function wdVars(){ const S=$("shAdmin"), sc=S && S.querySelector(".sheetIn"), tp=S && S.querySelector(".adTop"); if(!sc || !tp) return; const a=tp.offsetHeight+"px", b=sc.clientHeight+"px";
    if(S.style.getPropertyValue("--adTopH")!==a) S.style.setProperty("--adTopH", a); if(S.style.getPropertyValue("--adInH")!==b) S.style.setProperty("--adInH", b); }
  function wdFit(){ if(wdFit._in) return; wdFit._in=1; try{ const S=$("shAdmin"); if(!S) return; const wd=!!(ok && S.classList.contains("on") && wide()), ks=$("adKidSh"), kOn=!!(ks && !ks.hidden), tch=wdFit._t!==tab; wdFit._t=tab;
      if(wd!==S.classList.contains("adWd") && S.classList.contains("on")){ wdFit._in=0; draw(); return; }   /* 1100 을 넘나들면 탭 줄부터 다시 */
      if(ks) ks.classList.toggle("wd2", wd); if(wd && !HyNowT.B) HyNowT.B=nowBr();
      if(wd){ if(kOn){ if(HyNowT.pan) HyNowT.show(false); } else if(tab==="today"){ if(!HyNowT.pan) HyNowT.show(true); } else if(tch && HyNowT.pan) HyNowT.show(false); }   /* 오른쪽 칸 = 아이 한 장 먼저 · 🏠 오늘은 판 · 다른 탭으로 가면 판 닫음 */
      else if(wdFit._w && HyNowT.pan && HyNowT.dock) HyNowT.show(false);   /* 넓은 화면에서 좁아짐 → 붙어 있던 판은 닫음 */
      wdFit._w=wd; const ns=$("adNowSh"), pOn=!!(ns && !ns.hidden); if(ns) ns.classList.toggle("td", wd && tab==="today");
      S.classList.toggle("adR2", wd && (kOn || pOn)); if(wd){ wdVars(); if(!wdFit._ro && window.ResizeObserver){ try{ wdFit._ro=new ResizeObserver(()=>{ if(S.classList.contains("adWd")) wdVars(); }); wdFit._ro.observe(S.querySelector(".adTop")); wdFit._ro.observe(S.querySelector(".sheetIn")); }catch(e){} } }
    }catch(e){ console.error(e); } finally{ wdFit._in=0; } }
  (function(){ const B=$("adBody");
    B.addEventListener("click", e=>{ const ab=e.target.closest("[data-acc]"); if(ab && ab.closest("#adAccBar")){ const v=ab.dataset.acc==="1", S=accGet(); B.querySelectorAll("section.adCard.acc").forEach((s,i)=>{ setTimeout(()=>accSet(s, v, false, true), i*45);   /* (v558) QA: 모두 펼치기가 화면을 맨 아래로 끌고 가던 것 */ S[s.dataset.acc]=v?1:0; }); try{ localStorage.setItem(ACC_K, JSON.stringify(S)); }catch(e){} return; }
      const h=e.target.closest("section.adCard.acc > h3"); if(!h || e.target.closest("button,a,input,select,label,textarea,[data-ad]")) return; try{ SFX.click(); }catch(x){} const s=h.parentElement; accSet(s, s.classList.contains("shut"), true); });
    B.addEventListener("keydown", e=>{ if((e.key==="Enter"||e.key===" ") && e.target.matches && e.target.matches("section.adCard.acc > h3")){ e.preventDefault(); const s=e.target.parentElement; accSet(s, s.classList.contains("shut"), true); } });
    try{ let q=0; new MutationObserver(()=>{ if(q) return; q=requestAnimationFrame(()=>{ q=0; accAll(false); tblFit(B); }); }).observe(B, {childList:true, subtree:true}); }catch(e){}
    addEventListener("resize", ()=>{ if($("shAdmin").classList.contains("on")){ wdFit(); tabInd.x=null; tabInd(); } }); })();   /* (v753 P1-H) 1100 을 넘나들면 레일 ↔ 위 탭 */
  /* 입력 칸 연결 (글자 수 · 조치 종류별 안내 · 값 목록) */
  /* (v341) 마지막에 고른 책·Stage·방식 기억 (배틀 · 레이드 · 시험 · 숙제) — 이 기기에 */
  const PREF_K="hyeng_admin_pref", PREF=["adRrSet","adRrBk","adRrFrom","adRrTo","adRrDur","adRrMode","adRrDiff","adBtCls","adRdCls","adBtSet","adBtFrom","adBtTo","adBtDur","adBtLvl","adBtMode","adBtGoal","adRdBook","adRdBoss","adRdHp","adExTeam","adExRng","adExSet","adExFrom","adExTo","adExP","adExN","adExMode","adHwTeam","adHwSet","adHwFrom","adHwTo","adHwGoal","adHwDue"];
  function prefs(){ let P={}; try{ P=JSON.parse(localStorage.getItem(PREF_K))||{}; }catch(e){}
    PREF.forEach(id=>{ const el=$(id); if(!el || el._pf) return; el._pf=1;
      if(P[id]!=null && [...(el.options||[])].some(o=>o.value===P[id])){ el.value=P[id]; try{ el.dispatchEvent(new Event("change")); }catch(e){} }
      el.addEventListener("change", ()=>{ let Q={}; try{ Q=JSON.parse(localStorage.getItem(PREF_K))||{}; }catch(e){} Q[id]=el.value; try{ localStorage.setItem(PREF_K, JSON.stringify(Q)); }catch(e){} }); }); }
  function wire(){
    setTimeout(prefs, 0);
    setTimeout(()=>{ try{ [["adBtSet","adBtFrom","adBtTo"],["adRrBk","adRrFrom","adRrTo"],["adExSet","adExFrom","adExTo"],["adHwSet","adHwFrom","adHwTo"]].forEach(a=>StgPick.attach(a[0], a[1], a[2])); }catch(e){ console.error(e); } }, 0);   /* (v348) Stage 눌러 고르기 (prefs 다음) */
    setTimeout(()=>{ try{ nowRng(); }catch(e){ console.error(e); } }, 0);   /* (v698) ④ 어느 범위? (배틀 범위에서 시작) */
    if(ok && tab==="send" && sendWho){ const w=$("adWho"); if(w){ w.value=sendWho; try{ w.focus(); }catch(e){} } sendWho=""; }
    if(ok && tab==="set"){ const rq=$("adRlvQ"); if(rq) rq.addEventListener("input", ()=>{ rlvQ=rq.value; keepScroll=true; const p=rq.selectionStart; draw(); const n=$("adRlvQ"); if(n){ n.focus(); try{ n.setSelectionRange(p,p); }catch(e){} } });
      document.querySelectorAll("#adBody select[data-rlv]").forEach(sl=>sl.addEventListener("change", ()=>rlvSave([sl.dataset.rlv], sl.value))); }   /* (v631) 🏆 랭킹 단계 */
    if(ok && (tab==="set"||tab==="now")){ const tq=$("adTagQ"); if(tq) tq.addEventListener("input", ()=>{ tagQ=tq.value; keepScroll=true; const p=tq.selectionStart; draw(); const n=$("adTagQ"); if(n){ n.focus(); try{ n.setSelectionRange(p,p); }catch(e){} } }); }   // (v404) 🏷 태그 찾기
    if(ok && tab==="class"){ const q2=$("a2Q"); if(q2) q2.addEventListener("input", ()=>{ kQ2=q2.value; paintKV2(); });   /* (v735) */
      const mg=$("a2Mgr"); if(mg) mg.addEventListener("toggle", ()=>v2Pref("mgr", mg.open ? 1 : 0)); }
    if(ok && tab==="class"){ const q=$("adTmQ"); if(q) q.addEventListener("input", ()=>{ tmQ=q.value; paintTeam(); }); const kq=$("adKQ"); if(kq) kq.addEventListener("input", ()=>{ kQ=kq.value; paintTeam(); });
      const to=$("adTmTo"); if(to) to.addEventListener("change", ()=>{ tmTo=to.value; }); setTimeout(paintTeam, 0); }   /* (v340) */
    if(ok && tab==="now"){ setTimeout(paintTiles, 30); bindTiles(); wrapRng(); const F=$("adForms"); if(F) F.addEventListener("change", ()=>setTimeout(paintTiles, 0)); rmSync(true); } else if(!rmBand()) rmSync(false);   // (v395) 📡 · (v753 P1-E) 🟢 띠 칩이 있으면 다른 탭에서도 계속 들음
    try{ if(ok && tab==="work"){ HyExam.wire(()=>{ keepScroll=true; draw(); }); HyHW.wire(); } else HyExam.unlisten(); }   /* (v330) 시험 여러 개 — 시험마다 결과 listen */catch(e){ console.error(e); }
    const bs=$("adBtSet"); if(bs){ const fill=()=>{ const L=Study.lessons(bs.value), o=L.map((x,i)=>'<option value="'+i+'">Stage '+Study.stageNo(bs.value,x.n)+(x.fin?' 🚩':'')+'</option>').join(''); $("adBtFrom").innerHTML=o; $("adBtTo").innerHTML=o; $("adBtTo").value=String(Math.min(L.length-1, 3)); };
      bs.addEventListener("change", fill); fill(); }   // (v304) 교실 배틀 Stage 범위
    const rb=$("adRrBk"); if(rb){ const fill=()=>{ const L=Study.lessons(rb.value), o=L.map((x,i)=>'<option value="'+i+'">Stage '+Study.stageNo(rb.value,x.n)+(x.fin?' 🚩':'')+'</option>').join(''); $("adRrFrom").innerHTML=o; $("adRrTo").innerHTML=o; $("adRrTo").value=String(Math.min(L.length-1, 3)); };
      rb.addEventListener("change", fill); fill(); const rs=$("adRrSet"), sh=()=>{ const g=$("adRrStg"); if(g) g.style.display = rs.value==="stg" ? "" : "none"; }; if(rs){ rs.addEventListener("change", sh); sh(); setTimeout(sh, 0); } }   // (v409) 달리기 레이스 Stage 범위
    const t=$("adNtText"); if(t){ const c=()=>{ $("adNtCnt").textContent=t.value.length; }; t.addEventListener("input", c); c(); }
    const k=$("adKind"); if(k){ const fill=()=>{ const K=KINDS.find(x=>x[0]===k.value)||KINDS[0], v=$("adVal"), dl=$("adValList");
        const L={items:OUTFITS.concat(TRAILS, HITS).filter(o=>o.id).map(o=>[o.id, o.name||o.id]), ch:CHARACTERS.map(c=>[c.id, c.name])};
        v.placeholder=K[2]; const src = (k.value==="선물"||k.value==="회수"||k.value==="환불회수") ? L.items : k.value==="캐릭터" ? L.ch : [];
        dl.innerHTML=src.map(([id,nm])=>'<option value="'+esc(id)+'">'+esc(nm)+'</option>').join(""); };
      k.addEventListener("change", fill); fill(); k.addEventListener("change", ()=>{ const v=$("adVal"); if(v) v.value=""; sendLab(); }); ["adWho","adVal"].forEach(id=>{ const e=$(id); if(e) e.addEventListener("input", sendLab); }); sendLab(); }
  }
  /* (v788) 📮 단추에 「누구에게 무엇」을 그대로 적음 — 잘못 보내는 일을 줄임 */
  function sendLab(){ const b=$("adSendGo"), w=$("adWho"), k=$("adKind"), v=$("adVal"); if(!b || !w || !k || !v) return; const who=whoK==="all" ? "모두" : w.value.trim(), val=v.value.trim(), K=KINDS.find(x=>x[0]===k.value)||KINDS[0];
    const what = k.value==="보석" ? (/^[+-]?\d+$/.test(val) ? "💎 "+(/^[+-]/.test(val) ? "" : "+")+val : "") : val || k.value==="이름권" ? K[1]+(val ? " "+val : "") : ""; const ok=!!who && !!what;
    b.classList.toggle("rdy", ok); b.textContent = ok ? "📮 "+who+"에게 "+what+" 보내기" : "📮 보내기"; const q=$("adSendQ"); if(q) q.textContent = ok ? "" : !who && !what ? "누구에게 · 무엇을 보낼지 골라 주세요" : !who ? "누구에게 보낼지 골라 주세요" : "무엇을 보낼지 골라 주세요";
    document.querySelectorAll(".adWhoPick .adKid").forEach(x=>x.classList.toggle("on", whoK==="nick" && x.dataset.n===who)); document.querySelectorAll("#adValQ .mini").forEach(x=>x.classList.toggle("go", k.value==="보석" && x.dataset.v===val)); }
  /* 서버 확인: GET notice=1 (v2 이상이면 notices 가 온다) + 열쇠 확인 POST check */
  function check(force){
    if(!Online.on()) return;
    if(srv && !force && Date.now()-srv.at<30000) return;
    srv = srv || null;
    Notice.fetch(true).then(j=>{
      srv = {v: j ? (j.v||0) : -1, notices: j ? j.notices : [], key:null, at:Date.now()};
      if(srv.v>0) try{ localStorage.setItem(SRVV, String(srv.v)); }catch(e){}   /* (v753 P1-A) 마지막으로 안 서버 버전 */
      if(srv.v<=0 || !tk){ if(ok && needSrv()) draw(); else connPaint(); return; }
      return Online.submit({type:"check", tk}).then(r=>{ srv.key = r && r.ok ? "ok" : (r && r.err) || "nokey"; srv.legacy = !!(r && r.ok && r.legacy); srv.off = !!(r && r.off);   /* (v722) 옛 열쇠인지 */ if(ok && needSrv()){ keepScroll=true; draw(); } else connPaint(); if(repTab()) loadRep(); });
    });
  }
  function post(rec, done){
    if(!ready()) return msg("서버 설정이 먼저 필요해요 (아래 설정 방법)");
    msg("보내는 중…"); if(rec && rec.type==="actAdd"){ const k=rec.k; rec=Object.assign({}, rec, {who:rec.dev ? rec.who : toWho(rec.who, k)}); delete rec.k; delete rec.dev; }
    Online.submit(Object.assign({tk}, rec)).then(r=>{
      if(r && r.ok){ done && done(r); }
      else if(r && (r.err==="nokey"||r.err==="badkey")){ srv.key=r.err; keepScroll=true; draw(); msg("서버 열쇠를 확인해 주세요"); }
      else msg("보내지 못했어요. 인터넷을 확인하고 다시 눌러 주세요");
    });
  }
  let ntDays=7, whoK="nick", armK="", armAt=0, undo=null;
  function undoMsg(t){ msg(t, true); const m=$("adMsg"); if(m){ m.innerHTML=esc(t)+' <button class="mini go" data-ad="undo">↩️ 되돌리기</button>'; m.classList.add("good"); } }
  function act(a, el){ if(ok) ss(SK,String(Date.now()));   // (v308) 쓰는 동안은 10분 잠금이 안 걸리게
    if(a==="pin"){ AdmPin.go(); return; }
    if(a==="chcode"){ AdmPin.redeem(); return; } if(a==="chopen"){ AdmPin.chOpen(); return; }   /* (v754 P4-J) 🧑‍🏫 채팅 권한 코드 (잠긴 화면 아래) */   /* (v753 P1-A) 맞으면 AdmPin 이 이 탭 10분 · 열쇠를 넣고 Admin.open() → open() 이 다시 읽음 */
    if(!ok) return;
    if(a==="dayPick"){ HyDay.load(el.dataset.d).then(()=>{ keepScroll=true; draw(); }); return; }   /* 📅 · ⏰ 같이 씀 */   // (v330) 📅 오늘 / 어제
    if(a==="hwExam" && tab==="work") wkSet("ex");   /* (v757) 📝 이 범위로 시험 → 시험 칸을 펴고 채움 */
    try{ const rd=()=>{ keepScroll=true; draw(); }; if(HyExam.act(a, el, msg, rd) || HyHW.act(a, el, msg, rd) || HyChatT.act(a, el) || HyNowT.act(a, el)) return; }catch(e){ console.error(e); }   // (v328) 📝 시험 · (v753 P1-C) 🟢 nw…
    if(a==="teAdd"){ const n=(($("adTeN")||{}).value||"").trim().slice(0,10); if(!n) return msg("반 이름을 넣어 주세요", false); if(Object.values(HyBoss.teams()).some(t=>t.n===n)) return msg("같은 이름의 반이 벌써 있어요", false); const id=FB.id(); FB.set("/hy/roster/t/"+id, {n, e:($("adTeE")||{}).value||"🦁"}); tmTo=id; $("adTeN").value=""; msg("「"+n+"」 반을 만들었어요 — 아래에서 아이를 넣어요", true); return; }
    if(a==="tmAdd"){ tmPut([el.dataset.n], tmTo); return; }
    if(a==="tmMany"){ const ta=$("adTmMany"), ns=((ta||{}).value||"").split(/[,\n]+/).map(x=>x.trim()).filter(Boolean); if(!ns.length) return msg("이름을 적어 주세요", false); tmPut(ns, tmTo); ta.value=""; return; }
    if(a==="kdJump"){ const x=HyBoss.kids()[el.dataset.k], j=el.dataset.j==="rlv" ? "rlv" : "tag"; if(!x) return; if(j==="rlv") rlvQ=String(x.n||""); else tagQ=String(x.n||""); tmPick=""; kidSheet(); tab="set"; sub=j; ss(TB,tab); ss("hyeng_admin_sub",sub); after(); draw(); try{ $("shAdmin").querySelector(".sheetIn").scrollTop=0; }catch(e){}   /* (v728) 📱 아이 자세히 → 그 아이 랭킹 단계 · 태그 줄 · (v753 P1-F) ⚙️ 설정 → 🏆 랭킹 단계 · 🏷 태그 칸으로 */
      setTimeout(()=>{ const q=$(j==="rlv"?"adRlvQ":"adTagQ"), c=q && q.closest(".adCard"); if(!c) return; if(c.classList.contains("shut")){ const h=c.querySelector(":scope > h3"); if(h) h.click(); } try{ c.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){} c.classList.add("adFlash"); setTimeout(()=>c.classList.remove("adFlash"), 1400); }, 120); return; }
    if(/^wh[A-Z]/.test(a)){ whAct(a, el); return; }
    if(/^mc[A-Z]/.test(a)){ mcAct(a, el); return; }   /* (v753 P1-G) 👥 명단·계정 카드 */
    if(a==="nocAll" || a==="rsClean" || a==="padClean"){ armK=""; fixGo(a); return; }   /* (v753 P1-G) 한 번 누르면 바로 + ↩️ 되돌리기 10초 (반 지우기 · 아이 빼기는 아래 두 번 그대로) */   /* (v753 P1-F) 📌 틀린 것으로 숙제 한 장 */
    if(a==="wkPick"){ try{ SFX.click(); }catch(e){} wkSet(el.dataset.v); return; }
    if(a==="segGo"){ const t2=el.dataset.t, v=el.dataset.v; if(v) v2Pref(t2==="rec" ? "rv" : "sd", v); if(t2!==tab){ tmPick=""; tab=t2; ss(TB,tab); try{ SFX.click(); }catch(e){} draw(); after(); return; } draw(); return; }
    if(a==="kCls"){ kCls=el.dataset.t||"all"; try{ SFX.click(); }catch(e){} const L=$("adTmList"); if(L) L._h=""; paintTeam(); return; }   // (v728) 📱 반 칩
    /* (v735) 🏠 오늘 · 👥 아이들 v2 */
    if(a==="v2Kid"){ tmPick=el.dataset.k||""; try{ SFX.click(); }catch(e){} kidSheet(); return; }
    if(a==="v2CareAll"){ careAll=true; keepScroll=true; draw(); return; }
    if(a==="v2Ok"){ const V=v2(); V.ok[el.dataset.k]=1; v2Put(V); try{ SFX.click(); }catch(e){} const x=HyBoss.kids()[el.dataset.k]; keepScroll=true; draw(); msg("「"+((x||{}).n||"")+"」 — 오늘은 챙길 아이에서 뺐어요 (아래 「다시 보기」)", true); return; }
    if(a==="v2Unhide"){ const V=v2(); V.ok={}; v2Put(V); keepScroll=true; draw(); return; }
    if(a==="v2Flt"){ kF=el.dataset.f||"all"; tab="class"; ss(TB,tab); tmPick=""; try{ SFX.click(); }catch(e){} draw(); try{ $("shAdmin").querySelector(".sheetIn").scrollTop=0; }catch(e){} after(); return; }
    if(a==="v2F"){ kF=el.dataset.f||"all"; try{ SFX.click(); }catch(e){} paintKV2(true); return; }
    if(a==="v2Rv"){ const v=el.dataset.v; v2Pref("rv", v); try{ SFX.click(); }catch(e){} document.querySelectorAll("#adBody .a2RcV").forEach(x=>{ x.hidden=x.dataset.rv!==v; }); document.querySelectorAll("#adBody .a2RcTop .a2Seg button").forEach(b=>b.classList.toggle("on", b.dataset.v===v)); tblFit(); return; }   /* (v736) 📊 기록 보기 (다시 그리지 않음) */
    if(a==="v2Rc"){ v2Pref("rc", el.dataset.c); try{ SFX.click(); }catch(e){} const W=document.querySelector('#adBody .a2RcV[data-rv="week"]'); if(W){ try{ W.innerHTML=recWeek(); }catch(e){ console.error(e); } } tnPaint(); return; }
    if(a==="tnRe"){ tnLoad(true); tnPaint(); return; }
    if(a==="tnSo"){ tnSort=el.dataset.s; try{ SFX.click(); }catch(e){} tnPaint(); return; }
    if(a==="wkSw"){ const o=Math.max(0, Math.min(wkMax(), +el.dataset.o||0)); if(el.dataset.c==="w") wkW=o; else wkA=o; try{ SFX.click(); }catch(e){} const W=document.querySelector('#adBody .a2RcV[data-rv="week"]'); if(W){ try{ W.innerHTML=recWeek(); }catch(e){ console.error(e); } } return; }   /* (v753 P1-D) [‹ 지난주 | 이번 주 ›] */
    if(a==="wkHw"){ wkHwGo(el); return; }   /* (v753 P1-D) 📌 이 단어로 숙제 → P1-F 한 장 */
    if(a==="v2Sort"){ const s0=el.dataset.s||"care"; kSort = kSort===s0 ? "care" : s0; v2Pref("sort", kSort); try{ SFX.click(); }catch(e){} paintKV2(true); return; }
    if(a==="tmPick"){ const k=el.dataset.k; if(selMode){ sel[k]=!sel[k]; try{ SFX.click(); }catch(e){} paintTeam(); return; } tmPick = tmPick===k ? "" : k; const L=$("adTmList"); if(L) L._h=""; if(tab==="class") paintTeam(); else kidSheet(); return; }
    /* (v395) 👥 아이 카드 — 💎 두 번 누르면 +10 · ☑ 여러 명 골라 한 번에 보석 */
    if(a==="kdGem1"){ const k=el.dataset.k, x=HyBoss.kids()[k]; if(!x) return; if(!(gArm===k && Date.now()-gArmAt<5000)){ gArm=k; gArmAt=Date.now(); paintTeam(); setTimeout(()=>{ if(gArm===k && Date.now()-gArmAt>=4900){ gArm=""; paintTeam(); } }, 5000); return; }
      gArm=""; paintTeam(); if(!ready()) return msg("서버 열쇠가 ✅ 이어야 보낼 수 있어요 (⚙️ 설정 → 🔑)", false);
      post({type:"actAdd", who:HyBoss.plainN(x.n), k, kind:"보석", value:"+10", memo:"선생님 칭찬 💎"}, ()=>msg("「"+x.n+"」에게 💎 +10 보냈어요", true)); return; }
    if(a==="selMode"){ selMode=!selMode; sel={}; tmPick=""; keepScroll=true; draw(); return; }
    if(a==="selAll"){ const K=HyBoss.kids(), q=kQ.trim().toLowerCase(), L=Object.keys(K).filter(k=>!q || String(K[k].n).toLowerCase().indexOf(q)>=0), all=L.every(k=>sel[k]); L.forEach(k=>{ sel[k]=!all; }); paintTeam(); return; }
    if(a==="selGem"){ const K=HyBoss.kids(), L=Object.keys(sel).filter(k=>sel[k] && K[k]), n=+el.dataset.n||10; if(!L.length) return; if(!ready()) return msg("서버 열쇠가 ✅ 이어야 보낼 수 있어요 (⚙️ 설정 → 🔑)", false);
      const raw=prompt(L.length+"명에게 💎 +"+n+" 보낼게요.\n아이에게 보일 말 (비워도 돼요)", ""); if(raw===null) return; const memo=String(raw).trim().slice(0,60);
      msg("보내는 중… (0/"+L.length+")"); let i=0, good=0; const one=()=>{ if(i>=L.length){ msg("💎 +"+n+" — "+good+"명에게 보냈어요"+(good<L.length?" ("+(L.length-good)+"명 실패 · 인터넷 확인)":""), good===L.length); selMode=false; sel={}; keepScroll=true; draw(); return; }
        const k=L[i++], x=K[k]; Online.submit({tk, type:"actAdd", who:toWho(x.n, k), kind:"보석", value:"+"+n, memo}).then(r=>{ if(r && r.ok) good++; msg("보내는 중… ("+i+"/"+L.length+")"); one(); }, ()=>one()); }; one(); return; }
    if(a==="tmMv"){ const t=($("adTmMv")||{}).value; if(t){ FB.update("/hy/roster/k/"+el.dataset.k, {t}); tmPick=""; msg("옮겼어요", true); } return; }
    if(a==="tmRn"){ const K=HyBoss.kids(), k=K[el.dataset.k]; if(!k) return; const n=(prompt("새 이름 (게임 이름과 같게 쓰면 그 기기에서 자동으로 골라져요)", k.n)||"").trim().slice(0,10); if(!n || n===k.n) return; FB.update("/hy/roster/k/"+el.dataset.k, {n}); msg("이름을 고쳤어요", true); return; }
    if(a==="pzGive"){ const id=el.dataset.id, k=el.dataset.k, x=(((HyBoss.R||{}).pz||{})[id]||{})[k]; if(!x) return; FB.update("/hy/roster/pz/"+id+"/"+k, {g:x.g?0:1}); msg(x.g ? "줬어요 체크를 풀었어요" : "🎁 "+(x.n||"")+" — 줬어요", true); return; }   // (v364)
    if(a==="pzOff"){ const id=el.dataset.id, off=!!(((HyBoss.R||{}).pzoff||{})[id]); FB.set("/hy/roster/pzoff/"+id, off ? null : 1); msg(off ? "다시 팔아요" : "판매를 멈췄어요 — 아이 상점에서 사라져요", true); return; }
    if(a==="nowSet"){ const t=el.dataset.t, T=HyBoss.teams(); if(!T[t]) return; const now=Date.now(); FB.set("/hy/roster/now", {t, at:now, until:now+3*3600e3}); msg("🏫 지금 수업: "+((T[t].e||"")+" "+T[t].n).trim()+" — 공용 패드가 이 반으로 (3시간)", true); return; }   // (v356)
    if(a==="nwOk"){ const K=HyBoss.kids(); Object.keys(K).filter(k=>K[k].nw).forEach(k=>{ FB.update("/hy/roster/k/"+k, {nw:null}); try{ delete K[k].nw; }catch(er){} }); msg("✅ 확인했어요", true); return; }
    if(a==="nowOff"){ FB.set("/hy/roster/now", null); msg("수업 끝 — 공용 패드는 다시 모든 반", true); return; }
    if(a==="teGrp"){ const t=el.dataset.t, T=HyBoss.teams(); if(!T[t]) return; const ord=Cup.GR.map(r=>r[0]), nx=ord[(ord.indexOf(Cup.grpT(t))+1)%ord.length]; FB.update("/hy/roster/t/"+t, {g:nx}); msg("🎲 팀 대항전: 「"+((T[t].e||"")+" "+T[t].n).trim()+"」 = "+Cup.grName(nx)+" 끼리 팀을 짜요", true); return; }
    if(a==="teRn"){ const T=HyBoss.teams(), x=T[el.dataset.t]; if(!x) return; const n=(prompt("반 이름", x.n)||"").trim().slice(0,10); if(!n || n===x.n) return; FB.update("/hy/roster/t/"+el.dataset.t, {n}); msg("반 이름을 「"+n+"」(으)로 고쳤어요", true); return; }
    /* (v351) 사용자: 반 「지우기」가 확인 없이 바로 지워짐 (패드에 따라 confirm 창이 안 뜨고 바로 '확인'이 됨) → 앱 안에서 두 번 누르기
       첫 번째 = 버튼이 「한 번 더 누르면 지워요」로 바뀜(5초) · 두 번째 = 지움 · 지운 뒤 「↩️ 되돌리기」 (반 이름·아이들 반 그대로) */
    if(a==="rwSel"){ rwSel=el.dataset.id||""; try{ SFX.click(); }catch(e){} paintRw(); return; }   // (v387) 보상 현황표 — 보스 고르기
    if(a==="tdSec"){ const sec=el.dataset.sec, go=()=>{ const t=$(sec); if(t){ const c=t.closest(".adCard")||t; if(c.classList.contains("shut")){ const h=c.querySelector(":scope > h3"); if(h) h.click(); } try{ c.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){} c.classList.add("adFlash"); setTimeout(()=>c.classList.remove("adFlash"), 1400); } };
      if(sec==="adPrize") v2Pref("sd", "town"); if(sec==="adHwSet") v2Pref("wk", "hw");   /* (v757) 숨은 칸이면 그 칸부터 폄 */
      if(sec==="adCheck") v2Pref("rv", "word");   /* (v753 P1-A) 📌 확인 필요는 「단어·문법」 보기 한 곳 */
      if(!$(sec) || sec==="adCheck" || !$(sec).offsetParent){ const T={adPrize:"prize", adCheck:"rec", adHwSet:"work", adBtSet:"now", adRdBook:"now"}[sec]; if(T){ tab=T; ss(TB,tab); draw(); after(); setTimeout(go, 350); return; } }   /* (v629) 할 일이 다른 탭 카드면 그 탭으로 */
      go(); return; }
    if(a==="teDel" || a==="kdDel"){ const id=a+":"+(el.dataset.t||el.dataset.k||""), T=HyBoss.teams(), K=HyBoss.kids();
      if(!(armK===id && Date.now()-armAt<5000)){ armK=id; armAt=Date.now(); clearTimeout(act._arm);
        el.classList.add("armed"); el.dataset.lb=el.dataset.lb||el.textContent; el.textContent="한 번 더 누르면 지워요";
        const nm = a==="teDel" ? ((T[el.dataset.t]||{}).n||"이 반") : ((K[el.dataset.k]||{}).n||"이 아이");
        msg("「"+nm+"」 — 한 번 더 누르면 "+(a==="teDel" ? "반을 지워요 (아이들은 '반 없음'으로)" : "명단에서 빼요"), false);
        act._arm=setTimeout(()=>{ armK=""; document.querySelectorAll("#shAdmin .armed").forEach(b=>{ b.classList.remove("armed"); if(b.dataset.lb) b.textContent=b.dataset.lb; }); }, 5000); return; }
      armK=""; clearTimeout(act._arm);
      if(a==="teDel"){ const t=el.dataset.t, x=T[t]; if(!x) return; const ks=Object.keys(K).filter(k=>K[k].t===t);
        undo={kind:"te", t, x:Object.assign({}, x), ks}; FB.set("/hy/roster/t/"+t, null); ks.forEach(k=>FB.update("/hy/roster/k/"+k, {t:null}));
        undoMsg("「"+x.n+"」 반을 지웠어요"+(ks.length ? " · "+ks.length+"명은 '반 없음'으로" : "")); return; }
      const k=el.dataset.k, x=K[k]; if(!x) return; undo={kind:"kd", k, x:Object.assign({}, x)}; FB.set("/hy/roster/k/"+k, null); if(tmPick===k) tmPick=""; undoMsg("「"+x.n+"」 를 명단에서 뺐어요"); return; }
    if(a==="undo"){ const u=undo; undo=null; if(!u) return;
      if(u.kind==="te"){ FB.set("/hy/roster/t/"+u.t, u.x); u.ks.forEach(k=>FB.update("/hy/roster/k/"+k, {t:u.t})); }
      else if(u.kind==="ks") FB.set("/hy/roster/k", u.x);   // (v365) 정리·모두 빼기 되돌리기
      else if(u.kind==="fav"){ FB.set("/hy/roster/fav/"+u.id, u.x); setTimeout(paintFav, 300); }
      else if(u.kind==="rng"){ FB.set("/hy/roster/rng/"+u.id, u.x); setTimeout(paintRng, 300); }   /* (v753 P1-E) ⭐ 범위 */
      else FB.set("/hy/roster/k/"+u.k, u.x);
      const m=$("adMsg"); if(m) m.textContent=""; msg("되돌렸어요", true); return; }
    if(a==="kdAdd"){ const t=el.dataset.t, inp=$("adKn_"+t); const ns=((inp||{}).value||"").split(/[,\n]+/).map(x=>x.trim().slice(0,10)).filter(Boolean); if(!ns.length) return;
      const K=HyBoss.kids(); ns.forEach(n=>{ const ex=Object.keys(K).find(k=>K[k].n===n && (K[k].t||"")===t); /* (v305) 다른 반 동명이인은 따로 */ FB.set("/hy/roster/k/"+(ex||FB.id()), {n, t}); }); inp.value=""; return; }
    if(a==="repLoad"){ loadRep(true); keepScroll=true; draw(); return; }
    if(a==="rkPer"){ rkPer=+el.dataset.i||0; keepScroll=true; draw(); return; }
    if(a==="rkCopy"){ const K=rep && rep.d && rep.d.rk, p=K && K.per && K.per[rkPer|0]; if(!p) return; const mon=/^m/.test(p.k);
      const t=["📊 "+p.name+" ("+p.from+" ~ "+p.to+")", ["아이","하루 1등",(mon?"주 1등":"주 순위"),"한 날","푼 문제","정답률","끝낸 판","점수"].join("\t")].concat((p.rows||[]).map(r=>[r.n, (r.d1|0)+"번", mon ? (r.w1|0)+"번" : (r.rk ? r.rk+"위" : "-"), (r.days|0)+"일", r.q|0, (r.ok|0)+"%", r.r|0, r.sc|0].join("\t"))).join("\n");
      try{ navigator.clipboard.writeText(t).then(()=>{ flash(el,"✅ 복사됨"); msg(p.name+" 통계를 복사했어요 — 시트·메모장에 붙여 넣으세요", true); }, ()=>prompt("복사해 주세요", t)); }catch(e){ prompt("복사해 주세요", t); } return; }
    if(a==="copyGs"){ msg("가져오는 중…"); fetch("server/Code.gs", {cache:"no-store"}).then(r=>r.ok?r.text():Promise.reject()).then(t=>{ const ta=$("adGsTxt"); if(ta){ ta.value=t; ta.style.display="block"; }
        try{ navigator.clipboard.writeText(t).then(()=>msg("Code.gs 를 복사했어요 ("+t.split("\n").length+"줄) — Apps Script 에 붙여 넣으세요", true), ()=>{ try{ ta.focus(); ta.select(); document.execCommand("copy"); msg("복사했어요", true); }catch(e){ msg("아래 칸을 길게 눌러 전체 선택 → 복사", false); } }); }catch(e){ msg("아래 칸을 길게 눌러 전체 선택 → 복사", false); } })
        .catch(()=>msg("못 가져왔어요 · 인터넷 확인", false)); return; }
    if(a==="weakBt" || a==="weakRd"){ const dw=String(el.dataset.w||"").split(",").map(x=>x.trim().toLowerCase()).filter(x=>x && Study.word(x)).slice(0, a==="weakBt"?12:5), w=dw.length ? dw : repWeak(a==="weakBt"?12:5);   /* (v753 P1-D) 📕 카드에 보이는 단어 먼저 */ if(!w.length) return msg("약한 단어가 아직 없어요", false); if(a==="weakBt") pre.bt=w.join(", "); else pre.rd=w.join(", ");
      tab="now"; nowOpen = a==="weakBt" ? "bt" : "rd"; ss(TB,tab); draw(); setTimeout(()=>{ const f=$(a==="weakBt"?"adBtWords":"adRdWords"); if(f){ const d=f.closest("details"); if(d) d.open=true; try{ f.scrollIntoView({block:"center"}); }catch(e){} } }, 60); msg(a==="weakBt" ? "배틀 단어 칸에 넣었어요 — 🏫 배틀 방 만들기" : "레이드 방패 단어 칸에 넣었어요 — ⚔️ 레이드 방 만들기", true); return; }
    if(a==="weakIn"){ const inp=$(el.dataset.t), w=repWeak(+el.dataset.n||10); if(!w.length) return msg("약한 단어가 아직 없어요 (📋 우리 반을 한 번 열면 시트에서 가져와요)", false); if(inp) inp.value=w.join(", "); msg("반이 많이 틀린 단어 "+w.length+"개를 넣었어요", true); return; }
    if(a==="wkOn"){ const C0=HyBoss.C||{}; if(C0.on) return msg("벌써 켜져 있어요", true);
      const same=HyBoss.sameWeekOn();   /* (v322) 같은 주에 끄고 다시 켜면 다시 시작하지 않음 — 아이들 기회·안 받은 보상 그대로 */
      HyBoss.setup({on:true, team:$("adWkT").checked, split:$("adWkS").value, hpx:+(($("adWkH")||{}).value||1), restart:!same}).then(()=>{ if(tab==='work'||tab==='prize'){ keepScroll=true; draw(); } }); msg(same ? "다시 켰어요 — 이번 주 보스 그대로 (기회·보상도 그대로)" : "주간 보스를 켰어요 — 이번 주 1번 보스", true); return; }
    if(a==="wkSave"){ HyBoss.setup({on:true, team:$("adWkT").checked, split:$("adWkS").value, hpx:+(($("adWkH")||{}).value||1)}).then(()=>{ if(tab==='work'||tab==='prize'){ keepScroll=true; draw(); } }); msg("저장했어요 — 체력 배율은 이번 주에도 바로 · 나누기·반 대항전은 다음 주부터", true); return; }
    if(a==="wkTv"){ close(); WeekBoss.open(true); return; }
    if(a==="wkTest" && !HyBoss.B){   /* (v316) 꺼져 있으면 — 켜면서 이번 주는 테스트 슬라임 */
      if(!confirm("🧪 주간 보스를 켜고, 이번 주(일요일 밤 12시까지)는 「"+BOSS_TEST.n+"」으로 시험해 볼까요?\n\n· 체력 "+Math.round(BOSS_TEST.hp*(+(($("adWkH")||{}).value||1)))+" · 보상 💎"+BOSS_TEST.gems+"\n· 다음 주 월요일부터 1번 「"+BOSS_LINE[0].n+"」")) return;
      HyBoss.setup({on:true, team:$("adWkT").checked, split:$("adWkS").value, hpx:+(($("adWkH")||{}).value||1), restart:true}).then(()=>HyBoss.testWeek(true)).then(ok=>{ msg(ok ? "🧪 주간 보스를 켰어요 — 이번 주는 테스트 슬라임 (일요일까지)" : "켜는 중이에요 — 잠시 뒤 다시 눌러 주세요", true); if(tab==='work'||tab==='prize'){ keepScroll=true; draw(); } }); return; }
    if(a==="wkTest"){ const b=HyBoss.B; if(!b) return msg("주간 보스를 먼저 켜 주세요", true); const on=!b.test, cur=HyBoss.lineOf(b), mon=HyBoss.nextOf(b);   /* (v315) 🧪 이번 주만 테스트 슬라임 */
      if(on && !confirm("🧪 이번 주(일요일 밤 12시까지)만 「"+BOSS_TEST.n+"」으로 시험해 볼까요?\n\n· 체력 "+Math.round(BOSS_TEST.hp*((HyBoss.C||{}).hpx||1))+" · 보상 💎"+BOSS_TEST.gems+" (며칠 안에 잡아 보며 공격 · 막기 · 결과 · 보상을 확인)\n· 아이들 공격 기회는 그대로 이어져요\n· 지금 보스(「"+cur.n+"」)는 다음 주 월요일에 다시 나와요")) return;
      if(!on && !confirm("🧪 테스트를 끝내고 이번 주 보스를 「"+mon.n+"」(으)로 돌릴까요?")) return;
      HyBoss.testWeek(on).then(ok=>{ if(ok) msg(on ? "🧪 이번 주는 테스트 슬라임 — 일요일까지" : "테스트 끝 — 이번 주 보스: "+HyBoss.lineOf().n, true); if(tab==='work'||tab==='prize'){ keepScroll=true; draw(); } }); return; }   // (v310)
    if(a==="wkPick"){ const b=HyBoss.B, k=+el.dataset.i, L=BOSS_LINE[k]; if(!b || !L) return; if(k===b.i%BOSS_LINE.length && !b.test) return msg("벌써 이번 주 보스예요", true);
      const sum=Object.keys(b.max||{}).reduce((a,t)=>a+HyBoss.state(t).sum,0), nx=BOSS_LINE[(k+1)%BOSS_LINE.length];
      if(b.test){ if(!confirm("🧪 테스트 슬라임을 끝내고 이번 주 보스를 「"+L.n+"」(으)로 할까요?\n\n· 테스트에서 깎은 것은 테스트 보스에만 남아요\n· 다음 주는 「"+nx.n+"」")) return;
        HyBoss.pickWeek(k).then(ok=>{ if(ok) msg("이번 주 보스: "+L.n+" ✔", true); if(tab==='work'||tab==='prize'){ keepScroll=true; draw(); } }); return; }
      if(!confirm("이번 주 보스를 「"+L.n+"」(으)로 바꿀까요?\n\n· 아이들이 지금까지 깎은 ⚔️"+sum.toLocaleString()+" 은 새 보스에 그대로 들어가요\n· 체력은 새 보스 기준으로 다시 정해요 (1명 "+L.per+" · 💎"+L.gems+")"+(HyBoss.allDead(b)?"\n· 이미 쓰러뜨린 보스예요 — 새 보스로 다시 시작해요 (안 받은 처치 보상은 그대로 받을 수 있어요)":"")+"\n· 다음 주는 「"+nx.n+"」")) return;
      HyBoss.pickWeek(k).then(ok=>{ if(ok) msg("이번 주 보스: "+L.n+" ✔", true); if(tab==='work'||tab==='prize'){ keepScroll=true; draw(); } }); return; }
    if(a==="wkOff"){ if(!confirm("주간 보스를 끌까요? (아이들 화면에서 보스 카드가 사라져요)\n\n· 이번 주 안에 다시 켜면 보스·기회·보상이 그대로 이어져요")) return; HyBoss.setup({on:false, team:$("adWkT").checked, split:$("adWkS").value}).then(()=>{ if(tab==='work'||tab==='prize'){ keepScroll=true; draw(); } }); msg("껐어요", true); return; }
    if(a==="wkRestart"){ if(!confirm("이번 주부터 1번 보스로 다시 시작할까요?\n\n· 새 보스는 체력 가득 — 지금 보스에 깎은 데미지는 이어지지 않아요\n· 아이들 ⚔️ 공격 기회는 새 보스로 그대로 옮겨요\n· 이미 쓰러뜨린 보스의 안 받은 보상은 그대로 받을 수 있어요")) return; HyBoss.setup({on:true, team:$("adWkT").checked, split:$("adWkS").value, restart:true}).then(()=>{ if(tab==='work'||tab==='prize'){ keepScroll=true; draw(); } }); msg("1번 보스부터 다시", true); return; }
    if(a==="tvBack"){ try{ $("shAdmin").classList.remove("on"); }catch(e){} TvRoom.open().then(ok=>{ if(!ok){ hyToast("📺 그 방은 이제 없어요 · 새로 만들어요"); try{ open(); }catch(e){} } }); return; }   // (v322) TV 방 다시 열기
    /* (v395) 방 만들기 = cfgOf(설정 칸) → startCfg (⭐ 즐겨찾기 · 🕘 최근 · ⚡ 지난번처럼 도 같은 길) */
    if(a==="bdPad"){ const on=BoardKid.padOn(); FB.set("/hy/roster/bd/pad", on ? null : 1).then(()=>HyBoss.refresh(true)).then(()=>{ keepScroll=true; try{ draw(); }catch(er){} msg(on ? "🪑 한 패드 보드게임을 껐어요" : "🪑 한 패드 보드게임을 켰어요 — 아이 🎮 수업 게임 창에 보여요", true); }); return; }
    if(a==="bdTry"){ if(BoardTV.room && Board.o && !Board.o.fin){ if(!confirm("진행 중인 📺 보드 수업판을 끝내고 새로 열까요?")) return; try{ BoardTV.stop(); }catch(e){} }
      try{ $("shAdmin").classList.remove("on"); }catch(e){} try{ Board.setup(); }catch(e){ hyToast("🎲 보드게임을 열지 못했어요"); } return; }
    if(a==="rrGo"||a==="btGo"||a==="raidGo"){ nowOpen=""; scOpen=false; startCfg(cfgOf({rrGo:"rr", btGo:"bt", raidGo:"rd"}[a])); return; }
    if(a==="btLast"){ const o=btLast(); if(o) startCfg({k:"bt", nm:"🏫 "+(o.lbl||"지난 배틀")+" "+Math.round((o.dur||300)/60)+"분", o}); return; }
    if(a==="favSave"){ const c=cfgOf(el.dataset.k); if(!c) return; const nm=(prompt("즐겨찾기 이름 (예: 목요일 3시 사자반 배틀)", c.nm.replace(/^\S+\s/,""))||"").trim().slice(0,30); if(!nm) return;
      const o=JSON.parse(JSON.stringify(c.o)); FB.set("/hy/roster/fav/"+FB.id(), {k:c.k, nm:({rr:"🏃 ",bt:"🏫 ",rd:"⚔️ "}[c.k])+nm, o, at:Date.now()}); nowOpen=""; keepScroll=true; draw(); msg("⭐ 즐겨찾기에 넣었어요 — 위에서 한 번에 시작해요", true); return; }
    if(a==="favGo"){ const c = el.dataset.id ? favs().find(x=>x.id===el.dataset.id) : recents().filter(x=>favs().map(f=>JSON.stringify(f.o)).indexOf(JSON.stringify(x.o))<0)[+el.dataset.i]; if(c) startCfg(c); return; }
    if(a==="favStar"){ const c=recents().filter(x=>favs().map(f=>JSON.stringify(f.o)).indexOf(JSON.stringify(x.o))<0)[+el.dataset.i]; if(!c) return; const nm=(prompt("즐겨찾기 이름", c.nm.replace(/^\S+\s/,""))||"").trim().slice(0,30); if(!nm) return;
      FB.set("/hy/roster/fav/"+FB.id(), {k:c.k, nm:({rr:"🏃 ",bt:"🏫 ",rd:"⚔️ "}[c.k])+nm, o:c.o, at:Date.now()}); msg("⭐ 즐겨찾기에 넣었어요", true); setTimeout(paintFav, 300); return; }
    if(a==="favEdit"){ favEdit=!favEdit; paintFav(); return; }
    if(a==="favDel"){ const x=favs().find(f=>f.id===el.dataset.id); if(!x) return; FB.set("/hy/roster/fav/"+x.id, null); undo={kind:"fav", id:x.id, x:{k:x.k, nm:x.nm, o:x.o, at:x.at}}; undoMsg("「"+x.nm+"」 즐겨찾기를 뺐어요"); setTimeout(paintFav, 300); return; }
    /* (v395) 📡 리모컨 — 끝내기·닫기는 두 번 누르기 (패드에 따라 확인 창이 안 뜸) */
    if(a==="rmCmd"){ const r=el.dataset.r, c=el.dataset.c, id=r+":"+el.dataset.k;
      if(c==="end" && !(rmArm===id+c && Date.now()-rmArmAt<5000)){ rmArm=id+c; rmArmAt=Date.now(); paintRemote(); return; }
      rmArm=""; LiveRoom.cmd(r, c).then(()=>{}, ()=>{}); try{ SFX.click(); }catch(e){}
      /* (v676) 선생님 크롬 점검: TV 기기(탭)가 이미 꺼진 방은 「닫기」 명령을 받아 줄 곳이 없어 「끝냈어요」인데 방이 그대로 → 5초 뒤에도 명령이 안 받아졌으면 여기서 끝냄 */
      if(c==="end") setTimeout(()=>{ const L=((HyBoss.R||{}).live||{})[r]; if(!L || !L.cmd || L.cmd.c!=="end") return;
        try{ if(L.k==="raid") FB.update("/raids/"+r+"/st", {s:"end", endAt:Date.now(), early:1}); else FB.update("/battle/"+r+"/st", {s:"end", bye:1}); }catch(e){}
        LiveRoom.end(r); setTimeout(()=>{ try{ rmSync(true); paintRemote(); }catch(e){} }, 300); }, 5000); msg({start:"▶ 시작 — TV 화면이 3·2·1", end:"⏹ 끝냈어요", again:"🔁 한 판 더 — 아이들은 그대로 기다려요", pause:"⏸ / ▶ 바꿨어요", plus:"➕ 3분 늘렸어요", rage:"🔥 분노 바꿨어요", shuffle:"🔀 팀을 다시 섞었어요"}[c]||"보냈어요", true); paintRemote(); return; }
    if(a==="rmGem"){ const n=el.dataset.n; if(!(rmArm==="g:"+n && Date.now()-rmArmAt<5000)){ rmArm="g:"+n; rmArmAt=Date.now(); paintRemote(); return; } rmArm="";
      if(!ready()) return msg("서버 열쇠가 ✅ 이어야 보석을 보낼 수 있어요 (⚙️ → 🔑)", false), paintRemote();
      post({type:"actAdd", who:HyBoss.plainN(n), kind:"보석", value:"+10", memo:"수업 칭찬 💎"}, ()=>msg("「"+n+"」에게 💎 +10 — 그 아이 화면에 곧 떠요", true)); paintRemote(); return; }
    if(a==="rmDrop"){ LiveRoom.end(el.dataset.r); setTimeout(()=>{ rmSync(true); paintRemote(); }, 300); return; }
    /* (v753 P1-E) ● 진행 중 띠 펼치기 · 들어온 아이 모두 · ⭐ 저장한 범위 */
    if(a==="rmOpen"){ const id=el.dataset.id; rmOpn[id]=!rmOpn[id]; try{ SFX.click(); }catch(e){} paintRemote(); return; }
    if(a==="rmAll"){ rmAll[el.dataset.id]=1; paintRemote(); return; }
    if(a==="rngSave"){ const c=rngNow(), L=rngs(); if(!c) return;
      if(L.some(x=>x.set===c.set && (x.f|0)===c.f && (x.t|0)===c.t)) return msg("⭐ 이미 저장한 범위예요", true);
      if(L.length>=RNG_MAX) return msg("⭐ 범위는 "+RNG_MAX+"개까지예요 — 칩을 꾹 눌러 하나 빼고 저장해 주세요", false);
      let nm=""; try{ nm=(Study.tag(c.set)+" "+rngInfo(c.set, c.f, c.t).unit).trim(); }catch(e){} nm=(nm||c.set).slice(0,24);
      FB.set("/hy/roster/rng/"+FB.id(), {nm, set:c.set, f:c.f, t:c.t, at:Date.now()}); try{ SFX.click(); }catch(e){} msg("⭐ 「"+nm+"」 범위를 저장했어요 — 다른 기기 관리 화면에도 보여요", true); setTimeout(paintRng, 300); return; }
    if(a==="rngGo"){ const x=rngs().find(r=>r.id===el.dataset.id), s0=$("adNowSet"), f0=$("adNowFrom"), t0=$("adNowTo"); if(!x || !s0 || !f0 || !t0) return;
      if(![...s0.options].some(o=>o.value===x.set)) return msg("⭐ 「"+(x.nm||x.set)+"」 책이 지금 게임에 없어요 — 꾹 눌러 빼 주세요", false);
      if(s0.value!==x.set){ s0.value=x.set; s0.dispatchEvent(new Event("change")); }   /* nowRng: 책 칸 다시 채우고 sync */
      const n=f0.options.length, a0=Math.max(0, Math.min(n-1, x.f|0)), b0=Math.max(a0, Math.min(n-1, x.t|0)); f0.value=String(a0); t0.value=String(b0);
      t0.dispatchEvent(new Event("change")); try{ SFX.click(); }catch(e){}   /* nowRng sync(세 칸을 함께 읽음) → 배틀 · 레이스 · 레이드 칸 · 반마다 기억 · 번호판(StgPick) */
      msg("📚 오늘 단어 = ⭐ "+(x.nm||x.set), true); return; }
    if(a==="rngDel"){ const x=rngs().find(r=>r.id===el.dataset.id); if(!x) return; FB.set("/hy/roster/rng/"+x.id, null); undo={kind:"rng", id:x.id, x:{nm:x.nm||"", set:x.set, f:x.f|0, t:x.t|0, at:x.at||Date.now()}}; undoMsg("⭐ 「"+(x.nm||x.set)+"」 범위를 뺐어요"); setTimeout(paintRng, 300); return; }
    /* (v738) 📚 오늘 단어 창 · 🎲 파티 보드 그림 */
    if(a==="scOpen"||a==="scClose"){ scOpen = a==="scOpen"; const sh=$("a3Sh"); if(sh) sh.classList.toggle("on", scOpen); try{ SFX.click(); }catch(e){} if(!scOpen) setTimeout(paintTiles, 0); return; }
    if(a==="bdGo"){ nowOpen=""; scOpen=false; if(BoardTV.room && Board.o && !Board.o.fin){ if(!confirm("진행 중인 📺 보드 수업판을 끝내고 새로 열까요?")) return; try{ BoardTV.stop(); }catch(e){} }
      const s0=$("adNowSet"), f0=$("adNowFrom"), t0=$("adNowTo"); let P={}; try{ P=JSON.parse(localStorage.getItem("hyeng_board_pref"))||{}; }catch(e){}
      const set=(s0&&s0.value)||P.set||"elem", f=+((f0&&f0.value)||0), t=Math.max(f, +((t0&&t0.value)||f)), sk=Study.bookOf(set)==="k" ? "k" : "e", rounds=[10,15,20].indexOf(P.rounds|0)>=0 ? P.rounds|0 : 10;
      const qt=Array.isArray(P.qt) && P.qt.length ? P.qt : (sk==="k" ? ["pic","lsn"] : ["mean"]), sec=P.sec==null ? 15 : +P.sec;
      try{ localStorage.setItem("hyeng_board_pref", JSON.stringify(Object.assign(P, {sk, set, from:f, to:t, qt, sec, rounds, mode:"tv"}))); }catch(e){}
      try{ $("shAdmin").classList.remove("on"); }catch(e){} try{ BoardTV.host({sk, set, from:f, to:t, qt, sec:sec||20, rounds}); }catch(e){ console.error(e); hyToast("🎲 보드게임을 열지 못했어요"); } return; }
    if(a==="nowEdit" && el.dataset.k==="bd"){ try{ $("shAdmin").classList.remove("on"); }catch(e){} try{ Board.setup(); }catch(e){ hyToast("🎲 보드게임을 열지 못했어요"); } return; }
    if(a==="nowEdit"){ const k=el.dataset.k; nowOpen = nowOpen===k ? "" : k; try{ SFX.click(); }catch(e){} keepScroll=true; draw(); after(); if(nowOpen) setTimeout(()=>{ const c=$("adF_"+nowOpen); if(c){ try{ c.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){} } }, 60); return; }
    if(a==="nowCls"){ const c=el.dataset.c||"all";
      { const m=nowRmap()[c], put=(id,v)=>{ const e=$(id); if(e && [...(e.options||[])].some(o=>o.value===String(v))){ e.value=String(v); try{ e.dispatchEvent(new Event("change")); }catch(er){} } };   /* (v738) 반마다 기억한 단원 */
        if(m){ put("adBtSet", m.set); setTimeout(()=>{ put("adBtFrom", m.f); put("adBtTo", m.t); }, 0); } }
      ["adBtCls","adRdCls"].forEach(id=>{ const s=$(id); if(s && [...s.options].some(o=>o.value===c)){ s.value=c; try{ s.dispatchEvent(new Event("change")); }catch(e){} } });
      let Q={}; try{ Q=JSON.parse(localStorage.getItem(PREF_K))||{}; }catch(e){} Q.adBtCls=c; Q.adRdCls=c; try{ localStorage.setItem(PREF_K, JSON.stringify(Q)); }catch(e){}
      /* (v395) 반을 고르면 공용 패드도 그 반으로 (3시간 · 「전체」 = 풀기) — 예전엔 👥 아이들 탭에서 따로 */
      const T=HyBoss.teams(), now=Date.now(); if(c!=="all" && T[c]) FB.set("/hy/roster/now", {t:c, at:now, until:now+3*3600e3}); else if(HyBoss.nowT()) FB.set("/hy/roster/now", null);
      try{ SFX.click(); }catch(e){} keepScroll=true; setTimeout(draw, 150); msg(c!=="all" && T[c] ? "🏫 "+clsName(c)+" 수업 — 방은 이 반으로 · 공용 패드도 이 반 아이 먼저 (3시간)" : "👥 전체 — 공용 패드는 모든 반", true); return; }
    if(a==="tab"||a==="go"){ if((el.dataset.t||"")!==tab) tmPick="";   /* (v735) 탭을 바꾸면 아이 한 명 닫기 */ if(el.dataset.s){ sub=el.dataset.s; ss("hyeng_admin_sub",sub); } else if(el.dataset.t==="set" && !SUBS.some(x=>x[0]===sub)) sub="key"; { const t0=tab; tab=normTab(el.dataset.t||"now", el.dataset.s); if(tab!==t0) sdFor(el.dataset.v || el.dataset.t, el.dataset.s); } ss(TB,tab);   /* (v757) 📢 = 늘 💎 보석부터 · 주간 보스 켜기 = 👹 칸 */
      const sec0=el.dataset.sec, fk={adBtSet:"bt", adRdBook:"rd", adRrSet:"rr"}[sec0]; if(fk) nowOpen=fk; try{ SFX.click(); }catch(e){} draw(); try{ $("shAdmin").querySelector(".sheetIn").scrollTop=0; }catch(e){} after();
      const sec=el.dataset.sec; if(sec) setTimeout(()=>{ const t=$(sec); if(t){ const dd=t.closest("details"); if(dd) dd.open=true; const c=t.closest(".adCard")||t; try{ c.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){} c.classList.add("adFlash"); setTimeout(()=>c.classList.remove("adFlash"), 1400); } }, 80); return; }
    if(a==="sub"){ if(el.dataset.s==="key") devL=null; sub=el.dataset.s; ss("hyeng_admin_sub",sub); try{ SFX.click(); }catch(e){} draw(); after(); return; }
    if(a==="tmOpenAdd"){ const m=$("a2Mgr"); if(m) m.open=true; const d=$("adTmAdd"); if(d){ d.open=true; try{ d.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){} } return; }
    if(a==="kdGem"){ const K=HyBoss.kids(), x=K[el.dataset.k], n=+el.dataset.n; if(!x) return; if(!ready()) return msg("서버 열쇠가 ✅ 이어야 보낼 수 있어요 (⚙️ 설정 → 🔑)", false);
      if(!confirm("「"+x.n+"」에게 💎 +"+n+" 보낼까요?\n(그 아이 게임이 켜질 때 들어가요)")) return; post({type:"actAdd", who:x.n, k:el.dataset.k, kind:"보석", value:"+"+n, memo:""}, ()=>{ msg("「"+x.n+"」에게 💎 +"+n+" 보냈어요", true); }); return; }
    if(a==="kdSend"){ const K=HyBoss.kids(), x=K[el.dataset.k]; if(!x) return; sendWho=x.n; tab="send"; ss(TB,tab); draw(); after(); return; }
    if(a==="mkKey"){ const v=($("adPin2").value||"").trim();
      sha("hyeng-admin:"+v).then(h=>{ if(h && h===PIN_H) keyOf(v).then(t=>{ tk=t; ss(TK,t); keepScroll=true; draw(); check(true); });
        else { msg("비밀번호가 달라요"); $("adPin2").value=""; } }); return; }
    if(a==="pairSelf"||a==="pairMake"||a==="pairUse"||a==="devDel"||a==="legacyOff"){   /* (v722) 📱 선생님 기기 연결 */
      const E={wait:"여러 번 틀려서 잠깐 막혔어요 — 10분 뒤에 다시 해 주세요", badcode:"코드가 맞지 않거나 10분이 지났어요 — 새 코드를 받아 주세요", type:"시트 서버가 옛날 것이에요 (v26 필요)", notme:"연결된 선생님 기기에서 해 주세요", has:"이미 연결된 기기가 있어요 — 그 기기에서 6자리 코드를 받아 주세요", nodev:"먼저 이 기기를 연결해 주세요", last:"마지막 선생님 기기는 뺄 수 없어요 (옛 열쇠가 꺼져 있어서 아무도 못 들어오게 돼요)", busy:"서버가 바빠요 — 다시 눌러 주세요"};
      const go=(rec, done)=>{ msg("보내는 중…"); Online.submit(rec).then(r=>{ if(r && r.ok) done(r); else if(r && (r.err==="badkey"||r.err==="nokey") && a!=="pairUse"){ srv.key=r.err; keepScroll=true; draw(); msg("서버 열쇠를 확인해 주세요"); } else msg((r && E[r.err]) || "보내지 못했어요 · 인터넷을 확인하고 다시 눌러 주세요"); }).catch(()=>msg("보내지 못했어요 · 인터넷을 확인하고 다시 눌러 주세요")); };
      const got=r=>{ if(!goodKey(r.tk)) return msg("열쇠를 받지 못했어요 — 다시 해 주세요"); try{ localStorage.setItem(LKEY, r.tk); }catch(e){} tk=r.tk; ss(TK,tk); devL=null; pairCode=null; srv.key=null; keepScroll=true; draw(); check(true); msg("✅ 이 기기를 선생님 기기로 연결했어요", true); };
      if(a==="pairSelf") return go({type:"pairSelf", tk, n:devName()}, got);
      if(a==="pairUse"){ const c=(($("adPairIn")||{}).value||"").replace(/\D/g,""); if(c.length!==6) return msg("6자리 코드를 넣어 주세요"); return go({type:"pairUse", code:c, n:devName()}, got); }
      if(a==="pairMake") return go({type:"pairMake", tk}, r=>{ pairCode={code:String(r.code||""), until:Date.now()+(+(r.ttl||600))*1000}; keepScroll=true; draw(); msg("이 숫자를 연결할 기기에 넣어요", true); clearTimeout(pairCard._t); pairCard._t=setTimeout(()=>{ pairCode=null; if(ok && tab==="set"){ keepScroll=true; draw(); } }, 600000); });
      if(a==="devDel"){ const i=+el.dataset.i, x=((devL&&devL.list)||[]).find(y=>y.i===i); if(!x) return; if(!confirm("「"+x.n+"」를 선생님 기기에서 뺄까요?"+(x.me?"\n\n⚠️ 이 기기예요 — 빼면 이 기기도 다시 6자리 코드로 연결해야 해요":"\n(그 기기는 다시 6자리 코드로 연결해야 해요)"))) return;
        return go({type:"devDel", tk, i}, ()=>{ devL=null; if(x.me){ try{ localStorage.removeItem(LKEY); }catch(e){} } keepScroll=true; draw(); msg("뺐어요", true); if(x.me) check(true); }); }
      if(a==="legacyOff"){ if(!confirm("옛 열쇠(비밀번호로 만든 것)를 끌까요?\n\n· 연결된 선생님 기기만 공지 · 보석 · 반 기록을 써요\n· 아직 연결 안 한 선생님 기기가 있으면 먼저 6자리 코드로 연결해 주세요\n· 목록에 모르는 기기가 있으면 먼저 「빼기」")) return;
        return go({type:"legacyOff", tk, on:1}, ()=>{ devL=null; srv.off=true; keepScroll=true; draw(); msg("🔒 옛 열쇠를 껐어요 — 이제 연결된 기기만 돼요", true); }); }
    }
    if(a==="newKey"){ if(!confirm("새 열쇠를 만들까요?\n\n· 만든 뒤 꼭 「열쇠 복사」 → Apps Script 스크립트 속성 ADMIN_KEY 값을 바꿔 주세요\n· 바꾸기 전까지는 공지·보내기·반 보고서가 안 돼요\n· 다른 선생님 기기에는 「다른 기기 열쇠 넣기」로 같은 열쇠를 넣어요")) return;
      let k=""; try{ k=newKey(); localStorage.setItem(LKEY, k); }catch(e){ return msg("이 브라우저에서는 만들 수 없어요"); } tk=k; ss(TK,k); srv=null; keepScroll=true; draw(); check(true); msg("새 열쇠를 만들었어요 — 복사해서 ADMIN_KEY 에 넣어 주세요", true); return; }   /* (v337) 보안 */
    if(a==="putKey"){ const k=(($("adKeyIn")||{}).value||"").trim().toLowerCase(); if(!goodKey(k)) return msg("열쇠가 맞지 않아요 (긴 영어·숫자 열쇠를 그대로 붙여 넣어요)");
      try{ localStorage.setItem(LKEY, k); }catch(e){} tk=k; ss(TK,k); srv=null; keepScroll=true; draw(); check(true); msg("열쇠를 넣었어요", true); return; }
    if(a==="copyKey"){ const inp=$("adKeyTxt"); try{ inp.focus(); inp.select(); inp.setSelectionRange(0, 999); }catch(e){} }
    if(a==="copyDev"||a==="copyKey"){ const t = a==="copyDev" ? (get("hyeng_dev")||"") : tk;
      const old=()=>{ let okc=false; try{ okc=document.execCommand("copy"); }catch(e){} flash(el, okc?"복사됨 ✅":"길게 눌러 복사"); };
      try{ navigator.clipboard.writeText(t).then(()=>flash(el,"복사됨 ✅"),old); }catch(e){ old(); } return; }
    if(a==="recheck"){ msg("확인 중…"); srv=null; rvAt=0; tagAt=0; connPaint(); check(true); return; }
    if(a==="cnRow"){ const k=el.dataset.k; cnOpen=cnOpen===k ? "" : k; connCardPaint(); return; }   /* (v754 P7) 서버 연결 줄 — 고치는 법 · 올리는 순서 펼치기 */
    if(a==="conn"){ try{ SFX.click(); }catch(e){} tab="set"; sub="key"; ss(TB,tab); ss("hyeng_admin_sub",sub); draw(); after();   /* (v728) 연결 점 · (v753 P1-A) 휴대폰도 ⚙️ 설정 → 🔌 연결 (더보기 맨 아래 칸 없앰) */
      setTimeout(()=>{ const c=$("adConnCard"); if(c){ try{ c.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){} c.classList.add("adFlash"); setTimeout(()=>c.classList.remove("adFlash"), 1400); } }, 80); return; }
    /* (v404) 🏷 태그 — #0000 = 선생님 · 태그 옮기기(아이가 새 기기로) */
    if(a==="tagMe"){ if(!confirm("이 기기를 #0000 (선생님)으로 할까요?\n(선생님 기기가 여러 대면 기기마다 한 번씩)")) return; post({type:"tagMe", dev:Online.dev(), nick:get("hyeng_nick")||"선생님"}, r=>{ Tag.set("0000"); try{ Kid.setTeacher(true); }catch(e){} keepScroll=true; draw(); msg("이 기기 = #0000 👑", true); }); return; }
    if(a==="tagMove"){ const t=($("adTagT").value||"").replace(/\D/g,""), d=($("adTagD").value||"").trim(); if(t.length!==4 || !d) return msg("태그 4자리와 새 기기 코드를 넣어 주세요");
      if(!confirm("기기 「"+d+"」를 #"+t+" 에 더할까요?\n(그 기기에서 게임을 다시 켜면 #"+t+" 가 돼요)")) return;
      post({type:"tagSet", tag:t, dev:d}, ()=>{ msg("#"+t+" 에 기기를 더했어요. 그 기기에서 게임을 다시 켜면 돼요", true); loadTags(true); }); return; }
    if(a==="tagLoad"){ loadTags(true); return; }
    /* (v631) 🏆 랭킹 단계 — 고르기 · 모두 · 한꺼번에 바꾸기 */
    if(a==="rlvPick"){ rlvSel[el.dataset.tag]=el.checked; keepScroll=true; draw(); return; }
    if(a==="rlvAll"){ const q=rlvQ.trim().toLowerCase(); (Array.isArray(tagL)?tagL:[]).filter(x=>Number(x.tag)>=6 && x.dev && !/안 씀/.test((x.nick||"")+(x.memo||"")) && (!q || x.tag.indexOf(q.replace(/^#/,""))>=0 || ((x.nick||"")+" "+(x.first||"")).toLowerCase().indexOf(q)>=0)).forEach(x=>rlvSel[x.tag]=el.checked); keepScroll=true; draw(); return; }
    if(a==="rlvSet"){ const tags=Object.keys(rlvSel).filter(k=>rlvSel[k]), lv=($("adRlvTo")||{}).value||"자동"; if(!tags.length) return msg("바꿀 아이를 먼저 골라요");
      if(lv==="빼기" && !confirm(tags.length+"명을 랭킹에서 뺄까요?\n(공부·보석은 그대로, 랭킹 표에만 안 나와요)")) return; rlvSave(tags, lv); return; }
    if(a==="fbTeacher"){ msg("등록 중…"); FBAuth.token().then(()=>{ if(!FBAuth.uid) return msg("로그인이 안 됐어요 — 인터넷·웹 API 키를 확인해요"); post({type:"fbTeacher", uid:FBAuth.uid, nick:get("hyeng_nick")||"선생님"}, r=>{ msg(r && r.ok ? "🔐 이 기기는 선생님이에요" : "⚠️ "+((r&&r.err)||"실패")+" — Code.gs v7 · 스크립트 속성 FB_SECRET 확인", !!(r && r.ok)); }); }); return; }
    if(a==="cloudNow"){ msg("저장 중…"); Cloud.save(true).then(ok=>msg(ok?"☁️ 서버에 저장했어요":"저장할 아이가 없거나(이름 · 수업 모드) 서버가 안 돼요", ok)); return; }
    if(a==="cloudPick"){ if(Kid.shared() && !Kid.owner()) return msg("공용 패드는 🧸 주인을 먼저 정해요"); KidPick.open(v=>{ if(!v || !v.id) return; msg("불러오는 중…"); Cloud.get(v.id).then(d=>{ if(!d || !d.d) return msg(HyBoss.plainN(v.n)+" — 서버에 저장된 기록이 없어요"); close(); Cloud.ask({id:v.id, n:HyBoss.plainN(v.n), t:v.t}, d); }); }); return; }
    if(a==="padList"){ FB.get("/hy/pads").then(v=>{ padList=v||{}; keepScroll=true; draw(); }).catch(()=>msg("못 불러왔어요")); return; }
    if(a==="padOwn"){ KidPick.open(v=>{ if(!v || !v.id) return; Kid.setOwner(v); try{ FB.set("/hy/pads/"+Online.dev(), {k:v.id, n:HyBoss.plainN(v.n).slice(0,12), t:v.t||"all", pad:(get("hyeng_nick")||"").slice(0,20), at:Date.now()}); }catch(e){} padList=null; msg("🧸 이 패드 주인 = "+HyBoss.plainN(v.n), true); keepScroll=true; draw(); }); return; }
    if(a==="padNone"){ if(!confirm("이 패드 주인을 없앨까요?\n(기록은 지워지지 않아요)")) return; Kid.setOwner(null); try{ FB.set("/hy/pads/"+Online.dev(), null); }catch(e){} padList=null; keepScroll=true; draw(); return; }
    if(a==="acPadReg"){ const o=Kid.owner(), nm=(get("hyeng_nick")||"학원 패드").trim().slice(0,20);
      if(!confirm("🏫 「"+nm+"」을 학원 패드로 등록할까요?\n\n· 아이들이 반 → 얼굴 → 비밀번호로 자기 계정에 들어와요 (이름 고르기 없음)\n· 이 패드에 있던 기록은 서버에 맡기고 패드를 비워요"+(o?"\n· 주인 "+o.n+" 기록은 "+o.n+"가 처음 로그인할 때 계정으로 옮겨요":"")+"\n\n계속할까요?")) return;
      msg("서버에 맡기는 중…"); hyPadReg(tk, nm).then(r=>{ if(!r || !r.ok){ msg("⚠️ "+((r&&r.err)||"실패")+" — 패드는 그대로예요"); return; } alert("🏫 「"+r.n+"」 = 학원 패드예요"+(r.owner?"\n🧸 "+r.owner+" 기록은 "+r.owner+"가 로그인할 때 계정으로 와요":"")+"\n\n이제 첫 화면에 반 → 얼굴이 떠요."); location.href=location.pathname; }); return; }
    if(a==="acPadOff"){ if(!confirm("🏫 학원 패드 등록을 풀까요?\n\n얼굴 로그인이 꺼지고 보통 기기가 돼요.\n(예전 「이름 고르기」 공용 패드로 쓰려면 이름을 「한양…」「…패드」로)")) return;
      Online.submit({type:"acctPadDel", tk, dk:Online.dev()}).catch(()=>null).then(()=>{ try{ localStorage.removeItem("hyeng_acpad"); localStorage.removeItem("hyeng_acpad_kids"); }catch(e){} msg("등록을 풀었어요", true); setTimeout(()=>location.reload(), 600); }); return; }
    if(a==="padGrad"){ const o=Kid.owner(); if(!o) return;
      if(!confirm("🎓 "+o.n+" 졸업\n\n이 패드의 "+o.n+" 기록(💎 보석·👕 옷·📖 도감·⭐ 공부·🏡 My Town)을 서버에 맡기고 패드를 비워요.\n"+o.n+" 새 기기에서 이름을 고르면 「가져올까요?」가 떠요.\n\n계속할까요?")) return;
      msg("서버에 맡기는 중…"); Move.grad().then(r=>{ if(!r || !r.ok){ msg("⚠️ "+((r&&r.err)||"실패")+" — 패드는 그대로예요"); return; } Kid.setOwner(null); padList=null; alert("🎓 "+r.n+" 기록을 서버에 맡겼어요 ("+r.kb+"KB).\n패드는 비었어요 — 새 주인을 정해 주세요."); location.reload(); }); return; }
    if(a==="ntDays"){ ntDays=+el.dataset.d; el.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on", b===el)); return; }
    if(a==="ntPost"){ const text=($("adNtText").value||"").trim(); if(text.length<2) return msg("공지 내용을 적어 주세요");
      if(!confirm("모든 아이에게 이 공지를 올릴까요?\n\n"+text)) return;
      post({type:"notice", text, days:ntDays}, ()=>{ $("adNtText").value=""; msg("올렸어요! 아이들 게임에 곧 떠요", true); setTimeout(()=>check(true), 600); }); return; }
    if(a==="ntOff"){ if(!confirm("이 공지를 내릴까요?")) return; post({type:"noticeOff", id:el.dataset.id}, ()=>{ check(true); }); return; }
    if(a==="who"){ whoK=el.dataset.k; el.parentNode.querySelectorAll("button").forEach(b=>b.classList.toggle("on", b===el));
      const r=$("adWhoRow"), w=$("adWho"); r.style.display = whoK==="all" ? "none" : ""; w.value=""; w.placeholder = whoK==="dev" ? "기기 코드 (시트 기기별 이름·명단)" : "게임 이름 (예: 토토)"; sendLab(); return; }
    if(a==="whoPick"){ const w=$("adWho"); if(w) w.value=el.dataset.n; if(whoK!=="nick"){ const b=document.querySelector('#adWhoSeg [data-k="nick"]'); if(b) act("who", b); } sendLab(); return; }
    if(a==="valQ"){ const k=$("adKind"); if(k && k.value!=="보석"){ k.value="보석"; k.dispatchEvent(new Event("change")); } $("adVal").value=el.dataset.v; sendLab(); return; }
    if(a==="memoQ"){ $("adMemo").value=el.dataset.v; return; }
    if(a==="whoMe"){ const w=$("adWho"); if(whoK==="dev") w.value=get("hyeng_dev")||""; else w.value=(get("hyeng_nick")||""); sendLab(); return; }
    if(a==="sendGo"){ const who = whoK==="all" ? "모두" : ($("adWho").value||"").trim(), kind=$("adKind").value, value=($("adVal").value||"").trim(), memo=($("adMemo").value||"").trim();
      if(!who) return msg("누구에게 보낼지 적어 주세요");
      if(kind==="이름" && who==="모두") return msg("이름 바꾸기는 한 사람씩만 보낼 수 있어요 (모두에게 보내면 모든 아이 이름이 같아져요)");   // (v289) QA
      if(kind!=="이름권" && !value) return msg("값을 적어 주세요 ("+(KINDS.find(x=>x[0]===kind)||[])[2]+")");
      if(kind==="보석" && !/^[+-]?\d+$/.test(value.replace(/\s/g,""))) return msg("보석은 +50 이나 -30 처럼 숫자로");
      const odd=whoK==="nick" && !toKnown(who);   /* (v789) */
      if(!confirm((odd ? "⚠️ 명단에 없는 이름이에요 — 글자가 다르면 아이가 못 받아요\n\n" : "")+(who==="모두"?"모든 아이":"「"+who+"」"+(whoK==="nick" && toTag(who) ? " #"+toTag(who) : ""))+"에게 보낼까요?\n"+kind+" "+value+(memo?"\n“"+memo+"”":""))) return;
      post({type:"actAdd", who, kind, value, memo, dev:whoK==="dev"?1:0}, ()=>{ $("adVal").value=""; $("adMemo").value=""; sendLab(); msg("보냈어요! 시트 「조치」 탭에 들어갔어요", true); }); return; }
    if(a==="g"){ Wallet.adjust(+el.dataset.n); }
    else if(a==="gset"){ const v=parseInt($("adSet").value,10); if(!(v>=0)) return msg("숫자를 넣어 주세요"); Wallet.adjust(v-Wallet.gems()); }
    else if(a==="charAll"){ if(!confirm("이 기기의 캐릭터를 모두 열까요?")) return; Unlock.all(); }
    else if(a==="charReset"){ if(!confirm("기본 캐릭터 3개만 남기고 잠글까요?")) return; Unlock.reset(); }
    else if(a==="shopAll"){ if(!confirm("이 기기에 상점 물건을 모두 줄까요? (되돌리려면 「산 물건 지우기」)")) return; OUTFITS.concat(TRAILS, HITS).forEach(o=>{ if(!o.hidden && o.price) Wallet.give(o.id); }); }
    else if(a==="shopReset"){ if(!confirm("산 물건을 모두 지울까요? (보석은 돌려주지 않아요)")) return; const W=Wallet.raw(); W.owned=[]; W.wear={}; W.sel={}; W.fx=null; try{ localStorage.setItem("hyeng_wallet_v1", JSON.stringify(W)); }catch(e){} }
    else if(a==="nameTk"){ NameCard.give(1); }
    else if(a==="dexFill"||a==="dexOpen"||a==="dexClear"){ const g=$("adDexG").value, ng=$("adDexNoGift").checked, gn=g?Study.BOOKS[g].nm:"전체";
      if(a==="dexClear" && (!confirm(gn+" 도감을 비울까요? (모은 카드가 사라져요)") || !confirm("정말 비울까요? 되돌릴 수 없어요."))) return;
      if(a==="dexFill" && !confirm(gn+" 도감 단어를 모두 모을까요?")) return;
      const n=Dex.admin(a==="dexFill"?"fill":a==="dexOpen"?"open":"clear", a==="dexOpen"?"":g, ng);
      try{ refreshDexBadge(); }catch(e){} keepScroll=true; draw(); refresh(); return msg((a==="dexFill"?"모은 카드 +":a==="dexOpen"?"연 카드 ":"지운 카드 ")+n, true); }
    else if(a==="studyAll"){ if(!confirm("이 기기의 Daily 30 Stage 를 모두 열까요?")) return; Study.SETS.forEach(set=>Study.lessons(set).forEach(l=>Study.setLv(set,l.n,1))); }
    else if(a==="studyReset"){ if(!confirm("Daily 30 공부 기록(별)을 지울까요?")) return; const s=Study.load(); s.lv={}; s.seen={}; Study.save(); try{ window.HYSAFE && HYSAFE.rebase(); }catch(e){} }
    else if(a==="paidReset"){ if(!confirm("받은 보상 기록을 지울까요? 같은 보상을 다시 받을 수 있게 돼요.")) return; const W=Wallet.raw(); W.paid={}; try{ localStorage.setItem("hyeng_wallet_v1", JSON.stringify(W)); }catch(e){} }
    else if(a==="exp"){ const o={}; keys().forEach(k=>o[k]=get(k)); const t=JSON.stringify({hyeng:GAME_VER, t:Date.now(), data:o});
      $("adData").value=t; try{ navigator.clipboard.writeText(t).then(()=>msg("복사했어요 ("+Math.round(t.length/1024)+"KB)", true),()=>msg("아래 글을 길게 눌러 복사하세요")); }catch(e){ msg("아래 글을 길게 눌러 복사하세요"); } return; }
    else if(a==="imp"){ let o; try{ o=JSON.parse($("adData").value); }catch(e){ return msg("내보낸 글이 아니에요"); }
      if(!o || !o.data || typeof o.data!=="object") return msg("내보낸 글이 아니에요");
      if(!confirm("이 기기의 기록을 붙여 넣은 기록으로 바꿀까요?")) return;
      keys().forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} });
      Object.keys(o.data).forEach(k=>{ if(/^(hyeng|wgr)_/.test(k) && k!=="hyeng_dev" && k!=="hyeng_admin_key" && typeof o.data[k]==="string") try{ localStorage.setItem(k, o.data[k]); }catch(e){} });
      location.reload(); return; }
    else if(a==="wipe"){ if(!confirm("이 기기의 모든 기록(보석·옷·도감·공부·학습 기록)을 지울까요?") || !confirm("정말 지울까요? 되돌릴 수 없어요.")) return;
      keys().forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} }); location.reload(); return; }
    else if(a==="lock"){ ok=false; tk=""; ss(SK,null); ss(TK,null); try{ localStorage.removeItem(RK); }catch(e){} rep=null; close(); return; }
    else return;
    try{ SFX.click(); }catch(e){}
    keepScroll=true; draw(); refresh(); msg("바꿨어요", true);
  }
  function flash(el, t){ const o=el.textContent; el.textContent=t; setTimeout(()=>{ el.textContent=o; }, 1400); }
  /* 메뉴·상점 숫자 다시 그리기 */
  function refresh(){ try{ Unlock.paint(); }catch(e){} try{ if(typeof CharPick!=="undefined") CharPick.draw(); }catch(e){} }
  /* (v753 P1-C) 🟢 지금 접속(HyNowT · 이 파일 위)이 쓰는 관리 화면 안쪽 — 열쇠 · 알림 · 보내기 · 탭 옮기기 · 아이 한 장 · 숙제 칸 채우기 */
  function nowBr(){ if(nowBr._b) return nowBr._b;
    return (nowBr._b={ ok:()=>ok, on:()=>ok && $("shAdmin").classList.contains("on"), tk:()=>tk, ready:()=>!!ready(), need:v=>srvNeed(v), msg, post, toWho, ph:()=>PH(), touch:()=>{ if(ok) ss(SK,String(Date.now())); },
      wd:()=>wide(), tab:()=>tab, fit:()=>wdFit(), unpick:()=>{ tmPick=""; const L=$("adTmList"); if(L) L._h=""; if(tab==="class") paintTeam(); else kidSheet(); },   /* (v753 P1-H) 넓은 화면 레일 · 두 칸 */
      km:k=>{ try{ return kModel().find(x=>x.k===k)||null; }catch(e){ return null; } },
      kidK:()=>{ const s=$("adKidSh"); return tmPick && s && !s.hidden ? tmPick : ""; }, kidSheet:()=>kidSheet(),
      pick:k=>{ if(!HyBoss.kids()[k]) return false; tmPick=k; const L=$("adTmList"); if(L) L._h=""; if(tab==="class") paintTeam(); else kidSheet(); return true; },
      go:t=>{ tmPick=""; tab=normTab(t); sdFor(t); ss(TB,tab); draw(); try{ $("shAdmin").querySelector(".sheetIn").scrollTop=0; }catch(e){} after(); },
      setSub:s=>{ tmPick=""; tab="set"; sub=s; ss(TB,tab); ss("hyeng_admin_sub",s); draw(); try{ $("shAdmin").querySelector(".sheetIn").scrollTop=0; }catch(e){} after(); },   /* (v753 P1-F) */
      appr:()=>{ tmPick=""; tab="today"; ss(TB,tab); draw(); try{ $("shAdmin").querySelector(".sheetIn").scrollTop=0; }catch(e){} after(); setTimeout(()=>{ const c=$("adApprT"); if(c && c.firstChild){ c.classList.add("adFlash"); setTimeout(()=>c.classList.remove("adFlash"), 1400); } }, 120); },
      hwFor:k=>{ const x=HyBoss.kids()[k]||{}; let fl=0; tmPick=""; tab="work"; ss(TB,tab); draw(); try{ $("shAdmin").querySelector(".sheetIn").scrollTop=0; }catch(e){} after();
        const sv=(id,v)=>{ const e=$(id); if(e && !e._nw && [...e.options].some(o=>o.value===String(v))){ e._nw=1; e.value=String(v); e.dispatchEvent(new Event("change")); return e; } return null; };
        const fill=()=>{ if(tab!=="work") return; sv("adHwTeam", x.t||"all"); sv("adGwTeam", x.t||"all"); const g=sv("adGwKid", k); const cd=g && g.closest(".adCard");   /* 숙제 탭이 목록을 받고 다시 그려도(새 칸) 한 번 더 채움 · 선생님이 바꾼 칸은 그대로 */
          if(cd && !fl){ fl=1; try{ cd.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){} cd.classList.add("adFlash"); setTimeout(()=>cd.classList.remove("adFlash"), 1400); msg("📝 「"+(x.n||"")+"」에게 맞춰 숙제 칸을 채웠어요 — 📒 문법은 이 아이 한 명 · 📌 Stage 는 반 전체", true); } };
        [60, 400, 1200, 2500, 4500].forEach(t=>setTimeout(fill, t)); } }); }
  function open(){ devL=null;   /* (v722) 열 때마다 선생님 기기 목록 새로 */ let pinNow=false; if(!ok && fresh()){ ok=true; tk=ss(TK)||""; pinNow=true; }   /* (v753 P1-A) 비밀번호는 AdmPin(index.html)이 확인 → 이 탭 10분 표시를 여기서 읽음 (관리 파일을 미리 받아 둔 뒤 넣은 경우) */ if(ok && !fresh()){ ok=false; tk=""; ss(SK,null); ss(TK,null); } else if(ok) ss(SK,String(Date.now()));
    draw._k=""; draw(); $("shAdmin").classList.add("on"); wdFit(); try{ noBounce($("shAdmin").querySelector(".sheetIn")); }catch(e){} requestAnimationFrame(tabInd); try{ $("shAdmin").querySelector(".sheetIn").scrollTop=0; }catch(e){} if(ok){ check(pinNow); after(); } try{ if(ok) HyNowT.listen(nowBr()); }catch(e){ console.error(e); } apPoll(ok); }   /* 비밀번호를 막 넣었으면 열쇠 확인을 새로 (예전 act pin 의 check(true)) */
  /* (v737) 옛 아이폰(사파리 16 아래 = overscroll-behavior 없음) — 맨 위·맨 아래에서 더 끌면 화면 전체가 튕기며 탭 바가 딸려 옴 → 그 끌기만 막음 (안쪽 옆 스크롤 표·칩 줄은 그대로) */
  function noBounce(sc){ if(!sc || sc._nb) return; sc._nb=1; let y0=0, x0=0;
    sc.addEventListener("touchstart", e=>{ const t=e.touches[0]; y0=t.clientY; x0=t.clientX; }, {passive:true});
    sc.addEventListener("touchmove", e=>{ if(e.touches.length!==1) return; const t=e.touches[0], dy=t.clientY-y0, dx=t.clientX-x0; if(Math.abs(dx)>Math.abs(dy)) return;
      for(let el=e.target; el && el!==sc; el=el.parentElement){ if(el.scrollHeight>el.clientHeight+1 && /auto|scroll/.test(getComputedStyle(el).overflowY)) return; }
      const top=sc.scrollTop<=0, end=sc.scrollTop+sc.clientHeight>=sc.scrollHeight-1; if((top && dy>0) || (end && dy<0)){ if(e.cancelable) e.preventDefault(); } }, {passive:false}); }
  function close(){ $("shAdmin").classList.remove("on"); try{ rmSync(false); }catch(e){} try{ HyNowT.stop(); }catch(e){} apPoll(false); whClose(); mcCf=false; mcCfPaint(); tmPick=""; kidSheet(); }   /* (v735) PC·패드 서랍도 */
  ["adBody","adTabs","adGearBtn","adNav","adConn","adKidSh"].forEach(id=>$(id).addEventListener("click", e=>{ const b=e.target.closest("[data-ad]"); if(b && !b.disabled) act(b.dataset.ad, b); }));
  $("btnAdminX").addEventListener("click", ()=>{ try{ SFX.click(); }catch(e){} close(); });
  try{ matchMedia("(max-width:640px)").addEventListener("change", ()=>{ if($("shAdmin").classList.contains("on")){ draw(); after(); } }); }catch(e){}   /* (v728) 휴대폰 ↔ 넓은 화면 (돌리기) */
  $("adLockBtn").addEventListener("click", ()=>{ try{ SFX.click(); }catch(e){} if(!ok){ close(); return; } ok=false; tk=""; ss(SK,null); ss(TK,null); try{ localStorage.removeItem(RK); }catch(e){} rep=null; close(); });   // (v306) 머리 줄에서 바로 잠그기
  $("adBody").addEventListener("keydown", e=>{ if(e.key==="Enter" && e.target.id==="adPin") act("pin"); });
  $("btnAdminClose").addEventListener("click", ()=>{ try{ SFX.click(); }catch(e){} close(); });
  return { open, close, redraw:()=>{ try{ draw(); }catch(e){} }, isOn:()=>ok, _srv:()=>srv, _b:()=>nowBr(), _rep:()=>rep && rep.d, _svRe:()=>{ svAt=0; paintTodo(); }, _tab:t=>{ if(OLD_TAB[t]){ if(t!=="team" && t!=="raid") sub=t; } else if(SUBS.some(x=>x[0]===t)){ sub=t; t="set"; } else if(t==="set" && !SUBS.some(x=>x[0]===sub)) sub="key"; { tab=normTab(t, sub); sdFor(t, t==="set" ? sub : ""); } draw(); after(); }, paintRaid };
})();
try{ HYMOD.ran("admin"); }catch(e){}
