# P1-I — 묶기 · 시험 · 전후 사진 · 숫자

가지 `big753-p1b` (.wt/p1b) · 기준 = c313ca58(코드는 .wt/base753 · 63e9e5d6 와 같음). 지어낸 별명만 씀. push 안 함. FAST 전체는 P3 와 합친 뒤 책임자가 돌림.

## 1. 단계별로 한 것 (한 줄씩)

| 단계 | 한 것 | 노트 |
|---|---|---|
| P1-A | 서버 안내 한 곳(srvNeed · offLine) · ⚠️ 띠 하나 · 휴대폰 표 카드 · 보기 줄 5개 한 줄 · 비밀번호 칸 먼저 | P1-A.md |
| P1-B | 아이 기기 now.js(/hy/now 쓰기 · 🆘 · 선생님 말 띠) | P1-B.md |
| P1-B2 | 문법 처음 열 때 틀 · 수업 게임 입장 창을 첫 화면으로 | P1-B2.md |
| P1-C | 🟢 지금 접속 띠 · 판 · 한 아이 지금 · 주기(숙제·복습·💎·🪙) | P1-C.md |
| P1-D | 📊 기록 4주 카드 · 지난주 보기 · Stage 칸 · 단어 숙제/배틀 단추(서버 rk.wk · gramT) | P1-D.md |
| P1-E | ⚔️ 수업: ⭐ 저장한 범위 · ● 진행 중 띠 · 🔁 최근 수업 한 줄 | P1-E.md |
| P1-F | 📌 틀린 것으로 숙제 · 학부모 문자 지움 · ☰ 숫자 · ⚙️ 7칩 · 승인 카드 | P1-F.md |
| P1-G | 👥 명단·계정 카드 · 정리 한 번+↩️ · 🏫 패드 「모두 종료」 · 🙋 게스트 | P1-G.md |
| P1-H | PC·가로 패드 레일 + 두 칸 · 📺 TV · 👏 모두에게 칭찬 | P1-H.md |
| 합치기 · 점검 | p1a→p1b 합침 · 점검 F1~F9 · V1~V10 중 17 고침 | P1-fix.md |
| P1-I(이 노트) | 시험 묶음 · 전후 사진 · 숫자 · 넘길 것 | — |

## 2. 시험 (flock + HY_WORKERS=1 · 3D 는 3d.lock 따로)

묶음: 관리 · 계정 · 숙제 · 수업 · 문법 · now · 섬 코인 · 채팅에 관계된 FAST 시험 + P1 새 시험 + gs_*.js 전부.

