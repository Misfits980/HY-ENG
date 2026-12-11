// (v753 P1-B) /hy/now · /hy/msg 규칙 초안(tools/plan753/helpers/P7/rules_p1b_now.json)을 규칙 판정기(fbrules.js)로 따짐 — 노드만 · 진짜 Firebase 아님
//   node now753_rules.js [초안.json] [now753.py 가 실제로 쓴 줄 rows.json]   → OK/BAD 줄 · 끝에 ALL OK 또는 BAD 수
"use strict";
const fs = require("fs"), path = require("path"), F = require("./fbrules.js");
const RF = process.argv[2] || path.join(__dirname, "..", "plan753", "helpers", "P7", "rules_p1b_now.json");
const rows = process.argv[3] && fs.existsSync(process.argv[3]) ? JSON.parse(fs.readFileSync(process.argv[3], "utf8")).filter(Boolean) : [];
const D = JSON.parse(fs.readFileSync(RF, "utf8")), hy = D.rules.hy;
const R = F.load({rules:{hy:Object.assign({".read":true}, {now:hy.now, msg:hy.msg})}});
let bad = 0; const ok = (c, m)=>{ console.log((c ? "OK  " : "BAD ") + m); if (!c) bad++; };
const NOW = Date.UTC(2026, 11, 11, 6, 0, 0);
let db = {};
const T = (m, p, b, now)=>R.write(m, p, b, null, db, now || NOW).ok;
const W = (m, p, b)=>{ const r = R.write(m, p, b, null, db, NOW); if (r.ok) db = r.newRoot || {}; return r.ok; };
ok(!R.compileAll().length, "규칙 식 문법 OK " + R.compileAll().slice(0, 2).join(" | "));
const base = {n:"토토", t:"t1", w:"s", m:"d30", d:"G3-4 1-1", q:4, tot:30, ok:3, ng:0, h:"111", li:NOW - 5000, at:NOW};
ok(T("PUT", "/hy/now/r1", base), "now 공부 한 줄 = 허락 (로그인 없이 · PLAN ⑮)");
rows.forEach((r, i)=>{ const v = Object.assign({}, r, {at:NOW, li:NOW - 1000}); if (v.x && v.x.s) v.x.s = NOW - 9000; ok(T("PUT", "/hy/now/r1", v), "now 시험에서 실제로 쓴 줄 " + (i + 1) + " (w " + r.w + (r.x ? " · x.k " + r.x.k : "") + ") = 허락"); });
ok(T("PUT", "/hy/now/-Nx3k2aB_c", {n:"콩콩", w:"m", d:"⛲ 광장", p:[12, -4], f:["토토", "마루"], li:NOW, at:NOW}), "now My Town p 정수 2 · f 이름 목록 = 허락");
ok(T("PUT", "/hy/now/r2", {n:"포포", w:"r", d:"Stage 4", sc:12400, li:NOW, at:NOW}), "now 달리기 sc = 허락");
W("PUT", "/hy/now/r1", base);
ok(T("PATCH", "/hy/now/r1", {at:NOW + 1000, q:5, h:"1110", x:{w:"library", a:"서점", k:2, s:NOW - 80000}}), "now 바뀐 칸만 PATCH (x 생김) = 허락");
ok(T("PATCH", "/hy/now/r1", {at:NOW + 1000, x:null}), "now PATCH x 지우기 = 허락");
ok(!T("PATCH", "/hy/now/r9", {at:NOW, li:NOW}), "now 지운 줄에 늦게 온 PATCH(n·w 없음) = 거부 (반쪽 줄 안 생김)");
ok(T("DELETE", "/hy/now/r1", null), "now 지우기 = 허락");
const bads = [[{real:"이름"}, "모르는 칸"], [{w:"bank"}, "w 목록 밖"], [{m:"shop"}, "m 목록 밖"], [{n:"선생님"}, "선생님 이름"], [{n:"가나다라마바사아자차카타파"}, "이름 13자"],
  [{n:null}, "이름 없음"], [{w:null}, "w 없음"], [{at:NOW + 10 * 60000}, "at 10분 뒤"], [{h:"1102"}, "h 0·1 밖"], [{h:"11111111111"}, "h 11개"], [{q:"많이"}, "q 글자"],
  [{d:"x".repeat(31)}, "d 31자"], [{x:{w:"a", k:3}}, "x.k 3"], [{x:{w:"a", k:2, z:1}}, "x 모르는 칸"], [{x:{a:"b"}}, "x 단어·k 없음"], [{p:[1.5, "a"]}, "p 숫자 아님"], [{p:[1, 2, 3]}, "p 3개"],
  [{f:["a", "b", "c", "d"]}, "f 4명"], [{sc:-1}, "sc 음수"]];
bads.forEach(([o, nm])=>{ const v = Object.assign({}, base, o); Object.keys(v).forEach(k=>{ if (v[k] === null) delete v[k]; }); ok(!T("PUT", "/hy/now/r1", v), "now " + nm + " = 거부"); });
ok(!T("PUT", "/hy/now/a.b", base) && !T("PUT", "/hy/now/" + "a".repeat(41), base), "now 이상한 아이 칸 이름 = 거부");
ok(R.read("/hy/now", null, db, NOW), "now 읽기 = 누구나 (/hy .read)");
// 선생님 말
ok(T("PUT", "/hy/msg/r1/m1", {e:"tip", g:0, at:NOW}) && T("PUT", "/hy/msg/r1/m2", {e:"clap", g:5, at:NOW}) && T("PUT", "/hy/msg/r1/m3", {e:"come", at:NOW}) && T("PUT", "/hy/msg/r1/m4", {e:"bye", g:0, at:NOW}), "msg 말 4종 · 💎 0|5 = 허락");
ok(!T("PUT", "/hy/msg/r1/m1", {e:"tip", g:10, at:NOW}) && !T("PUT", "/hy/msg/r1/m1", {e:"tip", g:1, at:NOW}), "msg 💎 10 · 1 = 거부");
ok(!T("PUT", "/hy/msg/r1/m1", {e:"party", g:0, at:NOW}) && !T("PUT", "/hy/msg/r1/m1", {e:"tip", g:0, at:NOW, m:"자유 글"}), "msg 말 4종 밖 · 자유 글 칸 = 거부");
ok(!T("PUT", "/hy/msg/r1/m1", {e:"tip", g:0, at:NOW + 600000}) && !T("PUT", "/hy/msg/r1/m1", {e:"tip", g:0}), "msg at 10분 뒤 · at 없음 = 거부");
W("PUT", "/hy/msg/r1/m1", {e:"tip", g:0, at:NOW});
ok(T("DELETE", "/hy/msg/r1/m1", null), "msg 받은 줄 지우기 = 허락");
console.log(bad ? "BAD " + bad : "ALL OK");
process.exit(bad ? 1 : 0);
