# P1-fix — 점검(검토)에서 나온 것 고치기 (F1~F9 · V1~V10)

가지 `big753-p1b` · 작업 폴더 `.wt/p1b`. 항목마다 먼저 직접 확인(재현)하고, 진짜면 고침. 아이 이름은 모두 지어낸 별명(토토 · 별사탕 · 콩콩 …).
GAME_VER · sw.js VERSION 은 그대로(v752). sw 목록 파일을 고쳐서 `python3 tools/swhash.py` → `--check` OK(MODH 9개 · ?h= 8개 · HASH 49개).

## 한눈에

| id | 크기 | 재현 | 한 것 |
|---|---|---|---|
| F1 | high | 맞음 — gs_rules753 BAD 1 · gs_fakesrv753 BAD 3 · rules753.py BAD 2 (기준 c313ca58 은 모두 OK) | 규칙 되돌림 + Code.gs `acctAcon` 으로 씀 → 세 시험 ALL OK |
| F2 | mid | 맞음 — sim_stale.js(검토 것)로 26시간 전 남은 줄이 「지금 1명」 · 마지막 = 연 시각 | 처음 받은 줄은 나이와 상관없이 그 줄 시각 |
| F3 | low | 맞음(코드) — document.hidden 보는 곳 0 → 숨겨도 /hy/now 듣기 · 1분 /hy/day · 30초 대화 읽기 계속 | 숨으면 듣기 닫고 다 쉼 · 보이면 한 번 새로 |
| F4 | low | 맞음(셈만 · 바이트는 못 잼) | **안 고침** — FB 바탕(index.html FB) 손대야 함 → P7/P8 예산에 넘김 |
| F5 | low | 맞음(코드) — acctOn 이 PUT = 계정 끄고 켜면 gst · pc · out 이 사라짐 | acctOn 을 PATCH(on · at 만) |
| F6 | low | 맞음(코드) — 읽는 중에 누르면 빈 목록으로 /hy/hw/cur 통째로 씀 | 읽기 기다림 + 이 숙제 칸만 씀 + 실패 알림 |
| F7 | low | 맞음(기기마다 셈) | **글로만** — 아래 「알아 둘 것」 · P7-3 메모 |
| F8 | low | 맞음(코드) — 아이 시계가 2시간 늦으면 「2시간」째 | 같은 시계끼리 빼고 받은 뒤 시간만 더함 · 0~3시간 밖은 안 보임 |
| F9 | low | 맞음(시험 없음) | gs 시험 더함(코인 받음 · 모르는 종류 거부) · P7 메모 |
| V1 | mid | 맞음 — 「📌 복습 0/3」 누르면 반 숙제 16문제 | 칩에 숙제 id · 그 카드만 엶 |
| V2 | mid | 맞음 — 🏠 8 · ⚔️ 5 · ⚙️ 2 · 📊 1 | 다 왔을 때만 새로 셈 · 아니면 마지막 값 → 모든 탭 8 |
| V3 | mid | 맞음 — 820 「13…」 · 점 9½개 | 820 두 칸의 펼친 줄을 좁게 맞춤 → 13/30 · 점 10개 다 보임 |
| V4 | mid | 맞음 — TV My Town 「🏡 My To…」 | TV 글씨 2.1vw(시안 크기) · 작은 칸은 그림만 → 1280 · 1366 · 1920 안 잘림 |
| V5 | low | 맞음 — ⭐ 26×26 이 줄 모서리 밖 | 줄 안 왼쪽 44×44 |
| V6 | low | 맞음 | P1 새 단추 중 쉬운 것 44 로(아래 목록) · 옛 단추는 그대로 |
| V7 | low | 맞음 — 820 「… 5분…」 반 이름 잘림 | 두 줄까지 |
| V8 | low | 맞음 — 390 토스트 두 줄(높이 66) | house.html 한 줄 `#toast{width:max-content}` → 한 줄(46) |
| V9 | low | 맞음 — 복습인데 「📌 단어 숙제 1/6」 | 위 글 · 카드 단추 · 끝 화면 모두 「복습」 |
| V10 | low | 맞음 — 「~11. 29.」 | 「~11/29」 (띠 칩과 같게) |

