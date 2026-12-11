# P1-A — 1-7 버그 넷 + 시안 3차(비밀번호 칸 먼저 · 꼭대기 「1」 · :has 없애기)

가지 `big753-p1b` · 작업 폴더 `.wt/p1b`. 컨테이너가 다시 켜지며 끊긴 앞 시도의 고침(커밋 안 됨)을 읽어 보고 모두 살렸다(버린 것 없음).
그 뒤 시험을 다시 돌리고, 820 · 1366 화면을 더 찍어 시안과 맞춰 보았다.

## 한 것

### ① 서버 안내 (「서버를 vNN 으로」가 잘못 뜨던 것)
- `js/admin.js` 에 새 도우미를 넣었다.
  - `srvNeed(v)`: 서버가 연결되어 있고 정말 v 보다 낮을 때만 참.
  - `srvLast()`: 마지막으로 안 서버 버전(localStorage `hyeng_admin_srvv`). `check()` 가 srv.v>0 일 때 적는다.
  - `offLine()`: 카드 안 한 줄. 「📶 연결되면 보여요 · 마지막 11/26 14:00」(온라인 끔 · 열쇠 문제면 글만 다름).
- `klass` 의 네 곳(랭킹 통계 v23 · 며칠 뒤 v19 · 모드 사용 v21 · 문법 v20)은 `srvNeed` 일 때만 「vNN 으로」를 띄운다. 확인 중이거나 끊겼으면 `offLine()` 을 둔다.
- ⚙️ 🔌 연결 카드: 끊기면 「연결 안 됨 · 인터넷 확인 (지난번 v33)」.
- `acct.js AdmA.inner`: `nokey` · `badkey` = 「선생님 열쇠를 확인해요 (⚙️ 🔌 연결)」. 「v27 로」 글은 `type` 일 때만 뜬다.

