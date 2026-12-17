"use strict";
/* (v753) 📦 gramui — tools/split753.py 가 index.html 에서 옮김 (필요할 때 HYMOD.need('gramui') 로 받음) · 이제부터는 이 파일을 고침 */
var GramUI = {
  g:null, mode:"cards", ci:0, ck:false, qs:[], qi:0, first:0, n:0, miss:[], t0:0, done:false, peek:false, tier:1, full:false, cm:[], pkN:0,
  /* (v753) 카드 그리기 도구는 첫 화면 GramCard (Daily 30 문법 노트 · 생활영어도 씀) */
  E(t){ return GramCard.E(t); }, hl(t){ return GramCard.hl(t); }, plain(t){ return GramCard.plain(t); }, shuf(a){ return GramCard.shuf(a); },
  say(t){ try{ Voice.speak(this.plain(t).replace(/___/g, ""), 0.85); }catch(e){} },
  bk(){ return this.isMix() ? this.mixBk : this.g ? Gram.bookOf(this.g.id) : "g34"; },
  isMix(){ return !!(this.g && /^mix-/.test(this.g.id)); },
  /* (v624) 📒 🔀 문법 섞어 풀기 — 연구(Suzuki & Sunada 2019: 한 규칙씩 몰아 한 뒤 여러 규칙을 섞어 푼 쪽이 가장 좋았음)
     문법 노트에서 배운 문법 2~4개를 섞어 10문제 · 같은 문법이 연달아 안 나오게 · 오래 안 본 문법 먼저 · 하루 첫 번 💎2 */
  mixPool(bk){ if(bk==="mid") return fetch("data/hsq.json").then(r=>r.ok?r.json():null).catch(()=>null).then(H=>{ if(!Array.isArray(H)) return [];
      const ks=GNote.LV[2][1].filter(k=>["conj","dur","inf"].indexOf(k)<0).concat(["conj","dur","inf"]).filter(k=>GNote.seen(k) && H.some(x=>x.k===k));   /* (v626) 동명사·완료·수동태·관계대명사·이어 주는 말·기간·to부정사도 문제 은행에 넣어 섞어 풀기 */
      const V=GNote.st(); return ks.map(k=>{ const a=(V.s||{})[k]||[0,0]; return {id:k, t:GNote.nm(k), at:(+((V.mx||{})[k])||0), ml:((V.ml||{})[k]|0), acc:((a[0]|0)+1)/((a[1]|0)+2), qs:H.filter(x=>x.k===k && (x.lv|0)<=1 && !x.sh && String(x.s||"").split("___").length===2 && Array.isArray(x.o) && x.o.length>=2)
        .map(x=>({k:"pick", s:x.s, o:x.o.slice(), a:x.o[0], ko:x.ko||"", w:x.why||"", gk:k}))}; }).filter(t=>t.qs.length); });
    /* (v627) acc = 섞기에서 맞힌 비율 + 마지막 문법 판 점수(5문제로 셈) · ml = 섞기 간격 칸 */
    return Gram.load().then(()=>Gram.list(bk).filter(g=>Gram.stars(g.id)>0).map(g=>{ const st=Gram.st(g.id)||{}, L=(st.last==null ? 80 : +st.last)/100*5;
      return {id:g.id, t:g.t, at:(+st.mx||0), ml:(st.ml|0), acc:((+st.mo||0)+L+1)/((+st.mn||0)+5+2), qs:g.qs.filter(q=>q.k!=="order")}; })); },
  /* (v627) 사용자: 「헷갈린 문법 먼저 + 간격」 — 섞기 날이 된 문법(안 섞어 봤거나 · 지난번 80% 아래면 다음 날 · 잘 맞히면 1·2·4·7·14일 뒤) 먼저, 그중 많이 틀린 것 먼저 */
  MIXGAP:[1,2,4,7,14],
  mixDue(t, now){ return !t.at || now >= t.at + this.MIXGAP[Math.min(t.ml|0, 4)]*864e5 - 6*36e5; },
  mixOrder(T, now){ now=now||Date.now(); return T.slice().sort((a,b)=>(this.mixDue(b,now)-this.mixDue(a,now)) || (a.acc-b.acc) || (a.at-b.at)).slice(0, 4); },
  mixStart(bk){ this.mixPool(bk).then(T=>{ if(!T || T.length<2){ hyToast("📒 문법을 두 개 넘게 배우면 섞어 풀 수 있어요"); return; }
      T=this.mixOrder(T); const P=T.map(t=>this.shuf(t.qs).map(q=>Object.assign({}, q, {from:t.t, gid:t.id}))), W=T.map(t=>1.5-Math.min(1, t.acc==null?.5:t.acc));   /* (v627) 많이 틀린 문법일수록 문제 더 */
      const out=[]; let last=null, guard=0; while(out.length<10 && guard++<200){ const ok=P.map((p,i)=>i).filter(i=>P[i].length && i!==last); const c=ok.length ? ok : P.map((p,i)=>i).filter(i=>P[i].length); if(!c.length) break;
        let r=Math.random()*c.reduce((x,j)=>x+W[j],0), i=c[c.length-1]; for(const j of c){ r-=W[j]; if(r<=0){ i=j; break; } } out.push(P[i].shift()); last=i; }
      this.g={id:"mix-"+bk, t:"섞어 풀기", emo:"🔀", cards:[], qs:[]}; this.mixBk=bk; this.mixT=T; this.tier=2; this.full=false; this.peek=false; this.cm=[]; this.pkN=0; this.done=false; this.t0=Date.now(); this._v0=Vis.tot();
      this.qs=out.map(q=>this.prep(q)); this.listen(2); this.qi=0; this.first=0; this.n=this.qs.length; this.miss=[]; this.mode="quiz"; StudyUI.view("stGram"); this.draw(); try{ $("scStudy").scrollTop=0; }catch(e){} }); },
  mixFinish(){ const Q=this.qs.filter(q=>!q.again), by={}; Q.forEach(q=>{ const b=by[q.from]=by[q.from]||[0,0]; b[1]++; if(q.res==="ok") b[0]++; });
    /* (v624) 연계: 📒 문법 노트 맞힌 비율·별(GNote) 에 넣고 · 섞은 문법은 「방금 함」으로 (다음엔 오래 안 본 문법이 먼저) */
    try{ const inv={}; Object.keys(GNote.GR).forEach(k=>{ inv[GNote.GR[k]]=inv[GNote.GR[k]]||k; }); Q.forEach(q=>{ const k=q.gk || inv[q.gid]; if(k) GNote.stat(k, q.res==="ok"); }); }catch(e){}
    try{ const now=Date.now(), ML=t=>{ const b=by[t.t]; return (!b || b[0]/b[1] >= .8) ? Math.min((t.ml|0)+1, 4) : 0; };   /* (v627) 80% 넘으면 간격 한 칸 위 · 아니면 내일 다시 */
      if(this.mixBk==="mid"){ const v=GNote.st(); v.mx=v.mx||{}; v.ml=v.ml||{}; (this.mixT||[]).forEach(t=>{ v.mx[t.id]=now; v.ml[t.id]=ML(t); }); GNote.put(v); }
      else (this.mixT||[]).forEach(t=>{ const b=by[t.t]||[0,0], st=Gram.st(t.id)||{}; Gram.put(t.id, {mx:now, ml:ML(t), mo:(+st.mo||0)+b[0], mn:(+st.mn||0)+b[1]}); }); }catch(e){}
    const pct=this.n ? this.first/this.n : 1, pass=pct>=0.7; let gem=0; try{ const key="grmix-"+this.mixBk+"-"+Study.today(); if(!Wallet.paid(key)){ Wallet.pay(key); gem=2; Wallet.addGems(gem, "📒 문법 섞어 풀기"); } }catch(e){}
    try{ DM.add("q", this.first|0); }catch(e){} this.res={mix:1, by, pct, pass, gem}; this.mode="end"; this.draw(); try{ $("scStudy").scrollTop=0; }catch(e){} try{ if(pass) SFX.tone(990,.18,"triangle",.05,1480); }catch(e){}
    try{ let nick="PLAYER"; try{ nick=(($("nick").value||"PLAYER").trim().slice(0,10).toUpperCase())||"PLAYER"; }catch(e){}
      Online.submit({nick, score:this.first*10, diff:"study", rule:"study-grammar", stage:0, acc:Math.round(pct*100), right:this.first, wrong:this.n-this.first, total:this.n, clear:pass?1:0, end:pass?"clear":"fail",
        set:({g34:"G3-4", g56:"G5-6", mid:"중등"}[this.mixBk]||"")+" 문법 · 🔀 섞어 풀기", secs:Math.min(3600, Math.max(0, Math.round((Date.now()-this.t0-(Vis.tot()-(this._v0||0)))/1000))), gems:Wallet.gems(), earned:Wallet.earned(), ver:GAME_VER, miss:this.miss.slice(0,10).join(" / ")}); }catch(e){} },
  mixEnd(){ const r=this.res, E=s=>this.E(s), K=Object.keys(r.by), weak=K.filter(k=>r.by[k][0]<r.by[k][1]).sort((a,b)=>r.by[a][0]/r.by[a][1]-r.by[b][0]/r.by[b][1]);
    return '<div class="grEnd"><div class="grEndI">🔀</div><h2>'+(r.pct>=1?'헷갈리지 않았어요!':r.pass?'잘 골라냈어요!':'조금 헷갈렸어요')+'</h2>'
      +'<p>한 번에 맞힘 <b>'+this.first+' / '+this.n+'</b></p>'+(r.gem?'<div class="stGem">💎 +'+r.gem+'</div>':'')
      +'<div class="grMixL">'+K.map(k=>{ const b=r.by[k]; return '<div class="grMixR'+(b[0]<b[1]?' weak':'')+'"><b>'+E(k)+'</b><span>'+'●'.repeat(b[0])+'<u>'+'●'.repeat(b[1]-b[0])+'</u></span></div>'; }).join('')+'</div>'
      +(weak.length ? '<p class="grEndNx">「'+E(weak[0])+'」 에서 제일 많이 헷갈렸어요'+(r.by[weak[0]][0]/r.by[weak[0]][1]<.8?' · 내일 또 섞어 줄게요':'')+' · 📒 노트에서 규칙을 다시 봐요</p>' : '<p class="grEndNx">섞여 나와도 다 알아봤어요 👏 · 며칠 뒤에 또 섞어 볼게요</p>')   /* (v627) 간격 알려 주기 */
      +'<div class="grEndB"><button class="stCheck" data-gr="mix">🔀 한 번 더 섞기</button><button class="stCheck ghost" data-gnote="'+E(this.mixBk)+'">📒 문법 노트</button><button class="stCheck ghost" data-gr="home">길로 돌아가기</button></div></div>'; },
  T(){ return (this.isMix() ? Gram.TIER : Gram.tiers(this.bk()))[this.tier]; },
  start(id, full){ Gram.load().then(()=>{ const g=Gram.get(id); if(!g){ hyToast("📡 문법 자료를 못 불러왔어요 — 인터넷을 확인해 주세요"); return; }
      if(!Gram.open(id)){ try{ SFX.tone(220,.12,"square",.03); }catch(e){} const L=Gram.list(Gram.bookOf(id)), k=L.indexOf(g); hyToast("🔒 Stage "+g.at+" 을 시작하거나 앞 문법("+(L[k-1]||{}).t+")을 끝내면 열려요"); return; }
      this.g=g; this.tier=Math.min(Gram.MAX, Gram.stars(id)+1); this.full=!!full || this.tier===1; this.sawD=!!full;
      this.mode = this.full ? "cards" : "recap"; this._misM=null; this.ci=0; this.ck=false; this.done=false; this.t0=Date.now(); this._v0=Vis.tot(); this.peek=false; this.cm=[]; this.pkN=0;
      this.cards().forEach(c=>{ if(c.q){ this.prep(c.q); c.q.tried=0; } });
      StudyUI.view("stGram"); this.draw(); try{ $("scStudy").scrollTop=0; }catch(e){} }); },
  /* 문제 고르기 — 별 단계마다 섞는 비율이 다르다 (Gram.TIER) */
  build(){ const T=this.T(), Q=this.g.qs, MQ=(this._misM||[]).map(m=>m.q).filter(Boolean);
    /* (v700) 「⚠️ 이렇게 틀리기 쉬워요」에 보여 준 문장(같은 sid 포함)은 이번 판 문제에서 뺌 — 답을 미리 보여 준 셈이라 · 빼서 문제 수가 줄면 빼지 않음 */
    const go=ex=>{ const by=f=>this.shuf(Q.filter(q=>f(q) && ex.indexOf(q)<0)), src={
      pick:by(q=>q.k==="pick" && !q.hd), hard:by(q=>q.k==="pick" && q.hd), ox:by(q=>q.k==="ox"), order:by(q=>q.k==="order"), fix:by(q=>q.k==="fix"), write:by(q=>q.k==="write") };
    /* (v652) 같은 문장에서 만든 문제(sid 가 같음 — 고르기·⭕❌·쓰기)는 한 판에 한 번만 */
    const usedS={}; ex.forEach(q=>{ if(q.sid!=null) usedS[q.sid]=1; }); const take=k=>{ const A=src[k]||[]; for(let i=0;i<A.length;i++){ const q=A[i]; if(q.sid!=null && usedS[q.sid]) continue; A.splice(i,1); if(q.sid!=null) usedS[q.sid]=1; return q; } return null; };
    let out=[]; Object.keys(T.mix).forEach(k=>{ if(k==="old") return; for(let i=0;i<T.mix[k];i++){ const q=take(k) || take("pick") || take("hard") || take("ox"); if(q) out.push(q); } });
    if(T.mix.old){ const L=Gram.list(this.bk()), prev=(this.bk()==="mid" ? L.filter(x=>x!==this.g) : L.slice(0, L.indexOf(this.g))).filter(x=>Gram.stars(x.id)>0);   /* (v651) 중등은 순서 없이 푸니 별 딴 다른 단원 모두 */
      const pool=this.shuf([].concat(...prev.map(x=>x.qs.filter(q=>q.k!=="order").map(q=>Object.assign({}, q, {from:x.t})))));
      for(let i=0;i<T.mix.old;i++){ const q=pool.shift() || take("pick") || take("ox") || take("hard"); if(q) out.push(q); } }
    /* 쉬운 것 → 어려운 것: 고르기 · OX → 순서 → 틀린 단어 · 섞어서 문제는 사이사이 */
    const rank=q=>({pick:0, ox:1, order:2, fix:3, write:3.6}[q.k]||0)+(q.hd?1.5:0)+(q.from?Math.random()*3:0);
    return out.map(q=>[rank(q)+Math.random()*0.9, q]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); };
    let out=go(MQ); if(MQ.length){ const o2=go([]), hist=L=>L.map(q=>q.k+(q.hd?"h":"")).sort().join(","); if(o2.length>out.length || hist(o2)!==hist(out)) out=o2; }   /* (v704) 빼서 문제 수뿐 아니라 갈래(★4 = 고치기 2개 등)가 달라져도 안 뺌 — gram651 */
    this.qs=out.map(q=>this.prep(Object.assign({}, q))); this.listen(this.tier>=3 ? 2 : 0); this.qi=0; this.first=0; this.n=this.qs.length; this.miss=[]; this.mode="quiz"; },
  /* (v627) 사용자: 「듣고 푸는 문법」 — ★3 부터 · 섞어 풀기: ⭕❌ 문제 2개를 글자 없이 듣고 고르기 (읽어 주는 목소리가 없는 기기는 안 함 · 「글자로 볼래요」 있음) */
  listen(n){ let ok=false; try{ ok=Voice.supported() && !Voice.broken && Voice.on!==false; }catch(e){} if(!ok || !n) return;
    this.shuf(this.qs.filter(q=>q.k==="ox" && !q.ls && String(q.s||"").split(" ").length<=9)).slice(0, n).forEach(q=>{ q.ls=1; }); },
  /* (v754 P2 A9) 순서 조각은 첫 대문자·끝 . ? ! 를 떼고 보여 줌 (Daily 30 odShow 와 같게 — I·이름은 그대로) · 💡 줄은 낱말을 띄어서 */
  tl(w){ try{ return StudyUI.odShow(w); }catch(e){ return w; } },
  hw(q){ return Array.isArray(q.w) ? q.w.join(" ") : q.w; },
  prep(q){ if(q.k==="pick") q.opts = q.o.indexOf("-")>=0 ? q.o.slice() : this.shuf(q.o); if(q.k==="order"){ q.tiles=this.shuf(q.w.map((w,i)=>i)); if(q.tiles.every((t,i)=>t===i) && q.w.length>1) q.tiles.reverse(); q.pickd=[]; } if(q.k==="write") q.got=""; q.res=null; q.pk=null; return q; },
  cards(){ if(this.isMix()){ const q=this.qs[this.qi]||{}; if(this.mixBk==="mid") return (GNote.cards(q.gk)||[]).concat(GNote.more(q.gk)||[]).filter(c=>c && c.ex); const g=Gram.get(q.gid); return g ? g.cards.filter(c=>c.k==="rule") : []; }   // (v624) 섞어 풀기 = 지금 문제의 문법
    return this.g.cards.filter(c=>c.k==="rule"); },
  optTxt(o){ return o==="-" ? "안 붙여요" : o; },
  /* ── 그리기 ── */
  top(pct, label){ return '<div class="stTop"><button class="stX" data-gr="quit" aria-label="그만하기">✕</button><div class="stProg"><i style="width:'+Math.round(pct*100)+'%"></i></div>'
      +'<button class="grRuleB" data-gr="peek">📒 규칙</button></div><div class="grHead"><i>'+this.g.emo+'</i><b>'+this.E(this.g.t)+'</b><small>'+this.E(label)+'</small></div>'; },
  /* (v624) 연구(8~11살은 규칙 설명보다 예문 연습 · Zhang 외, Kasprowicz 외) → G3-4 처음 배울 때는 「예문 먼저 → 무엇이 같은지 찾기 → 💡 규칙 보기(한 줄)」
     disc = 찾기 카드 (예문 3개만, 규칙은 눌러야 보임) · 📒 규칙 다시 보기·문법 노트는 지금처럼 설명 먼저 */
  discCard(c, big){ return GramCard.discCard(c, big); }, exRow(e){ return GramCard.exRow(e); }, ruleCard(c, big, disc){ return GramCard.ruleCard(c, big, disc); },
  goal(){ const T=this.T(); return '★'+this.tier+' '+T.nm+' · '+T.n+'문제 · '+Math.ceil(T.n*T.pass-1e-9)+'개 맞히면 ★'+this.tier; },
  /* 「기억나요?」 — 설명 카드마다 제목 + 첫 예문 한 줄 */
  recapHtml(){ const R=this.cards().filter(c=>c.k==="rule"), s=Gram.stars(this.g.id);
    return '<div class="stTop"><button class="stX" data-gr="home" aria-label="길로">◀</button><div class="stTitle">'+this.g.emo+' '+this.E(this.g.t)+'</div><div class="stSub">'+Gram.starHtml(s)+'</div></div>'
      +'<div class="grCard grRecap"><div class="grCH"><b>🤔 기억나요?</b></div><p class="grCP">문제 풀기 전에 규칙을 한 번 더 봐요. 예문을 누르면 읽어 줘요.</p>'
      +'<div class="grEx">'+R.map(c=>{ const e=c.ex[0]; return '<button class="grExR rc" data-say="'+this.E(this.plain(e[2]).replace(/^→\s*/, ""))+'"><i>'+e[0]+'</i><span><small class="grRcH">'+this.E(c.h)+'</small><b>'+(e[1]?'<s>'+this.hl(e[1])+'</s> '+(/^→/.test(e[2])?'':'→ '):'')+this.hl(e[2])+'</b></span><em>🔊</em></button>'; }).join('')+'</div>'
      +(()=>{ /* (v700) 사용자: 「문법도 조금 더 내용 있게」 — 시작 전 「⚠️ 이렇게 틀리기 쉬워요」 두 줄 (이번 판에 나올 문제는 빼고) */ if(!this._misM || this._misG!==this.g.id){ let M=[]; try{ M=this.shuf(Gram.mis(this.g, null)).slice(0, 2); }catch(e){} this._misM=M; this._misG=this.g.id; } const M=this._misM;   /* 다시 그려도 같은 두 줄 · 이 문장으로 만든 문제는 이번 판에서 뺌(build) */
          return M.length ? '<div class="grMis"><b>⚠️ 이렇게 틀리기 쉬워요</b>'+M.map(m=>'<p><s>'+this.E(m.bad)+'</s><span>→ '+this.E(m.good)+'</span>'+(m.why?'<small>'+this.E(m.why)+'</small>':'')+'</p>').join('')+'</div>' : ''; })()+'</div>'
      +'<div class="grGoal">'+this.E(this.goal())+(this.tier===5?'<small>앞에서 배운 문법 문제도 섞여 나와요</small>':this.tier===6?'<small>어려운 문제가 나와요 · 90% 넘어야 해요</small>':this.tier===4?'<small>'+(this.bk()==="mid"?'새 문제: ⌨️ 직접 쓰기 · 틀린 단어 찾기':'새 문제: 틀린 단어 찾기')+'</small>':this.tier===3?'<small>새 문제: 순서대로 문장 만들기</small>':'')+'</div>'
      +'<div class="grFoot"><button class="grBack" data-gr="full">📒 자세히</button><button class="stCheck" data-gr="go">시작 ▶</button></div>'; },
  draw(){ const el=$("stGram"); if(!el || !this.g) return;
    if(!el._wrMo){ el._wrMo=1; const wr=()=>{ const on=!!el.querySelector(".grQ.wr"), w=el.closest(".stWrap"); el.classList.toggle("grWr", on); if(w) w.classList.toggle("grWr", on); };   /* (v753 P1-A) 쓰기 문제 넓은 틀 — gramui.css 의 has 선택자 대신 class (옛 사파리 15) */
      try{ new MutationObserver(wr).observe(el, {childList: true, subtree: true}); }catch(e){} typeof queueMicrotask==='function' ? queueMicrotask(wr) : setTimeout(wr, 0); }
    if(this.peek){ el.innerHTML='<div class="grPeek"><div class="grPeekH"><b>📒 '+this.E(this.g.t)+' 규칙</b><button class="stX" data-gr="unpeek" aria-label="닫기">✕</button></div>'
        +this.cards().filter(c=>c.k==="rule").map(c=>this.ruleCard(c)).join('')+'<button class="stCheck" data-gr="unpeek">돌아가기</button></div>'; return; }
    if(this.mode==="recap"){ el.innerHTML=this.recapHtml(); return; }
    /* (v386c) 설명 하나 → 확인 문제 하나 (사용자: 설명이 어렵지 않을까 · 문제도 있어야) — 처음 한 번은 힌트 없이, 틀리면 💡 힌트 + 설명 다시 보기 */
    if(this.mode==="cards"){ const C=this.cards(), c=C[this.ci], nC=C.length, pct=(this.ci*2+(this.ck?1:0))/(nC*2+this.T().n), last=this.ci+1>=nC;
      const dc = this.bk()==="g34" && !c.x && !this.sawD;   /* (v624) G3-4 = 예문 먼저 찾기 (📒 자세히로 다시 보면 설명 카드) */
      if(!this.ck){ el.innerHTML=this.top(pct, (dc?"찾아보기 ":"설명 ")+(this.ci+1)+" / "+nC)+this.ruleCard(c, true, dc)+'<p class="grTip">예문을 누르면 읽어 줘요'+(dc?' · 찾았으면 💡 규칙 보기':'')+'</p>'
          +'<div class="grFoot">'+(this.ci>0?'<button class="grBack" data-gr="prev">◀</button>':'')+'<button class="stCheck" data-gr="chk">확인 문제 ▶</button></div>'; return; }
      const q=c.q; el.innerHTML=this.top(pct, "설명 "+(this.ci+1)+" 확인 · 틀려도 괜찮아요")
        +'<div class="grMini"><b>'+this.E(c.h)+'</b></div>'+(q.tried && q.w ? '<div class="grHint">💡 '+this.E(this.hw(q))+'</div>' : '')+this.qHtml(q, true)
        +'<div class="grFoot">'+(q.res==="ok" ? '<button class="stCheck" data-gr="cnext">'+(last?'이제 혼자 풀어 봐요 ▶':'다음 설명 ▶')+'</button>' : '<button class="grBack" data-gr="uncheck">◀ 설명 다시 보기</button>')+'</div>'; return; }
    if(this.mode==="quiz"){ const q=this.qs[this.qi], nC=this.full?this.cards().length:0, pct=(nC+this.qi)/(nC+this.qs.length);
      el.innerHTML=this.top(pct, (this.isMix() ? "여러 문법이 섞여 나와요" : "★"+this.tier+" "+this.T().nm)+" · "+Math.min(this.qi+1, this.qs.length)+" / "+this.qs.length+(q.again?" · 다시 한 번":""))
        +(q.from?'<div class="grFrom">'+(this.isMix()?'📒 ':'🔁 앞에서 배운 ')+'「'+this.E(q.from)+'」</div>':'')+(this.T().hint && !q.res && q.w && !q.ls && q.k!=="order"?'<div class="grHint">💡 '+this.E(this.hw(q))+'</div>':'')+this.qHtml(q, false)+this.fbHtml(q);
      if(q.ls && !q.res && !q._sd){ q._sd=1; setTimeout(()=>{ if(this.mode==="quiz" && this.qs[this.qi]===q && !q.res) this.say(q.s); }, 450); }   /* (v627) 듣기 문제는 저절로 한 번 읽어 줌 */
      return; }
    if(this.mode==="end") el.innerHTML=this.endHtml(); },
  kindLabel(q){ if(q.ls) return "👂 듣고 맞는 문장인지 골라요"; return {pick:"알맞은 말을 골라요", ox:"이 문장이 맞을까요?", order:"순서대로 눌러 문장을 만들어요", fix:"틀린 단어 하나를 눌러요", write:"⌨️ 빈칸에 알맞은 말을 직접 써요"}[q.k]; },
  qHtml(q, tr){ const E=s=>this.E(s), res=q.res, lock=!!res && (!tr || res==="ok");
    let h='<div class="grQ'+(q.k==="write" && !res?' wr':'')+'"><small class="grQK">'+this.kindLabel(q)+'</small>';
    if(q.k==="pick"){ const fill = res ? '<b class="grBl ok">'+(q.a==="-"?'✕':E(q.a))+'</b>' : '<b class="grBl">&nbsp;?&nbsp;</b>';
      h+=(q.h?'<div class="grQH">'+E(q.h)+'</div>':'')+'<div class="grS"'+(res?' data-say="'+E(this.right(q))+'"':'')+'>'+E(q.s).replace("___", fill)+'</div>'
        +'<div class="grOpts">'+q.opts.map((o,k)=>'<button class="stOpt en grO'+(o==="-"?' none':'')+(res && o===q.a?' ok':'')+(q.pk===o && o!==q.a?' bad':'')+'" data-gk="'+k+'"'+(lock?' disabled':'')+'>'+E(this.optTxt(o))+'</button>').join('')+'</div>'; }
    else if(q.k==="ox"){ h+=(q.ls && !res && !q.lsT ? '<button class="grLs" data-say="'+E(q.s)+'"><em>🔊</em><b>잘 듣고 골라요</b><small>눌러서 다시 듣기</small></button><button class="grLsT" data-gr="lstxt">글자로 볼래요</button>'
        : '<div class="grS'+(q.ls?' ls':'')+'" data-say="'+E(q.s)+'">'+E(q.s)+'</div>')+'<div class="grOpts ox">'
        +[["o","⭕ 맞아요",true],["x","❌ 틀려요",false]].map(([v,t,b])=>'<button class="stOpt grO'+(res && b===q.ok?' ok':'')+(q.pk===v && b!==q.ok?' bad':'')+'" data-gox="'+v+'"'+(lock?' disabled':'')+'>'+t+'</button>').join('')+'</div>'; }
    else if(q.k==="order"){ const done=q.pickd.length===q.w.length;
      h+='<div class="grOrd'+(res==="ok"?' ok':res==="bad"?' bad':'')+'">'+(q.pickd.length ? q.pickd.map((ti,j)=>'<button class="grT on" data-gu="'+j+'"'+(res?' disabled':'')+'>'+E(res ? q.w[ti] : this.tl(q.w[ti]))+'</button>').join('') : '<span class="grOrdE">여기에 단어가 들어가요</span>')+'</div>'
        +'<div class="grTiles">'+q.tiles.map(ti=>'<button class="grT" data-gt="'+ti+'"'+(q.pickd.indexOf(ti)>=0||res?' disabled':'')+'>'+E(this.tl(q.w[ti]))+'</button>').join('')+'</div>'
        +(res ? '' : '<button class="stCheck grChk" data-gr="ochk"'+(done?'':' disabled')+'>확인</button>'); }
    else if(q.k==="fix"){ const toks=q.s.split(" "), st=t=>t.replace(/[.,!?]/g,"");
      h+='<div class="grFix">'+toks.map((t,k)=>'<button class="grFT'+(res && st(t)===q.bad?' ok':'')+(q.pk===k && st(t)!==q.bad?' bad':'')+'" data-gf="'+k+'"'+(lock?' disabled':'')+'>'+E(t)+'</button>').join('')+'</div>'; }
    else if(q.k==="write"){ const W=this.wParts(q), sh=t=>W.cap && t ? t.charAt(0).toUpperCase()+t.slice(1) : t;   /* (v651) 직접 쓰기 — 보기 없이 자판으로 */
      const fill = res ? '<b class="grBl ok">'+E(sh(q.a))+'</b>' : '<b class="grBl wr">'+(q.got ? E(sh(q.got)).replace(/ /g,"&nbsp;") : '&nbsp;?&nbsp;')+'<i class="grCur"></i></b>';
      h+='<div class="grS"'+(res?' data-say="'+E(this.right(q))+'"':'')+'>'+E(W.s).replace("___", fill)+'</div>'+(W.cue?'<div class="grCue">힌트 <b>'+E(W.cue)+'</b></div>':'')
        +(res ? (res==="bad" ? '<p class="grWrMine">내가 쓴 것 <s>'+E(q.got||"")+'</s></p>' : '')
          : '<div class="kdKb grKb">'+["qwertyuiop","asdfghjkl","zxcvbnm"].map((r,ri)=>'<div>'+(ri===2?'<button class="kdK ap" data-gw="\'">\'</button>':'')+r.split("").map(c=>'<button class="kdK" data-gw="'+c+'">'+c+'</button>').join("")+(ri===2?'<button class="kdK bk" data-gw="bk">⌫</button>':'')+'</div>').join("")+'<div><button class="kdK sp" data-gw=" ">띄어쓰기</button></div></div>'
            +'<button class="stCheck grChk" data-gr="wchk"'+(q.got?'':' disabled')+'>확인</button>'); }
    return h+'</div>'; },
  wParts(q){ const m=String(q.s).match(/\(([^)]*)\)\s*$/), s=String(q.s).replace(/\s*\([^)]*\)\s*$/, ""); return {s, cue:m?m[1]:"", cap:/^___/.test(s)}; },
  wNorm(t){ return String(t||"").toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g," ").trim(); },
  wkey(c){ const q=this.cur(); if(!q || q.k!=="write" || q.res) return; if(c==="bk") q.got=q.got.slice(0,-1); else if(q.got.length<24 && !(c===" " && (!q.got || / $/.test(q.got)))) q.got+=c; try{ SFX.click(); }catch(e){} this.draw(); },
  wchk(){ const q=this.cur(); if(!q || q.k!=="write" || q.res || !q.got) return; const g=this.wNorm(q.got); q.got=g; this.judge(q, g===this.wNorm(q.a) || (q.alt||[]).some(x=>this.wNorm(x)===g), g); },
  key(e){ if(this.mode!=="quiz" || !$("stGram") || $("stGram").style.display==="none" || this.peek) return; const q=this.cur(); if(!q || q.k!=="write" || q.res) return; if(e.ctrlKey || e.metaKey || e.altKey) return;
    if(e.key==="Enter"){ e.preventDefault(); this.wchk(); } else if(e.key==="Backspace"){ e.preventDefault(); this.wkey("bk"); } else if(/^[a-zA-Z' ]$/.test(e.key)){ e.preventDefault(); this.wkey(e.key.toLowerCase()); } },
  right(q){ if(q.k==="write"){ const W=this.wParts(q); return W.s.replace("___", W.cap ? q.a.charAt(0).toUpperCase()+q.a.slice(1) : q.a); }
    if(q.k==="pick") return q.a==="-" ? q.s.replace(/ ?___ ?/, " ").replace(/\s+([.,!?])/g, "$1").trim() : q.s.replace("___", q.a);
    if(q.k==="ox") return q.ok ? q.s : q.fix; if(q.k==="order") return q.w.join(" ");
    if(q.k==="fix"){ const st=t=>t.replace(/[.,!?]/g,""); return q.s.split(" ").map(t=> st(t)===q.bad ? (q.a ? t.replace(q.bad, q.a) : "") : t).filter(Boolean).join(" "); } return ""; },
  fbHtml(q){ if(!q.res) return ''; const ok=q.res==="ok", E=s=>this.E(s);
    const fx = q.k==="fix" ? '<p class="grFx"><s>'+E(q.bad)+'</s> → <b>'+(q.a?E(q.a):'빼요')+'</b></p>' : '';
    return '<div class="grFb '+(ok?'ok':'bad')+'"><div class="grFbH">'+(ok ? (q.again ? '👍 이번엔 맞았어요!' : ['🎉 정답!','👏 잘했어요!','✨ 맞아요!'][this.qi%3]) : '🤔 아쉬워요')+'</div>'+fx
      +'<button class="grFbS" data-say="'+E(this.right(q))+'">🔊 '+E(this.right(q))+'</button><small>'+E(q.ko)+'</small>'
      +(!ok && q.wr && typeof q.pk==="string" && q.wr[q.pk] ? '<p class="grFbW no">✗ <b>'+E(q.pk)+'</b> — '+E(q.wr[q.pk])+'</p>' : '')   /* (v652) 내가 고른 보기가 왜 틀렸는지 (이미 만들어 둔 오답 이유) */
      +(q.w && (!ok || q.hd) ? '<p class="grFbW">💡 '+E(this.hw(q))+'</p>' : '')+(!ok ? '<button class="grRuleB in" data-gr="peek">📒 규칙 다시 보기</button>' : '')
      +'</div><div class="grFoot"><button class="stCheck" data-gr="qnext">'+(this.qi+1<this.qs.length?'다음 ▶':'끝 ▶')+'</button></div>'; },
  /* ── 답하기 ── */
  judge(q, ok, pk){ const tr=this.mode==="cards"; q.pk=pk;
    if(tr){ if(ok){ q.res="ok"; try{ SFX.tone(880,.12,"triangle",.05,1320); }catch(e){} this.say(this.right(q)); } else { q.res=null; if(!q.tried && this.cm.indexOf(this.ci+1)<0) this.cm.push(this.ci+1); q.tried=1; try{ SFX.tone(220,.12,"square",.03); }catch(e){} } this.draw(); return; }
    q.res = ok ? "ok" : "bad";
    if(ok){ if(!q.again) this.first++; try{ SFX.tone(880,.12,"triangle",.05,1320); }catch(e){} }
    else { try{ SFX.tone(220,.14,"square",.03); }catch(e){} if(!q.again){ this.miss.push(this.right(q)); const c=this.prep(Object.assign({}, q, {again:1})); this.qs.splice(Math.min(this.qs.length, this.qi+3), 0, c); } }
    this.say(this.right(q)); this.draw(); },
  pick(k){ const q=this.cur(); if(!q || (q.res && this.mode==="quiz") || q.res==="ok") return; const o=q.opts[k]; this.judge(q, o===q.a, o); },
  ox(v){ const q=this.cur(); if(!q || q.res) return; this.judge(q, (v==="o")===q.ok, v); },
  fixTap(k){ const q=this.cur(); if(!q || q.res) return; const t=q.s.split(" ")[k]||""; this.judge(q, t.replace(/[.,!?]/g,"")===q.bad, k); },
  tile(ti){ const q=this.cur(); if(!q || q.res || q.pickd.indexOf(ti)>=0) return; q.pickd.push(ti); try{ SFX.click(); }catch(e){} this.draw(); },
  untile(j){ const q=this.cur(); if(!q || q.res) return; q.pickd.splice(j, 1); this.draw(); },
  ochk(){ const q=this.cur(); if(!q || q.res || q.pickd.length!==q.w.length) return; const ok=q.pickd.map(i=>q.w[i]).join(" ")===q.w.join(" ");
    if(!ok && this.mode==="cards"){ q.pickd=[]; } this.judge(q, ok, null); },
  cur(){ if(this.mode==="cards"){ const c=this.cards()[this.ci]; return c && this.ck ? c.q : null; } return this.mode==="quiz" ? this.qs[this.qi] : null; },
  top0(){ try{ $("scStudy").scrollTop=0; }catch(e){} },
  chk(){ this.ck=true; this.draw(); this.top0(); },
  uncheck(){ this.ck=false; this.draw(); this.top0(); },
  cnext(){ const C=this.cards(); if(this.ci+1<C.length){ this.ci++; this.ck=false; this.draw(); this.top0(); return; } this.build(); this.draw(); this.top0(); },
  prev(){ if(this.ci>0){ this.ci--; this.ck=false; } this.draw(); },
  qnext(){ if(this.qi+1<this.qs.length){ this.qi++; this.draw(); try{ $("scStudy").scrollTop=0; }catch(e){} return; } this.finish(); },
  /* ── 끝 ── */
  finish(){ if(this.isMix()) return this.mixFinish(); const g=this.g, T=this.T(), pct=this.n ? this.first/this.n : 1, need=Math.ceil(this.n*T.pass-1e-9), pass=this.first>=need, before=Gram.stars(g.id); let gem=0, up=false;
    if(pass && this.tier>before){ up=true; Gram.put(g.id, {s:this.tier}); const key="gr-"+g.id+"-"+this.tier; if(!Wallet.paid(key)){ Wallet.pay(key); gem=Gram.GEM; Wallet.addGems(gem, "문법 "+g.t+" ★"+this.tier); } }
    Gram.put(g.id, {n:((Gram.st(g.id)||{}).n|0)+1, at:Date.now(), last:Math.round(pct*100)}); try{ HyHW.reportG(); }catch(e){} try{ DM.add("q", this.first|0); }catch(e){}   // (v624) 연계: 🎯 「한 번에 맞히기」 미션에 문법도
    this.res={pass, up, pct, gem, need, tier:this.tier}; this.mode="end"; this.draw(); try{ $("scStudy").scrollTop=0; }catch(e){}
    try{ if(up){ SFX.tone(660,.12,"triangle",.05,990); setTimeout(()=>{ try{ SFX.tone(990,.18,"triangle",.05,1480); }catch(e){} }, 140); if(this.tier>=3) confetti(); } }catch(e){}
    try{ let nick="PLAYER"; try{ nick=(($("nick").value||"PLAYER").trim().slice(0,10).toUpperCase())||"PLAYER"; }catch(e){}
      Online.submit({nick, score:this.first*10, diff:"study", rule:"study-grammar", stage:0, acc:Math.round(pct*100), right:this.first, wrong:this.n-this.first, total:this.n,
        clear:pass?1:0, end:pass?"clear":"fail", set:(this.bk()==="mid"?"중등":this.bk()==="g56"?"G5-6":"G3-4")+" 문법 · "+g.t+" ★"+this.tier, secs:Math.min(3600, Math.max(0, Math.round((Date.now()-this.t0-(Vis.tot()-(this._v0||0)))/1000))), gems:Wallet.gems(), earned:Wallet.earned(), ver:GAME_VER, miss:((this.pkN?"📒규칙 "+this.pkN+"번 · ":"")+(this.cm.length?"설명✗ "+this.cm.join(",")+" · ":"")+this.miss.slice(0,10).join(" / "))}); }catch(e){} },   // (v386c) 어느 설명에서 막히는지 — 규칙 연 횟수 · 확인 문제를 처음에 틀린 설명 번호
  endHtml(){ if(this.isMix()) return this.mixEnd(); const r=this.res, g=this.g, L=Gram.list(this.bk()), k=L.indexOf(g), nx=L[k+1], E=s=>this.E(s), s=Gram.stars(g.id), nxOpen = nx && Gram.open(nx.id);
    const head = r.up ? (r.tier>=6 ? '마스터!' : r.tier>=3 ? '완벽해요!' : '잘했어요!') : r.pass ? '이번에도 통과!' : '조금만 더!';
    const msg = r.up ? '★'+r.tier+' '+Gram.TIER[r.tier].nm+' 통과' : r.pass ? '★'+r.tier+' 은 이미 받았어요' : r.need-this.first+'개만 더 맞히면 ★'+r.tier+' · 📒 규칙을 보고 다시 해 봐요';
    const after = s>=Gram.MAX ? '🎉 이 문법 별 6개를 다 모았어요!' : '다음은 ★'+(s+1)+' '+Gram.TIER[s+1].nm+' — '+Gram.TIER[s+1].n+'문제';
    return '<div class="grEnd"><div class="grEndI">'+(r.pass?g.emo:'💪')+'</div><h2>'+head+'</h2><div class="grEndS">'+Gram.starHtml(s)+'</div>'
      +'<p>한 번에 맞힘 <b>'+this.first+' / '+this.n+'</b> · '+E(msg)+'</p>'+(r.gem?'<div class="stGem">💎 +'+r.gem+'</div>':'')
      +(r.up && r.tier===1 ? '<p class="grEndN">📒 「'+E(g.t)+'」 규칙이 문법 노트에 붙었어요</p>' : '')
      +'<p class="grEndNx">'+E(after)+'</p>'
      +(r.up && r.tier===1 && nx ? '<p class="grEndNx">'+(nxOpen ? '다음 문법 「'+E(nx.t)+'」 도 열렸어요' : '다음 문법 「'+E(nx.t)+'」 은 Stage '+nx.at+' 에서 만나요')+'</p>' : '')
      +'<div class="grEndB">'+(!r.pass ? '<button class="stCheck" data-gr="full">📒 규칙 보고 다시 하기</button><button class="stCheck ghost" data-gr="again">바로 다시 하기</button>'
          : s<Gram.MAX ? '<button class="stCheck" data-gr="again">★'+(s+1)+' 도전 ▶</button>' : '<button class="stCheck ghost" data-gr="again">한 번 더 하기</button>')
      +(r.up && r.tier===1 && nx && nxOpen ? '<button class="stCheck ghost" data-gram="'+nx.id+'">다음 문법 「'+E(nx.t)+'」</button>' : '')
      +(r.pass && L.filter(x=>Gram.stars(x.id)>0).length>=2 ? '<button class="stCheck ghost" data-gr="mix">🔀 배운 문법 섞어 풀기</button>' : '')   /* (v624) 연계 */
      +'<button class="stCheck ghost" data-gr="home">길로 돌아가기</button></div></div>'; },
  /* ── 📒 문법 노트 — 이 학년 문법 모아 보기 ── */
  note(bk){ Promise.all([Gram.load(), GNote.load()]).then(()=>{ const L=Gram.list(bk); if(!L.length && bk!=="mid" && bk!=="g12"){ hyToast("📡 문법 자료를 못 불러왔어요"); return; }   /* (v555) 중등도 — 문제에서 만난 문법 */ this.g=null; this.mode="note"; this.nbk=bk; StudyUI.view("stGram"); const E=s=>this.E(s);
      $("stGram").innerHTML='<div class="stTop"><button class="stX" data-gr="home" aria-label="길로">◀</button><div class="stTitle">📒 문법 노트</div><div class="stSub">'+(bk==="mid"?"중등":bk==="g12"?"Grade 1-2":bk==="g56"?"Grade 5-6":"Grade 3-4")+' · '+Gram.done(bk)+' / '+L.length+'</div></div>'
        +'<p class="grNoteP">단어 길 옆 「쉬어 가기」 돌에서 배운 규칙이 여기 모여요. 별 하나마다 💎'+Gram.GEM+' · 별 6개까지 갈수록 어려워져요.</p>'
        +(()=>{ const n = bk==="mid" ? GNote.LV[2][1].filter(k=>GNote.seen(k)).length : L.filter(g=>Gram.stars(g.id)>0).length;   /* (v624) 🔀 섞어 풀기 */
            return n>=2 ? '<button class="grMixB" data-gr="mix"><i>🔀</i><span><b>섞어 풀기</b><small>배운 문법 '+Math.min(4, n)+'개가 섞여 나와요 · 10문제</small></span><em>▶</em></button>' : ''; })()
        +'<div class="grNote">'+L.map((g,gi)=>{ const on=Gram.open(g.id), s=Gram.stars(g.id), sec = g.sec && (!gi || L[gi-1].sec!==g.sec) ? '<h4 class="grSec">'+E(g.sec)+'</h4>' : '';   /* (v652) 중등: 묶음 제목 (중등 문법 · 어법 심화 · 초등 복습) */
          return sec+'<button class="grNR'+(on?'':' lock')+(s?' done':'')+'" data-gram="'+g.id+'"><i>'+(on?g.emo:'🔒')+'</i><span><b>'+E(g.t)+'</b><small>'+(on ? E(g.sub) : 'Stage '+g.at+([2,4,5,9].indexOf(g.at%10)>=0?' 를':' 을')+' 시작하면 열려요')+'</small></span><em>'+(s?Gram.starHtml(s):on?'NEW':'')+'</em></button>'; }).join('')+'</div>'+'<div class="glNoteS"><h4>🧩 공부하면서 만난 문법 <small>눌러서 규칙 보기 · ★ = 맞힌 비율</small></h4>'+GNote.noteHtml(bk==="g34"||bk==="g12"?"g34":bk==="g56"?"g56":"mid", bk==="g12" ? "Grade 1-2 에서 만나는 문법" : "")+'</div>';
      if(bk==="mid"||bk==="g12"){ const G=$("stGram"), P=G.querySelector(".grNoteP"), N=G.querySelector(".grNote:not(.glN)"), S=G.querySelector(".stSub"); if(bk==="mid" && L.length){ if(P) P.textContent="중등 문법 코스 — 어느 단원이든 바로 시작할 수 있어요. 학교 시험 범위 단원을 골라요. ★4 부터는 보기 없이 직접 써요 · 별 하나마다 💎"+Gram.GEM; if(S) S.textContent="중등 · "+Gram.done(bk)+" / "+L.length; }
        else { if(P) P.textContent="Stage 마다 「🧩 이번 Stage 문법」과 문제에서 배운 규칙이 여기 모여요. 헷갈리면 눌러서 다시 봐요."; if(N) N.remove(); if(S) S.textContent=(bk==="g12"?"Grade 1-2 · "+GNote.count("g34"):"중등 · "+GNote.count("mid")); } }   // (v555)
      try{ $("scStudy").scrollTop=0; }catch(e){} }); },
  click(e){ const t=e.target; if(!t.closest) return;
    const sy=t.closest("[data-say]"); if(sy){ this.say(sy.dataset.say); if(!t.closest("[data-gr],[data-gk],[data-gox],[data-gt],[data-gu],[data-gf]")) return; }
    const gm=t.closest("[data-gram]"); if(gm){ SFX.click(); this.start(gm.dataset.gram); return; }
    const gn=t.closest("[data-gnote]"); if(gn){ SFX.click(); this.note(gn.dataset.gnote); return; }   // (v624) 섞어 풀기 끝 → 노트
    const k=t.closest("[data-gk]"); if(k){ this.pick(+k.dataset.gk); return; }
    const o=t.closest("[data-gox]"); if(o){ this.ox(o.dataset.gox); return; }
    const gt=t.closest("[data-gt]"); if(gt){ this.tile(+gt.dataset.gt); return; }
    const gu=t.closest("[data-gu]"); if(gu){ this.untile(+gu.dataset.gu); return; }
    const gf=t.closest("[data-gf]"); if(gf){ this.fixTap(+gf.dataset.gf); return; }
    const gw=t.closest("[data-gw]"); if(gw){ this.wkey(gw.dataset.gw); return; }   // (v651) 직접 쓰기 자판
    const b=t.closest("[data-gr]"); if(!b) return; const a=b.dataset.gr;
    if(a==="wchk"){ this.wchk(); return; }
    if(a==="quit"){ SFX.click(); if(this.mode==="quiz" && !confirm("그만할까요? 지금까지 푼 것은 저장되지 않아요.")) return; this.home(); return; }
    if(a==="home"){ SFX.click(); this.home(); return; }
    if(a==="lstxt"){ SFX.click(); const q=this.cur(); if(q){ q.lsT=1; this.draw(); } return; }   // (v627) 듣기 → 글자로
    if(a==="peek"){ SFX.click(); this.peek=true; this.pkN++; this.draw(); try{ $("scStudy").scrollTop=0; }catch(e){} return; }
    if(a==="unpeek"){ SFX.click(); this.peek=false; this.draw(); return; }
    if(a==="go"){ SFX.select ? SFX.select() : SFX.click(); this.build(); this.draw(); try{ $("scStudy").scrollTop=0; }catch(e){} return; }
    if(a==="full"){ SFX.click(); this.start(this.g.id, true); return; }
    if(a==="chk"){ SFX.click(); this.chk(); return; }
    if(a==="uncheck"){ SFX.click(); this.uncheck(); return; }
    if(a==="cnext"){ SFX.click(); this.cnext(); return; }
    if(a==="prev"){ SFX.click(); this.prev(); return; }
    if(a==="qnext"){ SFX.click(); this.qnext(); return; }
    if(a==="ochk"){ this.ochk(); return; }
    if(a==="mix"){ SFX.select ? SFX.select() : SFX.click(); this.mixStart(this.isMix() ? this.mixBk : this.g ? this.bk() : this.nbk); return; }
    if(a==="again"){ SFX.click(); this.start(this.g.id); return; } },
  home(){ const bk=this.g ? this.bk() : this.nbk; this.g=null; this.mode="cards"; this.peek=false; try{ Voice.stop(); }catch(e){}
    try{ if(bk && Study.BOOKS[bk] && StudyUI.book!==bk){ StudyUI.book=bk; } }catch(e){} StudyUI.path(); }
};
var LifeUI = {
  lv:null, s:null, tier:0, mode:"home", qs:[], qi:0, li:0, first:0, n:0, rv:false,
  E(x){ return StudyUI.esc(x==null ? "" : x); },
  say(t){ try{ Voice.speak(String(t||""), 0.9); }catch(e){} },
  PF:["hero","explorer","archer","mage","knight","scholar","ghost","cat","wolf"],
  me(){ let c="hero"; try{ c=G.char||"hero"; }catch(e){} return this.PF.indexOf(c)>=0 ? c : "hero"; },
  pf(ch, cls){ return '<span class="lfPf '+(cls||'')+'" style="background-position:'+(Math.max(0, this.PF.indexOf(ch))*12.5)+'% 0" aria-hidden="true"></span>'; },
  friend(s){ const m=this.me(); return s.a!==m ? s.a : (m==="explorer" ? "cat" : "explorer"); },
  el(){ return $("stLife"); },
  scroll0(){ try{ $("scStudy").scrollTop=0; }catch(e){} },
  start(lv){ return Life.load().then(D=>{ if(!D){ hyToast("📡 생활영어를 못 불러왔어요 — 인터넷을 확인해 주세요"); return; }
      const v=Life.st(); this.lv = lv || this.lv || v.lv || Life.defLv(); this.mode="home"; this.s=null; StudyUI.view("stLife"); this.draw(); this.scroll0(); }); },
  setLv(lv){ const v=Life.st(); v.lv=lv; Life.put(v); this.lv=lv; this.mode="home"; this.s=null; this.draw(); this.scroll0(); },
  bg(){ return '<div class="lfBg '+this.lv+'" aria-hidden="true"></div>'; },
  /* ── 길 ── */
  homeHtml(){ const E=x=>this.E(x), L=Life.list(this.lv), D=Life.D.lv, rvN=Life.st().rv.filter(r=>Life.lvOf(r.id)===this.lv).length;
    let now=null; L.some(s=>{ if(!Life.open(s.id)) return true; const st=Life.stars(s.id); if(st<3){ now={id:s.id, t:st+1}; return true; } return false; });
    const stone=(s, i, t)=>{ const st=Life.stars(s.id), op=Life.open(s.id) && st>=t-1, dn=st>=t, nw=now && now.id===s.id && now.t===t;
      return '<button class="lfSt t'+t+(dn?' done':'')+(nw?' now':'')+(op?'':' lock')+'" data-lfs="'+E(s.id)+'" data-t="'+t+'"'+(op?'':' disabled')+'>'
        +'<i>'+(t===3?'💬':(i+1)+'-'+t)+'</i><b>'+Life.TN[t]+'</b>'+(nw?'<em>지금 여기</em>':dn?'<u>★</u>':'')+'</button>'; };
    return this.bg()+'<div class="lfTop"><button class="stX" data-lf="close" aria-label="길로">◀</button><b>💬 생활영어</b><span>'+Life.done(this.lv)+' / '+L.length+' 상황</span></div>'
      +'<div class="lfLvs">'+Life.LV.map(k=>'<button class="lfLv'+(k===this.lv?' on':'')+'" data-lflv="'+k+'"><i>'+D[k].emo+'</i><b>'+E(D[k].nm)+'</b><small>'+E(D[k].sub)+'</small></button>').join('')+'</div>'
      +(rvN ? '<button class="lfRv" data-lf="rv">🔁 헷갈린 말 <b>'+rvN+'</b>개 다시 해 봐요</button>' : '')
      +'<div class="lfPath">'+L.map((s,i)=>{ const op=Life.open(s.id), st=Life.stars(s.id);
        return '<section class="lfSit'+(op?'':' lock')+(st>=3?' full':'')+'"><div class="lfSitH"><i>'+(op?s.emo:'🔒')+'</i><b>상황 '+(i+1)+' · '+E(s.t)+'</b><small>'+E(s.sc)+'</small><em>'+'★'.repeat(st)+'<s>'+'★'.repeat(3-st)+'</s></em></div>'
          +'<div class="lfStones">'+[1,2,3].map(t=>stone(s, i, t)).join('')+'</div></section>'; }).join('')+'</div>'; },
  /* ── 시작 ── */
  go(id, t){ const s=Life.get(id); if(!s || !Life.open(id) || Life.stars(id)<t-1) return; this.s=s; this.tier=t; this.rv=false; this.t0=Date.now(); this._v0=Vis.tot(); this.first=0; this.miss=[];
    if(t===1){ this.mode="learn"; this.li=0; this.draw(); this.scroll0(); setTimeout(()=>{ if(this.mode==="learn" && this.s===s) this.say(s.L[0][1]); }, 350); return; }
    this.qs=Life.build(s, t); this.begin(); },
  rvGo(){ const v=Life.st(), R=v.rv.filter(r=>Life.lvOf(r.id)===this.lv).slice(-6); if(!R.length) return;
    this.s={id:"rv-"+this.lv, t:"헷갈린 말", emo:"🔁", sc:"전에 헷갈린 말을 다시 해 봐요", L:[]}; this.tier=0; this.rv=true; this.t0=Date.now(); this._v0=Vis.tot(); this.first=0; this.miss=[];
    this.qs=R.map(r=>{ const s=Life.get(r.id); return s ? Life.item(s, r.q) : null; }).filter(Boolean); if(!this.qs.length){ v.rv=v.rv.filter(r=>Life.lvOf(r.id)!==this.lv); Life.put(v); this.draw(); return; } this.begin(); },
  begin(){ this.qs.forEach(q=>{ q.res=null; q.pk=q.k==="ord" ? [] : null; q.tried=[]; }); this.qi=0; this.n=this.qs.length; this.mode="quiz"; this.draw(); this.scroll0(); this.auto(); },
  cur(){ return this.qs[this.qi]; },
  auto(){ const q=this.cur(); if(!q) return; const t = q.k==="reply" ? q.p[1] : q.k==="pic" ? q.en : null; if(t) setTimeout(()=>{ if(this.mode==="quiz" && this.cur()===q && !q.res) this.say(t); }, 400); },
  /* ── 그리기 ── */
  bub(who, ch, en, ko, cls){ return '<div class="lfB '+who+(cls?' '+cls:'')+'">'+this.pf(ch)+'<button class="lfBb" data-say="'+this.E(en)+'"><b>'+this.E(en)+'</b>'+(ko?'<small>'+this.E(ko)+'</small>':'')+'<em>🔊</em></button></div>'; },
  head(pct, label){ return '<div class="lfQTop"><button class="stX" data-lf="quit" aria-label="그만하기">✕</button><div class="stProg"><i style="width:'+Math.round(pct*100)+'%"></i></div></div>'
      +'<div class="lfQH"><b>'+this.s.emo+' '+this.E(this.s.t)+'</b><small>'+this.E(label)+'</small></div>'; },
  learnHtml(){ const s=this.s, fr=this.friend(s), me=this.me(), n=s.L.length, last=this.li>=n-1;
    return this.bg()+this.head((this.li+1)/n, "★1 듣고 배우기 · "+(this.li+1)+" / "+n)
      +'<div class="lfChat">'+s.L.slice(0, this.li+1).map((l,i)=>this.bub(l[0], l[0]==="a"?fr:me, l[1], l[2], i===this.li?'new':'')).join('')+'</div>'
      +'<div class="lfFoot"><div class="lfFootT"><b>'+s.emo+' '+this.E(s.sc)+'</b><small>말풍선을 누르면 다시 읽어 줘요 · 소리 내어 따라 해 봐요</small></div>'
      +'<button class="stCheck" data-lf="'+(last?'learned':'lnext')+'">'+(last?'다 들었어요 ▶':'다음 말 ▶')+'</button></div>'; },
  kind(q){ return {reply:"💬 알맞은 대답은?", pic:"👂 듣고 알맞은 그림을 골라요", say:"💭 이럴 때 뭐라고 할까?", fb:"✏️ 빈칸에 알맞은 말은?", ord:"👆 대화 순서대로 눌러요"}[q.k]; },
  quizHtml(){ const q=this.cur(), E=x=>this.E(x), s=Life.get(q.sid)||this.s, fr=this.friend(s), me=this.me(), res=q.res;
    let h='<div class="lfQK">'+this.kind(q)+(q.again?' · 다시 한 번':'')+'</div>';
    const opt=(o,k,cls)=>'<button class="lfO'+(cls||'')+(res && o===q.a?' ok':'')+(q.tried.indexOf(o)>=0 && !(res && o===q.a)?' tried':'')+'" data-lfo="'+k+'"'+(res||q.tried.indexOf(o)>=0?' disabled':'')+'>'+E(o)+'</button>';
    if(q.k==="reply") h+='<div class="lfChat q">'+this.bub("a", fr, q.p[1], q.p[2])
        +'<div class="lfB b">'+this.pf(me)+(res ? '<button class="lfBb ans" data-say="'+E(q.a)+'"><b>'+E(q.a)+'</b><small>'+E(q.ko)+'</small><em>🔊</em></button>' : '<div class="lfBb blank">_ _ _ _ ?</div>')+'</div></div>'
        +'<div class="lfOs">'+q.o.map((o,k)=>opt(o,k)).join('')+'</div>';
    else if(q.k==="pic") h+='<button class="lfSpk" data-say="'+E(q.en)+'"><i>🔊</i><b>'+E(q.en)+'</b>'+(res?'<small>'+E(q.ko)+'</small>':'')+'</button>'
        +'<div class="lfOs pic">'+q.o.map((o,k)=>opt(o,k,' pic')).join('')+'</div>';
    else if(q.k==="say") h+='<div class="lfScene"><i>'+E(q.pic)+'</i><b>'+E(q.sc)+'</b></div><div class="lfOs">'+q.o.map((o,k)=>opt(o,k)).join('')+'</div>';
    else if(q.k==="fb") h+='<div class="lfFb"><b>'+E(q.s).replace("___", res ? '<u class="ok">'+E(q.a)+'</u>' : '<u>&nbsp;?&nbsp;</u>')+'</b><small>'+E(q.ko)+'</small></div><div class="lfOs row">'+q.o.map((o,k)=>opt(o,k)).join('')+'</div>';
    else if(q.k==="ord"){ const who=i=>q.L[i][0]==="a" ? "친구" : "나";
      h+='<div class="lfOrd">'+[0,1,2,3].map(j=>{ const ti=q.pk[j], ok=res && (res==="ok" || q.pk[j]===j), show=res==="bad" ? j : ti;
          return '<div class="lfOrdS'+(show!=null?' on':'')+(res?(ok?' ok':' bad'):'')+'"><i>'+(j+1)+'</i>'+(show!=null ? '<button class="lfOrdT" data-lfu="'+j+'"'+(res?' disabled':'')+'><b>'+E(q.L[show][1])+'</b><small>'+E(q.L[show][2])+'</small></button>' : '<span>'+who(j)+'</span>')+'</div>'; }).join('')+'</div>'
        +'<div class="lfOs ord">'+q.tiles.map(ti=>'<button class="lfO ord" data-lft="'+ti+'"'+(q.pk.indexOf(ti)>=0||res?' disabled':'')+'><b>'+E(q.L[ti][1])+'</b></button>').join('')+'</div>'; }
    const pct=(this.qi+(res?1:0))/this.qs.length;
    let ft;
    if(res) ft='<div class="lfFoot '+(res==="ok"?'ok':'bad')+'"><div class="lfFootT"><b>'+(res==="ok" ? (q.again?'👍 이번엔 맞았어요!':['⭐ 맞았어요!','👏 잘했어요!','✨ 정답!'][this.qi%3]) : '🤔 아쉬워요 — 이 말이에요')+'</b>'
        +(q.k==="ord" ? '<small>친구 → 나 → 친구 → 나 순서예요</small>' : '<button class="lfFbS" data-say="'+E(q.k==="fb"?q.full:q.k==="pic"?q.en:q.a)+'">🔊 '+E(q.k==="fb"?q.full:q.k==="pic"?q.en:q.a)+'</button>')+(res==="bad"?'<small>조금 뒤에 한 번 더 나와요</small>':'')+'</div>'
        +'<button class="stCheck" data-lf="qnext">'+(this.qi+1<this.qs.length?'계속 ▶':'끝 ▶')+'</button></div>';
    else if(q.k==="ord") ft='<div class="lfFoot"><div class="lfFootT"><b>👆 다음에 올 말을 차례로 눌러요</b><small>친구 → 나 → 친구 → 나 · 놓은 말을 누르면 빠져요</small></div><button class="stCheck" data-lf="ochk"'+(q.pk.length===4?'':' disabled')+'>확인</button></div>';
    else ft='<div class="lfFoot try"><div class="lfFootT"><b>'+(q.tried.length ? '🤔 한 번 더 골라 볼까요?' : q.k==="reply" ? '친구 말을 듣고 내 대답을 골라요' : q.k==="pic" ? '🔊 를 누르면 다시 들려줘요' : q.k==="say" ? '그림과 상황을 보고 골라요' : '뜻을 보고 알맞은 말을 골라요')+'</b></div></div>';
    return this.bg()+this.head(pct, (this.rv ? "🔁 헷갈린 말" : "★"+this.tier+" "+Life.TN[this.tier])+" · "+Math.min(this.qi+1, this.qs.length)+" / "+this.qs.length)+'<div class="lfQ">'+h+'</div>'+ft; },
  endHtml(){ const r=this.res, s=this.s, E=x=>this.E(x);
    if(this.rv) return this.bg()+'<div class="lfEnd"><i>🔁</i><h2>'+(r.left ? '조금 더 연습해요' : '헷갈린 말 다 잡았어요!')+'</h2><p>한 번에 맞힘 <b>'+this.first+' / '+this.n+'</b></p>'+(r.left?'<p class="lfEndN">남은 헷갈린 말 '+r.left+'개</p>':'')+'<div class="lfEndB"><button class="stCheck" data-lf="home">생활영어 길로</button></div></div>';
    const L=Life.list(Life.lvOf(s.id)), i=L.indexOf(s), st=Life.stars(s.id), nx = st<3 ? {id:s.id, t:st+1} : (L[i+1] && Life.open(L[i+1].id) ? {id:L[i+1].id, t:Life.stars(L[i+1].id)+1} : null);
    const head = r.up ? (this.tier===3 ? '이 상황은 이제 자신 있어요!' : '잘했어요!') : r.pass ? '이번에도 통과!' : '조금만 더!';
    return this.bg()+'<div class="lfEnd"><i>'+(r.pass ? s.emo : '💪')+'</i><h2>'+head+'</h2><div class="lfEndS">'+'★'.repeat(st)+'<s>'+'★'.repeat(3-st)+'</s></div>'
      +(this.tier>1 ? '<p>한 번에 맞힘 <b>'+this.first+' / '+this.n+'</b>'+(r.pass?'':' · '+(r.need-this.first)+'개만 더 맞히면 ★'+this.tier)+'</p>' : '<p>대화를 다 들었어요 · 다음엔 대답을 골라 봐요</p>')
      +(r.gem ? '<div class="stGem">💎 +'+r.gem+'</div>' : '')+(r.miss ? '<p class="lfEndN">헷갈린 말 '+r.miss+'개는 🔁 에 모아 둘게요</p>' : '')
      +'<div class="lfEndB">'+(nx && nx.id && (Life.stars(nx.id)>=nx.t-1) && nx.t<=3 ? '<button class="stCheck" data-lfs="'+E(nx.id)+'" data-t="'+nx.t+'">'+(nx.id===s.id ? '★'+nx.t+' '+Life.TN[nx.t] : '다음 상황')+' ▶</button>' : '')
      +(!r.pass ? '<button class="stCheck ghost" data-lfs="'+E(s.id)+'" data-t="'+this.tier+'">다시 하기</button>' : '')+'<button class="stCheck ghost" data-lf="home">생활영어 길로</button></div></div>'; },
  draw(){ const el=this.el(); if(!el) return; if(!Life.D){ el.innerHTML=''; return; }
    el.className='lv-'+this.lv; try{ $("scStudy").dataset.lf=this.lv; }catch(e){}
    el.innerHTML = this.mode==="learn" ? this.learnHtml() : this.mode==="quiz" ? this.quizHtml() : this.mode==="end" ? this.endHtml() : this.homeHtml();
    if(this.mode==="learn") this.seeNew(); },
  /* (v630) 새 말풍선이 아래 칸(sticky)에 가리지 않게 — 아래 칸 위로 올라오게 굴림 */
  seeNew(){ const el=this.el(), c=el && el.querySelector(".lfB.new"), F=el && el.querySelector(".lfFoot"), S=$("scStudy"); if(!c || !F || !S) return;
    requestAnimationFrame(()=>{ const cb=c.getBoundingClientRect().bottom, ft=F.getBoundingClientRect().top, d=cb-ft+12; if(d>0){ try{ S.scrollBy({top:d, behavior:"smooth"}); }catch(e){ S.scrollTop+=d; } } }); },
  /* ── 답하기 ── */
  pick(k){ const q=this.cur(); if(!q || q.res || q.k==="ord") return; const o=q.o[k]; if(o==null || q.tried.indexOf(o)>=0) return;
    if(o===q.a){ q.res="ok"; if(!q.tried.length && !q.again){ this.first++; this.okKey(q); } try{ SFX.tone(880,.12,"triangle",.05,1320); }catch(e){} this.say(q.k==="fb" ? q.full : q.k==="pic" ? q.en : q.a); }
    else if(!q.tried.length && q.o.length>=3){ q.tried.push(o); this.wrong(q); try{ SFX.tone(260,.1,"square",.03); }catch(e){} }   /* (v624 과 같게) 처음 틀리면 한 번 더 */
    else { q.tried.push(o); q.res="bad"; if(q.tried.length<2) this.wrong(q); try{ SFX.tone(220,.12,"square",.03); }catch(e){} this.requeue(q); this.say(q.k==="fb" ? q.full : q.k==="pic" ? q.en : q.a); }
    this.draw(); },
  tile(ti){ const q=this.cur(); if(!q || q.res || q.pk.indexOf(ti)>=0 || q.pk.length>=4) return; q.pk.push(ti); try{ SFX.click(); }catch(e){} this.say(q.L[ti][1]); this.draw(); },
  untile(j){ const q=this.cur(); if(!q || q.res) return; q.pk.splice(j, 1); this.draw(); },
  ochk(){ const q=this.cur(); if(!q || q.res || q.pk.length<4) return; const ok=q.pk.every((t,j)=>t===j);
    if(ok){ q.res="ok"; if(!q.again){ this.first++; this.okKey(q); } try{ SFX.tone(880,.12,"triangle",.05,1320); }catch(e){} }
    else { q.res="bad"; this.wrong(q); this.requeue(q); try{ SFX.tone(220,.12,"square",.03); }catch(e){} } this.draw(); },
  wrong(q){ if(q.again) return; this.miss.push(q.a); const v=Life.st(); if(!v.rv.some(r=>r.id===q.sid && r.q===q.key)){ v.rv.push({id:q.sid, q:q.key}); v.rv=v.rv.slice(-40); Life.put(v); } },
  okKey(q){ if(!this.rv) return; const v=Life.st(); v.rv=v.rv.filter(r=>!(r.id===q.sid && r.q===q.key)); Life.put(v); },   // 헷갈린 말을 한 번에 맞히면 빠짐
  requeue(q){ if(q.again) return; const s=Life.get(q.sid); const c=s && Life.item(s, q.key); if(c){ c.again=1; c.res=null; c.pk=c.k==="ord"?[]:null; c.tried=[]; this.qs.push(c); } },
  qnext(){ const q=this.cur(); if(!q || !q.res) return; if(this.qi+1>=this.qs.length){ this.finish(); return; } this.qi++; this.draw(); this.scroll0(); this.auto(); },
  finish(){ const s=this.s, t=this.tier, v=Life.st(); let gem=0, up=false, pass=true, need=0;
    if(this.rv){ const left=v.rv.filter(r=>Life.lvOf(r.id)===this.lv).length; this.res={left, pass:true}; }
    else { if(t>1){ need=Math.ceil(this.n*0.6-1e-9); pass=this.first>=need; }
      if(pass && t>(v.s[s.id]|0)){ up=true; v.s[s.id]=t; Life.put(v); const key="lf-"+s.id+"-"+t; if(!Wallet.paid(key)){ Wallet.pay(key); gem=Life.GEM[t]; Wallet.addGems(gem, "생활영어 "+s.t+" ★"+t); } }
      const v2=Life.st(); v2.n=(v2.n|0)+1; v2.at=Date.now(); Life.put(v2);
      this.res={pass, up, gem, need, miss:this.miss.length}; }
    this.mode="end"; this.draw(); this.scroll0();
    try{ if(up){ SFX.tone(660,.12,"triangle",.05,990); setTimeout(()=>{ try{ SFX.tone(990,.18,"triangle",.05,1480); }catch(e){} }, 140); if(t===3) confetti(); } }catch(e){}
    if(t>1 || this.rv){ try{ DM.add("q", this.first|0); }catch(e){}
      try{ let nick="PLAYER"; try{ nick=(($("nick").value||"PLAYER").trim().slice(0,10).toUpperCase())||"PLAYER"; }catch(e){}
        const pct=this.n ? this.first/this.n : 1, D=Life.D.lv[Life.lvOf(s.id)] || Life.D.lv[this.lv] || {nm:""};
        Online.submit({nick, score:this.first*10, diff:"study", rule:"study-life", stage:0, acc:Math.round(pct*100), right:this.first, wrong:this.n-this.first, total:this.n,
          clear:pass?1:0, end:pass?"clear":"fail", set:D.nm+" 생활영어 · "+s.t+(this.rv?"":" ★"+t), secs:Math.min(3600, Math.max(0, Math.round((Date.now()-this.t0-(Vis.tot()-(this._v0||0)))/1000))), gems:Wallet.gems(), earned:Wallet.earned(), ver:GAME_VER, miss:this.miss.slice(0,10).join(" / ")}); }catch(e){} } },
  home(){ try{ Voice.stop(); }catch(e){} this.mode="home"; this.s=null; this.draw(); this.scroll0(); },
  click(e){ const t=e.target; if(!t.closest) return;
    const sy=t.closest("[data-say]"); if(sy){ this.say(sy.dataset.say); return; }
    const lv=t.closest("[data-lflv]"); if(lv){ try{ SFX.click(); }catch(er){} this.setLv(lv.dataset.lflv); return; }
    const st=t.closest("[data-lfs]"); if(st){ try{ SFX.select ? SFX.select() : SFX.click(); }catch(er){} this.go(st.dataset.lfs, +st.dataset.t); return; }
    const o=t.closest("[data-lfo]"); if(o){ this.pick(+o.dataset.lfo); return; }
    const ti=t.closest("[data-lft]"); if(ti){ this.tile(+ti.dataset.lft); return; }
    const u=t.closest("[data-lfu]"); if(u){ this.untile(+u.dataset.lfu); return; }
    const b=t.closest("[data-lf]"); if(!b) return; const a=b.dataset.lf;
    if(a==="close"){ try{ SFX.click(); }catch(er){} try{ Voice.stop(); }catch(er){} StudyUI.path(); return; }
    if(a==="quit" || a==="home"){ try{ SFX.click(); }catch(er){} this.home(); return; }
    if(a==="lnext"){ const s=this.s; if(this.li+1<s.L.length){ this.li++; this.draw(); this.say(s.L[this.li][1]); } return; }
    if(a==="learned"){ this.n=0; this.first=0; this.finish(); return; }
    if(a==="qnext"){ this.qnext(); return; }
    if(a==="ochk"){ this.ochk(); return; }
    if(a==="rv"){ try{ SFX.click(); }catch(er){} this.rvGo(); return; } }
};
try{ HYMOD.ran("gramui"); }catch(e){}
