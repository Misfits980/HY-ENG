/* 🏝 마을 놀이 기록 한 줄 (v787) — 사용자(01-01): 「마이타운에 다른게임들도 업데이트된거랑 관리자모드랑 다 이번에 한번다시해줘」
   예전: 선생님 화면에는 마을에 「있었던 시간」과 코인만 보이고, 아이가 무슨 놀이를 얼마나 했는지는 어디에도 없었음
   지금: 아이 기기가 기록이 바뀌었을 때만 /hy/day/tn/<아이> 에 숫자 한 줄을 올림 → 선생님 관리 👥 아이들 → 🏝 마을
     f = [잡은 종류, 모두 몇 마리, 솜씨 별] · m = [광석 종류, 모두 몇 개] · w = 하늘 타워 가장 높은 층 · x = OX 가장 긴 연속 · g = {놀이:[판 수, 기록]}
   이름 · 반 · 숫자만 (채팅 · 사진 · 위치 없음) · 선생님 기기와 「누구인지 모르는」 공용 패드는 안 올림 · 서버 규칙은 그대로(하루 기록과 같은 자리) */
const TREP=(()=>{
  const S={last:"", at:0, force:false};
  const num=v=>{ v=+v||0; return Math.max(0, Math.min(999999, Math.round(v))); }, O=x=>x && typeof x==="object" && !Array.isArray(x) ? x : {};
  /* 놀이마다 「기록」으로 보여 줄 숫자 하나 (이긴 판 · 최고 점수 …) — 이름은 js/admin.js 의 TN_G */
  const BEST={arena:(b,t)=>t.win, c4:(b,t)=>t.win, card:(b,t)=>t.win, draw:b=>b.best, fruit:b=>b.best, grid:b=>b.st, bowl:b=>b.bw, dart:b=>b.dt3};
  function sum(){ const o={}; try{ const ks=FISH.filter(f=>dex[f.en]), q=O(FR); if(ks.length) o.f=[ks.length, num(Object.values(O(dex)).reduce((a,v)=>a+(+v||0),0)), num(Object.values(q).reduce((a,r)=>a+((r&&r.k)|0),0)), FISH.length]; }catch(e){}
    try{ const c=O(O(mres).c), k=Object.keys(c).filter(x=>c[x]>0); if(k.length) o.m=[k.length, num(k.reduce((a,x)=>a+c[x],0))]; }catch(e){}
    try{ let w=0; try{ w=window.TW2 && TW2.mxOf ? TW2.mxOf() : 0; }catch(e){} Object.values(O(TW.rec)).forEach(d=>{ Object.values(O(d)).forEach(m=>{ if(m && m.fl) w=Math.max(w, m.fl|0); }); }); if(w>0) o.w=num(w); }catch(e){}
    try{ const x=Math.max(+store("hyeng_proto_oxb")||0, window.IPLAY ? IPLAY.S.ox.best|0 : 0); if(x>0){ o.x=num(x); if(x>(+store("hyeng_proto_oxb")||0)) store("hyeng_proto_oxb", x); } }catch(e){}
    try{ const r=O(store("hyeng_proto_mg")), B=O(r.b), T=O(r.t), g={}; Object.keys(BEST).forEach(k=>{ const s=k==="dart"?"bowl":k, b=O(B[s]), t=O(T[s]), p=num(t.play), v=num(BEST[k](b,t)); if(k==="dart" ? v>0 : p>0) g[k]=[k==="dart"?0:p, v]; }); if(Object.keys(g).length) o.g=g; }catch(e){}
    return o; }
  /* 1분마다 (house.html mtLog) + 나갈 때 — 바뀐 것이 없으면 안 보냄 */
  function push(final){ try{ if(navigator.webdriver && !S.force) return false; if(HY_DEVK().teacher) return false; const id=mtId(); if(!id || visiting) return false; const o=sum(), k=id+JSON.stringify(o); if(k===S.last || !Object.keys(o).length) return false; if(!final && Date.now()-S.at<50000) return false; const K=kidInfo(); S.last=k; S.at=Date.now(); o.n=String(K.n||"").slice(0,12); if(K.t) o.t=K.t; o.at=Date.now(); NET.put("/hy/day/tn/"+id, o).catch(()=>{ S.last=""; }); return true; }catch(e){ return false; } }
  return {S, sum, push};
})();
window.TREP=TREP;
