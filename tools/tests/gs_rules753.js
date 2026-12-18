// (v753 · 7-1a) Firebase 규칙 표 시험 — 진짜 server/firebase-rules.json(단계 A)과 server/firebase-rules-753b.json(단계 B)을
//   규칙 판정기(fbrules.js)로 따져 「지금 칸이 그대로인지」와 「v753 새 칸」을 봄 (진짜 Firebase 아님 · 노드만 · 1초 안)
// node tools/tests/gs_rules753.js  → OK/BAD 줄 · 끝에 ALL OK 또는 BAD 수
//   · server 규칙에 새 칸(/hy/now …)이 아직 없으면(7-1b 전) 새 칸은 계획 초안(tools/plan753/helpers/P7/rules753_*.json)으로 보고 「알림」을 찍음
//   · 단계 B 파일이 아직 없으면 계획 초안 B 로 봄
"use strict";
const fs = require("fs"), path = require("path"), F = require("./fbrules.js");
const ROOT = path.join(__dirname, "..", ".."), PLAN = path.join(ROOT, "tools", "plan753", "helpers", "P7");
const A_FILE = path.join(ROOT, "server", "firebase-rules.json"), B_FILE = path.join(ROOT, "server", "firebase-rules-753b.json");
let bad = 0, n = 0; const notes = [];
const ok = (c, m)=>{ n++; console.log((c ? "OK  " : "BAD ") + m); if (!c) bad++; };
const note = m=>{ notes.push(m); console.log("알림 " + m); };
const J = f=>JSON.parse(fs.readFileSync(f, "utf8"));
const UA = "k_aaaaaa111111", UB = "k_bbbbbb222222", UC = "k_cccccc333333";
const A = {uid:UA, dk:"devA"}, B = {uid:UB, dk:"devB"}, C = {uid:UC, dk:"devC"}, X = {uid:UA, dk:"stolen"}, ADM = {admin:true};
const T0 = Date.UTC(2026, 11, 10, 6, 0, 0), day = "20261210";
const base = ()=>({kdev:{[UA]:{devA:true}, [UB]:{devB:true}, [UC]:{devC:true}}});
const msg = (u, m, at)=>({u, n:"토토", m, at});

// ── 0. 파일 ──
console.log("── 0. 규칙 파일 ──");
const AJ = J(A_FILE), A_R = F.load(AJ);
const hasNew = !!(AJ.rules && AJ.rules.hy && AJ.rules.hy.now);
const hasB = fs.existsSync(B_FILE);
const DA_J = J(path.join(PLAN, "rules753_draft.json")), DB_J = J(path.join(PLAN, "rules753_phaseB.json"));
const BJ = hasB ? J(B_FILE) : DB_J;
const NA = hasNew ? A_R : F.load(DA_J), NB = F.load(BJ);
ok(fs.statSync(A_FILE).size < 256 * 1024, "server/firebase-rules.json 크기 " + fs.statSync(A_FILE).size + "B < 256KB (Firebase 한도)");
for (const [nm, R] of [["server 단계 A", A_R], ["단계 B", NB]].concat(hasNew ? [] : [["초안 A", NA]])){ const e = R.compileAll(); ok(!e.length, nm + ": 규칙 식 모두 문법 OK" + (e.length ? " · " + e.slice(0, 3).join(" | ") : "")); }
if (!hasNew) note("server/firebase-rules.json 에 v753 새 칸(/hy/now …)이 아직 없음 → 새 칸은 계획 초안 A(tools/plan753/helpers/P7/rules753_draft.json)로 봄 (7-1b 에서 server 로 옮김)");
if (!hasB) note("server/firebase-rules-753b.json 이 아직 없음 → 단계 B 는 계획 초안 B(rules753_phaseB.json)로 봄 (7-1b 에서 만듦)");
{ // (검토) 판정기 자체: 식 오류 = 거부 · == 는 형 변환 없음 (진짜 Firebase 와 같게 · 이 두 줄이 없으면 판정기가 망가져도 표 시험이 다 통과했음)
  const E = F.load({rules:{e:{".write":"newData.child('m').val().length > 0"}, u:{".write":"auth.uid === 'k_x'"}, q:{".write":"newData.val() == 1"}}});
  ok(!E.write("PUT", "/e", {x:1}, null, {}, T0).ok && E.write("PUT", "/e", {m:"a"}, null, {}, T0).ok && !E.write("PUT", "/u", 1, null, {}, T0).ok && E.write("PUT", "/u", 1, {uid:"k_x"}, {}, T0).ok, "판정기: 식 오류(없는 값의 .length · 로그인 없는 auth.uid) = 거부 · 정상 = 허락");
  ok(!E.write("PUT", "/q", "1", null, {}, T0).ok && !E.write("PUT", "/q", true, null, {}, T0).ok && E.write("PUT", "/q", 1, null, {}, T0).ok, "판정기: == 는 형 변환 없음 (\"1\" · true ≠ 1)"); }
{ // 단계 B = 단계 A 에서 /kchat/a 쓰기(3초 꼭) · 글 거르기 정규식만 다름
  const diffs = []; (function go(a, b, p){ if (a && b && typeof a === "object" && typeof b === "object"){ for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) go(a[k], b[k], p + "/" + k); } else if (JSON.stringify(a) !== JSON.stringify(b)) diffs.push(p); })((hasNew ? AJ : DA_J).rules, BJ.rules, "");
  const want = ["/kchat/a/$day/$id/.write", "/kchat/a/$day/$id/m/.validate"];
  ok(diffs.length && diffs.every(d=>want.indexOf(d) >= 0), "단계 B 는 단계 A 와 /kchat/a 쓰기·글 검사만 다름 (" + diffs.join(" · ") + ")"); }

