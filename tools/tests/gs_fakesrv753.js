// (v753 · 7-1a) 가짜 서버(fake_acct_srv.js)가 진짜 규칙 판정기(fbrules.js + server/firebase-rules.json)로 도는지 — 노드만 · 2초쯤
// node tools/tests/gs_fakesrv753.js  → OK/BAD 줄 · 끝에 ALL OK 또는 BAD 수 (진짜 서버에는 안 감 · 127.0.0.1 만)
"use strict";
const cp = require("child_process"), path = require("path"), http = require("http"), crypto = require("crypto");
const SRV = path.join(__dirname, "fake_acct_srv.js"), SECRET = "TESTSECRET";   // 가짜 서버 안의 시험용 비밀 (진짜 아님)
let bad = 0, n = 0; const ok = (c, m)=>{ n++; console.log((c ? "OK  " : "BAD ") + m); if (!c) bad++; };
const b64u = s=>Buffer.from(s).toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
// 가짜 서버가 믿는 출입증 (Code.gs 와 같은 모양: 머리.몸.서명 · 몸 = {v:0, d:{uid, dk}, exp})
function tok(uid, dk){ const h = b64u(JSON.stringify({alg:"HS256", typ:"JWT"})), p = b64u(JSON.stringify({v:0, d:{uid, dk}, exp:Math.floor(Date.now() / 1000) + 3600}));
  return h + "." + p + "." + crypto.createHmac("sha256", SECRET).update(h + "." + p).digest("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function start(port, env){ return new Promise((res, rej)=>{ const c = cp.spawn("node", [SRV, String(port)], {env:Object.assign({}, process.env, env || {}), stdio:["ignore", "pipe", "pipe"]});
  let out = "", err = ""; c.stderr.on("data", d=>{ err += d; c.errText = err; });
  c.stdout.on("data", d=>{ out += d; if (/READY/.test(out)) res(c); }); c.on("exit", code=>rej(new Error("fake server exit " + code + " " + err.slice(0, 300)))); }); }
function req(port, method, p, body, hdr){ return new Promise(res=>{ const r = http.request({host:"127.0.0.1", port, method, path:p, headers:hdr || {}}, rs=>{ let s = ""; rs.on("data", d=>{ s += d; }); rs.on("end", ()=>{ let v = s; try { v = JSON.parse(s); } catch(e){} res({code:rs.statusCode, v, h:rs.headers}); }); });
  r.on("error", e=>res({code:0, v:String(e)})); if (body !== undefined) r.write(typeof body === "string" ? body : JSON.stringify(body)); r.end(); }); }
