// (v749 · 서버 v32) 🏫 학원 패드 얼굴 로그인 — Code.gs 를 가짜 시트·가짜 Firebase 로 노드에서 돌려 봄
// node tools/tests/gs_pad749.js
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto");
const src = fs.readFileSync(path.join(__dirname, "..", "..", "server", "Code.gs"), "utf8");
function Sheet(name){ const S = {name, d:[]};
  const cell = (r, c)=>{ while (S.d.length < r) S.d.push([]); const row = S.d[r - 1]; while (row.length < c) row.push(""); return row; };
  function Range(r, c, nr, nc){ return {
    getValue(){ const row = S.d[r - 1]; return row && row[c - 1] !== undefined ? row[c - 1] : ""; },
    getValues(){ const o = []; for (let i = 0; i < nr; i++){ const row = S.d[r - 1 + i] || []; const a = []; for (let j = 0; j < nc; j++) a.push(row[c - 1 + j] !== undefined ? row[c - 1 + j] : ""); o.push(a); } return o; },
    getDisplayValues(){ return this.getValues().map(a=>a.map(String)); },
    setValue(v){ cell(r, c)[c - 1] = v; return this; }, setValues(V){ V.forEach((a, i)=>a.forEach((v, j)=>{ cell(r + i, c + j)[c - 1 + j] = v; })); return this; },
    setNumberFormat(){ return this; }, setFontWeight(){ return this; }, setDataValidation(){ return this; } }; }
  return Object.assign(S, { getRange(a, b, c, d){ if (typeof a === "string") return Range(1, 1, 1, 1); return Range(a, b, c || 1, d || 1); },
    getLastRow(){ let n = S.d.length; while (n > 0 && !(S.d[n - 1] || []).some(v=>v !== "" && v !== undefined)) n--; return n; },
    appendRow(a){ const n = this.getLastRow() + 1; a.forEach((v, j)=>{ cell(n, j + 1)[j] = v; }); }, setFrozenRows(){}, setTabColor(){}, setColumnWidth(){}, deleteRows(){}, getMaxColumns(){ return 99; }, insertColumnsAfter(){} }); }
let NOW = Date.UTC(2026, 11, 4, 5, 0, 0);   // 2026-12-04 14:00 (한국)
class FDate extends Date { constructor(...a){ if (!a.length) super(NOW); else super(...a); } static now(){ return NOW; } }
const book = {}, props = {ADMIN_KEY:"TK", FB_SECRET:"SECRET", FB_DB:"http://fake"}, cache = {}, DB = {}, calls = [];
const sbytes = buf=>Array.from(buf).map(b=>(b > 127 ? b - 256 : b));
const parts = p=>String(p || "").split("/").filter(Boolean).map(decodeURIComponent);
const getAt = p=>{ let o = DB; for (const k of parts(p)){ if (!o || typeof o !== "object") return null; o = o[k]; } return o === undefined ? null : o; };
const setAt = (p, v)=>{ const P = parts(p); let o = DB; for (let i = 0; i < P.length - 1; i++){ if (!o[P[i]] || typeof o[P[i]] !== "object") o[P[i]] = {}; o = o[P[i]]; } if (v === null) delete o[P[P.length - 1]]; else o[P[P.length - 1]] = JSON.parse(JSON.stringify(v)); };
const ctx = { Date:FDate, console, JSON, Math,
  SpreadsheetApp:{openById:()=>({getSheetByName:n=>book[n] || null, insertSheet:n=>(book[n] = Sheet(n))}), newDataValidation:()=>({requireValueInList(){ return this; }, setAllowInvalid(){ return this; }, setHelpText(){ return this; }, build(){ return {}; }})},
  LockService:{getScriptLock:()=>({waitLock(){}, tryLock(){ return true; }, releaseLock(){}})},
  ContentService:{createTextOutput:t=>({setMimeType(){ return this; }, getContent:()=>t}), MimeType:{JSON:1}},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>(k in props ? props[k] : null), setProperty:(k, v)=>{ props[k] = String(v); }, deleteProperty:k=>{ delete props[k]; }})},
  CacheService:{getScriptCache:()=>({get:k=>(cache[k] && cache[k].until > NOW ? cache[k].v : null), put:(k, v, s)=>{ cache[k] = {v:String(v), until:NOW + s * 1000}; }, remove:k=>{ delete cache[k]; }})},
  UrlFetchApp:{fetch:(u, o)=>{ const m = /^http:\/\/fake(\/[^?]*)\.json\?auth=([^&]*)(&shallow=true)?$/.exec(u); calls.push(u.replace(/auth=[^&]*/, "auth=*"));
    if (!m || decodeURIComponent(m[2]) !== "SECRET") return {getResponseCode:()=>401, getContentText:()=>"{}"};
    const meth = String((o && o.method) || "get").toLowerCase(); let v = null;
    if (meth === "get"){ v = getAt(m[1]); if (m[3] && v && typeof v === "object"){ const s = {}; Object.keys(v).forEach(k=>s[k] = true); v = s; } }
    else if (meth === "delete") setAt(m[1], null); else { v = JSON.parse(o.payload || "null"); setAt(m[1], v); }
    return {getResponseCode:()=>200, getContentText:()=>JSON.stringify(v)}; }},
  Utilities:{getUuid:()=>crypto.randomUUID(), formatDate:d=>new Date(d).toISOString().slice(0, 10),
    computeDigest:(a, s)=>sbytes(crypto.createHash("sha256").update(String(s), "utf8").digest()), DigestAlgorithm:{SHA_256:1}, Charset:{UTF_8:1},
    computeHmacSha256Signature:(v, k)=>sbytes(crypto.createHmac("sha256", String(k)).update(String(v), "utf8").digest()),
    base64EncodeWebSafe:x=>Buffer.from(typeof x === "string" ? Buffer.from(x, "utf8") : Uint8Array.from(x.map(b=>(b < 0 ? b + 256 : b)))).toString("base64").replace(/\+/g, "-").replace(/\//g, "_")},
  Session:{}, Logger:{log(){}} };
vm.createContext(ctx); vm.runInContext(src, ctx);
const post = o=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({key:"HYENG"}, o))}}).getContent());
let bad = 0; const ok = (c, m)=>{ console.log((c ? "OK  " : "BAD ") + m); if (!c) bad++; };


