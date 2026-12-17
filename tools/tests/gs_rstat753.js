// (v753 P1-D · 서버 v34 칸 — SERVER_V 는 P7 이 올림) 관리 📊 기록: report.rk.wk (반 4주 흐름 · 지난주 출석 표 · 그 주 많이 틀린 단어) + report.learn.gramT (반별 문법 정답률)
// node tools/tests/gs_rstat753.js → OK/BAD 줄 · 끝에 ALL OK 또는 BAD 수 (진짜 서버에는 안 감 — 시트·Firebase 모두 가짜)
// 이름은 지어낸 별명만 (토토 · 별사탕 · 콩콩 · 몽글)
const fs=require("fs"), vm=require("vm"), path=require("path");
const src=fs.readFileSync(path.join(__dirname,"..","..","server","Code.gs"),"utf8");
const colN=s=>s.split("").reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0);
function Sheet(name){ const S={name, d:[], fmt:{}};
  const cell=(r,c)=>{ while(S.d.length<r) S.d.push([]); const row=S.d[r-1]; while(row.length<c) row.push(""); return row; };
  function Range(r,c,nr,nc){ return {
    getValue(){ const row=S.d[r-1]; return row && row[c-1]!==undefined ? row[c-1] : ""; },
    getValues(){ const o=[]; for(let i=0;i<nr;i++){ const row=S.d[r-1+i]||[]; const a=[]; for(let j=0;j<nc;j++) a.push(row[c-1+j]!==undefined?row[c-1+j]:""); o.push(a); } return o; },
    getDisplayValues(){ return this.getValues().map(a=>a.map(v=>v instanceof Date ? v.toISOString().slice(0,16) : String(v))); },
    setValue(v){ const row=cell(r,c); row[c-1]=(S.fmt[c]==="@" && v!=="" && typeof v!=="object")?String(v):v; return this; },
    setValues(V){ V.forEach((a,i)=>a.forEach((v,j)=>{ const row=cell(r+i,c+j); row[c-1+j]=(S.fmt[c+j]==="@")?String(v):v; })); return this; },
    setNumberFormat(f){ if(f==="@") for(let j=0;j<nc;j++) S.fmt[c+j]="@"; return this; }, setFontWeight(){ return this; } }; }
  return Object.assign(S, {
    getRange(a,b,c,d){ if(typeof a==="string"){ const m=a.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/); if(m) return Range(+m[2], colN(m[1]), +m[4]-+m[2]+1, colN(m[3])-colN(m[1])+1);
        const k=a.match(/^([A-Z]+):\1$/); if(k) return Range(1, colN(k[1]), 1, 1); return Range(1,1,1,1); } return Range(a,b,c||1,d||1); },
    getLastRow(){ let n=S.d.length; while(n>0 && !(S.d[n-1]||[]).some(v=>v!=="" && v!==undefined)) n--; return n; },
    appendRow(a){ const n=this.getLastRow()+1; a.forEach((v,j)=>{ cell(n,j+1)[j]=v; }); },
    setFrozenRows(){}, setColumnWidth(){}, deleteRows(){}, getMaxColumns(){ return 99; }, insertColumnsAfter(){} }); }
const book={}; book.scores=Sheet("scores"); book["명단"]=Sheet("명단");
const fbCalls=[]; let ROSTER=null;   // 가짜 Firebase (/hy/roster/k 읽기만) — null 이면 UrlFetchApp 이 없는 것처럼 (끊김)
const ctx={ SpreadsheetApp:{ openById:()=>({ getSheetByName:n=>book[n]||null, insertSheet:n=>(book[n]=Sheet(n)) }) },
  LockService:{ getScriptLock:()=>({waitLock(){}, releaseLock(){}}) },
  ContentService:{ createTextOutput:t=>({ setMimeType(){ return this; }, getContent:()=>t }), MimeType:{JSON:1} },
  PropertiesService:{ getScriptProperties:()=>({ getProperty:k=>k==="FB_DB" ? "https://fake-fb.invalid" : "K" }) },
  UrlFetchApp:{ fetch:(u, o)=>{ fbCalls.push({u, m:(o||{}).method || "get"}); if(!ROSTER) throw new Error("offline");
    return {getResponseCode:()=>200, getContentText:()=>/\/hy\/roster\/k\.json/.test(u) ? JSON.stringify(ROSTER) : "null"}; } },
  Utilities:{ formatDate:(d,tz,f)=>{ const k=new Date(new Date(d).getTime()+9*3600e3).toISOString(); return f==="yyyy-MM-dd"?k.slice(0,10):k.slice(0,16); } }, Logger:{log(){}}, console };