「아님」 항목은 없음(모두 맞았음). V 항목은 검토 사진(p1rev/shot)과 같은 화면을 part_X 에서 열어 확인. 큰 화면 변경이 필요해 blocked 로 둔 것도 없음.

## 항목마다

### F1 (high) — /hy/acon 기기 쓰기 칸
- 재현: 고치기 전 사본(검토 p1rev/wt)에서 다시 돌림 — `gs_rules753.js` = BAD 1/285(「server 단계 A: hy/acon 기기·아이 쓰기 = 거부」) · `gs_fakesrv753.js` = BAD 3/35(pc 401 · /deny · warn 목록). 검토 기록으로는 `rules753.py` BAD 2. 규칙 파일을 기준(c313ca58)으로 되돌리니 모두 OK → 이 차이 때문인 것 맞음. 「모두 종료」 값을 아무 기기가 쓸 수 있는 것도 맞음(그 칸 규칙이 `.write: true` · 열쇠 검사 없음).
- 고침:
  - `server/firebase-rules.json` — P1-G 가 넣은 `/hy/acon {pc, gst, out}` `.write: true` 14줄을 뺌 = 기준과 같음(기기 · 아이 쓰기 = 거부).
  - `server/Code.gs` — 선생님 동작 `acctAcon` 새로: `k=gst` → 0/1(숫자 아니면 0, 0 아닌 수는 1) · `k=out` → **서버 시각**(보낸 값 안 믿음) · 다른 k(on · pc · 없음) = `err:"bad"`. 선생님 열쇠(tk) 없거나 틀리면 거부(다른 acct 동작과 같은 문). 쓰기는 새 `acFbPatch_`(FB_SECRET 로 PATCH — 다른 칸 안 지움). SERVER_V 는 33 그대로(올리는 건 P7).
  - `acct.js` `AcctAdm.mcSet` — FB.update 대신 `Acct.call({type:"acctAcon", tk, k, v})`. 돌려줌 true · `"old"`(서버가 아직 v33 이라 `err:"type"`) · false.
  - `js/admin.js` 🚪 모두 종료 · 🙋 게스트 — `"old"` 이면 「⚠️ 시트 서버를 새 판(v34)으로 바꾼 뒤에 돼요」 (예전 「인터넷을 확인해요」 대신).
  - 🏫 패드 채팅 `pc`(v751 · acct.js padChat)는 기준에서도 규칙이 없던 것이라 그대로 둠 — P7 7-2 `chatCfg` 가 Code.gs 로 옮김(계획 그대로).
- 합치기 보고 바로잡기: P1 합치기 보고에서 「남은 실패는 이 합치기 때문이 아님」이라고 한 것 중 **gs_rules753 · gs_fakesrv753 · rules753 실패는 P1-G 규칙 때문이었음**. 지금은 셋 다 ALL OK. P1-G.md 에도 바로잡는 줄을 더함.
- 시험: `gs_p1fix753.js`(새) 둘째 부분 — 기기 PATCH/PUT /hy/acon out · gst · pc · on = 모두 401 · acctAcon out = 서버 시각 · gst 1/0/"5"→1 · on/pc/zz/없음 = bad · 열쇠 없음/틀림 = 거부. `acct753.py` ① 을 이에 맞게 바꿈(기기 쓰기 401 · gs acctAcon 으로 씀). `adm753.py` part_G ⓪ · ⑨ · ⑩ 도 「규칙에 acon 없음」 · 「acctAcon 으로 보냄」으로 바꿈.
- **P7 이 할 것**: Apps Script 를 v34 로 게시해야 「모두 종료」 · 게스트 단추가 실제로 됨(그 전에는 위 「새 판」 알림). 규칙은 손댈 것 없음.

