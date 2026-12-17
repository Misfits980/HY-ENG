"""(v754 P2 2-2 I 도우미) 살아 있는 setInterval · EventSource(Firebase 듣기) · window/document 리스너 수를 세는 init script
   쓰는 법: from listen_count import COUNT_INIT, counts  →  await ctx.add_init_script(COUNT_INIT) · c = await counts(pg)
   (시험 페이지 안에서만 바꿈 · 저장소 파일은 그대로)"""
COUNT_INIT = r"""(()=>{ if(window.__cnt) return; const live=new Map(); const si=window.setInterval, ci=window.clearInterval, ct=window.clearTimeout;
  window.setInterval=function(f,t){ const a=[].slice.call(arguments); const h=si.apply(window,a); let s=''; try{ s=(new Error().stack||'').split('\n').slice(2,3).join(' ').trim(); }catch(e){} live.set(h,{t:t|0,s}); return h; };
  window.clearInterval=function(h){ live.delete(h); return ci.call(window,h); };
  window.clearTimeout=function(h){ live.delete(h); return ct.call(window,h); };
  const ES=window.EventSource; let es=0, esAll=0; if(ES){ const W=function(u,o){ const e=new ES(u,o); es++; esAll++; const c=e.close.bind(e); e.close=function(){ if(!e.__c){ e.__c=1; es--; } return c(); }; return e; }; W.prototype=ES.prototype; W.CONNECTING=0; W.OPEN=1; W.CLOSED=2; window.EventSource=W; }
  const ael=EventTarget.prototype.addEventListener, rel=EventTarget.prototype.removeEventListener; let L=0; const seen=new WeakMap();
  EventTarget.prototype.addEventListener=function(ty,fn,o){ if((this===window||this===document) && fn){ let m=seen.get(this); if(!m){ m=new Map(); seen.set(this,m); } const k=ty+'|'+(o&&o.capture?1:(o===true?1:0)); let st=m.get(k); if(!st){ st=new Set(); m.set(k,st); } if(!st.has(fn)){ st.add(fn); L++; } } return ael.apply(this,arguments); };
  EventTarget.prototype.removeEventListener=function(ty,fn,o){ if((this===window||this===document) && fn){ const m=seen.get(this); const k=ty+'|'+(o&&o.capture?1:(o===true?1:0)); const st=m && m.get(k); if(st && st.delete(fn)) L--; } return rel.apply(this,arguments); };
  window.__cnt=()=>{ const by={}; live.forEach(x=>{ const k=x.t+'ms '+x.s.replace(/^at\s+/,'').replace(/\(?https?:\/\/[^/]+\//,'').slice(0,90); by[k]=(by[k]||0)+1; }); return {iv:live.size, es, esAll, L, by}; };
})();"""

async def counts(pg):
    return await pg.evaluate("()=>window.__cnt ? window.__cnt() : null")
