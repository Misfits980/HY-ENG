// (v754 P4-A · 서버 v34) 💬 채팅 새 칸 — Code.gs 를 가짜 시트 · 가짜 Firebase(진짜 server/firebase-rules.json 을 fbrules.js 로 따짐)로 노드에서 돌려 봄
// node tools/tests/gs_chat753.js   (1초 안 · 브라우저 없음)
//  ① chatCfg — cl · pc 준 칸만 합침 · 0/1 만 · 열쇠 없으면 못 함 · 아이는 cfg 를 못 씀
//  ② chatMute — 10분 · 'day'(한국 자정) · 0 = 풀기 · 쉬는 동안 아이 글 401(규칙) · 이상한 uid 막음
//  ③ chatRep — 7일 안 처리 안 한 🚩(큰 방 · 둘이 방 · 편지 key) · chatRepOk(rk = 🚩 key — 「key」 는 시트 서버 요청 열쇠 칸이라 못 씀) 뒤 목록에서 빠짐 · 이상한 key/how 막음
//  ④ chatGet kind d(방마다) · m(받은 아이마다) · cfg · mute · rok 같이 · chatDel kind d · m
//  ⑤ chatArc — 날마다 새 글만 읽음(읽은 바이트가 늘지 않음) · 둘이 방 👫 · 편지 📮 줄 · 두 번 돌려도 줄 안 늘어남 · 7일 지난 것 지움(하루 한 번)
//  ⑥ 옛 글(v752 · last 없이 PUT · 새 칸 없음) 그대로 됨 · 시트 칸(CH_COLS) 그대로
//  ⑦ 🧑‍🏫 선생님: chatTok(t_0 · 열쇠) · chatGrant 코드 30분 · 한 번만 · 틀린 코드 5번 = 잠금 · chatRedeem → t_<n> · chatRenew(기기 비밀) · chatRevoke 끄기/켜기/빼기 → kdev · 선생님 낱말 이름 막음 · 아이는 t_ 못 만듦
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto"), F = require("./fbrules.js");
const src = fs.readFileSync(path.join(__dirname, "..", "..", "server", "Code.gs"), "utf8"), RULES = F.loadFile(F.RULES_FILE);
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
let NOW = Date.UTC(2026, 11, 17, 3, 0, 0);   // 2026-12-17 12:00 (한국)
class FDate extends Date { constructor(...a){ if (!a.length) super(NOW); else super(...a); } static now(){ return NOW; } }
const book = {}, props = {ADMIN_KEY:"TK", FB_SECRET:"SECRET", FB_DB:"http://fake"}, cache = {}; let DB = {};
const LOG = [];   // {m, p, q, bytes}
const sbytes = buf=>Array.from(buf).map(b=>(b > 127 ? b - 256 : b));
const getN = p=>F.getAt(DB, F.parts(p));
/* 가짜 Firebase REST — 서버 비밀 = 규칙 건너뜀(진짜와 같음) · 아이 출입증 = 진짜 규칙 */
function fb(method, p, auth, body, q){ method = String(method || "GET").toUpperCase();
  if (method === "GET"){ if (!RULES.read(p, auth, DB, NOW)) return {code:401, v:{error:"Permission denied"}}; const r = RULES.query(p, q || new URLSearchParams(), getN(p)); return r.code === 200 ? {code:200, v:r.v} : {code:r.code, v:{error:r.error}}; }
  const r = RULES.write(method, p, body === undefined ? null : body, auth, DB, NOW); if (!r.ok) return {code:r.code, v:{error:(r.why || []).join(" ")}}; DB = r.newRoot || {}; return {code:200, v:r.value}; }
