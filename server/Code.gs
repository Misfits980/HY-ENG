/* =====================================================================
   HY ENG 학원 랭킹 — 구글 Apps Script (Code.gs)
   - 게임(index.html)의 Online.URL 이 이 스크립트의 "웹 앱" 주소
   - POST : 판 기록 1줄을 scores 탭에 추가 · type:"buy" 면 상점 구매 1줄을 "구매" 탭에 추가
   - GET  : 난이도별 랭킹 (이번 주 / 전체) — 닉네임마다 최고 점수 1줄 · diff=dex 면 단어 수집 랭킹 (v221) · act=1 이면 그 아이에게 온 원격 조치 (v222)
   - POST type:"ack" : 원격 조치를 처리했다는 표시를 '조치' 탭 '처리' 칸에 (v222)
   - POST type:"name" : 이름을 정하거나 바꾼 기록을 '이름' 탭에 (v225)
   - (v225) scores 탭 맨 끝에 '틀린 단어' 칸 — 그 판(달리기·공부)에서 틀린 단어
   - (v264 · 서버 v2) GET notice=1 : '공지' 탭에서 지금 보이는 공지 (아이 게임이 켜질 때 받아서 창으로 보여 줌)
     POST type:"check"/"notice"/"noticeOff"/"actAdd" : 게임 관리 화면에서 공지 올리기·내리기·원격 조치 보내기
       → 선생님 열쇠(tk)가 스크립트 속성 ADMIN_KEY 와 같아야 한다 (열쇠는 관리 화면 📢 공지 → 설정 방법에서 복사)
       ⚙ 프로젝트 설정 → 스크립트 속성 → 속성 추가: ADMIN_KEY = (열쇠). 코드에는 열쇠를 적지 않는다 (저장소가 공개라서)
   - (v404 · 서버 v4) 🏷 태그 — 아이마다 4자리 번호(이름을 바꿔도 그대로). '태그' 탭 = 태그 · 기기 · 처음 이름 · 지금 이름 …
     #0000 = 선생님(나, 관리 화면에서 「이 기기 = #0000」) · #0001~#0005 = 공용 패드 전용 · 아이들은 #0006 부터 차례로 (이름을 처음 정할 때)
     POST type:"tag" (기기·이름 → 태그) · 선생님 type:"tagMe"/"tagSet"(태그를 새 기기로 옮기기)/"tags"(목록)
     scores·구매·이름 탭 맨 끝에 '태그' 칸 · 랭킹은 태그로 묶음(같은 이름이 둘이어도 안 섞임, 이름을 바꿔도 한 줄)
   - (v563 · 서버 v8) 🏝 My Town — scores 탭 맨 끝에 코인·미끼·은행 코인·은행 보석·강화 칸 · 플레이(초)는 한 줄 3600(1시간)까지
     '마을 현황' 탭 = 아이 한 줄(태그, 없으면 👤 뗀 이름) — 판 기록이 올 때마다 마을 돈을 고쳐 씀 ((v751) 💎 칸은 뺌 — 💎 는 「아이 현황」) · 관리 화면 「📋 우리 반」에도 (report.town)
   - (v667 · 서버 v23) 🔥 오늘의 대결 — GET board=1 답에 today(오늘 올린 점수 순위 · 오늘의 상) · me.today · fresh=1 이면 새로 셈
     📊 선생님 랭킹 통계 — POST type:"report" 답의 rk (이번 주 · 지난주 · 이번 달 · 지난달: 하루 1등 · 주 1등 · 한 날 · 푼 문제)
   - (v698 · 서버 v25) 🤝 짝 퀘스트 — 월요일마다 지난 2주 오늘의 30 을 한 아이들을 둘씩 짝(홀수면 마지막은 셋) · 이번 주 둘이 끝낸 Stage 합(마을 칸 · 하루에 같은 칸은 1) · 정해진 응원 말 3개(「짝 응원」 탭)
   - (v690 · 서버 v24) 🏡 My Town 잠금(오늘의 30 Stage 3개)을 기기끼리 합쳐 셈 — scores 맨 끝 「마을 칸」 · GET board=1 답 me.tw(수) · me.twk(이름들) · me.twd(날)
   붙여 넣은 뒤 반드시: 배포 → 배포 관리 → ✏️수정 → 버전 "새 버전" → 배포
   (새 배포를 만들면 주소가 바뀌어 게임이 못 찾는다)
===================================================================== */
const KEY        = "HYENG";                                        // 게임의 Online.KEY 와 같아야 함
const SHEET_ID   = "1lsio09VZ7pkFgimSa7Jv4s3TlOtVRuSxTTqOlCD5bzA";
const SHEET_NAME = "scores";
const TZ         = "Asia/Seoul";

/* 시트 열 순서 (A~Z) — 헤더 1행과 같아야 한다. 새 칸은 맨 뒤에만 추가할 것 */
const COLS = [
  ["date","날짜"], ["nick","닉네임"], ["score","점수"], ["diff","난이도"], ["rule","방식"],
  ["stage","단계"], ["acc","정답률"], ["char","캐릭터"], ["dev","기기"],
  ["title","칭호"], ["combo","최대콤보"], ["right","정답수"], ["wrong","오답수"],
  ["boss","문지기처치"], ["clear","완주"], ["end","끝난이유"], ["cause","넘어진이유"],
  ["zone","지대"], ["set","단어장"], ["secs","플레이(초)"], ["dex","도감"], ["gems","보석"],
  ["outfit","옷"], ["fx","달리기효과"], ["hit","정답효과"], ["ver","버전"],
  ["owned","가진 물건"], ["earned","모은 보석"], ["miss","틀린 단어"],
  ["short","짧은 판"],                                              // (v267) 이 줄 전에 초원에서 끝나 기록하지 않은 판 수
  ["tag","태그"],                                                   // (v404) 아이 태그 4자리 (이름을 바꿔도 그대로)
  ["own","주인 패드"],                                              // (v417) 🧸 공용 패드에서 주인(유치부 아이)이 한 판 = 1 → 그 패드 단어 수를 주인 것으로 셈
  ["coin","코인"], ["bait","미끼"], ["bank","은행 코인"], ["gbank","은행 보석"], ["tup","강화"],   // (v563 · 서버 v8) 🏝 My Town (옛 게임은 빈 칸)
  ["cn","단어 카드"], ["cf","끝까지 본 카드"], ["cs","카드 평균(초)"],   // (v600 · 서버 v9) 오늘의 30 — 단어·뜻·문장 카드를 몇 장 봤고, 소리(단어 두 번 + 문장)가 끝날 때까지 본 카드가 몇 장인지
  ["rep","다시 푼 판"],                                             // (v600 · 서버 v9) 같은 날 이미 끝까지 푼 같은 Stage 를 또 풀면 1 (서버가 셈)
  ["rid","기록 번호"],                                               // (v611 · 서버 v13) 판마다 게임이 붙이는 번호 — 같은 번호가 또 오면(인터넷이 끊겨 다시 보낸 것) 안 적음
];
COLS.push(["rvo","며칠 뒤 맞힘"], ["rvn","며칠 뒤 푼 수"], ["rvw","며칠 뒤 틀린 단어"], ["sp","말한 단어"]);   // (v650 · 서버 v19) 오늘의 30 — 복습 날이 된 단어를 그날 처음 푼 결과 · 🎤 따라 말한 단어 수
COLS.push(["tw","마을 칸"]);   // (v690 · 서버 v24) 🏡 My Town 잠금 — 그 판이 센 「오늘의 30 Stage」 이름(Stage·단계 · 복습 = rv). 학원 패드·집 폰을 합쳐 오늘 서로 다른 칸 수를 셈 (옛 게임 = 빈 칸)
const NUM = {rvo:1, rvn:1, sp:1, score:1, stage:1, acc:1, combo:1, right:1, wrong:1, clear:1, secs:1, dex:1, gems:1, earned:1, short:1, coin:1, bait:1, bank:1, gbank:1, cn:1, cf:1, rep:1};
const NEW9 = {cn:1, cf:1, cs:1, rep:1, rvo:1, rvn:1, sp:1};                                // (v600) 옛 게임 줄은 빈 칸
const NUM_MAX = {score:10000000, secs:3600};                         // (v563) 플레이(초) 한 줄 1시간까지 — 탭을 뒤로 보내 둔 시간이 846분으로 쌓이던 것
/* (v563) 🏝 마을 현황 탭 — 아이 한 줄 (태그 → 없으면 👤 뗀 이름) · 판 기록이 올 때마다 고쳐 씀 */
const TOWN_SHEET = "마을 현황";
/* (v751 · 서버 v33) 사용자(12-07) 「마이타운 다이아랑 워드게이트 다이아를 통합으로 · 시트에선 다이아가 두 개로 보여 · 마을 코인은 나두고」
   💎 는 게임 지갑 하나(마을도 같은 지갑 · v559) → 💎 는 「아이 현황」 탭에서만 · 이 탭은 마을 것(🪙 코인 · 🪱 미끼 · 🏦 은행 코인 · 강화)만
   (예전 머리 줄이면 처음 한 번 새 칸으로 다시 씀 · 이름이 같은 아이의 태그 없는 옛 줄은 태그 있는 줄이 있으면 뺌) · 🏦 보석 적금(은행 보석)은 마을 은행에서 없앰 */
const TOWN_COLS = [["nick","아이"], ["tag","태그"], ["at","마지막"], ["coin","코인"], ["bait","미끼"], ["bank","은행 코인"], ["tup","강화"], ["ver","버전"]];
const TOWN_KEEP = {coin:1, bait:1, bank:1, gbank:1, tup:1};          // 옛 게임 줄(이 칸이 없음)은 전에 적힌 값을 그대로 둠
/* 구매 탭 열 순서 */
const BUY_SHEET = "구매";
const BUY_COLS = [["date","날짜"], ["nick","닉네임"], ["kind","종류"], ["name","물건"], ["item","코드"],
                  ["price","가격"], ["gems","남은 보석"], ["dev","기기"], ["ver","버전"], ["tag","태그"], ["rid","번호"]];   // (v35) 번호 = 같은 구매를 두 번 안 적기
const C = {}; COLS.forEach((c,i)=>C[c[0]]=i);                     // 이름 → 열 번호(0부터)

/* (v222) 원격 조치 탭 — 선생님이 한 줄 적으면, 그 아이 게임이 켜질 때 처리하고 "처리" 칸에 기기·시각을 남긴다
   대상 = 닉네임(게임에 적은 이름) 또는 기기(관리자 화면·기록의 '기기' 칸)  ·  모두 = 모든 아이
   조치 = 보석 (값: +50 / -30) · 선물 (값: 물건 코드) · 회수 (값: 물건 코드) · 환불회수 (값: 물건 코드, 낸 보석을 돌려줌) · 캐릭터 (값: hero 등 캐릭터 코드)
   한 기기에서는 한 줄을 한 번만 처리한다 (같은 조치를 또 하려면 새 줄) */
const ACT_SHEET = "조치";
const ACT_COLS = [["date","날짜 (비우면 자동)"], ["who","대상 (닉네임·#태그·기기·모두)"], ["kind","조치"], ["value","값"], ["memo","아이에게 보일 말"], ["done","처리 (자동)"]];
const ACT_KINDS = ["보석","선물","회수","환불회수","캐릭터","이름","이름권","코인"];   // (v225) 이름 = 값으로 바로 바꿈 · 이름권 = 무료 변경권 (값 = 장 수) · (v34 · v753 P1-C) 코인 = My Town 🪙 (게임이 하루 200 까지 받음)
/* (v225) 이름 탭 — 이름을 처음 정하거나 바꿀 때마다 한 줄 (같은 기기 = 같은 아이) */
const NAME_SHEET = "이름";
const NAME_COLS = [["date","날짜"], ["dev","기기"], ["old","전 이름"], ["nick","새 이름"], ["how","방법"], ["ver","버전"], ["tag","태그"]];
/* (v404) 🏷 태그 탭 — 한 줄 = 태그 하나. 태그 칸은 글자(@)라 0006 의 0 이 안 없어짐. 0000~0005 는 처음에 미리 만들어 둠 */
const TAG_SHEET = "태그";
const TAG_COLS = [["tag","태그"], ["dev","기기"], ["first","처음 이름"], ["nick","지금 이름"], ["since","받은 날"], ["at","마지막으로 본 날"], ["memo","메모"], ["rlv","랭킹 단계"]];   // (v631) 랭킹 단계 = 선생님이 정함 (관리 화면 · 이 칸)
const TAG_ME = "0000", TAG_PADS = ["0001","0002","0003","0004","0005"], TAG_FIRST_KID = 6;
/* (v264) 공지 탭 — 선생님이 직접 적어도 되고, 게임 관리 화면에서 올려도 된다 */
const NOTICE_SHEET = "공지";
const NOTICE_COLS = [["date","날짜 (비우면 자동)"], ["text","내용"], ["show","보이기 (끄기 = 숨김)"], ["until","끝나는 날 (비우면 계속)"], ["by","쓴 기기"], ["id","번호 (자동)"]];
const SERVER_V = 36;  // (v789) 36 = 선생님 조치 대상 「실명 (게임 이름)」 · 「#0014 이름」도 받음(예전엔 글자 그대로만 → 보석이 안 갔음) · 아직 못 받은 선물 목록(report acts) · 계정 첫 로그인 때 다른 계정이 쓰는 아이 번호는 안 줌 · 반 옮길 때도 같은 이름 막음 · 「마지막 로그인」 = 진짜 들어온 때만 · 승인 못 받고 지난 요청 때(pub ask)
//  // (v754 P2) 35 = 구매 줄 번호(rid · 「구매」 탭 맨 끝 「번호」 칸) — 답이 끊겨 다시 보낸 구매를 두 번 안 적음 · (v754) 34 = P1 관리 기록 칸(rk.wk · gramT · 코인 조치 · acctAcon/acctOn PATCH) · P4 💬 채팅 새 칸(chatCfg · chatMute · chatRep · chatRepOk · 둘이 방·편지 chatGet/chatDel/chatArc · 🧑‍🏫 선생님 기기 chatTok · chatGrant · chatRedeem · chatRenew · chatRevoke · chatTchList) · P7
// (v751) 33 = 🔐 아는 기기도 기기 비밀(ds)을 봄 · 태그(예전 기기) 믿기는 「승인 없이 N일」 동안만 — 1차 점검 audit_c_known_dev_no_secret
// (v749) 32 = 🏫 학원 패드 얼굴 로그인(선생님이 패드 등록 acctPadReg · 반→얼굴 목록 acctPadKids · 등록 패드는 처음 기기 승인 없이 · 다 했어요 acctOut) · 얼굴 칸(f) acctFace
// (v748) 31  // (v748) 31 = 💬 학원 친구들 채팅(선생님 보기 chatGet · 지우기 chatDel · 시트 「채팅 YYYY-MM」 1시간마다 chatArc · 7일 뒤 Firebase 에서 지움) · 비밀번호 영어+숫자 6~12 · 아이 스스로 바꾸기 acctMyPw (유치부 빼고)
//  // (v745) 30 = 선생님이 승인한 기기는 앱을 닫았다 다시 로그인해도 바로 들어감(C12) · 출입증을 새로 받으면 그 기기 「쓴 때」(7번째 기기 때 가장 오래 안 쓴 기기 빼기 · C15) · (v744) 29 = 📦 맡긴 기록 보기·되살리기(acctPark·acctParkUse·acctParkDel) · 선생님 조치를 같은 아이(태그) 다른 기기에 다시 안 줌 · (v742) 28c = 아이디 3~12글자 · (v723) 27 = 🔐 아이 계정(시트 「계정」 탭 · 아이디 + 비밀번호 6자리 HMAC · 새 기기 승인 · 출입증 /kacct) · (v722) 26 = 🔐 선생님 기기 연결(6자리 코드 → 기기마다 무작위 열쇠 · 옛 열쇠 끄기) · 틀린 열쇠 10분에 12번 넘으면 잠깐 막기 ·  // (v698) 25 = 🤝 짝 퀘스트(board 답 me.pq · POST type "cheer" · 「짝 응원」 탭) · (v690) 24 = 🏡 My Town 「Stage 3개」를 기기끼리 합쳐 셈(scores 끝 「마을 칸」 · board 답 me.tw) · (v667) 23 = 🔥 오늘의 대결(board.today: 오늘 올린 점수 순위 · 오늘의 상 · me.today) · 선생님 📊 랭킹 통계(report.rk: 이번 주·지난주·이번 달·지난달 — 하루 1등 · 주 1등 · 한 날 · 푼 문제) · board fresh=1 · (v657) 22 = 🧸 주인 패드(유치부) 아이는 자동 랭킹 단계 = 유치원 (유치원 책도 랭킹에 셈) · (v654) 21 = 🎮 「모드 사용」 탭 (아이·날마다 한 줄: 모드마다 몇 분 · 🏝 마이타운도 같은 줄) · report.use · (v653) 20 = 📒 문법별 정답률 (report.learn.gram · 아이별 약한 문법) · (v650) 19 = 🧠 며칠 뒤에도 기억하나 (scores 끝에 며칠 뒤 맞힘·푼 수·틀린 단어·말한 단어 칸 · 선생님 report.learn) · (v638) 18 = 🏅 나의 리그 「기준」(같은 단계 가운데값 60%) — 낮은 점수로 칭호 못 땀 · (v636) 17 = ⚔️ 스테이지 도전장(「도전장」 탭) · (v635) 16 = 🏅 나의 리그(지난주 나 넘기: me.lg) · (v631) 15 = 🏆 아이마다 랭킹 단계 — 「태그」 탭 「랭킹 단계」 칸(자동·유치원·G1-2·G3-4·G5-6·중등·빼기) · 관리 화면에서도 · 정한 단계보다 쉬운 책은 랭킹에 안 셈(높은 건 셈) · 빼기 = 랭킹에 안 나옴 · (v618) 14 = 🏛 명예의 전당(「명예의 전당」 탭: 날마다 1위 · 주마다 1~3위) · 🔥 연속 1위 · 📅 개근 · 메달 · 📚 오늘의 30 「전체」 · 내 기록 · (v613) 13 = + 같은 Stage 는 한 주에 가장 잘한 판 하나만 · (v611) 13 = 같은 판 두 번 안 적기(기록 번호 rid) · 글자로 들어간 날짜도 읽기 · 「연습」 판은 공부 점수에 안 셈
//  // (v603) 12 = 📚 공부 점수 = 스테이지 점수 + 푼 문제 · (v602) 11 = 랭킹은 「내 단계」보다 쉬운 판 빼기 · board 에 나(me: 순위·어제보다·바로 위 친구) · (v601) 10 = 🔥 실시간 랭킹(board=1: 이번 주 공부 점수 · 이번 주 모은 단어 · 달리기 · 어제보다 ▲▼) · 📚 공부 랭킹(diff=study) · 단어 수집 「이번 주」 = 이번 주에 모은 수 · (v600) 9 = 오늘의 30 카드 칸(단어 카드·끝까지 본 카드·카드 평균 초) · 다시 푼 판 · 「마이타운 시간」 탭 (type "mt")
const MT_SHEET = "마이타운 시간";
const MT_COLS = [["day","날짜"], ["kid","아이"], ["tag","태그"], ["dev","기기"], ["min","마이타운(분)"], ["segs","들어온 번"], ["at","마지막"], ["ver","버전"], ["nick","게임 이름"]];
/* 이전 서버 버전: (v563) 8 = 🏝 My Town 칸(코인·미끼·은행·강화) · 「마을 현황」 탭 · 플레이(초) 1시간까지 · (v306) 3 = 관리 화면 「📋 우리 반」 (report) · (v404) 4 = 🏷 태그 · (v416) 5 = 랭킹 한 사람 한 줄(👤 묶기·공용 패드 단어 수 안 셈·선생님 빼기) · (v417) 6 = 「주인 패드」 칸 · (v419) 7 = 🔐 선생님 기기 등록(fbTeacher) */

function sheet_(){
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  if (sh.getMaxColumns() < COLS.length) sh.insertColumnsAfter(sh.getMaxColumns(), COLS.length - sh.getMaxColumns());   // (v600) 새 칸이 시트 폭보다 많으면 늘림
  if (sh.getRange(1, COLS.length).getValue() === "")                // 헤더가 비었으면 채운다 (새 칸이 생겨도)
    sh.getRange(1, 1, 1, COLS.length).setValues([COLS.map(c=>c[1])]);
  return sh;
}
function buySheet_(){
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(BUY_SHEET);
  if (!sh){ sh = ss.insertSheet(BUY_SHEET); sh.setFrozenRows(1); }
  if (sh.getRange(1, BUY_COLS.length).getValue() === "") sh.getRange(1, 1, 1, BUY_COLS.length).setValues([BUY_COLS.map(c=>c[1])]);   // (v404) 새 칸(태그)이 생겨도 머리 줄 채움
  return sh;
}
function json_(o){
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
/* 글자는 길이 제한 + 수식(=,+,-,@)으로 시작하지 않게 */
function txt_(v, n){
  let s = (v === undefined || v === null) ? "" : String(v).replace(/[\r\n\t]/g," ").trim().slice(0, n||40);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
function num_(v, max){
  const x = Math.round(Number(v));
  return isFinite(x) ? Math.max(0, Math.min(max||1e9, x)) : 0;
}

/* ---------------------------- 기록 저장 ---------------------------- */
function doPost(e){
  let d;
  try { d = JSON.parse(e.postData.contents); } catch(err){ return json_({ok:false, err:"bad json"}); }
  if (!d || d.key !== KEY) return json_({ok:false, err:"key"});
  if (d.type === "ack") return ackAct_(d);                          // (v222) 원격 조치 처리 확인
  if (d.type === "name") return nameLog_(d);                         // (v225) 이름 바꾼 기록
  if (d.type === "tag") return tagFor_(d);                           // (v404) 🏷 이 기기의 태그 (없으면 새로)
  if (d.type === "use") return useLog_(d);                           // (v654) 🎮 모드별 사용 시간 (아이·날마다 한 줄)
  if (d.type === "mt") return mtLog_(d);
  if (d.type === "cheer") return cheer_(d);                          // (v698) 🤝 짝 응원                             // (v600) 🏝 마이타운 시간 (아이·날마다 한 줄)
  if (["duelFriends","duelSend","duelBox","duelDone"].indexOf(d.type) >= 0) return duel_(d);   // (v636) ⚔️ 스테이지 도전장
  if (d.type === "pairUse") return pairUse_(d);                      // (v722) 🔐 새 선생님 기기 — 6자리 코드로 연결
  if (d.type === "chatRedeem" || d.type === "chatRenew") return chatPub_(d);   // (v754 P4-J) 🧑‍🏫 선생님 채팅 기기 — 6자리 코드 · 기기 비밀로 출입증 다시
  if (["acctLogin","acctWait","acctRenew","acctName","acctMyPw","acctPadKids","acctOut","acctFace"].indexOf(d.type) >= 0) return acct_(d);   // (v723) 🔐 아이 계정 로그인
  if (["check","notice","noticeOff","actAdd","report","tagMe","tagSet","tags","tagLv","pairSelf","pairMake","devList","devDel","legacyOff","acctList","acctOpen","acctOn","acctMake","acctEdit","acctPw","acctUnlock","acctDev","acctApprove","acctClose","acctPark","acctParkUse","acctParkDel","acctPadReg","acctPadList","acctPadDel","acctAcon","chatGet","chatDel","chatArc","chatSetup","chatCfg","chatMute","chatRep","chatRepOk","chatTok","chatGrant","chatRevoke","chatTchList","nowMsg"].indexOf(d.type) >= 0) return teacher_(d);   // (v264) 선생님 관리 화면
  if (d.type && d.type !== "buy") return json_({ok:false, err:"type"});   // 모르는 종류는 scores 에 쓰지 않는다
  const isBuy = d.type === "buy";
  /* (v367) 기기에 쌓였다가 늦게 온 기록은 실제로 판이 끝난 때(d.at)로 적는다 — 7일 안 · 미래는 안 됨. 그 밖에는 받은 때 */
  const now = new Date(), at = Number(d.at), when = (at > now.getTime() - 7*864e5 && at <= now.getTime() + 60000) ? new Date(at) : now;

  const row = isBuy ? BUY_COLS.map(([k])=>{
    if (k === "date") return when;
    if (k === "nick") return txt_(d.nick, 20) || "PLAYER";
    if (k === "tag") return tag_(d.tag) ? "#" + tag_(d.tag) : "";   // "#0006" — 글자로 남아 0 이 안 없어짐
    if (k === "price" || k === "gems") return num_(d[k], 1000000);
    if (k === "rid") return txt_(d.rid, 24);
    return txt_(d[k], 40);
  }) : COLS.map(([k])=>{
    if (k === "date") return when;
    if (k === "nick") return txt_(d.nick, 20) || "PLAYER";
    if (k === "rep")  return "";                                     // (v600) 아래에서 서버가 셈
    if (k === "rid")  return txt_(d.rid, 24);
    if (k === "cs")   return has_(d, "cs") ? Math.max(0, Math.min(600, Math.round(Number(d.cs) * 10) / 10 || 0)) : "";
    if (NUM[k])       return ((k in TOWN_KEEP || k in NEW9) && !has_(d, k)) ? "" : num_(d[k], NUM_MAX[k] || 1000000);   // (v563) 옛 게임 = 마을 칸 비움
    if (k === "boss") return txt_(d.boss, 40).replace(/,/g, " · ");   // "50,80" 이 숫자 5080 으로 바뀌지 않게
    if (k === "tag")  return tag_(d.tag) ? "#" + tag_(d.tag) : "";
    return txt_(d[k], k === "owned" ? 400 : (k === "miss" || k === "rvw" ? 400 : (k === "cause" ? 60 : 40)));
  });

  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);                                           // 여러 명이 동시에 보내도 줄이 안 겹치게
    const sh = isBuy ? buySheet_() : sheet_();
    if (d.rid) {                                                   // (v611) 같은 판이 두 번 — 게임이 보냈는데 답을 받기 전에 앱이 뒤로 가면 실패로 알고 다시 보냄 → 최근 600줄에 같은 번호가 있으면 안 적음 · (v35) 구매도 (번호 칸 = 맨 끝)
      const rid = txt_(d.rid, 24), last = sh.getLastRow(), rc = isBuy ? BUY_COLS.length : C.rid + 1;
      if (rid && last >= 2){ const n0 = Math.min(600, last - 1), ids = sh.getRange(last - n0 + 1, rc, n0, 1).getValues();
        for (let i = 0; i < ids.length; i++) if (String(ids[i][0]) === rid) return json_({ok:true, dup:true}); }
    }
    if (!isBuy) { try { row[C.rep] = repOf_(sh, row, when); } catch(e3){} }   // (v600) 다시 푼 판
    sh.appendRow(row);
    sh.getRange(sh.getLastRow(), 1).setNumberFormat("yyyy-mm-dd hh:mm");   // 날짜를 다른 줄과 같은 모양으로
    if (!isBuy) { try { townUpsert_(d, when); } catch(e2){} }      // (v563) 🏝 마을 현황 — 안 되어도 판 기록은 남김
  } catch(err){
    return json_({ok:false, err:"busy"});
  } finally {
    try { lock.releaseLock(); } catch(_){}
  }
  return json_({ok:true});
}

/* ── (v600) 다시 푼 판 — 오늘의 30(방식 study…) 줄이면 최근 400줄에서 같은 날 · 같은 아이(태그 → 기기+이름) · 같은 Stage 를 끝까지 푼 줄이 있는지 ── */
function repOf_(sh, row, when){
  if (!/^study/.test(String(row[C.rule] || ""))) return "";
  const set = String(row[C.set] || ""); if (!set || set === "복습") return "";
  const last = sh.getLastRow(); if (last < 2) return 0;
  const from = Math.max(2, last - 399), rows = sh.getRange(from, 1, last - from + 1, C.tag + 1).getValues();
  const day = Utilities.formatDate(when, TZ, "yyyy-MM-dd"), tg = String(row[C.tag] || ""), dev = String(row[C.dev] || ""), nk = plain_(row[C.nick]).toUpperCase();
  const same = r => tg ? String(r[C.tag] || "") === tg : (String(r[C.dev] || "") === dev && plain_(r[C.nick]).toUpperCase() === nk);
  return rows.some(r => Number(r[C.clear]) === 1 && String(r[C.set] || "") === set && same(r) && time_(r[C.date]) && Utilities.formatDate(new Date(time_(r[C.date])), TZ, "yyyy-MM-dd") === day) ? 1 : 0;
}

/* ── (v600) 🏝 마이타운 시간 — 아이·날마다 한 줄 (그날 모두 몇 분). 게임이 그날 합계를 보내므로 여러 번 와도 같은 값으로 덮음 ──
   「아이」 = 명단의 기기로 찾은 이름(기록 정리 탭과 같은 모양: 실제 이름 (게임 이름)) · 공용 패드면 고른 아이 이름 */
function mtSheet_(){
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(MT_SHEET);
  if (!sh){ sh = ss.insertSheet(MT_SHEET); sh.setFrozenRows(1); }
  if (sh.getRange(1, 1).getValue() === ""){
    sh.getRange(1, 1, 1, MT_COLS.length).setValues([MT_COLS.map(c=>c[1])]).setFontWeight("bold");
    sh.getRange("A:A").setNumberFormat("@"); sh.getRange("C:C").setNumberFormat("@");
  }
  return sh;
}
function rosterName_(dev, nick){
  try {
    const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName("명단"); if (!sh || !dev) return "";
    const rows = sh.getRange(5, 1, 196, 5).getValues();
    for (const r of rows){
      if ([r[2], r[3], r[4]].some(x => String(x).trim() === dev)){
        const rc = String(r[0]).trim(), rn = String(r[1]).trim();
        if (!rc && rn && nick) return "";                            // 공용 패드 줄(게임 이름 없음) → 고른 아이 이름으로
        return rn ? rn + (rc ? " (" + rc + ")" : "") : rc;
      }
    }
  } catch(e){}
  return "";
}
/* ── (v654) 🎮 모드 사용 — 아이·날마다 한 줄, 모드마다 그날 몇 분. 게임이 그날 합계를 보내므로 여러 번 와도 큰 값으로 덮음 ──
   마이타운은 따로 오는 기록(type mt)이 같은 줄의 「마이타운」 칸에. 새 모드를 더할 때는 USE_MODES 끝에만 붙이면 됨(칸이 자동으로 늘어남) */