// ── 1. 지금 칸이 그대로인지 (kacct rev+1 · kchat a/r/rep/on · hy vc · lot2 · build · gift · acon · raids …) ──
function oldCells(nm, R, phaseB){
  console.log("── 1. 지금 칸 그대로 · " + nm + " ──");
  let db = base(), NOW = T0;
  const T = (m, p, b, a)=>R.write(m, p, b, a, db, NOW).ok;
  const W = (m, p, b, a)=>{ const r = R.write(m, p, b, a, db, NOW); if (r.ok) db = r.newRoot || {}; return r.ok; };
  const RD = (p, a)=>R.read(p, a, db, NOW), P = s=>nm + ": " + s;
  // /kacct
  const KM = "/kacct/" + UA + "/main";
  ok(T("PUT", KM, {rev:1, d:"x"}, A), P("kacct 처음 main rev 1 = 허락"));
  ok(!T("PUT", KM, {rev:2, d:"x"}, A), P("kacct 처음인데 rev 2 = 거부"));
  ok(!T("PUT", KM, {d:"x"}, A) && !T("PUT", KM, {rev:"1", d:"x"}, A), P("kacct main rev 없음 · 글자 = 거부"));
  W("PUT", KM, {rev:3, d:"x"}, ADM);
  ok(T("PUT", KM, {rev:4, d:"y"}, A) && !T("PUT", KM, {rev:3, d:"y"}, A) && !T("PUT", KM, {rev:5, d:"y"}, A), P("kacct main rev = 지금+1 만 (C7 · 두 기기 겹쳐 쓰기 막음)"));
  ok(T("PATCH", KM, {rev:4, d:"y"}, A) && !T("PATCH", KM, {d:"y"}, A), P("kacct main PATCH: rev+1 같이 = 허락 · d 만 = 거부 (합친 값으로 검사)"));
  ok(T("PATCH", "/kacct/" + UA, {"main/rev":4}, A) && !T("PATCH", "/kacct/" + UA, {"main/rev":9}, A), P("kacct 다중 경로 PATCH main/rev = 합친 값으로 검사"));
  ok(T("PUT", "/kacct/" + UA + "/park/devA_x1", {d:"x", why:"t"}, A), P("kacct park = 허락 (rev 검사 없음)"));
  ok(T("DELETE", KM, null, A), P("kacct main 지우기 = 허락 (지우기는 검사 안 함)"));
  ok(!T("PUT", KM, {rev:4}, B) && !T("PUT", KM, {rev:4}, X) && !T("PUT", KM, {rev:4}, null), P("kacct 남의 uid · 승인 안 된 기기 · 로그인 없음 = 거부"));
  ok(RD(KM, A) && !RD(KM, B) && !RD(KM, X) && !RD(KM, null), P("kacct 읽기 = 내 승인 기기만"));
  ok(!RD("/kacct", A) && !RD("/", A), P("kacct 전체 · 뿌리 읽기 = 거부"));
  ok(T("PUT", KM, {rev:99}, ADM) && T("PUT", "/kdev/" + UA + "/devZ", true, ADM), P("서버 비밀(Code.gs) = 규칙 건너뜀"));
  // /kdev
  ok(RD("/kdev/" + UA, A) && RD("/kdev/" + UA, X) && !RD("/kdev/" + UA, B) && !RD("/kdev/" + UA, null), P("kdev 읽기 = 내 uid (기기 승인 전에도)"));
  ok(!T("PUT", "/kdev/" + UA + "/devZ", true, A) && !T("DELETE", "/kdev/" + UA + "/devA", null, A), P("kdev 쓰기·지우기 = 아이 거부 (승인은 Code.gs)"));
  // /kchat/a
  const K = id=>"/kchat/a/" + day + "/" + id, m1 = msg(UA, "안녕", NOW);
  // 단계 B: 큰 방 글은 /kchat/last/<나> = 서버 시각을 같은 PATCH 로 같이 써야 함 (3초 간격)
  const KT = (id, v, a)=>(phaseB ? T("PATCH", "/kchat", {["a/" + day + "/" + id]:v, ["last/" + (a || A).uid]:{".sv":"timestamp"}}, a || A) : T("PUT", K(id), v, a || A));
  const KW = (id, v)=>{ const r = phaseB ? W("PATCH", "/kchat", {["a/" + day + "/" + id]:v, ["last/" + UA]:{".sv":"timestamp"}}, A) : W("PUT", K(id), v, A); if (phaseB) NOW += 3500; return r; };
  ok(RD("/kchat/a/" + day, A) && !RD("/kchat/a/" + day, X) && !RD("/kchat/a/" + day, null), P("kchat/a 읽기 = 로그인 기기만"));
  ok(!RD("/kchat/a/2026-12-10", A) && !RD("/kchat/a", A) && !RD("/kchat", A), P("kchat/a 날짜 모양 틀림 · a 전체 · kchat 전체 읽기 = 거부"));
  ok(KT("abcdef12", m1), P("kchat/a 새 글 = 허락" + (phaseB ? " (last 같이)" : "")));
  ok(KT("abcdef13", Object.assign({}, m1, {t:"t1", tn:"돌고래반", c:"TOTO7", f:3, b:1})), P("kchat/a 새 글 + 반·집 코드·얼굴·가림 b = 허락"));
  KW("abcdef12", m1);
  ok(!T("PUT", K("abcdef12"), m1, A) && !T("DELETE", K("abcdef12"), null, A), P("kchat/a 덮어쓰기 · 지우기 = 거부"));
  ok(!T("PUT", K("ABCDEF14"), m1, A) && !T("PUT", K("abc"), m1, A), P("kchat/a id 대문자 · 짧음 = 거부"));
  ok(!T("PUT", K("abcdef15"), msg(UA, "안녕", NOW + 200000), A) && !T("PUT", K("abcdef15"), msg(UA, "안녕", NOW - 700000), A), P("kchat/a 시각 너무 미래 · 너무 옛날 = 거부"));
  ok(KT("abcdef15", msg(UA, "안녕", NOW + 100000)) && KT("abcdef15", msg(UA, "안녕", NOW - 500000)), P("kchat/a 시각 +100초 · -500초 = 허락 (기기 시계 어긋남)"));
  ok(["선생님", "Teacher", "관 리 자", "쌤"].every(x=>!T("PUT", K("abcdef16"), Object.assign({}, m1, {n:x}), A)), P("kchat/a 이름 선생님·Teacher·관 리 자·쌤 = 거부"));
  ok(!T("PUT", K("abcdef17"), msg(UA, "x".repeat(61), NOW), A) && !T("PUT", K("abcdef17"), msg(UA, "", NOW), A) && KT("abcdef17", msg(UA, "x".repeat(60), NOW)), P("kchat/a 글 60자 = 허락 · 61자 · 빈 글 = 거부"));
  ok(!T("PUT", K("abcdef18"), Object.assign({}, m1, {z:1}), A), P("kchat/a 모르는 칸 = 거부"));
  // (v754 4차 시안 P0b-HUD) 🖼 「내 그림」 p
  ok(["c3.2", "a015.0", "p5.5", "s0.4"].every((p, i)=>KT("abcdef2" + i, Object.assign({}, m1, {p}))), P("kchat/a 내 그림 p (캐릭터 · 얼굴 · 펫 · 스티커 + 테두리) = 허락"));
  ok(["c9.0", "a415.0", "p6.1", "s3.0", "c3.6", "c3", "x1.0", "c3.2 ", "<b>"].every(p=>!T("PUT", K("abcdef29"), Object.assign({}, m1, {p}), A)) && !T("PUT", K("abcdef29"), Object.assign({}, m1, {p:3}), A), P("kchat/a 내 그림 이상한 값 · 숫자 = 거부"));
  ok(!T("PUT", K("abcdef18"), Object.assign({}, m1, {b:2}), A) && !T("PUT", K("abcdef18"), Object.assign({}, m1, {f:20}), A), P("kchat/a b=2 · 얼굴 f=20 = 거부"));
  ok(!T("PUT", K("abcdef18"), {u:UA, m:"안녕", at:NOW}, A) && !T("PUT", K("abcdef18"), msg(UB, "안녕", NOW), A), P("kchat/a 이름 없음 · 남의 uid = 거부"));
  ok(!T("PUT", "/kchat/a/" + day, {abcdef19:m1}, A), P("kchat/a 하루 통째 쓰기 = 거부"));
  ok(KT("abcdef19", Object.assign({}, m1, {at:{".sv":"timestamp"}})), P("kchat/a at = 서버 시각(.sv) = 허락"));
  // /kchat/r · rep
  ok(T("PUT", "/kchat/r/" + day + "/abcdef12", {u:UA, m:"원래 글"}, A) && !RD("/kchat/r/" + day, A), P("kchat/r 원래 글 쓰기 = 허락 · 아이 읽기 = 거부"));
  ok(!T("PUT", "/kchat/r/" + day + "/abcdef12", {u:UB, m:"x"}, A) && !T("PUT", "/kchat/r/" + day + "/abcdef12", {u:UA, m:"x".repeat(81)}, A), P("kchat/r 남의 uid · 81자 = 거부"));
  ok(T("PUT", "/kchat/rep/" + day + "/abcdef12/" + UA, NOW, A) && !T("PUT", "/kchat/rep/" + day + "/abcdef12/" + UB, NOW, A) && !T("PUT", "/kchat/rep/" + day + "/abcdef12/" + UA, "많이", A), P("kchat/rep 내 칸 수 = 허락 · 남의 칸 · 글자 = 거부"));
  // /kchat/on
  const ON = "/kchat/on/" + UA, on1 = {n:"토토", tn:"돌고래반", f:3, s:"town", at:NOW};
  ok(!T("PUT", ON + "/at", 0, A), P("kchat/on at 만 (처음 · n·s 없음) = 거부"));
  ok(T("PUT", ON, on1, A) && !T("PUT", ON, on1, B), P("kchat/on 내 칸 = 허락 · 남의 칸 = 거부"));
  ok(!T("PUT", ON, Object.assign({}, on1, {s:"bank"}), A) && !T("PUT", ON, Object.assign({}, on1, {x:1}), A) && !T("PUT", ON, Object.assign({}, on1, {at:NOW + 200000}), A) && !T("PUT", ON, Object.assign({}, on1, {n:"쌤"}), A), P("kchat/on 곳 목록 밖 · 모르는 칸 · 미래 시각 · 쌤 = 거부"));
  W("PUT", ON, on1, A);
  ok(T("PUT", ON, Object.assign({}, on1, {p:"s1.3"}), A) && !T("PUT", ON, Object.assign({}, on1, {p:"s7.3"}), A) && !T("PUT", ON, Object.assign({}, on1, {p:"https://x"}), A), P("kchat/on 내 그림 p = 허락 · 이상한 값 = 거부"));
  ok(T("PUT", ON + "/at", 0, A) && T("DELETE", ON, null, A), P("kchat/on at 만 (이미 있음 · 나가기) · 지우기 = 허락"));
  ok(RD("/kchat/on", A) && RD("/kchat/on/" + UB, A) && !RD("/kchat/on", null) && !RD("/kchat/on", X), P("kchat/on 읽기 = 로그인 기기만"));
  // /hy 읽기
  ok(RD("/hy/roster", null) && RD("/hy/acon/pc", null) && RD("/hy", null), P("/hy 읽기 = 누구나"));
  ok(RD("/raids/1234", null) && !RD("/raids/12a4", null) && !RD("/", null), P("raids 4자리 방 읽기 = 누구나 · 이상한 방 · 뿌리 = 거부"));
  // /hy/day vc
  const VC = "/hy/day/vc20261210/x1", vc = {c:"TOTO7", n:"토토", m:"hello", at:NOW};
  ok(T("PUT", VC, vc, null) && T("PUT", VC, Object.assign({}, vc, {r:"답장", b:1}), null), P("hy/day vc 마을 말 = 허락 (r 답장 · b)"));
  ok(!T("PUT", VC, Object.assign({}, vc, {n:"선생님"}), null) && !T("PUT", VC, Object.assign({}, vc, {c:"toto7"}), null) && !T("PUT", VC, Object.assign({}, vc, {m:"x".repeat(41)}), null), P("hy/day vc 선생님 이름 · 코드 소문자 · 41자 = 거부"));
  ok(!T("PUT", VC, Object.assign({}, vc, {z:1}), null) && !T("PUT", VC, Object.assign({}, vc, {r:"x".repeat(41)}), null), P("hy/day vc 모르는 칸 · r 41자 = 거부"));
  ok(T("PATCH", "/hy/day/2026-12-10/r1", {s:{".sv":{increment:1}}, n:"토토"}, null) && T("PUT", "/hy/day/frW202650/TOTO7", {n:"토토", s:5}, null), P("hy/day 하루 기록 더하기(.sv increment) · 과일 순위 = 허락"));
  // /hy/isle/lot2
  const LT = "/hy/isle/lot2/1-12", lt = {k:"k_lot", n:"토토", at:NOW};
  ok(T("PUT", LT, lt, null) && !T("PUT", "/hy/isle/lot2/7-1", lt, null) && !T("PUT", LT, Object.assign({}, lt, {k:"x".repeat(49)}), null), P("isle/lot2 땅 = 허락 · 땅 번호 7-1 · 키 49자 = 거부"));
  W("PUT", LT, lt, null);
  ok(T("PUT", LT, Object.assign({}, lt, {n:"콩콩"}), null) && !T("PUT", LT, Object.assign({}, lt, {k:"k_other"}), null) && T("DELETE", LT, null, null), P("isle/lot2 같은 키 고치기 · 지우기 = 허락 · 남의 키 덮기 = 거부"));
  // /hy/isle/build
  const BL = "/hy/isle/build/free1/TOTO7", bl = {n:"토토", v:10, at:NOW};
  ok(T("PUT", BL, bl, null) && !T("PUT", "/hy/isle/build/free4/TOTO7", bl, null) && !T("PUT", BL, Object.assign({}, bl, {v:100001}), null), P("isle/build free1 = 허락 · free4 · v 100001 = 거부"));
  W("PUT", BL, bl, null);
  ok(T("PUT", BL, Object.assign({}, bl, {v:11}), null) && !T("PUT", BL, Object.assign({}, bl, {v:9}), null), P("isle/build v 늘리기 = 허락 · 줄이기 = 거부"));
  // /hy/gift
  ok(T("PUT", "/hy/gift/r1/x1", {at:NOW, g:500}, null), P("hy/gift 💎500 = 허락 (누구나 · 7-3 표의 구멍 그대로)"));
  ok(!T("PUT", "/hy/gift/r1/x1", {at:NOW, g:501}, null) && !T("PUT", "/hy/gift/r1/x1", {at:NOW, p:10001}, null) && !T("PUT", "/hy/gift/r1/x1", {g:5}, null) && T("DELETE", "/hy/gift/r1/x1", null, null), P("hy/gift 💎501 · p 10001 · 시각 없음 = 거부 · 지우기 = 허락"));
  // /hy/acon
  ok(!T("PATCH", "/hy/acon", {pc:1}, null) && !T("PUT", "/hy/acon/pc", 1, A) && !T("PUT", "/hy/acon", {on:1}, null), P("hy/acon 기기·아이 쓰기 = 거부 (칸 없음 — 학원 패드 채팅 스위치 pc 는 Code.gs 가 써야 함 · 7-2)"));
  ok(T("PUT", "/hy/acon", {on:1}, ADM) && T("PATCH", "/hy/acon", {pc:1}, ADM), P("hy/acon 서버 비밀 = 허락"));
  // /raids · /battle
  ok(T("PUT", "/raids/1234/cfg", {made:NOW}, null) && !T("PUT", "/raids/12a4/cfg", {made:NOW}, null) && !T("PUT", "/raids/1234/zz", {a:1}, null), P("raids 4자리 방 cfg = 허락 · 이상한 방 · 모르는 칸 = 거부"));
  ok(T("PUT", "/raids/1234/p/x1", {n:"토토"}, null) && !T("PUT", "/raids/1234/p/x1", {n:"x".repeat(11)}, null) && !T("PUT", "/battle/1234/ev", {a:1}, null), P("raids 이름 10자 = 허락 · 11자 · battle 모르는 칸 = 거부"));
  // /hy/exam · cheer · pads · move · life
  const EX = "/hy/exam/res/e1/r1";
  ok(T("PUT", EX, {n:"토토", sc:90}, null) && !T("PUT", EX, {n:"토토", sc:101}, null), P("exam/res 점수 = 허락 · 101 = 거부"));
  W("PUT", EX, {n:"토토", sc:90}, null);
  ok(!T("PUT", EX, {n:"토토", sc:100}, null) && T("DELETE", EX, null, null), P("exam/res 점수 낸 뒤 고치기 = 거부 · 지우기 = 허락"));
  const CH = "/hy/cheer/r1/" + day + "/c1", ch = {e:"👏", f:"토토", at:NOW};
  ok(T("PUT", CH, ch, null) && W("PUT", CH, ch, null) && !T("PUT", CH, ch, null), P("cheer 응원 처음 = 허락 · 다시 = 거부"));
  ok(T("PUT", "/hy/pads/abc123", {k:"x", n:"토토"}, null) && !T("PUT", "/hy/pads/AB", {k:"x", n:"토토"}, null), P("pads 기기 이름 = 허락 · 이상한 기기 = 거부"));
  ok(T("PUT", "/hy/move/r1", {at:NOW, d:"x"}, null) && !T("PUT", "/hy/move/r1", {at:NOW}, null) && T("PUT", "/hy/acct/r1", {at:NOW, d:"x", n:"토토"}, null), P("move · acct = 허락 · d 없음 = 거부"));
  ok(T("PUT", "/hy/life/tag/1234", "TOTO7", null) && W("PUT", "/hy/life/tag/1234", "TOTO7", null) && !T("PUT", "/hy/life/tag/1234", "MARU2", null), P("life/tag 처음 = 허락 · 남이 덮기 = 거부"));
  ok(T("PUT", "/hy/life/h/TOTO7", {n:"토토", t:"🏠", at:NOW}, null) && !T("PUT", "/hy/life/h/toto7", {n:"토토", t:"🏠", at:NOW}, null), P("life/h 집 = 허락 · 코드 소문자 = 거부"));
  // .sv · 다중 경로 · 겹침
  { const r = R.write("PATCH", "/hy/day/2026-12-10", {"r9/s":{".sv":{increment:2}}, "r9/at":{".sv":"timestamp"}}, null, db, NOW);
    ok(r.ok && F.getAt(r.newRoot, ["hy", "day", "2026-12-10", "r9", "at"]) === NOW && F.getAt(r.newRoot, ["hy", "day", "2026-12-10", "r9", "s"]) === 2, P(".sv timestamp = now · increment = 0+2")); }
  ok(R.write("PATCH", "/hy/day/2026-12-10", {"r9":{s:1}, "r9/s":2}, null, db, NOW).code === 400, P("다중 경로 PATCH 경로 겹침 = 400"));
}
oldCells("server 단계 A", A_R, false);
if (!hasNew) oldCells("초안 A", NA, false);
oldCells(hasB ? "server 단계 B" : "초안 B", NB, true);

