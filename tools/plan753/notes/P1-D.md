# P1-D 결과 (선생님 관리 📊 기록 — 📈 반 4주 흐름 · 출석 표 지금 Stage·▲▼ · [‹ 지난주 | 이번 주 ›] · 📌 이 단어로 숙제)

**진짜 서버(Firebase · 시트 · Apps Script)에는 아무것도 안 씀 · 배포 안 함.** 시험은 노드 가짜 시트(gs_rstat753.js) · 기기 안 흉내(HY_FB_LOCAL) · 죽은 프록시 · 가짜 시트 답(adm735 MOCK)으로만. 아이 이름은 지어낸 별명만.
GAME_VER · sw.js VERSION · **SERVER_V(33) 안 바꿈**(P7 이 v34 로 올림). sw.js 목록은 그대로지만 js/admin.js · css/admin.css 지문이 바뀌어 `python3 tools/swhash.py` 다시 돌림(index.html MODH 1줄 · sw.js HASH 1줄 · `--check` OK).
시안: 3차 `mock/final3/P1-2.png` · 자세히 `mock/X3P1/2_*.png` · P1_r3 「P1-D」(r3 가 P1.json 과 다르면 r3).

## 한 것
### 1. 서버 `server/Code.gs` (서버 v34 몫 — 고치기만)
- **`rstat_()` → `report.rk.wk`(새)**: 이미 읽은 줄(rows)로 셈 → 시트 읽기 · `per` 4개 그대로.
  - `wk.ws[i]` = i 주 전 월요일(KST · 0 = 이번 주 … 3 = 3주 전). 주는 월요일에 시작.
  - `wk.rows[]` = 아이마다 `{n, g, tag, days[4], dm[4], q[4], ok[4], r[4], sw[4], st, w[4]}`
    - `n · g · tag` = per 줄과 같은 이름(명단 이름 · 게임 이름 · 태그)
    - `days` 공부한 날 수 · `dm` 요일 비트(월 1 · 화 2 · 수 4 · 목 8 · 금 16 · 토 32 · 일 64) · `q` 푼 문제 · `ok` 정답률 % · `r` 끝까지 푼 판
    - `sw[i]` 그 주 마지막 Daily 30 판의 Stage(「G5-6 6-2」 — set 칸 「G5-6 Stage 6-2 ★3」에서) · `st` 가장 최근 Stage
    - `w[i]` 그 주 많이 틀린 단어 5개(miss 칸 · 문법 판 빼고 · 작은 글자)
  - 거르는 것은 per 와 같음: hide 줄 · study 아닌 판 · 배틀/레이드 · PLAYER · 「한양…」/「…패드」 이름 · 문제 0개 · 4주 전 월요일보다 앞.
  - 줄 순서: 이번 주 푼 문제 많은 순 → 이름.
- **`learn_()` → `report.learn.gramT`(새 · r3)**: `{반 t: [[단원, 아이 수, 판 수, 정답률%] …]}` (gram 과 같은 줄 모양 · 낮은 것부터 30개).
  - 반은 서버가 모름 → **`acFbGet_("/hy/roster/k")` 한 번**(FB_SECRET 으로 읽기만)으로 명단 n · t 를 게임 이름(👤 뗀 · 작은 글자)에 맞춤. gram 이 비면 안 읽음.
  - 명단을 못 읽으면(FB_SECRET 없음 · 끊김 · 200 아님) **gramT 없음** → 예전 모양 `{days, kids, words, gram}` 그대로.
  - 안쪽 `k.g[단원]` 이 `[맞음, 문제, 판 수]` 로 칸 하나 늘어남(밖으로 나가는 kids[].g 모양은 그대로).

