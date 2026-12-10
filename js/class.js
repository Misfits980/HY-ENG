"use strict";
/* (v753) 📦 cls — tools/split753.py 가 index.html 에서 옮김 (필요할 때 HYMOD.need('cls') 로 받음) · 이제부터는 이 파일을 고침 */
var BossLive = {
  S:null, STEP:70,
  on(){ return !!this.S; },
  lead(W){ return W.g>=400 ? 1350 : W.g<300 ? 900 : 1100; },
  start(o){ this.stop(); this.STEP=o.step||70; const now=performance.now(), W=BossPat.win(o.book), S=this.S={o, W, lead:this.lead(W), pos:1, sh:-1e9, cd:0, busy:0, next:now+1800, A:null, hold:false};
    this.ui(S); document.body.classList.add("blOn"); this.place(S);
    setTimeout(()=>{ if(this.S===S) this.show(); }, 40);
    const loop=()=>{ if(this.S!==S) return; try{ this.tick(); }catch(e){ console.error(e); } S.raf=requestAnimationFrame(loop); }; S.raf=requestAnimationFrame(loop);
    S.iv=setInterval(()=>{ if(this.S===S) this.tick(); }, 120);   // 탭이 가려져 그림이 멈춰도 판정은 됨
    return S; },
  stop(){ const S=this.S; this.S=null; if(!S) return; cancelAnimationFrame(S.raf); clearInterval(S.iv); const c=$("bpCtl"); if(c) c.remove(); document.body.classList.remove("blOn");
    document.querySelectorAll(".blMark,.blBand,.bpBall,.blCall").forEach(e=>e.remove());
    try{ RaidStage.warn(false); if(RaidStage.el) RaidStage.el.classList.remove("bpFin"); if(RaidStage.me){ RaidStage.me.el.style.marginLeft=""; RaidStage.me.el.classList.remove("blShield"); } }catch(e){} },
  /* 레이드 쉬기·멈춤 — 공격만 멈춤 (버튼은 그대로) */
  hold(on){ const S=this.S; if(!S || S.hold===!!on) return; S.hold=!!on; if(on && S.A){ this.clear(); S.A=null; try{ RaidStage.warn(false); }catch(e){} } if(!on) S.next=performance.now()+1800; },
  tick(now){ const S=this.S; if(!S) return; now=now||performance.now();
    if(!S.A && !S.hold && !this.manual && now>=S.next && !(S.o.quiet && S.o.quiet())) this.launch(now);   // manual = 시험 (보스가 저절로 공격하지 않음)
    const A=S.A; if(A){ A.hits.forEach((h,i)=>{ if(!A.done[i] && now>=h.t) this.judge(A, i); });
      if(this.S===S && S.A===A && A.done.every(x=>x)){ this.clear(); S.A=null; try{ RaidStage.warn(false); if(RaidStage.el) RaidStage.el.classList.remove("bpFin"); }catch(e){} const r=S.o.rage && S.o.rage(); S.next=now+(r ? 1400+Math.random()*1600 : 2000+Math.random()*2500); } }
    if(this.S===S) this.paint(now); },
  launch(now, force){ const S=this.S, o=S.o, b=o.boss(), fin=force ? force==="fin" : !!(o.fin && o.fin()), j=force && force!=="fin" ? Math.max(0, ["slam","sweep","burst"].indexOf(force)) : fin ? 0 : Math.floor(Math.random()*3), kind=fin ? "fin" : ["slam","sweep","burst"][j], L=S.lead, k=b.img+"-"+"abc"[j];
    const A=S.A={kind, k, nm:(b.atk||[])[j]||"공격", t0:now, hits:[], done:[]};
    if(kind==="slam") A.hits=[{t:now+L, z:[S.pos]}];
    else if(kind==="sweep") A.hits=[{t:now+L+150, z:[1,2], rv:now+L+150-(S.W.g>=400 ? 700 : S.W.g<300 ? 450 : 550)}];
    else if(kind==="fin") A.hits=[{t:now+L+700, z:[0,1,2]}];
    else { const gap=(o.rage && o.rage()) ? 430 : 560; A.hits=[0,1,2].map(i=>({t:now+L+i*gap, z:null})); }
    A.done=A.hits.map(()=>0);
    try{ RaidStage.charge(fin ? (o.finName||"💀 필살기 · "+A.nm) : A.nm); RaidStage.warn(true); if(RaidStage.el) RaidStage.el.classList.toggle("bpFin", fin); }catch(e){}
    try{ SFX.tone(fin?220:330,.16,"sawtooth",.045,fin?140:220); }catch(e){}
    this.call(kind);
    const first=A.hits[0].t; setTimeout(()=>{ if(this.S===S && S.A===A) try{ RaidStage.windup(k, Math.max(300, first-performance.now())); }catch(e){} }, Math.max(0, first-now-900));
    if(kind==="slam" || kind==="fin") A.hits[0].mk=this.mark(A.hits[0].z, kind); },
  judge(A, i){ const S=this.S, h=A.hits[i], W=S.W, z = A.kind==="burst" ? [h.aim==null ? S.pos : h.aim] : h.z, d=h.t-S.sh;   // d = 방패를 들고 몇 ms 뒤에 맞았나
    let r = z.indexOf(S.pos)<0 ? "dodge" : Math.abs(d)<=W.p ? "perf" : (d>=0 && d<=W.g) ? "good" : "hit";
    let hurt = r==="hit" ? (A.kind==="fin" ? 2 : 1) : 0; if(A.kind==="fin" && r==="good"){ r="hit"; hurt=1; }   // 필살기: 그냥 막기는 반만
    A.done[i]=r; if(h.ball){ h.ball.remove(); h.ball=null; } if(h.mk){ h.mk.remove(); h.mk=null; }
    this.fx(A, r, hurt);
    try{ if(hurt){ if(S.o.onHit) S.o.onHit(hurt, A.kind); } else if(S.o.onOk) S.o.onOk(r, A.kind); }catch(e){ console.error(e); } },
  /* 누름 — "L" "R" 이동 · "shield" 막기 · "atk" 공격 (t = 누른 시각, 시험용) */
  press(k, t){ const S=this.S; if(!S) return false; const now=t||performance.now(), o=S.o;
    if(k==="L" || k==="R"){ if(now<S.busy) return true; const p=Math.max(0, Math.min(2, S.pos+(k==="R"?1:-1))); if(p!==S.pos){ S.pos=p; this.place(S); try{ SFX.tone(520,.05,"triangle",.035,700); }catch(e){} if(o.moved) o.moved(p); } return true; }
    if(k==="shield"){ if(now<S.cd || now<S.busy){ this.flash("shield", "cool"); return true; } S.sh=now; S.cd=now+S.W.g+380; this.guard(); this.flash("shield", "hit"); return true; }
    if(k==="atk" && o.attack){ if(now<S.busy) return true; if(S.pos===0 && !o.stay){ S.pos=1; this.place(S); } if(o.attack()!==false){ S.busy=now+450; this.flash("atk", "hit"); } return true; }
    return false; },
  /* ── 그림 ── */
  ui(S){ const o=S.o, c=document.createElement("div"); c.id="bpCtl"; c.className="bl"+(o.attack?" atk":"");
    /* (v392) 사용자: 버튼이 조잡하다 · 재미없어 보임 → 게임 패드처럼: 왼쪽 둥근 화살표 2개 · 오른쪽 큰 칼 버튼 + 방패 버튼(다시 쓸 때까지 둥근 게이지) — 게임 그림(ui-round · ic-swords) */
    const AR=d=>'<svg viewBox="0 0 48 48" class="blIc"><path d="'+(d<0?'M30 10 L16 24 L30 38':'M18 10 L32 24 L18 38')+'" fill="none" stroke="#3a2205" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="'+(d<0?'M30 10 L16 24 L30 38':'M18 10 L32 24 L18 38')+'" fill="none" stroke="url(#blG)" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const SH='<svg viewBox="0 0 64 64" class="blIc"><defs><linearGradient id="blS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfefff"/><stop offset=".55" stop-color="#5aa8f0"/><stop offset="1" stop-color="#2a5fb8"/></linearGradient></defs><path d="M32 5 L54 13 V30 C54 45 44 54 32 59 C20 54 10 45 10 30 V13 Z" fill="url(#blS)" stroke="#3a2205" stroke-width="5" stroke-linejoin="round"/><path d="M32 5 L54 13 V30 C54 45 44 54 32 59 C20 54 10 45 10 30 V13 Z" fill="none" stroke="#ffd36a" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 14 V50 M20 26 H44" stroke="#fff" stroke-opacity=".75" stroke-width="3.5" stroke-linecap="round"/></svg>';
    c.innerHTML='<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="blG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset="1" stop-color="#f0a530"/></linearGradient></defs></svg>'
      +(o.end?'<button class="blEnd" data-bp="end">그만 ✕</button>':'')+'<div class="bpRes" id="bpRes"></div><div class="bpHint" id="blHint">👀 그림자 = 옆 · 휩쓸기 = 뒤 · 공 = 막기 🛡</div>'
      +'<div class="blPad"><button class="blB mv" data-bp="L" aria-label="왼쪽으로">'+AR(-1)+'</button><button class="blB mv" data-bp="R" aria-label="오른쪽으로">'+AR(1)+'</button></div>'
      +'<div class="blAct'+(o.attack?'':' noAtk')+'"><button class="blB sh" data-bp="shield" aria-label="막기">'+SH+'<i class="blCd"></i><em>막기</em></button>'
      +(o.attack ? '<button class="blB at" data-bp="atk" aria-label="공격"><img src="assets/ui/ic-swords.webp" alt=""><b id="blN"></b><em>공격</em></button>' : '')+'</div>';
    setTimeout(()=>{ const h=$("blHint"); if(h) h.classList.add("fade"); }, 6000);
    c.addEventListener("pointerdown", e=>{ const b=e.target.closest && e.target.closest("[data-bp]"); if(!b) return; e.preventDefault(); const k=b.dataset.bp; if(k==="end"){ if(o.end) o.end(); return; } this.press(k); });
    document.body.appendChild(c); },
  flash(k, cls){ const b=document.querySelector('#bpCtl [data-bp="'+k+'"]'); if(!b) return; b.classList.remove("hit","cool"); void b.offsetWidth; b.classList.add(cls); },
  show(){ const st=RaidStage.el; if(!st || !st.getBoundingClientRect) return; const r=st.getBoundingClientRect(), bar=$("bpCtl"), bh=bar ? bar.getBoundingClientRect().height : 140;
    if(r.top<0 || r.bottom>innerHeight-bh){ try{ st.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){ st.scrollIntoView(true); } } },
  base(){ const me=RaidStage.me; if(!me || !me.el) return null; const e=me.el, S=this.S, W=e.parentNode.clientWidth||0;
    if(S && S.bs && S.bs.w===W) return S.bs.v;   // (v392) 가운데 칸 자리 — 움직이는 중(margin 전환)에도 흔들리지 않게 한 번 재어 둠
    const tr=e.style.transition; e.style.transition="none"; const m0=e.style.marginLeft; e.style.marginLeft="0px"; const v={x:e.offsetLeft+e.offsetWidth/2, b:(e.parentNode.clientHeight||0)-(e.offsetTop+e.offsetHeight)}; e.style.marginLeft=m0; void e.offsetWidth; e.style.transition=tr;
    if(S) S.bs={w:W, v}; return v; },
  place(S){ const me=RaidStage.me; if(!me || !me.el) return; me.el.classList.add("bpDodge"); me.el.style.marginLeft=((S.pos-1)*this.STEP)+"px"; },
  guard(){ const me=RaidStage.me; if(!me || !me.el) return; me.el.classList.add("blShield"); try{ RaidStage.guardUp(true); }catch(e){} clearTimeout(this._gt); this._gt=setTimeout(()=>{ try{ if(RaidStage.me){ RaidStage.me.el.classList.remove("blShield"); RaidStage.guardUp(false); } }catch(e){} }, 420); },
  mark(z, kind){ const st=RaidStage.el, B=this.base(); if(!st || !B) return null; const m=document.createElement("i"); m.className="blMark"+(kind==="fin"?" fin":"");
    const x = kind==="fin" ? B.x : B.x+(z[0]-1)*this.STEP, w = kind==="fin" ? this.STEP*3.4 : this.STEP*1.25;
    m.style.cssText="left:"+Math.round(x-w/2)+"px;width:"+Math.round(w)+"px;bottom:"+Math.max(0, Math.round(B.b-10))+"px"; st.appendChild(m); return m; },
  clear(){ document.querySelectorAll(".blMark,.blBand,.bpBall,.blCall").forEach(e=>e.remove()); },
  /* (v407) 공격마다 무엇을 할지 — 내 캐릭터·카드 바로 위 (문제에 가리지 않는 자리) */
  CALL:{slam:["👣","그림자! ◀ ▶ 옆 칸으로"], sweep:["🌊","휩쓸기! ◀ 맨 왼쪽 칸으로 · 또는 🛡"], burst:["🔮","공 3개! 닿는 순간 🛡"], fin:["💥","세 칸 모두! 딱 맞춰 🛡"]},
  call(kind){ const st=RaidStage.el; if(!st) return; st.querySelectorAll(".blCall").forEach(e=>e.remove()); const c=this.CALL[kind], B=this.base(); if(!c || !B) return;
    const hb=(RaidStage.me && RaidStage.me.el) ? RaidStage.me.el.offsetHeight : 40, L=$("arLanes"), cd=L && L.children[0], e=document.createElement("div"); e.className="blCall "+kind; e.innerHTML='<i>'+c[0]+'</i>'+c[1];
    e.style.bottom=Math.round(B.b+hb+(cd ? cd.offsetHeight+16 : 10))+"px"; st.appendChild(e); },
  paint(now){ const S=this.S, A=S.A, st=RaidStage.el; if(!st) return; const sb=$("bpCtl") && $("bpCtl").querySelector('[data-bp="shield"]'); if(sb) sb.classList.toggle("wait", now<S.cd);
    if(sb){ const tot=S.W.g+380, left=Math.max(0, S.cd-now); sb.style.setProperty("--cd", left>0 ? Math.round(left/tot*360)+"deg" : "0deg"); }
    if(!A) return;
    A.hits.forEach((h,i)=>{ if(A.done[i]) return; const p=Math.max(0, Math.min(1, (now-A.t0)/Math.max(1, h.t-A.t0)));
      if(h.mk){ h.mk.style.transform="scale("+(0.35+0.65*p).toFixed(3)+")"; h.mk.style.opacity=(0.35+0.65*p).toFixed(2); }
      if(A.kind==="sweep"){ let bd=st.querySelector(".blBand"); const on=now>=h.rv && now<h.t+120;
        if(on && !bd){ const B=this.base(); if(B){ bd=document.createElement("i"); bd.className="blBand"; bd.style.cssText="left:"+Math.round(B.x-this.STEP*0.55)+"px;width:"+Math.round(this.STEP*2.1)+"px;bottom:"+Math.max(0, Math.round(B.b-14))+"px"; st.appendChild(bd); } }
        if(bd && !on) bd.remove(); }
      if(A.kind==="burst"){ const TR=800; if(now<h.t-TR) return; if(h.aim==null) h.aim=S.pos;
        const B=this.base(); if(!B || !st.clientWidth) return; let bl=h.ball; if(!bl){ bl=h.ball=document.createElement("i"); bl.className="bpBall"; st.appendChild(bl); }
        const q=Math.min(1, 1-(h.t-now)/TR), tx=(B.x+(h.aim-1)*this.STEP)/st.clientWidth*100, ty=100-(B.b+(RaidStage.me.el.offsetHeight*0.5))/st.clientHeight*100;
        bl.style.left=(72+(tx-72)*q).toFixed(1)+"%"; bl.style.top=(34+(ty-34)*q-Math.sin(q*Math.PI)*10).toFixed(1)+"%"; } }); },
  fx(A, r, hurt){ const pr=!!this.S.o.practice, TX={perf:"✨ 완벽!", good:"🛡 막았다!", dodge:"💨 피했다!", hit:pr ? "💥 앗!" : "💥 ❤️-"+hurt};
    const e=$("bpRes"); if(e){ e.textContent=TX[r]; e.className="bpRes on "+(hurt ? "bad" : r); clearTimeout(this._resT); this._resT=setTimeout(()=>{ if(e.isConnected) e.classList.remove("on"); }, 1400); }   /* (v536) 1.4초 뒤 지움 */
    try{ if(!hurt){ if(r!=="dodge"){ const s=RaidStage.me && RaidStage.me.el; if(s){ s.classList.remove("guard"); void s.offsetWidth; s.classList.add("guard"); } } RaidStage.num(TX[r], r==="perf" ? "crit" : "blk", true); SFX.tone(r==="perf"?1046:r==="dodge"?740:880,.12,"triangle",.05,r==="perf"?2093:1480); }
      else { RaidStage.hurt(TX.hit); SFX.tone(160,.2,"square",.05); } if(A.kind!=="burst" || r==="hit") RaidStage.shake(); }catch(err){} }
};
addEventListener("keydown", e=>{ if(!BossLive.on() || e.repeat) return; const k=e.key;
  if(k===" "){ e.preventDefault(); BossLive.press("shield"); } else if(k==="ArrowLeft"){ e.preventDefault(); BossLive.press("L"); } else if(k==="ArrowRight"){ e.preventDefault(); BossLive.press("R"); } else if(k==="Enter" || k==="a" || k==="A"){ e.preventDefault(); BossLive.press("atk"); } });
/* (v392 시제품) ⚔️ 전투 화면 (Arena) — 사용자: 주간 보스 화면이 순위·규칙과 섞여 복잡 · 수업 레이드는 문제를 보면서 어떻게 신경 쓰게 할지 → 레인 방식
   화면 전체 = 무대 · 위에 보스 체력 · 보스 말풍선 = 문제(뜻·그림) · 내 자리 3칸 위에 보기 카드 3장 · 정답 칸으로 가서 ⚔️ = 그 단어로 공격
   보스 공격(그림자·휩쓸기·공)은 BossLive 그대로 — 정답 칸에 그림자가 오면 피했다 돌아올지, 🛡 로 버틸지 */
const Arena = {
  q:null, o:null, cast:null, combo:0, _raf:0, en:3, EN:6,
  /* (v392 시제품) 보스 = 주문을 외우는 마법사 — 문제 = 보스의 주문 (말풍선 아래 주문 게이지)
     정답 카드를 손가락으로 터치 → 그 칸으로 달려가 ✨ 스킬 = 주문 끊기 (큰 데미지 · 콤보로 스킬 이름이 바뀜)
     틀리면 스킬 헛방 + 주문 게이지 확 참 · 게이지가 다 차면 💥 주문 폭발 (세 칸 전부 · 완벽 막기만 버팀)
     ⚔️ = 일반 공격 — ⚡ 에너지 1칸씩 (시작 3 · 최대 6 · 정답 +3 · 완벽 막기 +1) · 얼음은 ⚔️ 2번 (에너지 없으면 5초 뒤 저절로 녹음) · 그사이 보스 몸 공격(그림자·휩쓸기·공)은 BossLive 그대로
     방해 기술 (주문 중 한 번, 보스 체력이 줄수록 두 번): 🌀 섞기 · 🌑 어둠 · 🎭 가짜 카드 · 🪞 거울 · 🧊 얼음 · 💨 바람 · ⏩ 빨리 외우기 · 🫥 글자 숨기기 */
  SKILL:[[1,"⚔️ 단어 베기"],[3,"🌪️ 단어 폭풍"],[5,"⚡ 번개 단어검"],[8,"🔥 필살 단어 용"]],
  DIS:["shuf","dark","fake","mirror","ice","wind","haste","fade"],
  DISN:{shuf:"🌀 카드 섞기!", dark:"🌑 어둠!", fake:"🎭 가짜 카드!", mirror:"🪞 거울 주문!", ice:"🧊 얼음!", wind:"💨 바람!", haste:"⏩ 빨리 외우기!", fade:"🫥 글자 숨기기!"},
  open(o){ this.close(); this.o=o; this.combo=0; this.en=3; const d=document.createElement("div"); d.id="arena";
    d.innerHTML='<div class="arTop"><button class="arX" data-ar="x">✕</button><div class="arBoss"><b id="arBn"></b><div class="arHp"><i id="arHpI"></i><span id="arHpT"></span></div></div><div class="arMe" id="arMe"></div></div>'
      +'<div class="rs arStage" id="arStage"></div>';
    document.body.appendChild(d); document.body.classList.add("arOn");
    d.addEventListener("click", e=>{ const b=e.target.closest && e.target.closest("[data-ar]"); if(b && b.dataset.ar==="x"){ if(o.onX) o.onX(); else this.close(); } });
    const box=$("arStage"); RaidStage.ensure("wk", {box, boss:o.boss, me:"", key:o.name||"me"});
    const HD=document.createElement("div"); HD.className="arHold"; HD.id="arHold"; box.appendChild(HD);
    const L=document.createElement("div"); L.className="arLanes"; L.id="arLanes"; box.appendChild(L);
    L.addEventListener("pointerdown", e=>{ const c=e.target.closest && e.target.closest(".arCard"); if(!c) return; e.preventDefault(); this.tap(+c.dataset.i); });
    const Q=document.createElement("div"); Q.className="arQ"; Q.id="arQ"; box.appendChild(Q);
    BossLive.start({stay:true, book:o.book||"g34", step:Math.round(Math.min(box.clientWidth*0.25, 170)), practice:!!o.practice, boss:()=>o.boss, rage:()=>!!(o.rage && o.rage()), quiet:o.quiet, finName:"💥 주문 폭발! 딱 맞춰 🛡",
      fin:()=>{ if(this._fin){ this._fin=false; return true; } return !!(o.fin && o.fin()); },
      attack:()=>this.basic(), moved:()=>this.lanes(), onHit:n=>{ if(o.onHit) o.onHit(n); this.hud(); }, onOk:r=>{ if(r==="perf") this.charge(1); if(o.onOk) o.onOk(r); this.hud(); }});
    this.hud(); this.next();
    const loop=()=>{ if(!$("arena")) return; try{ this.tick(performance.now()); }catch(e){ console.error(e); } this._raf=requestAnimationFrame(loop); }; this._raf=requestAnimationFrame(loop); },
  close(){ cancelAnimationFrame(this._raf); BossLive.stop(); const d=$("arena"); if(d) d.remove(); document.body.classList.remove("arOn"); this.q=null; this.cast=null; this.o=null; this._lt=0; },
  hud(){ const o=this.o; if(!o || !$("arBn")) return; $("arBn").textContent=o.boss.n||""; const h=o.hp ? o.hp() : {hp:1, max:1}; $("arHpI").style.width=(h.hp/h.max*100).toFixed(1)+"%"; $("arHpT").textContent=h.hp.toLocaleString()+" / "+h.max.toLocaleString();
    $("arMe").innerHTML=(o.me ? o.me() : "")+(this.combo>=2 ? ' <em class="arCombo">🔥'+this.combo+'</em>' : '');
    const bn=$("blN"), at=document.querySelector('#bpCtl .blB.at'); if(bn) bn.textContent="⚡"+this.en; if(at) at.classList.toggle("empty", this.en<=0); },
  charge(n){ const was=this.en; this.en=Math.min(this.EN, this.en+n); if(this.en>was){ try{ RaidStage.num("⚡+"+(this.en-was), "blk", true); }catch(e){} const at=document.querySelector('#bpCtl .blB.at'); if(at){ at.classList.remove("fill"); void at.offsetWidth; at.classList.add("fill"); } } this.hud(); },
  /* 문제 = 주문 — 뜻(그림) 말풍선 · 예문 띠 · 대화 */
  next(){ if(!this.o) return; const q=this.q=this.o.q(), E=x=>Raid.esc(x), st=$("arStage"), Q=$("arQ"); if(!Q || !st || !q) return;
    st.querySelectorAll(".arSent,.arMy").forEach(e=>e.remove()); Q.className="arQ"; let words=2;
    if(q.st){ Q.innerHTML='<b class="sm">빈칸에 들어갈 단어는?</b>';
      const b=document.createElement("div"); b.className="arSent"; b.innerHTML='<p>'+E(q.st.pre)+'<u>?</u>'+E(q.st.post)+'</p>'+(q.st.ko && q.ko2 ? '<small>'+E(q.st.ko)+'</small>' : ''); Q.classList.add("sent"); Q.appendChild(b);   /* (v407) 무대 가운데를 가리던 띠 → 말풍선 안 (보스·공격이 보임) */ words=(q.st.pre+q.st.post).split(/\s+/).length; }
    else if(q.tk){ const t=q.tk, other=t.lines[1-t.k], AB="AB";
      Q.className="arQ talk"; Q.innerHTML='<i class="arWho">'+AB[1-t.k]+'</i><b class="sm">'+E(other)+'</b>';
      const my=document.createElement("div"); my.className="arMy"; my.innerHTML='<i class="arWho">'+AB[t.k]+'</i>'+E(t.pre)+'<u>?</u>'+E(t.post); st.appendChild(my);
      if(t.sit) Q.insertAdjacentHTML("afterbegin", '<small class="arSit">📍 '+E(t.sit)+'</small>'); words=(other+" "+t.pre+t.post).split(/\s+/).length; }
    else Q.innerHTML=(q.sh ? '<small class="arSh">💥 방패 단어를 깨요!</small>' : '')+(q.emo ? '<span class="arPic">'+emoHtml(q.emo)+'</span>' : '')+(q.ko ? '<b>'+E(q.ko)+'</b>' : '');
    Q.insertAdjacentHTML("beforeend", '<div class="arCast" id="arCast"><i></i><span>🔮 주문 외우는 중…</span></div>');
    void Q.offsetWidth; Q.classList.add("pop"); q.ice=-1; q.ih=0; q.dark=-1; this.lanes(true); this.myPos();
    const mul=BossPat.win(this.o.book).g>=400 ? 1.4 : BossPat.win(this.o.book).g<300 ? 0.9 : 1.1, now=performance.now(), dur=(3800+words*420)*mul;
    const hp=this.o.hp ? this.o.hp() : {hp:1,max:1}, nDis = hp.hp/hp.max<0.5 ? 2 : 1;
    this.cast={t0:now, dur, add:0, dis:[], disAt:[0,1].slice(0,nDis).map(k=>now+dur*(0.22+k*0.3+Math.random()*0.12))};
  },
  myPos(){ const my=document.querySelector("#arStage .arMy"), B=BossLive.base(); if(!my || !B) return; const L=$("arLanes"), c=L && L.children[0]; my.style.bottom=Math.round(B.b+RaidStage.me.el.offsetHeight+(c ? c.offsetHeight+18 : 56))+"px"; },
  /* 보기 카드 3장 — 내 자리 3칸 위 · 손가락으로 터치 = 스킬 */
  lanes(fresh){ const q=this.q, L=$("arLanes"), B=BossLive.base(), S=BossLive.S; if(!q || !L || !B) return;
    if(fresh || L.children.length!==3) L.innerHTML=q.opts.map((w,i)=>{ const t=dispEn(w.en); return '<div class="arCard'+(t.length>11?' xl':t.length>8?' lg':'')+'" data-i="'+i+'"><b>'+Raid.esc(t)+'</b></div>'; }).join('');
    const hb=RaidStage.me.el.offsetHeight, cs=[...L.children], xs=cs.map((c,i)=>B.x+(i-1)*BossLive.STEP), Lw=L.clientWidth||innerWidth;
    let sh=0; if(cs.length===3){ const l0=xs[0]-cs[0].offsetWidth/2, r2=xs[2]+cs[2].offsetWidth/2; if(l0<4) sh=4-l0; else if(r2>Lw-4) sh=Lw-4-r2; }   /* (v683) 크롬 점검: 휴대폰에서 왼쪽 카드가 화면 밖으로 잘림 → 세 장을 같이 안으로 */
    cs.forEach((c,i)=>{ c.style.left=Math.round(xs[i]+sh)+"px"; c.style.bottom=Math.round(B.b+hb+8)+"px"; c.classList.toggle("on", !!S && S.pos===i);
      c.classList.toggle("dark", q.dark===i && !(S && S.pos===i)); c.classList.toggle("ice", q.ice===i); c.dataset.ih=q.ice===i ? q.ih : ""; }); },
  tick(now){ const c=this.cast, q=this.q, dt=this._lt ? now-this._lt : 0; this._lt=now;
    const hm=this.o && this.o.hold ? this.o.hold() : "", HD=$("arHold"); if(HD){ HD.textContent=hm; HD.classList.toggle("on", !!hm); }
    if(hm){ this._hm=true; BossLive.hold(true); if(c) c.t0+=dt; if(q && q.melt) q.melt+=dt; if(c) c.disAt=c.disAt.map(t=>t+dt); return; } else if(this._hm) BossLive.hold(false); this._hm=!!hm;
    if(!c || !q || q.done) return;
    if(q.ice>=0 && q.melt){ const cd=$("arLanes") && $("arLanes").children[q.ice]; if(cd) cd.classList.toggle("melting", q.melt-now<1800); }
    if(q.ice>=0 && q.melt && now>=q.melt){ q.ice=-1; q.melt=0; this.lanes(); try{ RaidStage.num("💧 얼음이 녹았어요", "blk", true); }catch(e){} }
    c.disAt.forEach((t,k)=>{ if(!c.dis[k] && now>=t){ c.dis[k]=1; this.disrupt(); } });
    const p=Math.min(1, (now-c.t0+c.add)/c.dur), C=$("arCast"); if(C){ C.firstChild.style.width=(p*100).toFixed(1)+"%"; C.classList.toggle("hot", p>0.75); }
    if(p>=1){ q.done=1; this.burst(); } },
  /* 방해 기술 */
  disrupt(k){ const q=this.q, L=$("arLanes"); if(!q || !L) return; k=k||this.DIS[Math.floor(Math.random()*this.DIS.length)];
    const ans=q.opts.findIndex(x=>x.en===q.w.en), wrong=[0,1,2].filter(i=>i!==ans), pick=a=>a[Math.floor(Math.random()*a.length)];
    try{ RaidStage.charge(this.DISN[k]); RaidStage.num(this.DISN[k], "crit"); SFX.tone(260,.12,"sawtooth",.04,180); }catch(e){}
    if(k==="shuf"){ q.opts=shuffle(q.opts.slice()); if(q.ice>=0) q.ice=Math.floor(Math.random()*3); this.lanes(true); [...L.children].forEach(c=>c.classList.add("shuf")); }
    else if(k==="dark"){ const S=BossLive.S, far=[0,1,2].filter(i=>!S || i!==S.pos); q.dark=far.includes(ans) && Math.random()<0.6 ? ans : pick(far); this.lanes(); }   // 내가 선 칸 말고 — 가까이 가야 보여요
    else if(k==="fake"){ let f=null; try{ f=(Battle.typo(q.w.en)||[])[0]; }catch(e){} if(f){ q.opts[pick(wrong)]={en:f, ko:"", fake:1}; this.lanes(true); } else return this.disrupt("shuf"); }
    else if(k==="mirror"){ L.classList.add("mirror"); setTimeout(()=>L.classList.remove("mirror"), 3200); }
    else if(k==="ice"){ q.ice=Math.random()<0.6 ? ans : pick(wrong); q.ih=2; q.melt=performance.now()+5000; this.lanes(); }
    else if(k==="wind"){ L.classList.add("wind"); setTimeout(()=>L.classList.remove("wind"), 3600); }
    else if(k==="haste"){ const c=this.cast; if(c){ c.add+=(c.dur-(performance.now()-c.t0+c.add))*0.35; const C=$("arCast"); if(C) C.classList.add("haste"); } }
    else if(k==="fade"){ const st=$("arStage"); [$("arQ"), st.querySelector(".arSent"), st.querySelector(".arMy")].forEach(e=>{ if(e) e.classList.add("fade"); }); } },
  /* 카드 터치 = ✨ 스킬 (그 칸으로 달려가서) */
  tap(i){ const q=this.q, S=BossLive.S; if(!q || q.done || !S || (this.o.hold && this.o.hold())) return; const now=performance.now(); if(now<S.busy) return;
    if(q.ice===i){ const c=$("arLanes").children[i]; if(c){ c.classList.remove("nope"); void c.offsetWidth; c.classList.add("nope"); } try{ RaidStage.num("🧊 ⚔️로 깨요!", "blk", true); }catch(e){} return; }
    if(S.pos!==i){ S.pos=i; BossLive.place(S); this.lanes(); }
    S.busy=now+380; setTimeout(()=>this.skill(i), 200); },
  skill(i){ const q=this.q, S=BossLive.S; if(!q || q.done || !S) return; const w=q.opts[i], ok=!w.fake && w.en===q.w.en, L=$("arLanes"), c=L.children[i]; q.done=1;
    if(ok){ this.combo++; const nm=this.SKILL.filter(x=>this.combo>=x[0]).pop()[1], d=this.o.hit ? this.o.hit(q, this.combo) : 25+Math.min(25, (this.combo-1)*5);   /* (v392) 레이드: 데미지는 o.hit 이 정함 (방패 단어 = 0 · 방패 중 = 0) */
      c.classList.add("ok"); RaidStage.attack(d, 0, !!q.sh); setTimeout(()=>RaidStage.num(q.sh ? "💥 방패를 깼어요!" : nm+"!"+(this.combo>1?" ×"+this.combo:""), "crit"), 120); const st=$("arStage"); st.classList.remove("arSkill"); void st.offsetWidth; st.classList.add("arSkill");
      this.charge(3); const C=$("arCast"); if(C) C.classList.add("broke"); try{ SFX.tone(880,.12,"triangle",.06,1760); setTimeout(()=>SFX.tone(1320,.18,"triangle",.05,2093), 90); }catch(e){} }
    else { this.combo=0; if(this.o.miss) this.o.miss(q); c.classList.add("bad"); const k=q.opts.findIndex(x=>!x.fake && x.en===q.w.en), r=L.children[k]; if(r) r.classList.add("ans"); RaidStage.oops(); S.busy=performance.now()+700;
      const cs=this.cast; if(cs) cs.add+=cs.dur*0.25; try{ RaidStage.num("💨 헛방!", "miss", true); SFX.tone(200,.15,"square",.04); }catch(e){}
      this.hud(); setTimeout(()=>{ if(this.q===q) this.next(); }, 1500); return; }
    this.hud(); setTimeout(()=>{ if(this.q===q) this.next(); }, 900); },
  /* ⚔️ 일반 공격 — 언제든 · 작게 · 얼음 칸이면 얼음을 깸 */
  basic(){ const S=BossLive.S, q=this.q; if(!S) return false;
    if(this.o && this.o.hold && this.o.hold()) return false;   /* (v393) QA: 멈춤·쉬기 중엔 공격 안 됨 (에너지도 그대로) */
    if(this.en<=0){ const at=document.querySelector('#bpCtl .blB.at'); if(at){ at.classList.remove("nope"); void at.offsetWidth; at.classList.add("nope"); } try{ RaidStage.num("⚡ 없음! 정답 = 충전", "miss", true); SFX.tone(180,.1,"square",.03); }catch(e){} return false; }
    this.en--; this.hud();
    if(q && q.ice===S.pos && q.ih>0){ q.ih--; if(q.ih<=0){ q.ice=-1; try{ RaidStage.num("🧊 쨍!", "blk", true); }catch(e){} } this.lanes(); try{ SFX.tone(900,.05,"square",.03,1200); }catch(e){} return true; }
    const d=this.o.basic ? this.o.basic() : 4; if(d>0) RaidStage.attack(d, 0, false); else { this.en++; try{ RaidStage.num("🛡 지금은 방패 단어를 깨요!", "blk", true); }catch(e){} } this.hud(); return true; },
  /* 주문 폭발 — 세 칸 전부 (완벽 막기만) */
  burst(){ const S=BossLive.S; try{ RaidStage.charge("💥 주문 폭발!"); }catch(e){} const C=$("arCast"); if(C) C.classList.add("boom"); this.combo=0; this.hud();
    if(S){ if(S.A){ S.A=null; BossLive.clear(); } this._fin=true; BossLive.launch(performance.now()); }
    setTimeout(()=>{ if($("arena")) this.next(); }, 3000); },
  /* 시험·미리 보기 — 교재 단어로 */
  demo(set){ const L=Study.lessons(set||"elem"), ws=[].concat(...L.slice(0,3).map(x=>x.ws)).filter(w=>w && w.ko), boss=BOSS_LINE[0]; let hp=5000;
    this.open({boss, name:"민준", book:"g34", hp:()=>({hp, max:5000}), me:()=>'<b>❤️❤️❤️</b>', hit:(q, cb)=>{ const d=25+Math.min(25, (cb-1)*5); hp-=d; return d; }, basic:()=>{ hp-=4; return 4; },
      q:()=>{ const w=ws[Math.floor(Math.random()*ws.length)], ds=shuffle(ws.filter(x=>x.en!==w.en && x.ko!==w.ko)).slice(0,2), k=this._kind||"mean", q={w, ko:w.ko, emo:w.emoji||"", opts:shuffle([w].concat(ds)), ko2:true};
        if(k==="sent"){ try{ q.st=Study.sentOf(w); }catch(e){} } else if(k==="talk"){ try{ q.tk=Study.talkOf(w); }catch(e){} } return q; }}); }
};
var RaidStage = {
  BG:{hbS:["meadow","#9be8a0","#2c6b3a"], hb1:["meadow","#7cc6ff","#2c6b3a"], hb2:["desert","#ffcf8a","#a8743a"], hb3:["ice","#bfe6ff","#6fa3c8"], hb4:["volcano","#ff9a6a","#4a2020"], hb5:["castle","#9aa6ff","#3a3560"]},
  el:null, me:null, al:{}, fx:null, raf:0, seen:{}, t0:0,
  ensure(role, o){ o=o||{}; const box=o.box||$("rdStage"); if(!box) return false; const b=o.boss||Raid.rb(), key=role+"|"+b.img; this.role=role; this.b=b;   // (v310) 🏠 주간 보스 화면도 같은 무대 (o.box · o.boss)
    if(this.el===box && box.dataset.k===key) return true;
    const bg=this.BG[b.img]||this.BG.hb1; box.dataset.k=key; box.className="rs "+(role==="host"?"big":"");
    box.style.setProperty("--sky", bg[1]); box.style.setProperty("--floor", bg[2]);
    const sd=this.SIDE_ON; if(sd) box.classList.add("side","z-"+bg[0]); this.side=sd; this._lay=null;   /* (v538) 사용자: G3-6 처럼 옆모습 무대 — 큰 땅 그림(assets/raid/bg_<곳>.webp) · 아이들 왼쪽 → 보스 오른쪽 */
    box.innerHTML=(sd ? '<div class="rsBg" style="background-image:url(assets/raid/bg_'+bg[0]+'.webp)"></div>' : '<div class="rsMt" style="background-image:url(assets/world/mountains-'+bg[0]+'.webp)"></div><div class="rsFloor"></div>')+'<div class="rsTint"></div>'
      +'<div class="rsBoss"><div class="rsBossIn'+(HyBoss.flip(b)?' flip':'')+'"><img src="'+HyBoss.img(b)+'" alt=""'+HyBoss.imgCss(b)+'><i class="rsAtk"></i></div><div class="rsShield"></div><em class="rsAtkName"></em></div>'
      +'<div class="rsAllies"></div><div class="rsFx"></div><div class="rsWarn"></div><b class="rsCombo"></b>';
    this.el=box; this.fx=box.querySelector(".rsFx"); this.al={}; this.me=null; this.seen={}; this._fed=0; this.t0=Date.now();
    if(role==="kid" || role==="wk") this.me=this.hero("me", G.char||"hero", role==="wk" && o.me ? o.me : "", true, o.key||o.me);
    try{ ["a","b","c"].forEach(x=>{ const im=new Image(); im.src="assets/boss/"+b.img+"-"+x+".webp"; }); }catch(e){}   // (v308) 첫 공격에 보스가 잠깐 사라지지 않게 미리 받기
    cancelAnimationFrame(this.raf); const loop=()=>{ this.step(); this.raf=requestAnimationFrame(loop); }; this.raf=requestAnimationFrame(loop);
    return true; },
  stop(){ cancelAnimationFrame(this.raf); this.raf=0; this.el=null; },
  /* 캐릭터 하나 — run-<id>.webp (6칸 × 3줄: 뒷모습·오른쪽 대각·왼쪽 대각). 보스가 오른쪽이라 '오른쪽 대각 뒷모습' 으로 선다 */
  /* (v335) 주간 보스 무대는 용사·기사·늑대만 (사용자) — 새 공격 그림(bs-<id>.webp: 6칸 × 4줄 = 공격1 · 공격2 · 큰 공격 · 쓰러짐, 오른쪽 위를 보는 모습),
     궁수는 그림이 다 올 때까지 예전 달리기 그림 · 다른 캐릭터(마법사·학자·유령·고양이)를 고른 아이는 이름으로 넷 중 하나 */
  BS:["hero","knight","wolf"], FIVE:["hero","knight","wolf"],   // (v335) 사용자: 지금은 용사·기사·늑대만 (탐험가·궁수는 그림이 다 오면)
  bsId(cid, key){ if(this.FIVE.indexOf(cid)>=0) return cid; let h=0; String(key||cid||"x").split("").forEach(c=>{ h=(h*31+c.charCodeAt(0))>>>0; }); return this.BS[h%this.BS.length]; },
  /* (v538) 옆모습 캐릭터 5명 — assets/chars/side/<id>_<idle|charge|atk|hurt>.webp (네 포즈 같은 캔버스) · [캔버스 너비, 높이, 발 x, 발 y] (tools/cut_poses.py) · 다른 캐릭터는 이름으로 다섯 중 하나 */
  SIDE_ON:true, SD:{hero:[376,365,0.473,0.962], knight:[450,346,0.504,0.974], wolf:[422,349,0.483,0.966], explorer:[633,388,0.327,0.979], archer:[561,358,0.351,0.972]}, POSE:["idle","charge","atk","hurt"],
  sdId(cid, key){ if(this.SD[cid]) return cid; const L=Object.keys(this.SD); let h=0; String(key||cid||"x").split("").forEach(c=>{ h=(h*31+c.charCodeAt(0))>>>0; }); return L[h%L.length]; },
  sdHero(id, cid, name, mine, key){ const k=this.sdId(cid, key||name||(mine ? (Raid.name||id) : id)), m=this.SD[k], h=document.createElement("div"); h.className="rsHero sd"+(mine?" me":"");
    h.style.setProperty("--ax", m[2]); h.style.setProperty("--ay", m[3]); h.style.setProperty("--ar", (m[0]/m[1]).toFixed(3));
    h.innerHTML='<img class="rsSpr sdI" src="assets/chars/side/'+k+'_idle.webp" alt="" draggable="false">'+(name?'<b class="rsName">'+Raid.esc(name)+'</b>':'');
    this.POSE.forEach(p=>{ const im=new Image(); im.src="assets/chars/side/"+k+"_"+p+".webp"; });
    (mine ? this.el : this.el.querySelector(".rsAllies")).appendChild(h);
    return {el:h, spr:h.firstChild, k, pose:"idle", x:0, f:0, ph:Math.random()*6, dash:0, hurt:0, mine:!!mine, slot:0, sd:true, atk:0}; },
  hero(id, cid, name, mine, key){ if(this.side) return this.sdHero(id, cid, name, mine, key); const wk=this.role==="wk", h=document.createElement("div"), bid=this.bsId(cid, key||name||(mine ? (Raid.name||id) : id)), bs=this.BS.indexOf(bid)>=0;   /* (v342) 사용자: 수업 레이드도 새 공격 동작 (예전엔 🏠 주간 보스 화면에서만) */ h.className="rsHero"+(mine?" me":"")+(bs?" bsH":"");
    h.innerHTML='<i class="rsSpr'+(bs?' bs':'')+'" style="background-image:url(assets/chars/'+(bs?'bs-':'run-')+bid+'.webp)"></i>'+(name?'<b class="rsName">'+Raid.esc(name)+'</b>':'');
    (mine ? this.el : this.el.querySelector(".rsAllies")).appendChild(h);
    const o={el:h, spr:h.firstChild, x:0, y:0, tx:0, f:Math.random()*6, ph:Math.random()*6, dash:0, back:0, hurt:0, mine:!!mine, slot:0, bs, atk:0};
    return o; },
  /* 친구들 자리 — 선생님 TV 는 모두, 아이 화면은 4명까지 (뒤쪽에 작게) */
  /* (v322) TV 는 16명까지 — 이름 순 앞 16명이 아니라 '최근에 공격한' 16명 (P.la = 마지막 공격 시각). 이미 선 친구는 자리 그대로 (새로 들어온 아이만 빈자리로) · 뒷줄은 이름을 머리 위에 (앞줄에 가려지지 않게) */
  /* (v337) QA: 360px 에서 친구 4명이 겹치고 이름표가 잘렸다 → 좁은 무대(480px 미만)는 3명까지 · 간격을 넓히고 두 줄로 엇갈리게 */
  /* (v392) 사용자: 레이드는 여럿이 때리니 들어오는 아이마다 자리를 정해 줘야 — TV 는 3줄 × 8명 = 24명(앞줄 크게 · 뒷줄 작게 · 엇갈리게) + 「+N명」 ·
     아레나(아이 화면)는 보스 뒤쪽 언덕 한 줄에 작게 4명 (카드·내 캐릭터·보스를 안 가림) · 최근에 때린 아이부터 */
  allies(P, meId){ if(!this.el) return; P=P||{}; const host=this.role==="host", arena=this.el.id==="arStage", narrow=!host && !arena && (this.el.clientWidth||999)<480, max=host?24:arena?4:narrow?3:4;
    const total=Object.keys(P).filter(k=>k!==meId).length;
    let ids=Object.keys(P).filter(k=>k!==meId).sort();
    if(ids.length>max) ids=ids.slice().sort((a,b)=>((P[b].la|0)-(P[a].la|0)) || (this.al[b]?1:0)-(this.al[a]?1:0) || (a<b?-1:1)).slice(0, max);
    Object.keys(this.al).forEach(k=>{ if(ids.indexOf(k)<0){ this.al[k].el.remove(); delete this.al[k]; } });
    const used={}; Object.keys(this.al).forEach(k=>{ used[this.al[k].slot]=1; });
    ids.forEach(k=>{ let a=this.al[k]; if(!a){ a=this.al[k]=this.hero(k, P[k].c||"hero", (host||this.role==="wk")?P[k].n:"", false, P[k].n); let s=0; while(used[s]) s++; used[s]=1; a.slot=s; } a.n=P[k].n; });
    const n=Math.max(ids.length, ...Object.values(this.al).map(a=>a.slot+1), 0), cols = host ? Math.min(8, Math.max(3, Math.ceil(n/3))) : 4;
    ids.forEach(k=>{ const a=this.al[k], i=a.slot, r=host ? Math.min(2, Math.floor(i/cols)) : 0, c=host ? i-r*cols : i;
      if(host){ a.bx=3+c*(54/cols)+(r===1?27/cols:0); a.by=[4,19,34][r]; }
      else if(arena){ a.bx=4+c*13; a.by=47+(c%2)*2; }
      else { a.bx = narrow ? 2+c*14 : 2+c*9; a.by = narrow ? 38+(c%2)*3 : 26+(c%2)*6; }   /* (v672) 7 → 9 */
      a.el.classList.toggle("rsUp", !host && !arena && (this.side ? c%2===0 : c%2===1)); delete a.el.dataset.up0;   /* (v699) 크롬 점검: 옆모습 무대에선 0번 자리(내 바로 뒤 · 높이)가 이름표를 발밑에 달아 내 캐릭터 그림에 가렸음(「트로베…」) → 옆모습은 0·2번 머리 위 · 1·3번 발밑 */   /* (v672) 크롬 점검: 주간 보스 친구 이름표(빈·스트로베리·김지환)가 서로 겹쳤음 → 한 명 걸러 이름을 머리 위로 */
      if(this.side){ a.el.classList.remove("rsBack","rsNar","rsArena"); return; }
      a.el.style.zIndex = host ? 3-r : 1; a.el.classList.toggle("rsBack", !!((host && r) || narrow || arena)); a.el.classList.toggle("rsNar", narrow); a.el.classList.toggle("rsArena", arena);
      ["rsR0","rsR1","rsR2"].forEach((x,j)=>a.el.classList.toggle(x, host && r===j)); });
    if(this.side && !host && !arena) this._lay=null;   /* (v706) 위·아래를 다시 정했으니 다음 장면에서 자리 잡고 이름표 비켜 놓기(nameFix) */
    let mo=this.el.querySelector(".rsMore"); const more=total-ids.length;
    if(more>0){ if(!mo){ mo=document.createElement("b"); mo.className="rsMore"; this.el.appendChild(mo); } mo.textContent="+"+more+"명 같이 싸우는 중"; } else if(mo) mo.remove(); },
  /* 새 소식(다른 아이 공격) → 그 아이가 달려가 때림 */
  feed(E, meName){ if(!this.el) return; const now=Raid.now();
    if(!this._fed){ this._fed=1; Object.keys(E||{}).forEach(k=>{ this.seen[k]=1; }); return; }   // (v308) 들어오기 전 소식은 모두 넘김 (태블릿 시계가 틀려도)
    const ks=Object.keys(E||{}); if(Object.keys(this.seen).length>ks.length*2+200){ const s={}; ks.forEach(k=>{ if(this.seen[k]) s[k]=1; }); this.seen=s; }   // (v322) 지워진 소식은 기억에서도 뺌
    ks.forEach(k=>{ if(this.seen[k]) return; this.seen[k]=1; const e=E[k]; if(!e || now-(e.t||0)>6000) return;
      if(e.k!=="hit" && e.k!=="blk" && e.k!=="shield") return; if(this.role==="kid" && e.n===meName) return;
      const a=Object.values(this.al).find(x=>x.n===e.n); if(a){ a.dash=1; a.dashT=Date.now(); a.atk=(e.v|0)>=40 ? 2 : Math.random()<0.5 ? 0 : 1; }
      const hv=e.k==="shield"?0:(e.v|0), hs=e.k==="shield"; if(a && (a.bs||a.sd)) setTimeout(()=>this.bossHit(hv, false, hs), Math.round(this.BSG*1000)+140); else this.bossHit(hv, false, hs); }); },   // (v335) 친구도 휘두를 때 맞음
  /* 내 공격 */
  attack(d, combo, sh){ if(!this.me) return; const o=this.me, now=Date.now();
    /* (v335) 새 그림: 이미 보스 앞에 있으면 돌아가지 않고 이어서 때림 (연타 = 연속 공격) · 맞는 순간(휘두를 때)에 보스가 움찔 */
    let wait=130; if(o.bs || o.sd){ const t=o.dash ? (now-o.dashT)/1000 : 9; if(t>=this.BSG*0.6 && t<this.BSG+this.BSH+this.BSR){ o.dashT=now-this.BSG*1000; wait=140; } else { o.dashT=now; wait=Math.round(this.BSG*1000)+140; } }
    else o.dashT=now;
    o.dash=1; o.atk = (combo|0)>=5 ? 2 : ((o.n2=(o.n2|0)+1)%2);   // 번갈아 · 콤보 5 넘으면 큰 공격
    setTimeout(()=>this.bossHit(d, true, sh, combo), wait);
    const cb=this.el.querySelector(".rsCombo"); if(cb){ cb.textContent = combo>=3 ? "🔥 "+combo+" 콤보!" : ""; cb.className="rsCombo"+(combo>=3?" on":""); void cb.offsetWidth; } },
  bossHit(d, mine, sh, combo){ if(!this.el) return; const b=this.el.querySelector(".rsBossIn"); if(b && Date.now()-(this._fl||0)>260){ this._fl=Date.now(); b.classList.remove("hit"); void b.offsetWidth; b.classList.add("hit"); }   // (v308) 많이 맞아도 하얗게 붙지 않게
    const big = mine && combo>=5;
    this.num(sh ? "💥 방패!" : d>0 ? "-"+d : "", mine ? (big?"crit":"me") : "ally");
    this.burst(mine?7:3, sh?"#8fe3ff":big?"#ffd23f":"#fff2c4"); this.slash(mine); },
  oops(){ if(!this.me) return; const s=this.me.el; s.classList.remove("oops"); void s.offsetWidth; s.classList.add("oops"); this.num("앗!", "miss", true); },
  /* 보스 공격 그림 + 흔들림 */
  bossAtk(key, nm){ if(!this.el) return; const a=this.el.querySelector(".rsAtk"), bi=this.el.querySelector(".rsBossIn"), n=this.el.querySelector(".rsAtkName");
    if(a){ a.style.backgroundImage="url(assets/boss/"+key+".webp)"; a.classList.remove("on"); void a.offsetWidth; a.classList.add("on"); bi.classList.add("atk"); clearTimeout(this._at); this._at=setTimeout(()=>{ a.classList.remove("on"); bi.classList.remove("atk"); }, BOSS_ANIM_MS); }
    if(n){ n.textContent="💥 "+nm+"!"; n.classList.remove("on"); void n.offsetWidth; n.classList.add("on"); }
    setTimeout(()=>this.shake(), 520); },
  warn(on){ if(this.el) this.el.classList.toggle("warn", !!on); },
  /* (v343) 공격 그림을 느리게 시작 — imp ms 뒤가 맞는 순간 (원래 그림은 0.56초가 맞는 순간) */
  windup(key, imp){ if(!this.el) return; const a=this.el.querySelector(".rsAtk"), bi=this.el.querySelector(".rsBossIn"); if(!a) return; const f=Math.max(1, imp/560), dur=Math.round(BOSS_ANIM_MS*f);
    a.style.backgroundImage="url(assets/boss/"+key+".webp)"; a.style.animationDuration=dur+"ms"; a.classList.remove("on"); void a.offsetWidth; a.classList.add("on"); bi.classList.add("atk");
    clearTimeout(this._at); this._at=setTimeout(()=>{ a.classList.remove("on"); a.style.animationDuration=""; bi.classList.remove("atk"); }, dur);
    setTimeout(()=>this.shake(), Math.round(imp*0.95)); },
  guardUp(on){ if(this.me) this.me.el.classList.toggle("guardUp", !!on); },
  /* 맞는 순간 — 그림은 이미 돌고 있으니 바로 막기/아야 (그림이 없으면 예전처럼 공격 그림부터) */
  impact(key, ok, n, txt){ if(!this.el) return; const a=this.el.querySelector(".rsAtk"); this.guardUp(false);
    if(!a || !a.classList.contains("on")) return this.strike(key, ok, n, txt);
    ok ? this.block(n) : this.hurt(txt); },
  /* 아이 화면: 예고(이름 + 빨간 테두리) → 막기 문제 결과에 맞춰 공격 그림 → 맞는 순간(0.56초) 막기/아야 */
  charge(nm){ if(!this.el) return; const n=this.el.querySelector(".rsAtkName"); if(n){ n.textContent="⚠️ "+nm+"!"; n.classList.remove("on"); void n.offsetWidth; n.classList.add("on"); } },
  strike(key, ok, n, txt){ if(!this.el) return; const a=this.el.querySelector(".rsAtk"), bi=this.el.querySelector(".rsBossIn");
    if(a && key){ a.style.backgroundImage="url(assets/boss/"+key+".webp)"; a.classList.remove("on"); void a.offsetWidth; a.classList.add("on"); bi.classList.add("atk"); clearTimeout(this._at); this._at=setTimeout(()=>{ a.classList.remove("on"); bi.classList.remove("atk"); }, BOSS_ANIM_MS); }
    setTimeout(()=>{ ok ? this.block(n) : this.hurt(txt); }, 560); },   /* (v312) n = 반격 데미지 · txt = 맞았을 때 글자 (주간 보스) */
  block(n){ if(!this.me) return; const s=this.me.el; s.classList.remove("guard"); void s.offsetWidth; s.classList.add("guard"); this.num("🛡 막았다!", "blk", true); setTimeout(()=>this.attack(n==null?20:n, 0, false), 380); },
  hurt(txt){ if(!this.me) return; this.me.hurt=1; this.me.hurtT=Date.now(); this.shake(); this.num(txt||"💥 -❤️", "hurt", true); const s=this.me.el; s.classList.remove("ouch"); void s.offsetWidth; s.classList.add("ouch"); },
  shake(){ if(!this.el) return; this.el.classList.remove("shake"); void this.el.offsetWidth; this.el.classList.add("shake"); },
  state(c, st){ if(!this.el) return; this.el.classList.toggle("shield", !!c.shield); this.el.classList.toggle("rage", !!c.rage); this.el.classList.toggle("dead", c.hp<=0); this.koSet(c.hp<=0);
    this.el.classList.toggle("wait", !st.s || st.s==="wait" || st.s==="pause"); },
  /* (v533) 쓰러지면 사라지던 것 → 쓰러진 그림으로 바꿔 그 자리에 둠 (다시 살아나면 원래 그림) */
  koSet(dead){ const b=this.b, ko=dead && HyBoss.ko(b), im=this.el && this.el.querySelector(".rsBossIn img"); if(!im || !b) return; this.el.classList.toggle("ko", !!ko);
    const want = ko || HyBoss.img(b); if(im.getAttribute("src")===want) return; im.setAttribute("src", want); im.style.cssText = ko ? (b.hue ? 'filter:hue-rotate('+(b.hue|0)+'deg) saturate(1.3)' : '') : ((b.hue ? 'filter:hue-rotate('+(b.hue|0)+'deg) saturate(1.3);' : '')+(HyBoss.flip(b) ? 'scale:-1 1;' : '')); },
  /* 떠오르는 글자 · 불꽃 · 칼자국 */
  num(t, cls, atHero){ if(!t || !this.fx) return; const e=document.createElement("b"); e.className="rsNum "+cls; e.textContent=t;
    const x = atHero ? 22+Math.random()*6 : 64+Math.random()*14, y = atHero ? 46 : 22+Math.random()*16; e.style.left=x+"%"; e.style.top=y+"%"; this.fx.appendChild(e); setTimeout(()=>e.remove(), 1000); },
  burst(n, col){ if(!this.fx) return; for(let i=0;i<n;i++){ const p=document.createElement("i"); p.className="rsPt"; const a=Math.random()*Math.PI*2, r=30+Math.random()*50;
      p.style.cssText="left:"+(70+Math.random()*6)+"%;top:"+(42+Math.random()*10)+"%;--dx:"+Math.round(Math.cos(a)*r)+"px;--dy:"+Math.round(Math.sin(a)*r-20)+"px;background:"+col; this.fx.appendChild(p); setTimeout(()=>p.remove(), 700); } },
  slash(mine){ if(!this.fx) return; const s=document.createElement("i"); s.className="rsSlash"+(mine?"":" sm"); s.style.left=(64+Math.random()*8)+"%"; s.style.top=(26+Math.random()*16)+"%"; s.style.setProperty("--r", (Math.random()*60-30)+"deg"); this.fx.appendChild(s); setTimeout(()=>s.remove(), 420); },
  /* (v538) 옆모습 자리 — 땅 그림의 바닥선(그림 높이 84%, cover · 아래 85% 맞춤)에 발 · 크기는 무대에 맞춰 (TV · 패드 · 폰 · 주간 보스 · 아레나 모두 같은 규칙) */
  layout(){ const E=this.el, W=E.clientWidth, H=E.clientHeight; if(!W || !H) return; const host=this.role==="host", arena=E.id==="arStage" || E.id==="wbaStage", narrow=W<480, wide=W/H>1.9;
    const key=W+"x"+H+":"+Object.keys(this.al).length; if(this._lay && this._lay.key===key) return;
    /* (v540) 사용자: 「진짜 어색해」 → ① 하늘이 무대의 절반 → 땅 그림을 키워 바닥선을 정한 자리에 (하늘은 위로 잘림) ② 아레나는 무대를 버튼 밑까지 (버튼이 땅 위 앞쪽에 놓임)
       ③ 친구는 내 뒤 대각선 두 줄(뒤일수록 작고 높게) ④ 보스는 더 크게·가깝게 · 흰 테두리 없이 그림자로 땅에 붙임 ⑤ 땅 색에 맞춰 캐릭터 색 살짝 */
    const ctl = arena ? (($("bpCtl") && $("bpCtl").offsetHeight) || 0) : 0; document.body.classList.toggle("rsSideCtl", !!(arena && E.id==="arStage"));
    const gb = Math.round(arena && ctl ? Math.max(ctl*0.6, H*0.12) : wide ? H*0.1 : host ? H*0.12 : H*0.14);
    let ih=Math.max(H, W*941/1672, (H-gb)/0.8, gb/0.16) * Math.min(1.6, 1+Math.max(0, H/W-0.75)*0.6), iw=ih*1672/941;   /* 세로 화면일수록 더 당겨서 하늘을 줄임 */ if(iw<W){ iw=W; ih=iw*941/1672; }
    const oy=Math.min(0, Math.max(H-ih, (H-gb)-ih*0.84)), ox=(W-iw)/2, bg=E.querySelector(".rsBg");
    if(bg){ bg.style.backgroundSize=Math.round(iw)+"px "+Math.round(ih)+"px"; bg.style.backgroundPosition=Math.round(ox)+"px "+Math.round(oy)+"px"; }
    const gy=oy+ih*0.84, g=Math.max(gb*0.6, H-gy);   /* 실제 바닥선 (그림이 모자라면 조금 다름) */
    const unit=Math.round(Math.min(H*(wide?0.36:host?0.27:0.28), W*(narrow?0.29:host?0.12:0.26)));
    const bossW=Math.round(Math.min(unit*(narrow?2:host?2.8:wide?2.5:2.45), W*(narrow?0.6:0.55), H*(wide?0.9:0.7))), bossCx=Math.min(W*(narrow?0.74:0.76), W-bossW*0.42);
    const L=this._lay={key, W, H, gb:g, unit, bossW, bossCx, meCx:W*(host?0.5:narrow?0.36:0.42)}; E.style.setProperty("--gb", g+"px");
    const B=E.querySelector(".rsBoss"); if(B){ const st=B.style; st.setProperty("width", bossW+"px", "important"); st.setProperty("height", bossW+"px", "important"); st.setProperty("max-height", "none", "important"); st.setProperty("right", "auto", "important"); st.setProperty("left", Math.round(bossCx-bossW/2)+"px", "important"); st.setProperty("bottom", Math.round(g-bossW*0.05)+"px", "important"); }
    const put=(o, cx, b, hpx)=>{ const st=o.el.style; st.setProperty("height", Math.round(hpx)+"px", "important"); st.setProperty("width", Math.round(hpx*0.8)+"px", "important"); st.setProperty("left", Math.round(cx-hpx*0.4)+"px", "important"); st.setProperty("bottom", Math.round(b)+"px", "important"); o.cx=cx; o.reach=Math.max(0, (bossCx-bossW*0.34)-(cx+hpx*0.35)); };
    if(this.me) put(this.me, L.meCx, g, unit);
    /* 내 뒤 대각선: [x(키 단위, 나로부터 왼쪽), 높이(키 단위), 크기] — 뒷줄은 작고 높게 */
    const SL=[[-0.64,0.2,0.66],[-1.16,0.05,0.76],[-1.68,0.22,0.64],[-2.2,0.07,0.74]];   /* (v706) 0.4 → 0.52 간격 — 같은 줄(한 명 걸러) 이름표 사이가 넓어져 긴 이름도 안 겹침 · 남는 건 nameFix */
    const al=Object.values(this.al); al.forEach(a=>{ const i=a.slot;
      if(host){ const cols=8, r=Math.min(2, Math.floor(i/cols)), c=i-r*cols, sc=[0.82,0.7,0.6][r]; put(a, W*(0.05+c*0.072+(r===1?0.036:0)), g+r*unit*0.22, unit*sc*1.15); a.el.style.zIndex=3-r; return; }
      const S=SL[i]; const show = !!S && !(narrow && i>=2); a.el.style.display = show ? "" : "none"; if(!show) return;
      put(a, Math.max(unit*0.3, L.meCx+S[0]*unit), g+S[1]*unit, unit*S[2]); a.el.style.zIndex = S[1]>0.1 ? 1 : 2; });
    if(!host) this.nameFix(); },
  /* (v706) 크롬 둘러보기: 옆모습 무대에서 친구가 27px 간격이라 같은 줄 이름표가 서로 겹쳤음(「유이홍이무이무시완」 · 「김지후스트로베리」 — v699 의 위·아래 번갈아도 이름이 길면 겹침)
     → 놓은 뒤 앞 사람부터 이름표 자리를 고름: 원래 자리 → 반대쪽(위↔아래) → 머리 위 한 줄 더 → 두 줄 더 (무대 밖·다른 이름표와 겹치면 다음) */
  nameFix(){ const E=this.el; if(!E || !this.side || this.role==="host" || E.id==="arStage" || E.id==="wbaStage") return; const er=E.getBoundingClientRect(); if(!er.width) return;   /* 아레나·싸움 화면은 친구 이름표를 숨김 */
    const placed=[], mn=this.me && this.me.el && this.me.el.querySelector(".rsName"); if(mn) placed.push(mn.getBoundingClientRect());
    const bad=r=>r.top<er.top+1 || r.bottom>er.bottom-1 || placed.some(p=>r.left<p.right+3 && r.right>p.left-3 && r.top<p.bottom && r.bottom>p.top);
    Object.values(this.al).filter(a=>a.el.style.display!=="none").sort((x,y)=>x.slot-y.slot).forEach(a=>{ const n=a.el.querySelector(".rsName"); if(!n || !n.offsetWidth) return;
      const up0=(a.el.dataset.up0!=null) ? a.el.dataset.up0==="1" : a.el.classList.contains("rsUp"); a.el.dataset.up0=up0?"1":"0";
      const C=[[up0,0],[!up0,0],[true,1],[true,2]]; let r=null;
      for(let i=0;i<C.length;i++){ a.el.classList.toggle("rsUp", C[i][0]); n.style.marginTop = C[i][1] ? (-C[i][1]*((n.offsetHeight||16)+1))+"px" : ""; r=n.getBoundingClientRect(); if(!bad(r)) break;
        if(i===C.length-1){ a.el.classList.toggle("rsUp", up0); n.style.marginTop=""; r=n.getBoundingClientRect(); } }
      placed.push(r); }); },
  /* (v538) 옆모습 동작 — 가만히(숨쉬기) · 공격: 기 모으며 달려감(charge) → 때림(atk) → 돌아옴 · 맞음(hurt, 뒤로 밀림) */
  stepSd(o, now){ let x=0, pose="idle", bob=Math.abs(Math.sin(now/320+o.slot))*-2; const go=this.BSG, hit=this.BSH, ret=this.BSR;
    if(o.dash){ const t=(now-o.dashT)/1000;
      if(t<go){ x=Math.min(1, t/go*1.05); pose="charge"; bob=-Math.abs(Math.sin(t*18))*4; }
      else if(t<go+hit){ x=1; pose="atk"; bob=0; }
      else if(t<go+hit+ret){ x=1-(t-go-hit)/ret; pose="idle"; }
      else o.dash=0; }
    if(o.hurt){ const t=(now-o.hurtT)/1000; if(t<0.8){ pose="hurt"; x=-0.18*(t<0.3 ? t/0.3 : Math.max(0, 1-(t-0.3)/0.5)); bob=0; } else o.hurt=0; }
    if(o.pose!==pose){ o.pose=pose; o.spr.src="assets/chars/side/"+o.k+"_"+pose+".webp"; }
    const r = x<0 ? (this._lay ? this._lay.unit : 100) : (o.reach||0);
    o.el.style.transform="translate("+Math.round(x*r)+"px, "+bob.toFixed(1)+"px)"; },
  /* (v335) 새 공격 그림 — 가만히: 공격 줄 첫 칸 + 숨쉬기 · 공격: 달려가며 준비(1) → 휘두르기(2~5) → 돌아오기 · 맞음: 쓰러짐 줄 앞 3칸 비틀 */
  BSG:0.34, BSH:0.42, BSR:0.36,   // (v335) 걸어가기 · 때리기 · 뒷걸음질 (초) — 걷기 = 시트 5번째 줄
  stepBs(o, now, W){ let x=0, row=o.atk|0, fr=0, hop=0; const go=this.BSG, hit=this.BSH, ret=this.BSR;
    if(o.dash){ const t=(now-o.dashT)/1000;
      if(t<go){ const p=t/go; x=p<0.85 ? p/0.85*0.92 : 0.92+(p-0.85)/0.15*0.08; row=4; fr=Math.floor(t*20)%6; hop=Math.abs(Math.sin(t*20*Math.PI/3))*3; }   // 보스 앞까지 뛰어감 (걷기 그림 빠르게)
      else if(t<go+hit){ x=1; fr=1+Math.min(4, Math.floor((t-go)/hit*5)); }                                                  // 때리기 (준비 → 휘두름)
      else if(t<go+hit+ret){ const p=(t-go-hit)/ret, q=t-go-hit; x=1-p; row=4; fr=(6-Math.floor(q*16)%6)%6; }              // 뒷걸음질로 돌아오기
      else o.dash=0; }
    if(o.hurt){ const t=(now-o.hurtT)/1000; if(t<0.9){ row=3; fr=[0,1,2,2,1,0][Math.min(5, Math.floor(t/0.15))]; x=-0.12*(t<0.45 ? Math.sin(t/0.45*Math.PI/2) : Math.max(0, 1-(t-0.45)/0.45)); } else o.hurt=0; }
    if(o.f!==fr || o.row!==row){ o.f=fr; o.row=row; o.spr.style.backgroundPosition=(fr*20)+"% "+(row*25)+"%"; }
    const reach=(o.mine ? 0.29 : 0.36)*W, bob = o.dash||o.hurt ? -hop : Math.abs(Math.sin(now/300+o.slot))*-2.5;
    o.el.style.transform="translate("+Math.round(x*reach)+"px, "+bob.toFixed(1)+"px)";
    if(!o.mine && o.bx!=null){ o.el.style.left=o.bx+"%"; o.el.style.bottom=o.by+"%"; } },
  /* 한 장면 — 달리기 그림 프레임 · 달려가기/돌아오기(뒷걸음질) · 밀려나기 */
  step(){ if(!this.el || !document.body.contains(this.el)){ this.stop(); return; } const now=Date.now(), dt=Math.min(0.1, (now-(this._lt||now))/1000); this._lt=now;   // (v308) 120Hz 아이패드에서도 같은 빠르기
    const list=(this.me?[this.me]:[]).concat(Object.values(this.al)), W=this.el.clientWidth||360;
    if(this.side) this.layout();
    list.forEach(o=>{ if(o.sd){ this.stepSd(o, now); return; } if(o.bs){ this.stepBs(o, now, W); return; } let x=0, y=0, row=1, back=false, rate=6;
      if(o.dash){ const t=(now-o.dashT)/1000, go=0.14, ret=0.3;
        if(t<go){ x=(t/go); rate=16; } else if(t<go+0.08){ x=1; rate=16; } else if(t<go+0.08+ret){ x=1-(t-go-0.08)/ret; back=true; rate=12; } else { o.dash=0; } }
      if(o.hurt){ const t=(now-o.hurtT)/1000; if(t<0.5){ x=-0.35*Math.sin(Math.min(1,t/0.25)*Math.PI/2)*(t<0.25?1:1-(t-0.25)/0.25); back=true; rate=12; } else o.hurt=0; }
      o.ph += rate*dt; const f=Math.floor(o.ph)%6, fr = back ? (6-f)%6 : f;   // 뒤로 = 뒷걸음질 (프레임 거꾸로, 몸은 그대로)
      if(o.f!==fr || o.row!==row){ o.f=fr; o.row=row; o.spr.style.backgroundPosition=(fr*20)+"% "+(row*50)+"%"; }
      const reach = (o.mine ? 0.34 : 0.40)*W;   // 보스까지 달려가는 거리
      o.el.style.transform="translate("+Math.round(x*reach)+"px, "+(Math.abs(Math.sin(now/180+o.slot))*-3).toFixed(1)+"px)";
      if(!o.mine && o.bx!=null){ o.el.style.left=o.bx+"%"; o.el.style.bottom=o.by+"%"; } }); }
};
/* (v310) 🏆 수업 레이드 시상식 — 끝나면 선생님 TV 가 상을 정해서 /st/aw 에 적고, 아이 기기는 그걸 보고 칭호 + 💎10 (한 아이 상은 2개까지) */
const RAID_AW = {
  mvp:  {e:"🗡️", n:"최강 공격수", d:"데미지 1등",              u:"⚔️",  title:"t-r-mvp"},
  last: {e:"⚡",  n:"마지막 일격", d:"보스를 쓰러뜨렸어요",     u:"",    title:"t-r-last"},
  guard:{e:"🛡️", n:"철벽 수비",   d:"보스 공격을 가장 많이 막음", u:"🛡",  title:"t-r-guard"},
  brk:  {e:"💥", n:"방패 파괴자", d:"방패 단어를 가장 많이 깸",  u:"💥",  title:"t-r-break"},
  sharp:{e:"🎯", n:"정확왕",      d:"가장 정확하게 (10문제 이상)", u:"%", title:"t-r-sharp"},
  hard: {e:"🔥", n:"끈기왕",      d:"가장 많이 맞혔어요",        u:"문제", title:"t-r-hard"}   /* (v322) 푼 수 → 맞힌 수 (아무거나 빨리 눌러도 받던 것) */
};
/* ══ (v657) 🏃 교실 배틀 = 달리기 경주 — 사용자: 「애들이 뛰는 느낌이 아니라서 아쉬워」 → 시안 「오 이거 좋다 · 8명까지면 충분」
   점수 배틀(깃발·달리기 레이스 아님)의 달리는 중 화면만 바꿈 (대기·끝 화면 · 점수 규칙 · 시간제는 그대로):
   📺 TV = 화면 가득 초원 트랙 (배경이 흘러감) · 아이마다 한 줄 · 점수만큼 앞으로 · 맞히면 슝(속도선·흙먼지·+점수) · 틀리면 💦 비틀 · 추월 소식
   📱 패드 = 문제 위에 내 캐릭터가 달리는 띠 (바로 앞·뒤 친구가 같이 보임 · 점수 차만큼 가깝게)
   그림은 있던 것만: 걷기 그림(오른쪽 줄) · 레이드 초원 배경 (좌우 뒤집어 이어 붙여 끝없이). Raid.reg 가 다시 그려도 안 끊기게 #scRaid 에 따로 붙임 */
const BtRace = { tv:null, kd:null, L:{}, pv:{}, rk:{}, fd:[], cap:0,
  bg(){ return '<div class="brSky"><div class="brScr"><i></i><i class="f"></i><i></i><i class="f"></i></div></div>'; },
  chr(c){ return Battle.chr(c, "", true) || Battle.chr("hero", "", true) || '<i class="btChr"></i>'; },
  want(){ const B=Battle, S=$("scRaid"); if(!B.role || !S || !S.classList.contains("on") || !S.classList.contains("btOn")) return ""; let c, st; try{ c=B.cfg(); st=B.st(); }catch(e){ return ""; }
    if(B.isRun() || c.mode==="flag" || B.ended) return ""; if(st.s!=="run" && st.s!=="count") return ""; return B.role==="host" ? "tv" : B.role==="kid" ? "kid" : ""; },
  sync(){ let w=""; try{ w=this.want(); }catch(e){} const S=$("scRaid"); if(!S) return;
    if(w!=="tv" && this.tv){ this.tv.remove(); this.tv=null; S.classList.remove("brOn"); }
    if(w!=="kid" && this.kd){ this.kd.remove(); this.kd=null; S.classList.remove("brKid"); }
    try{ if(w==="tv") this.syncTv(S); else if(w==="kid") this.syncKid(S); }catch(e){ console.error(e); }
    try{ const el=this.tv||this.kd; if(el){ const sp=!!Battle.dbl(); if(el._sp!==sp){ el._sp=sp; el.classList.toggle("spurt", sp); const sc=el.querySelector(".brScr"), an=sc && sc.getAnimations ? sc.getAnimations()[0] : null; if(an) an.playbackRate=sp ? 2.3 : 1; } } }catch(e){} },   /* 🔥 마지막 30초 = 막판 스퍼트: 땅이 2배 넘게 빨리 흐르고 노을빛 (끊김 없이 빠르기만 바꿈) */
  off(){ const S=$("scRaid"); if(this.tv){ this.tv.remove(); this.tv=null; } if(this.kd){ this.kd.remove(); this.kd=null; } if(S) S.classList.remove("brOn","brKid"); },
  fx(el, cls, ms){ if(!el) return; el.classList.remove("boost","oops"); void el.offsetWidth; el.classList.add(cls); clearTimeout(el._t); el._t=setTimeout(()=>el.classList.remove(cls), ms); },
  syncTv(S){ const B=Battle, P=B.T().p||{}, E=x=>B.esc(x), now=Date.now();
    if(!this.tv){ const d=document.createElement("div"); d.id="btRace"; d.className="go"; d.innerHTML=this.bg()+'<div class="brTrk" id="brTrk"><i class="brStart"></i></div><div class="brFeed" id="brFeed"></div>'; S.insertBefore(d, S.firstChild); this.tv=d; S.classList.add("brOn"); this.L={}; this.pv={}; this.rk={}; this.fd=[]; this.cap=0; this._fk=""; }
    { const st=B.st(); this.tv.classList.toggle("hold", st.s==="count" && B.now()<(st.t0||0)); }   /* 3·2·1 동안은 땅이 멈춰 있고, 출발하면 출발선이 땅과 같이 뒤로 흘러가 사라짐 (사용자: 「시작한 그 줄은 계속 움직이네」— 땅은 흐르는데 줄만 화면에 붙어 있었음) */
    const T=$("brTrk"), ids=Object.keys(P).filter(k=>P[k] && P[k].n).sort(), n=ids.length, R=B.rankOf(P).filter(k=>P[k] && P[k].n), top=Math.max(0, ...ids.map(k=>P[k].sc|0));
    this.cap=Math.max(this.cap, 120, Math.ceil(top*1.15/40)*40);
    const H=T.clientHeight||300, lh=Math.min(H/Math.max(1,n), H/3), sz=Math.round(Math.max(Math.min(132, H*0.36), Math.min(230, lh*2.4)));
    Object.keys(this.L).forEach(k=>{ if(ids.indexOf(k)<0){ this.L[k].remove(); delete this.L[k]; delete this.pv[k]; delete this.rk[k]; } });
    ids.forEach((k,i)=>{ const p=P[k], sc=p.sc|0, r=R.indexOf(k)+1; let el=this.L[k];
      if(!el){ el=document.createElement("div"); el.className="brR"; el.innerHTML='<i class="brSpd"></i><i class="brDust"></i><i class="brShd"></i>'+this.chr(p.c)+'<b class="brTag"><em></em><span></span><u></u></b><span class="brPop"></span>'; el._c=p.c; T.appendChild(el); this.L[k]=el; }
      if(el._c!==p.c){ el._c=p.c; const o=el.querySelector(".btChr"); if(o) o.outerHTML=this.chr(p.c); }
      el.style.width=el.style.height=sz+"px"; el.style.top=Math.round((i+1)*lh-sz+ (H-lh*n))+"px"; el.style.zIndex=String(10+i); el.style.left=(15+Math.min(1, sc/this.cap)*72).toFixed(2)+"%";
      const tg=el.querySelector(".brTag"); tg.className="brTag r"+Math.min(4, r); tg.children[0].textContent=r; tg.children[1].textContent=p.n; tg.children[2].textContent=sc;
      const o=this.pv[k]; if(o){ if(sc>o.sc){ const d=sc-o.sc, sk=p.sk|0; el.querySelector(".brPop").textContent="+"+d+(sk>=3 ? " 🔥"+sk : d>=30 ? " ⚡" : ""); this.fx(el, "boost", 1100); if(sk>=3 && sk%3===0) this.fd.unshift({h:'<b>'+E(p.n)+'</b> 🔥 '+sk+'연속!', at:now}); }
        else if((p.ng|0)>o.ng) this.fx(el, "oops", 900);
        const r0=this.rk[k]; if(r0 && r<r0 && r<=3 && sc>o.sc && n>1 && now-(el._ov||0)>4000){ el._ov=now; this.fd.unshift({h:'<b>'+E(p.n)+'</b> 추월! '+r0+'등 → '+r+'등', at:now, big:r===1}); } }   /* 3등 안으로 들어올 때만 (처음엔 다들 0점이라 소식이 쏟아짐) */
      this.pv[k]={sc, ng:p.ng|0}; this.rk[k]=r; });
    this.fd=this.fd.filter(x=>now-x.at<6000).slice(0,3); const fk=this.fd.map(x=>x.at+x.h).join("|"); if(fk!==this._fk){ this._fk=fk; $("brFeed").innerHTML=this.fd.map(x=>'<span'+(x.big?' class="big"':'')+'>'+x.h+'</span>').join(''); } },
  syncKid(S){ const B=Battle, me=B.me, P=B.T().p||{}, E=x=>B.esc(x);
    if(!this.kd){ const d=document.createElement("div"); d.id="btStrip"; d.className="go"; let mc=""; try{ mc=(P[me]||{}).c || G.char; }catch(e){}
      d.innerHTML=this.bg()+'<b class="bsRk" id="bsRk"></b><b class="bsGap" id="bsGap"></b><div class="brR gh" id="bsA"></div><div class="brR gh" id="bsB"></div><div class="brR me" id="bsM"><i class="brSpd"></i><i class="brDust"></i><i class="brShd"></i>'+this.chr(mc)+'<b class="brTag r1"><span>나</span></b><span class="brPop" id="bsPop"></span></div>';
      S.insertBefore(d, S.firstChild); this.kd=d; S.classList.add("brKid"); this._kk=""; }
    const Q=Object.assign({}, P); Q[me]=Object.assign({n:(B.pick||{}).n}, Q[me]||{}, {sc:Math.max(((Q[me]||{}).sc|0), B.sc|0)});
    const R=B.rankOf(Q).filter(k=>Q[k] && Q[k].n), i=R.indexOf(me), up=R[i-1], dn=R[i+1], my=Q[me].sc|0, gu=up ? (Q[up].sc|0)-my : 0, gd=dn ? my-(Q[dn].sc|0) : 0;
    $("bsRk").textContent=(i+1)+"등"; $("bsRk").className="bsRk r"+Math.min(4, i+1);
    $("bsGap").innerHTML = up ? (gu>0 ? '🔥 '+i+'등 <b>'+E(Q[up].n)+'</b>까지 '+gu+'점!' : '⚡ <b>'+E(Q[up].n)+'</b>와 같은 점수 — 하나만 더!') : R.length>1 ? '👑 1등으로 달리는 중!' : '';
    const key=[up, up && Q[up].c, dn, dn && Q[dn].c].join("|");
    if(key!==this._kk){ this._kk=key; const g=(k)=> k ? '<i class="brShd"></i>'+this.chr(Q[k].c)+'<b class="brTag"><span>'+E(Q[k].n)+'</span></b>' : ''; $("bsA").innerHTML=g(up); $("bsB").innerHTML=g(dn); }
    $("bsA").style.left=(60+Math.min(1, gu/120)*26)+"%"; $("bsB").style.left=(24-Math.min(1, gd/120)*18)+"%"; },
  /* 패드: 내가 답했을 때 */
  kidFx(ok, gain, sk){ const m=$("bsM"); if(!m) return; if(ok){ $("bsPop").textContent="+"+(gain|0)+(sk>=3 ? " 🔥"+sk+"연속" : ""); this.fx(m, "boost", 1100); } else this.fx(m, "oops", 900); }
};
/* ══ (v656) 🏫 수업 게임 공통 — 사용자: 「방탈출·레이드·배틀 다 조금씩 빠져 있다」 → 한 판이 끝나도 남는 것:
   ① 아이 기기: 틀린 단어 → Study.clsMiss (내일 Daily 30 복습) · 점수 줄의 「틀린 단어」 칸 (선생님 📕 반이 많이 틀린 단어에 합쳐짐)
   ② TV: 끝나면 아래에 한 줄 — 📕 많이 틀린 단어 · 반 정답률 · 지난번 대비
   ③ 기록: /hy/roster/clog (선생님 기기만 씀 · 최근 40판) → 선생님 방 기록 탭 「🎮 수업 게임 기록」
   새 Firebase 길 없이 — 아이 기기는 자기 줄(/raids·/battle/<방>/p/<나>)의 mw 에 틀린 단어를 적음 */
var Cls = { cur:null,
  /* (v668) 교실 게임(레이드·배틀·레이스)에서 나갈 때 — 아이는 Daily 30 으로 · **선생님(방을 연 기기)은 관리 화면으로**
     사용자: 「내가 어드민인데 게임이 끝나고 종료하면 '누구예요?' 하면서 데일리 30 으로 넘어가 — 어드민 룸으로 다시 넘어가야 하는 거 아니야?」 */
  back(host){ if(host){ show("scStart"); try{ if(Admin.isOn()) Admin.open(); }catch(e){} return; } try{ StudyUI.open(); }catch(e){ show("scStart"); } }, NM:{raid:"👹 레이드", battle:"⚔️ 배틀", board:"🎲 보드게임"},
  ans(en, ok){ en=String(en||"").trim(); if(!en) return; const now=Date.now(); let c=this.cur; if(!c || now-c.at>20*60000) c=this.cur={ok:0, ng:0, w:{}, at:now}; c.at=now;
    if(ok){ c.ok++; return; } c.ng++; c.w[en]=(c.w[en]|0)+1; try{ Study.clsMiss(en); }catch(e){} },
  mw(){ const c=this.cur; return c ? Object.keys(c.w).slice(-14).join(",").slice(0,180) : ""; },
  take(){ const c=this.cur; this.cur=null; if(!c) return {ok:0, ng:0, miss:"", n:0}; const W=Object.keys(c.w); return {ok:c.ok, ng:c.ng, miss:W.slice(0,25).join(", "), n:W.length}; },
  bye(n){ if(n>0) try{ hyToast("📌 틀린 단어 "+n+"개는 내일 Daily 30 복습에 나와요", 4200, true); }catch(e){} },
  tally(P){ const W={}; Object.keys(P||{}).forEach(id=>{ String((P[id]||{}).mw||"").split(",").forEach(en=>{ en=en.trim(); if(en) W[en]=(W[en]|0)+1; }); }); return W; },
  logs(){ let L={}; try{ L=Object.assign({}, (HyBoss.R||{}).clog||{}); }catch(e){} try{ Object.assign(L, JSON.parse(localStorage.getItem("hyeng_cls_log"))||{}); }catch(e){} return Object.keys(L).map(k=>Object.assign({id:k}, L[k])).filter(x=>x && x.m && x.at).sort((a,b)=>b.at-a.at); },
  save(rec){ const id="c"+rec.at.toString(36); try{ const L=JSON.parse(localStorage.getItem("hyeng_cls_log"))||{}; L[id]=rec; const K=Object.keys(L).sort((a,b)=>L[b].at-L[a].at); K.slice(40).forEach(k=>delete L[k]); localStorage.setItem("hyeng_cls_log", JSON.stringify(L)); }catch(e){}
    try{ if(Kid.teacher()){ FB.set("/hy/roster/clog/"+id, rec); const R=(HyBoss.R||{}).clog||{}, K=Object.keys(R).sort((a,b)=>(R[b].at||0)-(R[a].at||0)); K.slice(39).forEach(k=>FB.set("/hy/roster/clog/"+k, null)); } }catch(e){} },
  /* TV — o:{P(아이 줄), fOk, fNg} 또는 {W, ok, ng, n} · x = 덧붙일 말 (탈출 성공 ⭐⭐ 등) */
  bar(mode, room, o, x){ o=o||{}; let W=o.W, ok=o.ok|0, ng=o.ng|0, n=o.n|0; if(o.P){ W=this.tally(o.P); const K=Object.keys(o.P).filter(k=>o.P[k] && o.P[k].n); n=K.length; K.forEach(k=>{ ok+=o.P[k][o.fOk||"ok"]|0; ng+=o.P[k][o.fNg||"ng"]|0; }); }
    W=W||{}; const top=Object.keys(W).sort((a,b)=>W[b]-W[a]).slice(0,5).map(en=>[en, W[en]]), acc=ok+ng>0 ? Math.round(ok/(ok+ng)*100) : -1, key=mode+":"+room+":"+(o.t0||"");
    if(this._key===key && $("clsBar")) return; this._key=key; const prev=this.logs().find(l=>l.m===mode && l.acc>=0 && (!o.team || !l.tm || l.tm===o.team));
    const rec={m:mode, at:Date.now(), n, ok, ng, acc, w:top, x:String(x||"").slice(0,40)}; if(o.team) rec.tm=String(o.team).slice(0,12); if(n>0 || ok+ng>0 || x) this.save(rec);
    const E=s=>Raid.esc(s), ko=en=>{ try{ const w=Study.word(en); return w ? String(w.ko||"").split(/[,(]/)[0].trim().slice(0,8) : ""; }catch(e){ return ""; } }, d=acc>=0 && prev ? acc-prev.acc : null;
    this.hide(); const el=document.createElement("div"); el.id="clsBar"; if(mode!=="board") el.className="side";
    el.innerHTML=(o.noW ? '<div class="clsW"><b>📊 오늘 기록</b><span class="no">'+E(x||"")+'</span></div>' : '<div class="clsW"><b>📕 오늘 많이 틀린 단어</b>'+(top.length ? top.map(t=>'<span>'+E(dispEn(t[0]))+'<small>'+E(ko(t[0]))+'</small>'+(t[1]>1?'<i>×'+t[1]+'</i>':'')+'</span>').join('') : '<span class="no">'+(ok+ng>0 ? '없어요 — 다 맞혔어요! 🎉' : '기록이 없어요')+'</span>')+'</div>')
      +(acc>=0 ? '<div class="clsA"><b>'+(o.noW?'퍼즐 ':'반 ')+'정답률 '+acc+'%</b>'+(d!=null ? '<small class="'+(d>0?'up':d<0?'dn':'')+'">지난번 '+prev.acc+'% '+(d>0?'▲'+d:d<0?'▼'+(-d):'– 같아요')+'</small>' : '<small>첫 기록이에요</small>')+'</div>' : '')
      +(top.length ? '<small class="clsT">틀린 단어는 내일 아이들 Daily 30 복습에 나와요</small>' : '')+'<button aria-label="닫기">✕</button>';
    el.querySelector("button").onclick=()=>this.hide(); document.body.appendChild(el); },
  hide(){ const e=$("clsBar"); if(e) e.remove(); },
  /* 대기 화면 한 줄 — 지난번 기록 (오늘 넘어 볼 목표) */
  last(mode){ try{ const l=this.logs().find(x=>x.m===mode); if(!l) return ""; const d=new Date(l.at), E=s=>Raid.esc(s);
      return '<p class="clsLast">📊 지난번 ('+(d.getMonth()+1)+'/'+d.getDate()+')'+(l.acc>=0 ? ' 반 정답률 <b>'+l.acc+'%</b>' : '')+(l.x ? ' · '+E(l.x) : '')+((l.w||[]).length ? ' · 많이 틀린 단어 <b>'+l.w.slice(0,3).map(t=>E(dispEn(t[0]))).join(', ')+'</b>' : '')+' — 오늘은 넘어 봐요!</p>'; }catch(e){ return ""; } },
  /* 선생님 방 기록 탭 */
  adminCard(){ const L=this.logs().slice(0,12); if(!L.length) return ""; const E=s=>Raid.esc(s), W="일월화수목금토";
    return '<div class="clsLog">'+L.map(l=>{ const d=new Date(l.at); return '<div><b>'+(d.getMonth()+1)+'/'+d.getDate()+' ('+W[d.getDay()]+')</b><span>'+(this.NM[l.m]||E(l.m))+'</span><i>'+(l.n?l.n+'명':'')+(l.acc>=0?' · '+l.acc+'%':'')+(l.x?' · '+E(l.x):'')+'</i><small>'+((l.w||[]).length ? '📕 '+l.w.map(t=>E(dispEn(t[0]))+(t[1]>1?'×'+t[1]:'')).join(' · ') : '')+'</small></div>'; }).join('')+'</div>'; }
};
/* ═════════ (v738) 📺 수업 게임 대기 화면 v4 (사용자: 「애들한테 화면 띄울 때 관리자 창이 보이면 이상」 → 「시안처럼 해 봐」)
   아이들 TV 에 보이는 것 = 게임 그림 · 📚 오늘 단어 · 놀이 이름 · 규칙 한 줄 · 방 번호 크게 · 들어온 친구 얼굴 · ▶ 시작
   선생님 단추(끝내기 · 멈춤 · 분노 · 닫기)는 구석 🔒 를 1초 꾹 → 선생님 메뉴 (톡 = 「1초 꾹」 안내만) */
var Lob4 = {
  PI:["hero","explorer","archer","mage","knight","scholar","ghost","cat","wolf"],
  esc(t){ return String(t==null?"":t).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); },
  face(p, cls){ p=p||{}; const i=this.PI.indexOf(p.c); return '<span class="lb4K'+(cls?' '+cls:'')+'"><i'+(i>=0?' style="background-position:'+(i*12.5)+'% 0"':' class="em"')+'>'+(i>=0?'':this.esc(p.e||'🙂'))+'</i><b>'+this.esc(String(p.n||'').slice(0,8))+'</b></span>'; },
  /* 🔒 = 화면 맨 위 판(#scRaid) 에 하나만 붙여 둠 — 1초마다 다시 그리는 칸(rdA) 안에 두면 꾹 누르는 사이에 단추가 바뀌어 메뉴가 엉뚱한 곳에 열렸음 */
  lock(kind){ const S=document.getElementById("scRaid"); if(!S) return; let b=S.querySelector(":scope > .lb4Lock"); if(!b){ b=document.createElement("button"); b.className="lb4Lock"; b.setAttribute("aria-label","선생님 메뉴 (1초 꾹)"); b.textContent="🔒"; S.appendChild(b); } b.dataset.lk=kind; },
  unlock(){ document.querySelectorAll("#scRaid > .lb4Lock").forEach(b=>b.remove()); this.close(); },
  top(left, right, kind){ return (kind==="bd" ? '<button class="lb4Lock" data-lk="bd" aria-label="선생님 메뉴 (1초 꾹)">🔒</button>' : '')+'<div class="lb4Top"><img class="lb4Lg" src="assets/ui/logo.webp" alt="HY ENG"><span class="lb4C">'+left+'</span>'+(right?'<span class="lb4C r">'+right+'</span>':'')+'</div>'; },
  head(title, rule){ return '<div class="lb4H"><h1>'+title+'</h1><p>'+rule+'</p></div>'; },
  code(room){ const r=this.esc(room); return '<div class="lb4Code"><b>'+r+'</b><span>패드 첫 화면 🎮 <b>수업 게임</b><br>→ 방 번호 <b>'+r+'</b></span></div>'; },
  /* 「G5-6 · 6단원」 — 처음 칸부터 끝 칸까지 다 고르면 단원으로 (관리 화면 맨 위 한 줄과 같은 말) */
  rng(set, a, b){ try{ const L=Study.lessons(set)||[]; if(!L.length) return ""; const no=i=>String(L[i] ? Study.stageNo(set, L[i].n) : ""), u=i=>(no(i).match(/^(\d+)-/)||[])[1];
      a=Math.max(0, Math.min(L.length-1, a|0)); b=Math.max(a, Math.min(L.length-1, b|0)); const ua=u(a), ub=u(b), whole = ua && ub && (a===0 || u(a-1)!==ua) && (b===L.length-1 || u(b+1)!==ub);
      return Study.tag(set)+" · "+(whole ? (ua===ub ? ua+"단원" : ua+"~"+ub+"단원") : "Stage "+no(a)+(b>a?" ~ "+no(b):"")); }catch(e){ return ""; } },
  josa(w, a, b){ const c=String(w||"").trim().slice(-1).charCodeAt(0); return (c>=0xAC00 && c<=0xD7A3 && (c-0xAC00)%28) ? a : b; },
  /* 🔒 메뉴 — 지금 상태에 맞는 단추만 (단추는 원래 쓰던 data-* 그대로 → 원래 처리 길로) */
  items(kind){ const L=[];
    if(kind==="bt"){ const s=Battle.st().s, c=Battle.cfg(), team=(c.mode==="flag" || Battle.isRun()) && Battle.auto();
      if(s==="wait"){ L.push(['▶ 시작 (3·2·1)','data-bth="start"','gold']); if(team) L.push(['🔀 팀 다시 섞기','data-bth="shuffle"']); }
      else if(s==="end") L.push(['🔁 같은 설정으로 한 판 더','data-bth="again"','gold']);
      else L.push(['🏁 지금 끝내기 → 1·2·3등','data-bth="end"','gold']);
      L.push(['🏠 방 닫고 관리로','data-bt="leave"']); }
    else if(kind==="rd"){ const s=Raid.st().s||"wait", st=Raid.st();
      if(s==="wait") L.push(['▶ 레이드 시작','data-rdh="start"','gold']);
      else if(s!=="end"){ L.push([s==="pause"?'▶ 다시 하기':'⏸ 잠깐 멈춤','data-rdh="pause"']); L.push([st.rage?'😌 분노 끄기':'⚡ 분노 시작','data-rdh="rage"']); L.push(['➕ 3분 더','data-rdh="plus"']); L.push(['🏁 지금 끝내기 → 시상식','data-rdh="end"','gold']); }
      L.push(['🏠 '+(s==="end"?'닫고':'방 닫고')+' 관리로','data-rd="leave"']); }
    else if(kind==="bd"){ L.push(['▶ 시작','data-lb="go"','gold']); L.push(['🏠 수업판 닫고 관리로','data-lb="x"']); }
    return L; },
  open(btn){ const kind=btn.dataset.lk, host=(kind==="bd" ? document.getElementById("board") : document.getElementById("scRaid")) || document.body; this.close(); const L=this.items(kind);
    const m=document.createElement("div"); m.className="lb4Menu"; m.id="lb4Menu";
    m.innerHTML='<div class="lb4MBg" data-lbx="1"></div><div class="lb4MIn" role="dialog" aria-label="선생님 메뉴"><h4>👩‍🏫 선생님만 <small>아이들 패드엔 안 보여요</small></h4>'+L.map(x=>'<button class="lb4MB'+(x[2]?' '+x[2]:'')+'" '+x[1]+'>'+x[0]+'</button>').join('')+'<button class="lb4MB soft" data-lbx="1">닫기</button><p>5초 동안 안 누르면 저절로 닫혀요</p></div>';
    host.appendChild(m); try{ SFX.click(); }catch(e){}
    m.addEventListener("click", e=>{ const b=e.target.closest && e.target.closest("button, [data-lbx]"); if(!b) return; if(b.dataset.lbx){ this.close(); return; } setTimeout(()=>this.close(), 0); });
    clearTimeout(this._t); this._t=setTimeout(()=>this.close(), 5000); m.addEventListener("pointerdown", ()=>{ clearTimeout(this._t); this._t=setTimeout(()=>this.close(), 8000); }); },
  close(){ clearTimeout(this._t); const m=document.getElementById("lb4Menu"); if(m) m.remove(); },
  hint(btn){ const h=document.createElement("span"); h.className="lb4Hint"; h.textContent="선생님: 🔒 를 1초 꾹"; btn.after(h); setTimeout(()=>h.remove(), 1800); }
};
(()=>{ let tm=0, b=null, fired=false;
  addEventListener("pointerdown", e=>{ const t=e.target.closest && e.target.closest(".lb4Lock"); if(!t) return; b=t; fired=false; t.classList.add("hold");
    tm=setTimeout(()=>{ tm=0; fired=true; t.classList.remove("hold"); Lob4.open(t); }, 800); });
  const up=()=>{ if(tm){ clearTimeout(tm); tm=0; } if(b) b.classList.remove("hold"); };
  addEventListener("pointerup", up); addEventListener("pointercancel", up);
  addEventListener("click", e=>{ const t=e.target.closest && e.target.closest(".lb4Lock"); if(!t) return; e.stopPropagation(); if(!fired) Lob4.hint(t); fired=false; }, true);
  addEventListener("contextmenu", e=>{ if(e.target.closest && e.target.closest(".lb4Lock")) e.preventDefault(); }); })();
var Raid = {
  MIN:2000, HP_PER:900,   /* (v312) 250 → 900 (반 전체가 1~2분 만에 잡던 것 — 12분 수업에 맞게). 선생님이 방 만들 때 쉬움 600 · 보통 900 · 어려움 1300 */ DUR:12*60000, ATK_MS:17000, RAGE_ATK:10000, FAST:800,
  role:null, room:null, me:null, name:"", book:"g34", t:null, q:null, qAt:0, combo:0, hearts:3, restTo:0, atk:null, nextAtk:0, again:[], fx:[], dmg:0, blk:0, shk:0, hits:0, miss:0, ended:false,
  now(){ return Date.now()+(this.off|0); },   // (v305) 서버 시계 기준
  st(){ return (RaidNet.get().st)||{}; },
  esc(t){ return String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); },
  dev(){ let d=""; try{ d=localStorage.getItem("hyeng_dev")||""; }catch(e){} if(!d){ d="r"+Math.random().toString(36).slice(2,10); try{ localStorage.setItem("hyeng_dev", d); }catch(e){} } return d.replace(/[^a-z0-9]/gi,"").slice(0,20); },
  /* ── 체력 계산 — 모두가 같은 값을 본다 (각자 자기 데미지만 씀) ── */
  boss(){ return null; },   // (v305) 수업 레이드 = ⚔️ 실시간 보스 — 🏠 주간 보스와 체력을 나누지 않음 (아래 B 부분은 안 씀)
  rb(){ const cfg=RaidNet.get().cfg||{}; return BOSS_LINE[cfg.bi|0] || BOSS_LINE[0]; },
  /* (v306) 보스가 공격하는 그림 (공격 3개 중 하나) — 끝나면 다시 가만히 */
  boom(){ const b=this.rb(), i=Math.floor(Math.random()*3); this.anim={k:b.img+"-"+"abc"[i], nm:(b.atk||[])[i]||"공격", t0:Date.now()}; try{ if(this.role==="kid") RaidStage.charge(this.anim.nm); else RaidStage.bossAtk(this.anim.k, this.anim.nm); }catch(e){}
    clearTimeout(this._animT); this._animT=setTimeout(()=>{ try{ this.role==="host" ? this.drawHost() : this.drawKid(); }catch(e){} }, BOSS_ANIM_MS+260); },
  calc(t, extra){ const T=RaidNet.get(), st=T.st||{}, P=T.p||{}, SW=((T.sh||{}).w)||[], SB=((T.sh||{}).b)||{}, shOn = SW.length>0 && SW.some(w=>!SB[w]), B=this.boss();   // (v322) extra = 내가 방금 더했는데 아직 서버에서 안 돌아온 데미지 (쓰러뜨림 확인용)
    if(B){ /* (v303) 학원 보스 — 집 공부까지 합친 체력. 반 대항전이면 내 반 보스 (선생님 화면은 모든 반 합) */
      const tt = t || (this.role==="kid" ? this.team : null); let max=0, sum=0, hp=0, dead=null;
      if(tt){ const s=HyBoss.state(tt)||{max:1,sum:0,hp:1}; max=s.max; sum=s.sum; hp=s.hp; dead=s.dead; }
      else { const ks=Object.keys(B.max||{all:1}); ks.forEach(k=>{ const s=HyBoss.state(k); max+=s.max; sum+=Math.min(s.sum,s.max); hp+=s.hp; }); dead = ks.every(k=>(B.dead||{})[k]) ? {by:""} : null; }
      const pct=hp/Math.max(1,max), shield = shOn && pct<=0.5 && st.s==="run", rage = !!st.rage || (pct<=0.2 && pct>0);
      return {max, sum, hp, pct, shield, rage, SW, SB, P, dead, B}; }
    const max=Math.max(1, st.max||1000), sum=Object.keys(P).reduce((a,k)=>a+(P[k].d|0),0)+(extra|0), half=Math.floor(max*0.5);
    const eff = shOn ? Math.min(sum, half) : sum, hp=Math.max(0, max-eff), pct=hp/max;
    const shield = shOn && sum>=half, rage = !!st.rage || (pct<=0.2 && pct>0);
    return {max, sum, hp, pct, shield, rage, SW, SB, P}; },
  left(){ const st=this.st(); if(!st.t0) return st.dur||this.DUR; const run=(st.s==="pause" ? st.pa : this.now()) - st.t0 - (st.pt|0); return Math.max(0, (st.dur||this.DUR)+(st.ex|0)-run); },
  mmss(ms){ const s=Math.ceil(ms/1000); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); },
  /* (v310) 상 정하기 — P(참가자)와 st.kill 로. 같은 값이면 이름 순. 한 아이 2개까지 (여러 아이가 받게) */
  awards(P, st){ P=P||{}; const ids=Object.keys(P).sort((a,b)=>String(P[a].n).localeCompare(String(P[b].n))), cnt={}, out=[];
    const give=(id, f, min)=>{ let best=null, bv=min; ids.forEach(k=>{ if((cnt[k]|0)>=2) return; const v=f(P[k]); if(v>bv){ bv=v; best=k; } }); if(best){ cnt[best]=(cnt[best]|0)+1; out.push({id, k:best, n:String(P[best].n||"").slice(0,10), c:P[best].c||"hero", v:bv}); } };
    give("mvp", p=>p.d|0, 0);
    if(st && st.kill){ const k=ids.find(x=>P[x].n===st.kill); if(k){ cnt[k]=(cnt[k]|0)+1; out.push({id:"last", k, n:String(P[k].n).slice(0,10), c:P[k].c||"hero", v:0}); } }
    give("guard", p=>p.b|0, 0); give("brk", p=>p.sh|0, 0);
    give("sharp", p=>{ const t=(p.h|0)+(p.m|0); return t>=10 ? Math.round((p.h|0)/t*100) : 0; }, 0);
    give("hard", p=>p.h|0, 0);   // (v322) 🔥 끈기왕 = 맞힌 수 (틀린 것까지 세면 마구 누른 아이가 받음)
    return out; },
  awList(st){ const a=st && st.aw; if(!a) return null; return (Array.isArray(a) ? a : Object.keys(a).sort((x,y)=>(+x)-(+y)).map(k=>a[k])).filter(x=>x && RAID_AW[x.id]); },
  /* 아이 — 내가 받은 상 → 칭호 + 💎10 (한 번만) */
  grantAw(L){ if(this._awG || !L) return; this._awG=1; const st=this.st(), mine=L.filter(x=>x.k===this.me); this._myAw=mine;
    mine.forEach(x=>{ const A=RAID_AW[x.id], key="aw-"+this.room+"-"+(st.t0||0)+"-"+x.id; if(Wallet.paid(key)) return; Wallet.pay(key); Wallet.addGems(10, "레이드 상 "+A.n);   /* (v318) 💎3 → 10 */ try{ if(A.title && !Wallet.owns(A.title)){ Wallet.give(A.title); x.newT=1; } }catch(e){} });
    if(mine.length) try{ confetti(); SFX.tone(784,.15,"triangle",.06,1568); setTimeout(()=>SFX.tone(1046,.3,"triangle",.06,2092),160); }catch(e){} },
  awHtml(L, big){ if(!L || !L.length) return ''; const E=x=>this.esc(x);
    return '<div class="rdAw'+(big?' big':'')+'"><h3>🏆 오늘의 레이드 시상식</h3><div class="rdAwG">'+L.map((x,i)=>{ const A=RAID_AW[x.id], me=x.k===this.me && this.role==="kid";
      const val = x.id==="last" ? "" : x.id==="sharp" ? x.v+"%" : (A.u==="문제" ? x.v+"문제" : A.u+" "+x.v);
      return '<div class="rdAwC'+(me?' me':'')+'" style="animation-delay:'+(i*0.45)+'s"><i class="rdAwS" style="background-image:url('+walkImg(CHARACTERS.some(c=>c.id===x.c)?x.c:"hero", big)+')"></i><em>'+A.e+'</em><b>'+E(A.n)+'</b><span>'+E(x.n)+(me?' (나!)':'')+'</span><small>'+E(val || A.d)+'</small></div>'; }).join('')+'</div></div>'; },

  /* ══ 선생님 ══ */
  host(book, words, bi, room, hp, cls){ room=room||String(1000+Math.floor(Math.random()*9000)); this.role="host"; this.room=room; this.book=book; this.ended=false; this._awW=0; HyBoss.live();
    RaidNet.open(room);
    let sw=(words||[]).map(x=>String(x).trim().toLowerCase()).filter(x=>Study.word(x)).slice(0,5);
    this.off=0; this._kn=null; this._evS=null; this._evL=null; RaidNet.write("/", {cfg:{book, boss:"knight", bi:(bi|0)%BOSS_LINE.length, hp:(hp|0)||this.HP_PER, cls:cls||"all", made:Date.now()}, st:{s:"wait", dur:this.DUR, made:Date.now()}, sh:{w:sw}}).then(()=>FB.clock("/raids/"+room+"/cfg/ck")).then(o=>{ this.off=o|0; });
    TvRoom.save("raid", room); this._cmdAt=Date.now(); this._lvS=null; LiveRoom.put(room, "raid", {lbl:((Study.BOOKS[book]||{}).nm||"")+" · "+(((BOSS_LINE[(bi|0)%BOSS_LINE.length])||{}).n||""), cls:cls||"all"});   // (v395) 📡 리모컨
    this.screen(); RaidNet.on(()=>this.drawHost()); this.drawHost(); this.loop(); return room; },
  /* (v322) 📺 TV 가 새로고침·닫혀도 방을 되찾음 — 방을 새로 쓰지 않고(아이들 점수 그대로) 듣기만 다시 */
  reopen(room){ room=String(room); this.role="host"; this.room=room; this.ended=false; this._awW=0; this._kn=null; this._evS=null; this._evL=null; this.off=0; try{ HyBoss.live(); }catch(e){} this._cmdAt=Date.now(); this._lvS=null;
    RaidNet.open(room); FB.clock("/raids/"+room+"/cfg/ck").then(o=>{ this.off=o|0; });
    TvRoom.save("raid", room); this.screen(); RaidNet.on(()=>this.drawHost()); this.drawHost(); this.loop(); return room; },
  hostAct(a){ const st=this.st(), now=this.now();
    if(a==="start" && st.s==="wait"){ const P=RaidNet.get().p||{}, n=Object.keys(P).length; this._kn={}; Object.keys(P).forEach(k=>{ this._kn[k]=1; });
      RaidNet.write("/st", {s:"run", t0:now, pt:0, ex:0, max:Math.max(this.MIN, n*((RaidNet.get().cfg||{}).hp||this.HP_PER))}, true);
      RaidNet.push("/ev", {n:"🏫", k:"start", t:now}); }
    else if(a==="pause" && st.s==="run") RaidNet.write("/st", {s:"pause", pa:now}, true);
    else if(a==="pause" && st.s==="pause") RaidNet.write("/st", {s:"run", pt:(st.pt|0)+(now-(st.pa||now)), pa:null}, true);
    else if(a==="rage") RaidNet.write("/st", {rage:!st.rage}, true);
    else if(a==="plus") RaidNet.write("/st", {ex:(st.ex|0)+180000}, true);
    else if(a==="end") RaidNet.write("/st", {s:"end", endAt:now, early:1}, true);
    try{ SFX.click(); }catch(e){} },

  /* ══ 아이 ══ */
  hv(){ return this.restTo>this.now() ? 0 : this.hearts; },   /* (v536) 쉬는 동안 하트는 비어 보이게 (꽉 찬 ❤️❤️❤️ + 「하트가 다 없어졌어요」가 헷갈림) */
  idOf(name){ return this.dev()+"_"+Array.from(String(name||"")).reduce((a,c)=>(a*31+c.charCodeAt(0))%1e6,7); },   // 같은 기기라도 이름이 다르면 다른 아이
  join(room, who){ room=String(room||"").replace(/\D/g,"").slice(0,4); if(room.length!==4) return false; HyBoss.start();
    const pick = (who && typeof who==="object") ? who : null; this.role="kid"; this.room=room; this.ended=false; this._gems=0; this._claim=0; this._awG=0; this._myAw=null; this._endAt=0; this._pool=null; this._fin2=0;
    this.name=String(pick ? pick.n : who||"").trim().slice(0,10)||"플레이어";
    this.me = pick ? pick.id : this.idOf(this.name);
    this.pick = pick || {id:this.me, n:this.name, t:"all"}; this.team = "all";
    this.combo=0; this.hearts=3; this.restTo=0; this.atk=null; this.nextAtk=0; this.again=[]; this.dmg=0; this.blk=0; this.shk=0; this.hits=0; this.miss=0; this.q=null;
    let em="🙂"; try{ em=(CHARACTERS.find(c=>c.id===G.char)||CHARACTERS[0]).emoji; }catch(e){}
    RaidNet.open(room);
    /* (v305) 다시 들어오면(새로고침·튕김) 깎은 데미지를 이어서 — 0 으로 덮어쓰지 않음 · 서버 시계 차이 */
    FB.get("/raids/"+room+"/p/"+this.me, true).catch(()=>({n:this.name, keep:1})).then(old=>{ if(this.room!==room) return;   // (v308) 못 읽었으면 0 으로 덮지 않음
      const ch=G.char||"hero", dv=this.dev();   // (v307) 무대에 내 캐릭터 · (v322) dv = 이 기기 (같은 이름이 다른 기기에서 또 들어오는 것 막기)
      if(old && old.keep){ RaidNet.write("/p/"+this.me, {n:this.name, e:em, c:ch, at:this.now(), t:this.team||"all", dv}, true); }
      else if(old && old.n){ this.dmg=old.d|0; this.blk=old.b|0; this.shk=old.sh|0; this.hits=old.h|0; this.miss=old.m|0; RaidNet.write("/p/"+this.me, {n:this.name, e:em, c:ch, at:this.now(), t:this.team||"all", dv}, true); }   // (v322) 맞힘·틀림도 이어서 (0 부터 다시 써서 시상식이 불공정하던 것)
      else RaidNet.write("/p/"+this.me, {n:this.name, e:em, c:ch, d:0, b:0, sh:0, h:0, m:0, at:this.now(), t:this.team||"all", dv}, true);
      setTimeout(()=>FB.clock("/raids/"+room+"/p/"+this.me+"/ck").then(o=>{ this.off=o; }), 400); });
    RaidNet.push("/ev", {n:this.name, k:"join", t:this.now()});
    try{ localStorage.setItem("hyeng_raid_name", this.name); }catch(e){} RaidJoin.saveLast(room);
    this.screen(); RaidNet.on(()=>this.drawKid()); this.drawKid(); this.loop(); return true; },
  bubble(k){ const B={hi:"👋 안녕", go:"🔥 가자", help:"🙏 도와줘", good:"👍 최고"}; if(!B[k] || this.now()-(this._bub||0)<3000) return; this._bub=this.now();
    RaidNet.push("/ev", {n:this.name, k:"bub", v:B[k], t:this.now()}); },
  /* 문제 — 아이 자기 책(Daily 30 에서 고른 반)의 본 단어 → 없으면 지금 Stage 단어 */
  pool(){ if(this._pool) return this._pool; let set="basic"; try{ set=Study.load().set||"basic"; }catch(e){}
    const S=Study.load().seen||{}; let ws=[]; const has=w=>ws.some(x=>x.en===w.en);
    try{ Study.BOOKS[Study.bookOf(set)].sets.forEach(st=>Study.lessons(st).forEach(x=>x.ws.forEach(w=>{ if(S[w.en] && !has(w)) ws.push(w); }))); }catch(e){}
    /* (v322) 선생님이 고른 📚 단어책(cfg.book) — 본 단어가 적으면 그 책으로 채움 (전엔 고른 책을 안 썼음): 그 책에서 본 단어 → 그 책의 지금 Stage 근처(처음이면 앞 Stage) */
    const cfg=RaidNet.get().cfg||{}, bk=cfg.book, B=Study.BOOKS[bk];
    if(ws.length<12 && B){ try{ if(bk!==Study.bookOf(set)) B.sets.forEach(st=>Study.lessons(st).forEach(x=>x.ws.forEach(w=>{ if(S[w.en] && !has(w)) ws.push(w); })));
        if(ws.length<12){ const s2 = B.sets.indexOf(set)>=0 ? set : B.sets[0], L=Study.lessons(s2), c=Math.max(0, Study.cur(s2)|0); L.slice(Math.max(0,c-2), c+3).forEach(x=>x.ws.forEach(w=>{ if(!has(w)) ws.push(w); })); } }catch(e){} }
    if(ws.length<12){ try{ const L=Study.lessons(set), c=Math.max(0, Study.cur(set)); L.slice(Math.max(0,c-2), c+3).forEach(x=>x.ws.forEach(w=>{ if(!has(w)) ws.push(w); })); }catch(e){} }
    if(ws.length<8) ws=ws.concat(WORD_BANK.filter(w=>w.level===1 && !has(w)).slice(0,40));
    this._set=set; if(!RaidNet.get().cfg) return ws; return (this._pool=ws); },   // (v322) 방 설정을 받기 전이면 기억하지 않음 (책을 다시 보게)
  mkQ(easy, word){ const P=this.pool(), set=this._set, kid=Study.BOOKS.k.sets.indexOf(set)>=0;
    let w=word || null; if(!w){ const ag=this.again.findIndex(a=>a.at<=this.now()); if(ag>=0){ w=this.again[ag].w; this.again.splice(ag,1); } else w=P[Math.floor(Math.random()*P.length)]; }
    const others=P.filter(x=>x.en!==w.en && x.ko!==w.ko), pick=n=>shuffle(others).filter((x,i,a)=>a.findIndex(y=>y.ko===x.ko)===i).slice(0,n);
    const n = easy ? 2 : 3; let ds=null;
    let t = (kid && w.emoji) ? "pic" : easy ? "e2k" : ["k2e","e2k","k2e"][Math.floor(Math.random()*3)];
    /* (v350) 그림 문제 보기는 그림 있는 단어만 (그림 없는 단어가 빈 칸으로 나왔다 — 유치원 921건) · 같은 그림 안 겹치게 · 모자라면 뜻 고르기 */
    if(t==="pic"){ const em=shuffle(others.filter(x=>x.emoji && x.emoji!==w.emoji)).filter((x,i,a)=>a.findIndex(y=>y.emoji===x.emoji)===i).slice(0,n);
      if(em.length>=2) ds=em; else t="e2k"; }
    if(!ds) ds=pick(n);
    let st=null; if(!easy && !kid && Math.random()<0.35){ try{ st=Study.sentOf(w); }catch(e){} if(st) t="sent"; }
    return {t, w, st, opts:shuffle([w].concat(ds)), easy:!!easy}; },
  next(){ const c=this.calc();
    if(c.shield){ const left=c.SW.filter(x=>!c.SB[x]); if(left.length){ const en=left[Math.floor(Math.random()*left.length)], w=Study.word(en); if(w){ this.q=this.mkQ(false, w); this.q.sh=1; this.qAt=this.now(); return; } } }
    this.q=this.mkQ(false); this.qAt=this.now(); },
  answer(k){ const q=this.atk ? this.atk.q : this.q; if(!q || q.done) return;
    if(this.now()-this.qAt < this.FAST){ const b=$("rdOpts") && $("rdOpts").children[k]; if(b){ b.classList.add("shake"); setTimeout(()=>b.classList.remove("shake"),300); } return; }   // 읽기 전에 누름 → 무효
    const ok=q.opts[k] && q.opts[k].en===q.w.en; q.done=1; q.pick=k; q.ok=ok;
    try{ Rank.record(q.w.en, ok, ok?null:(q.opts[k]||{}).en, true); }catch(e){} try{ Cls.ans(q.w.en, ok); }catch(e){}
    const c=this.calc(), st=this.st();
    if(this.atk){ const A=this.atk; A.res = ok ? "block" : "hit";
      try{ RaidStage.strike(A.k, ok); }catch(e){}
      if(ok){ this.blk++; if(!c.shield) this.addDmg(20, "blk", {b:1}); else this.bump({b:1}); try{ SFX.tone(880,.16,"triangle",.05,1760); }catch(e){} }   // (v322) 방패 때 막은 것도 🛡 에 셈 (전엔 안 적혔음)
      else { this.hearts=Math.max(0,this.hearts-1); if(!this.hearts){ this.restTo=this.now()+10000; this.hearts=3; } try{ SFX.tone(160,.2,"square",.05); }catch(e){} }
      setTimeout(()=>{ this.atk=null; this.next(); this.drawKid(); }, ok?900:1500); this.drawKid(); return; }
    if(ok){ this.hits++; this.combo++;
      let sd=0; try{ sd = q.sh ? 0 : (st.s==="run" && !c.shield) ? (8+Math.min(7, this.combo-1))*(c.rage?2:1) : 0; RaidStage.attack(sd, this.combo, !!q.sh); }catch(e){}   // (v307) 내 캐릭터가 달려가 때림
      if(q.sh){ const T=RaidNet.get(), b=((T.sh||{}).b)||{}; if(!b[q.w.en]){ RaidNet.write("/sh/b", {[q.w.en]:this.name}, true); this.shk++; this.bump({h:1, sh:1}); RaidNet.push("/ev", {n:this.name, k:"shield", v:q.w.en, t:this.now()}); } else this.bump({h:1}); }
      else if(st.s==="run" && !c.shield){ let d=8+Math.min(7, this.combo-1); if(c.rage) d*=2; this.addDmg(d, "hit", {h:1}); }
      else this.bump({h:1});
      try{ SFX.tone(660,.12,"triangle",.05,1320); }catch(e){} }
    else { this.combo=0; this.miss++; this.again.push({w:q.w, at:this.now()+60000}); this.bump({m:1}, {mw:Cls.mw()}); try{ RaidStage.oops(); }catch(e){} try{ SFX.tone(200,.15,"square",.04); }catch(e){} }
    this.drawKid(); setTimeout(()=>{ if(this.q===q){ this.next(); this.drawKid(); } }, ok?650:1500); },
  /* (v322) 내 점수는 서버에서 '더하기' — 절대값으로 쓰면 새로고침·두 기기·늦게 도착한 쓰기가 앞 값을 덮어씀. d·b·h·m·sh 모두 */
  bump(add, plain){ const now=this.now(); return RaidNet.inc("/p/"+this.me, add, Object.assign({at:now}, plain||{})); },
  live(){ const cfg=RaidNet.get().cfg||{};
    BossLive.start({book:cfg.book||"g34", boss:()=>this.rb(), rage:()=>!!this.calc().rage,
      fin:()=>{ const c=this.calc(); if(c.pct<0.2 && c.hp>0 && !this._fin2){ this._fin2=1; return true; } return false; },
      quiet:()=>{ const c=this.calc(); return !!c.shield || c.hp<=0 || this.st().s!=="run"; },
      onHit:n=>{ this.hearts=Math.max(0, this.hearts-n); this.combo=0; if(!this.hearts){ this.restTo=this.now()+10000; this.hearts=3; } this.drawKid(); },
      onOk:r=>{ this.blk++; const d = r==="perf" ? 25 : r==="good" ? 15 : 0, c=this.calc(); if(d>0 && !c.shield && this.st().s==="run"){ this.addDmg(d, "blk", {b:1}); try{ RaidStage.attack(d, this.combo, false); }catch(e){} } else this.bump({b:1}); this.drawKid(); }}); },
  /* (v392) 사용자: 아레나를 실제 수업 레이드에 — 아이 화면 = Arena (보스 = 주문 외우는 마법사 · 정답 카드 = 스킬 · ⚡ 에너지 ⚔️ · 방해 8가지)
     문제·데미지·막기·하트·쉬기·방패 단어·시상식은 예전 레이드 그대로 (Raid 가 o.hit/o.miss/o.onHit/o.onOk 로 셈) · Raid.ARENA=false 면 예전 화면 */
  ARENA:true,
  arenaOn(){ return this.ARENA && this.role==="kid" && !this.ended && this.st().s==="run"; },
  arena(){ const cfg=RaidNet.get().cfg||{};
    Arena.open({raid:this, boss:this.rb(), name:this.name, book:cfg.book||"g34",
      hp:()=>{ const c=this.calc(); return {hp:c.hp, max:c.max}; },
      me:()=>{ const h=this.hv(); return '<b>'+'❤️'.repeat(h)+'🤍'.repeat(3-h)+'</b>'; },
      rage:()=>!!this.calc().rage,
      quiet:()=>{ const c=this.calc(); return !!c.shield || c.hp<=0 || this.st().s!=="run"; },
      fin:()=>{ const c=this.calc(); if(c.pct<0.2 && c.hp>0 && !this._fin2){ this._fin2=1; return true; } return false; },
      hold:()=>{ const st=this.st(), now=this.now(); return st.s==="pause" ? "⏸ 선생님이 잠깐 멈췄어요" : this.restTo>now ? "💫 하트가 다 없어졌어요 · "+Math.ceil((this.restTo-now)/1000)+"초 쉬어요" : ""; },
      q:()=>this.arQ(), hit:(q, cb)=>this.arHit(q, cb),
      miss:q=>{ this.combo=0; this.miss++; this.again.push({w:q.w, at:this.now()+60000}); try{ Cls.ans(q.w.en, false); }catch(e){} this.bump({m:1}, {mw:Cls.mw()}); try{ Rank.record(q.w.en, false, null, true); }catch(e){} },
      basic:()=>{ const c=this.calc(); if(this.st().s!=="run" || c.shield || c.hp<=0 || this.restTo>this.now()) return 0; const d=c.rage ? 6 : 3; this.addDmg(d, "hit", {}, true); return d; },
      onHit:n=>{ this.hearts=Math.max(0, this.hearts-n); this.combo=0; if(!this.hearts){ this.restTo=this.now()+10000; this.hearts=3; } },
      onOk:r=>{ this.blk++; const d = r==="perf" ? 25 : r==="good" ? 15 : 0, c=this.calc(); if(d>0 && !c.shield && this.st().s==="run") this.addDmg(d, "blk", {b:1}); else this.bump({b:1}); },
      onX:()=>{ if(confirm("레이드에서 나갈까요?")) this.leave(); }}); },   /* (v536) 실수로 눌러 바로 나가던 것 */
  /* 레이드 문제 → 아레나 문제 (보기 3장 · 그림 문제는 그림만 · 방패 단어) */
  arQ(){ const c=this.calc(); let q=null;
    if(c.shield){ const left=c.SW.filter(x=>!c.SB[x]); if(left.length){ const w=Study.word(left[Math.floor(Math.random()*left.length)]); if(w){ q=this.mkQ(false, w); q.sh=1; } } }
    if(!q) q=this.mkQ(false); this.q=q; this.qAt=this.now();
    const ds=q.opts.filter(o=>o.en!==q.w.en).slice(0, 2), A={w:q.w, ko:q.t==="pic" ? "" : q.w.ko, emo:q.w.emoji||"", opts:shuffle([q.w].concat(ds)), ko2:true, sh:q.sh, raw:q};
    if(q.t==="sent" && q.st) A.st=q.st; return A; },
  arHit(q, cb){ const c=this.calc(), st=this.st(); this.hits++; this.combo=cb; try{ Rank.record(q.w.en, true, null, true); }catch(e){} try{ Cls.ans(q.w.en, true); }catch(e){}
    if(q.sh){ const T=RaidNet.get(), b=((T.sh||{}).b)||{}; if(!b[q.w.en]){ RaidNet.write("/sh/b", {[q.w.en]:this.name}, true); this.shk++; this.bump({h:1, sh:1}); RaidNet.push("/ev", {n:this.name, k:"shield", v:q.w.en, t:this.now()}); } else this.bump({h:1}); return 0; }
    if(st.s==="run" && !c.shield && c.hp>0){ let d=10+Math.min(10, (cb-1)*2); if(c.rage) d*=2; this.addDmg(d, "hit", {h:1}); return d; }
    this.bump({h:1}); return 0; },
  /* (v390) 패턴 끝 — (v392 부터 안 씀) */
  patDone(A, res){ if(this.atk!==A) return; const c=this.calc();
    if(res.ok){ this.blk+=res.ok; const d=res.perf*25+res.good*15; if(!c.shield && d>0 && this.st().s==="run"){ this.addDmg(d, "blk", {b:res.ok}); try{ RaidStage.attack(d, this.combo, false); }catch(e){} } else this.bump({b:res.ok}); }
    if(res.hurt){ this.hearts=Math.max(0, this.hearts-res.hurt); this.combo=0; if(!this.hearts){ this.restTo=this.now()+10000; this.hearts=3; } }
    this.atk=null; if(!this.q) this.next(); this.drawKid(); },
  addDmg(d, kind, ex, quiet){ this.dmg+=d; const now=this.now(), P=RaidNet.get().p||{}, seen=((P[this.me]||{}).d|0);
    this.bump(Object.assign({d}, ex||{}), {la:now});   // (v310) h·m = 맞힘·틀림 (🎯 정확왕 · 🔥 끈기왕) · (v322) la = 마지막 공격 (TV 무대 16명)
    if(!quiet) RaidNet.push("/ev", {n:this.name, k:kind, v:d, t:now});   // (v392) ⚔️ 일반 공격(에너지)은 소식에 안 씀 (TV 소식이 넘치지 않게)
    if(this.boss()){ HyBoss.add(this.pick, d, false); const c=this.calc(); if(c.hp<=0 && !this.st().kill && (!this.boss().team || Object.keys(this.boss().max||{}).every(k=>HyBoss.state(k).hp<=0))) this.killOnce(this.name); return; }
    const c2=this.calc(null, Math.max(0, this.dmg-Math.max(seen, ((RaidNet.get().p||{})[this.me]||{}).d|0)));   // 서버에서 아직 안 돌아온 내 데미지까지
    if(c2.hp<=0 && !(this.st().kill) && this.st().s==="run") this.killOnce(this.name); },
  /* (v337) QA: 두 아이가 동시에 쓰러뜨리면 나중에 쓴 아이가 '마지막 일격' 을 가져갔다 → 주간 보스(v322)처럼 한 번만 쓰기 (먼저 쓴 이름 그대로) */
  killOnce(nm){ const r=RaidNet.room(), end=()=>RaidNet.write("/st", {s:"end", endAt:this.now()}, true); if(!r){ RaidNet.write("/st", {kill:nm, s:"end", endAt:this.now()}, true); return; }
    FB.once("/raids/"+r+"/st/kill", String(nm||"🏫")).then(end, end); },

  /* ── 시간 흐름: 예고 공격 · 끝 ── */
  loop(){ clearInterval(this.t); this.t=setInterval(()=>this.tick(), 250); },
  /* (v322) 시작한 뒤 들어온 아이도 보스 체력에 — 체력 = max(최소, 인원 × 1명 체력). 늘기만 함 (남은 체력도 같은 만큼 늘어남) · TV 소식 「👋 ○○ 들어옴 · 보스 체력 +900」
     + 서버에서 더한 데미지가 다 모였는데 쓰러뜨린 아이가 못 적었으면(인터넷) TV 가 대신 끝냄 */
  grow(st, now){ const T=RaidNet.get(), P=T.p||{}, ks=Object.keys(P), want=Math.max(this.MIN, ks.length*((T.cfg||{}).hp||this.HP_PER));
    if(!this._kn){ this._kn={}; ks.forEach(k=>{ this._kn[k]=1; }); }
    if(want>(st.max|0) && (st.max|0)>0){ const nw=ks.filter(k=>!this._kn[k]).map(k=>String(P[k].n||"")), add=want-(st.max|0);
      RaidNet.write("/st", {max:want}, true); RaidNet.push("/ev", {n:nw.slice(0,3).join(", ")+(nw.length>3?" 외 "+(nw.length-3)+"명":""), k:"grow", v:add, t:now}); }
    ks.forEach(k=>{ this._kn[k]=1; });
    const c=this.calc(); if(c.hp<=0 && !st.kill){ if(!this._dead0) this._dead0=Date.now(); else if(Date.now()-this._dead0>2500){ const L=this.feed(30).filter(e=>e.k==="hit"||e.k==="blk"); this.killOnce((L[0]||{}).n||"🏫"); } } else this._dead0=0; },
  /* (v322) 소식(/ev)은 30초 지나면 TV 가 지움 — 25명 12분이면 6천 개가 쌓여 TV·아이 화면이 느려지던 것 */
  evGc(now){ const E=RaidNet.get().ev||{}, del={}; Object.keys(E).forEach(k=>{ const e=E[k]; if(!e || now-(e.t||0)>30000) del[k]=null; });
    if(Object.keys(del).length) RaidNet.write("/ev", del, true); },
  tick(){ const st=this.st(), now=this.now();
    if(this.role==="host"){ { const c=LiveRoom.sync(this, st); if(c && ["start","pause","plus","rage","end"].indexOf(c)>=0) this.hostAct(c); }   // (v395) 📡 선생님 폰 리모컨
      if(st.s==="run" && this.left()<=0) RaidNet.write("/st", {s:"end", endAt:now}, true);
      if(st.s==="run") this.grow(st, now);
      if(Date.now()-(this._evGc||0)>10000){ this._evGc=Date.now(); this.evGc(now); }
      if(st.s==="end" && !st.aw && !this._awW){ this._awW=1; setTimeout(()=>{ const s2=this.st(); if(this.role!=="host" || s2.aw) return; const L=this.awards(RaidNet.get().p, s2); RaidNet.write("/st", {aw: L.length ? L : 0}, true); try{ if(L.length){ confetti(); SFX.tone(660,.2,"triangle",.06,1320); } }catch(e){}
          try{ const c2=this.calc(); Cls.bar("raid", this.room, {P:RaidNet.get().p, fOk:"h", fNg:"m", t0:s2.t0, team:this.boss() ? this.team : ""}, c2.hp<=0 ? "보스 쓰러뜨림" : "보스 HP "+Math.round(c2.pct*100)+"% 남음"); }catch(e){} }, 1800); }   /* (v656) 🏫 */   // (v310) 🏆 시상식 (마지막 데미지가 다 들어오게 잠깐 기다림)
      if(st.s==="run" && Date.now()-(this._hb||0)>8000){ this._hb=Date.now(); this.boom(); }   // (v306) TV 보스도 가끔 공격 동작
      try{ const c=this.calc(), P={}; Object.keys(c.P||{}).forEach(k=>{ const x=c.P[k]; if(x && x.n) P[k]={n:x.n, sc:x.d|0}; });   /* (v410) 📺 중계 — 데미지 순위 · 보스 체력 */
        TvCast.feed({key:"rd|"+this.room+"|"+(st.t0||0), s:st.s==="pause" ? "run" : (st.s||"wait"), P, unit:" 데미지", left:st.s==="run" ? this.left() : null, hp:c.max ? c.hp/c.max : null, endT:st.s==="end" ? (c.hp<=0 ? "🎉 보스를 쓰러뜨렸어요!" : "🏁 레이드 끝! 잘 싸웠어요") : "", room:this.room}); }catch(e){ console.error(e); }
      this.drawHost(); return; }
    if(this.role!=="kid") return;
    if(st.s==="end" || (this.boss() && this.calc().hp<=0) || (st.s==="run" && st.t0 && this.now()-(st.t0+(st.dur||this.DUR)+(st.ex|0)+(st.pt|0))>10000)){ if(!this.ended) this.finish(); return; }   // (v305) 선생님 화면이 닫혀도 시간 지나면 끝
    if(now-(this._ping||0)>20000 && RaidNet.get().cfg){ this._ping=now; RaidNet.write("/p/"+this.me, {at:now}, true); }   // (v322) 기다리는 중·멈춤에도 '접속 중' 표시 (같은 이름 막기)
    if(st.s==="pause"){ if(!(Arena.o && Arena.o.raid===this)) BossLive.hold(true); if(!this._pz) this._pz=now; if(!this.ended && now-(st.pa||this._pz)>10*60000){ this.finish(); return; }   // (v322) 멈춤 10분 넘으면 끝 (선생님 TV 가 멈춘 채 닫히면 아이들이 갇히던 것)
      this.drawKid(); return; }
    if(this._pz){ const d=now-this._pz; this._pz=0; if(this.atk){ this.atk.warnUntil+=d; this.atk.until+=d; } if(this.nextAtk) this.nextAtk+=d; if(this.restTo>now-d) this.restTo+=d; }   // (v308) 멈춘 동안 공격 시간도 멈춤
    if(st.s!=="run"){ if(st.s!=="pause"){ if(Arena.o && Arena.o.raid===this) Arena.close(); if(!(Arena.o && Arena.o.tut)) BossLive.stop(); } this.drawKid(); return; }   /* (v407) 🎓 연습 중엔 보스를 멈추지 않음 */
    if(this.arenaOn()){ if(!Arena.o || Arena.o.raid!==this) this.arena(); BossLive.hold(this.restTo>now); this.drawKid(); return; }   // 쉬는 동안 보스 공격 멈춤 (화면 그림과 따로)
    if(!this.q && !this.atk && now>=this.restTo) { this.next(); this.drawKid(); }
    const c=this.calc();
    if(!this.nextAtk) this.nextAtk = now + 6000 + Math.random()*4000;
    /* (v392) 보스 공격 = 실시간 (BossLive) — 문제는 계속 풀고, 아래 ◀ 🛡 ▶ 는 늘 그대로 · 하트 ❤️3 (0 이면 10초 쉬기) */
    if(!BossLive.on()) this.live();
    BossLive.hold(this.restTo>now);
    if(this.atk && this.atk.q && !this.atk.res && now>=this.atk.warnUntil && !this.atk.shown){ this.atk.shown=1; this.qAt=now; this.drawKid(); }
    if(this.atk && this.atk.q && !this.atk.res && now>=this.atk.until){ this.atk.q.done=1; this.atk.res="hit"; try{ RaidStage.strike(this.atk.k, false); }catch(e){} this.hearts=Math.max(0,this.hearts-1); if(!this.hearts){ this.restTo=now+10000; this.hearts=3; }
      try{ SFX.tone(160,.2,"square",.05); }catch(e){} setTimeout(()=>{ this.atk=null; this.next(); this.drawKid(); }, 1500); this.drawKid(); }
    this.drawKid(); },
  finish(){ this.ended=true; if(Arena.o && Arena.o.raid===this) Arena.close(); BossLive.stop(); const c=this.calc(), st=this.st(), key="rd-"+this.room+"-"+(st.t0||0); let gems=0;
    let CL={miss:"", n:0}; try{ if(this.role==="kid"){ CL=Cls.take(); Cls.bye(CL.n); } }catch(e){}   /* (v656) 🏫 */
    try{ if(this.role==="kid" && this.pick && this.hits+this.miss+this.blk>0 && this._dy!==key){ this._dy=key; HyDay.add({c:1, cr:1}, null, this.pick); } }catch(e){}   // (v354) 📅 오늘 한 아이
    if(this.dmg+this.blk+this.shk+this.hits>0 && !Wallet.paid(key)){ /* (v322) 새로고침 뒤 안 풀었어도 깎은 데미지가 있으면 참가 💎 */ Wallet.pay(key); gems = this.boss() ? 10 : c.hp<=0 ? 40 : 15; Wallet.addGems(gems, "레이드 "+this.room); }   // (v303) 학원 보스면 참가 💎 + 쓰러뜨리면 보상 나눔 · (v318) 3·8·5 → 10·40·15 (사용자: 잡는 것에 비해 짜다)
    try{ if(Online.on() && !Wallet.paid("s"+key) && (Wallet.pay("s"+key), true)) Online.submit({nick:(this.name||"PLAYER").toUpperCase().slice(0,10), score:this.dmg, diff:"study", rule:"study-raid", stage:0, acc:Math.round(this.hits/Math.max(1,this.hits+this.miss)*100), right:this.hits, wrong:this.miss,
      clear:c.hp<=0?1:0, end:"raid", set:"레이드 "+this.room+(this.boss() && this.boss().team ? " · "+HyBoss.tName(this.team) : ""), secs:0, gems:Wallet.gems(), earned:Wallet.earned(), ver:GAME_VER, miss:CL.miss}); }catch(e){}
    this._gems=gems; if(this.boss() && c.hp<=0) setTimeout(()=>{ this._claim=HyBoss.claim(this.pick); this._hA=null; this.drawKid(); }, 800);
    this.drawKid(); try{ if(c.hp<=0) confetti(); }catch(e){} setTimeout(()=>{ if(this.role==="kid") this.drawKid(); }, 6500); },   // (v310) 시상식 — TV 가 없어도 6초 뒤 내 기기에서
  leave(){ const wasHost=this.role==="host"; try{ Lob4.unlock(); }catch(e){} try{ Cls.hide(); }catch(e){} clearInterval(this.t); this.t=null; if(Arena.o && Arena.o.tut) RaidTut.close(true); if(Arena.o && Arena.o.raid===this) Arena.close(); BossLive.stop();
    if(this.role==="kid" && this.ended) RaidJoin.saveLast(null);   // (v322) 끝난 방은 「다시 들어가기」에서 뺌
    if(this.role==="host"){ try{ TvCast.stop(); }catch(e){} TvRoom.save(null); const st=this.st(), r=this.room; LiveRoom.end(r);   // (v322) 선생님이 닫으면 = 레이드 끝 (멈춤 중이어도) · 시상식을 바로 적고, 20초 뒤 방을 지움 (아이 화면은 마지막 모습 그대로)
      if(st.s==="run" || st.s==="pause"){ const now=this.now(), L=this.awards(RaidNet.get().p, st); RaidNet.write("/st", {s:"end", endAt:now, aw:L.length ? L : 0, early:1}, true); }
      if(st.s) setTimeout(()=>{ try{ FB.set("/raids/"+r, null); }catch(e){} }, 20000); }
    RaidNet.close(); try{ RaidStage.stop(); }catch(e){} this.role=null; this._pool=null; try{ $("scRaid").classList.remove("on"); }catch(e){} Cls.back(wasHost); },

  /* ══ 화면 ══ */
  screen(){ try{ Lob4.unlock(); }catch(e){} show("scRaid"); $("scRaid").className="screen on "+(this.role==="host"?"rdHostOn":"rdKidOn"); $("rdIn").innerHTML=""; ["rdA","rdB","rdC"].forEach(k=>this["_h"+k]=null); },
  /* (v307) 무대 위 한 줄 — 보스 이름 · 체력 · 시간 (그림은 무대에) */
  hpHtml(c){ const st=this.st(), pc=Math.round(c.pct*100);
    return '<div class="rdHpRow"><b>👹 '+this.esc(this.rb().n)+'</b><div class="rdHp"><i style="width:'+pc+'%"></i><span>'+c.hp.toLocaleString()+' / '+c.max.toLocaleString()+'</span></div><small>'+(st.s==="wait"||!st.s?'⏳ 기다리는 중':st.s==="pause"?'⏸ 멈춤':st.s==="end"?'🏁 끝':'⏱ '+this.mmss(this.left()))+(c.shield?' · 🛡 방패':c.rage?' · 😡 분노':'')+'</small></div>'; },
  stageSync(c, st){ if(Arena.o && Arena.o.tut && this.role==="kid") return;   /* (v536) 🎓 연습 중엔 연습 무대 그대로 (보스 공격 그림자·공이 숨은 기다리는 방 무대에 그려지던 것) */
    if(Arena.o && Arena.o.raid===this && this.role==="kid"){ RaidStage.state(c, st); RaidStage.allies(c.P, this.me); RaidStage.feed(RaidNet.get().ev, this.name); try{ Arena.hud(); }catch(e){} return; }   /* (v392) 아레나 무대를 그대로 씀 */
    if(!RaidStage.ensure(this.role)) return; RaidStage.state(c, st); RaidStage.allies(c.P, this.role==="kid"?this.me:null); RaidStage.feed(RaidNet.get().ev, this.name); RaidStage.warn(this.role==="kid" && !!(BossLive.S && BossLive.S.A)); },   // (v392) 경고 빛 = 실시간 보스 공격 중
  /* (v322) 최근 소식 — 새로 온 것만 보고 30개만 들고 있음 (그리기마다 수천 개를 정렬하던 것) · 시작 뒤 '들어옴' 은 TV 의 '보스 체력 +' 소식으로 */
  feed(n){ const E=RaidNet.get().ev||{}, S=this._evS||(this._evS={}), t0=this.st().t0||0; let L=this._evL||(this._evL=[]), add=0;
    const ks=Object.keys(E); ks.forEach(k=>{ if(S[k]) return; S[k]=1; const e=E[k]; if(e && e.t && !(e.k==="join" && t0 && e.t>=t0)){ L.push(e); add=1; } });
    if(add){ L.sort((a,b)=>b.t-a.t); if(L.length>30) L.length=30; }
    if(Object.keys(S).length>ks.length*2+200){ const s={}; ks.forEach(k=>{ if(S[k]) s[k]=1; }); this._evS=s; }
    return L.slice(0,n||6); },
  evTxt(e){ return e.k==="hit" ? '⚔️ '+this.esc(e.n)+' <b>-'+e.v+'</b>' : e.k==="blk" ? '🛡 '+this.esc(e.n)+' 막고 반격 <b>-'+e.v+'</b>' : e.k==="shield" ? '💥 '+this.esc(e.n)+' 방패 깸 ('+this.esc(e.v)+')' : e.k==="bub" ? '💬 '+this.esc(e.n)+' '+this.esc(e.v) : e.k==="join" ? '👋 '+this.esc(e.n)+' 들어옴'
      : e.k==="grow" ? (e.n ? '👋 '+this.esc(e.n)+' 들어옴 · ' : '')+'보스 체력 <b class="up">+'+(e.v|0).toLocaleString()+'</b>' : e.k==="start" ? '⚔️ 레이드 시작!' : ''; },
  /* 화면은 세 칸 — 위(보스·소식) · 가운데(문제) · 아래(말풍선·선생님 버튼). 바뀐 칸만 다시 그려서 누르는 중인 보기가 사라지지 않게 */
  reg(id, html){ const box=$("rdIn"); if(!box) return; let el=$(id); if(!el){ box.innerHTML='<div id="rdA"></div><div id="rdStage"></div><div id="rdB"></div><div id="rdC"></div>'; el=$(id); }
    if(this["_h"+id]===html) return; this["_h"+id]=html; el.innerHTML=html; },
  drawKid(){ if(this.role!=="kid" || !$("rdIn")) return; const st=this.st(), c=this.calc(), now=this.now();
    let top='<div class="rdTop"><button class="rdX" data-rd="leave">✕</button><span class="rdRoom">방 '+this.esc(this.room)+'</span><span class="rdMe">'+this.esc(this.name)+' · '+'❤️'.repeat(this.hv())+'🤍'.repeat(3-this.hv())+'</span></div>'
      +this.hpHtml(c);
    this.reg("rdA", top); this.stageSync(c, st); try{ $("scRaid").classList.toggle("rdKEnd", st.s==="end" || !!this.ended); }catch(e){}   /* (v666) 끝 화면 = 무대 낮게 */
    let h="";
    if(!this.ended && (st.s==="wait"||!st.s)){ const P=c.P, td=RaidTut.done(); h='<div class="rdWait"><b>선생님이 시작하면 바로 시작해요</b><div class="rdPeople">'+Object.keys(P).map(k=>'<span>'+(P[k].e||'🙂')+' '+this.esc(P[k].n)+'</span>').join('')+'</div>'
        +Battle.chRow()+'<button class="rtOpen'+(td?'':' new')+'" data-rdtut="1">🎓 싸우는 법 연습'+(td?'':'<small>처음이면 꼭 해 봐요!</small>')+'</button></div>';
      if(!td && RaidTut._auto!==this.me && !navigator.webdriver){ RaidTut._auto=this.me; setTimeout(()=>{ if(this.role==="kid" && this.st().s!=="run" && !Arena.o) RaidTut.open(); }, 900); } }   /* (v407) 이 기기에서 처음이면 저절로 한 번 */
    else if(st.s==="pause" && !this.ended) h='<div class="rdWait"><b>⏸ 선생님이 잠깐 멈췄어요</b></div>';
    else if(st.s==="end" || this.ended){ const win=c.hp<=0;
      if(!this._endAt) this._endAt=Date.now(); let AW=this.awList(st); if(!AW && Date.now()-this._endAt>6000) AW=this.awards(c.P, st);   // 선생님 TV 가 닫혀 있으면 내 기기에서 정함
      if(AW) this.grantAw(AW); const myAw=(this._myAw||[]);
      h='<div class="rdEnd">'+(myAw.length ? '<div class="rdAwMe">🏆 '+myAw.map(x=>RAID_AW[x.id].e+' <b>'+RAID_AW[x.id].n+'</b>').join(' · ')+' 상을 받았어요! 💎 +'+(myAw.length*10)+   /* (v322) 상 하나 💎10 (v318) — 화면 글자가 ×3 그대로였음 */(myAw.some(x=>x.newT)?'<br><small>🏷️ 새 칭호 — 상점 「칭호」에서 달 수 있어요</small>':'')+'</div>' : '')
        +(AW ? this.awHtml(AW, false) : '<p class="rdHint">🏆 시상식 준비 중…</p>')+'<div class="rdEndIn"><div class="rdEndT">'+(win?'🎉 '+this.esc(this.rb().n)+'를 쓰러뜨렸어요!':(st.early?'🏁 선생님이 레이드를 끝냈어요 · 남은 체력 ':'⏰ 시간 끝! 남은 체력 ')+Math.round(c.pct*100)+'%')+'</div>'+(win&&(st.kill||(c.dead&&c.dead.by))?'<p>마지막 일격: <b>'+this.esc(st.kill||c.dead.by)+'</b></p>':'')
        +(Object.keys(c.SB).length?'<p>방패 깬 단어: '+Object.keys(c.SB).map(w=>this.esc(w)+' ('+this.esc(c.SB[w])+')').join(' · ')+'</p>':'')
        +'<div class="stStat"><div><b>⚔️ '+this.dmg+'</b><small>내 공격</small></div><div><b>🛡 '+this.blk+'</b><small>막기</small></div><div><b>💥 '+this.shk+'</b><small>방패 깸</small></div></div>'
        +'<p>우리 반 모두 '+c.sum.toLocaleString()+' 데미지</p>'+(this._gems?'<div class="stGem">💎 +'+this._gems+(win && !c.B?' (쓰러뜨림)':' (참가)')+'</div>':'')+(this._claim?'<div class="stGem">🎁 학원 보스 보상 💎 +'+this._claim+'</div>':'')
        +(c.B && c.hp>0 ? '<p class="rdHint">못 쓰러뜨려도 괜찮아요! 집에서 Daily 30 공부로 계속 깎아요 (하루 300까지) · 쓰러뜨리면 다 같이 보석</p>' : '')+'<button class="stGo" data-rd="leave">나가기</button></div></div>'; }
    else if(this.restTo>now) h='<div class="rdWait rest"><b>💫 잠깐 쉬어요 '+Math.ceil((this.restTo-now)/1000)+'초</b><p>하트가 다 없어졌어요 · 곧 다시 싸워요!</p></div>';
    else if(this.atk && !this.atk.shown) h='<div class="rdWarn"><b>⚠️ '+this.esc((this.anim||{}).nm||'보스 공격')+' 준비!</b><p>'+Math.max(1,Math.ceil((this.atk.warnUntil-now)/1000))+'초 뒤 공격 — 맞혀서 막아요</p></div>';
    else { const A=this.atk, q=A ? A.q : this.q;
      if(q){ const lab = A ? '🛡 막기 문제! '+Math.max(0,Math.ceil((A.until-now)/1000))+'초' : q.sh ? '💥 방패 단어를 깨요!' : q.t==="k2e" ? '영어로 골라 공격!' : q.t==="e2k" ? '뜻을 골라 공격!' : q.t==="pic" ? '그림을 골라 공격!' : '빈칸을 채워 공격!';
        const pr = q.t==="k2e" ? '<div class="stKo big">'+this.esc(q.w.ko)+'</div>' : q.t==="sent" ? '<div class="stSent">'+this.esc(q.st.pre)+'<u>&nbsp;</u>'+this.esc(q.st.post)+'</div>' : '<div class="stEn">'+this.esc(dispEn(q.w.en))+' <button class="stSay" data-rdsay="'+this.esc(q.w.en)+'">🔊</button></div>';
        h='<div class="rdQ'+(A?' atk':q.sh?' sh':'')+'"><div class="rdQK">'+lab+(this.combo>=2&&!A?' <em>🔥 '+this.combo+'</em>':'')+'</div><div class="rdPr">'+pr+'</div><div class="rdOpts'+(q.t==="pic"?' pic':'')+'" id="rdOpts">'
          +q.opts.map((o,k)=>'<button class="stOpt'+(q.done?(o.en===q.w.en?' ok':k===q.pick?' bad':''):'')+'" data-rdk="'+k+'">'+(q.t==="pic" ? emoHtml(o.emoji) : this.esc(q.t==="e2k"?o.ko:dispEn(o.en)))+'</button>').join('')+'</div>'
          +(q.done?'<div class="rdRes '+(q.ok?'ok':'bad')+'">'+(A ? (q.ok?'🛡 막았다! 반격 -20':'💥 맞았어요… ❤️ -1') : q.ok ? (q.sh?'💥 방패를 깼어요!':'⚔️ 공격!') : '정답: '+this.esc(dispEn(q.w.en))+' = '+this.esc(q.w.ko)+' · 1분 뒤 또 나와요')+'</div>':'')+'</div>'; } }
    this.reg("rdB", h); try{ this.padFit(); }catch(e){}
    this.reg("rdC", st.s==="run" && !this.ended ? '<div class="rdBub">'+[["hi","👋 안녕"],["go","🔥 가자"],["help","🙏 도와줘"],["good","👍 최고"]].map(b=>'<button data-rdb="'+b[0]+'">'+b[1]+'</button>').join('')+'</div>' : ''); },   // (v322) 뜻 고르기 문제가 저절로 소리 내던 것 뺌 (교실에서 25대가 한꺼번에) — 🔊 버튼만
  /* (v666) 휴대폰: 끝 화면이 넘칠 때만 살짝 줄여(0.72배까지) 「나가기」까지 한 화면에 — 레이드·배틀 같이 씀 */
  endFit(S, k){ k.style.zoom=""; let z=1; for(let n=0;n<4;n++){ const o=S.scrollHeight-S.clientHeight; if(o<=2) break; const h=k.getBoundingClientRect().height; if(!(h>0)) break; z=Math.max(.72, z*(h-o-4)/h); k.style.zoom=String(z); if(z<=.72) break; } },
  /* (v666) 패드: 기다림·멈춤·끝 카드를 남는 높이에 맞춰 키우거나(최대 1.7배) 줄임 — 새로 그려졌거나 화면 크기가 바뀌었을 때만 */
  padFit(){ const S=$("scRaid"), B=$("rdB"); if(!S || !B || S.classList.contains("btOn")) return; const k=B.firstElementChild, sz=innerWidth+"x"+innerHeight+(S.classList.contains("rdKEnd")?"e":"");
    if(!k){ B._pf=null; return; } if(B._pf===k && B._pfS===sz) return; B._pf=k; B._pfS=sz; if(k.classList.contains("rdQ")) return;
    if(innerWidth<700 || innerHeight<700){ k.style.zoom=""; if(k.classList.contains("rdEnd")) this.endFit(S, k); return; }
    k.style.zoom=""; const av=B.clientHeight-6, h=k.getBoundingClientRect().height; if(!(h>0) || av<=0) return;
    let z=Math.max(.6, Math.min(k.classList.contains("rdEnd")?1.5:1.7, av/h)); for(let n=0;n<5;n++){ k.style.zoom=String(z); const r=k.getBoundingClientRect().height; if(r>av+1 && z>.6) z=Math.max(.6, z*av/r*.985); else break; } },
  drawHost(){ if(this.role!=="host" || !$("rdIn")) return; const st=this.st(), c=this.calc(), now=this.now(), P=c.P;
    /* (v738) 📺 기다리는 동안 = 대기 화면 v4 (보스 그림 무대 그대로 + 이름 · 규칙 한 줄 · 방 번호 크게) · 선생님 단추는 🔒 꾹 */
    Lob4.lock("rd"); const wt=(st.s||"wait")==="wait"; try{ const S=$("scRaid"); S.classList.toggle("lb4", wt); ["lb4-rr","lb4-fl","lb4-bt"].forEach(k=>S.classList.remove(k)); S.classList.toggle("lb4-rd", wt); }catch(e){}
    if(wt){ const cf=RaidNet.get().cfg||{}, bn=((BOSS_LINE[(cf.bi|0)%BOSS_LINE.length])||{}).n||"보스", bk=Study.BOOKS[cf.book]||{}, n=Object.keys(P).length;
      this.reg("rdA", Lob4.top('📚 오늘 단어 · '+this.esc(((bk.emo||"")+" "+(bk.nm||cf.book||"")).trim()), '⏱ '+Math.round((st.dur||this.DUR)/60000)+'분 · 🤝 다 같이', 'rd')+this.hpHtml(c)); this.stageSync(c, st);
      this.reg("rdB", '<div class="lb4 lb4Rd">'+Lob4.head('⚔️ '+this.esc(bn)+Lob4.josa(bn,'을','를')+' 쓰러뜨려라!', '다 같이 단어를 맞히면 보스 체력이 깎여요 · 보스 공격은 피해요')+Lob4.code(this.room)
        +'<div class="lb4Sub">'+RosterMiss.html(cf.cls, Object.keys(P).map(k=>P[k].n))+Cls.last("raid")+'</div></div>');
      this.reg("rdC", '<div class="lb4Go"><small><b>'+n+'</b>명 들어왔어요</small><div><button class="stGo big lb4Btn" data-rdh="start">▶ 레이드 시작</button></div></div>'); return; }
    this.reg("rdA", '<div class="rdTop"><span class="rdRoom big">방 번호 <b>'+this.esc(this.room)+'</b></span><span class="rdMe">'+(RaidNet.mode()==="fb"?(RaidNet.up()?'🟢 온라인':'🟠 연결 중'):'🟡 이 기기 안에서만 (Firebase 주소 없음)')+'</span></div>'+this.hpHtml(c)); this.stageSync(c, st);
    const B=c.B; let tb='';
    if(B && B.team){ const ks=Object.keys(B.max||{}); tb='<div class="rdTeams">'+ks.map(k=>{ const s=HyBoss.state(k), pc=Math.round(s.pct*100); return '<div class="rdTm'+(s.dead?' dead':'')+'"><b>'+this.esc(HyBoss.tName(k))+'</b><div class="rdHp"><i style="width:'+pc+'%"></i><span>'+(s.dead?'🎉 쓰러뜨림':pc+'%')+'</span></div><small>깎은 '+Math.round((1-s.pct)*100)+'% · '+s.sum.toLocaleString()+'</small></div>'; }).join('')+'</div>'; }
    const AW = st.s==="end" ? this.awList(st) : null; try{ $("scRaid").classList.toggle("rdEndOn", st.s==="end"); }catch(e){}   // 끝나면 무대를 줄이고 시상식을 크게
    this.reg("rdB", (AW && AW.length ? this.awHtml(AW, true) : st.s==="end" && st.aw==null ? '<div class="rdAw big"><h3>🏆 시상식 준비 중…</h3></div>' : '')+tb+'<div class="rdHostRow"><div class="rdPlayers"><h4>접속 '+Object.keys(P).length+'명</h4>'+((st.s||"wait")==="wait" ? RosterMiss.html((RaidNet.get().cfg||{}).cls, Object.keys(P).map(k=>P[k].n)) : '')+Object.keys(P).sort((a,b)=>(P[b].d|0)-(P[a].d|0)).map(k=>{ const p=P[k], idle=st.s==="run" && now-(p.at||0)>60000;
        return '<div class="rdP'+(idle?' idle':'')+'"><i>'+(p.e||'🙂')+'</i><b>'+this.esc(p.n)+(B && B.team && p.t && p.t!=="all" ? ' <small>'+this.esc((HyBoss.teams()[p.t]||{}).e||'')+'</small>' : '')+'</b><span>'+(idle?'💤':'⚔️ '+(p.d|0))+(p.b?' · 🛡'+p.b:'')+(p.sh?' · 💥'+p.sh:'')+'</span></div>'; }).join('')+'</div>'
      +'<div class="rdSide"><h4>🛡 방패 단어 (반 약한 단어)</h4><div class="rdSW">'+(c.SW.length?c.SW.map(w=>'<span class="'+(c.SB[w]?'br':'')+'">'+this.esc(w)+(c.SB[w]?' · '+this.esc(c.SB[w]):'')+'</span>').join(''):'<small>없음</small>')+'</div>'
      +'<h4>지금</h4><div class="rdFeed col">'+this.feed(8).map(e=>'<span>'+this.evTxt(e)+'</span>').join('')+'</div></div></div>');
    const s=st.s||"wait";
    this.reg("rdC", '<div class="rdCtl">'+(s==="wait"?'<button class="stGo big" data-rdh="start">▶ 레이드 시작</button><p class="rdHint">아이들: 첫 화면 🎮 수업 게임 → 방 번호 '+this.esc(this.room)+'</p>'
      : s==="end" ? '<div class="rdEndT">'+(c.hp<=0?'🎉 쓰러뜨림! 마지막 일격: '+this.esc(st.kill||''):'🏁 끝 · 남은 체력 '+Math.round(c.pct*100)+'%')+'</div><button class="stGo soft" data-rd="leave">닫기</button>'
      : (s==="pause" ? '<p class="rdHint">⏸ 잠깐 멈춤 — 선생님 🔒 꾹 → 다시 하기</p>' : ''))+'</div>'); }   /* (v738) 멈춤 · 분노 · 3분 · 끝내기 = 🔒 꾹 메뉴로 */
};
/* (v407) 🎓 레이드 연습 — 사용자: "문제가 다 가리는데 어떻게 알아 · 모션을 튜토리얼 정도는 있어야"
   기다리는 방의 「🎓 싸우는 법 연습」(이 기기에서 처음이면 저절로 한 번) · Arena.demo 처럼 혼자(서버 X) · 보스는 저절로 공격하지 않고 단계마다 하나씩 천천히
   단계: 정답 카드 = 스킬 → ⚔️ 공격 → 👣 그림자 피하기 → 🌊 휩쓸기 피하기 → 🔮 공 3개 막기 → 🎭 가짜 카드 → 끝 · 선생님이 시작하면 바로 진짜 아레나로 바뀜 */
const RaidTut = {
  KEY:"hyeng_raidtut", o:null, s:0, iv:0, tries:0, res:null, hurt:0,
  /* (v411) 공용 패드는 아이마다 한 번 (패드 첫 아이만 보던 것) */
  key(){ let sh=false; try{ sh=Kid.shared(); }catch(e){} return this.KEY+(sh ? ":"+((Raid.pick && Raid.pick.id) || Raid.me || "") : ""); },
  done(){ try{ return !!localStorage.getItem(this.key()); }catch(e){ return true; } },
  ST:[
    {t:'🎓 <b>레이드 연습</b>!<br><small>연습이라 맞아도 괜찮아요 · 선생님이 시작하면 바로 진짜로 바뀌어요</small>', btn:"시작 ▶"},
    {t:'보스가 🔮 <b>주문</b>을 외워요 (보라 막대)<br>뜻에 맞는 <b>단어 카드</b>를 톡! = ✨ 스킬', wait:"hit"},
    {t:'⚔️ <b>공격</b> 단추 = ⚡ 에너지로 때리기<br><small>정답을 맞히면 ⚡ 가 다시 차요</small>', wait:"basic", hot:"atk"},
    {t:'보스가 땅을 내리쳐요! 👣<br>내 발밑 <b>빨간 그림자</b> → ◀ ▶ <b>옆 칸</b>으로 피해요', atk:"slam", hot:"mv"},
    {t:'🌊 <b>휩쓸기</b>! 빨간 띠가 오른쪽 두 칸을 쓸어요<br>◀ <b>맨 왼쪽 칸</b>으로 피해요 <small>(🛡 로 막아도 돼요)</small>', atk:"sweep", hot:"mv"},
    {t:'🔮 <b>공 3개</b>가 날아와요<br>공이 몸에 <b>닿는 순간</b> 🛡 <b>막기</b>!', atk:"burst", hot:"sh"},
    {t:'🎭 <b>가짜 카드</b>! 철자가 틀린 카드가 섞였어요<br>잘 보고 진짜를 톡!', dis:"fake", wait:"hit"},
    {t:'준비 끝! 🎉<br><small>🔮 주문 막대가 다 차면 💥 주문 폭발 — 그 전에 맞혀요 · 방해 주문(🌀 섞기 · 🌑 어둠 · 🧊 얼음 …)도 있어요</small>', btn:"끝 ✔"}],
  words(){ return ["apple","cat","dog","sun","fish","book","ball","milk","bird","car","tree","hat"].map(en=>WORD_BANK.find(w=>w.en===en && w.ko)).filter(Boolean); },
  open(){ if(Arena.o && !Arena.o.tut) return; this.close(true); const ws=this.words(), boss=(()=>{ try{ return Raid.rb(); }catch(e){ return BOSS_LINE[0]; } })(), T=this; let hp=3000;
    this._man=!!BossLive.manual; BossLive.manual=true;
    const o=this.o={tut:true, practice:true, boss, name:"연습", book:"g34", hp:()=>({hp, max:3000}), me:()=>'<b>🎓 연습</b>',
      hit:()=>{ hp=Math.max(400, hp-25); T.ev("hit"); return 25; }, basic:()=>{ hp=Math.max(400, hp-4); T.ev("basic"); return 4; }, miss:()=>{},
      onHit:()=>{ T.hurt++; }, onOk:()=>{},
      q:()=>{ const w=ws[Math.floor(Math.random()*ws.length)], ds=shuffle(ws.filter(x=>x.en!==w.en)).slice(0,2); setTimeout(()=>{ if(Arena.o===o && Arena.cast){ Arena.cast.dur=1e9; Arena.cast.disAt=[1e15]; } }, 0); return {w, ko:w.ko, emo:w.emoji||"", opts:shuffle([w].concat(ds)), ko2:true}; },
      onX:()=>T.close(true)};
    Arena.open(o);
    const d=document.createElement("div"); d.id="rtBox"; d.innerHTML='<p id="rtT"></p><div class="rtB"><button id="rtGo"></button><button class="rtSkip" id="rtSkip">건너뛰기</button></div>'; document.body.appendChild(d);
    $("rtGo").onclick=()=>{ try{ SFX.click(); }catch(e){} this.step(this.s+1); }; $("rtSkip").onclick=()=>this.close(true);
    clearInterval(this.iv); this.iv=setInterval(()=>this.tick(), 200); this.step(0); },
  step(i){ if(i>=this.ST.length) return this.close(true); this.s=i; this.tries=0; this.res=null; const S=this.ST[i]; this.show(S.t, S.btn); this.hot(S.hot);
    if(S.dis) setTimeout(()=>{ try{ if(this.o && this.o===Arena.o && Arena.q && !Arena.q.done) Arena.disrupt(S.dis); }catch(e){} }, 500);
    if(S.atk) setTimeout(()=>{ if(this.o && this.s===i) this.fire(); }, 700); },
  show(t, btn){ const T=$("rtT"), g=$("rtGo"); if(!T || !g) return; T.innerHTML=t; g.hidden=!btn; if(btn) g.textContent=btn; },
  hot(k){ document.querySelectorAll("#bpCtl .rtHot").forEach(e=>e.classList.remove("rtHot")); const sel={mv:'[data-bp="L"],[data-bp="R"]', sh:'[data-bp="shield"]', atk:'[data-bp="atk"]'}[k]; if(sel) document.querySelectorAll("#bpCtl "+sel).forEach(e=>e.classList.add("rtHot")); },
  fire(){ const S=BossLive.S, st=this.ST[this.s]; if(!S || !st || !st.atk) return; this.hurt=0;
    if(S.A){ BossLive.clear(); S.A=null; }
    if(st.atk==="sweep" && S.pos===0){ S.pos=1; BossLive.place(S); try{ Arena.lanes(); }catch(e){} }
    const L0=S.lead; S.lead=2400; BossLive.launch(performance.now(), st.atk); S.lead=L0; this.res=S.A; },
  good(i, ms){ this.show('잘했어요! 👍', null); try{ SFX.tone(990,.1,"triangle",.05,1480); }catch(e){} setTimeout(()=>{ if(this.o && this.s===i && this.o===Arena.o) this.step(i+1); }, ms||1000); },
  ev(k){ const S=this.ST[this.s]; if(S && S.wait===k) this.good(this.s, 900); },
  tick(){ if(!this.o) return; if(Arena.o!==this.o){ this.close(false); return; }   // 선생님이 시작 → 진짜 아레나
    const S=BossLive.S, st=this.ST[this.s]; if(!st || !st.atk || !this.res || !S || S.A===this.res) return;
    const ok=this.hurt===0 || (st.atk==="burst" && this.hurt<=1), i=this.s; this.res=null;
    if(ok) this.good(i, 1100);
    else if(++this.tries>=3){ this.show('괜찮아요! 진짜 싸움에서 또 해 봐요', null); setTimeout(()=>{ if(this.o && this.s===i) this.step(i+1); }, 1500); }
    else { this.show('앗! 다시 해 봐요 💪<br><small>'+st.t.split("<br>")[1].replace(/<[^>]+>/g,"")+'</small>', null); setTimeout(()=>{ if(this.o && this.s===i) this.fire(); }, 1600); } },
  close(arena){ clearInterval(this.iv); const d=$("rtBox"); if(d) d.remove(); this.hot(null);
    if(this.o){ BossLive.manual=this._man; try{ localStorage.setItem(this.key(), "1"); }catch(e){} if(arena && Arena.o===this.o) Arena.close(); }
    this.o=null; this.res=null; try{ Raid.drawKid(); }catch(e){} }
};
/* (v409) 🧑 캐릭터 고르기 · 🏃 다시 달리기 */
addEventListener("click", e=>{ const t=e.target; if(!t || !t.closest) return; const b=t.closest("[data-chpick]"); if(b){ Battle.setChar(b.dataset.chpick); return; }
  if(t.closest("[data-btrerun]")){ const B=Battle; if(B.role!=="kid" || !B.isRun() || B.st().s!=="run" || B.left()<=8000) return; try{ SFX.click(); }catch(er){} B._raced=0; RunRace.start(); } });
/* =====================================================================
   (v410) 📺 TV 실시간 중계 — 사용자: "실시간 중계치고는 너무 수수해 내 TV 화면이"
   선생님 TV(교실 배틀 · 달리기 레이스 · 깃발 레이스 · 수업 레이드) 위에 방송 층 하나:
   · 아래 자막 바 = ● LIVE · 🎙 해설 한 줄 (들어옴 · 시작 · 역전 · 연속 정답 · 번개 · TOP3 진입 · 남은 시간 · 1·2등 점수 차 …) · 👀 참가 수
   · 가운데 큰 알림 (👑 역전! · ⏱ 1분 · 🔥 마지막 30초 · 10초 카운트다운 · 🏆 우승) + 효과음 · 꽃가루
   · 위 무대 조명 (아주 옅게) — 아이 이름·점수는 가리지 않음 (중계 바만큼 화면을 위로)
   데이터만 받음: feed({key, s, P:{id:{n,sc,tm}}, left, dbl, unit, tn(팀 이름), hp}) — 잘못된 말이나 틀린 아이 이름은 말하지 않음 (칭찬만) */
var TvCast = {
  el:null, key:null, prev:null, q:[], cur:null, curT:0, idleT:0, cd:-1, said:{}, gain:{}, lastS:"", _fT:0,
  mount(){ if(this.el && this.el.isConnected) return; const d=document.createElement("div"); d.id="tvCast";
    d.innerHTML='<div class="tcBeams"><i></i><i></i></div><div class="tcFlash" id="tcFlash"></div>'
      +'<div class="tcBar"><span class="tcLive"><i></i>LIVE</span><span class="tcMic">🎙</span><div class="tcMsg"><span id="tcMsg"></span></div><span class="tcView" id="tcView"></span></div>';
    document.body.appendChild(d); document.body.classList.add("tcOn"); this.el=d; },
  stop(){ if(this.el) this.el.remove(); this.el=null; document.body.classList.remove("tcOn"); this.key=null; this.prev=null; this.q=[]; this.cur=null; this.said={}; this.gain={}; this.cd=-1; this.lastS=""; },
  /* 자막 줄 = {t, at, k} — 8초 넘게 못 나간 말은 버림 · 같은 종류(k)는 새것만 (역전이 몰려도 한 줄) */
  say(t, pri, k){ if(!t) return; const it={t, at:Date.now(), k:k||""}; if(k) this.q=this.q.filter(x=>x.k!==k); if(pri) this.q.unshift(it); else this.q.push(it); if(this.q.length>5) this.q.splice(pri?5:0, this.q.length-5); },
  flash(t, cls, ms){ const f=$("tcFlash"); if(!f) return; f.className="tcFlash"; f.innerHTML='<b>'+t+'</b>'; void f.offsetWidth; f.className="tcFlash on "+(cls||""); clearTimeout(this._fT); this._fT=setTimeout(()=>{ if(f.isConnected) f.className="tcFlash"; }, ms||1900); },
  ding(k){ try{ if(k==="lead"){ SFX.tone(784,.12,"triangle",.06,1046); setTimeout(()=>SFX.tone(1046,.18,"triangle",.06,1568), 120); }
    else if(k==="tick") SFX.tone(880,.06,"square",.03,880); else if(k==="go"){ SFX.tone(523,.1,"triangle",.06,784); setTimeout(()=>SFX.tone(784,.2,"triangle",.06,1046), 110); }
    else if(k==="win"){ [523,659,784,1046].forEach((f,i)=>setTimeout(()=>SFX.tone(f,.22,"triangle",.06,f*1.5), i*130)); } }catch(e){} },
  nm(x){ return Raid.esc(String((x&&x.n)||"").slice(0,10)); },
  rank(P){ return Object.keys(P).sort((a,b)=>(P[b].sc|0)-(P[a].sc|0) || String(a).localeCompare(String(b))); },
  feed(o){ if(!o) return; this.mount(); const now=Date.now(), P=o.P||{}, ids=Object.keys(P), unit=o.unit||"점";
    if(o.key!==this.key){ this.key=o.key; this.prev=null; this.q=[]; this.said={}; this.gain={}; this.cd=-1; this.lastS=""; }
    const v=$("tcView"); if(v) v.textContent="👀 "+ids.length+"명 참가";
    const pv=this.prev, R=this.rank(P), top=R[0], s=o.s;
    if(s!==this.lastS){ const was=this.lastS; this.lastS=s;
      if(s==="run" && was){ this.said.go=now; this.flash("🏁 시작!", "go", 1300); this.ding("go"); this.say("🏁 시작했어요! 첫 정답은 누가 될까요?", 1); }
      if(s==="end" && was){ this.q=[]; this.cur=null; const w=o.win || (top && P[top] && (P[top].sc|0)>0 ? this.nm(P[top]) : ""), t=o.endT || (w ? "🏆 "+w+" 우승!" : ""); if(t){ this.flash(t, "win", 3200); this.ding("win"); try{ confetti(); }catch(e){} this.say(t+" 모두 정말 잘했어요 👏", 1); } } }
    if(s==="wait"){ if(pv){ const nw=ids.filter(k=>!pv.P[k]); if(nw.length) this.say("🙋 "+this.nm(P[nw[0]])+(nw.length>1?" 외 "+(nw.length-1)+"명":"")+" 입장!"); }
      if(!this.q.length && !this.cur && now-this.idleT>6500){ this.idleT=now; this.say(ids.length ? "⏳ "+ids.length+"명이 기다려요 — 곧 시작합니다!" : "📺 방 번호 "+Raid.esc(o.room||"")+" 로 들어와요!"); } }
    if(s==="run" && pv && pv.s==="run"){
      const pr=pv.R, pt=pr[0];
      if(top && top!==pt && (P[top].sc|0)>0 && (!pt || !P[pt] || (P[top].sc|0)>(P[pt].sc|0))){ const n=this.nm(P[top]), fst=!pt || !(pv.P[pt] && (pv.P[pt].sc|0)>0); if(now-(this.said.lead||0)>6000 && now-(this.said.go||0)>12000){ this.said.lead=now; this.flash(fst ? "👑 "+n+" 먼저 1등!" : "👑 역전! "+n+" 1등!", "lead"); this.ding("lead"); } this.say(fst ? "👑 "+n+" 첫 1등! 따라잡아 봐요!" : "👑 역전! "+n+" 1등 · "+this.nm(pv.P[pt])+" 추월!", 1, "lead"); }
      ids.forEach(k=>{ const a=P[k].sc|0, b=pv.P[k] ? pv.P[k].sc|0 : 0; if(a<=b) return; const g=a-b, L=(this.gain[k]=(this.gain[k]||[]).filter(t=>now-t<14000)); L.push(now);
        if(g>=45 && now-(this.said["z"+k]||0)>8000){ this.said["z"+k]=now; this.say("⚡ "+this.nm(P[k])+" +"+g+unit+"! 번개 한 방!"); }
        else if(L.length>=3 && now-(this.said["s"+k]||0)>15000){ this.said["s"+k]=now; this.say("🔥 "+this.nm(P[k])+" 연속 정답 행진!"); }
        const ri=R.indexOf(k), rp=pr.indexOf(k); if(ri>=1 && ri<=2 && (rp<0 || rp>2) && now-(this.said["t"+k]||0)>10000){ this.said["t"+k]=now; this.say("🚀 "+this.nm(P[k])+" TOP 3 진입! 지금 "+(ri+1)+"등"); } });
      if(o.left!=null && !o.noLimit){ const l=o.left;
        if(l<=60500 && l>50000 && !this.said.m1){ this.said.m1=1; this.flash("⏱ 1분 남았어요!", "time"); this.say("⏱ 1분 남았어요 — 마지막 힘을!", 1); }
        if(o.dbl && !this.said.dbl){ this.said.dbl=1; this.flash("🔥 마지막 30초 — 점수 2배!", "hot", 2200); this.ding("lead"); this.say("🔥 지금부터 점수 2배! 뒤집을 수 있어요!", 1); }
        const c=Math.ceil(l/1000); if(c<=10 && c>=1 && c!==this.cd){ this.cd=c; this.flash(String(c), "cd", 900); this.ding("tick"); } }
      if(o.hp!=null && o.hp>0){ const H=[[0.5,"💥 보스 체력 절반!"],[0.25,"⚠️ 보스 체력 25%! 거의 다 왔어요!"],[0.1,"🔥 보스가 비틀거려요! 10% 남았어요!"]].filter(([p])=>o.hp<=p && !this.said["h"+p]); H.forEach(([p])=>this.said["h"+p]=1); const L0=H[H.length-1]; if(L0){ this.flash(L0[1], "hot", 2000); this.say(L0[1], 1, "hp"); } }   /* (v536) 한 번에 여러 단계를 넘으면 가장 낮은 것 하나만 · 쓰러진 뒤엔 안 함 */
      if(!this.q.length && !this.cur && now-this.idleT>7000 && top && (P[top].sc|0)>0){ this.idleT=now; const L=[];
        const a=R[1]; if(a){ const gap=(P[top].sc|0)-(P[a].sc|0); L.push(gap===0 ? "🤝 "+this.nm(P[top])+" · "+this.nm(P[a])+" 공동 1등!" : gap<=20 ? "😮 1등 "+this.nm(P[top])+" · 2등 "+this.nm(P[a])+" — 겨우 "+gap+unit+" 차이! 박빙!" : "👑 1등 "+this.nm(P[top])+" ("+(P[top].sc|0)+unit+") — 2등과 "+gap+unit+" 차이"); }
        if(o.teams && o.teams.length>1){ const T=o.teams.slice().sort((x,y)=>y.v-x.v); L.push(T[0].v===T[1].v ? "🤝 "+T.map(t=>t.n).join(" · ")+" 동점!" : "🏁 "+T[0].n+" 앞서는 중! "+T[1].n+"이 따라가요"); }
        L.push("🏃 "+ids.length+"명이 함께 "+(o.run?"달리는":"푸는")+" 중 — 누구든 뒤집을 수 있어요!");
        if(o.left!=null && !o.noLimit && o.left>65000) L.push("⏱ 남은 시간 "+Raid.mmss(o.left));
        this.say(L[Math.floor(Math.random()*L.length)]); } }
    this.prev={s, P:JSON.parse(JSON.stringify(P)), R};
    // 자막 바: 한 줄씩 (최소 2.8초)
    if(this.cur && now-this.curT<2800) return; this.q=this.q.filter(x=>now-x.at<8000); const it=this.q.shift(); if(!it){ return; } const t=it.t;
    this.cur=t; this.curT=now; const m=$("tcMsg"); if(m){ m.textContent=""; m.innerHTML=t; m.classList.remove("in"); void m.offsetWidth; m.classList.add("in"); }
    clearTimeout(this._cT); this._cT=setTimeout(()=>{ this.cur=null; }, 2800); }
};
/* 레이드 화면 누르기 */
addEventListener("click", e=>{ const t=e.target; if(!t || !t.closest || !t.closest("#scRaid")) return;
  const k=t.closest("[data-rdk]"); if(k){ Raid.answer(+k.dataset.rdk); return; }
  const b=t.closest("[data-rdb]"); if(b){ Raid.bubble(b.dataset.rdb); return; }
  const h=t.closest("[data-rdh]"); if(h){ Raid.hostAct(h.dataset.rdh); return; }
  const s=t.closest("[data-rdsay]"); if(s){ try{ DexDet.say(s.dataset.rdsay); }catch(er){} return; }
  if(t.closest("[data-rdtut]")){ try{ SFX.click(); }catch(er){} RaidTut.open(); return; }
  if(t.closest("[data-rd='leave']")){ const s=Raid.st().s; if(Raid.role==="host" && (s==="run" || s==="pause") && !confirm("레이드를 끝내고 닫을까요?\n(아이들 화면에 시상식이 나와요)")) return; Raid.leave(); return; }   // (v322) 멈춤 중에도 묻기 · 닫으면 끝
});
/* 아이 입장 창 */
var RaidJoin = {
  open(re){ HyBoss.start(); if(!re){ const had=Object.keys(HyBoss.kids()).length>0; HyBoss.refresh(true).then(()=>{ if($("rdJoin") && had!==(Object.keys(HyBoss.kids()).length>0)){ const v=($("rdRoomIn")||{}).value||""; this.close(); this.open(1); try{ $("rdRoomIn").value=v; }catch(e){} } }); }
    let nm=""; try{ nm=localStorage.getItem("hyeng_raid_name")||localStorage.getItem("hyeng_nick")||""; }catch(e){} if(/^PLAYER$/i.test(nm)) nm="";
    let sh=false; try{ sh=Kid.shared(); }catch(e){}
    const roster=Object.keys(HyBoss.kids()).length>0, me=sh ? null : Kid.get(); this.pick=me; this.cls=null; const last=this.last();   // (v383) 공용 패드는 지난 아이 이름을 미리 고르지 않음 (다른 아이가 그 이름으로 들어가지 않게)
    const d=document.createElement("div"); d.className="rdJoin"; d.id="rdJoin";
    /* (v382) 사용자: 교실 배틀 입장이 번거로움 (방 번호는 비밀번호라 그대로 넣어야 함) → 이름을 먼저(명단·지난 이름 기억) · 번호는 큰 숫자판 · 4자리를 다 누르면 바로 들어감 */
    d.innerHTML='<div class="rdJoinIn"><b>🎮 수업 게임 <small>배틀 · 레이드 · 보드</small></b>'+(last?'<button class="kpMe" data-rj="back">↩ 방 '+Raid.esc(last.r)+' 다시 들어가기</button>':'')
      +(me && Kid.personal() && !me.tmp ? '<p>① 👤 <b>'+Raid.esc(me.n)+'</b> <small>(내 기기 — 이름 고르기 없음)</small></p>'   /* (v478) 📱 */
        : roster ? '<p>① 우리 반 → 내 이름</p><div id="rjPick">'+this.pickHtml()+'</div><button class="rjWho" id="rdWho" data-rj="who">🙋 내 이름이 없어요</button>'
        : '<p>① 내 이름 <small>(같이 쓰는 패드면 꼭 바꿔요)</small></p><input id="rdNameIn" maxlength="10" value="'+Raid.esc(nm)+'" placeholder="이름" autocomplete="off">')
      +'<p>② 선생님 화면의 방 번호 4자리</p><input id="rdRoomIn" inputmode="none" maxlength="4" placeholder="0000" autocomplete="off">'
      +'<div class="rjPad">'+["1","2","3","4","5","6","7","8","9","⌫","0","✓"].map(k=>'<button class="rjK'+(k==="✓"?' go':k==="⌫"?' bk':'')+'" data-rjk="'+k+'">'+k+'</button>').join('')+'</div>'
      +'<div class="adMsg" id="rdJoinMsg"></div><div class="stTwo"><button class="stLater" data-rj="x">닫기</button><button class="stCheck go" data-rj="go">들어가기 ▶</button></div>'
      +'<div class="rjBd"><button data-rj="bdhost">🎲 친구랑 보드게임 <b>방 만들기</b><small>친구들이 내 방 번호로 들어와요 · 2~'+BoardTV.KIDMAX+'명</small></button>'+(BoardKid.padOn() ? '<button data-rj="bdpad">🪑 한 패드로 같이<small>패드 하나에 2~4명</small></button>' : '')+'</div></div>';   /* (v448) */
    document.body.appendChild(d); },
  /* (v383) 사용자: 공용 패드라 이름 고르기를 많이 씀 → 창 안에서 반을 누르면 그 반 아이 이름이 바로 나옴 (지금 수업 반 · 내 반이 먼저 열림) */
  groups(){ const T=HyBoss.teams(), K=HyBoss.kids(), dup={}; try{ HyBoss.dupNoClass().forEach(k=>{ dup[k]=1; }); }catch(e){}
    const gOf=k=>T[K[k].t] ? K[k].t : "_", G={}; Object.keys(K).forEach(k=>{ if(dup[k]) return; (G[gOf(k)]=G[gOf(k)]||[]).push(k); });
    Object.keys(G).forEach(t=>G[t].sort((a,b)=>HyBoss.plainN(K[a].n).localeCompare(HyBoss.plainN(K[b].n)))); return G; },
  pickHtml(){ const T=HyBoss.teams(), K=HyBoss.kids(), G=this.groups(), ks=Object.keys(T).filter(t=>G[t]).concat(G._ ? ["_"] : []), pt=Kid.padT(), me=this.pick;
    let sk=null; try{ sk=Kid.shared() ? Kid.get() : null; }catch(e){}   /* (v672) 공용 패드: 방금(20분 안) 고른 아이의 반을 먼저 펼침 · 이름은 미리 고르지 않음 (v383) */
    if(!this.cls || !G[this.cls]) this.cls = (me && G[me.t] && G[me.t].indexOf(me.id)>=0) ? me.t : (sk && G[sk.t] && G[sk.t].indexOf(sk.id)>=0) ? sk.t : (sk && G._ && G._.indexOf(sk.id)>=0) ? "_" : (pt && G[pt]) ? pt : ks[0];
    const nm=t=>t==="_" ? "반 없음" : ((T[t].e||"")+" "+T[t].n).trim();
    return '<div class="rjCls">'+ks.map(t=>'<button class="rjC'+(t===this.cls?' on':'')+(t===pt?' now':'')+'" data-rjc="'+Raid.esc(t)+'">'+Raid.esc(nm(t))+(t===pt?' <small>수업 중</small>':'')+'</button>').join('')+'</div>'
      +'<div class="rjKids">'+(G[this.cls]||[]).map(k=>'<button class="rjN'+(me && me.id===k?' on':'')+'" data-rjn="'+Raid.esc(k)+'">'+Raid.esc(HyBoss.plainN(K[k].n))+'</button>').join('')+'</div>'; },
  drawPick(){ const d=$("rjPick"); if(d) d.innerHTML=this.pickHtml(); },
  /* (v382) 숫자판 — 4자리를 다 누르면 이름이 있을 때 바로 들어가기 */
  key(k){ const ri=$("rdRoomIn"); if(!ri) return; let v=String(ri.value||"").replace(/\D/g,"");
    if(k==="⌫") v=v.slice(0,-1); else if(k==="✓"){ const g=document.querySelector("[data-rj=go]"); if(g) g.click(); return; } else if(v.length<4) v+=k;
    ri.value=v; try{ SFX.click(); }catch(e){}
    if(v.length===4){ const ni=$("rdNameIn"), named = ni ? !!String(ni.value||"").trim() : !!this.pick; if(named){ const g=document.querySelector("[data-rj=go]"); if(g) setTimeout(()=>g.click(), 120); } } },
  close(){ const d=$("rdJoin"); if(d) d.remove(); },
  /* (v322) 마지막으로 들어간 방 (3시간) — 새로고침·튕김 뒤 「↩ 다시 들어가기」 */
  LK:"hyeng_raid_last",
  saveLast(r){ try{ if(r) localStorage.setItem(this.LK, JSON.stringify({r:String(r), at:Date.now()})); else localStorage.removeItem(this.LK); }catch(e){} },
  last(){ try{ const v=JSON.parse(localStorage.getItem(this.LK)); return v && /^\d{4}$/.test(v.r) && Date.now()-(v.at||0)<3*3600e3 ? v : null; }catch(e){ return null; } }
};
/* (v753) 0-2d: 게스트 잠금(acct.js AcctLock.wrap)은 켤 때 대역 RaidJoin.open 을 감쌈 → 진짜 RaidJoin 이 들어오면(js/class.js) 진짜를 다시 감쌈
   (자동 시험 미리 넣기처럼 acct.js 보다 먼저 돌면 AcctLock 이 아직 없어 그냥 지나감 · _acLk 표시로 두 번 안 감쌈) */
try{ if(window.AcctLock) AcctLock.wrap(); }catch(e){}
/* (v322) 📺 선생님 TV 방 번호 — 새로고침·실수로 닫아도 관리 ⚔️ 탭에서 「다시 열기」 (이 탭 sessionStorage + 3시간 localStorage) */
var TvRoom = { K:"hyeng_tv_room",
  save(k, r){ const v = k ? JSON.stringify({k, r:String(r), at:Date.now()}) : null; [sessionStorage, localStorage].forEach(s=>{ try{ v ? s.setItem(this.K, v) : s.removeItem(this.K); }catch(e){} }); },
  get(){ for(const s of [sessionStorage, localStorage]){ try{ const v=JSON.parse(s.getItem(this.K)); if(v && v.r && Date.now()-(v.at||0)<3*3600e3) return v; }catch(e){} } return null; },
  /* 방이 아직 있으면 듣기만 다시 (방을 새로 쓰지 않음 — 아이들 점수 그대로) */
  open(){ const v=this.get(); if(!v) return Promise.resolve(false);
    /* (v440) 점검: 📺 보드 수업판은 판이 TV 기억에만 있어 이어 갈 수 없음 → 패드에 「끝났어요」를 보내고 새로 만들게 (전에는 레이드 방으로 착각, 패드는 옛 카드에 멈춤) */
    if(v.k==="board"){ try{ FB.update("/battle/"+v.r+"/st", {s:"end", bye:1, end:null, req:null, mg:null}); }catch(e){} this.save(null); return Promise.resolve(false); }
    const base=(v.k==="battle"?"/battle/":"/raids/")+v.r;
    return FB.get(base+"/st").then(st=>{ if(!st){ this.save(null); return false; } if(v.k==="battle") Battle.reopen(v.r); else Raid.reopen(v.r); return true; }).catch(()=>false); }
};
/* (v395) 사용자: 관리 화면 편하게 + 기능 — 📡 수업 중 리모컨. TV 기기(방을 만든 기기)가 /hy/roster/live/<방> 에 방을 적고(만들 때 · 상태가 바뀔 때만 — 아이 기기도 명단을 들으니 자주 안 씀)
   선생님 폰은 그 목록으로 방을 보고 /battle·/raids 를 들어 아이·점수·남은 시간을 봄. 단추는 cmd {c, at} 로 적고 TV 기기 tick 이 받아 hostAct 그대로 (같은 동작 · 규칙 안 바꿈) */
var LiveRoom = {
  P:r=>"/hy/roster/live/"+r,
  put(room, k, o){ try{ FB.set(this.P(room), Object.assign({k, at:Date.now(), s:"wait"}, o||{})); }catch(e){} },
  end(room){ try{ FB.set(this.P(room), null); }catch(e){} },
  cmd(room, c){ return FB.update(this.P(room), {cmd:{c, at:Date.now()}}); },
  /* TV 기기 tick — 상태가 바뀌면 적고, 새 명령이 오면 돌려줌 (한 번만) */
  sync(host, st){ const room=host.room; if(!room) return null; const L=((HyBoss.R||{}).live||{})[room];
    if(st && st.s && host._lvS!==st.s && L){ host._lvS=st.s; FB.update(this.P(room), {s:st.s, sa:Date.now()}); }
    const c=L && L.cmd; if(!c || !c.at || c.at<=(host._cmdAt||0)) return null; host._cmdAt=c.at; FB.update(this.P(room), {cmd:null}); return c.c; },
  list(){ const L=(HyBoss.R||{}).live||{}; return Object.keys(L).filter(r=>/^\d{4}$/.test(r) && L[r] && Date.now()-(L[r].at||0)<3*3600e3).map(r=>Object.assign({r}, L[r])).sort((a,b)=>(b.at||0)-(a.at||0)); }
};
addEventListener("click", e=>{ const t=e.target; if(!t || !t.closest) return; const pk=t.closest("[data-rjk]"); if(pk){ RaidJoin.key(pk.dataset.rjk); return; }
  const pc=t.closest("[data-rjc]"); if(pc){ RaidJoin.cls=pc.dataset.rjc; RaidJoin.drawPick(); try{ SFX.click(); }catch(er){} return; }   // (v383) 반 누르면 그 반 이름
  const pn=t.closest("[data-rjn]"); if(pn){ const id=pn.dataset.rjn, K=HyBoss.kids(); if(!K[id]) return; const v={id, n:HyBoss.plainN(K[id].n), t:K[id].t||"all", pk:Date.now()}; Kid.set(v); RaidJoin.pick=v; RaidJoin.drawPick(); try{ SFX.select(); }catch(er){}
    const ri=$("rdRoomIn"); if(ri && /^\d{4}$/.test(ri.value||"")){ const g=document.querySelector("[data-rj=go]"); if(g) setTimeout(()=>g.click(), 150); } return; } const j=t.closest("[data-rj]"); if(!j) return;
  if(j.dataset.rj==="x"){ RaidJoin.close(); return; }
  if(j.dataset.rj==="bdhost"){ const ni=$("rdNameIn"), n=ni ? (ni.value||"").trim() : ""; const who = ni ? (n ? {id:Raid.idOf(n), n} : null) : RaidJoin.pick; if(!who){ $("rdJoinMsg").textContent="① 내 이름을 먼저 골라요"; return; } try{ SFX.select(); }catch(er){} BoardKid.host(who); return; }
  if(j.dataset.rj==="bdpad"){ try{ SFX.select(); }catch(er){} BoardKid.pad(); return; }
  if(j.dataset.rj==="back"){ const v=RaidJoin.last(), ri=$("rdRoomIn"); if(v && ri){ ri.value=v.r; const g=document.querySelector("[data-rj=go]"); if(g) g.click(); } return; }
  if(j.dataset.rj==="who"){ KidPick.open(v=>{ RaidJoin.pick=v; const b=$("rdWho"); if(b){ b.innerHTML='👤 '+Raid.esc(v.n)+' <small>(바꾸기)</small>'; b.classList.add("on"); } }); return; }
  const r=($("rdRoomIn").value||"").trim(), ni=$("rdNameIn"), n=ni ? (ni.value||"").trim() : "";
  if(!/^\d{4}$/.test(r)){ $("rdJoinMsg").textContent="방 번호 4자리를 넣어요"; return; }
  if(!ni && !RaidJoin.pick){ $("rdJoinMsg").textContent="내 이름을 골라요"; return; } if(ni && !n){ $("rdJoinMsg").textContent="이름을 넣어요"; return; }
  const who = ni ? n : RaidJoin.pick, msg=$("rdJoinMsg"); if(RaidJoin._busy) return; RaidJoin._busy=1; msg.textContent="방 찾는 중…";
  /* (v305) 방이 정말 있는지 보고 들어감 · 레이드와 배틀 번호가 같으면 더 최근에 만든 쪽 */
  FB.ready().then(m=>{ if(m!=="fb" && !window.HY_FB_LOCAL) return [null,null,"off"]; return Promise.all([FB.get("/battle/"+r+"/cfg"), FB.get("/raids/"+r+"/cfg"), FB.get("/raids/"+r+"/st")]); }).then(([bc, rc, rs])=>{ RaidJoin._busy=0;
    if(rs==="off"){ msg.textContent="📡 인터넷(학원 서버)에 연결이 안 돼요 — 와이파이를 확인해요"; return; }
    const rm = rc ? (rc.made || (rs && rs.made) || 0) : -1, bm = bc ? (+bc.made||0) : -1;   // (v322) made|0 은 32비트로 잘려 엉뚱한 수가 됨 (밀리초 시각)
    if(rm<0 && bm<0){ msg.textContent="방 번호를 다시 확인해요 (선생님 화면의 4자리)"; return; }
    const bt = bm>rm, made = bt ? bm : rm;
    if(made>0 && Date.now()-made>3*3600e3){ msg.textContent="끝난 방이에요 · 선생님 화면의 새 번호를 넣어요"; if((RaidJoin.last()||{}).r===r) RaidJoin.saveLast(null); return; }   // (v322) 3시간 지난 방
    const nm = typeof who==="object" ? String(who.n||"") : String(who).slice(0,10), myId = typeof who==="object" ? who.id : Raid.idOf(nm), dv=Raid.dev();
    /* (v322) 같은 이름이 다른 기기에서 30초 안에 접속 중이면 막음 (두 기기가 한 아이 점수를 번갈아 덮어쓰던 것) · 내 기기 새로고침은 그대로 */
    RaidJoin._busy=1; return FB.get((bt?"/battle/":"/raids/")+r+"/p").then(P=>{ RaidJoin._busy=0; P=P||{};
      const dup=Object.keys(P).some(k=>{ const p=P[k]||{}; if(!(k===myId || (typeof who!=="object" && p.n===nm))) return false; if(p.dv ? p.dv===dv : k===myId) return false; return Math.abs(Date.now()-(p.at||0))<30000; });
      if(dup){ msg.textContent="이미 들어온 이름이에요 · 내 이름이 맞는지 확인해요"; return; }
      RaidJoin.close(); RaidJoin.saveLast(r); if(typeof who!=="object") try{ localStorage.setItem("hyeng_raid_name", nm); }catch(e){}   // (v382) 이름 기억
      if(bt){ const pk = typeof who==="object" ? who : {id:myId, n:who, t:""}; if(bc && bc.k==="board") BoardPad.join(r, pk); else Battle.join(r, pk); }   // (v433) 📺 파티 보드 수업판   // (v304) 교실 배틀 방이면 배틀로
      else Raid.join(r, who); }); }).catch(()=>{ RaidJoin._busy=0; msg.textContent="다시 눌러 주세요"; }); });
/* (v305) 비어 있는 방 번호 (레이드·배틀 둘 다 3시간 안에 안 쓴 번호) */
function freeRoom(){ const old=x=>!x || !(x.made>0) || Date.now()-x.made>3*3600e3;
  const one=n=>{ const r=String(1000+Math.floor(Math.random()*9000));
    return Promise.all([FB.get("/raids/"+r+"/cfg"), FB.get("/battle/"+r+"/cfg")]).then(([a,b])=>{
      const del=[]; if(a && old(a)) del.push(FB.set("/raids/"+r, null)); if(b && old(b)) del.push(FB.set("/battle/"+r, null));   // (v322) 3시간 지난 방은 지움 (서버에 끝없이 쌓이지 않게) — 다 지운 뒤에 새 방을 씀
      return Promise.all(del).catch(()=>0).then(()=>(old(a) && old(b)) || n>=5 ? r : one(n+1)); }).catch(()=>r); };
  return one(0); }

/* =====================================================================
   🏫 (v304) 교실 배틀 — 5분 타임어택: 같은 단어 묶음으로 누가 많이 맞히나 (Kahoot 대신 각자 속도)
   · 선생님: 관리 화면 ⚔️ → 🏫 교실 배틀 — 책 · Stage 범위(또는 반 약한 단어) · 시간 3/5/7분 · 반 대항 → 방 번호 → TV(순위 · 달리기 트랙)
   · 아이: ⚔️ 레이드 입장(같은 창) → 방 번호 → 3·2·1 → 끝날 때까지 계속 문제
   · 점수: 맞힘 10 + 연속 보너스(2씩, 최대 +10) · 틀리면 1.5초 쉬기 · 0.7초 안에 누르면 무효 · 끝나면 참가 💎3 + 1등 2 · 2·3등 1 (v698 — 예전 5·3·2·1)
   DB /battle/<방> {cfg:{set,from,to,words,dur,team,lbl}, st:{s:wait|count|run|end, t0}, p:{아이:{n,e,t,sc,ok,ng,at}}}
===================================================================== */
/* (v389) 🏃 달리기 레이스 (사용자: 워드 게이트 러너를 대결로 · 교실 전체 + 빨강 vs 파랑 · 서로 안 보여도 머리 위에 1등·2등만 바뀌면 됨)
   교실 배틀 방(cfg.kind "run") — 선생님이 「레이스 시작」 → 아이 패드마다 같은 단어 칸·같은 난이도로 러너 출발, 같은 시간에 끝(서버 시계).
   점수는 바뀌었을 때 1.5초마다 방에 씀(FB update) · 머리 위 배지 = 지금 내 순위 / 인원 (+ 두 팀이면 우리 팀 앞섬·따라감) · 남은 시간
   하트를 다 잃으면 그 점수로 끝 → 배틀 화면에서 친구들 기다림 · 시간이 끝나면 교실 배틀과 같은 순위·💎 (두 팀: 이긴 팀 💎4 · 진 팀 💎2) */
/* (v392 시제품) 🚩 깃발 레이스 무대 — 아레나처럼 '게임 화면' (사용자: 레이드만 좋아지면 다른 대결과 차이가 너무 남)
   (사용자) 속도형 — 주자는 계속 달림 · 정답 = 가속 (빨리 맞히면 더) · 오답 = 감속 · 안 풀면 조금씩 느려짐 → 반 속도 = 반 아이들 속도 평균 → 더 멀리 간 반이 앞섬
   (사용자) 점수 맛은 그대로 — 정답 점수 = 교실 배틀과 같음 (10 + 연속 보너스 · 빨리 +3 · ⚡ 번개 문제 3배 · 🔥 마지막 30초 2배) → 그 점수만큼 가속 (점수 1 = 0.0009 칸/초)
     → 3배 문제 = 3배 가속 · 내 점수 ⭐ 위에서 올라감 · 큰 「+39 ⚡3배」 · 반 소식(누가 몇 점) 줄
   경기장: 관중석 · 붉은 트랙 2줄(뒤 = 상대 반 · 앞 = 우리 반) · 칸 번호 · ❓ 아이템 상자 · 🏁 결승 문
   문제 = 전광판 (단어 · 그림 · 철자 · 빈칸 · ⭕❌ · 📝 예문 · 💬 대화) · 정답 카드 터치 = 우리 반 깃발 주자 질주
   🎁 아이템 얻는 길 (사용자: 연속 정답 말고도 여러 가지) — 🔥 3연속 정답 · ⭐ 황금 문제(예문·대화, 가끔 다른 문제) · ❓ 우리 반이 상자 칸을 지나면 반 모두 · 🆘 2칸 넘게 뒤지면 역전 찬스
   아이템: 🚀 부스터(우리 반 +½칸) · 🛡 방패(날아오는 것 한 번 막기) · 상대 반에 던지기 = 🧊 얼음(두 번 눌러 깨기) · 🌑 어둠(눌러서 보기) · 🌀 섞기 · 🪞 거울 · 💨 바람 */
/* ═════════ (v424) 🎲 영어 보드게임 — 🪑 둘러앉기 (한 패드 2~4명) · 🏁 주사위 레이스
   사용자: "보드게임처럼 영어를 해 보는 건? 애들 문제 푸는 거" → 기획서 claude/hy-eng-plan-board.md · "유아용 보드 · 초등 보드 따로"
   · 판 두 개: 🧸 유아(k, 동화 마을) · ⚔️ 초등(e, 던전 — 성 앞까지) — 그림 = assets/board/<k|e>/ (GPT 로 만든 것 · 칸은 코드로 길 위에)
   · 차례: 문제 → 맞히면 🎲 굴리기 → 이동 → 칸: 🪜 위로 · 🛝 아래로(🛡 방패 또는 문제를 맞히면 안 미끄러짐) · ⭐ 찬스 카드 · 🔥 도전(어려운 문제 → +3)
   · 문제 = 교실 배틀과 같은 엔진(Battle.mkQ) 을 이 판의 설정으로 (책 · Stage 범위 · 문제 종류)
   · 끝: 먼저 🏆 (넘쳐도 도착) → 순위 💎 10·7·5·3 (명단에서 고른 아이만 · 하루 2판) — 이 기기 주인은 바로, 다른 아이는 🎁 배달(Gift) */
/* ═════════ (v429) 🎲 영어 파티 보드 — 사용자: "해 보는데 너무 재미가 없는데 · 요소가 너무 재미없어" → 마리오파티처럼 (사용자: "그래")
   · 한 바퀴 계속 도는 판 · 라운드(3·5·7) 동안 ⭐ 별을 가장 많이 모은 사람이 우승 (같으면 🪙 코인)
   · 🎲 는 문제 없이 그냥 굴림 — 영어는 「결정적인 순간」에만: 🔴 코인 지키기 · ⚔️ 결투 · ⭐ 별 사기 · 🎮 라운드 미니게임
   · 칸: 🔵 +3 · 🔴 −3(맞히면 안 잃음) · ⚔️ 결투(친구와 먼저 맞히기 → 이기면 5 뺏기) · ❓ 깜짝(자리 바꾸기·코인 비·바람·로빈후드·모두 선물) · 🏪 상점 · 🚩 출발(지나가면 +2)
   · ⭐ 별 = 판 위 한 칸에 떠 있음 · 지나가거나 멈추면 「코인 10 + 단어 맞히기」 → 별 1 · 가져가면 별이 다른 곳으로 날아감
   · 🎒 아이템(최대 2): 🍄 주사위 2개 · 🔒 함정(내 칸, 친구가 밟으면 코인 5) · 🔄 자리 바꾸기 · 🧲 코인 3개 끌어오기
   · 🎮 라운드 끝 미니게임: 패드 네 귀퉁이가 각자 자리(위쪽 친구는 거꾸로 보임) · 같은 문제 · 먼저 맞히면 1점 · 틀리면 그 문제는 쉬기 · 5문제 → 1등 🪙10 · 2등 5 · 3등 2
   · 마지막 🎁 보너스 별: 🧠 정답왕 · ⚔️ 결투왕 · 🪙 부자 → 역전 가능
   · 💎 = 예전처럼 순위 10·7·5·3 (명단에서 고른 아이 · 하루 2판) */
var Board = {
  SK:{
    k:{nm:"🧸 유아 판", bg:"assets/board/k/board.webp", ic:"assets/board/k/", ar:941/1672, sq:0.627, P:[[0.4818,0.7117,0.0212],[0.5563,0.7117,0.0212],[0.6279,0.6944,0.0206],[0.6929,0.6662,0.0203],[0.7482,0.6255,0.0194],[0.7911,0.5718,0.0191],[0.8203,0.5086,0.0188],[0.832,0.4413,0.0185],[0.8162,0.3724,0.0182],[0.7929,0.3091,0.0176],[0.7581,0.2546,0.0173],[0.7116,0.2122,0.017],[0.662,0.1793,0.017],[0.6102,0.1544,0.017],[0.5576,0.1401,0.0167],[0.5043,0.1329,0.0164],[0.4505,0.1374,0.0167],[0.3965,0.1524,0.0164],[0.3436,0.1741,0.017],[0.293,0.2033,0.017],[0.2453,0.2448,0.0173],[0.2082,0.2975,0.0176],[0.1848,0.3609,0.0182],[0.1828,0.4289,0.0182],[0.2032,0.4917,0.0188],[0.244,0.5503,0.0188],[0.294,0.6058,0.0194],[0.35,0.6596,0.0203],[0.4115,0.6939,0.0206]]},
    e:{nm:"⚔️ 초등 던전", bg:"assets/board/e/board.webp", ic:"assets/board/e/", ar:941/1672, sq:0.645, P:[[0.4934,0.797,0.0206],[0.5706,0.801,0.0206],[0.6464,0.7873,0.0209],[0.7163,0.7498,0.0206],[0.7746,0.7025,0.0206],[0.8279,0.6498,0.0206],[0.8748,0.5843,0.0203],[0.9027,0.5001,0.02],[0.8987,0.4098,0.0191],[0.8637,0.332,0.0188],[0.8102,0.2707,0.0185],[0.7524,0.22,0.0173],[0.6933,0.1751,0.0176],[0.6382,0.1451,0.0176],[0.5801,0.1256,0.0176],[0.5207,0.1199,0.0176],[0.4511,0.1271,0.0173],[0.3872,0.1204,0.0176],[0.3234,0.1374,0.0179],[0.2687,0.1759,0.0179],[0.2151,0.2256,0.0185],[0.1681,0.2779,0.0188],[0.1271,0.3422,0.0191],[0.1072,0.4221,0.02],[0.1261,0.5034,0.0203],[0.1724,0.5646,0.0206],[0.2281,0.6227,0.0209],[0.2888,0.6808,0.0209],[0.3509,0.7321,0.0206],[0.42,0.7762,0.0209]]}
  },
  COL:["#ff4d6d","#3fa9ff","#2fd27a","#ffc21a","#a66bff","#ff8a1a","#22c7c0","#ff6bd6"],
  QTN:{mean:"뜻·영어", pic:"그림 보고", lsn:"🔊 듣고", spell:"철자", gap:"빈칸 글자", ox:"⭕❌"},
  KN:{blue:["🔵","+3","#2f8cff"], red:["🔴","−3","#ff4d5e"], duel:["⚔️","결투","#ff8a1a"], event:["❓","깜짝","#9b6bff"], shop:["🏪","상점","#2fd27a"], start:["🚩","출발","#ffffff"]},
  /* (v447) 사용자: "상점 아이템은 너무 쓸모가 없고 버그가 너무 많아" → 별에 닿는 데 쓰는 것 4개 (🔒 함정 · 코인 자석은 뺌) */
  IT:{mush:["🍄","버섯","주사위 2개 — 멀리 가요",5], gold:["🎯","황금 주사위","1~6 중 고른 숫자만큼 — ⭐ 칸에 딱!",8], swap:["🔄","자리 바꾸기","⭐ 가까운 친구와 자리 바꾸기",8], mag:["🧲","별 자석","친구의 ⭐ 1개를 끌어와요!",18], shield:["🛡","방패","🔴 칸·결투·🧲 를 한 번 막아요 (저절로)",6], lucky:["🎁","행운 상자","열면 🪙·아이템·⭐ 중 하나!",6]},   /* (v537) 사용자: 🪙 가 쌓이기만 → 아이템 2개 더 · 🧲 28→18 · 가방 3칸 · 상점에서 ⭐ 바로 사기 · 여러 개 사기 */
  itN(k){ const I=this.IT[k]; if(!I) return ""; return k==="mush" && this.o && this.o.cfg && this.o.cfg.sk==="e" ? "버섯 물약" : I[1]; },   /* (v713) 초등 던전 판의 🍄 그림은 버섯 마개 물약 → 이름을 그림에 맞춤 */
  BAG:3, SHOPSTAR(){ return this.late() ? 15 : 25; },
  EV:[["rain","🌧️","코인 비! 🪙 +5"],["swap","🔄","친구랑 자리 바꾸기!"],["wind","🌪️","바람! 앞으로 3칸"],["robin","🏹","로빈후드! 1등에게서 🪙3"],["gift","🎁","모두에게 🪙 +2"]],
  GEMS:[10,8,8,8], DAYMAX:2,   /* (v698) ④ 판에 있던 모두 같게 + 우승 작은 덤 (예전 10·7·5·3) */ STARP:10,
  starP(){ return this.late() ? 5 : this.STARP; },   /* (v447) 막판 3라운드는 별 값 🪙5 */
  o:null,
  esc(t){ return Raid.esc(t); },
  N(){ return this.o ? this.o.N : 30; },
  /* (v430) 3D 아이콘 그림 — assets/board/<k|e>/<이름>.webp (사용자 GPT 그림 4×4 를 자름) */
  ic(n, c){ const S=(this.o && this.o.SK)||this.SK.e; if(n==="lucky") n="gift"; if(n==="shield") return '<span class="bdIc bdIcE'+(c?' '+c:'')+'">🛡</span>'; if(n==="gold") return '<img class="bdIc'+(c?' '+c:'')+'" src="'+MiniG.A(/\/k\/$/.test(S.ic)?"k":"e")+'dice_gold.webp" alt="" draggable="false">';   /* (v452) 황금 주사위 그림 */ return '<img class="bdIc'+(c?' '+c:'')+'" src="'+S.ic+n+'.webp" alt="" draggable="false">'; },
  dist(p){ const o=this.o; return o ? (o.star-p.pos+o.N)%o.N : 0; },
  /* 칸 배치 — 출발 0 · 상점 ⅓ ⅔ · 결투 3 · 깜짝 4 · 🔴 6 · 나머지 🔵 (붙지 않게 섞음) */
  layout(N){ const T=Array(N).fill("blue"); T[0]="start"; const sh=[Math.round(N/3), Math.round(2*N/3)]; sh.forEach(i=>T[i]="shop");
    const free=k=>{ const L=[], M=[]; for(let i=2;i<N-1;i++){ if(T[i]!=="blue") continue; const a=T[i-1], c=T[(i+1)%N]; if(a==="blue" && c==="blue") L.push(i); else if(a!==k && c!==k) M.push(i); } return L.length ? L : M; };
    [["duel",3],["event",4],["red",6]].forEach(([k,n])=>{ for(let j=0;j<n;j++){ const L=free(k); if(!L.length) break; T[L[Math.floor(Math.random()*L.length)]]=k; } });
    return T; },
  /* ── 설정 화면 ── */
  setup(opt){ this.close(); this._kid=!!(opt && opt.kid); const P=this.pref(), BK=Study.BOOKS, sets=[].concat(...Object.keys(BK).filter(k=>k!=="ph").map(k=>BK[k].sets)), E=x=>this.esc(x);
    try{ HyBoss.refresh(false).then(()=>{ if($("bdSetup")) this.seats(); }); }catch(e){}
    const d=document.createElement("div"); d.id="board"; d.className="bdModeSet sk-"+(P.sk||"e");
    d.innerHTML='<div class="bdSet" id="bdSetup"><div class="bdSetHd"><button class="bdX" data-bd="x" aria-label="나가기">✕</button><b>🎲 영어 파티 보드</b></div>'
      +'<div class="bdModeT"><button data-mode="pad"'+(P.mode!=="tv"?' class="on"':'')+'>🪑 한 패드<small>둘러앉아 2~4명</small></button><button data-mode="tv"'+(P.mode==="tv"?' class="on"':'')+'>📺 TV + 각자 패드<small>수업 · 개인전 / 팀전</small></button></div>'
      +'<div class="bdSetBody">'
      +'<p class="bdHow">⭐ 별을 가장 많이 모으면 우승! · ⭐ = '+this.ic("coins")+'10 + 영어 한 문제 · '+this.ic("coins")+' = 🔵 칸 · 🎮 미니게임 1등</p>'
      +'<h4>판</h4><div class="bdSk">'+Object.keys(this.SK).map(k=>'<button class="bdSkB'+((P.sk||"e")===k?' on':'')+'" data-sk="'+k+'" style="background-image:url('+this.SK[k].bg+')"><b>'+this.SK[k].nm+'</b></button>').join('')+'</div>'
      +'<h4>범위</h4><div class="bdRange"><b id="bdRangeT"></b><button data-bd="rng">바꾸기</button></div>'
      +'<div id="bdRangeE" hidden><div class="bdRow"><select id="bdSet">'+sets.map(s=>'<option value="'+s+'"'+(s===(P.set||"elem")?' selected':'')+'>'+E(Study.label(s))+'</option>').join('')+'</select></div>'
      +'<div class="bdRow"><label>Stage</label><select id="bdFrom"></select><span>~</span><select id="bdTo"></select></div></div>'
      +'<h4>길이</h4><div class="bdLen">'+[[10,"⚡ 짧게","10라운드 · 약 12분"],[15,"🙂 보통","15라운드 · 약 18분"],[20,"🔥 길게","20라운드 · 약 25분"]].map(x=>'<button data-len="'+x[0]+'">'+x[1]+'<small>'+x[2]+'</small></button>').join('')+'</div>'
      +'<select id="bdRnd" hidden><option value="10">10</option><option value="15">15</option><option value="20">20</option></select>'
      +'<div id="bdPadOnly"><h4>누가 해요? <small>명단에서 고르면 💎 를 받아요 (하루 '+this.DAYMAX+'판)</small></h4><div id="bdSeats"></div></div>'
      +'<div id="bdTvOnly"><p class="bdHow">📺 시작하면 TV에 <b>방 번호</b>가 나와요 → 아이들은 패드 첫 화면 <b>🎮 수업 게임</b>에서 번호를 넣고 이름을 골라요 · 6명이 넘으면 팀전을 추천해요</p></div>'
      +'<details class="bdMore"><summary>⚙️ 더 보기 <small>문제 종류 · 시간 · 미니게임 연습</small></summary>'
      +'<div class="bdRow bdQt">'+Object.keys(this.QTN).map(k=>'<label><input type="checkbox" class="bdQt" value="'+k+'"'+((P.qt||["mean","pic"]).indexOf(k)>=0?' checked':'')+'> '+this.QTN[k]+'</label>').join('')+'</div>'
      +'<div class="bdRow"><label>문제 시간</label><select id="bdSec"><option value="15">⏱ 15초</option><option value="25">⏱ 25초</option><option value="0">시간 없이</option></select></div>'
      +'<h4>🎮 미니게임만 해 보기 <small>위 친구들 · 코인·💎 없이 연습</small></h4><div class="bdMgTry" id="bdMgTry">'+this.mgBtns(P.sk||"e")+'</div></details>'
      +'</div><button class="bdGo" data-bd="go" id="bdGo">🎲 시작!</button></div>';
    document.body.appendChild(d); document.body.classList.add("arOn");
    $("bdSec").value=String(P.sec!=null?P.sec:15);
    /* (v433) 사용자: "설정을 쉽게" — 첫 화면 = 모드 · 판 · 범위(지난번 그대로, 「바꾸기」로 펼침) · 길이 3단추 · 나머지는 ⚙️ 더 보기 */
    const len=n=>{ $("bdRnd").value=String(n); d.querySelectorAll("[data-len]").forEach(x=>x.classList.toggle("on", +x.dataset.len===+n)); }; len([10,15,20].indexOf(+P.rounds)>=0 ? P.rounds : 15);   /* (v447) 사용자: "라운드를 늘려 줘 · 알기 전에 끝남" → 10·15·20 */
    const mode=m=>{ this._mode=m; d.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("on", x.dataset.mode===m)); $("bdPadOnly").hidden=m==="tv"; $("bdTvOnly").hidden=m!=="tv"; $("bdGo").textContent=m==="tv" ? "📺 방 만들기" : "🎲 시작!"; }; mode(P.mode==="tv" && !this._kid ? "tv" : "pad");
    if(this._kid){ const mt=d.querySelector(".bdModeT"); if(mt) mt.hidden=true; const hd=d.querySelector(".bdSetHd b"); if(hd) hd.textContent="🪑 한 패드로 같이 · 보드게임"; }   /* (v448) 아이용 한 패드 = 📺 모드 없이 (관리자가 켰을 때만 보임) */
    const rt=()=>{ const s=$("bdSet").value, L=Study.lessons(s), a=L[+$("bdFrom").value], b=L[+$("bdTo").value]; $("bdRangeT").textContent="📚 "+Study.label(s)+(a ? " · Stage "+Study.stageNo(s,a.n)+(b && b!==a ? "~"+Study.stageNo(s,b.n) : "") : ""); };
    const fill=()=>{ const s=$("bdSet").value, L=Study.lessons(s), o=L.map((x,i)=>'<option value="'+i+'">Stage '+Study.stageNo(s,x.n)+'</option>').join(''); $("bdFrom").innerHTML=o; $("bdTo").innerHTML=o;
      const f=P.set===s ? Math.min(L.length-1, P.from|0) : 0; $("bdFrom").value=String(f); $("bdTo").value=String(P.set===s ? Math.min(L.length-1, Math.max(f, P.to|0)) : Math.min(L.length-1, f+2)); rt(); };
    fill(); $("bdSet").onchange=()=>{ P.set=null; fill(); }; $("bdFrom").onchange=()=>{ if(+$("bdTo").value<+$("bdFrom").value) $("bdTo").value=$("bdFrom").value; rt(); }; $("bdTo").onchange=()=>{ if(+$("bdTo").value<+$("bdFrom").value) $("bdFrom").value=$("bdTo").value; rt(); };
    this._len=len; this._modeF=mode;
    this._seats=(P.seats && P.seats.length>=2 ? P.seats : [{n:"", id:"", ch:0},{n:"", id:"", ch:3}]).map((s,i)=>Object.assign({ch:i}, s)); this.seats();
    d.addEventListener("click", e=>{ const b=e.target.closest && e.target.closest("[data-bd],[data-sk],[data-seat],[data-len],[data-mode]"); if(!b) return; SFX.click();
      if(b.dataset.len){ this._len(+b.dataset.len); return; } if(b.dataset.mode){ this._modeF(b.dataset.mode); return; }
      if(b.dataset.sk){ d.className="bdModeSet sk-"+b.dataset.sk; d.querySelectorAll(".bdSkB").forEach(x=>x.classList.toggle("on", x===b)); if($("bdMgTry")) $("bdMgTry").innerHTML=this.mgBtns(b.dataset.sk); return; }
      const a=b.dataset.bd, i=+b.dataset.i;
      if(a==="x") this.close(); else if(a==="go") this.start(); else if(a==="rng"){ const R=$("bdRangeE"); R.hidden=!R.hidden; b.textContent=R.hidden?"바꾸기":"접기"; } else if(a==="mgtry") this.mgTry(b.dataset.k); else if(a==="add" && this._seats.length<4){ this._seats.push({n:"", id:"", ch:(this._seats.length*2)%9}); this.seats(); }
      else if(a==="del" && this._seats.length>2){ this._seats.splice(i,1); this.seats(); } else if(a==="ch"){ const s=this._seats[i]; s.ch=(s.ch+1)%CHARACTERS.length; this.seats(); } });
    d.addEventListener("change", e=>{ const t=e.target; if(t.dataset && t.dataset.who!=null){ const s=this._seats[+t.dataset.who], v=t.value; if(v==="__"){ const n=prompt("이름을 써요", s.n||""); s.n=String(n||"").trim().slice(0,10); s.id=""; } else if(v){ const k=HyBoss.kids()[v]; s.id=v; s.n=k ? k.n : v; } else { s.id=""; s.n=""; } this.seats(); } }); },
  pref(){ try{ return JSON.parse(localStorage.getItem("hyeng_board_pref"))||{}; }catch(e){ return {}; } },
  mgBtns(sk){ return Object.keys(MiniG.L).map(k=>'<button data-bd="mgtry" data-k="'+k+'"><img src="'+MiniG.A(sk)+'em_'+MiniG.em(k)+'.webp" alt="">'+MiniG.nm(k, sk)[0].replace(/^\S+ /,"")+'</button>').join(''); },
  /* (v431) 🎮 미니게임만 해 보기 — 설정 화면의 범위·친구로 바로 (코인·💎 없음) */
  mgTry(k){ const G=MiniG.L[k]; if(!G || !$("bdSet")) return; const set=$("bdSet").value, f=+$("bdFrom").value, t=Math.max(f, +$("bdTo").value);
    const c={set, from:f, to:t, words:[], qt:["mean"]}, x=Object.create(Battle); x._ws=null; x.q=null; x.cfg=()=>c; x.T=()=>({cfg:c});
    const P=this._seats.map((s,i)=>({i, n:(s.n||("플레이어 "+(i+1))).slice(0,10), ch:s.ch|0, col:this.COL[i]}));
    const m=(($("board")||{}).className||"").match(/sk-(\w)/), sk=m?m[1]:"e", N=MiniG.nm(k, sk); MG.open({title:N[0], sub:N[1]+' · 연습', P, ctx:x, kind:k, sec:G[2], sk}, sc=>{ const R=P.slice().sort((a,b)=>sc[b.i]-sc[a.i]); this.podium(N[0]+' · 연습', R.map(p=>({p, sc:sc[p.i], c:0}))); }); },
  pf(i){ return 'style="background-position:'+(Math.max(0,i)/8*100)+'% 0"'; },
  seats(){ const box=$("bdSeats"); if(!box) return; const K=HyBoss.kids(), used=this._seats.map(s=>s.id).filter(Boolean), E=x=>this.esc(x);
    const ks=Object.keys(K).sort((a,b)=>String(K[a].n).localeCompare(String(K[b].n),"ko"));
    box.innerHTML=this._seats.map((s,i)=>'<div class="bdSeat" style="--pc:'+this.COL[i]+'"><button class="bdPf" data-bd="ch" data-i="'+i+'" '+this.pf(s.ch)+' aria-label="캐릭터 바꾸기"></button>'
      +'<select data-who="'+i+'"><option value="">'+(s.n && !s.id ? E(s.n)+' (연습)' : '👤 이름 고르기')+'</option>'+(s.n && !s.id ? '<option value="" selected hidden>'+E(s.n)+'</option>' : '')
      +ks.filter(k=>k===s.id || used.indexOf(k)<0).map(k=>'<option value="'+E(k)+'"'+(k===s.id?' selected':'')+'>'+E(K[k].n)+'</option>').join('')+'<option value="__">✏️ 직접 쓰기 (💎 없음)</option></select>'
      +(this._seats.length>2 ? '<button class="bdDel" data-bd="del" data-i="'+i+'" aria-label="빼기">✕</button>' : '')+'</div>').join('')
      +(this._seats.length<4 ? '<button class="bdAdd" data-bd="add">➕ 한 명 더</button>' : ''); },
  tvStart(){ const set=$("bdSet").value, f=+$("bdFrom").value, t=Math.max(f, +$("bdTo").value), qt=[...document.querySelectorAll(".bdQt")].filter(x=>x.checked).map(x=>x.value), sk=($("board").className.match(/sk-(\w)/)||[])[1]||"e", sec=+$("bdSec").value, rounds=+$("bdRnd").value||5;
    const P=this.pref(); try{ localStorage.setItem("hyeng_board_pref", JSON.stringify(Object.assign(P, {sk, set, from:f, to:t, qt, sec, rounds, mode:"tv"}))); }catch(e){}
    this.close(); BoardTV.host({sk, set, from:f, to:t, qt:qt.length?qt:["mean"], sec:sec||20, rounds}); },
  start(){ if(this._mode==="tv") return this.tvStart(); const set=$("bdSet").value, f=+$("bdFrom").value, t=Math.max(f, +$("bdTo").value), qt=[...document.querySelectorAll(".bdQt")].filter(x=>x.checked).map(x=>x.value), sk=($("board").className.match(/sk-(\w)/)||[])[1]||"e", sec=+$("bdSec").value, rounds=+$("bdRnd").value||5;
    const S=this._seats.map((s,i)=>({n:(s.n||("플레이어 "+(i+1))).slice(0,10), id:s.id||"", ch:s.ch|0}));
    if(new Set(S.map(s=>s.n)).size<S.length){ hyToast("이름이 같은 친구가 있어요 — 다른 이름으로 바꿔 주세요", 2500); return; }
    try{ localStorage.setItem("hyeng_board_pref", JSON.stringify({sk, set, from:f, to:t, qt, sec, rounds, seats:S, mode:"pad"})); }catch(e){}
    this.begin({sk, set, from:f, to:t, qt:qt.length?qt:["mean"], sec, rounds, P:S}); },
  /* ── 판 시작 ── */
  begin(cfg){ this.close(); const SK=this.SK[cfg.sk]||this.SK.e, N=SK.P.length;
    const mk=qt=>{ const c=Object.assign({set:cfg.set, from:cfg.from, to:cfg.to, words:cfg.words||[]}, {qt}), x=Object.create(Battle); x._ws=null; x.q=null; x.cfg=()=>c; x.T=()=>({cfg:c}); return x; };
    const o=this.o={cfg, SK, N, T:this.layout(N), star:0, trap:{}, ctx:mk(cfg.qt), hctx:mk(["spell","gap"].concat(cfg.qt.indexOf("pic")>=0 && cfg.qt.length===1 ? ["pic"] : [])), mctx:mk(cfg.qt),
      P:cfg.P.map((p,i)=>Object.assign({}, p, {i, pos:0, coin:10, star:0, it:["mush"], ok:0, ng:0, dw:0, col:this.COL[i]})), cur:0, rnd:1, R:cfg.rounds||15, fin:false, miss:{}, t0:Date.now()};   /* (v447) 처음에 🍄 하나씩 — 아이템 쓰는 법을 바로 배움 */
    o.star=this.starSpot(); if(cfg.star!=null) o.star=cfg.star; o.tv=!!cfg.tv;
    const d=document.createElement("div"); d.id="board"; d.className="bdModePlay sk-"+cfg.sk+(o.tv?" tv":"");
    d.innerHTML='<div class="bdTop"><button class="bdX" data-bd="quit" aria-label="그만하기">✕</button><div class="bdPl" id="bdPl"></div><b class="bdRnd" id="bdRnd"></b><button class="bdX bdOv" data-bd="ov" aria-label="판 전체 보기">🗺</button></div>'
      +'<div class="bdMain"><div class="bdStage" id="bdStage"><div class="bdBan" id="bdBan"></div><div class="bdNum" id="bdNum"></div></div></div>'
      +'<div class="bdAct" id="bdAct"></div>';
    document.body.appendChild(d); document.body.classList.add("arOn");
    d.addEventListener("click", e=>{ const b=e.target.closest && e.target.closest("[data-bd]"); if(!b) return; const a=b.dataset.bd;
      if(a==="quit"){ if(o.fin || confirm(o.tv ? "수업판을 끝낼까요?" : "보드게임을 그만할까요?")){ const tch=!!(o.tv && !BoardTV.kid); this.close(); if(o.tv) BoardTV.stop(); if(tch) try{ if(Admin.isOn()) Admin.open(); }catch(e){} } return; }   /* (v668) 선생님 수업판을 끝내면 관리 화면으로 */
      if(o.tv && BoardTV.kid && a!=="ov" && a!=="quit" && $("bdAct") && $("bdAct").classList.contains("khWait")) return;   /* (v448) 방장 패드: 친구 차례 카드는 못 누름 */
      if(o.tv && a!=="ov" && a!=="say"){ BoardTV.rq=null; }   /* 선생님이 TV 에서 대신 눌러도 됨 */
      this.cmd(a, b.dataset); });
    try{ B3.init($("bdStage"), o); }catch(e){ console.error(e); B3.R=null; }
    this._rs=()=>this.unit(); addEventListener("resize", this._rs); this.unit();
    this.pl(); this._to=setTimeout(()=>this.howTo(()=>{ if(!this.o) return; this.ban("🎲 라운드 1 / "+o.R, "turn", 1500); this._to=setTimeout(()=>this.turn(), 1600); }), B3.R ? 1400 : 200); },
  /* (v447) 사용자: "왜 별을 모아야 하는지 · 어떻게 해야 이기는지 설명이 없음" → 시작할 때 5장 (한 장 3.4초 · 누르면 넘김 · 📺 수업판이면 아이 패드에도 같은 장) */
  HOW:[["star","⭐ 별을 가장 많이 모으면 우승!","라운드가 다 끝났을 때 ⭐ 이 가장 많은 사람이 1등 (같으면 🪙 많은 사람)"],
       ["star","⭐ 별 사기","반짝이는 ⭐ 칸을 지나가면 🪙 10 + 영어 한 문제 → ⭐ +1 · 별은 다른 곳으로 날아가요"],
       ["coins","🪙 코인 모으기","🔵 칸 +3 · 🎮 미니게임 1등 +10 (2등 +5) · 🔴 칸 −3 (영어 맞히면 지켜요) · 🚩 출발 지나가면 +2"],
       ["shop","🎒 상점에서 작전!","🏪 ⭐ 별을 바로 살 수도 있어요 (🪙25) · 🎯 숫자 골라 ⭐ 칸에 딱 · 🍄 주사위 2개 · 🛡 방패 · 🎁 행운 상자 · 🧲 친구 ⭐ 뺏기 · 가방 3칸"],
       ["gift","🔥 마지막 3라운드 뒤집기","🔵 🪙 두 배 · ⭐ 값 🪙5 · 미니게임 🪙 두 배 · 끝나면 보너스 ⭐ 3개 (정답왕 · 결투왕 · 부자)"]],
  howHtml(i){ const H=this.HOW[i]; if(!H) return ''; return this.fx('<div class="bdHowIn"><div class="bdHowI">'+this.ic(H[0],"big")+'</div><b>'+H[1]+'</b><p>'+H[2]+'</p><div class="bdHowD">'+this.HOW.map((x,k)=>'<i'+(k===i?' class="on"':'')+'></i>').join('')+'</div></div>'); },
  howTo(cb){ const o=this.o; if(!o || window.HY_NOHOW){ cb && cb(); return; }   /* HY_NOHOW = 예전 테스트용 */ let i=0, gone=0; const tv=!!o.tv;
    const d=document.createElement("div"); d.id="bdHow"; d.innerHTML='<div class="bdHowBox"></div><div class="bdHowBtns"><button class="bdHowSkip" data-hnext="1">다음 ▶</button><button class="bdHowAll" data-how="skip">건너뛰기</button></div>'; document.body.appendChild(d);   /* (v536) 노란 「알겠어요 ▶」가 안내 5장을 통째로 건너뛰어 아이들이 첫 장만 봄 → 노란 버튼 = 다음 장 */
    const show=()=>{ if(!this.o || gone) return; if(i>=this.HOW.length){ end(); return; } d.firstChild.innerHTML=this.howHtml(i); const nb=d.querySelector("[data-hnext]"); if(nb) nb.textContent = i>=this.HOW.length-1 ? "시작! 🎲" : "다음 ▶"; try{ SFX.tone(660+i*60,.1,"triangle",.05); }catch(e){} if(tv) try{ BoardTV.how=i; BoardTV.push(true); TvCast.say(this.HOW[i][1]); }catch(e){} clearTimeout(this._ht); this._ht=setTimeout(()=>{ i++; show(); }, 3400); };
    const end=()=>{ if(gone) return; gone=1; clearTimeout(this._ht); d.remove(); if(tv) try{ BoardTV.how=null; BoardTV.push(true); }catch(e){} cb && cb(); };
    d.addEventListener("click", e=>{ if(e.target.closest("[data-how]")) end(); else { i++; show(); } }); show(); },
  /* (v433) 단추 하나 = 동작 하나 — TV 화면을 누르든 📺 수업판 패드에서 오든 같은 길 */
  cmd(a, ds){ const o=this.o; if(!o) return; ds=ds||{}; const i=+ds.i, k=ds.k;
    if(a==="roll") this.roll(); else if(a==="say" && o.q) try{ DexDet.say(o.q.w.en); }catch(er){}
    else if(a==="opt") this.answer(+k); else if(a==="bag") this.bag(); else if(a==="use") this.use(k); else if(a==="buy") this.buy(k); else if(a==="tgt") this.tgt(i)
    else if(a==="star") this.starTry(); else if(a==="skip") this.cont(); else if(a==="back") this.turnMenu(); else if(a==="gnum") this.goldGo(+k);
    else if(a==="again"){ if(o.tv){ BoardTV.again(); if(BoardTV.kids().length>=2){ BoardTV.go(); return; } } this.begin(Object.assign({}, o.cfg, {star:null})); }   /* (v536) 수업판 한 판 더 = 지금 들어와 있는 아이 모두 (늦게 온 아이 포함 · 아이 방장 표시 그대로) */ else if(a==="setup"){ if(o.tv) BoardTV.stop(true); this.setup(); }
    else if(a==="ov") try{ B3.overview(2600); }catch(er){} },
  unit(){ const st=$("bdStage"); if(st) st.style.setProperty("--u", (Math.min(st.clientWidth, st.clientHeight*1.78)/100)+"px"); },
  close(){ clearInterval(this._tm); clearTimeout(this._to); clearTimeout(this._pt2); clearTimeout(this._ht); const hw=$("bdHow"); if(hw) hw.remove(); const pd=$("bdPod"); if(pd) pd.remove(); MG.close(true); if(this._rs) removeEventListener("resize", this._rs); this._rs=null; try{ B3.dispose(); }catch(e){} const d=$("board"); if(d) d.remove(); document.body.classList.remove("arOn"); this.o=null; },
  starSpot(){ const o=this.o, L=[]; for(let i=0;i<o.N;i++){ if(o.T[i]!=="blue" || i===o.star) continue; const far=o.P.every(p=>{ const d=(i-p.pos+o.N)%o.N; return d>=6; }); if(far) L.push(i); }
    if(!L.length) for(let i=1;i<o.N;i++) if(o.T[i]==="blue" && i!==o.star) L.push(i); return L[Math.floor(Math.random()*L.length)]; },
  place(now){ if(this.o) try{ B3.place(now); }catch(e){} },
  pl(){ const o=this.o, E=x=>this.esc(x); if(!o || !$("bdPl")) return;
    $("bdPl").innerHTML=o.P.map(p=>'<div class="bdPlI'+(p.i===o.cur && !o.fin?' on':'')+'" style="--pc:'+p.col+'"><i class="bdPf" '+this.pf(p.ch)+'></i><span><b>'+E(p.n)+'</b><small><em>'+this.ic("star")+p.star+'</em> '+this.ic("coins")+p.coin+(p.it.length?' '+p.it.map(k=>this.ic(k)).join(''):'')+'</small></span></div>').join('');
    if($("bdRnd")) $("bdRnd").textContent=Math.min(o.rnd,o.R)+" / "+o.R; if(o.tv) try{ BoardTV.push(); }catch(e){} },
  fx(s){ return String(s).replace(/🪙/g, this.ic("coins","cn")); },   /* (v451) 🪙 이모지 → 금 코인 그림 (컴퓨터에서 깨짐) */
  ban(t, cls, ms){ if(this.o && this.o.tv) try{ TvCast.say(String(t).replace(/<[^>]+>/g,"").trim()); }catch(e){} const b=$("bdBan"); if(!b) return; b.innerHTML=this.fx(t); b.className="bdBan on "+(cls||""); clearTimeout(this._bt); this._bt=setTimeout(()=>{ if($("bdBan")) $("bdBan").className="bdBan"; }, ms||1400); },
  act(h){ const a=$("bdAct"); if(a){ a.innerHTML=this.fx(h); a.classList.remove("bdIn","bdRollHide"); void a.offsetWidth; a.classList.add("bdIn"); a.classList.toggle("bdDock", !!(a.firstElementChild && a.firstElementChild.classList.contains("bdRollW")));   /* (v668) bdDock = 굴리기 줄 (TV 에서는 맨 아래 한 줄로) */ a.classList.remove("bdTall"); if(a.firstElementChild && !a.classList.contains("bdDock") && a.closest("#board.tv") && a.scrollHeight>a.clientHeight+4) a.classList.add("bdTall");   /* (v713) TV 에서 카드가 넘치면 bdTall */ try{ const c=a.firstElementChild, st=$("bdStage"); B3.padB = (c && st && !c.classList.contains("bdEnd")) ? Math.min(0.6, c.offsetHeight/Math.max(1, st.clientHeight)) : 0; }catch(e){} }
    if(this.o && this.o.tv) try{ BoardTV.req(h); }catch(e){ console.error(e); } },
  me(){ return this.o.P[this.o.cur]; },
  pfh(p){ return '<i class="bdPf" '+this.pf(p.ch)+'></i>'; },
  coin(p, n, why){ const o=this.o, v=n<0 ? -Math.min(p.coin, -n) : n; p.coin+=v; this.pl(); try{ B3.float(p.i, (v>=0?"+":"")+v+" 🪙", v>=0?"#ffd23f":"#ff5d6c"); if(v>0) B3.coins(p.i); }catch(e){} try{ SFX.tone(v>=0?988:220,.12,v>=0?"triangle":"square",.05,v>=0?1480:160); }catch(e){} return v; },
  /* ── 차례 ── */
  turn(){ const o=this.o; if(!o || o.fin) return; const p=this.me(); o.mush=0; if(o.tv) try{ BoardTV.roller(p); }catch(e){} this.pl(); this.place(); try{ B3.focus(o.cur); }catch(e){} this.ban(this.pfh(p)+this.esc(p.n)+' 차례!', "turn", 1100); try{ SFX.select(); }catch(e){}
    this._to=setTimeout(()=>this.turnMenu(), 600); },
  /* (v447) 사용자: "어떻게 해야 이기는지 설명이 없어 전략을 못 짬" → 굴리기 위에 늘 ⭐ 까지 몇 칸 · 내 🪙 / 별 값 · 지금 쓰면 좋은 아이템 */
  turnMenu(){ const o=this.o, p=this.me(), d=this.dist(p), sp=this.starP(), rich=p.coin>=sp, starOwners=o.P.filter(x=>x!==p && x.star>0);
    const tip = p.it.indexOf("gold")>=0 && d>=1 && d<=6 ? '🎯 황금 주사위로 '+d+' 고르면 ⭐!' : p.it.indexOf("mag")>=0 && starOwners.length ? '🧲 별 자석으로 친구 ⭐ 뺏기!' : p.it.indexOf("mush")>=0 && d>6 && d<=12 ? '🍄 버섯이면 ⭐ 까지 닿을지도!' : '';
    this.act('<div class="bdRollW" style="--pc:'+p.col+'"><div class="bdHud"><span class="bdHudS">'+this.ic("star")+(d ? ' 까지 <b>'+d+'</b>칸' : ' <b>바로 여기</b> · 한 바퀴 뒤')+'</span><span class="bdHudC'+(rich?' ok':'')+'">'+this.ic("coins")+' <b>'+p.coin+'</b> / '+sp+(rich?' · 살 수 있어요!':'')+'</span></div>'
      +(tip ? '<div class="bdTip">💡 '+tip+'</div>' : '')
      +(p.it.length ? '<button class="bdBag'+(tip?' hot':'')+'" data-bd="bag">🎒 아이템 <b>'+p.it.map(k=>this.ic(k)).join('')+'</b></button>' : '')
      +'<button class="bdRoll" data-bd="roll">'+this.ic("dice")+(o.mush?' 두 번 굴리기!':' 굴리기!')+'</button></div>'); },
  bag(){ const p=this.me(); this.act('<div class="bdCard bdShop"><b>🎒 '+this.esc(p.n)+'의 아이템</b><div class="bdShopL">'+p.it.map(k=>'<button data-bd="use" data-k="'+k+'"><i>'+this.ic(k)+'</i><b>'+this.IT[k][1]+'</b><small>'+this.IT[k][2]+'</small></button>').join('')+'</div><button class="bdSkip" data-bd="back">← 그냥 굴릴래요</button></div>'); },
  use(k){ const o=this.o, p=this.me(), j=p.it.indexOf(k); if(j<0) return; const others=o.P.filter(x=>x!==p);
    if(k==="shield"){ this.ban("🛡 방패는 가지고 있으면 저절로 막아요", "turn", 1500); this.turnMenu(); return; }
    if(k==="lucky"){ p.it.splice(j,1); const r=Math.random(), pool=["mush","gold","swap","shield"];   /* (v537) 🎁 행운 상자 */
      if(r<0.12){ p.star++; this.ban("🎁 대박! ⭐ +1", "good", 1800); try{ B3.starGet(p.i); }catch(e){} }
      else if(r<0.5){ const it=pool[Math.floor(Math.random()*pool.length)]; p.it.push(it); this.ban("🎁 "+this.IT[it][0]+" "+this.itN(it)+" 나왔어요!", "good", 1600); }
      else if(r<0.8){ this.coin(p, 8); this.ban("🎁 🪙 +8!", "good", 1500); } else { this.coin(p, 4); this.ban("🎁 🪙 +4", "turn", 1500); }
      this.pl(); this._to=setTimeout(()=>this.turnMenu(), 1300); return; }
    if(k==="mush"){ if(o.mush){ this.ban("🍄 이번 차례엔 벌써 썼어요", "bad", 1400); this.turnMenu(); return; } p.it.splice(j,1); o.mush=1; this.ban("🍄 주사위 2개!", "good"); this.pl(); this.turnMenu(); return; }
    if(k==="gold"){ const d=this.dist(p); this.act('<div class="bdCard"><b>'+this.ic("gold","sm")+' 몇 칸 갈까요?</b><small>'+(d ? '⭐ 까지 '+d+'칸' : '⭐ 이 칸 — 한 바퀴 뒤')+'</small><div class="bdGold">'+[1,2,3,4,5,6].map(n=>'<button data-bd="gnum" data-k="'+n+'"'+(n===d?' class="hot"':'')+'>'+n+(n===d?'<small>⭐</small>':'')+'</button>').join('')+'</div><button class="bdSkip" data-bd="back">← 취소</button></div>'); return; }
    if(k==="mag" && !others.some(x=>x.star>0)){ this.ban("🧲 아직 ⭐ 을 가진 친구가 없어요", "bad", 1600); this.turnMenu(); return; }
    if(k==="trap"){ if(o.T[p.pos]==="start" || o.T[p.pos]==="shop" || o.trap[p.pos]!=null){ this.ban("🔒 여기는 함정을 놓을 수 없어요", "bad", 1400); this.turnMenu(); return; }   /* (v440) 점검: TV 모드에서 카드가 다시 안 가서 멈췄음 */ p.it.splice(j,1); o.trap[p.pos]=p.i; try{ B3.tiles(); }catch(e){} this.ban("🔒 함정을 놓았어요!", "good"); this.pl(); this.turnMenu(); return; }
    o.pick={k, j}; const tg = k==="mag" ? others.filter(x=>x.star>0) : others;
    this.act('<div class="bdCard"><b>'+this.ic(k,"sm")+' 누구에게?</b><div class="bdTg">'+tg.map(x=>'<button data-bd="tgt" data-i="'+x.i+'" style="--pc:'+x.col+'">'+this.pfh(x)+this.esc(x.n)+' <small>'+(k==="swap" ? (this.dist(x) ? '⭐까지 '+this.dist(x)+'칸' : '⭐ 바로 위') : '⭐'+x.star+' · 🪙'+x.coin)+'</small></button>').join('')+'</div><button class="bdSkip" data-bd="back">← 취소</button></div>'); },
  tgt(i){ const o=this.o, p=this.me(), t=o.P[i], pk=o.pick; if(!pk || !t) return; o.pick=null;
    if(pk.k==="duel"){ this.duel(t); return; }
    const ji=p.it.indexOf(pk.k); if(ji<0) return; p.it.splice(ji,1); this.act(''); this.pl();   /* (v447) 버그: 고르는 카드가 1.4초 남아 있어서 📺 수업판이 같은 카드를 다시 보내고(두 번 누름) 자리가 다시 바뀌어 원래 자리에서 출발 → 바로 지움 */
    if(pk.k==="swap"){ const a=p.pos; p.pos=t.pos; t.pos=a; p.vis=null; t.vis=null; this.ban("🔄 "+this.esc(p.n)+" ↔ "+this.esc(t.n), "good"); try{ B3.fly(p.i, ()=>{}, true); B3.fly(t.i, ()=>{}, true); }catch(e){} this.pl(); this._to=setTimeout(()=>{ this.place(true); this.turnMenu(); }, 1400); return; }
    if(pk.k==="mag" && this.shieldUse(t, "🧲")){ this._to=setTimeout(()=>this.turnMenu(), 1600); return; }
    if(pk.k==="mag"){ if(t.star>0){ t.star--; p.star++; this.pl(); this.ban("🧲 "+this.esc(t.n)+"의 ⭐ 을 끌어왔어요!", "good", 1800); try{ B3.starGet(p.i); SFX.tone(523,.2,"triangle",.06); setTimeout(()=>SFX.tone(1046,.3,"triangle",.06),160); }catch(e){} } this._to=setTimeout(()=>this.turnMenu(), 1600); return; } },
  goldGo(n){ const o=this.o, p=this.me(); if(!o || !(n>=1 && n<=6)) return; const j=p.it.indexOf("gold"); if(j<0) return; p.it.splice(j,1); if(o.mush){ o.mush=0; if(p.it.length<2) p.it.push("mush"); }   /* (v536) 🍄 쓰고 🎯 를 쓰면 🍄 는 돌려줌 */ this.pl(); o.force=n; this.ban("🎯 "+n+"칸!", "good", 1000); this.roll(); },
  roll(){ const o=this.o; if(!o || o.rolling) return; o.rolling=1; const btn=document.querySelector(".bdRoll"); if(btn) btn.disabled=true;
    try{ $("bdAct").classList.add("bdRollHide"); }catch(e){}   /* (v668) 사용자: 「주사위도 가려 버려서 뭔지 몰라」 — 굴리는 동안 아래 안내를 치움 (act 가 다시 그리면 돌아옴) */
    const one=()=>o.force ? o.force : 1+Math.floor(Math.random()*6); const a=one(), b=o.mush ? one() : 0, n=a+b; o.force=0; o.mush=0;
    try{ SFX.tone(420,.08,"square",.04,620); }catch(e){}
    const go=()=>{ if(!this.o) return; const N=$("bdNum"); if(N){ N.textContent=b ? a+"+"+b : n; N.className="bdNum on"; setTimeout(()=>{ if($("bdNum")) $("bdNum").className="bdNum"; }, 900); } try{ SFX.tone(660,.18,"triangle",.06,990); }catch(e){}
      this.act(''); try{ B3.mode="follow"; if(B3.die) B3.die.visible=false; }catch(e){} this._to=setTimeout(()=>{ o.rolling=0; this.walk(n); }, 650); };
    if(B3.R){ if(b) B3.dice(a, ()=>B3.dice(b, go)); else B3.dice(a, go); } else go(); },
  /* 한 칸씩 — 지나가는 칸: 🚩 +2 · ⭐ 별 (멈춰서 물어봄) */
  walk(n){ const o=this.o, p=this.me(); o.left=n;
    const step=()=>{ if(!this.o) return; if(o.left<=0){ p.vis=null; this.place(); this.pl(); this.land(); return; }
      const from=p.pos; p.pos=(p.pos+1)%o.N; p.vis=p.pos; o.left--; this.pl(); try{ SFX.tone(560+(n-o.left)*50,.06,"triangle",.045); }catch(e){}
      const after=()=>{ if(!this.o) return; if(p.pos===0 && o.left>0) this.coin(p, 2);
        if(p.pos===o.star){ o.cont=()=>{ o.cont=null; this._to=setTimeout(step, 120); }; this.starAsk(); return; }
        this._to=setTimeout(step, 100); };
      if(B3.R) B3.hop(p.i, from, p.pos, 0.33, after); else { this.place(); this._to=setTimeout(after, 220); } };
    step(); },
  cont(){ const o=this.o; this.act(''); if(o && o.cont) o.cont(); },
  /* ⭐ 별 */
  starAsk(){ const o=this.o, p=this.me(); try{ B3.focus(o.cur); }catch(e){}
    if(p.coin<this.starP()){ this.ban("⭐ 별! 🪙 "+this.starP()+"개가 있어야 해요 (지금 🪙"+p.coin+")", "bad", 1800); this._to=setTimeout(()=>this.cont(), 1500); return; }
    this.act('<div class="bdCard bdStarC"><b class="bdStarB">'+this.ic("star","big")+'</b><b>별을 살까요?</b><small>'+this.ic("coins")+' '+this.starP()+' + 단어 하나 맞히기</small><div class="bdEndB"><button data-bd="star">⭐ 도전!</button><button data-bd="skip">그냥 갈래요</button></div></div>'); },
  starTry(){ this.ask("star", ok=>{ const o=this.o, p=this.me(); if(!o) return;
    if(ok){ this.coin(p, -this.starP()); p.star++; this.pl(); this.ban("⭐ "+this.esc(p.n)+" 별 +1!", "good", 1800); try{ SFX.tone(523,.2,"triangle",.06); setTimeout(()=>SFX.tone(1046,.35,"triangle",.06),160); B3.starGet(p.i); }catch(e){}
      const old=o.star; o.star=this.starSpot(); this._to=setTimeout(()=>{ try{ B3.starMove(old, o.star); }catch(e){} this.ban("⭐ 별이 다른 곳으로 날아가요!", "turn", 1500); this._to=setTimeout(()=>{ try{ B3.focus(o.cur); }catch(e){} this.cont(); }, 1900); }, 1500); }
    else { this.ban("아쉬워요 — 다음에!", "bad"); this._to=setTimeout(()=>this.cont(), 1200); } }); },
  /* 도착한 칸 */
  land(){ const o=this.o, p=this.me(); if(!o) return; const k=o.T[p.pos];
    const tr=o.trap[p.pos]; if(tr!=null && tr!==p.i){ delete o.trap[p.pos]; try{ B3.tiles(); }catch(e){} const v=-this.coin(p, -5); this.coin(o.P[tr], v); this.ban("🔒 함정! "+this.esc(o.P[tr].n)+"에게 🪙"+v, "bad", 1600); this._to=setTimeout(()=>this.tile(k), 1700); return; }
    this.tile(k); },
  tile(k){ const o=this.o, p=this.me();
    if(k==="blue"){ this.coin(p, this.late() ? 6 : 3); this._to=setTimeout(()=>this.endTurn(), 900); return; }
    if(k==="start"){ this.coin(p, 3); this._to=setTimeout(()=>this.endTurn(), 1000); return; }
    if(k==="red"){ this.ban("🔴 코인을 잃는 칸! 맞히면 지켜요", "bad", 1400); this._to=setTimeout(()=>this.ask("red", ok=>{ if(ok){ this.ban("💪 지켰어요!", "good"); } else if(!this.shieldUse(p)) this.coin(p, -3); this._to=setTimeout(()=>this.endTurn(), 1200); }), 900); return; }
    if(k==="duel"){ const others=o.P.filter(x=>x!==p); this.ban("⚔️ 결투!", "hard", 1200); o.pick={k:"duel"}; this._to=setTimeout(()=>this.act('<div class="bdCard"><b>'+this.ic("duel","sm")+' 누구랑 결투할까요?</b><small>먼저 맞히는 사람이 이겨요 · 이기면 🪙5 가져오기</small><div class="bdTg">'+others.map(x=>'<button data-bd="tgt" data-i="'+x.i+'" style="--pc:'+x.col+'">'+this.pfh(x)+this.esc(x.n)+' <small>🪙'+x.coin+'</small></button>').join('')+'</div></div>'), 900); return; }
    if(k==="event"){ this.event(); return; }
    if(k==="shop"){ o.shopStar=0; this.shop(); return; }
    this.endTurn(); },
  duel(t){ const o=this.o, p=this.me(); (o.tv ? BoardTV : MG).open({title:"⚔️ 결투", sub:this.esc(p.n)+" vs "+this.esc(t.n), P:[p, t], n:3, first:2, ctx:o.ctx, sk:o.cfg.sk}, sc=>{ if(!this.o) return;
    const w=sc[p.i]>sc[t.i] ? p : sc[t.i]>sc[p.i] ? t : null;
    if(w){ const l=w===p?t:p; w.dw++; if(!this.shieldUse(l, "결투")){ const v=-this.coin(l, -5); this.coin(w, v); this.ban("⚔️ "+this.esc(w.n)+" 승리! 🪙"+v, "good", 1800); } } else this.ban("⚔️ 비겼어요!", "turn");
    try{ B3.focus(o.cur); }catch(e){} this._to=setTimeout(()=>this.endTurn(), 1900); }); },
  event(forced){ const o=this.o, p=this.me(); let E=forced ? this.EV.find(x=>x[0]===forced) : this.EV[Math.floor(Math.random()*this.EV.length)]; const others=o.P.filter(x=>x!==p);
    this.act('<div class="bdCard bdEv"><b class="bdEvI">'+this.ic("event","big")+'<i class="bdEvE">'+E[1]+'</i></b><b>'+E[2]+'</b></div>'); try{ SFX.tone(990,.12,"triangle",.05,1480); }catch(e){}
    this._to=setTimeout(()=>{ if(!this.o) return; this.act('');
      if(E[0]==="rain"){ this.coin(p, 5); this._to=setTimeout(()=>this.endTurn(), 1100); }
      else if(E[0]==="gift"){ o.P.forEach(x=>this.coin(x, 2)); this._to=setTimeout(()=>this.endTurn(), 1300); }
      else if(E[0]==="wind"){ this.walk(3); }
      else if(E[0]==="robin"){ const top=o.P.filter(x=>x!==p).sort((a,b)=>b.star-a.star || b.coin-a.coin)[0]; if(!top || !top.coin){ this.coin(p, 2); } else if(!this.shieldUse(top, "로빈후드")){ const v=-this.coin(top, -3); this.coin(p, v); } this._to=setTimeout(()=>this.endTurn(), 1300); }
      else if(E[0]==="swap"){ const t=others[Math.floor(Math.random()*others.length)]; this.tgtSwap(t); } }, 1500); },
  tgtSwap(t){ const o=this.o, p=this.me(); const a=p.pos; p.pos=t.pos; t.pos=a; this.ban("🔄 "+this.esc(p.n)+" ↔ "+this.esc(t.n), "good"); try{ B3.fly(p.i, ()=>{}, true); B3.fly(t.i, ()=>{}, true); }catch(e){} this.pl(); o.pick=null; this._to=setTimeout(()=>this.endTurn(), 1500); },
  shop(){ const p=this.me(), o=this.o, SS=this.SHOPSTAR(); this.act('<div class="bdCard bdShop"><b>'+this.ic("shop","sm")+' 상점 <small>'+this.ic("coins")+p.coin+' · 가방 '+p.it.length+'/'+this.BAG+'</small></b><div class="bdShopL">'
      +'<button class="bdShopStar" data-bd="buy" data-k="star"'+(p.coin<SS || o.shopStar ? ' disabled' : '')+'><i>'+this.ic("star")+'</i><b>⭐ 별</b><small>'+(o.shopStar ? '이번엔 벌써 샀어요' : '문제 없이 바로 ⭐ +1 (한 번에 하나)')+'</small><em>'+this.ic("coins")+SS+'</em></button>'
      +Object.keys(this.IT).map(k=>{ const I=this.IT[k], no=p.coin<I[3] || p.it.length>=this.BAG;
      return '<button data-bd="buy" data-k="'+k+'"'+(no?' disabled':'')+'><i>'+this.ic(k)+'</i><b>'+this.itN(k)+'</b><small>'+I[2]+'</small><em>'+this.ic("coins")+I[3]+'</em></button>'; }).join('')+'</div><button class="bdSkip" data-bd="skip">'+(p.it.length||o.shopStar?'다 샀어요 ▶':'그냥 나갈래요')+'</button></div>');
    this.o.cont=()=>{ this.o.cont=null; this.endTurn(); }; },
  buy(k){ const p=this.me(), o=this.o;
    if(k==="star"){ const SS=this.SHOPSTAR(); if(o.shopStar || p.coin<SS) return; o.shopStar=1; this.coin(p, -SS); p.star++; this.pl(); this.ban("⭐ "+this.esc(p.n)+" 별을 샀어요!", "good", 1500); try{ B3.starGet(p.i); SFX.tone(523,.2,"triangle",.06); setTimeout(()=>SFX.tone(1046,.3,"triangle",.06),160); }catch(e){} this.shop(); return; }
    const I=this.IT[k]; if(!I || p.coin<I[3] || p.it.length>=this.BAG) return; this.coin(p, -I[3]); p.it.push(k); this.pl(); this.ban(I[0]+" "+this.itN(k)+" 샀어요!", "good"); this.shop(); },   /* (v537) 사고 나서도 상점 그대로 (더 사거나 「그만 살래요」) */
  shieldUse(p, why){ const j=p.it.indexOf("shield"); if(j<0) return false; p.it.splice(j,1); this.pl(); this.ban("🛡 "+this.esc(p.n)+" 방패로 막았어요!"+(why?" ("+why+")":""), "good", 1500); try{ B3.float(p.i, "🛡", "#8fe3ff"); SFX.tone(880,.12,"triangle",.05,1480); }catch(e){} return true; },   /* (v537) */
  /* 문제 (한 사람) — why: red · star */
  ask(why, cb){ const o=this.o; if(!o) return; o.why=why; o.qcb=cb; let q=null; const C=why==="star" ? o.hctx : o.ctx; try{ q=C.mkQ(); }catch(e){ console.error(e); } if(!q){ cb(false); return; }
    C.q=q; o.q=q; q.done=0; const E=x=>this.esc(x), p=this.me();
    const tag = why==="red" ? '<i class="bdWhy dn">🔴 맞히면 코인을 지켜요</i>' : why==="star" ? '<i class="bdWhy hd">⭐ 맞히면 별!</i>' : '';
    this.act('<div class="bdQ" style="--pc:'+p.col+'"><div class="bdQh">'+this.pfh(p)+'<b>'+E(p.n)+'</b>'+tag+(o.cfg.sec ? '<span class="bdTm"><i id="bdTm"></i></span>' : '')+'</div><div class="bdQb">'+MG.prompt(q)+'</div>'
      +'<div class="bdOpts n'+q.opts.length+'">'+q.opts.map((x,k)=>'<button class="bdO'+(q.t==="ox"?' ox':'')+'" data-bd="opt" data-k="'+k+'">'+E(MG.lab(q,k))+'</button>').join('')+'</div></div>');
    if(q.t==="lsn"||q.t==="lsp") try{ DexDet.say(q.w.en); }catch(e){}
    q.t0=Date.now(); clearInterval(this._tm); if(o.cfg.sec){ const L=o.cfg.sec*1000; this._tm=setInterval(()=>{ const r=1-(Date.now()-q.t0)/L, b=$("bdTm"); if(b){ b.style.width=Math.max(0,r*100)+"%"; b.classList.toggle("hurry", r<0.3); } if(r<=0){ clearInterval(this._tm); this.answer(-1); } }, 100); } },
  right(q, k){ return MG.right(q, k); },
  answer(k, force){ const o=this.o, q=o && o.q; if(!q || q.done) return; q.done=1; clearInterval(this._tm); const ok=force!=null ? !!force : this.right(q, k), p=this.me();
    const bs=[...document.querySelectorAll("#bdAct .bdO")]; if(k>=0 && bs[k]) bs[k].classList.add(ok?"ok":"bad"); if(!ok){ const a=bs.findIndex((x,i)=>this.right(q,i)); if(a>=0) bs[a].classList.add("ans"); }
    if(ok){ p.ok++; try{ SFX.tone(880,.1,"triangle",.06,1320); }catch(e){} } else { p.ng++; o.miss[q.w.en]=(o.miss[q.w.en]|0)+1; try{ SFX.tone(200,.15,"square",.04); }catch(e){} }
    if(o.tv) try{ const co=BoardTV.coPay(q); BoardTV.res={id:Date.now(), who:(p.mem||[]).map(m=>m.id), ok:ok?1:0, en:dispEn(q.w.en), ko:String(q.w.ko||"").slice(0,20), co}; BoardTV.push(); }catch(e){}   /* (v536) 패드에도 ⭕/❌ */
    try{ DexDet.say(q.w.en); }catch(e){}
    const cb=o.qcb; o.qcb=null; this._to=setTimeout(()=>{ if(!this.o) return; this.act(''); cb && cb(ok); }, ok ? 700 : 1500); },
  /* 차례 끝 → 다음 · 라운드 끝 = 🎮 미니게임 */
  endTurn(){ const o=this.o; if(!o || o.fin) return; clearInterval(this._tm); this.act(''); o.cur++;
    if(o.cur<o.P.length){ this.turn(); return; }
    o.cur=0; this.pl(); this.ban("🎮 미니게임!", "hard", 1500); this._to=setTimeout(()=>this.mini(), 1400); },
  /* (v447) 미니게임 — 홀수 라운드 = 액션(영어 없음) · 짝수 라운드 = 영어 · 같은 게임이 연달아 안 나오게 · 끝나면 🏆 시상대 → 🪙 (막판 3라운드는 두 배) */
  mini(){ const o=this.o; let kind=o.mgOnly;
    if(!kind){ const eng=o.rnd%2===0, key=eng ? "mgE" : "mgA"; if(!o[key] || !o[key].length){ o[key]=shuffle((eng ? MiniG.ENG : MiniG.ACT).slice()); if(o[key][0]===o.mgLast && o[key].length>1) o[key].push(o[key].shift()); } kind=o[key].shift(); }
    o.mgLast=kind; const G0=MiniG.nm(kind, o.cfg.sk), K=!G0 && (MG.KINDS.find(x=>x[0]===kind)||MG.KINDS[0]), G=G0 || [K[1], K[2]];   /* 예전 '먼저 맞히기'(buzz)도 그대로 됨 */
    (o.tv ? BoardTV : MG).open(G0 ? {title:G[0], sub:G[1], P:o.P, ctx:o.mctx, kind, sec:G[2], sk:o.cfg.sk} : {title:K[1], sub:K[2], P:o.P, n:5, ctx:o.mctx, kind:K[0], sk:o.cfg.sk}, sc=>{ if(!this.o) return;
      const R=o.P.slice().sort((a,b)=>(sc[b.i]||0)-(sc[a.i]||0)), pr=this.late() ? [20,10,4,0] : [10,5,2,0], gain={}; let k=0;
      R.forEach((p,i)=>{ const v = i>0 && sc[p.i]===sc[R[i-1].i] ? pr[k] : pr[k=i]; gain[p.i] = (v && sc[p.i]>0) ? v : 0; });
      this.podium(G[0], R.map(p=>({p, sc:sc[p.i]||0, c:gain[p.i]})), ()=>{ if(!this.o) return; R.forEach(p=>{ if(gain[p.i]) this.coin(p, gain[p.i]); });
        o.rnd++; this.pl(); if(o.rnd>o.R){ this._to=setTimeout(()=>this.finale(), 1300); return; } this._to=setTimeout(()=>this.roundStart(), 900); }); }); },
  late(){ const o=this.o; return !!o && o.R>=6 && o.rnd>o.R-3; },   /* 🔥 마지막 3라운드 */
  roundStart(){ const o=this.o; if(!o || o.fin) return;
    if(o.rnd===o.R-2 && o.R>=6){ this.ban("🔥 마지막 3라운드! 🔵 칸 🪙 두 배 · ⭐ 별 값 🪙"+this.starP()+" · 🎮 미니게임 🪙 두 배", "hard", 3600); try{ SFX.tone(523,.18,"triangle",.06); setTimeout(()=>SFX.tone(659,.18,"triangle",.06),150); setTimeout(()=>SFX.tone(784,.3,"triangle",.06),300); }catch(e){} this._to=setTimeout(()=>this.turn(), 3800); return; }
    this.ban("🎲 라운드 "+o.rnd+" / "+o.R+(o.rnd===o.R?" — 마지막!":""), "turn", 1500); this._to=setTimeout(()=>this.turn(), 1600); },
  /* (v447) 🏆 미니게임 시상대 — 사용자: "누가 그 미니게임에서 이겼는지 확인이 안 됨" · TV·한 패드 모두 · 📺 수업판이면 아이 패드에도 같은 화면 (BoardTV.pod) */
  podium(title, L, cb){ const o=this.o; L.forEach((x,i)=>{ x.r = i>0 && x.sc===L[i-1].sc ? L[i-1].r : i+1; });
    const D=L.map(x=>({n:x.p.n, col:x.p.col, ch:x.p.ch, sc:x.sc, c:x.c, r:x.r, i:x.p.i})), old=$("bdPod"); if(old) old.remove();
    const d=document.createElement("div"); d.id="bdPod"; d.innerHTML=this.fx(this.podHtml(title, D)); document.body.appendChild(d);
    try{ SFX.tone(523,.16,"triangle",.06); setTimeout(()=>SFX.tone(784,.16,"triangle",.06),140); setTimeout(()=>SFX.tone(1046,.3,"triangle",.06),280); }catch(e){}
    const tv=!!(o && o.tv); if(tv) try{ BoardTV.pod={id:++BoardTV.rid, t:title, L:D}; BoardTV.push(true); TvCast.say("🏆 "+title+" — "+(L[0] ? L[0].p.n : "")+" 1등!"); }catch(e){}
    let gone=0; const done=()=>{ if(gone) return; gone=1; clearTimeout(this._pt2); const x=$("bdPod"); if(x) x.remove(); if(tv) try{ BoardTV.pod=null; BoardTV.push(true); }catch(e){} cb && cb(); };
    this._pt2=setTimeout(done, 4300); d.addEventListener("click", ()=>{ if(Date.now()-t0>1200) done(); }); const t0=Date.now(); },
  podHtml(title, D, mine){ const E=x=>this.esc(x), MA=MiniG.A((this.o&&this.o.cfg.sk)||"e"), M=[1,2,3].map(n=>'<img class="podMd" src="'+MA+'md_'+n+'.webp" alt="">'),   /* (v452) 🥇🥈🥉 → 메달 그림 */ pf=x=>'<i class="bdPf" '+this.pf(x.ch)+'></i>';
    const card=(x,cls)=>x ? '<div class="podC r'+Math.min(4,x.r)+(cls||"")+(mine!=null && x.i===mine?' me':'')+'" style="--pc:'+x.col+'">'+(x.r===1?'<img class="podCr" src="'+MiniG.A((this.o&&this.o.cfg.sk)||"e")+'crown.webp" alt="">':'')+pf(x)+'<b>'+E(x.n)+'</b><em>'+x.sc+'점</em><span class="podB">'+(M[x.r-1]||x.r)+'</span>'+(x.c?'<small>+🪙'+x.c+'</small>':'')+'</div>' : '<div class="podC none"></div>';
    const top=D.slice(0,3), rest=D.slice(3), all1=D.length>1 && D.every(x=>x.r===1);
    return '<div class="podIn"><b class="podT">🏆 '+E(title)+(all1?' — 🤝 모두 같아요!':'')+'</b><div class="podS">'+card(top[1])+card(top[0])+card(top[2])+'</div>'
      +(rest.length ? '<div class="podL">'+rest.map(x=>'<span style="--pc:'+x.col+'"'+(mine!=null && x.i===mine?' class="me"':'')+'>'+x.r+'. '+pf(x)+E(x.n)+' <em>'+x.sc+'</em></span>').join('')+'</div>' : '')+'</div>'; },
  /* 🎁 보너스 별 → 🏆 */
  finale(){ const o=this.o; const B=[["ok","🧠 정답왕",p=>p.ok],["dw","⚔️ 결투왕",p=>p.dw],["coin","🪙 부자",p=>p.coin]].map(([k,n,f])=>{ const m=Math.max(...o.P.map(f)); return m>0 ? {n, w:o.P.filter(p=>f(p)===m)} : null; }).filter(Boolean);
    let i=0; const next=()=>{ if(!this.o) return; if(i>=B.length){ this.win(); return; } const b=B[i++]; b.w.forEach(p=>{ p.star++; try{ B3.starGet(p.i); }catch(e){} }); this.pl();
      this.act('<div class="bdCard bdEv"><b class="bdEvI">'+this.ic("gift","big")+'</b><b>보너스 별 · '+b.n+'</b><div class="bdTg">'+b.w.map(p=>'<span class="bdWin" style="--pc:'+p.col+'">'+this.pfh(p)+this.esc(p.n)+' ⭐+1</span>').join('')+'</div></div>'); try{ SFX.tone(784,.2,"triangle",.06,1175); }catch(e){}
      this._to=setTimeout(next, 2300); };
    this.ban("🎁 보너스 별!", "good", 1500); this._to=setTimeout(next, 1500); },
  win(){ const o=this.o; o.fin=true; clearInterval(this._tm); const R=o.P.slice().sort((a,b)=>b.star-a.star || b.coin-a.coin || b.ok-a.ok), p=R[0];
    const rk=[]; R.forEach((x,i)=>{ const y=R[i-1]; rk[i] = y && x.star===y.star && x.coin===y.coin && x.ok===y.ok ? rk[i-1] : i+1; }); o.rk=rk;   /* (v536) ⭐·🪙·⭕ 모두 같으면 같은 등수 · 같은 💎 */
    const co=R.filter((x,i)=>rk[i]===1);
    try{ SFX.tone(523,.2,"triangle",.06); setTimeout(()=>SFX.tone(784,.3,"triangle",.06),180); setTimeout(()=>SFX.tone(1046,.4,"triangle",.06),380); }catch(e){}
    const G=this.pay(R), E=x=>this.esc(x), miss=Object.keys(o.miss||{}).slice(0,8);
    this.place(); this.pl(); try{ B3.party(p.i); }catch(e){} if(o.tv) try{ BoardTV.end(R, G); }catch(e){}
    if(o.tv) try{ Cls.bar("board", BoardTV.room, {W:o.miss, ok:o.P.reduce((a,x)=>a+(x.ok|0),0), ng:o.P.reduce((a,x)=>a+(x.ng|0),0), n:o.P.reduce((a,x)=>a+((x.mem||[]).length||1),0), t0:Date.now()}, "우승 "+String(p.n||"").slice(0,10)); }catch(e){}   /* (v656) 🏫 */
    this.act('<div class="bdEnd"><b class="bdW">'+this.ic("trophy","w")+' '+(co.length>1 ? '🤝 '+co.map(x=>E(x.n)).join(' · ')+' 공동 우승!' : E(p.n)+' 우승!')+'</b><div class="bdRk">'+R.map((x,i)=>'<div style="--pc:'+x.col+'"><em>'+(["🥇","🥈","🥉"][rk[i]-1]||rk[i])+'</em>'+this.pfh(x)+'<span>'+E(x.n)+'<small>⭐'+x.star+' · 🪙'+x.coin+' · ⭕ '+x.ok+'</small></span><strong>'+(G[i]==null ? '<small>연습</small>' : G[i]>0 ? '💎 +'+G[i] : '<small>오늘 💎 다 받음</small>')+'</strong></div>').join('')+'</div>'
      +(miss.length ? '<p class="bdMiss">오늘 헷갈린 단어: '+miss.map(x=>'<b>'+E(dispEn(x))+'</b>').join(' · ')+'</p>' : '')+'<div class="bdEndB"><button data-bd="again">🔁 한 판 더</button>'+(o.tv && BoardTV.kid ? '' : '<button data-bd="setup">⚙️ 바꾸기</button>')+'<button data-bd="quit">나가기</button></div></div>'); },   /* (v536) 아이 방장은 「바꾸기」(선생님 설정 화면) 없음 */
  /* 💎 = 명단에서 고른 아이만 · 하루 2판 · 이 기기 주인은 바로, 다른 아이는 🎁 배달 */
  pay(R){ const day=new Date(Date.now()+9*3600e3).toISOString().slice(0,10); let L={}; try{ L=JSON.parse(localStorage.getItem("hyeng_board_day"))||{}; }catch(e){} if(L.d!==day) L={d:day, n:{}};
    let me=null; try{ me=Kid.me(); }catch(e){} let pad=""; try{ pad=(localStorage.getItem("hyeng_nick")||"").slice(0,14); }catch(e){}
    let K={}; try{ K=HyBoss.kids()||{}; }catch(e){}
    const one=(id, n, g)=>{ if((L.n[id]|0)>=this.DAYMAX) return 0; L.n[id]=(L.n[id]|0)+1;
      if(me && me.id===id && !(this.o && this.o.tv)) try{ Wallet.addGems(g, "board"); }catch(e){}   /* (v440) 점검: 📺 TV 기기에 고른 이름이 남아 있으면 그 아이 보석이 TV 지갑으로 갔음 → TV 모드는 모두 선물로 */
      else try{ Gift.send("/hy/gift/"+Gift.sid(id)+"/"+FB.id(), {at:Date.now(), from:pad, n:String(n).slice(0,12), g}); }catch(e){}
      return g; };
    const rk=(this.o && this.o.rk)||[]; const out=R.map((x,i)=>{ const g=(this.GEMS[(rk[i]||i+1)-1]||3);
      if(x.mem){ const M=x.mem.filter(m=>K[m.id]); if(!M.length) return null; const r=M.map(m=>one(m.id, m.n, g)); return Math.max(...r); }   /* (v433) 📺 수업판 = 명단에 있는 아이 모두 (팀이면 팀원 모두) */
      if(!x.id) return null; return one(x.id, x.n, g); });
    try{ localStorage.setItem("hyeng_board_day", JSON.stringify(L)); }catch(e){} return out; }
};

/* ═════════ (v433) 📺 파티 보드 수업판 — TV(선생님 기기) + 아이마다 패드
   사용자: "TV 로 보여 주는 건 하나도 없네" · "TV 중계 형식은? 어떻게 할까?" → 제안대로(사용자 "이대로 만들기") · 팀전 문제 = 팀원 모두 각자 패드(절반 이상 맞히면 성공)
   · 방 = /battle/<4자리> (교실 배틀과 같은 자리·규칙 — cfg.k="board") · TV 가 판 상태(st)를 씀 · 패드는 자기 자리(p/<아이>)에만 씀
   · 패드 입력 = TV 화면 카드(Board.act)와 똑같은 HTML 을 받아 그대로 그리고, 누른 단추(data-bd)를 p/<아이>/a 로 보냄 → TV 가 Board.cmd 로 그대로 실행 (규칙 코드 하나)
   · 안 멈추게: 차례 15초 / 문제 시간 지나면 TV 가 대신(굴리기 · 그냥 가기 · 아무나) · 패드는 새로고침·튕겨도 「↩ 다시 들어가기」
   · 미니게임 = 모든 패드에서 동시에 한 장 가득(MiniG) · TV = 실시간 점수 막대 · 📺 LIVE 자막(TvCast) */
var BoardTV = {
  TEAMS:[["빨강팀","🔴"],["파랑팀","🔵"],["초록팀","🟢"],["노랑팀","🟡"]],
  room:null, cfg:null, P:{}, h:null, rq:null, rid:0, seen:{}, votes:{}, tm:{}, mode:null, nT:0, mgS:null, mgO:null, cheerAt:{},
  on(){ return !!(Board.o && Board.o.tv); },
  esc(t){ return Raid.esc(t); },
  now(){ return Date.now()+(this.off|0); },   /* (v447) 서버 시계 — 미니게임 시작·끝을 모든 패드가 같은 순간에 */
  /* ── 방 만들기 + 기다리는 방(로비) ── */
  /* (v448) 사용자: "아이들끼리 방을 만들어서 하는 보드게임은 어떻게 열 거야?" → 🎲 친구랑 보드게임 = 방장 아이 패드가 판(TV 역할) + 같이 플레이 · 친구들은 🎮 수업 게임 → 방 번호
     cfg.kid = {id, n, ch} (방장) · 개인전만 · 2~6명 · 방장 차례가 아닐 때 판의 카드는 못 누름 · 미니게임은 방장 화면에서도 */
  KIDMAX:6,
  host(cfg){ this.stop(true); this.cfg=cfg; this.P={}; this._first={}; this.res=null; this.coV={}; this.tm={}; this.mode=null; this.nT=0; this.rid=0; this.seen={}; this.kid=cfg.kid||null;
    const d=document.createElement("div"); d.id="board"; d.className="bdModeSet bdLobbyOn sk-"+(cfg.sk||"e")+(this.kid?" kidHost":" lb4B");
    /* (v738) 📺 선생님 TV = 대기 화면 v4 (보드 그림 · 규칙 한 줄 · 방 번호 · 팀) · ✕ 대신 🔒 꾹 — 아이 방장 보드(kid)는 그대로 */
    if(!this.kid){ const r=[10,15,20].indexOf(cfg.rounds|0)>=0 ? cfg.rounds|0 : 10;
      d.innerHTML='<div class="bdLob lb4">'+Lob4.top('📚 오늘 단어 · '+this.esc(Lob4.rng(cfg.set, cfg.from, cfg.to)), '⏱ 약 '+({10:12,15:18,20:25})[r]+'분 · '+r+'라운드', 'bd')
        +Lob4.head('🎲 영어 파티 보드!', '주사위 굴려 칸 이동 · 칸마다 영어 미니 게임 · ⭐ 별을 가장 많이 모으면 우승')
        +'<div class="lb4Code"><b id="lbRoom">····</b><span>패드 첫 화면 🎮 <b>수업 게임</b><br>→ 방 번호</span></div>'
        +'<div class="bdLobMode" id="lbMode"></div><div class="bdLobKids" id="lbKids"></div><p class="bdLobMsg" id="lbMsg"></p><p class="bdLobNet" id="lbNet" hidden>📶 학원 서버(인터넷)에 연결이 안 돼요<br><small>아이 패드가 이 방에 못 들어와요 — 와이파이를 확인해 주세요</small></p>'
        +'<div class="lb4Go"><small id="lbN"></small><div><button class="bdGo stGo big lb4Btn" data-lb="go" id="lbGo" disabled>▶ 시작</button></div></div></div>'; }
    else d.innerHTML='<div class="bdLob"><div class="bdSetHd"><button class="bdX" data-lb="x" aria-label="닫기">✕</button><b>'+(this.kid ? '🎲 친구랑 보드게임 <small>방장 '+this.esc(this.kid.n)+'</small>' : '📺 영어 파티 보드 · 수업')+'</b></div>'
      +'<div class="bdLobRoom"><small>'+(this.kid ? '친구 패드 → 첫 화면 <b>🎮 수업 게임</b> → 이 번호' : '아이 패드 → <b>🎮 수업 게임</b> → 방 번호')+'</small><b id="lbRoom">····</b></div>'
      +(this.kid ? '<div class="bdLobKidCfg"><span>📚 '+this.esc(Study.label(cfg.set))+' · Stage '+(cfg.from+1)+'~'+(cfg.to+1)+'</span><span class="lbLen">'+[10,15,20].map(n=>'<button data-lb="len" data-n="'+n+'"'+((cfg.rounds||10)===n?' class="on"':'')+'>'+n+'라운드</button>').join('')+'</span></div>' : '')
      +'<div class="bdLobMode" id="lbMode"></div><div class="bdLobKids" id="lbKids"></div><p class="bdLobMsg" id="lbMsg"></p><p class="bdLobNet" id="lbNet" hidden>📶 학원 서버(인터넷)에 연결이 안 돼요<br><small>친구 패드가 이 방에 못 들어와요 · 와이파이를 확인해 주세요</small></p>'
      +'<button class="bdGo" data-lb="go" id="lbGo" disabled>▶ 시작</button></div>';
    document.body.appendChild(d); document.body.classList.add("arOn");
    d.addEventListener("click", e=>{ const b=e.target.closest && e.target.closest("[data-lb]"); if(!b) return; try{ SFX.click(); }catch(er){} const a=b.dataset.lb;
      if(a==="x"){ if(confirm(this.kid ? "방을 닫을까요?" : "수업판을 닫을까요?")) this.stop(); } else if(a==="go") this.go(); else if(a==="solo"||a==="team"){ this.mode=a; this.lobby(); }
      else if(a==="len"){ this.cfg.rounds=+b.dataset.n; d.querySelectorAll("[data-lb=len]").forEach(x=>x.classList.toggle("on", x===b)); }
      else if(a==="nt"){ this.nT=+b.dataset.n; this.tm={}; this.lobby(); } else if(a==="mix"){ this.tm={}; this.mix=1; this.lobby(); }
      else if(a==="kid" && this.mode==="team"){ const id=b.dataset.id, n=this.teamN(); this.tm[id]=((this.tm[id]|0)+1)%n; this.lobby(); } });
    freeRoom().then(r=>{ this.room=r; TvRoom.save("board", r);
      return FB.set("/battle/"+r, {cfg:{k:"board", made:Date.now(), lbl:"🎲 파티 보드", sk:cfg.sk, set:cfg.set, from:cfg.from, to:cfg.to, qt:cfg.qt, kid:this.kid ? this.kid.id : null}, st:{s:"wait", made:Date.now()}})
        .then(()=>{ if(this.kid) return FB.update("/battle/"+r+"/p/"+this.kid.id, {n:this.kid.n, t:this.kid.t||"", c:this.kid.c||"hero", dv:Raid.dev(), at:Date.now(), host:1}); }); })
      .then(()=>{ FB.clock("/battle/"+this.room+"/cfg/ck").then(o=>{ this.off=o|0; }); if(!$("lbRoom")) return; $("lbRoom").textContent=this.room; this.listen(); this.lobby(); if(!this.kid) try{ TvCast.mount(); TvCast.say("📺 방 번호 "+this.room+" 로 들어와요!", 1); }catch(e){} }); },
  listen(){ if(this.h) this.h.close(); this.h=FB.listen("/battle/"+this.room+"/p", P=>{ this.P=P||{}; this.onP(); });
    clearInterval(this._tk); this._tk=setInterval(()=>this.tick(), 400); },
  kids(){ const P=this.P||{}, F=this._first||(this._first={}); Object.keys(P).sort((a,b)=>((P[a]||{}).at||0)-((P[b]||{}).at||0)).forEach(k=>{ if(F[k]==null) F[k]=Object.keys(F).length; });   /* (v536) 처음 들어온 순서로 고정 (at 은 15초마다 바뀌는 생존 신호라 로비 순서·색이 섞였음) */
    return Object.keys(P).filter(k=>P[k] && P[k].n && !P[k].out).map(k=>({id:k, n:String(P[k].n).slice(0,10), c:P[k].c||"", at:P[k].at||0})).sort((a,b)=>F[a.id]-F[b.id] || a.id.localeCompare(b.id)); },
  teamN(){ const n=this.kids().length; return this.nT || (n<=10 ? 2 : n<=15 ? 3 : 4); },
  autoMode(){ return this.kid ? "solo" : this.mode || (this.kids().length>6 ? "team" : "solo"); },
  /* 팀 나누기 — 고른 팀은 그대로 · 새로 온 아이는 사람이 적은 팀 · 섞기 = 처음부터 고르게 */
  assign(){ const K=this.kids(), n=this.teamN(); let order=K.map(k=>k.id); if(this.mix){ order=shuffle(order); this.mix=0; }
    order.forEach(id=>{ if(this.tm[id]==null || this.tm[id]>=n){ const c=Array(n).fill(0); Object.keys(this.tm).forEach(k=>{ if(this.tm[k]<n && K.some(x=>x.id===k)) c[this.tm[k]]++; }); this.tm[id]=c.indexOf(Math.min(...c)); } }); return this.tm; },
  ch(c){ const i=CHARACTERS.findIndex(x=>x.id===c); return i>=0 ? i : 0; },
  lobby(){ if(!$("lbKids") || Board.o) return; const K=this.kids(), m=this.autoMode(), E=x=>this.esc(x), pf=k=>Board.pfh({ch:this.ch(k.c)});
    $("lbMode").innerHTML= this.kid ? '' : '<button data-lb="solo"'+(m==="solo"?' class="on"':'')+'>🙋 개인전</button><button data-lb="team"'+(m==="team"?' class="on"':'')+'>👥 팀전</button>'
      +(m==="team" ? '<span class="lbNt">'+[2,3,4].map(n=>'<button data-lb="nt" data-n="'+n+'"'+(this.teamN()===n?' class="on"':'')+'>'+n+'팀</button>').join('')+'<button data-lb="mix">🔀 섞기</button></span>' : '');
    if(m==="team"){ const tm=this.assign(), n=this.teamN();
      $("lbKids").innerHTML='<div class="lbTeams n'+n+'">'+Array.from({length:n},(x,t)=>'<div class="lbTeam" style="--pc:'+Board.COL[t]+'"><b>'+this.TEAMS[t][1]+' '+this.TEAMS[t][0]+' <small>'+K.filter(k=>tm[k.id]===t).length+'명</small></b>'
        +K.filter(k=>tm[k.id]===t).map(k=>'<button class="lbKid" data-lb="kid" data-id="'+E(k.id)+'">'+pf(k)+E(k.n)+'</button>').join('')+'</div>').join('')+'</div>'; }
    else $("lbKids").innerHTML=K.length ? '<div class="lbSolo">'+K.map((k,i)=>'<span class="lbKid" style="--pc:'+(Board.COL[i]||"#888")+'">'+pf(k)+E(k.n)+'</span>').join('')+'</div>' : '';
    const tmN = m==="team" ? (()=>{ const tm=this.assign(); return new Set(K.map(k=>tm[k.id]).filter(t=>t!=null)).size; })() : 0;   /* (v440) 점검: 모두 한 팀이면 상대가 없어 결투·바꾸기에서 멈췄음 → 두 팀 이상 사람이 있어야 시작 */
    const mx=this.kid ? this.KIDMAX : 8, ok = m==="team" ? (K.length>=2 && tmN>=2) : (K.length>=2 && K.length<=mx);
    $("lbMsg").textContent = !K.length ? "아이들을 기다려요…" : K.length<2 ? (this.kid ? "친구가 들어오면 시작할 수 있어요" : "2명부터 시작할 수 있어요") : (this.kid && K.length>this.KIDMAX) ? "친구랑 보드게임은 "+this.KIDMAX+"명까지예요" : (m==="solo" && K.length>8) ? "개인전은 8명까지예요 — 👥 팀전으로 해요" : (m==="team" ? (tmN<2 && K.length>=2 ? "⚠️ 두 팀 이상에 아이가 있어야 시작해요" : "아이 이름을 누르면 다른 팀으로 옮겨요") : K.length>6 ? "사람이 많아요 — 팀전이 더 빨라요" : "");
    $("lbGo").disabled=!ok; $("lbGo").textContent="▶ 시작 ("+K.length+"명)"; if($("lbN")) $("lbN").innerHTML='<b>'+K.length+'</b>명 들어왔어요';
    this.push(true); },
  /* ── 시작 ── */
  go(){ const K=this.kids(), m=this.autoMode(); if(K.length<2) return; let P;
    if(m==="team"){ const tm=this.assign(), n=this.teamN(); P=Array.from({length:n},(x,t)=>{ const mem=K.filter(k=>tm[k.id]===t); return {n:this.TEAMS[t][0], id:"", team:t, ch:mem.length ? this.ch(mem[0].c) : t*2, mem:mem.map(k=>({id:k.id, n:k.n})), rr:0}; }).filter(p=>p.mem.length); }
    else { const KK=this.kid ? K.slice().sort((a,b)=>(b.id===this.kid.id)-(a.id===this.kid.id)).slice(0,this.KIDMAX) : K.slice(0,8); P=KK.map(k=>({n:k.n, id:"", ch:this.ch(k.c), mem:[{id:k.id, n:k.n}], rr:0})); }   /* 방장이 먼저 */
    this.mode=m; this.team=m==="team"; const d=$("board"); if(d) d.remove();
    Board.begin(Object.assign({}, this.cfg, {tv:1, sec:0, qsec:this.cfg.sec||20, P, star:null}));
    if(this.kid){ const b=$("board"); if(b) b.classList.add("kidHost"); } else try{ TvCast.mount(); TvCast.say("🎲 영어 파티 보드 시작! 별을 가장 많이 모으면 우승!", 1); }catch(e){} this.push(true); },
  /* ── 판 상태를 패드로 (0.25초에 한 번) ── */
  st(){ const o=Board.o;
    if(!o) return {s:"wait", kh:this.kid?1:0, mode:this.autoMode(), tm:this.autoMode()==="team" ? this.tm : null, tn:this.TEAMS.map(t=>t[1]+" "+t[0])};
    return {s:o.fin?"end":"play", mode:this.mode, cur:o.cur, rnd:Math.min(o.rnd,o.R), R:o.R, ro:o.ro||"", sk:o.cfg.sk,
      P:o.P.map(p=>({n:p.n, col:p.col, ch:p.ch, mem:(p.mem||[]).map(m=>m.id), star:p.star, coin:p.coin, it:p.it.slice(), pos:p.pos|0})), sp:o.star|0, req:this.rq, mg:this.mgS, pod:this.pod||null, how:this.how!=null ? this.how : null, end:this.endR||null, kh:this.kid?1:0, res:this.res||null}; },
  push(now){ if(!this.room) return; const f=()=>{ this._pt=0; this._pushAt=Date.now(); FB.set("/battle/"+this.room+"/st", Object.assign({made:Date.now()}, this.st())); };
    if(now){ clearTimeout(this._pt); f(); return; } if(!this._pt) this._pt=setTimeout(f, 250); },
  /* ── 차례인 사람 (팀이면 돌아가며 굴림) ── */
  roller(p){ const o=Board.o, m=p.mem||[]; if(!m.length){ o.ro=""; return; } const live=m.filter(x=>this.P[x.id] && !this.P[x.id].out); const L=live.length ? live : m; const r=L[(p.rr||0)%L.length]; p.rr=(p.rr||0)+1; o.ro=r.id; o.roN=r.n; },
  /* ── Board.act → 패드 요청 ── */
  req(h){ const o=Board.o; if(!o) return; const A=$("bdAct");
    if(!h || o.fin || /class="bdEnd"/.test(h)){ this.rq=null; if(A) delete A.dataset.who; this.push(); return; }
    const p=o.P[o.cur], isQ=/class="bdQ"/.test(h), mem0=(p.mem||[]).map(m=>m.id), btn=/data-bd="(roll|use|buy|tgt|star|skip|back|bag|opt|gnum|how)"/.test(h);
    /* (v440) 점검: 나갔거나 패드가 잠든(45초 소식 없음) 아이에게도 차례·문제를 보내 한 번에 15~20초씩 기다렸음 → 살아 있는 아이에게만 · 아무도 없으면 4초 뒤 대신 */
    const PP=this.P||{}, live=id=>{ const x=PP[id]; return !!x && !x.out && Date.now()-(x.at||0)<45000; }, mem=mem0.filter(live), gone=!mem.length;
    const who = isQ ? (gone ? mem0 : mem) : (o.ro && live(o.ro) ? [o.ro] : (gone ? mem0 : mem).slice(0,1));
    this.rq={id:++this.rid, who, h:h.replace(/<span class="bdTm">.*?<\/span>/,""), q:isQ?1:0, multi:isQ && who.length>1, at:Date.now(), to: gone ? (btn||isQ ? 4000 : 0) : isQ ? (o.cfg.qsec||20)*1000 : (btn ? 15000 : 0), say:(isQ && o.q && /^(lsn|lsp)$/.test(o.q.t)) ? o.q.w.en : ""};
    this.votes={}; if(isQ){ this.coV={}; this.coR=this.rid; } if(A && btn) A.dataset.who = isQ && who.length>1 ? "👥 "+p.n+" 모두" : (o.roN||p.n); else if(A) delete A.dataset.who;
    if(A && this.kid){ const mine=who.indexOf(this.kid.id)>=0; A.classList.toggle("khWait", !!btn && !mine); if(mine && btn){ this.rq.mine=1; try{ navigator.vibrate && navigator.vibrate(60); }catch(e){} } }   /* (v448) 방장 패드 = 내 차례 카드만 누름 */
    this.push(); },
  /* (v537) 👀 같이 풀기 — 기다리는 아이도 친구 문제를 같이 (맞히면 🪙1, 자기 자리 코인) · TV 문제 카드 옆에 몇 명이 골랐는지 */
  coShow(){ const A=$("bdAct"), n=Object.keys(this.coV||{}).length, q=A && A.querySelector(".bdQh"); if(!q) return; let e=q.querySelector(".bdCoN"); if(!e){ e=document.createElement("em"); e.className="bdCoN"; q.appendChild(e); } e.textContent="👀 "+n+"명 같이 풀어요"; },
  coPay(q){ const o=Board.o, V=this.coV||{}, out={}; if(!o || !q) return out; let n=0;
    Object.keys(V).forEach(id=>{ const ok=MG.right(q, V[id]); out[id]=ok?1:0; if(!ok) return; const p=o.P.find(x=>(x.mem||[]).some(m=>m.id===id)); if(p && !p._coT){ p._coT=1; Board.coin(p, 1); n++; } });
    o.P.forEach(p=>{ delete p._coT; }); this.coV={}; if(n) try{ Board.ban("👀 같이 맞힌 친구 "+n+"명 +🪙1", "good", 1400); TvCast.say("👀 같이 맞힌 친구 "+n+"명!"); }catch(e){} return out; },
  /* ── 패드에서 온 것 ── */
  onP(){ if(!Board.o){ this.lobby(); return; } const o=Board.o, P=this.P||{};
    /* 팀전: 늦게 온 아이는 사람이 적은 팀에 */
    if(this.team) this.kids().forEach(k=>{ if(o.P.some(p=>p.mem.some(m=>m.id===k.id))) return; const t=o.P.slice().sort((a,b)=>a.mem.length-b.mem.length)[0]; if(t){ t.mem.push({id:k.id, n:k.n}); try{ TvCast.say("🙋 "+this.esc(k.n)+" → "+this.esc(t.n)+" 합류!"); }catch(e){} this.push(); } });
    Object.keys(P).forEach(id=>{ const x=P[id]||{};
      /* 응원 이모지 */
      if(x.ch && x.ch.at && x.ch.at!==this.cheerAt[id]){ const first=this.cheerAt[id]==null; this.cheerAt[id]=x.ch.at; if(!first || Date.now()-x.ch.at<4000) this.cheer(x.ch.e, x.n); }
      const cq=x.co, rq0=this.rq; if(cq && rq0 && rq0.q && cq.r===rq0.id && rq0.who.indexOf(id)<0 && this.coV[id]==null){ this.coV[id]=+cq.k; this.coShow(); }   /* (v537) 👀 같이 풀기 */
      const a=x.a, rq=this.rq; if(!a || !rq || a.r!==rq.id || this.seen[id+":"+a.r]) return; this.seen[id+":"+a.r]=1; if(rq.who.indexOf(id)<0) return;
      if(rq.multi){ if(a.a==="opt"){ this.votes[id]=+a.k; if(rq.who.every(w=>this.votes[w]!=null)) this.finish(); } return; }
      const A0=$("bdAct"), h0=A0 ? A0.innerHTML : "", rid0=this.rid;
      this.rq=null; this.push(); Board.cmd(a.a, {k:a.k, i:a.i});
      /* (v440) 점검: 아무 일도 안 일어난 누름(살 수 없는 물건·놓을 수 없는 자리 등)이면 같은 카드를 다시 보냄 — 아니면 패드에 단추가 없어 판이 멈춤 */
      setTimeout(()=>{ const A=$("bdAct"); if(Board.o && !Board.o.fin && !this.rq && !this.mgO && this.rid===rid0 && A && A.innerHTML===h0 && /data-bd=/.test(h0)) this.req(h0); }, 400); });
    if(this.mgO) this.mgDraw(); },
  /* 팀원 모두 문제 → 절반 이상 맞히면 성공 */
  finish(){ const o=Board.o, rq=this.rq; if(!o || !rq || !o.q) return; this.rq=null; const q=o.q, ids=rq.who, V=this.votes;
    const right=ids.filter(id=>V[id]!=null && MG.right(q, V[id])).length, ok=right>=Math.ceil(ids.length/2);
    const ks=ids.map(id=>V[id]).filter(k=>k!=null), k=ok ? ks.find(x=>MG.right(q,x)) : (ks.find(x=>!MG.right(q,x)) ?? -1);
    Board.ban("👥 "+right+" / "+ids.length+" 맞혔어요"+(ok?" — 성공!":""), ok?"good":"bad", 1400); this.push(); Board.answer(k==null?-1:k, ok); },
  /* 시간이 지나면 대신 */
  tick(){ const o=Board.o, now=Date.now();
    /* (v687) QA: 인터넷이 끊긴 채 방을 만들면 번호는 나오는데 친구가 못 들어옴(이 기기 안에서만 도는 방) — 아무 말이 없었음 → 로비에 알림 */
    { const nw=$("lbNet"); if(nw){ const off=(FB.mode()!=="fb" && !window.HY_FB_LOCAL) || navigator.onLine===false; if(nw.hidden===off) nw.hidden=!off; } }
    if(this.kid && this.room && now-(this._hbAt||0)>15000){ this._hbAt=now; try{ FB.update("/battle/"+this.room+"/p/"+this.kid.id, {at:now}); }catch(e){} }   /* (v448) 방장도 살아 있음 */
    if(o){ const rq=this.rq; if(rq && rq.to && now-rq.at>rq.to){
        if(rq.q){ if(rq.multi) this.finish(); else { this.rq=null; this.push(); Board.answer(-1); } }
        else { const B=[...rq.h.matchAll(/data-bd="(\w+)"(?:[^>]*?data-(?:k|i)="([^"]*)")?/g)].map(m=>({a:m[1], v:m[2]})), pick=["roll","skip","back"].map(a=>B.find(b=>b.a===a)).find(Boolean) || B.find(b=>b.a==="tgt");
          this.rq=null; this.push(); if(pick){ try{ TvCast.say("⏱ 시간이 지나서 대신 눌렀어요"); }catch(e){} Board.cmd(pick.a, {k:pick.v, i:pick.v}); } } }
      if(this.mgO) this.mgTick(); }
    if(this.room && now-(this._pushAt||0)>5000) this.push(true);   /* (v536) 5초마다 살아 있음 (패드가 TV 꺼짐을 알게) */
    if(!this.kid) try{ const P={}; if(o) o.P.forEach(p=>{ P["p"+p.i]={n:p.n, sc:p.star}; }); else this.kids().forEach(k=>{ P[k.id]={n:k.n, sc:0}; });   /* (v536) 아이 방장 폰엔 TV 자막 없음 */
      TvCast.feed({key:"bd"+this.room, s:o ? (o.fin ? "end" : "run") : "wait", P, room:this.room, unit:"⭐", win:o && o.fin && this.endR && this.endR[0] ? this.esc(this.endR[0].n) : ""}); }catch(e){} },
  /* ── 미니게임 / 결투 = 패드마다 동시에 ── */
  open(cfg, done){ const o=Board.o; let kind=cfg.kind, sec=cfg.sec; if(!MiniG.L[kind]){ kind="ox"; sec=15; }
    const who=[].concat(...cfg.P.map(p=>(p.mem||[]).map(m=>m.id))); let ws=[]; try{ ws=cfg.ctx.words(); }catch(e){} const S=MiniG.seq(ws, kind), N=MiniG.nm(kind, o.cfg.sk);
    const go=this.now()+4500+MiniG.HOWMS;   /* (v447) 사용자: "애들마다 시간이 제각각 · 누구는 끝났는데 누구는 계속" → 서버 시각으로 시작·끝을 정해 보냄 (늦게 받은 패드도 같은 순간에 끝) */
    this.rq=null; this.mgS={id:++this.rid, kind, sec, who, sk:o.cfg.sk, t:cfg.title && /결투/.test(cfg.title) ? "⚔️ 결투 · "+N[0] : N[0], how:N[1], L:S.list.map(w=>w.en), tf:S.tf.map(x=>x?1:0), dk:S.dk, r:S.r, go, end:go+sec*1000};
    this.mgO={cfg, done, kind, sec, who, P:cfg.P, t0:Date.now(), go, end:go+sec*1000, id:this.mgS.id, sc:{}};
    if(kind==="paint"){ const id=this.mgO.id, N0=MiniG.PT[0]*MiniG.PT[1]; this.mgO.pt=Array(N0).fill(-1); if(this._pth) this._pth.close();
      this._pth=FB.listen(MiniG.ptPath(this.room, id), t=>{ const m=this.mgO; if(!m || m.id!==id) return; for(let i=0;i<N0;i++){ const v=t && t[i]; m.pt[i] = (v==null || v==="") ? -1 : +v; } this.mgDraw(); }); }
    const A=MiniG.A(o.cfg.sk), d=document.createElement("div"); d.id="bdTvMG"; d.className="sk-"+(o.cfg.sk==="k"?"k":"e"); d.style.setProperty("--mgParty", "url("+cssU(A+"bg_"+MiniG.bg(kind)+".webp")+")");
    d.innerHTML='<div class="tmHd"><img src="'+A+'em_'+MiniG.em(kind)+'.webp" alt=""><span><b>'+this.esc(this.mgS.t)+'</b><small>'+this.esc(N[1])+' · 📱 각자 패드로!</small></span><em id="tmT">5</em></div><div class="tmHow" id="tmHow">'+MiniG.howHtml(kind, o.cfg.sk)+'</div><div class="tmBody'+(kind==="paint"?' pt':'')+'">'+(kind==="paint" ? '<div class="tmPt" id="tmPt" style="grid-template-columns:repeat('+MiniG.PT[0]+',1fr)"></div>' : '')+'<div class="tmBars" id="tmBars"></div></div>';
    document.body.appendChild(d); this.mgDraw(); this.push(true); if(!this.kid) try{ TvCast.say("🎮 "+this.mgS.t+" — 모두 패드를 봐요!", 1); TvCast.ding("go"); }catch(e){}
    if(this.kid && who.indexOf(this.kid.id)>=0) this.khPlay(d, S); },
  /* (v448) 방장 패드도 미니게임 — TV 점수판 대신 내 게임 (점수는 작은 막대로 위에) · 같은 서버 시각으로 시작·끝 · 점수는 내 자리(p/<방장>)에 */
  khPlay(d, S){ const m=this.mgS, id=this.kid.id, mi=Board.o.P.findIndex(p=>(p.mem||[]).some(x=>x.id===id)), me={i:Math.max(0,mi), k:Math.max(0,mi)%4, col:Board.COL[Math.max(0,mi)]};
    d.classList.add("kh"); const B=$("tmBars"); if(B) B.classList.add("mini");
    d.insertAdjacentHTML("beforeend", '<div class="khMG"><div class="bpMgHd"><em id="khSc">0</em><span id="khT"></span></div><div class="mgG" id="khG"></div><div class="bpMgIn" id="khIn"><img class="mgEm" src="'+MiniG.A(m.sk)+'em_'+MiniG.em(m.kind)+'.webp" alt=""><b>'+this.esc(m.t)+'</b><small>'+this.esc(m.how||"")+'</small>'+MiniG.howHtml(m.kind, m.sk)+'<div class="mgCnt" id="khCnt"></div></div></div>');
    if(m.kind==="paint"){ S.share=BoardPad.fbShare(MiniG.ptPath(this.room, m.id), MiniG.PT[0]*MiniG.PT[1]); this._khSh=S.share; }
    const goL=m.go-(this.off|0), endL=m.end-(this.off|0); let g=null, last=0, sentAt=0, sent=-1, lastC="";
    const send=fin=>{ sent=g.sc; sentAt=Date.now(); FB.update("/battle/"+this.room+"/p/"+id, {mg:{id:m.id, sc:g.sc, fin:fin?1:0}, at:Date.now()}); };
    const loop=now=>{ if(!this.mgO || this.mgO.id!==m.id){ if(g) g.dead=1; if(this._khSh){ this._khSh.close(); this._khSh=null; } return; } this._khRaf=requestAnimationFrame(loop);
      const left=goL-Date.now(), C=$("khCnt");
      if(!g){ if(left>0){ const t=MiniG.cnt(left); if(C && t!==lastC){ lastC=t; C.textContent=t; if(t) try{ SFX.tone(660,.1,"triangle",.05); }catch(e){} } return; }
        const I=$("khIn"); if(I) I.remove(); g=MiniG.mount($("khG"), m.kind, S, m.sk, me); send(0); last=now; return; }
      if(g.dead) return; const dt=Math.min(0.5,(now-last)/1000); last=now; g.adv(dt); const T=(endL-Date.now())/1000;
      const sc=$("khSc"), tt=$("khT"); if(sc && sc.textContent!==String(g.sc)) sc.textContent=g.sc; if(tt) tt.textContent="⏱ "+Math.max(0,Math.ceil(T));
      if(g.sc!==sent && Date.now()-sentAt>400) send(0);
      if(T<=0){ g.dead=1; send(1); if(this._khSh){ this._khSh.close(); this._khSh=null; } const K=d.querySelector(".khMG"); if(K) K.insertAdjacentHTML("beforeend", '<div class="bpMgEnd"><b>⏱ 끝! '+g.sc+'점</b><small>🏆 결과 발표를 기다려요</small></div>'); } };
    this._khRaf=requestAnimationFrame(loop); },
  mgSc(){ const m=this.mgO, P=this.P||{}, sc={};
    /* (v440) 점검: 안 들어온·나간 팀원의 0점까지 평균에 넣어 팀이 손해 → 이번 게임 점수를 보낸 팀원만 (아무도 없으면 0) */
    if(m.kind==="paint" && m.pt){ const c=MiniG.ptCount(m.pt); m.P.forEach(p=>{ sc[p.i]=c[p.i]|0; }); return sc; }   /* (v447) 🎨 = 판에 남은 칸 수 (TV 가 판을 봄) */
    m.P.forEach(p=>{ const L=(p.mem||[]).map(x=>{ const g=(P[x.id]||{}).mg; return g && g.id===m.id ? +g.sc||0 : null; }).filter(v=>v!=null); sc[p.i]= L.length ? Math.round(L.reduce((a,b)=>a+b,0)/L.length*10)/10 : 0; }); return sc; },
  mgDraw(){ const m=this.mgO, B=$("tmBars"); if(!m || !B) return;
    const G=$("tmPt"); if(G && m.pt){ if(G.children.length!==m.pt.length) G.innerHTML=m.pt.map(()=>'<i></i>').join(''); m.pt.forEach((v,i)=>{ const el=G.children[i], c=v>=0 ? (Board.COL[v]||"#888") : ""; if(el._c!==c){ el._c=c; el.style.background=c; } }); } const sc=this.mgSc(), mx=Math.max(5, ...Object.values(sc)), E=x=>this.esc(x), R=m.P.slice().sort((a,b)=>sc[b.i]-sc[a.i]);
    B.innerHTML=R.map((p,r)=>'<div class="tmBar" style="--pc:'+p.col+'"><span>'+(r===0 && sc[p.i]>0 ? '👑 ' : '')+Board.pfh(p)+E(p.n)+(p.mem && p.mem.length>1 ? ' <small>'+p.mem.length+'명 평균</small>' : '')+'</span><i style="width:'+Math.max(2, sc[p.i]/mx*100)+'%"></i><em>'+sc[p.i]+'</em></div>').join(''); },
  mgTick(){ const m=this.mgO, now=this.now(), T=$("tmT"), P=this.P||{}, pre=now<m.go;
    if(T){ const s=pre ? Math.max(1, Math.ceil((m.go-now)/1000)) : Math.max(0, Math.ceil((m.end-now)/1000)); T.textContent = pre ? s : now>=m.end ? "⏱ 끝!" : "⏱ "+s; T.classList.toggle("hurry", !pre && s<=5); }
    if(!pre){ const H=$("tmHow"); if(H) H.remove(); } this.mgDraw(); const fin=m.who.every(id=>{ const g=(P[id]||{}).mg; return (g && g.id===m.id && g.fin) || !P[id] || Date.now()-(P[id].at||0)>60000; });
    /* (v447) 끝 = 모두 같은 서버 시각 · 마지막 점수가 올 때까지 조금 (다 왔으면 0.8초 · 아니면 4초) */
    if(now>m.end+4000 || (now>m.end+800 && fin)){ const sc=this.mgSc(), cb=m.done; if(this._pth){ this._pth.close(); this._pth=null; } this.mgO=null; this.mgS=null; this.push(true); const d=$("bdTvMG"); if(d){ d.classList.add("end"); setTimeout(()=>d.remove(), 900); } cb && cb(sc); } },
  cheer(e, n){ if(!/^(👏|😆|😮|🔥|💪|❤️)$/.test(String(e||""))) return; const s=document.createElement("div"); s.className="bdCheer"; s.innerHTML='<b>'+e+'</b><small>'+this.esc(String(n||"").slice(0,10))+'</small>'; s.style.left=(8+Math.random()*80)+"%"; document.body.appendChild(s); setTimeout(()=>s.remove(), 2600); },
  /* ── 끝 ── */
  end(R, G){ const rk=(Board.o && Board.o.rk)||[]; this.endR=R.map((p,i)=>({n:p.n, col:p.col, star:p.star, coin:p.coin, mem:(p.mem||[]).map(m=>m.id), g:G[i], r:rk[i]||i+1})); this.rq=null; this.push(true); },
  again(){ this.endR=null; try{ Cls.hide(); }catch(e){} },
  stop(keepUi){ try{ Cls.hide(); }catch(e){} clearInterval(this._tk); clearTimeout(this._pt); this._pt=0; if(this.h) this.h.close(); this.h=null; if(this.room){ try{ clearTimeout(this._pt); this._pt=0; FB.update("/battle/"+this.room+"/st", {s:"end", bye:1, end:null, req:null, mg:null}); }catch(e){} TvRoom.save(null); }
    if(this._pth){ this._pth.close(); this._pth=null; } this.pod=null; this.how=null; cancelAnimationFrame(this._khRaf); if(this._khSh){ try{ this._khSh.close(); }catch(e){} this._khSh=null; }
    if(this.kid && this.room) try{ FB.update("/battle/"+this.room+"/p/"+this.kid.id, {out:1}); }catch(e){} this.kid=null;
    this.room=null; this.rq=null; this.mgO=null; this.mgS=null; this.endR=null; try{ TvCast.stop(); }catch(e){} const g=$("bdTvMG"); if(g) g.remove();
    if(!keepUi){ const d=$("board"); if(d && d.classList.contains("bdLobbyOn")){ d.remove(); document.body.classList.remove("arOn"); } } }
};

/* (v448) 🎲 아이들끼리 — 🎮 수업 게임 창에서 「방 만들기」(언제나) · 「한 패드로 같이」(관리자가 켰을 때 · /hy/roster/bd/pad) */
const BoardKid = {
  padOn(){ return !!(((HyBoss.R||{}).bd||{}).pad); },
  /* 범위 = 방장이 Daily 30 에서 하고 있는 책 · 지금 Stage 까지 5개 */
  range(){ let S={}; try{ S=Study.load(); }catch(e){} let set=S.set; if(!set || !WORD_SETS[set] || !Study.lessons(set).length) set="elem";
    const L=Study.lessons(set), n=(S.last||{})[set], i=Math.max(0, L.findIndex(x=>x.n===n)); return {set, from:Math.max(0, i-4), to:Math.max(i, Math.min(L.length-1, 2)), sk:Study.bookOf(set)==="k" ? "k" : "e"}; },
  host(who){ if(!who || !who.id){ hyToast("👤 먼저 내 이름을 골라요", 1800); return; } RaidJoin.close();
    let c="hero"; try{ c=G.char||"hero"; }catch(e){} const r=this.range();
    BoardTV.host({sk:r.sk, set:r.set, from:r.from, to:r.to, qt:r.sk==="k" ? ["pic","lsn"] : ["mean","pic"], sec:20, rounds:10, kid:{id:who.id, n:String(who.n||"").slice(0,10), t:who.t||"", c}}); },
  pad(){ if(!this.padOn()){ hyToast("🪑 한 패드 보드게임은 선생님이 켜면 열려요", 2000); return; } RaidJoin.close(); Board.setup({kid:1}); }
};

/* ── 아이 패드 ── */
var BoardPad = {
  room:null, me:null, st:{}, h:null, ans:0, mgId:0, g:null,
  join(r, pk){ this.leave(); this.room=String(r); this.me=pk.id; this.nm=String(pk.n||"").slice(0,10); RaidJoin.saveLast(r); let c="hero"; try{ c=G.char||"hero"; }catch(e){}
    FB.update("/battle/"+r+"/p/"+this.me, {n:this.nm, t:pk.t||"", c, dv:Raid.dev(), at:Date.now(), out:null});
    const d=document.createElement("div"); d.id="board"; d.className="bdModePad sk-e";
    d.innerHTML='<div class="bpTop"><button class="bdX" data-bp="x" aria-label="나가기">✕</button><div class="bpMe" id="bpMe"></div><b class="bdRnd" id="bpRnd"></b></div><div class="bpMap" id="bpMap" hidden></div><div class="bpBody" id="bpBody"></div><div class="bpMG" id="bpMG" hidden></div>';
    document.body.appendChild(d); document.body.classList.add("arOn");
    d.addEventListener("click", e=>{ const t=e.target; if(!t.closest) return; const x=t.closest("[data-bp]");
      if(x){ const a=x.dataset.bp; if(a==="x"){ if(confirm("수업판에서 나갈까요?")) this.leave(true); } else if(a==="ch") this.cheer(x.dataset.e); return; }
      const b=t.closest("[data-bd]"); if(!b || b.disabled) return; const rq=this.st.req;
      if(rq && rq.q && rq.who.indexOf(this.me)<0 && this.mine()>=0){ if(b.dataset.bd==="say"){ try{ DexDet.say(rq.say); }catch(er){} return; } if(b.dataset.bd!=="opt" || this.coAns===rq.id) return;   /* (v537) 👀 같이 풀기 — 친구 문제를 기다리는 동안 맞히면 🪙1 */
        this.coAns=rq.id; try{ SFX.click(); }catch(er){} b.classList.add("pick","bpSent"); FB.update("/battle/"+this.room+"/p/"+this.me, {co:{r:rq.id, k:+b.dataset.k}, at:Date.now()}); setTimeout(()=>this.draw(), 250); return; }
      if(!rq || rq.who.indexOf(this.me)<0 || this.ans===rq.id) return;
      if(b.dataset.bd==="say"){ try{ DexDet.say(rq.say); }catch(er){} return; }
      this.ans=rq.id; try{ SFX.click(); }catch(er){} b.classList.add("bpSent"); if(b.dataset.bd==="opt") b.classList.add("pick");
      FB.update("/battle/"+this.room+"/p/"+this.me, {a:{r:rq.id, a:b.dataset.bd, k:b.dataset.k!=null?b.dataset.k:null, i:b.dataset.i!=null?b.dataset.i:null, at:Date.now()}, at:Date.now()});
      setTimeout(()=>this.draw(), 300); });
    FB.get("/battle/"+r+"/cfg").then(c=>{ if(c && $("board") && this.room===String(r)) $("board").className="bdModePad sk-"+(c.sk==="k"?"k":"e"); });
    this._madeAt=Date.now(); clearInterval(this._gw); this._gw=setInterval(()=>{ if(!this.room) return; const s=this.st||{}, g=(s.s==="wait"||s.s==="play") && Date.now()-this._madeAt>45000; if(g!==!!this._gone){ this._gone=g; this.draw(); } }, 3000);   /* (v536) TV·방장 기기가 꺼지면 옛 화면에 멈춰 있던 것 */
    this.h=FB.listen("/battle/"+r+"/st", s=>{ if(s && s.made!==(this.st||{}).made){ this._madeAt=Date.now(); this._gone=false; } this.st=s||{}; this.draw(); });
    this.off=0; setTimeout(()=>FB.clock("/battle/"+r+"/p/"+this.me+"/ck").then(o=>{ this.off=o|0; }), 300);   /* (v447) 서버 시계 — 미니게임 시작·끝을 TV 와 같게 */
    this._hb=setInterval(()=>{ if(this.room) FB.update("/battle/"+this.room+"/p/"+this.me, {at:Date.now()}); }, 15000); },
  now(){ return Date.now()+(this.off|0); },
  /* (v447) 🎨 땅따먹기 칸 = /battle/<방>/fx/pt<게임> (v713 · 칸 → 판의 자리) · 내가 칠한 것은 0.15초씩 모아 보냄 */
  fbShare(path, N){ const A=Array(N).fill(-1), T=Array(N).fill(0), F=[]; let q={}, qt=0;
    const h=FB.listen(path, t=>{ for(let i=0;i<N;i++){ if(q[i]!=null) continue; const v=t && t[i]; A[i]=(v==null || v==="") ? -1 : +v; } F.forEach(f=>{ try{ f(); }catch(e){} }); });
    return {get:()=>A, set(i,v){ const now=performance.now(); if(now-T[i]<650) return false; A[i]=v; T[i]=now; q[i]=v; if(!qt) qt=setTimeout(()=>{ const b=q; q={}; qt=0; FB.update(path, b); }, 150); F.forEach(f=>{ try{ f(); }catch(e){} }); return true; },
      on(f){ F.push(f); return ()=>{ const j=F.indexOf(f); if(j>=0) F.splice(j,1); }; }, close(){ F.length=0; try{ h.close(); }catch(e){} if(qt){ clearTimeout(qt); const b=q; q={}; qt=0; FB.update(path, b); } }}; },
  mine(){ const P=this.st.P||[]; return P.findIndex(p=>(p.mem||[]).indexOf(this.me)>=0); },
  draw(){ this.draw0(); try{ this.map(); }catch(e){ console.error(e); } },
  /* (v676) 사용자: 친구 패드엔 「방장 화면을 봐요」+순위만 → 방장 판 그림 위에 말 자리 · ⭐ 칸 · 「나」 · 지금 차례는 통통 + 노란 고리
     문제·미니게임·끝 화면에서는 숨김 (문제 칸이 좁아지지 않게) · 말은 칸을 따라 스르륵 (CSS transition) */
  map(){ const M=$("bpMap"), s=this.st||{}, P=s.P||[], B=$("bpBody"), G=$("bpMG"); if(!M) return;
    const SK=Board.SK[s.sk==="k"?"k":"e"], on = s.s==="play" && P.length && P[0].pos!=null && s.sp!=null && B && !B.querySelector(".bdAct") && (!G || G.hidden);
    M.hidden=!on; if(!on) return; const N=SK.P.length, mi=this.mine(), at=i=>{ const q=SK.P[((i|0)%N+N)%N]; return 'left:'+(q[0]*100).toFixed(2)+'%;top:'+(q[1]*100).toFixed(2)+'%'; };
    if(M.dataset.sk!==SK.bg){ M.dataset.sk=SK.bg; M.style.backgroundImage='url('+SK.bg+')'; M.innerHTML='<div class="bpMpS"></div><b class="bpMpT"></b>'; }
    const S=M.querySelector(".bpMpS"); S.style.cssText=at(s.sp); if(!S.firstChild) S.innerHTML=Board.ic("star");
    P.forEach((p,i)=>{ let t=M.querySelector('.bpTk[data-i="'+i+'"]'); if(!t){ t=document.createElement("i"); t.dataset.i=i; M.appendChild(t); }
      t.className="bdPf bpTk"+(i===(s.cur|0)?" cur":"")+(i===mi?" me":""); t.style.cssText=at(p.pos)+';--c:'+p.col+';background-position:'+(Math.max(0,p.ch|0)/8*100)+'% 0'; });
    M.querySelectorAll(".bpTk").forEach(t=>{ if(+t.dataset.i>=P.length) t.remove(); });
    const dd=mi>=0 ? ((s.sp-(P[mi].pos|0))%N+N)%N : 0; M.querySelector(".bpMpT").textContent = mi>=0 ? (dd ? "⭐까지 "+dd+"칸" : "⭐ 바로 여기 · 한 바퀴 뒤") : ""; },   /* (v713) 0칸 */
  draw0(){ const s=this.st||{}, B=$("bpBody"), E=x=>Raid.esc(x); if(!B) return; const P=s.P||[], mi=this.mine(), me=P[mi];
    $("bpRnd").textContent = s.s==="play" ? (s.rnd||1)+" / "+(s.R||5) : "";
    /* (v447) 🏆 미니게임 시상대 — TV 와 같은 화면 */
    let hw=$("bpHow"); if(s.how!=null && s.s==="play"){ if(!hw){ hw=document.createElement("div"); hw.id="bpHow"; $("board").appendChild(hw); } if(hw.dataset.i!==String(s.how)){ hw.dataset.i=String(s.how); hw.innerHTML='<div class="bdHowBox">'+Board.howHtml(+s.how)+'</div>'; } } else if(hw) hw.remove();
    let pd=$("bpPod"); if(s.pod && s.pod.L){ if(!pd){ pd=document.createElement("div"); pd.id="bpPod"; $("board").appendChild(pd); } if(pd.dataset.id!==String(s.pod.id)){ pd.dataset.id=String(s.pod.id); pd.innerHTML=Board.fx(Board.podHtml(s.pod.t, s.pod.L, mi)); try{ SFX.tone(784,.2,"triangle",.06,1175); }catch(e){} } } else if(pd) pd.remove();
    $("bpMe").innerHTML = me ? '<i class="bdPf" '+Board.pf(me.ch)+' style="border-color:'+me.col+'"></i><span><b>'+E(me.n)+(me.mem.length>1?' · '+E(this.nm):'')+'</b><small>'+Board.ic("star")+me.star+' '+Board.ic("coins")+me.coin+(me.it&&me.it.length?' '+me.it.map(k=>Board.ic(k)).join(''):'')+'</small></span>' : '<span><b>'+E(this.nm)+'</b></span>';
    if(s.bye && s.s==="end" && !s.end){ B.innerHTML='<div class="bpMsg"><b>👋 '+(s.kh?'보드게임 방이':'수업판이')+' 끝났어요</b><small>고마워요!</small></div>'; return; }
    if(this._gone){ this.mgStop(); B.innerHTML='<div class="bpMsg"><b>📡 '+(s.kh?'방장 기기':'선생님 TV')+'와 연결이 끊겼어요</b><small>다시 켜지면 저절로 이어져요 · 아니면 ✕ 로 나가요</small></div>'; return; }
    const rs=s.res; if(this._resId==null) this._resId=rs ? rs.id : 0; else if(rs && rs.id!==this._resId){ this._resId=rs.id; if((rs.who||[]).indexOf(this.me)>=0){ try{ Cls.ans(rs.en, !!rs.ok); }catch(e){} this.toast(rs); } else if(rs.co && rs.co[this.me]!=null) this.toast(Object.assign({}, rs, {ok:rs.co[this.me], co:1})); }   /* 들어오기 전 결과는 안 보여 줌 */
    /* 미니게임 */
    const m=s.mg; if(m && m.who && m.who.indexOf(this.me)>=0){ if(this.mgId!==m.id) this.mg(m); return; } else if(this.g && !m) this.mgStop();
    if(s.s==="wait"){ const tm=s.tm && s.tm[this.me]!=null ? s.tn[s.tm[this.me]] : ""; B.innerHTML='<div class="bpMsg"><b>🙌 들어왔어요!</b><small>'+(tm ? '나는 <b>'+E(tm)+'</b> · ' : '')+(s.kh ? '방장이 시작하면 시작해요' : '선생님이 시작하면 시작해요')+'</small></div>'+this.cheers(); return; }   /* (v672) 친구 방(방장 = 아이)인데 「선생님이」라고 나왔음 */
    if(s.s==="end" && s.end){ const r=s.end.findIndex(x=>(x.mem||[]).indexOf(this.me)>=0);
      const rr=r>=0 ? (s.end[r].r||r+1) : 0; B.innerHTML='<div class="bpMsg"><b>'+(rr===1?'🏆 우승!':rr>1?rr+'등!':'끝!')+'</b>'+(r>=0 && s.end[r].g>0 ? '<small>💎 +'+s.end[r].g+' 🎁 선물함으로 가요</small>' : '')+'</div><div class="bpRank">'+s.end.map((x,i)=>'<div style="--pc:'+x.col+'"><em>'+(["🥇","🥈","🥉"][(x.r||i+1)-1]||(x.r||i+1))+'</em><b>'+E(x.n)+'</b><span>⭐'+x.star+' · '+Board.ic("coins")+x.coin+'</span></div>').join('')+'</div>'; return; }
    const rq=s.req; if(rq && rq.who && rq.who.indexOf(this.me)>=0){
      if(this.ans===rq.id){ B.innerHTML='<div class="bpMsg"><b>✅ 보냈어요!</b><small>'+(rq.multi?'팀 친구들을 기다려요':(s.kh?'방장 화면을 봐요':'TV 를 봐요'))+'</small></div>'+this.cheers(); return; }
      if(B.dataset.rq!==String(rq.id)){ B.dataset.rq=String(rq.id); B.innerHTML='<div class="bdAct bpAct bdIn">'+rq.h+'</div>'; if(rq.say) try{ DexDet.say(rq.say); }catch(e){} try{ navigator.vibrate && navigator.vibrate(60); }catch(e){} try{ SFX.select(); }catch(e){} } return; }
    if(rq && rq.q && mi>=0 && rq.who.indexOf(this.me)<0){ const k0="co"+rq.id+(this.coAns===rq.id?"a":"");   /* (v537) 👀 같이 풀기 */
      if(B.dataset.rq!==k0){ B.dataset.rq=k0; const c0=P[s.cur]||{};
        B.innerHTML = this.coAns===rq.id ? '<div class="bpMsg"><b>👀 골랐어요!</b><small>'+E(c0.n||"")+' 답을 기다려요 · 맞으면 🪙1</small></div>'+this.cheers()
          : '<div class="bpCo">👀 <b>'+E(c0.n||"친구")+'</b> 문제를 같이 풀어요 · 맞히면 '+Board.ic("coins")+'1</div><div class="bdAct bpAct bdIn bpCoQ">'+rq.h+'</div>'; } return; }
    B.dataset.rq=""; const c=P[s.cur]||{}; const R=P.map((p,i)=>Object.assign({i},p)).sort((a,b)=>b.star-a.star || b.coin-a.coin);
    const scr=s.kh?'📱 방장 화면':'📺 TV', dd=mi>=0 && P.length ? (mi-(s.cur|0)+P.length)%P.length : -1;   /* (v536) 몇 명 뒤에 내 차례 · 늦게 온 아이 안내 */
    B.innerHTML='<div class="bpMsg"><b>'+(c.n ? '<i class="bdPf" '+Board.pf(c.ch)+'></i>'+E(c.n)+' 차례' : '')+'</b><small>'+(mi<0 ? '🙌 이번 판은 구경해요 — 「🔁 한 판 더」부터 같이 해요' : dd===0 ? '🎲 내 차례! '+scr+'를 봐요' : dd===1 ? '⏭ 다음이 내 차례! 준비해요' : '⏳ '+dd+'명 뒤에 내 차례 · '+scr+'를 봐요')+'</small></div>'
      +'<div class="bpRank">'+R.map((p,r)=>'<div style="--pc:'+p.col+'"'+(p.i===mi?' class="me"':'')+'><em>'+(r+1)+'</em><b>'+E(p.n)+'</b><span>⭐'+p.star+' · '+Board.ic("coins")+p.coin+'</span></div>').join('')+'</div>'+this.cheers(); },
  toast(r){ const d=$("board"); if(!d) return; const o=document.getElementById("bpResT"); if(o) o.remove(); const t=document.createElement("div"); t.id="bpResT"; t.className="bpResT "+(r.ok?"ok":"no");
    t.innerHTML='<b>'+(r.ok?(r.co?'⭕ 같이 맞혔어요! +'+Board.ic("coins")+'1':'⭕ 정답!'):'❌ 아쉬워요')+'</b><small>'+Raid.esc(r.en)+' = '+Raid.esc(r.ko)+'</small>'; d.appendChild(t); try{ navigator.vibrate && navigator.vibrate(r.ok?40:[60,60,60]); }catch(e){} setTimeout(()=>t.remove(), 2200); },
  cheers(){ return '<div class="bpCheer">'+["👏","😆","😮","🔥","💪","❤️"].map(e=>'<button data-bp="ch" data-e="'+e+'">'+e+'</button>').join('')+'</div>'; },
  cheer(e){ const n=Date.now(); if(n-(this._ch||0)<1500) return; this._ch=n; try{ SFX.click(); }catch(er){} FB.update("/battle/"+this.room+"/p/"+this.me, {ch:{e, at:n}, at:n}); },
  /* 미니게임 — 패드 한 장 가득 */
  mg(m){ this.mgStop(); this.mgId=m.id; const H=$("bpMG"), B=$("bpBody"); if(!H) return; B.innerHTML=''; H.hidden=false; const A=MiniG.A(m.sk);
    H.innerHTML='<div class="bpMgIn"><img class="mgEm" src="'+A+'em_'+MiniG.em(m.kind)+'.webp" alt=""><b>'+Raid.esc(m.t)+'</b><small>'+Raid.esc(m.how||"")+'</small>'+MiniG.howHtml(m.kind, m.sk)+'<div class="mgCnt" id="bpCnt"></div></div><div class="bpMgHd"><em id="bpSc">0</em><span id="bpT"></span></div><div class="mgG" id="bpG"></div>';
    const W=en=>{ let w=null; try{ w=Study.word(en); }catch(e){} return w || WORD_BANK.find(x=>x.en===en) || {en, ko:en}; }; const L=(m.L||[]).map(W), seen={}, ws=L.filter(w=>!seen[w.en] && (seen[w.en]=1));
    const S={ws, list:L, tf:(m.tf||[]).map(x=>!!x), dk:m.dk||[], r:m.r||[]}; const C=$("bpCnt");
    const mi=this.mine(), PP=(this.st.P||[])[mi]||{}, me={i:Math.max(0,mi), k:Math.max(0,mi)%4, col:PP.col||Board.COL[Math.max(0,mi)]};
    if(m.kind==="paint"){ S.share=this.fbShare(MiniG.ptPath(this.room, m.id), MiniG.PT[0]*MiniG.PT[1]); this._sh=S.share; }
    /* (v447) 시작 = TV 가 정한 서버 시각 (m.go) — 늦게 받은 패드는 카운트다운을 줄이거나 바로 시작 · 끝도 m.end 로 모두 같게 */
    const goL = m.go ? m.go-(this.off|0) : Date.now()+2100+MiniG.HOWMS, endL = m.end ? m.end-(this.off|0) : goL+(m.sec||20)*1000; let last="";
    const tick=()=>{ if(this.mgId!==m.id){ clearInterval(this._ct); return; } const left=goL-Date.now();
      if(left<=0){ clearInterval(this._ct); if(C) C.textContent="GO!"; try{ SFX.tone(990,.1,"triangle",.05); }catch(e){} const I=H.querySelector(".bpMgIn"); if(I) setTimeout(()=>I.remove(), 250); this.mgRun(m, S, me, endL); return; }
      const t=MiniG.cnt(left); if(t!==last){ last=t; if(C) C.textContent=t; if(t) try{ SFX.tone(660,.1,"triangle",.05); }catch(e){} } };
    this._ct=setInterval(tick, 80); tick(); },
  mgRun(m, S, me, endL){ const g=this.g=MiniG.mount($("bpG"), m.kind, S, m.sk, me); endL=endL||Date.now()+m.sec*1000; let t=(endL-Date.now())/1000, last=0, sent=-1, sentAt=0; const send=(fin)=>{ sent=g.sc; sentAt=Date.now(); FB.update("/battle/"+this.room+"/p/"+this.me, {mg:{id:m.id, sc:g.sc, fin:fin?1:0}, at:Date.now()}); };
    send(0); const loop=(now)=>{ if(this.g!==g || g.dead) return; const dt=last ? Math.min(0.5,(now-last)/1000) : 0.016; last=now; this._raf=requestAnimationFrame(loop); g.adv(dt); t=(endL-Date.now())/1000;
      const sc=$("bpSc"), T=$("bpT"); if(sc && sc.textContent!==String(g.sc)) sc.textContent=g.sc; if(T){ const v=String(Math.max(0,Math.ceil(t))); if(T.dataset.v!==v){ T.dataset.v=v; if(!T.firstChild) T.innerHTML='<img class="mgTm" src="'+MiniG.A(m.sk)+'timer.webp" alt=""><b></b>'; T.lastChild.textContent=v; } }   /* (v536) 시계 그림을 매 프레임 새로 만들어 안 보이던 것 */
      if(g.sc!==sent && Date.now()-sentAt>400) send(0);
      if(t<=0){ g.dead=1; send(1); if(this._sh){ try{ this._sh.close(); }catch(e){} this._sh=null; } const H=$("bpMG"); if(H) H.insertAdjacentHTML("beforeend", '<div class="bpMgEnd"><b>⏱ 끝! '+g.sc+'점</b><small>🏆 결과 발표를 기다려요</small></div>'); } };
    this._raf=requestAnimationFrame(loop); },
  mgStop(){ clearInterval(this._ct); cancelAnimationFrame(this._raf); if(this.g) this.g.dead=1; this.g=null; if(this._sh){ try{ this._sh.close(); }catch(e){} this._sh=null; } const H=$("bpMG"); if(H){ H.hidden=true; H.innerHTML=''; } },
  leave(out){ if(out && this.room) try{ FB.update("/battle/"+this.room+"/p/"+this.me, {out:1}); RaidJoin.saveLast(null); }catch(e){} if(this.h) this.h.close(); this.h=null; clearInterval(this._hb); clearInterval(this._gw); this._gone=false; this._resId=null; this.mgStop(); this.room=null; this.st={}; this.ans=0; this.mgId=0;
    const d=$("board"); if(d && d.classList.contains("bdModePad")){ d.remove(); document.body.classList.remove("arOn"); } }
};

/* ═════════ (v431) 🎮 미니게임 — (v447) 액션 5 · 영어 3 으로 다시 (아래 L)
   · 자리(zone)마다 따로 도는 작은 게임 하나 = mount(host, kind, S) → {sc, step(dt), auto()}
   · 모든 자리가 같은 단어 순서(S) — 공정하게 · 점수 = 맞힌 수 · 나중에 📺 수업판에서는 아이 패드 한 장에 그대로 띄움 */
const MiniG = {
  /* (v447) 사용자(아이들이랑 해 보고): "게임이 매우 재미없어 · 풍선은 영어 때문에 누르는 재미가 없음 → 색깔 · 두더지는 많이 잡기 ·
     영어는 스피드 퀴즈랑 카드 뒤집기 + 새 영어 1개 · 나머지는 진짜 미니게임 (1 2 3 4 Player Games 처럼)"
     액션(영어 없음) = 🎈 내 색 풍선 · 🔨 두더지 · 💪 연타 대결 · 🚦 신호등 · 🎨 땅따먹기  /  영어 = ⚡ 스피드 퀴즈 · 🃏 카드 뒤집기 · 🎣 단어 낚시
     [이름, 설명, 초, 종류 a=액션 e=영어] · 🔤 철자 조립(spell)은 판에서 뺌(코드는 남김) */
  L:{balloon:["🎈 내 색 풍선","내 색 풍선만 톡! · 다른 색은 −1",20,"a"],
     mole:["🔨 두더지 잡기","두더지를 콩! · 👑 금두더지 +3 · 💣 폭탄은 −2",20,"a"],
     tug:["🚀 로켓 연타","빨리빨리 눌러 로켓을 우주까지! 가장 많이 누르면 1등",10,"a"],
     light:["🚦 신호등 빨리 반응","초록불이 켜지면 바로 톡! · 빨간불에 누르면 −1",22,"a"],
     paint:["🎨 페인트 땅따먹기","칸을 눌러 내 색 물감! · 🪣 물감통 · 🖌 롤러",20,"a"],
     stop:["⏱ 딱 멈추기 3번","3초 → 5초 → 7초에 딱 STOP! · 숫자는 금방 숨어요",22,"a"],   /* (v717) 3번 합계 (시안 v2 ②) */
     num:["🔢 숫자 빨리 누르기","1부터 차례대로 톡톡!",20,"a"],
     fruit:["🍎 과일 받기","바구니를 움직여 과일 받기 · 💣 는 피해요",20,"a"],
     stack:["🧱 탑 쌓기","움직이는 블록을 톡! · 딱 맞으면 +2",20,"a"],
     jump:["🏃 장애물 점프","톡 하면 점프! · 넘을 때마다 +1",20,"a"],
     ox:["⚡ 스피드 퀴즈","영어 = 뜻? 맞으면 ⭕ 틀리면 ❌",20,"e"],
     memory:["🃏 카드 뒤집기","영어 카드와 뜻 카드 짝을 찾아요",40,"e"],
     fish:["🎣 단어 낚시","뜻에 맞는 영어 물고기를 톡!",25,"e"]},
  ACT:["balloon","mole","tug","light","paint","stop","num","fruit","stack","jump"], ENG:["ox","memory","fish"],   /* (v448) 사용자: ⏱ · 🔢 · 🍎 + 🧱 · 🏃 */
  /* (v713) 사용자: 「땅따먹기는 버그 때문에 아직도 안 되던데?」 — 원인: Firebase 규칙(server/firebase-rules*.json)이 /battle/<방>/ 아래 cfg·st·fx·p 만 허용
     → 예전 칸 /battle/<방>/pt/<게임> 쓰기를 서버가 모두 거절 · 패드마다 자기가 칠한 칸만 보이고 친구 색은 안 오고 TV 점수 0 (가짜 서버 테스트는 규칙이 없어 통과)
     → 허용된 fx 아래로 (규칙 다시 붙여 넣기 필요 없음 · fx/$id 는 로그인한 아이도 씀) */
  ptPath(room, id){ return "/battle/"+room+"/fx/pt"+id; },
  CN:["빨강","파랑","초록","노랑"], PT:[6,8],   /* 땅따먹기 6 × 8 칸 (모든 기기 같게) */
  esc(t){ return Raid.esc(t); },
  /* (v432) 그림 — assets/mg/<k|e>/ (사용자 GPT 그림: 스프라이트 4×4 · 엠블럼 3×2 · 배경 3×2) */
  A(sk){ return "assets/mg/"+(sk==="k"?"k":"e")+"/"; },
  EM:{}, BG:{stop:"party", num:"memory", stack:"jump"},   /* (v452) 새 그림 — 엠블럼 9개 전용 · 배경 6장 (🧱 = 점프 배경 · ⏱ 🔢 = 예전 것) */
  em(kind){ return this.EM[kind]||kind; }, bg(kind){ return this.BG[kind]||kind; },
  /* (v451) 사용자: "게임 들어가기 전에 짧은 설명이 있으면" → 게임마다 3줄 (뭘 누르나 · 점수 · 조심) — 시작 전에 HOWMS 동안 크게 보여 줌 */
  HOWMS:4200,
  HOW:{balloon:["👆 내 색 풍선만 톡톡!","🚫 다른 색을 누르면 −1점","⏱ 시간 안에 점수가 가장 높으면 1등"],
       mole:["👆 올라온 두더지를 톡!","👑 금두더지 +3 · 💣 폭탄은 −2점","⏱ 시간 안에 점수가 가장 높으면 1등"],
       tug:["👆 버튼을 아주 빠르게 연타! 로켓이 올라가요","🏠 → ☁️ → 🌕 → 🪐 10번마다 반짝","가장 많이 누른 친구가 1등"],
       light:["🟢 초록불이 켜지는 순간 톡!","🔴 빨간불에 누르면 −1점","빨리 누를수록 좋아요"],
       paint:["👆 칸을 눌러 내 색 물감을 튀겨요","🪣 물감통 = 둘레 9칸 · 🖌 롤러 = 한 줄","끝났을 때 내 칸이 가장 많으면 1등"],
       stop:["⏱ 3초 → 5초 → 7초에 딱 STOP!","1.5초 뒤엔 숫자가 숨어요 · 속으로 세기 🤫","3번 합계 · 목표에 가장 가까운 친구가 1등"],
       num:["🔢 1부터 차례대로 톡톡톡!","틀린 숫자를 누르면 잠깐 멈춰요","끝까지 누르면 보너스 +3, 새 판이 나와요"],
       fruit:["👆 손가락으로 바구니를 좌우로 움직여요","🍎 과일 +1 · ⭐ 황금 과일 +3","💣 폭탄을 받으면 −2점!"],
       stack:["👆 화면을 톡! 움직이는 블록을 쌓아요","딱 맞게 쌓으면 +2점 (✨)","빗나가면 탑이 무너져서 처음부터"],
       jump:["👆 화면을 톡 누르면 점프!","장애물을 넘을 때마다 +1점","부딪히면 잠깐 멈추고, 갈수록 빨라져요"],
       ox:["⚡ 영어 = 뜻이 맞으면 ⭕, 다르면 ❌","맞힐 때마다 +1점","틀리면 잠깐 쉬어요"],
       memory:["👆 카드를 눌러 뒤집어요","영어 카드와 뜻 카드 짝을 찾으면 +1점","모두 맞히면 보너스 +2점"],
       fish:["🎣 위에 나온 뜻에 맞는 영어 물고기를 톡!","맞히면 +1점","틀린 물고기를 누르면 잠깐 쉬어요"]},
  HOWE:{balloon:["👆 내 색 랜턴만 톡톡!","🚫 다른 색을 누르면 −1점","⏱ 시간 안에 점수가 가장 높으면 1등"],
        mole:["👆 올라온 고블린을 쾅!","👑 금고블린 +3 · 💣 폭탄은 −2점","⏱ 시간 안에 점수가 가장 높으면 1등"]},
  howHtml(kind, sk){ const H=(sk!=="k" && this.HOWE[kind]) || this.HOW[kind]; return H ? '<ul class="mgHow">'+H.map(s=>'<li>'+this.esc(s)+'</li>').join('')+'</ul>' : ''; },
  /* 시작 전 카운트다운 숫자 — 설명 시간(HOWMS) 동안은 비워 둠, 마지막 3초만 3·2·1 */
  cnt(left){ return left>3000 ? "" : String(Math.max(1, Math.ceil(left/1000))); },
  LE:{balloon:["🏮 내 색 랜턴","내 색 랜턴만 톡! · 다른 색은 −1"], mole:["👺 고블린 잡기","고블린을 쾅! · 👑 금고블린 +3 · 💣 폭탄은 −2"]},
  nm(kind, sk){ const L=this.L[kind]; if(!L) return null; const e=sk!=="k" && this.LE[kind]; return e ? [e[0], e[1], L[2], L[3]] : L; },
  hint(w){ return '<span class="mgHint">'+(w.emoji ? '<span class="mgEmo">'+emoHtml(w.emoji)+'</span>' : '')+'<span class="mgKo">'+this.esc(w.ko)+'</span></span>'; },
  /* 같은 판의 모든 자리가 쓰는 순서 — 단어 줄 · OX 참/거짓 · 틀린 뜻 · (v447) r = 같은 무작위 줄 (풍선 색·두더지 자리·신호등 시간이 모두 같게) */
  seq(ws, kind){ let P=ws.filter(w=>w && w.en && w.ko); const seen={}; P=P.filter(w=>!seen[w.en] && (seen[w.en]=1));
    if(kind==="spell"){ const s=P.filter(w=>/^[a-z]{3,8}$/i.test(w.en)); if(s.length>=3) P=s; }
    P=shuffle(P); if(!P.length) P=WORD_BANK.filter(w=>w.level===1 && w.ko).slice(0,12);
    const list=[]; while(list.length<80) list.push(...shuffle(P));
    const S={ws:P, list:list.slice(0,80), tf:[], dk:[], r:Array.from({length:400},()=>Math.round(Math.random()*1000)/1000)}; S.list.forEach((w,i)=>{ S.tf.push(Math.random()<0.5); const o=this.other(S, w); S.dk.push(o ? o.ko : w.ko); }); return S; },
  other(S, w){ const L=S.ws.filter(x=>x.en!==w.en && x.ko!==w.ko); return L.length ? L[Math.floor(Math.random()*L.length)] : null; },
  /* (v447) 🎨 땅따먹기 칸 — 한 패드(여러 자리)는 이 기기 안에서 같이 · 📺 수업판은 BoardPad.fbShare (Firebase) */
  share(N){ const A=Array(N).fill(-1), T=Array(N).fill(0), F=[];
    return {get:()=>A, set(i,v){ const now=performance.now(); if(now-T[i]<650) return false; A[i]=v; T[i]=now; F.forEach(f=>{ try{ f(); }catch(e){} }); return true; },
      on(f){ F.push(f); return ()=>{ const j=F.indexOf(f); if(j>=0) F.splice(j,1); }; }, close(){ F.length=0; }}; },
  ptCount(A){ const c={}; (A||[]).forEach(v=>{ if(v!=null && v>=0) c[v]=(c[v]|0)+1; }); return c; },
  /* 글자가 칸보다 길면 줄임 (단어가 쪼개지지 않게) */
  fit(el, max){ if(!el) return; let f=max; el.style.fontSize=f+"px"; let n=0; while(el.scrollWidth>el.clientWidth+1 && f>9 && n++<24){ f--; el.style.fontSize=f+"px"; } },
  snd(k){ try{ if(k===1) SFX.tone(880,.08,"triangle",.045,1320); else if(k===0) SFX.tone(190,.1,"square",.03); else SFX.tone(620,.04,"triangle",.03); }catch(e){} },
  /* me = {i: 판의 자리(색) · k: 풍선 색 0~3 · col} */
  /* (v452) 사용자 그림 (유아 k · 초등 e) — CSS 에서 쓰는 것은 자리(host)에 --mgI-이름 으로 걸어 둠 */
  IMV:["tg_flagr","nu_tile","nu_ok","nu_no","sp_watch","st_block","st_base","st_gold","jp_ground","fi_o","fi_b","fi_g","fi_hook","tile","pt_splat","fx_spark","rb_gold"],
  im(A, n, c){ return '<img class="mgIm'+(c?' '+c:'')+'" src="'+A+n+'.webp" alt="" draggable="false">'; },
  mount(host, kind, S, sk, me){ const G=this.G[kind], A=this.A(sk); try{ this.IMV.forEach(n=>host.style.setProperty("--mgI-"+n, "url("+cssU(A+n+".webp")+")")); }catch(e){}
    const g=Object.assign({kind, S, host, A, sk:sk==="k"?"k":"e", sc:0, i:0, ri:0, lock:0, dead:0, me:Object.assign({i:0, k:0, col:"#ff4d6d"}, me||{}),
      im(n, c){ return MiniG.im(this.A, n, c); },
      cur(){ return this.S.list[this.i % this.S.list.length]; }, next(){ this.i++; }, add(n){ this.sc=Math.max(0, this.sc+n); },
      rn(){ const r=this.S.r||[]; if(!r.length) return Math.random(); const v=r[this.ri % r.length]; this.ri++; return v; },
      on(sel, fn){ this.host.addEventListener("pointerdown", e=>{ const t=e.target.closest && e.target.closest(sel); if(!t || this.dead) return; e.preventDefault(); fn.call(this, t); }); },
      later(fn, ms){ setTimeout(()=>{ if(!this.dead) fn.call(this); }, ms); },
      step(dt){ if(this.dead) return; if(this.lock>0){ this.lock-=dt; if(this.lock<=0) this.host.classList.remove("lk"); } this.tick(dt); },
      /* (v715) 느린 패드도 같은 빠르기 — 예전엔 한 프레임 dt 를 0.05초로 잘라서 20fps 아래 패드는 게임 시간이 실제보다 느리게 감(두더지·과일이 덜 나옴 = 같은 20초에 점수가 적음) → 0.05초씩 나눠서 여러 번 */
      adv(dt){ let r=Math.min(0.5, dt||0); while(r>1e-4 && !this.dead){ const s=Math.min(0.05, r); this.step(s); r-=s; } },
      hold(s){ this.lock=s; this.host.classList.add("lk"); } }, G);
    host.innerHTML=''; host.className='mgG g-'+kind+' sk-'+g.sk; host.style.setProperty("--mgbg", "url("+cssU(A+"bg_"+this.bg(kind)+".webp")+")"); host.style.setProperty("--me", g.me.col);
    host.style.setProperty("--zh", (host.clientHeight||600)+"px"); host.style.setProperty("--zw", (host.clientWidth||400)+"px");   /* (v716) 자리 크기 — 한 패드 4명(작은 자리)도 그림이 자리에 맞게 (vh 는 화면 전체 기준이라 작은 자리에서 너무 컸음) */
    g.init(); return g; },
  G:{
    /* (v447) 🎈 내 색 풍선 — 네 가지 색 풍선이 잔뜩 · 내 색만 톡 +1 · 다른 색 −1 (영어 없음) */
    balloon:{
      init(){ const k=this.me.k%4; this.host.innerHTML='<div class="mgP mgMine"><img src="'+this.A+'b'+k+'.webp" alt=""><b>내 색 = '+MiniG.CN[k]+'</b></div><div class="mgF"></div>'; this.F=this.host.children[1]; this.bs=[]; this.sp=0.15;
        this.host.addEventListener("pointerdown", e=>{ if(this.dead) return; const t=e.target.closest && e.target.closest(".mgB"); if(!t) return; e.preventDefault(); let b=t;
          try{ const mine=document.elementsFromPoint(e.clientX, e.clientY).find(x=>x.classList && x.classList.contains("mgB") && x.classList.contains("c"+(this.me.k%4)) && !x.classList.contains("pop")); if(mine) b=mine; }catch(er){}   /* (v671) 겹친 풍선 = 손가락 밑에 내 색이 있으면 그것부터 */
          this.tap(b); }); },
      spawn(c){ const r1=this.rn(), r2=this.rn(), r3=this.rn(); if(c==null) c=Math.floor(r1*4)%4; const b=document.createElement("div"); b.className="mgB c"+c; b.style.backgroundImage="url("+this.A+"b"+c+".webp)";
        const o={el:b, x:7+r2*86, y:-26, v:22+r3*18, c}; b.style.left=o.x+"%"; b.style.bottom="-26%"; this.F.appendChild(b); this.bs.push(o); return o; },
      tick(dt){ this.sp-=dt; if(this.sp<=0){ if(this.bs.filter(o=>!o.pop).length<13) this.spawn(); this.sp=0.2+this.rn()*0.18; }   /* (v716) 랜턴 1.6배 → 한 화면 16 → 13개 (겹침 줄임) */
        for(let k=this.bs.length-1;k>=0;k--){ const o=this.bs[k]; if(o.pop){ o.pt-=dt; if(o.pt<=0){ o.el.remove(); this.bs.splice(k,1); } continue; }
          o.y+=o.v*dt; o.el.style.bottom=o.y+"%"; if(o.y>110){ o.el.remove(); this.bs.splice(k,1); } } },
      tap(b){ const o=this.bs.find(x=>x.el===b); if(!o || o.pop || this.lock>0) return; o.pop=1; o.pt=0.32;
        if(o.c===this.me.k%4){ b.style.backgroundImage="url("+this.A+"burst.webp)"; b.classList.add("pop"); this.add(1); MiniG.snd(1); }
        else { b.classList.add("pop","bad"); this.add(-1); MiniG.snd(0); this.hold(0.3); } },
      auto(){ this.lock=0; let o=this.bs.find(x=>!x.pop && x.c===this.me.k%4); if(!o) o=this.spawn(this.me.k%4); this.tap(o.el); return true; },
      wrong(){ this.lock=0; let o=this.bs.find(x=>!x.pop && x.c!==this.me.k%4); if(!o) o=this.spawn((this.me.k+1)%4); this.tap(o.el); return true; }
    },
    /* (v447) 🔨 두더지 — 나오는 두더지를 많이 콩 · 👑 금두더지 +3 · 💣 폭탄 두더지 −2 (영어 없음) */
    mole:{
      init(){ const W=Math.max(1,this.host.clientWidth-12), H=Math.max(1,this.host.clientHeight-12); let best=[3,3,0]; [[3,3],[4,3],[3,4],[4,2],[2,4],[5,2]].forEach(([c,r])=>{ const z=Math.min(W/c, H/r); if(z>best[2]+4 || (Math.abs(z-best[2])<=4 && c*r>best[0]*best[1])) best=[c,r,z]; }); const N=best[0]*best[1];
        this.host.innerHTML='<div class="mgHo" style="grid-template-columns:repeat('+best[0]+',1fr);grid-template-rows:repeat('+best[1]+',1fr)">'+Array.from({length:N},(x,i)=>'<div class="mgH9" data-h="'+i+'"><i class="mgM"></i></div>').join('')+'</div>';
        this.H=[...this.host.querySelectorAll(".mgH9")].map(el=>({el, up:0, t:0, ty:""})); this.sp=0.25; this.on(".mgH9", el=>this.tap(this.H[+el.dataset.h])); },
      pop(h, ty){ h.ty=ty; h.up=1; h.t=0.8+this.rn()*0.55; h.el.className="mgH9 up "+ty; },
      tick(dt){ this.H.forEach(h=>{ if(h.up){ h.t-=dt; if(h.t<=0){ h.up=0; h.ty=""; h.el.className="mgH9"; } } });
        this.sp-=dt; if(this.sp<=0){ const free=this.H.filter(h=>!h.up), r=this.rn(), j=this.rn(); if(free.length && this.H.length-free.length<4) this.pop(free[Math.floor(j*free.length)], r<0.14?"bomb":r<0.22?"gold":"m"); this.sp=0.32+this.rn()*0.28; } },
      tap(h){ if(!h.up || !h.ty || this.lock>0) return; const ty=h.ty; h.ty=""; h.t=0.4; h.el.classList.add(ty==="bomb"?"boom":"bonk");
        const hm=document.createElement("i"); hm.className="mgHam"; hm.style.backgroundImage="url("+this.A+"hammer.webp)"; h.el.appendChild(hm); setTimeout(()=>hm.remove(), 320);
        if(ty==="bomb"){ this.add(-2); MiniG.snd(0); this.hold(0.5); } else { this.add(ty==="gold"?3:1); MiniG.snd(1); } },
      auto(){ this.lock=0; let h=this.H.find(x=>x.up && x.ty && x.ty!=="bomb"); if(!h){ h=this.H.find(x=>!x.up)||this.H[0]; this.pop(h, "m"); } this.tap(h); return true; },
      wrong(){ this.lock=0; let h=this.H.find(x=>x.up && x.ty==="bomb"); if(!h){ h=this.H.find(x=>!x.up)||this.H[0]; this.pop(h, "bomb"); } this.tap(h); return true; }
    },
    /* (v447) 💪 연타 대결 — 큰 단추를 빨리빨리 · 누를 때마다 내 로켓이 올라감 (10초) */
    /* (v717) 🚀 로켓 연타 (시안 v2 ②: 「TAP 단추만 · 10초」) — 누를수록 하늘 → 구름 → 우주로 배경이 흐름 · 10번마다 ✨ + 소리 · 빨리 누르면 불꽃이 커짐 · 점수 = 누른 수 (예전과 같음) */
    tug:{
      LV:[[10,"🏠 지붕"],[20,"☁️ 구름 위"],[30,"✈️ 하늘 끝"],[40,"🌕 우주"],[55,"🪐 토성"]],
      init(){ this.host.innerHTML='<div class="mgTug"><div class="mgTugTr"><i class="mgTugSky"></i><i class="mgTugSt"></i><i class="mgTugR">'+this.im("tg_rocket")+'<i class="mgTugF"></i></i><b class="mgTugN">0</b><em class="mgTugC"></em><i class="mgTugX"></i><span class="mgTugL">🌱 땅</span></div><button class="mgTugB"><b>TAP!</b><small>빨리빨리 누를수록 불꽃이 커져요</small></button></div>';
        this.R=this.host.querySelector(".mgTugR"); this.N=this.host.querySelector(".mgTugN"); this.B=this.host.querySelector(".mgTugB"); this.K=this.host.querySelector(".mgTugSky"); this.Sx=this.host.querySelector(".mgTugSt"); this.F=this.host.querySelector(".mgTugF"); this.C=this.host.querySelector(".mgTugC"); this.X=this.host.querySelector(".mgTugX"); this.Lb=this.host.querySelector(".mgTugL"); this.tp=[]; this.on(".mgTugB", this.tap); },
      tick(){ const now=performance.now(); this.tp=this.tp.filter(t=>now-t<1000); const r=this.tp.length, h=Math.min(1, this.sc/55);
        if(this._h!==h){ this._h=h; this.K.style.backgroundPositionY=(100-h*100)+"%"; this.Sx.style.opacity=Math.max(0, (h-.45)/.4).toFixed(2); this.N.textContent=this.sc; }
        const f=(.55+Math.min(1, r/8)*1.1).toFixed(2); if(this._f!==f){ this._f=f; this.F.style.transform="scale("+f+")"; }
        const c = r>=7 ? "🔥 아주 빨라요!" : r>=4 ? "🔥 빨라요!" : ""; if(this._c!==c){ this._c=c; this.C.textContent=c; } },
      tap(){ this.add(1); this.tp.push(performance.now()); this.B.classList.remove("hit"); void this.B.offsetWidth; this.B.classList.add("hit");
        const L=this.LV.find(x=>x[0]===this.sc); if(L){ MiniG.snd(1); this.X.textContent=L[1]+"!"; this.Lb.textContent=L[1]; this.X.classList.remove("on"); void this.X.offsetWidth; this.X.classList.add("on"); this.R.classList.remove("boost"); void this.R.offsetWidth; this.R.classList.add("boost"); }
        else if(this.sc%5===0) MiniG.snd(2); },
      auto(){ this.tap(); return true; }, wrong(){ return false; }
    },
    /* (v447) 🚦 신호등 — 빨간불 기다리다 초록불이 켜지면 바로 톡 (빠를수록 +3·+2·+1) · 빨간불에 누르면 −1 · 신호 시간은 모든 자리가 같음(S.r) */
    /* (v717) 🚦 신호등 빨리 반응 (시안 v2 ②: 「대부분 기다리기 · 신호등 작음」) — 기다림 0.8~2.2초(예전 0.9~3.2) · 초록 0.9초 · 신호등 크게 · 누른 시간 크게 · 🏆 내 최고 · 아래 결과 동그라미 (초록 = 맞힘 · 빨강 = 빨간불에 누름 · 회색 = 놓침)
       빠를수록 +3·+2·+1 · 빨간불·노란불(속임수)에 누르면 −1 · 신호 시간은 모든 자리가 같음(S.r) */
    light:{
      GW:0.9,
      init(){ this.host.innerHTML='<div class="mgLt wait"><div class="mgLtL img">'+this.im("lt_off","lo")+this.im("lt_r","lr")+this.im("lt_y","ly")+this.im("lt_g","lg")+'</div><div class="mgLtMsg">빨간불 — 기다려요…</div><div class="mgLtBest" hidden></div><div class="mgLtD"></div></div>';
        this.L=this.host.firstChild; this.M=this.host.querySelector(".mgLtMsg"); this.Bs=this.host.querySelector(".mgLtBest"); this.D=this.host.querySelector(".mgLtD"); this.t=0; this.k=-1; this.st="wait"; this.T=[]; this.best=0; this.res={}; let a=1.2; const r=this.S.r||[];
        for(let j=0;j<30;j++){ const w=0.8+(r.length ? r[(j*7+3)%r.length] : Math.random())*1.4; this.T.push(a+w); a+=w+this.GW+0.4; }
        this.on(".mgLt", ()=>this.tap()); },
      dot(j, v){ if(this.res[j]) return; this.res[j]=v; const e=document.createElement("i"); e.className=v; this.D.appendChild(e); while(this.D.children.length>10) this.D.firstChild.remove(); },
      tick(dt){ this.t+=dt; const t=this.t; let j=this.T.findIndex(x=>t<x+this.GW); if(j<0) j=this.T.length-1; const g0=this.T[j], green=t>=g0 && t<g0+this.GW;
        if(j!==this.k){ if(this.k>=0) this.dot(this.k, "n"); this.k=j; this.got=0; }
        const st=green ? (this.got ? "done" : "go") : (t>=g0-0.45 && t<g0 && (j%3===1) ? "fake" : "wait");   /* 가끔 노란불 깜빡 (속임수) */
        if(st!==this.st){ this.st=st; this.L.className="mgLt "+st; if(st==="go") this.M.innerHTML="<b>지금! 톡!</b>"; else if(st==="wait") this.M.textContent="빨간불 — 기다려요…"; else if(st==="fake") this.M.textContent="노란불… 아직이에요!"; } },
      tap(){ if(this.lock>0) return;
        if(this.st==="go"){ const rt=this.t-this.T[this.k], p=rt<0.35?3:rt<0.6?2:1; this.got=1; this.add(p); MiniG.snd(1); this.st="done"; this.L.className="mgLt done"; this.dot(this.k, "g");
          this.M.innerHTML='<b class="rt">'+rt.toFixed(2)+'초!</b><small>+'+p+' · '+(p===3?"아주 빨라요":p===2?"빨라요":"좋아요")+'</small>';
          if(!this.best || rt<this.best){ this.best=rt; this.Bs.hidden=false; this.Bs.textContent="🏆 내 최고 "+rt.toFixed(2)+"초"; } return; }
        if(this.st==="wait" || this.st==="fake"){ this.add(-1); MiniG.snd(0); this.hold(0.8); this.L.classList.add("foul"); this.M.textContent="앗! 빨간불이에요 −1"; this.dot(this.k, "r"); } },
      auto(){ this.lock=0; if(this.st==="go") this.tap(); return true; },
      wrong(){ this.lock=0; if(this.st==="wait"){ this.tap(); return true; } return false; }
    },
    /* (v447) 🎨 땅따먹기 — 6×8 칸을 눌러 내 색으로 · 친구 칸도 뺏음 (칠한 칸은 0.65초 동안 못 뺏음) · 점수 = 끝날 때 내 색 칸 수
       S.share = 모든 자리가 같이 보는 칸 (한 패드 = 이 기기 안 · 수업판 = Firebase)
       (v717) 🎨 페인트 땅따먹기 (시안 v2 ②: 「그림 없는 흰 칸 · 표 같음」) — 돌 바닥 칸(tile) · 칠한 칸 = 내 색 물감 튀김(pt_splat 을 mask 로) ·
       4초마다 내 판에만 🪣 물감통(둘레 9칸) 또는 🖌 롤러(그 줄 6칸)가 빈 칸 하나에 나타남(2.5초) · 아래 색마다 칸 수 */
    paint:{
      init(){ const [C,R]=MiniG.PT, N=C*R; this.sh=this.S.share || (this.S.share=MiniG.share(N));
        const wide=this.host.clientWidth>this.host.clientHeight*1.1; this.wide=wide;   /* 가로로 넓은 자리는 칸을 눕혀서 (칸 번호는 그대로 — 모든 기기 같은 판) */
        this.host.innerHTML='<div class="mgPt'+(wide?' wide':'')+'" style="grid-template-columns:repeat('+(wide?R:C)+',1fr);grid-template-rows:repeat('+(wide?C:R)+',1fr)">'+Array.from({length:N},(x,i)=>'<i data-c="'+i+'"'+(wide?' style="grid-row:'+(i%C+1)+';grid-column:'+(Math.floor(i/C)+1)+'"':'')+'></i>').join('')+'</div><div class="mgPtB"></div>';
        this.cells=[...this.host.querySelectorAll(".mgPt i")]; this.Bar=this.host.querySelector(".mgPtB"); this.pw=null; this.pt=2.2; this.on(".mgPt i", el=>this.tap(el)); this.off=this.sh.on(()=>this.draw()); this.draw(); },
      col(v){ return (this.S.cols && this.S.cols[v]) || Board.COL[v] || "#888"; },
      draw(){ if(this.dead){ if(this.off) this.off(); return; } const A=this.sh.get(); let n=0; const cnt={};
        this.cells.forEach((el,i)=>{ const v=A[i]; if(el._v!==v){ el._v=v; el.style.setProperty("--pc", v>=0 ? this.col(v) : "transparent"); el.classList.toggle("on", v>=0); el.classList.toggle("me", v===this.me.i); } if(v===this.me.i) n++; if(v>=0) cnt[v]=(cnt[v]|0)+1; }); this.sc=n;
        const K=Object.keys(cnt).map(Number).sort((a,b)=>cnt[b]-cnt[a] || a-b).slice(0,4), sig=K.map(k=>k+":"+cnt[k]).join("|")+"/"+this.me.i;
        if(this._bs!==sig){ this._bs=sig; this.Bar.innerHTML=K.map(k=>'<span class="'+(k===this.me.i?"me":"")+'" style="--pc:'+this.col(k)+'">'+(k===this.me.i?"나 ":"")+cnt[k]+'</span>').join(''); } },
      /* 🪣·🖌 — 내 판에만 (자리마다 따로 · 같은 규칙) · 놓는 칸은 내 색이 아닌 칸 */
      tick(dt){ if(this.pw){ this.pw.t-=dt; if(this.pw.t<=0) this.pwOff(); } else { this.pt-=dt; if(this.pt<=0){ this.pt=4; this.pwOn(); } } },
      pwOn(){ const A=this.sh.get(), L=A.map((v,i)=>v!==this.me.i?i:-1).filter(i=>i>=0); if(!L.length) return; const i=L[Math.floor(this.rn()*L.length)%L.length], k=this.rn()<0.5 ? "bucket" : "roller", el=this.cells[i];
        this.pw={i, k, t:2.5}; el.classList.add("pw", k); el.innerHTML=this.im("pt_"+k); },
      pwOff(){ const P=this.pw; if(!P) return; this.pw=null; const el=this.cells[P.i]; if(el){ el.classList.remove("pw","bucket","roller"); el.innerHTML=""; } },
      area(i, k){ const [C,R]=MiniG.PT, x=i%C, y=Math.floor(i/C), out=[];
        if(k==="roller"){ for(let c=0;c<C;c++) out.push(y*C+c); return out; }
        for(let dy=-1;dy<=1;dy++) for(let dx=-1;dx<=1;dx++){ const a=x+dx, b=y+dy; if(a>=0 && a<C && b>=0 && b<R) out.push(b*C+a); } return out; },
      tap(el){ if(this.lock>0) return; const i=+el.dataset.c;
        if(this.pw && this.pw.i===i){ const k=this.pw.k; this.pwOff(); let n=0; this.area(i, k).forEach(j=>{ if(this.sh.get()[j]!==this.me.i && this.sh.set(j, this.me.i)){ n++; const c=this.cells[j]; c.classList.remove("ptp"); void c.offsetWidth; c.classList.add("ptp"); } }); MiniG.snd(1); this.draw(); return n; }
        if(this.sh.get()[i]===this.me.i) return;
        if(!this.sh.set(i, this.me.i)){ el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); return; }
        MiniG.snd(2); el.classList.remove("ptp"); void el.offsetWidth; el.classList.add("ptp"); this.draw(); },   /* (v671) 예전 이름 「pp」 = 종이 인쇄용 .pp{width:210mm;height:297mm} 과 겹쳐서, 누른 칸 하나가 판 전체를 덮었음 (사용자: 「칸을 누르라고 했더니 전체가 눌리는 게 있네」) */
      auto(){ this.lock=0; const A=this.sh.get(), L=A.map((v,i)=>v!==this.me.i?i:-1).filter(i=>i>=0); if(!L.length) return false; this.tap(this.cells[L[Math.floor(Math.random()*L.length)]]); return true; },
      wrong(){ return false; }
    },
    /* (v447) 🎣 단어 낚시 (영어) — 위에 뜻(그림) · 영어 물고기가 좌우로 헤엄 · 맞는 물고기를 톡 +1 · 틀리면 잠깐 멈춤 */
    fish:{
      init(){ this.host.innerHTML='<div class="mgP"></div><div class="mgF mgSea"><i class="mgHk idle"><b></b></i></div>'; this.P=this.host.children[0]; this.F=this.host.children[1]; this.Hk=this.F.firstElementChild; this.fs=[]; this.sp=0; this.since=9; this.show(); this.on(".mgFi", this.tap); },
      /* (v668) 바늘을 물고기 자리로 (가로 = 물고기 가운데 · 깊이 = 물고기 줄) → ok: 물고기와 같이 끌어올림 / 아니면 헛챔질 뒤 제자리 */
      cast(o, ok){ const H=this.Hk; if(!H || !H.isConnected) return; const x=o.dir>0 ? o.x : 100-o.x, y=4+o.ln*24+13; clearTimeout(this._hk1); clearTimeout(this._hk2);
        H.classList.remove("idle","reel","miss"); H.style.left=Math.max(4, Math.min(96, x))+"%"; H.style.height=y+"%";
        this._hk1=setTimeout(()=>{ if(!H.isConnected) return; if(ok){ H.classList.add("reel"); H.style.height="0%"; o.el.classList.add("hooked"); o.el.style.top="-26%"; o.el.style.opacity="0"; } else { void H.offsetWidth; H.classList.add("miss"); } }, 170);
        this._hk2=setTimeout(()=>{ if(!H.isConnected) return; H.classList.remove("reel","miss"); H.style.left=(18+Math.random()*64)+"%"; H.style.height="36%"; H.classList.add("idle"); }, ok ? 760 : 520); },
      show(){ this.P.innerHTML=MiniG.hint(this.cur()); },
      spawn(right, force){ const t=this.cur(), w=right ? t : (MiniG.other(this.S, t)||t), busy=this.fs.filter(o=>!o.pop && o.x<38).map(o=>o.ln), free=[0,1,2,3].filter(l=>busy.indexOf(l)<0);
        if(!free.length && !force) return null; const L=free.length ? free : [0,1,2,3], ln=L[Math.floor(this.rn()*L.length)%L.length], dir=this.rn()<0.5 ? 1 : -1;
        const el=document.createElement("div"); el.className="mgFi"+(dir<0?" l":""); el.style.setProperty("--fc", ["#ff8a5c","#5cc8ff","#ffd23f","#b98cff","#6fe08a"][Math.floor(this.rn()*5)%5]);
        el.classList.add("img", this.sk); el.style.setProperty("--fb", "var(--mgI-"+["fi_o","fi_b","fi_g"][["#ff8a5c","#5cc8ff","#ffd23f","#b98cff","#6fe08a"].indexOf(el.style.getPropertyValue("--fc"))%3]+")"); el.innerHTML='<i></i><span>'+MiniG.esc(dispEn(w.en))+'</span>'; el.dataset.en=w.en; el.style.top=(4+ln*24)+"%"; this.F.appendChild(el); MiniG.fit(el.querySelector("span"), Math.round(Math.max(18, Math.min(32, (this.F.clientHeight||400)*.055))));   /* (v716) 20 → 최대 32px (자리 크기에 맞춰) */
        const o={el, x:-18, v:15+this.rn()*9, dir, ln}; this.fs.push(o); this.place(o); return o; },
      place(o){ o.el.style.left=(o.dir>0 ? o.x : 100-o.x)+"%"; },
      tick(dt){ const t=this.cur().en, has=this.fs.some(o=>!o.pop && o.el.dataset.en===t && o.x<80); this.sp-=dt; this.since+=dt;
        if(this.sp<=0 && this.fs.length<6){ const o=this.spawn(!has && (this.since>0.8 || this.rn()<0.45)); this.sp=o ? 0.55+this.rn()*0.35 : 0.15; }
        for(let k=this.fs.length-1;k>=0;k--){ const o=this.fs[k]; if(o.pop){ o.pt-=dt; if(o.pt<=0){ o.el.remove(); this.fs.splice(k,1); } continue; }
          o.x+=o.v*dt; this.place(o); if(o.x>118){ o.el.remove(); this.fs.splice(k,1); } } },
      tap(el){ const o=this.fs.find(x=>x.el===el); if(!o || o.pop || this.lock>0) return;
        if(el.dataset.en===this.cur().en){ o.pop=1; o.pt=0.66; try{ this.cast(o, true); }catch(e){ el.classList.add("got"); } this.add(1); MiniG.snd(1); try{ DexDet.say(el.dataset.en); }catch(e){} this.next(); this.since=0; this.show(); }
        else { el.classList.remove("no"); void el.offsetWidth; el.classList.add("no"); try{ this.cast(o, false); }catch(e){} this.hold(0.55); MiniG.snd(0); } },
      auto(){ this.lock=0; let o=this.fs.find(x=>!x.pop && x.el.dataset.en===this.cur().en); if(!o) o=this.spawn(true, 1); this.tap(o.el); return true; },
      wrong(){ this.lock=0; const o=this.fs.find(x=>!x.pop && x.el.dataset.en!==this.cur().en) || this.spawn(false, 1); if(!o || o.el.dataset.en===this.cur().en) return false; this.tap(o.el); return true; }
    },
    /* (v715) 10초 멈추기 — 가까울수록 언제나 높은 점수 · 진짜 시각 (사용자: 「근사치가 1등 해야 하는 거 아닌가?」)
       (v717) ⏱ 딱 멈추기 3번 (시안 v2 ②: 「한 번 누르면 끝 → 남은 시간 할 일 없음」) — 목표 3초 → 5초 → 7초 · 1.5초 뒤 숫자 숨김 · 판마다 score(d) · 점수 = 3번 합(최대 300)
       목표 + 1.5초까지 안 누르면 그 판 0점 · 판 사이 0.8초 쉼 · 게임 22초 (가장 늦어도 21.7초) */
    stop:{
      TG:[3,5,7], HIDE:1.5,
      init(){ this.host.innerHTML='<div class="mgSw"><div class="mgSwG"></div><div class="mgSwT img"><b>0.00</b><small></small></div><div class="mgSwR">'+this.TG.map(t=>'<div><small>'+t+'초</small><b>-</b><i></i></div>').join('')+'</div><button class="mgSwB">STOP</button></div>';
        this.T=this.host.querySelector(".mgSwT b"); this.M=this.host.querySelector(".mgSwT small"); this.G=this.host.querySelector(".mgSwG"); this.Rs=[...this.host.querySelectorAll(".mgSwR > div")]; this.B=this.host.querySelector(".mgSwB");
        this.r=0; this.res=[]; this.done=0; this.pz=0; this.go(0.6); this.on(".mgSwB", ()=>this.stopIt()); },
      go(lead){ this.t0=performance.now()+lead*1000; this.t=-lead; this._h=0; const tg=this.TG[this.r], W=this.host.firstChild; W.classList.remove("hid","end");
        this.G.innerHTML=(this.r+1)+'번째 · <b>'+tg.toFixed(2)+'초</b>에 딱!'; this.M.textContent=tg+".00초에 딱!"; this.T.textContent="0.00"; this.Rs.forEach((e,i)=>e.classList.toggle("on", i===this.r)); },
      clock(){ return (performance.now()-this.t0)/1000; },
      tick(){ if(this.done) return; if(this.pz){ if(performance.now()>=this.pz){ this.pz=0; this.r++; this.go(0.4); } return; }
        this.t=this.clock(); const t=Math.max(0,this.t), tg=this.TG[this.r];
        this.T.textContent = t<this.HIDE ? t.toFixed(2) : "?.??"; if(t>=this.HIDE && !this._h){ this._h=1; this.host.firstChild.classList.add("hid"); this.M.textContent="마음속으로 세어요… 🤫"; }
        if(t>=tg+1.5) this.stopIt(tg+1.5, 1); },
      score(d){ return d<=1 ? 100-Math.round(d*50) : Math.max(1, 50-Math.round((d-1)*10)); },
      stopIt(at, late){ if(this.done || this.pz) return; const tg=this.TG[this.r], t=at!=null ? at : this.clock(); if(t<0.2) return; this.t=t;
        const d=Math.abs(t-tg), p=late ? 0 : this.score(d); this.res.push({t, d, p, late:!!late}); this.sc+=p;
        const W=this.host.firstChild, E=this.Rs[this.r]; W.classList.remove("hid"); W.classList.add("end"); this.T.textContent=t.toFixed(2);
        this.M.textContent = late ? "⏰ 안 눌렀어요 · 0점" : d<0.05 ? "🎯 완벽해요! "+p+"점" : (t<tg ? "−" : "+")+d.toFixed(2)+"초 · "+p+"점";
        if(E){ E.classList.remove("on"); E.classList.add("ok"); E.querySelector("b").textContent = late ? "—" : t.toFixed(2); E.querySelector("i").textContent=p+"점"; }
        MiniG.snd(late ? 0 : d<0.3 ? 1 : 2);
        if(this.r>=this.TG.length-1){ this.done=1; this.B.disabled=true; this.G.innerHTML='합계 <b>'+this.sc+'점</b>'; } else this.pz=performance.now()+800; },
      auto(){ if(this.done) return false; if(this.pz){ this.pz=0; this.r++; this.go(0); } this.stopIt(this.TG[this.r]+0.03); return true; },
      wrong(){ if(this.done) return false; if(this.pz){ this.pz=0; this.r++; this.go(0); } this.stopIt(this.TG[this.r]+1.4); return true; }
    },
    /* (v448) 🔢 숫자 빨리 누르기 — 1부터 차례대로 · 다 누르면 새 판 · 틀리면 잠깐 멈춤 · 숫자 놓는 자리는 모든 자리가 같음(S.r) */
    num:{
      init(){ this.host.innerHTML='<div class="mgNuH">다음 <b>1</b></div><div class="mgNu"></div>'; this.H=this.host.querySelector(".mgNuH b"); this.G=this.host.querySelector(".mgNu"); this.n=this.sk==="k" ? 9 : 16; this.on(".mgNu button", b=>this.tap(b)); this.deal(); },
      deal(){ const n=this.n, L=Array.from({length:n},(x,i)=>i+1); for(let i=n-1;i>0;i--){ const j=Math.floor(this.rn()*(i+1)); [L[i],L[j]]=[L[j],L[i]]; }
        const c=Math.round(Math.sqrt(n)); this.G.style.gridTemplateColumns="repeat("+c+",1fr)"; this.G.innerHTML=L.map(v=>'<button data-v="'+v+'">'+v+'</button>').join(''); this.k=1; this.H.textContent="1"; },
      tick(){},
      tap(b){ if(this.lock>0 || b.disabled) return; const v=+b.dataset.v;
        if(v===this.k){ b.disabled=true; b.classList.add("ok"); this.add(1); MiniG.snd(2); this.k++; this.H.textContent=this.k<=this.n ? this.k : "🎉"; if(this.k>this.n){ this.add(3); MiniG.snd(1); this.hold(0.5); this.later(()=>this.deal(), 500); } }
        else { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); this.hold(0.45); MiniG.snd(0); } },
      auto(){ this.lock=0; const b=[...this.G.children].find(x=>+x.dataset.v===this.k); if(!b) return false; this.tap(b); return true; },
      wrong(){ this.lock=0; const b=[...this.G.children].find(x=>!x.disabled && +x.dataset.v!==this.k); if(!b) return false; this.tap(b); return true; }
    },
    /* (v448) 🍎 과일 받기 — 바구니를 손가락으로 좌우 · 과일 +1 · ⭐ 황금 사과 +3 · 💣 −2 · 떨어지는 순서·자리는 모든 자리가 같음(S.r) */
    fruit:{
      init(){ this.host.innerHTML='<div class="mgFr"><i class="mgBk">'+this.im("fr_basket")+'</i></div>'; this.F=this.host.firstChild; this.K=this.F.firstChild; this.x=50; this.tx=50; this.fs=[]; this.sp=0.4;
        const mv=e=>{ if(this.dead) return; const r=this.F.getBoundingClientRect(); if(!r.width) return; let x=(e.clientX-r.left)/r.width*100; if(this.host.closest(".flip")) x=100-x;   /* (v671) 한 패드 위쪽 자리 = 180° 돌려 놓은 화면 → 손가락 쪽으로 가게 좌우를 뒤집음 (예전엔 반대쪽으로 갔음) */
          this.tx=Math.max(8, Math.min(92, x)); };
        this.F.addEventListener("pointerdown", e=>{ mv(e); try{ this.F.setPointerCapture(e.pointerId); }catch(er){} }); this.F.addEventListener("pointermove", e=>{ if(e.buttons || e.pointerType==="touch") mv(e); }); },
      spawn(){ const r=this.rn(), x=8+this.rn()*84, ty=r<0.12 ? "bomb" : r<0.2 ? "gold" : "f", E=["🍎","🍌","🍇","🍓","🍊","🍉","🍑"];
        const el=document.createElement("i"); el.className="mgFt "+ty; const FI=["fr_apple","fr_banana","fr_grape","fr_berry","fr_orange","fr_melon","fr_peach"]; el.innerHTML = this.im(ty==="bomb" ? "fr_bomb" : ty==="gold" ? "fr_gold" : FI[Math.floor(this.rn()*E.length)%E.length]); el.style.left=x+"%"; this.F.appendChild(el);
        const o={el, x, y:-8, v:28+this.rn()*18+Math.min(20, this.sc*0.6), ty}; this.fs.push(o); return o; },
      tick(dt){ this.x+=(this.tx-this.x)*Math.min(1, dt*14); this.K.style.left=this.x+"%";
        this.sp-=dt; if(this.sp<=0){ this.spawn(); this.sp=0.45+this.rn()*0.35; }
        for(let k=this.fs.length-1;k>=0;k--){ const o=this.fs[k]; if(o.got){ o.gt-=dt; if(o.gt<=0){ o.el.remove(); this.fs.splice(k,1); } continue; } o.y+=o.v*dt; o.el.style.top=o.y+"%";
          if(o.y>=78 && o.y<=92 && Math.abs(o.x-this.x)<this.hw()){ this.catch(o); continue; } if(o.y>104){ o.el.remove(); this.fs.splice(k,1); } } },
      /* (v716) 바구니를 1.5배로 키움 → 받는 너비도 그림 너비에 맞춤 (예전 11% = 170px 바구니 반쪽) · 1초마다 잼 */
      hw(){ const t=performance.now(); if(this._hw==null || t-this._hwT>1000){ const W=this.F.clientWidth||0; this._hw = W ? Math.max(9, Math.min(19, (this.K.offsetWidth*.5)/W*100+1.5)) : 11; this._hwT=t; } return this._hw; },
      catch(o){ o.got=1; o.gt=0.3; o.el.classList.add("got"); if(o.ty==="bomb"){ this.add(-2); MiniG.snd(0); this.K.classList.remove("hit"); void this.K.offsetWidth; this.K.classList.add("hit"); } else { this.add(o.ty==="gold"?3:1); MiniG.snd(o.ty==="gold"?1:2); } },
      auto(){ let o=this.fs.find(x=>!x.got && x.ty!=="bomb"); if(!o) o=this.spawn(); o.ty = o.ty==="bomb" ? "f" : o.ty; this.x=this.tx=o.x; this.catch(o); return true; },
      wrong(){ let o=this.fs.find(x=>!x.got && x.ty==="bomb"); if(!o){ o=this.spawn(); o.ty="bomb"; } this.x=this.tx=o.x; this.catch(o); return true; }
    },
    /* (v448) 🧱 탑 쌓기 — 좌우로 움직이는 블록을 톡 · 겹친 만큼만 남음 · 딱 맞으면 폭 그대로 +2 · 다 빗나가면 탑이 다시 처음부터 · 점수 = 올린 블록
       (v671) 사용자: 「내려오는 것도 아니고 그냥 누르면 탑이 쌓이는 것처럼 보여」 — 움직이는 블록이 탑 바로 위에 붙어 있어서 누르면 그 자리에서 굳기만 했음
         → 블록이 줄에 매달려 탑 위 높은 곳(GAP)에서 오가고, 톡 하면 「떨어져서」(0.22초 · 점점 빨라짐) 쿵 하고 앉음 · 삐져나온 조각은 잘려서 옆으로 떨어짐
         · 규칙·점수는 그대로 (어디에 앉을지는 누른 순간 정해짐 · 점수도 그때) · 떨어지는 동안은 다음 블록을 못 누름 · 봇(auto/wrong)이 이어서 부르면 앞 블록을 바로 앉히고 다음 것 */
    stack:{
      H:7, GAP:24, FT:0.22,
      init(){ this.host.innerHTML='<div class="mgSt"><div class="mgStT"></div><i class="mgStG"></i><i class="mgStR"></i><i class="mgStM"></i><b class="mgStN">0층</b></div>'; const q=c=>this.host.querySelector(c); this.T=q(".mgStT"); this.M=q(".mgStM"); this.N=q(".mgStN"); this.R=q(".mgStR"); this.Gd=q(".mgStG");
        this.reset(); this.on(".mgSt", ()=>this.drop()); },
      reset(){ this.fl=null; this.L=[{x:30, w:40}]; this.T.innerHTML=''; this.addB(30, 40, true); this.mv={x:0, w:40, d:1}; this.h=0; this.N.textContent="0층"; this.host.firstChild.classList.remove("drop"); this.draw(); },
      addB(x, w, base){ const b=document.createElement("i"); b.className="mgStB"+(base?" base":""); b.style.left=x+"%"; b.style.width=w+"%"; b.style.background=base ? "" : "hsl("+((this.L.length*37)%360)+" 80% 60%)"; this.T.appendChild(b); return b; },
      top(){ return Math.min(this.L.length, 6)*this.H; },                       /* 화면에서 탑 꼭대기 높이(%) */
      put(){ const y=this.top()+this.GAP, m=this.mv; this.M.style.bottom=y+"%"; this.M.style.width=m.w+"%"; this.M.style.left=m.x+"%"; this.aim(y); },
      aim(y){ const m=this.mv, t=this.top(); this.R.style.left=(m.x+m.w/2)+"%"; this.R.style.height=Math.max(0, 100-y-this.H)+"%"; this.Gd.style.left=m.x+"%"; this.Gd.style.width=m.w+"%"; this.Gd.style.bottom=t+"%"; this.Gd.style.height=Math.max(0, y-t)+"%"; },
      draw(){ const n=this.L.length, H=this.H; this.T.style.transform="translateY("+Math.max(0, n-6)*H+"%)"; [...this.T.querySelectorAll(".mgStB")].forEach((b,i)=>{ b.style.bottom=(i*H)+"%"; }); if(!this.fl) this.put(); },
      tick(dt){ const f=this.fl; if(f){ f.t+=dt; const p=Math.min(1, f.t/this.FT); this.M.style.bottom=(f.y0-(f.y0-f.y1)*p*p)+"%"; if(p>=1) this.land(); return; }
        const sp=(26+this.h*3)*dt; this.mv.x+=sp*this.mv.d; if(this.mv.x+this.mv.w>100){ this.mv.x=100-this.mv.w; this.mv.d=-1; } if(this.mv.x<0){ this.mv.x=0; this.mv.d=1; } this.M.style.left=this.mv.x+"%"; this.R.style.left=(this.mv.x+this.mv.w/2)+"%"; this.Gd.style.left=this.mv.x+"%"; },
      drop(){ if(this.fl || this.lock>0) return; const top=this.L[this.L.length-1], m=this.mv, a=Math.max(top.x, m.x), b=Math.min(top.x+top.w, m.x+m.w), w=b-a, F=this.host.firstChild;
        if(w<=0.5){ MiniG.snd(0); F.classList.add("fall"); this.hold(0.6); this.later(()=>{ F.classList.remove("fall"); this.reset(); }, 600); return; }
        const perfect=Math.abs(m.x-top.x)<1.6, nw=perfect ? top.w : w, nx=perfect ? top.x : a, y1=this.top();
        this.L.push({x:nx, w:nw}); this.h++; this.add(perfect?2:1);
        this.fl={t:0, y0:y1+this.GAP, y1, nx, nw, perfect, cx:m.x<nx-0.01 ? m.x : nx+nw, cw:perfect ? 0 : m.w-nw, left:m.x<nx-0.01, d:m.d}; F.classList.add("drop"); try{ SFX.tone(520, .12, "sine", .02, 260); }catch(e){} },
      land(){ const f=this.fl; if(!f) return; this.fl=null; const n=this.L.length, F=this.host.firstChild; F.classList.remove("drop");
        const el=this.addB(f.nx, f.nw); el.style.background="hsl("+(((n-1)*37)%360)+" 80% 60%)"; el.classList.add("land"); if(f.perfect) el.classList.add("gold");
        if(f.cw>1){ const c=document.createElement("i"); c.className="mgStC "+(f.left?"l":"r"); c.style.left=f.cx+"%"; c.style.width=f.cw+"%"; c.style.bottom=((n-1)*this.H)+"%"; c.style.backgroundColor=el.style.backgroundColor; this.T.appendChild(c); setTimeout(()=>{ try{ c.remove(); }catch(e){} }, 520); }
        MiniG.snd(f.perfect?1:2); this.N.textContent=this.h+"층"+(f.perfect?" ✨":""); this.N.classList.remove("stp"); void this.N.offsetWidth; this.N.classList.add("stp");
        this.mv={x:f.d>0 ? 0 : 100-f.nw, w:f.nw, d:f.d>0 ? 1 : -1}; this.draw(); },
      auto(){ this.lock=0; if(this.fl) this.land(); const top=this.L[this.L.length-1]; this.mv.x=top.x; this.drop(); return true; },
      wrong(){ this.lock=0; if(this.fl) this.land(); const top=this.L[this.L.length-1]; this.mv.x = top.x>50 ? 0 : 100-this.mv.w; if(Math.abs(this.mv.x-top.x)<this.mv.w) this.mv.x = top.x+top.w+1>100-this.mv.w ? 0 : top.x+top.w+1; this.drop(); return true; }
    },
    /* (v448) 🏃 장애물 점프 — 달리는 내 캐릭터 · 톡 = 점프 · 넘을 때마다 +1 · 부딪히면 잠깐 멈춤 · 장애물 순서는 모든 자리가 같음(S.r) · 점점 빨라짐 */
    jump:{
      init(){ this.host.innerHTML='<div class="mgJp"><i class="mgJpG"></i><i class="mgJpC">'+this.im("jp_run","run")+this.im("jp_jump","up")+'</i></div>'; this.F=this.host.firstChild; this.C=this.F.querySelector(".mgJpC"); this.y=0; this.vy=0; this.os=[]; this.nx=1.2; this.t=0; this.on(".mgJp", ()=>this.jump()); },
      /* (v671) 예전: 점프 꼭대기(12.6%)가 「넘는 높이」(14%)보다 낮아서 아무리 잘 뛰어도 모든 장애물에 부딪힘 → 누구나 0점이었음 (자동 선수는 점수만 +1 해서 테스트가 못 잡음)
         → 넘는 높이 = 장애물 그림 높이의 62% (자리 크기에 맞춤) · 꼭대기 = 그 2.4배 · 공중 0.75초 → 장애물이 지나가는 동안(0.29초~) 넉넉히 떠 있음 (누르는 때 여유 약 0.25초) */
      AIR:0.75,
      geo(){ const Hf=this.F.clientHeight||1, o=this.os[0], Ho=(o && o.el.offsetHeight) || (this.C.offsetHeight*0.74) || 60; this.thr=Math.max(6, Math.min(26, Ho/Hf*100*0.62)); this.pk=Math.max(16, Math.min(48, this.thr*2.4)); this.gv=8*this.pk/(this.AIR*this.AIR); },
      jump(){ if(this.lock>0 || this.y>0.5) return; this.geo(); this.vy=4*this.pk/this.AIR; MiniG.snd(2); },
      tick(dt){ this.t+=dt; const sp=34+Math.min(30, this.t*1.6);
        if(this.thr==null) this.geo();
        if(this.y>0 || this.vy>0){ this.vy-=this.gv*dt; this.y=Math.max(0, this.y+this.vy*dt); if(this.y===0) this.vy=0; } this.C.style.bottom="calc(18% + "+this.y+"%)"; this.C.classList.toggle("air", this.y>0.5); this.gx=(this.gx||0)+sp*dt; if(!this.G0) this.G0=this.F.querySelector(".mgJpG"); if(this.G0) this.G0.style.backgroundPositionX=(-this.gx*this.F.clientWidth/100)+"px";
        this.nx-=dt; if(this.nx<=0){ const r=this.rn(), el=document.createElement("i"); el.className="mgJpO"; el.innerHTML = this.im(r<0.33 ? "jp_cactus" : r<0.66 ? "jp_rock" : "jp_box"); this.F.appendChild(el); this.os.push({el, x:108, pass:0}); this.nx=0.9+this.rn()*1.1; }
        for(let k=this.os.length-1;k>=0;k--){ const o=this.os[k]; o.x-=sp*dt; o.el.style.left=o.x+"%";
          if(!o.pass && !o.hit && o.x<20 && o.x>12 && this.y<this.thr){ o.hit=1; this.add(-1); MiniG.snd(0); this.C.classList.remove("hit"); void this.C.offsetWidth; this.C.classList.add("hit"); this.hold(0.6); }
          if(!o.pass && o.x<12){ o.pass=1; if(!o.hit){ this.add(1); } }
          if(o.x<-10){ o.el.remove(); this.os.splice(k,1); } } },
      auto(){ this.lock=0; this.add(1); return true; }, wrong(){ this.lock=0; this.add(-1); this.hold(0.6); return true; }
    },
    /* 🔤 뜻(그림) 보고 섞인 글자를 순서대로 · 다 맞추면 1점 · 틀린 글자는 흔들림 */
    spell:{
      init(){ this.host.innerHTML='<div class="mgP"></div><div class="mgSl"></div><div class="mgTl"></div>'; [this.P,this.SL,this.TL]=[...this.host.children]; this.on(".mgT", this.tap); this.word(); },
      word(){ const w=this.cur(); this.w=String(w.en).toLowerCase().replace(/[^a-z]/g,""); if(!this.w){ this.next(); return this.word(); } this.k=0; this.P.innerHTML=MiniG.hint(w);
        this.SL.className="mgSl"; this.SL.style.setProperty("--sw", Math.max(18, Math.min(40, (this.host.clientWidth-40)/this.w.length-5))+"px"); this.SL.innerHTML=[...this.w].map(()=>'<i></i>').join('');
        const ex=shuffle("abcdefghijklmnopqrstuvwxyz".split("").filter(c=>this.w.indexOf(c)<0)).slice(0, this.w.length<5 ? 2 : 1), L=shuffle([...this.w].concat(ex));
        this.TL.innerHTML=L.map(c=>'<button class="mgT" data-c="'+c+'">'+c+'</button>').join(''); },
      tick(){},
      tap(b){ if(this.lock>0 || b.disabled) return; const c=b.dataset.c;
        if(c===this.w[this.k]){ b.disabled=true; b.classList.add("ok"); this.SL.children[this.k].textContent=c; this.k++; MiniG.snd(2);
          if(this.k>=this.w.length){ this.add(1); MiniG.snd(1); this.SL.classList.add("done"); this.hold(0.55); this.later(()=>{ this.next(); this.word(); }, 550); } }
        else { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); this.hold(0.3); MiniG.snd(0); } },
      auto(){ this.lock=0; const b=[...this.TL.children].find(x=>!x.disabled && x.dataset.c===this.w[this.k]); if(!b) return false; this.tap(b); return true; },
      wrong(){ this.lock=0; const b=[...this.TL.children].find(x=>!x.disabled && x.dataset.c!==this.w[this.k]); if(!b) return false; this.tap(b); return true; }
    },
    /* 🃏 카드 12장(영어 6 · 뜻 6) · 두 장 뒤집어 짝이면 1점 · 다 찾으면 +2 하고 새 카드 */
    memory:{
      init(){ this.host.innerHTML='<div class="mgMm"></div>'; this.M=this.host.children[0]; this.on(".mgC", this.tap); this.deal(); },
      /* (v716) 시안 v2 ②: 카드 12장 · 글자 22px → 8장(4쌍) · 글자 2배쯤 (카드 크기에 맞춰) */
      NP:4,
      deal(){ const W=[]; for(let k=0;k<this.NP;k++){ W.push(this.cur()); this.next(); } const E=x=>MiniG.esc(x);
        const tall=this.host.clientHeight>this.host.clientWidth*1.1; this.M.className="mgMm n8"+(tall?" tall":"");
        const C=shuffle([].concat(...W.map((w,j)=>[{j, h:'<b class="mgCe">'+E(dispEn(w.en))+'</b>'},{j, h:MiniG.hint(w)}])));
        this.M.innerHTML=C.map(c=>'<div class="mgC" data-j="'+c.j+'"><div class="mgCi"><i class="mgCb"></i><i class="mgCf">'+c.h+'</i></div></div>').join('');
        const c0=this.M.firstChild, cw=(c0 && c0.clientWidth) || 120, ch=(c0 && c0.clientHeight) || 120, fe=Math.round(Math.max(18, Math.min(46, cw*.19, ch*.3))), fk=Math.round(Math.max(14, Math.min(34, cw*.14, ch*.2)));
        this.M.style.setProperty("--mgEm", Math.round(Math.max(24, Math.min(64, ch*.36)))+"px");
        this.M.querySelectorAll(".mgCe,.mgCf .mgKo").forEach(e=>MiniG.fit(e, e.classList.contains("mgCe")?fe:fk)); this.op=[]; this.left=this.NP; },
      tick(){},
      tap(c){ if(this.lock>0 || this.op.length>=2 || c.classList.contains("on") || c.classList.contains("got")) return; c.classList.add("on"); this.op.push(c); MiniG.snd(2);
        if(this.op.length<2) return; const [a,b]=this.op;
        if(a.dataset.j===b.dataset.j){ this.op=[]; a.classList.add("got"); b.classList.add("got"); this.add(1); MiniG.snd(1); if(--this.left<=0){ this.add(2); this.hold(0.8); this.later(()=>this.deal(), 800); } }
        else { this.hold(0.8); MiniG.snd(0); this.later(()=>{ a.classList.remove("on"); b.classList.remove("on"); this.op=[]; }, 780); } },
      auto(){ this.lock=0; const live=[...this.M.children].filter(x=>!x.classList.contains("got")); if(!live.length) return false;
        if(this.op.length===1){ const a=this.op[0], b=live.find(x=>x!==a && x.dataset.j===a.dataset.j); if(b) this.tap(b); return true; }
        if(this.op.length>=2) return false; const a=live[0], b=live.find(x=>x!==a && x.dataset.j===a.dataset.j); this.tap(a); this.lock=0; if(b) this.tap(b); return true; },
      wrong(){ this.lock=0; if(this.op.length) return false; const live=[...this.M.children].filter(x=>!x.classList.contains("got")); const a=live[0], b=live.find(x=>x.dataset.j!==a.dataset.j); if(!b) return false; this.tap(a); this.lock=0; this.tap(b); return true; }
    },
    /* ⭕ 영어 = 뜻? 빨리빨리 · 틀리면 잠깐 쉼 */
    ox:{
      /* (v716) 시안 v2 ②: 낱말 28px 가 큰 경기장 가운데 작게 → 흰 카드 · 낱말 최대 96px · 뜻 52px (자리 크기에 맞춰) · ⭕❌ 아래 「맞아요 / 아니에요」 · 🔥 연속 · 그림은 안 넣음(그림만 보고 맞히면 영어 공부가 안 됨) */
      init(){ this.host.innerHTML='<div class="mgOxQ"></div><div class="mgOxB"><button data-v="1"><img src="'+this.A+'o.webp" alt="⭕"><small>맞아요</small></button><button data-v="0"><img src="'+this.A+'x.webp" alt="❌"><small>아니에요</small></button></div>'; this.Q=this.host.children[0]; this.st=0; this.on("[data-v]", b=>this.ans(+b.dataset.v)); this.q(); },
      q(){ const w=this.cur(), i=this.i % this.S.list.length; this.tr=this.S.tf[i]; const ko=this.tr ? w.ko : this.S.dk[i]; if(ko===w.ko) this.tr=true;
        this.Q.innerHTML='<div class="mgOxC"><div class="mgOxE">'+MiniG.esc(dispEn(w.en))+'</div><div class="mgOxK">= '+MiniG.esc(ko)+' ?</div></div>'+(this.st>=2 ? '<em class="mgOxSt">🔥 '+this.st+'연속</em>' : ''); this.Q.className="mgOxQ";
        const H=this.host.clientHeight||600, C=this.Q.firstChild; MiniG.fit(C.children[0], Math.round(Math.max(30, Math.min(96, H*.14)))); MiniG.fit(C.children[1], Math.round(Math.max(20, Math.min(52, H*.075)))); },
      tick(){},
      ans(v){ if(this.lock>0) return; const ok=(v===1)===this.tr; this.Q.className="mgOxQ "+(ok?"ok":"bad"); this.st = ok ? this.st+1 : 0;
        if(ok){ this.add(1); MiniG.snd(1); this.hold(0.18); this.later(()=>{ this.next(); this.q(); }, 180); } else { MiniG.snd(0); this.hold(0.9); this.later(()=>{ this.next(); this.q(); }, 900); } },
      auto(){ this.lock=0; this.ans(this.tr?1:0); return true; },
      wrong(){ this.lock=0; this.ans(this.tr?0:1); return true; }
    }
  }
};

/* ═════════ (v429) 🎮 미니게임 · ⚔️ 결투 — 한 패드에 여럿: 자리마다 같은 문제(보기 순서는 자리마다 다름) · 먼저 맞히면 1점 · 틀리면 그 문제는 쉬기
   · 2명 = 위아래 반 · 3~4명 = 네 귀퉁이 · 위쪽 자리는 거꾸로(맞은편 친구가 읽게) */
const MG = {
  KINDS:[["buzz","🎮 먼저 맞히기!","같은 문제 · 먼저 맞힌 사람 1점"],["pic","🖼 그림 보고 빨리!","그림에 맞는 단어를 먼저"],["lsn","🔊 듣고 빨리!","잘 듣고 먼저 골라요"]],
  o:null,
  prompt(q){ const E=x=>Raid.esc(x);
    return (q.t==="pic" || q.t==="opic") && q.w.emoji ? '<div class="pic">'+emoHtml(q.w.emoji)+'</div>'
      : q.t==="k2e"||q.t==="spell" ? '<div class="big">'+E(q.w.ko)+'</div>'
      : q.t==="gap" ? '<div class="sm">'+E(q.w.ko)+'</div><div class="en">'+E(q.gap).replace("_",'<u>?</u>')+'</div>'
      : q.t==="ox" ? '<div class="en">'+E(q.w.en)+'</div><div class="big">= '+E(q.ko)+' ?</div>'
      : q.t==="sent" && q.st ? '<div class="sent">'+E(q.st.pre)+'<u>?</u>'+E(q.st.post)+'</div>'+(q.st.ko ? '<div class="ko">'+E(q.st.ko)+'</div>' : '')
      : q.t==="def" && q.d ? '<div class="sent">'+E(q.d)+'</div>'
      : q.t==="lsn"||q.t==="lsp" ? '<button class="bdSay" data-bd="say">🔊 다시 듣기</button>'
      : '<div class="en">'+E(dispEn(q.w.en))+'</div>'; },
  lab(q,k){ return q.lab ? q.lab[k] : (q.t==="e2k"||q.t==="lsn"||q.t==="flash") ? q.opts[k].ko : dispEn(q.opts[k].en); },
  right(q,k){ return k>=0 && (q.ans!=null ? k===q.ans : !!q.opts[k] && q.opts[k].en===q.w.en); },
  mkQ(ctx, kind){ const c=ctx.cfg(), keep=c.qt; let q=null;
    if(kind==="pic" || kind==="lsn"){ c.qt=[kind]; try{ q=ctx.mkQ(); }catch(e){} c.qt=keep; if(q && (kind!=="pic" || q.t==="pic")) return q; }
    try{ q=ctx.mkQ(); }catch(e){} if(q && (q.t==="sent" || q.t==="def")){ try{ q=ctx.mkQ(); }catch(e){} } return q; },
  open(cfg, done){ this.close(true); const P=cfg.P, n=P.length, E=x=>Raid.esc(x), game=!!MiniG.L[cfg.kind]; const o=this.o={game, cfg, done, P, sc:{}, qi:0, q:null, lock:{}, fin:false};
    P.forEach(p=>o.sc[p.i]=0);
    const sk=cfg.sk==="k"?"k":"e", A=MiniG.A(sk); o.sk=sk; const d=document.createElement("div"); d.id="bdMG"; d.className="mg n"+n+(game?" game":"")+" sk-"+sk; d.style.setProperty("--mgParty", "url("+cssU(A+"bg_party.webp")+")");
    d.innerHTML='<div class="mgIntro"><img class="mgEm" src="'+A+'em_'+(game?MiniG.em(cfg.kind):"game")+'.webp" alt=""><b>'+cfg.title+'</b><small>'+cfg.sub+'</small>'+(game?MiniG.howHtml(cfg.kind, sk):'')+'<div class="mgWho">'+P.map(p=>'<span style="--pc:'+p.col+'">'+Board.pfh(p)+E(p.n)+'</span>').join('<i>vs</i>')+'</div><div class="mgCnt" id="mgCnt"></div></div>'
      +P.map((p,k)=>'<div class="mgZ z'+k+(this.flip(k,n)?' flip':'')+'" id="mgZ'+p.i+'" style="--pc:'+p.col+'"><div class="mgH">'+Board.pfh(p)+'<b>'+E(p.n)+'</b><em id="mgS'+p.i+'">0</em></div>'+(game ? '<div class="mgG" id="mgG'+p.i+'"></div>' : '<div class="mgQ" id="mgQ'+p.i+'"></div><div class="mgO" id="mgO'+p.i+'"></div>')+'</div>').join('')
      +'<div class="mgMid" id="mgMid"></div>';
    document.body.appendChild(d);
    d.addEventListener("pointerdown", e=>{ const b=e.target.closest && e.target.closest("[data-mg]"); if(!b) return; e.preventDefault(); this.tap(+b.dataset.p, +b.dataset.k); });
    d.addEventListener("click", e=>{ const b=e.target.closest && e.target.closest("[data-bd=say]"); if(b && o.q) try{ DexDet.say(o.q.w.en); }catch(er){} });
    /* (v451) 게임이면 설명(HOWMS) 먼저 → 3·2·1 · 영어 퀴즈(옛 buzz)는 바로 3·2·1 · HY_NOHOW(테스트) = 설명 건너뜀 */
    const lead = game && !window.HY_NOHOW ? MiniG.HOWMS : 0, cd=()=>{ let c=3; const C0=$("mgCnt"); if(C0) C0.textContent=c; try{ SFX.tone(660,.1,"triangle",.05); }catch(e){} this._ct=setInterval(()=>{ c--; const C=$("mgCnt"); if(C) C.textContent=c>0?c:"GO!"; try{ SFX.tone(c>0?660:990,.1,"triangle",.05); }catch(e){}
      if(c<=0){ clearInterval(this._ct); setTimeout(()=>{ const I=d.querySelector(".mgIntro"); if(I) I.remove(); if(game) this.go(); else this.next(); }, 500); } }, 700); };
    if(lead){ const I=d.querySelector(".mgIntro"), go2=()=>{ const I2=d.querySelector(".mgIntro"); if(!I2 || !I2.classList.contains("how")) return; clearTimeout(this._ht); I2.classList.remove("how"); cd(); }; if(I){ I.classList.add("how"); I.addEventListener("click", go2); } this._ht=setTimeout(go2, lead); } else cd(); },
  /* (v431) 게임 모드 — 자리마다 MiniG 하나 · 같은 단어 순서 · 시간 끝 = 점수 */
  go(){ const o=this.o; if(!o) return; const c=o.cfg; let ws=[]; try{ ws=c.ctx.words(); }catch(e){} const S=MiniG.seq(ws, c.kind);
    if(c.kind==="paint") S.share=MiniG.share(MiniG.PT[0]*MiniG.PT[1]);   /* (v447) 🎨 땅따먹기 = 자리마다 같은 칸 판 */
    o.inst=o.P.map(p=>MiniG.mount($("mgG"+p.i), c.kind, S, o.sk, {i:p.i, k:p.i%4, col:p.col})); o.t=c.sec||MiniG.L[c.kind][2]; o.T=o.t; let last=0;
    const loop=(now)=>{ if(!this.o || this.o!==o || o.fin) return; const dt=last ? Math.min(0.5,(now-last)/1000) : 0.016; last=now; this._raf=requestAnimationFrame(loop);
      o.inst.forEach((g,k)=>{ g.adv(dt); const p=o.P[k]; if(o.sc[p.i]!==g.sc){ o.sc[p.i]=g.sc; const e=$("mgS"+p.i); if(e){ e.textContent=g.sc; e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump"); } } });
      o.t-=dt; const M=$("mgMid"); if(M){ const s=Math.max(0, Math.ceil(o.t)); if(M._s!==s){ M._s=s; M.innerHTML='<img class="mgTm" src="'+MiniG.A(o.sk)+'timer.webp" alt="">'+s; M.classList.toggle("hurry", s<=5); if(s<=3 && s>0) try{ SFX.tone(880,.05,"square",.03); }catch(e){} } }
      if(o.t<=0){ o.inst.forEach(g=>g.dead=1); this.end(); } };
    this._raf=requestAnimationFrame(loop); },
  flip(k, n){ return n===2 ? k===0 : k<2; },
  next(){ const o=this.o; if(!o) return; const c=o.cfg; if(o.qi>=c.n || (c.first && Object.values(o.sc).some(v=>v>=c.first))){ this.end(); return; }
    o.qi++; o.lock={}; o.won=null; const q=o.q=this.mkQ(c.ctx, c.kind||"buzz"); if(!q){ this.end(); return; } const E=x=>Raid.esc(x);
    o.P.forEach(p=>{ const ord=shuffle(q.opts.map((x,i)=>i)); $("mgQ"+p.i).innerHTML=this.prompt(q); $("mgO"+p.i).className="mgO n"+q.opts.length;
      $("mgO"+p.i).innerHTML=ord.map(k=>'<button data-mg="1" data-p="'+p.i+'" data-k="'+k+'">'+E(this.lab(q,k))+'</button>').join(''); $("mgZ"+p.i).classList.remove("lock","win"); });
    $("mgMid").textContent=o.qi+" / "+c.n; if(q.t==="lsn"||q.t==="lsp") try{ DexDet.say(q.w.en); }catch(e){}
    clearTimeout(this._qt); this._qt=setTimeout(()=>this.reveal(), 12000); },
  tap(pi, k){ const o=this.o, q=o && o.q; if(!q || o.won!=null || o.lock[pi]) return; const Z=$("mgZ"+pi), btn=Z && Z.querySelector('[data-k="'+k+'"]');
    if(this.right(q, k)){ o.won=pi; o.sc[pi]++; $("mgS"+pi).textContent=o.sc[pi]; if(btn) btn.classList.add("ok"); Z.classList.add("win"); try{ SFX.tone(880,.12,"triangle",.06,1320); DexDet.say(q.w.en); }catch(e){}
      o.P.forEach(p=>{ if(p.i!==pi){ const b=$("mgO"+p.i).querySelector('[data-k="'+(q.ans!=null?q.ans:q.opts.findIndex((x,i)=>this.right(q,i)))+'"]'); if(b) b.classList.add("ans"); } });
      clearTimeout(this._qt); this._qt=setTimeout(()=>this.next(), 1300); return; }
    o.lock[pi]=1; if(btn) btn.classList.add("bad"); Z.classList.add("lock"); try{ SFX.tone(200,.12,"square",.04); }catch(e){}
    if(o.P.every(p=>o.lock[p.i])) { clearTimeout(this._qt); this._qt=setTimeout(()=>this.reveal(), 500); } },
  reveal(){ const o=this.o, q=o && o.q; if(!q || o.won!=null) return; o.won=-1; const a=q.ans!=null?q.ans:q.opts.findIndex((x,i)=>this.right(q,i)); o.P.forEach(p=>{ const b=$("mgO"+p.i).querySelector('[data-k="'+a+'"]'); if(b) b.classList.add("ans"); }); try{ DexDet.say(q.w.en); }catch(e){}
    this._qt=setTimeout(()=>this.next(), 1500); },
  end(){ const o=this.o; if(!o || o.fin) return; o.fin=true; clearTimeout(this._qt); const R=o.P.slice().sort((a,b)=>o.sc[b.i]-o.sc[a.i]), E=x=>Raid.esc(x);
    if(o.game){ o.inst.forEach((g,k)=>{ o.sc[o.P[k].i]=g.sc; }); $("mgMid").innerHTML='<div class="mgEnd"><b>⏱ 끝!</b></div>'; try{ SFX.tone(784,.2,"triangle",.06,1175); }catch(e){}   /* (v447) 결과는 🏆 시상대(Board.podium)에서 */
      this._qt=setTimeout(()=>{ const sc=o.sc, cb=o.done; this.close(true); cb && cb(sc); }, 900); return; }
    $("mgMid").innerHTML='<div class="mgEnd"><b>'+(o.sc[R[0].i]>(R[1]?o.sc[R[1].i]:-1) ? '<img class="mgCrown" src="'+MiniG.A(o.sk||"e")+'crown.webp" alt="">'+E(R[0].n)+'!' : '🤝 비겼어요!')+'</b>'+R.map(p=>'<span style="--pc:'+p.col+'">'+Board.pfh(p)+E(p.n)+' <em>'+o.sc[p.i]+'</em></span>').join('')+'</div>';
    try{ SFX.tone(784,.2,"triangle",.06,1175); }catch(e){}
    this._qt=setTimeout(()=>{ const sc=o.sc, cb=o.done; this.close(true); cb && cb(sc); }, 2200); },
  close(){ clearInterval(this._ct); clearTimeout(this._ht); clearTimeout(this._qt); cancelAnimationFrame(this._raf); if(this.o && this.o.inst) this.o.inst.forEach(g=>g.dead=1); const d=$("bdMG"); if(d) d.remove(); this.o=null; }
};

/* ═════════ (v428→v429) 🎲 보드게임 3D 화면 — 🎬 3D 보드 (사용자 고름) · v429 파티 보드: 색 칸 · ⭐ 별 · 🔒 함정 · 코인 숫자
   · 판 = 그림을 바닥에 깐 입체 보드 · 칸 = 길 위 원판(색 = 칸 종류) · 말 = 8방향 걷기 그림 · 카메라 = 차례인 친구를 따라감 · 🎲 3D 주사위
   · ⭐ = 칸 위에 떠서 도는 금별(가져가면 다른 칸으로 날아감) · +3 🪙 같은 숫자가 머리 위로 떠오름 */
var B3 = {
  BW:32, BH:18,
  init(host, o){ this.dispose(); this.o=o; const SK=o.SK, dark=o.cfg.sk==="e"; this.dark=dark;
    /* (v430) 판 그림 = 비스듬히 그린 섬(칸이 납작한 타원) → 세로를 늘려 칸을 동그랗게 펴서 깔고, 카메라가 기울어 다시 그림처럼 보임 */
    this.BH=this.BW*(SK.ar||0.5628)/(SK.sq||1);
    const R=new THREE.WebGLRenderer({antialias:true, alpha:true, powerPreference:"high-performance"}); R.setClearColor(0x000000, 0); R.setPixelRatio(Math.min(2, devicePixelRatio||1)); if(THREE.sRGBEncoding) R.outputEncoding=THREE.sRGBEncoding;
    host.appendChild(R.domElement); this.R=R; this.host=host;
    const S=this.S=new THREE.Scene();
    const C=this.C=new THREE.PerspectiveCamera(42, 1, 0.1, 200); this.tgt=new THREE.Vector3(0,0,0); this.cpos=new THREE.Vector3(0,26,16); C.position.copy(this.cpos); C.lookAt(this.tgt);
    S.add(new THREE.HemisphereLight(0xffffff, dark?0x30204a:0x88aa66, dark?0.75:0.9)); const sun=new THREE.DirectionalLight(0xfff2dd, dark?0.7:0.85); sun.position.set(-8,20,10); S.add(sun);
    const L=this.ld=new THREE.TextureLoader(), tx=(u)=>{ const t=L.load(u); if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; }; this.tx=tx;
    const gm=new THREE.Mesh(new THREE.PlaneGeometry(this.BW, this.BH), new THREE.MeshBasicMaterial({map:tx(SK.bg), transparent:true, alphaTest:0.04})); gm.rotation.x=-Math.PI/2; gm.renderOrder=-1; S.add(gm);
    this.TP=SK.P.map(p=>new THREE.Vector3((p[0]-0.5)*this.BW, 0, (p[1]-0.5)*this.BH)); this.rT=dark?0.62:0.7; this.rTs=SK.P.map(p=>p[2] ? p[2]*this.BW*0.98 : this.rT); this.icT={}; this.tg=[]; this.tiles();
    /* ⭐ 별 */
    this.starM=new THREE.Sprite(new THREE.SpriteMaterial({map:this.icon("star"), transparent:true, depthWrite:false})); this.starM.scale.set(1.9,1.9,1); this.starM.renderOrder=3; S.add(this.starM);
    this.starR=new THREE.Mesh(new THREE.RingGeometry(0.8, 1.1, 40), new THREE.MeshBasicMaterial({color:0xffe066, transparent:true, opacity:.8, depthWrite:false, side:THREE.DoubleSide})); this.starR.rotation.x=-Math.PI/2; S.add(this.starR);
    this.starAt=this.TP[o.star].clone(); this.starFly=null;
    this.pc=o.P.map(p=>this.piece(p)); this.place(true);
    this.die=this.makeDie(); this.die.visible=false; S.add(this.die); this.fx=[]; this.fl=[];
    this.arrow=new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 4), new THREE.MeshBasicMaterial({color:0xffffff})); this.arrow.rotation.x=Math.PI; S.add(this.arrow);
    this.ring=new THREE.Mesh(new THREE.RingGeometry(0.55, 0.78, 36), new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.9, depthWrite:false})); this.ring.rotation.x=-Math.PI/2; S.add(this.ring);
    this.mode="intro"; this.introT=0; this.focusI=0; this._last=0;
    this._rs=()=>this.resize(); addEventListener("resize", this._rs); this.resize();
    const loop=(now)=>{ if(!this.R) return; this._raf=requestAnimationFrame(loop); this.frame(now); }; this._raf=requestAnimationFrame(loop); },
  dispose(){ cancelAnimationFrame(this._raf); if(this._rs) removeEventListener("resize", this._rs); this._rs=null;
    if(this.S) this.S.traverse(m=>{ if(m.geometry) m.geometry.dispose(); if(m.material){ [].concat(m.material).forEach(x=>{ if(x.map) x.map.dispose(); x.dispose(); }); } });
    if(this.R){ this.R.dispose(); try{ this.R.forceContextLoss(); }catch(e){} if(this.R.domElement.parentNode) this.R.domElement.parentNode.removeChild(this.R.domElement); } this.R=null; this.S=null; this.o=null; this.dot=null; this.topTex=null; this.tg=[]; },
  resize(){ if(!this.R || !this.host) return; const w=this.host.clientWidth||300, h=this.host.clientHeight||200; this.R.setSize(w, h, false); this.R.domElement.style.width=w+"px"; this.R.domElement.style.height=h+"px"; this.C.aspect=w/h; this.C.updateProjectionMatrix(); this._pbW=0; },
  cv(w,h,draw){ const c=document.createElement("canvas"); c.width=w; c.height=h; draw(c.getContext("2d"), w, h); const t=new THREE.CanvasTexture(c); if(THREE.sRGBEncoding) t.encoding=THREE.sRGBEncoding; t.anisotropy=4; return t; },
  /* (v451) 🪙 이모지는 컴퓨터(윈도우)에서 깨지거나 은색으로 나와서 → 글자 옆에 금 코인 그림을 직접 그린다 */
  label(txt, bg, fg, fs){ const co=/🪙/.test(txt); if(co) txt=txt.replace(/\s*🪙\s*/g,"");
    const draw=(g,W,H,im)=>{ g.clearRect(0,0,W,H); g.font="bold "+(fs||40)+"px sans-serif"; const cs=co?(fs||40)*1.05:0, tw=g.measureText(txt).width, w=Math.min(W-8, tw+cs+36), cx=W/2-(co?cs/2:0)+0;
      if(bg){ g.fillStyle=bg; g.beginPath(); if(g.roundRect) g.roundRect((W-w)/2,14,w,H-28,30); else g.rect((W-w)/2,14,w,H-28); g.fill(); g.lineWidth=5; g.strokeStyle="rgba(255,255,255,.9)"; g.stroke(); }
      else { g.lineWidth=10; g.strokeStyle="rgba(0,0,0,.55)"; g.strokeText(txt,cx-tw/2,H/2+14); } g.fillStyle=fg; g.textAlign="center"; g.textBaseline="middle"; g.fillText(txt,cx,H/2+2);
      if(co && im) g.drawImage(im, cx+tw/2+4, H/2-cs/2+2, cs, cs); };
    const tex=this.cv(256,96,(g,W,H)=>draw(g,W,H,null));
    if(co) this.icImg("coins", im=>{ try{ draw(tex.image.getContext("2d"),256,96,im); tex.needsUpdate=true; }catch(e){} });
    return tex; },
  /* 칸 — 색 = 종류 · 윗면 글자(+3 −3 VS ? SHOP GO) · 🔒 함정 표 */
  TOP:{blue:["+3","#2f8cff","#ffffff"], red:["−3","#ff4d5e","#ffffff"], duel:["VS","#ff8a1a","#ffffff"], event:["?","#9b6bff","#ffffff"], shop:["SHOP","#2fd27a","#ffffff"], start:["GO","#ffffff","#1b7a3a"]},
  /* 아이콘 텍스처 (판마다 assets/board/<k|e>/<이름>.webp) */
  icon(n){ return this.tx(this.o.SK.ic+n+".webp"); },
  icImg(n, cb){ const c=this.icI||(this.icI={}), u=this.o.SK.ic+n+".webp"; if(c[u]){ if(c[u].complete && c[u].naturalWidth) cb(c[u]); else c[u].addEventListener("load", ()=>cb(c[u])); return; } const im=c[u]=new Image(); im.onload=()=>cb(im); im.src=u; },
  tiles(){ const o=this.o, S=this.S; if(!S) return; (this.tg||[]).forEach(g=>{ S.remove(g); g.traverse(m=>{ if(m.geometry) m.geometry.dispose(); if(m.material){ if(m.material.map && !Object.values(this.topTex||{}).includes(m.material.map)) m.material.map.dispose(); m.material.dispose(); } }); }); this.tg=[];
    this.topTex=this.topTex||{};
    for(let i=0;i<o.N;i++){ const k=o.T[i], P=this.TP[i], g=new THREE.Group(); g.position.copy(P); S.add(g); this.tg.push(g); const T=this.TOP[k]||this.TOP.blue, rT=this.rTs[i]||this.rT;
      if(!this.topTex[k]){ const tex=this.topTex[k]=this.cv(256,256,(c,W,H)=>this.topDraw(c,W,H,T,null)); this.icImg(k, im=>{ try{ const c=tex.image.getContext("2d"); this.topDraw(c,256,256,T,im); tex.needsUpdate=true; }catch(e){} }); }
      const side=new THREE.Mesh(new THREE.CylinderGeometry(rT, rT*1.06, 0.26, 40), new THREE.MeshStandardMaterial({color:new THREE.Color(T[1]).multiplyScalar(0.72), roughness:.45, metalness:this.dark?.3:0})); side.position.y=0.13; g.add(side);
      const top=new THREE.Mesh(new THREE.CircleGeometry(rT*0.97, 40), new THREE.MeshStandardMaterial({map:this.topTex[k], roughness:.5})); top.rotation.x=-Math.PI/2; top.position.y=0.265; g.add(top);
      if(o.trap[i]!=null){ const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:this.icon("trap"), transparent:true, depthWrite:false})); sp.scale.set(1.0,1.0,1); sp.position.y=0.95; g.add(sp);
        const rg=new THREE.Mesh(new THREE.RingGeometry(rT*0.98, rT*1.18, 36), new THREE.MeshBasicMaterial({color:new THREE.Color(o.P[o.trap[i]].col), depthWrite:false, side:THREE.DoubleSide})); rg.rotation.x=-Math.PI/2; rg.position.y=0.28; g.add(rg); } } },
  /* 칸 윗면 = 색 원 + 흰 테 + 아이콘(위에서 내려다봄) */
  topDraw(c, W, H, T, im){ c.clearRect(0,0,W,H); c.fillStyle=T[1]; c.fillRect(0,0,W,H); const r=c.createRadialGradient(W*.36,H*.3,6,W/2,H/2,W*.62); r.addColorStop(0,"rgba(255,255,255,.5)"); r.addColorStop(1,"rgba(255,255,255,0)"); c.fillStyle=r; c.fillRect(0,0,W,H);
    c.lineWidth=W*0.05; c.strokeStyle="rgba(255,255,255,.85)"; c.beginPath(); c.arc(W/2,H/2,W*0.455,0,7); c.stroke();
    if(im){ const s=W*(T[0]==="SHOP"||T[0]==="GO"?0.74:0.66); c.save(); c.shadowColor="rgba(0,0,0,.35)"; c.shadowBlur=10; c.shadowOffsetY=5; c.drawImage(im,(W-s)/2,(H-s)/2-2,s,s); c.restore(); } },
  piece(p){ const S=this.S, g=new THREE.Group(); S.add(g);
    const sh=new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:.35, depthWrite:false})); sh.rotation.x=-Math.PI/2; sh.position.y=0.36; g.add(sh);
    const rg=new THREE.Mesh(new THREE.RingGeometry(0.36, 0.5, 28), new THREE.MeshBasicMaterial({color:new THREE.Color(p.col), depthWrite:false})); rg.rotation.x=-Math.PI/2; rg.position.y=0.365; g.add(rg);
    const id=(CHARACTERS[p.ch]||CHARACTERS[0]).id, t=this.tx("assets/chars/walk/walk-"+id+".webp"); t.repeat.set(1/6, 1/8); t.offset.set(0, 1-5/8); t.magFilter=THREE.LinearFilter;
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:t, transparent:true, alphaTest:.1})); sp.center.set(0.5, 0.06); sp.scale.set(1.9,1.9,1); sp.position.y=0.34; g.add(sp);
    const nm=new THREE.Sprite(new THREE.SpriteMaterial({map:this.label(p.n, p.col, "#fff", 40), transparent:true, depthWrite:false, depthTest:false})); nm.scale.set(1.5,0.56,1); nm.position.y=2.25; nm.renderOrder=5; g.add(nm);
    return {p, g, sp, t, nm, row:4, f:0, ph:0, anim:null, home:new THREE.Vector3()}; },
  slot(pi){ const o=this.o, p=o.P[pi], at=p.vis!=null?p.vis:p.pos, same=o.P.filter(q=>(q.vis!=null?q.vis:q.pos)===at), k=same.indexOf(p), n=same.length;
    const cols=n<=4 ? n : Math.ceil(n/2), row=n<=4 ? 0 : (k<cols ? 0 : 1), col=n<=4 ? k : k%cols, sp=n<=2 ? 0.8 : 0.72;
    const off=n<=1 ? [0,0] : [(col-(cols-1)/2)*sp + (row ? sp/2 : 0), n<=4 ? (k%2 ? -0.16 : 0.16) : (row ? 0.42 : -0.42)];   /* (v537) 같은 칸이면 더 벌려 서기 · (v713) 사용자 점검: 아직 겹침(1.9 크기 말이 1.1 간격) → 화면 가로로 한 줄(5명부터 두 줄) · 간격 0.72~0.8 */ const P=this.TP[at%o.N]; return new THREE.Vector3(P.x+off[0], 0, P.z+off[1]); },
  place(now){ if(!this.pc) return; const o=this.o, at=p=>p.vis!=null?p.vis:p.pos; this.pc.forEach((c,i)=>{ const h=this.slot(i); c.home.copy(h); if(now || !c.anim) c.g.position.copy(h);
      if(c.nm && o){ const p=o.P[i], same=o.P.filter(q=>at(q)===at(p)), k=same.indexOf(p); c.nm.position.y = 2.25 + (same.length>1 ? k*0.62 : 0); } }); },   /* (v537) 같은 칸 이름표는 층층이 (겹쳐서 이름이 가려졌음) · (v713) 층 간격 0.5 → 0.62 (이름표 높이 0.56 보다 크게 = 안 겹침) */
  face(c, dx, dz){ const v=new THREE.Vector3(dx,0,dz); if(v.lengthSq()<1e-6) return; v.applyQuaternion(this.C.quaternion.clone().invert()); const a=Math.atan2(v.x, -v.z); c.row=((Math.round(a/(Math.PI/4))%8)+8)%8; },
  frameOf(c){ c.t.offset.set(c.f/6, 1-(c.row+1)/8); },
  hop(pi, from, to, d, cb){ if(!this.R){ cb && setTimeout(cb,0); return; } const c=this.pc[pi], a=this.slot(pi), A=this.TP[from], B=this.TP[to], dist=Math.hypot(B.x-A.x, B.z-A.z); this.face(c, B.x-A.x, B.z-A.z);
    c.home.copy(a);   /* (v668) 사용자 TV 영상: 「애들이 실제로 날아다녀」 — 걷는 동안 home 이 차례를 시작한 칸에 남아 있어서, ⭐ 앞에서 물어보느라 멈추면 말이 그 칸으로 미끄러져 돌아갔다가(8칸 뒤로) 다시 「날아서」 감 */
    c.anim={k:dist>3?"fly":"hop", a:c.g.position.clone(), b:a, t:0, d:Math.max(d||0.26, dist*0.06), h:dist>3?2.6:0.62, up:1, cb}; this.focusI=pi; },   /* 통통 뛰는 높이 0.3 → 0.62 (TV 에서 걷는 게 보이게) */
  fly(pi, cb, up){ if(!this.R){ cb && setTimeout(cb,0); return; } const c=this.pc[pi], b=this.slot(pi); this.face(c, b.x-c.g.position.x, b.z-c.g.position.z); c.home.copy(b); c.anim={k:"fly", a:c.g.position.clone(), b, t:0, d:1.1, h:up?4.2:2.2, up, cb}; this.focusI=pi; },
  focus(pi){ this.focusI=pi; if(this.mode!=="intro") this.mode="follow"; },
  overview(ms){ this.mode="over"; clearTimeout(this._ov); this._ov=setTimeout(()=>{ if(this.mode==="over") this.mode="follow"; }, ms||2600); },
  /* 머리 위로 떠오르는 글자 · 코인 · 별 */
  float(pi, txt, col){ if(!this.R) return; const c=this.pc[pi], sp=new THREE.Sprite(new THREE.SpriteMaterial({map:this.label(txt, null, col||"#ffd23f", 58), transparent:true, depthWrite:false, depthTest:false})); sp.scale.set(2.2,0.82,1); sp.renderOrder=9;
    sp.position.copy(c.g.position); sp.position.y+=2.6; this.S.add(sp); this.fl.push({sp, t:0}); },
  coins(pi){ if(!this.R) return; this.puff(this.pc[pi].g.position, 0xffd23f, 12, 2.2, 5); },
  starGet(pi){ if(!this.R) return; const P=this.pc[pi].g.position; this.puff(P, 0xffe066, 26, 3.2, 7); this.puff(P, 0xffffff, 10, 2, 6); },
  starMove(a, b){ if(!this.R) return; this.starFly={a:this.TP[a].clone(), b:this.TP[b].clone(), t:0}; this.mode="star"; },
  makeDie(){ const face=n=>this.cv(128,128,(g,W,H)=>{ g.fillStyle="#fffdf6"; g.fillRect(0,0,W,H); g.strokeStyle="#d8d0c0"; g.lineWidth=6; g.strokeRect(3,3,W-6,H-6);
      const L={1:[[.5,.5]],2:[[.27,.27],[.73,.73]],3:[[.25,.25],[.5,.5],[.75,.75]],4:[[.27,.27],[.73,.27],[.27,.73],[.73,.73]],5:[[.25,.25],[.75,.25],[.5,.5],[.25,.75],[.75,.75]],6:[[.27,.22],[.73,.22],[.27,.5],[.73,.5],[.27,.78],[.73,.78]]}[n];
      L.forEach(([x,y])=>{ g.fillStyle=n===1?"#e8384f":"#2a2230"; g.beginPath(); g.arc(x*W,y*H,n===1?20:13,0,7); g.fill(); }); });
    this.DF=[3,4,1,6,2,5];
    return new THREE.Mesh(new THREE.BoxGeometry(1.5,1.5,1.5), this.DF.map(n=>new THREE.MeshStandardMaterial({map:face(n), roughness:.35}))); },
  dice(n, cb){ if(!this.R){ cb && setTimeout(cb,0); return; } const d=this.die, c=this.pc[this.o.cur], P=c.g.position, cam=this.C.position, toward=new THREE.Vector3(cam.x-P.x, 0, cam.z-P.z).normalize();
    const end=new THREE.Vector3(P.x+toward.x*2.2, 0.6, P.z+toward.z*2.2), start=end.clone().add(new THREE.Vector3(-toward.z*3, 5, toward.x*3));
    const ax=this.DF.indexOf(n), up=[new THREE.Euler(0,0,Math.PI/2),new THREE.Euler(0,0,-Math.PI/2),new THREE.Euler(0,0,0),new THREE.Euler(Math.PI,0,0),new THREE.Euler(-Math.PI/2,0,0),new THREE.Euler(Math.PI/2,0,0)][ax];
    const qEnd=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0), Math.random()*Math.PI*2).multiply(new THREE.Quaternion().setFromEuler(up));
    d.visible=true; d.position.copy(start); d.userData={a:start, b:end, t:0, d:1.15, spin:new THREE.Vector3(Math.random()*14+8, Math.random()*10+6, Math.random()*14+8), q:qEnd, cb, done:0}; this.focusI=this.o.cur; this.mode="dice"; },
  puff(P, col, n, sp, up){ if(!this.dot) this.dot=this.cv(64,64,(g,W,H)=>{ const r=g.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,'rgba(255,255,255,1)'); r.addColorStop(.45,'rgba(255,255,255,.85)'); r.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=r; g.fillRect(0,0,W,H); });
    for(let k=0;k<(n||8);k++){ const m=new THREE.Sprite(new THREE.SpriteMaterial({map:this.dot, color:new THREE.Color(col||0xffffff), transparent:true, opacity:.9, depthWrite:false})); const s=0.18+Math.random()*0.2; m.scale.set(s,s,1);
      m.position.set(P.x+(Math.random()-0.5)*0.4, (P.y||0)+0.45, P.z+(Math.random()-0.5)*0.4); const a=Math.random()*Math.PI*2, v=(sp||2)*(0.5+Math.random()*0.7); this.S.add(m);
      this.fx.push({m, v:new THREE.Vector3(Math.cos(a)*v, (up||1.5)*(0.6+Math.random()), Math.sin(a)*v), life:0.9+Math.random()*0.5, t:0, g:up?6:3}); } },
  party(pi){ const c=this.pc[pi]; for(let k=0;k<4;k++) setTimeout(()=>{ if(this.S) this.puff(c.g.position, Board.COL[k%4], 18, 3.5, 6); }, k*250); this.focusI=pi; this.mode="win"; },
  frame(now){ const dt=Math.min(0.05, this._last ? (now-this._last)/1000 : 0.016); this._last=now; const T=now/1000, o=this.o; if(!o) return;
    this.pc.forEach((c,i)=>{ const A=c.anim; let moving=false;
      if(A){ A.t+=dt/A.d; const k=Math.min(1,A.t), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; c.g.position.lerpVectors(A.a, A.b, A.k==="fly"?e:k); c.g.position.y=Math.sin(Math.PI*k)*A.h; moving=true;
        if(A.k==="fly" && Math.random()<0.6) this.puff(c.g.position, A.up?0x6dffb0:0xff6b6b, 1, 0.4, 0.3);
        if(k>=1){ c.anim=null; c.g.position.copy(A.b); this.puff(A.b, this.dark?0xbca98a:0xffffff, A.k==="fly"?14:6, A.k==="fly"?2.6:1.6); if(A.cb) A.cb(); } }
      else { const d=c.home.clone().sub(c.g.position); if(d.lengthSq()>0.0004){ c.g.position.addScaledVector(d, Math.min(1, dt*10)); } }
      if(moving){ c.ph+=dt*16; c.f=Math.floor(c.ph)%6; } else { c.f=0; if(i===o.cur && !o.fin) c.row=4; }
      this.frameOf(c); c.sp.scale.setScalar(1.9*(i===o.cur && !o.fin ? 1.08 : 0.95)); });
    const cur=this.pc[o.cur]; if(cur && !o.fin){ this.arrow.visible=this.ring.visible=true; this.arrow.material.color.set(o.P[o.cur].col); this.ring.material.color.set(o.P[o.cur].col);
      this.arrow.position.set(cur.g.position.x, cur.g.position.y+2.75+Math.sin(T*5)*0.12, cur.g.position.z); this.arrow.rotation.y=T*2; this.ring.position.set(cur.g.position.x, 0.37, cur.g.position.z); this.ring.scale.setScalar(1+0.12*Math.sin(T*6)); }
    else { this.arrow.visible=this.ring.visible=false; }
    /* ⭐ */
    if(this.starFly){ const F=this.starFly; F.t+=dt/1.6; const k=Math.min(1,F.t), e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2; this.starAt.lerpVectors(F.a, F.b, e); this.starAt.y=Math.sin(Math.PI*k)*6; if(Math.random()<0.7) this.puff(this.starAt.clone().add(new THREE.Vector3(0,1.6,0)), 0xffe066, 1, 0.5, 0.5); if(k>=1){ this.starFly=null; this.starAt.copy(F.b); this.puff(F.b, 0xffe066, 18, 2.6, 5); if(this.mode==="star") this.mode="follow"; } }
    else this.starAt.copy(this.TP[o.star]);
    this.starM.position.set(this.starAt.x, this.starAt.y+1.75+Math.sin(T*2.4)*0.15, this.starAt.z); this.starM.material.rotation=Math.sin(T*1.8)*0.18; this.starM.scale.setScalar(1.9+0.08*Math.sin(T*4)); this.starR.position.set(this.starAt.x, 0.38, this.starAt.z); this.starR.scale.setScalar(1+0.1*Math.sin(T*4)); this.starR.visible=!this.starFly;
    /* 🎲 */
    const d=this.die, U=d.userData; if(d.visible && U.a){ U.t+=dt/U.d; const k=Math.min(1,U.t); d.position.lerpVectors(U.a, U.b, 1-Math.pow(1-k,2)); d.position.y=U.b.y+Math.abs(Math.cos(k*Math.PI*2.5))*(1-k)*4;
      if(k<0.75){ d.rotation.x+=U.spin.x*dt*(1-k); d.rotation.y+=U.spin.y*dt*(1-k); d.rotation.z+=U.spin.z*dt*(1-k); } else d.quaternion.slerp(U.q, Math.min(1, dt*10));
      if(k>=1 && !U.done){ U.done=1; d.quaternion.copy(U.q); this.puff(d.position, 0xffffff, 10, 2); try{ SFX.tone(220,.12,"square",.05); }catch(e){} setTimeout(()=>{ if(U.cb) U.cb(); }, 750); } }   /* (v668) 나온 눈을 0.45 → 0.75초 보여 줌 */
    /* 가루 · 떠오르는 글자 */
    for(let k=this.fx.length-1;k>=0;k--){ const f=this.fx[k]; f.t+=dt; f.v.y-=f.g*dt; f.m.position.addScaledVector(f.v, dt); f.m.material.opacity=Math.max(0, 1-f.t/f.life); if(f.t>=f.life){ this.S.remove(f.m); f.m.material.dispose(); this.fx.splice(k,1); } }
    for(let k=this.fl.length-1;k>=0;k--){ const f=this.fl[k]; f.t+=dt; f.sp.position.y+=dt*1.2; f.sp.material.opacity=Math.min(1, 3-f.t*2); if(f.t>1.5){ this.S.remove(f.sp); f.sp.material.map.dispose(); f.sp.material.dispose(); this.fl.splice(k,1); } }
    /* 카메라 */
    const asp=this.C.aspect, far=asp<1 ? 1+(1-asp)*1.1 : 1, ds=Math.pow(this.BH/18, 0.75)*(asp<1 ? 1.14 : 1); let tg, off;
    if(this.mode==="intro"){ this.introT+=dt; const k=Math.min(1, this.introT/2.6), a=-0.6+k*1.2; tg=new THREE.Vector3(0,0,0); off=new THREE.Vector3(Math.sin(a)*10, 24*far*ds, Math.cos(a)*15*far*ds); if(k>=1) this.mode="follow"; }
    else if(this.mode==="over"){ tg=new THREE.Vector3(0,0,0.5*ds); off=new THREE.Vector3(0, 23*far*ds, 13*far*ds); }
    else if(this.mode==="star"){ tg=this.starAt.clone(); tg.y=0; off=new THREE.Vector3(0, 12*far, 11*far); }
    else { const f=this.pc[this.focusI]||cur; tg=f ? f.g.position.clone() : new THREE.Vector3(); tg.y=0; tg.x=Math.max(-this.BW/2+5, Math.min(this.BW/2-5, tg.x)); tg.z=Math.max(-this.BH/2+3.2, Math.min(this.BH/2-(asp<1 ? 3.2+(far-1)*5 : 3.2), tg.z)); const z=this.mode==="dice" ? 0.85 : this.mode==="win" ? 0.95 : 1; off=new THREE.Vector3(0, 8.6*z*far, 8.2*z*far); if(this.mode==="win") off.applyAxisAngle(new THREE.Vector3(0,1,0), T*0.4); }
    this.tgt.lerp(tg, Math.min(1, dt*(this.mode==="intro"?3:4))); this.cpos.lerp(tg.clone().add(off), Math.min(1, dt*3.2));
    this.C.position.copy(this.cpos); this.C.lookAt(this.tgt.x, this.tgt.y+0.6, this.tgt.z);
    const pb=this.padB||0; this.pbS=(this.pbS||0)+(pb-(this.pbS||0))*Math.min(1, dt*6); const w=this.host.clientWidth||1, h=this.host.clientHeight||1; if(Math.abs(this.pbS-(this._pbA||0))>0.002 || this._pbW!==w || this._pbH!==h){ this._pbA=this.pbS; this._pbW=w; this._pbH=h; this.C.setViewOffset(w, h, 0, h*this.pbS*0.5, w, h); this.C.updateProjectionMatrix(); }
    this.R.render(this.S, this.C); }
};

const FlagRun = {
  o:null, q:null, st:0, item:null, shield:0, ord:null, _raf:0, _busy:0, _sos:0, got:null, v:0, _t:0, ph:null, sc:0, _qn:0, _dbl:0,
  /* 속도 (칸/초): 쉬엄쉬엄 0.012 · 시작 0.03 · 최고 0.09 · 정답 = 점수 × 0.0009 · 오답 −0.022 · 가만히 있으면 초마다 −0.0012 */
  SP:{min:0.012, base:0.03, max:0.09, up:0.012, fast:0.018, down:0.022, decay:0.0012},
  IT:{boost:["🚀","부스터"], shield:["🛡","방패"], snail:["🐌","달팽이"], ice:["🧊","얼음"], dark:["🌑","어둠"], shuf:["🌀","섞기"], mirror:["🪞","거울"], wind:["💨","바람"]},
  KIND:{lsp:'🔊 듣고 올바른 철자', e2k:'뜻을 골라요', k2e:'영어로 골라요', spell:'올바른 철자를 골라요', gap:'빈칸에 들어갈 글자', ox:'맞으면 ⭕ 틀리면 ❌', pic:'그림에 맞는 영어', opic:'그림에 맞는 영어', mean:'뜻을 골라요', lsn:'듣고 뜻을 골라요', sent:'📝 빈칸에 들어갈 단어', sent2:'📝 두 빈칸에 똑같이 들어갈 단어', talk:'💬 빈칸에 들어갈 단어', def:'📖 설명에 맞는 단어', flash:'👀 잠깐 보이는 단어의 뜻'},
  GOLD:["sent","sent2","talk","def"],
  X(p){ return 6+Math.min(1, p/this.o.goal)*84; },
  T(k){ return this.o ? this.o.L.find(t=>t.k===k) : null; },
  us(){ return this.o.L.find(t=>t.k===this.o.mine) || this.o.L[0]; },
  /* 상대 = 나보다 앞선 반 중 가장 가까운 반 (없으면 바로 뒤 반) */
  foe(){ const u=this.us(), O=this.o.L.filter(t=>t!==u && t.k!=="_"); if(!O.length) return u; const ah=O.filter(t=>t.p>=u.p).sort((a,b)=>a.p-b.p); return ah[0] || O.sort((a,b)=>b.p-a.p)[0]; },
  open(o){ this.close(); this.o=o; this.st=0; this.item=null; this.shield=0; this._sos=0; this.got={}; this.v=this.SP.base; this._t=0; this.ph={}; this.sc=0; this._qn=0; this._dbl=0;
    o.L.forEach(T=>{ T.mates=T.mates||[]; T.kids=T.kids||[]; T.fx=0; T.slow=0; T.v=T.v||this.SP.base; this.got[T.k]={}; this.ph[T.k]=0; });
    o.boxes=o.boxes||[...new Set([0.25,0.5,0.75].map(x=>Math.max(1, Math.round(o.goal*x))))].filter(b=>b<o.goal); const E=x=>Raid.esc(x), tv=!!o.tv, tstep=Math.max(1, Math.ceil(o.goal/8));
    /* 레인 순서: 뒤(위) = 다른 반 · 앞(아래) = 우리 반 (TV 는 순서대로 같은 크기) */
    const order = tv ? o.L.slice() : o.L.filter(t=>t.k!==o.mine).concat([this.us()]);
    const d=document.createElement("div"); d.id="frun"; if(tv) d.className="tv";
    const front=order[order.length-1];
    const trk=T=>'<div class="frTrack '+(T===front?'front ':'')+(tv||T.k===o.mine?'me':'oth')+'" id="frT'+T.k+'" style="--tc:'+T.c+'"><i class="frStart"></i>'
      +Array.from({length:Math.ceil(o.goal/tstep)-1},(x,i)=>'<i class="frTick" style="left:'+this.X((i+1)*tstep)+'%">'+(T===front?'<b>'+((i+1)*tstep)+'</b>':'')+'</i>').join('')
      +o.boxes.map(b=>'<i class="frBox" data-b="'+b+'" style="left:'+this.X(b)+'%"><span>?</span></i>').join('')
      +'<span class="frLbl">'+E(T.n)+' <b id="frP'+T.k+'"></b><i class="frSv" id="frV'+T.k+'"></i></span>'
      +'<div class="frRun" id="frR'+T.k+'"><div class="frPack" id="frK'+T.k+'"></div><i class="frShd"></i><i class="frSpr" style="background-image:url(assets/chars/walk/walk-'+this.cid(T.ch)+'.webp)"></i><b class="frFlag"><span>'+E(T.e)+'</span></b></div></div>';
    d.innerHTML='<div class="frTop"><button class="arX'+(tv && o.onX ? ' frEnd' : '')+'" data-fr="x">'+(tv && o.onX ? '🏁 끝내기' : '✕')+'</button>'+(tv ? '<b class="frTvT">🚩 '+E(o.title||"반 깃발 레이스")+(o.room?' · 방 '+E(o.room):'')+'</b>' : '')+'<b class="frTime" id="frTime"></b>'
        +(tv ? '' : '<b class="frSc" id="frSc">⭐ 0</b><span class="frMe" style="--tc:'+this.us().c+'">나는 '+E(this.us().n)+'</span>')+'</div>'
      +'<div class="frMain"><div class="frStage" id="frStage"><div class="frMt"></div><div class="frStands"><i></i></div>'+order.map(trk).join('')
      +'<div class="frGoal" style="left:'+this.X(o.goal)+'%"><b>🏁</b></div>'
      +(tv ? '' : '<div class="frQ" id="frQ"></div>')+'<div class="frFeed" id="frFeed"></div><div class="frBan" id="frBan"></div><div class="frFx" id="frFx"></div></div>'
      +(tv ? '<aside class="frSide"><h4>🏁 순위</h4><div id="frRank"></div><h4>⭐ 점수왕</h4><div id="frMvp"></div><h4>📣 소식</h4><div id="frNews"></div></aside>' : '')+'</div>'
      +(tv ? '' : '<div class="frCards" id="frCards"></div><div class="frBot"><div class="frGW"><div class="frMeter" id="frMeter"><i></i><span></span></div><div class="frGauge" id="frGauge"></div></div><button class="frItem" id="frItem" data-fr="item"></button></div>');
    document.body.appendChild(d); document.body.classList.add("arOn");
    d.addEventListener("click", e=>{ const b=e.target.closest && e.target.closest("[data-fr]"); if(!b) return; if(b.dataset.fr==="x"){ if(o.onX) o.onX(); else this.close(); } else if(b.dataset.fr==="item") this.use(); else if(b.dataset.fr==="say" && this.q) try{ DexDet.say(this.q.w.en); }catch(e){} });
    if(!tv) $("frCards").addEventListener("pointerdown", e=>{ const c=e.target.closest && e.target.closest(".frCard"); if(!c) return; e.preventDefault(); this.tap(+c.dataset.k); });
    this._order=order; this.layout(); this._rs=()=>this.layout(); addEventListener("resize", this._rs);
    this.pos(true); if(!tv){ this.gauge(); this.next(); } else this.side(true);
    const loop=()=>{ if(!$("frun")) return; this.frame(performance.now()); this._raf=requestAnimationFrame(loop); }; this._raf=requestAnimationFrame(loop); },
  cid(c){ return CHARACTERS.some(x=>x.id===c) ? c : "hero"; },
  /* 레인 자리·크기 — 반이 몇 개든 경기장 안 · 주자 크기는 레인 높이에 맞춤 */
  layout(){ const o=this.o, st=$("frStage"); if(!o || !st) return; const H=st.clientHeight||400, ord=this._order, n=ord.length, tv=!!o.tv;
    ord.forEach((T,i)=>{ const el=$("frT"+T.k); if(!el) return; let b, h;
      if(tv){ const z0=4, z1=72, g=n>2?2:3; h=Math.min(24, (z1-z0-(n-1)*g)/n); b=z0+(n-1-i)*(h+g); }
      else { const z0=5, z1=55, g=2; h=Math.min(22, (z1-z0-(n-1)*g)/n); b=z0+(n-1-i)*(h+g); }   /* (사용자: 캐릭터 크기가 제각각) 레인 높이 모두 같게 — 우리 반은 맨 앞 + 빛나는 테두리 */
      el.style.bottom=b+"%"; el.style.height=h+"%";
      const s=Math.round(Math.max(30, Math.min(tv?150:110, H*h/100*(tv?1.35:1.45)))); el.style.setProperty("--s", s+"px"); T._s=s; });
    this.packs(true); },
  /* 아이 무리 — 깃발 주자 뒤에 작게 (최대 6명 + 「+N」) · 출발선 앞에서는 촘촘히 겹쳐서 경기장 밖으로 안 나감 */
  packs(fresh){ const o=this.o, st=$("frStage"); if(!st) return; const W=st.clientWidth||600;
    /* (v439) 사용자: "2대2인데 TV 에 3명씩 · 패드에서는 한 팀만 무리" — 깃발 든 큰 캐릭터 = 그 반 1등 아이 + 무리에 1등을 또 그려서 한 명이 더 보였고, 패드는 내 반만 무리를 그렸음
       → 무리 = 1등을 뺀 나머지 · 큰 캐릭터 그림 = 지금 1등 아이 · 패드도 모든 반 무리(3명까지) */
    o.L.forEach(T=>{ const P=$("frK"+T.k); if(!P) return; const all=(T.kids||[]).slice().sort((a,b)=>(b.sc|0)-(a.sc|0)), ks=all.slice(1), show=ks.slice(0, o.tv?6:3), more=ks.length-show.length, s=T._s||60, ks2=Math.round(s*0.86);
      if(all[0] && all[0].ch && T._lc!==all[0].ch){ const R=$("frR"+T.k), sp=R && R.querySelector(".frSpr"); if(sp){ T._lc=all[0].ch; sp.style.backgroundImage="url(assets/chars/walk/walk-"+this.cid(all[0].ch)+".webp)"; } }
      if(fresh || P.childElementCount!==show.length+(more>0?1:0)) P.innerHTML=show.map(k=>'<i class="frKid" style="background-image:url('+walkImg(this.cid(k.ch))+')"></i>').join('')+(more>0?'<b class="frMore">+'+more+'</b>':'');
      const x=Math.max(s*0.62+18, W*this.X(T.p)/100), room=Math.max(0, x-s*0.42-4), want=ks2*0.62, sp=show.length ? Math.min(want, room/show.length) : 0;
      [...P.children].forEach((c,i)=>{ if(c.classList.contains("frMore")){ c.style.left=Math.round(-s*0.42-sp)+"px"; c.style.bottom=Math.round(ks2*0.92)+"px"; return; }
        c.style.left=Math.round(-s*0.42-(i+1)*sp)+"px"; c.style.width=c.style.height=ks2+"px"; }); }); },
  close(){ cancelAnimationFrame(this._raf); clearInterval(this._sim); if(this._rs) removeEventListener("resize", this._rs); const d=$("frun"); if(d) d.remove(); document.body.classList.remove("arOn"); this.q=null; this.o=null; },   /* (v393) QA: o 가 남아 「한 판 더」·다시 들어오기에서 무대가 안 열렸다 */
  /* 반 속도 = 반 아이들 속도 평균 × 🚀(1.6) × 🐌(0.55) */
  teamV(T, now){ const o=this.o, a=(!o.tv && T.k===o.mine ? [this.v] : []).concat(T.mates); let v=a.length ? a.reduce((x,y)=>x+y,0)/a.length : (o.ext ? 0 : this.SP.base);   /* (v392) 교실: 아무도 안 푼 반은 서 있음 */
    if(T.fx>now) v*=1.6; if(T.slow>now) v*=0.55; return v; },
  frame(now){ const o=this.o, S=this.SP, dt=this._t ? Math.min(0.1, (now-this._t)/1000) : 0; this._t=now;
    if(o.fixed){ o.L.forEach(T=>{ if(T.tp!=null){ const d=T.tp-T.p; T.p+=d*Math.min(1, dt*3); } }); this.pos(); this.packs(); }   /* (v392) 워드 게이트 레이스 TV: 거리는 점수로 */
    else if(o.ext && o.tv){ o.L.forEach(T=>{ T.v=this.teamV(T, now); }); this.pos(); this.packs(); }   /* (v392) 교실 TV: 거리는 Battle.frSync 가 잼 (TV 화면이 뒤로 가도 레이스는 계속) */
    else if(!o.stop){ this.v=Math.max(S.min, this.v-S.decay*dt); o.L.forEach(T=>{ T.mates=T.mates.map(x=>Math.max(S.min, x-S.decay*dt)); T.v=this.teamV(T, now); T.p=Math.min(o.goal, T.p+T.v*dt*(o.k||1)); }); this.pos(); this.packs(); }
    o.L.forEach(T=>{ const r=$("frR"+T.k); if(!r) return; this.ph[T.k]+=dt*(5+T.v*160); const f=(Math.floor(this.ph[T.k])%6*20)+"%", s=r.querySelector(".frSpr"); if(s) s.style.backgroundPositionX=f;
      r.querySelectorAll(".frKid").forEach((c,i)=>{ c.style.backgroundPositionX=((Math.floor(this.ph[T.k])+i*2)%6*20)+"%"; });
      const lv=Math.min(5, Math.max(1, Math.round(T.v/S.max*5))); r.classList.toggle("fast", T.v>=0.055); r.classList.toggle("slow", T.v<=0.018); r.classList.toggle("rocket", T.fx>now); r.classList.toggle("snail", T.slow>now);
      const sv=$("frV"+T.k); if(sv) sv.textContent="⚡".repeat(lv); });
    const M=$("frMeter"); if(M){ const pc=Math.round((this.v-S.min)/(S.max-S.min)*100); M.firstChild.style.width=pc+"%"; M.className="frMeter"+(pc>=70?" hot":pc<=15?" low":""); M.lastChild.textContent=pc>=70?"🔥 내 속도 최고!":pc<=15?"🐢 느려지는 중… 문제를 풀어요!":"🏃 내 속도"; }
    if(!o.fixed && this.dbl() && !this._dbl){ this._dbl=1; this.ban("🔥 2배 타임! 마지막 30초", "good"); }
    const t=$("frTime"); if(t && o.end){ const l=Math.max(0, o.end-Date.now()); t.textContent="⏱ "+Raid.mmss(l); t.classList.toggle("hurry", l<=15000); }
    if(o.tv){ if(!this._sd || now-this._sd>500){ this._sd=now; this.side(); } return; }
    /* 🆘 역전 찬스 — 1등 반보다 2칸 넘게 뒤지면 20초에 한 번 */
    const top=Math.max(...o.L.map(T=>T.p)); if(!this.item && top-this.us().p>=2 && now>this._sos){ this._sos=now+20000; this.ban("🆘 역전 찬스! 🎁 아이템", "good"); this.roll(Math.random()<0.6 ? "boost" : null); } },
  /* TV 옆 판 — 반 순위 · 점수왕 · 소식 */
  side(){ const o=this.o, R=$("frRank"), M=$("frMvp"); if(!R) return; const E=x=>Raid.esc(x), S=this.SP;
    R.innerHTML=o.L.slice().sort((a,b)=>b.p-a.p).map((T,i)=>'<div class="frRk" style="--tc:'+T.c+'"><b>'+(["🥇","🥈","🥉"][i]||(i+1))+'</b><span>'+E(T.n)+'<small>'+((T.kids||[]).length ? (T.kids||[]).length+'명 · ' : '')+"⚡".repeat(Math.min(5, Math.max(1, Math.round(T.v/S.max*5))))+'</small></span><i style="--w:'+Math.round(T.p/o.goal*100)+'%"></i><em>'+(o.fixed ? (T.sc|0).toLocaleString()+'점' : (Math.floor(T.p*10)/10)+'칸')+'</em></div>').join('');
    const all=(o.mvp ? o.mvp() : [].concat(...o.L.map(T=>(T.kids||[]).map(k=>({n:k.n, sc:k.sc|0, e:T.e}))))).sort((a,b)=>b.sc-a.sc).slice(0, o.mvp ? 8 : 5);
    if(M) M.innerHTML=all.map((k,i)=>'<div class="frMv"><b>'+(i+1)+'</b><span>'+E(k.e+" "+k.n)+'</span><em>'+k.sc+'</em></div>').join(''); },
  /* 깃발 자리 + ❓ 상자 */
  pos(first){ const o=this.o, u=this.us(); o.L.forEach(T=>{ const r=$("frR"+T.k), p=$("frP"+T.k); if(r) r.style.left="max("+Math.round((T._s||60)*0.62+18)+"px, "+this.X(T.p).toFixed(2)+"%)";   /* 출발선에서도 그림이 왼쪽 끝 밖으로 안 나감 */ if(p) p.textContent= o.fixed ? (T.sc|0).toLocaleString()+"점" : (Math.floor(T.p*10)/10)+" / "+o.goal+"칸";
      o.boxes.forEach(b=>{ if(T.p<b || this.got[T.k][b]) return; this.got[T.k][b]=1; const bx=document.querySelector('#frT'+T.k+' .frBox[data-b="'+b+'"]'); if(bx) bx.classList.add("open"); if(first) return;
        if(!o.tv && T===u){ this.ban("❓ 상자! "+u.n+" 모두 🎁", "good"); if(!this.item) setTimeout(()=>this.roll(), 500); }
        else this.ban("❓ "+T.n+"이 상자를 열었어요!", ""); }); }); },
  /* 문제 = 전광판 */
  next(){ const q=this.q=this.o.q(), E=x=>Raid.esc(x), Q=$("frQ"); if(!Q) return; q.ice=-1; q.ih=0; q.dark=-1; q.t0=performance.now();
    q.gold = this.GOLD.indexOf(q.t)>=0 || Math.random()<0.1; this._qn++;
    if(!q.gold && this._qn>=4 && Math.random()<0.18){ q.zap=1; this._qn=0; }
    const pic = q.opic && q.w.emoji ? '<span class="pc">'+emoHtml(q.w.emoji)+'</span>' : '';
    const pr = (q.t==="pic" || q.t==="opic") && q.w.emoji ? '<div class="pic">'+emoHtml(q.w.emoji)+'</div>'
      : q.t==="k2e"||q.t==="spell" ? '<div class="big">'+E(q.w.ko)+'</div>'
      : q.t==="gap" ? '<div class="sm">'+E(q.w.ko)+'</div><div class="en">'+E(q.gap).replace("_",'<u>?</u>')+'</div>'
      : q.t==="ox" ? '<div class="en">'+E(q.w.en)+'</div><div class="big">= '+E(q.ko)+' ?</div>'
      : q.t==="sent" && q.st ? '<div class="sent">'+pic+E(q.st.pre)+'<u>?</u>'+E(q.st.post)+'</div>'+(q.st.ko ? '<div class="ko">'+E(q.st.ko)+'</div>' : '')
      : q.t==="sent2" && q.sts ? q.sts.map(x=>'<div class="sent s2">'+E(x.pre)+'<u>?</u>'+E(x.post)+'</div>').join('')
      : q.t==="talk" && q.tk ? (q.tk.sit ? '<div class="sit">📍 '+E(q.tk.sit)+'</div>' : '')+'<div class="talk">'+[0,1].map(k=>'<p class="'+"ab"[k]+'"><b>'+"AB"[k]+'</b><span>'+(k===q.tk.k ? E(q.tk.pre)+'<u>?</u>'+E(q.tk.post) : E(q.tk.lines[k]))+'</span></p>').join('')+'</div>'
      : q.t==="def" ? '<div class="sent">'+E(q.d)+'</div>'
      : q.t==="lsn"||q.t==="lsp" ? '<button class="frSay" data-fr="say">🔊 다시 듣기</button>'
      : q.t==="flash" ? '<div class="en frFlash">'+E(dispEn(q.w.en))+'</div>'
      : '<div class="en">'+E(dispEn(q.w.en))+'</div>';
    if(q.t==="lsn"||q.t==="lsp") try{ DexDet.say(q.w.en); }catch(e){}
    Q.className="frQ"+(q.gold?" gold":"")+(q.zap?" zap":"")+(["sent","sent2","talk","def"].indexOf(q.t)>=0?" long":"");
    Q.innerHTML='<small class="k">'+(q.gold ? '<i class="gd">⭐ 황금 문제 · 맞히면 🎁</i> ' : q.zap ? '<i class="zp">⚡ 번개 문제 · 점수·가속 3배</i> ' : this.dbl() ? '<i class="db">🔥 2배 타임</i> ' : '')+(this.KIND[q.t]||'골라요')+(this.st>=1 ? ' <em>🔥'+this.st+'</em>' : '')+'</small>'+pr; void Q.offsetWidth; Q.classList.add("pop");
    this.ord=q.opts.map((x,i)=>i); this.cards(true); },
  lab(k){ const q=this.q; return q.lab ? q.lab[k] : (q.t==="e2k" || q.t==="lsn" || q.t==="flash") ? q.opts[k].ko : dispEn(q.opts[k].en); },
  right(k){ const q=this.q; return q.ans!=null ? k===q.ans : q.opts[k].en===q.w.en; },
  cards(fresh){ const q=this.q, C=$("frCards"); if(!q || !C) return; const n=q.opts.length;
    C.className="frCards n"+n+(C.classList.contains("mirror")?" mirror":"")+(C.classList.contains("wind")?" wind":""); C.style.setProperty("--n", n===4?2:n);
    if(fresh) C.innerHTML=this.ord.map(k=>'<button class="frCard'+(q.t==="ox"?' ox':'')+'" data-k="'+k+'"><span>'+Raid.esc(this.lab(k))+'</span></button>').join('');
    [...C.children].forEach(c=>{ const k=+c.dataset.k; c.classList.toggle("ice", q.ice===k); c.dataset.ih = q.ice===k ? q.ih : ""; c.classList.toggle("dark", q.dark===k); }); },
  tap(k){ const q=this.q, now=performance.now(); if(!q || q.done || now<this._busy) return; const c=document.querySelector('#frCards [data-k="'+k+'"]'), u=this.us();
    if(q.ice===k){ q.ih--; if(c){ c.classList.remove("nope"); void c.offsetWidth; c.classList.add("nope"); } try{ SFX.tone(900,.05,"square",.03,1200); }catch(e){}
      if(q.ih<=0){ q.ice=-1; this.pop(c, "🧊 쨍!"); } this.cards(); this._busy=now+150; return; }
    if(q.dark===k){ q.dark=-1; this.cards(); this._busy=now+250; return; }
    q.done=1; const ok=this.right(k), o=this.o;
    if(ok){ this.st++; c.classList.add("ok"); const fast=now-(q.t0||now)<3000, S=this.SP;
      let g=10+Math.min(10, (this.st-1)*2); if(q.zap) g*=3; else if(this.dbl()) g*=2; if(fast) g+=3; this.add(g);
      this.v=Math.min(S.max, this.v+g*0.0009); if(q.zap) u.fx=Math.max(u.fx, performance.now()+2500); this.dash(u.k, !!q.zap);
      this.big(c, "+"+g+(q.zap?" ⚡3배":this.dbl()?" 🔥2배":"")+(this.st>=2?" · 🔥"+this.st+"연속":""), q.zap?"zap":""); this.feed(u.k, o.me||"나", g, this.st); try{ SFX.tone(880,.1,"triangle",.06,1320); }catch(e){} if(o.answer) o.answer(true, g, q);
      if(!this.item && (q.gold || this.st>=3)){ if(q.gold) this.ban("⭐ 황금 문제 성공! 🎁", "good"); else this.st=0; this.roll(); } }
    else { if(o.answer) o.answer(false, 0, q); this.st=0; this.v=Math.max(this.SP.min, this.v-this.SP.down); this.hit(u.k); this.pop($("frR"+u.k), "💦 휘청…"); c.classList.add("bad"); const a=document.querySelector('#frCards [data-k="'+this.ord.find(x=>this.right(x))+'"]'); if(a) a.classList.add("ans"); try{ SFX.tone(200,.15,"square",.04); }catch(e){} }
    this.gauge(); setTimeout(()=>{ if(this.q===q && $("frun")) this.next(); }, ok ? 650 : 1400); },
  dbl(){ const o=this.o; return !!(o && o.end && o.end-Date.now()<=30000 && o.end>Date.now()); },
  /* ⭐ 내 점수 — 올라가는 숫자 */
  add(g){ const from=this.sc, to=this.sc+=g, el=$("frSc"); if(!el) return; const t0=performance.now();
    const step=()=>{ const k=Math.min(1, (performance.now()-t0)/500); el.textContent="⭐ "+Math.round(from+(to-from)*k).toLocaleString(); if(k<1) requestAnimationFrame(step); }; step();
    el.classList.remove("up"); void el.offsetWidth; el.classList.add("up"); },
  /* 큰 점수 글자 (무대 가운데 — 카드·화면 끝에 안 잘리게) */
  big(el, t, cls){ const F=$("frun"); if(!F) return; const st=$("frStage").getBoundingClientRect(), s=document.createElement("b"); s.className="frBig "+(cls||""); s.textContent=t; s.style.left=(st.left+st.width/2)+"px"; s.style.top=(st.top+st.height*0.62)+"px"; F.appendChild(s); setTimeout(()=>s.remove(), 1300); },
  /* 반 소식 — 아이: 무대 왼쪽 3줄 · TV: 옆 판 6줄 */
  feed(k, who, g, sk){ if(!this.o) return; const tv=this.o.tv, F=$(tv?"frNews":"frFeed"); if(!F) return; const T=this.T(k); if(!T) return; const d=document.createElement("div"); d.className="frFd"; d.style.setProperty("--tc", T.c);
    d.textContent=T.e+" "+who+" +"+g+(sk>=2?" 🔥"+sk:""); F.prepend(d); while(F.children.length>(tv?6:3)) F.lastChild.remove(); },
  gauge(){ const G=$("frGauge"), B=$("frItem"); if(!G || !B) return; const it=this.item && this.item!=="?" && this.IT[this.item];
    G.innerHTML='<div class="frPp">'+[0,1,2].map(i=>'<i class="'+(i<this.st?'on':'')+'">'+(i<this.st?'🔥':'')+'</i>').join('')+'</div>'
      +(it ? '<small class="go">👉 아이템을 눌러 써요!</small>' : '<small>🎁 얻는 법: <b>🔥3연속</b> <b>⭐황금 문제</b> <b>❓상자 칸</b> <b>🆘역전</b></small>');
    if(this.item==="?") return; B.className="frItem"+(it?" ready":" empty"); B.innerHTML=(it ? it[0] : '<img src="assets/ui/ic-gift.webp" alt="">')+'<em>'+(it ? it[1] : '아이템')+'</em>'; },
  /* 🎁 룰렛 — 뒤처진 반은 🚀·🐌가 더 잘 나옴 */
  roll(fix){ const B=$("frItem"), ks=Object.keys(this.IT), o=this.o, u=this.us(), behind=o.L.some(T=>T!==u && T.p>u.p); let n=0; if(!B || this.item) return;
    const solo=!o.L.some(T=>T!==u && T.k!=="_"), pool = solo ? ["boost","shield","boost"] : behind ? ["boost","boost","snail","ice","dark","shuf","mirror","wind","shield"] : ["ice","dark","shuf","mirror","wind","snail","shield","boost"];   /* (v393) QA: 상대 반이 없으면 던질 곳이 없음 */
    const k=fix || pool[Math.floor(Math.random()*pool.length)]; this.item="?";
    const spin=()=>{ if(!B.isConnected) return; const r=ks[n%ks.length]; B.className="frItem roll"; B.innerHTML=this.IT[r][0]+'<em>🎁 …</em>'; try{ SFX.tone(500+(n%4)*120,.04,"square",.02); }catch(e){}
      if(++n<12) setTimeout(spin, 60+n*12); else { this.item=k; this.gauge(); try{ SFX.tone(1046,.15,"triangle",.06,1568); }catch(e){} } }; spin(); },
  /* 던지기 = 나보다 앞선 가장 가까운 반 (반이 셋 이상이어도 한 반만) */
  use(){ const k=this.item, o=this.o, u=this.us(); if(!k || k==="?") return; this.item=null; this.gauge(); const it=this.IT[k];
    if(k==="boost"){ u.fx=performance.now()+4000; this.dash(u.k, true); this.ban("🚀 부스터! 4초 동안 우리 반 쌩쌩", "good"); if(o.send) o.send("boost", u.k); return; }
    if(k==="shield"){ this.shield=1; $("frR"+u.k).classList.add("shield"); this.ban("🛡 방패! 날아오는 걸 한 번 막아요", "good"); return; }
    const F=this.foe(); if(!F || F===u || F.k==="_"){ this.item="boost"; return this.use(); }   /* (v393) 던질 반이 없으면 부스터로 */
    if(o.send) o.send(k, F.k);   /* (v392) 교실: 바로 보냄 (날아가는 그림을 기다리지 않음) */
    this.shot(it[0], u.k, F.k, ()=>{ this.hit(F.k); if(k==="snail") F.slow=performance.now()+4000; this.ban(it[0]+" "+it[1]+" → "+F.n+"!", "good"); }); },
  /* 다른 반 아이가 던진 것 (실제: FB /battle/<방>/fx) — TV 에서는 날아가는 것만 */
  incoming(k, who, from, to){ const it=this.IT[k], o=this.o, u=this.us(); from=from||this.foe().k; to=to||u.k;
    this.shot(it[0], from, to, ()=>{ const T=this.T(to);
      if(o.tv){ this.hit(to); if(k==="snail") T.slow=performance.now()+4000; this.feedTxt(it[0]+" "+who+" → "+T.n); return; }
      if(this.shield){ this.shield=0; $("frR"+u.k).classList.remove("shield"); this.ban("🛡 막았다! ("+who+"의 "+it[1]+")", "good"); try{ SFX.tone(1200,.08,"triangle",.05,1800); }catch(e){} return; }
      this.hit(u.k); this.ban(who+"의 "+it[0]+" "+it[1]+" 공격!", "bad"); if(k==="snail") u.slow=performance.now()+4000; else this.apply(k); }); },
  /* (v392) 교실: 다른 기기에서 쓴 아이템 (/battle/<방>/fx) — mine = 내가 쓴 것 (이미 보였음) */
  recv(e, mine){ const o=this.o; if(!o || !e) return; if(!o.L.some(t=>t.k===e.t)) return; const T=this.T(e.t), F=this.T(e.f), pn=performance.now(), who=(F ? F.e+" " : "")+(e.n||"친구"); if(!T) return;
    if(e.k==="boost"){ T.fx=pn+4000; if(!mine){ this.dash(e.t, true); if(o.tv) this.feedTxt("🚀 "+who+" 부스터!"); else if(e.t===o.mine) this.ban("🚀 "+(e.n||"친구")+"의 부스터! 우리 반 쌩쌩", "good"); } return; }
    if(mine) return;
    if(o.tv || e.t===o.mine) return this.incoming(e.k, who, e.f, e.t);
    this.shot((this.IT[e.k]||["❓"])[0], e.f, e.t, ()=>{ this.hit(e.t); if(e.k==="snail") T.slow=performance.now()+4000; }); },
  feedTxt(t){ const F=$(this.o.tv?"frNews":"frFeed"); if(!F) return; const d=document.createElement("div"); d.className="frFd it"; d.textContent=t; F.prepend(d); while(F.children.length>(this.o.tv?6:3)) F.lastChild.remove(); },
  apply(k){ const q=this.q, C=$("frCards"); if(!q || q.done || !C) return; const ans=this.ord.find(x=>this.right(x)), wrong=this.ord.filter(x=>x!==ans), pick=a=>a[Math.floor(Math.random()*a.length)];
    if(k==="ice"){ q.ice=Math.random()<0.6 ? ans : pick(wrong); q.ih=2; }
    else if(k==="dark"){ q.dark=Math.random()<0.6 ? ans : pick(wrong); }
    else if(k==="shuf"){ this.ord=shuffle(this.ord); this.cards(true); [...C.children].forEach(c=>c.classList.add("shuf")); }
    else if(k==="mirror"){ C.classList.add("mirror"); setTimeout(()=>C.classList.remove("mirror"), 3500); }
    else if(k==="wind"){ C.classList.add("wind"); setTimeout(()=>C.classList.remove("wind"), 3800); }
    this.cards(); },
  /* 연출 */
  dash(k, big){ const r=$("frR"+k); if(!r) return; r.classList.remove("dash","boost"); void r.offsetWidth; r.classList.add(big?"boost":"dash"); },
  hit(k){ const r=$("frR"+k); if(!r) return; r.classList.remove("hit"); void r.offsetWidth; r.classList.add("hit"); },
  ban(t, cls){ const b=$("frBan"); if(!b) return; b.textContent=t; b.className="frBan"; void b.offsetWidth; b.className="frBan on "+(cls||""); },
  rel(el){ const s=$("frStage").getBoundingClientRect(), r=el.getBoundingClientRect(); return {x:r.left+r.width/2-s.left, y:r.top+r.height/2-s.top}; },
  pop(el, t){ const F=$("frFx"); if(!F || !el) return; const p=this.rel(el), s=document.createElement("b"); s.className="frPop"; s.textContent=t; s.style.left=p.x+"px"; s.style.top=(p.y-40)+"px"; F.appendChild(s); setTimeout(()=>s.remove(), 1100); },
  shot(emo, from, to, done){ const F=$("frFx"), a=$("frR"+from), b=$("frR"+to); if(!F || !a || !b || a===b){ if(done) done(); return; }
    const p=this.rel(a.querySelector(".frSpr")), q=this.rel(b.querySelector(".frSpr")), s=document.createElement("span"); s.className="frShot"; s.textContent=emo; F.appendChild(s);
    const mid={x:(p.x+q.x)/2, y:Math.min(p.y,q.y)-90};
    const an=s.animate([{transform:'translate('+p.x+'px,'+p.y+'px) translate(-50%,-50%) scale(.6) rotate(0)'},{transform:'translate('+mid.x+'px,'+mid.y+'px) translate(-50%,-50%) scale(1.3) rotate(200deg)'},{transform:'translate('+q.x+'px,'+q.y+'px) translate(-50%,-50%) scale(1) rotate(400deg)'}], {duration:this.FLY||750, easing:"ease-in-out", fill:"forwards"});
    let fin=0; const end=()=>{ if(fin) return; fin=1; s.remove(); if(!this.o) return; const x=document.createElement("i"); x.className="frBoom"; x.style.left=q.x+"px"; x.style.top=q.y+"px"; F.appendChild(x); setTimeout(()=>x.remove(), 500); if(done) done(); };
    an.onfinish=end; setTimeout(end, (this.FLY||750)+80); },   /* (v392) 화면이 뒤에 있어 그림이 멈춰도 효과는 꼭 */
  /* 반 친구들 · 다른 반이 맞힐 때 (실제: FB 점수) */
  mate(k, who, ok){ const o=this.o, T=this.T(k), S=this.SP, i=Math.floor(Math.random()*Math.max(1,T.mates.length)); if(ok===undefined) ok=Math.random()<0.75;
    if(T.mates.length) T.mates[i]=ok ? Math.min(S.max, T.mates[i]+S.up) : Math.max(S.min, T.mates[i]-S.down);
    if(ok){ this.dash(k); const sk=1+Math.floor(Math.random()*5), g=10+Math.min(10,(sk-1)*2)+(Math.random()<0.5?3:0), kid=T.kids[i]; if(kid){ kid.sc=(kid.sc|0)+g; who=kid.n; } this.feed(k, who, g, sk); } },
  sim(){ clearInterval(this._sim); const M=["서연","지호","하린","도윤","유나"], o=this.o; this._sim=setInterval(()=>{ if(!$("frun")) return clearInterval(this._sim);
      const T=o.L[Math.floor(Math.random()*o.L.length)]; this.mate(T.k, M[Math.floor(Math.random()*M.length)]);
      if(o.tv && Math.random()<0.08 && o.L.length>1){ const A=o.L[Math.floor(Math.random()*o.L.length)], B=o.L.filter(x=>x!==A)[0], ks=["ice","snail","dark","wind"]; this.incoming(ks[Math.floor(Math.random()*ks.length)], A.e+" "+(A.kids[0]||{n:"친구"}).n, A.k, B.k); } }, o.tv ? 350 : 900); },
  /* 시험·미리 보기 — FlagRun.demo(sim, {teams:2~4, kids:반마다 몇 명, tv:true}) */
  demo(sim, opt){ opt=opt||{}; Battle._ws=null; Battle._eq=null; Battle.h={get:()=>({cfg:{set:'elem', from:0, to:3, qt:opt.qt||['pic','spell','gap','ox','mean']}, st:{}})};
    const TM=[["🦁 사자반","🦁","#ff8a3d"],["🐬 돌고래반","🐬","#3da5ff"],["🐰 토끼반","🐰","#ff6fae"],["🐻 곰돌이반","🐻","#3fbf6a"]], CH=["hero","knight","wolf","cat","mage","archer","explorer","scholar","ghost"], NM="민준 서연 지호 하린 도윤 유나 시우 하윤 지우 수아 예준 서준 은우 지아 건우 소율 우진 채원 현우 다은".split(" ");
    const nt=opt.teams||2, nk=opt.kids||4; let c=0;
    const L=TM.slice(0,nt).map((t,i)=>({k:"t"+i, n:t[0], e:t[1], c:t[2], ch:CH[(i*3+(i?1:5))%CH.length], p:opt.p!=null ? opt.p+(i*0.3) : 3.1+i*0.5,
      kids:Array.from({length:nk},(x,j)=>({n:NM[(c++)%NM.length]+(c>NM.length?Math.floor(c/NM.length):""), ch:CH[(i+j)%CH.length], sc:Math.floor(Math.random()*120)})), mates:Array.from({length:Math.max(1,nk-(opt.tv?0:1))},()=>0.03+Math.random()*0.02)}));
    if(!opt.tv) L[0].ch=G.char||"hero";
    this.open({goal:8, me:"민준", mine:"t0", tv:!!opt.tv, room:opt.tv?"5738":"", end:Date.now()+(opt.left||116000), L, q:()=>Battle.mkQ()}); if(sim) this.sim(); }
};
var RunRace = {
  PUSH:1500, _at:0, _ls:-1, _rk:0, _el:null, _v:null, _p:null,
  start(){ if(!HYMOD.done.run) return this._w || (this._w = HYMOD.need("run").then(()=>{ this._w=null; this.start(); }, ()=>{ this._w=null; try{ Battle._raced=1; Battle.screen(); }catch(e){} }));   /* (v753) 0-2g: 달리기(js/run.js)를 먼저 받음 → 아래 startGame 이 바로 판을 엶 · (검토) 못 받아 카드를 닫으면 아래 startGame 실패 때처럼 _raced=1(배틀 화면 · 「다시 달리기」) — 안 그러면 배틀 화면이 돌 때마다 다시 받기 → 카드가 계속 뜸 */
    const B=Battle, c=B.cfg(); if(G.race || G.running) return;
    G.set = WORD_SETS[c.rset] ? c.rset : "elem"; G.diff = DIFF[c.diff] ? c.diff : "normal"; G.rule="normal"; G.lesson=0; G.tag=null; G.book=null; G._nextWords=null; G._nextPractice=false;
    if(c.rng==="stg"){ B._ws=null; const ws=B.words().map(w=>w.en); if(ws.length) G._nextWords=ws; }   /* (v409) 고른 Stage 단어로만 달림 */
    G.race={room:B.room, rnd:B.st().rnd|0, base:B.sc|0}; this._at=0; this._ls=-1; this._rk=0; this._v=null;
    try{ $("scRaid").classList.remove("on"); }catch(e){}
    try{ startGame(); }catch(e){ console.error(e); G.race=null; B._raced=1; B.screen(); return; }
    this.badge(); },
  score(){ return (G.race ? G.race.base : 0) + (G.score|0); },   /* (v409) 다시 달리면 점수가 이어서 쌓임 (처음엔 base 0) */
  push(force){ if(!G.race) return; const B=Battle, sc=this.score(), now=Date.now();
    B.sc=sc; B.ok=G.right|0; B.ng=G.wrong|0;
    if(!force && (sc===this._ls || now-this._at<this.PUSH)) return; this._ls=sc; this._at=now;
    try{ FB.update("/battle/"+B.room+"/p/"+B.me, {sc, ok:B.ok, ng:B.ng, at:B.now()}); }catch(e){} },
  rank(){ const B=Battle, P=Object.assign({}, B.T().p||{}); P[B.me]=Object.assign({n:(B.pick||{}).n}, P[B.me]||{}, {sc:this.score()}); const R=B.rankOf(P); return {i:R.indexOf(B.me)+1, n:R.length, P}; },
  badge(){ if(!G.race) return; let el=this._el; const B=Battle;
    if(!el || !el.isConnected){ el=this._el=document.createElement("div"); el.id="rrBadge"; el.innerHTML='<div class="rrRk"></div>'; document.body.appendChild(el); this._v=null; }
    /* (v389) 머리 위는 순위만 작게 (멀리서 오는 문 글자를 가리지 않게) · 남은 시간·우리 팀은 아래 줄(#rrInfo) */
    let inf=this._inf; if(!inf || !inf.isConnected){ inf=this._inf=document.createElement("div"); inf.id="rrInfo"; inf.innerHTML='<i class="rrTi"></i><span class="rrTmS"></span>'; document.body.appendChild(inf); }
    el.style.display = inf.style.display = G.paused ? "none" : "";
    const r=this.rank(); let tm="";
    if(B.auto()){ const m=(r.P[B.me]||{}).tm, a=B.runTeams(r.P); if(a[m]){ const o=m==="r"?"b":"r", d=a[m].a-a[o].a; tm='<small class="rrTm '+m+'">'+B.AUTO_T[m].e+' '+(d>0?'우리 팀 앞서는 중':d<0?'우리 팀 따라가는 중':'팀 동점')+'</small>'; } }
    const k=r.i+"/"+r.n+tm;
    if(k!==this._v){ const up=this._rk && r.i<this._rk, dn=this._rk && r.i>this._rk; this._v=k; this._rk=r.i;
      const rk=el.querySelector(".rrRk"); rk.innerHTML='<b>'+(r.i>=1 && r.i<=3 ? ["🥇","🥈","🥉"][r.i-1]+' ' : '')+r.i+'등</b><span>/'+r.n+'</span>'; const ts=inf.querySelector(".rrTmS"); if(ts) ts.innerHTML=tm;
      if(up || dn){ el.classList.remove("up","dn"); void el.offsetWidth; el.classList.add(up?"up":"dn"); } }
    const ti=inf.querySelector(".rrTi"), l=B.left(), nl=B.noLimit(); if(ti) ti.textContent = nl ? '🏁 선생님이 끝낼 때까지' : '🏁 '+Raid.mmss(l); inf.classList.toggle("hurry", !nl && l<=15000); },
  frame(){ if(!G.race) return;
    if(this.overNow()){ this.over(); return; }
    const el=this._el; if(!el || typeof player==="undefined" || !player || !camera) return;
    try{ const v=this._p||(this._p=new THREE.Vector3()); v.set(player.position.x, player.position.y+2.1, player.position.z); v.project(camera);
      if(!isFinite(v.x) || !isFinite(v.y)) return;
      el.style.transform='translate('+Math.round((v.x+1)/2*innerWidth)+'px,'+Math.round((1-v.y)/2*innerHeight)+'px) translate(-50%,-100%)'; }catch(e){} },
  overNow(){ const B=Battle, st=B.st(); return !!G.race && (B.role!=="kid" || st.s==="end" || B.left()<=0 || (st.rnd|0)!==G.race.rnd); },
  over(){ if(!G.race || G._overDone || G.overFade || !G.running) return; G.lastCause="race";
    if(G.paused){ G.paused=false; try{ $("scPause").classList.remove("on"); }catch(e){} } G.skipOutro=false; gameOver(); },
  /* gameOver 끝 (결과 화면 대신) — 마지막 점수를 쓰고 배틀 화면으로 */
  done(){ const B=Battle; this.push(true); B._raced=1; G.race=null; this.hide();
    if(B.role==="kid" && B.room){ try{ FB.update("/battle/"+B.room+"/p/"+B.me, {dn:1}); }catch(e){} B.screen(); B.draw(); } else { try{ $("scOver").classList.add("on"); }catch(e){} } },
  abort(){ if(!G.race) return; G.race=null; this.hide(); },
  hide(){ if(this._el){ this._el.remove(); this._el=null; } if(this._inf){ this._inf.remove(); this._inf=null; } this._v=null; this._rk=0; }
};
/* (v738) 🔐 방탈출 · 🏚 저택 탈출 코드 뺌 — 사용자: 「저택 탈출은 폐기하기로 했잖아 · 방탈출 없애고」 (v664 에 수업 탭에서 내린 뒤 안 씀 · 옛 코드는 git v737 에) */
/* (v738) ⏱ 성능: 걷기 그림(chars/walk) 한 장 = 1392×1856 → 풀면 10MB · 교실 배틀 TV 에 9명이면 걷기 그림만 93MB (perf738)
   → 작게(36~72px) 그리는 곳은 절반 사본 s/ (696×928 · 풀면 2.6MB) · 크게(달리기 줄 · 시상대 big · 3D 판) 그리는 곳만 원본 */
function walkImg(id, big){ return "assets/chars/walk/"+(big ? "" : "s/")+"walk-"+id+".webp"; }
var Battle = { CHEST:(navigator.webdriver && !window.HY_CHEST) ? 0 : 1/7,
  role:null, room:null, me:null, pick:null, h:null, t:null, q:null, qAt:0, lockTo:0, streak:0, sc:0, ok:0, ng:0, ended:false, FAST:700,
  T(){ let t=(this.h && this.h.get())||this._last||{}; if(this._poll && (this._pollAt||0) > (this._evAt||0)){ const lt=t; t=Object.assign({}, this._poll); if(lt.st && this.role==="host" && (lt.st.s!==(t.st||{}).s)) t.st=lt.st; }   // (v359) 직접 읽은 것이 더 새것이면 그것 (선생님 기기가 방금 쓴 st 는 이 기기 것 우선)
    return this._finP ? Object.assign({}, t, {p:this._finP}) : t; }, st(){ return this.T().st||{}; }, cfg(){ return this.T().cfg||{}; },   /* (v351) _finP = 끝난 뒤 서버에서 새로 읽은 점수 (실시간 연결이 멈춘 패드도 같은 순위) */   // (v322) _last = 마지막으로 받은 방 (선생님이 끝난 방을 지워도 아이 화면 그대로)
  listen(room){ this._last=null; this._poll=null; this._evAt=Date.now(); return FB.listen("/battle/"+room, t=>{ if(t && typeof t==="object"){ this._last=t; this._evAt=Date.now(); } this.draw(); }); },
  /* (v359) 실시간 소식이 끊긴 것 같으면(진행 중 6초 · 기다리는 중 12초 소식 없음) 3초마다 서버에서 방을 직접 읽어 씀 — 연결이 돌아오면 다시 실시간 */
  poll(now){ if(!this.room || this._pollBusy) return; const st=((this.h && this.h.get())||this._last||{}).st||{}, quiet = st.s==="run" || st.s==="count" ? 6000 : 12000;
    if(now-(this._evAt||0) < quiet || now-(this._pollT||0) < 3000) return; this._pollT=now; this._pollBusy=1; const room=this.room;
    FB.get("/battle/"+room, true).then(v=>{ this._pollBusy=0; if(this.room!==room || !v || typeof v!=="object") return; this._poll=v; this._pollAt=Date.now(); this.draw(); }, ()=>{ this._pollBusy=0; }); },
  now(){ return Date.now()+(this.off|0); }, esc(t){ return Raid.esc(t); },   // (v305) 서버 시계 기준 (태블릿 시계가 틀려도)
  left(){ const st=this.st(), c=this.cfg(); if(!st.t0) return (c.dur||300)*1000; return Math.max(0, (c.dur||300)*1000 - (this.now()-st.t0)); },
  /* 단어 묶음 — 모든 아이가 같은 묶음 (순서만 각자) */
  words(){ if(this._ws) return this._ws; const c=this.cfg(); let ws=[];
    if(c.words && c.words.length) ws=c.words.map(en=>Study.word(en)).filter(Boolean);
    else { try{ const L=Study.lessons(c.set||"elem"); L.slice(Math.max(0,(c.from|0)), Math.min(L.length,(c.to|0)+1)).forEach(x=>x.ws.forEach(w=>{ if(!ws.some(y=>y.en===w.en)) ws.push(w); })); }catch(e){} }
    if(ws.length<6) ws=ws.concat(WORD_BANK.filter(w=>w.level===1).slice(0,20));
    /* (v621) QA: G3-4·G5-6·중등 교재 단어엔 그림이 없어 선생님이 「그림 보고」를 골라도 늘 뜻 문제로 바뀌었음 → 단어 은행의 같은 단어·같은 뜻 그림을 빌려 씀 (뜻이 다르면 안 빌림) */
    const mn=k=>String(k||"").split(/[,·/(]/).map(x=>x.replace(/[^가-힣a-z]/gi,"")).filter(Boolean);
    ws=ws.map(w=>{ if(w.emoji) return w; const b=WORD_BANK.find(x=>x.en===w.en && x.emoji); if(!b) return w; const a=mn(w.ko); return mn(b.ko).some(m=>a.indexOf(m)>=0) ? Object.assign({}, w, {emoji:b.emoji}) : w; });
    return (this._ws=ws); },
  /* (v310) 문제 종류 — 선생님이 고름 (cfg.qt): mean 뜻·영어 · spell 철자 고르기 · gap 빈칸 글자 · ox ⭕❌ · pic 그림 · lsn 🔊 듣기. 예전 방(qt 없음)은 mean 만 */
  QT:{mean:"뜻·영어", spell:"철자 고르기", gap:"빈칸 글자", ox:"⭕❌ 빨리", pic:"그림 보고", flash:"👀 순간 기억", lsn:"🔊 듣고", lsp:"🔊 듣고 철자"},
  /* (v382) 🔴🔵 두 팀 대결 — 반 명단이 없어도 들어온 아이를 선생님 화면이 자동으로 두 팀(tm r·b)에. 반 대항(tmode class)은 명단의 반(t) */
  AUTO_T:{r:{n:"빨강 팀", e:"🔴"}, b:{n:"파랑 팀", e:"🔵"}},
  auto(){ return this.cfg().tmode==="auto"; },
  /* (v389) 🏃 달리기 레이스 (cfg.kind "run") — 문제 대신 워드 게이트 러너를 다 같이 달림 · 두 팀 점수 = 팀 1인 평균 (인원이 달라도 공정) */
  isRun(){ return this.cfg().kind==="run"; },
  runTeams(P){ P=P||this.T().p||{}; const a={r:{s:0,n:0,a:0}, b:{s:0,n:0,a:0}}; Object.keys(P).forEach(k=>{ const m=P[k] && P[k].tm; if(a[m]){ a[m].s+=P[k].sc|0; a[m].n++; } }); ["r","b"].forEach(m=>{ a[m].a=a[m].n?Math.round(a[m].s/a[m].n):0; }); return a; },
  runWin(P){ const a=this.runTeams(P); return a.r.a===a.b.a ? "" : a.r.a>a.b.a ? "r" : "b"; },
  runBar(big){ const a=this.runTeams(this._finP||null), top=Math.max(1, a.r.a, a.b.a); return '<div class="rrBar'+(big?' big':'')+'">'+["r","b"].map(m=>'<div class="rrT '+m+'"><b>'+this.AUTO_T[m].e+' '+this.AUTO_T[m].n+'</b><div class="rrTk"><i style="width:'+Math.round(a[m].a/top*100)+'%"></i></div><em>'+a[m].a+'</em><small>1인 평균 점수 · '+a[m].n+'명</small></div>').join('')+'</div>'; },
  runWinHtml(){ const w=this.runWin(this._finP||null); return '<div class="btWin">'+(w ? '🏆 '+this.AUTO_T[w].e+' '+this.AUTO_T[w].n+' 승리!' : '🤝 비겼어요!')+'</div>'+this.runBar(true); },
  runLbl(){ const c=this.cfg(), D={easy:"쉬움", normal:"보통", hard:"어려움"}; return (c.rng==="stg" ? String(c.lbl||"").replace(/^달리기 · /,"") : ((WORD_SETS[c.rset]||{}).label||""))+" · "+(D[c.diff]||"보통"); },
  /* (v409) ⏹ 선생님이 끝낼 때까지 = dur 3600 (시간 글자 대신) */
  noLimit(){ return (this.cfg().dur|0)>=3600; }, durTxt(d){ return (d|0)>=3600 ? "끝낼 때까지" : Math.round((d||300)/60)+"분"; },
  tk(p){ return (this.auto() ? (p && p.tm) : (p && p.t)) || "_"; },
  tName(t){ if(this.auto()) return this.AUTO_T[t] ? this.AUTO_T[t].e+" "+this.AUTO_T[t].n : "팀 고르는 중"; const T=HyBoss.teams(); return T[t] ? (T[t].e||"")+" "+T[t].n : "반 없음"; },
  /* (v382) 🔥 마지막 30초 점수 2배 (3분 이상 판) */
  dbl(){ const c=this.cfg(), l=this.left(); return this.running() && (c.dur||300)>=120 && l>0 && l<=30000; },
  /* (v382) ⚡ 번개 문제 — 점수 3배
     (v384) 사용자: 순위가 낮은 아이에게 조금 더 자주 (너무 자주면 안 됨) → 순위로 간격: 위 ⅓ 7문제마다 · 가운데 6 · 아래 ⅓ 5 · 맨 끝이고 1등과 2배 넘게 차이 나면 4 (3명 안 되면 6) · 처음 4문제는 없음 */
  zapGap(){ if(this.role!=="kid") return 6; const P=Object.assign({}, this.T().p||{}); P[this.me]=Object.assign({}, P[this.me]||{}, {sc:Math.max(((P[this.me]||{}).sc|0), this.sc|0)});
    const R=this.rankOf(P), n=R.length, i=R.indexOf(this.me); if(n<3 || i<0) return 6;
    const f=i/(n-1), top=(P[R[0]]||{}).sc|0, me=this.sc|0;
    return f>=0.999 && top>=60 && me*2<top ? 4 : f>=0.67 ? 5 : f>=0.34 ? 6 : 7; },
  nextQ(){ const q=this.mkQ(); this._qn=(this._qn|0)+1; this._zg=(this._zg|0)+1; let g=6; try{ g=this.zapGap(); }catch(e){}
    if(q && this._qn>=5 && this._zg>=g){ q.zap=1; this._zg=0; } return q; },
  /* (v322) 문제 품질 — 진짜 단어인지 (철자 오답·빈칸 글자가 다른 진짜 단어가 되면 정답이 둘) · 뜻 핵심이 같은 짝 (on/above '위에', travel/trip '여행') */
  real(x){ if(!this._wb){ this._wb={}; try{ WORD_BANK.forEach(w=>{ this._wb[w.en]=1; }); }catch(e){} } return !!this._wb[x] || !!Study.word(x); },
  cores(ko){ return String(ko||"").split(/[,;/·]/).map(s=>s.replace(/\([^)]*\)/g,"").replace(/[~\s.…!?'"]/g,"").replace(/(하다|되다|하는|스러운|적인|한|은|는|인|의|게|히|다|에서|에게|에|을|를|으로|로)$/,"")).filter(Boolean); },
  sameMean(a, b){ if(!a || !b) return false; if(a.ko===b.ko) return true; const A=this.cores(a.ko), B=this.cores(b.ko);
    return A.some(x=>B.some(y=>x===y || (Math.min(x.length,y.length)>=2 && (x.indexOf(y)>=0 || y.indexOf(x)>=0)))); },
  typo(en){ const out=[], V="aeiou", add=x=>{ if(x && x!==en && out.indexOf(x)<0 && !Battle.real(x)) out.push(x); };
    for(let i=1;i<en.length-1 && out.length<8;i++) if(en[i]!==en[i+1]) add(en.slice(0,i)+en[i+1]+en[i]+en.slice(i+2));   // 두 글자 바꿈 — (v322) 첫 글자는 그대로 (첫 글자가 바뀌면 너무 쉽게 틀린 것이 보임)
    for(let i=1;i<en.length && out.length<14;i++) add(en.slice(0,i)+en.slice(i+1));   // 한 글자 빠짐
    for(let i=1;i<en.length && out.length<18;i++) if(/[bcdfglmnprst]/.test(en[i])) add(en.slice(0,i+1)+en[i]+en.slice(i+1));   // 겹글자
    for(let i=0;i<en.length;i++) if(V.indexOf(en[i])>=0){ const r=V.replace(en[i],""); add(en.slice(0,i)+r[(i+en.length)%r.length]+en.slice(i+1)); }   // 모음 바꿈
    return shuffle(out).slice(0,3); },
  /* (v351) 사용자: 레이스 대결도 시험 기준 형태로 나올 줄 알았는데 쉽게 나옴 → 📝 시험처럼 (cfg.lvl="exam", 새 방 기본) = 시험과 같은 올림피아드 문제
     (A 그림 보고 영어·뜻 보고 영어 · B 대화·문장 빈칸 · C 두 문장 빈칸), 문제마다 시험과 같은 시간(q.sec) — 넘기면 틀린 것. 같은 단어 묶음 · 순서만 각자. 예전 방(lvl 없음)은 🎈 쉽게 */
  EXT:["opic","k2e","talk","sent","sent2","listen"],   /* (v715) listen = 유치부 🔊 듣고 단어 (Study.buildOly P "k") */
  dataOk(){ try{ return [1,2,3].every(b=>DexData.st[b]==="ok" || DexData.st[b]==="err") && Object.keys(TALK).length>0; }catch(e){ return true; } },
  examQ(){ const c=this.cfg(); if(this._eq && !this._eqFull && this.dataOk()) this._eq=null;   // 예문·대화 자료가 늦게 오면 B·C 문제가 들어가게 다시 만듦
    if(!this._eq || !this._eq.length){ this._eqFull=this.dataOk(); if(!this._eqFull) try{ HyExam.ready(); }catch(e){} let qs=null; try{ qs=Study.buildExam({set:c.set||"elem", ws:this.words().map(w=>w.en)}); }catch(e){}
      qs=(qs||[]).filter(q=>this.EXT.indexOf(q.t)>=0 && q.w && q.opts && q.opts.length>=2 && q.opts.some(o=>o && o.en===q.w.en) && (q.t!=="opic" || q.w.emoji) && (q.t!=="listen" || Voice.canListen()) && (q.t!=="talk" || (q.tk && q.tk.lines)) && (q.t!=="sent" || q.st) && (q.t!=="sent2" || (q.sts && q.sts.length>=2)));
      if(qs.length<3) return null;
      /* (v351) 사용자: 레이스 문제가 예문 식으로 안 나옴 → 문장 문제(대화·문장 빈칸)를 섞음
         (v352) 사용자: 3문제 중 2문제는 너무 빡셈 → 5문제 중 2문제 (단어·문장·단어·문장·단어 …) · 한쪽이 떨어지면 줄 끝 → 새로 만듦 */
      const S=shuffle(qs.filter(q=>q.t==="talk" || q.t==="sent" || q.t==="sent2")), W=shuffle(qs.filter(q=>q.t==="opic" || q.t==="k2e"));
      if(S.length>=2 && W.length>=3){ const out=[], P="WSWSW"; for(let i=0;; i++){ const L = P[i%5]==="S" ? S : W; if(!L.length) break; out.push(L.shift()); } this._eq=out; } else this._eq=shuffle(qs); }
    let q=this._eq.shift(); if(this.q && this.q.w && q.w.en===this.q.w.en && this._eq.length){ this._eq.push(q); q=this._eq.shift(); }
    return Object.assign({}, q, {exq:1, sec:Math.max(5, q.sec||10), done:0, pick:null, ok:null}); },
  qLeft(){ const q=this.q; return q && q.exq ? Math.max(0, q.sec*1000-(this.now()-this.qAt)) : 0; },
  timeout(){ const q=this.q; if(!q || q.done) return; q.done=1; q.pick=-1; q.ok=false; q.to=1; this.streak=0; this.ng++;
    try{ Rank.record(q.w.en, false, null, true); }catch(e){} try{ Cls.ans(q.w.en, false); }catch(e){} try{ SFX.tone(200,.15,"square",.04); }catch(e){}
    FB.inc("/battle/"+this.room+"/p/"+this.me, {ng:1}, {at:this.now(), mw:Cls.mw()}); this.draw();
    setTimeout(()=>{ if(this.q===q){ this.q=this.nextQ(); this.qAt=this.now(); this.draw(); } }, 1500); },
  mkQ(){ const ws=this.words(), c=this.cfg(), set=c.set||"elem", QT=(c.qt && c.qt.length) ? c.qt : ["mean"];
    const fun = c.lvl==="exam" && c.fun && Math.random()<0.25;   // (v382) 🎲 재미 문제 섞기 — 시험처럼에서도 4문제에 1개
    if(c.lvl==="exam" && !fun){ const eq=this.examQ(); if(eq) return eq; }
    const FK=["flash","spell","gap","ox"];
    let kind = c.lvl==="exam" ? FK[Math.floor(Math.random()*FK.length)] : QT[Math.floor(Math.random()*QT.length)], pool=ws;
    if(kind==="pic"){ pool=ws.filter(x=>x.emoji); if(pool.length<4) { kind="mean"; pool=ws; } }
    if(kind==="spell"||kind==="gap"||kind==="lsp"){ pool=ws.filter(x=>/^[a-z]{4,10}$/.test(x.en) && !isProper(x.en)); if(pool.length<2){ kind="mean"; pool=ws; } }
    let w=pool[Math.floor(Math.random()*pool.length)]; if(this.q && pool.length>1) for(let g=0; g<9 && w.en===this.q.w.en; g++) w=pool[Math.floor(Math.random()*pool.length)];
    const others=n=>{ const out=[]; shuffle(ws.filter(x=>x.en!==w.en && !this.sameMean(x, w))).forEach(x=>{ if(out.length<n && !out.some(y=>this.sameMean(x, y))) out.push(x); }); return out; };   // (v322) 뜻 핵심이 같은 짝은 오답 후보에서 뺌
    if(kind==="spell"){ const ty=this.typo(w.en); if(ty.length>=2){ const lab=shuffle([w.en].concat(ty)); return {t:"spell", w, lab, ans:lab.indexOf(w.en), opts:lab.map(x=>({en:x}))}; } kind="mean"; }
    if(kind==="gap"){ const i=1+Math.floor(Math.random()*(w.en.length-1)), ch=w.en[i], L="abcdefghijklmnoprstuwy".split("").filter(x=>x!==ch && !this.real(w.en.slice(0,i)+x+w.en.slice(i+1))), lab=shuffle([ch].concat(shuffle(L).slice(0,3)));   // (v322) 넣으면 다른 진짜 단어가 되는 글자는 보기에서 뺌 (c_t → a·u)
      return {t:"gap", w, gap:w.en.slice(0,i)+"_"+w.en.slice(i+1), lab, ans:lab.indexOf(ch), opts:lab.map(x=>({en:x}))}; }
    if(kind==="ox"){ const tr=Math.random()<0.5, o=others(1)[0]; const ko = tr || !o ? w.ko : o.ko; return {t:"ox", w, ko, lab:["⭕","❌"], ans:(ko===w.ko)?0:1, opts:[{en:"o"},{en:"x"}]}; }
    if(kind==="pic"){ const ds=shuffle(pool.filter(x=>x.en!==w.en && x.emoji!==w.emoji)).slice(0,3); const op=shuffle([w].concat(ds)); return {t:"pic", w, opts:op, lab:op.map(x=>x.en), ans:op.indexOf(w)}; }
    if(kind==="lsn"){ const op=shuffle([w].concat(others(3))); return {t:"lsn", w, opts:op, lab:op.map(x=>x.ko), ans:op.indexOf(w)}; }
    if(kind==="flash"){ const op=shuffle([w].concat(others(3))); if(op.length>=3) return {t:"flash", w, opts:op, lab:op.map(x=>x.ko), ans:op.indexOf(w)}; kind="mean"; }   // (v382) 👀 잠깐 보이고 사라지는 단어의 뜻
    if(kind==="lsp"){ const ty=this.typo(w.en); if(ty.length>=2){ const lab=shuffle([w.en].concat(ty)); return {t:"lsp", w, lab, ans:lab.indexOf(w.en), opts:lab.map(x=>({en:x}))}; } kind="mean"; }   // (v382) 🔊 듣고 철자
    let q=null; try{ q=Study.knQ(w, set, ws); }catch(e){}
    if(!q || ["k2e","e2k","sent","listen","def","pic"].indexOf(q.t)<0 || !q.opts || !q.opts[0] || !q.opts[0].en) q={t:"k2e", w, opts:shuffle([w].concat(others(3)))};
    if(q.t==="listen") q.t="e2k"; return q; },
  /* ══ 선생님 ══ */
  host(o, room){ room=room||String(1000+Math.floor(Math.random()*9000)); this.role="host"; this.room=room; this.ended=false; this._poll=null; this._pollAt=0; this._ws=null; this.off=0; this._won=0; this._finW=0; this._finP=null; this._asg={}; this._pv=null; this._fd=[]; try{ HyBoss.live(); }catch(e){}
    this.h=this.listen(room); TvRoom.save("battle", room); this._cmdAt=Date.now(); this._lvS=null; LiveRoom.put(room, "battle", {lbl:String(o.lbl||"").slice(0,40), cls:o.cls||"all", run:o.kind==="run"?1:0, mode:o.mode||"score"});   // (v395) 📡 리모컨
    FB.set("/battle/"+room, {cfg:{set:o.set, from:o.from|0, to:o.to|0, words:o.words||[], dur:o.dur||300, team:!!o.team || o.mode==="flag" || o.mode==="auto", mode:o.kind==="run"?"score":(o.mode==="flag"||o.mode==="auto")?"flag":"score", kind:o.kind==="run"?"run":"q", rset:o.rset||"", rng:o.rng==="stg"?"stg":"", diff:o.diff||"normal", tmode:o.mode==="auto"?"auto":o.mode==="flag"?"class":"solo", fun:o.fun===false?0:1, goal:o.goal|0, qt:(o.qt && o.qt.length) ? o.qt : ["mean"], lvl:o.lvl==="exam"?"exam":"easy", lbl:o.lbl||"", cls:o.cls||"all", made:Date.now()}, st:{s:"wait", made:Date.now()}}).then(()=>FB.clock("/battle/"+room+"/cfg/ck")).then(o=>{ this.off=o|0; });
    this.screen(); this.loop(); return room; },
  /* (v322) 📺 TV 다시 열기 — 방을 새로 쓰지 않고 듣기만 */
  reopen(room){ room=String(room); this.role="host"; this.room=room; this.ended=false; this._poll=null; this._pollAt=0; this._ws=null; this.off=0; this._won=0; try{ HyBoss.live(); }catch(e){} this._cmdAt=Date.now(); this._lvS=null;
    this.h=this.listen(room); TvRoom.save("battle", room); FB.clock("/battle/"+room+"/cfg/ck").then(o=>{ this.off=o|0; });
    this.screen(); this.loop(); return room; },
  hostAct(a){ const st=this.st(), now=this.now();
    if(a==="start" && st.s==="wait") FB.update("/battle/"+this.room+"/st", {s:"count", t0:now+3500});   // 3·2·1
    else if(a==="end" && st.s!=="end"){ this._endReq=Date.now(); FB.update("/battle/"+this.room+"/st", {s:"end", endAt:now}); }   // (v395) 3·2·1 중에 끝내면 tick 이 옛 상태로 「run」을 다시 쓰지 않게
    /* (v348) 🔁 같은 방 · 같은 설정으로 한 판 더 — 아이들은 방 번호를 다시 안 쳐도 됨 (점수 0 · 새 판 번호 rnd) */
    /* (v359) 사용자: 「한 판 더」 했는데 점수가 0 부터가 아니고(1412…) 안 올라감 — 점수를 0 으로 지우는 동안 상태가 아직 「끝」이라
       끝 순위 읽기(v351 fin)가 한 번 더 돌아 옛 점수를 _finP 로 붙잡고, 다음 판 내내 그 옛 점수를 보여 줬다 → 상태를 먼저 「대기·새 판」으로 바꾸고 점수를 지움 · 끝 순위 읽기는 그 판(rnd)이 그대로일 때만 */
    else if(a==="again" && st.s==="end"){ const P=this.T().p||{}, rnd=(st.rnd|0)+1; this._won=0; this._finW=1; this._finP=null; this._poll=null;
      FB.set("/battle/"+this.room+"/st", {s:"wait", made:now, rnd}).then(()=>Promise.all(Object.keys(P).map(k=>FB.update("/battle/"+this.room+"/p/"+k, {sc:0, ok:0, ng:0, v:0, vt:0})))).then(()=>{ this._finW=0; this._finP=null; }); this.frClose(); this._frPv=null; }
    else if(a==="shuffle" && st.s==="wait" && this.auto()){ const P=this.T().p||{}; shuffle(Object.keys(P)).forEach((k,i)=>{ const m=i%2?"b":"r"; this._asg[k]=m; FB.update("/battle/"+this.room+"/p/"+k, {tm:m}); }); }   // (v382) 🔀 팀 다시 섞기
    try{ SFX.click(); }catch(e){} },
  /* (v382) 두 팀 대결: 팀이 없는 아이를 적은 쪽 팀에 (선생님 화면이 함) */
  assign(){ if(this.role!=="host" || !this.auto() || this.st().s==="end") return; const P=this.T().p||{}, cnt={r:0, b:0}; this._asg=this._asg||{};
    Object.keys(P).forEach(k=>{ const m=P[k].tm||this._asg[k]; if(m==="r"||m==="b") cnt[m]++; });
    Object.keys(P).filter(k=>!(P[k].tm==="r"||P[k].tm==="b") && !this._asg[k]).forEach(k=>{ const m=cnt.r<=cnt.b?"r":"b"; cnt[m]++; this._asg[k]=m; FB.update("/battle/"+this.room+"/p/"+k, {tm:m}); }); },
  /* ══ 아이 ══ */
  join(room, pick){ this.role="kid"; this.room=room; this.ended=false; this._poll=null; this._pollAt=0; this._rnd=null; this._finP=null; this._finBusy=0; this._eq=null; this._lr=null; this._lrT=0; try{ HyExam.ready(); }catch(e){}   /* (v351) 시험처럼 문제의 예문·대화 자료를 미리 */ this._ws=null; this.q=null; this.sc=0; this.ok=0; this.ng=0; this.streak=0; this.lockTo=0; this._gems=0; this._fin=0; this.off=0; this._qn=0; this._zg=0; this._raced=0;
    this.pick=pick; this.me=pick.id; let em="🙂"; try{ em=(CHARACTERS.find(c=>c.id===G.char)||CHARACTERS[0]).emoji; }catch(e){} const ch=String(G.char||"hero").slice(0,12);   /* (v342) 트랙에 내 캐릭터가 달리게 */
    const t=(pick.t && pick.t!=="all") ? pick.t : ((HyBoss.kids()[pick.id]||{}).t || "");
    this.h=this.listen(room); const dv=Raid.dev();   // (v322) dv = 이 기기 (같은 이름이 다른 기기에서 또 들어오는 것 막기)
    /* (v305) 다시 들어오면 점수를 이어서 (0 으로 덮어쓰지 않음) · 서버 시계 차이 */
    FB.get("/battle/"+room+"/p/"+this.me, true).catch(()=>({keep:1})).then(old=>{ if(this.room!==room) return; const n=String(pick.n||"").slice(0,10);
      if(old && old.keep) return FB.update("/battle/"+room+"/p/"+this.me, {n, e:em, c:ch, t, dv, at:this.now()});   // (v308) 못 읽었으면 점수를 0 으로 덮지 않음
      if(old && old.n){ this.sc=old.sc|0; this.ok=old.ok|0; this.ng=old.ng|0; return FB.update("/battle/"+room+"/p/"+this.me, {n, e:em, c:ch, t, dv, at:this.now()}); }
      return FB.update("/battle/"+room+"/p/"+this.me, {n, e:em, c:ch, t, dv, sc:0, ok:0, ng:0, at:this.now()}); })
      .then(()=>FB.clock("/battle/"+room+"/p/"+this.me+"/ck")).then(o=>{ this.off=o|0; });
    this.screen(); this.loop(); },
  running(){ const st=this.st(); return st.s==="run" || (st.s==="count" && st.t0 && this.now()>=st.t0); },   // (v305) 선생님 화면이 늦게 바꿔도 시간이 되면 시작
  answer(k){ const q=this.q; if(!q || q.done || !this.running() || this.left()<=0) return;
    if(this.now()-this.qAt < this.FAST || this.now()<this.lockTo){ const b=$("rdOpts") && $("rdOpts").children[k]; if(b){ b.classList.add("shake"); setTimeout(()=>b.classList.remove("shake"),300); } return; }
    const ok = q.ans!=null ? k===q.ans : !!(q.opts[k] && q.opts[k].en===q.w.en); q.done=1; q.pick=k; q.ok=ok;
    try{ Rank.record(q.w.en, ok, ok||q.ans!=null?null:(q.opts[k]||{}).en, true); }catch(e){} try{ Cls.ans(q.w.en, ok); }catch(e){}
    let add;
    if(ok){ this.streak++; this.ok++; let g=(q.exq ? ({A:10, B:15, C:20}[q.ab]||10) : 10) + Math.min(10, (this.streak-1)*2);   /* (v351) 시험처럼: B·C 문제는 점수가 더 큼 */
      const fast = this.now()-this.qAt <= this.FAST+2000; if(q.zap) g*=3; else if(this.dbl()) g*=2; if(fast) g+=1;   // (v382) ⚡ 번개 3배 · 🔥 마지막 30초 2배 · (v698 ④ 속도 비중 줄임) 빨리 맞히면 +3 → +1
      if(this._x2){ g*=2; this._x2=0; q.x2=1; }   /* (v698) ④ 🎁 상자 「다음 정답 2배」 */
      if(!q.zap && Math.random()<this.CHEST){ q.chest = Math.random()<0.5 ? "p" : "x2"; if(q.chest==="p") g+=5; else this._x2=1; }   /* (v698) ④ 정답 뒤 가끔 잃는 칸 없는 🎁 (+5 · 다음 정답 2배) */
      q.gain=g; q.fast=fast;
      this.sc += g; add={sc:g, ok:1}; try{ if(this.cfg().mode==="flag") this.flagFx(); }catch(e){} try{ SFX.tone(660,.1,"triangle",.05,1320); }catch(e){} try{ BtRace.kidFx(true, g, this.streak); }catch(e){} }
    else { this.streak=0; this.ng++; add={ng:1}; this.lockTo=this.now()+1500; try{ SFX.tone(200,.15,"square",.04); }catch(e){} try{ BtRace.kidFx(false); }catch(e){} }
    FB.inc("/battle/"+this.room+"/p/"+this.me, add, Object.assign({at:this.now(), sk:this.streak}, ok ? {} : {mw:Cls.mw()}));   // (v382) sk = 지금 연속 (TV 소식) · (v322) 서버에서 더하기 (절대값으로 쓰면 늦게 온 쓰기·두 기기가 점수를 덮어씀)
    this.draw(); setTimeout(()=>{ if(this.q===q){ this.q=this.nextQ(); this.qAt=this.now(); this.draw(); } }, ok?350:1500); },
  rank(){ const fin=this.st().fin, P=this.T().p||{}; let R = this.ended && fin && fin.r ? fin.r.filter(k=>P[k]) : this.rankOf(P);
    if(this.role==="kid" && this.me && R.indexOf(this.me)<0){ const Q=Object.assign({}, P); Q[this.me]=Object.assign({n:(this.pick||{}).n}, Q[this.me]||{}, {sc:this.sc|0, ng:this.ng|0}); R=this.rankOf(Q); }   // (v359) 내가 목록에 없으면 내 점수로 끼워 넣음 (0등 없음)
    return R; },
  /* (v310) 🚩 반 깃발 레이스 — 반마다 깃발 하나. 칸 = 반 아이들 정답 합 ÷ 반 인원(들어온 아이) → 먼저 목표에 닿는 반이 우승 (시간이 끝나면 가장 멀리 간 반) */
  /* (v322) 목표를 안 고르면(자동) 시간에 맞게 — 1분에 6개 (5분 30 · 3분 18 · 7분 42) */
  goal(){ const c=this.cfg(); return Math.max(5, (c.goal|0) || Math.round((c.dur||300)/60*6)); },
  /* (v322) 칸 = 반 정답 합 ÷ '1문제 이상 푼' 아이 수 (들어오기만 하고 안 푸는 아이가 반 평균을 깎지 않게) · '반 없음' 레인은 뺌 (반이 하나도 없을 때만 보임) */
  teamsOf(){ const P=this.T().p||{}, T=HyBoss.teams(), agg={}, au=this.auto();
    if(au){ agg.r={t:"r", n:0, all:0, ok:0}; agg.b={t:"b", n:0, all:0, ok:0}; }   // (v382) 두 팀은 아이가 없어도 두 줄
    Object.keys(P).forEach(k=>{ const t=this.tk(P[k]), a=agg[t]=agg[t]||{t, n:0, all:0, ok:0}; a.all++; if((P[k].ok|0)+(P[k].ng|0)>0) a.n++; a.ok+=P[k].ok|0; });
    if(Object.keys(agg).some(t=>t!=="_")) delete agg._;
    const fp=this.frOn() ? (this.st().fp||null) : null;   // (v392) 속도형 깃발 레이스: 칸 = TV 가 잰 거리
    return Object.keys(agg).map(t=>{ const a=agg[t]; a.p = fp ? +(fp[t]||0) : a.ok/Math.max(1,a.n); a.name=this.tName(t); a.e=au ? ((this.AUTO_T[t]||{}).e||"🏳️") : ((T[t] && T[t].e)||"🏳️"); return a; }).sort((x,y)=>y.p-x.p || String(x.name).localeCompare(y.name)); },
  flagFx(){ this._fx=Date.now(); },
  /* (v392) 사용자: 깃발 레이스도 게임처럼 — 🚩 반 대항 · 🔴🔵 두 팀 = FlagRun 무대 (속도형)
     아이: 정답 = 가속(점수만큼) · 오답 = 감속 · 내 속도 v 를 1초마다 /p/<나> 에 (v, vt) · 아이템 = /fx 에 한 줄
     TV: 반 속도 = 그 반 아이들 속도 평균 → 거리를 재서 /st/fp 에 1초마다 (모든 기기가 같은 거리) · 먼저 목표에 닿는 반 우승 · 시간 끝 = 가장 멀리 간 반
     속도 배율 k = 목표 ÷ (시간 × 0.055) → 잘 푸는 반이 시간 끝 무렵 도착. Battle.FR=false 면 예전 화면 */
  FR:true, FRC:["#ff8a3d","#3da5ff","#ff6fae","#3fbf6a","#a77bff","#ffc83a"],
  frOn(){ return this.FR && this.cfg().mode==="flag" && !this.isRun(); },
  frLanes(){ const P=this.T().p||{}, now=this.now(), au=this.auto(), A=this.teamsOf().sort((x,y)=>x.t<y.t?-1:x.t>y.t?1:0), keys=A.map(a=>a.t),   /* 레인 순서는 반 이름 순 그대로 (앞서거니 뒤서거니 해도 레인이 안 바뀜) */ mt=this.tk(P[this.me]), S=FlagRun.SP;
    if(this.role==="kid" && mt==="_" && !A.some(a=>a.t==="_")) A.push({t:"_", name:"🏳️ 반 없음 · 연습", e:"🏳️", p:0});
    const vOf=p=>((p.ok|0)+(p.ng|0)>0 || p.v) ? ((p.v && now-(p.vt||0)<10000) ? Math.max(S.min, Math.min(S.max, +p.v)) : S.min) : null;
    return A.map(a=>{ const ks=Object.keys(P).filter(k=>this.tk(P[k])===a.t), top=ks.slice().sort((x,y)=>(P[y].sc|0)-(P[x].sc|0))[0];
      return {k:a.t, n:a.name, e:a.e||"🏳️", c: au ? (a.t==="r" ? "#ff4a5a" : "#3d8bff") : a.t==="_" ? "#8a8aa0" : this.FRC[Math.max(0, keys.indexOf(a.t))%this.FRC.length], ch:(top && P[top].c)||"hero", p:+(((this.st().fp)||{})[a.t]||0),
        kids:ks.map(k=>({id:k, n:P[k].n, ch:P[k].c, sc:P[k].sc|0})), mates:ks.filter(k=>k!==this.me).map(k=>vOf(P[k])).filter(v=>v!=null)}; }); },
  frSync(){ const au0=this.auto(), host=this.role==="host", c=this.cfg(), st=this.st(), now=this.now(), goal=this.goal(), L=this.frLanes(), mt=this.tk((this.T().p||{})[this.me]), key=L.map(l=>l.k).join("|"); if(!L.length) return;
    const o=FlagRun.o, same=o && o.bt===this && o._key===key;
    if(!same){ const keep=o && o.bt===this ? {sc:FlagRun.sc, v:FlagRun.v, item:FlagRun.item==="?"?null:FlagRun.item, st:FlagRun.st, shield:FlagRun.shield} : {sc:this.sc|0};
      FlagRun.open({bt:this, _key:key, ext:true, tv:host, room:host?this.room:"", title:c.tmode==="auto" ? "빨강 vs 파랑 레이스" : "반 깃발 레이스", goal, k:goal/((c.dur||300)*0.055), mine:mt, me:(this.pick||{}).n||"나", end:Date.now()+this.left(), L,
        q:()=>this.mkQ(), answer:(ok,g,q)=>this.frAns(ok,g,q), send:(kind,to)=>this.frSend(kind,to),
        onX:()=>{ if(host){ if(confirm("레이스를 끝낼까요?")) this.hostAct("end"); } else this.leave(); }});
      Object.assign(FlagRun, keep); if(!host){ FlagRun.gauge(); FlagRun.add(0); if(mt==="_" && !au0) setTimeout(()=>FlagRun.ban("🏳️ 반이 정해지지 않았어요 · 연습으로 달려요 — 선생님께 반을 알려 주세요", ""), 800); }
      if(!this._fxS){ this._fxS={}; Object.keys(this.T().fx||{}).forEach(k=>{ this._fxS[k]=1; }); } }
    const O=FlagRun.o; O.end=Date.now()+this.left();
    if(host){ const pn=performance.now(), dt=this._frT ? Math.min(70, (pn-this._frT)/1000) : 0; this._frT=pn;   /* (v393) TV 가 절전으로 느려져도 거리 그대로 */   /* TV = 거리 재는 곳 (200ms 마다 · 화면 그림과 따로) */
      O.L.forEach(T=>{ const l=L.find(x=>x.k===T.k); if(l) T.mates=l.mates; T.v=FlagRun.teamV(T, pn); T.p=Math.min(goal, T.p+T.v*dt*(O.k||1)); }); }
    L.forEach(l=>{ const T=FlagRun.T(l.k); if(!T) return; T.kids=l.kids; T.mates=l.mates; T.n=l.n; const f=((st.fp)||{})[l.k];
      if(!host && f!=null){ const d=+f-T.p; T.p = Math.abs(d)>1.5 ? +f : T.p+d*0.25; } });   // 아이: TV 거리 쪽으로 부드럽게
    /* 아이템 소식 */
    const E=this.T().fx||{}; Object.keys(E).forEach(id=>{ if(this._fxS[id]) return; this._fxS[id]=1; const e=E[id]; if(!e || now-(e.at||0)>10000) return; FlagRun.recv(e, e.by===this.me); });
    /* 친구 점수 소식 (내 것은 FlagRun 이 이미) */
    const P=this.T().p||{}, pv=this._frPv||(this._frPv={}); Object.keys(P).forEach(k=>{ const sc=P[k].sc|0, was=pv[k]; pv[k]=sc; if(was==null || sc<=was || k===this.me) return; FlagRun.feed(this.tk(P[k]), P[k].n, sc-was, P[k].sk|0); if(host || this.tk(P[k])===mt) FlagRun.dash(this.tk(P[k])); });
    if(host){ if(now-(this._fpW||0)>=1000){ this._fpW=now; const fp={}; O.L.forEach(T=>{ fp[T.k]=Math.round(T.p*1000)/1000; }); FB.update("/battle/"+this.room+"/st", {fp}); }
      if(now-(this._fxGc||0)>15000){ this._fxGc=now; const del={}; Object.keys(E).forEach(id=>{ if(now-((E[id]||{}).at||0)>20000) del[id]=null; }); if(Object.keys(del).length) FB.update("/battle/"+this.room+"/fx", del); } }
    else if(now-(this._vW||0)>=1000){ const v=Math.round(FlagRun.v*10000)/10000; if(v!==this._vL || now-(this._vW||0)>5000){ this._vL=v; this._vW=now; FB.update("/battle/"+this.room+"/p/"+this.me, {v, vt:now, at:now}); } } },
  frAns(ok, g, q){ const now=this.now(); if(!this.running() || this.left()<=0 || this.ended) return; try{ Rank.record(q.w.en, ok, null, true); }catch(e){} try{ Cls.ans(q.w.en, ok); }catch(e){}
    if(ok){ this.streak++; this.ok++; this.sc+=g; FB.inc("/battle/"+this.room+"/p/"+this.me, {sc:g, ok:1}, {at:now, sk:this.streak}); }
    else { this.streak=0; this.ng++; FB.inc("/battle/"+this.room+"/p/"+this.me, {ng:1}, {at:now, sk:0, mw:Cls.mw()}); } },
  frSend(kind, to){ const mt=this.tk((this.T().p||{})[this.me]); FB.push("/battle/"+this.room+"/fx", {k:kind, f:mt, t:to, n:String((this.pick||{}).n||"").slice(0,10), at:this.now(), by:this.me}); },
  frClose(){ if(FlagRun.o && FlagRun.o.bt===this) FlagRun.close(); },
  /* (v392) 사용자: 워드 게이트(달리기) 대결도 TV 를 경기장으로 — 거리 = 점수 (1등이 시간에 맞춰 🏁 로, 나머지는 1등 점수에 비례)
     🔴🔵 두 팀 = 팀 레인 2줄 + 아이 무리 (팀 1인 평균 점수) · 개인 = 점수 높은 5명 레인 + 옆 판 점수왕 8명 */
  /* (v668) 사용자 TV 사진: 「애들이 그냥 가만히 있어」 — 점수는 528점인데 캐릭터가 출발선에 그대로.
     자리 = 결승 × (지난 시간 비율) × (내 점수 ÷ 1등 점수) 였는데, 「끝낼 때까지」(시간 없음)는 시간 비율이 1시간 기준이라 거의 0 · 긴 판도 처음 몇 분은 안 움직임
     → lead(1등 자리) = 점수로 먼저 나아감(500점에 트랙의 60%) · 시간이 그보다 앞서면 시간으로(끝날 때 결승선) · 시간 없는 판은 400점에 85% 까지 가서 거기서 순위 싸움 */
  rrLead(top){ const c=this.cfg(); if(this.noLimit()) return Math.max(0.02, Math.min(0.85, top/400*0.85));
    const el=Math.max(0.02, Math.min(1, 1-this.left()/((c.dur||180)*1000))); return Math.max(el, Math.min(0.6, top/500*0.6)); },
  rrTv(){ const P=this.T().p||{}, au=this.auto(), c=this.cfg(), goal=10, now=this.now(), el=this.rrLead(au ? Math.max(0, ...["r","b"].map(m=>{ const ks=Object.keys(P).filter(k=>P[k].tm===m); return ks.length ? ks.reduce((a,k)=>a+(P[k].sc|0), 0)/ks.length : 0; })) : Math.max(0, ...Object.keys(P).map(k=>P[k].sc|0)));
    let L;
    if(au){ const a=this.runTeams(P), top=Math.max(1, a.r.a, a.b.a);
      L=["b","r"].map(m=>{ const ks=Object.keys(P).filter(k=>P[k].tm===m), tk=ks.slice().sort((x,y)=>(P[y].sc|0)-(P[x].sc|0))[0];
        return {k:m, n:this.AUTO_T[m].e+" "+this.AUTO_T[m].n, e:this.AUTO_T[m].e, c:m==="r"?"#ff4a5a":"#3d8bff", ch:(tk && P[tk].c)||"hero", tp:goal*el*(a[m].a/top), sc:Math.round(a[m].a), kids:ks.map(k=>({n:P[k].n, ch:P[k].c, sc:P[k].sc|0}))}; }); }
    else { const R=this.rankOf(P).slice(0,5), top=Math.max(1, ...R.map(k=>P[k].sc|0));
      L=R.slice().sort().map((k,i)=>({k:"k"+k, n:P[k].n, e:"🏃", c:this.FRC[i%this.FRC.length], ch:P[k].c||"hero", tp:goal*el*((P[k].sc|0)/top), sc:P[k].sc|0, kids:[]})); }
    const key=L.map(l=>l.k).join("|"), o=FlagRun.o;
    if(!L.length) return this.frClose();
    if(!(o && o.bt===this && o._key===key)){ const keepP={}; if(o && o.bt===this) o.L.forEach(T=>{ keepP[T.k]=T.p; });
      L.forEach(l=>{ l.p = keepP[l.k]!=null ? keepP[l.k] : l.tp*0.9; });
      FlagRun.open({bt:this, _key:key, tv:true, fixed:true, ext:true, room:this.room, title:au ? "워드 게이트 레이스 · 빨강 vs 파랑" : "워드 게이트 레이스", goal, end:this.noLimit() ? 0 : Date.now()+this.left(), L, boxes:[],
        mvp:()=>{ const Q=this.T().p||{}; return Object.keys(Q).map(k=>({n:Q[k].n, sc:Q[k].sc|0, e:au ? ((this.AUTO_T[Q[k].tm]||{}).e||"🏃") : "🏃"})); },
        onX:()=>{ if(confirm("레이스를 끝낼까요?")) this.hostAct("end"); }}); }
    const O=FlagRun.o; O.end=this.noLimit() ? 0 : Date.now()+this.left(); if(!O.end){ const ft=$("frTime"); if(ft && !ft._nl){ ft._nl=1; ft.textContent="🏁 선생님이 끝낼 때까지"; } }   /* (v668) 시간 없는 판에 「59:49」가 보이던 것 */
    const pv=this._rrPv||(this._rrPv={});
    L.forEach(l=>{ const T=FlagRun.T(l.k); if(!T) return; T.tp=l.tp; T.sc=l.sc; T.kids=l.kids; T.v=0.03+Math.min(0.06, Math.max(0, (l.sc-(pv[l.k]||l.sc))/40)); pv[l.k]=l.sc; });
    Object.keys(P).forEach(k=>{ const was=(this._rrS||(this._rrS={}))[k], sc=P[k].sc|0; this._rrS[k]=sc; if(was!=null && sc>was+30){ const t=au ? P[k].tm : "k"+k; if(FlagRun.T(t)) FlagRun.feed(t, P[k].n, sc-was, 0); } }); },
  /* (v342) 사용자: 배틀·깃발 레이스도 캐릭터 — 이모지 대신 고른 캐릭터의 걷기 그림(옆모습 6칸)이 트랙을 달림 */
  /* (v409) 사용자: "캐릭터 선택도 못 해" — 레이스·배틀·레이드는 준비 화면 없이 바로 시작 → 기다리는 방에서 고름 (열린 캐릭터만) */
  chRow(){ let L=[]; try{ L=CHARACTERS.filter(c=>Unlock.has(c.id)); }catch(e){} if(L.length<2) return '';
    return '<div class="chRow"><small>🧑 내 캐릭터 고르기</small><div class="chL">'+L.map(c=>'<button class="chB'+(G.char===c.id?' on':'')+'" data-chpick="'+c.id+'">'+this.chr(c.id)+'<span>'+this.esc(c.name)+'</span></button>').join('')+'</div></div>'; },
  setChar(id){ if(!CHARACTERS.some(c=>c.id===id)) return; try{ if(!Unlock.has(id)) return; }catch(e){} G.char=id; try{ setCharacter(id); }catch(e){} try{ const ls=LastSetup.get(); if(ls) LastSetup.save(Object.assign({}, ls, {char:id})); }catch(e){} try{ SFX.select(); }catch(e){}
    const em=(CHARACTERS.find(c=>c.id===id)||{}).emoji||"🙂";
    if(this.role==="kid" && this.room && !this.ended){ try{ FB.update("/battle/"+this.room+"/p/"+this.me, {c:id, e:em}); }catch(e){} try{ this.draw(); }catch(e){} }
    if(Raid.role==="kid" && Raid.room && !Raid.ended){ try{ RaidNet.write("/p/"+Raid.me, {c:id, e:em}, true); }catch(e){} const b=$("rdStage"); if(b) b.dataset.k=""; try{ Raid.drawKid(); }catch(e){} } },
  chr(c, cls, full){ const id=CHARACTERS.some(x=>x.id===c) ? c : null; return id ? '<i class="btChr'+(cls?' '+cls:'')+'" style="background-image:url('+walkImg(id, full || /(^| )big( |$)/.test(cls||""))+')"></i>' : ''; },
  teamChr(t){ const P=this.T().p||{}, ks=Object.keys(P).filter(k=>this.tk(P[k])===t && P[k].c).sort((x,y)=>(P[y].ok|0)-(P[x].ok|0)).slice(0,3);
    return ks.map((k,i)=>this.chr(P[k].c, "n"+i)).join(''); },
  flagHtml(big){ const L=this.teamsOf(), g=this.goal(), st=this.st(), me=(this.T().p||{})[this.me], mt=me && this.tk(me);
    return '<div class="btFlag'+(big?' big':'')+(st.s==="run"?' go':'')+'">'+L.map(a=>{ const pc=Math.min(100, a.p/g*100), bump = a.t===mt && Date.now()-(this._fx||0)<700;
      return '<div class="btLane'+(a.t===mt && this.role==="kid"?' me':'')+(st.win===a.t?' win':'')+(bump?' bump':'')+'"><b class="btLn">'+this.esc(a.name)+'<small>'+a.all+'명</small></b>'
        +'<div class="btLT"><i class="btFin">🏁</i><span class="btRunner" style="left:'+pc.toFixed(1)+'%">'+(this.teamChr(a.t) || '<em>'+a.e+'</em>')+'<u>🚩</u></span></div><em class="btLv">'+(Math.round(a.p*10)/10)+'<small>/'+g+'</small></em></div>'; }).join('')+'</div>'; },
  /* (v351) 사용자 사진: 두 패드가 둘 다 1등 — 한 패드의 실시간 연결이 멈춰 상대 점수가 옛것(36x)이었다 → 끝나면 서버에서 점수를 새로 읽고, 선생님 TV 가 정한 순위(st.fin)가 있으면 그것으로 */
  /* (v410) 📺 중계에 줄 것 — 이름·점수·팀만 */
  castData(){ const st=this.st(), P0=this.T().p||{}, P={}, flag=this.cfg().mode==="flag"; Object.keys(P0).forEach(k=>{ const x=P0[k]; if(x && x.n) P[k]={n:x.n, sc:x.sc|0, tm:this.tk(x)}; });
    let teams=null; try{ if(flag || (this.isRun() && this.auto())){ if(this.isRun()){ const a=this.runTeams(P0); teams=["r","b"].map(m=>({n:this.AUTO_T[m].e+" "+this.AUTO_T[m].n, v:a[m].a})); } else teams=this.teamsOf().map(t=>({n:t.name, v:Math.round((t.p||0)*10)/10})); } }catch(e){}
    let win=""; try{ if(st.s==="end" && st.win) win=Raid.esc(this.tName(st.win)); }catch(e){}
    return {key:this.room+"|"+(st.rnd|0), s:st.s==="count" ? "count" : (st.s||"wait"), P, left:st.s==="run" ? this.left() : null, noLimit:this.noLimit(), dbl:this.dbl(), teams, win, run:this.isRun(), room:this.room}; },
  rankOf(P){ P=P||{}; return Object.keys(P).sort((a,b)=>(P[b].sc|0)-(P[a].sc|0) || (P[a].ng|0)-(P[b].ng|0) || String(a).localeCompare(String(b))); },
  finish(){ if(this.ended || this._finBusy) return; this._finBusy=1;
    const r0=this.st().rnd|0, done=P=>{ this._finBusy=0; if(this.ended || (this.st().rnd|0)!==r0) return; if(P && typeof P==="object") this._finP=P; const fin=this.st().fin; this._finish(fin && fin.r && fin.r.indexOf(this.me)>=0 ? fin.r : this.rankOf(this.T().p)); };
    FB.get("/battle/"+this.room+"/p", true).then(done, ()=>done(null)); },
  _finish(R){ if(this.ended) return; this.ended=true; let CL={miss:"", n:0}; try{ if(this.role==="kid"){ CL=Cls.take(); Cls.bye(CL.n); } }catch(e){}   /* (v656) 🏫 */
    if(R.indexOf(this.me)<0){ const P=Object.assign({}, this.T().p||{}); P[this.me]=Object.assign({n:(this.pick||{}).n}, P[this.me]||{}, {sc:Math.max(((P[this.me]||{}).sc|0), this.sc|0), ng:this.ng|0}); this._finP=P; R=this.rankOf(P); }   // (v359) 사용자: 0등 — 서버 목록에 내가 없어도 내 점수로 자리
    const i=R.indexOf(this.me), key="bt-"+this.room+"-"+(this.st().t0||0);
    try{ if(this.ok+this.ng>0 && this._dy!==key){ this._dy=key; HyDay.add({c:1, cb:1}, null, this.pick); } }catch(e){}   // (v354) 📅 오늘 한 아이
    const flag=this.cfg().mode==="flag", mt=this.tk((this.T().p||{})[this.me]), st0=this.st(), win = flag && (st0.win ? st0.win===mt : (this.teamsOf()[0]||{}).t===mt); this._win=win;
    if(this.isRun() && this.auto()){ const rw=this.runWin(this._finP||null); this._win = !!rw && rw===mt; }   // (v389) 두 팀 달리기: 1인 평균이 높은 팀
    if((this.ok>0 || (this.isRun() && this.sc>0)) && !Wallet.paid(key)){ Wallet.pay(key); this._gems = (flag || (this.isRun() && this.auto())) ? (this._win ? 4 : 3) : 3 + (i===0 ? 2 : i<=2 ? 1 : 0);   /* (v698) ④ 모두 💎3 + 1등 +2 · 2·3등 +1 (예전 5·3·2·1) · 팀 우승 4 · 나머지 3 (예전 2) */ Wallet.addGems(this._gems, "교실 배틀 "+this.room); }   // (v310) 🚩 깃발 레이스: 우승 반 💎4 · 나머지 💎2
    try{ if(Online.on() && !this.isRun() && !Wallet.paid("s"+key) && (Wallet.pay("s"+key), true)) Online.submit({nick:(this.pick.n||"PLAYER").slice(0,10), score:this.sc, diff:"study", rule:"study-battle", stage:i+1, acc:Math.round(this.ok/Math.max(1,this.ok+this.ng)*100), right:this.ok, wrong:this.ng,
      clear:1, end:"battle", set:"교실 배틀 "+(this.cfg().lbl||this.room), secs:Math.round((this.cfg().dur||300)), gems:Wallet.gems(), earned:Wallet.earned(), ver:GAME_VER, miss:CL.miss}); }catch(e){}
    if((flag || (this.isRun() && this.auto())) ? this._win : i===0) try{ confetti(); }catch(e){} this.draw(); },
  loop(){ clearInterval(this.t); this.t=setInterval(()=>this.tick(), 200); },
  tick(){ const st=this.st(), now=this.now(); try{ this.poll(Date.now()); }catch(e){}
    if(this.role==="host"){ if(st.s!=="end" && this._finP) this._finP=null;   // (v359) 끝이 아니면 끝 순위 점수는 안 씀
      { const c=LiveRoom.sync(this, st); if(c && ["start","end","again","shuffle"].indexOf(c)>=0) this.hostAct(c); }   // (v395) 📡 선생님 폰 리모컨
      try{ this.assign(); }catch(e){}   // (v382) 두 팀 대결: 새로 온 아이 팀 정하기
      if(st.s==="count" && now>=st.t0 && !(this._endReq && Date.now()-this._endReq<4000)) FB.update("/battle/"+this.room+"/st", {s:"run"});
      if(this.frOn()){ if(st.s==="run" && this.left()>0) this.frSync(); else this.frClose(); }   // (v392) 📺 속도형 깃발 레이스 TV
      else if(this.isRun() && this.FR){ if(st.s==="run" && this.left()>0) this.rrTv(); else this.frClose(); }   // (v392) 📺 워드 게이트 레이스 TV
      const flag=this.cfg().mode==="flag", top = flag ? this.teamsOf()[0] : null;
      if(st.s==="run" && flag && top && top.p>=this.goal() && !this._won){ this._won=1; FB.update("/battle/"+this.room+"/st", {s:"end", endAt:now, win:top.t}); try{ confetti(); SFX.tone(784,.2,"triangle",.06,1568); }catch(e){} }   // 🚩 먼저 닿은 반
      else if(st.s==="run" && this.left()<=0) FB.update("/battle/"+this.room+"/st", Object.assign({s:"end", endAt:now}, top ? {win:top.t} : {}));
      if(st.s==="end" && !st.fin && !this._finW && now-(st.endAt||now)>=2000){ this._finW=1; const r0=st.rnd|0, room=this.room;   // (v351) 끝나고 2초 — 서버 점수를 새로 읽어 순위를 정해 둠 (아이 패드가 모두 같은 순위)
        FB.get("/battle/"+room+"/p", true).then(P=>{ const s2=this.st(); if(this.room!==room || s2.s!=="end" || (s2.rnd|0)!==r0) return;   /* (v359) 그사이 「한 판 더」 를 눌렀으면 버림 */
          if(P && typeof P==="object"){ this._finP=P; FB.update("/battle/"+room+"/st", {fin:{r:this.rankOf(P), at:Date.now()}}); try{ Cls.bar("battle", room, {P, t0:s2.t0+":"+r0, team:this.cfg().cls||""}, this.cfg().lbl||""); }catch(e){} } }, ()=>{ this._finW=0; }); }
      if(st.s!=="end") try{ Cls.hide(); }catch(e){}
      try{ TvCast.feed(this.castData()); }catch(e){ console.error(e); }   // (v410) 📺 중계
      if(!(FlagRun.o && FlagRun.o.bt===this)) this.draw(); return; }
    if(this.role!=="kid") return;
    if(st.s){ const rn=st.rnd|0; if(this._rnd==null) this._rnd=rn; else if(rn!==this._rnd){ this._rnd=rn; this.ended=false; this._fin=0; this._gems=0; this._x2=0; this._win=0; this._finP=null; this._finBusy=0; this._eq=null; this._lr=null; this._lrT=0; this.sc=0; this.ok=0; this.ng=0; this.streak=0; this.q=null; this.lockTo=0; this._raced=0; try{ RunRace.abort(); }catch(e){} this.draw(); } }   // (v348) 선생님 🔁 한 판 더
    if(G.race && this.isRun() && (st.s==="end" || (this.running() && this.left()<=0))) RunRace.over();   // (v389) 시간 끝 · 선생님이 끝냄 → 러너도 끝
    if(st.s==="end" || (this.running() && this.left()<=0)){ this.frClose(); if(!this._fin) this._fin=Date.now(); if(Date.now()-this._fin>=2500){ this.finish(); return; } this.draw(); return; }
    if(this.frOn()){ if(this.running() && st.s==="run"){ this.frSync(); if(now-(this._ping||0)>20000){ this._ping=now; } return; } this.frClose(); }   // (v392) 🚩 속도형 깃발 레이스   // (v305) 끝나고 2.5초 기다려 다른 아이 마지막 점수까지 받은 뒤 순위·보석
    if(this.isRun()){   // (v389) 🏃 달리기 레이스 — 시작 시간이 되면 러너 출발 · 달리는 동안 점수 보내기·머리 위 순위만 (배틀 화면은 안 그림)
      if(this.running() && this.left()>1500 && !this._raced && !G.race && !G.running && !G.versus) RunRace.start();
      if(G.race){ RunRace.push(); RunRace.badge(); return; }
      if(now-(this._ping||0)>20000 && this.cfg().made){ this._ping=now; FB.update("/battle/"+this.room+"/p/"+this.me, {at:now}); }
      this.draw(); return; }
    if((st.s==="run" || (st.s==="count" && now>=st.t0)) && !this.q){ this.q=this.nextQ(); this.qAt=now; }
    if(this.q && this.q.exq && !this.q.done && this.running() && this.qLeft()<=0) this.timeout();   // (v351) 문제마다 시간
    if(this.q && this.q.exq){ const b=$("btQTi"); if(b){ const l=this.q.done ? 0 : this.qLeft(); b.style.width=(l/(this.q.sec*1000)*100).toFixed(1)+"%"; b.parentNode.classList.toggle("hurry", l<3000); } }
    if(now-(this._ping||0)>20000 && this.cfg().made){ this._ping=now; FB.update("/battle/"+this.room+"/p/"+this.me, {at:now}); }   // (v322) '접속 중' 표시 (같은 이름 막기)
    this.draw(); },
  leave(){ const wasHost=this.role==="host"; try{ Lob4.unlock(); }catch(e){} try{ BtRace.off(); }catch(e){} clearInterval(this.t); this.t=null; this.frClose(); try{ if(this.role==="host") TvCast.stop(); }catch(e){}
    if(this.role==="kid" && this.ended) RaidJoin.saveLast(null);
    if(this.role==="host"){ TvRoom.save(null); const st=this.st(), r=this.room; LiveRoom.end(r);   // (v322) 선생님이 닫으면 = 배틀 끝 · 20초 뒤 방을 지움 (아이 화면은 마지막 모습 그대로)
      if(st.s==="count" || st.s==="run"){ const top=this.cfg().mode==="flag" ? this.teamsOf()[0] : null; FB.update("/battle/"+r+"/st", Object.assign({s:"end", endAt:this.now()}, top ? {win:top.t} : {})); }
      if(st.s) setTimeout(()=>{ try{ FB.set("/battle/"+r, null); }catch(e){} }, 20000); }
    if(this.h) this.h.close(); this.h=null; this._last=null; this.role=null; try{ $("scRaid").classList.remove("on"); }catch(e){} Cls.back(wasHost); },
  screen(){ try{ Lob4.unlock(); }catch(e){} show("scRaid"); $("scRaid").className="screen on btOn "+(this.role==="host"?"rdHostOn":"rdKidOn"); $("rdIn").innerHTML=""; ["rdA","rdB","rdC"].forEach(k=>Raid["_h"+k]=null); },
  lbl(){ const c=this.cfg(); return c.lbl || "교실 배틀"; },
  /* (v353) 사용자: 문제 푸는 동안 상대가 몇 점인지·내가 몇 점인지 안 보여 긴장감이 없음 → 문제 아래에 실시간 순위 (1·2·3등 + 내 앞뒤)
     · 「2등 민준까지 15점!」 · 누가 나를 앞지르면 「⚠️ 서연이 앞질렀어요!」 / 올라가면 「⬆️ 2등으로!」 (2.5초) · 내 점수는 이 기기 것(서버보다 빠름) · 문제 버튼과 다른 칸(rdC)이라 점수가 바뀌어도 버튼은 그대로 */
  liveHtml(){ const P0=this.T().p||{}, P={}, me=this.me; Object.keys(P0).forEach(k=>{ P[k]=Object.assign({}, P0[k]); });
    P[me]=Object.assign({n:(this.pick||{}).n||"나"}, P[me]||{}); P[me].sc=Math.max(P[me].sc|0, this.sc|0);
    const R=this.rankOf(P), i=R.indexOf(me), n=R.length, my=P[me].sc|0, nm=k=>this.esc(String((P[k]||{}).n||"?").slice(0,8)), sc=k=>(P[k]||{}).sc|0;
    if(this._lr!=null && i!==this._lr){ const up=i<this._lr, by=up ? null : R[i-1];   // 같은 점수끼리 자리만 바뀐 것(들어올 때 0점 등)은 알리지 않음
      if(up ? (my>0 && (i===n-1 || my>sc(R[i+1]))) : (by && sc(by)>my)){ this._lrT=Date.now(); this._lrUp=up; this._lrBy=by; if(!up) try{ SFX.tone(330,.08,"square",.03); }catch(e){} } }
    this._lr=i;
    let tip; if(n<2) tip='친구가 들어오면 순위가 보여요';
    else if(i===0){ const g=my-sc(R[1]); tip = g===0 ? '⚡ '+nm(R[1])+' 와(과) 같은 점수! 하나만 더!' : '👑 1등! '+nm(R[1])+' 이(가) '+g+'점 뒤에서 쫓아와요'; }
    else { const a=R[i-1], g=sc(a)-my; tip = g===0 ? '⚡ '+nm(a)+' 와(과) 같은 점수! 하나만 더!' : '🔥 '+i+'등 '+nm(a)+' 까지 <b>'+g+'점</b>!'; }
    const fl = Date.now()-(this._lrT||0)<2500 ? '<div class="btLvFl '+(this._lrUp?'up':'dn')+'">'+(this._lrUp ? '⬆️ '+(i+1)+'등으로 올라갔어요!' : '⚠️ '+(this._lrBy ? nm(this._lrBy)+' 이(가) ' : '')+'앞질렀어요! 지금 '+(i+1)+'등')+'</div>' : '';
    const rows=[...new Set([0,1,2,i-1,i,i+1].filter(x=>x>=0 && x<n))].sort((a,b)=>a-b), top=Math.max(1, sc(R[0]));
    return '<div class="btLive'+(rows.length>3?' two':'')+'">'+fl+'<div class="btLvTip">'+tip+'</div>'+rows.map((j,x)=>(x>0 && j-rows[x-1]>1 ? '<div class="btLvGap">⋯</div>' : '')
      +'<div class="btLvR'+(R[j]===me?' me':'')+'"><i class="lk'+(j<3?j+1:0)+'">'+(j<3?["🥇","🥈","🥉"][j]:(j+1))+'</i><b>'+nm(R[j])+'</b><span><u style="width:'+Math.round(sc(R[j])/top*100)+'%"></u></span><em>'+sc(R[j])+'</em></div>').join('')+'<small class="btLvN">'+n+'명 중 '+(i+1)+'등</small></div>'; },
  /* (v382) 📺 TV — 실시간 소식(누가 몇 점 · 연속) · 1·2·3등 크게 · 마지막 30초 2배 · 끝나면 시상대 */
  feed(){ const P=this.T().p||{}, prev=this._pv||(this._pv={}), now=Date.now(); this._fd=this._fd||[];
    Object.keys(P).forEach(k=>{ const v=P[k].sc|0, o=prev[k]; if(o!=null && v>o) this._fd.unshift({n:P[k].n, d:v-o, sk:P[k].sk|0, at:now, tm:this.tk(P[k])}); prev[k]=v; });
    this._fd=this._fd.filter(x=>now-x.at<9000).slice(0,6); return this._fd; },
  dblHtml(){ return this.dbl() ? '<div class="btDblBig">🔥 마지막 30초 · 점수 2배!</div>' : ''; },
  tvTop(){ const P=this.T().p||{}, R=this.rank(), F=this.feed(), au=this.auto();
    return '<div class="btTv">'+this.dblHtml()+'<div class="btTop3">'+R.slice(0,3).map((k,i)=>'<div class="btT3 p'+(i+1)+'"><span>'+["🥇","🥈","🥉"][i]+'</span>'+(this.chr(P[k].c,'big') || '<i>'+(P[k].e||'🙂')+'</i>')+'<b>'+(au && this.AUTO_T[P[k].tm] ? this.AUTO_T[P[k].tm].e+' ' : '')+this.esc(P[k].n)+'</b><em>'+(P[k].sc|0)+'</em></div>').join('')+'</div>'
      +'<div class="btFeed">'+(F.length ? F.map(x=>'<div class="btFd'+(x.d>=30?' big':'')+'">'+(au && this.AUTO_T[x.tm] ? this.AUTO_T[x.tm].e+' ' : '')+'<b>'+this.esc(x.n)+'</b> +'+x.d+(x.d>=30?' ⚡':'')+(x.sk>=3?' <small>🔥'+x.sk+'연속</small>':'')+'</div>').join('') : '<div class="btFd idle">맞히면 여기에 떠요</div>')+'</div></div>'; },
  podium(){ const P=this.T().p||{}; return '<div class="btPodium">'+this.rank().slice(0,3).map((k,i)=>'<div class="btP p'+(i+1)+'">'+(this.chr(P[k].c,'big') || '<i>'+(P[k].e||'🙂')+'</i>')+'<b>'+this.esc(P[k].n)+'</b><em>'+(P[k].sc|0)+'점</em><span>'+["🥇","🥈","🥉"][i]+'</span></div>').join('')+'</div>'; },
  teamCols(){ const P=this.T().p||{}; return '<div class="btCols">'+["r","b"].map(m=>'<div class="btCol '+m+'"><b>'+this.AUTO_T[m].e+' '+this.AUTO_T[m].n+' <small>'+Object.keys(P).filter(k=>P[k].tm===m).length+'명</small></b><div>'+Object.keys(P).filter(k=>P[k].tm===m).map(k=>'<span>'+(P[k].e||'🙂')+' '+this.esc(P[k].n)+'</span>').join('')+'</div></div>').join('')+'</div>'; },
  bigRoom(){ return '<div class="rdBigRoom"><small>방 번호</small><b>'+this.esc(this.room)+'</b><small>첫 화면 🎮 수업 게임 → 이 번호</small></div>'; },
  miss(){ const P=this.T().p||{}; return RosterMiss.html(this.cfg().cls, Object.keys(P).map(k=>P[k].n)); },
  timerHtml(big){ const st=this.st(), c=this.cfg(), l=this.left(), tot=(c.dur||300)*1000, pc=Math.round(l/tot*100);
    const cd = st.s==="count" ? Math.max(1, Math.ceil((st.t0-this.now())/1000)) : 0;
    return '<div class="btTimer'+(big?' big':'')+(l<=30000 && st.s==="run"?' hurry':'')+'"><b>'+(st.s==="wait"?'⏳ 기다리는 중':st.s==="count"?'시작까지 '+cd:st.s==="end"?'🏁 끝':this.noLimit()?'⏱ 선생님이 끝낼 때까지':'⏱ '+Raid.mmss(l))+'</b><div class="rdHp"><i style="width:'+(st.s==="run"?pc:100)+'%"></i></div></div>'; },
  board(n, big){ const P=this.T().p||{}, R=this.rank(), top=Math.max(1, ...R.map(k=>P[k].sc|0)), c=this.cfg(), now=this.now();
    let teamH='';
    if(c.team && c.mode!=="flag"){ const T=HyBoss.teams(), agg={};   // (v322) 깃발 레이스에서는 '1인 평균 점수' 줄을 안 보임 (깃발 칸과 숫자가 달라 헷갈림) R.forEach(k=>{ const t=P[k].t||"_"; (agg[t]=agg[t]||{s:0,n:0}); agg[t].s+=P[k].sc|0; agg[t].n++; });
      const ks=Object.keys(agg).sort((a,b)=>agg[b].s/agg[b].n-agg[a].s/agg[a].n);
      teamH='<div class="btTeams">'+ks.map((t,i)=>'<span>'+(i===0?'🏆 ':'')+this.esc(T[t]?(T[t].e||"")+" "+T[t].n:"반 없음")+' <b>'+Math.round(agg[t].s/agg[t].n)+'</b><small>1인 평균 · '+agg[t].n+'명</small></span>').join('')+'</div>'; }
    return teamH+'<div class="btBoard'+(big?' big':'')+'">'+R.slice(0,n).map((k,i)=>{ const p=P[k], pc=Math.round((p.sc|0)/top*100), me=k===this.me;
      return '<div class="btRow'+(me?' me':'')+(now-(p.at||0)>60000?' idle':'')+'"><i class="btRk">'+(i<3?["🥇","🥈","🥉"][i]:i+1)+'</i><b>'+this.esc(p.n)+'</b><div class="btTrack'+(this.st().s==="run"?' go':'')+'"><span style="left:'+Math.min(92,pc)+'%">'+(this.chr(p.c) || (p.e||'🏃'))+'</span></div><em>'+(p.sc|0)+'</em></div>'; }).join('')+'</div>'; },
  /* (v738) 📺 대기 화면 v4 — 레이스 · 교실 배틀(개인) · 두 팀 · 반 깃발 */
  lobby4(flag, lag){ const c=this.cfg(), P=this.T().p||{}, ks=Object.keys(P), n=ks.length, run=this.isRun(), au=this.auto(), team=(flag || run) && au, E=x=>this.esc(x);
    const durT=this.noLimit() ? '⏱ 끝낼 때까지' : '⏱ '+Math.round((c.dur||300)/60)+'분', modeT = (au ? '🔴🔵 두 팀' : flag ? '🏫 반 대항' : '🙋 한 명씩')+(run ? '' : c.lvl==="exam" ? ' · 📝 시험처럼' : ' · 🎈 쉽게');
    const rg = run ? (c.rng==="stg" ? Lob4.rng(c.rset||c.set, c.from, c.to) : ((WORD_SETS[c.rset]||{}).label||"")) : (c.words && c.words.length ? '고른 단어 '+c.words.length+'개' : Lob4.rng(c.set, c.from, c.to));
    const title = run ? (au ? '🏃 빨강 vs 파랑 달리기!' : '🏃 단어 게이트 달리기!') : flag ? (au ? '🏫 빨강 vs 파랑 교실 배틀!' : '🚩 반 깃발 레이스!') : '🏫 교실 배틀!';
    const rule = run ? (au ? '들어오면 두 팀으로 저절로 나눠요 · 뜻에 맞는 단어 게이트로 달려요' : '뜻에 맞는 단어 게이트로 달려요 · 머리 위에 내 순위가 떠요')
      : flag ? (au ? '들어오면 두 팀으로 저절로 나눠요 · 팀이 맞힌 만큼 깃발이 앞으로 · 🏁 먼저 '+this.goal()+'칸' : '반마다 깃발 하나 · 반 아이들이 맞힌 만큼 깃발이 앞으로 · 🏁 먼저 '+this.goal()+'칸')
      : '같은 단어로 누가 많이 맞히나 · 맞힐수록 앞으로 달려요';
    Raid.reg("rdA", lag+Lob4.top('📚 오늘 단어 · '+E(rg||this.lbl()), durT+' · '+modeT, 'bt'));
    let body='';
    if(team || flag){ const G={}, T=HyBoss.teams(); if(au){ G.r=[]; G.b=[]; } ks.forEach(k=>{ const t=this.tk(P[k]); (G[t]=G[t]||[]).push(P[k]); });
      const nm=t=>au && this.AUTO_T[t] ? this.AUTO_T[t].e+' '+this.AUTO_T[t].n : T[t] ? ((T[t].e||'🏫')+' '+T[t].n) : '반 없음';
      body='<div class="lb4Tm">'+Object.keys(G).map((t,i)=>(i?'<span class="lb4Vs">VS</span>':'')+'<div class="lb4T '+(au?t:'c'+(i%4))+'">'+(au?'<img src="assets/mg/e/tg_flag'+t+'.webp" alt="">':'')+'<h3>'+E(nm(t))+'<small>'+G[t].length+'명</small></h3><div class="lb4Ks">'+G[t].map(p=>Lob4.face(p)).join('')+'</div></div>').join('')+'</div>'; }
    else body='<div class="lb4Line"><b>🏁 출발선</b><div class="lb4Ks">'+(n ? ks.map(k=>Lob4.face(P[k])).join('') : '<small>아직 아무도 안 들어왔어요</small>')+'</div></div>';
    Raid.reg("rdB", '<div class="lb4">'+Lob4.head(title, rule)+Lob4.code(this.room)+body+'<div class="lb4Sub">'+this.miss()+Cls.last("battle")+'</div></div>');
    Raid.reg("rdC", '<div class="lb4Go"><small><b>'+n+'</b>명 들어왔어요'+(team?' · 늦게 와도 적은 팀으로':'')+'</small><div>'+(team?'<button class="stGo soft" data-bth="shuffle">🔀 섞기</button>':'')+'<button class="stGo big lb4Btn" data-bth="start">'+(run?'▶ 출발 (3·2·1)':'▶ 배틀 시작')+'</button></div></div>'); },
  draw(){ if(!$("rdIn")) return; const st=this.st(), c=this.cfg(), now=this.now(), P=this.T().p||{};
    try{ BtRace.sync(); }catch(e){}   /* (v657) 🏃 달리기 경주 화면 */
    if(this.role==="host"){
      const flag=c.mode==="flag", rt=this.isRun() && this.auto(), qtl=this.isRun() ? "🏃 "+this.runLbl() : c.lvl==="exam" ? "📝 시험처럼 (A·B·C · 문제마다 시간)" : (c.qt||["mean"]).map(x=>this.QT[x]||x).join(" · ");
      const lag = this._poll && (this._pollAt||0) > (this._evAt||0) ? '<span class="btLag">🔄 연결 다시 잡는 중 · 3초마다 새로</span>' : '';
      /* (v738) 📺 기다리는 동안 = 대기 화면 v4 (게임 그림 · 규칙 한 줄 · 방 번호 · 얼굴) · 선생님 단추는 🔒 꾹 */
      Lob4.lock("bt");
      try{ const S=$("scRaid"), wt=st.s==="wait", kc=this.isRun() ? "lb4-rr" : flag ? "lb4-fl" : "lb4-bt"; S.classList.toggle("lb4", wt); ["lb4-rr","lb4-fl","lb4-bt","lb4-rd"].forEach(k=>S.classList.toggle(k, wt && k===kc)); }catch(e){}
      if(st.s==="wait"){ this.lobby4(flag, lag); return; }
      Raid.reg("rdA", lag+'<div class="rdTop"><span class="rdRoom big">'+(this.isRun()?(this.auto()?'🏃 달리기 · 🔴🔵 두 팀':'🏃 달리기 레이스'):flag?(this.auto()?'🔴🔵 두 팀 대결':'🚩 반 깃발 레이스'):'🏫 교실 배틀')+' · 방 번호 <b>'+this.esc(this.room)+'</b></span><span class="rdMe">'+this.esc(this.lbl())+' · '+Math.round((c.dur||300)/60)+'분'+(flag?' · 목표 1인 '+this.goal()+'개':'')+'<br><small>'+this.esc(qtl)+'</small></span></div>'+this.timerHtml(true));
      if(flag){ const L=this.teamsOf(), W=L.find(a=>a.t===st.win)||L[0];
        const au=this.auto();
        Raid.reg("rdB", st.s==="wait" ? '<div class="rdWait">'+this.bigRoom()+'<b>들어온 아이 '+Object.keys(P).length+'명</b>'+(au?'':this.miss())+'<p>'+(au?'들어오면 빨강·파랑 팀으로 자동으로 나눠요 · 팀 정답 합 ÷ 푼 아이 수 = 깃발이 가는 칸':'반마다 깃발 하나! 반 아이들 정답 합 ÷ 푼 아이 수 = 깃발이 가는 칸')+' · 먼저 🏁 '+this.goal()+'칸에 닿는 '+(au?'팀':'반')+'이 우승</p>'+(au ? this.teamCols() : '<div class="rdPeople">'+Object.keys(P).map(k=>'<span>'+(P[k].e||'🙂')+' '+this.esc(P[k].n)+'</span>').join('')+'</div>')+Cls.last("battle")+'</div>'+this.flagHtml(true)
          : st.s==="end" ? (W ? '<div class="btWin">🏆 '+this.esc(W.name)+' 우승!</div>' : '')+this.flagHtml(true)+this.podium()+this.board(12, false)
          : this.dblHtml()+this.flagHtml(true)+'<div class="btTvRow">'+this.tvTop()+this.board(12, false)+'</div>');
      } else
      Raid.reg("rdB", st.s==="wait" ? '<div class="rdWait">'+this.bigRoom()+'<b>들어온 아이 '+Object.keys(P).length+'명</b>'+(rt ? '<p>들어오면 빨강·파랑 팀으로 자동으로 나눠요 · 팀 점수 = 1인 평균</p>'+this.teamCols() : '<div class="rdPeople tcLine go">'+Object.keys(P).map(k=>'<span>'+(this.chr(P[k].c)||(P[k].e||'🙂'))+'<b>'+this.esc(P[k].n)+'</b></span>').join('')+'</div>')+this.miss()+Cls.last("battle")+'</div>'   /* (v410) 📺 들어온 아이 캐릭터가 제자리 걸음 */
        : st.s==="end" ? (rt ? this.runWinHtml() : '')+this.podium()+this.board(30,true)
        : BtRace.tv ? this.dblHtml()   /* (v657) 🏃 달리는 중 = 트랙이 순위·점수·소식을 다 보여 줌 */
        : (rt ? this.runBar(true) : '')+this.tvTop()+this.board(30, true));
      Raid.reg("rdC", '<div class="rdCtl">'+(st.s==="wait"?((flag || this.isRun()) && this.auto() ? '<button class="stGo soft" data-bth="shuffle">🔀 팀 다시 섞기</button>' : '')+'<button class="stGo big" data-bth="start">'+(this.isRun()?'▶ 레이스 시작 (3·2·1)':'▶ 배틀 시작 (3·2·1)')+'</button><p class="rdHint">아이들: 첫 화면 🎮 수업 게임 → 방 번호 '+this.esc(this.room)+'</p>'
        : st.s==="end" ? '<button class="stGo" data-bth="again">🔁 같은 설정으로 한 판 더</button><button class="stGo soft" data-bt="leave">닫기</button><p class="rdHint">한 판 더: 아이들은 그대로 이 방에서 기다려요 (방 번호 다시 안 쳐도 돼요)</p>' : '')+'</div>');   /* (v738) 달리는 중 「🏁 지금 끝내기」는 🔒 꾹 메뉴로 */
      return; }
    if(this.role!=="kid") return;
    try{ $("scRaid").classList.toggle("btPad", !this.isRun() && c.mode!=="flag"); }catch(e){}   /* (v665) 패드 큰 화면 + 성 테마 UI = 점수 배틀만 */
    const R=this.rank(), my=R.indexOf(this.me)+1, myT=this.tk(P[this.me]);
    Raid.reg("rdA", '<div class="rdTop"><button class="rdX" data-bt="leave">✕</button><span class="rdRoom">'+(this.isRun()?'🏃 ':'🏫 ')+this.esc(this.lbl())+'</span><span class="rdMe">'+(myT!=="_" && (c.mode==="flag" || (this.isRun() && this.auto())) ? '<i class="btMyT">'+this.esc(this.tName(myT).split(" ")[0])+'</i> ' : '')+this.esc(this.pick.n)+' · <b>'+this.sc+'점</b>'+(my?' · '+my+'등':'')+'</span></div>'+this.timerHtml());
    let h='';
    if(this.ended){ const fl=c.mode==="flag", rt=this.isRun() && this.auto();
      h='<div class="rdEnd"><div class="rdEndT">'+(fl ? (this._win?'🚩 우리 반 우승!':'🚩 잘 달렸어요!') : rt ? (this._win?'🏆 우리 팀 승리!':'🏁 잘 달렸어요!')+' <small>'+my+'등</small>' : my===1?'🥇 1등!':my===2?'🥈 2등!':my===3?'🥉 3등!':'🏁 '+my+'등')+'</div>'+(fl?this.flagHtml(false):rt?this.runBar(false):'')+'<div class="stStat"><div><b>'+this.sc+'</b><small>점수</small></div><div><b>'+this.ok+'</b><small>맞힘</small></div><div><b>'+Math.round(this.ok/Math.max(1,this.ok+this.ng)*100)+'%</b><small>정답률</small></div></div>'
        +(this._gems?'<div class="stGem">💎 +'+this._gems+'</div>':'')+this.board(5)+'<button class="stGo" data-bt="leave">나가기</button></div>'; }
    else if(st.s==="wait" || !st.s) h='<div class="rdWait">'+((c.mode==="flag" || (this.isRun() && this.auto())) && myT!=="_" ? '<div class="btMyTeam '+myT+'">나는 '+this.esc(this.tName(myT))+'!</div>' : '')+'<b>선생님이 시작하면 바로 시작해요</b><p>'+this.esc(this.lbl())+' · '+(this.noLimit()?'선생님이 끝낼 때까지 ':Math.round((c.dur||300)/60)+'분 동안 ')+(this.isRun()?'달리면서 많이 맞히기! 🏃 (머리 위에 지금 순위가 보여요)':'많이 맞히기!')+'</p><div class="rdPeople">'+Object.keys(P).map(k=>'<span>'+(P[k].e||'🙂')+' '+this.esc(P[k].n)+'</span>').join('')+'</div>'+this.chRow()+'</div>';
    else if(st.s==="count" && now<st.t0) h='<div class="btCount">'+Math.max(1, Math.ceil((st.t0-now)/1000))+'</div>';
    else if(this.isRun()) h = this._raced ? '<div class="rdWait"><b>🏁 '+(this.left()>8000 ? '앗, 넘어졌어요!' : '다 달렸어요!')+'</b><p>점수 '+this.sc+(this.left()>8000 ? ' — 아직 시간이 있어요' : ' · 친구들이 끝날 때까지 기다려요')+'</p>'+(this.left()>8000 ? '<button class="stGo" data-btrerun="1">🏃 다시 달리기 <small>(점수 이어서)</small></button>' : '')+'</div>'+(this.auto()?this.runBar(false):'')+this.board(30) : '<div class="btCount">🏃</div>';   // (v389)
    else if(this.q){ const q=this.q, lock=now<this.lockTo, E=x=>this.esc(x);
      const pr = q.t==="flash" ? '<div class="stEn btFlash">'+E(dispEn(q.w.en))+'</div>' : q.t==="lsp" ? '<button class="btLsn" data-btsay="'+E(q.w.en)+'">🔊 다시 듣기</button>' : q.t==="k2e"||q.t==="spell" ? '<div class="stKo big">'+E(q.w.ko)+'</div>' : q.t==="sent" && q.st ? (q.opic && q.w.emoji ? '<div class="btPic sm">'+emoHtml(q.w.emoji)+'</div>' : '')+'<div class="stSent">'+E(q.st.pre)+'<u>&nbsp;</u>'+E(q.st.post)+'</div>'+(q.exq && q.st.ko && !q.noKo ? '<div class="stSentKo">'+E(q.st.ko)+'</div>' : '') : q.t==="def" ? '<div class="stDef">'+E(q.d)+'</div>'
        : q.t==="gap" ? '<div class="stKo">'+E(q.w.ko)+'</div><div class="stEn btGap">'+E(q.gap).replace("_",'<u>?</u>')+'</div>' : q.t==="ox" ? '<div class="stEn">'+E(q.w.en)+'</div><div class="stKo big">= '+E(q.ko)+' ?</div>'
        : (q.t==="pic" || q.t==="opic") && q.w.emoji ? '<div class="btPic">'+emoHtml(q.w.emoji)+'</div>'
        : q.t==="talk" && q.tk ? (q.opic && q.w.emoji ? '<div class="btPic sm">'+emoHtml(q.w.emoji)+'</div>' : '')+(q.tk.sit ? '<div class="stSit">📍 '+E(q.tk.sit)+'</div>' : '')+'<div class="stTalk">'+[0,1].map(k=>'<p><b>'+"AB"[k]+'</b><span>'+(k===q.tk.k ? E(q.tk.pre)+'<u>&nbsp;</u>'+E(q.tk.post) : E(q.tk.lines[k]))+'</span></p>').join('')+'</div>'
        : q.t==="sent2" && q.sts ? q.sts.map(x=>'<div class="stSent s2">'+E(x.pre)+'<u>&nbsp;</u>'+E(x.post)+'</div>').join('') : q.t==="lsn" || q.t==="listen" ? '<button class="btLsn" data-btsay="'+E(q.w.en)+'">🔊 다시 듣기</button>' : '<div class="stEn">'+E(dispEn(q.w.en))+'</div>';
      const kq = (q.exq && q.ab ? '<b class="btAB ab'+q.ab+'">'+q.ab+'</b> ' : '')+({e2k:'뜻을 골라요', spell:'올바른 철자를 골라요', gap:'빈칸에 들어갈 글자', ox:'맞으면 ⭕ 틀리면 ❌', pic:'그림에 맞는 영어', opic:'그림에 맞는 영어', talk:'💬 빈칸에 들어갈 단어', sent:'📝 빈칸에 들어갈 단어', sent2:'📝 두 빈칸에 똑같이 들어갈 단어', lsn:'듣고 뜻을 골라요', listen:'🔊 듣고 영어를 골라요', flash:'👀 잠깐 보이는 단어의 뜻은?', lsp:'🔊 듣고 올바른 철자'}[q.t] || '영어로 골라요')
        +(q.zap ? ' <em class="btZap">⚡ 번개 문제 · 점수 3배</em>' : this.dbl() ? ' <em class="btDbl">🔥 2배 타임</em>' : '');
      const right = k => q.ans!=null ? k===q.ans : q.opts[k].en===q.w.en;
      h=(c.mode==="flag" ? this.flagHtml(false) : '')+'<div class="rdQ'+(q.zap?' zap':'')+(/^(talk|sent|sent2|def)$/.test(q.t)?' txt':'')+'"><div class="rdQK">'+kq+(this.streak>=2?' <em>🔥 '+this.streak+'연속</em>':'')+'</div>'+(q.exq ? '<div class="btQT"><i id="btQTi"></i></div>' : '')+'<div class="rdPr">'+pr+'</div><div class="rdOpts'+(q.t==="ox"?' ox':q.t==="gap"?' gap':'')+'" id="rdOpts">'
        +q.opts.map((o,k)=>'<button class="stOpt'+(q.done?(right(k)?' ok':k===q.pick?' bad':''):'')+'" data-btk="'+k+'">'+E(q.lab ? q.lab[k] : q.t==="e2k" ? o.ko : dispEn(o.en))+'</button>').join('')+'</div>'
        +(q.done && !q.ok ? '<div class="rdRes bad">'+(q.to ? '⏰ 시간 끝! ' : '')+'정답: '+E(dispEn(q.w.en))+' = '+E(q.w.ko)+(lock?' · 잠깐 쉬어요':'')+'</div>' : q.done && q.ok && q.gain ? '<div class="rdRes ok btGain">+'+q.gain+(q.zap?' ⚡3배':'')+(q.x2?' · 🎁 2배':'')+(q.fast?' · 빠름 +1':'')+(q.chest==="p"?' · <b class="btChest">🎁 +5</b>':q.chest==="x2"?' · <b class="btChest">🎁 다음 정답 2배!</b>':'')+'</div>' : '')+'</div>';
      if((q.t==="lsn" || q.t==="lsp" || q.t==="listen") && !q._said){ q._said=1; try{ DexDet.say(q.w.en); }catch(e){} } }
    Raid.reg("rdB", h); Raid.reg("rdC", this.q && !this.ended && this.running() && c.mode!=="flag" ? this.liveHtml() : ""); try{ this.padFit(); }catch(e){} },
  /* (v665) 패드 큰 화면: 긴 낱말·긴 보기는 글자를 줄여 칸 안에 (새로 그려졌을 때만 한 번) */
  /* (v668) 긴 글 문제(💬 대화 · 📝 문장 · 뜻풀이)가 보기 단추에 가려지던 것 — 사용자 사진: 패드에서 B 문장 위에 보기가 겹침 「확보 안 했다는 뜻이지」
     글(.rdPr)이 제 자리를 넘으면: 그림 이모지 숨김 → 글 크기를 조금씩 줄임 (패드 1.4배 → 최소 0.9배 · 휴대폰 1 → 0.76) · 휴대폰은 먼저 위 달리기 띠를 낮춤(btTight) */
  /* (v715) 사용자 사진(옛 아이패드 세로 · 친구 7명 = 순위 두 칸): 「그림이 없는데?」 — A 「그림에 맞는 영어」인데 그림 칸이 모자라 위 규칙이 그림을 숨겼음(문제 = 그림뿐인데)
     → 그림 문제(pic·opic)는 그림을 절대 숨기지 않음 · 패드도 그림 문제면 먼저 위 달리기 띠를 낮춤(그 배틀 동안 그대로 — 문제마다 띠가 오르내리지 않게) · 그래도 모자라면 그림만 작게 (패드 .5배까지) */
  qFit(S, B){ const pad0=S.classList.contains("btPad") && innerWidth>=700 && innerHeight>=700; if(!pad0 || S._ptR!==this.room) S.classList.remove("btTight"); const Q=B.querySelector(".rdQ"); if(!Q) return; const P=Q.querySelector(".rdPr"), O=Q.querySelector(".rdOpts"); if(!P || !O || !O.children.length) return;
    const kids=[...P.children].filter(e=>!e.matches(".stEn,.stKo,.btLsn")); if(!kids.length) return;   /* 낱말 하나짜리 = 아래 글자 줄이기가 맡음 */
    const pad=pad0, land=innerWidth>innerHeight, pic=P.querySelector(".btPic"), picQ=!!pic && !pic.classList.contains("sm"), z0=pad?1.4:1, zMin=picQ ? (pad?.7:.5) : pad?.9:.76;
    kids.forEach(e=>{ e.style.zoom=""; }); if(pic) pic.style.display="";
    const over=()=>{ const pr=P.getBoundingClientRect(), qr=Q.getBoundingClientRect(), or=[...O.children].map(x=>x.getBoundingClientRect()), pb=parseFloat(getComputedStyle(Q).paddingBottom)||0;
      let top=1e9, bot=-1e9; [...P.children].forEach(e=>{ const r=e.getBoundingClientRect(); if(r.height>0){ top=Math.min(top, r.top); bot=Math.max(bot, r.bottom); } });
      const oTop=Math.min(...or.map(r=>r.top)), oBot=Math.max(...or.map(r=>r.bottom));
      if(pad && land) return top<pr.top-1 || bot>Math.min(pr.bottom, qr.bottom-pb)+1;
      if(pad) return bot>oTop+1 || oBot>qr.bottom-pb+2 || top<pr.top-1 || Q.scrollHeight>Q.clientHeight+2;
      return S.scrollHeight>S.clientHeight+1 || bot>oTop+1; };
    if(!over()) return;
    if(!S.classList.contains("btTight") && (!pad || picQ)){ S.classList.add("btTight"); if(pad) S._ptR=this.room; if(!over()) return; }   /* 패드 글 문제는 예전처럼 글만 줄임 (v668) */
    let z=z0; for(let n=0; n<20 && over(); n++){ if(n===2 && pic && !picQ){ pic.style.display="none"; if(!over()) break; } if(z<=zMin) break; z=Math.max(zMin, z-z0*.05); kids.forEach(e=>{ e.style.zoom=z; }); }
    if(over() && pic && !picQ) pic.style.display="none"; },
  padFit(){ const S=$("scRaid"), B=$("rdB"); if(!S || !B) return; const k=B.firstElementChild; if(!k || B._pf===k) return; B._pf=k;
    try{ this.qFit(S, B); }catch(e){}
    if(innerWidth<700 || innerHeight<700){ if(k.classList.contains("rdEnd")) try{ Raid.endFit(S, k); }catch(e){} return; }   /* (v666) 휴대폰 가로 끝 화면 68px 스크롤 */
    if(!S.classList.contains("btPad")) return;
    B.querySelectorAll(".rdPr > .stEn, .rdPr > .stKo").forEach(e=>{ e.style.fontSize=""; const P=e.parentNode, en=e.classList.contains("stEn"); let f=parseFloat(getComputedStyle(e).fontSize)||64, n=0;
      if(en) e.style.whiteSpace="nowrap"; while((en ? e.scrollWidth>P.clientWidth+1 : e.offsetHeight>f*2.6) && f>30 && n++<10){ f=Math.floor(f*.9); e.style.fontSize=f+"px"; } e.style.whiteSpace=""; });
    B.querySelectorAll(".rdOpts .stOpt").forEach(b=>{ b.style.fontSize=""; let f=parseFloat(getComputedStyle(b).fontSize)||27, n=0; while((b.scrollHeight>b.clientHeight+1 || b.scrollWidth>b.clientWidth+1) && f>15 && n++<8){ f=Math.floor(f*.9); b.style.fontSize=f+"px"; } }); }
};
addEventListener("click", e=>{ const t=e.target; if(!t || !t.closest || !t.closest("#scRaid") || !Battle.role) return;
  const k=t.closest("[data-btk]"); if(k){ Battle.answer(+k.dataset.btk); return; }
  const sy=t.closest("[data-btsay]"); if(sy){ try{ DexDet.say(sy.dataset.btsay); }catch(er){} return; }
  const h=t.closest("[data-bth]"); if(h){ Battle.hostAct(h.dataset.bth); return; }
  if(t.closest("[data-bt='leave']")){ const s=Battle.st().s; if(Battle.role==="host" && (s==="run" || s==="count") && !confirm("배틀을 끝내고 닫을까요?")) return; Battle.leave(); return; }   // (v322) 닫으면 끝
});
try{ HYMOD.ran("cls"); }catch(e){}
