const fs=require('fs'); const src=fs.readFileSync('/home/user/HY-ENG/index.html','utf8');
const a=src.indexOf('const PH_WORLDS = {'); const b=src.indexOf('/* PHONICS[set][n]', a);
eval(src.slice(a,b).replace('const PH_WORLDS =','global.PH_WORLDS ='));
const sets=Object.keys(PH_WORLDS); const res={};
function combos(){ const r=[];
  const subsets=[]; for(let m=1;m<(1<<sets.length);m++) subsets.push(sets.filter((s,i)=>m&(1<<i)));
  for(const ss of subsets){ let plain=0, fin=0, worlds=0, mixw=0, occPlain=0, uniq=new Set(), perSetUniq=0, perWorldUniq=0;
    for(const s of ss){ const su=new Set(); PH_WORLDS[s].forEach(W=>{ worlds++; const wu=new Set();
      if(!W.st){ fin++; mixw++; W.mix.split('|').forEach(x=>{uniq.add(x);su.add(x);wu.add(x);}); }
      else { W.st.forEach(st=>{ plain++; st[1].split('|').forEach(x=>{occPlain++;uniq.add(x);su.add(x);wu.add(x);}); }); fin++; }
      perWorldUniq+=wu.size; }); perSetUniq+=su.size; }
    r.push({ss:ss.join(','), plain, fin, all:plain+fin, worlds, plainMix:plain+mixw, occPlain, uniq:uniq.size, perSetUniq, perWorldUniq}); }
  return r; }
const R=combos();
for(const x of R){ const hits=Object.entries(x).filter(([k,v])=>v===111||v===682); if(hits.length) console.log(x.ss, JSON.stringify(hits)); }
console.log(JSON.stringify(R.find(x=>x.ss===sets.join(','))));
console.log(JSON.stringify(R.find(x=>x.ss==='abc,short,long,digr,vowel2')));
