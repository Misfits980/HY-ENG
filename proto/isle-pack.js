/* (v754 P6-4) 🤝 다 같이 채우기 → 🌉 다리 — 시안 M-P6-8 (사용자 「좋아요」)
   부서진 다리 앞 📦 상자에 학원 모두가 물건(🍎 사과 · 🐟 잉어 · 🔩 철)을 넣어요 → 다 차면 다리가 이어지고 🌫 안개 섬 = 「🐾 동물 숲」이 열려요
   · 서버 /hy/isle/pack/<자리>/by/<집 코드> = {n, at, i:{apple:3,…}} — 내 칸만 · 값은 늘기만(규칙) · 30초에 한 번 읽음(상자 가까이 · 창을 연 동안)
   · 다 차면 /hy/isle/pack/<자리>/done = {at, by} 한 번만(규칙) · 이 기기에 기억(hyeng_proto_pack) → 다음에 켤 때 바로 다리
   · 넣은 친구 이름은 다리 옆 판에 남아요(하트) · 보석·코인 보상 없음 · 가방에서 정말 빠짐
   · 화면 글은 한국어(물건 영어 이름은 단어 공부용으로 작게) */
const TPACK=(()=>{
  const DEF={ nw:{nm:"🌫 안개 섬 다리", zone:"🐾 동물 숲", isle:"fog", b:0, need:{apple:30, carp:20, iron:10}} };
  const ORDER=["apple","carp","iron"], CAP=99, KEY="hyeng_proto_pack";
  const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  let S=null; function st(){ if(!S){ S=store(KEY)||{}; } Object.keys(DEF).forEach(k=>{ S[k]=S[k]||{by:{}, done:null, t:0}; }); return S; }
  function sv(){ store(KEY, S); }
  function code(){ try{ return /^[A-Z2-9]{5}$/.test(myCode) ? myCode : ""; }catch(e){ return ""; } }
  function nick(){ try{ return String(kidInfo().n||"친구").slice(0,12); }catch(e){ try{ return String(localStorage.getItem("hyeng_nick")||"친구").slice(0,12); }catch(_){ return "친구"; } } }
  function tot(k){ const s=st()[k], o={}; ORDER.forEach(it=>{ o[it]=0; }); Object.values(s.by||{}).forEach(v=>{ const I=(v && v.i)||{}; ORDER.forEach(it=>{ o[it]+=Math.max(0, I[it]|0); }); }); return o; }
  function full(k){ const t=tot(k), N=DEF[k].need; return ORDER.every(it=>(t[it]|0)>=(N[it]|0)); }
  function done(k){ const s=st()[k]; return !!(s.done || full(k)); }
  function mine(k){ const c=code(), v=(st()[k].by||{})[c]; return (v && v.i) || {}; }
  const MATN={apple:["🍎","사과"], carp:["🐟","잉어"], iron:["🔩","철"]};   /* 그림 = 가방(MAT)과 같게 — 가방에서 본 그 물건 */
  try{ ORDER.forEach(it=>{ const e=(typeof MAT!=="undefined" && MAT[it] && MAT[it].e) || (typeof FISH_BY!=="undefined" && FISH_BY[it] && FISH_BY[it].e); if(e) MATN[it][0]=e; }); }catch(e){}
  function have(it){ try{ return bagCount(it)|0; }catch(e){ return 0; } }
  function take(it, n){ try{ if(typeof FISH_BY!=="undefined" && FISH_BY[it]){ for(let q=0;q<n;q++){ const f=fishOf(it)[0]; if(!f) return q; bag.splice(f.i,1); } saveBag(); try{ updBagBtn(); }catch(e){} return n; }
      const h=mats[it]|0, m=Math.min(h, n); if(m>0){ addMat(it, -m); try{ updBagBtn(); }catch(e){} } return m; }catch(e){ return 0; } }

  /* ── 서버 ── */
  let busy={}, lastLoad={};
  function load(k, force){ const now=Date.now(); if(!force && now-(lastLoad[k]||0)<30000) return Promise.resolve(false); lastLoad[k]=now; if(busy[k]) return busy[k];
    return busy[k]=NET.get("/hy/isle/pack/"+k).then(v=>{ busy[k]=null; const s=st()[k], was=done(k); s.by=(v && v.by && typeof v.by==="object") ? v.by : {}; s.done=(v && v.done) || s.done || null; s.t=now; sv();
        if(!was && done(k)) opened(k); try{ if(el && el.classList.contains("on")) draw(); }catch(e){} return true; }, ()=>{ busy[k]=null; return false; }); }
  function give(k, it, n){ const c=code(); if(!c){ try{ toast("🏝 내 섬 코드가 아직 없어요 — 잠깐 뒤에 다시", 1800); }catch(e){} return 0; }
    const s=st()[k], N=DEF[k].need, t=tot(k), my=Object.assign({}, mine(k)); const room=Math.max(0, (N[it]|0)-(t[it]|0)), capL=CAP-(my[it]|0);
    n=Math.min(n, room, capL, have(it)); if(n<=0) return 0;
    const got=take(it, n); if(got<=0) return 0;
    my[it]=(my[it]|0)+got; const row={n:nick(), at:Date.now(), i:my}; s.by=s.by||{}; s.by[c]=row; sv();
    NET.put("/hy/isle/pack/"+k+"/by/"+c, row).then(()=>{ if(full(k) && !s.done){ const d={at:Date.now(), by:c}; NET.put("/hy/isle/pack/"+k+"/done", d).then(()=>{ s.done=d; sv(); }, ()=>load(k, true)); } }, ()=>{ try{ toast("📡 지금은 서버에 못 적었어요 — 가방에서 뺀 건 이 기기에 남아 있다가 다음에 같이 가요", 2600); }catch(e){} });
    try{ SND.pop(); }catch(e){}
    if(full(k)) opened(k); return got; }

  /* ── 다리 · 새 구역 ── */
  let applied={};
  function apply(k){ if(applied[k]) return false; const M=window.ISLE_MAP; if(!M) return false; const d=DEF[k], b=(M.broken||[])[d.b]; if(!b) return false;
    applied[k]=1; M.links=M.links||[]; const I=(M.isles||[]).find(x=>x.k===d.isle);
    /* 부서진 다리 끝은 섬에 안 닿음 → 섬 가운데 쪽으로 땅 안 1.8칸까지 이음 (다리 양 끝이 땅 안쪽이어야 걸어감) */
    let ex=b[2], ez=b[3]; if(I){ const ux=b[0]-I.cx, uz=b[1]-I.cz, l=Math.hypot(ux,uz)||1; ex=I.cx+ux/l*(I.R-1.8); ez=I.cz+uz/l*(I.R-1.8); I.lock=0; I.nm="🐾 동물 숲"; }
    M.links.push([b[0], b[1], +ex.toFixed(2), +ez.toFixed(2), 2.4]); M.broken=M.broken.filter((x,i)=>i!==d.b);
    return true; }
  function opened(k){ if(!apply(k)) return; try{ toast("🌉 다 채웠어요! 다리가 이어졌어요 — "+DEF[k].zone+" 가 열렸어요 🎉", 3200); }catch(e){} try{ SND.big(); }catch(e){}
    try{ if(typeof place!=="undefined" && typeof PL!=="undefined" && place===PL.isle) ISLE.rebuild(); }catch(e){} }
  function boot(){ Object.keys(DEF).forEach(k=>{ if(done(k)) apply(k); }); }   /* 이 기기에 「다 참」이 남아 있으면 섬을 짓기 전에 다리부터 */

  /* ── 3D: 상자 · 이름 판 · 동물 숲 ── */
  let C=null, B=null, FO=[], tt=0;
  const CT={}; function card(e){ if(CT[e]) return CT[e]; const cv=document.createElement("canvas"); cv.width=cv.height=128; const g=cv.getContext("2d");
    g.beginPath(); g.arc(64,64,60,0,Math.PI*2); g.fillStyle="#f6fff0"; g.fill(); g.lineWidth=7; g.strokeStyle="#4e7a3a"; g.stroke();
    g.font='78px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.textAlign="center"; g.textBaseline="middle"; g.fillText(e, 64, 70);
    const t=new THREE.CanvasTexture(cv); try{ t.encoding=THREE.sRGBEncoding; }catch(er){} return (CT[e]=t); }
  function boxAt(k){ const M=window.ISLE_MAP, d=DEF[k]; const b=(M.broken||[])[d.b] || null; if(b){ const dx=b[2]-b[0], dz=b[3]-b[1], l=Math.hypot(dx,dz)||1; return [b[0]-dx/l*1.6+(-dz/l)*1.9, b[1]-dz/l*1.6+(dx/l)*1.9]; }
    const L=(M.links||[]).slice(-1)[0]; return L ? [L[0]+1.5, L[1]+1.9] : null; }
  const SPOT={};
  function build(ctx){ C=ctx; FO=[]; const M=window.ISLE_MAP; if(!M) return;
    Object.keys(DEF).forEach(k=>{ const d=DEF[k]; let at=null;
      if(!done(k)){ at=boxAt(k); if(!at) return; const g=new THREE.Group(); g.position.set(at[0]+C.OX, 0, at[1]+C.OZ);
        const wood=new THREE.MeshLambertMaterial({color:0xb07a44}), dark=new THREE.MeshLambertMaterial({color:0x6e4423});
        const cr=new THREE.Mesh(new THREE.BoxGeometry(1.1,.8,.8), wood); cr.position.y=.4; cr.castShadow=true; g.add(cr);
        [[0,.82,0,1.16,.08,.86],[0,.4,.41,1.12,.1,.02],[0,.4,-.41,1.12,.1,.02]].forEach(q=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(q[3],q[4],q[5]), dark); m.position.set(q[0],q[1],q[2]); g.add(m); });
        const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:card("📦"), transparent:true, depthWrite:false})); sp.scale.set(.8,.8,1); sp.position.y=1.55; g.add(sp); g.userData.bob=sp;
        C.G.add(g); B=g; SPOT[k]=[at[0]+C.OX, 1.6, at[1]+C.OZ]; }
      else { /* 다리 옆 이름 판 + 동물 숲 */
        const b=(M.links||[]).slice(-1)[0];   /* 이은 다리 = 맨 끝 */
        if(b){ const names=Object.values(st()[k].by||{}).sort((a,c)=>sumI(c)-sumI(a)).slice(0,20).map(v=>String(v.n||"").slice(0,8));
          const cv=document.createElement("canvas"); cv.width=512; cv.height=256; const g2=cv.getContext("2d"); g2.fillStyle="#7a5232"; g2.fillRect(0,0,512,256); g2.fillStyle="#fff3dc"; g2.fillRect(10,10,492,236);
          g2.fillStyle="#5a3a1a"; g2.font='bold 34px "Pretendard","Noto Sans CJK KR",sans-serif'; g2.textAlign="center"; g2.fillText("🌉 다 같이 놓은 다리 ♥", 256, 52);
          g2.font='bold 28px "Pretendard","Noto Sans CJK KR",sans-serif'; for(let r=0;r<4;r++) g2.fillText(names.slice(r*5, r*5+5).join(" · "), 256, 104+r*38);
          const tx=new THREE.CanvasTexture(cv); const pl=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.1), new THREE.MeshBasicMaterial({map:tx, side:THREE.DoubleSide}));
          pl.position.set(b[0]+C.OX+1.6, 1.3, b[1]+C.OZ+1.6); pl.rotation.y=Math.atan2(b[2]-b[0], b[3]-b[1])+Math.PI/2; C.G.add(pl);
          const post=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1.3,6), new THREE.MeshLambertMaterial({color:0x6e4423})); post.position.set(pl.position.x, .65, pl.position.z); C.G.add(post); SPOT[k+"_sign"]=[pl.position.x, 2.1, pl.position.z]; }
        const I=(M.isles||[]).find(x=>x.k===d.isle); if(I){ const gs=forest(); gs.forEach((e,i)=>{ const an=i/gs.length*Math.PI*2+.3, r=3.2+(i%3)*1.6; const x=I.cx+Math.cos(an)*r+C.OX, z=I.cz+Math.sin(an)*r+C.OZ;
            const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:card(e), transparent:true, depthWrite:false})); sp.scale.set(.9,.9,1); sp.position.set(x, 1.1, z); C.G.add(sp); FO.push({s:sp, y:1.1, ph:i*.9}); });
          SPOT[k+"_zone"]=[I.cx+C.OX, 2.4, I.cz+C.OZ]; } } }); }
  function sumI(v){ const I=(v && v.i)||{}; return ORDER.reduce((s,it)=>s+(I[it]|0), 0); }
  function forest(){ /* 내가 모은 단어 손님(이사 온 동물) 그림 — 없으면 처음 보는 동물 몇 마리 */
    let L=[]; try{ const s=GUEST.st(), I=w=>((typeof ISLE_WORDS!=="undefined"?ISLE_WORDS:[]).find(x=>x[0]===w)||[])[2]||(GUEST.D[w]||{}).e; L=Object.keys(s.home||{}).map(I).filter(Boolean); }catch(e){}
    if(L.length<4) L=L.concat(["🦊","🐰","🦌","🐼","🐧","🦉"]).slice(0,6); return L.slice(0,10); }
  function tick(dt){ if(!C || !C.G || !C.G.visible) return false; tt+=dt; let a=false; if(B && B.userData.bob){ B.userData.bob.position.y=1.55+Math.sin(tt*2.4)*.08; a=true; }
    FO.forEach(f=>{ f.s.position.y=f.y+Math.abs(Math.sin(tt*2+f.ph))*.12; }); if(FO.length) a=true;
    /* 상자 가까이면 30초에 한 번 읽음 */
    try{ const hp=hero.g.position; Object.keys(DEF).forEach(k=>{ const p=SPOT[k]; if(p && Math.hypot(hp.x-p[0], hp.z-p[2])<12) load(k); }); }catch(e){}
    return a; }
  function labels(L){ Object.keys(DEF).forEach(k=>{ const d=DEF[k];
    if(SPOT[k] && !done(k)) L.push({k:"pack_"+k, ic:"📦", t:"다 같이 채우기", p:SPOT[k], r:5, act:()=>{ const p=SPOT[k]; try{ walkTo(Math.floor(p[0]+1.2), Math.floor(p[2]+1.2), ()=>open(k)); }catch(e){ open(k); } }});
    if(SPOT[k+"_zone"]) L.push({k:"zone_"+k, ic:"🐾", t:d.zone, p:SPOT[k+"_zone"], r:9}); }); }

  /* ── 창 ── */
  let el=null, cur="nw";
  function sheet(){ if(el) return el; const css=document.createElement("style"); css.textContent=`
#pkP{left:50%;right:auto;width:min(560px,100vw);transform:translate(-50%,105%);padding:0;display:flex;flex-direction:column;max-height:min(84vh,720px);overflow:hidden;background:#fffaf0}
#pkP.on{transform:translate(-50%,0)} #pkP::before{display:none}
#pkP .pHd{flex:none;display:flex;align-items:center;gap:10px;padding:12px 12px 6px} #pkP .pHd .t{flex:1;min-width:0} #pkP .pHd .t>b{display:block;font-size:18px} #pkP .pHd small{display:block;font-size:12.5px;color:var(--sub);line-height:1.4} #pkP .pHd small b{color:var(--ink)}
#pkP .pX{flex:none;width:40px;height:40px;border-radius:50%;border:2.5px solid var(--line2);background:#fff;font-size:16px}
#pkP .pB{flex:1;min-height:0;overflow-y:auto;padding:4px 12px calc(14px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:9px}
#pkP .pR{display:grid;grid-template-columns:46px 1fr auto;align-items:center;gap:8px 10px;padding:10px;border-radius:16px;border:2.5px solid var(--line);background:#fff}
#pkP .pR>i{font-style:normal;font-size:34px;text-align:center} #pkP .pR .nm b{font-size:15px} #pkP .pR .nm small{display:block;font-size:11.5px;color:var(--sub)}
#pkP .pBar{grid-column:2/4;height:12px;border-radius:7px;background:#efe4d2;overflow:hidden} #pkP .pBar s{display:block;height:100%;background:linear-gradient(90deg,#7cd36b,#3fae5a)}
#pkP .pR .bt{display:flex;gap:6px} #pkP .pR .bt button{min-width:52px;min-height:44px;border-radius:14px;border:2.5px solid #3f8f4a;background:#e9f9e4;font:900 15px/1 inherit;color:#2a5f31}
#pkP .pR .bt button:disabled{opacity:.4;border-color:#c9bfae;background:#f6f1e8;color:#9b8f80}
#pkP .pR.ok{border-color:#7cd36b;background:#f3fff0}
#pkP .pWho{font-size:12.5px;color:var(--sub);line-height:1.6;padding:2px 4px} #pkP .pWho b{color:var(--ink)}
#pkP .pDone{padding:14px;border-radius:16px;background:#fff4c9;border:2.5px solid #ffcf4d;text-align:center;font-weight:900}`; document.head.appendChild(css);
    el=document.createElement("div"); el.id="pkP"; el.className="sheet"; document.body.appendChild(el); try{ SHEETS.push("pkP"); }catch(e){}
    el.addEventListener("click", e=>{ if(e.target.closest("[data-px]")){ el.classList.remove("on"); return; } const b=e.target.closest("[data-give]"); if(b && !b.disabled){ const [it, n]=b.dataset.give.split(":"); const g=give(cur, it, +n); if(g>0){ try{ toast(MATN[it][0]+" "+g+"개 넣었어요 — 고마워요! ♥", 1500); }catch(er){} } draw(); } }); return el; }
  function draw(){ const k=cur, d=DEF[k], t=tot(k), my=mine(k), dn=done(k);
    const who=Object.values(st()[k].by||{}).filter(v=>sumI(v)>0).sort((a,c)=>sumI(c)-sumI(a));
    let h='<div class="pHd"><span style="font-size:32px">🤝</span><span class="t"><b>다 같이 채우기 · '+esc(d.nm)+'</b><small>학원 친구들이 모두 같이 모아요 · 다 차면 다리가 이어지고 <b>'+esc(d.zone)+'</b>이 열려요<br>넣은 친구 이름은 다리 옆 판에 남아요 ♥ (보석은 없어요)</small></span><button class="pX" data-px aria-label="닫기">✕</button></div><div class="pB">';
    if(dn) h+='<div class="pDone">🌉 다 채웠어요! 다리가 이어졌어요 — '+esc(d.zone)+'에 가 봐요</div>';
    h+=ORDER.map(it=>{ const N=d.need[it]|0, v=Math.min(N, t[it]|0), hv=have(it), m=my[it]|0, full_=v>=N, room=Math.max(0, N-v);
      const b1=!dn && !full_ && hv>=1 && room>=1, b5=!dn && !full_ && hv>=1 && room>=2;
      return '<div class="pR'+(full_?' ok':'')+'"><i>'+MATN[it][0]+'</i><span class="nm"><b>'+MATN[it][1]+' '+v+' / '+N+'</b><small>'+it+' · 내 가방 '+hv+'개 · 내가 넣은 것 '+m+'개</small></span>'
        +'<span class="bt"><button data-give="'+it+':1"'+(b1?'':' disabled')+'>+1</button><button data-give="'+it+':5"'+(b5?'':' disabled')+'>+5</button></span><span class="pBar"><s style="width:'+Math.round(v/Math.max(1,N)*100)+'%"></s></span></div>'; }).join("");
    h+='<div class="pWho">'+(who.length ? '넣은 친구 '+who.length+'명: '+who.slice(0,12).map(v=>'<b>'+esc(String(v.n||"친구").slice(0,8))+'</b> '+sumI(v)).join(" · ")+(who.length>12?' …':'') : '아직 아무도 안 넣었어요 — 첫 번째로 넣어 볼까요?')+'</div>';
    el.innerHTML=h+'</div>'; }
  function open(k){ cur=k||"nw"; sheet(); draw(); el.classList.add("on"); load(cur, true).then(()=>{ try{ if(el.classList.contains("on")) draw(); }catch(e){} }); }
  return {DEF, st, tot, full, done, mine, give, load, apply, boot, build, tick, labels, open, SPOT};
})();
window.TPACK=TPACK;