| 묶음 | 개수 | 결과 |
|---|---|---|
| 가벼운 것 | 74 | 73 통과 · 1 실패(load752 · 예전부터 · 아래) · 55분 |
| 진짜 3D | 11 | 모두 통과 (chat748 · grid736 · who732 · guest695 · day697 · econ563 · who476 · who478 · mglazy753 · now753_town · auth419) · 11분 |
| gs_*.js | 22 | 22 모두 통과 (BAD 0 — gs_rules753 · gs_fakesrv753 · gs_rstat753 · gs_p1fix753 포함) |
| 기본 검사(run_all 처음) | — | 통과 (스크립트 문법 · js/*.js · swhash --check · modcheck · 단어 · 대화) |

가벼운 것 74: gem751 sec751 tab751 roster751 chat751 audit_c_rev_race_lost sync744 audit_c_acct_mine_stuck audit_c_town_no_acct_save acct742 cls738 lob738 tour738 gram651 adacc548 hw653 cls656 d30_736 adm735 adm728 acct727 acct726 acct723 acctest admintest classtest examtest examclass teamtab classroom live353 day354 hw355 kids361 nick362 dup365 gram386 admin387 wk392 admin395 parent397 tag404 d30_438 day459 who477 econ563g learn623 gram626 learn626 paper629 today667 cls668 week676 rd712 load752 split753 mirror753 dl753 rules753 swver753 now753 load753 adm753 hw753 acct753 p1fix753 conn359 link396 own421 kid448 kid451 kid452 sw360 swcache.
adm753(A~H)는 혼자 약 8분(다른 시험과 함께). tour738 은 통과(121s).

실패 가름:
- **load752 ②d** (모양 파일 css/hy.css 못 받으면 3초 안에 🔄 켜기): 혼자 다시 해도 실패. **.wt/base753 에서도 같은 ②d 가 실패**(거기는 ②e 도 실패) → **예전부터 실패**, P1 이 만든 새 실패 아님. 흔들림 0 · 새 실패 0.
- 흔들림(처음 실패, 혼자 통과): 0.

## 3. 전후 사진

`tools/plan753/notes/P1/<화면>_<390|820|1366>.png` — 왼쪽 BEFORE(c313ca58) · 오른쪽 AFTER. 18장, 장마다 33~82KB.
화면: today(🏠 오늘) · class(수업/아이들 탭) · class_room(방 열림) · rec(📊 기록) · set(⚙️) · today_kid(아이 한 장). 가짜 명단 · 가짜 서버 · 시각 고정 2026-11-26 15:00.
- 사진에서 「지금 0명」: 사진용 가짜 판에는 /hy/now 줄을 넣지 않아서. 아이 줄이 있는 모양은 각 단계 노트(P1-C · P1-H)의 사진과 adm753 사진을 볼 것.
- 도구: 계획 때 p1_admin_open.py 를 저장소 경로를 바꿔 쓸 수 있게 고친 것(scratchpad/b753/i/kit/).

## 4. 숫자

| 파일 | 전 (c313ca58) | 후 | 늘어남 | gzip 전 → 후 |
|---|---|---|---|---|
| index.html | 1,513,968 B | 1,549,304 B | +35,336 | 521,631 → 533,215 (+11.6KB) |
| js/admin.js | 275,726 | 380,404 | +104,678 | 88,029 → 123,950 (+35.9KB) |
| css/admin.css | 45,987 | 107,692 | +61,705 | 10,049 → 23,216 (+13.2KB) |
| now.js (새 파일) | 없음 | 21,813 | +21,813 | 9,564 (sw CORE 에 들어가 첫 방문에 받음) |
| sw.js | 35,191 | 35,342 | +151 | — |

- index.html 이 늘어난 곳: AdmPin · GramWait/hyModIn · RaidJoin 대역 · StudyUI now 훅 · 지문(MODH). 관리 화면 본문은 js/admin.js 에서 필요할 때만 받아서(선생님 기기만) 아이 기기에는 admin.js · admin.css 가 안 감.
- **아이 기기 첫 방문이 더 받는 양**: now.js 9.6KB(gzip) + index.html +11.6KB(gzip) ≈ +21KB. 관리 화면 파일(admin.js +36KB · admin.css +13KB gzip)은 선생님 기기 한정.
- **/hy/now 받는 양** (FB.stat 은 개수만 줌 → 바이트는 진짜 코드가 만드는 줄 크기 × 횟수로 셈. 진짜 Firebase 로는 안 잼):
  - 관리 열면 `FB.stat()` = es 0 · poll 0 · 듣기 1개(/hy/now) 뿐(prio 1 · 시험 adm753 ⑫로 확인).
  - 한 줄 크기(실제 필드): 공부 144B · 막힘 203B · My Town 109B. 처음 연결 때 아이 30명 ≈ 4~5KB.
  - 아이 기기는 17.5초마다 쓰고, 처음 한 번 뒤에는 바뀐 칸만 보냄(약 60~70B + 알림 틀 ~55B ≈ 125B).
  - 선생님 기기 한 대 · 아이 30명 · 5시간 ≈ 30×206회/시간×125B×5 ≈ **3.9MB**; 두 대면 7.7MB. 줄을 통째로 쓴다고 쳐도(200B) 12MB(하루 360MB 의 3% 안쪽).
  - 관리 판이 늘 열린 🏠 오늘의 /hy/day 읽기는 1분에 한 번(1시간 60번 · 점검 F3 으로 숨으면 쉼).
- **관리 화면 처음 열기**(Admin.open → 본문 그려짐 · 1366×900 · 5번 중간값 · 컴퓨터가 바쁜 중이라 ±수십 ms):
  - 묶음 미리 넣음(webdriver · 시험 기본): 전 28ms → 후 21ms.
  - 나중 받기 길(HY_LAZY · 진짜 받기 길 · 파일은 이 컴퓨터에서 바로 줌 → 네트워크 시간 빠짐): 전 171ms → 후 216ms(+45ms 는 admin.js +105KB · admin.css +62KB 를 읽고 푸는 시간). 진짜 와이파이에서는 받는 시간이 더 크다: gzip +49KB ≈ 4Mbps 에서 +0.1초.

## 5. 남은 것

- load752 ②d · ②e: 예전부터 실패(base753 도 같음). P0 때 「FAST 초록」이라 했으므로 컴퓨터/환경 탓일 수 있음 — 책임자가 합친 뒤 다시 확인.
- 점검 F4(다른 /hy 듣기가 읽기로 바뀜 · FB 바탕) · F7(💎+5 하루 3번이 기기마다 셈) → P7/P8.
- V6: P1 이전 단추는 44 높이로 안 맞춤.
- 사진은 아이 줄이 없는 가짜 판(「지금 0명」). 아이 줄이 있는 사진은 단계별 노트의 것.
- 관리 화면 첫 열기 · /hy/now 바이트는 진짜 네트워크로 못 잼(규칙 1) → 배포 뒤 한 번 재야 함.
- FAST 전체는 안 돌림(P3 와 합친 뒤 책임자).

## 6. P7 에 넘길 것

1. **규칙 초안**: `tools/plan753/helpers/P7/rules_p1b_now.json` 이 /hy/now · /hy/msg 의 맞는 모양(로그인한 아이만 · w 목록에 'h' 없음 · f 문자열 · msg e = clap|tip|hand|moon · g 0 또는 5). rules753_draft.json 의 같은 부분과 gs_rules753.js 154~161 줄을 이쪽으로 맞출 것. 아직 server/firebase-rules.json 에는 /hy/now 가 없음(들어가면 rules753 가 v753 규칙 전부를 서버 파일과 견줌 → 7-1b 끝난 뒤에).
   - 거기에 `/hy/roster/rng`(P1-E 저장한 범위) 를 roster 아이 목록(open_write_table)에 더하기 · `/hy/msg` g 는 0|5 만.
   - /hy/acon/{pc,gst,out}: 기기가 직접 쓰지 못하게(.write 닫음 · 점검 F1). 선생님 동작은 Code.gs `acctAcon`.
2. **SERVER_V 33 → 34**: Code.gs 에 이미 들어 있는 것 — report.rk.wk · learn.gramT(P1-D) · 「코인」 조치 · acctAcon(모두 종료 · 게스트 · P1 고침) — 이 v34 와 함께 올라가야 켜짐(그 전엔 코인 · 모두 종료 · 게스트 단추에 「새 판(v34)으로 바꾼 뒤에 돼요」 안내). 역사 주석은 P7 이. gramT 는 FB_SECRET 필요.
3. **pMsg**: Code.gs 학부모 문자(pMsg) 만들기는 이제 안 씀(P1-F 가 화면에서 지움) → v34 때 지우기.
4. **/hy/acon 덮어쓰기 버그**: 예전 Code.gs `acctOn` 이 /hy/acon 을 통째로 PUT 해서 pc 값이 지워졌음. P1 고침 F5 에서 on · at 만 PATCH 로 바꿔 두었음 — 배포 뒤 학원 패드 채팅 켜기(pc) 가 계정 켜기/끄기 뒤에도 남는지 확인.
5. 옛 아이 게임(v752 이하)은 「코인」을 몰라 ack 만 하고 코인이 사라짐 → 새 판이 퍼진 뒤에 쓰라고 안내.
6. /hy 읽기 좁히기(P7-3)를 할 때 /hy/now · /hy/roster/live(공용 패드 · 수업 입장) · /hy/msg 를 같이 볼 것. 「모두 종료」 시각은 선생님 기기 시계 대 패드 시계 비교.

## 7. 사용자에게 물을 것

1. 시트 서버(Apps Script)를 v34 로 게시해도 되는지, 언제 할지 — 그 전에는 🪙 코인 · 🚪 모두 종료 · 🙋 게스트 단추가 안내만 뜸.
2. 아이 💎+5 칭찬(선생님이 켤 때만 · 하루 3번)은 기기마다 세므로 한 아이에게 3번을 넘을 수 있음 — 서버에서 한 곳 세기를 P7 규칙 때 넣어도 되는지(지금은 글로만).
3. 가로 휴대폰 두 칸 :has() 같은 옛 규칙(hy.css · class.css · paper.css) 정리는 P1 범위가 아님 — 따로 할지.
