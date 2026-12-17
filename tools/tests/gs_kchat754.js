// (v754 P4-A) 💬 /kchat 새 칸 규칙 표 — 진짜 server/firebase-rules.json(단계 A) + 단계 B 두 칸(helpers/P4/kchat_phaseB_754.json)을 fbrules.js 로 따짐 (노드만 · 1초 안)
// node tools/tests/gs_kchat754.js
//  ① 규칙 거르기 정규식 = chat.js clean() 을 거친 글 2만 개에서 거짓 막힘 0 (둘이 방 · 편지 · 단계 B 큰 방)
//  ② 거르기 없이 보낸 나쁜 글(욕 · 전화번호 · 링크 · 메일)은 규칙이 막음
//  ③ 새 길 표: 남의 둘이 방 401 · 남의 편지함 401 · 쉬는 중 401 · 3초 안 401 · dk 한쪽만 401 · 선생님(t_) 칸
//  ④ 가짜 서버(fake_acct_srv.js)와 규칙 파일이 같은 식 (가짜 서버는 규칙 파일을 그대로 읽음) · 단계 B 파일 식 = 단계 A 둘이 방 식
"use strict";
const fs = require("fs"), path = require("path"), F = require("./fbrules.js");
const ROOT = path.join(__dirname, "..", ".."), RJ = JSON.parse(fs.readFileSync(F.RULES_FILE, "utf8")), R = F.load(RJ);
const PB = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "plan753", "helpers", "P4", "kchat_phaseB_754.json"), "utf8"));
const RB = (()=>{ const j = JSON.parse(JSON.stringify(RJ)); j.rules.kchat.a.$day.$id[".write"] = PB.a_write_B; j.rules.kchat.a.$day.$id.m = {".validate":PB.a_m_B}; return F.load(j); })();
let bad = 0, n = 0; const ok = (c, m)=>{ n++; console.log((c ? "OK  " : "BAD ") + m); if (!c) bad++; };
ok(!R.compileAll().length && !RB.compileAll().length, "단계 A · 단계 B 규칙 식 문법 OK");

