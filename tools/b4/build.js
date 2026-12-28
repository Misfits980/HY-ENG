/* (v759) 🍀 초3-4 단어 2 (elem2) — node tools/b4/build.js   (먼저 node tools/b4/check.js ko 로 문제 0 확인)
   words.json(20과 × 30단어) + s1~s4.txt(새로 쓴 예문·대화) + picked.json(있던 예문·대화 중 짧고 뜻이 맞는 것) + newdex.txt(새 낱말 84 도감) + t2.txt(두 번째 대화) + story.txt(짧은 글 20)
   → data/b4.json(이 책에서만 쓰는 예문·대화) · talk/dex2.json(새 낱말) · rdst.json 의 elem2 · js/words.js 의 AUTO-B4 칸 */
const fs=require('fs'), path=require('path'), vm=require('vm'), D=__dirname, R=path.join(D,'../..'), rd=f=>fs.readFileSync(path.join(D,f),'utf8'), rows=f=>rd(f).split('\n').filter(l=>l && l[0]!=='#').map(l=>l.split('|'));
const CK=require('./check.js'), L=CK.L, M=CK.merge(), q=JSON.stringify;
const J=f=>JSON.parse(fs.readFileSync(path.join(R,'data',f+'.json'),'utf8')), W=(f,j)=>fs.writeFileSync(path.join(R,'data',f+'.json'), JSON.stringify(j));
const N=rows('newdex.txt'), T2=rows('t2.txt');
/* 자료 키 — 나라 · 언어 · 명절 · 행성은 소문자(화면은 dispEn 이 대문자로), 나머지는 그대로 */
const key=en=>/^[A-Z]/.test(en) ? en.toLowerCase() : en;
/* 1) 이 책 예문·대화 */
const b4={}; Object.keys(M).forEach(en=>{ b4[en.toLowerCase()]={s:M[en].s, t:M[en].t.map(x=>x.slice(0,4))}; }); T2.forEach(r=>b4[r[0].toLowerCase()].t.push([r[1],r[2],r[3],r[4]])); W('b4',b4);
/* 2) 새 낱말 — 도감 · 대화 · 예문 (다른 화면에서 이 낱말을 볼 때) */
const easy=J('easy'), talk=J('talk'), dex=J('dex2');
N.forEach(r=>{ const [en,ko,emo,al,ds,ipa,han,col,o,s,f,g,tip,fm,pos]=r, B=b4[en.toLowerCase()], rel={}; if(o) rel.o=o; if(s) rel.s=s; if(f) rel.f=f; if(g) rel.g=g.trim();
  talk[en]=B.t; dex[en]=[ds,pos,fm,B.s.map(x=>[x[0],x[1],1]),ipa,han,col,rel,tip,'',[[pos,ko,ds]]]; });
