// (v789 · 서버 v36) 아이 아이디 점검 — 조치 「대상」 여러 꼴 · 못 받은 선물 목록 · 같은 이름 두 아이 번호 따로 · 반 옮기기 같은 이름 막기 · 승인 못 받은 로그인 (node tools/tests/gs_ident789.js)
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
const get = q=>JSON.parse(ctx.doGet({parameter:Object.assign({key:"HYENG"}, q)}).getContent());
const acts = (nick, dev, tag)=>(get({act:"1", nick, dev, tag:tag || ""}).list || []).map(x=>x.kind + String(x.value).replace(/^'/, "")).join(",");   /* 가짜 시트는 글자 표시(')를 그대로 둠 */
const H = 3600e3, DAY = 24 * H;
// ── 1) 조치 「대상」 ──
T("actAdd", {who:"별님 (별사탕)", kind:"보석", value:"+30"}); NOW += 60000;
T("actAdd", {who:"#0014 콩콩", kind:"보석", value:"+20"}); NOW += 60000;
T("actAdd", {who:"#0015", kind:"보석", value:"+15"}); NOW += 60000;
T("actAdd", {who:"몽글", kind:"보석", value:"+10"}); NOW += 60000;
ok(acts("별사탕", "devA", "0011") === "보석+30", "「실명 (게임 이름)」 으로 보낸 것도 받음 " + acts("별사탕", "devA", "0011"));
ok(acts("아무개", "devB", "0014") === "보석+20", "「#0014 이름」 = 그 번호 아이 (이름을 바꿔도)");
ok(acts("아무개", "devC", "0015") === "보석+15", "「#0015」 = 예전처럼");
ok(acts("몽글", "devD", "") === "보석+10", "이름 그대로 = 예전처럼");
ok(acts("별님", "devE", "0031") === "" && acts("콩콩", "devE", "0031") === "" && acts("사탕", "devE", "0031") === "", "다른 아이는 안 받음 (괄호 밖 이름 · 번호가 다른 콩콩 · 이름 일부)");
ok(acts("", "", "") === "" , "이름 · 기기 · 번호가 없으면 아무것도 안 줌");
// ── 2) 아직 못 받은 선물 ──
NOW += 2 * DAY; const W = ctx.actsWait_(); ok(W.length === 4 && W[0][1] === "별님 (별사탕)" && W[0][3].replace(/^'/, "") === "+30", "못 받은 선물 4개 " + JSON.stringify(W.map(x=>x[1])));
const id0 = get({act:"1", nick:"별사탕", dev:"devA", tag:"0011"}).list[0].id; post({type:"ack", id:id0, nick:"별사탕", dev:"devA", tg:"0011", res:"+30"});
ok(ctx.actsWait_().length === 3 && acts("별사탕", "devA2", "0011") === "", "받으면 목록에서 빠지고 같은 아이 다른 기기엔 다시 안 줌");
T("actAdd", {who:"모두", kind:"보석", value:"+1"}); ok(ctx.actsWait_().length === 3, "「모두」는 못 받은 목록에 안 나옴");
NOW += 61 * DAY; ok(ctx.actsWait_().length === 0, "60일 지난 것은 안 나옴");
// ── 3) 아이 번호 나눠 쓰지 않음 ──
let r = T("acctMake", {list:[{rid:"r1", n:"토토", t:"A", id:"toto", bd:"150309"}, {rid:"r2", n:"토토", t:"B", id:"totob", bd:"141201"}, {rid:"r3", n:"젤리", t:"B", id:"jelly", bd:"141202"}]}); ok(r.made === 3, "계정 3개");
T("acctOpen", {days:3});
const a1 = post({type:"acctLogin", id:"toto", pw:"150309", dev:"devaaaa1", n:"폰"}), a2 = post({type:"acctLogin", id:"totob", pw:"141201", dev:"devbbbb2", n:"폰"});
ok(a1.ok && a2.ok && a1.acct.tag && a2.acct.tag && a1.acct.tag !== a2.acct.tag, "이름이 같은 두 아이(다른 반) = 번호가 따로 " + (a1.acct || {}).tag + " / " + (a2.acct || {}).tag);
// ── 4) 반 옮기기 ──
const L = ()=>T("acctList").list, by = id=>L().find(x=>x.id === id);
r = T("acctEdit", {uid:by("totob").uid, t:"A"}); ok(r.err === "dupname" && by("totob").t === "B", "같은 이름이 있는 반으로는 안 옮겨짐 " + JSON.stringify(r).slice(0, 60));
r = T("acctEdit", {uid:by("jelly").uid, t:"A"}); ok(r.ok && by("jelly").t === "A", "이름이 다르면 옮겨짐");
r = T("acctEdit", {uid:by("totob").uid, t:"A", n:"토토리"}); ok(r.ok && by("totob").t === "A" && by("totob").n === "토토리", "이름을 바꾸며 옮기기");
// ── 5) 마지막 로그인 · 승인 못 받음 ──
T("acctOpen", {days:0}); r = post({type:"acctLogin", id:"jelly", pw:"141202", dev:"devcccc3", n:"폰"}); ok(r.wait && !by("jelly").last && by("jelly").pend.length === 1 && !by("jelly").ask, "승인을 기다리는 동안은 마지막 로그인 비어 있음");
const t0 = NOW; NOW += DAY + H; ok(by("jelly").pend.length === 0 && by("jelly").ask === t0, "하루가 지나면 「승인 못 받음」 때를 알려 줌");
const q = post({type:"acctLogin", id:"jelly", pw:"141202", dev:"devcccc3", n:"폰"}); T("acctApprove", {uid:by("jelly").uid, pid:q.pid, yes:1}); r = post({type:"acctWait", id:"jelly", pid:q.pid, dev:"devcccc3"});
ok(r.ok && r.tok && by("jelly").last === NOW && !by("jelly").ask && by("jelly").tag, "승인하면 들어오고 그때가 마지막 로그인 · 번호도 생김");
console.log(bad ? "BAD " + bad : "ALL OK"); process.exit(bad ? 1 : 0);