### 2. 관리 화면 `js/admin.js` (내 함수만)
- **`recWeek()` 새로 씀** (+ 바로 위에 도우미: `rkD · wkHas · wkMax · rkIdx · rkKid · bits5 · wkMd · wkRange · wkRow · wkAgg · stCell · accArw · wkSw · wk4Html · wkHwGo`, 상태 `wkA · wkW · rkIx`).
  - **📈 반 4주 흐름 카드**(출석 표 위 · 두 칸 가로 다): 막대 = 들어온 날 평균(월~금 · 반 아이 모두로 나눔) · 선 = 정답률(자료 있는 아이 평균) · 「n판」 · 이번 주 칸은 줄무늬 + 「목까지」.
    **이번 주 점은 출석 표 「반 평균」과 같은 숫자**(시트 avgD · avgA) → 표와 그래프가 안 어긋남. 아래 한 줄 「지난주보다 정답률 ▲3 · 들어온 날 (목까지) 2.2일」.
  - **출석 표**: 「지금<br>Stage」 칸(책 이름 작게 · 번호 크게 · 긴 책 이름은 …) · 정답률 옆 **지난주보다 ▲n(초록) / ▼n(분홍)** · 반 평균 줄도 ▲▼.
    Stage 는 rk.wk `st` → 없으면 P1-C `HyNowT.R[k].d`(typeof 로 막음 · Daily 30 · tot>0 일 때) → 없으면 「—」.
  - **[‹ 지난주 | 이번 주 ›]** — 출석 카드 · 단어 카드 **따로**(카드마다 상태). ‹ 마다 한 주 더 앞 · 3주 전까지(끝이면 ‹ 흐림 · 더 안 감) · 이번 주면 › 흐림.
    지난주를 보는 동안 **노란 테 + 노란 「지난주 / n주 전」 꼬리표** · 표 머리 = 그 주 날짜(「11/16 ~ 11/22」) · 칸 = ✓✕(요일 비트) · 「그때<br>Stage」(sw) · 정답률 · 반 평균.
  - **📕 → 단추 바꿈**: 큰 두 칸 [📌 이 단어로 숙제(노랑)] [🏫 이 단어로 배틀] + 작게 오른쪽 [⚔️ 레이드 방패로]. 단추에 **지금 카드에 보이는 그 주 단어**(`data-w`)를 실음.
- **`kModel()`**: 한 줄 더함 `const rq=rkKid(n, k);` + 돌려주는 값 끝에 `rw · st · aL`(이미 `wk` 가 「이번 주 표시」 이름이라 겹치지 않게 다른 이름).
- **`act()`**: `wkSw`(주 바꾸기 → 📊 기록 week 칸만 다시 그림) · `wkHw`(📌 숙제) 두 줄 더함.
  `weakBt / weakRd` 줄 시작을 고침: 단추에 `data-w` 가 있으면 그 단어(Study.word 로 거름 · 12개/5개) · 없으면 예전 `repWeak()`.
- **서버 v33(rk.wk 없음)**: 4주 카드는 per 로 **2묶음**(지난주 · 이번 주) · 제목 「📈 반 2주 흐름」 · ‹ 는 지난주에서 멈춤 · 지난주 칸은 요일 대신 「들어온 날 n일」 · 단어 카드 주 바꾸기 없음 · **「서버를 v34」 같은 글 없음**.
  rk 자체가 없으면(예전 서버 · 아직 못 받음) 4주 카드 · 주 바꾸기 · ▲▼ 없이 예전 표 그대로.

### 3. 모양 `css/admin.css`
- `#adBody .a2RwR{display:grid;…}` 바로 뒤에 P1-D 묶음(약 50줄): `.a2Rc4 · .wkT · .wkSw · .last · .wkPast · .st .stg · .ac u.up/.dn · .a2RwR.pd · .w4* · .a2WdB · .a2WdS` + `@media (max-width:640px)`.
  `:has()` · `color-mix()` · `dvh` 안 씀. P1-A 가 고친 줄(227 · 237 근처)과 떨어뜨려 넣음.

## 시험
- **`tools/tests/gs_rstat753.js`(새 · 노드)** — **ALL OK 25/25**: per 4개 그대로 · wk.ws 월요일 · 숨김/패드/달리기/배틀 줄 빠짐 · 토토(명단 이름 ≠ 게임 이름) days/dm/q/ok/r/sw/st/w · 토요일만 온 아이 · wk[0]/[1] = per 숫자 · 4주 전 줄 빠짐 · gramT(명단 못 읽으면 없음 · /hy/roster/k GET 한 번 · gram 모양 그대로 · 반별 값) · 줄 없으면 per 만.
- **`tools/tests/adm753.py` part_D(새)** — **ALL OK**(①~⑨ · 390/820/1366 · 페이지 오류 0). 끝에 `node gs_rstat753.js` 도 돌림(⑨). run_all.py FAST 에 `adm753` 한 줄.
  - ① 4묶음 · 월요일 머리 · 3반 막대 3.4·3.8·2.8·2.2 · 선 84·86·83·86% · 41·47·38·「24판 · 목까지」 · ▲3
  - ② 반 칩 3반/4반 아이만 ③ 지금 Stage(게임 이름으로 맞춘 아이 포함) · ▲3 ▼5 ▲2 ▲1 · 반 평균 ▲3 · /hy/now 로 채움 · 긴 책 이름 …
  - ④ 지난주(노란 테·꼬리표 · ✓✕ · 그때 Stage · 반 평균 2.8일 83%) · 단어 카드는 따로 ⑤ 2주 전 · 3주 전에서 멈춤 · 「이번 주 ›」
  - ⑥ 🏫 배틀 단어 칸 = 카드 단어 · 📌 숙제 → 📝 숙제·시험 탭(P1-F 전) ⑦ v33 2묶음 · 「서버 vNN」 글 없음 · rk 없음 = 예전 표 ⑧ 옆 넘침 0 · 820/1366 나란히
