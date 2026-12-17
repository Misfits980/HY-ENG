// (v723) 시험용 가짜 서버 — 진짜 Code.gs 를 가짜 시트로 돌리고(POST /gs) · 가짜 Firebase REST(/fb/…​.json) 를 규칙처럼 지킴
// node tools/tests/fake_acct_srv.js <port>  → 첫 줄에 READY 를 찍음. GET /db = 지금 Firebase 통째로 (시험이 확인) · (v754 P4-A) GET /log = /fb/ 길별 응답 바이트 (?clear=1 · ?full=1)
// (v753 · 7-1a) 규칙 = 진짜 server/firebase-rules.json 을 규칙 판정기(fbrules.js)로 따짐 (예전: 손으로 적은 allow() · okMain() 흉내 — /hy 는 다 허락이었음)
//   · PATCH = 합치기(여러 칸 · 키에 "/") · {".sv":"timestamp"} · {".sv":{"increment":n}} · POST = 새 키({name}) · print=silent
//   · 쿼리: orderBy("$key" · "$value" · 칸 이름 — 칸 이름은 규칙에 .indexOn 이 있어야 함) · startAt · endAt · equalTo · limitToFirst · limitToLast · shallow
//   · 이벤트 스트림(Accept: text/event-stream) = 503 → 앱은 폴링으로 돎 · X-Firebase-ETag / if-match(412)
//   · GET /deny = 거부(401) · 알림 목록 {deny, warn} (?clear=1 이면 비움)
//   환경 변수: FAKE_RULES=old  → 예전 손흉내 그대로 (깨진 시험을 하나씩 비교할 때)
//             FAKE_RULES=warn → 판정기가 거부해도 예전 흉내가 허락하면 허락 + stderr 에 RULES-WARN 한 줄 (규칙 칸이 아직 없어 깨지는 시험만 · tools/plan753/notes/7-1a.md 목록)
//             FAKE_RULES_FILE=<규칙 json> → 다른 규칙 파일로 (예: 단계 B)
//             FAKE_RULES_LOG=1 → 판정기가 거부할 때마다 stderr 에 RULES-DENY 한 줄 (어느 쓰기가 막혔는지 볼 때)
const fs = require("fs"), vm = require("vm"), path = require("path"), crypto = require("crypto"), http = require("http");
/* audit_c_acts_double_dev 는 이 파일을 new Function 으로 돌림(require = 그 시험 것 · process = {argv}) → 판정기는 __dirname 으로 찾고 환경 변수는 진짜 process 에서 */
const ENV = (process && process.env) || (globalThis.process && globalThis.process.env) || {};
const F = require(path.join(__dirname, "fbrules.js")), MODE = String(ENV.FAKE_RULES || "").toLowerCase(), DLOG = !!ENV.FAKE_RULES_LOG;
const RULES = F.loadFile(ENV.FAKE_RULES_FILE || F.RULES_FILE), DENY = [], WARN = [];
/* (v754 P4-A) 받은 양 기록 — /fb/ 요청마다 {m, p, q, b(응답 바이트), who} · GET /log = 길별 합 (P4-B 「줄인 양」 재기 · ?clear=1 비움) */
const BLOG = [];
const blog = (m, p, q, b, who_)=>{ BLOG.push({m, p, q, b, who:who_, at:Date.now()}); if (BLOG.length > 5000) BLOG.shift(); };
const src = fs.readFileSync(path.join(__dirname, "..", "..", "server", "Code.gs"), "utf8");
const SECRET = "TESTSECRET", PORT = +process.argv[2] || 8799;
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
const book = {}, props = {ADMIN_KEY:"TK", FB_SECRET:SECRET, FB_DB:"http://fake"}, cache = {}; let DB = {};
const sbytes = buf=>Array.from(buf).map(b=>(b > 127 ? b - 256 : b));
const parts = p=>String(p || "").split("/").filter(Boolean);
const getAt = p=>{ let o = DB; for (const k of parts(p)){ if (!o || typeof o !== "object") return null; o = o[k]; } return o === undefined ? null : o; };
const setAt = (p, v)=>{ const P = parts(p); if (!P.length) return; let o = DB; for (let i = 0; i < P.length - 1; i++){ if (!o[P[i]] || typeof o[P[i]] !== "object") o[P[i]] = {}; o = o[P[i]]; } if (v === null) delete o[P[P.length - 1]]; else o[P[P.length - 1]] = JSON.parse(JSON.stringify(v)); };
const b64d = s=>Buffer.from(String(s).replace(/-/g, "+").replace(/_/g, "/"), "base64").toString();
function who(auth){ if (!auth) return null; if (auth === SECRET) return {admin:true};
  const [h, p, s] = String(auth).split("."); if (!s) return {bad:1};
  const want = crypto.createHmac("sha256", SECRET).update(h + "." + p).digest("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  if (want !== s) return {bad:1}; let o = null; try { o = JSON.parse(b64d(p)); } catch(e){ return {bad:1}; } if (!o || o.v !== 0 || !o.d || (o.exp && o.exp * 1000 < Date.now())) return {bad:1}; return o.d; }
/* 예전 손흉내 규칙 (FAKE_RULES=old · warn 에서만 씀): /kacct/$uid = 내 uid + /kdev/$uid/<내 기기> == true · /kdev/$uid 읽기 = 내 uid · 쓰기는 서버(비밀)만 */
function allow(p, method, a){ if (a && a.admin) return true; const P = parts(p);
  if (P[0] === "kacct"){ return !!(a && !a.bad && a.uid === P[1] && getAt("kdev/" + P[1] + "/" + a.dk) === true); }
  if (P[0] === "kdev"){ return method === "GET" && !!(a && !a.bad && a.uid === P[1]); }
  /* (v748) 💬 /kchat — 로그인한 기기만 · a 읽기/새 글만 쓰기(지우기 못 함) · r 은 아이가 못 읽음 · rep 은 내 uid 칸만 */
  if (P[0] === "kchat"){ const dev = !!(a && !a.bad && a.uid && getAt("kdev/" + a.uid + "/" + a.dk) === true); if (!dev) return false;
    if (P[1] === "on"){ if (method === "GET") return P.length <= 3;   /* (v751) 👫 친구 상태: 로그인 기기 읽기 · 내 uid 칸만 쓰기 */
      if (P[2] !== a.uid || method === "DELETE") return P[2] === a.uid; let w = null; try { w = JSON.parse(allow.body || "null"); } catch(e){ return false; }
      if (P.length === 4) return P[3] === "at" && typeof w === "number";
      return P.length === 3 && !!w && typeof w.n === "string" && w.n.length > 0 && w.n.length <= 12 && /^(home|d30|run|town|class)$/.test(w.s || "") && typeof w.at === "number" && Object.keys(w).every(k=>["n","tn","f","s","at"].indexOf(k) >= 0); }
    if (method === "GET") return P[1] === "a" && /^20\d{6}$/.test(P[2] || "");
    if (method === "DELETE") return false;
    let v = null; try { v = JSON.parse(allow.body || "null"); } catch(e){ return false; }
    if (P[1] === "a" && P.length === 4) return getAt(p) === null && !!v && v.u === a.uid && typeof v.m === "string" && v.m.length > 0 && v.m.length <= 60 && typeof v.n === "string" && v.n.length <= 12 && typeof v.at === "number";
    if (P[1] === "r" && P.length === 4) return getAt(p) === null && !!v && v.u === a.uid && typeof v.m === "string";
    if (P[1] === "rep" && P.length === 5) return P[4] === a.uid && typeof v === "number";
    return false; }
  return true; }
/* (v745 · C7) 규칙 .validate 흉내: /kacct/$uid/main 쓰기는 rev = 지금 rev + 1 (없으면 1) 일 때만 — 두 기기가 같은 rev 로 겹쳐 쓰면 늦은 쪽은 401 */
function okMain(p, method, body, a){ if (a && a.admin) return true; const P = parts(p); if (P[0] !== "kacct" || method === "GET" || method === "DELETE") return true;
  if (P.length >= 3 && P[2] !== "main") return true;
  const oldM = getAt("kacct/" + P[1] + "/main"); let nv = null; try { nv = JSON.parse(body || "null"); } catch(e){ return false; }
  let newM;
  if (P.length === 2) newM = nv && typeof nv === "object" ? (nv.main === undefined ? null : nv.main) : null;
  else if (P.length === 3) newM = nv;
  else { newM = JSON.parse(JSON.stringify(oldM || {})); let o = newM; for (let i = 3; i < P.length - 1; i++){ if (!o[P[i]] || typeof o[P[i]] !== "object") o[P[i]] = {}; o = o[P[i]]; } if (nv === null) delete o[P[P.length - 1]]; else o[P[P.length - 1]] = nv; }
  if (newM === null || newM === undefined) return true;
  if (typeof newM.rev !== "number") return false;
  return oldM ? (typeof oldM.rev === "number" && newM.rev === oldM.rev + 1) : newM.rev === 1; }
function oldFb(method, p, a, body){
  allow.body = body; if (!allow(p, method, a)) return {code:401, v:{error:"Permission denied"}};
  if (!okMain(p, method, body, a)) return {code:401, v:{error:"Permission denied"}};
  if (method === "GET") return {code:200, v:getAt(p)}; if (method === "DELETE"){ setAt(p, null); return {code:200, v:null}; }
  const v = JSON.parse(body || "null"); setAt(p, v); return {code:200, v}; }
const etag = v=>crypto.createHash("sha1").update(JSON.stringify(v === undefined ? null : v)).digest("base64");
const oldOk = (method, p, a, body)=>{ allow.body = body; return allow(p, method, a) && okMain(p, method, body, a); };
const note = (L, o)=>{ L.push(o); if (L.length > 500) L.shift(); if (DLOG && L === DENY) console.error("RULES-DENY " + o.m + " " + o.p + " (" + o.who + ")" + (o.why ? " " + o.why.join(" · ") : "")); };
const getN = p=>F.getAt(DB, F.parts(p));   /* 판정기와 같게 경로 글자를 풀어서 (%xx) 찾음 */
/* (v753 · 7-1a) 진짜 규칙 판정기 — q = 쿼리(URLSearchParams) · h = 머리글(소문자 이름) */
function fb(method, p, auth, body, q, h){ const a = who(auth); if (a && a.bad) return {code:401, v:{error:"Could not parse auth token."}};
  method = String(method || "GET").toUpperCase(); q = q || new URLSearchParams(); h = h || {};
  if (MODE === "old") return oldFb(method, p, a, body);
  const now = Date.now(), P = "/" + F.parts(p).join("/"), who_ = a ? (a.admin ? "admin" : a.uid + "/" + a.dk) : "-";
  if (method === "GET"){
    let ok = RULES.read(p, a, DB, now);
    if (!ok && MODE === "warn" && oldOk("GET", p, a, body)){ ok = true; note(WARN, {m:"GET", p:P, who:who_, at:now}); console.error("RULES-WARN GET " + P + " (" + who_ + ") 판정기는 거부 · 예전 흉내라 허락"); }
    if (!ok){ note(DENY, {m:"GET", p:P, who:who_, at:now}); return {code:401, v:{error:"Permission denied"}}; }
    const r = RULES.query(p, q, getN(p)); if (r.code !== 200) return {code:r.code, v:{error:r.error}};
    return {code:200, v:r.v, etag:etag(getN(p))}; }
  let v = null;
  if (method !== "DELETE"){ try { v = JSON.parse(body === undefined || body === "" ? "null" : body); } catch(e){ return {code:400, v:{error:"Invalid data; couldn't parse JSON object, array, or value."}}; } }
  if (h["if-match"] !== undefined && h["if-match"] !== etag(getN(p))) return {code:412, v:getN(p), etag:etag(getN(p))};
  let r = RULES.write(method, p, v, a, DB, now);
  if (!r.ok && r.code === 401 && MODE === "warn" && oldOk(method === "POST" ? "PUT" : method, p, a, body)){
    note(WARN, {m:method, p:P, who:who_, why:r.why, at:now}); console.error("RULES-WARN " + method + " " + P + " (" + who_ + ") 판정기는 거부(" + r.why.join(" · ") + ") · 예전 흉내라 허락");
    r = RULES.write(method, p, v, {admin:true}, DB, now); }
  if (!r.ok){ note(DENY, {m:method, p:P, who:who_, why:r.why, at:now}); return {code:r.code, v:{error:r.code === 401 ? "Permission denied" : (r.why || []).join(" ")}}; }
  DB = r.newRoot || {};
  if (q.get("print") === "silent") return {code:204, v:null, silent:true};
  return {code:200, v:method === "POST" ? {name:r.name} : r.value, etag:etag(getN(r.path))}; }
const ctx = { console, JSON, Math,
  SpreadsheetApp:{openById:()=>({getSheetByName:n=>book[n] || null, insertSheet:n=>(book[n] = Sheet(n))}), newDataValidation:()=>({requireValueInList(){ return this; }, setAllowInvalid(){ return this; }, setHelpText(){ return this; }, build(){ return {}; }})},
  LockService:{getScriptLock:()=>({waitLock(){}, releaseLock(){}})},
  ContentService:{createTextOutput:t=>({setMimeType(){ return this; }, getContent:()=>t}), MimeType:{JSON:1}},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>(k in props ? props[k] : null), setProperty:(k, v)=>{ props[k] = String(v); }, deleteProperty:k=>{ delete props[k]; }})},
  CacheService:{getScriptCache:()=>({get:k=>(cache[k] && cache[k].until > Date.now() ? cache[k].v : null), put:(k, v, s)=>{ cache[k] = {v:String(v), until:Date.now() + s * 1000}; }, remove:k=>{ delete cache[k]; }})},
  UrlFetchApp:{fetch:(u, o)=>{ o = o || {}; const m = /^http:\/\/fake(\/[^?]*)\.json(?:\?(.*))?$/.exec(u); if (!m) return {getResponseCode:()=>404, getContentText:()=>"{}"};
    if (MODE === "old"){ const sh = /&shallow=true$/.test(u); u = u.replace(/&shallow=true$/, ""); const m2 = /^http:\/\/fake(\/[^?]*)\.json\?auth=(.*)$/.exec(u); const r = m2 ? fb((o.method || "get").toUpperCase(), m2[1], decodeURIComponent(m2[2]), o.payload) : {code:404}; let v = r.v; if (sh && v && typeof v === "object"){ const o2 = {}; Object.keys(v).forEach(k=>o2[k] = true); v = o2; } return {getResponseCode:()=>r.code, getContentText:()=>JSON.stringify(v)}; }
    const q = new URLSearchParams(m[2] || ""), r = fb(o.method || "get", m[1], q.get("auth"), o.payload, q, {}); return {getResponseCode:()=>r.code, getContentText:()=>(r.silent ? "" : JSON.stringify(r.v))}; }},
  Utilities:{getUuid:()=>crypto.randomUUID(), formatDate:d=>new Date(d).toISOString().slice(0, 10),
    computeDigest:(a, s)=>sbytes(crypto.createHash("sha256").update(String(s), "utf8").digest()), DigestAlgorithm:{SHA_256:1}, Charset:{UTF_8:1},
    computeHmacSha256Signature:(v, k)=>sbytes(crypto.createHmac("sha256", String(k)).update(String(v), "utf8").digest()),
    base64EncodeWebSafe:x=>Buffer.from(typeof x === "string" ? Buffer.from(x, "utf8") : Uint8Array.from(x.map(b=>(b < 0 ? b + 256 : b)))).toString("base64").replace(/\+/g, "-").replace(/\//g, "_")},
  Session:{}, Logger:{log(){}} };
vm.createContext(ctx); vm.runInContext(src, ctx);
const srv = http.createServer((req, res)=>{ let body = ""; req.on("data", c=>{ body += c; }); req.on("end", ()=>{
  const u = new URL(req.url, "http://x"); res.setHeader("Content-Type", "application/json");
  try {
    if (u.pathname === "/gs"){ const out = ctx.doPost({postData:{contents:body}}).getContent(); res.end(out); return; }
    if (u.pathname === "/db"){ res.end(JSON.stringify({db:DB, sheet:book["계정"] ? book["계정"].d : [], tags:book["태그"] ? book["태그"].d : [], chat:Object.keys(book).filter(n=>/^채팅 /.test(n)).map(n=>({n, d:book[n].d}))})); return; }
    if (u.pathname === "/tag"){ const o = JSON.parse(body); ctx.tagSheet_(); book["태그"].d.push(o.row); res.end("{}"); return; }
    if (u.pathname === "/log"){ const by = {}; BLOG.forEach(x=>{ const k = x.m + " " + x.p.split("/").slice(0, 3).join("/"); const o = by[k] = by[k] || {n:0, b:0}; o.n++; o.b += x.b; });
      res.end(JSON.stringify({by, total:BLOG.reduce((s, x)=>s + x.b, 0), n:BLOG.length, list:u.searchParams.get("full") ? BLOG : BLOG.slice(-200)})); if (u.searchParams.get("clear")) BLOG.length = 0; return; }
    if (u.pathname === "/deny"){ res.end(JSON.stringify({deny:DENY, warn:WARN, mode:MODE || "rules"})); if (u.searchParams.get("clear")){ DENY.length = 0; WARN.length = 0; } return; }
    if (u.pathname.startsWith("/fb/")){ const p = u.pathname.slice(3).replace(/\.json$/, "");
      if (MODE !== "old" && /text\/event-stream/.test(req.headers.accept || "")){ res.statusCode = 503; res.end(JSON.stringify({error:"event stream not supported by fake server (poll)"})); return; }   /* 이벤트 스트림 못 줌 → 앱은 폴링으로 */
      const r = fb(req.method, p, u.searchParams.get("auth"), body, u.searchParams, req.headers); res.statusCode = r.code;
      { const a_ = who(u.searchParams.get("auth")); blog(req.method, "/" + F.parts(p).join("/"), [...u.searchParams.keys()].filter(k=>k !== "auth").join(","), r.silent ? 0 : Buffer.byteLength(JSON.stringify(r.v === undefined ? null : r.v)), a_ ? (a_.admin ? "admin" : a_.bad ? "bad" : a_.uid) : "-"); }
      if (r.etag && (req.headers["x-firebase-etag"] === "true" || r.code === 412)) res.setHeader("ETag", r.etag);
      if (r.silent){ res.end(); return; } res.end(JSON.stringify(r.v)); return; }
    res.statusCode = 404; res.end("{}");
  } catch(e){ res.statusCode = 500; res.end(JSON.stringify({ok:false, err:String(e)})); } }); });
srv.listen(PORT, "127.0.0.1", ()=>console.log("READY " + PORT + (MODE ? " " + MODE : "")));
