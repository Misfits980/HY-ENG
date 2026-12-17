// (v754 P2 2-2 D) 🔐 closed_id_reuse — 🎓 졸업(닫은) 계정과 같은 아이디로 새 계정을 만들면 새 아이가 「지금은 쓰지 않는 계정」으로 로그인 못 하던 것 (1차 점검 §8 C 「2차에서 먼저 볼 것」)
// 진짜 Code.gs 를 가짜 시트·가짜 Firebase 로 노드에서 (gs_acct723.js 와 같은 틀) · 진짜 서버에 안 감 · 쓰는 법: node tools/tests/audit_d_closed_id_reuse.js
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
let r = T("acctMake", {list:[{rid:"r1", n:"토토", t:"돌고래반", id:"toto", bd:"150309"}]});
ok(r.ok && r.made === 1, "준비: 토토 계정 toto 만듦");
ok(T("acctOpen", {days:3}).ok, "준비: 처음 기기 승인 없이 3일");
r = post({type:"acctLogin", id:"toto", pw:"150309", dev:"devAAA1", n:"갤럭시 탭"}); const okOld = !!(r.ok && r.tok);
ok(okOld, "준비: 토토 로그인 됨");
const toto = T("acctList").list.find(x=>x.id === "toto");
ok(T("acctClose", {uid:toto.uid}).ok, "준비: 토토 🎓 졸업(계정 닫음)");
// ── 판정: 같은 아이디로 새 아이(별사탕) 계정을 만들 때 ──
r = T("acctMake", {list:[{rid:"r2", n:"별사탕", t:"돌고래반", id:"toto", bd:"141201"}]});
const res = (r.res || [])[0] || {};
if (res.err === "dupid"){
  ok(true, "닫은 계정 아이디(toto)는 새 계정에 다시 못 씀 (dupid — 선생님이 다른 아이디를 고름)");
} else {
  const L = post({type:"acctLogin", id:"toto", pw:"141201", dev:"devBBB2", n:"아이 휴대폰"});
  ok(L.ok && (L.tok || L.wait), "같은 아이디로 만든 새 아이(별사탕)가 로그인 됨 — 지금 " + JSON.stringify(L).slice(0, 120) + " (옛 닫힌 줄을 먼저 찾아 closed)");
}
// 옛 아이(닫힘)는 여전히 못 들어옴
const O = post({type:"acctLogin", id:"toto", pw:"150309", dev:"devAAA1"});
ok(!(O.ok && O.tok), "닫힌 토토는 옛 생일로 다시 못 들어옴 " + JSON.stringify(O).slice(0, 80));
console.log(bad ? "BAD 닫은 계정과 같은 아이디 문제 " + bad + "건" : "OK 닫은 계정 아이디 — 새 아이 로그인 막힘 없음");
process.exit(bad ? 1 : 0);
