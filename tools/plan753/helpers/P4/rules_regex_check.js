// P4 계획: 규칙 거르기(.matches) 초안이 기기 거르기(chat.js clean)보다 넓지 않은지 — 기기가 통과시킨 글을 규칙이 막으면 「보낼 수 없어요」가 남
// node rules_regex_check.js /home/user/HY-ENG/chat.js
const fs = require("fs");
const src = fs.readFileSync(process.argv[2] || "/home/user/HY-ENG/chat.js", "utf8");
const BAD = eval(src.match(/const BAD=(\[[^\]]*\]);/)[1]);
const MAX = 60;
const cleanSrc = src.match(/function clean\(s\)\{[\s\S]*?return \{m, bad\}; \}/)[0];
const clean = eval("(" + cleanSrc.replace("function clean(s)", "function(s)") + ")");
// ── 규칙 초안 (firebase-rules.json 에 넣을 모양 · RTDB 정규식은 JS 와 거의 같음 — \b · 뒤보기 안 씀) ──
const esc = w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const R_BAD = "(" + BAD.map(esc).join("|") + ")";
const R_NUM = "[0-9]([ .\\-]*[0-9]){3}";
const R_URL = "(https?:|www\\.|\\S\\.(com|net|kr|co|me|io|gg|app)\\W|\\S@\\S)|\\S\\.(com|net|kr|co|me|io|gg|app)$";   // (v754 P8) 진짜 Firebase 는 [^…] · 가운데 $ 를 못 읽음(게시 거부) → \\S · \\W · 끝 $ 만
const RULE = new RegExp(R_BAD + "|" + R_NUM + "|" + R_URL, "i");
const ruleOk = m => m.length > 0 && m.length <= MAX && !RULE.test(m);
// ── 글 모음 ──
const KO = "가나다라마바사아자차카타파하친구낚시마이타운놀자좋아안녕오늘내일학교집게임같이하자어디야뭐해응아니고마워미안진짜대박웃겨배고파".split("");
const EN = "hi hello play fish good job thank you see let's go park pizza cat dog i like it is cool fun com net me io app co coin come".split(" ");
const PIECES = ["ㅋㅋ", "ㅎㅎ", "😂", "👍", "🎣", "!", "?", "~", "...", "1", "12", "123", "3시", "5분", "2판", "10등", "a.b", "x@", "www", "http", ".com", "kr", "@", "1-2", "1 2 3", "4.5"];
const BADV = BAD.concat(["씨 발", "시1발", "f u c k", "Shit", "STUPID", "ㅅ ㅂ", "010-1234-5678", "0 1 0 1 2 3 4", "abc.com", "www.x", "http://a", "me@x", "카톡 아이디 abc12", "insta:qwe_1"]);
let seed = 7; const rnd = n => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % n; };
const pick = a => a[rnd(a.length)];
const corpus = [];
for (let i = 0; i < 20000; i++){ const n = 1 + rnd(8); let s = ""; for (let j = 0; j < n; j++){ const t = rnd(10); s += (t < 4 ? pick(KO) + pick(KO) : t < 7 ? pick(EN) : t < 9 ? pick(PIECES) : pick(BADV)) + (rnd(3) ? " " : ""); } corpus.push(s); }
let falseReject = [], leak = [], badIn = 0;
corpus.forEach(raw => { const {m, bad} = clean(raw); if (!m.replace(/[\s*]/g, "")) return; if (!ruleOk(m)) falseReject.push([raw, m]); });
// 규칙만으로 막아야 하는 것 (고친 기기 · 옛 기기가 거르기 없이 보낸 글)
BADV.forEach(w => { const raw = "야 " + w + " 하자"; badIn++; if (ruleOk(raw)) leak.push(raw); });
console.log("글", corpus.length, "· 기기 거른 글을 규칙이 막음(나쁨):", falseReject.length, falseReject.slice(0, 5));
console.log("거르기 없이 보낸 나쁜 글", badIn, "· 규칙이 못 막음:", leak.length, leak.slice(0, 20));
console.log("규칙 식 길이", RULE.source.length);
fs.writeFileSync(__dirname + "/rules_regex_draft.txt", RULE.source + "\n");
process.exit(falseReject.length ? 1 : 0);