// ── 2. v753 새 칸 (칸 이름은 (안) — P1·P4·P6 가 정하면 7-1b 에서 맞춤) ──
function newCells(nm, R, phaseB){
  console.log("── 2. 새 칸 · " + nm + " ──");
  let db = base(), NOW = T0; const P = s=>nm + ": " + s;
  const W = (m, p, b, a)=>{ const r = R.write(m, p, b, a, db, NOW); if (r.ok) db = r.newRoot || {}; return r; };
  const T = (m, p, b, a)=>R.write(m, p, b, a, db, NOW).ok;
  // (v754 7-1b) /hy/now · /hy/msg = P1-B 모양(helpers/P7/rules_p1b_now.json · 사용자 PLAN ⑮ 기본): 단계 A 는 누구나 쓰기 + 칸 검사
  //   now.js io() 가 아직 출입증(?auth=)을 안 붙임 → 「로그인한 아이 · 자기 칸만」으로 닫는 것은 7-3 순서(앱이 출입증을 붙인 뒤)
  const now1 = {n:"토토", t:"-Nx3k2a", w:"s", m:"d30", d:"G5-6 6-2", q:12, tot:30, ok:10, ng:2, h:"1101110111", li:NOW - 60000, at:NOW};
  ok(T("PUT", "/hy/now/" + UA, now1, A) && T("PUT", "/hy/now/" + UA, now1, null), P("now 쓰기 = 허락 (단계 A · now.js 는 출입증 없이 씀)"));
  ok(T("PUT", "/hy/now/" + UA, Object.assign({}, now1, {x:{w:"library", a:"도서관 → 서점", k:2, s:NOW}}), A), P("now 막힘 x 칸 = 허락"));
  ok(T("PUT", "/hy/now/" + UA, {n:"콩콩", w:"m", d:"⛲ 광장", p:[12, -4], f:["토토", "마루"], at:NOW}, A), P("now My Town 자리 p · 같이 f = 허락"));
  ok(!T("PUT", "/hy/now/" + UA, Object.assign({}, now1, {real:"이름"}), A) && !T("PUT", "/hy/now/" + UA, Object.assign({}, now1, {w:"bank"}), A) && !T("PUT", "/hy/now/a.b", now1, null), P("now 모르는 칸 · 곳 w 목록 밖 · 이상한 칸 이름 = 거부"));
  ok(!T("PUT", "/hy/now/" + UA, Object.assign({}, now1, {n:"선생님"}), A) && !T("PUT", "/hy/now/" + UA, {n:"토토", at:NOW}, A) && !T("PUT", "/hy/now/" + UA, Object.assign({}, now1, {at:NOW + 600000}), A), P("now 선생님 이름 · w 없음 · 미래 시각 = 거부"));
  W("PUT", "/hy/now/" + UA, now1, A);
  ok(T("DELETE", "/hy/now/" + UA, null, A) && R.read("/hy/now", null, db, NOW), P("now 나가면 지우기 = 허락 · 읽기 = 누구나(/hy)"));
  ok(T("PUT", "/hy/msg/" + UA + "/m1", {e:"clap", g:5, at:NOW}, null) && !T("PUT", "/hy/msg/" + UA + "/m1", {e:"hug", at:NOW}, null) && !T("PUT", "/hy/msg/" + UA + "/m1", {e:"clap", g:50, at:NOW}, null) && !T("PUT", "/hy/msg/" + UA + "/m1", {e:"clap", at:NOW, z:1}, null), P("msg 말 4종(clap·tip·come·bye) · 💎 0|5 · 모르는 칸 거부 (단계 A · 누구나 쓰기 = 알려진 위험 F7 → 7-3)"));
  W("PUT", "/hy/msg/" + UA + "/m1", {e:"clap", g:5, at:NOW}, ADM);
  ok(T("DELETE", "/hy/msg/" + UA + "/m1", null, A), P("msg 받은 줄 지우기 = 허락"));
  ok(T("PUT", "/hy/rv/r753", NOW, null) && !T("PUT", "/hy/rv/r752", NOW, null), P("rv 규칙 버전 표 r753 만"));
  ok(T("PUT", "/hy/day/bpD20261210/TOTO7", {n:"토토", s:1840, at:NOW}, null), P("블록 팡 순위 = 허락 (🏎 꼬마 카트는 사용자 12-17 포기 → 규칙 줄 없음)"));
  ok(!T("PUT", "/hy/day/bpW202650/TOTO7", {n:"토토", s:"많이", at:NOW}, null) && !T("PUT", "/hy/day/bpW202650/toto", {n:"토토", s:10, at:NOW}, null) && !T("PUT", "/hy/day/bpD20261210/TOTO7", {n:"토토", s:10000000, at:NOW}, null), P("블록 팡 점수 글자 · 이상한 코드 · 점수 천만 = 거부"));
  ok(T("PUT", "/hy/day/frW202650/TOTO7", {n:"토토", s:5}, null) && T("PATCH", "/hy/day/2026-12-10/r1", {s:{".sv":{increment:1}}}, null), P("예전 /hy/day(과일·하루) 그대로"));
  ok(!T("PUT", "/hy/day/vc20261210/x1", {c:"TOTO7", n:"선생님", m:"hi", at:NOW}, null), P("예전 vc 검사 그대로(선생님 이름 막음)"));
  const P1 = {n:"토토", at:NOW, i:{apple:3, carp:2}};
  ok(W("PUT", "/hy/isle/pack/sw/by/TOTO7", P1, null).ok, P("꾸러미 넣기 = 허락"));
  ok(!T("PUT", "/hy/isle/pack/sw/by/TOTO7", {n:"토토", at:NOW, i:{apple:2, carp:2}}, null) && T("PUT", "/hy/isle/pack/sw/by/TOTO7", {n:"토토", at:NOW, i:{apple:4, carp:2}}, null), P("꾸러미 줄이기 = 거부 · 늘리기 = 허락"));
  ok(!T("DELETE", "/hy/isle/pack/sw/by/TOTO7", null, null) && !T("PUT", "/hy/isle/pack/zz/by/TOTO7", P1, null), P("꾸러미 지우기 · 모르는 곳 = 거부"));
  ok(W("PUT", "/hy/isle/pack/sw/done", {at:NOW, by:"TOTO7"}, null).ok && !T("PUT", "/hy/isle/pack/sw/done", {at:NOW, by:"MARU2"}, null), P("다리 열림 done 한 번만"));
  // 큰 방
  const K = id=>"/kchat/a/" + day + "/" + id, LP = (id, m)=>{ const o = {}; o["a/" + day + "/" + id] = msg(UA, m, NOW); o["last/" + UA] = {".sv":"timestamp"}; return o; };
  const r752 = T("PUT", K("old75201"), msg(UA, "안녕", NOW), A);
  ok(phaseB ? !r752 : r752, P("큰 방 v752 처럼 last 없이 쓰기 = " + (phaseB ? "거부(단계 B)" : "허락(단계 A · 옛 앱)")));
  ok(W("PATCH", "/kchat", LP("new75301", "같이 놀자"), A).ok, P("큰 방 글 + last 한 번에 = 허락"));
  NOW += 3500; ok(!T("PUT", K("old75202"), msg(UA, "또", NOW), A), P("큰 방 last 를 한 번 쓴 아이는 last 없이 = 거부"));
  ok(W("PATCH", "/kchat", LP("new75302", "또"), A).ok, P("큰 방 3.5초 뒤 글 + last = 허락"));
  NOW += 1500; ok(!T("PATCH", "/kchat", LP("new75303", "또"), A), P("큰 방 3초 안에 또 = 거부"));
  NOW += 2000; ok(T("PATCH", "/kchat", LP("new75303", "또"), A), P("큰 방 3초 뒤 = 허락"));
  ok(!T("PATCH", "/kchat", Object.assign(LP("new75304", "또"), {["last/" + UB]:{".sv":"timestamp"}}), A), P("큰 방 남의 last 같이 쓰기 = 거부"));
  (db.kchat = db.kchat || {}).mute = {[UA]:NOW + 600000}; ok(!T("PATCH", "/kchat", LP("new75303", "또"), A), P("큰 방 🔇 쉬기 중 = 거부"));
  (db.kchat = db.kchat || {}).mute = {[UA]:NOW - 1}; ok(T("PATCH", "/kchat", LP("new75303", "또"), A), P("큰 방 쉬기 끝 = 허락"));
  ok(R.read("/kchat/mute/" + UA, A, db, NOW) && !R.read("/kchat/mute/" + UA, B, db, NOW) && !T("PUT", "/kchat/mute/" + UA, 0, A), P("쉬기 내 것만 읽음 · 아이가 못 고침"));
  ok(phaseB ? !T("PATCH", "/kchat", LP("badword1", "fuck you"), A) : T("PATCH", "/kchat", LP("badword1", "fuck you"), A), P("큰 방 거르기 정규식 = " + (phaseB ? "단계 B 에서 거부" : "단계 A 는 화면 거르기만")));
  // 둘이 방
  const pair = UA + "~" + UB, D = {}; D["d/" + pair + "/dm000001"] = msg(UA, "안녕", NOW + 4000); D["last/" + UA] = {".sv":"timestamp"}; NOW += 4000;
  ok(!T("PATCH", "/kchat", D, A), P("둘이 방 둘 다 「좋아요」 전 = 거부"));
  W("PUT", "/kchat/dk/" + pair + "/" + UA, true, A); ok(!T("PATCH", "/kchat", D, A), P("둘이 방 한 명만 좋아요 = 거부"));
  ok(!T("PUT", "/kchat/dk/" + pair + "/" + UB, true, A), P("둘이 방 친구 칸을 내가 = 거부"));
  W("PUT", "/kchat/dk/" + pair + "/" + UB, true, B); ok(W("PATCH", "/kchat", D, A).ok, P("둘이 방 둘 다 좋아요 = 허락"));
  ok(R.read("/kchat/d/" + pair, B, db, NOW) && !R.read("/kchat/d/" + pair, C, db, NOW), P("둘이 방 둘만 읽음"));
  ok(!T("PUT", "/kchat/d/" + UB + "~" + UC + "/dm000002", msg(UA, "끼어들기", NOW), A), P("둘이 방 남의 방 쓰기 = 거부"));
  // 편지
  const L = (m, id)=>{ const o = {}; o["m/" + UB + "/" + id] = Object.assign(msg(UA, m, NOW), {c:"TOTO7", st:3}); o["last/" + UA] = {".sv":"timestamp"}; return o; };
  NOW += 4000; ok(W("PATCH", "/kchat", L("콩콩아 오늘 낚시 같이 하자 🐟", "ml000001"), A).ok, P("편지 보내기 = 허락"));
  NOW += 4000; ok(!T("PATCH", "/kchat", L("내 번호 010 1234 5678", "ml000002"), A), P("편지 전화번호 = 거부"));
  ok(!T("PATCH", "/kchat", L("x".repeat(101), "ml000003"), A), P("편지 101자 = 거부"));
  ok(!T("PUT", "/kchat/m/" + UB + "/ml000004", Object.assign(msg(UA, "last 없이", NOW), {c:"TOTO7"}), A), P("편지 last 없이 = 거부(새 칸이라 처음부터 3초)"));
  ok(R.read("/kchat/m/" + UB, B, db, NOW) && !R.read("/kchat/m/" + UB, A, db, NOW), P("편지 받은 아이만 읽음"));
  ok(!T("DELETE", "/kchat/m/" + UB + "/ml000001", null, B) && !T("DELETE", "/kchat/m/" + UB + "/ml000001", null, A), P("편지 지우기 = 거부 (받은 아이도 · 🙈 숨기기는 기기에서만 · v754 12-17 기본값)"));
  ok(W("PUT", "/kchat/cu/TOTO7", UA, A).ok && !T("PUT", "/kchat/cu/TOTO7", UB, B), P("집 코드 주인 처음 쓴 아이만"));
  ok(R.read("/kchat/cfg", A, db, NOW) && !R.read("/kchat/cfg", null, db, NOW) && !T("PUT", "/kchat/cfg", {cl:0}, A) && T("PUT", "/kchat/cfg", {cl:0}, ADM), P("cfg 로그인 읽기 · 아이 쓰기 거부 · Code.gs 허락"));
}
newCells(hasNew ? "server 단계 A" : "초안 A", NA, false);
newCells(hasB ? "server 단계 B" : "초안 B", NB, true);