### F2 (mid) — 처음 받은 오래된 줄이 「지금」으로 보임
- 재현: 검토의 `sim_stale.js` 를 고치기 전 · 뒤 HyNowT 로 돌림 — 전: 「지금 1명」(묶음 s) · 마지막 = 관리 화면 연 시각 / 뒤: 0명 · 마지막 = 26시간 전 진짜 시각 · 2분 된 줄은 둘 다 안 보임. adm753 part_X 에도 같은 상황을 넣음.
- 고침(`HyNowT.got`): 처음 받을 때 `at` 이 있고 지금보다 앞이 아니면 **나이와 상관없이** `rx = at`. 시각이 없거나 미래인 줄만 `rx = now`. `C.FIRST` 는 이제 안 씀(지우지는 않음).
- 남는 것(알고 둠): 아이 기기 시계가 60초 넘게 늦으면 관리 화면을 연 처음에는 그 아이가 빠져 보이고, 그 기기의 다음 알림(15~20초 안)부터 나옴. 시험에 그대로 넣음(F3 쪽 「다음 쓰기에 나옴」).

### F3 (low) — 숨겨도 계속 받음
- 재현(코드): `grep document.hidden js/admin.js` = 0줄 — tick · day · vcLines · listen 어디에도 숨김 검사가 없음.
- 고침: `HyNowT.visW()`(visibilitychange 하나만 등록) — 숨으면 /hy/now 듣기 닫기 · 5초 tick 멈춤. `tick` · `day()`(force 아닐 때) · `vcLines` 는 `document.hidden` 이면 안 함. 다시 보이면(관리 화면이 열려 있을 때만) 같은 자리 다시 듣기(처음 받은 줄 규칙) · tick 다시 · 오늘 기록 한 번 · 그림. 보이던 줄은 새 값이 올 때까지 그대로(깜빡임 없음). 관리 화면을 닫은 뒤에는 다시 듣지 않음.
- 시험: part_X F3 — 숨김 → 듣기 닫힘 · /hy/day · vc 읽기 0 · 보임 → 다시 들음 · 닫힌 관리 화면은 안 들음.

### F4 (low) — prio 로 밀린 듣기가 6초 GET
- 확인: 맞음(adm753 ⑫ 가 lo 1개가 poll 로 바뀐 것을 봄). 바이트는 FB.stat 에 없어 못 잼.
- **안 고침**: index.html FB 바탕(다른 담당 함수 · 모든 화면이 씀)을 바꿔야 하고, 늦추는 값은 측정이 먼저. P7/P8 다운로드 예산 때 「밀린 경로 바이트 재기 · 주간 경로는 30초 poll」로 넘김.

### F5 (low) — acctOn 이 /hy/acon 통째로 바꿈
- 재현(코드): `acFb_("/hy/acon", on ? {on:1, at} : null)` = PUT(통째로 바꿈)이라 gst · pc · out 이 사라짐.
- 고침: `acctOn` 을 `acFbPatch_("/hy/acon", on ? {on:1, at} : {on:null, at:null})` 로. 다른 칸이 없으면 /hy/acon 자체가 없어짐(예전 off 와 같음).
- 시험: gs_p1fix753 — on/off 뒤 gst · pc · out 그대로 · 아무것도 없을 때 off → /hy/acon null.