vm.createContext(ctx); vm.runInContext(src, ctx);
const post=(o)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({key:"HYENG"},o))}}).getContent());
let bad=0, n=0; const ok=(c,m)=>{ n++; console.log((c?"OK  ":"BAD ")+m); if(!c) bad++; };

// 시간 고정: 2026-11-26(목) 15:00 한국 시간 → 이번 주 = 11/23(월)~ · 지난주 11/16 · 2주 전 11/9 · 3주 전 11/2 · 4주 전 10/26 (4주 칸 밖)
const NOW=Date.UTC(2026,10,26,6,0,0), KST=d=>Date.UTC(2026,d[0]-1,d[1],d[2]-9,0,0);
vm.runInContext("Date.now=()=>"+NOW, ctx);
const V=post({type:"check", tk:"K"}).v;
ok(V>=34, "SERVER_V ≥ 34 (v754 · P1·P4·P7 한 번에 · P2 구매 번호 35) — 지금 "+V);
const COLS=vm.runInContext("COLS.map(c=>c[0])", ctx), S=book.scores;
S.d=[vm.runInContext("COLS.map(c=>c[1])", ctx)];
book["명단"].d=[[],[],[],[],["TT","토토","dT","",""]];   // 명단 이름(토토) ↔ 게임 이름(TT)
const add=(t,o)=>{ S.d.push(COLS.map(k=>k==="date"?new Date(t):(o[k]!==undefined?o[k]:""))); };
const st=(who,t,set,right,wrong,o)=>add(t, Object.assign({}, who, {diff:"study", rule:"study", set:"G5-6 Stage "+set, right, wrong:wrong||0, score:right*10, clear:1}, o||{}));
const T={nick:"TT", tag:"0011", dev:"dT"}, B={nick:"별사탕", tag:"0012", dev:"dB"}, Cc={nick:"👤콩콩", dev:"pad1"}, Z={nick:"몽글", tag:"0000", dev:"dZ"}, P={nick:"한양 패드", dev:"pad2"};
// 4주 전 (칸 밖)
st(T, KST([10,27,16]), "4-9", 10, 0, {miss:"old"});
// 3주 전 (11/2 ~ 11/8)
st(T, KST([11,2,16]), "5-1", 10, 0);
// 2주 전 (11/9 ~ 11/15)
st(T, KST([11,10,16]), "5-2", 8, 2, {miss:"apple, banana"});
st(T, KST([11,10,17]), "5-2 연습", 5, 5, {miss:"apple", rule:"study", clear:0});
// 지난주 (11/16 ~ 11/22)
st(T, KST([11,16,16]), "5-3", 9, 1, {miss:"because"});
st(T, KST([11,18,16]), "6-1 ★3", 10, 0, {rule:"study-deep"});
st(B, KST([11,21,11]), "6-1", 6, 4, {miss:"tomorrow, because"});          // 토요일
add(KST([11,20,13]), Object.assign({}, B, {diff:"study", rule:"study-battle", set:"x", right:50, wrong:0, clear:1}));   // 배틀 = 뺌
// 이번 주 (11/23 ~)
st(T, KST([11,23,16]), "6-2 ★3", 18, 2, {miss:"library, thirsty, library"});
add(KST([11,24,16]), Object.assign({}, T, {diff:"study", rule:"study-review", set:"복습", right:5, wrong:5, clear:1, miss:"weather"}));   // 복습: 날·문제는 셈 · Stage 는 그대로
add(KST([11,26,10]), Object.assign({}, T, {diff:"study", rule:"study-grammar", set:"중등 문법 · 현재완료 ★1", right:3, wrong:2, clear:1, miss:"현재완료"}));   // 오늘 문법: 날은 셈 · 단어·Stage 아님
st(Cc, KST([11,25,15]), "3-3", 7, 3, {miss:"enough"});
st(Z, KST([11,24,15]), "1-1", 10, 0);   // 숨김 태그 0000 = 뺌
st(P, KST([11,24,15]), "1-1", 10, 0);   // 패드 이름 = 뺌
add(KST([11,24,18]), Object.assign({}, B, {diff:"normal", rule:"normal", right:30, wrong:0, clear:1, stage:4}));   // 달리기 = 뺌