// ── 3. 지금 server 규칙에 칸이 없어 거부되는 것 (7-1b 전에만 · 알려진 것 목록) ──
if (!hasNew){
  console.log("── 3. 지금 server 규칙엔 칸 없음 (7-1b 에서 넣음) ──");
  const db = base(), T = (m, p, b, a)=>A_R.write(m, p, b, a, db, T0).ok;
  ok(!T("PUT", "/hy/now/" + UA, {n:"토토", w:"s", at:T0}, A), "server: /hy/now 칸 없음 = 거부 (조용히 401 — 지금 접속 줄은 7-1b 뒤에 씀)");
  ok(!T("PUT", "/hy/msg/" + UA + "/m1", {e:"clap", at:T0}, A) && !T("DELETE", "/hy/msg/" + UA + "/m1", null, A), "server: /hy/msg 칸 없음 = 아이 지우기도 거부");
  ok(!T("PUT", "/hy/rv/r753", T0, null), "server: /hy/rv 칸 없음 = 거부 (관리 화면 「규칙 v753 들어감?」 확인용)");
  ok(!T("PUT", "/hy/isle/pack/sw/by/TOTO7", {n:"토토", at:T0, i:{apple:1}}, null), "server: /hy/isle/pack 칸 없음 = 거부");
  // (v754 P4-A) /kchat 새 칸은 server 에 들어감 — 자세한 표는 gs_kchat754.js
  ok(!T("PUT", "/kchat/m/" + UB + "/ml000001", Object.assign(msg(UA, "편지", T0), {c:"TOTO7"}), A) && !T("PUT", "/kchat/last/" + UA, T0 - 5000, A) && T("PUT", "/kchat/last/" + UA, {".sv":"timestamp"}, A), "server: (P4-A) /kchat/m 편지 last 없이 = 거부 · last = 서버 시각만");
  ok(T("PUT", "/hy/day/bpD20261210/TOTO7", {n:"토토", s:"많이", at:T0}, null), "server: 블록 팡 순위 검사 없음 = 글자 점수도 허락 (7-1b 에서 막음)");
}
/* (v754 P8) 진짜 Firebase 규칙 정규식 문법 — 콘솔 게시가 「Illegal regular expression」으로 거부됨(채팅 거르기 [^ ] · 가운데 $)
   Firebase 는 ^ 는 맨 앞 · $ 는 맨 끝에서만 · [^…] 도 게시 거부 → 이 판정기(JS 정규식)는 못 잡으니 글자로 따로 봄 */
