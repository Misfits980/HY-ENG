// PH_WORLDS 를 index.html 에서 잘라 세기 (저장소 읽기만)
const fs=require('fs'); const src=fs.readFileSync('/home/user/HY-ENG/index.html','utf8');
const a=src.indexOf('const PH_WORLDS = {'); const b=src.indexOf('/* PHONICS[set][n]', a);
const code=src.slice(a,b).replace('const PH_WORLDS =','global.PH_WORLDS =');
eval(code);
let stages=0, worlds=0, words=new Set(), perSet={}, review=0, mixes=0, plain=0;
const allW={};
for(const set of Object.keys(PH_WORLDS)){ let s=0,w=new Set();
  PH_WORLDS[set].forEach(W=>{ worlds++;
    if(!W.st){ s++; mixes++; W.mix.split('|').forEach(x=>{w.add(x);words.add(x);(allW[x]=allW[x]||[]).push(set+':'+W.k+':mix');}); return; }
    W.st.forEach((st,si)=>{ s++; plain++; st[1].split('|').forEach(x=>{w.add(x);words.add(x);(allW[x]=allW[x]||[]).push(set+':'+(W.k*10+si+1));}); });
    s++; review++; // 모아서 복습
  });
  perSet[set]={worlds:PH_WORLDS[set].length, stages:s, words:w.size}; stages+=s; }
console.log(JSON.stringify(perSet)); console.log('worlds',worlds,'stages(전체 PHONICS n)',stages,'plain',plain,'review',review,'mix',mixes,'unique words',words.size);
let occ=0; for(const k in allW) occ+=allW[k].filter(x=>!x.endsWith('mix')).length; console.log('word occurrences in plain stages', occ);
const ns={}; for(const set of Object.keys(PH_WORLDS)) if(set!=='sight'){ PH_WORLDS[set].forEach(W=>{ (W.st?W.st.flatMap(s=>s[1].split('|')):W.mix.split('|')).forEach(x=>ns[x]=1)}); }
console.log('unique words excluding sight', Object.keys(ns).length);
let st2=0; for(const set of Object.keys(PH_WORLDS)) if(set!=='sight') st2+=perSet[set].stages; console.log('stages excl sight', st2);
fs.writeFileSync('ph_words.json', JSON.stringify(allW,null,0));
