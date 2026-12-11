# P1-C — 선생님 화면: 🟢 띠 · 지금 접속 · 한 아이 지금 · My Town 지금 · 주기(💎 · 🪙 · 🔁 · 📝)

가지 `big753-p1b` · 작업 폴더 `.wt/p1b`. 시안 = P1-1a(2차) · P1-1b 3차 · P1-1c 3차 · P1-1d(2차). P1_r3.md 「P1-C」가 P1.json 과 다르면 P1_r3 를 따랐다.

## 한 것

### 새 모듈 `HyNowT` (js/admin.js · HyChatT 바로 밑)
- **듣기**: 관리 화면 `open()` → `HyNowT.listen(nowBr())` · `close()` → `HyNowT.stop()`.
  - `FB.listen('/hy/now', …, {prio:1})` 하나만 듣는다(닫으면 끊음).
  - 60초 넘게 소식이 없는 줄은 뺀다. 「소식 때」는 **선생님 기기가 받은 때**로 센다(아이 기기 시계가 틀려도 됨). 처음 받은 줄만 `at` 을 본다(10분 안일 때).
  - 💤 = `w:'h'`(첫 화면) 또는 `at−li` 가 2분 넘음. 💤 는 「지금 N명」에 안 센다.
  - 노랑 = 오늘 공부 0(`/hy/day/<오늘>` 의 s 0 · ⏰ s 없음) + My Town 30분 넘게(`HyDay.spans` m 합). 판이 열렸거나 아이 한 장이 열려 있으면 1분마다 `/hy/day/<오늘>` 을 다시 읽는다.
  - 받으면 0.5초 묶어서 그리고, 5초마다 한 번 더 그린다(나가는 아이 빼기).
- **🟢 띠** `#adNowB.nwBarW`: `.adTop` 안 머리 줄(`.adHead`) 바로 밑 · ⚠️ 띠와 탭 위 · **모든 탭**.
  - 「🟢 지금 6명 · 📖 2 · 🏡 3 · 🏃 1 · ⚔️ n · 🆘 1 ›」(없는 묶음은 안 씀). 휴대폰은 「·」를 숨김.
  - 아무도 없으면 회색 「⚪ 지금 0명 · 마지막 14:57 콩콩」(이번에 본 /hy/now 줄 → 없으면 오늘 하루 기록 la).
  - 승인 기다리는 기기가 있으면 노란 「🔐 승인 n」(휴대폰 「🔐 n」) → 👥 아이들 → 🔐 아이 계정 카드로 감.
  - P1-E 칩 자리: `HyNowT.cls` 함수(아래).
  - 🏠 오늘의 예전 「지금 하는 중 n명」(.a2Live) 줄은 그리지 않는다(`todayPane`).
- **지금 접속 판** `#adNowSh.nwSh` (P1-1b 3차): 휴대폰 = 아래에서 올라오는 한 장 · 패드(<1100) = 가운데 680 · 묶음 2칸 · PC = 오른쪽 440 서랍.
  - 맨 위 빨간 🆘 줄: 「🆘 콩콩 · library 2번 틀림 · 1분 20초 [💡 말]」(오래 고민이면 「오래 고민」). 줄을 누르면 그 아이 한 장.
  - 묶음 📖 공부 · 🏡 섬 · 🏃 달리기 · ⚔️ 수업 · 💤 쉬는 중(흐림 .5): 요약 한 줄 + 이름 칩(🆘 빨강 · 노랑 「공부 0」).
  - 묶음을 누르면 아이마다 줄(📖 = 몇 번째/30 + 최근 10문제 점 · 🆘 줄엔 💡 · 다른 줄엔 💬 → 아이 한 장).
  - 🏡 을 펼치면 **My Town 지금**(P1-1d): `proto/isle-map5.js` 를 처음 한 번 받아 섬 · 둘레 섬 · 호수 · 다리 · 도심 · 밭 · 길 · 광장 · 곳 이름 SVG + 아이 점(10 안쪽은 숫자로 묶음) · 곳마다 줄 · 노란 줄 「쿠키 — 오늘 공부 0 · My Town 42분 [💬 말 보내기]」 · 「💬 마을 대화 방금」 3줄(/hy/day/vc<날> · 30초마다) + 「전체 보기 ›」(📊 기록). 지도를 못 받으면 목록만.
  - Esc · 어두운 곳 · ✕ 로 닫힘. 판에서 연 아이 한 장을 닫으면 판으로 돌아감.