(async()=>{
  const PORT = 8400 + (process.pid % 300), UA = "k_aaaaaa111111", UB = "k_bbbbbb222222", TA = tok(UA, "devA"), TX = tok(UA, "stolen"), TB = tok(UB, "devB");
  const day = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, "");
  const srv = await start(PORT);
  const R = (m, p, b, h)=>req(PORT, m, p, b, h), q = s=>encodeURIComponent(s);
  try {
    // ── 규칙 판정기로 지킴 ──
    ok((await R("PUT", "/fb/hy/x.json", {a:1})).code === 401, "/hy 아래 규칙에 칸 없는 곳 쓰기 = 401 (예전 흉내는 /hy 를 다 허락했음)");
    ok((await R("PATCH", "/fb/hy/acon.json", {pc:1})).code === 401, "/hy/acon/pc 기기 쓰기 = 401 (지금 규칙에 칸 없음 · 7-2 에서 Code.gs 로)");
    ok((await R("PUT", "/fb/hy/acon.json?auth=" + SECRET, {on:1})).code === 200, "서버 비밀(Code.gs) = 규칙 건너뜀");
    ok((await R("GET", "/fb/.json")).code === 401 && (await R("GET", "/fb/hy/acon.json")).v.on === 1, "뿌리 읽기 = 401 · /hy 읽기 = 누구나");
    // ── PATCH 합치기 · .sv ──
    await R("PUT", "/fb/hy/day/2026-12-10/r1.json", {n:"토토"});
    const t0 = Date.now(), p1 = await R("PATCH", "/fb/hy/day/2026-12-10/r1.json", {s:{".sv":{increment:2}}, at:{".sv":"timestamp"}});
    const g1 = (await R("GET", "/fb/hy/day/2026-12-10/r1.json")).v;
    ok(p1.code === 200 && g1 && g1.n === "토토" && g1.s === 2 && Math.abs(g1.at - t0) < 5000, "PATCH = 합치기(예전엔 덮어씀) · .sv increment 0+2 · timestamp = 서버 시각");
    await R("PATCH", "/fb/hy/day/2026-12-10/r1.json", {s:{".sv":{increment:3}}});
    ok((await R("GET", "/fb/hy/day/2026-12-10/r1/s.json")).v === 5, ".sv increment 두 번 = 5");
    ok((await R("PATCH", "/fb/hy/day/2026-12-10.json", {"r2/s":1, "r2/n":"콩콩"})).code === 200 && (await R("GET", "/fb/hy/day/2026-12-10/r2.json")).v.n === "콩콩", "다중 경로 PATCH (키에 /)");
    ok((await R("PUT", "/fb/hy/day/2026-12-10/r3.json", "{bad json")).code === 400, "JSON 아님 = 400");
    ok((await R("PUT", "/fb/hy/day/2026-12-10/" + q("토토") + ".json", {s:1})).code === 200 && (await R("GET", "/fb/hy/day/2026-12-10/" + q("토토") + "/s.json")).v === 1 && (await R("GET", "/fb/hy/day/2026-12-10.json")).v["토토"].s === 1, "한글 키(%xx 로 온 경로) 쓰고 읽기 = 같은 칸");
    // ── /kacct · /kdev (출입증) ──
    await R("PUT", "/fb/kdev/" + UA + ".json?auth=" + SECRET, {devA:true}); await R("PUT", "/fb/kdev/" + UB + ".json?auth=" + SECRET, {devB:true});
    const KM = "/fb/kacct/" + UA + "/main.json?auth=";
    ok((await R("PUT", KM + TA, {rev:1, d:"x"})).code === 200 && (await R("PUT", KM + TA, {rev:1, d:"y"})).code === 401 && (await R("PUT", KM + TA, {rev:2, d:"y"})).code === 200, "kacct main rev = 지금+1 만");
    ok((await R("PUT", KM + TX, {rev:3})).code === 401 && (await R("PUT", KM + TB, {rev:3})).code === 401 && (await R("GET", KM + TB)).code === 401, "kacct 승인 안 된 기기 · 남의 uid = 401");
    ok((await R("GET", "/fb/kacct/" + UA + "/main/rev.json?auth=" + TA)).v === 2 && (await R("GET", "/fb/kacct/" + UA + "/main.json")).code === 401, "kacct 내 기기 읽기 · 출입증 없이 = 401");
    ok((await R("GET", "/fb/kdev/" + UA + ".json?auth=" + TX)).code === 200 && (await R("PUT", "/fb/kdev/" + UA + "/devZ.json?auth=" + TA, true)).code === 401, "kdev 내 uid 읽기 · 아이 쓰기 = 401");
    ok((await R("GET", KM + "a.b.c")).code === 401, "엉터리 출입증 = 401");
    // ── /kchat ──
    const msg = {u:UA, n:"토토", m:"안녕", at:Date.now()}, K = "/fb/kchat/a/" + day + "/abcdef12.json?auth=";
    ok((await R("PUT", K + TA, msg)).code === 200 && (await R("PUT", K + TA, msg)).code === 401, "kchat/a 새 글 = 허락 · 같은 id 덮어쓰기 = 401");
    ok((await R("PUT", "/fb/kchat/a/" + day + "/abcdef13.json?auth=" + TA, Object.assign({}, msg, {n:"선생님"}))).code === 401, "kchat/a 선생님 이름 = 401");
    ok((await R("GET", "/fb/kchat/r/" + day + ".json?auth=" + TA)).code === 401 && (await R("GET", "/fb/kchat/a/" + day + ".json?auth=" + TB)).code === 200, "kchat/r 아이 읽기 = 401 · a 읽기 = 로그인 기기");
    // ── 쿼리 ──
    for (const k of ["b", "a", "c", "10", "2"]) await R("PUT", "/fb/hy/day/2026-12-11/" + k + ".json", {s:1});
    const ql = (await R("GET", "/fb/hy/day/2026-12-11.json?orderBy=" + q('"$key"') + "&limitToLast=2")).v;
    ok(ql && Object.keys(ql).join(",") === "b,c", "orderBy $key + limitToLast 2 = b,c (정수 키 먼저)");
    const qa = (await R("GET", "/fb/hy/day/2026-12-11.json?orderBy=" + q('"$key"') + "&startAt=" + q('"10"') + "&endAt=" + q('"a"'))).v;
    ok(qa && Object.keys(qa).join(",") === "10,a", "orderBy $key + startAt · endAt");
    ok((await R("GET", "/fb/hy/day/2026-12-11.json?orderBy=" + q('"s"'))).code === 400 && (await R("GET", "/fb/hy/life/h.json?orderBy=" + q('"at"') + "&limitToLast=3")).code === 200, "칸 이름 orderBy = 규칙 .indexOn 없으면 400 · 있으면 200");
    ok((await R("GET", "/fb/hy/day.json?limitToLast=1")).code === 400, "orderBy 없이 limit = 400");
    const sh = (await R("GET", "/fb/hy/day.json?shallow=true")).v;
    ok(sh && sh["2026-12-10"] === true && sh["2026-12-11"] === true, "shallow = 키만 true");
    ok((await R("GET", "/fb/kchat/a/" + day + ".json?auth=" + TA + "&orderBy=" + q('"$key"') + "&limitToLast=40")).code === 200, "채팅 읽기 쿼리(chat.js 와 같은 모양) = 200");
    // ── 이벤트 스트림 · ETag · POST · print=silent ──
    ok((await R("GET", "/fb/hy/day.json", undefined, {Accept:"text/event-stream"})).code === 503, "이벤트 스트림 = 503 (폴링으로)");
    const e1 = await R("GET", "/fb/hy/day/2026-12-10/r1.json", undefined, {"X-Firebase-ETag":"true"});
    ok(!!e1.h.etag && (await R("PUT", "/fb/hy/day/2026-12-10/r1.json", {s:9}, {"if-match":"x"})).code === 412 && (await R("PUT", "/fb/hy/day/2026-12-10/r1.json", {s:9}, {"if-match":e1.h.etag})).code === 200, "ETag · if-match 다름 = 412 · 같음 = 200");
    const po = await R("POST", "/fb/hy/day/2026-12-12.json", {s:1});
    ok(po.code === 200 && po.v && typeof po.v.name === "string" && (await R("GET", "/fb/hy/day/2026-12-12/" + po.v.name + "/s.json")).v === 1, "POST = 새 키 {name}");
    ok((await R("PUT", "/fb/hy/day/2026-12-12/z.json?print=silent", {s:1})).code === 204, "print=silent = 204");
    // ── Code.gs (가짜 시트) 쓰기는 비밀로 → 규칙 건너뜀 ──
    const g = await R("POST", "/gs", {type:"acctMake", key:"HYENG", tk:"TK", list:[{id:"toto", n:"토토", t:"t1", rid:"r1", bd:"150309"}]});
    ok(g.code === 200 && g.v && g.v.ok, "Code.gs 계정 만들기 = 그대로 돎");
    /* (검토) 위 acctMake 는 Firebase 에 안 씀 → Code.gs 의 UrlFetchApp 길(?auth=서버 비밀)을 실제로 지나는 acctOn 으로 확인 (/hy/acon 은 규칙에 칸 없음 = 비밀이 빠지면 401) */
    const on1 = await R("POST", "/gs", {type:"acctOn", key:"HYENG", tk:"TK", on:1}), ac1 = (await R("GET", "/fb/hy/acon.json")).v;
    const on0 = await R("POST", "/gs", {type:"acctOn", key:"HYENG", tk:"TK", on:0}), ac0 = (await R("GET", "/fb/hy/acon.json")).v;
    ok(on1.v && on1.v.ok && ac1 && ac1.on === 1 && typeof ac1.at === "number" && on0.v && on0.v.ok && ac0 === null, "Code.gs acctOn (UrlFetchApp · 서버 비밀) = /hy/acon 쓰기·지우기 허락");
    const dn = (await R("GET", "/deny")).v;
    ok(dn && dn.mode === "rules" && dn.deny.some(x=>x.p === "/hy/acon" && x.m === "PATCH") && !dn.warn.length, "GET /deny = 거부 목록 (/hy/acon PATCH 있음 · 알림 0)");
  } finally { srv.kill(); }
  // ── FAKE_RULES=old · warn ──
  const s2 = await start(PORT + 1, {FAKE_RULES:"old"});
  try {
    ok((await req(PORT + 1, "PUT", "/fb/hy/x.json", {a:1})).code === 200, "FAKE_RULES=old = 예전 흉내 (/hy 다 허락)");
    await req(PORT + 1, "PATCH", "/fb/hy/y.json", {a:1}); await req(PORT + 1, "PATCH", "/fb/hy/y.json", {b:1});
    const y = (await req(PORT + 1, "GET", "/fb/hy/y.json")).v; ok(y && y.b === 1 && y.a === undefined, "FAKE_RULES=old PATCH = 예전처럼 덮어씀");
  } finally { s2.kill(); }
  const s3 = await start(PORT + 2, {FAKE_RULES:"warn"});
  try {
    ok((await req(PORT + 2, "PATCH", "/fb/hy/acon.json", {pc:1})).code === 200 && (await req(PORT + 2, "GET", "/fb/hy/acon/pc.json")).v === 1, "FAKE_RULES=warn = 판정기 거부여도 예전 흉내가 허락하면 씀");
    ok((await req(PORT + 2, "PUT", "/fb/kacct/" + UA + "/main.json", {rev:1})).code === 401, "FAKE_RULES=warn 이어도 예전 흉내도 거부하면 401");
    const w = (await req(PORT + 2, "GET", "/deny")).v; ok(w && w.mode === "warn" && w.warn.length === 1 && w.warn[0].p === "/hy/acon", "FAKE_RULES=warn 알림 목록 1개 (/hy/acon)");
  } finally { s3.kill(); }
  console.log(bad ? "BAD " + bad + " / " + n : "ALL OK " + n + "/" + n); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.log("BAD 실행 실패 " + String(e && e.stack || e).slice(0, 400)); process.exit(1); });