### F6 (low) — 숙제 목록 읽는 중에 내면 다른 반 숙제가 지워짐
- 재현(코드): `HyHW.check()` 가 읽는 중이면 바로 옛 값을 돌려주고(index.html `if(this._busy) return …`), 그 뒤 `HyHW.save(next)` = FB.set("/hy/hw/cur", 통째로). 처음 읽기 전 `L=[]` 이면 다른 반 숙제가 지워짐. part_X 에 이 상황(읽는 중 + 다른 반 숙제)을 넣어 고친 뒤를 확인.
- 고침(js/admin.js 만 · index.html HyHW 는 안 건드림):
  - `HyNowT.hwFresh()` — 읽는 중이면 끝날 때까지(250ms × 40 = 10초까지) 기다렸다 `check(true)`.
  - `HyNowT.hwPut(next, c, drop)` — `FB.update("/hy/hw/cur", {새 id: 숙제, 바뀌는 앞 숙제 id: null})` = 이 칸만 씀. 옛 모양(숙제 하나)일 때만 예전처럼 통째로.
  - `hwWords`(🔁 복습 · 단어 숙제) · `whGo` 문법 숙제 둘 다 이 길로. popGo 🔁 복습과 hwWords 에 실패 알림(「⚠️ 숙제를 못 냈어요 — 와이파이를 확인하고 다시 눌러 주세요」).
- 시험: part_X F6 — 읽는 중에 내도 다른 반 숙제 그대로 · 앞 복습만 null · FB.update 한 번 · FB.set 없음.

### F7 (low) — 「한 아이 하루 3번」 💎+5 가 기기마다
- 맞음. **글로만 둠**(공유 셈 자리를 만들려면 규칙이 먼저 — P7-3): 선생님 쪽 `hyeng_admin_nowgem` · 아이 쪽 `hyeng_now_gem` 둘 다 그 기기 localStorage. 아이가 기기 둘, 선생님이 기기 둘이면 3번을 넘을 수 있음. /hy/msg 가 P7-3 전까지 누구나 쓰기라 💎+5 글을 아무나 보낼 수 있는 것도 그대로(알려진 위험).
- P7-3 메모: /hy/msg g:5 는 선생님 토큰만 · 하루 셈은 /hy/day/<d>/<id>/g5 같은 한 자리에서.

### F8 (low) — 「n분째」가 아이 시계 − 선생님 시계
- 재현(코드): `this.dur(now - x.s)` — x.s 는 아이 기기 시계, now 는 선생님 시계. part_X 에 아이 시계 2시간 늦은 줄을 넣어 고친 뒤를 확인.
- 고침: `HyNowT.sDur(o, now)` = (아이가 쓴 `at` − 아이 `x.s`, 같은 시계끼리) + (받은 뒤 지난 선생님 시간). 0 ~ 3시간 밖이면 −1 → 안 보임. sosLine · qCard 가 씀.
- 시험: part_X F8 — 2시간 늦은 시계여도 「1분 20초」 · x.s 없음 · 미래 · 3시간 넘음 = 안 보임.

### F9 (low) — 「코인」 서버 시험 없음
- 고침: `gs_p1fix753.js` 첫 부분 — Code.gs 를 가짜 시트로 돌려 `actAdd kind:"코인"` 받음 · 줄 남음(값 앞 `'` 는 보석과 같은 시트 글자 표시) · doGet 목록에 코인 · 모르는 종류(코인2) 거부 · 열쇠 없음 거부. `p1fix753.py` 로 FAST 에 넣음.
- P7 메모(체크리스트 한 줄): now.js 의 `io()`(게임 · My Town 둘 다)는 로그인 없이 /hy/now 쓰기 · /hy/msg 읽고 지우기를 함 → P7-3 로그인 규칙(/hy/now = auth.uid · /hy/msg 지우기 = 아이만)을 켜기 전에 now.js io 에 아이 토큰(`?auth=`)을 붙여야 함. 붙이지 않으면 아이 기기 알림 · 선생님 말 · 🪙 코인 알림이 다 401.

### V1 (mid) — 「📌 복습」 칩이 반 숙제를 엶
- 재현: part_X 아이 화면 — 반 단어 숙제(8개) + 🔁 복습(3개) → 복습 칩을 누르면 「📌 단어 숙제 1/16」.
- 고침(index.html StudyUI): 카드에 `data-wid=<숙제 id>` · 칩에 `data-hid` · 칩을 누르면 그 id 카드의 ▶ 만 누름(끝난 카드면 아무것도 안 함). 「▶ 다음」은 아직 안 끝난(hot) 칩부터.
- 시험: 복습 칩 → 6문제 「📌 복습 1/6」 · 반 칩 → 16문제 「📌 단어 숙제 1/16」 · 끝난 초록 칩 = 안 열림 · ▶ 다음 → 복습.

