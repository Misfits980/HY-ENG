/* (v744) 🔐 계정 저장 공통 — 게임(index.html · acct.js)과 My Town(proto/house.html)이 같은 묶음·해시·「내가 보낸 것」 확인·받아 오기 규칙을 씀
   1차 점검(tools/audit/AUDIT_2026-11-30.md) C2·C4·C6·C14 에서:
   - 기기마다 다른 칸(효과음·화질·렉 단계·사용 시간 hyeng_use_v1 · 랭킹 캐시 · 출입증 캐시 …)은 계정 묶음에 안 넣음 · 받아 올 때·로그아웃 때도 그대로 (C14)
     → 5초마다 바뀌는 사용 시간 때문에 「이 기기에서 바뀜」으로 잘못 보고 맡기던(park) 것도 없어짐
   - 저장(PUT) 전에 「보내는 중 {rev, h}」 을 적어 두고, 서버 rev 가 다르면 서버 main.h 가 내가 보낸 것인지 먼저 봄 (C4 · 답만 끊긴 저장)
   - 선생님 조치 처리 표시(hyeng_acts_v1)는 계정에 같이 실어 다른 기기에서 또 받지 않게 (C5) · 받아 올 때는 합침
   - My Town 은 acct.js 를 안 실음 → HYSYNC.lite 로 화면을 내릴 때·1분마다 계정에 저장 · 켤 때·돌아올 때 다른 기기 기록이 있으면 받아 옴 (C6)
   서버 요청: 늘지 않음 — 저장은 바뀐 게 있을 때만 · rev 확인은 작은 값 하나 · main.h 는 rev 가 다를 때만 */
