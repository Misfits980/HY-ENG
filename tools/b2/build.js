/* (v758) 🍏 초1-2 단어 2 (basic2) — node tools/b2/build.js
   words.json(15과 × 20단어: [영어, 뜻, 이모지, 새 낱말]) + s1~s3.txt(예문 2 · 대화 1) + newdex.txt(새 낱말 46 도감) + t2.txt(두 번째 대화) + story.txt(짧은 글 15)
   → data/b2.json(이 책에서만 쓰는 쉬운 예문·대화) · easy/talk/dex1.json(새 낱말) · rdst.json 의 basic2 · js/words.js 의 AUTO-B2 두 칸
   그림(assets/words/b2_*.webp)은 tools/b2/pics.js (README.md) */
const fs=require('fs'), path=require('path'), D=__dirname, R=path.join(D,'../..'), rd=f=>fs.readFileSync(path.join(D,f),'utf8'), rows=f=>rd(f).split('\n').filter(l=>l && l[0]!=='#').map(l=>l.split('|'));
const L=JSON.parse(rd('words.json')), PROP=/^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday|January|February|April|July|August|September|October|November|December)$/;
const key=en=>PROP.test(en) ? en.toLowerCase() : en;   // 요일·달은 자료 키가 소문자(화면은 dispEn 이 대문자로) · May · March · June 은 다른 뜻(may · march)과 겹쳐 대문자 그대로
const J=f=>JSON.parse(fs.readFileSync(path.join(R,'data',f+'.json'),'utf8')), W=(f,j,sp)=>fs.writeFileSync(path.join(R,'data',f+'.json'), JSON.stringify(j,null,sp)+(sp?'\n':''));
/* 1) 이 책 예문·대화 */
const S=['s1.txt','s2.txt','s3.txt'].flatMap(rows), b2={}; S.forEach(r=>{ b2[key(r[0]).toLowerCase()]={s:[[r[1],r[2]],[r[3],r[4]]], t:[[r[5],r[6],r[7],r[8]]]}; });
const T2=rows('t2.txt'); T2.forEach(r=>b2[r[0].toLowerCase()].t.push([r[1],r[2],r[3],r[4]])); fs.writeFileSync(path.join(R,'data/b2.json'), JSON.stringify(b2));
/* 2) 새 낱말 — 도감 · 쉬운 예문 · 대화 */
const N=rows('newdex.txt'), easy=J('easy'), talk=J('talk'), dex=J('dex1');
N.forEach(r=>{ const [en,ko,emo,al,ds,ipa,han,col,o,s,f,g,tip,fm]=r, B=b2[en.toLowerCase()], rel={}; if(o) rel.o=o; if(s) rel.s=s; if(f) rel.f=f; if(g) rel.g=g; const pos=/^(time)$/.test(al) && /\d\)$/.test(ko) ? '수사' : '명사';
  easy[en]=B.s[0]; talk[en]=B.t; dex[en]=[ds,pos,fm,B.s,ipa,han,col,rel,tip,'',[[pos,ko,ds]]]; });