const USE_SHEET = "모드 사용";
const USE_MODES = [["study","오늘의 30"], ["gram","문법"], ["run","달리기"], ["battle","교실 배틀"], ["raid","레이드"], ["board","보드게임"], ["esc","저택 탈출"], ["vs","대결"], ["town","마이타운"], ["menu","첫 화면"]];
const USE_HEAD = ["날짜", "아이", "태그", "기기", "합계(분)"].concat(USE_MODES.map(m=>m[1] + "(분)"), ["마지막", "버전", "게임 이름"]);
function useSheet_(){
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(USE_SHEET);
  if (!sh){ sh = ss.insertSheet(USE_SHEET); }
  if (String(sh.getRange(1, 1, 1, USE_HEAD.length).getValues()[0].join("|")) !== USE_HEAD.join("|")){
    sh.getRange(1, 1, 1, USE_HEAD.length).setValues([USE_HEAD]).setFontWeight("bold").setBackground("#e8eaf6").setWrap(true);
    sh.setFrozenRows(1); sh.setFrozenColumns(2);
    sh.getRange("A:A").setNumberFormat("@"); sh.getRange("C:C").setNumberFormat("@");
    try { sh.setColumnWidth(1, 92); sh.setColumnWidth(2, 150); sh.setColumnWidths(3, 2, 70); sh.setColumnWidths(5, USE_MODES.length + 1, 78); } catch(e){}
  }
  return sh;
}
/* 그날 그 아이 줄을 찾아(없으면 새로) 모드 칸을 큰 값으로 — who = {dev, nick, tag("#0006"), pad, ver} · M = {모드: 분} */
function useUpsert_(day, who, M){
  const sh = useSheet_(), last = sh.getLastRow(), N = USE_HEAD.length, C0 = 5, nM = USE_MODES.length;
  const kid = (who.pad ? "" : rosterName_(who.dev, who.nick)) || who.nick || "친구";
  const rows = last >= 2 ? sh.getRange(Math.max(2, last - 599), 1, Math.min(600, last - 1), N).getValues() : [], base = Math.max(2, last - 599);
  const key = r => String(r[0]) + "|" + (who.pad ? String(r[1]) : (String(r[2]) || String(r[3])));
  const want = day + "|" + (who.pad ? kid : (who.tag || who.dev));
  let hit = -1; for (let i = rows.length - 1; i >= 0; i--){ if (key(rows[i]) === want){ hit = i; break; } }
  const old = hit >= 0 ? rows[hit] : null, out = [day, kid, who.tag || (old ? old[2] : ""), who.dev || (old ? old[3] : ""), 0];
  let tot = 0;
  USE_MODES.forEach((m, i)=>{ const o = old ? Number(old[C0 + i]) || 0 : 0, v = Math.max(o, Math.max(0, Math.min(1440, Math.round((Number(M[m[0]]) || 0) * 10) / 10))); out.push(v || ""); tot += v; });
  out[4] = Math.round(tot * 10) / 10;
  out.push(new Date(), who.ver || (old ? old[C0 + nM + 1] : ""), who.nick || (old ? old[C0 + nM + 2] : ""));
  const at = hit >= 0 ? base + hit : last + 1;
  sh.getRange(at, 1).setNumberFormat("@"); sh.getRange(at, 3).setNumberFormat("@");
  sh.getRange(at, 1, 1, N).setValues([out]);
  sh.getRange(at, C0 + nM + 1).setNumberFormat("yyyy-mm-dd hh:mm");
}
function useLog_(d){
  const day = String(d.day || ""); if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return json_({ok:false, err:"day"});
  const dev = txt_(d.dev, 40), nick = plain_(txt_(d.nick, 20)), tg = tag_(d.tag) ? "#" + tag_(d.tag) : "";
  if (!dev && !tg) return json_({ok:false, err:"who"});
  const M = {}, src = (d.m && typeof d.m === "object") ? d.m : {}; USE_MODES.forEach(m=>{ if (m[0] !== "town" && src[m[0]] != null) M[m[0]] = Number(src[m[0]]) || 0; });
  const lock = LockService.getScriptLock();
  try { lock.waitLock(10000); useUpsert_(day, {dev:dev, nick:nick, tag:tg, pad:Number(d.pad) ? 1 : 0, ver:txt_(d.ver, 20)}, M); }
  catch(err){ return json_({ok:false, err:"busy"}); }
  finally { try { lock.releaseLock(); } catch(_){} }
  return json_({ok:true});
}
/* 선생님 화면: 최근 14일 모드마다 [열쇠, 이름, 모두 몇 분, 한 아이 수] (USE_MODES 순서 · 안 쓴 모드도 0 으로) */
function use_(){
  const ss = SpreadsheetApp.openById(SHEET_ID), sh = ss.getSheetByName(USE_SHEET), modes = USE_MODES.map(m=>[m[0], m[1], 0, 0]);
  if (!sh || sh.getLastRow() < 2) return {days:14, kids:0, modes:modes};
  const last = sh.getLastRow(), n = Math.min(last - 1, 1500), rows = sh.getRange(last - n + 1, 1, n, USE_HEAD.length).getValues();
  const cut = Utilities.formatDate(new Date(Date.now() - 13 * 864e5), "Asia/Seoul", "yyyy-MM-dd"), K = {}, MK = USE_MODES.map(()=>({}));
  rows.forEach(r=>{ const day = String(r[0]); if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || day < cut) return; const id = String(r[2]) || String(r[1]) || String(r[3]); K[id] = 1;
    USE_MODES.forEach((m, i)=>{ const v = Number(r[5 + i]) || 0; if (v > 0){ modes[i][2] += v; MK[i][id] = 1; } }); });
  modes.forEach((m, i)=>{ m[2] = Math.round(m[2] * 10) / 10; m[3] = Object.keys(MK[i]).length; });
  return {days:14, kids:Object.keys(K).length, modes:modes};
}
function mtLog_(d){
  const day = String(d.day || ""); if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return json_({ok:false, err:"day"});
  const dev = txt_(d.dev, 40), nick = plain_(txt_(d.nick, 20)), tg = tag_(d.tag) ? "#" + tag_(d.tag) : "";
  if (!dev && !tg) return json_({ok:false, err:"who"});
  const kid = (Number(d.pad) ? "" : rosterName_(dev, nick)) || nick || "친구";
  const min = Math.max(0, Math.min(1440, Math.round(Number(d.min) * 10) / 10 || 0)), segs = num_(d.segs, 500);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sh = mtSheet_(), last = sh.getLastRow(), N = MT_COLS.length;
    const rows = last >= 2 ? sh.getRange(2, 1, last - 1, N).getValues() : [];
    const key = r => String(r[0]) + "|" + (Number(d.pad) ? String(r[1]) : (String(r[2]) || String(r[3])));
    const want = day + "|" + (Number(d.pad) ? kid : (tg || dev));
    let hit = -1; for (let i = rows.length - 1; i >= 0 && i >= rows.length - 400; i--){ if (key(rows[i]) === want){ hit = i; break; } }
    const old = hit >= 0 ? rows[hit] : null;
    const out = [day, kid, tg || (old ? old[2] : ""), dev, Math.max(min, old ? Number(old[4]) || 0 : 0), Math.max(segs, old ? Number(old[5]) || 0 : 0), new Date(), txt_(d.ver, 20), nick];
    const at = hit >= 0 ? hit + 2 : last + 1;
    sh.getRange(at, 1).setNumberFormat("@"); sh.getRange(at, 3).setNumberFormat("@");
    sh.getRange(at, 1, 1, N).setValues([out]);
    sh.getRange(at, 7).setNumberFormat("yyyy-mm-dd hh:mm");
    try { useUpsert_(day, {dev:dev, nick:nick, tag:tg, pad:Number(d.pad) ? 1 : 0, ver:txt_(d.ver, 20)}, {town:out[4]}); } catch(e2){}   // (v654) 🎮 「모드 사용」 탭의 마이타운 칸
  } catch(err){ return json_({ok:false, err:"busy"}); }
  finally { try { lock.releaseLock(); } catch(_){} }
  return json_({ok:true});
}

/* ── (v563) 🏝 마을 현황 ── */
function has_(d, k){ return d && d[k] !== undefined && d[k] !== null && d[k] !== ""; }
function townSheet_(){
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(TOWN_SHEET);
  if (!sh){ sh = ss.insertSheet(TOWN_SHEET); sh.setFrozenRows(1); }
  townMigrate_(sh);
  if (sh.getRange(1, TOWN_COLS.length).getValue() === ""){
    sh.getRange(1, 1, 1, TOWN_COLS.length).setValues([TOWN_COLS.map(c=>c[1])]).setFontWeight("bold");
    sh.getRange("B:B").setNumberFormat("@");                         // #0006 의 0 이 안 없어지게
  }
  return sh;
}
/* (v751 · 서버 v33) 예전 머리 줄(보석·모은 보석·은행 보석이 있던 것) → 새 칸으로 한 번 다시 씀 (머리 이름으로 옮김 · 남는 칸은 지움)
   · 태그 없는 옛 줄인데 같은 이름에 태그 있는 줄이 있으면 뺌 (예전 기기 줄 — 💎 가 4·32 처럼 따로 보이던 것) */
function townMigrate_(sh){
  const lc = sh.getLastColumn(); if (lc < 1) return false;
  const head = sh.getRange(1, 1, 1, lc).getValues()[0].map(v=>String(v).trim());
  if (!head[0]) return false;
  const want = TOWN_COLS.map(c=>c[1]);
  if (head.length === want.length && want.every((h, i)=>head[i] === h)) return false;
  if (head.indexOf("보석") < 0 && head.indexOf("모은 보석") < 0 && head.indexOf("은행 보석") < 0) return false;   // 모르는 머리 줄은 건드리지 않음
  const last = sh.getLastRow(), rows = last >= 2 ? sh.getRange(2, 1, last - 1, lc).getValues() : [];
  const ix = want.map(h=>head.indexOf(h)), it = head.indexOf("태그"), inn = head.indexOf("아이");
  const tagged = {}; rows.forEach(r=>{ if (String(r[it] || "").trim()) tagged[plain_(r[inn]).toUpperCase()] = 1; });
  const keep = rows.filter(r=>String(r[inn] || "").trim() && (String(r[it] || "").trim() || !tagged[plain_(r[inn]).toUpperCase()]));
  const out = keep.map(r=>ix.map(j=>j >= 0 ? r[j] : ""));
  sh.getRange(1, 1, Math.max(1, last), lc).clearContent();
  sh.getRange(1, 1, 1, want.length).setValues([want]).setFontWeight("bold");
  if (out.length){ sh.getRange(2, 2, out.length, 1).setNumberFormat("@"); sh.getRange(2, 1, out.length, want.length).setValues(out); sh.getRange(2, 3, out.length, 1).setNumberFormat("yyyy-mm-dd hh:mm"); }
  return true; }
/* 판 기록 한 줄 → 그 아이 줄을 고침 (없으면 새 줄). doPost 의 잠금 안에서 부름
   찾기: 태그가 있으면 같은 태그 줄 → 없으면 같은 이름이면서 태그가 빈 줄(그 줄에 태그를 붙임) · 태그가 없으면 같은 이름이면서 태그가 빈 줄 */
function townUpsert_(d, when){
  const nick = plain_(txt_(d.nick, 20)), tg = tag_(d.tag) ? "#" + tag_(d.tag) : "";
  if (!nick && !tg) return;
  if (!tg && (!nick || /^PLAYER$/i.test(nick))) return;              // 이름도 태그도 없는 줄은 누구 것인지 몰라 안 적음
  const sh = townSheet_(), last = sh.getLastRow(), N = TOWN_COLS.length;
  const rows = last >= 2 ? sh.getRange(2, 1, last - 1, N).getValues() : [];
  const up = nick.toUpperCase(); let hit = -1;
  if (tg) hit = rows.findIndex(r=>String(r[1]).trim() === tg);
  if (hit < 0) hit = rows.findIndex(r=>!String(r[1]).trim() && plain_(r[0]).toUpperCase() === up);
  const old = hit >= 0 ? rows[hit] : TOWN_COLS.map(()=>"");
  const out = TOWN_COLS.map(([k], i)=>{
    if (k === "nick") return nick || old[i];
    if (k === "tag")  return tg || old[i];
    if (k === "at")   return when;
    if (k === "ver")  return txt_(d.ver, 20) || old[i];
    if (k === "tup")  return has_(d, k) ? txt_(d.tup, 60) : old[i];
    if (TOWN_KEEP[k] && !has_(d, k)) return old[i];                  // 옛 게임 — 마을 칸은 전에 적힌 그대로
    return num_(d[k], 10000000);
  });
  const at = hit >= 0 ? hit + 2 : last + 1;
  sh.getRange(at, 2).setNumberFormat("@");
  sh.getRange(at, 1, 1, N).setValues([out]);
  sh.getRange(at, 3).setNumberFormat("yyyy-mm-dd hh:mm");
}

/* ------------------------------ 랭킹 ------------------------------ */
function weekStart_(){                                              // 이번 주 월요일 0시 (한국 시간)
  const H9 = 9*3600*1000, now = Date.now(), k = new Date(now + H9);
  const back = (k.getUTCDay() + 6) % 7;
  return Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() - back) - H9;
}
function time_(v){
  if (v instanceof Date) return v.getTime();
  const s = String(v === undefined || v === null ? "" : v).trim();
  /* (v611) 날짜 칸에 글자로 들어간 줄 — 「2026-11-05 22:53」 · 「2026. 11. 5 오후 10:53:39」 (한국 시간) → 예전엔 못 읽어서 그 판이 랭킹에서 빠졌음 */
  const m = s.match(/^(\d{4})[.\-\/]\s*(\d{1,2})[.\-\/]\s*(\d{1,2})\.?\s*(?:(오전|오후|AM|PM)\s*)?(\d{1,2})?(?::(\d{2}))?(?::(\d{2}))?/i);
  if (m){ let h = Number(m[5] || 0); const ap = m[4] || ""; if (/오후|PM/i.test(ap) && h < 12) h += 12; if (/오전|AM/i.test(ap) && h === 12) h = 0;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], h, Number(m[6] || 0), Number(m[7] || 0)) - 9 * 3600 * 1000; }
  const t = new Date(s).getTime(); return isFinite(t) ? t : 0;
}

function doGet(e){
  const p = (e && e.parameter) || {};
  if (p.key !== KEY) return json_({ok:false, err:"key"});
  if (p.act) return json_({ok:true, list:actsFor_(String(p.nick||""), String(p.dev||""), tag_(p.tag))});   // (v222) 원격 조치 · (v404) 대상에 #태그도
  if (p.notice) return json_({ok:true, v:SERVER_V, notices:notices_()});                          // (v264) 공지
  if (p.board) return json_(board_(p));                                                            // (v601) 🔥 실시간 랭킹
  const diff  = String(p.diff || "easy");
  const range = String(p.range || "week");
  const n     = Math.max(1, Math.min(100, Number(p.n) || 20));
  const dev   = String(p.dev || "");
  const since = range === "all" ? 0 : weekStart_();

  const sh = sheet_(), last = sh.getLastRow();
  if (last < 2) return json_({ok:true, list:[]});
  if (diff === "dex" && since) return json_({ok:true, list:weekList_(sh, last, "words", n, dev)});   // (v601) 이번 주 = 이번 주에 모은 단어 수 (예전: 그때까지 모은 전체 수)
  if (diff === "study") return json_({ok:true, list:weekList_(sh, last, "study", n, dev, range === "all" ? 0 : null)});   // (v618) 전체 = 지금까지 (같은 Stage 는 가장 잘한 판 하나)   // (v601) 📚 이번 주 공부 점수
  if (diff === "dex") return json_({ok:true, list:dexRank_(sh, last, since, n, dev)});   // (v221) 단어 수집 랭킹 (전체)
  const rows = sh.getRange(2, 1, last - 1, COLS.length).getValues();   // (v404) 태그 칸(맨 끝)까지

  const best = {}, P = people_(rows);                               // 태그(없으면 닉네임) → 최고 기록 — (v404) 같은 이름이 둘이어도 안 섞이고, 이름을 바꿔도 한 줄 · (v416) 👤 뗀 이름으로 묶음
  rows.forEach(r=>{
    if (String(r[C.diff]) !== diff) return;
    if (r[C.rule] && String(r[C.rule]) !== "normal") return;
    const t = time_(r[C.date]); if (t < since) return;
    if (P.hide(r)) return;
    const nick = plain_(r[C.nick]) || "PLAYER", score = Number(r[C.score]) || 0, tg = P.tag(r), id = P.id(r);
    let b = best[id];
    if (!b){ b = best[id] = {nick, tag:tg, score:0, stage:0, title:"", tt:0, nt:0, me:false}; }
    if (t >= b.nt){ b.nick = nick; b.nt = t; }                      // 가장 최근 이름
    if (score > b.score){ b.score = score; b.stage = Number(r[C.stage]) || 0; }
    if (r[C.char] && t >= (b.ct || 0)){ b.ch = String(r[C.char]); b.ct = t; }   // (v618) 랭킹 얼굴
    if (r[C.title] && t >= b.tt){ b.title = String(r[C.title]); b.tt = t; }  // 가장 최근 칭호
    if (dev && String(r[C.dev]) === dev) b.me = true;
  });

  const list = Object.keys(best).map(k=>best[k])
    .sort((a,b)=>b.score - a.score).slice(0, n)
    .map(b=>({nick:b.nick, tag:b.tag, ch:b.ch || "", score:b.score, stage:b.stage, title:b.title, me:b.me}));
  return json_({ok:true, list});
}

/* ── (v601) 🔥 이번 주 랭킹 셋 — 사용자: 「이번 주 단어 모은 수여야 하는데 전체로 나와」 「달리기 점수 1등 이런 게 나와야」 · 공부 점수로 랭킹
   study = 이번 주 오늘의 30(끝까지 푼 판)의 스테이지 점수 + 푼 문제 수 (v603, 예전 = 맞힌 수 합) — 같은 날 같은 Stage 를 또 끝내면 안 셈(반복으로 올리기 X) · 배틀·레이드는 뺌
   words = 이번 주에 모은 단어 수 = 이번 주 가장 큰 도감 수 − 이번 주 전 가장 큰 도감 수 (이번 주에 처음 온 아이 = 이번 주 가장 큰 수) · 공용 패드 줄은 안 셈(주인 패드는 셈)
   run   = 이번 주 달리기(방식 normal) 가장 높은 점수 (난이도 상관없이)
   cut = 이 때까지의 줄만 (어제 순위 = 지금 − 24시간)
   (v602) 사용자: 「이번 주 1등 하려고 초5 가 초1-2 보카로 달릴까」 → 아이마다 「내 단계」 = 최근 4주 오늘의 30 에서 가장 많이 푼 학년(유치원·G1-2·G3-4·G5-6·중등)
          → 내 단계보다 쉬운 단어장으로 한 공부·달리기는 랭킹 점수에 안 넣음 (보석·기록은 그대로) · 단계를 모르는 판(복습·틀린 단어·모든 학년)은 셈 */
const LV_S_ = s => /^유치원/.test(s) ? 0 : /^G1-2/.test(s) ? 1 : /^G3-4/.test(s) ? 2 : /^G5-6/.test(s) ? 3 : /^중등/.test(s) ? 4 : -1;
const LV_R_ = s => { const k = String(s || "").split("/")[0]; const m = {kinder:0, abc:0, short:0, long:0, digr:0, vowel2:0, sight:0, basic:1, elem:2, g56:3, rd1:3, rd2:3, rd3:3, mid:4, mv0:4, mv1:4, jl:4}; return k in m ? m[k] : -1; };
const LV_NM = ["유치원", "G1-2", "G3-4", "G5-6", "중등"];
function weekCore_(rows, P, ws, cut, det){   // (v618) det = 아이마다 날마다 점수·센 판 목록도 (📊 내 기록)
  const M = {study:{}, words:{}, run:{}}, idx = [];
  rows.forEach((r, i)=>{ const t = time_(r[C.date]); if (!t || t >= cut || P.hide(r)) return; const nk = plain_(r[C.nick]), id = P.id(r);
    if (!nk || id === "PLAYER" || /^한양|패드$/.test(nk)) return; idx.push([t, i, id]); });
  idx.sort((a, b)=>a[0] - b[0]);
  const RL = rankLv_(), FIX = {};   // (v631) 선생님이 정한 단계 · 빼기
  for (let j = idx.length - 1; j >= 0; j--) if (RL[idx[j][2]] === "x") idx.splice(j, 1);
  const LC = {}, LV = {};   // 내 단계 = 최근 4주(cut 전) 공부 줄에서 가장 많은 학년 (같으면 높은 쪽)
  idx.forEach(([t, i, id])=>{ if (t < cut - 28 * 864e5) return; const r = rows[i]; if (String(r[C.diff] || "") !== "study") return; const lv = LV_S_(String(r[C.set] || "")); if (lv < 0) return; (LC[id] = LC[id] || [0,0,0,0,0])[lv]++; });
  Object.keys(LC).forEach(id=>{ let b = -1, n = 0; LC[id].forEach((c, l)=>{ if (c > 0 && c >= n){ n = c; b = l; } }); LV[id] = b; });
  /* (v657 · 서버 22) 사용자: 「구름이는 왜 랭킹에 안 나오지? 계속하는 중인데」 → 🧸 주인 패드 아이(유치부)는 유치원 책도 G1-2 책도 함께 해서
     자동 「내 단계」가 G1-2 가 되면 (구름: 4주 유치원 32판 · G1-2 34판) 유치원 판이 모두 「쉬운 판」으로 빠졌음 → 주인 패드 줄이 있는 아이는 자동 단계를 유치원(0)으로 (선생님이 정한 단계가 있으면 그게 먼저) */
  const OWN = {}; idx.forEach(([t, i, id])=>{ if (String(rows[i][C.own] || "") === "1" || rows[i][C.own] === 1) OWN[id] = 1; });
  Object.keys(OWN).forEach(id=>{ if (LV[id] > 0) LV[id] = 0; });
  Object.keys(RL).forEach(id=>{ if (typeof RL[id] === "number"){ LV[id] = RL[id]; FIX[id] = 1; } });   // (v631) 정한 단계가 자동보다 먼저
  const easy = (id, lv)=>lv >= 0 && id in LV && lv < LV[id];
  const ent = (k, id, r, t)=>{ let b = M[k][id]; if (!b) b = M[k][id] = {id, nick:"", tag:"", score:0, n:0, nt:0}; if (t >= b.nt){ b.nick = plain_(r[C.nick]); b.nt = t; const ch = String(r[C.char] || ""); if (ch) b.ch = ch; } const tg = P.tag(r); if (tg) b.tag = tg; return b; };   // (v618) ch = 캐릭터 (랭킹 얼굴)
  const done = {}, dxB = {}, dxW = {}, dxM = {}, first = {};
  idx.forEach(([t, i, id])=>{ const r = rows[i], rule = String(r[C.rule] || ""), diff = String(r[C.diff] || "");
    if (!(id in first)) first[id] = t;
    const dx = (P.sharedDev(r) && !String(r[C.own] || "")) ? 0 : (Number(r[C.dex]) || 0);
    if (dx > 0){ if (t < ws) dxB[id] = Math.max(dxB[id] || 0, dx); else { dxW[id] = Math.max(dxW[id] || 0, dx); dxM[id] = Math.min(dxM[id] || 1e9, dx); } }
    if (t < ws) return;
    if (diff === "study" && /^study/.test(rule) && !/^study-(battle|raid)/.test(rule)){
      if (Number(r[C.clear]) !== 1) return;
      const DT = det ? (ok, v)=>{ const e = ent("study", id, r, t); const x = [String(r[C.set] || "").slice(0, 34), v, ok, t]; (e.ent = e.ent || []).push(x); if (e.ent.length > 16) e.ent.shift(); return x; } : ()=>null;
      if (/연습\s*$/.test(String(r[C.set] || ""))){ DT("p", 0); return; }            // (v611) 「Stage 3-3 연습」 = 다 푼 Stage 를 다시 연습한 판 → 공부 점수 X (예전엔 다른 Stage 로 보고 또 셈)
      if (easy(id, LV_S_(String(r[C.set] || "")))){ DT("e", 0); return; }            // (v602) 내 단계보다 쉬운 판
      /* (v613) 사용자: 「몇 개를 하든 하루에 몰아서 하든 제한 X · 계속 똑같은 걸 반복하는 애들은 막자」
         → Stage 판(「… Stage 3-2 ★3」처럼 Stage 가 적힌 것)은 한 주에 같은 Stage·같은 단계는 한 번만 — 여러 번 풀면 가장 잘한 판 하나 (예전: 날마다 또 셈)
         → Stage 가 없는 판(복습 · 틀린 단어 · 주간 시험)은 예전처럼 하루에 한 번 */
      const set0 = String(r[C.set] || ""), key = id + "|" + (/Stage\s*\d/.test(set0) ? "W" : Utilities.formatDate(new Date(t), TZ, "yyyy-MM-dd")) + "|" + set0;
      /* (v603) 사용자: 「데일리 30 랭킹은 푼 문제랑 스테이지 점수 총합으로」 → 공부 점수 = 스테이지 점수(처음에 맞힌 문제 ×10, 시트 「점수」) + 푼 문제 수(맞힘+틀림) */
      const b = ent("study", id, r, t), q = (Number(r[C.right]) || 0) + (Number(r[C.wrong]) || 0), ss = Number(r[C.score]) || 0, was = done[key];
      if (was && was.v >= ss + q){ DT("w", ss + q); return; }           // 같은 Stage 를 또 — 전보다 못하면 안 셈
      const di = Math.floor((t - ws) / 864e5);
      /* (v667 · 서버 23) 🔥 오늘의 대결 — dd[요일] = 그날 「올린」 점수 (같은 Stage 를 더 잘하면 늘어난 만큼만 · 날마다 합 = 이번 주 점수) · dn = 그날 센 판 수 */
      if (det && di >= 0 && di < 7){ if (!b.dd){ b.dd = [0,0,0,0,0,0,0]; b.dn = [0,0,0,0,0,0,0]; } b.dd[di] += ss + q - (was ? was.v : 0); b.dn[di]++; }
      if (was){ b.score -= was.v; b.q -= was.q; b.ss -= was.ss; if (det && b.day) b.day[was.di] -= was.v; if (was.e) was.e[2] = "r"; } else b.n++;   // 더 잘했으면 그 판으로 바꿈 (판 수는 그대로)
      if (det){ if (!b.day) b.day = [0,0,0,0,0,0,0]; if (di >= 0 && di < 7) b.day[di] += ss + q; }
      done[key] = {v:ss + q, q, ss, di, e:DT("o", ss + q)};
      b.score += ss + q; b.q = (b.q || 0) + q; b.ss = (b.ss || 0) + ss;
    } else if (diff !== "study" && (!rule || rule === "normal")){
      if (easy(id, LV_R_(r[C.set]))) return;                          // (v602) 내 단계보다 쉬운 단어장으로 달린 판
      const b = ent("run", id, r, t), sc = Number(r[C.score]) || 0; if (sc > b.score){ b.score = sc; b.n = Number(r[C.stage]) || 0; }
    }
    if (dx > 0) ent("words", id, r, t);
  });
  Object.keys(M.words).forEach(id=>{ const w = dxW[id] || 0, b = id in dxB ? dxB[id] : (first[id] >= ws ? 0 : (dxM[id] || w));   // 전 기록이 공용 패드뿐 = 이번 주 처음 수부터
    M.words[id].score = Math.max(0, w - b); });
  const out = {}; Object.keys(M).forEach(k=>{ out[k] = Object.keys(M[k]).map(id=>Object.assign(M[k][id], {lv: id in LV ? LV[id] : -1, fix: FIX[id] ? 1 : 0})).filter(b=>b.score > 0).sort((a, b)=>b.score - a.score || a.nt - b.nt); });
  return out;
}
function weekList_(sh, last, k, n, dev, ws0){
  const rows = sh.getRange(2, 1, last - 1, COLS.length).getValues(), P = people_(rows), L = weekCore_(rows, P, ws0 == null ? weekStart_() : ws0, Date.now() + 1)[k];
  const mine = {}; if (dev) rows.forEach(r=>{ if (String(r[C.dev]) === dev) mine[P.id(r)] = 1; });
  return L.slice(0, n).map(b=>({nick:b.nick, tag:b.tag, ch:b.ch || "", score:b.score, stage:b.n, title:"", me:!!mine[b.id]}));
}
/* (v698 · 서버 v25) 🤝 짝 퀘스트 — 사용자: 연구 제안 ⑤ 「둘이 합쳐 이번 주 Stage 15개」(Duolingo Friends Quest · 경쟁 + 협력)
   짝 = 이번 주 월요일 전 14일 동안 오늘의 30 을 한 아이(선생님·숨김·공용 패드 이름 빼고) → 주마다 섞어 둘씩 (주 안에서는 안 바뀜 · 홀수면 마지막 짝이 셋)
   Stage 수 = 이번 주 공부 줄의 마을 칸(tw · v690) — 같은 날 같은 칸은 1 · 목표 둘 15 · 셋 22 */
