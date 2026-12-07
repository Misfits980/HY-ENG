// (v751 · 서버 v33) 「마을 현황」 탭 💎 칸 빼기 — 예전 머리 줄이면 한 번 새 칸으로 다시 씀 · 태그 없는 옛 줄(같은 이름 태그 줄이 있으면) 뺌 (node tools/tests/gs_town751.js)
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
    setNumberFormat(f){ if(f==="@") for(let j=0;j<nc;j++) S.fmt[c+j]="@"; return this; }, setFontWeight(){ return this; },
    clearContent(){ for(let i=0;i<nr;i++){ const row=S.d[r-1+i]; if(row) for(let j=0;j<nc;j++) if(c-1+j<row.length) row[c-1+j]=""; } return this; } }; }
  return Object.assign(S, {
    getRange(a,b,c,d){ if(typeof a==="string"){ const m=a.match(/^([A-Z]+)(\d+):([A-Z]+)(\d+)$/); if(m) return Range(+m[2], colN(m[1]), +m[4]-+m[2]+1, colN(m[3])-colN(m[1])+1);
        const k=a.match(/^([A-Z]+):\1$/); if(k) return Range(1, colN(k[1]), 1, 1); return Range(1,1,1,1); } return Range(a,b,c||1,d||1); },
    getLastRow(){ let n=S.d.length; while(n>0 && !(S.d[n-1]||[]).some(v=>v!=="" && v!==undefined)) n--; return n; },
    appendRow(a){ const n=this.getLastRow()+1; a.forEach((v,j)=>{ cell(n,j+1)[j]=v; }); },
    getLastColumn(){ return S.d.reduce((n,row)=>{ let k=(row||[]).length; while(k>0 && (row[k-1]===""||row[k-1]===undefined)) k--; return Math.max(n,k); },0); },
    setFrozenRows(){}, setColumnWidth(){}, deleteRows(){}, getMaxColumns(){ return 99; }, insertColumnsAfter(){} }); }
const book={}; book.scores=Sheet("scores");
const ctx={ SpreadsheetApp:{ openById:()=>({ getSheetByName:n=>book[n]||null, insertSheet:n=>(book[n]=Sheet(n)) }) },
  LockService:{ getScriptLock:()=>({waitLock(){}, releaseLock(){}}) },
  ContentService:{ createTextOutput:t=>({ setMimeType(){ return this; }, getContent:()=>t }), MimeType:{JSON:1} },
  PropertiesService:{ getScriptProperties:()=>({ getProperty:()=>"K" }) },
  Utilities:{ formatDate:(d)=>new Date(d).toISOString().slice(0,16) }, Logger:{log(){}}, console };
vm.createContext(ctx); vm.runInContext(src, ctx);
const post=(o)=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({key:"HYENG"},o))}}).getContent());
let bad=0; const ok=(c,m)=>{ console.log((c?"OK  ":"BAD ")+m); if(!c) bad++; };


ok(post({type:"check", tk:"K"}).v>=33, "SERVER_V ≥ 33");
// 예전 「마을 현황」 (v563~v750 머리 줄) — 지어낸 이름
const T=book["마을 현황"]=Sheet("마을 현황");
T.d.push(["아이","태그","마지막","보석","모은 보석","코인","미끼","은행 코인","은행 보석","강화","버전"]);
T.d.push(["토토","","2026-12-07 10:59","607","1107","312","9","0","0","낚싯대0 가방0 밭 도구0","v750"]);     // 유치부(태그 없음) — 남음
T.d.push(["별사탕","#0007","2026-12-07 08:29","4417","4367","565","20","0","0","낚싯대1 가방0 밭 도구0","v750"]);
T.d.push(["별사탕","","2026-11-23 16:32","32","32","","","","","","v716"]);                                    // 같은 이름 태그 없는 옛 줄 — 빠짐
T.d.push(["구름","#0013","2026-12-01 22:26","513","1324","1521","20","0","0","낚싯대0 가방0 밭 도구0","v742"]);
T.d.push(["구름","#0021","2026-11-25 10:46","203","1007","318","16","0","0","낚싯대0 가방0 밭 도구0","v721"]);  // 태그가 다른 두 줄 = 둘 다 남음
T.d.push(["테스트","","2026-11-13 13:48","4","4","","","","","","v671"]);
// report 는 옮기기 전에도 예전 머리 줄 그대로 (관리 화면이 머리 이름으로 읽음)
let r=post({type:"report", tk:"K"}); ok(r.rep && r.rep.town && r.rep.town[0][3]==="보석", "옮기기 전 report.town = 예전 머리 줄");
// 판 기록 하나 → 옮기고 그 줄 고침
r=post({nick:"별사탕", score:10, diff:"study", rule:"study", gems:4420, earned:4370, tag:"0007", ver:"v751", coin:600, bait:19, bank:50, gbank:0, tup:"낚싯대1 가방1 밭 도구0"});
ok(r.ok, "판 기록 OK");
const H=T.d[0].filter(v=>v!==""); ok(H.join(",")==="아이,태그,마지막,코인,미끼,은행 코인,강화,버전", "머리 줄 = 마을 것만 "+H.join(","));
const L=T.d.slice(1).filter(x=>x[0]!==""&&x[0]!==undefined);
ok(L.length===5, "줄 수 6 → 5 (태그 없는 옛 별사탕 줄만 빠짐) "+L.length);
ok(!T.d.some(x=>x.some(v=>v==="보석"||v==="모은 보석"||v==="은행 보석")) && !T.d.slice(1).some(x=>x.slice(8).some(v=>v!==""&&v!==undefined)), "💎 칸·남는 칸이 다 지워짐");
const by=(n,t)=>L.find(x=>x[0]===n && String(x[1])===t);
let a=by("토토",""); ok(a && a[3]==="312" && a[4]==="9" && a[6]==="낚싯대0 가방0 밭 도구0" && a[7]==="v750", "유치부(태그 없음) 줄은 남고 값이 새 칸으로 "+JSON.stringify(a));
a=by("별사탕","#0007"); ok(a && a[3]===600 && a[4]===19 && a[5]===50 && a[6]==="낚싯대1 가방1 밭 도구0" && a[7]==="v751", "판 기록 = 옮긴 줄을 고침 "+JSON.stringify(a));
ok(!!by("구름","#0013") && !!by("구름","#0021") && by("구름","#0021")[3]==="318", "태그가 다른 줄은 둘 다 남음");
ok(!!by("테스트",""), "다른 태그 없는 줄은 남음");
// 두 번째 기록 — 다시 옮기지 않음
const snap=JSON.stringify(T.d); post({nick:"구름", score:5, diff:"study", rule:"study", gems:1, earned:1, tag:"0013", ver:"v751", coin:1600, bait:20, bank:0, tup:"낚싯대0 가방0 밭 도구0"});
ok(T.d.slice(1).filter(x=>x[0]==="구름").length===2 && by("구름","#0013")[3]===1600 && T.d[0].slice(0,8).join(",")==="아이,태그,마지막,코인,미끼,은행 코인,강화,버전", "두 번째부터는 그대로 고치기만");
// scores 탭 — 은행 보석 칸은 빈 칸 (게임이 안 보냄)
const SH=book.scores.d[0], sr=book.scores.d[1]; ok(sr[SH.indexOf("보석")]===4420 && sr[SH.indexOf("코인")]===600, "scores 탭: 💎 = 게임 지갑 그대로 · 코인 그대로");
console.log("DONE bad="+bad); process.exit(bad?1:0);