- **한 아이 지금** (P1-1c 3차 · 관리 `kidSheet` 안):
  - 이름 옆 반 · 「● 지금 📖 Daily 30」 칩.
  - 맨 위 금색 「주기」 줄 [📝 숙제][🔁 복습][💎 보석][🪙 코인].
  - 지금 하는 중이면: 30칸(✓ 맞힘 · ✕ 틀림 · 노랑 테 지금) · 🆘 지금 문제(단어 · 정답 뜻 · 고른 답 ✕ 2번 · 몇 초째) · 💬 정해진 말 4개 + 「💎+5 같이 보내기」 스위치(기본 끔 · 한 아이 하루 3번 · 보내면 다시 끔) · 「✓ 💡 보냄 14:58」 · ⏰ 오늘 한 일 막대(`HyDay.bar`).
  - 그 밑 「📅 이번 주 기록 ›」(접힘) = 예전 `kidV2` 그대로.
  - 15초마다 바뀌는 칸(#nwKN · #nwKSt)만 따로 다시 그려서, 이번 주 칸의 고르기 등은 그대로 둔다. 지금 ↔ 안 함이 바뀔 때만 한 장 전체를 다시 그린다.
- **주기 작은 창** `#adGv.gvW`(휴대폰 아래 반쪽 · 넓으면 가운데 420): 위 4칸 바꾸기 + 양 + 큰 노란 보내기.
  - 💎 보석 +10/+30/+50: 예전 선생님 단추와 같은 길(`post` · actAdd kind 「보석」). 「오늘 콩콩에게 보낸 보석 n」(이 기기 · `hyeng_admin_give_g`).
  - 🪙 코인 +10/+20/+50: actAdd kind 「코인」. 서버가 v34 보다 낮으면 단추 꺼짐 + 「🪙 코인은 시트 서버가 새 판(v34)이 되면 보낼 수 있어요」. 서버가 `err:'kind'` 를 주면 같은 말. 「오늘 … 보낸 코인 n」(`hyeng_admin_give_c`).
  - 🔁 복습: 지금 막힌 단어 + 이번 주 자주 틀린 단어(kModel miss) 중 사전에 있는 것 5개까지 → 「두 번 맞히기 · 단어×2 문제」 단어 숙제(대상 = 이 아이 한 명) → `HyNowT.hwWords`.
  - 📝 숙제: 📝 숙제·시험 탭을 열고 문법 숙제 「아이」 칸 = 이 아이 · 반 칸 = 그 반으로 채움(숙제 탭이 목록을 받고 다시 그려도 몇 번 다시 채움 · 선생님이 바꾼 칸은 안 건드림).
- 💬 정해진 말: `/hy/msg/<아이>/<id>` = `{e, g:0|5, at}`. now.js(P1-B)의 `HYNOW.tell` 이 있으면 그것을, 없으면 같은 모양으로 `FB.set`.

### 관리 화면에 붙인 곳 (js/admin.js · 다른 함수는 안 건드림)
- `nowBr()` 새 함수(open 바로 위): HyNowT 가 쓰는 관리 안쪽(ok · tk · ready · srvNeed · msg · post · PH · kModel · tmPick · kidSheet · 탭 옮기기 · 숙제 칸 채우기).
- `open()` 끝 `HyNowT.listen` · `close()` `HyNowT.stop` · `draw()` 의 `connPaint()` 다음 `HyNowT.band` · `act` 사슬 끝 `|| HyNowT.act(a, el)`.
- `kidSheet()`: 판에서 연 아이는 어느 탭에서나 열림 · `HyNowT.kid()` 의 top · give · wk 를 끼움 · 끝에 `HyNowT.kidPaint(k)`.
- `todayPane`: `.a2Live` 줄 뺌.
- `css/admin.css` 맨 끝에 P1-C 모양(~200줄 · :has · dvh · color-mix 없음).

### index.html
- `FB.listen(path, cb, o)` — `o.prio` 를 더했다. prio 듣기는 lo(읽기로 내려갈 수 있는 hy/… 듣기)가 아니고, 실시간 자리가 없으면 다른 hy/… 듣기를 **나중에 단 것부터** 6초 읽기로 내린다(주간 보스 4개 중 지난주 데미지). 자기가 밀려도 6초 읽기. `promote` 는 prio 를 먼저 올린다(원래 코드 그대로 lo 가 아닌 것 먼저).
- `HyDay.bar(x, {live})` — 한 아이 ⏰ 막대(지난 시간 칸 · 「줄무늬 = 지금 하는 중」 · 📚 n분 합).
- `Town.coin(n)` · `Town.COIN_DAY`(200) · `Town.CIN`(`hyeng_town_cday`): 받은 편지함 `hyeng_town_inbox` 에 `coin` 을 더함 · 이 기기 하루 200 까지(넘는 것은 버리고 돌려준 수로 앎).
- `Acts.apply` 에 kind 「코인」: `Town.coin` → 「📮 🪙 코인 +30 — My Town 을 열면 들어가요」 · 넘친 것은 ack res 에 「(하루 200 넘은 n 버림)」.
- swhash 로 MODH · ?h= · sw.js HASH 갱신(GAME_VER · VERSION 그대로).

### 아이 쪽 My Town (proto/town-eco.js · 2줄)
- `inbox()` 가 미끼보다 먼저 `o.coin` 을 꺼내 `addCoin` + 토스트 「🧑‍🏫 선생님이 🪙 20 보냈어요」(미끼 토스트가 있으면 2.7초 뒤). 미끼 쪽이 오류가 나도 코인은 안 사라지게 따로 try.
- house.html 은 안 건드렸다.

### acct.js (1줄)
- `AcctAdm.pendN(tk)` — 승인 기다리는 기기 수(닫힌 계정 빼고 pend 합). 목록을 아직 안 받았으면 한 번 받기 시작하고 null.

### server/Code.gs (1줄)
- `ACT_KINDS` 에 「코인」. **SERVER_V 는 안 올렸다**(33 그대로 · P7 이 v34 로 한 번에). gs 시험 20개 모두 통과.

## 시험
- `tools/tests/adm753.py part_C` (새 · `PARTS.append(part_C)`): **111개 모두 OK** (390 · 820 · 1366).
  - 가짜 /hy/now 8줄(공부 2 · 섬 3 · 달리기 1 · 🆘 1 · 💤 li 3분 1 · at 70초 전 1) → 띠 「지금 6명 · 📖 2 · 🏡 3 · 🏃 1 · 🆘 1」 · 아무도 없으면 「지금 0명 · 마지막 14:57 콩콩」 · 띠 자리(머리 줄 밑 · 탭 위).
  - 판: 🆘 줄 · 묶음 s m r z · 💤 흐림 0.5 · 노랑 1(쿠키 · My Town 42분) · 휴대폰 아래 한 장 · 패드 가운데 680 2칸 · PC 오른쪽 440 · 📖 펼침 10칸 점 · 🏡 지도 점 3명(2+1) · 곳 2줄 · 마을 대화 2줄.
  - 💡 → /hy/msg/r3 {e:'tip', g:0} · 💎 켜고 👏 → g:5 · 스위치 다시 꺼짐 · 「오늘 2번 남음」.
  - 한 아이: 30칸 ✓10 ✕3 지금 1 · 🆘 library / 도서관 / 서점 · 반 · 지금 칩 · 주기 4개 · 이번 주 접힘.
  - 💎 +10 → actAdd 보석 · 🪙 v33 꺼짐 → v34 → actAdd 코인 +20 · err kind 알림 · 🔁 → /hy/hw/cur {kind:'words', set:'@words', kid:'r3', goal:2}(옛 숙제 hw1 그대로) · 📝 → 숙제 탭 adGwKid=r3 · adHwTeam=t1.
  - 아이가 나가면 띠 바로 「지금 5명」 · 관리 닫으면 FB.stat 에 /hy/now 없음 · 옆 넘침 0(시트 · 판 · 아이 한 장 · 작은 창).
  - FB prio: hy/… 실시간 4개 → /hy/now 는 실시간 · 나중 hy/… 하나가 읽기로 · 방(battle) 듣기가 와도 /hy/now 는 그대로(es 4).
  - 아이 쪽: Town.coin 150 · 50 · 0(하루 200) · Acts.apply 「코인 +30」 · 같은 조치 두 번 안 받음 · `adm753_teco.js`(node) — My Town 편지함 코인 → addCoin · 토스트 · 미끼 다음 · 다시 열면 0.
- `adm735.py`: 「지금 하는 중 2명」 검사를 🟢 띠 「지금 0명 · 마지막 14:57 콩콩」 + .a2Live 없음으로 바꿈.
- `adm753.py` part_A 의 「⚠️ 띠는 머리 줄 바로 밑」 검사: 🟢 띠가 머리 줄과 ⚠️ 띠 사이에 들어가서, 🟢 띠가 보이면 그 밑에서 잼(한 줄만 고침).
- `adm735.py` 는 브라우저 시간대가 UTC 라 「마지막 5:57」로 보임 → 시각은 「\d:57」로 봄(게임은 원래 기기 시각으로 씀 · HyDay.hm 과 같음).
- **묶음 시험**(flock · HY_WORKERS=1 · `run_all.py` 15개): adm753 · adm735 · adm728 · tour738 · chat748 · fix672 · admin387 · admin395 · admintest · audit_c_acts_double_dev · econ563 · duel636 · teamtab · race351 · dup365 → **모두 통과**.
  - 같이 돌 때만 🔸: adm753 · adm735(위 두 검사 — 고친 뒤 혼자 통과) · econ563(「🏦 은행」 토스트 · 혼자 통과) · admin387(끌기 문제 찾기 · 혼자 통과). econ563 · admin387 은 내 고침과 닿지 않는 곳.
- `for f in tools/tests/gs_*.js` 20개 모두 통과(FAIL 없음).
- `node --check` js/admin.js · acct.js · proto/town-eco.js OK · `swhash.py --check` OK.

## 시안과 다른 점 (작은 것)
- 🆘 지금 문제는 정답 뜻 + 아이가 고른 답 두 칸만 보인다(시안은 보기 4개). /hy/now 의 x 에 보기 목록이 없다.
- My Town 노란 줄 단추 「💬 공부하자 말 보내기」 → 「💬 말 보내기」(그 아이 한 장을 열어 정해진 말 4개 중에서 고름). 새 말 종류를 만들지 않으려고.
- 🔁 복습 「10문제」는 단어 수 × 2(단어가 3개면 6문제).
- PC 는 오른쪽 440 **서랍**(P1.json: 「P1-H 전까지는 서랍」).
- P1.json 2차의 칩 줄 [전체 · 🆘 · 📖 …] 은 3차 시안대로 없앴다.

## 다음 사람에게
- **P1-F**: 단어 숙제는 `HyNowT.hwWords({ws:[…], team, kid?, title?, due?, goal?}, msg)` → Promise<true|false>. `/hy/hw/cur` 에 `{id:'w…', on:1, kind:'words', set:'@words', ws, goal, from:0, to, team, kid?, due, title, at}` 를 넣고 같은 대상(kid 또는 반)의 앞 단어 숙제는 뺀다. **아이 쪽 HyHW 는 아직 '@words' 를 모른다**(WORD_SETS 에 없으면 건너뜀) — P1-F 가 아이 화면(「📌 복습」)을 만들어야 복습 숙제가 보인다. 작은 창 안내 글은 「아이 Daily 30 지도 맨 위 「📌 복습」으로」.
- **P1-F**: 🔐 승인 칩은 지금 👥 아이들 → `#acAdm` 으로 간다(`HyNowT.act` 의 `nwAppr`). 승인 카드를 ⚙️ 🔐 계정으로 옮기면 거기도 바꿔 주세요. 승인 수는 `AcctAdm.pendN(tk)`(AdmA.L 을 읽음)이라 30초 다시 읽기를 넣으면 띠도 5초 안에 따라감.
- **P1-E**: 띠 오른쪽 칩 = `HyNowT.cls = ()=>'<span class="cl">⚔️<span class="lg"> 수업 중</span> 2:14</span>'`(`.cl` 모양은 admin.css 에 있음). ⚔️ 묶음(w 'c')은 이미 셈.
- **P1-H**: PC 오른쪽 칸으로 옮길 때 — 판은 `#adNowSh`(안에 `#nwHd #nwSos #nwGs #nwTw #nwFt`)이고 `HyNowT.panPaint()` 가 이 id 들만 채운다(`#adNowSh` 가 hidden 이면 안 그림). 📺 TV · 👏 칭찬은 `HyNowT.model()`({L, by, N, sos})을 쓰면 됨. 👏 모두에게는 `HyNowT.send` 대신 직접 `{e:'clap', g:0}` 을 쓰세요(send 는 💎 스위치를 봄).
- **P7**: Code.gs actAdd 「코인」은 SERVER_V 34 와 같이. 관리 화면은 `srvNeed(34)` 로 코인 단추를 막고 있음. **옛 아이 게임은 「코인」 조치를 모르고 ack 만 해서 그 코인은 사라짐**(새 판으로 바뀐 뒤에만 보내기 · 공지에 적기). Firebase 규칙: `/hy/msg/<아이>/<id>` 의 g 는 0 또는 5 · `/hy/now` 읽기는 지금 누구나(P7-3 에서 정할 것).
- **P1-B(now.js)**: 관리는 `HYNOW.tell(id, e, g)` 와 `HYNOW.E`(말 4개)를 쓰고, 없으면 같은 모양으로 직접 씀. /hy/now 줄의 `x.s`(막힌 때) · `h`(최근 10 · 1/0) · `li` · `p:[x,z]` · `f` · `sc` · `d` 를 읽음.
- 새로 쓸 수 있는 것: `FB.listen(path, cb, {prio:1})` · `HyDay.bar(x, {live})` · `Town.coin(n)` / `Town.COIN_DAY` · `AcctAdm.pendN(tk)`.
- 이 기기 기록 키: `hyeng_admin_nowgem`(💎+5 말 · 하루 3) · `hyeng_admin_give_g` · `hyeng_admin_give_c` · 아이 쪽 `hyeng_town_cday`(Kid.k).

## 숫자
- js/admin.js +~290줄(HyNowT ~260 + 붙인 곳) · css/admin.css +203 · index.html +~30 · acct.js +1 · town-eco.js +2 · Code.gs 1줄 · 시험 adm753 part_C +212줄 · adm753_teco.js 새.
- part_C 검사 111개 · 화면 사진 23장(`tools/tests/out/adm753_C_*.png`).