### ② 같은 경고 한 곳 (⚠️ 한 줄 띠)
- 새 함수 `warnMsg()` · `warnStrip()` 을 만들었다.
  - `#adWarn.adWarn` 을 머리 줄 밑 · 위 탭(#adTabs) 바로 앞에 한 번만 만든다.
  - `connPaint()` 가 부를 때마다 글을 바꾼다.
  - 단추는 「다시 확인 ›」 또는 「🔌 연결 ›」이다.
  - ✕ 를 누르면 sessionStorage `hyeng_admin_warnx` 에 그 글 id 를 적는다. 같은 글은 이 탭이 열려 있는 동안 다시 안 나온다.
- `srvLine()` 을 탭 안에서 뺐다: nowPane · notice · send · sendPane · keyPane · klass.
  - 이제 `srvLine()` 은 `connCard()` 안(연결이 좋지 않을 때)에서만 부른다.
- `keyPane` 맨 위 = `connCard()`. SUBS 「🔑 서버 열쇠」 → 「🔌 연결 · 열쇠」.
- ☰ 더보기 맨 아래 연결 칸을 없앴다. 연결 점(`act conn`)은 휴대폰에서도 ⚙️ 설정 → 🔌 연결로 간다.
- `loadRep` 실패 알림은 5분 안에 다시 안 띄운다(`loadRep._t`).
- 「겹친 줄 · 패드 이름」
  - `team()` 의 padBar · cleanBar 를 `<div id="adFixW" class="adFixW">` 로 감쌌다(👥 정리 카드 한 곳).
  - `todo()` 에는 「명단에 정리할 줄 n개 … [👥 정리 ›]」 한 줄만 남겼다(go → class · adFixW).
- 「📌 확인 필요」
  - `klass`(시트 표)에서 뺐다. `checkCard`(단어·문법 보기)에만 있다.
  - 🏠 할 일 「시트에서 확인할 것 n건」을 누르면 기록 → 단어·문법 보기로 간다(`tdSec` 가 `v2Pref("rv","word")`).
- 시트 표 머리에서 「📶 인터넷 연결 안 됨 · 마지막으로 받은 것」 · 「기준」을 뺐다. 띠와 같은 말이라서다.

### ③ 휴대폰 표 → 줄마다 카드
- 새 함수 `tblFit(root)`.
  - 휴대폰(narrow ≤640)에서 머리 줄이 있는 `.adTbl` 가운데 6칸이 넘거나 옆으로 넘치는 표가 대상이다.
  - 칸마다 `data-h` 를 붙이고, `.stk` 와 `tr.hd` 를 붙인다.
  - 빈 값(- —)은 `.e` 로 숨기고, 긴 값은 `.w` 로 한 줄 전체에 둔다.
- 부르는 곳: `draw()` 끝 · accAll 의 MutationObserver · `v2Rv`(보기 바꾸기).
- PC · 패드는 그대로다(.stk 를 떼기만 함).
- 모양은 `css/admin.css` 의 `#adBody .adTbl.stk …` 이다. 첫 칸 = 이름 16px, 나머지는 2칸 격자다.

### ④ 보기 줄 · :has 없애기 · dvh
- `.a2Seg` 를 grid 4칸에서 flex 로 바꿨다(보기 수만큼).
  - 휴대폰은 한 줄 가로 밀기 · 13px 이다.
  - 그래서 「시트 표」가 둘째 줄로 밀리지 않는다.
- `#adBody:has(.a2RcV[data-rv=today][hidden]) #adAccBar` 를 없앴다.
  - 대신 `accAll` 이 「모두 펼치기」 띠를 `.a2RcV[data-rv=today]` 안에 넣는다.
- `html:has(#shAdmin.on)`(css/hy.css) 를 `html.adOpen` 으로 바꿨다.
  - index.html `AdmPin` 안의 MutationObserver 가 `#shAdmin` 의 class 를 따라 `<html>` 에 adOpen 을 붙였다 뗀다.
  - 그래서 `Admin.open`/`close` 는 그대로 두었고, 받기 전 껍데기도 같이 된다.
- `css/gramui.css` 의 `:has(.grQ.wr)` 4줄을 `.grWr` 로 바꿨다.
  - `js/gramui.js draw()` 가 처음 한 번 MutationObserver 를 걸어, `#stGram` 과 `.stWrap` 에 `.grWr` 을 붙였다 뗀다.
- dvh 앞에 vh 를 먼저 썼다.
  - admin.css: `#shAdmin.adPh .sheetIn.adIn` · `.a3ShIn`
  - hy.css: `.sheetIn.adIn` · `.sheetIn.adIn.okd`

### 시안 3차 — 비밀번호 칸 먼저 (P0a-m2)
- index.html, `var Admin = HYMOD.stub(…)` 바로 밑에 새 `AdmPin` 을 두었다.
  - 내놓는 것: `html(why)` · `go()` · `shell()` · `H`.
  - 받기 전에 `Admin.open()` 을 부르면 `AdmPin.shell()` 이 돈다. 관리 창 껍데기를 열고, 비밀번호 칸을 보이고, `HYMOD.warm("admin")` 으로 뒤에서 받기 시작한다.
  - 이 탭에서 10분 안에 비밀번호를 넣었으면(`Admin.isOn()`) 예전처럼 받은 뒤 바로 연다.
- `go()` 의 흐름
  - 비밀번호가 맞으면 sessionStorage `hyeng_admin_ok` · `hyeng_admin_tk` 를 넣는다. `Kid.setTeacher` · `Acct.recheck` 도 예전과 같다.
  - 다 받았으면 `Admin.open()`.
  - 아직이면 단추에 `.busy`(막대)를 붙이고 `HYMOD.need("admin",{quiet:1})` 를 기다린다. 받으면, 창이 아직 열려 있을 때만 연다.
  - 못 받으면 `.fail`(주황 「🔄 다시」)과 `#adPinNote` 한 줄을 보이고 `GUARD.report("mod", …)` 를 남긴다. 넣은 비밀번호는 그대로 둔다.
  - stale · run 오류(새 버전 · 코드 오류)는 예전 HYMOD 카드로 보낸다.
- `js/admin.js`
  - `pinBox()` = `AdmPin.html()`. `act("pin")` = `AdmPin.go()`.
  - `open()` 은 `!ok && fresh()` 이면 ok 와 tk 를 sessionStorage 에서 다시 읽는다. 막 넣은 경우에는 `check(true)` 를 부른다.
- 🔒 칸 CSS(`.adLock` · `.adPinGo.busy/.fail` · `.adPinNote`)는 admin.css 에서 css/hy.css 로 옮겼다(받기 전에도 그려지게).
- 선생님 기기 미리 받기(8초 뒤)는 손대지 않았다.

### 시안 3차 — 꼭대기 「1」
- `acct.js` 계정 카드 h3 안의 `<em class="adTabN">`(승인 기다림 수)는 위 탭용 absolute 라서 `#shAdmin` 기준으로 떠 있었다.
- `css/admin.css` 에 `#adBody .adCard h3 .adTabN{position:static;display:inline-block}` 를 넣었다. 이제 카드 제목 줄 안에 보인다.

## 시험 (모두 가짜 서버 · 죽은 프록시 · `flock …/p1test.lock` · HY_WORKERS=1)

| 시험 | 결과 | 메모 |
|---|---|---|
| adm753 (새 · part_A) | ALL OK (OK 80) | ① A~G · 390/820/1366 · 옛 브라우저 흉내(:has 규칙 지움) · HY_LAZY 비밀번호 칸(느림 · 실패 · 닫기) |
| adm735 | ALL OK | 끊김(Notice.fetch null)에도 「vNN 으로」 없음을 더함 |
| adm728 | ALL OK | 연결 점 → ⚙️ 🔌 연결(더보기 칸 없음) |
| adacc548 · dup365 · admin387 · admintest | ALL OK | admin387: 🏠 「👥 정리 ›」 → #adFixW 에서 빼기 · admintest: 새 열쇠 카드 위치를 연결 카드 밑부터 잼 |
| split753 | ALL OK | ⑨ ⑩ 은 비밀번호를 넣은 탭으로(받고 바로 엶 · 카드) · ⑧ 는 받기 끝까지 기다림 |
| tour738 · classtest · classroom · study474 · tag404 · dl753 · swver753 · gram651 | ALL OK | 관리 화면 · 나중 받기 · 문법 쓰기 문제 |
| swhash --check · node --check · index.html 스크립트 문법 | 통과 | |

`run_all.py` FAST 에 `adm753` 를 넣었다. `adm753.py` 는 `part_A(br)` 하나와 맨 아래 `PARTS = [part_A]` 이다.
다른 줄 담당은 `part_X` 를 만들고 이 목록에 한 줄만 더하면 된다. `python3 adm753.py part_A` 처럼 하나만 돌릴 수 있다.

## 숫자 (전 → 뒤)
- 끊김 + 예전 기록, 시트 표의 「서버를 vNN 으로」: 4개 → 0개. 카드 안은 「📶 연결되면 보여요」 4곳.
- 같은 연결 경고: 3~4 탭에 반복 → 띠 1개(머리 줄 8px 밑 · 높이 50px · 6탭 모두 1개).
- 390 표 옆 넘침: 118~272px → 0px(오늘 보기 1개 · 시트 표 2개 모두 카드).
- 📊 기록 보기 줄: 4칸 틀에 5개(둘째 줄) → 한 줄 5개(390 · 820, 옛 브라우저 흉내에서도).
- 관리 쪽 `:has(`: admin.css 1 · hy.css 관리 1줄(2곳) · gramui.css 4 → 0.

## 다음 담당이 알 것
- **⚠️ 띠 자리**: `warnStrip()` 은 `#adTabs` 바로 앞에 `#adWarn` 을 넣는다.
  - P1-C 의 🟢 띠를 머리 줄 밑에 넣을 때는 🟢 띠 → ⚠️ 띠 → 탭 순서가 되게 한다(시안 P1-7: 🟢 줄 밑).
  - 띠에 칩(🔐 승인 등)을 붙일 거면 `warnMsg()` 가 아니라 🟢 띠 쪽에 둔다.
- **연결 안내**: `srvLine()` 은 `connCard()` 안에서만 쓴다. 탭 안에 다시 넣지 않는다. 서버 버전 비교는 `srvNeed(v)` 를 쓴다(srv.v<0 · null 이면 거짓).
  - P1-D 의 「v34 전에는 2묶음만 · 『서버를 v34』 글 없음」도 이것으로 가르면 된다.
- **비밀번호**: 비밀번호 칸 HTML · 확인 · 해시는 index.html `AdmPin` 하나다. js/admin.js 의 잠긴 화면도 이것을 쓴다.
  - 시험에서 비밀번호를 흉내 낼 때는 adm753 G 처럼 `crypto.subtle.digest` 를 감싸 `AdmPin.H` 를 돌려준다.
  - sessionStorage `hyeng_admin_ok` 를 넣고 열면 예전처럼 바로 열린다.
- **html.adOpen**: `#shAdmin` 에 `on` 이 붙으면 저절로 붙는다(AdmPin 의 MutationObserver). 관리 창을 여닫는 새 길을 만들어도 따로 할 일 없다.
- **표 카드**: 표를 새로 만들면 첫 줄을 `<th>` 머리로 둔다. 그래야 휴대폰에서 `tblFit` 이 카드로 바꾼다. 카드로 바꾸기 싫은 표는 6칸 이하로 두고 옆으로 넘치지 않게 한다.
- **📌 확인 필요**: `#adCheck` 는 단어·문법 보기(checkCard) 하나다. `dash()` 안에도 있지만 dash 는 부르는 곳이 없는 옛 함수다(손대지 않음).
- **gramui**: `.grWr` 는 draw 가 건 MutationObserver 가 붙인다(`el._wrMo`). P1-B2(문법 틀)에서 `#stGram` 을 통째로 새로 만들면 `_wrMo` 도 새로 걸린다.
- **아직 남은 `:has(`**(P1 범위 밖 · 관리 화면과 상관없음 · 다음 정리 때):
  - css/hy.css 20줄(28곳). 공부 화면 `body:has(#scStudy.on.thM)` 11 · `#stLesson:has(.stFoot…)` 4 · `.stDot:has(img.ic.fl)` 4 · `.stWN:has(.stDot.now)` 3 · `#scSetup .setBoard:has(…)` 2 · `body:has(#scStudy.vLesson.on)` · `#scOver .resDuo:has(#oBoss:empty)` · `.wbCols:has(> :only-child)` · `.ppChk:has(input:checked)`(시험지 옵션).
  - css/class.css 10곳 · css/paper.css 2곳.
  - js/*.js · acct.js · chat.js 에는 없음.
- 관리 화면 안 「💬 학부모 문자」 카드 · 「학부모 문자 → 기록」 글은 P1-F 에서 지운다(이번에 손대지 않음).