(function(){
  "use strict";
  const AK="hyeng_acct", AS="hyeng_acct_sync", ACTS="hyeng_acts_v1", HV=2;
  const FBU="https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app";
  /* index.html Move.SKIP 과 똑같아야 함 (시험 sync744 이 같은지 봄) */
  const SKIP=/^(hyeng_acct\w*|hyeng_acpad\w*|hyeng_dev|hyeng_admin_\w*|hyeng_teacher_dev|hyeng_fb_key|hyeng_unhook|hyeng_rebind|hyeng_nick|hyeng_tag|hyeng_pad_owner|hyeng_fb_url|hyeng_fb_q|hyeng_fb_local|hyeng_sheetq|hyeng_kid|hyeng_acts_v1|hyeng_gift_done|hyeng_move_seen|hyeng_hb2)$/;
  /* 기기 칸 — 이 기기 설정·캐시·사용 시간 (계정을 따라가면 안 됨) */
  const DEV=/^hyeng_(use_v1|rkc_\w+|alive_\w+|fb_auth|perf\w*|qual\w*|sound_v1|news_seen|notice\w*|mic_off|runvoice|exp|me)$/;
  const tabOff=()=>{ try{ return !!(window.HY_TAB && HY_TAB.off()); }catch(e){ return false; } };   /* (v751) 🗂 다른 탭이 쓰는 중 = 이 탭은 저장·받아 오기 안 함 */
  const jget=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||"null"); return v==null?d:v; }catch(e){ return d; } };
  const jset=(k,v)=>{ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
  function keys(){ const out=[]; try{ for(let i=0;i<localStorage.length;i++){ const k=localStorage.key(i); if(/^(hyeng|wgr)_/.test(k)) out.push(k); } }catch(e){} return out; }
  /* 계정 묶음 (legacy=true 면 v743 까지의 Cloud.pack 과 같은 묶음 — 옛 해시와 견줄 때만) */
  function pack(legacy){ const d={};
    keys().forEach(k=>{ if(SKIP.test(k) || /^hyeng_(cloud_|move_)/.test(k)) return; if(!legacy && DEV.test(k)) return; if(k.indexOf("@")>=0 && k.indexOf("hyeng_proto_@")!==0) return; try{ d[k]=localStorage.getItem(k); }catch(e){} });
    if(!legacy){ try{ const a=localStorage.getItem(ACTS); if(a && a!=="{}") d[ACTS]=a; }catch(e){} }
    return d; }
  function hash(t){ let h=2166136261; for(let i=0;i<t.length;i++){ h^=t.charCodeAt(i); h=Math.imul(h,16777619)>>>0; } return h.toString(36)+"."+t.length; }
  function cur(){ const data=pack(), t=JSON.stringify(data); return {data, t, h:hash(t)}; }
  /* 마지막으로 서버와 맞춘 뒤 이 기기 기록이 그대로인가 */
  function same(S){ if(!S || !S.h) return false; if(S.hv===HV) return cur().h===S.h; try{ return hash(JSON.stringify(pack(true)))===S.h; }catch(e){ return false; } }
  /* 받아 올 때 — 계정 칸만 지우고(기기 칸·건너뛰는 칸은 그대로) 서버 것을 씀 · 조치 처리 표시는 합침 */
  function wipe(){ keys().forEach(k=>{ if(SKIP.test(k) || DEV.test(k)) return; try{ localStorage.removeItem(k); }catch(e){} }); }
  function mergeActs(v){ let a={}, b={}; try{ a=JSON.parse(localStorage.getItem(ACTS)||"{}")||{}; }catch(e){} try{ b=JSON.parse(v||"{}")||{}; }catch(e){} try{ localStorage.setItem(ACTS, JSON.stringify(Object.assign({}, b, a))); }catch(e){} }
  function write(data){ let bad=0; Object.keys(data||{}).forEach(k=>{ const v=data[k]; if(typeof v!=="string" || !/^(hyeng|wgr)_/.test(k) || /^hyeng_acct/.test(k) || DEV.test(k)) return;
      if(k===ACTS){ mergeActs(v); return; } if(SKIP.test(k)) return; try{ localStorage.setItem(k, v); }catch(e){ bad++; } }); return bad; }
  /* 서버 기록(main 또는 park 한 개) → 이 기기 (새로 켜는 것은 부르는 쪽) */
  function unpack(m){ let o=null; try{ o=JSON.parse(m.d); }catch(e){} return (o && o.data) || {}; }
  function mark(a, rev, h, sm){ const o={uid:a.uid, rev:rev|0, h, at:Date.now(), hv:HV}; if(sm) o.sm=sm; jset(AS, o); return o; }
  /* 「내가 보낸 저장인데 답만 끊김」 — 서버 rev 가 내가 보내던 rev 이고 서버 main.h 가 내가 보낸 해시면 맞춘 것으로 */
  async function own(fb, a, S, sr){ if(!S || !S.p || (S.p.rev|0)!==(sr|0) || !S.p.h) return false;
    const m=await fb("/kacct/"+a.uid+"/main/h", "GET"); if(!m.ok || m.v!==S.p.h) return false;
    mark(a, sr, S.p.h, S.sm); return true; }
  function body(a, c, rev, sm){ let v=""; try{ v=String(window.GAME_VER || (typeof GAME_VER!=="undefined" ? GAME_VER : "") || ""); }catch(e){} return {at:Date.now(), dev:a ? a.dk : "", rev:rev|0, v, sm:sm||{}, h:c.h, d:JSON.stringify({hyeng:v, data:c.data})}; }
  /* (v789) 🛟 되살리는 중이거나(hold) 모은 것이 마지막으로 맞춘 것보다 줄었으면(shrunk) 서버에 올리지 않음 (guard.js 저장 지킴이) */
  const hold=()=>{ try{ return !!(window.HYSAFE && HYSAFE.hold()); }catch(e){ return false; } }, shrunk=S=>{ try{ return !!(window.HYSAFE && S && S.sm && HYSAFE.shrunk(S.sm)); }catch(e){ return false; } };
  /* ── My Town 용 가벼운 저장 (acct.js 없이) ── */
  const lite={ busy:false, T:0, on:false, kpH:"",
    acct(){ const a=jget(AK,null); return a && a.uid && a.ds && a.tok && Date.now()<(a.exp||0)-60000 ? a : null; },
    async fb(path, method, val){ const a=this.acct(); if(!a) return {ok:false, err:"tok"};
      try{ const r=await fetch(FBU+path+".json?auth="+encodeURIComponent(a.tok), method==="GET" ? {cache:"no-store"} : {method, headers:{"Content-Type":"application/json"}, body:JSON.stringify(val)});
        if(r.status===401) return {ok:false, err:"deny"}; if(!r.ok) return {ok:false, err:"http"+r.status}; return {ok:true, v:await r.json()}; }catch(e){ return {ok:false, err:"net"}; } },
    sm(S){ const o=Object.assign({}, (S && S.sm) || {}); try{ const W=JSON.parse(localStorage.getItem("hyeng_wallet_v1")||"null"); if(W){ o.g=W.gems|0; o.e=W.earned|0; } }catch(e){} return o; },
    pend(){ try{ return sessionStorage.getItem("hyeng_acct_pend")==="1"; }catch(e){ return false; } },
    async save(){ if(this.busy || this.pend() || tabOff() || hold()) return false; const a=this.acct(); let S=jget(AS,{}); if(!a || S.uid!==a.uid || S.part) return false;
      if(shrunk(S)){ if(!(await HYSAFE.fix())) try{ sessionStorage.setItem("hyeng_acct_pend","1"); }catch(e){} return false; }   /* (v789) 여벌로 되살림 · 없으면 게임으로 돌아가서 서버 것으로 */   /* (v751) part = 저장 공간이 꽉 차 계정 기록을 다 못 받은 기기 → 올리지 않음 */
      let c=cur(); if(S.hv===HV && c.h===S.h) return true; if(S.hv!==HV && same(S)){ mark(a, S.rev, c.h, S.sm); return true; }   // 옛 해시 → 새 해시로만 (안 바뀜)
      this.busy=true;
      try{ const rv=await this.fb("/kacct/"+a.uid+"/main/rev", "GET"); if(!rv.ok) return false; const sr=rv.v|0;
        if(sr!==(S.rev|0)){ if(!(await own(this.fb.bind(this), a, S, sr))){ try{ sessionStorage.setItem("hyeng_acct_pend","1"); }catch(e){} return false; } S=jget(AS,{}); c=cur(); if(c.h===S.h) return true; }
        const sm=this.sm(S); jset(AS, Object.assign({}, S, {p:{rev:sr+1, h:c.h}}));
        const r=await this.fb("/kacct/"+a.uid+"/main", "PUT", body(a, c, sr+1, sm)); if(r.ok) mark(a, sr+1, c.h, sm);
        else if(r.err==="deny"){ try{ sessionStorage.setItem("hyeng_acct_pend","1"); }catch(e){} }   /* (v745 · C7) 규칙이 rev+1 만 받음 → 그새 다른 기기가 저장 = 게임으로 돌아가서 정함 */
        return r.ok; }
      finally{ this.busy=false; } },
    /* (v745 · C9) 화면을 내릴 때·떠날 때 — rev 를 묻지 않고 keepalive PUT 하나 (rev = 마지막 맞춘 rev + 1 · 겹치면 규칙이 거절) · 60KB 넘으면 save() */
    leave(){ if(this.pend() || tabOff() || hold()) return; const a=this.acct(); const S=jget(AS,{}); if(!a || S.uid!==a.uid || S.part || same(S) || shrunk(S)) return;
      const c=cur(); if(this.kpH===c.h) return; const rev=(S.rev|0)+1, sm=this.sm(S);
      let txt="", n=1e9; try{ txt=JSON.stringify(body(a, c, rev, sm)); n=new TextEncoder().encode(txt).length; }catch(e){}
      if(!txt || n>60000){ this.save(); return; }
      jset(AS, Object.assign({}, S, {p:{rev, h:c.h}})); this.kpH=c.h;
      const end=ok=>{ this.kpH=""; if(ok){ const S2=jget(AS,{}); if(S2.uid===a.uid && (S2.rev|0)===rev-1) mark(a, rev, c.h, sm); } };
      try{ fetch(FBU+"/kacct/"+a.uid+"/main.json?auth="+encodeURIComponent(a.tok), {method:"PUT", keepalive:true, headers:{"Content-Type":"application/json"}, body:txt}).then(r=>end(r.ok), ()=>end(false)); }catch(e){ this.kpH=""; this.save(); } },
    /* 켤 때 · 다시 보일 때: 다른 기기가 저장했으면 — 여기서 바뀐 게 없으면 받아 오고 새로 켬 · 바뀌었으면 게임으로 돌아갈 때 정함(맡김은 게임 쪽 한 곳에서만) */
    async check(){ const a=this.acct(); const S=jget(AS,{}); if(!a || S.uid!==a.uid || this.busy || S.part || tabOff() || hold()) return;
      const rv=await this.fb("/kacct/"+a.uid+"/main/rev", "GET"); if(!rv.ok || (rv.v|0)===(S.rev|0)) return;
      if(await own(this.fb.bind(this), a, S, rv.v|0)) return;
      if(!same(S)){ try{ sessionStorage.setItem("hyeng_acct_pend","1"); }catch(e){} return; }
      const m=await this.fb("/kacct/"+a.uid+"/main", "GET"); if(!m.ok || !m.v || !m.v.d) return;
      wipe(); write(unpack(m.v)); jset(AS, null); const c=cur(); mark(a, m.v.rev|0, c.h, m.v.sm);
      try{ sessionStorage.setItem("hyeng_acct_why", "pull"); }catch(e){} location.reload(); },
    start(){ if(this.on) return; this.on=true; const a=this.acct(); if(!a) return;
      setTimeout(()=>this.check(), 1500);
      this.T=setInterval(()=>{ if(!document.hidden) this.save(); }, 60000);
      document.addEventListener("visibilitychange", ()=>{ if(document.hidden) this.leave(); else this.check(); });
      addEventListener("pagehide", ()=>{ this.leave(); });
      addEventListener("online", ()=>{ this.save(); }); } };
  window.HYSYNC={AK, AS, ACTS, HV, SKIP, DEV, keys, pack, hash, cur, same, wipe, write, unpack, mark, own, body, mergeActs, lite, hold, shrunk};
  /* (v789) 🛟 깨진 칸을 되살릴 서버 기록 — 로그인한 아이(게임 · My Town) · 로그인 안 한 아이는 게임 쪽(Cloud)이 바꿔 둠 */
  try{ if(window.HYSAFE && !HYSAFE.more) HYSAFE.more=async()=>{ if(!lite.acct()) return null; const m=await lite.fb("/kacct/"+lite.acct().uid+"/main", "GET"); return m.ok && m.v && m.v.d ? unpack(m.v) : null; }; }catch(e){}
})();
