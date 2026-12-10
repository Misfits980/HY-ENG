// P7 계획용 — 지금 규칙(server/firebase-rules.json)과 v753 초안(rules753_draft.json · phaseB)을 판정기(fbrules_proto.js)로 따져 봄
// node rules_cases.js  → OK/BAD 줄 · 끝에 셈 (진짜 Firebase 아님 · 저장소 안 고침)
"use strict";
const fs = require("fs"), path = require("path"), F = require("./fbrules_proto.js");
const CUR = F.load(JSON.parse(fs.readFileSync("/home/user/HY-ENG/server/firebase-rules.json", "utf8")));
const DR = F.load(JSON.parse(fs.readFileSync(path.join(__dirname, "rules753_draft.json"), "utf8")));
const PB = F.load(JSON.parse(fs.readFileSync(path.join(__dirname, "rules753_phaseB.json"), "utf8")));
let bad = 0, n = 0; const ok = (c, m)=>{ n++; console.log((c ? "OK  " : "BAD ") + m); if (!c) bad++; };
const UA = "k_aaaaaa111111", UB = "k_bbbbbb222222", UC = "k_cccccc333333";
const A = {uid:UA, dk:"devA"}, B = {uid:UB, dk:"devB"}, C = {uid:UC, dk:"devC"}, X = {uid:UA, dk:"stolen"};
let NOW = Date.UTC(2026, 11, 10, 6, 0, 0);
let db = {kdev:{[UA]:{devA:true}, [UB]:{devB:true}, [UC]:{devC:true}}};
const W = (R, m, p, b, a)=>{ const r = R.write(m, p, b, a, db, NOW); if (r.ok && r.newRoot !== undefined) db = r.newRoot || {}; return r; };
const T = (R, m, p, b, a)=>R.write(m, p, b, a, db, NOW).ok;   // 써 보기만 (db 안 바꿈)
const day = "20261210", msg = (u, m)=>({u, n:"토토", m, at:NOW});

console.log("── 지금 규칙(v752) ──");
ok(!T(CUR, "PATCH", "/hy/acon", {pc:1}, null), "/hy/acon/pc 선생님 기기 쓰기(로그인 없음) = 거부 → 학원 패드 채팅 스위치가 서버에 안 남음 (acct.js:909)");
ok(T(CUR, "PUT", "/hy/gift/r1/x1", {at:NOW, g:500}, null), "/hy/gift 아무나 💎500 선물 쓰기 = 허락 (구멍)");
ok(T(CUR, "PUT", "/hy/move/r1", {at:NOW, d:"x".repeat(1000)}, null), "/hy/move 아무나 덮어쓰기 = 허락");
ok(T(CUR, "PATCH", "/hy/day/2026-12-10/r1", {s:{".sv":{increment:1}}, n:"토토"}, null), "/hy/day 하루 기록 더하기 = 허락");
ok(!T(CUR, "PUT", "/hy/now/" + UA, {n:"토토", w:"s", at:NOW}, A), "/hy/now 지금 규칙엔 칸 없음 = 거부(조용히 401 · v354 처럼)");
ok(!T(CUR, "PUT", "/hy/msg/" + UA + "/m1", {e:"clap", at:NOW}, A), "/hy/msg 지금 규칙엔 칸 없음 = 거부");
ok(T(CUR, "PUT", "/kchat/a/" + day + "/abcdef12", msg(UA, "안녕"), A), "/kchat/a 로그인 아이 새 글 = 허락");
ok(!T(CUR, "PUT", "/kchat/a/" + day + "/abcdef12", msg(UA, "안녕"), X), "/kchat/a 승인 안 된 기기 = 거부");
ok(!T(CUR, "PUT", "/kchat/a/" + day + "/abcdef12", msg(UB, "안녕"), A), "/kchat/a 남의 uid 로 = 거부");
ok(T(CUR, "PUT", "/kacct/" + UA + "/main", {rev:1, d:"x"}, A), "/kacct main rev 1 = 허락");
db.kacct = {[UA]:{main:{rev:3}}};
ok(!T(CUR, "PUT", "/kacct/" + UA + "/main", {rev:3}, A) && T(CUR, "PUT", "/kacct/" + UA + "/main", {rev:4}, A), "/kacct main rev = 지금+1 만");
ok(CUR.read("/hy/roster/k", null, db, NOW), "/hy 아래 읽기 = 누구나 (명단 이름도)");
ok(!CUR.read("/kchat/a/" + day, null, db, NOW) && CUR.read("/kchat/a/" + day, A, db, NOW), "/kchat/a 읽기 = 로그인 기기만");