// ── ① · ② 거르기 ──
console.log("── ① ② 거르기 ──");
const src = fs.readFileSync(path.join(ROOT, "chat.js"), "utf8");
const BAD = eval(src.match(/const BAD=(\[[^\]]*\]);/)[1]), BADW = BAD, MAX = 60;
const clean = eval("(" + src.match(/function clean\(s, max\)\{[\s\S]*?return \{m, bad\}; \}/)[0].replace("function clean(s, max)", "function(s, max)") + ")");
const kc = RJ.rules.kchat, dm = kc.d.$pair.$id.m[".validate"], mm = kc.m.$to.$id.m[".validate"];
const rx = s=>new RegExp(s.slice(s.indexOf("matches(/") + 9, s.lastIndexOf("/i)")), "i");
const RX = rx(dm);
ok(rx(mm).source === RX.source && rx(PB.a_m_B).source === RX.source, "둘이 방 · 편지 · 단계 B 큰 방 = 같은 거르기 식 (" + RX.source.length + "자)");
ok(!/\(\?<|\\b/.test(RX.source), "식에 뒤보기 · \\b 없음 (Firebase 정규식에서 안 됨)");
const KO = "가나다라마바사아자차카타파하친구낚시마이타운놀자좋아안녕오늘내일학교집게임같이하자어디야뭐해응아니고마워미안진짜대박웃겨배고파".split("");
const EN = "hi hello play fish good job thank you see let's go park pizza cat dog i like it is cool fun com net me io app co coin come".split(" ");
const PIECES = ["ㅋㅋ", "ㅎㅎ", "😂", "👍", "🎣", "!", "?", "~", "...", "1", "12", "123", "3시", "5분", "2판", "10등", "a.b", "x@", "www", "http", ".com", "kr", "@", "1-2", "1 2 3", "4.5"];
const BADV = BADW.concat(["씨 발", "시1발", "f u c k", "Shit", "STUPID", "ㅅ ㅂ", "010-1234-5678", "0 1 0 1 2 3 4", "abc.com", "www.x", "http://a", "me@x"]);
let seed = 7; const rnd = k=>{ seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % k; }, pick = a=>a[rnd(a.length)];
let fr = [], cnt = 0;
for (let i = 0; i < 20000; i++){ const k = 1 + rnd(8); let s = ""; for (let j = 0; j < k; j++){ const t = rnd(10); s += (t < 4 ? pick(KO) + pick(KO) : t < 7 ? pick(EN) : t < 9 ? pick(PIECES) : pick(BADV)) + (rnd(3) ? " " : ""); }
  const c = clean(s); if (!c.m.replace(/[\s*]/g, "")) continue; cnt++; if (RX.test(c.m)) fr.push([s, c.m]); }
ok(cnt > 15000 && !fr.length, "① clean() 거친 글 " + cnt + "개 · 규칙이 막은 것 " + fr.length + (fr.length ? " " + JSON.stringify(fr.slice(0, 3)) : ""));
const leak = ["씨발", "병신", "fuck", "010-1234-5678", "0101234", "www.x", "http://a", "abc.com", "me@x", "stupid"].filter(w=>!RX.test("야 " + w + " 하자"));
ok(!leak.length, "② 거르기 없이 보낸 나쁜 글 10가지 모두 막음" + (leak.length ? " 샘: " + leak.join(",") : ""));

// ── ③ 새 길 표 ──
console.log("── ③ 새 길 ──");
const UA = "k_aaaaaa111111", UB = "k_bbbbbb222222", UC = "k_cccccc333333", T0 = "t_0";
const A = {uid:UA, dk:"devA"}, B = {uid:UB, dk:"devB"}, C = {uid:UC, dk:"devC"}, X = {uid:UA, dk:"stolen"}, TA = {uid:T0, dk:"tdev1"}, ADM = {admin:true};
const PAIR = UA + "~" + UB;
let NOW = Date.UTC(2026, 11, 17, 3, 0, 0), db = {kdev:{[UA]:{devA:true}, [UB]:{devB:true}, [UC]:{devC:true}, [T0]:{tdev1:true}}};
const day = "20261217", mid = r=>NOW.toString(36) + "_" + r;
const T = (Rr, m, p, b, a)=>Rr.write(m, p, b, a, db, NOW).ok;
const W = (Rr, m, p, b, a)=>{ const r = Rr.write(m, p, b, a, db, NOW); if (r.ok) db = r.newRoot || {}; return r.ok; };
const RD = (p, a)=>R.read(p, a, db, NOW);
const msg = (u, m, x)=>Object.assign({u, n:"토토", m, at:NOW}, x || {});
const AP = (Rr, a, id, m)=>({["a/" + day + "/" + id]:msg(a.uid, m), ["last/" + a.uid]:{".sv":"timestamp"}});
// 큰 방 — 단계 A 느슨 · 단계 B 꼭
ok(T(R, "PUT", "/kchat/a/" + day + "/" + mid("aaaa01"), msg(UA, "안녕"), A), "A: last 없이 PUT (v752) = 허락");
ok(!T(RB, "PUT", "/kchat/a/" + day + "/" + mid("aaaa01"), msg(UA, "안녕"), A), "B: last 없이 PUT = 거부 (3초 꼭)");
ok(W(R, "PATCH", "/kchat", AP(R, A, mid("aaaa02"), "안녕"), A), "A: a + last 같이 = 허락");
NOW += 1000; ok(!T(R, "PATCH", "/kchat", AP(R, A, mid("aaaa03"), "또"), A) && !T(R, "PUT", "/kchat/a/" + day + "/" + mid("aaaa03"), msg(UA, "또"), A), "A: 3초 안 = 거부 (last 를 쓴 아이는 PUT 도)");
NOW += 3000; ok(W(R, "PATCH", "/kchat", AP(R, A, mid("aaaa04"), "또"), A), "A: 3초 뒤 = 허락");
ok(!T(R, "PUT", "/kchat/last/" + UA, null, A) && !T(R, "PUT", "/kchat/last/" + UB, {".sv":"timestamp"}, A) && !T(R, "PUT", "/kchat/last/" + UA, NOW - 9999, A), "last: 지우기 · 남의 칸 · 서버 시각 아닌 값 = 거부");
ok(T(RB, "PATCH", "/kchat", AP(RB, A, mid("aaaa05"), "씨발"), A) === false && T(R, "PATCH", "/kchat", (()=>{ NOW += 3000; return AP(R, A, mid("aaaa05"), "씨발"); })(), A) === true, "큰 방 나쁜 말: 단계 B 거부 · 단계 A 는 화면 거르기 그대로(v752 · b=1)");
// 쉬기
W(R, "PUT", "/kchat/mute/" + UC, NOW + 600000, ADM);
ok(!T(R, "PATCH", "/kchat", AP(R, C, mid("cccc01"), "안녕"), C) && !T(R, "PUT", "/kchat/a/" + day + "/" + mid("cccc01"), msg(UC, "안녕"), C), "쉬는 중 = 큰 방 거부 (PATCH · PUT)");
ok(!T(R, "PUT", "/kchat/mute/" + UC, 0, C) && RD("/kchat/mute/" + UC, C) && !RD("/kchat/mute/" + UC, A) && !RD("/kchat/mute", C), "쉬기 칸: 아이 쓰기 거부 · 자기 것만 읽음 · 통째 읽기 거부");
// 둘이 방
const DP = (a, id, m)=>({["d/" + PAIR + "/" + id]:{u:a.uid, n:"토토", m, at:NOW}, ["last/" + a.uid]:{".sv":"timestamp"}});
W(R, "PUT", "/kchat/dk/" + PAIR + "/" + UA, true, A); NOW += 4000;
ok(!T(R, "PATCH", "/kchat", DP(A, mid("dddd01"), "안녕"), A), "둘이 방: dk 한쪽만 = 거부");
ok(!T(R, "PUT", "/kchat/dk/" + PAIR + "/" + UB, true, A) && W(R, "PUT", "/kchat/dk/" + PAIR + "/" + UB, true, B), "dk: 남의 칸 거부 · 자기 칸 허락");
ok(W(R, "PATCH", "/kchat", DP(A, mid("dddd01"), "안녕"), A), "둘 다 dk = 허락");
NOW += 4000; ok(!T(R, "PUT", "/kchat/d/" + PAIR + "/" + mid("dddd02"), {u:UA, n:"토토", m:"last 없이", at:NOW}, A), "둘이 방 last 없이 = 거부 (새 칸 = 처음부터 3초)");
NOW += 4000; ok(!T(R, "PATCH", "/kchat", DP(A, mid("dddd03"), "내 번호 010 1234 5678"), A), "둘이 방 전화번호 = 거부");
ok(!RD("/kchat/d/" + PAIR, C) && RD("/kchat/d/" + PAIR, B) && !RD("/kchat/d", A), "남(C)의 둘이 방 읽기 거부 · 짝 읽기 허락 · 통째 거부");
ok(!T(R, "PATCH", "/kchat", {["d/" + PAIR + "/" + mid("dddd04")]:{u:UC, n:"콩콩", m:"끼어들기", at:NOW}, ["last/" + UC]:{".sv":"timestamp"}}, C), "남(C)이 둘이 방 쓰기 = 거부");
ok(!T(R, "PUT", "/kchat/d/" + UB + "~" + UA + "/" + mid("dddd05"), {u:UA, n:"토토", m:"x", at:NOW}, A), "pair 순서/모양 틀려도 dk 가 없으니 거부");
ok(T(R, "PUT", "/kchat/dl/" + UB + "/" + PAIR, {at:NOW, n:"토토"}, A) && !T(R, "PUT", "/kchat/dl/" + UC + "/" + PAIR, {at:NOW, n:"토토"}, A) && RD("/kchat/dl/" + UB, B) && !RD("/kchat/dl/" + UB, A), "dl 알림: 짝에게만 · 받는 아이만 읽음");
// 편지
const MP = (a, to, id, m)=>({["m/" + to + "/" + id]:{u:a.uid, n:"토토", m, at:NOW, c:"TOTO7", st:3}, ["last/" + a.uid]:{".sv":"timestamp"}});
NOW += 4000; const ML1 = mid("mmmm01"); ok(W(R, "PATCH", "/kchat", MP(A, UB, ML1, "고마워"), A), "편지 보내기 = 허락");
ok(!RD("/kchat/m/" + UB, A) && RD("/kchat/m/" + UB, B) && !RD("/kchat/m/" + UB, C), "남의 편지함 읽기 = 거부");
NOW += 4000; ok(!T(R, "PATCH", "/kchat", MP(A, UA, mid("mmmm02"), "나에게"), A), "나에게 편지 = 거부");
ok(!T(R, "PATCH", "/kchat", MP(C, UB, mid("mmmm03"), "쉬는 중"), C), "쉬는 중 편지 = 거부");
ok(!T(R, "DELETE", "/kchat/m/" + UB + "/" + ML1, null, B) && !T(R, "DELETE", "/kchat/m/" + UB + "/" + ML1, null, A), "편지: 받은 아이도 보낸 아이도 못 지움 (🙈 숨기기는 기기에서만 · 12-17 기본값 — 시트 기록이 남게)");
ok(!T(R, "PUT", "/kchat/mr/" + UB + "/" + mid("mmmm04"), {u:UB, m:"남의 uid"}, A) && T(R, "PUT", "/kchat/mr/" + UB + "/" + mid("mmmm04"), {u:UA, m:"원래 글"}, A) && !RD("/kchat/mr/" + UB, B), "mr: 내 uid 만 · 아이는 못 읽음");
// 집 코드 · cfg · rok
ok(W(R, "PUT", "/kchat/cu/TOTO7", UA, A) && !T(R, "PUT", "/kchat/cu/TOTO7", UB, B) && !T(R, "PUT", "/kchat/cu/toto7", UA, A) && RD("/kchat/cu", C), "cu: 처음 쓴 아이만 · 모양 · 로그인 읽기");
ok(RD("/kchat/cfg", A) && !RD("/kchat/cfg", null) && !RD("/kchat/cfg", X) && !T(R, "PUT", "/kchat/cfg", {cl:0}, A), "cfg: 로그인 기기 읽기 · 쓰기 거부");
ok(!T(R, "PUT", "/kchat/rok/" + day + "/x123456", {at:NOW, how:"ok"}, A) && !RD("/kchat/rok/" + day, A), "rok: 아이 읽기·쓰기 거부 (서버만)");
// 선생님 t_
console.log("── ③ 선생님(t_) ──");
ok(T(R, "PUT", "/kchat/a/" + day + "/" + mid("tttt01"), {u:T0, n:"Ann", m:"Good morning!", at:NOW}, TA) && T(RB, "PUT", "/kchat/a/" + day + "/" + mid("tttt01"), {u:T0, n:"Ann", m:"Good morning!", at:NOW}, TA), "t_0: 큰 방 last 없이 = 허락 (단계 A · B 둘 다 · 3초 안 걸림)");
W(R, "PUT", "/kchat/mute/" + T0, NOW + 600000, ADM); ok(T(R, "PUT", "/kchat/a/" + day + "/" + mid("tttt02"), {u:T0, n:"Ann", m:"hi", at:NOW}, TA), "t_0: 쉬기 칸이 있어도 허락");
ok(!T(R, "PUT", "/kchat/a/" + day + "/" + mid("tttt03"), {u:T0, n:"선생님", m:"hi", at:NOW}, TA), "t_0: 이름 「선생님」은 그대로 거부 (배지로 표시)");
ok(!T(R, "PUT", "/kchat/a/" + day + "/" + mid("tttt04"), {u:T0, n:"Ann", m:"hi", at:NOW}, {uid:T0, dk:"nodev"}), "t_0: kdev 없는 기기(끈 기기) = 거부");
ok(!T(R, "PUT", "/kchat/on/" + T0, {n:"Ann", s:"home", at:NOW}, TA) && !T(R, "PUT", "/kchat/cu/ABCDE", T0, TA) && !T(R, "PATCH", "/kchat", {["m/" + UA + "/" + mid("tttt05")]:{u:T0, n:"Ann", m:"hi", at:NOW}, ["last/" + T0]:{".sv":"timestamp"}}, TA), "t_0: on · cu · 편지 = 거부 (이번 범위 밖)");
ok(RD("/kchat/tch", A) && RD("/kchat/tch", TA) && !RD("/kchat/tch", null) && !T(R, "PUT", "/kchat/tch/" + T0, {n:"Ann", on:1}, TA) && T(R, "PUT", "/kchat/tch/" + T0, {n:"Ann", on:1}, ADM), "tch: 로그인 기기 읽기 · 서버만 씀");
ok(!T(R, "PUT", "/kchat/a/" + day + "/" + mid("fake01"), {u:"t_3", n:"Ann", m:"가짜", at:NOW}, A) && !T(R, "PUT", "/kdev/t_3/devA", true, A), "아이는 t_ 글·기기를 못 만듦");
ok(T(R, "PUT", "/kchat/on/" + UA, {n:"토토", s:"home", at:NOW}, A), "아이 on 은 그대로 허락");

// ── ④ 가짜 서버 = 규칙 파일 ──
console.log("── ④ 가짜 서버 ──");
const fake = fs.readFileSync(path.join(__dirname, "fake_acct_srv.js"), "utf8");
ok(/F\.loadFile\(ENV\.FAKE_RULES_FILE \|\| F\.RULES_FILE\)/.test(fake) && /require\(path\.join\(__dirname, "fbrules\.js"\)\)/.test(fake), "가짜 서버는 server/firebase-rules.json 을 판정기로 그대로 읽음 (거르기 식이 따로 없음)");
ok(/\/log/.test(fake), "가짜 서버 GET /log (길별 응답 바이트)");
console.log(bad ? "BAD " + bad + " / " + n : "ALL OK " + n + "/" + n);
process.exit(bad ? 1 : 0);
