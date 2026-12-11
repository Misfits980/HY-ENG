// (v753 P1 고침) Code.gs — 🏫 「모두 종료」 · 🙋 게스트 단추는 시트 서버(acctAcon · 선생님 열쇠)만 씀 · acctOn 은 on/at 칸만(PATCH) · 🪙 「코인」 조치 줄
// node tools/tests/gs_p1fix753.js → OK/BAD 줄 · 끝에 ALL OK 또는 BAD 수 (진짜 서버에는 안 감 · 가짜 시트 + 127.0.0.1 가짜 Firebase 만)
"use strict";
const fs = require("fs"), vm = require("vm"), path = require("path"), cp = require("child_process"), http = require("http");
let bad = 0, n = 0; const ok = (c, m)=>{ n++; console.log((c ? "OK  " : "BAD ") + m); if (!c) bad++; };

// ── 1. 🪙 「코인」 조치 (P1-C · 관리 화면 My Town 코인 주기) — 가짜 시트로 Code.gs 를 돌림 ──
function part1(){
  const src = fs.readFileSync(path.join(__dirname, "..", "..", "server", "Code.gs"), "utf8");
  function Sheet(name){ const S = {name, d:[]};
    const cell = (r, c)=>{ while (S.d.length < r) S.d.push([]); const row = S.d[r - 1]; while (row.length < c) row.push(""); return row; };
    const Range = (r, c, nr, nc)=>({ getValue(){ const row = S.d[r - 1]; return row && row[c - 1] !== undefined ? row[c - 1] : ""; },
      getValues(){ const o = []; for (let i = 0; i < nr; i++){ const row = S.d[r - 1 + i] || [], a = []; for (let j = 0; j < nc; j++) a.push(row[c - 1 + j] !== undefined ? row[c - 1 + j] : ""); o.push(a); } return o; },
      setValue(v){ cell(r, c)[c - 1] = v; return this; }, setValues(V){ V.forEach((a, i)=>a.forEach((v, j)=>{ cell(r + i, c + j)[c - 1 + j] = v; })); return this; },
      setNumberFormat(){ return this; }, setFontWeight(){ return this; }, setDataValidation(){ return this; }, setNote(){ return this; }, setBackground(){ return this; } });
    return Object.assign(S, { getRange(a, b, c, d){ return typeof a === "string" ? Range(1, 1, 1, 1) : Range(a, b, c || 1, d || 1); },
      getLastRow(){ let k = S.d.length; while (k > 0 && !(S.d[k - 1] || []).some(v=>v !== "" && v !== undefined)) k--; return k; },
      appendRow(a){ const k = this.getLastRow() + 1; a.forEach((v, j)=>{ cell(k, j + 1)[j] = v; }); },
      getLastColumn(){ return S.d.reduce((m, row)=>Math.max(m, (row || []).length), 0); },
      setFrozenRows(){}, setColumnWidth(){}, deleteRows(){}, getMaxColumns(){ return 99; }, insertColumnsAfter(){} }); }
  const book = {};
  const ctx = { SpreadsheetApp:{ openById:()=>({ getSheetByName:k=>book[k] || null, insertSheet:k=>(book[k] = Sheet(k)) }), newDataValidation:()=>({ requireValueInList(){ return this; }, setAllowInvalid(){ return this; }, setHelpText(){ return this; }, build(){ return {}; } }) },
    LockService:{ getScriptLock:()=>({ waitLock(){}, tryLock(){ return true; }, releaseLock(){} }) },
    ContentService:{ createTextOutput:t=>({ setMimeType(){ return this; }, getContent:()=>t }), MimeType:{JSON:1} },
    PropertiesService:{ getScriptProperties:()=>({ getProperty:()=>"K", setProperty(){}, deleteProperty(){} }) },
    Utilities:{ formatDate:d=>new Date(d).toISOString().slice(0, 16) }, Logger:{ log(){} }, console };
  vm.createContext(ctx); vm.runInContext(src, ctx);
  const post = o=>JSON.parse(ctx.doPost({postData:{contents:JSON.stringify(Object.assign({key:"HYENG"}, o))}}).getContent());
  const get = p=>JSON.parse(ctx.doGet({parameter:Object.assign({key:"HYENG"}, p)}).getContent());
  const r1 = post({type:"actAdd", tk:"K", who:"토토", kind:"코인", value:"+20", memo:""});
  ok(r1.ok, "① actAdd 「코인」 +20 = 받음 " + JSON.stringify(r1));
  const sh = book["조치"], last = sh ? sh.d[sh.getLastRow() - 1] : null;
  ok(!!last && last[1] === "토토" && last[2] === "코인" && String(last[3]).replace(/^'/, "") === "+20", "① 조치 탭에 줄이 남음 (대상 · 조치 · 값 · 시트가 + 를 식으로 안 읽게 앞에 ' 붙는 것은 보석과 같음) " + JSON.stringify(last && last.slice(1, 4)));
  const L = get({act:1, nick:"토토", dev:"devA"});
  ok(L.ok && L.list.some(x=>x.kind === "코인" && String(x.value).replace(/^'/, "") === "+20"), "① 아이 기기가 받는 조치 목록에 「코인 +20」 (actsFor_ 가 ACT_KINDS 로 거르지 않음) " + JSON.stringify(L.list));
  const r2 = post({type:"actAdd", tk:"K", who:"토토", kind:"코인2", value:"+20", memo:""});
  ok(!r2.ok && r2.err === "kind", "① 모르는 조치(「코인2」) = 거부 (err kind) " + JSON.stringify(r2));
  const r3 = post({type:"actAdd", who:"토토", kind:"코인", value:"+20", memo:""});
  ok(!r3.ok, "① 선생님 열쇠 없이 actAdd = 거부 " + JSON.stringify(r3));
}

// ── 2. /hy/acon — 가짜 Firebase(진짜 규칙 server/firebase-rules.json) + Code.gs ──
const SRV = path.join(__dirname, "fake_acct_srv.js");
function start(port){ return new Promise((res, rej)=>{ const c = cp.spawn("node", [SRV, String(port)], {env:Object.assign({}, process.env), stdio:["ignore", "pipe", "pipe"]});
  let out = "", err = ""; c.stderr.on("data", d=>{ err += d; }); c.stdout.on("data", d=>{ out += d; if (/READY/.test(out)) res(c); }); c.on("exit", code=>rej(new Error("fake server exit " + code + " " + err.slice(0, 300)))); }); }
function req(port, method, p, body){ return new Promise(res=>{ const r = http.request({host:"127.0.0.1", port, method, path:p}, rs=>{ let s = ""; rs.on("data", d=>{ s += d; }); rs.on("end", ()=>{ let v = s; try { v = JSON.parse(s); } catch(e){} res({code:rs.statusCode, v}); }); });
  r.on("error", e=>res({code:0, v:String(e)})); if (body !== undefined) r.write(typeof body === "string" ? body : JSON.stringify(body)); r.end(); }); }
async function part2(){
  const PORT = 8750 + (process.pid % 200), srv = await start(PORT), R = (m, p, b)=>req(PORT, m, p, b), gs = o=>R("POST", "/gs", Object.assign({key:"HYENG", tk:"TK"}, o)).then(r=>r.v || {});
  const acon = ()=>R("GET", "/fb/hy/acon.json").then(r=>r.v);
  try {
    // 기기(로그인 없음 · 아이 출입증 없음)는 못 씀 — 누구나 쓰면 아무 기기가 모든 학원 패드를 나가게 할 수 있음
    const dv = [];
    for (const b of [{out:Date.now()}, {gst:1}, {gst:0}, {pc:1}, {on:1}]) dv.push((await R("PATCH", "/fb/hy/acon.json", b)).code);
    dv.push((await R("PUT", "/fb/hy/acon/out.json", Date.now())).code);
    ok(dv.every(c=>c === 401), "② 기기가 /hy/acon (out · gst · pc · on) 바로 쓰기 = 모두 401 " + JSON.stringify(dv));
    ok(await acon() === null, "② 그래서 /hy/acon 은 그대로 비어 있음");
    // 선생님(시트 서버 · 선생님 열쇠) = 씀
    const t0 = Date.now(), o1 = await gs({type:"acctAcon", k:"out", v:1}), a1 = await acon();
    ok(o1.ok && o1.k === "out" && typeof o1.val === "number" && Math.abs(o1.val - t0) < 5000 && a1 && a1.out === o1.val, "③ acctAcon out = 서버 시각을 /hy/acon/out 에 씀 (보낸 v 는 안 씀) " + JSON.stringify([o1, a1]));
    const g1 = await gs({type:"acctAcon", k:"gst", v:1}), a2 = await acon();
    ok(g1.ok && g1.val === 1 && a2.gst === 1 && a2.out === o1.val, "③ acctAcon gst 1 = 켬 · out 그대로 " + JSON.stringify(a2));
    const g0 = await gs({type:"acctAcon", k:"gst", v:0}), a3 = await acon();
    ok(g0.ok && g0.val === 0 && a3.gst === 0, "③ acctAcon gst 0 = 끔 " + JSON.stringify(a3));
    const g5 = await gs({type:"acctAcon", k:"gst", v:"5"}), a4 = await acon();
    ok(g5.ok && a4.gst === 1, "③ acctAcon gst 「5」 = 1 로 (0/1 만) " + JSON.stringify(a4));
    const bk = [await gs({type:"acctAcon", k:"on", v:1}), await gs({type:"acctAcon", k:"pc", v:1}), await gs({type:"acctAcon", k:"zz", v:1}), await gs({type:"acctAcon"})], a5 = await acon();
    ok(bk.every(r=>!r.ok && r.err === "bad") && !("on" in a5) && !("pc" in a5) && !("zz" in a5), "③ acctAcon on · pc · zz · k 없음 = 거부 (on 은 acctOn · pc 는 7-2 chatCfg) " + JSON.stringify(bk.map(r=>r.err)));
    const nk = await R("POST", "/gs", {type:"acctAcon", key:"HYENG", k:"out", v:1}), nk2 = await R("POST", "/gs", {type:"acctAcon", key:"HYENG", tk:"WRONG", k:"gst", v:0});
    ok(!(nk.v && nk.v.ok) && !(nk2.v && nk2.v.ok) && (await acon()).gst === 1, "③ 선생님 열쇠 없음 · 틀림 = 거부 · 값 그대로 " + JSON.stringify([nk.v, nk2.v]));
    // F5: acctOn 은 on · at 칸만 — 켜고 끄고 다시 켜도 gst · out · pc 가 남음
    await R("PATCH", "/fb/hy/acon.json?auth=TESTSECRET", {pc:1});   // 7-2 전까지 pc 는 서버 비밀로만 (시험 준비)
    const on1 = await gs({type:"acctOn", on:1}), b1 = await acon();
    ok(on1.ok && b1.on === 1 && typeof b1.at === "number" && b1.gst === 1 && b1.pc === 1 && b1.out === o1.val, "④ acctOn 켜기 = on · at 만 더함 · gst · pc · out 그대로 " + JSON.stringify(b1));
    const on0 = await gs({type:"acctOn", on:0}), b0 = await acon();
    ok(on0.ok && b0 && !("on" in b0) && !("at" in b0) && b0.gst === 1 && b0.pc === 1 && b0.out === o1.val, "④ acctOn 끄기 = on · at 만 지움 (예전 PUT null 은 게스트 단추 · 패드 채팅 · 모두 종료 시각까지 지웠음) " + JSON.stringify(b0));
    const on2 = await gs({type:"acctOn", on:1}), b2 = await acon();
    ok(on2.ok && b2.on === 1 && b2.gst === 1 && b2.pc === 1, "④ 다시 켜도 그대로 " + JSON.stringify(b2));
    await R("PUT", "/fb/hy/acon.json?auth=TESTSECRET", null);
    const on3 = await gs({type:"acctOn", on:1}), on4 = await gs({type:"acctOn", on:0});
    ok(on3.ok && on4.ok && await acon() === null, "④ 다른 칸이 없을 때 끄기 = /hy/acon 이 빔 (아이 기기 enabled() = 꺼짐)");
  } finally { srv.kill(); }
}

(async()=>{
  part1();
  await part2();
  console.log(bad ? "BAD " + bad + " / " + n : "ALL OK " + n + "/" + n); process.exit(bad ? 1 : 0);
})().catch(e=>{ console.log("BAD 실행 실패 " + String(e && e.stack || e).slice(0, 400)); process.exit(1); });