W('talk',talk); W('dex2',dex);
/* 3) 짧은 글 20 (초3-4 L2 모양) */
{ const P=path.join(R,'data/rdst.json'); let t=fs.readFileSync(P,'utf8'); const o={}; rows('story.txt').forEach(r=>{ const [n,te,tk,ws,a,ak,b,bk,c,ck,d,dk,bl,o1,k1,v1,w1,o2,k2,v2,w2,t2,t3,wq,wk,wa,x1,x2,x3,wn,qe,qk,fr,ex,xk]=r;
    o[n]=[{t:[te,tk], ws:ws.split(',').map(key), s:[[a,ak],[b,bk],[c,ck],[d,dk]], bl:bl.split(','), ox:[[o1,k1,v1==='O',+w1],[o2,k2,v2==='O',+w2]], tc:[te,t2,t3], wh:[wq,wk,wa,x1,x2,x3,+wn], q:[qe,qk], fr, ex:[ex,xk]}]; });
  t=t.replace(/,\n "elem2": \{[\s\S]*?\n \}(?=,\n "|\n\}\s*$)/, ''); const body=JSON.stringify(o,null,1).split('\n').map((l,i)=>i?' '+l:l).join('\n'); t=t.replace(/\n\}\s*$/, ',\n "elem2": '+body+'\n}\n'); JSON.parse(t); fs.writeFileSync(P,t); }
/* 4) js/words.js */
{ const P=path.join(R,'js/words.js'); let t=fs.readFileSync(P,'utf8');
  const have=[...t.replace(/\/\* AUTO-B4-WORD —[\s\S]*?AUTO-B4-WORD-END \*\//,'').matchAll(/emoji:"([^"]+)"/g)].map(m=>m[1]), KEEP=N.filter(r=>r[2] && have.indexOf(r[2])<0).map(r=>r[0]);   // 다른 단어와 같은 그림이면 이모지 없이
  console.log('이모지 있는 새 낱말', KEEP.length, KEEP.join(' '));
  /* b4:1 = 이 책 새 낱말 — G5-6 예전 묶음(★2 단어를 25개씩 나눈 Stage)에 끼면 번호가 밀려 아이들 별이 어긋나므로 거기서 뺌 */
  const A1='/* AUTO-B4-WORD — (v759) 🍀 초3-4 단어 2 새 낱말 (tools/b4/build.js 가 다시 씀) */\nWORD_BANK.push('+N.map(r=>'{en:'+q(r[0])+',ko:'+q(r[1])+',level:2,b4:1'+(KEEP.indexOf(r[0])>=0?',emoji:'+q(r[2]):'')+'}').join(', ')+');\n/* AUTO-B4-WORD-END */\n';
  t=t.replace(/\/\* AUTO-B4-WORD —[\s\S]*?AUTO-B4-WORD-END \*\/\n/,''); t=t.replace('/* AUTO-WORDS-BEGIN', A1+'/* AUTO-WORDS-BEGIN');
  const cs='/* AUTO-B4-COURSE — (v759) 🍀 초3-4 단어 2 = 우리가 만든 책 (20과 × 30단어 · tools/b4/words.json) */\n  elem2:{\n'+L.map((l,i)=>'    '+(i+1)+':'+q(l.w.map(x=>key(x[0])).join('|'))).join(',\n')+'\n  },\n  /* AUTO-B4-COURSE-END */\n  ';
  t=t.replace(/\/\* AUTO-B4-COURSE —[\s\S]*?AUTO-B4-COURSE-END \*\/\n  /,''); if((t.match(/\n  elem:\{/g)||[]).length!==1) throw Error('elem 자리'); t=t.replace('\n  elem:{','\n  '+cs+'elem:{');
  const c={}; vm.createContext(c); vm.runInContext(t+';this.W=WORD_BANK;',c); const by={}; c.W.forEach(w=>{ if(!by[w.en]) by[w.en]=w; }); const KO={}; let nk=0;
  L.forEach((l,i)=>l.w.forEach(x=>{ const w=by[key(x[0])]; if(!w) throw Error('단어장에 없음 '+x[0]); if(w.ko!==x[1]){ (KO[i+1]=KO[i+1]||{})[w.en]=x[1]; nk++; } }));
  t=t.replace(/\/\* AUTO-B4-KO —[\s\S]*?AUTO-B4-KO-END \*\/\n/,''); const al={}; N.forEach(r=>{ (al[r[3]]=al[r[3]]||[]).push(r[0].replace(/ /g,'_')); });
  const A2='/* AUTO-B4-KO — (v759) 🍀 초3-4 단어 2 의 뜻 · 과 이름 · 도감 앨범 자리 */\nCOURSE_KO.elem2='+q(KO)+';\nconst B4_TITLE='+q(L.map(l=>l.t))+';\n'+Object.keys(al).map(a=>'DEX_ADD.'+a+'=(DEX_ADD.'+a+'||"")+" '+al[a].join(' ')+'";').join('\n')+'\n/* AUTO-B4-KO-END */\n';
  if(t.indexOf('/* AUTO-B2-KO-END */\n')<0) throw Error('앨범 자리'); t=t.replace('/* AUTO-B2-KO-END */\n','/* AUTO-B2-KO-END */\n'+A2); fs.writeFileSync(P,t); console.log('뜻 바꾼 단어',nk,'· 새 낱말',N.length,'· 예문·대화',Object.keys(b4).length); }