W('easy',easy); W('talk',talk); W('dex1',dex);
/* 3) 짧은 글 — rdst.json 은 사람이 읽게 줄바꿈된 파일이라 basic2 만 끝에 */
{ const P=path.join(R,'data/rdst.json'); let t=fs.readFileSync(P,'utf8'); const o={}; rows('story.txt').forEach(r=>{ const [n,te,tk,ws,a,ak,b,bk,c,ck,bl,o1,k1,v1,w1,o2,k2,v2,w2,q,qk,fr,ch,ex,xk]=r;
    o[n]=[{t:[te,tk], ws:ws.split(','), s:[[a,ak],[b,bk],[c,ck]], bl:bl.split(','), ox:[[o1,k1,v1==='O',+w1],[o2,k2,v2==='O',+w2]], q:[q,qk], fr, ch:ch.split(','), ex:[ex,xk]}]; });
  t=t.replace(/,\n "basic2": \{[\s\S]*?\n \}(?=,\n "|\n\}\s*$)/, ''); const body=JSON.stringify(o,null,1).split('\n').map((l,i)=>i?' '+l:l).join('\n'); t=t.replace(/\n\}\s*$/, ',\n "basic2": '+body+'\n}\n'); JSON.parse(t); fs.writeFileSync(P,t); }
/* 4) js/words.js */
{ const P=path.join(R,'js/words.js'); let t=fs.readFileSync(P,'utf8'); const q=JSON.stringify;
  function EMO(r){ return !/^(📅|🔢)$/.test(r[2]) && KEEP.has(r[0]); }
  var KEEP=new Set(); const have=[...t.replace(/\/\* AUTO-B2-WORD[\s\S]*?AUTO-B2-WORD-END \*\//,'').matchAll(/emoji:"([^"]+)"/g)].map(m=>m[1]); N.forEach(r=>{ if(have.indexOf(r[2])<0 && N.filter(x=>x[2]===r[2]).length===1) KEEP.add(r[0]); });   // 다른 단어와 같은 그림이면 이모지 없이 (그림 문제 보기가 겹치지 않게)
  const nw2=N.map(r=>'{en:'+q(r[0])+',ko:'+q(r[1])+',level:1'+(EMO(r)?',emoji:'+q(r[2]):'')+'}'); console.log('이모지 있는 새 낱말', [...KEEP].filter(e=>!/^(📅|🔢)$/.test(N.find(r=>r[0]===e)[2])).join(' '));
  const A1='/* AUTO-B2-WORD — (v758) 🍏 초1-2 단어 2 새 낱말 (tools/b2/build.js 가 다시 씀) */\nWORD_BANK.push('+nw2.join(', ')+');\n/* AUTO-B2-WORD-END */\n';
  t=t.replace(/\/\* AUTO-B2-WORD —[\s\S]*?AUTO-B2-WORD-END \*\/\n/,''); t=t.replace('/* AUTO-WORDS-BEGIN', A1+'/* AUTO-WORDS-BEGIN');
  const cs='/* AUTO-B2-COURSE — (v758) 🍏 초1-2 단어 2 = 우리가 만든 책 (15과 × 20단어 · tools/b2/words.json) */\n  basic2:{\n'+L.map((l,i)=>'    '+(i+1)+':'+q(l.w.map(x=>key(x[0])).join('|'))).join(',\n')+'\n  },\n  /* AUTO-B2-COURSE-END */\n  ';
  t=t.replace(/\/\* AUTO-B2-COURSE —[\s\S]*?AUTO-B2-COURSE-END \*\/\n  /,''); if((t.match(/\n  elem:\{/g)||[]).length!==1) throw Error('elem 자리'); t=t.replace('\n  elem:{','\n  '+cs+'elem:{');
  const vm=require('vm'), c={}; vm.createContext(c); vm.runInContext(t+';this.W=WORD_BANK;',c); const by={}; c.W.forEach(w=>{ if(!by[w.en]) by[w.en]=w; }); const KO={}; let nk=0;
  L.forEach((l,i)=>l.w.forEach(x=>{ const w=by[key(x[0])]; if(!w) throw Error('단어장에 없음 '+x[0]); if(w.ko!==x[1]){ (KO[i+1]=KO[i+1]||{})[w.en]=x[1]; nk++; } }));
  t=t.replace(/\/\* AUTO-B2-KO —[\s\S]*?AUTO-B2-KO-END \*\/\n/,''); const al={}; N.forEach(r=>{ (al[r[3]]=al[r[3]]||[]).push(r[0].replace(/ /g,'_')); });
  const A2='/* AUTO-B2-KO — (v758) 🍏 초1-2 단어 2 의 뜻 · 과 이름 · 도감 앨범 자리 */\nCOURSE_KO.basic2='+q(KO)+';\nconst B2_TITLE='+q(L.map(l=>l.t))+';\n'+Object.keys(al).map(a=>'DEX_ADD.'+a+'=(DEX_ADD.'+a+'||"")+" '+al[a].join(' ')+'";').join('\n')+'\n/* AUTO-B2-KO-END */\n';
  if(t.indexOf('/* AUTO-ALBUM-END */\n')<0) throw Error('앨범 자리'); t=t.replace('/* AUTO-ALBUM-END */\n','/* AUTO-ALBUM-END */\n'+A2); vm.runInContext('1',vm.createContext({})); fs.writeFileSync(P,t); console.log('뜻 바꾼 단어',nk,'· 새 낱말',N.length,'· 글',Object.keys(b2).length); }