ROSTER=null;
const rep=post({type:"report", tk:"K"}).rep, rk=rep.rk||{}, wk=rk.wk||{}, R=wk.rows||[];
const row=n=>R.find(r=>r.n===n)||{};
ok(!rk.err, "rk 오류 없음 "+(rk.err||""));
ok(rk.per && rk.per.length===4 && rk.per.map(p=>p.k).join()==="w0,w1,m0,m1", "per 4개 그대로 (랭킹 통계 단추 수 그대로) "+JSON.stringify((rk.per||[]).map(p=>p.k)));
ok(JSON.stringify(wk.ws)===JSON.stringify(["2026-11-23","2026-11-16","2026-11-09","2026-11-02"]), "wk.ws = 월요일 4개 (0 = 이번 주) "+JSON.stringify(wk.ws));
ok(R.length===3 && R.map(r=>r.n).sort().join()==="콩콩,토토,별사탕".split(",").sort().join(), "아이 3명 (숨김 · 패드 이름 · 달리기 · 배틀 뺌) "+JSON.stringify(R.map(r=>r.n)));
const t=row("토토");
ok(t.g==="TT" && t.tag==="0011", "이름 = 명단 이름 · g = 게임 이름 · 태그 (per 와 같음) "+JSON.stringify([t.n,t.g,t.tag]));
ok(JSON.stringify(t.days)===JSON.stringify([3,2,1,1]), "들어온 날 4칸 [이번 주 3(월·화 복습·목 문법) · 지난주 2 · 2주 전 1 · 3주 전 1] — 4주 전은 안 셈 "+JSON.stringify(t.days));
ok(JSON.stringify(t.dm)===JSON.stringify([1|2|8, 1|4, 2, 1]), "요일 (월 1 · 화 2 · 수 4 · 목 8) "+JSON.stringify(t.dm));
ok(JSON.stringify(t.q)===JSON.stringify([35,20,20,10]) && JSON.stringify(t.ok)===JSON.stringify([74,95,65,100]), "푼 문제 · 정답률 4칸 "+JSON.stringify([t.q,t.ok]));
ok(JSON.stringify(t.r)===JSON.stringify([3,2,1,1]), "끝까지 푼 판 4칸 (연습 판 clear 0 은 안 셈) "+JSON.stringify(t.r));
ok(JSON.stringify(t.sw)===JSON.stringify(["G5-6 6-2","G5-6 6-1","G5-6 5-2","G5-6 5-1"]) && t.st==="G5-6 6-2", "그 주 마지막 Stage · 지금 Stage = 가장 최근 Daily 30 판 (복습·문법 판은 Stage 아님 · ★3 뗌) "+JSON.stringify([t.sw,t.st]));
ok(JSON.stringify(t.w)===JSON.stringify([["library","thirsty","weather"],["because"],["apple","banana"],[]]), "그 주 많이 틀린 단어 (많은 순 · 문법 판 빼고) "+JSON.stringify(t.w));
const b=row("별사탕");
ok(JSON.stringify(b.days)===JSON.stringify([0,1,0,0]) && b.dm[1]===32 && b.q[1]===10 && b.ok[1]===60 && b.q[0]===0 && b.st==="G5-6 6-1" && b.sw[0]==="", "별사탕: 지난주 토요일만 (배틀·달리기 뺌) · 지금 Stage = 지난주 것 "+JSON.stringify([b.days,b.dm,b.q,b.ok,b.st]));
ok(JSON.stringify(b.w[1])===JSON.stringify(["because","tomorrow"]), "같은 수면 abc 순 "+JSON.stringify(b.w[1]));
const c=row("콩콩");
ok(c.tag==="" && c.days[0]===1 && c.dm[0]===4 && c.st==="G5-6 3-3", "공용 패드 아이(👤 뗀 이름) "+JSON.stringify([c.n,c.days,c.dm,c.st]));
ok(R[0].n==="토토", "이번 주 많이 푼 순 "+JSON.stringify(R.map(r=>[r.n,r.q[0]])));
const p0=(rk.per[0].rows||[]).find(r=>r.n==="토토")||{}, p1=(rk.per[1].rows||[]).find(r=>r.n==="토토")||{};
ok(p0.days===t.days[0] && p0.q===t.q[0] && p0.ok===t.ok[0] && p1.days===t.days[1] && p1.q===t.q[1] && p1.ok===t.ok[1], "wk[0]·[1] = per 이번 주·지난주와 같은 수 "+JSON.stringify([p0.days,p0.q,p0.ok,p1.days,p1.q,p1.ok]));
const js=JSON.stringify(wk);
ok(js.length<2000 && !/old|4-9/.test(js), "4주 전 줄은 안 들어감 · 크기 "+js.length+"B");
// 📒 반별 문법 정답률 — 명단을 못 읽으면(끊김) gramT 없음 · gram 은 그대로
const L0=rep.learn||{};
ok(L0.gram && L0.gram.length===1 && L0.gram[0][0]==="중등 문법 · 현재완료" && !("gramT" in L0), "명단을 못 읽으면 gramT 없음 · gram(반 전체) 그대로 "+JSON.stringify(L0.gram)+" "+Object.keys(L0));
const now=Date.now(), gb={diff:"study", rule:"study-grammar", score:10, acc:50, secs:60, ver:"v753"};
add(now-600e3, Object.assign({}, gb, {nick:"별사탕", tag:"0012", set:"중등 문법 · 현재완료 ★2", right:1, wrong:4}));
add(now-500e3, Object.assign({}, gb, {nick:"👤콩콩", dev:"pad1", set:"중등 문법 · 수동태 ★1", right:4, wrong:1}));
add(now-400e3, Object.assign({}, gb, {nick:"콩콩", dev:"pad1", set:"중등 문법 · 수동태 ★2", right:5, wrong:0}));
ROSTER={k1:{n:"TT", t:"t1"}, k2:{n:"👤별사탕", t:"t2"}, k3:{n:"콩콩", t:"t1"}, k4:{n:"몽글"}};
fbCalls.length=0;
const L=post({type:"report", tk:"K"}).rep.learn||{}, G=L.gramT||{};
ok(fbCalls.length===1 && /fake-fb\.invalid\/hy\/roster\/k\.json\?auth=/.test(fbCalls[0].u) && fbCalls[0].m==="get", "Firebase 는 /hy/roster/k 읽기 한 번만 (쓰기 없음) "+JSON.stringify(fbCalls.map(x=>[x.u.replace(/auth=.*/,"auth=…"),x.m])));
ok(JSON.stringify(L.gram)===JSON.stringify([["중등 문법 · 현재완료",2,2,40],["중등 문법 · 수동태",1,2,90]]), "gram(반 전체)은 예전 모양 그대로 "+JSON.stringify(L.gram));
ok(JSON.stringify(Object.keys(G).sort())===JSON.stringify(["t1","t2"]), "gramT = 반 2개 "+JSON.stringify(G));
ok(JSON.stringify(G.t1)===JSON.stringify([["중등 문법 · 현재완료",1,1,60],["중등 문법 · 수동태",1,2,90]]), "3반(t1) = TT(현재완료 3/5) + 콩콩(수동태 9/10 · 👤 떼고 맞춤) · 낮은 것부터 "+JSON.stringify(G.t1));
ok(JSON.stringify(G.t2)===JSON.stringify([["중등 문법 · 현재완료",1,1,20]]), "4반(t2) = 별사탕(👤 붙은 명단 이름도 맞춤) "+JSON.stringify(G.t2));
// 시트에 줄이 없으면 wk 없이 예전처럼
const S0=S.d; S.d=[S0[0]]; const e=post({type:"report", tk:"K"}).rep.rk||{}; S.d=S0;
ok(e.per && e.per.length===4 && !e.wk && !e.err, "기록 줄이 없으면 per 만 (예전과 같음) "+JSON.stringify(Object.keys(e)));
console.log(bad ? "BAD "+bad+" / "+n : "ALL OK "+n+"/"+n); process.exit(bad?1:0);
