/* (v753 P1-C) adm753 part_C 가 부름 — proto/town-eco.js 를 노드에서 가짜 전역으로 돌려 🪙 코인 편지함(TECO.inbox → addCoin · 토스트 한 번)만 봄 (3D 없이)
   node adm753_teco.js <town-eco.js> → JSON 한 줄 */
const fs=require("fs"), vm=require("vm");
const src=fs.readFileSync(process.argv[2]||__dirname+"/../../proto/town-eco.js", "utf8");
const LS={}, toasts=[], later=[];
const ctx={console:{log(){}, error(){}, warn(){}}, Math, JSON, Date, isFinite, Number, String, Object, Array, parseInt, parseFloat,
  setTimeout:(f, ms)=>{ later.push([ms|0, f]); return later.length; }, clearTimeout(){}, setInterval(){ return 0; }, clearInterval(){},
  localStorage:{getItem:k=>k in LS ? LS[k] : null, setItem:(k,v)=>{ LS[k]=String(v); }, removeItem:k=>{ delete LS[k]; }},
  store:(k,v)=>{ if(v===undefined){ const x=LS[k]; try{ return x==null ? null : JSON.parse(x); }catch(e){ return x; } } LS[k]=JSON.stringify(v); },
  toast:t=>toasts.push(String(t)), $:()=>null, addEventListener(){}, navigator:{webdriver:true}, WAL:{on:true}, PAD:{}, bait:0, setBait(v){ ctx.bait=Math.max(0, Math.min(20, v|0)); },
  document:{getElementById:()=>null, querySelector:()=>null, querySelectorAll:()=>[], addEventListener(){}, createElement:()=>({style:{}, classList:{add(){}, remove(){}, toggle(){}}, appendChild(){}, addEventListener(){}, setAttribute(){}}), body:{appendChild(){}}}};
ctx.window=ctx;
let T=null, stubs=[];
for(let i=0;i<80;i++){ try{ vm.createContext(ctx); vm.runInContext(src+"\n;this.__T=TECO;", ctx); T=ctx.__T; break; }
  catch(e){ const m=String(e && e.message).match(/^(\w+) is not defined/); if(!m) { console.log(JSON.stringify({err:String(e && e.message)})); process.exit(2); } ctx[m[1]]=function(){ return 0; }; stubs.push(m[1]); } }
const run=()=>{ later.sort((a,b)=>a[0]-b[0]); while(later.length){ const [,f]=later.shift(); try{ f(); }catch(e){} } };
run(); toasts.length=0;
const out={stubs:stubs.length};
/* ① 코인만 */
LS["hyeng_town_inbox"]=JSON.stringify({coin:30}); let c0=T.coins(); T.inbox(); run();
out.a={c0, c1:T.coins(), toasts:toasts.splice(0), left:LS["hyeng_town_inbox"]===undefined};
/* ② 미끼 + 코인 (코인 토스트는 미끼 토스트 뒤) */
LS["hyeng_town_inbox"]=JSON.stringify({bait:5, coin:200}); c0=T.coins(); T.inbox(); run();
out.b={add:T.coins()-c0, toasts:toasts.splice(0)};
/* ③ 다시 열기 = 이미 받음 (두 번 안 들어감) */
c0=T.coins(); T.inbox(); run(); out.c={add:T.coins()-c0, toasts:toasts.splice(0).length};
console.log(JSON.stringify(out));
