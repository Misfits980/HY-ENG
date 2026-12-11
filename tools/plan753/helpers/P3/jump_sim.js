// (v753 P3 S7a) 튄 거리 지표(mgnet714 ④)가 「툭툭」(예전 lerp dt×12) 과 지금 MG.track 을 얼마나 가르는지 — 계산만 (브라우저 없음) · node jump_sim.js
const fs=require('fs'); const src=fs.readFileSync(require('path').join(__dirname,'../../../../proto/mg-core.js'),'utf8');
const a=src.indexOf('function track(o)'), b=src.indexOf('const angD=');
const angSrc=src.slice(b, src.indexOf('\n', b));
const track=new Function(angSrc+'\n'+src.slice(a,b)+'\nreturn track;')();
function run(mode, seed, jit){ let s=seed; const rnd=()=>{ s=(s*9301+49297)%233280; return s/233280; };
  const X=t=>3*Math.sin(t/1000*Math.PI/2); const pk=[]; for(let st=0; st<8000; st+=150){ const lat=(rnd()<.06?600:60+rnd()*jit); pk.push([st+lat, st, X(st)]); } pk.sort((p,q)=>p[0]-q[0]);
  const T=track(); let i=0, x=null, lx=null, lt=0, J=[], tx=0; const off=100000;
  for(let now=500; now<8000; now+=16.7){ while(i<pk.length && pk[i][0]<=now){ T.push(pk[i][1]+off, [pk[i][2],0,0], now+off); tx=pk[i][2]; i++; }
    if(mode==='track'){ const v=T.smooth(now+off); if(!v) continue; x=v[0]; } else { if(x==null) x=tx; x+=(tx-x)*Math.min(1, .0167*12); }
    if(lx!=null && now>1500) J.push(Math.max(0, Math.abs(x-lx)-Math.abs(X(now)-X(lt)))); lx=x; lt=now; }
  J.sort((p,q)=>p-q); return [J[J.length-1], J[Math.floor(J.length*.95)]]; }
for(const jit of [60, 190]) for(const mode of ['track','lerp']){ const R=[]; for(let sd=1; sd<=20; sd++) R.push(run(mode, sd*7, jit)); const mx=R.map(r=>r[0]).sort((p,q)=>p-q), p95=R.map(r=>r[1]).sort((p,q)=>p-q);
  console.log(mode, 'jitter', jit, 'max: min', mx[0].toFixed(3), 'med', mx[10].toFixed(3), 'top', mx[19].toFixed(3), '| p95 med', p95[10].toFixed(3), 'top', p95[19].toFixed(3)); }