//  ① 선생님: 그 패드에서 등록(acctPadReg) → 패드 비밀값 ps · 목록 · 열쇠 없으면 못 함
//  ② 얼굴 목록(acctPadKids): 등록 패드 + 맞는 ps 만 · 게임 이름·반·아이디·얼굴 · 닫은 계정 빠짐 · 생일·실제 이름 없음
//  ③ 등록 패드 로그인 = 선생님 승인 없이 · 등록 안 된 기기 = 승인 기다림 · ps 틀리면 승인 기다림
//  ④ 다 했어요(acctOut) = 그 아이 기기 목록·/kdev 에서 패드 빠짐 · 남의 출입증으로는 못 함
//  ⑤ 얼굴 번호(acctFace) · 지우기(acctPadDel) 뒤엔 목록·승인 없는 로그인 안 됨
setAt("/hy/roster/t/t1", {n:"돌고래반", e:"🐬"}); setAt("/hy/roster/t/t9", {n:"새싹반", e:"🌱", g:"k"});
let r = post({type:"acctMake", tk:"TK", list:[{id:"toto", n:"토토", t:"t1", rid:"r1", bd:"150309"}, {id:"momo", n:"모모", t:"t1", rid:"r2", bd:"150410"}, {id:"sprout", n:"새싹이", t:"t9", rid:"r9", bd:"200101"}]});
ok(r.ok && r.made === 3, "계정 3개");
ok(post({type:"check", tk:"TK"}).v >= 32, "서버 v32 이상");
// ①
r = post({type:"acctPadReg", tk:"WRONG", dev:"padAAAA11", n:"한양패드1"}); ok(!r.ok && r.err === "badkey", "① 선생님 열쇠 없으면 등록 못 함");
r = post({type:"acctPadReg", tk:"TK", dev:"padAAAA11", n:"한양패드1"}); ok(r.ok && /^[0-9a-f]{32}$/.test(r.ps) && r.n === "한양패드1", "① 등록 → 패드 비밀값 32자");
const PS = r.ps; ok(String(props.ACCT_PADS).indexOf(PS) < 0, "① 서버(스크립트 속성)엔 비밀값 그대로 없음 (해시만)");
r = post({type:"acctPadList", tk:"TK"}); ok(r.ok && r.list.length === 1 && r.list[0].n === "한양패드1" && !r.list[0].hs, "① 목록 1대 (해시는 안 내보냄)");
// ②
r = post({type:"acctPadKids", dev:"padAAAA11", ps:"0".repeat(32)}); ok(!r.ok && r.err === "nopad", "② ps 틀리면 목록 없음");
r = post({type:"acctPadKids", dev:"devHOME11", ps:PS}); ok(!r.ok && r.err === "nopad", "② 다른 기기가 ps 를 알아도 목록 없음");
r = post({type:"acctPadKids", dev:"padAAAA11", ps:PS}); ok(r.ok && r.list.length === 3 && r.n === "한양패드1", "② 등록 패드 = 3명");
const k0 = r.list.find(x=>x.id === "toto"); ok(k0 && k0.n === "토토" && k0.t === "t1" && k0.f === -1, "② 토토 = 게임 이름 · 반 · 얼굴 아직 없음(-1)");
ok(!JSON.stringify(r).match(/150309|bh|ph|salt|uid|devs/), "② 생일·비밀번호 값·uid·기기 목록 안 나감");
// ③
r = post({type:"acctLogin", id:"toto", pw:"150309", dev:"devHOME11", n:"집 패드"}); ok(r.ok && r.wait, "③ 등록 안 된 기기 = 승인 기다림");
r = post({type:"acctLogin", id:"toto", pw:"150309", dev:"padAAAA11", n:"x", pad:"f".repeat(32)}); ok(r.ok && r.wait, "③ ps 틀리면 승인 기다림");
r = post({type:"acctLogin", id:"toto", pw:"150309", dev:"padAAAA11", n:"x", pad:PS}); ok(r.ok && r.tok && r.acct && r.acct.f === -1, "③ 등록 패드 = 승인 없이 들어감");
const T = r; ok(getAt("/kdev/" + T.uid + "/padAAAA11") === true, "③ /kdev 에 패드");
let rowT = book["계정"].d.slice(1).find(x=>x[1] === "toto"); ok(/🏫 한양패드1/.test(String(rowT[12])), "③ 기기 이름 = 🏫 패드 이름");
r = post({type:"acctLogin", id:"momo", pw:"999999", dev:"padAAAA11", n:"x", pad:PS}); ok(!r.ok && r.err === "pw" && r.left === 4, "③ 패드에서도 비밀번호 틀리면 잠금 수");
// ⑤ 얼굴
r = post({type:"acctFace", uid:T.uid, dev:"padAAAA11", ds:"nope", f:3}); ok(!r.ok && r.err === "gone", "⑤ 출입증 비밀값 없으면 얼굴 못 바꿈");
r = post({type:"acctFace", uid:T.uid, dev:"padAAAA11", ds:T.ds, f:3}); ok(r.ok && r.f === 3, "⑤ 얼굴 3번");
r = post({type:"acctFace", uid:T.uid, dev:"padAAAA11", ds:T.ds, f:99}); ok(!r.ok, "⑤ 이상한 얼굴 번호 막음");
r = post({type:"acctPadKids", dev:"padAAAA11", ps:PS}); ok(r.list.find(x=>x.id === "toto").f === 3, "⑤ 목록에 얼굴 3");
r = post({type:"acctRenew", uid:T.uid, dev:"padAAAA11", ds:T.ds}); ok(r.ok && r.acct.f === 3, "⑤ 출입증 다시 받기에도 얼굴");
// ④
r = post({type:"acctOut", uid:T.uid, dev:"padAAAA11", ds:"x"}); ok(!r.ok && r.err === "gone", "④ 비밀값 틀리면 못 뺌");
r = post({type:"acctOut", uid:T.uid, dev:"padAAAA11", ds:T.ds}); ok(r.ok, "④ 다 했어요");
ok(getAt("/kdev/" + T.uid + "/padAAAA11") == null, "④ /kdev 에서 패드 빠짐 (남은 출입증은 규칙이 거절)");
rowT = book["계정"].d.slice(1).find(x=>x[1] === "toto"); ok(!/padAAAA11/.test(String(rowT[12])), "④ 기기 목록에서 빠짐");
r = post({type:"acctRenew", uid:T.uid, dev:"padAAAA11", ds:T.ds}); ok(!r.ok && r.err === "gone", "④ 빠진 뒤 출입증 다시 받기 안 됨");
r = post({type:"acctLogin", id:"toto", pw:"150309", dev:"padAAAA11", n:"x", pad:PS}); ok(r.ok && r.tok, "④ 다음 날 다시 = 또 승인 없이");
// 닫은 계정
r = post({type:"acctList", tk:"TK"}); const sp = r.list.find(x=>x.id === "sprout");
r = post({type:"acctClose", tk:"TK", uid:sp.uid}); ok(r.ok, "닫기");
r = post({type:"acctPadKids", dev:"padAAAA11", ps:PS}); ok(r.list.length === 2 && !r.list.some(x=>x.id === "sprout"), "② 닫은 계정은 목록에서 빠짐");
// ⑤ 지우기
r = post({type:"acctPadDel", tk:"TK", dk:"padAAAA11"}); ok(r.ok, "⑤ 패드 지우기");
r = post({type:"acctPadKids", dev:"padAAAA11", ps:PS}); ok(!r.ok && r.err === "nopad", "⑤ 지운 뒤 목록 없음");
r = post({type:"acctLogin", id:"momo", pw:"150410", dev:"padAAAA11", n:"x", pad:PS}); ok(r.ok && r.wait, "⑤ 지운 뒤 = 승인 기다림");
r = post({type:"acctPadReg", tk:"TK", dev:"x", n:"a"}); ok(!r.ok && r.err === "dev", "기기 코드 모양 이상하면 등록 안 됨");
console.log(bad ? "BAD " + bad : "OK 모두 통과"); process.exit(bad ? 1 : 0);