const PQ_GOAL = {2:15, 3:22};
const PQ_MSG = ["같이 하자! 💪", "거의 다 왔어! 🔥", "고마워! 😊"];
const PQ_SHEET = "짝 응원", PQ_COLS = [["at","보낸 때"], ["ws","주"], ["from","보낸 아이"], ["nick","이름"], ["to","받는 아이"], ["m","응원"]];
function hash_(s){ let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
function pqBad_(nk){ return !nk || nk === "PLAYER" || /^한양|패드$/.test(nk); }
function pairs_(rows, P, now, ws){
  const act = {}, nick = {}, cnt = {}, seen = {};
  rows.forEach(r=>{ if (String(r[C.diff]) !== "study" || P.hide(r)) return; const t = time_(r[C.date]); if (!t) return;
    const nk = plain_(r[C.nick]), id = P.id(r); if (pqBad_(nk) || !id || id === "#0000") return;
    if (t >= ws - 14 * 864e5 && t < ws) act[id] = 1;
    nick[id] = nk;   // 줄은 시간 순 = 마지막 이름
    if (t >= ws){ const tw = String(r[C.tw] || ""); if (tw){ const k = id + "|" + ymdK_(t) + "|" + tw; if (!seen[k]){ seen[k] = 1; cnt[id] = (cnt[id] || 0) + 1; } } } });
  const ids = Object.keys(act).sort((a, b)=>hash_(ws + a) - hash_(ws + b) || (a < b ? -1 : 1)), G = [];
  for (let i = 0; i + 1 < ids.length; i += 2) G.push([ids[i], ids[i + 1]]);
  if (ids.length % 2 && G.length) G[G.length - 1].push(ids[ids.length - 1]);
  const by = {}; G.forEach((g, gi)=>g.forEach(id=>{ by[id] = gi; }));
  return {ws, G:G.map(g=>g.map(id=>({id, n:nick[id] || String(id).replace(/^#/, ""), c:cnt[id] || 0}))), by};
}
function pqSheet_(){ const ss = SpreadsheetApp.openById(SHEET_ID); let sh = ss.getSheetByName(PQ_SHEET);
  if (!sh){ sh = ss.insertSheet(PQ_SHEET); sh.getRange(1, 1, 1, PQ_COLS.length).setValues([PQ_COLS.map(c=>c[1])]); sh.setFrozenRows(1); } return sh; }
/* 이번 주 응원 → 받는 아이마다 최근 5개 [보낸 이름, 말 번호, 때] */
function pqCheers_(ws){ const ss = SpreadsheetApp.openById(SHEET_ID), sh = ss.getSheetByName(PQ_SHEET); if (!sh) return {}; const last = sh.getLastRow(); if (last < 2) return {};
  const n = Math.min(last - 1, 600), R = sh.getRange(last - n + 1, 1, n, PQ_COLS.length).getValues(), out = {};
  R.forEach(r=>{ if (Number(r[1]) !== ws) return; String(r[4] || "").split(",").forEach(to=>{ if (!to) return; (out[to] = out[to] || []).push([String(r[3] || ""), Number(r[5]) || 0, Number(r[0]) || 0]); }); });
  Object.keys(out).forEach(k=>{ out[k] = out[k].slice(-5); }); return out; }
/* POST {type:"cheer", tag, nick, m} — 내 짝에게 정해진 응원 하나 (하루 3번까지) */
function cheer_(d){
  const tg = tag_(d.tag), me = tg ? "#" + tg : plain_(txt_(d.nick, 20)).toUpperCase(), m = Math.max(0, Math.min(PQ_MSG.length - 1, Number(d.m) || 0));
  if (!me || me === "PLAYER") return json_({ok:false, err:"who"});
  const sh = sheet_(), last = sh.getLastRow(); if (last < 2) return json_({ok:false, err:"nopair"});
  const rows = sh.getRange(2, 1, last - 1, COLS.length).getValues(), P = people_(rows), now = Date.now(), ws = weekStart_(), Q = pairs_(rows, P, now, ws), gi = Q.by[me];
  if (gi === undefined) return json_({ok:false, err:"nopair"});
  const g = Q.G[gi], mine = g.find(x=>x.id === me), to = g.filter(x=>x.id !== me).map(x=>x.id).join(",");
  const lock = LockService.getScriptLock();
  try { lock.waitLock(10000); const P2 = pqSheet_(), l2 = P2.getLastRow(), day = ymdK_(now);
    if (l2 >= 2){ const n = Math.min(l2 - 1, 300), R = P2.getRange(l2 - n + 1, 1, n, PQ_COLS.length).getValues();
      if (R.filter(r=>String(r[2]) === me && ymdK_(Number(r[0])) === day).length >= 3) return json_({ok:false, err:"max"}); }
    P2.appendRow([now, ws, me, mine ? mine.n : "", to, m]);
  } catch(e){ return json_({ok:false, err:"busy"}); } finally { try { lock.releaseLock(); } catch(_){} }
  try { CacheService.getScriptCache().remove("board_v5"); } catch(e){}
  return json_({ok:true, v:SERVER_V});
}
/* (v601) 🔥 실시간 랭킹 — 게임 첫 화면 「실시간 검색어」. 셋 다 10등까지 + 어제(24시간 전)보다 몇 칸 올랐나(mv) · 1분 동안 같은 답(시트 부담 줄이기) */
/* (v690 · 서버 v24) 🏡 My Town 잠금 = 오늘의 30 Stage 3개 — 아이가 학원 공용 패드에서 한 것도 집 기기에서 세게.
   오늘(한국 날짜) 공부 줄의 「마을 칸」(tw = 게임이 센 Stage·단계 이름 — 통과한 Stage · 끝낸 복습에만 붙음) 서로 다른 것의 수. 아이 = people_ 의 id(태그, 없으면 이름) · 이름으로도 한 벌(@이름) */
function townDay_(rows, P, now){ const key = ymdK_(now), S = {};
  rows.forEach(r=>{ const tw = String(r[C.tw] || ""); if (!tw || String(r[C.diff]) !== "study") return;   // tw 는 게임이 「센 판」에만 붙임(끝까지 푼 Stage · 끝낸 복습)
    const t = time_(r[C.date]); if (!t || ymdK_(t) !== key) return;
    const id = P.id(r), nk = "@" + plain_(r[C.nick]).toUpperCase(); [id, nk].forEach(k=>{ (S[k] = S[k] || {})[tw] = 1; }); });
  const out = {}; Object.keys(S).forEach(k=>{ out[k] = Object.keys(S[k]).slice(0, 30); }); return out; }   // 아이마다 오늘 센 이름들 (게임이 그 기기 것과 합쳐 서로 다른 것만 셈)
function board_(p){
  p = p || {};
  let cache = null, full = null; try { cache = CacheService.getScriptCache(); const hit = cache.get("board_v5"); if (hit) full = JSON.parse(hit); } catch(e){}
  if (full && p.fresh && Date.now() - full.at > 8000) full = null;   // (v667) 방금 한 판을 끝낸 아이 = 새로 셈 (8초 안에 센 것이 있으면 그것)
  if (!full){
    const sh = sheet_(), last = sh.getLastRow(), now = Date.now(), ws = weekStart_();
    full = {at:now, ws, L:{study:[], words:[], run:[]}};
    if (last >= 2){
      const rows = sh.getRange(2, 1, last - 1, COLS.length).getValues(), P = people_(rows);
      const A = weekCore_(rows, P, ws, now + 1, true), B = now - 864e5 > ws ? weekCore_(rows, P, ws, now - 864e5) : {study:[], words:[], run:[]};
      Object.keys(A).forEach(k=>{ const old = {}; B[k].forEach((b, i)=>{ old[b.id] = i + 1; });
        full.L[k] = A[k].slice(0, 80).map((b, i)=>({id:b.id, nick:b.nick, tag:b.tag, ch:b.ch || "", score:b.score, n:b.n, q:b.q || 0, ss:b.ss || 0, lv:b.lv, fix:b.fix || 0, mv: old[b.id] ? old[b.id] - (i + 1) : "new", day:k === "study" ? b.day : undefined, ent:k === "study" ? b.ent : undefined})); });
      let Hf = null;
      try { Hf = full.hof = hof_(rows, P, A, now, ws); } catch(eh){ full.hof = {err:String(eh).slice(0, 80)}; }   // (v618) 🏛 명예의 전당
      try { full.td = today_(rows, P, A, Hf, now, ws); } catch(et){ full.td = {key:ymdK_(now), L:[], aw:{}, err:String(et).slice(0, 80)}; }   // (v667) 🔥 오늘의 대결
      try { full.lg = lgHist_(rows, P, ws); } catch(el){ full.lg = {}; }   // (v635) 🏅 지난주 나 넘기
      try { full.pq = pairs_(rows, P, now, ws); full.pqc = pqCheers_(ws); } catch(epq){ full.pq = null; }   // (v698) 🤝 짝 퀘스트
      try { full.tw = townDay_(rows, P, now); full.twd = ymdK_(now); } catch(etw){ full.tw = {}; }   // (v690) 🏡 오늘 서로 다른 Stage 칸 수 (아이마다) · twd = 센 날(한국) — 자정 넘어 1분 남은 옛 답을 게임이 안 쓰게
    }
    try { if (cache) cache.put("board_v5", JSON.stringify(full), 60); } catch(e){ try { const f2 = JSON.parse(JSON.stringify(full)); Object.keys(f2.L).forEach(k=>f2.L[k].forEach(b=>{ delete b.ent; })); cache.put("board_v5", JSON.stringify(f2), 60); } catch(e2){} }
  }
  /* (v602) 나: 순위 · 어제보다 · 바로 위 친구(따라잡을 점수) — 태그 → 없으면 👤 뗀 이름 */
  const tg = tag_(p.tag), me = tg ? "#" + tg : plain_(txt_(p.nick, 20)).toUpperCase();
  const H = full.hof || {}, stk = H.streak || {};
  const pub = (b, k, i)=>{ const o = {nick:b.nick, tag:b.tag, ch:b.ch, score:b.score, n:b.n, q:b.q, ss:b.ss, mv:b.mv}; if (i === 0 && stk[k] && stk[k].id === b.id) o.st = stk[k].n; return o; };   // (v618) 1위 = 🔥 며칠째
  const res = {ok:true, v:SERVER_V, at:full.at, ws:full.ws, boards:{}, me:{}};
  Object.keys(full.L).forEach(k=>{ const L = full.L[k]; res.boards[k] = L.slice(0, 10).map((b, i)=>pub(b, k, i));
    const i = me ? L.findIndex(b=>b.id === me || (!tg && String(b.nick).toUpperCase() === me)) : -1;   // 태그가 없는 기기 = 이름으로
    if (i >= 0) res.me[k] = Object.assign(pub(L[i], k, i), {rank:i + 1, of:L.length, lv:L[i].lv >= 0 ? LV_NM[L[i].lv] : "", fix:L[i].fix || 0, above: i > 0 ? {nick:L[i - 1].nick, score:L[i - 1].score} : null}, k === "study" ? {day:L[i].day || null, ent:L[i].ent || null} : {}); });
  /* (v667) 🔥 오늘의 대결 — 오늘 올린 점수 순위(30등까지) · 오늘의 상 · 나(순위 · 바로 앞·뒤 친구) */
  if (full.td){ const T = full.td, L = T.L || [], pt = b=>({nick:b.nick, tag:b.tag, ch:b.ch, score:b.score, n:b.n});
    res.today = {key:T.key, of:L.length, list:L.slice(0, 30).map(pt), aw:T.aw || {}};
    const i = me ? L.findIndex(b=>b.id === me || (!tg && String(b.nick).toUpperCase() === me)) : -1;
    if (i >= 0) res.me.today = Object.assign(pt(L[i]), {rank:i + 1, of:L.length, above:i > 0 ? {nick:L[i - 1].nick, score:L[i - 1].score} : null, below:i < L.length - 1 ? {nick:L[i + 1].nick, score:L[i + 1].score} : null}); }
  /* (v698) 🤝 짝 퀘스트 — 내 짝(들) · 이번 주 Stage 수 · 목표 · 나에게 온 응원 */
  if (me && full.pq && full.pq.by && full.pq.by[me] !== undefined){ const g = full.pq.G[full.pq.by[me]], sum = g.reduce((a, x)=>a + x.c, 0);
    res.me.pq = {ws:full.pq.ws, goal:PQ_GOAL[g.length] || 15, sum, mem:g.map(x=>({n:x.n, c:x.c, me:x.id === me ? 1 : 0})), ch:(full.pqc || {})[me] || []}; }
  /* (v690) 🏡 My Town 잠금 — 오늘 끝까지 푼 서로 다른 Stage 칸 수 (학원 패드·집 폰 합침) */
  if (me && full.tw){ const K = (tg ? full.tw[me] : full.tw["@" + me]) || [];   // 공용 패드(태그 없음) = 이름 한 벌(@이름: 집 기기 줄도 같은 이름이면 들어감)
    if (K.length){ res.me.tw = K.length; res.me.twk = K; res.me.twd = full.twd || ""; } }   // tw = 수 · twk = 이름들 · twd = 센 날
  /* (v635) 🏅 나의 리그 — 지난주 나 넘기 (이번 주 점수 · 지난 6주 · 지킨 주 연속) */
  if (me && full.lg){ const st = full.L.study.find(b=>b.id === me || (!tg && String(b.nick).toUpperCase() === me)), id = st ? st.id : me;
    if (st || full.lg[id]) res.me.lg = lgOf_(st ? st.score : 0, full.lg[id], full.lg._b, st ? st.lv : -1); }
  /* (v618) 🏛 명예의 전당 — 모두에게 같은 것 + 나(지난주 순위 · 메달 · 연속 공부 날) */
  if (H.cal){ const strip = x=>x ? {nick:x.nick, tag:x.tag, score:x.score, n:x.n} : null;
    res.hof = {cal:H.cal, streak:{}, weeks:H.weeks, longest:H.longest, medals:{}, att:(H.att || []).slice(0, 10).map(strip), lastKey:H.lastKey, ch:{}};
    Object.keys(full.L).forEach(k=>full.L[k].forEach(b=>{ if (b.ch){ res.hof.ch[b.tag ? "#" + b.tag : String(b.nick).toUpperCase()] = b.ch; } }));   // 이름표 → 캐릭터 (명예의 전당 얼굴)
    Object.keys(stk).forEach(k=>{ res.hof.streak[k] = {nick:stk[k].nick, tag:stk[k].tag, n:stk[k].n}; });
    Object.keys(H.medals || {}).forEach(k=>{ res.hof.medals[k] = H.medals[k].slice(0, 5).map(x=>({nick:x.nick, tag:x.tag, g:x.g, s:x.s, b:x.b})); });
    const meId = (()=>{ if (!me) return ""; for (const k of Object.keys(full.L)){ const b = full.L[k].find(b=>b.id === me || (!tg && String(b.nick).toUpperCase() === me)); if (b) return b.id; } return tg ? "#" + tg : me; })();
    if (meId){ res.me.hof = {last:(H.lastRank || {})[meId] || null, medal:((H.medalOf || {}).study || {})[meId] || null, att:(H.attOf || {})[meId] || 0, best:(H.bestOf || {})[meId] || null}; }
  }
  return res;
}

/* ── (v636) ⚔️ 스테이지 도전장 ──
   사용자: 「친구 도전장은 10문제보다 스테이지 대결 — 보라색(💜 심화) 같은」
   · 보내는 아이가 먼저 한 Stage 의 💜 도전 판(같은 씨앗 seed = 같은 문제)을 풀고 → 친구에게 보냄 → 친구가 같은 문제로 → 맞힌 수, 같으면 시간
   · 아이 = 랭킹과 같은 이름표(#태그 또는 이름) · 7일 지나면 「시간 끝」 · 한 아이가 하루에 보낼 수 있는 도전장 10장
   · 「도전장」 탭: 번호 · 보낸 때 · 보낸 아이 · 이름 · 받는 아이 · 이름 · 책 · Stage · 이름표 · 씨앗 · 보낸 점수 · 문제 수 · 시간 · 받은 점수 · 문제 수 · 시간 · 상태 · 끝난 때 */
const DUEL_SHEET = "도전장";
const DUEL_COLS = [["id","번호"],["at","보낸 때"],["from","보낸 아이"],["fnick","보낸 이름"],["to","받는 아이"],["tnick","받는 이름"],["set","책"],["n","Stage"],["label","이름표"],["seed","씨앗"],
  ["fsc","보낸 점수"],["ftot","문제 수"],["fms","시간(ms)"],["tsc","받은 점수"],["ttot","받은 문제 수"],["tms","받은 시간(ms)"],["st","상태"],["dat","끝난 때"]];
const DUEL_DAYS = 7, DUEL_DAY_MAX = 10;
const DI = {}; DUEL_COLS.forEach((c, i)=>{ DI[c[0]] = i; });
function duelSheet_(){ const ss = SpreadsheetApp.openById(SHEET_ID); let sh = ss.getSheetByName(DUEL_SHEET);
  if (!sh){ sh = ss.insertSheet(DUEL_SHEET); sh.getRange(1, 1, 1, DUEL_COLS.length).setValues([DUEL_COLS.map(c=>c[1])]); sh.setFrozenRows(1); try { sh.getRange("A:A").setNumberFormat("@"); sh.getRange("C:C").setNumberFormat("@"); sh.getRange("E:E").setNumberFormat("@"); } catch(e){} }
  return sh; }
function duelId_(v){ const s = String(v || "").trim(); if (/^#\d{4}$/.test(s)) return s; const t = tag_(s); if (t && /^\d+$/.test(s.replace(/^#/, ""))) return "#" + t; return plain_(txt_(s, 20)).toUpperCase(); }
function duelPub_(r){ const o = {}; DUEL_COLS.forEach(([k], i)=>{ o[k] = r[i] instanceof Date ? r[i].getTime() : r[i]; }); ["n","seed","fsc","ftot","fms","tsc","ttot","tms"].forEach(k=>{ o[k] = Number(o[k]) || 0; }); o.id = String(o.id); return o; }
function duel_(d){
  const now = Date.now();
  if (d.type === "duelFriends"){   // 최근 4주에 공부·달리기를 한 아이들 (선생님·숨김·공용 패드 이름 빼고)
    const sh = sheet_(), last = sh.getLastRow(); if (last < 2) return json_({ok:true, v:SERVER_V, list:[]});
    const rows = sh.getRange(2, 1, last - 1, COLS.length).getValues(), P = people_(rows), M = {};
    rows.forEach(r=>{ const t = time_(r[C.date]); if (!t || t < now - 28 * 864e5 || P.hide(r)) return; const nk = plain_(r[C.nick]); if (!nk || nk === "PLAYER" || /^한양|패드$/.test(nk)) return;
      const id = P.id(r), b = M[id]; if (!b || t >= b.t) M[id] = {id, nick:nk, tag:P.tag(r) || "", t}; });
    const list = Object.keys(M).map(k=>M[k]).sort((a, b)=>b.t - a.t).slice(0, 120).map(x=>({id:x.id, nick:x.nick, tag:x.tag}));
    return json_({ok:true, v:SERVER_V, list});
  }
  const sh = duelSheet_(), last = sh.getLastRow(), R = last >= 2 ? sh.getRange(2, 1, last - 1, DUEL_COLS.length).getValues() : [];
  const me = duelId_(d.me);
  if (d.type === "duelSend"){
    const from = me, to = duelId_(d.to); if (!from || !to || from === to) return json_({ok:false, err:"who"});
    const today = R.filter(r=>String(r[DI.from]) === from && time_(r[DI.at]) > now - 864e5).length; if (today >= DUEL_DAY_MAX) return json_({ok:false, err:"max"});
    const id = String(now).slice(-9) + Math.floor(Math.random() * 90 + 10);
    const row = DUEL_COLS.map(([k])=>{
      if (k === "id") return id; if (k === "at") return new Date(now); if (k === "from") return from; if (k === "to") return to;
      if (k === "fnick" || k === "tnick") return txt_(d[k], 20); if (k === "set") return txt_(d.set, 20); if (k === "label") return txt_(d.label, 40);
      if (k === "st") return "wait"; if (k === "dat" || k === "tsc" || k === "ttot" || k === "tms") return "";
      return num_(d[k], k === "fms" ? 36e5 : k === "seed" ? 2e9 : 1000); });
    sh.appendRow(row); return json_({ok:true, v:SERVER_V, id});
  }
  if (d.type === "duelDone"){
    const i = R.findIndex(r=>String(r[DI.id]) === String(d.id)); if (i < 0) return json_({ok:false, err:"none"});
    const r = R[i]; if (String(r[DI.to]) !== me) return json_({ok:false, err:"who"}); if (String(r[DI.st]) !== "wait") return json_({ok:true, v:SERVER_V, d:duelPub_(r), again:1});
    if (time_(r[DI.at]) < now - DUEL_DAYS * 864e5) return json_({ok:false, err:"old"});
    r[DI.tsc] = num_(d.sc, 1000); r[DI.ttot] = num_(d.tot, 1000); r[DI.tms] = num_(d.ms, 36e5); r[DI.st] = "done"; r[DI.dat] = new Date(now);
    sh.getRange(i + 2, 1, 1, DUEL_COLS.length).setValues([r]); return json_({ok:true, v:SERVER_V, d:duelPub_(r)});
  }
  /* duelBox: 나한테 온 것(기다림) · 내가 보낸 것 · 끝난 것 — 14일 안 */
  const box = {inbox:[], sent:[], got:[]};
  R.forEach(r=>{ const t = time_(r[DI.at]); if (!t || t < now - 14 * 864e5) return; const o = duelPub_(r); if (o.st === "wait" && t < now - DUEL_DAYS * 864e5) o.st = "old";
    if (String(r[DI.to]) === me){ if (o.st === "wait") box.inbox.push(o); else box.got.push(o); } else if (String(r[DI.from]) === me) box.sent.push(o); });
  const by = (a, b)=>b.at - a.at; box.inbox.sort(by); box.sent.sort(by); box.got.sort(by);
  return json_({ok:true, v:SERVER_V, inbox:box.inbox.slice(0, 20), sent:box.sent.slice(0, 20), got:box.got.slice(0, 20)});
}

/* ── (v635) 🏅 나의 리그 — 「지난주 나 넘기」 ──
   사용자: 랭킹은 잘하는 아이만 위 → 모든 아이가 이길 수 있는 경쟁. 점수 = 랭킹과 같은 📚 오늘의 30 주간 점수(랭킹 단계 규칙 그대로).
   · 넘기 = 이번 주 > 지난주 · 지키기 = 지난주의 90% 이상 (그리고 한 판 이상 = LG_MIN 점) · 지킨 주가 이어지면 칭호
   · 지난 6주는 바뀌지 않으니 주마다 한 번 계산해 6시간 캐시 (lg2_<월요일>)
   · (v638) 사용자: 「원래 점수가 낮았던 애들은 칭호를 따기가 쉬워진다」 → 주마다 「기준」 = 그 주 같은 랭킹 단계 아이들 점수 가운데값의 60% (3명 안 되면 전체 · 최소 LG_MIN)
     칭호 연속 주 = 기준 이상 + 지난주 90% 이상인 주만 · 이번 주 목표·지키기도 기준보다 낮을 수 없음 (기준 = 지난주 것) */
const LG_MIN = 300, LG_KEEP = 0.9, LG_WEEKS = 6, LG_BAR = 0.6;
function lgMed_(a){ a = a.slice().sort((x, y)=>x - y); const n = a.length; return n ? (n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2) : 0; }
function lgBars_(list){   // 한 주 study 목록 → {a: 전체 기준, 0~4: 단계 기준}
  const all = list.map(x=>x.score), o = {a: all.length >= 3 ? Math.max(LG_MIN, Math.round(lgMed_(all) * LG_BAR)) : LG_MIN};
  for (let lv = 0; lv <= 4; lv++){ const L = list.filter(x=>x.lv === lv).map(x=>x.score); o[lv] = L.length >= 3 ? Math.max(LG_MIN, Math.round(lgMed_(L) * LG_BAR)) : o.a; }
  return o;
}
function lgHist_(rows, P, ws){
  const key = "lg2_" + ws; let c = null; try { c = CacheService.getScriptCache(); const h = c.get(key); if (h) return JSON.parse(h); } catch(e){}
  const H = {_b: []};
  for (let i = 1; i <= LG_WEEKS; i++){ const a = ws - 7 * i * 864e5, b = ws - 7 * (i - 1) * 864e5; const W = weekCore_(rows, P, a, b);
    H._b[i - 1] = lgBars_(W.study);
    W.study.forEach(x=>{ (H[x.id] = H[x.id] || new Array(LG_WEEKS).fill(0))[i - 1] = x.score; }); }
  try { if (c) c.put(key, JSON.stringify(H), 21600); } catch(e){}
  return H;
}
function lgOf_(cur, W, BB, lv){   // BB = H._b (주마다 기준) · lv = 랭킹 단계(0~4, 모르면 -1)
  W = (W || []).slice(0, LG_WEEKS); while (W.length < LG_WEEKS) W.push(0);
  const bar = j=>{ const o = (BB || [])[j]; return o ? (lv >= 0 && o[lv] ? o[lv] : o.a) || LG_MIN : LG_MIN; };
  let st = 0; for (let j = 0; j < W.length; j++){ const a = W[j], b = W[j + 1] || 0; if (a >= bar(j) && a >= LG_KEEP * b) st++; else break; }
  const last = W[0], B0 = bar(0), keep = Math.max(B0, Math.round(last * LG_KEEP)), goal = Math.max(B0, last + 1);
  return {now:cur, last, keep, goal, bar:B0, st, hist:W, win:cur >= goal ? 2 : cur >= keep ? 1 : 0};
}

/* ── (v618) 🏛 명예의 전당 · 🔥 연속 1위 ──
   사용자: 「명예의 전당 · 며칠 연속 1위 · 데일리 30 이 메인」
   · 「명예의 전당」 탭 = 날마다 밤 12시의 1위(종류 day) · 주마다 1~3위(종류 week) — 한 번 적으면 그대로 (scores 가 보관 탭으로 옮겨져도 남음)
   · 연속 1위 = 지금 1위인 아이가 어제·그제… 밤 12시에도 1위였던 날 수 + 오늘 (월요일에 주가 바뀌어도 이어짐)
   · 개근 = 오늘의 30 을 끝까지 푼 날이 며칠 이어졌나 (오늘 아직 안 했으면 어제까지) */
/* ── (v667 · 서버 23) 🔥 오늘의 대결 ──
   사용자: 「조보단 오늘에서」 「애들이 몇 등인지 모르잖아」 → 날마다 0점에서 다시 시작하는 순위 (이번 주 1등이 멀어도 오늘은 누구나 1등 할 수 있게)
   · 오늘 점수 = 오늘 「올린」 공부 점수 (이번 주 점수와 같은 규칙 — weekCore_ 의 dd) · 같으면 먼저 한 아이
   · 🏅 오늘의 상 (오늘 순위에 있는 아이 가운데): 📈 역전왕 = 이번 주 순위보다 오늘 순위가 가장 많이 높은 아이 · 🎯 정확왕 = 오늘 정답률(20문제 넘게) · 📖 단어왕 = 오늘 새로 모은 단어 · 🔥 개근왕 = 연속 공부 날 */
function today_(rows, P, A, H, now, ws){
  const d0 = dayStart_(now), di = Math.round((d0 - ws) / 864e5), key = ymdK_(now);
  const L = A.study.filter(b=>b.dd && b.dd[di] > 0).map(b=>({id:b.id, nick:b.nick, tag:b.tag, ch:b.ch || "", score:b.dd[di], n:b.dn[di], nt:b.nt, wk:b.score}))
    .sort((a, b)=>b.score - a.score || a.nt - b.nt);
  const on = {}; L.forEach((b, i)=>{ on[b.id] = b; b.r = i + 1; });
  const acc = {}, dxB = {}, dxT = {}, dxM = {};
  rows.forEach(r=>{ const t = time_(r[C.date]); if (!t || t > now || P.hide(r)) return; const id = P.id(r); if (!on[id]) return;
    const dx = (P.sharedDev(r) && !String(r[C.own] || "")) ? 0 : (Number(r[C.dex]) || 0);
    if (dx > 0){ if (t < d0) dxB[id] = Math.max(dxB[id] || 0, dx); else { dxT[id] = Math.max(dxT[id] || 0, dx); dxM[id] = Math.min(dxM[id] || 1e9, dx); } }
    if (t < d0) return;
    const rule = String(r[C.rule] || ""); if (String(r[C.diff]) !== "study" || !/^study/.test(rule) || /^study-(battle|raid)/.test(rule) || Number(r[C.clear]) !== 1) return;
    const a = acc[id] || (acc[id] = [0, 0]), rt = Number(r[C.right]) || 0; a[0] += rt; a[1] += rt + (Number(r[C.wrong]) || 0); });
  const aw = {}, put = (k, b, v)=>{ if (b && v > 0 && (!aw[k] || v > aw[k].v)) aw[k] = {nick:b.nick, tag:b.tag, ch:b.ch, v}; };
  const byW = L.slice().sort((a, b)=>b.wk - a.wk || a.nt - b.nt); byW.forEach((b, i)=>put("up", b, (i + 1) - b.r));   // 오늘 한 아이들끼리의 이번 주 순위 − 오늘 순위
  L.forEach(b=>{ const a = acc[b.id]; if (a && a[1] >= 20) put("acc", b, Math.round(a[0] / a[1] * 100));
    if (dxT[b.id]) put("word", b, dxT[b.id] - (b.id in dxB ? dxB[b.id] : dxM[b.id]));
    const n = H && H.attOf ? (H.attOf[b.id] || 0) : 0; if (n >= 2) put("att", b, n); });
  L.forEach(b=>{ delete b.wk; delete b.r; });
  return {key, di, L:L.slice(0, 80), aw};
}
/* ── (v667 · 서버 23) 📊 선생님 랭킹 통계 (report.rk) ──
   사용자: 「주·월 통계치를 나한테 줘야 해 — 누가 1등을 몇 번 했는지 · 며칠 했는지 · 아이들이 몇 문제 했는지」
   · 기간 넷: 이번 주 · 지난주 · 이번 달 · 지난달 (scores 탭에 남아 있는 줄로 셈)
   · d1 하루 1등 = 그날 「오늘의 대결」 1등 (그날 점수를 가장 많이 올린 아이 · 밤 12시가 지난 날만 — 오늘은 아직 안 셈)
   · w1 주 1등 = 그 달에 끝난 주의 오늘의 30 1등 (달 표) · rk = 그 주 순위 (주 표)
   · days 한 날 = 오늘의 30·문법을 한 문제라도 푼 날 수 · q 푼 문제 = 맞힘 + 틀림 (연습 판·끝까지 안 푼 판도 · 배틀·레이드는 뺌) · ok 정답률 % · r 끝까지 푼 판 · sc 그 기간에 올린 랭킹 점수
   · 이름 = 「명단」 탭 이름(내 기기) → 없으면 게임 이름 */
function monthStart_(t, add){ const H9 = 9*3600*1000, k = new Date(t + H9); return Date.UTC(k.getUTCFullYear(), k.getUTCMonth() + (add || 0), 1) - H9; }
function rosterMap_(){ const M = {};
  try { const sh = SpreadsheetApp.openById(SHEET_ID).getSheetByName("명단"); if (!sh) return M;
    sh.getRange(5, 1, 196, 5).getValues().forEach(r=>{ const rc = String(r[0]).trim(), rn = String(r[1]).trim(); if (!rn || !rc) return;   // 게임 이름이 없는 줄 = 공용 패드 → 고른 아이 이름 그대로
      [r[2], r[3], r[4]].forEach(x=>{ const d = String(x).trim(); if (d) M[d] = rn; }); }); } catch(e){}
  return M; }
function rstat_(){
  const now = Date.now(), ws = wsOf_(now), D7 = 7 * 864e5, ms = monthStart_(now, 0), lms = monthStart_(now, -1);
  const PER = [["w0", "이번 주", ws, ws + D7], ["w1", "지난주", ws - D7, ws], ["m0", "이번 달", ms, monthStart_(now, 1)], ["m1", "지난달", lms, ms]];
  const out = {at:now, today:ymdK_(now), per:PER.map(p=>({k:p[0], name:p[1], from:ymdK_(p[2]), to:ymdK_(p[3] - 1), rows:[]}))};
  const sh = sheet_(), last = sh.getLastRow(); if (last < 2) return out;
  const all = sh.getRange(2, 1, last - 1, COLS.length).getValues(), P = people_(all), from = Math.min(wsOf_(lms), ws - D7);
  const rows = all.filter(r=>{ const t = time_(r[C.date]); return t && t >= from - 28 * 864e5 && t <= now; });
  const RM = rosterMap_(), K = {};
  rows.forEach(r=>{ const t = time_(r[C.date]); if (t < from || P.hide(r)) return; const rule = String(r[C.rule] || "");
    if (String(r[C.diff]) !== "study" || !/^study/.test(rule) || /^study-(battle|raid)/.test(rule)) return;
    const nk = plain_(r[C.nick]), id = P.id(r); if (!nk || id === "PLAYER" || /^한양|패드$/.test(nk)) return;
    const rt = Number(r[C.right]) || 0, q = rt + (Number(r[C.wrong]) || 0); if (q <= 0) return;
    const k = K[id] || (K[id] = {n:nk, tag:"", real:"", t:0, d:{}}); if (t >= k.t){ k.n = nk; k.t = t; }
    const tg = P.tag(r); if (tg) k.tag = tg; const rl = RM[String(r[C.dev] || "")]; if (rl) k.real = rl;
    const dk = ymdK_(t), a = k.d[dk] || (k.d[dk] = [0, 0, 0]); a[0] += q; a[1] += rt; if (Number(r[C.clear]) === 1) a[2]++; });
  const DW = {}, WW = {}, DS = {}, WK = {};   // DW[날] = 하루 1등 · WW[주] = 주 1등 · DS[아이][날] = 그날 올린 점수 · WK[주] = 그 주 순위
  for (let w = from; w <= ws; w += D7){ const L = weekCore_(rows, P, w, Math.min(w + D7, now + 1), true).study;
    WK[w] = L.map(b=>b.id); if (w + D7 <= now && L[0]) WW[w] = L[0].id;
    for (let i = 0; i < 7; i++){ const d = w + i * 864e5; if (d > now) break; const dk = ymdK_(d); let top = null;
      L.forEach(b=>{ const v = b.dd ? b.dd[i] : 0; if (v > 0){ (DS[b.id] = DS[b.id] || {})[dk] = v; if (!top || v > top.v) top = {id:b.id, v}; } });
      if (top && d + 864e5 <= now) DW[dk] = top.id; } }
  out.per.forEach((p, pi)=>{ const R = {}, row = id=>R[id] || (R[id] = {d1:0, w1:0, rk:0, days:0, q:0, ok:0, r:0, sc:0}), inP = dk=>dk >= p.from && dk <= p.to;
    Object.keys(K).forEach(id=>Object.keys(K[id].d).forEach(dk=>{ if (!inP(dk)) return; const x = row(id), a = K[id].d[dk]; x.days++; x.q += a[0]; x.ok += a[1]; x.r += a[2]; }));
    Object.keys(DW).forEach(dk=>{ if (inP(dk)) row(DW[dk]).d1++; });
    Object.keys(DS).forEach(id=>Object.keys(DS[id]).forEach(dk=>{ if (inP(dk)) row(id).sc += DS[id][dk]; }));
    if (pi < 2) (WK[PER[pi][2]] || []).forEach((id, i)=>{ row(id).rk = i + 1; });
    else Object.keys(WW).forEach(w=>{ if (inP(ymdK_(Number(w) + D7 - 1))) row(WW[w]).w1++; });
    p.dn = Object.keys(DW).filter(inP).length;   // 1등이 정해진 날 수
    p.rows = Object.keys(R).map(id=>{ const x = R[id], k = K[id] || {n:String(id).replace(/^#/, ""), tag:"", real:""};
      return {n:k.real || k.n, g:k.real && k.real !== k.n ? k.n : "", tag:k.tag || "", d1:x.d1, w1:x.w1, rk:x.rk, days:x.days, q:x.q, ok:x.q ? Math.round(x.ok / x.q * 100) : 0, r:x.r, sc:x.sc}; })
      .sort((a, b)=>b.q - a.q || b.sc - a.sc); });
  /* (v753 P1-D · 서버 v34 — SERVER_V 는 P7 이 올림) 📈 관리 📊 기록: 반 4주 흐름 · 지난주 출석 표 · 그 주 많이 틀린 단어
     이미 읽은 줄(rows · 4주 전 월요일 ≥ from)로 셈 → 시트 읽기 그대로 · per 4개는 그대로 (랭킹 통계 단추 수 그대로)
     wk.ws[i] = i 주 전 월요일 (0 = 이번 주 … 3 = 3주 전) · 주는 월요일에 시작
     rows = 아이마다 {n, g, tag (per 와 같은 이름), days[i] 공부한 날 수, dm[i] 요일 (월 1 · 화 2 · 수 4 · 목 8 · 금 16 · 토 32 · 일 64), q[i] 푼 문제, ok[i] 정답률 %, r[i] 끝까지 푼 판,
       sw[i] 그 주 마지막 Daily 30 판의 Stage (「G5-6 6-2」 — 단어장 칸 「G5-6 Stage 6-2 ★3」에서) · st 가장 최근 Stage · w[i] 그 주 많이 틀린 단어 5개 (문법 판 빼고)}
     · 반은 서버가 모름 → 관리 화면이 명단(/hy/roster) 이름으로 맞춤 */
  const W4 = 4, w4 = ws - (W4 - 1) * D7, KW = {};
  rows.forEach(r=>{ const t = time_(r[C.date]); if (t < w4 || t < from || P.hide(r)) return; const rule = String(r[C.rule] || "");
    if (String(r[C.diff]) !== "study" || !/^study/.test(rule) || /^study-(battle|raid)/.test(rule)) return;
    const nk = plain_(r[C.nick]), id = P.id(r); if (!nk || id === "PLAYER" || /^한양|패드$/.test(nk)) return;
    const rt = Number(r[C.right]) || 0, q = rt + (Number(r[C.wrong]) || 0); if (q <= 0) return;
    const w = wsOf_(t), i = Math.round((ws - w) / D7), d = Math.floor((t - w) / 864e5); if (i < 0 || i >= W4) return;
    const x = KW[id] || (KW[id] = {dm:[0, 0, 0, 0], q:[0, 0, 0, 0], ok:[0, 0, 0, 0], r:[0, 0, 0, 0], sw:["", "", "", ""], swt:[0, 0, 0, 0], st:"", stt:0, mw:[{}, {}, {}, {}]});
    x.dm[i] |= 1 << Math.max(0, Math.min(6, d)); x.q[i] += q; x.ok[i] += rt; if (Number(r[C.clear]) === 1) x.r[i]++;
    if (rule === "study-grammar") return;
    const sm = String(r[C.set] || "").match(/^(.*?)\s*Stage\s+([0-9][0-9-]*)/);
    if (sm){ const sv = (sm[1] + " " + sm[2]).trim().slice(0, 24); if (t >= x.swt[i]){ x.swt[i] = t; x.sw[i] = sv; } if (t >= x.stt){ x.stt = t; x.st = sv; } }
    String(r[C.miss] || "").split(",").forEach(m=>{ m = m.trim().toLowerCase().slice(0, 30); if (m) x.mw[i][m] = (x.mw[i][m] || 0) + 1; }); });
  out.wk = {ws:[0, 1, 2, 3].map(i=>ymdK_(ws - i * D7)), rows:Object.keys(KW).map(id=>{ const x = KW[id], k = K[id] || {n:String(id).replace(/^#/, ""), tag:"", real:""};
      const days = x.dm.map(m=>{ let n = 0; for (let b = 0; b < 7; b++) if (m & (1 << b)) n++; return n; });
      return {n:k.real || k.n, g:k.real && k.real !== k.n ? k.n : "", tag:k.tag || "", days, dm:x.dm, q:x.q, ok:x.q.map((q, i)=>q ? Math.round(x.ok[i] / q * 100) : 0), r:x.r, sw:x.sw, st:x.st,
        w:x.mw.map(M=>Object.keys(M).sort((a, b)=>M[b] - M[a] || (a < b ? -1 : 1)).slice(0, 5))}; })
    .sort((a, b)=>b.q[0] - a.q[0] || (a.n < b.n ? -1 : a.n > b.n ? 1 : 0))};
  return out;
}

const HOF_SHEET = "명예의 전당";
const HOF_COLS = [["kind","종류"], ["key","날짜"], ["cat","분야"], ["rank","순위"], ["id","아이"], ["nick","이름"], ["tag","태그"], ["score","점수"], ["at","적은 때"]];
const HOF_CATS = ["study", "words", "run"];
function hofSheet_(){
  const ss = SpreadsheetApp.openById(SHEET_ID); let sh = ss.getSheetByName(HOF_SHEET);
  if (!sh){ sh = ss.insertSheet(HOF_SHEET); sh.getRange(1, 1, 1, HOF_COLS.length).setValues([HOF_COLS.map(c=>c[1])]); sh.setFrozenRows(1); sh.getRange("B:B").setNumberFormat("@"); sh.getRange("E:G").setNumberFormat("@"); }
  return sh;
}
const ymdK_ = t=>Utilities.formatDate(new Date(t), TZ, "yyyy-MM-dd");
function wsOf_(t){ const H9 = 9*3600*1000, k = new Date(t + H9), back = (k.getUTCDay() + 6) % 7; return Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() - back) - H9; }
function dayStart_(t){ const H9 = 9*3600*1000, k = new Date(t + H9); return Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate()) - H9; }
function hof_(rows, P, A, now, ws){
  const sh = hofSheet_(), last = sh.getLastRow();
  let H = last >= 2 ? sh.getRange(2, 1, last - 1, HOF_COLS.length).getValues().map(r=>({kind:String(r[0]), key:ymd_(r[1]), cat:String(r[2]), rank:Number(r[3]) || 0, id:String(r[4] || ""), nick:String(r[5] || ""), tag:String(r[6] || ""), score:Number(r[7]) || 0})) : [];
  const have = {}; H.forEach(h=>{ have[h.kind + "|" + h.key] = 1; });
  let t0 = 0; rows.forEach(r=>{ const t = time_(r[C.date]); if (t && (!t0 || t < t0)) t0 = t; });
  let add = []; const stamp = new Date(), today0 = dayStart_(now);
  if (t0){
    let budget = 45;                                                       // 한 번에 너무 오래 걸리지 않게 (남은 날은 다음 번에)
    for (let d = dayStart_(t0); d < today0 && budget > 0; d += 864e5){ const key = ymdK_(d); if (have["day|" + key]) continue; budget--;
      const L = weekCore_(rows, P, wsOf_(d), d + 864e5);
      HOF_CATS.forEach(c=>{ const b = L[c][0]; add.push(["day", key, c, b ? 1 : 0, b ? b.id : "", b ? b.nick : "", b ? b.tag : "", b ? b.score : 0, stamp]); }); }
    for (let w = wsOf_(t0); w + 7 * 864e5 <= now && budget > 0; w += 7 * 864e5){ const key = ymdK_(w); if (have["week|" + key]) continue; budget--;
      const L = weekCore_(rows, P, w, w + 7 * 864e5);
      HOF_CATS.forEach(c=>{ const top = L[c].slice(0, 3); if (!top.length) add.push(["week", key, c, 0, "", "", "", 0, stamp]);
        top.forEach((b, i)=>add.push(["week", key, c, i + 1, b.id, b.nick, b.tag, b.score, stamp])); }); }
  }
  if (add.length){ const lock = LockService.getScriptLock();
    try { lock.waitLock(5000); const l2 = sh.getLastRow();
      if (l2 > last){ const got = {}; sh.getRange(last + 1, 1, l2 - last, 2).getValues().forEach(r=>{ got[String(r[0]) + "|" + ymd_(r[1])] = 1; }); add = add.filter(r=>!got[r[0] + "|" + r[1]]); }   // (v621) 두 사람이 동시에 열면 같은 날을 두 번 적던 것
      if (add.length) sh.getRange(l2 + 1, 1, add.length, HOF_COLS.length).setValues(add);
      H = H.concat(add.map(r=>({kind:r[0], key:r[1], cat:r[2], rank:r[3], id:r[4], nick:r[5], tag:r[6], score:r[7]}))); } catch(e){} finally { try { lock.releaseLock(); } catch(_){} } }
  const pick = b=>b ? {id:b.id, nick:b.nick, tag:b.tag, score:b.score} : null;
  const out = {cal:{}, streak:{}, weeks:{}, longest:{}, medals:{}, medalOf:{}, lastRank:{}, bestOf:{}};
  HOF_CATS.forEach(c=>{
    const days = H.filter(h=>h.kind === "day" && h.cat === c).sort((a, b)=>a.key < b.key ? -1 : 1), cur = A[c][0] || null, dayOf = {};
    days.forEach(h=>{ dayOf[h.key] = h; });
    /* 이번 주 월~일: 지난 날 = 그날 밤 12시 1위 · 오늘 = 지금 1위 */
    out.cal[c] = [0,1,2,3,4,5,6].map(i=>{ const d = ws + i * 864e5, key = ymdK_(d); if (d > now) return null; if (d === today0 || key === ymdK_(now)) return cur ? {nick:cur.nick, tag:cur.tag, now:1} : null; const h = dayOf[key]; return h && h.rank ? {nick:h.nick, tag:h.tag} : null; });
    /* 지금 1위의 연속 (오늘 포함) */
    if (cur){ let n = 1; for (let d = today0 - 864e5; ; d -= 864e5){ const h = dayOf[ymdK_(d)]; if (!h || h.id !== cur.id) break; n++; } out.streak[c] = {id:cur.id, nick:cur.nick, tag:cur.tag, n}; }
    /* 가장 오래 1위 (지금 이어지는 것도) */
    const runs = []; let rn = null;
    days.forEach(h=>{ if (h.rank && rn && rn.id === h.id) { rn.n++; rn.end = h.key; } else { if (rn) runs.push(rn); rn = h.rank ? {id:h.id, nick:h.nick, tag:h.tag, n:1, end:h.key} : null; } });
    if (rn) runs.push(rn);
    if (out.streak[c]){ const s = out.streak[c], lastR = runs[runs.length - 1]; if (lastR && lastR.id === s.id && lastR.end === ymdK_(today0 - 864e5)){ lastR.n = s.n; lastR.end = ymdK_(now); lastR.now = 1; } else runs.push({id:s.id, nick:s.nick, tag:s.tag, n:1, end:ymdK_(now), now:1}); }
    out.longest[c] = runs.sort((a, b)=>b.n - a.n || (a.end < b.end ? 1 : -1)).slice(0, 5).map(r=>({nick:r.nick, tag:r.tag, n:r.n, end:r.end, now:r.now || 0}));
    /* 주마다 1~3위 (최근 8주) · 메달 */
    const wk = {}; H.filter(h=>h.kind === "week" && h.cat === c && h.rank).forEach(h=>{ (wk[h.key] = wk[h.key] || [])[h.rank - 1] = h; });
    const keys = Object.keys(wk).sort().reverse();
    out.weeks[c] = keys.slice(0, 8).map(k=>({key:k, top:wk[k].filter(Boolean).map(h=>({nick:h.nick, tag:h.tag, score:h.score}))}));
    const M = {}; keys.forEach(k=>wk[k].forEach((h, i)=>{ if (!h) return; const m = M[h.id] = M[h.id] || {nick:h.nick, tag:h.tag, g:0, s:0, b:0}; m[["g","s","b"][i]]++; }));
    out.medalOf[c] = M; out.medals[c] = Object.keys(M).map(id=>M[id]).sort((a, b)=>(b.g - a.g) || (b.s - a.s) || (b.b - a.b)).slice(0, 5);
    if (c === "study") keys.forEach(k=>wk[k].forEach((h, i)=>{ if (h && (!out.bestOf[h.id] || i + 1 < out.bestOf[h.id].rank)) out.bestOf[h.id] = {rank:i + 1, key:k}; }));
  });
  /* 지난주 오늘의 30 — 모든 아이의 순위 (월요일 발표) */
  out.lastKey = ymdK_(ws - 7 * 864e5);
  if (now - ws < 7 * 864e5){ const LW = weekCore_(rows, P, ws - 7 * 864e5, ws).study; LW.forEach((b, i)=>{ out.lastRank[b.id] = {rank:i + 1, of:LW.length, score:b.score}; }); }
  /* 📅 개근 — 오늘의 30 끝까지 푼 날이 이어진 수 */
  const dd = {}, nm = {};
  rows.forEach(r=>{ if (String(r[C.diff]) !== "study" || P.hide(r)) return; const rule = String(r[C.rule] || ""); if (!/^study/.test(rule) || /^study-(battle|raid)/.test(rule) || Number(r[C.clear]) !== 1) return;
    const t = time_(r[C.date]); if (!t || t < now - 60 * 864e5) return; const id = P.id(r), nk = plain_(r[C.nick]); if (!nk || id === "PLAYER" || /^한양|패드$/.test(nk)) return;
    (dd[id] = dd[id] || {})[ymdK_(t)] = 1; if (!nm[id] || t >= nm[id].t) nm[id] = {t, nick:nk, tag:P.tag(r)}; });
  out.attOf = {}; const att = [];
  Object.keys(dd).forEach(id=>{ let d = dd[id][ymdK_(now)] ? today0 : today0 - 864e5, n = 0; while (dd[id][ymdK_(d)]){ n++; d -= 864e5; } out.attOf[id] = n; if (n >= 2) att.push({nick:nm[id].nick, tag:nm[id].tag, n, today:dd[id][ymdK_(now)] ? 1 : 0}); });
  out.att = att.sort((a, b)=>b.n - a.n).slice(0, 12);
  return out;
}

/* (v221) 단어 수집 랭킹 — 닉네임마다 '도감' 칸의 가장 큰 값 (모든 방식·난이도·공부 기록 포함)
   이번 주 = 이번 주에 기록이 있는 사람만 (값은 그때까지 모은 전체 단어 수) */
/* (v416) 사용자 QA 「분신술」 — 같은 아이가 「토토」(달리기)·「👤토토」(공부)로 두 줄 · 공용 패드에서 한 판 하면 그 패드 단어 수(1·6·17)로 또 한 줄
   → 사람마다 한 줄(태그 → 👤 뗀 이름) · 이번 주 = 이번 주에 기록이 있는 아이, 값 = 지금까지 자기 기기에서 모은 가장 큰 단어 수 (공용 패드의 단어 수는 그 아이 것이 아니라 안 셈) */
function dexRank_(sh, last, since, n, dev){
  const rows = sh.getRange(2, 1, last - 1, COLS.length).getValues();
  const best = {}, P = people_(rows), on = {};
  rows.forEach(r=>{ if (!P.hide(r) && time_(r[C.date]) >= since) on[P.id(r)] = 1; });
  rows.forEach(r=>{
    if (P.hide(r)) return;
    const t = time_(r[C.date]), id = P.id(r); if (!on[id]) return;
    const nick = plain_(r[C.nick]) || "PLAYER", dex = (P.sharedDev(r) && !String(r[C.own] || "")) ? 0 : (Number(r[C.dex]) || 0), tg = P.tag(r);   // (v417) 주인 패드 줄은 셈
    let b = best[id]; if (!b){ b = best[id] = {nick, tag:tg, score:0, title:"", tt:0, nt:0, me:false}; }
    if (t >= b.nt){ b.nick = nick; b.nt = t; }
    if (tg && !b.tag) b.tag = tg;
    if (dex > b.score) b.score = dex;
    if (r[C.char] && t >= (b.ct || 0)){ b.ch = String(r[C.char]); b.ct = t; }   // (v618) 랭킹 얼굴
    if (r[C.title] && t >= b.tt){ b.title = String(r[C.title]); b.tt = t; }
    if (dev && String(r[C.dev]) === dev) b.me = true;
  });
  return Object.keys(best).map(k=>best[k]).filter(b=>b.score>0)
    .sort((a,b)=>b.score - a.score).slice(0, n)
    .map(b=>({nick:b.nick, tag:b.tag, ch:b.ch || "", score:b.score, stage:0, title:b.title, me:b.me}));
}

/* (v416) 랭킹에서 「한 사람」 찾기
   · plain_ = 이름 앞 👤 떼기 (명단에서 고른 이름은 👤 를 붙여 적음)
   · id = 태그(#1234) → 없으면 그 이름에 붙은 태그(이름 하나에 태그가 하나일 때만) → 없으면 👤 뗀 이름(대문자)
   · sharedDev = 그 기기가 공용 패드인가: 달리기 기록에 👤 이름이 있음(공용 패드에서만 그렇게 적힘) 또는 👤 이름이 두 아이 이상
   · hide = 선생님(#0000 · HIDE_NICKS) — 아이 랭킹에서 뺌 */
const HIDE_NICKS = ["영어선생님"];
function plain_(n){ return String(n === undefined || n === null ? "" : n).replace(/^(👤\s*)+/, "").trim(); }
function people_(rows){
  const nameTag = {}, devP = {}, devPad = {};
  rows.forEach(r=>{ const p = plain_(r[C.nick]).toUpperCase(), tg = tag_(r[C.tag]); if (!p || !tg || tg === "0000") return;
    if (!nameTag[p]) nameTag[p] = tg; else if (nameTag[p] !== tg) nameTag[p] = "x"; });   // 같은 이름에 태그가 둘 = 다른 아이 → 이름으로 안 묶음
  const tagOf = r=>{ const tg = tag_(r[C.tag]); if (tg) return tg; const t = nameTag[plain_(r[C.nick]).toUpperCase()]; return t && t !== "x" ? t : ""; };
  const idOf = r=>{ const tg = tagOf(r); return tg ? "#" + tg : (plain_(r[C.nick]).toUpperCase() || "PLAYER"); };
  rows.forEach(r=>{ const d = String(r[C.dev] || ""), nk = String(r[C.nick] || ""); if (!d || nk.indexOf("👤") !== 0) return;
    if (String(r[C.diff]) !== "study") devPad[d] = 1;                 // 달리기 줄에 👤 = 공용 패드 (내 기기 달리기는 기기 이름 그대로)
    (devP[d] = devP[d] || {})[idOf(r)] = 1; });
  return {
    id: idOf, tag: tagOf,
    hide(r){ return tag_(r[C.tag]) === "0000" || HIDE_NICKS.indexOf(plain_(r[C.nick])) >= 0; },
    sharedDev(r){ const d = String(r[C.dev] || ""); return !!d && (!!devPad[d] || Object.keys(devP[d] || {}).length > 1); }
  };
}

/* ── (v222) 원격 조치 ── */
function actSheet_(){
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(ACT_SHEET);
  if (!sh){ sh = ss.insertSheet(ACT_SHEET); sh.setFrozenRows(1); }
  if (sh.getRange(1, 1).getValue() === "") sh.getRange(1, 1, 1, ACT_COLS.length).setValues([ACT_COLS.map(c=>c[1])]);
  return sh;
}
function actId_(r){ return [time_(r[0]), String(r[1]).trim(), String(r[2]).trim(), String(r[3]).trim()].join("|"); }
/* (v789) 「대상」이 이 아이인지 — 모두 · 게임 이름 · 기기 코드 · #0014 · 「#0014 이름」 · 「실명 (게임 이름)」 */
function actHit_(who, N, dev, tg){ const W = who.toUpperCase(); if (W === "모두" || (N && W === N) || (dev && who === dev)) return true;
  const h = who.match(/^#\s*(\d{1,4})(?:\s.*)?$/); if (h) return !!tg && tag_(h[1]) === tg;
  const p = W.match(/[(（]([^()（）]*)[)）]\s*$/); return !!(p && N && p[1].trim() === N); }
/* (v789) 아직 아무도 안 받은 조치 (60일 · 「모두」 빼고 · 맨 뒤 40개) → 관리 🏠 오늘 */
function actsWait_(){ try { const sh = actSheet_(), last = sh.getLastRow(); if (last < 2) return []; const now = Date.now();
    return sh.getRange(2, 1, last - 1, ACT_COLS.length).getValues().filter(r=>{ const w = String(r[1] || "").trim(), t = time_(r[0]); return w && w !== "모두" && ACT_KINDS.indexOf(String(r[2] || "").trim()) >= 0 && !String(r[5] || "").trim() && t && now - t < 60 * 864e5; })
      .slice(-40).map(r=>[time_(r[0]), String(r[1]).trim(), String(r[2]).trim(), String(r[3] || "").trim()]); } catch(e){ return []; } }
function actsFor_(nick, dev, tg){
  const sh = actSheet_(), last = sh.getLastRow(); if (last < 2) return [];
  const rows = sh.getRange(2, 1, last - 1, ACT_COLS.length).getValues(), out = [];
  const N = nick.trim().toUpperCase();
  rows.forEach((r, i)=>{
    const who = String(r[1] || "").trim(), kind = String(r[2] || "").trim();
    if (!who || ACT_KINDS.indexOf(kind) < 0) return;
    if (!actHit_(who, N, dev, tg)) return;
    if (dev && String(r[5] || "").indexOf(dev) >= 0) return;        // 이 기기는 이미 처리함
    if (tg && String(r[5] || "").indexOf("#" + tg + ")") >= 0) return;   // (v744 · 1차 점검 C5) 같은 아이(🔐 계정 태그)가 다른 기기에서 이미 처리함 → 💎 가 기기 수만큼 늘지 않게
    if (!r[0]){ r[0] = new Date(); sh.getRange(i + 2, 1).setValue(r[0]).setNumberFormat("yyyy-mm-dd hh:mm"); }   // 날짜가 비면 지금으로 (같은 줄을 구별하는 열쇠)
    out.push({id:actId_(r), kind, value:String(r[3] || "").trim(), memo:String(r[4] || "").trim()});
  });
  return out;
}
function ackAct_(d){
  const sh = actSheet_(), last = sh.getLastRow(); if (last < 2) return json_({ok:true});
  const rows = sh.getRange(2, 1, last - 1, ACT_COLS.length).getValues();
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    rows.forEach((r, i)=>{ if (actId_(r) !== String(d.id)) return;
      const cell = sh.getRange(i + 2, ACT_COLS.length), prev = String(cell.getValue() || "");
      const tg = tag_(d.tg), tag = txt_(d.nick, 20) + "(" + txt_(d.dev, 20) + (tg ? "#" + tg : "") + ") " + Utilities.formatDate(new Date(), TZ, "MM-dd HH:mm") + (d.res ? " " + txt_(d.res, 40) : "");   // (v744) #태그 — 같은 아이 다른 기기는 다시 안 받음
      if (prev.indexOf(String(d.dev)) < 0) cell.setValue(prev ? prev + "\n" + tag : tag); });
  } catch(err){ return json_({ok:false, err:"busy"}); }
  finally { try { lock.releaseLock(); } catch(_){} }
  return json_({ok:true});
}

/* ── (v225) 이름 기록 ── */
function nameLog_(d){
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(NAME_SHEET);
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (!sh){ sh = ss.insertSheet(NAME_SHEET); sh.setFrozenRows(1); }
    if (sh.getRange(1, NAME_COLS.length).getValue() === "") sh.getRange(1, 1, 1, NAME_COLS.length).setValues([NAME_COLS.map(c=>c[1])]);   // (v404) 태그 칸 머리
    sh.appendRow(NAME_COLS.map(([k])=> k === "date" ? new Date() : k === "tag" ? (tag_(d.tag) ? "#" + tag_(d.tag) : "") : txt_(d[k], 30)));
    sh.getRange(sh.getLastRow(), 1).setNumberFormat("yyyy-mm-dd hh:mm");
  } catch(err){ return json_({ok:false, err:"busy"}); }
  finally { try { lock.releaseLock(); } catch(_){} }
  return json_({ok:true});
}

/* ── (v404) 🏷 태그 ── */
function tag_(v){ const s = String(v === undefined || v === null ? "" : v).replace(/^#/, "").trim(); return /^\d{1,4}$/.test(s) ? ("0000" + s).slice(-4) : ""; }
function tagSheet_(){
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(TAG_SHEET);
  if (!sh){ sh = ss.insertSheet(TAG_SHEET); sh.setFrozenRows(1); }
  if (sh.getRange(1, 1).getValue() === ""){
    sh.getRange(1, 1, 1, TAG_COLS.length).setValues([TAG_COLS.map(c=>c[1])]).setFontWeight("bold");
    sh.getRange("A:A").setNumberFormat("@");
    const seed = [[TAG_ME, "", "", "", "", "", "나 (선생님) — 관리 화면 「이 기기 = #0000」"]].concat(TAG_PADS.map((t, i)=>[t, "", "", "", "", "", "공용 패드 " + (i + 1)]));
    sh.getRange(2, 1, seed.length, TAG_COLS.length - 1).setValues(seed);
    rlvRule_(sh);
  }
  if (sh.getRange(1, 8).getValue() === ""){   // (v631) 예전 시트 = 「랭킹 단계」 칸을 뒤에 붙임 + 고르기 목록
    sh.getRange(1, 8).setValue("랭킹 단계").setFontWeight("bold");
    rlvRule_(sh);
  }
  return sh;
}
function rlvRule_(sh){ try { sh.getRange("H2:H").setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(RLV_LIST, true).setAllowInvalid(true).setHelpText("정한 단계보다 쉬운 책으로 한 공부·달리기는 랭킹에 안 들어가요 (높은 단계는 들어감) · 빈칸·자동 = 최근 4주에 가장 많이 푼 학년 · 빼기 = 랭킹에 안 나옴").build()); } catch(e){} }
/* (v631) 🏆 랭킹 단계 — 사용자: 「애들이 위로 등급이 올라가는 건 좋아도 아래 걸 하는 걸 방지」
   「태그」 탭 H칸 = 자동(빈칸) · 유치원 · G1-2 · G3-4 · G5-6 · 중등 · 빼기 → { "#0012": 2, "#0013": "x" } */
const RLV_LIST = ["자동", "유치원", "G1-2", "G3-4", "G5-6", "중등", "빼기"];
function rlvOf_(v){ const s = String(v || "").trim(); if (!s || s === "자동") return null; if (/^빼|^제외|^x$/i.test(s)) return "x"; const i = LV_NM.indexOf(s); if (i >= 0) return i; const j = LV_S_(s); return j >= 0 ? j : null; }
let RLV_ = null;
function rankLv_(){ if (RLV_) return RLV_; RLV_ = {}; try { tagRows_(tagSheet_()).forEach(r=>{ const tg = tag_(r[0]), v = rlvOf_(r[7]); if (tg && v !== null) RLV_["#" + tg] = v; }); } catch(e){} return RLV_; }
function tagLv_(d){
  const lv = String(d.lv || "").trim(); if (RLV_LIST.indexOf(lv) < 0) return json_({ok:false, err:"lv"});
  const want = (Array.isArray(d.tags) ? d.tags : [d.tag]).map(tag_).filter(t=>t && t !== "0000"); if (!want.length) return json_({ok:false, err:"tag"});
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sh = tagSheet_(), rows = tagRows_(sh); let n = 0;
    rows.forEach((r, i)=>{ if (want.indexOf(tag_(r[0])) >= 0){ sh.getRange(i + 2, 8).setValue(lv === "자동" ? "" : lv); n++; } });
    try { CacheService.getScriptCache().removeAll(["board_v4", "lg2_" + weekStart_()]); } catch(e){}   // 랭킹에 바로 · (v635) 나의 리그 지난 주들도 다시
    RLV_ = null;
    return json_({ok:n > 0, n, err:n ? "" : "none"});
  } catch(err){ return json_({ok:false, err:"busy"}); }
  finally { try { lock.releaseLock(); } catch(_){} }
}
/* 아이마다 지금 자동 단계(최근 4주 오늘의 30 에서 가장 많이 푼 학년) — 관리 화면에 「자동(G3-4)」로 */
function autoLv_(){ const out = {}; try { const sh = sheet_(), last = sh.getLastRow(); if (last < 2) return out; const rows = sh.getRange(2, 1, last - 1, COLS.length).getValues(), P = people_(rows), cut = Date.now() - 28 * 864e5, LC = {};
    rows.forEach(r=>{ const t = time_(r[C.date]); if (!t || t < cut || String(r[C.diff] || "") !== "study") return; const lv = LV_S_(String(r[C.set] || "")); if (lv < 0) return; const id = P.id(r); (LC[id] = LC[id] || [0,0,0,0,0])[lv]++; });
    Object.keys(LC).forEach(id=>{ let b = -1, n = 0; LC[id].forEach((c, l)=>{ if (c > 0 && c >= n){ n = c; b = l; } }); if (b >= 0) out[id] = LV_NM[b]; }); } catch(e){} return out; }
/* (v404b) 기기 칸에 여러 기기 (쉼표·띄어쓰기로) — 한 아이가 기기 여러 대 · 선생님 기기 2대도 #0000 하나 */
function devs_(v){ return String(v || "").split(/[\s,]+/).map(x=>x.trim()).filter(x=>x); }
function tagRows_(sh){ const last = sh.getLastRow(); return last < 2 ? [] : sh.getRange(2, 1, last - 1, TAG_COLS.length).getValues(); }
/* 이 기기 태그 — 있으면 그대로(지금 이름·마지막 날만 고침) · 없으면: 공용 패드 = 0001~0005 중 빈 것 · 아이 = 지금 가장 큰 번호 + 1 (0006 부터) · 이름이 없으면 안 줌 */
function tagFor_(d){
  const dev = txt_(d.dev, 30), nick = txt_(d.nick, 20);
  if (!dev) return json_({ok:false, err:"dev"});
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sh = tagSheet_(), rows = tagRows_(sh), now = new Date();
    for (let i = 0; i < rows.length; i++){
      if (devs_(rows[i][1]).indexOf(dev) < 0) continue;
      const tg = tag_(rows[i][0]);
      if (nick && String(rows[i][3]) !== nick) sh.getRange(i + 2, 4).setValue(nick);
      sh.getRange(i + 2, 6).setValue(now).setNumberFormat("yyyy-mm-dd hh:mm");
      return json_({ok:true, tag:tg, v:SERVER_V});
    }
    if (!nick || /^PLAYER$/i.test(nick)) return json_({ok:false, err:"noname"});   // 이름을 정해야 태그가 생김
    let row = -1, tg = "";
    if (d.pad){ for (let i = 0; i < rows.length; i++){ const t = tag_(rows[i][0]); if (TAG_PADS.indexOf(t) >= 0 && !devs_(rows[i][1]).length){ row = i + 2; tg = t; break; } }
      if (row < 0) return json_({ok:false, err:"nopad"}); }
    else { let mx = TAG_FIRST_KID - 1; rows.forEach(r=>{ const t = Number(tag_(r[0])); if (t > mx) mx = t; }); if (mx >= 9999) return json_({ok:false, err:"full"});
      tg = ("0000" + (mx + 1)).slice(-4); row = sh.getLastRow() + 1; sh.getRange(row, 1).setNumberFormat("@").setValue(tg); }
    sh.getRange(row, 2, 1, 5).setValues([[dev, nick, nick, now, now]]); sh.getRange(row, 5, 1, 2).setNumberFormat("yyyy-mm-dd hh:mm");
    return json_({ok:true, tag:tg, v:SERVER_V, made:true});
  } catch(err){ return json_({ok:false, err:"busy"}); }
  finally { try { lock.releaseLock(); } catch(_){} }
}
/* 선생님: 이 기기를 그 태그에 더함 (#0000 = 나 · 아이가 새 기기를 쓰면 그 아이 태그에) — 그 기기는 다른 태그 줄에서 빠짐 · 원래 기기들은 그대로 */
function tagSet_(tg, dev, d){
  if (!tg) return json_({ok:false, err:"tag"}); if (!dev) return json_({ok:false, err:"dev"});
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const sh = tagSheet_(), rows = tagRows_(sh); let hit = -1;
    rows.forEach((r, i)=>{ const t = tag_(r[0]), L = devs_(r[1]); if (t === tg) hit = i; else if (L.indexOf(dev) >= 0) sh.getRange(i + 2, 2).setValue(L.filter(x=>x !== dev).join(", ")); });
    if (hit < 0) return json_({ok:false, err:"none"});
    const L = devs_(rows[hit][1]); if (L.indexOf(dev) < 0) L.push(dev); hit += 2;
    sh.getRange(hit, 2).setValue(L.join(", ")); if (d && d.nick) sh.getRange(hit, 4).setValue(txt_(d.nick, 20));
    sh.getRange(hit, 6).setValue(new Date()).setNumberFormat("yyyy-mm-dd hh:mm");
    return json_({ok:true, tag:tg});
  } catch(err){ return json_({ok:false, err:"busy"}); }
  finally { try { lock.releaseLock(); } catch(_){} }
}
function tagList_(auto){ const A = auto ? autoLv_() : {}; return tagRows_(tagSheet_()).map(r=>({tag:tag_(r[0]), dev:devs_(r[1]).join(", "), first:String(r[2] || ""), nick:String(r[3] || ""), at:time_(r[5]), memo:String(r[6] || ""), rlv:String(r[7] || ""), auto:A["#" + tag_(r[0])] || ""})).filter(x=>x.tag); }

/* ── (v264) 공지 ── */
function noticeSheet_(){
  const ss = SpreadsheetApp.openById(SHEET_ID);
  let sh = ss.getSheetByName(NOTICE_SHEET);
  if (!sh){ sh = ss.insertSheet(NOTICE_SHEET); sh.setFrozenRows(1); sh.setColumnWidth(2, 420); }
  if (sh.getRange(1, 1).getValue() === "") sh.getRange(1, 1, 1, NOTICE_COLS.length).setValues([NOTICE_COLS.map(c=>c[1])]).setFontWeight("bold");
  return sh;
}
function ymd_(v){ const t = time_(v); return t ? Utilities.formatDate(new Date(t), TZ, "yyyy-MM-dd") : String(v||"").trim(); }
function noticeId_(r){ return String(r[5] || "").trim() || ("n" + time_(r[0])); }
/* 지금 보이는 공지 — 보이기가 '끄기'가 아니고, 끝나는 날이 오늘이거나 그 뒤 (최신 10개) */
function notices_(){
  const sh = noticeSheet_(), last = sh.getLastRow(); if (last < 2) return [];
  const rows = sh.getRange(2, 1, last - 1, NOTICE_COLS.length).getValues(), today = Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd"), out = [];
  rows.forEach((r, i)=>{
    const text = String(r[1] || "").trim(); if (!text) return;
    if (String(r[2] || "").trim() === "끄기") return;
    const until = r[3] ? ymd_(r[3]) : ""; if (until && until < today) return;
    if (!r[0]){ r[0] = new Date(); sh.getRange(i + 2, 1).setValue(r[0]).setNumberFormat("yyyy-mm-dd hh:mm"); }   // 직접 적은 줄 — 날짜가 번호가 된다
    out.push({id:noticeId_(r), text:text.slice(0, 300), date:Utilities.formatDate(new Date(time_(r[0])), TZ, "M월 d일"), until, t:time_(r[0])});
  });
  return out.sort((a,b)=>b.t - a.t).slice(0, 10).map(n=>({id:n.id, text:n.text, date:n.date, until:n.until}));
}
/* 여러 줄 글 (공지) — 줄바꿈은 남기고 수식으로 시작하지 않게 */
function txtMulti_(v, n){
  let s = (v === undefined || v === null) ? "" : String(v).replace(/\r/g,"").replace(/\t/g," ").trim().slice(0, n||300);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}
/* (v419) 🔐 선생님 기기 등록 — 열쇠(ADMIN_KEY)가 맞으면 Firebase /hy/teachers/<uid> 에 적음
   스크립트 속성 FB_SECRET = Firebase 콘솔 → 프로젝트 설정 → 서비스 계정 → 데이터베이스 비밀번호(Database secrets) · FB_DB = 데이터베이스 주소(없으면 아시아) */
function fbTeacher_(d){
  const P = PropertiesService.getScriptProperties(), sec = (String(P.getProperty("FB_SECRET") || "").trim() || null), db = (String(P.getProperty("FB_DB") || "").trim().replace(/\/+$/, "") || "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app");
  const uid = String(d.uid || ""); if (!/^[A-Za-z0-9]{10,40}$/.test(uid)) return json_({ok:false, err:"uid"});
  if (!sec) return json_({ok:false, err:"FB_SECRET 없음"});
  const r = UrlFetchApp.fetch(db + "/hy/teachers/" + uid + ".json?auth=" + encodeURIComponent(sec), {method:"put", contentType:"application/json", payload:JSON.stringify({at:Date.now(), n:txt_(d.nick, 20)}), muteHttpExceptions:true});
  return json_({ok:r.getResponseCode() === 200, err:r.getResponseCode() === 200 ? "" : "firebase " + r.getResponseCode()});
}
/* 선생님 관리 화면 — 스크립트 속성 ADMIN_KEY 와 같은 열쇠만 */
/* (v722) 🔐 선생님 기기 연결 — 사용자: 「관리 비밀번호는 안 바꿀게」 (예전 비밀번호 확인 값이 공개 저장소 기록에 남아 있어서 비밀번호에서 만든 열쇠는 언제든 다시 만들 수 있음)
   → 기기마다 무작위 열쇠(서버엔 SHA-256 값만 · 스크립트 속성 ADMIN_DEV) · 연결된 기기에서 「6자리 코드」(10분 · 한 번) → 새 기기가 그 코드로 열쇠를 받음
   · 옛 열쇠(ADMIN_KEY)는 「옛 열쇠 끄기」(ADMIN_LEGACY_OFF=1) 전까지 그대로 됨 · 틀린 열쇠·코드는 10분에 12번 넘으면 잠깐 막음 (아무나 계속 시도하지 못하게) */
function hex_(s){ return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8).map(b=>((b<0?b+256:b).toString(16)).padStart(2,"0")).join(""); }
function admDevs_(){ try { const L = JSON.parse(PropertiesService.getScriptProperties().getProperty("ADMIN_DEV") || "[]"); return Array.isArray(L) ? L : []; } catch(e){ return []; } }   // ⚠ 이름 주의: devs_(v) 는 태그 칸 기기 목록 (v404)
function devSave_(L){ PropertiesService.getScriptProperties().setProperty("ADMIN_DEV", JSON.stringify(L.slice(-12))); }
function devEdit_(fn){ const lk = LockService.getScriptLock(); try { lk.waitLock(8000); } catch(e){ return null; } try { const L = admDevs_(), r = fn(L); if (r !== false) devSave_(L); return r; } finally { lk.releaseLock(); } }   // 두 기기가 동시에 바꿔도 목록이 안 날아가게
function code6_(){ return String(parseInt(Utilities.getUuid().replace(/-/g, "").slice(0, 12), 16) % 1000000).padStart(6, "0"); }
function badHit_(){ try { const c = CacheService.getScriptCache(), n = (+(c.get("bad_tk") || 0)) + 1; c.put("bad_tk", String(n), 600); return n; } catch(e){ return 0; } }
function badWait_(){ try { return (+(CacheService.getScriptCache().get("bad_tk") || 0)) >= 12; } catch(e){ return false; } }
function keyWho_(tk){ tk = String(tk || ""); if (!tk) return null; const P = PropertiesService.getScriptProperties(), want = P.getProperty("ADMIN_KEY");
  if (want && tk === want && P.getProperty("ADMIN_LEGACY_OFF") !== "1") return {legacy:true};
  const L = admDevs_(); if (!L.length) return null;   // 연결된 기기가 없으면 해시도 안 함
  const h = hex_("hyeng-dev:" + tk), i = L.findIndex(x=>x && x.h === h); return i >= 0 ? {i, dev:L[i]} : null; }
function pairUse_(d){ if (badWait_()) return json_({ok:false, err:"wait"});
  const code = String(d.code || "").replace(/\D/g, ""), c = CacheService.getScriptCache();
  if (code.length !== 6 || c.get("pair_" + code) !== "1"){ badHit_(); return json_({ok:false, err:"badcode"}); }
  c.remove("pair_" + code); const tk = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
  if (devEdit_(L=>{ L.push({h:hex_("hyeng-dev:" + tk), n:txt_(d.n, 30) || "선생님 기기", at:Date.now()}); return true; }) === null) return json_({ok:false, err:"busy"});
  return json_({ok:true, v:SERVER_V, tk}); }
function teacher_(d){
  const P = PropertiesService.getScriptProperties(), want = P.getProperty("ADMIN_KEY");
  if (!want && !admDevs_().length) return json_({ok:false, err:"nokey"});
  const who = keyWho_(d.tk); if (!who){ if (badWait_()) return json_({ok:false, err:"wait"}); badHit_(); return json_({ok:false, err:"badkey"}); }   /* 맞는 열쇠는 막지 않음 (남이 일부러 틀려서 선생님을 못 들어오게 하지 못하게) */
  if (who.dev && Date.now() - (who.dev.u || 0) > 864e5) devEdit_(L=>{ const x = L.find(y=>y && y.h === who.dev.h); if (!x) return false; x.u = Date.now(); return true; });   // 마지막으로 쓴 날 (하루 한 번만 적음)
  if (d.type === "check") return json_({ok:true, v:SERVER_V, legacy:!!who.legacy, off:P.getProperty("ADMIN_LEGACY_OFF") === "1", devs:admDevs_().length});
  if (d.type === "pairSelf"){ if (!who.legacy) return json_({ok:false, err:"notlegacy"});   // 첫 선생님 기기 하나만 옛 열쇠로 바로 연결 (그 뒤로는 연결된 기기의 6자리 코드로만 — 옛 열쇠를 아는 남이 기기를 몰래 더하지 못하게)
    const tk = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "");
    const r = devEdit_(L=>{ if (L.length) return "has"; L.push({h:hex_("hyeng-dev:" + tk), n:txt_(d.n, 30) || "선생님 기기", at:Date.now()}); return true; });
    return r === true ? json_({ok:true, v:SERVER_V, tk}) : json_({ok:false, err:r || "busy"}); }
  if (d.type === "pairMake"){ if (!who.dev) return json_({ok:false, err:"notme"}); const code = code6_(); CacheService.getScriptCache().put("pair_" + code, "1", 600); return json_({ok:true, v:SERVER_V, code, ttl:600}); }
  if (d.type === "devList") return json_({ok:true, v:SERVER_V, list:admDevs_().map((x, i)=>({i, n:x.n, at:x.at, u:x.u || 0, me:who.dev ? i === who.i : false})), legacy:!!who.legacy, off:P.getProperty("ADMIN_LEGACY_OFF") === "1"});
  if (d.type === "devDel"){ const off = P.getProperty("ADMIN_LEGACY_OFF") === "1", i = +d.i;
    const r = devEdit_(L=>{ if (!(i >= 0 && i < L.length)) return "i"; if (off && L.length <= 1) return "last"; L.splice(i, 1); return true; });   // 옛 열쇠를 껐으면 마지막 기기는 못 뺌 (아무도 못 들어오게 되니까)
    return r === true ? json_({ok:true, v:SERVER_V}) : json_({ok:false, err:r || "busy"}); }
  if (d.type === "legacyOff"){ if (d.on && !admDevs_().length) return json_({ok:false, err:"nodev"}); if (d.on && !who.dev) return json_({ok:false, err:"notme"});   // 연결된 기기에서만 끄기 (끄자마자 이 기기가 막히지 않게)
    if (d.on) P.setProperty("ADMIN_LEGACY_OFF", "1"); else P.deleteProperty("ADMIN_LEGACY_OFF"); return json_({ok:true, v:SERVER_V, off:!!d.on}); }
  if (d.type === "report") return json_({ok:true, v:SERVER_V, at:Date.now(), rep:report_()});   // (v306) 우리 반 — 시트 요약 탭을 보이는 그대로
  if (d.type === "tags") return json_({ok:true, v:SERVER_V, list:tagList_(true)});
  if (d.type === "tagLv") return tagLv_(d);                                                         // (v631) 🏆 랭킹 단계 바꾸기                                 // (v404) 🏷 태그 목록
  if (d.type === "tagMe" || d.type === "tagSet") return tagSet_(d.type === "tagMe" ? TAG_ME : tag_(d.tag), String(d.dev || ""), d);
  if (d.type === "nowMsg") return nowMsg_(d);                                                       // (v754 P7 · F7) 💬 선생님 말 💎+5 = 서버가 셈(한 아이 하루 3번)
  if (/^chat/.test(d.type)) return chatT_(d);                                                      // (v748) 💬 아이들 채팅 (선생님)
  if (/^acct/.test(d.type)) return acctT_(d);                                                     // (v723) 🔐 아이 계정 (선생님)
  if (d.type === "fbTeacher") return fbTeacher_(d);                                                // (v419) 🔐 Firebase 선생님 기기
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    if (d.type === "notice"){
      const text = txtMulti_(d.text, 300); if (!text) return json_({ok:false, err:"empty"});
      const days = Math.max(0, Math.min(60, Math.round(Number(d.days) || 0)));
      const until = days ? Utilities.formatDate(new Date(Date.now() + (days - 1) * 864e5), TZ, "yyyy-MM-dd") : "";
      const sh = noticeSheet_(), now = new Date();
      sh.appendRow([now, text, "켜기", until ? "'" + until : "", txt_(d.dev, 20), "n" + now.getTime()]);
      sh.getRange(sh.getLastRow(), 1).setNumberFormat("yyyy-mm-dd hh:mm");
      return json_({ok:true});
    }
    if (d.type === "noticeOff"){
      const sh = noticeSheet_(), last = sh.getLastRow(); if (last < 2) return json_({ok:false, err:"none"});
      const rows = sh.getRange(2, 1, last - 1, NOTICE_COLS.length).getValues(); let hit = 0;
      rows.forEach((r, i)=>{ if (noticeId_(r) === String(d.id)){ sh.getRange(i + 2, 3).setValue("끄기"); hit++; } });
      return json_({ok:hit > 0, err:hit ? "" : "none"});
    }
    if (d.type === "actAdd"){
      const kind = String(d.kind || "").trim(); if (ACT_KINDS.indexOf(kind) < 0) return json_({ok:false, err:"kind"});
      const who = txt_(d.who, 40); if (!who) return json_({ok:false, err:"who"});
      const sh = actSheet_(), now = new Date();
      sh.appendRow([now, who, kind, txt_(d.value, 40), txt_(d.memo, 60), ""]);
      sh.getRange(sh.getLastRow(), 1).setNumberFormat("yyyy-mm-dd hh:mm");
      return json_({ok:true});
    }
  } catch(err){ return json_({ok:false, err:"busy"}); }
  finally { try { lock.releaseLock(); } catch(_){} }
  return json_({ok:false, err:"type"});
}

/* ── (v723 · 서버 v27) 🔐 아이 계정 — 사용자: 「아이디 + 생일 6자리 비밀번호 · 넷플릭스처럼 · 처음 쓰는 기기는 선생님 승인 · 같은 반 같은 이름 막기 · 출입증 A(지금 열쇠로)」
   · 시트 「계정」 탭(비공개 시트) — 비밀번호·생일은 그대로 적지 않고 HMAC 값만 (서버 비밀 PEPPER = 스크립트 속성, 처음 쓸 때 저절로 만듦)
   · 로그인 성공 → 출입증 = Firebase 옛 방식 토큰(JWT HS256 · FB_SECRET 으로 서명 · uid k_… · dk = 기기 코드 · 7일) → 기기가 /kacct/<uid> 를 읽고 씀 (규칙: 내 uid + /kdev 에 내 기기)
   · 틀림: 계정마다 5번 → 5분 · 10번 → 선생님이 풀기 · 모르는 아이디는 10분에 60번 넘으면 잠깐 막기
   · 처음 보는 기기: 그 아이 태그 칸에 이미 있던 기기(예전부터 그 아이 기기) · 「승인 없이 기간」 안 = 바로 · 아니면 선생님 승인 기다림 */
const AC_SHEET = "계정";
const AC_COLS = [["uid","계정 번호"], ["id","아이디"], ["n","게임 이름"], ["t","반"], ["rid","명단 번호"], ["pk","비밀번호"], ["salt","소금"], ["ph","비밀번호 값"], ["bh","생일 값"], ["bt","생일 표"],
  ["fails","틀린 수"], ["lock","잠김 끝"], ["devs","기기"], ["pend","승인 기다림"], ["made","만든 날"], ["last","마지막 로그인"], ["st","상태"], ["memo","메모"],["tag","태그"],["f","얼굴"]];   /* (v32) 얼굴 = 고른 캐릭터 번호 (학원 패드 얼굴 목록) */
const AI = {}; AC_COLS.forEach(([k], i)=>{ AI[k] = i; });
const AC_TOK_DAYS = 7, AC_DEV_MAX = 6, AC_PEND_MAX = 3, AC_ID_RE = /^[a-z]{3,12}$/,   /* (v742) 아이디 영어 소문자 3~12글자 (전 3~8) */ AC_RESERVED = ["admin","teacher","guest","test","root","hyeng","staff"];
const AC_STAFF = /선\s*생\s*님|쌤|관\s*리\s*자|운\s*영\s*자|원\s*장\s*님|teacher|admin|staff|manager|gm\b/i;
function acSheet_(){ const ss = SpreadsheetApp.openById(SHEET_ID); let sh = ss.getSheetByName(AC_SHEET);
  if (!sh){ sh = ss.insertSheet(AC_SHEET); sh.getRange(1, 1, 1, AC_COLS.length).setValues([AC_COLS.map(c=>c[1])]); sh.setFrozenRows(1); try { sh.setTabColor("#6a3fd0"); } catch(e){} }
  else if (String(sh.getRange(1, AC_COLS.length).getValue()) === "") sh.getRange(1, 1, 1, AC_COLS.length).setValues([AC_COLS.map(c=>c[1])]);   // (v28) 새 칸(태그) 머리글
  return sh; }
function acPepper_(){ const P = PropertiesService.getScriptProperties(); let p = P.getProperty("ACCT_PEPPER"); if (!p){ p = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""); P.setProperty("ACCT_PEPPER", p); } return p; }
function acMac_(s){ return Utilities.computeHmacSha256Signature(String(s), acPepper_()).map(b=>((b < 0 ? b + 256 : b).toString(16)).padStart(2, "0")).join(""); }
function acPw_(salt, pw){ return acMac_("pw:" + salt + ":" + pw); }
function acRnd_(n){ return (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, "").slice(0, n || 32); }
function acJ_(v, d){ try { const o = JSON.parse(String(v || "")); return o == null ? d : o; } catch(e){ return d; } }
function acNk_(s){ return String(s || "").replace(/^👤\s*/, "").replace(/\s+/g, "").toLowerCase(); }
function acBirthOk_(s){ s = String(s || ""); if (!/^\d{6}$/.test(s)) return false; const m = +s.slice(2, 4), d = +s.slice(4, 6); return m >= 1 && m <= 12 && d >= 1 && d <= 31; }
/* (v748 · 서버 v31) 사용자: 「아이들 비밀번호는 영어까지 섞을 수 있어야 · 유치부도 그냥 자판 형식으로」 → 영어 소문자·숫자 6~12글자 (생일 6자리도 그대로 들어감)
   쓸 수 없는 것: 같은 글자만 · 차례(123456 · abcdef · qwerty …) · 되풀이 몇 가지 · (acPwWhy_) 생일 · 내 아이디 */
const AC_PW_RE = /^[a-z0-9]{6,12}$/, AC_PW_BAD = ["123456","654321","012345","543210","1234567","12345678","123456789","1234567890","abcdef","abcdefg","abcdefgh","qwerty","qwerty12","asdfgh","zxcvbn","123123","121212","112233","abc123","password","iloveyou","000000"];
function acPwOk_(s){ s = String(s || "").toLowerCase(); if (!AC_PW_RE.test(s)) return false; if (/^(.)\1+$/.test(s)) return false; return AC_PW_BAD.indexOf(s) < 0; }
function acPwWhy_(pw, a, r){ pw = String(pw || "").toLowerCase(); if (!AC_PW_RE.test(pw)) return "len"; if (!acPwOk_(pw)) return "easy";
  if (pw === String(a.id || "").toLowerCase()) return "id";
  if (r && acPw_(String(r[AI.salt]), pw) === String(r[AI.bh])) return "birth"; return ""; }
/* 유치부 계정인지 — 반 구분(/hy/roster/t/<반>/g = k) · 안 정한 반은 이름으로 짐작 (게임 Teams.grpT 와 같은 뜻) */
function acKinder_(a){ if (!a || !a.t) return false; const R = acFbGet_("/hy/roster/t/" + encodeURIComponent(a.t)); const x = (R.ok && R.v) || null; if (!x) return false;
  if (x.g === "k") return true; if (x.g === "e" || x.g === "m") return false; return /유치|씨앗|킨더|새싹반|kinder|seed|🧸|🌰/i.test(String(x.e || "") + " " + String(x.n || "")); }
function acRows_(){ const sh = acSheet_(), last = sh.getLastRow(); const rows = last < 2 ? [] : sh.getRange(2, 1, last - 1, AC_COLS.length).getValues(); return {sh, rows}; }
function acObj_(r){ return {uid:String(r[AI.uid]), id:String(r[AI.id]), n:String(r[AI.n]), t:String(r[AI.t] || ""), rid:String(r[AI.rid] || ""), pk:String(r[AI.pk] || ""),
  fails:Number(r[AI.fails]) || 0, lock:Number(r[AI.lock]) || 0, devs:acJ_(r[AI.devs], []), pend:acJ_(r[AI.pend], []), made:time_(r[AI.made]), last:time_(r[AI.last]), st:String(r[AI.st] || ""), tag:tag_(r[AI.tag]), f:acF_(r[AI.f])}; }
function acF_(v){ const s = String(v == null ? "" : v).trim(); if (!/^\d{1,2}$/.test(s)) return -1; const n = +s; return n >= 0 && n < 20 ? n : -1; }
function acPut_(sh, i, r){ sh.getRange(i + 2, 1, 1, AC_COLS.length).setValues([r]); }
function acFind_(rows, k, v){ for (let i = 0; i < rows.length; i++) if (String(rows[i][AI[k]]) === String(v)) return i; return -1; }
/* (v35 · 2차 D closed_id_reuse) 아이디로 찾을 때는 안 닫힌 줄 먼저 — 졸업(닫힌) 줄과 같은 아이디가 있어도 지금 쓰는 계정으로 */
function acFindId_(rows, id){ let c = -1; for (let i = 0; i < rows.length; i++) if (String(rows[i][AI.id]) === String(id)){ if (String(rows[i][AI.st]) !== "closed") return i; if (c < 0) c = i; } return c; }
function acLocked_(fn){ const lk = LockService.getScriptLock(); try { lk.waitLock(15000); } catch(e){ return json_({ok:false, err:"busy"}); } try { return fn(); } finally { try { lk.releaseLock(); } catch(_){} } }
function acB64_(x){ return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ""); }
function acTok_(uid, dk, r){ const sec = (String(PropertiesService.getScriptProperties().getProperty("FB_SECRET") || "").trim() || null); if (!sec) return null;
  const now = Math.floor(Date.now() / 1000), exp = now + AC_TOK_DAYS * 86400;
  const h = acB64_(JSON.stringify({typ:"JWT", alg:"HS256"})), p = acB64_(JSON.stringify({v:0, iat:now, exp:exp, d:Object.assign({uid:uid, dk:dk}, /^[\w-]{1,40}$/.test(String(r || "")) ? {r:String(r)} : {})}));   /* (v754 P7 7-2a) d.r = 명단 번호 — 7-3 ③(명단 번호 칸 auth.r === $k) 준비 · 이번 규칙은 안 씀 */
  return {tok:h + "." + p + "." + acB64_(Utilities.computeHmacSha256Signature(h + "." + p, sec)), exp:exp * 1000}; }
/* (v27b) AC_FBC = 마지막 Firebase 쓰기 결과 (200 · 401 = FB_SECRET 이 안 맞음 · "nosec" = 스크립트 속성에 없음 · "err") — 실패를 「됐어요」로 돌려주지 않게 */
let AC_FBC = "";
function acFb_(path, val){ const P = PropertiesService.getScriptProperties(), sec = (String(P.getProperty("FB_SECRET") || "").trim() || null), db = (String(P.getProperty("FB_DB") || "").trim().replace(/\/+$/, "") || "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"); if (!sec){ AC_FBC = "nosec"; return false; }
  try { const r = UrlFetchApp.fetch(db + path + ".json?auth=" + encodeURIComponent(sec), val === null ? {method:"delete", muteHttpExceptions:true} : {method:"put", contentType:"application/json", payload:JSON.stringify(val), muteHttpExceptions:true}); AC_FBC = r.getResponseCode(); return AC_FBC === 200; } catch(e){ AC_FBC = "err"; return false; } }
/* (v34 · v753 P1 고침) 여러 칸만 바꾸기(PATCH · null = 그 칸 지움) — 같은 자리의 다른 칸은 그대로 */
function acFbPatch_(path, obj){ const P = PropertiesService.getScriptProperties(), sec = (String(P.getProperty("FB_SECRET") || "").trim() || null), db = (String(P.getProperty("FB_DB") || "").trim().replace(/\/+$/, "") || "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"); if (!sec){ AC_FBC = "nosec"; return false; }
  try { const r = UrlFetchApp.fetch(db + path + ".json?auth=" + encodeURIComponent(sec), {method:"patch", contentType:"application/json", payload:JSON.stringify(obj), muteHttpExceptions:true}); AC_FBC = r.getResponseCode(); return AC_FBC === 200; } catch(e){ AC_FBC = "err"; return false; } }
/* (v744) 읽기 — 선생님 화면의 📦 맡긴 기록 · (v754 P4) qs = 쿼리(orderBy · startAt …) 덧붙임 — (아이 기기만 /kacct 를 읽을 수 있어서 시트 서버가 FB_SECRET 으로 대신 읽음 · 열쇠 값은 안 보냄) */
function acFbGet_(path, qs){ const P = PropertiesService.getScriptProperties(), sec = (String(P.getProperty("FB_SECRET") || "").trim() || null), db = (String(P.getProperty("FB_DB") || "").trim().replace(/\/+$/, "") || "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"); if (!sec){ AC_FBC = "nosec"; return {ok:false}; }
  try { const r = UrlFetchApp.fetch(db + path + ".json?auth=" + encodeURIComponent(sec) + (qs ? "&" + qs : ""), {muteHttpExceptions:true}); AC_FBC = r.getResponseCode(); if (AC_FBC !== 200) return {ok:false}; return {ok:true, v:JSON.parse(r.getContentText() || "null")}; } catch(e){ AC_FBC = "err"; return {ok:false}; } }
const AC_PK_RE = /^[\w-]{3,60}$/;
/* (v744 · 1차 점검 C3) 📦 맡긴 기록 — 다른 기기와 부딪히거나 「동생·친구 거예요」로 맡긴 묶음(/kacct/<uid>/park)을 선생님이 보고 되살리기 */
function acPark_(d){ const uid = String(d.uid || ""); if (!/^k_[\w]{6,40}$/.test(uid)) return json_({ok:false, err:"gone"});
  if (d.type === "acctPark"){ const P = acFbGet_("/kacct/" + uid + "/park"); if (!P.ok) return json_({ok:false, err:"fb", why:String(AC_FBC)});
    const M = acFbGet_("/kacct/" + uid + "/main/sm"), R = acFbGet_("/kacct/" + uid + "/main/rev"), T = acFbGet_("/kacct/" + uid + "/main/at");
    const list = Object.keys(P.v || {}).map(k=>{ const x = P.v[k] || {}; return {k, why:String(x.why || ""), at:Number(x.at) || 0, dev:String(x.dev || "").slice(0, 40), v:String(x.v || "").slice(0, 12), sm:x.sm || {}, used:Number(x.used) || 0, own:(x.own && typeof x.own === "object") ? {n:String(x.own.n || "").slice(0, 16), rid:String(x.own.rid || "").slice(0, 40)} : null}; })   // (v35) 원래 주인
      .sort((a, b)=>b.at - a.at).slice(0, 30);
    return json_({ok:true, v:SERVER_V, list, main:{sm:(M.ok && M.v) || {}, rev:(R.ok && R.v) | 0, at:(T.ok && T.v) || 0}}); }
  const k = String(d.k || ""); if (!AC_PK_RE.test(k)) return json_({ok:false, err:"pk"});
  if (d.type === "acctParkDel"){ if (!acFb_("/kacct/" + uid + "/park/" + k, null)) return json_({ok:false, err:"fb", why:String(AC_FBC)}); return json_({ok:true, v:SERVER_V}); }
  if (d.type === "acctParkUse"){ const lock = LockService.getScriptLock();
    try { lock.waitLock(15000);
      const pk = acFbGet_("/kacct/" + uid + "/park/" + k); if (!pk.ok || !pk.v || !pk.v.d) return json_({ok:false, err:"pk"});
      const m = acFbGet_("/kacct/" + uid + "/main"); const cur = (m.ok && m.v) || null, rev = ((cur && cur.rev) | 0) + 1, now = Date.now();
      if (cur && cur.d && !acFb_("/kacct/" + uid + "/park/pre_" + now.toString(36), Object.assign({}, cur, {why:"pre", at:now}))) return json_({ok:false, err:"fb", why:String(AC_FBC)});   // 지금 계정 기록은 「되살리기 전」으로 맡김 (지우지 않음)
      if (!acFb_("/kacct/" + uid + "/main", {at:now, dev:"teacher", rev, v:String(pk.v.v || ""), sm:pk.v.sm || {}, h:String(pk.v.h || ""), d:pk.v.d})) return json_({ok:false, err:"fb", why:String(AC_FBC)});
      acFb_("/kacct/" + uid + "/park/" + k + "/used", now);
      return json_({ok:true, v:SERVER_V, rev}); }
    catch(err){ return json_({ok:false, err:"busy"}); }
    finally { try { lock.releaseLock(); } catch(_){} } }
  return json_({ok:false, err:"type"}); }
/* (v27b) 편집기에서 ▶ 실행 → 실행 로그에 Firebase 연결 상태만 (열쇠 값은 안 찍음: 있나 · 길이 · 쓰는 주소 · 읽기/쓰기 결과) */
function acctDiag(){ const P = PropertiesService.getScriptProperties(), sec = String(P.getProperty("FB_SECRET") || ""), dbp = String(P.getProperty("FB_DB") || "");
  const db = dbp.trim().replace(/\/+$/, "") || "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"; let rd = "", wr = "";
  if (sec){ try { rd = UrlFetchApp.fetch(db + "/hy/acon.json?auth=" + encodeURIComponent(sec), {muteHttpExceptions:true}).getResponseCode(); } catch(e){ rd = "err " + String(e).slice(0, 80); }
    try { const r = UrlFetchApp.fetch(db + "/kdev/_diag.json?auth=" + encodeURIComponent(sec), {method:"put", contentType:"application/json", payload:"true", muteHttpExceptions:true}); wr = r.getResponseCode() + " " + r.getContentText().slice(0, 120);
      UrlFetchApp.fetch(db + "/kdev/_diag.json?auth=" + encodeURIComponent(sec), {method:"delete", muteHttpExceptions:true}); } catch(e){ wr = "err " + String(e).slice(0, 80); } }
  const out = {FB_SECRET:sec ? "있음 (" + sec.length + "글자" + (sec !== sec.trim() ? " · 앞뒤 빈칸 있음!" : "") + ")" : "없음", FB_DB:dbp || "(비어 있음 → 싱가포르 기본 주소)", host:db.replace(/^https:\/\//, "").replace(/\/.*$/, ""), read:rd, write:wr};
  Logger.log(JSON.stringify(out)); return out; }
/* (v27b) 선생님 카드용: FB_SECRET 이 있나(값은 안 보냄) · 그 열쇠로 /hy/acon 을 읽을 수 있나 · 지금 켜져 있나 */
function acFbChk_(){ const P = PropertiesService.getScriptProperties(), sec = (String(P.getProperty("FB_SECRET") || "").trim() || null), db = (String(P.getProperty("FB_DB") || "").trim().replace(/\/+$/, "") || "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app");
  if (!sec) return {sec:false, code:"nosec", on:false};
  try { const r = UrlFetchApp.fetch(db + "/hy/acon.json?auth=" + encodeURIComponent(sec), {muteHttpExceptions:true}), c = r.getResponseCode(); let on = false;
    if (c === 200){ try { const v = JSON.parse(r.getContentText()); on = !!(v && v.on); } catch(e){} } return {sec:true, code:c, on:on}; } catch(e){ return {sec:true, code:"err", on:false}; } }
function acDk_(v){ const s = String(v || "").replace(/[^a-z0-9]/gi, "").slice(0, 32); return s.length >= 6 ? s : ""; }
/* (v33 · 1차 점검 audit_c_login_global_wait) 없는 아이디 — 예전엔 학원 전체 한 칸(ac_bad)을 세서, 누가 공개 주소로 60번 보내면 모든 아이(맞는 아이디·생일도)가 10분 못 들어감
   → 기기마다 셈(10분에 30번 넘으면 그 기기만 잠깐) · 전체 칸은 「없는 아이디」 답만 늦춤(300번 넘으면 noid 대신 wait) · 있는 아이디는 비밀번호 잠금(5번 5분 · 10번 선생님)이 따로 막음 */
function acBad_(dk){ try { const c = CacheService.getScriptCache(), k = "ac_bad_" + (acDk_(dk) || "x"), n = (+(c.get(k) || 0)) + 1, g = (+(c.get("ac_bad") || 0)) + 1; c.put(k, String(n), 600); c.put("ac_bad", String(g), 600); return g; } catch(e){ return 0; } }
function acBadWait_(dk){ try { return (+(CacheService.getScriptCache().get("ac_bad_" + (acDk_(dk) || "x")) || 0)) >= 30; } catch(e){ return false; } }
function acNoid_(dk){ return json_({ok:false, err:acBad_(dk) >= 300 ? "wait" : "noid"}); }
/* 예전부터 그 아이 기기 = 「태그」 탭에서 이 기기 코드가 있는 줄의 이름(처음 이름·지금 이름)이 계정 게임 이름과 같음 */
/* (v33 · 1차 점검 audit_c_known_dev_no_secret) 기기 코드는 공개 자리(/hy/acct 백업 dev · /hy/day/d<기기> · /hy/move …)에 적혀 있어 비밀이 아님
   → 예전엔 「태그 탭에 이 기기 코드 + 같은 이름」이면 승인 없이 들어갔음 = 남의 기기 코드·아이디·생일만 알면 다른 집에서 그 아이로 들어감
   → 이제는 선생님이 「승인 없이 N일」을 켠 동안만 (그 밖엔 처음 기기 = 선생님 승인) */
function acTrusted_(a, dk){ try { const until = +(PropertiesService.getScriptProperties().getProperty("ACCT_OPEN") || 0); if (until > Date.now()) return true; } catch(e){}
  return false; }
/* 기기 넣기 (최대 6대 · 넘으면 가장 오래 안 쓴 기기 빼기) → 새 기기 비밀값 ds (기기에만 · 서버엔 SHA-256) */
function acDevAdd_(a, dk, n){ const ds = acRnd_(32), now = Date.now(); a.devs = a.devs.filter(x=>x && x.dk !== dk);
  a.devs.push({dk:dk, n:txt_(n, 30) || "기기", at:now, u:now, hs:hex_("hyeng-ds:" + ds)});
  while (a.devs.length > AC_DEV_MAX){ a.devs.sort((x, y)=>(x.u || 0) - (y.u || 0)); const out = a.devs.shift(); acFb_("/kdev/" + a.uid + "/" + out.dk, null); }
  acFb_("/kdev/" + a.uid + "/" + dk, true); return ds; }
/* (v28) 🏷 계정 태그 — 랭킹·통계·My Town·도전장은 태그(아이 번호)로 사람을 셈. 예전엔 기기마다 태그였음
   → 로그인하면 계정 태그를 씀: 다른 기기에서 해도 같은 아이 한 줄 · 형제가 한 기기를 번갈아 써도 안 섞임 (기기는 지금 로그인한 아이 태그 줄로 옮김)
   처음 로그인 = 이 기기나 이 아이 다른 기기가 든 같은 이름 줄 → 같은 이름 줄이 하나면 그것 → 여럿이면 가장 먼저 받은 것 → 없으면 새 번호 */
function acTag_(r, a, dk){ try {
    const sh = tagSheet_(), rows = tagRows_(sh), nk = acNk_(a.n), now = new Date(), mine = (a.devs || []).map(x=>x && x.dk).filter(Boolean);
    let tg = tag_(r[AI.tag]);
    /* (v789) 다른 계정이 이미 쓰는 번호는 빼고 고름 (이름이 같은 두 아이가 한 번호를 나눠 쓰지 않게) */
    if (!tg){ const own = {}; acRows_().rows.forEach(x=>{ const t = tag_(x[AI.tag]); if (t && String(x[AI.uid]) !== String(a.uid)) own[t] = 1; });
      const same = []; rows.forEach((x, i)=>{ const t = tag_(x[0]); if (!t || own[t] || t === TAG_ME || TAG_PADS.indexOf(t) >= 0) return; if (acNk_(plain_(x[3])) === nk || acNk_(plain_(x[2])) === nk) same.push(i); });
      const has = i=>devs_(rows[i][1]).some(v=>v === dk || mine.indexOf(acDk_(v)) >= 0);
      let pick = same.filter(has); if (!pick.length) pick = same;
      pick.sort((x, y)=>(time_(rows[x][4]) || 9e15) - (time_(rows[y][4]) || 9e15));
      if (pick.length) tg = tag_(rows[pick[0]][0]);
      else { let mx = TAG_FIRST_KID - 1; rows.forEach(x=>{ const t = Number(tag_(x[0])); if (t > mx) mx = t; }); if (mx >= 9999) return "";
        tg = ("0000" + (mx + 1)).slice(-4); const row = sh.getLastRow() + 1; sh.getRange(row, 1).setNumberFormat("@").setValue(tg);
        sh.getRange(row, 2, 1, 5).setValues([[dk, a.n, a.n, now, now]]); sh.getRange(row, 5, 1, 2).setNumberFormat("yyyy-mm-dd hh:mm"); }
      r[AI.tag] = tg; }
    const R = tagRows_(sh); let hit = -1;
    R.forEach((x, i)=>{ const t = tag_(x[0]), L = devs_(x[1]); if (t === tg) hit = i; else if (dk && L.indexOf(dk) >= 0) sh.getRange(i + 2, 2).setValue(L.filter(v=>v !== dk).join(", ")); });
    if (hit >= 0){ const L = devs_(R[hit][1]); if (dk && L.indexOf(dk) < 0){ L.push(dk); sh.getRange(hit + 2, 2).setValue(L.join(", ")); }
      if (String(R[hit][3]) !== a.n) sh.getRange(hit + 2, 4).setValue(a.n); sh.getRange(hit + 2, 6).setValue(now).setNumberFormat("yyyy-mm-dd hh:mm"); }
    return tg; } catch(e){ return tag_(r[AI.tag]); } }
/* (v28) 이름이 바뀌면 그 아이 태그 줄 「지금 이름」도 */
function acTagName_(tg, n){ if (!tg) return; try { const sh = tagSheet_(), R = tagRows_(sh); R.forEach((x, i)=>{ if (tag_(x[0]) === tg && String(x[3]) !== n) sh.getRange(i + 2, 4).setValue(n); }); } catch(e){} }
function acWin_(a, dk, ds){ const t = acTok_(a.uid, dk, a.rid); if (!t) return json_({ok:false, err:"nosecret"});
  if (AC_FBC !== 200) return json_({ok:false, err:"fb", why:String(AC_FBC)});   // (v27b) /kdev 에 이 기기를 못 넣었으면 출입증이 쓸모없음
  return json_({ok:true, v:SERVER_V, uid:a.uid, dk:dk, ds:ds, tok:t.tok, exp:t.exp, acct:{id:a.id, n:a.n, t:a.t, rid:a.rid, pk:a.pk, tag:a.tag || "", f:a.f}}); }
function acSync_(r, a){ r[AI.devs] = JSON.stringify(a.devs); r[AI.pend] = JSON.stringify(a.pend); r[AI.fails] = a.fails; r[AI.lock] = a.lock || ""; return r; }
/* (v32 · v749) 🏫 학원 패드 — 선생님이 그 패드에서 「학원 패드로 등록」 → 패드 비밀값 ps(패드에만 · 서버엔 SHA-256) · 스크립트 속성 ACCT_PADS = {dk:{n, at, u, hs}}
   등록 패드 = 반→얼굴 목록을 받음 · 처음 보는 기기 승인 없이 로그인 · 「다 했어요」면 그 아이 기기 목록에서 패드를 뺌(패드에 출입증이 남지 않게) */
const AC_PAD_MAX = 40;
function acPads_(){ const o = acJ_(PropertiesService.getScriptProperties().getProperty("ACCT_PADS"), {}); return o && typeof o === "object" ? o : {}; }
function acPadsPut_(o){ PropertiesService.getScriptProperties().setProperty("ACCT_PADS", JSON.stringify(o)); }
function acPadOk_(dk, ps){ dk = acDk_(dk); ps = String(ps || ""); if (!dk || !/^[0-9a-f]{32}$/.test(ps)) return null; const p = acPads_()[dk]; return p && p.hs === hex_("hyeng-ps:" + ps) ? p : null; }
/* (v33) 아는 기기가 다시 로그인 = 비밀값을 바꾸지 않음 (답만 끊겨도 그 기기가 가진 값으로 다시 들어감) · 쓴 때(u)만 · /kdev 는 다시 켬 */
function acDevKeep_(a, dk, ds){ const x = a.devs.find(v=>v && v.dk === dk); if (x) x.u = Date.now(); acFb_("/kdev/" + a.uid + "/" + dk, true); return String(ds); }
function acDevOk_(a, dk, ds){ return a.devs.some(x=>x && x.dk === dk && x.hs === hex_("hyeng-ds:" + String(ds || ""))); }
/* 아이 쪽 (선생님 열쇠 없음) */
function acct_(d){
  if (d.type === "acctLogin"){ if (acBadWait_(d.dev)) return json_({ok:false, err:"wait"});
    const id = String(d.id || "").trim().toLowerCase(), pw = String(d.pw || "").toLowerCase(), dk = acDk_(d.dev);
    if (!AC_ID_RE.test(id) || !AC_PW_RE.test(pw) || !dk) return acNoid_(d.dev);
    return acLocked_(()=>{ const {sh, rows} = acRows_(), i = acFindId_(rows, id); if (i < 0) return acNoid_(dk);
      const r = rows[i], a = acObj_(r), now = Date.now();
      if (a.st === "closed") return json_({ok:false, err:"closed"});
      if (a.fails >= 10) return json_({ok:false, err:"tlock"});
      if (a.lock > now) return json_({ok:false, err:"lock", until:a.lock});
      if (acPw_(String(r[AI.salt]), pw) !== String(r[AI.ph])){ a.fails++; if (a.fails === 5) a.lock = now + 5 * 60000; acPut_(sh, i, acSync_(r, a));
        return json_({ok:false, err:a.fails >= 10 ? "tlock" : (a.fails === 5 ? "lock" : "pw"), left:a.fails < 5 ? 5 - a.fails : 10 - a.fails, until:a.lock || 0}); }
      a.fails = 0; a.lock = 0;
      /* (v30 · 1차 점검 C12) 선생님이 이미 승인한 기기(기다리는 동안 앱을 닫음) = 다시 로그인하면 바로 들어감 · 그 승인 줄은 지움 (예전엔 승인을 버리고 또 기다림) */
      const ap = a.pend.find(x=>x && x.dk === dk && x.st === "ok" && now - (x.at || 0) < 864e5);
      if (ap) a.pend = a.pend.filter(x=>x !== ap);
      const pad = d.pad ? acPadOk_(dk, d.pad) : null;   /* (v32) 🏫 등록한 학원 패드 = 선생님 승인 없이 */
      /* (v33) 아는 기기 = 기기 코드(dk) + 그 기기만 가진 비밀값(ds)이 맞을 때만 (예전엔 dk 만 봄 → 공개된 기기 코드로 승인 없이 들어감) */
      const known = !pad && acDevOk_(a, dk, d.ds);
      if (ap || pad || known || acTrusted_(a, dk)){ const ds = known ? acDevKeep_(a, dk, d.ds) : acDevAdd_(a, dk, pad ? "🏫 " + pad.n : d.n), fc = AC_FBC; a.tag = acTag_(r, a, dk); AC_FBC = fc; r[AI.last] = new Date(); acPut_(sh, i, acSync_(r, a)); return acWin_(a, dk, ds); }   /* (v789) 마지막 로그인 = 들어온 때만 (승인 기다림은 아님) */
      a.pend = a.pend.filter(x=>x && x.dk !== dk && now - (x.at || 0) < 864e5); const pid = acRnd_(20);
      a.pend.push({pid:pid, dk:dk, n:txt_(d.n, 30) || "기기", at:now, st:"w"}); while (a.pend.length > AC_PEND_MAX) a.pend.shift();
      acPut_(sh, i, acSync_(r, a)); return json_({ok:true, v:SERVER_V, wait:true, pid:pid, acct:{id:a.id, n:a.n}}); }); }
  if (d.type === "acctWait"){ const id = String(d.id || "").trim().toLowerCase(), pid = String(d.pid || "");
    if (!AC_ID_RE.test(id) || !/^[0-9a-f]{20}$/.test(pid)) return json_({ok:false, err:"pid"});
    /* (v35 · 2차 D wait_poll_load) 아직 기다리는 중이면 잠금 없이 읽고 답함 — 승인·거절·만료 때만 잠금(쓰기) */
    { const R0 = acRows_(), j = acFindId_(R0.rows, id); if (j < 0) return json_({ok:false, err:"pid"}); const a0 = acObj_(R0.rows[j]), p0 = a0.pend.find(x=>x && x.pid === pid);
      if (!p0) return json_({ok:false, err:"pid"}); if (p0.st !== "ok" && p0.st !== "no" && Date.now() - (p0.at || 0) <= 864e5) return json_({ok:true, wait:true}); }
    return acLocked_(()=>{ const {sh, rows} = acRows_(), i = acFindId_(rows, id); if (i < 0) return json_({ok:false, err:"pid"});
      const r = rows[i], a = acObj_(r), p = a.pend.find(x=>x && x.pid === pid); if (!p) return json_({ok:false, err:"pid"});
      if (p.st === "no" || Date.now() - (p.at || 0) > 864e5){ a.pend = a.pend.filter(x=>x !== p); acPut_(sh, i, acSync_(r, a)); return json_({ok:false, err:"no"}); }
      if (p.st !== "ok") return json_({ok:true, wait:true});
      a.pend = a.pend.filter(x=>x !== p); const ds = acDevAdd_(a, p.dk, p.n), fc = AC_FBC; a.tag = acTag_(r, a, p.dk); AC_FBC = fc; r[AI.last] = new Date(); acPut_(sh, i, acSync_(r, a)); return acWin_(a, p.dk, ds); }); }
  if (d.type === "acctRenew"){ const uid = String(d.uid || ""), dk = acDk_(d.dev);
    const {sh, rows} = acRows_(), i = acFind_(rows, "uid", uid); if (i < 0 || !dk) return json_({ok:false, err:"gone"});
    const a = acObj_(rows[i]); if (a.st === "closed" || !acDevOk_(a, dk, d.ds)) return json_({ok:false, err:"gone"});
    const t = acTok_(a.uid, dk, a.rid); if (!t) return json_({ok:false, err:"nosecret"});
    /* (v28) v27 때 로그인한 기기 = 처음 새로 받을 때 태그 · (v30 · C15) 출입증을 새로 받은 때 = 이 기기를 쓴 때(u) — 7번째 기기가 들어올 때 「가장 오래 안 쓴 기기」를 빼게 (6일에 한 번쯤이라 시트 쓰기 적음) */
    acLocked_(()=>{ const R = acRows_(), j = acFind_(R.rows, "uid", uid); if (j < 0) return null; const r2 = R.rows[j], a2 = acObj_(r2), x = a2.devs.find(v=>v && v.dk === dk);
      if (x) x.u = Date.now(); if (!a.tag){ a.tag = acTag_(r2, a2, dk); } acPut_(R.sh, j, acSync_(r2, a2)); return null; });
    return json_({ok:true, v:SERVER_V, tok:t.tok, exp:t.exp, acct:{id:a.id, n:a.n, t:a.t, rid:a.rid, pk:a.pk, tag:a.tag || "", f:a.f}}); }
  /* (v748) 🔑 아이가 스스로 비밀번호 바꾸기 — 이 기기(출입증 기기) + 지금 비밀번호가 맞을 때만 · 틀리면 로그인과 같은 잠금(5번 5분 · 10번 선생님) · 유치부는 선생님만 */
  if (d.type === "acctMyPw"){ const uid = String(d.uid || ""), dk = acDk_(d.dev), old = String(d.old || "").toLowerCase(), pw = String(d.pw || "").toLowerCase();
    if (!AC_PW_RE.test(old)) return json_({ok:false, err:"old", left:0});
    return acLocked_(()=>{ const {sh, rows} = acRows_(), i = acFind_(rows, "uid", uid); if (i < 0 || !dk) return json_({ok:false, err:"gone"});
      const r = rows[i], a = acObj_(r), now = Date.now(); if (a.st === "closed" || !acDevOk_(a, dk, d.ds)) return json_({ok:false, err:"gone"});
      if (a.fails >= 10) return json_({ok:false, err:"tlock"}); if (a.lock > now) return json_({ok:false, err:"lock", until:a.lock});
      if (acPw_(String(r[AI.salt]), old) !== String(r[AI.ph])){ a.fails++; if (a.fails === 5) a.lock = now + 5 * 60000; acPut_(sh, i, acSync_(r, a));
        return json_({ok:false, err:a.fails >= 10 ? "tlock" : (a.fails === 5 ? "lock" : "old"), left:a.fails < 5 ? 5 - a.fails : 10 - a.fails, until:a.lock || 0}); }
      if (acKinder_(a)) return json_({ok:false, err:"kinder"});
      const why = acPwWhy_(pw, a, r); if (why) return json_({ok:false, err:"badpw", why});
      a.fails = 0; a.lock = 0; r[AI.ph] = acPw_(String(r[AI.salt]), pw); r[AI.pk] = "바꿈"; acPut_(sh, i, acSync_(r, a)); return json_({ok:true, v:SERVER_V, pk:"바꿈"}); }); }
  /* (v32) 🏫 학원 패드 얼굴 목록 — 등록한 패드만 · 게임 이름 · 반 · 아이디(얼굴을 누르면 비밀번호만) · 얼굴 번호 · 닫은 계정은 뺌 · 실제 이름·생일은 없음 */
  if (d.type === "acctPadKids"){ const dk = acDk_(d.dev), p = acPadOk_(dk, d.ps); if (!p) return json_({ok:false, err:"nopad"});
    if (Date.now() - (p.u || 0) > 36e5){ try { acLocked_(()=>{ const o = acPads_(); if (o[dk]){ o[dk].u = Date.now(); acPadsPut_(o); } return null; }); } catch(e){} }
    const {rows} = acRows_(); return json_({ok:true, v:SERVER_V, n:p.n, at:Date.now(), list:rows.map(acObj_).filter(a=>a.st !== "closed" && a.id).map(a=>({id:a.id, n:a.n, t:a.t, f:a.f}))}); }
  /* (v32) 🚪 다 했어요 (학원 패드) — 이 기기를 그 아이 기기 목록·/kdev 에서 뺌 → 패드에 남은 출입증은 쓸모없음 */
  if (d.type === "acctOut"){ const uid = String(d.uid || ""), dk = acDk_(d.dev);
    return acLocked_(()=>{ const {sh, rows} = acRows_(), i = acFind_(rows, "uid", uid); if (i < 0 || !dk) return json_({ok:false, err:"gone"});
      const r = rows[i], a = acObj_(r); if (!acDevOk_(a, dk, d.ds)) return json_({ok:false, err:"gone"});
      a.devs = a.devs.filter(x=>x && x.dk !== dk); acFb_("/kdev/" + a.uid + "/" + dk, null); acPut_(sh, i, acSync_(r, a)); return json_({ok:true, v:SERVER_V}); }); }
  /* (v32) 😀 얼굴 번호 — 고른 캐릭터가 바뀌면 (학원 패드 얼굴 목록) */
  if (d.type === "acctFace"){ const uid = String(d.uid || ""), dk = acDk_(d.dev), f = acF_(d.f); if (f < 0) return json_({ok:false, err:"bad"});
    return acLocked_(()=>{ const {sh, rows} = acRows_(), i = acFind_(rows, "uid", uid); if (i < 0) return json_({ok:false, err:"gone"});
      const r = rows[i], a = acObj_(r); if (!acDevOk_(a, dk, d.ds)) return json_({ok:false, err:"gone"});
      if (a.f !== f){ r[AI.f] = f; acPut_(sh, i, r); } return json_({ok:true, v:SERVER_V, f}); }); }
  if (d.type === "acctName"){ const uid = String(d.uid || ""), dk = acDk_(d.dev), nm = txt_(plain_(d.name), 12);
    if (!nm || AC_STAFF.test(nm)) return json_({ok:false, err:"bad"});
    return acLocked_(()=>{ const {sh, rows} = acRows_(), i = acFind_(rows, "uid", uid); if (i < 0) return json_({ok:false, err:"gone"});
      const r = rows[i], a = acObj_(r); if (!acDevOk_(a, dk, d.ds)) return json_({ok:false, err:"gone"});
      if (rows.some((x, j)=>j !== i && String(x[AI.st]) !== "closed" && String(x[AI.t] || "") === a.t && acNk_(x[AI.n]) === acNk_(nm))) return json_({ok:false, err:"dup"});
      r[AI.n] = nm; acPut_(sh, i, r); acTagName_(tag_(r[AI.tag]), nm); return json_({ok:true, v:SERVER_V, n:nm}); }); }
  return json_({ok:false, err:"type"});
}
/* ── (v748 · 서버 v31) 💬 학원 친구들 채팅 — 사용자: 「채팅은 왼쪽 상단 · 자유 입력 · 그냥 말 그대로 자유롭게 연락하는 대신 어드민 룸에서 볼 수 있게 · 채팅 기록 보관은 1주일 · 나한테는 구글 시트에 남기기로」
   Firebase(규칙: 로그인한 기기만 읽고 씀 · 아이는 지우기 못 함)
     /kchat/a/<YYYYMMDD>/<id> = {u, n, t, c, m, at, b}   (m = 아이들이 보는 글 · b = 거른 말이 있었음)
     /kchat/r/<YYYYMMDD>/<id> = {u, m}                   (거르기 전 원래 글 — 아이는 못 읽음 · 선생님만)
     /kchat/rep/<YYYYMMDD>/<id>/<uid> = 시각              (🚩 선생님께 알리기)
   선생님(열쇠): chatGet(날) · chatDel(날, id) · chatArc(지금 시트로) · chatSetup(1시간마다 저절로 = 트리거)
   시트: 「채팅 YYYY-MM」 탭 — 10분 지난 글만(그 사이 신고·원래 글이 붙게) · 마지막으로 옮긴 id = 스크립트 속성 CHAT_ARC · 7일 지난 날은 Firebase 에서 지움
   (v754 · 서버 v34 · P4) 💬 새 칸 — 약속 = tools/plan753/helpers/P4/api_contract.json · 규칙 = server/firebase-rules.json /kchat
     /kchat/d/<pair>/<id> 👫 둘이 방(pair = 'k_a~k_b' 작은 것 먼저 · 7일) · /kchat/dr 거르기 전 · /kchat/m/<받는uid>/<id> 📮 편지(7일) · /kchat/mr 거르기 전
     /kchat/mute/<uid> = 🔇 쉬기 끝 시각 · /kchat/cfg = {cl 수업 중 잠금, pc 학원 패드} · /kchat/rok/<날>/<key> = 🚩 처리함 {at, how}
     🚩 key = 큰 방 id | 'd~'+pair+'~'+id | 'm~'+받는uid+'~'+id
     /kchat/tch/<t_n> = 🧑‍🏫 선생님 채팅 기기 {n, on} — t_ uid 는 서버만 만듦(아이는 흉내 못 냄) · 규칙: 쉬기·3초 안 걸림 · 둘이 방·편지는 안 씀
   선생님(열쇠): chatCfg · chatMute · chatRep · chatRepOk · chatTok(주인 기기 = t_0) · chatGrant(6자리 · 30분 · 한 번) · chatRevoke · chatTchList
   선생님 기기(코드만): chatRedeem(코드 → t_<n> 출입증 · 채팅만 여는 기기) · chatRenew(기기 비밀 ds 로 출입증 다시 — 7일마다)
   chatArc: 날마다 지난번 다음 글만 읽음(orderBy $key startAt) · 둘이 방·편지도 같은 시트(방 칸 = 👫 이름·이름 / 📮 이름→이름) · 지우기(7일)는 하루 한 번 얕게(shallow) 봄 */
const CH_KEEP = 7, CH_COLS = ["날짜","시간","보낸 아이","아이디","반","글","원래 글(거르기 전)","신고","방","id"];
const CH_PAIR_RE = /^k_[0-9a-z]{6,40}~k_[0-9a-z]{6,40}$/, CH_KID_RE = /^k_[0-9a-z]{6,40}$/, CH_ID_RE = /^[a-z0-9_]{6,40}$/, CH_TCH_RE = /^t_[0-9]{1,3}$/;
const CH_STAFF_RE = /선\s*생\s*님|쌤|관\s*리\s*자|운\s*영\s*자|원\s*장\s*님|teacher|admin|staff|manager/i;   // 규칙 n 막기와 같은 식 (선생님 이름도 이 말은 못 씀 — 표시는 「✓선생님」 배지)
function chDay_(v){ const s = String(v || ""); return /^20\d{6}$/.test(s) ? s : ""; }
function chToday_(off){ return new Date(Date.now() + 9 * 3600e3 - (off || 0) * 864e5).toISOString().slice(0, 10).replace(/-/g, ""); }
function chDayOf_(ms){ return new Date((+ms || 0) + 9 * 3600e3).toISOString().slice(0, 10).replace(/-/g, ""); }
function chIdAt_(id){ return parseInt(String(id || "").split("_")[0], 36) || 0; }   // 글 id 앞 = 보낸 시각(36진수)
function chObj_(v){ return v && typeof v === "object" ? v : {}; }
function chQ_(from){ return "orderBy=" + encodeURIComponent('"$key"') + "&startAt=" + encodeURIComponent(JSON.stringify(String(from))); }
function chFbKeys_(path){ const P = PropertiesService.getScriptProperties(), sec = (String(P.getProperty("FB_SECRET") || "").trim() || null), db = (String(P.getProperty("FB_DB") || "").trim().replace(/\/+$/, "") || "https://hy-eng-raid-default-rtdb.asia-southeast1.firebasedatabase.app"); if (!sec) return null;
  try { const r = UrlFetchApp.fetch(db + path + ".json?auth=" + encodeURIComponent(sec) + "&shallow=true", {muteHttpExceptions:true}); if (r.getResponseCode() !== 200) return null; const v = JSON.parse(r.getContentText() || "null"); return v && typeof v === "object" ? Object.keys(v) : []; } catch(e){ return null; } }
function chSheet_(day){ const nm = "채팅 " + day.slice(0, 4) + "-" + day.slice(4, 6), ss = SpreadsheetApp.openById(SHEET_ID); let sh = ss.getSheetByName(nm);
  if (!sh){ sh = ss.insertSheet(nm); sh.getRange(1, 1, 1, CH_COLS.length).setValues([CH_COLS]); sh.setFrozenRows(1); try { sh.setTabColor("#2fa36b"); } catch(e){} } return sh; }
function chUsers_(){ const U = {}; try { acRows_().rows.forEach(r=>{ const a = acObj_(r); if (a.uid) U[a.uid] = {id:a.id, n:a.n, t:a.t, rid:a.rid}; }); } catch(e){} return U; }
function chDayData_(day){ const A = acFbGet_("/kchat/a/" + day); if (!A.ok) return null; const R = acFbGet_("/kchat/r/" + day), P = acFbGet_("/kchat/rep/" + day);
  return {a:chObj_(A.v), r:R.ok ? chObj_(R.v) : {}, p:P.ok ? chObj_(P.v) : {}}; }
function chHM_(at){ return new Date((+at || 0) + 9 * 3600e3).toISOString().slice(11, 16); }
function chYMD_(at){ const d = chDayOf_(at); return d.slice(0, 4) + "-" + d.slice(4, 6) + "-" + d.slice(6); }
/* 보낸 사람 (아이 = 계정 시트 · 선생님 t_ = 이름 그대로 · 아이디 칸 = t_<n>) */
function chWho_(U, uid, n){ const u = U[uid] || {}; return /^t_/.test(String(uid || "")) ? {n:String(n || ""), aid:String(uid), t:"", tch:1} : {n:String(n || u.n || ""), aid:u.id || "", t:u.t || "", tch:0}; }
function chPairNm_(U, pair){ return String(pair).split("~").map(x=>(U[x] || {}).n || x).join("·"); }
/* 🚩 모든 날 신고 수 (key → 아이 수) — chatArc 가 시트 「신고」 칸에 씀 */
function chRepAll_(){ const out = {}, days = chFbKeys_("/kchat/rep") || [];
  days.filter(chDay_).forEach(day=>{ const P = acFbGet_("/kchat/rep/" + day); if (!P.ok) return; const v = chObj_(P.v); Object.keys(v).forEach(k=>{ out[k] = (out[k] || 0) + Object.keys(chObj_(v[k])).length; }); });
  return out; }
/* 지난번 다음 글만 읽기 (startAt 은 그 키도 주니 뺌) · 10분 지난 것만 */
function chNew_(path, from, old){ const R = acFbGet_(path, from ? chQ_(from) : ""); if (!R.ok) return null; const v = chObj_(R.v);
  const ids = Object.keys(v).sort().filter(k=>(!from || k > from) && (+(v[k] || {}).at || 0) <= old); return {v, ids}; }
function chatArc_(){ const lk = LockService.getScriptLock(); try { if (lk.tryLock && !lk.tryLock(5000)) return {ok:false, err:"busy"}; } catch(e){}
  try { const P = PropertiesService.getScriptProperties(), st = acJ_(P.getProperty("CHAT_ARC"), {}), sd = acJ_(P.getProperty("CHAT_ARC_DM"), {d:{}, m:{}}), U = chUsers_(), now = Date.now(), old = now - 10 * 60000; let added = 0, gone = 0;
    sd.d = chObj_(sd.d); sd.m = chObj_(sd.m);
    const days = chFbKeys_("/kchat/a"); if (days === null) return {ok:false, err:"fb", why:String(AC_FBC)};
    const out = [], REP = chRepAll_();
    const row = (at, w, m, r, rep, room, id)=>out.push({at:+at || 0, r:[chYMD_(at), chHM_(at), w.n, w.aid, w.t, String(m || ""), String(r || ""), rep || "", room, id]});
    /* 큰 방 — 날마다 지난번 다음 글만 */
    days.filter(chDay_).sort().forEach(day=>{ const A = chNew_("/kchat/a/" + day, st[day] || "", old); if (!A || !A.ids.length) return;
      const R = acFbGet_("/kchat/r/" + day, chQ_(A.ids[0])), raw = R.ok ? chObj_(R.v) : {};
      A.ids.forEach(k=>{ const v = A.v[k] || {}; row(v.at, chWho_(U, v.u, v.n), v.m, (raw[k] || {}).m, REP[k], "학원 친구들", k); });
      st[day] = A.ids[A.ids.length - 1]; });
    /* 👫 둘이 방 — 방마다 지난번 다음 글만 */
    (chFbKeys_("/kchat/d") || []).filter(p=>CH_PAIR_RE.test(p)).forEach(pair=>{ const D = chNew_("/kchat/d/" + pair, sd.d[pair] || "", old); if (!D || !D.ids.length) return;
      const R = acFbGet_("/kchat/dr/" + pair, chQ_(D.ids[0])), raw = R.ok ? chObj_(R.v) : {}, room = "👫 " + chPairNm_(U, pair);
      D.ids.forEach(k=>{ const v = D.v[k] || {}; row(v.at, chWho_(U, v.u, v.n), v.m, (raw[k] || {}).m, REP["d~" + pair + "~" + k], room, k); });
      sd.d[pair] = D.ids[D.ids.length - 1]; });
    /* 📮 편지 — 받은 아이마다 지난번 다음 편지만 */
    (chFbKeys_("/kchat/m") || []).filter(x=>CH_KID_RE.test(x)).forEach(to=>{ const M = chNew_("/kchat/m/" + to, sd.m[to] || "", old); if (!M || !M.ids.length) return;
      const R = acFbGet_("/kchat/mr/" + to, chQ_(M.ids[0])), raw = R.ok ? chObj_(R.v) : {}, tn = (U[to] || {}).n || to;
      M.ids.forEach(k=>{ const v = M.v[k] || {}, w = chWho_(U, v.u, v.n); row(v.at, w, v.m, (raw[k] || {}).m, REP["m~" + to + "~" + k], "📮 " + w.n + "→" + tn, k); });
      sd.m[to] = M.ids[M.ids.length - 1]; });
    /* 시트: 달마다 탭 · 시각 순 */
    const by = {}; out.sort((a, b)=>a.at - b.at).forEach(o=>{ const mo = chDayOf_(o.at).slice(0, 6); (by[mo] = by[mo] || []).push(o.r); });
    Object.keys(by).sort().forEach(mo=>{ const sh = chSheet_(mo + "01"), rows = by[mo]; sh.getRange(sh.getLastRow() + 1, 1, rows.length, CH_COLS.length).setValues(rows); added += rows.length; });
    /* 7일 지난 것 지우기 — 하루 한 번 (얕게 키만 봄 · 시트로 못 옮긴 글이 있으면 안 지움) */
    const today = chToday_(0), cut = chToday_(CH_KEEP), cutMs = now - CH_KEEP * 864e5;
    if (P.getProperty("CHAT_GC") !== today){
      days.filter(d=>chDay_(d) && d < cut).forEach(day=>{ const ks = chFbKeys_("/kchat/a/" + day); if (ks === null) return; if (ks.some(k=>!st[day] || k > st[day])) return;
        ["a", "r", "rep", "rok"].forEach(x=>acFb_("/kchat/" + x + "/" + day, null)); delete st[day]; gone++; });
      (chFbKeys_("/kchat/rep") || []).filter(d=>chDay_(d) && d < cut && days.indexOf(d) < 0).forEach(day=>{ acFb_("/kchat/rep/" + day, null); acFb_("/kchat/rok/" + day, null); });   // 큰 방 글 없는 날의 신고(둘이 방·편지)
      const gc = (base, rawBase, map)=>(chFbKeys_(base) || []).forEach(k1=>{ const ks = chFbKeys_(base + "/" + k1); if (!ks || !ks.length) return;
        const del = ks.filter(k=>chIdAt_(k) && chIdAt_(k) < cutMs && map[k1] && k <= map[k1]); if (!del.length) return;
        const o = {}; del.forEach(k=>{ o[k] = null; }); acFbPatch_(base + "/" + k1, o); acFbPatch_(rawBase + "/" + k1, o); gone += del.length; });
      gc("/kchat/d", "/kchat/dr", sd.d); gc("/kchat/m", "/kchat/mr", sd.m);
      P.setProperty("CHAT_GC", today); }
    /* (v754 P7 7-2b) 🟢 /hy/now 6시간 지난 줄 · 💬 /hy/msg 3일 지난 말 지우기 (나가며 못 지운 줄 · 안 켠 아이 말) — 1시간마다 같이 */
    try { const N = acFbGet_("/hy/now"); if (N.ok){ const o = {}; Object.keys(chObj_(N.v)).forEach(k=>{ if (now - (+(N.v[k] || {}).at || 0) > 6 * 3600e3) o[k] = null; }); if (Object.keys(o).length && acFbPatch_("/hy/now", o)) gone += Object.keys(o).length; } } catch(e){}
    try { const M = acFbGet_("/hy/msg"); if (M.ok){ const o = {}; Object.keys(chObj_(M.v)).forEach(k=>{ const x = chObj_(M.v[k]); Object.keys(x).forEach(id=>{ if (now - (+(x[id] || {}).at || 0) > 3 * 864e5) o[k + "/" + id] = null; }); }); if (Object.keys(o).length && acFbPatch_("/hy/msg", o)) gone += Object.keys(o).length; } } catch(e){}
    P.setProperty("CHAT_ARC", JSON.stringify(st)); P.setProperty("CHAT_ARC_DM", JSON.stringify(sd)); P.setProperty("CHAT_ARC_AT", String(now)); return {ok:true, added, gone}; }
  finally { try { lk.releaseLock(); } catch(e){} } }
function chatArcRun(){ chatArc_(); }   // ⏰ 1시간마다 (chatSetup 이 만든 트리거)
/* 처음 한 번: Apps Script 편집기에서 chatSetup 을 실행(권한 허락) — 또는 관리 화면 「⏰ 1시간마다 저장 켜기」 */
function chatSetup(){ if (typeof ScriptApp === "undefined") return {ok:false, err:"noscript"};
  try { ScriptApp.getProjectTriggers().forEach(t=>{ if (t.getHandlerFunction() === "chatArcRun") ScriptApp.deleteTrigger(t); });
    ScriptApp.newTrigger("chatArcRun").timeBased().everyHours(1).create(); return {ok:true}; } catch(e){ return {ok:false, err:"auth", why:String(e).slice(0, 120)}; } }
/* 🚩 key 풀기 → {kind, id, pair?, to?} */
function chKey_(key){ const s = String(key || ""), p = s.split("~");
  if (p[0] === "d" && p.length === 4 && CH_PAIR_RE.test(p[1] + "~" + p[2]) && CH_ID_RE.test(p[3])) return {kind:"d", pair:p[1] + "~" + p[2], id:p[3]};
  if (p[0] === "m" && p.length === 3 && CH_KID_RE.test(p[1]) && CH_ID_RE.test(p[2])) return {kind:"m", to:p[1], id:p[2]};
  if (p.length === 1 && CH_ID_RE.test(s)) return {kind:"a", id:s};
  return null; }
function chMsgPath_(k, raw){ if (k.kind === "d") return "/kchat/" + (raw ? "dr" : "d") + "/" + k.pair + "/" + k.id;
  if (k.kind === "m") return "/kchat/" + (raw ? "mr" : "m") + "/" + k.to + "/" + k.id;
  return "/kchat/" + (raw ? "r" : "a") + "/" + chDayOf_(chIdAt_(k.id)) + "/" + k.id; }
/* 🧑‍🏫 선생님 채팅 기기 — 스크립트 속성 CHAT_TCH = {list:[{uid, n, devs:[{dk, n, at, u, off, h(기기 비밀 해시)}]}]} */
function chTchGet_(){ const o = acJ_(PropertiesService.getScriptProperties().getProperty("CHAT_TCH"), {}); o.list = Array.isArray(o.list) ? o.list : []; return o; }
function chTchSave_(o){ PropertiesService.getScriptProperties().setProperty("CHAT_TCH", JSON.stringify(o)); }
function chTchName_(n){ const s = txt_(plain_(n), 12).replace(/^'/, ""); return s && !CH_STAFF_RE.test(s) && !/[<>]/.test(s) ? s : ""; }
function chTchSync_(t){ const on = t.devs.some(x=>!x.off) ? 1 : 0; return acFb_("/kchat/tch/" + t.uid, {n:t.n, on}); }
function chTchTok_(t, x){ const k = acTok_(t.uid, x.dk); if (!k) return null; x.u = Date.now(); return {uid:t.uid, dk:x.dk, n:t.n, tok:k.tok, exp:k.exp}; }
function chNewDk_(){ return Utilities.getUuid().replace(/-/g, "").slice(0, 20); }
/* 출입증 받기: 주인 기기(열쇠 · uid t_0) 또는 코드로 연결한 기기(chatRedeem · t_<n>) — 기기 하나 = dk 하나 · /kdev/<uid>/<dk> = true 가 있어야 규칙이 받아 줌 */
function chTchDev_(uid, n, dev, dn, wantDs){ return acLocked_(()=>{ const o = chTchGet_(); let t = o.list.find(x=>x.uid === uid);
    if (!t){ t = {uid, n, devs:[]}; o.list.push(t); } t.n = n; t.devs = Array.isArray(t.devs) ? t.devs : [];
    const dk0 = acDk_(dev); let x = dk0 ? t.devs.find(y=>y.dk === dk0) : null;
    if (x && x.off) return json_({ok:false, err:"off"});   // 꺼 둔 기기는 다시 못 받음 (주인이 켜야)
    if (!x){ if (t.devs.length >= 6) t.devs.shift(); x = {dk:dk0 || chNewDk_(), n:txt_(dn, 20) || "선생님 기기", at:Date.now()}; t.devs.push(x); }
    let ds = ""; if (wantDs){ ds = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ""); x.h = hex_("hyeng-tch:" + ds); }
    if (!acFb_("/kdev/" + uid + "/" + x.dk, true)) return json_({ok:false, err:"fb", why:String(AC_FBC)});
    const r = chTchTok_(t, x); if (!r) return json_({ok:false, err:"fb", why:"nosec"});
    chTchSave_(o); chTchSync_(t); return json_(Object.assign({ok:true, v:SERVER_V}, r, ds ? {ds, chatOnly:1} : {})); }); }
function chBadHit_(){ try { const c = CacheService.getScriptCache(), n = (+(c.get("bad_chc") || 0)) + 1; c.put("bad_chc", String(n), 600); return n; } catch(e){ return 0; } }
function chBadWait_(){ try { return (+(CacheService.getScriptCache().get("bad_chc") || 0)) >= 5; } catch(e){ return false; } }
/* 선생님 기기(열쇠 없음): chatRedeem(코드) · chatRenew(기기 비밀) */
function chatPub_(d){
  if (d.type === "chatRedeem"){ if (chBadWait_()) return json_({ok:false, err:"wait"});   // 틀린 코드 5번 = 10분 쉬기
    const code = String(d.code || "").replace(/\D/g, ""), c = CacheService.getScriptCache(), g = code.length === 6 ? acJ_(c.get("chg_" + code), null) : null;
    if (!g || !g.uid){ chBadHit_(); return json_({ok:false, err:"badcode"}); }
    c.remove("chg_" + code); return chTchDev_(g.uid, g.n, d.dev, d.dn, true); }
  if (d.type === "chatRenew"){ const uid = String(d.uid || ""), dk = acDk_(d.dev), ds = String(d.ds || "");
    if (!CH_TCH_RE.test(uid) || uid === "t_0" || !dk || !ds) return json_({ok:false, err:"bad"});
    return acLocked_(()=>{ const o = chTchGet_(), t = o.list.find(x=>x.uid === uid), x = t && (t.devs || []).find(y=>y.dk === dk);
      if (!x || x.h !== hex_("hyeng-tch:" + ds)) return json_({ok:false, err:"gone"});
      if (x.off) return json_({ok:false, err:"off"});
      const r = chTchTok_(t, x); if (!r) return json_({ok:false, err:"fb", why:"nosec"}); chTchSave_(o); return json_(Object.assign({ok:true, v:SERVER_V, chatOnly:1}, r)); }); }
  return json_({ok:false, err:"type"}); }
/* (v754 P7 · 점검 F7) 💬 선생님 정해진 말 + 💎+5 — 예전엔 관리 기기가 /hy/msg 에 바로 쓰고 「한 아이 하루 3번」을 그 기기에서만 셈(기기가 둘이면 넘음)
   → 💎+5 는 여기서 한 곳에서 셈(스크립트 속성 NOW_GEM = {d:오늘, c:{아이:n}} · 잠금 안) · 같은 아이 60초에 1번 · /hy/msg/<k>/<id> = {e, g, at}
   k = /hy/now 칸 이름(아이 id) · e = clap|tip|come|bye(now.js E) · g = 0|5 · 하루 3번을 넘으면 g:0 으로 보내고 cap:1 */
function nowMsg_(d){ const k = String(d.k || ""), e = String(d.e || ""), g0 = Number(d.g) === 5 ? 5 : 0;
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(k) || ["clap","tip","come","bye"].indexOf(e) < 0) return json_({ok:false, err:"bad"});
  const c = CacheService.getScriptCache(); if (c.get("nm_" + k)) return json_({ok:false, err:"wait"});
  let g = g0, left = 3; const day = chToday_(0);
  if (g0){ const r = acLocked_(()=>{ const P = PropertiesService.getScriptProperties(), o = acJ_(P.getProperty("NOW_GEM"), {}); const S = o.d === day ? o : {d:day, c:{}};
      const n = +S.c[k] || 0; if (n >= 3){ g = 0; left = 0; return null; } S.c[k] = n + 1; left = 3 - S.c[k]; P.setProperty("NOW_GEM", JSON.stringify(S)); return null; }); if (r) return r; }
  const id = "t" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  if (!acFb_("/hy/msg/" + k + "/" + id, {e, g, at:Date.now()})) return json_({ok:false, err:"fb", why:String(AC_FBC)});
  c.put("nm_" + k, "1", 60); return json_({ok:true, v:SERVER_V, g, left, cap:g0 && !g ? 1 : 0}); }
function chatT_(d){
  if (d.type === "chatGet"){ const day = chDay_(d.day) || chToday_(0), kind = d.kind === "d" || d.kind === "m" ? d.kind : "a", U = chUsers_(), now = Date.now();
    const Pr = acFbGet_("/kchat/rep/" + day), PP = Pr.ok ? chObj_(Pr.v) : {}, rn = k=>Object.keys(chObj_(PP[k])).length;
    let list = [], rooms = [];
    if (kind === "a"){ const A = acFbGet_("/kchat/a/" + day); if (!A.ok) return json_({ok:false, err:"fb", why:String(AC_FBC)}); const R = acFbGet_("/kchat/r/" + day), a = chObj_(A.v), r = R.ok ? chObj_(R.v) : {};
      list = Object.keys(a).sort().map(k=>{ const v = a[k] || {}, w = chWho_(U, v.u, v.n), u = U[v.u] || {};
        return {id:k, u:String(v.u || ""), aid:w.aid, rid:u.rid || "", n:String(v.n || ""), t:String(v.t || w.t || ""), m:String(v.m || ""), at:+v.at || 0, b:v.b ? 1 : 0, r:String((r[k] || {}).m || ""), rep:rn(k), tch:w.tch}; }); }
    else { const base = kind === "d" ? "/kchat/d" : "/kchat/m", X = acFbGet_(base); if (!X.ok) return json_({ok:false, err:"fb", why:String(AC_FBC)}); const XR = acFbGet_(base + "r"), x = chObj_(X.v), xr = XR.ok ? chObj_(XR.v) : {};
      Object.keys(x).sort().forEach(g=>{ const msgs = chObj_(x[g]), raw = chObj_(xr[g]);
        const L = Object.keys(msgs).sort().filter(k=>chDayOf_((msgs[k] || {}).at) === day).map(k=>{ const v = msgs[k] || {}, w = chWho_(U, v.u, v.n);
          return {id:k, u:String(v.u || ""), aid:w.aid, n:String(v.n || ""), m:String(v.m || ""), at:+v.at || 0, b:v.b ? 1 : 0, r:String((raw[k] || {}).m || ""), rep:rn((kind === "d" ? "d~" : "m~") + g + "~" + k), st:+v.st || 0}; });
        if (!L.length) return;
        const who = (kind === "d" ? g.split("~") : [g]).map(u=>({u, n:(U[u] || {}).n || "", aid:(U[u] || {}).id || ""}));
        rooms.push(kind === "d" ? {pair:g, who, list:L} : {to:g, who, list:L}); }); }
    const C = acFbGet_("/kchat/cfg"), Mu = acFbGet_("/kchat/mute"), Ro = acFbGet_("/kchat/rok/" + day), mute = {};
    Object.keys(Mu.ok ? chObj_(Mu.v) : {}).forEach(u=>{ const e = +Mu.v[u] || 0; if (e > now) mute[u] = e; });
    let trig = null; try { if (typeof ScriptApp !== "undefined") trig = ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction() === "chatArcRun"); } catch(e){}
    const P = PropertiesService.getScriptProperties();
    return json_({ok:true, v:SERVER_V, day, kind, list, rooms, cfg:C.ok ? chObj_(C.v) : {}, mute, rok:Ro.ok ? chObj_(Ro.v) : {}, arcAt:+(P.getProperty("CHAT_ARC_AT") || 0), trig}); }
  if (d.type === "chatDel"){ const kind = d.kind === "d" || d.kind === "m" ? d.kind : "a", id = String(d.id || "");
    if (!CH_ID_RE.test(id) && !/^[\w-]{2,60}$/.test(id)) return json_({ok:false, err:"bad"});
    let p, pr;
    if (kind === "a"){ const day = chDay_(d.day); if (!day) return json_({ok:false, err:"bad"}); p = "/kchat/a/" + day + "/" + id; pr = "/kchat/r/" + day + "/" + id; }
    else if (kind === "d"){ const pair = String(d.pair || ""); if (!CH_PAIR_RE.test(pair)) return json_({ok:false, err:"bad"}); p = "/kchat/d/" + pair + "/" + id; pr = "/kchat/dr/" + pair + "/" + id; }
    else { const to = String(d.to || ""); if (!CH_KID_RE.test(to)) return json_({ok:false, err:"bad"}); p = "/kchat/m/" + to + "/" + id; pr = "/kchat/mr/" + to + "/" + id; }
    if (!acFb_(p, null)) return json_({ok:false, err:"fb", why:String(AC_FBC)}); acFb_(pr, null); return json_({ok:true, v:SERVER_V}); }
  if (d.type === "chatArc"){ const r = chatArc_(); return json_(Object.assign({v:SERVER_V}, r)); }
  if (d.type === "chatSetup"){ const r = chatSetup(); return json_(Object.assign({v:SERVER_V}, r)); }
  /* (v754 P4) ⚙️ 채팅 설정 — cl = 수업 중 잠금(없으면 1) · pc = 학원 패드 채팅(없으면 /hy/acon/pc) · 0 · 1 만 · 준 칸만 바꿈 · get:1 = 읽기만 */
  if (d.type === "chatCfg"){ const o = {}; ["cl", "pc"].forEach(k=>{ if (d[k] === 0 || d[k] === 1 || d[k] === "0" || d[k] === "1") o[k] = +d[k]; });
    if (!Object.keys(o).length){ if (!d.get) return json_({ok:false, err:"bad"}); const C0 = acFbGet_("/kchat/cfg"); return C0.ok ? json_({ok:true, v:SERVER_V, cfg:chObj_(C0.v)}) : json_({ok:false, err:"fb", why:String(AC_FBC)}); }   // get:1 = 읽기만 (관리 🏫 학원 패드 줄)
    if (!acFbPatch_("/kchat/cfg", o)) return json_({ok:false, err:"fb", why:String(AC_FBC)});
    const C = acFbGet_("/kchat/cfg"); return json_({ok:true, v:SERVER_V, cfg:C.ok ? chObj_(C.v) : o}); }
  /* (v754 P4) 🔇 쉬기 — min 10 · 'day'(오늘 = 한국 자정까지) · 1~1440 분 · 0 = 풀기 */
  if (d.type === "chatMute"){ const uid = String(d.uid || ""); if (!CH_KID_RE.test(uid)) return json_({ok:false, err:"bad"});
    const now = Date.now(); let until = 0;
    if (d.min === "day"){ const k = now + 9 * 3600e3; until = (Math.floor(k / 864e5) + 1) * 864e5 - 9 * 3600e3; }
    else { const m = Math.round(Number(d.min)); if (!(m >= 0 && m <= 1440)) return json_({ok:false, err:"bad"}); until = m ? now + m * 60000 : 0; }
    if (!acFb_("/kchat/mute/" + uid, until || null)) return json_({ok:false, err:"fb", why:String(AC_FBC)});
    return json_({ok:true, v:SERVER_V, uid, until}); }
  /* (v754 P4) 🚩 7일 안 처리 안 한 신고 — 큰 방 · 둘이 방 · 편지 (글이 지워졌으면 gone:1) */
  if (d.type === "chatRep"){ const U = chUsers_(), cut = chToday_(CH_KEEP), days = chFbKeys_("/kchat/rep"); if (days === null) return json_({ok:false, err:"fb", why:String(AC_FBC)});
    const list = [];
    days.filter(x=>chDay_(x) && x >= cut).sort().forEach(day=>{ const P = acFbGet_("/kchat/rep/" + day); if (!P.ok) return; const p = chObj_(P.v), O = acFbGet_("/kchat/rok/" + day), ok = O.ok ? chObj_(O.v) : {};
      Object.keys(p).forEach(key=>{ if (ok[key]) return; const k = chKey_(key); if (!k) return; const by = chObj_(p[key]);
        const M = acFbGet_(chMsgPath_(k, false)), v = M.ok ? chObj_(M.v) : {}, R = acFbGet_(chMsgPath_(k, true)), w = chWho_(U, v.u, v.n);
        const last = Math.max.apply(null, Object.keys(by).map(u=>+by[u] || 0).concat([0]));
        list.push(Object.assign({day, key, kind:k.kind, id:k.id, u:String(v.u || ""), n:w.n, aid:w.aid, t:String(v.t || w.t || ""), m:String(v.m || ""), r:R.ok ? String(chObj_(R.v).m || "") : "", rep:Object.keys(by).length, at:+v.at || 0, last, gone:M.ok && !v.u ? 1 : 0, tch:w.tch},
          k.pair ? {pair:k.pair, room:"👫 " + chPairNm_(U, k.pair)} : {}, k.to ? {to:k.to, room:"📮 " + w.n + "→" + ((U[k.to] || {}).n || k.to)} : {})); }); });
    list.sort((a, b)=>b.last - a.last); return json_({ok:true, v:SERVER_V, list:list.slice(0, 50), n:list.length}); }
  /* (v754 P4) 🚩 처리함 {day, rk, how} — how: ok(괜찮음) · del(지움) · mute(쉬기) — 목록에서 빠짐 */
  if (d.type === "chatRepOk"){ const day = chDay_(d.day), key = String(d.rk || ""), how = String(d.how || "ok");   // rk = 🚩 key (「key」 칸은 시트 서버 요청 열쇠 HYENG 이라 못 씀)
    if (!day || !chKey_(key) || ["ok", "del", "mute"].indexOf(how) < 0) return json_({ok:false, err:"bad"});
    if (!acFb_("/kchat/rok/" + day + "/" + key, {at:Date.now(), how})) return json_({ok:false, err:"fb", why:String(AC_FBC)}); return json_({ok:true, v:SERVER_V}); }
  /* (v754 P4-J) 🧑‍🏫 선생님도 채팅방 안에 — 주인 기기(열쇠) = t_0 */
  if (d.type === "chatTok"){ const n = chTchName_(d.n); if (!n) return json_({ok:false, err:"name"}); return chTchDev_("t_0", n, d.dev, d.dn, false); }
  if (d.type === "chatGrant"){ const n = chTchName_(d.n); if (!n) return json_({ok:false, err:"name"});
    const want = PropertiesService.getScriptProperties().getProperty("ADMIN_KEY"); if (want && String(d.pw || "") !== want){ badHit_(); return json_({ok:false, err:"pw"}); }   // 주인 비밀번호(관리 비밀번호)를 한 번 더 — 연결된 기기 열쇠만으로는 권한을 못 줌
    const o = chTchGet_(); let t = o.list.find(x=>x.uid !== "t_0" && x.n === n), uid = t ? t.uid : "";
    if (!uid){ let i = 1; while (o.list.some(x=>x.uid === "t_" + i) || acJ_(CacheService.getScriptCache().get("chgu_t_" + i), null)) i++; if (i > 999) return json_({ok:false, err:"full"}); uid = "t_" + i; }
    const code = code6_(), c = CacheService.getScriptCache(); c.put("chg_" + code, JSON.stringify({uid, n}), 1800); c.put("chgu_" + uid, JSON.stringify({n}), 1800);
    return json_({ok:true, v:SERVER_V, code, ttl:1800, uid, n}); }
  if (d.type === "chatTchList"){ const o = chTchGet_(); return json_({ok:true, v:SERVER_V, list:o.list.map(t=>({uid:t.uid, n:t.n, owner:t.uid === "t_0" ? 1 : 0, devs:(t.devs || []).map(x=>({dk:x.dk, n:x.n, at:+x.at || 0, u:+x.u || 0, on:x.off ? 0 : 1}))}))}); }
  /* 끄기(on:0) · 다시 켜기(on:1) · 빼기(del:1) — 기기 하나(dk) 또는 그 선생님 모두 · kdev 를 지우면 그 출입증은 규칙에서 바로 막힘 */
  if (d.type === "chatRevoke"){ const uid = String(d.uid || ""), dk = d.dk ? acDk_(d.dk) : ""; if (!CH_TCH_RE.test(uid) || (d.dk && !dk)) return json_({ok:false, err:"bad"});
    return acLocked_(()=>{ const o = chTchGet_(), t = o.list.find(x=>x.uid === uid); if (!t) return json_({ok:false, err:"gone"});
      t.devs = Array.isArray(t.devs) ? t.devs : []; const L = dk ? t.devs.filter(x=>x.dk === dk) : t.devs.slice(); if (dk && !L.length) return json_({ok:false, err:"gone"});
      const on = !d.del && (d.on === 1 || d.on === "1");
      for (const x of L){ if (!acFb_("/kdev/" + uid + "/" + x.dk, on ? true : null)) return json_({ok:false, err:"fb", why:String(AC_FBC)}); x.off = on ? 0 : 1; }
      if (d.del){ t.devs = t.devs.filter(x=>L.indexOf(x) < 0); if (!t.devs.length){ o.list = o.list.filter(x=>x !== t); acFb_("/kchat/tch/" + uid, null); } else chTchSync_(t); }
      else chTchSync_(t);
      chTchSave_(o); return json_({ok:true, v:SERVER_V}); }); }
  return json_({ok:false, err:"type"}); }

/* 선생님 쪽 (teacher_ 안에서 열쇠 확인 뒤) */
function acctT_(d){
  const pub = a=>({uid:a.uid, id:a.id, n:a.n, t:a.t, rid:a.rid, pk:a.pk, fails:a.fails, lock:a.lock > Date.now() ? a.lock : 0, tl:a.fails >= 10, st:a.st,
    devs:a.devs.map(x=>({dk:x.dk, n:x.n, at:x.at, u:x.u})), pend:a.pend.filter(x=>x && x.st === "w" && Date.now() - (x.at || 0) < 864e5).map(x=>({pid:x.pid, n:x.n, at:x.at})), made:a.made, last:a.last, tag:a.tag || "",
    ask:a.pend.reduce((m, x)=>x && x.st === "w" && Date.now() - (x.at || 0) >= 864e5 ? Math.max(m, x.at || 0) : m, 0)});   /* (v789) ask = 승인을 못 받고 하루가 지난 마지막 요청 */
  if (d.type === "acctList"){ const {rows} = acRows_(); return json_({ok:true, v:SERVER_V, fb:acFbChk_(), open:+(PropertiesService.getScriptProperties().getProperty("ACCT_OPEN") || 0), list:rows.map(r=>pub(acObj_(r)))}); }
  if (d.type === "acctOpen"){ const days = Math.max(0, Math.min(14, Math.round(Number(d.days) || 0))), P = PropertiesService.getScriptProperties();
    if (days) P.setProperty("ACCT_OPEN", String(Date.now() + days * 864e5)); else P.deleteProperty("ACCT_OPEN");
    return json_({ok:true, v:SERVER_V, open:days ? Date.now() + days * 864e5 : 0}); }   // (v28b) 계정 켜기와 따로 — 예전엔 「승인 없이 3일」을 누르면 계정까지 켜졌음 (아이디를 다 만들기 전에 켜지면 안 됨)
  if (["acctPark","acctParkUse","acctParkDel"].indexOf(d.type) >= 0) return acPark_(d);   // (v744) 📦 맡긴 기록
  /* (v32) 🏫 학원 패드 — 그 패드에서 등록(이 기기 dk) · 목록 · 지우기 */
  if (d.type === "acctPadReg"){ const dk = acDk_(d.dev), n = txt_(plain_(d.n), 20) || "학원 패드"; if (!dk) return json_({ok:false, err:"dev"});
    return acLocked_(()=>{ const o = acPads_(); if (!o[dk] && Object.keys(o).length >= AC_PAD_MAX) return json_({ok:false, err:"max"});
      const ps = acRnd_(32); o[dk] = {n, at:Date.now(), u:Date.now(), hs:hex_("hyeng-ps:" + ps)}; acPadsPut_(o); return json_({ok:true, v:SERVER_V, ps, n}); }); }
  if (d.type === "acctPadList"){ const o = acPads_(); return json_({ok:true, v:SERVER_V, list:Object.keys(o).map(k=>({dk:k, n:o[k].n, at:o[k].at, u:o[k].u || 0})).sort((x, y)=>String(x.n).localeCompare(String(y.n)))}); }
  if (d.type === "acctPadDel"){ const dk = acDk_(d.dk); return acLocked_(()=>{ const o = acPads_(); if (!o[dk]) return json_({ok:false, err:"nopad"}); delete o[dk]; acPadsPut_(o); return json_({ok:true, v:SERVER_V}); }); }
  /* (v34 · v753 P1 고침) 켜고 끄기는 on · at 칸만 PATCH — 예전 PUT(통째로)은 같은 칸의 gst · out · pc 를 지웠음 (끄기 = on · at 만 지움) */
  if (d.type === "acctOn"){ if (!acFbPatch_("/hy/acon", d.on ? {on:1, at:Date.now()} : {on:null, at:null})) return json_({ok:false, err:"fb", why:String(AC_FBC)}); return json_({ok:true, v:SERVER_V, on:!!d.on}); }
  /* (v34 · v753 P1 고침) 🏫 학원 패드 「🚪 모두 종료」 out = 지금 시각(서버 시계) · 🙋 게스트 단추 gst = 1 / 0 — 선생님 열쇠로만 씀
     /hy/acon 은 규칙에 기기 쓰기 칸이 없음(누구나 쓰면 아무 기기가 모든 학원 패드를 계속 나가게 할 수 있음) · 패드는 읽기만 (acct.js Idle.outChk · padGst) */
  if (d.type === "acctAcon"){ const k = String(d.k || ""), o = {}; if (k === "gst") o.gst = Number(d.v) ? 1 : 0; else if (k === "out") o.out = Date.now(); else return json_({ok:false, err:"bad"});
    if (!acFbPatch_("/hy/acon", o)) return json_({ok:false, err:"fb", why:String(AC_FBC)}); return json_({ok:true, v:SERVER_V, k:k, val:o[k]}); }
  return acLocked_(()=>{ const {sh, rows} = acRows_();
    if (d.type === "acctMake"){ const L = Array.isArray(d.list) ? d.list.slice(0, 60) : [], res = [], now = new Date(); let made = 0;
      const live = rows.filter(x=>String(x[AI.st]) !== "closed"), ids = {}, nms = {}, bts = {}, rids = {};
      rows.forEach(x=>{ ids[String(x[AI.id])] = 1; });   /* (v35 · 2차 D closed_id_reuse) 졸업(닫힌) 계정 아이디도 다시 못 씀 — acctEdit 와 같게 */
      live.forEach(x=>{ nms[String(x[AI.t] || "") + "|" + acNk_(x[AI.n])] = 1; const k = String(x[AI.t] || "") + "|" + String(x[AI.bt]); bts[k] = (bts[k] || []).concat([String(x[AI.n])]); if (x[AI.rid]) rids[String(x[AI.rid])] = 1; });
      L.forEach(o=>{ const id = String(o.id || "").trim().toLowerCase(), n = txt_(plain_(o.n), 12), t = txt_(o.t, 20), rid = String(o.rid || "").replace(/[^\w-]/g, "").slice(0, 40), bd = String(o.bd || "");
        if (!AC_ID_RE.test(id) || AC_RESERVED.indexOf(id) >= 0) return res.push({id, n, err:"badid"});
        if (ids[id]) return res.push({id, n, err:"dupid"});
        if (!n || AC_STAFF.test(n)) return res.push({id, n, err:"badname"});
        if (nms[t + "|" + acNk_(n)]) return res.push({id, n, err:"dupname"});
        if (rid && rids[rid]) return res.push({id, n, err:"duprid"});
        if (!acBirthOk_(bd)) return res.push({id, n, err:"badbd"});
        const salt = acRnd_(16), bh = acPw_(salt, bd), bt = acMac_("bd:" + bd), uid = "k_" + acRnd_(12), k = t + "|" + bt, same = (bts[k] || []).slice();
        const row = AC_COLS.map(([c])=>({uid, id, n, t, rid, pk:"생일", salt, ph:bh, bh, bt, fails:0, lock:"", devs:"[]", pend:"[]", made:now, last:"", st:"", memo:""})[c]);
        sh.appendRow(row); made++; ids[id] = 1; nms[t + "|" + acNk_(n)] = 1; bts[k] = same.concat([n]); if (rid) rids[rid] = 1;
        res.push({id, n, uid, ok:1, sameBirth:same}); });
      return json_({ok:true, v:SERVER_V, made, res}); }
    const i = acFind_(rows, "uid", d.uid); if (i < 0) return json_({ok:false, err:"gone"});
    const r = rows[i], a = acObj_(r);
    if (d.type === "acctEdit"){
      if (d.id != null){ const id = String(d.id).trim().toLowerCase(); if (!AC_ID_RE.test(id) || AC_RESERVED.indexOf(id) >= 0) return json_({ok:false, err:"badid"});
        if (rows.some((x, j)=>j !== i && String(x[AI.id]) === id)) return json_({ok:false, err:"dupid"}); r[AI.id] = id; }
      if (d.t != null){ r[AI.t] = txt_(d.t, 20);   /* (v789) 옮길 반에 같은 이름이 있으면 막음 */
        if (d.n == null && rows.some((x, j)=>j !== i && String(x[AI.st]) !== "closed" && String(x[AI.t] || "") === String(r[AI.t] || "") && acNk_(x[AI.n]) === acNk_(r[AI.n]))) return json_({ok:false, err:"dupname"}); }
      if (d.n != null){ const n = txt_(plain_(d.n), 12); if (!n || AC_STAFF.test(n)) return json_({ok:false, err:"badname"});
        if (rows.some((x, j)=>j !== i && String(x[AI.st]) !== "closed" && String(x[AI.t] || "") === String(r[AI.t] || "") && acNk_(x[AI.n]) === acNk_(n))) return json_({ok:false, err:"dupname"}); r[AI.n] = n; acTagName_(tag_(r[AI.tag]), n); }
      acPut_(sh, i, r); return json_({ok:true, v:SERVER_V, a:pub(acObj_(r))}); }
    if (d.type === "acctPw"){ if (d.birth){ r[AI.ph] = r[AI.bh]; r[AI.pk] = "생일"; } else { const pw = String(d.pw || "").toLowerCase(), why = acPwWhy_(pw, a, r); if (why) return json_({ok:false, err:"badpw", why}); r[AI.ph] = acPw_(String(r[AI.salt]), pw); r[AI.pk] = "바꿈"; }
      a.fails = 0; a.lock = 0; acPut_(sh, i, acSync_(r, a)); return json_({ok:true, v:SERVER_V, a:pub(acObj_(r))}); }
    if (d.type === "acctUnlock"){ a.fails = 0; a.lock = 0; acPut_(sh, i, acSync_(r, a)); return json_({ok:true, v:SERVER_V, a:pub(acObj_(r))}); }
    if (d.type === "acctDev"){ const dk = acDk_(d.dk); a.devs = a.devs.filter(x=>x && x.dk !== dk); acFb_("/kdev/" + a.uid + "/" + dk, null); acPut_(sh, i, acSync_(r, a)); return json_({ok:true, v:SERVER_V, a:pub(acObj_(r))}); }
    if (d.type === "acctApprove"){ const p = a.pend.find(x=>x && x.pid === String(d.pid || "")); if (!p) return json_({ok:false, err:"pid"});
      p.st = d.yes ? "ok" : "no"; acPut_(sh, i, acSync_(r, a)); return json_({ok:true, v:SERVER_V, a:pub(acObj_(r))}); }
    if (d.type === "acctClose"){ a.devs.forEach(x=>{ if (x && x.dk) acFb_("/kdev/" + a.uid + "/" + x.dk, null); }); a.devs = []; a.pend = []; r[AI.st] = "closed";
      r[AI.memo] = "졸업 " + Utilities.formatDate(new Date(), TZ, "yyyy-MM-dd"); acPut_(sh, i, acSync_(r, a)); return json_({ok:true, v:SERVER_V}); }
    return json_({ok:false, err:"type"}); });
}

/* ── (v267) 오래된 기록 보관 — scores 가 너무 길어져 시트가 느려지면 ──
   KEEP_DAYS 보다 오래된 줄을 '보관' 탭으로 옮긴다 (지우지 않음). 시트 요약 탭들은 scores 만 보므로 옮긴 줄은 요약에서 빠진다.
   쓰는 법: 편집기 위 함수 고르기에서 archiveOld → ▶실행 (한 번)  ·  자동으로: ⏰ 트리거 → 트리거 추가 → archiveOld · 시간 기반 · 주 단위 */
const ARCHIVE_SHEET = "보관", KEEP_DAYS = 90;
function archiveOld(){
  const ss = SpreadsheetApp.openById(SHEET_ID), sh = sheet_();
  const lock = LockService.getScriptLock(); lock.waitLock(30000);
  try {
    const last = sh.getLastRow(); if (last < 2) return;
    const vals = sh.getRange(2, 1, last - 1, COLS.length).getValues(), cut = Date.now() - KEEP_DAYS * 864e5;
    let n = 0; while (n < vals.length && time_(vals[n][0]) && time_(vals[n][0]) < cut) n++;   // 줄은 시간 순서로 쌓여 있다 → 위에서부터
    if (!n) return;
    let ar = ss.getSheetByName(ARCHIVE_SHEET);
    if (!ar){ ar = ss.insertSheet(ARCHIVE_SHEET); ar.getRange(1, 1, 1, COLS.length).setValues([COLS.map(c=>c[1])]); ar.setFrozenRows(1); }
    const at = ar.getLastRow() + 1;
    ar.getRange(at, 1, n, COLS.length).setValues(vals.slice(0, n));
    ar.getRange(at, 1, n, 1).setNumberFormat("yyyy-mm-dd hh:mm");
    sh.deleteRows(2, n);
    Logger.log(n + "줄을 보관 탭으로 옮겼어요");
  } finally { try { lock.releaseLock(); } catch(_){} }
}

/* 편집기에서 ▶실행 으로 확인용 — 시트에 쓰지 않고 랭킹만 로그로 */
function test(){
  const out = doGet({parameter:{key:KEY, diff:"hard", range:"all", n:"5"}}).getContent();
  Logger.log(out);
}

/* ── (v306) 관리 화면 「📋 우리 반」 — 시트 요약 탭(수식이 계산한 것)을 보이는 글자 그대로 보낸다 (선생님 열쇠가 있어야) ── */
/* (v650 · 서버 v19) 🧠 며칠 뒤에도 기억하나 — 최근 14일 · 아이마다(태그 → 이름) 며칠 뒤 첫 번 맞힘/푼 수 · 그때 틀린 단어 · 🎤 말한 단어
   words = 반이 안 붙는 단어 [단어, 아이 수, 횟수] (아이 수 많은 순) */
function learn_(){
  const sh = sheet_(), last = sh.getLastRow(); if (last < 2) return {days:14, kids:[], words:[]};
  const n = Math.min(last - 1, 6000), rows = sh.getRange(last - n + 1, 1, n, COLS.length).getValues(), cut = Date.now() - 14 * 864e5, K = {}, W = {}, GU = {};
  rows.forEach(r=>{ const t = time_(r[C.date]); if (!t || t < cut) return;
    const tot = Number(r[C.rvn]) || 0, ok = Number(r[C.rvo]) || 0, sp = Number(r[C.sp]) || 0, ws = String(r[C.rvw] || "").split(",").map(x=>x.trim().toLowerCase()).filter(x=>x);
    /* (v653) 📒 문법 판(방식 study-grammar): 단어장 칸 「중등 문법 · 현재완료 ★4」 → 단원마다 맞힘/푼 수 */
    const gm = String(r[C.rule]) === "study-grammar" ? String(r[C.set] || "").replace(/\s*★\d+\s*$/, "").trim() : "", gr = gm ? (Number(r[C.right]) || 0) : 0, gt = gm ? gr + (Number(r[C.wrong]) || 0) : 0;
    if (!tot && !sp && !ws.length && !gt) return;
    const tg = String(r[C.tag] || "").trim(), nm = plain_(r[C.nick]), id = tg || nm; if (!id) return;
    const k = K[id] || (K[id] = {n:nm, ok:0, tot:0, sp:0, w:{}, g:{}}); k.n = nm;
    if (gt){ const a = k.g[gm] || (k.g[gm] = [0, 0, 0]); a[0] += gr; a[1] += gt; a[2]++; const u = GU[gm] || (GU[gm] = {k:{}, n:0, r:0, t:0}); u.k[id] = 1; u.n++; u.r += gr; u.t += gt; } k.ok += Math.min(ok, tot); k.tot += tot; k.sp += sp;
    ws.forEach(w=>{ k.w[w] = (k.w[w] || 0) + 1; const x = W[w] || (W[w] = {k:{}, n:0}); x.k[id] = 1; x.n++; }); });
  const kids = Object.keys(K).map(id=>{ const k = K[id]; const gw = Object.keys(k.g).filter(u=>k.g[u][1] >= 5).sort((a, b)=>k.g[a][0] / k.g[a][1] - k.g[b][0] / k.g[b][1])[0];
      return {n:k.n, ok:k.ok, tot:k.tot, sp:k.sp, w:Object.keys(k.w).sort((a, b)=>k.w[b] - k.w[a]).slice(0, 5).map(w=>[w, k.w[w]]), g:gw ? [gw, Math.round(k.g[gw][0] / k.g[gw][1] * 100)] : null}; })
    .sort((a, b)=>(a.tot ? a.ok / a.tot : 2) - (b.tot ? b.ok / b.tot : 2));
  const words = Object.keys(W).map(w=>[w, Object.keys(W[w].k).length, W[w].n]).sort((a, b)=>b[1] - a[1] || b[2] - a[2]).slice(0, 12);
  const gram = Object.keys(GU).map(u=>[u, Object.keys(GU[u].k).length, GU[u].n, GU[u].t ? Math.round(GU[u].r / GU[u].t * 100) : 0]).sort((a, b)=>a[3] - b[3]).slice(0, 30);   // [단원, 아이 수, 판 수, 정답률%] 낮은 것부터
  /* (v753 P1-D · 서버 v34) 📒 반별 문법 정답률 — gramT = {반 t: gram 과 같은 줄} (관리 📝 문법 숙제 한 장 · P1-F)
     반 = 명단(/hy/roster/k 의 n · t)을 게임 이름(👤 뗀 · 작은 글자)으로 맞춤 · 명단을 못 읽으면(FB_SECRET 없음 · 끊김) gramT 없음 → 관리 화면은 gram(반 전체) 값 */
  let gramT = null;
  if (gram.length){ const RO = acFbGet_("/hy/roster/k"), RK = RO.ok && RO.v && typeof RO.v === "object" ? RO.v : null;
    if (RK){ const nt = {}, GT = {}; Object.keys(RK).forEach(x=>{ const o = RK[x] || {}, nm = plain_(o.n).toLowerCase(); if (nm && o.t && typeof o.t === "string") nt[nm] = o.t; });
      Object.keys(K).forEach(id=>{ const k = K[id], t = nt[plain_(k.n).toLowerCase()]; if (!t) return;
        Object.keys(k.g).forEach(u=>{ const a = k.g[u], G = GT[t] || (GT[t] = {}), x = G[u] || (G[u] = {k:0, n:0, r:0, t:0}); x.k++; x.n += a[2] || 0; x.r += a[0]; x.t += a[1]; }); });
      gramT = {}; Object.keys(GT).forEach(t=>{ const G = GT[t]; gramT[t] = Object.keys(G).map(u=>[u, G[u].k, G[u].n, G[u].t ? Math.round(G[u].r / G[u].t * 100) : 0]).sort((a, b)=>a[3] - b[3]).slice(0, 30); }); } }
  return gramT ? {days:14, kids:kids, words:words, gram:gram, gramT:gramT} : {days:14, kids:kids, words:words, gram:gram};
}
function report_(){
  const ss = SpreadsheetApp.openById(SHEET_ID);
  const g = (name, a1)=>{ try { const sh = ss.getSheetByName(name); if (!sh) return [];
    return sh.getRange(a1).getDisplayValues().filter(r=>r.some(c=>String(c).trim() !== "")); } catch(err){ return []; } };   // (v308) 탭 칸이 바뀌어도 나머지는 보냄
  return {
    head:  (g("🏠 한눈에", "A2:A2")[0] || [""])[0],
    check: g("확인 필요", "A4:D40"),
    week:  g("주간 체크", "A5:R80"),
    weekOf: (g("주간 체크", "B2:B2")[0] || [""])[0],
    today: g("오늘의 30 요약", "A5:H80"),
    weekly: g("주간 리포트", "A5:M80"),
    miss:  g("틀린 단어", "A5:C40"),
    lesson: g("수업 기록", "A3:I40"),
    prog:  g("진도표", "A3:H80"),
    nicks: g("기기별 이름", "B5:B300").map(r=>String(r[0]).trim()).filter(n=>n && !/^PLAYER$/i.test(n)),   // (v308) 보내기 받는 아이 = 게임 이름(닉네임)
    acts:  actsWait_(),   // (v789) 🎁 아직 못 받은 조치
    tags:  tagList_().filter(x=>x.dev).map(x=>[x.tag, x.nick, x.first]),   // (v404) 🏷 태그 · 지금 이름 · 처음 이름
    learn: (function(){ try { return learn_(); } catch(err){ return null; } })(),
    rk:    (function(){ try { return rstat_(); } catch(err){ return {err:String(err).slice(0, 120)}; } })(),   // (v667) 📊 랭킹 통계 (주·월: 하루 1등 · 한 날 · 푼 문제)
    use:   (function(){ try { return use_(); } catch(err){ return null; } })(),       // (v654) 🎮 모드별 사용 시간   // (v650) 🧠 며칠 뒤에도 기억하나
    town:  g(TOWN_SHEET, "A1:K300")   // (v563) 🏝 마을 현황 — 머리 줄((v751) 아이·태그·마지막·코인·미끼·은행 코인·강화·버전 · 옛 시트는 보석 칸이 더 있음 → 관리 화면은 머리 이름으로 읽음) + 아이마다 한 줄
  };
}