### V2 (mid) — 🏠 숫자가 탭마다 다름
- 재현: 같은 자료로 🏠 에서 열면 8 · ⚔️ 5 · ⚙️ 2 · 📊(오프라인) 1.
- 고침(`tabNs` · `tdFull`): 할 일 + 챙길 수는 ① 🏠 오늘 화면이면 그 화면과 같은 셈(화면 「오늘 할 일」 숫자와 늘 같음 · adm728) ② 다른 탭이면 쓰는 자료(시트 반 기록 — 못 받았으면 「끝남」으로 봄 · 오늘 기록 · 숙제 목록 · 켜진 숙제의 결과)가 **다 왔을 때만** 새로 셈 · 아니면 마지막 값(처음이면 0) + 승인. 시트 반 기록을 쓰는 탭(`repTab()`)이면 숙제 결과도 받아 숫자만 새로(🏠 · 👥 은 예전처럼 그림까지).
  - 처음 고친 판은 「시트 기록이 있어야」만 셌더니 시트를 못 받는 때(adm728) 🏠 화면은 할 일 1 인데 탭 숫자가 비어서 위 ①을 더함.
- 시험: part_X V2 — ⚔️ · ⚙️ · 📊 어디서 열어도 8 · ⚙️ 에서 처음엔 승인만(1) → 자료 오면 8.

### V3 (mid) · V6 (low) — 820 펼친 줄 잘림 · 44 안 되는 단추
- 고침(css/admin.css 끝 「(v753 P1 고침) 점검 V3 · V4 · V5 · V6 · V7」 묶음 · 다른 규칙 안 건드림):
  - V3: 820 두 칸(`.nwSh.pad`)의 펼친 줄 — 이름 최대 40% · 숫자 줄지 않음 · 점 9px · 사이 2 · 💡 단추 안쪽 좁게. 반 칸 그대로 시안 P1-1b 처럼 「13/30」 과 점 10개가 다 보임.
  - V6(P1 새 단추만): 띠 `.nwBar` · 📺/👏 44 · 펼친 묶음 머리 누르는 곳 위아래 +9px · 아이 칩 `.nk` · 💡/💬 `.mini` · 「전체 보기 ›」 · 아이 한 장 뒤로/닫기 · ‹지난주|이번 주› · #adWh 단어 칩(✕ 누르는 곳 +6px) · ⚙️ `.adSub` 칩 · ● 진행 중 `.rmK` 칩 = 높이 44 · ⓘ 글자 넘침 고침(줄 높이 1 · 14px).
  - 옛 단추(adConn · adHBtn · adClose 등 P1 전부터 있던 것)는 손대지 않음 — 다른 담당 · 화면 전체 크기가 바뀜.
- 시험: part_X V3/V6 — 820 점 10개 다 보임 · 「13/30」 보임 · 묶음 머리 누르는 곳 ±7px 이상.

### V4 (mid) — 📺 TV My Town 이름 잘림
- 고침: TV 카드 글씨 `.tvW` 2.1vw(시안 P1-6 크기) · 이름 `<i class="lb">` 로 감쌈 · 카드가 작은 칸(sm · xs)이면 My Town 이름은 그림(🏡)만 · 값(⛲ 광장)은 넘치면 … .
- 시험: part_X V4 — 1366 · 1280 My Town 카드 안 잘림(1920 은 찍어서 봄).

### V5 (low) · V7 (low) — ⚔️ 🔁 최근
- V5: ⭐ 를 줄 **안** 왼쪽 44×44(보이는 원 26 · 누르는 곳 44) · 줄 글은 왼쪽 52px 비움.
- V7: 제목 두 줄까지(…는 두 줄 넘을 때만) → 820 에서 「· 🐬 3반」까지 보임.
- 시험: part_X V5/V7 — 820 제목 안 잘림 · ⭐ 44×44 가 줄 안 · 누르면 ⭐ 바뀜.

