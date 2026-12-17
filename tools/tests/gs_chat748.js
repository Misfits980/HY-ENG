// (v748 · 서버 v31) 💬 학원 친구들 채팅 + 🔑 영어+숫자 비밀번호 — Code.gs 를 가짜 시트·가짜 Firebase(얕은 읽기 포함)로 노드에서 돌려 봄
// node tools/tests/gs_chat748.js
//  ① 비밀번호: 생일 6자리 그대로 로그인 · 아이 스스로 바꾸기(acctMyPw) — 이 기기 + 지금 비밀번호 · 영어+숫자 6~12 · 쉬운 것/생일/아이디 막기 · 대문자는 소문자로 · 틀리면 잠금 수 · 유치부 막기
//  ② 선생님 채팅: chatGet(원래 글 · 신고 수 · 아이디) · chatDel · 열쇠 없으면 못 봄
//  ③ 시트: chatArc = 10분 지난 글만 「채팅 YYYY-MM」 탭 · 두 번 돌려도 같은 줄 안 늘어남 · 7일 지난 날은 시트로 옮긴 뒤 Firebase 에서 지움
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
  UrlFetchApp:{fetch:(u, o)=>{ const m = /^http:\/\/fake(\/[^?]*)\.json\?(.*)$/.exec(u); calls.push(u.replace(/auth=[^&]*/, "auth=*"));
    const q = new URLSearchParams(m ? m[2] : "");
    if (!m || q.get("auth") !== "SECRET") return {getResponseCode:()=>401, getContentText:()=>"{}"};
    const meth = String((o && o.method) || "get").toLowerCase(); let v = null;
    /* (v754 P4) 쿼리: shallow · orderBy="$key" + startAt (chatArc 새 글만 읽기) */
    if (meth === "get"){ v = getAt(m[1]); if (q.get("shallow") === "true" && v && typeof v === "object"){ const s = {}; Object.keys(v).forEach(k=>s[k] = true); v = s; }
      else if (q.get("orderBy") === '"$key"' && q.has("startAt") && v && typeof v === "object"){ const s0 = JSON.parse(q.get("startAt")), s = {}; Object.keys(v).sort().filter(k=>k >= s0).forEach(k=>s[k] = v[k]); v = Object.keys(s).length ? s : null; } }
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

// ── 준비: 반 · 계정 ──
setAt("/hy/roster/t/t1", {n:"돌고래반", e:"🐬"}); setAt("/hy/roster/t/t9", {n:"새싹반", e:"🌱", g:"k"});
let r = post({type:"acctMake", tk:"TK", list:[{id:"toto", n:"토토", t:"t1", rid:"r1", bd:"150309"}, {id:"sprout", n:"새싹이", t:"t9", rid:"r9", bd:"200101"}]});
ok(r.ok && r.made === 2, "계정 2개 (초등 토토 · 유치부 새싹이)");
props.ACCT_OPEN = String(NOW + 864e5);   // 승인 없이 기간 (시험 편하게)
const login = (id, pw, dev)=>post({type:"acctLogin", id, pw, dev:dev || "devAAAA11", n:"시험 기기"});
r = login("toto", "150309"); ok(r.ok && r.tok, "① 생일 6자리 그대로 로그인 (자판이 바뀌어도)");
const T = r; const my = (old, pw, x)=>post(Object.assign({type:"acctMyPw", uid:T.uid, dev:"devAAAA11", ds:T.ds, old, pw}, x || {}));
r = my("150309", "abc123"); ok(!r.ok && r.err === "badpw" && r.why === "easy", "쉬운 비밀번호(abc123) 막음 " + JSON.stringify(r));
r = my("150309", "aaaaaa"); ok(!r.ok && r.why === "easy", "같은 글자만 막음");
r = my("150309", "toto"); ok(!r.ok && r.why === "len", "4글자 막음");
r = my("150309", "toto20261234567"); ok(!r.ok && r.why === "len", "13글자 넘음 막음");
r = my("150309", "150309"); ok(!r.ok && r.why === "birth", "생일로 「바꾸기」 막음");
r = my("999999", "sky2026"); ok(!r.ok && r.err === "old" && r.left === 4, "지금 비밀번호가 틀리면 못 바꿈 · 남은 4번");
r = post({type:"acctMyPw", uid:T.uid, dev:"devAAAA11", ds:"wrongds", old:"150309", pw:"sky2026"}); ok(!r.ok && r.err === "gone", "이 기기 비밀값이 틀리면(남의 기기) 못 바꿈");
r = my("150309", "Sky2026"); ok(r.ok && r.pk === "바꿈", "영어+숫자(대문자는 소문자로) 바꿈");
ok(!login("toto", "150309", "devBBBB22").ok, "바꾼 뒤 생일로는 안 들어감");
r = login("toto", "SKY2026", "devBBBB22"); ok(r.ok && r.tok, "새 비밀번호(대문자로 쳐도)로 들어감");
const K = login("sprout", "200101", "devCCCC33"); ok(K.ok, "유치부 생일 로그인");
r = post({type:"acctMyPw", uid:K.uid, dev:"devCCCC33", ds:K.ds, old:"200101", pw:"sprout77"}); ok(!r.ok && r.err === "kinder", "유치부는 스스로 못 바꿈 (선생님만)");
r = post({type:"acctPw", tk:"TK", uid:K.uid, pw:"baby2026"}); ok(r.ok, "선생님은 유치부도 영어+숫자로 바꿀 수 있음");
r = post({type:"acctPw", tk:"TK", uid:K.uid, pw:"123456"}); ok(!r.ok && r.err === "badpw", "선생님도 쉬운 비밀번호는 못 씀");
r = post({type:"acctPw", tk:"TK", uid:K.uid, pw:"sprout"}); ok(!r.ok && r.why === "id", "아이디와 같은 비밀번호 막음");

// ── ② 선생님 채팅 ──
const day = ctx.chToday_(0), old8 = ctx.chToday_(8), mon = "채팅 " + day.slice(0, 4) + "-" + day.slice(4, 6);
const at = m=>NOW - m * 60000;
setAt("/kchat/a/" + day + "/m1", {u:T.uid, n:"토토", t:"t1", m:"마이타운 가자!", at:at(30)});
setAt("/kchat/a/" + day + "/m2", {u:K.uid, n:"새싹이", t:"t9", m:"아 *** 졌다", at:at(20), b:1});
setAt("/kchat/r/" + day + "/m2", {u:K.uid, m:"아 씨 졌다"}); setAt("/kchat/rep/" + day + "/m2/" + T.uid, at(19));
setAt("/kchat/a/" + day + "/m3", {u:T.uid, n:"토토", t:"t1", m:"방금 한 말", at:at(2)});
setAt("/kchat/a/" + old8 + "/z1", {u:T.uid, n:"토토", t:"t1", m:"지난주 말", at:NOW - 8 * 864e5});
r = post({type:"chatGet", day}); ok(!r.ok, "열쇠 없으면 채팅 못 봄 (" + r.err + ")");
r = post({type:"chatGet", tk:"WRONG", day}); ok(!r.ok && r.err === "badkey", "틀린 열쇠 = 못 봄");
r = post({type:"chatGet", tk:"TK", day}); const L = r.list || [];
ok(r.ok && L.length === 3 && L[0].id === "m1" && L[0].aid === "toto", "오늘 말 3개 · 차례대로 · 아이디(toto) 붙음");
const m2 = L.find(x=>x.id === "m2") || {}; ok(m2.b === 1 && m2.r === "아 씨 졌다" && m2.rep === 1, "거른 말 = 원래 글 · 신고 1");
r = post({type:"chatGet", tk:"TK"}); ok(r.ok && r.day === day, "날을 안 주면 오늘");

// ── ③ 시트 ──
r = post({type:"chatArc", tk:"TK"}); let sh = book[mon];
ok(r.ok && sh && sh.getLastRow() === 1 + 2 + 0, "10분 지난 오늘 말 2개만 시트로 (방금 한 말은 다음에) · 지난주 날도 " + JSON.stringify(r));
const shOld = book["채팅 " + old8.slice(0, 4) + "-" + old8.slice(4, 6)];
const allRows = Object.values(book).filter(b=>/^채팅 /.test(b.name)).reduce((n, b)=>n + b.getLastRow() - 1, 0);
ok(allRows === 3, "시트 줄 모두 3 (오늘 2 + 지난주 1) — 지금 " + allRows);
ok(getAt("/kchat/a/" + old8) === null, "7일 지난 날은 시트로 옮긴 뒤 Firebase 에서 지움");
ok(getAt("/kchat/a/" + day + "/m1") !== null, "오늘 말은 Firebase 에 그대로");
const row2 = sh.d.find(x=>x[9] === "m2") || []; ok(row2[5] === "아 *** 졌다" && row2[6] === "아 씨 졌다" && row2[7] === 1 && row2[3] === "sprout", "시트 줄: 보인 글 · 원래 글 · 신고 · 아이디 " + JSON.stringify(row2));
r = post({type:"chatArc", tk:"TK"}); ok(r.ok && r.added === 0 && sh.getLastRow() === 3, "또 돌려도 같은 줄이 안 늘어남");
NOW += 11 * 60000; r = post({type:"chatArc", tk:"TK"}); ok(r.ok && r.added === 1 && sh.getLastRow() === 4, "10분 지나면 남은 말도 시트로");
r = post({type:"chatDel", tk:"TK", day, id:"m2"}); ok(r.ok && getAt("/kchat/a/" + day + "/m2") === null && getAt("/kchat/r/" + day + "/m2") === null, "🗑 선생님 지우기 = 글·원래 글 지움");
r = post({type:"chatDel", tk:"TK", day:"x", id:"m1"}); ok(!r.ok, "이상한 날은 안 지움");
r = post({type:"chatSetup", tk:"TK"}); ok(!r.ok && r.err === "noscript", "트리거 켜기 = (시험에는 ScriptApp 없음) 알림만");
ok(!calls.some(u=>/auth=SECRET/.test(u)), "(주소에 비밀값이 그대로 남지 않게 기록만 가림)");
console.log(bad ? "FAIL " + bad : "ALL OK"); process.exit(bad ? 1 : 0);
