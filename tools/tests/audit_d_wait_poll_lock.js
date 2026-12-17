// (v754 P2 2-2 D) 🔐 wait_poll_load (서버 몫) — 승인 기다림 acctWait 가 「아직 기다림」 답에도 매번 ScriptLock + 계정 시트 전체 읽기 (1차 점검 §8 C)
// 진짜 Code.gs 를 가짜 시트·가짜 Firebase 로 노드에서 · 진짜 서버에 안 감 · 쓰는 법: node tools/tests/audit_d_wait_poll_lock.js
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto");
const src = fs.readFileSync(path.join(__dirname, "..", "..", "server", "Code.gs"), "utf8");
function Sheet(name){ const S = {name, d:[]};
  const cell = (r, c)=>{ while (S.d.length < r) S.d.push([]); const row = S.d[r - 1]; while (row.length < c) row.push(""); return row; };
  function Range(r, c, nr, nc){ return {
    getValue(){ const row = S.d[r - 1]; return row && row[c - 1] !== undefined ? row[c - 1] : ""; },
    getValues(){ const o = []; for (let i = 0; i < nr; i++){ const row = S.d[r - 1 + i] || []; const a = []; for (let j = 0; j < nc; j++) a.push(row[c - 1 + j] !== undefined ? row[c - 1 + j] : ""); o.push(a); } return o; },
    setValue(v){ cell(r, c)[c - 1] = v; return this; },
    setValues(V){ V.forEach((a, i)=>a.forEach((v, j)=>{ cell(r + i, c + j)[c - 1 + j] = v; })); return this; },
    setNumberFormat(){ return this; }, setFontWeight(){ return this; }, setDataValidation(){ return this; } }; }
  return Object.assign(S, {
    getRange(a, b, c, d){ if (typeof a === "string") return Range(1, 1, 1, 1); return Range(a, b, c || 1, d || 1); },
    getLastRow(){ let n = S.d.length; while (n > 0 && !(S.d[n - 1] || []).some(v=>v !== "" && v !== undefined)) n--; return n; },
    appendRow(a){ const n = this.getLastRow() + 1; a.forEach((v, j)=>{ cell(n, j + 1)[j] = v; }); },
    setFrozenRows(){}, setTabColor(){}, setColumnWidth(){} }); }
let NOW = 1764000000000, FBC = 200;
class FDate extends Date { constructor(...a){ if (!a.length) super(NOW); else super(...a); } static now(){ return NOW; } }
const book = {}, props = {ADMIN_KEY:"TK", FB_SECRET:"SECRET123"}, cache = {}, fbCalls = [];
const sbytes = buf=>Array.from(buf).map(b=>(b > 127 ? b - 256 : b));
const ctx = {
  Date:FDate, console, JSON, Math,
  SpreadsheetApp:{openById:()=>({getSheetByName:n=>book[n] || null, insertSheet:n=>(book[n] = Sheet(n))}), newDataValidation:()=>({requireValueInList(){ return this; }, setAllowInvalid(){ return this; }, setHelpText(){ return this; }, build(){ return {}; }})},
  LockService:{getScriptLock:()=>({waitLock(){}, releaseLock(){}})},
  ContentService:{createTextOutput:t=>({setMimeType(){ return this; }, getContent:()=>t}), MimeType:{JSON:1}},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>(k in props ? props[k] : null), setProperty:(k, v)=>{ props[k] = String(v); }, deleteProperty:k=>{ delete props[k]; }})},
  CacheService:{getScriptCache:()=>({get:k=>(cache[k] && cache[k].until > NOW ? cache[k].v : null), put:(k, v, s)=>{ cache[k] = {v:String(v), until:NOW + s * 1000}; }, remove:k=>{ delete cache[k]; }})},
  UrlFetchApp:{fetch:(u, o)=>{ fbCalls.push({u, m:o.method, p:o.payload}); return {getResponseCode:()=>FBC, getContentText:()=>'{"on":1}'}; }},
  Utilities:{getUuid:()=>crypto.randomUUID(), formatDate:d=>new Date(d).toISOString().slice(0, 10),
    computeDigest:(a, s)=>sbytes(crypto.createHash("sha256").update(String(s), "utf8").digest()), DigestAlgorithm:{SHA_256:1}, Charset:{UTF_8:1},
    computeHmacSha256Signature:(v, k)=>sbytes(crypto.createHmac("sha256", String(k)).update(String(v), "utf8").digest()),
    base64EncodeWebSafe:x=>Buffer.from(typeof x === "string" ? Buffer.from(x, "utf8") : Uint8Array.from(x.map(b=>(b < 0 ? b + 256 : b)))).toString("base64").replace(/\+/g, "-").replace(/\//g, "_")},
  Session:{}, Logger:{log(){}}
};
vm.createContext(ctx); vm.runInContext(src, ctx);
const post = o=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({key:"HYENG"}, o))}}).getContent());
let bad = 0; const ok = (c, m)=>{ console.log((c ? "OK  " : "BAD ") + m); if (!c) bad++; };

const T = (type, o)=>post(Object.assign({type, tk:"TK"}, o || {}));
let locks = 0; const L0 = ctx.LockService; ctx.LockService = {getScriptLock:()=>{ locks++; return L0.getScriptLock(); }};
let r = T("acctMake", {list:[{rid:"r1", n:"토토", t:"돌고래반", id:"toto", bd:"150309"}]});
ok(r.ok && r.made === 1, "준비: 토토 계정 toto 만듦 (승인 없이 기간은 안 켬 = 처음 기기는 선생님 승인 기다림)");
r = post({type:"acctLogin", id:"toto", pw:"150309", dev:"devAAA1", n:"갤럭시 탭"});
ok(r.ok && r.wait && r.pid, "준비: 처음 기기 → 승인 기다림 pid");
const pid = r.pid; locks = 0;
for (let k = 0; k < 10; k++){ NOW += 5000; const w = post({type:"acctWait", id:"toto", pid}); if (!(w.ok && w.wait)) ok(false, "기다리는 중 답 " + JSON.stringify(w)); }
ok(locks === 0, "아직 기다리는 중(선생님이 안 누름) acctWait 10번 → 서버 전체 잠금(ScriptLock) " + locks + "번 (0번이어야 — 아이 10명이 같이 기다리면 초당 2번씩 잠가 점수 기록이 busy)");
// 승인되면 잠금을 잡고 기기 넣기 · 출입증
const L = T("acctList").list.find(x=>x.id === "toto"); const pend = (L.pend || L.wait || [])[0] || {};
r = T("acctApprove", {uid:L.uid, pid, yes:1});
ok(r.ok, "준비: 선생님 승인 " + JSON.stringify(r).slice(0, 80));
locks = 0; const w = post({type:"acctWait", id:"toto", pid});
ok(w.ok && w.tok && locks >= 1, "승인 뒤 acctWait → 출입증 · 이때는 잠금(기기 넣기) " + locks + "번");
console.log(bad ? "BAD 승인 기다림 poll 이 매번 서버 전체 잠금을 잡음 (" + bad + "건)" : "OK 승인 기다림 poll 은 잠금 없이 읽기 · 승인 때만 잠금");
process.exit(bad ? 1 : 0);
