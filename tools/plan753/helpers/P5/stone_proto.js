// P5 계획: 돌 모양 규칙 시제품 — index.html 의 SoundBuild.split 을 그대로 꺼내 파닉스 단어 전부에 돌 종류를 붙여 봄 (저장소 안 고침)
const fs=require('fs'); const src=fs.readFileSync('/home/user/HY-ENG/index.html','utf8');
const a=src.indexOf('const SoundBuild={'), b=src.indexOf('const StudyUI = {', a);
eval(src.slice(a,b).replace('const SoundBuild=','global.SoundBuild='));
const pa=src.indexOf('const PH_WORLDS = {'), pb=src.indexOf('/* PHONICS[set][n]', pa); eval(src.slice(pa,pb).replace('const PH_WORLDS =','global.PH_WORLDS ='));
const G12X={}; "one come some have give live love done gone none move glove above were there where whose lose sure are were".split(" ").forEach(w=>G12X[w]=1);
const DG=/^(sh|ch|th|wh|ph|ck|ng|nk|tch|qu|kn|wr|dge|ll|ss|ff|zz|rr|tt|pp|nn|mm|dd|gg|bb|cc)$/;
const VT=/^(ee|ea|ai|ay|oa|ue|ui|ie|igh|ew|au|aw|ey|oe|oo)$/;   // 모음 팀 (넓은 빨간 돌)
const VD=/^(oi|oy|ou)$/;                                     // 입 모양 둘 (ow 는 소리로 가름)
const VR=/^(ar|or|er|ir|ur)$/;                               // 모음+r 🧲
const BL=/^(bl|cl|fl|gl|pl|sl|br|cr|dr|fr|gr|pr|tr|sk|sm|sn|sp|st|sw|sc|tw|nd|nt|mp|sk|lt|lf|lk|ft|pt|ct|xt|ld|lp|nch|mb)$/; // 붙은 돌 둘
function stones(en, owSound){ const p=SoundBuild.split(en); const n=p.length; const out=[];
  const magic = n>=3 && p[n-1]==='e' && /^[aeiou]$/.test(p[n-3]) && !SoundBuild.isV(p[n-2], n-2, p) && !G12X[en];
  for(let i=0;i<n;i++){ const c=p[i]; let k;
    if(magic && i===n-1) k='me'; else if(magic && i===n-3) k='vk';
    else if(c==='le') k='le';
    else if(VR.test(c)) k='vr';
    else if(VD.test(c) || (c==='ow' && owSound==='au')) k='vd';
    else if(VT.test(c) || c==='ow') k='vt';
    else if(SoundBuild.isV(c,i,p)) k='v';
    else if(DG.test(c)) k='dg';
    else k='c';
    out.push({s:c,k}); }
  // 블렌드: 이웃한 자음 돌 둘(한 글자씩)이 블렌드면 묶음
  for(let i=0;i<out.length-1;i++){ if(out[i].k==='c' && out[i+1].k==='c' && out[i].s.length===1 && out[i+1].s.length===1 && BL.test(out[i].s+out[i+1].s)){ out[i].bl='L'; out[i+1].bl='R'; i++; } }
  return out; }
const res={}, kinds={}, ex={};
for(const set of ['abc','short','long','digr','vowel2']){ PH_WORLDS[set].forEach(W=>{ const sts=W.st||[[W.nm,W.mix]]; sts.forEach(st=>{
  const owS = /아우/.test(st[0]+W.nm) ? 'au' : null;
  st[1].split('|').forEach(en=>{ const S=stones(en.toLowerCase(), owS); res[en]=S.map(x=>x.s+':'+x.k+(x.bl?'/'+x.bl:'')).join(' ');
    S.forEach(x=>{ const kk=x.bl?'bl':x.k; kinds[kk]=(kinds[kk]||0)+1; (ex[kk]=ex[kk]||new Set()).add(en); }); }); }); }); }
console.log('kinds', JSON.stringify(kinds));
for(const k in ex) console.log(k, [...ex[k]].slice(0,14).join(' '));
['cat','ship','cake','snow','cow','boy','car','frog','hand','lunch','catch','queen','box','fly','baby','tooth','night','flies','apple','mother','thumb','king','sink','three','school','tree','glue'].forEach(w=>console.log(w,'→',stones(w, w==='cow'?'au':null).map(x=>x.s+':'+x.k+(x.bl?'/'+x.bl:'')).join(' ')));
fs.writeFileSync('stones_now.json', JSON.stringify(res,null,0));