for (const [nm, R] of [["초안 A", DR], ["단계 B", PB]]){
  console.log("── " + nm + " ──");
  db = {kdev:{[UA]:{devA:true}, [UB]:{devB:true}, [UC]:{devC:true}}};
  const now1 = {n:"토토", t:"-Nx3k2a", r:"r1", w:"s", m:"d30", d:"G5-6 6-2", q:12, tot:30, ok:10, ng:2, h:"1101110111", li:NOW - 60000, at:NOW};
  ok(T(R, "PUT", "/hy/now/" + UA, now1, A), "now: 내 칸 쓰기 = 허락");
  ok(T(R, "PUT", "/hy/now/" + UA, Object.assign({}, now1, {x:{w:"library", a:"도서관 → 서점", k:2}}), A), "now: 막힘 x 칸 = 허락");
  ok(T(R, "PUT", "/hy/now/" + UA, {n:"콩콩", w:"m", d:"⛲ 광장", p:[12.5, -4], f:"토토,마루", at:NOW}, A), "now: My Town 자리 p · 같이 f = 허락");
  ok(!T(R, "PUT", "/hy/now/" + UA, now1, B), "now: 남의 칸 = 거부");
  ok(!T(R, "PUT", "/hy/now/" + UA, now1, null), "now: 로그인 없음 = 거부");
  ok(!T(R, "PUT", "/hy/now/" + UA, Object.assign({}, now1, {real:"이름"}), A), "now: 모르는 칸 = 거부");
  ok(!T(R, "PUT", "/hy/now/" + UA, Object.assign({}, now1, {w:"bank"}), A), "now: 곳 w 목록 밖 = 거부");
  W(R, "PUT", "/hy/now/" + UA, now1, A); ok(T(R, "DELETE", "/hy/now/" + UA, null, A), "now: 나가면 지우기 = 허락");
  ok(!T(R, "PUT", "/hy/msg/" + UA + "/m1", {e:"clap", g:5, at:NOW}, A), "msg: 아이가 💎 말 만들기 = 거부");
  W(R, "PUT", "/hy/msg/" + UA + "/m1", {e:"clap", g:5, at:NOW}, {admin:true});
  ok(!T(R, "DELETE", "/hy/msg/" + UA + "/m1", null, B) && T(R, "DELETE", "/hy/msg/" + UA + "/m1", null, A), "msg: 받은 아이만 지움");
  ok(T(R, "PUT", "/hy/rv/r753", NOW, null) && !T(R, "PUT", "/hy/rv/r752", NOW, null), "rv: 규칙 버전 표 r753 만");
  ok(T(R, "PUT", "/hy/day/bpD20261210/TOTO7", {n:"토토", s:1840, at:NOW}, null), "블록 팡 오늘 판 순위 = 허락");
  ok(!T(R, "PUT", "/hy/day/bpW202650/TOTO7", {n:"토토", s:"많이", at:NOW}, null), "블록 팡 점수 글자 = 거부");
  ok(!T(R, "PUT", "/hy/day/kt1W202650/toto", {n:"토토", s:10, at:NOW}, null), "카트 순위 이상한 코드 = 거부");
  ok(T(R, "PUT", "/hy/day/frW202650/TOTO7", {n:"토토", s:5}, null) && T(R, "PATCH", "/hy/day/2026-12-10/r1", {s:{".sv":{increment:1}}}, null), "예전 /hy/day(과일·하루) 그대로");
  ok(!T(R, "PUT", "/hy/day/vc20261210/x1", {c:"TOTO7", n:"선생님", m:"hi", at:NOW}, null), "예전 vc 검사 그대로(선생님 이름 막음)");
  const P1 = {n:"토토", at:NOW, i:{apple:3, carp:2}};
  ok(W(R, "PUT", "/hy/isle/pack/sw/by/TOTO7", P1, null).ok, "꾸러미 넣기 = 허락");
  ok(!T(R, "PUT", "/hy/isle/pack/sw/by/TOTO7", {n:"토토", at:NOW, i:{apple:2, carp:2}}, null), "꾸러미 줄이기 = 거부");
  ok(!T(R, "DELETE", "/hy/isle/pack/sw/by/TOTO7", null, null), "꾸러미 지우기 = 거부");
  ok(!T(R, "PUT", "/hy/isle/pack/zz/by/TOTO7", P1, null), "꾸러미 모르는 곳 = 거부");
  ok(W(R, "PUT", "/hy/isle/pack/sw/done", {at:NOW, by:"TOTO7"}, null).ok && !T(R, "PUT", "/hy/isle/pack/sw/done", {at:NOW, by:"MARU2"}, null), "다리 열림 done 한 번만");
  // 큰 방
  const K = (id)=>"/kchat/a/" + day + "/" + id;
  const r752 = T(R, "PUT", K("old75201"), msg(UA, "안녕"), A);
  ok(nm === "초안 A" ? r752 : !r752, "큰 방: v752 처럼 last 없이 쓰기 = " + (nm === "초안 A" ? "허락(단계 A)" : "거부(단계 B)"));
  const P = {}; P["a/" + day + "/new75301"] = msg(UA, "같이 놀자"); P["last/" + UA] = {".sv":"timestamp"};
  ok(W(R, "PATCH", "/kchat", P, A).ok, "큰 방: 글 + last 한 번에 = 허락");
  NOW += 3500; ok(!T(R, "PUT", K("old75202"), Object.assign(msg(UA, "또"), {at:NOW}), A), "큰 방: last 를 한 번 쓴 아이는 last 없이 = 거부");
  const P2 = {}; P2["a/" + day + "/new75302"] = msg(UA, "또"); P2["last/" + UA] = {".sv":"timestamp"};
  ok(W(R, "PATCH", "/kchat", P2, A).ok, "큰 방: 3.5초 뒤 글 + last = 허락"); P2["a/" + day + "/new75303"] = P2["a/" + day + "/new75302"]; delete P2["a/" + day + "/new75302"]; NOW += 1500;
  ok(!T(R, "PATCH", "/kchat", P2, A), "큰 방: 3초 안에 또 = 거부"); NOW += 2000;
  ok(T(R, "PATCH", "/kchat", P2, A), "큰 방: 3초 뒤 = 허락");
  db.kchat.mute = {[UA]:NOW + 600000};
  ok(!T(R, "PATCH", "/kchat", P2, A), "큰 방: 🔇 쉬기 중 = 거부");
  db.kchat.mute = {[UA]:NOW - 1};
  ok(T(R, "PATCH", "/kchat", P2, A), "큰 방: 쉬기 끝 = 허락");
  ok(R.read("/kchat/mute/" + UA, A, db, NOW) && !R.read("/kchat/mute/" + UA, B, db, NOW), "쉬기: 내 것만 읽음");
  const Pb = {}; Pb["a/" + day + "/badword1"] = msg(UA, "fuck you"); Pb["last/" + UA] = {".sv":"timestamp"};
  ok(nm === "단계 B" ? !T(R, "PATCH", "/kchat", Pb, A) : T(R, "PATCH", "/kchat", Pb, A), "큰 방 거르기 정규식 = " + (nm === "단계 B" ? "단계 B 에서 거부" : "단계 A 는 화면 거르기만"));
  // 둘이 방
  const pair = UA + "~" + UB, D = {}; D["d/" + pair + "/dm000001"] = msg(UA, "안녕"); D["last/" + UA] = {".sv":"timestamp"}; NOW += 4000;
  ok(!T(R, "PATCH", "/kchat", D, A), "둘이 방: 둘 다 「좋아요」 전 = 거부");
  W(R, "PUT", "/kchat/dk/" + pair + "/" + UA, true, A); ok(!T(R, "PATCH", "/kchat", D, A), "둘이 방: 한 명만 좋아요 = 거부");
  ok(!T(R, "PUT", "/kchat/dk/" + pair + "/" + UB, true, A), "둘이 방: 친구 칸을 내가 = 거부");
  W(R, "PUT", "/kchat/dk/" + pair + "/" + UB, true, B); ok(W(R, "PATCH", "/kchat", D, A).ok, "둘이 방: 둘 다 좋아요 = 허락");
  ok(R.read("/kchat/d/" + pair, B, db, NOW) && !R.read("/kchat/d/" + pair, C, db, NOW), "둘이 방: 둘만 읽음");
  ok(!T(R, "PUT", "/kchat/d/" + UB + "~" + UC + "/dm000002", msg(UA, "끼어들기"), A), "둘이 방: 남의 방 쓰기 = 거부");
  // 편지
  const L = (m, id)=>{ const o = {}; o["m/" + UB + "/" + id] = Object.assign(msg(UA, m), {c:"TOTO7", st:3}); o["last/" + UA] = {".sv":"timestamp"}; return o; };
  NOW += 4000; ok(W(R, "PATCH", "/kchat", L("콩콩아 오늘 낚시 같이 하자 🐟", "ml000001"), A).ok, "편지: 보내기 = 허락");
  NOW += 4000; ok(!T(R, "PATCH", "/kchat", L("내 번호 010 1234 5678", "ml000002"), A), "편지: 전화번호 = 거부");
  ok(!T(R, "PATCH", "/kchat", L("x".repeat(101), "ml000003"), A), "편지: 101자 = 거부");
  ok(!T(R, "PUT", "/kchat/m/" + UB + "/ml000004", Object.assign(msg(UA, "last 없이"), {c:"TOTO7"}), A), "편지: last 없이 = 거부(새 칸이라 처음부터 3초)");
  ok(R.read("/kchat/m/" + UB, B, db, NOW) && !R.read("/kchat/m/" + UB, A, db, NOW), "편지: 받은 아이만 읽음");
  ok(T(R, "DELETE", "/kchat/m/" + UB + "/ml000001", null, B) && !T(R, "DELETE", "/kchat/m/" + UB + "/ml000001", null, A), "편지: 받은 아이만 지움");
  ok(W(R, "PUT", "/kchat/cu/TOTO7", UA, A).ok && !T(R, "PUT", "/kchat/cu/TOTO7", UB, B), "집 코드 주인: 처음 쓴 아이만");
  ok(R.read("/kchat/cfg", A, db, NOW) && !R.read("/kchat/cfg", null, db, NOW) && !T(R, "PUT", "/kchat/cfg", {cl:0}, A), "cfg: 로그인 읽기 · 아이 쓰기 거부");
}
console.log((bad ? "FAIL " : "ALL OK ") + (n - bad) + "/" + n); process.exit(bad ? 1 : 0);