for (const f of [A_FILE, B_FILE]){ if (!fs.existsSync(f)) continue; const R = JSON.parse(fs.readFileSync(f, "utf8")); const probs = [];
  (function walk(o, p){ if (o && typeof o === "object") Object.keys(o).forEach(k=>walk(o[k], p + "/" + k)); else if (typeof o === "string"){ const re = /matches\(\/(.*?)\/i?\)/g; let m; while ((m = re.exec(o))){ const rx = m[1];
    if (rx.indexOf("[^") >= 0) probs.push(p + " [^"); for (let i = 0; i < rx.length; i++){ const c = rx[i], pv = rx[i - 1]; if (c === "^" && i !== 0 && pv !== "\\" && pv !== "[") probs.push(p + " ^@" + i); if (c === "$" && i !== rx.length - 1 && pv !== "\\") probs.push(p + " $@" + i); } } } })(R, "");
  ok(!probs.length, path.basename(f) + ": 정규식이 Firebase 문법 안 (^ 맨 앞 · $ 맨 끝 · [^…] 없음) " + probs.slice(0, 3).join(" · ")); }
for (const m of notes) console.log("알림 " + m);
console.log(bad ? "BAD " + bad + " / " + n : "ALL OK " + n + "/" + n); process.exit(bad ? 1 : 0);