### V8 (low) — My Town 코인 토스트 두 줄
- 고침: proto/house.html 한 줄 `#toast{width:max-content}` (max-width 88vw 는 그대로) — P3 가 크게 고치는 파일이라 이 한 줄만.
- 재어 봄(진짜 3D · 3d.lock): 390 「🧑‍🏫 선생님이 🪙 20 보냈어요」 높이 66 → **46**(한 줄 · 가운데 78~312) · 820 46 그대로 · 가로 넘침 0.

### V9 (low) · V10 (low)
- V9: 개인 복습(kid 칸)이면 문제 위 「📌 복습 1/6」 · 카드 「▶ 복습 하기」 · 끝 화면 「🎉 복습 끝!」/「📌 복습 n / m」.
- V10: acct.js acBar 「⏳ 승인 없이 ~11/29 · 끄기」 (toLocaleDateString 「11. 29.」 대신 월/일).

## 시험

모두 `flock …/p1test.lock env HY_WORKERS=1` 로 한 줄씩(진짜 3D 는 3d.lock).

| 시험 | 결과 | 메모 |
|---|---|---|
| gs_p1fix753.js (새) · p1fix753.py (새 · FAST) | ALL OK 17/17 | 코인 · /hy/acon 기기 401 · acctAcon · acctOn PATCH |
| gs_rules753.js | ALL OK 285/285 | 고치기 전 BAD 1 |
| gs_fakesrv753.js | ALL OK 35/35 | 고치기 전 BAD 3 |
| rules753.py (FAST) | ALL OK | 고치기 전 BAD 2(검토 기록) |
| gs_*.js 22개 모두 (Code.gs 고침) | 모두 통과 · FAIL 0 | `for f in tools/tests/gs_*.js; do node $f \|\| echo FAIL $f; done` |
| adm753.py (전부) | ALL OK · OK 484줄 · 506초 | part_X(새) 25줄 |
| acct753.py | ALL OK · 103초 | ① 바꿈 · (V2 마지막 손질 전 판에서 돌림 — 그 손질은 🏠 숫자만) |
| hw753 · now753 | ALL OK | (위와 같음) |
| now753_town (진짜 3D) | ALL OK | house.html 토스트 한 줄 |
| adm728 · adm735 · admintest · admin395 · classtest · today667 | 모두 통과 | |
| split753 | ALL OK | |
| swhash --check | OK | MODH 9 · ?h= 8 · HASH 49 |

중간에 걸린 것(고침):
- adm753 part_G(받기 늦음) BAD 3 — admin.js 를 고친 뒤 MODH(나눈 파일 지문)를 다시 안 만들어서 지문이 달라 6번 받음 → `swhash.py` 다시 → 통과.
- adm753 part_F 멈춤 — part_X 에 새로 둔 이름 `TABN` 이 part_F 의 같은 이름을 덮음 → `X_TABN` 으로 바꿈 → 통과.
- adm728 「아래 🏠 숫자 = 할 일 + 챙길」 BAD — V2 첫 판이 너무 엄격(시트 못 받으면 안 셈) → 🏠 화면이면 그 화면 셈 · 시트 실패도 끝난 것으로 → 통과.

## 알아 둘 것 · 넘길 것
- **P7**: ① Apps Script v34 게시(acctAcon · acctOn PATCH · 코인) — 그 전에는 「모두 종료」 · 게스트 단추가 「새 판으로 바꾼 뒤에 돼요」. ② now.js io() 아이 토큰(F9). ③ /hy/msg g:5 선생님만 · 하루 셈 한 자리(F7). ④ prio 로 밀린 경로 바이트 재기(F4).
- F2 의 시계 늦은 기기: 처음 연 때만 15~20초 늦게 나옴.
- V6 은 P1 새 단추만. 옛 단추 44 맞추기는 따로.