- **gs_*.js 모두**(Code.gs 고쳤으니 · 고치기 전에도 모두 통과): gs_acct723 · gs_chat748 · gs_duel636 · gs_fakesrv753(35/35) · gs_learn650 · gs_lg635 · gs_lg638 · gs_mt600 · gs_own657 · gs_pad749 · gs_pair698 · gs_rank601 · gs_rank631 · **gs_rstat753(25/25)** · gs_rules753(285/285) · gs_tag · gs_today667 · gs_town563 · gs_town690 · gs_town751 · gs_use654 → **21개 모두 통과**.
- 이어 돌린 시험(flock · HY_WORKERS=1 · 한 번에 모두 통과 · 다시 돌린 것 없음): today667 PASS · adm735 ALL OK · adm728 ALL OK · fix737 BAD 0 · classtest 통과 · admin387 ALL OK · admintest errs [] · use654 PASS · d650 PASS · adacc548 ALL OK · cls656 통과 · hw653 PASS · cls668 PASS · who732 PASS (14개).
- `run_all.py adm753`: 기본 검사(문법 · swhash --check · modcheck · 단어 · 대화) 통과 + adm753 41초 통과.

## 숫자
- 바뀐 줄: Code.gs +33/−2 · js/admin.js +100/−13 · css/admin.css +51 · run_all.py +1 · index.html/sw.js 지문 1줄씩 · 새 시험 2개(gs_rstat753.js 25칸 · adm753.py part_D 42칸 OK).
- 시트 읽기 횟수 그대로(rk.wk 는 이미 읽은 줄) · 리포트 한 번에 Firebase 읽기 +1(`/hy/roster/k` · 문법 판이 있을 때만).
- 화면: 390 · 820 · 1366 옆 넘침 0 · 3차 시안(P1-2)과 견줘 봄(4주 카드 · Stage 두 줄 · ▲▼ · 지난주 노란 테 · 단어 단추 두 칸).

## 다음 담당이 알 것
- **P7(서버 v34)**: v34 = 이 `rk.wk` + `learn.gramT` 포함. SERVER_V 33→34 · 머리 역사 주석은 P7 이. gramT 는 FB_SECRET 이 있어야 나옴(없으면 조용히 빠짐).
- **P1-F(📝 숙제 한 장)**: `wkHwGo(el)` 몸통만 바꾸면 됨 — 지금은 `act("tab", {dataset:{t:"work"}})`. 단추에 `data-w`(쉼표 단어 · 그 주 많이 틀린 단어) · `data-c`(반 · 'all' 가능) · `data-o`(0 = 이번 주 · 1~3 = n주 전).
  반별 문법은 `rep.learn.gramT && rep.learn.gramT[C] || rep.learn.gram`(없으면 「반 전체 값」 꼬리표).
- **P1-C 합칠 때**: Stage 는 `HyNowT.R[k].d` 를 `typeof HyNowT` 로 막고 읽음(P1-C 가 없어도 오류 없음). P1-C 의 `HyNowT.hwWords(...)` 는 안 씀.
- **adm753.py 합칠 때**: p1b 가지에도 같은 파일(part_A · part_C)이 있어 add/add 충돌 남. 머리(1~75줄)는 p1b 것 그대로 가져옴 → **part_A · part_C · part_D 를 다 두고 `PARTS = [part_A]; PARTS.append(part_C); PARTS.append(part_D)`** 로 풀면 됨. run_all.py 의 `FAST += ["adm753"]` 도 두 가지에 한 줄씩 → 하나만 남기기(주석은 합쳐도 됨).
- **지문(swhash)**: index.html MODH · sw.js HASH 줄은 P1-A · P1-C 도 고쳐서 합칠 때 늘 부딪힘 → 아무 쪽이나 고른 뒤 `python3 tools/swhash.py` 한 번 더(→ `--check` OK).
- **Code.gs**: P1-C 는 `ACT_KINDS` 한 줄만 고침 · 나는 `rstat_` 끝 · `learn_` 끝 → 안 겹침.
- **css**: P1-A 가 `:has()` 를 지운 줄과 안 겹치게 `.a2RwR{display:grid…}` 바로 뒤에 넣음. P1-A 쪽 `.a2RwR` 칸 너비(grid-template-columns)가 바뀌면 `.a2RwR.pd .dd{grid-column:2/7}` 를 같이 볼 것.
- **weakBt/weakRd** 줄 시작은 내가 고침(`data-w` 먼저). 다른 줄이 이 줄을 고치면 `data-w` 쪽을 남길 것(없으면 예전 repWeak 그대로라 다른 단추는 안 바뀜).
- 4주 카드 「들어온 날」은 월~금만 셈(토·일 공부는 표의 ✓ 에는 없고 q · ok 에는 들어감).