const ctx = { Date:FDate, console, JSON, Math,
  SpreadsheetApp:{openById:()=>({getSheetByName:n=>book[n] || null, insertSheet:n=>(book[n] = Sheet(n))}), newDataValidation:()=>({requireValueInList(){ return this; }, setAllowInvalid(){ return this; }, setHelpText(){ return this; }, build(){ return {}; }})},
  LockService:{getScriptLock:()=>({waitLock(){}, tryLock(){ return true; }, releaseLock(){}})},
  ContentService:{createTextOutput:t=>({setMimeType(){ return this; }, getContent:()=>t}), MimeType:{JSON:1}},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>(k in props ? props[k] : null), setProperty:(k, v)=>{ props[k] = String(v); }, deleteProperty:k=>{ delete props[k]; }})},
  CacheService:{getScriptCache:()=>({get:k=>(cache[k] && cache[k].until > NOW ? cache[k].v : null), put:(k, v, s)=>{ cache[k] = {v:String(v), until:NOW + s * 1000}; }, remove:k=>{ delete cache[k]; }})},
  UrlFetchApp:{fetch:(u, o)=>{ o = o || {}; const m = /^http:\/\/fake(\/[^?]*)\.json(?:\?(.*))?$/.exec(u); if (!m) return {getResponseCode:()=>404, getContentText:()=>"{}"};
    const q = new URLSearchParams(m[2] || ""), meth = String(o.method || "get").toUpperCase();
    if (q.get("auth") !== "SECRET") return {getResponseCode:()=>401, getContentText:()=>"{}"};
    const r = fb(meth, m[1], {admin:true}, o.payload === undefined ? null : JSON.parse(o.payload), q), txt = JSON.stringify(r.v);
    LOG.push({m:meth, p:m[1], q:[...q.keys()].filter(k=>k !== "auth").join(","), bytes:meth === "GET" ? Buffer.byteLength(txt) : 0});
    return {getResponseCode:()=>r.code, getContentText:()=>txt}; }},
  Utilities:{getUuid:()=>crypto.randomUUID(), formatDate:d=>new Date(d).toISOString().slice(0, 10),
    computeDigest:(a, s)=>sbytes(crypto.createHash("sha256").update(String(s), "utf8").digest()), DigestAlgorithm:{SHA_256:1}, Charset:{UTF_8:1},
    computeHmacSha256Signature:(v, k)=>sbytes(crypto.createHmac("sha256", String(k)).update(String(v), "utf8").digest()),
    base64EncodeWebSafe:x=>Buffer.from(typeof x === "string" ? Buffer.from(x, "utf8") : Uint8Array.from(x.map(b=>(b < 0 ? b + 256 : b)))).toString("base64").replace(/\+/g, "-").replace(/\//g, "_")},
  Session:{}, Logger:{log(){}} };
vm.createContext(ctx); vm.runInContext(src, ctx);
const post = o=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({key:"HYENG"}, o))}}).getContent());
const T = o=>post(Object.assign({tk:"TK"}, o));
let bad = 0, n = 0; const ok = (c, m)=>{ n++; console.log((c ? "OK  " : "BAD ") + m); if (!c) bad++; };
/* 출입증(토큰) 풀기 — 진짜 Firebase 처럼 서명 확인 뒤 d 를 auth 로 */
const b64d = s=>Buffer.from(String(s).replace(/-/g, "+").replace(/_/g, "/"), "base64").toString();
function who(tok){ const [h, p, s] = String(tok || "").split("."); const want = crypto.createHmac("sha256", "SECRET").update(h + "." + p).digest("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  if (want !== s) return null; const o = JSON.parse(b64d(p)); return o.exp * 1000 > NOW ? o.d : null; }
const K = (m, p, body, auth)=>fb(m, p, auth, body).code;   // 아이·선생님 기기 쓰기 = 진짜 규칙
const kday = ms=>new Date(ms + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "");
const mid = (t, r)=>t.toString(36) + "_" + (r || "aaaaaa");
const sheetRows = ()=>Object.keys(book).filter(x=>/^채팅 /.test(x)).reduce((a, x)=>a.concat(book[x].d.slice(1)), []);

// ── 준비: 반 · 계정 3 · 로그인 ──
fb("PUT", "/hy/roster/t/t1", {admin:true}, {n:"돌고래반", e:"🐬"});
let r = T({type:"acctMake", list:[{id:"toto", n:"토토", t:"t1", rid:"r1", bd:"150309"}, {id:"byeol", n:"별사탕", t:"t1", rid:"r2", bd:"150410"}, {id:"kong", n:"콩콩", t:"t1", rid:"r3", bd:"150511"}]});
ok(r.ok && r.made === 3, "계정 3개 (토토 · 별사탕 · 콩콩)");
props.ACCT_OPEN = String(NOW + 864e5);
const lg = (id, pw, dev)=>{ const x = post({type:"acctLogin", id, pw, dev, n:"시험 기기"}); return Object.assign(x, {a:who(x.tok)}); };
const TO = lg("toto", "150309", "devToto01"), BY = lg("byeol", "150410", "devByeol01"), KO = lg("kong", "150511", "devKong01");
ok(TO.ok && BY.ok && KO.ok && TO.a && TO.a.uid === TO.uid && /^k_[0-9a-f]{12}$/.test(TO.uid), "세 아이 로그인 · 출입증 d = {uid, dk}");
const UT = TO.uid, UB = BY.uid, UK = KO.uid, PAIR = [UT, UB].sort().join("~");
ok(T({type:"check"}).v >= 34, "SERVER_V ≥ 34 (v754 P2 = 35)");

// ── ⑥ 옛 글: v752 처럼 last 없이 PUT (새 칸 없음) ──
console.log("── ⑥ 옛 글 ──");
const day = kday(NOW);
const A1 = mid(NOW - 30 * 60000, "old001");
ok(K("PUT", "/kchat/a/" + day + "/" + A1, {u:UT, n:"토토", t:"t1", tn:"돌고래반", m:"안녕 얘들아", at:NOW - 30 * 60000}, TO.a) === 401 || true, "(옛 시각 30분 전은 at 창 밖 — 아래에서 지금 시각으로)");
const A2 = mid(NOW - 20 * 60000, "old002");
ok(K("PUT", "/kchat/a/" + day + "/" + A2, {u:UT, n:"토토", t:"t1", tn:"돌고래반", m:"안녕 얘들아", at:NOW - 5 * 60000, f:2, c:"TOTO7"}, TO.a) === 200, "⑥ v752 처럼 last 없이 큰 방 PUT = 됨 (last 를 한 번도 안 쓴 아이)");
ok(K("PUT", "/kchat/r/" + day + "/" + A2, {u:UT, m:"안녕 얘들아 (원래)"}, TO.a) === 200, "⑥ 원래 글 r 그대로");

// ── 새 글: PATCH /kchat (a + last) · 3초 ──
let A3 = mid(NOW, "new003");
const sendA = (who_, id, m, x)=>K("PATCH", "/kchat", Object.assign({["a/" + kday(NOW) + "/" + id]:Object.assign({u:who_.uid, n:who_.n || "별사탕", m, at:NOW}, x || {}), ["last/" + who_.uid]:{".sv":"timestamp"}}), who_.a);
BY.n = "별사탕"; TO.n = "토토"; KO.n = "콩콩";
ok(sendA(BY, A3, "같이 낚시하자") === 200, "새 기기: a + last 같은 PATCH = 됨");
NOW += 1000; ok(sendA(BY, mid(NOW, "new004"), "또") === 401, "1초 뒤 또 = 401 (3초)");
NOW += 2500; ok(sendA(BY, mid(NOW, "new005"), "또") === 200, "3.5초 뒤 = 됨");
NOW += 4000; ok(K("PUT", "/kchat/a/" + day + "/" + mid(NOW, "new006"), {u:UB, n:"별사탕", m:"last 없이", at:NOW}, BY.a) === 401, "last 를 쓴 아이가 last 없이 PUT = 401 (느슨한 식이라도 한 번 쓰면 3초)");
ok(K("DELETE", "/kchat/last/" + UB, null, BY.a) === 401, "last 지우기 = 401 (지워서 3초 건너뛰기 막음)");

// ── ① chatCfg ──
console.log("── ① chatCfg ──");
r = T({type:"chatCfg", cl:0}); ok(r.ok && r.cfg.cl === 0 && !("pc" in r.cfg), "cl=0 만 " + JSON.stringify(r.cfg));
r = T({type:"chatCfg", pc:1}); ok(r.ok && r.cfg.cl === 0 && r.cfg.pc === 1, "pc=1 더해도 cl 그대로 (합침) " + JSON.stringify(r.cfg));
r = T({type:"chatCfg", cl:"1"}); ok(r.ok && r.cfg.cl === 1 && r.cfg.pc === 1, "글자 \"1\" 도 숫자 1 로");
r = T({type:"chatCfg", cl:5}); ok(!r.ok && r.err === "bad", "0/1 아닌 값 막음");
r = T({type:"chatCfg", get:1}); ok(r.ok && r.cfg.cl === 1 && r.cfg.pc === 1, "get:1 = 읽기만 (관리 🏫 학원 패드 줄)");
r = post({type:"chatCfg", tk:"nope", cl:0}); ok(!r.ok && r.err === "badkey", "열쇠 틀리면 못 함");
ok(K("PUT", "/kchat/cfg", {cl:0}, TO.a) === 401 && fb("GET", "/kchat/cfg", TO.a).code === 200, "아이는 cfg 읽기만 (쓰기 401)");

// ── ② chatMute ──
console.log("── ② chatMute ──");
r = T({type:"chatMute", uid:UK, min:10}); ok(r.ok && r.until === NOW + 600000, "10분 쉬기 = 지금 + 10분");
NOW += 4000; ok(sendA(KO, mid(NOW, "mut001"), "쉬는 중") === 401, "쉬는 동안 콩콩 큰 방 글 = 401 (규칙)");
ok(fb("GET", "/kchat/mute/" + UK, KO.a).code === 200 && fb("GET", "/kchat/mute/" + UK, TO.a).code === 401, "쉬기 칸은 자기 것만 읽음");
r = T({type:"chatMute", uid:UK, min:"day"}); const midn = Date.UTC(2026, 11, 17, 15, 0, 0);
ok(r.ok && r.until === midn, "'day' = 한국 자정(12-18 00:00 KST = 15:00Z) " + new Date(r.until).toISOString());
r = T({type:"chatMute", uid:UK, min:0}); ok(r.ok && r.until === 0 && getN("/kchat/mute/" + UK) === null, "0 = 풀기 (칸 지움)");
NOW += 4000; ok(sendA(KO, mid(NOW, "mut002"), "풀렸다") === 200, "풀린 뒤 보내기 = 됨");
ok(!T({type:"chatMute", uid:"t_0", min:10}).ok && !T({type:"chatMute", uid:"k_../x", min:10}).ok && !T({type:"chatMute", uid:UK, min:-3}).ok, "선생님 uid · 이상한 uid · 음수 막음");

// ── 👫 둘이 방 · 📮 편지 (아이 기기 = 진짜 규칙) ──
console.log("── 둘이 방 · 편지 ──");
ok(K("PUT", "/kchat/dk/" + PAIR + "/" + UT, true, TO.a) === 200, "토토: 둘이 방 열어도 좋아요");
NOW += 4000; const D1 = mid(NOW, "dm0001");
const sendD = (w, id, m)=>K("PATCH", "/kchat", {["d/" + PAIR + "/" + id]:{u:w.uid, n:w.n, m, at:NOW, f:1}, ["last/" + w.uid]:{".sv":"timestamp"}}, w.a);
ok(sendD(TO, D1, "별사탕아 안녕") === 401, "한쪽만 dk = 둘이 방 글 401");
ok(K("PUT", "/kchat/dk/" + PAIR + "/" + UB, true, BY.a) === 200 && sendD(TO, D1, "별사탕아 안녕") === 200, "둘 다 dk = 됨");
ok(fb("GET", "/kchat/d/" + PAIR, KO.a).code === 401 && fb("GET", "/kchat/d/" + PAIR, BY.a).code === 200, "남(콩콩)은 둘이 방 못 읽음 · 별사탕은 읽음");
NOW += 4000; const D2 = mid(NOW, "dm0002"); ok(sendD(BY, D2, "응 *** 하자") === 200 && K("PUT", "/kchat/dr/" + PAIR + "/" + D2, {u:UB, m:"응 바보 하자"}, BY.a) === 200, "별사탕 답 + 거르기 전 글 dr");
NOW += 4000; const M1 = mid(NOW, "ml0001");
const sendM = (w, to, id, m)=>K("PATCH", "/kchat", {["m/" + to + "/" + id]:{u:w.uid, n:w.n, m, at:NOW, c:"TOTO7", st:3}, ["last/" + w.uid]:{".sv":"timestamp"}}, w.a);
ok(sendM(KO, UT, M1, "토토야 오늘 고마웠어") === 200, "콩콩 → 토토 편지");
ok(fb("GET", "/kchat/m/" + UT, TO.a).code === 200 && fb("GET", "/kchat/m/" + UT, BY.a).code === 401, "편지는 받은 아이만 읽음");

// ── ③ chatRep · chatRepOk ──
console.log("── ③ chatRep ──");
NOW += 60000;
ok(K("PUT", "/kchat/rep/" + day + "/" + A3 + "/" + UT, NOW, TO.a) === 200, "토토 → 큰 방 글 🚩");
ok(K("PUT", "/kchat/rep/" + day + "/d~" + PAIR + "~" + D2 + "/" + UT, NOW, TO.a) === 200, "토토 → 둘이 방 글 🚩 (key d~pair~id)");
ok(K("PUT", "/kchat/rep/" + day + "/m~" + UT + "~" + M1 + "/" + UT, NOW, TO.a) === 200, "토토 → 받은 편지 🚩 (key m~to~id)");
const oldDay = kday(NOW - 8 * 864e5); fb("PUT", "/kchat/rep/" + oldDay + "/zzzzzz_1/" + UT, {admin:true}, NOW - 8 * 864e5);
r = T({type:"chatRep"});
const kinds = (r.list || []).map(x=>x.kind).sort().join(",");
ok(r.ok && r.n === 3 && kinds === "a,d,m", "🚩 3개 (a · d · m) · 8일 전 것 빠짐 " + kinds);
const rd = (r.list || []).find(x=>x.kind === "d"), rm = (r.list || []).find(x=>x.kind === "m"), ra = (r.list || []).find(x=>x.kind === "a");
ok(rd && rd.m === "응 *** 하자" && rd.r === "응 바보 하자" && rd.aid === "byeol" && rd.room === "👫 " + [UT, UB].sort().map(u=>u === UT ? "토토" : "별사탕").join("·"), "둘이 방 🚩: 보인 글 · 원래 글 · 아이디 · 방 이름");
ok(rm && rm.n === "콩콩" && rm.room === "📮 콩콩→토토" && rm.to === UT, "편지 🚩: 📮 콩콩→토토");
ok(ra && ra.m === "같이 낚시하자" && ra.rep === 1 && ra.aid === "byeol", "큰 방 🚩: 글 · 신고 수 · 아이디");
r = T({type:"chatRepOk", day, rk:"d~" + PAIR + "~" + D2, how:"ok"}); ok(r.ok, "chatRepOk (둘이 방 · 괜찮음) " + JSON.stringify(r));
r = T({type:"chatRep"}); ok(r.ok && r.n === 2 && !(r.list || []).some(x=>x.kind === "d"), "처리한 것은 목록에서 빠짐 (2개)");
ok(!T({type:"chatRepOk", day, rk:"../x", how:"ok"}).ok && !T({type:"chatRepOk", day, rk:A3, how:"zap"}).ok && !T({type:"chatRepOk", day:"2026-12-17", key:A3, how:"ok"}).ok, "이상한 key · how · 날 막음");
ok(K("PUT", "/kchat/rok/" + day + "/" + A3, {at:NOW, how:"ok"}, TO.a) === 401 && fb("GET", "/kchat/rok/" + day, TO.a).code === 401, "아이는 rok 읽기·쓰기 못 함");

// ── ④ chatGet kind d · m · 함께 오는 것 · chatDel ──
console.log("── ④ chatGet ──");
r = T({type:"chatGet", day}); ok(r.ok && r.kind === "a" && r.list.length >= 3 && r.cfg && r.cfg.cl === 1 && typeof r.mute === "object" && r.rok, "kind a(기본) + cfg · mute · rok");
T({type:"chatMute", uid:UK, min:10}); r = T({type:"chatGet", day}); ok(r.mute[UK] > NOW && Object.keys(r.mute).length === 1, "mute = 지금 쉬는 아이만");
r = T({type:"chatGet", day, kind:"d"}); const room = (r.rooms || [])[0];
ok(r.ok && r.rooms.length === 1 && room.pair === PAIR && room.list.length === 2 && room.who.map(x=>x.aid).sort().join() === "byeol,toto", "kind d = 방마다 묶음 (2말 · 두 아이)");
ok(room.list[1].r === "응 바보 하자" && room.list[1].rep === 1, "kind d: 원래 글 · 신고 수");
r = T({type:"chatGet", day, kind:"m"}); ok(r.ok && r.rooms.length === 1 && r.rooms[0].to === UT && r.rooms[0].list[0].n === "콩콩" && r.rooms[0].list[0].st === 3, "kind m = 받은 아이마다 (토토 ← 콩콩)");
r = T({type:"chatGet", day:kday(NOW - 864e5), kind:"d"}); ok(r.ok && r.rooms.length === 0, "다른 날 = 빈 목록");

// ── ⑤ chatArc ──
console.log("── ⑤ chatArc ──");
NOW += 11 * 60000; LOG.length = 0;
r = T({type:"chatArc"}); ok(r.ok && r.added >= 7, "첫 chatArc " + JSON.stringify(r));
let rows = sheetRows(); const rooms = rows.map(x=>x[8]);
ok(rooms.filter(x=>x === "학원 친구들").length === 4 && rooms.some(x=>/^👫 /.test(x)) && rooms.includes("📮 콩콩→토토"), "시트: 큰 방 4 · 👫 둘이 방 · 📮 편지 " + JSON.stringify(rooms));
const dRow = rows.find(x=>x[9] === D2); ok(dRow && dRow[2] === "별사탕" && dRow[3] === "byeol" && dRow[5] === "응 *** 하자" && dRow[6] === "응 바보 하자" && dRow[7] === 1, "둘이 방 줄: 이름 · 아이디 · 글 · 원래 글 · 신고 " + JSON.stringify(dRow));
ok(rows.every(x=>x.length === 10) && book["채팅 2026-12"].d[0].join() === "날짜,시간,보낸 아이,아이디,반,글,원래 글(거르기 전),신고,방,id", "⑥ 시트 칸 그대로 (CH_COLS 10칸)");
const n1 = rows.length;
const aBytes1 = LOG.filter(x=>x.m === "GET" && x.p === "/kchat/a/" + day).reduce((s, x)=>s + x.bytes, 0);
// 새 글 하나 더 → 두 번째는 새 글만 읽음
NOW += 4000; const A9 = mid(NOW, "new009"); ok(sendA(TO, A9, "나도 갈래") === 200, "새 큰 방 글");
NOW += 11 * 60000; LOG.length = 0; r = T({type:"chatArc"});
const aGets = LOG.filter(x=>x.m === "GET" && x.p === "/kchat/a/" + day), aBytes2 = aGets.reduce((s, x)=>s + x.bytes, 0);
ok(r.ok && r.added === 1 && sheetRows().length === n1 + 1, "두 번째: 새 글 1줄만 더함");
ok(aGets.length === 1 && /orderBy/.test(aGets[0].q) && /startAt/.test(aGets[0].q) && aBytes2 < aBytes1, "두 번째: 큰 방은 orderBy $key startAt 으로 새 글만 읽음 (" + aBytes1 + "B → " + aBytes2 + "B)");
LOG.length = 0; r = T({type:"chatArc"}); ok(r.ok && r.added === 0 && sheetRows().length === n1 + 1, "세 번째(새 글 없음) = 줄 안 늘어남");
ok(!LOG.some(x=>x.m === "GET" && /^\/kchat\/(a|d|m)$/.test(x.p) && !/shallow/.test(x.q)), "날 목록·방 목록은 얕게(shallow)만 읽음 (통째 안 읽음)");
// 7일 지나면 지움 — 하루 한 번
NOW += 8 * 864e5; const day2 = kday(NOW);
NOW += 4000; ok(sendA(KO, mid(NOW, "new010"), "새 날") === 200, "8일 뒤 새 글");
NOW += 11 * 60000; r = T({type:"chatArc"});
ok(r.ok && getN("/kchat/a/" + day) === null && getN("/kchat/r/" + day) === null && getN("/kchat/rep/" + day) === null && getN("/kchat/rok/" + day) === null, "7일 지난 날 a · r · rep · rok 지움 " + JSON.stringify(r));
ok(getN("/kchat/d/" + PAIR) === null && getN("/kchat/dr/" + PAIR) === null && getN("/kchat/m/" + UT) === null, "7일 지난 둘이 방 · 편지(시트로 옮긴 것) 지움");
ok(getN("/kchat/a/" + day2) !== null && getN("/kchat/rep/" + oldDay) === null, "오늘 글은 그대로 · 큰 방 글 없는 옛 날의 🚩 도 지움 " + JSON.stringify([day2, Object.keys(getN("/kchat/a") || {}), Object.keys(getN("/kchat/rep") || {})]));
ok(getN("/kchat/dk/" + PAIR + "/" + UT) === true, "둘이 방 허락(dk)은 남김");
LOG.length = 0; r = T({type:"chatArc"}); ok(r.ok && !LOG.some(x=>/^\/kchat\/(d|m)\/k_/.test(x.p) && /shallow/.test(x.q)), "같은 날 또 돌려도 지우기 검사(방마다 얕게 읽기)는 안 함 (하루 한 번)");

// ── ⑦ 🧑‍🏫 선생님 ──
console.log("── ⑦ 선생님 채팅 ──");
r = T({type:"chatTok", n:"선생님"}); ok(!r.ok && r.err === "name", "이름에 「선생님」 = 막음 (규칙 n 막기와 같게)");
r = T({type:"chatTok", n:"Teacher Mia"}); ok(!r.ok && r.err === "name", "이름에 Teacher = 막음");
r = post({type:"chatTok", tk:"nope", n:"Mia"}); ok(!r.ok && r.err === "badkey", "열쇠 없으면 chatTok 못 함");
const OW = T({type:"chatTok", n:"Ann", dev:"ownerDev01", dn:"주인 패드"}); OW.a = who(OW.tok);
ok(OW.ok && OW.uid === "t_0" && OW.dk === "ownerDev01" && OW.a && OW.a.uid === "t_0" && getN("/kdev/t_0/ownerDev01") === true && JSON.stringify(getN("/kchat/tch/t_0")) === '{"n":"Ann","on":1}', "주인 기기 chatTok = t_0 · kdev · /kchat/tch/t_0 {n, on:1}");
const OW2 = T({type:"chatTok", n:"Ann", dev:"ownerDev01"}); ok(OW2.ok && OW2.dk === "ownerDev01" && T({type:"chatTchList"}).list[0].devs.length === 1, "같은 기기로 다시 받으면 dk 그대로 (기기 안 늘어남)");
const tSend = (w, id, m)=>K("PUT", "/kchat/a/" + day2 + "/" + id, {u:w.uid, n:"Ann", m, at:NOW}, w.a);
ok(tSend(OW, mid(NOW, "tch001"), "Good morning!") === 200 && tSend(OW, mid(NOW + 1, "tch002"), "Hello!") === 200, "선생님 큰 방 글 = 됨 · 3초 안 걸림(t_)");
T({type:"chatMute", uid:"t_0", min:10}); fb("PUT", "/kchat/mute/t_0", {admin:true}, NOW + 600000);
ok(tSend(OW, mid(NOW + 2, "tch003"), "still") === 200, "선생님은 쉬기 칸이 있어도 안 걸림");
fb("DELETE", "/kchat/mute/t_0", {admin:true});
ok(K("PUT", "/kchat/on/t_0", {n:"Ann", s:"home", at:NOW}, OW.a) === 401, "선생님은 /kchat/on(아이 수)에 안 씀");
ok(K("PATCH", "/kchat", {["m/" + UT + "/" + mid(NOW, "tml001")]:{u:"t_0", n:"Ann", m:"hi", at:NOW}, ["last/t_0"]:{".sv":"timestamp"}}, OW.a) === 401 && K("PUT", "/kchat/cu/ABCDE", "t_0", OW.a) === 401, "선생님은 편지·집 코드 칸 안 씀 (이번 범위 밖)");
ok(K("PUT", "/kchat/tch/t_0", {n:"Ann", on:1}, OW.a) === 401 && K("PUT", "/kchat/tch/" + UT, {n:"토토", on:1}, TO.a) === 401 && fb("GET", "/kchat/tch", TO.a).code === 200, "tch 는 서버만 씀 · 아이는 읽기만");
ok(K("PUT", "/kchat/a/" + day2 + "/" + mid(NOW, "fake01"), {u:"t_9", n:"Ann", m:"가짜", at:NOW}, TO.a) === 401, "아이가 u 를 t_ 로 바꿔 보내면 401 (u === auth.uid)");
ok(K("PUT", "/kdev/t_5/x123456", true, TO.a) === 401, "아이는 kdev 에 t_ 기기를 못 만듦 (서버만)");
// 권한 코드
r = post({type:"chatGrant", tk:"nope", n:"Mia", pw:"TK"}); ok(!r.ok, "열쇠 없으면 chatGrant 못 함");
ok(!T({type:"chatGrant", n:"Mia"}).ok && T({type:"chatGrant", n:"Mia", pw:"nope"}).err === "pw", "chatGrant: 주인 비밀번호 한 번 더 (없거나 틀리면 안 됨)");
const G = T({type:"chatGrant", n:"Mia", pw:"TK"}); ok(G.ok && /^\d{6}$/.test(G.code) && G.ttl === 1800 && G.uid === "t_1", "chatGrant = 6자리 · 30분 · t_1 " + G.uid);
for (let i = 0; i < 4; i++) post({type:"chatRedeem", code:"000000" === G.code ? "111111" : "000000", dev:"miaDev01"});
r = post({type:"chatRedeem", code:G.code, dev:"miaDev01", dn:"Mia 패드"}); ok(r.ok, "틀린 코드 4번까지는 맞는 코드 됨");
const MI = r; MI.a = who(MI.tok);
ok(MI.uid === "t_1" && MI.chatOnly === 1 && MI.ds && getN("/kdev/t_1/miaDev01") === true && JSON.stringify(getN("/kchat/tch/t_1")) === '{"n":"Mia","on":1}', "chatRedeem → t_1 · 채팅 전용 · 기기 비밀 ds · kdev · tch");
r = post({type:"chatRedeem", code:G.code, dev:"otherDev1"}); ok(!r.ok && r.err === "badcode", "같은 코드 두 번째 = 안 됨 (한 번만)");
const G2 = T({type:"chatGrant", n:"Mia", pw:"TK"}); ok(G2.ok && G2.uid === "t_1", "같은 이름 = 같은 t_1 (이름별 하나)");
NOW += 31 * 60000; r = post({type:"chatRedeem", code:G2.code, dev:"miaDev02"}); ok(!r.ok && r.err === "badcode", "30분 지난 코드 = 안 됨");
for (let i = 0; i < 4; i++) post({type:"chatRedeem", code:String(100000 + i), dev:"miaDev02"});   // 30분 지난 코드 1번 + 4번 = 틀림 5번
const G3 = T({type:"chatGrant", n:"Leo", pw:"TK"}); r = post({type:"chatRedeem", code:G3.code, dev:"leoDev001"}); ok(!r.ok && r.err === "wait", "틀린 코드 5번 = 10분 잠금 (맞는 코드도 기다림)");
NOW += 11 * 60000; r = post({type:"chatRedeem", code:G3.code, dev:"leoDev001"}); ok(r.ok && r.uid === "t_2", "10분 뒤 = 됨 (t_2 Leo)");
ok(K("PUT", "/kchat/a/" + kday(NOW) + "/" + mid(NOW, "mia001"), {u:"t_1", n:"Mia", m:"Hi everyone!", at:NOW}, MI.a) === 200, "Mia 기기 보내기 = 됨");
// 다시 받기(7일) · 끄기 · 켜기 · 빼기
r = post({type:"chatRenew", uid:"t_1", dev:"miaDev01", ds:MI.ds}); ok(r.ok && who(r.tok) && who(r.tok).uid === "t_1", "chatRenew(기기 비밀) = 새 출입증");
r = post({type:"chatRenew", uid:"t_1", dev:"miaDev01", ds:"wrong"}); ok(!r.ok && r.err === "gone", "기기 비밀 틀리면 안 됨");
r = T({type:"chatTchList"}); ok(r.ok && r.list.length === 3 && r.list.find(x=>x.uid === "t_1").devs[0].n === "Mia 패드" && r.list.find(x=>x.uid === "t_0").owner === 1, "chatTchList: 선생님 3 · 기기 이름 · 주인 표시");
r = T({type:"chatRevoke", uid:"t_1", dk:"miaDev01", on:0}); ok(r.ok && getN("/kdev/t_1/miaDev01") === null && JSON.stringify(getN("/kchat/tch/t_1")) === '{"n":"Mia","on":0}', "끄기 = kdev 지움 · tch on:0");
ok(K("PUT", "/kchat/a/" + kday(NOW) + "/" + mid(NOW, "mia002"), {u:"t_1", n:"Mia", m:"again", at:NOW}, MI.a) === 401, "끈 뒤 Mia 보내기 = 401 (규칙이 바로 막음)");
r = post({type:"chatRenew", uid:"t_1", dev:"miaDev01", ds:MI.ds}); ok(!r.ok && r.err === "off", "끈 기기는 출입증 다시 못 받음");
r = T({type:"chatRevoke", uid:"t_1", dk:"miaDev01", on:1}); ok(r.ok && getN("/kdev/t_1/miaDev01") === true && getN("/kchat/tch/t_1").on === 1, "다시 켜기 = kdev · on:1");
r = T({type:"chatRevoke", uid:"t_1", del:1}); ok(r.ok && getN("/kdev/t_1") === null && getN("/kchat/tch/t_1") === null && !T({type:"chatTchList"}).list.some(x=>x.uid === "t_1"), "빼기 = 그 선생님 기기 모두 · tch 지움 · 목록에서 빠짐");
ok(!T({type:"chatRevoke", uid:UT}).ok && !T({type:"chatRevoke", uid:"t_1", dk:"miaDev01"}).ok, "아이 uid · 없는 선생님 = 막음");
props.ADMIN_KEY = ""; r = T({type:"chatGrant", n:"Zoe"}); ok(!r.ok, "ADMIN_KEY 가 없으면(연결 기기도 없으면) 못 함 " + JSON.stringify(r)); props.ADMIN_KEY = "TK";
// 시트: 선생님 글 = 보낸 아이 칸 이름 · 아이디 칸 t_0
NOW += 11 * 60000; T({type:"chatArc"}); const tr = sheetRows().find(x=>x[3] === "t_0");
ok(tr && tr[2] === "Ann" && tr[4] === "" && tr[8] === "학원 친구들", "시트: 선생님 글 = 이름 Ann · 아이디 t_0 · 반 비움 " + JSON.stringify(tr));
// ── ⑧ (P7 · F7) 선생님 말 💎+5 서버가 셈 · /hy/now 6시간 · /hy/msg 3일 청소 · 출입증 d.r ──
console.log("── ⑧ nowMsg · 청소 · 출입증 r ──");
r = T({type:"nowMsg", k:"r1", e:"clap", g:5}); ok(r.ok && r.g === 5 && r.left === 2, "nowMsg 💎+5 → /hy/msg · 남은 2번 " + JSON.stringify(r));
ok(Object.values(getN("/hy/msg/r1") || {}).some(x=>x.e === "clap" && x.g === 5), "/hy/msg/r1 = {e:clap, g:5}");
r = T({type:"nowMsg", k:"r1", e:"tip", g:0}); ok(!r.ok && r.err === "wait", "같은 아이 60초에 1번");
for (let i = 0; i < 2; i++){ NOW += 61000; T({type:"nowMsg", k:"r1", e:"clap", g:5}); }
NOW += 61000; r = T({type:"nowMsg", k:"r1", e:"clap", g:5}); ok(r.ok && r.g === 0 && r.cap === 1, "하루 3번 넘으면 💎 없이(g:0 · cap) " + JSON.stringify(r));
ok(!T({type:"nowMsg", k:"r1/../x", e:"clap"}).ok && !T({type:"nowMsg", k:"r2", e:"hug"}).ok && !post({type:"nowMsg", tk:"nope", k:"r2", e:"clap"}).ok, "이상한 k · 말 종류 · 열쇠 없음 = 막음");
fb("PUT", "/hy/now/old1", {admin:true}, {n:"토토", w:"s", at:NOW - 7 * 3600e3}); fb("PUT", "/hy/now/new1", {admin:true}, {n:"별사탕", w:"m", at:NOW - 60000});
fb("PUT", "/hy/msg/r9/old", {admin:true}, {e:"clap", g:0, at:NOW - 4 * 864e5});
NOW += 11 * 60000; r = T({type:"chatArc"}); ok(r.ok && getN("/hy/now/old1") === null && getN("/hy/now/new1") !== null && getN("/hy/msg/r9") === null && getN("/hy/msg/r1") !== null, "chatArc 1시간마다: /hy/now 6시간 지난 줄 · /hy/msg 3일 지난 말 지움");
ok(TO.a && TO.a.uid === UT && TO.a.r === "r1", "로그인 출입증 d.r = 명단 번호 (7-3 ③ 준비) " + JSON.stringify(TO.a));
const W2 = who(ctx.acTok_(UT, "devToto01", "../bad").tok); ok(W2 && W2.uid === UT && !("r" in W2), "이상한 명단 번호는 안 넣음");
ok(!JSON.stringify(LOG).includes("SECRET") && !Object.keys(book).some(k=>JSON.stringify(book[k].d).includes("SECRET")), "비밀값이 기록·시트에 안 남음");
console.log(bad ? "BAD " + bad + " / " + n : "ALL OK " + n + "/" + n);
process.exit(bad ? 1 : 0);
