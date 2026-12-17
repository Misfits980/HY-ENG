# big753 2주차 인수인계 (2026-12-17 · 1주차 대화 → 새 채팅)

새 채팅은 이 문서만 읽고 바로 이어 갈 수 있게 썼다. 자세한 것은 아래 「먼저 읽을 파일」에 있다.
줄 번호는 밀렸을 수 있으니 **함수·변수 이름으로 찾는다.**

---

## 0. 한눈에

| | 커밋 | 버전 | 상태 |
|---|---|---|---|
| **main** (아이들이 쓰는 것) | `c03430a3` | GAME_VER `v753` · sw.js `hyeng-v753` | v752(e49a2034) + 데일리30 관리 화면 핫픽스 1개 |
| **big753** (큰 작업 가지) | 이 문서를 넣은 커밋 (`git log -1 origin/big753`) | GAME_VER 아직 `v752` | P0 · P3 · P1 끝 + 핫픽스 옮김 · 모두 push 됨 |

- big753 은 **v754 로 낸다**(main 이 이미 v753 을 씀). 내기 전에 **main(c03430a3)을 big753 에 먼저 합친다**(§2-8).
- 새 채팅의 첫 일 = **P4 채팅**. 그다음 P7 서버 → 4차 시안 반영 → (허락되면) 비 → P2 · P5 · P6 · P8 · 보고서.
- 주간 사용량이 12-17 12:00 KST 에 다시 찼다. **85% 쯤이면 새 단계를 시작하지 않는다.**

---

## 1. 끝난 것

### main
- `c03430a3` v753 핫픽스. 관리 화면 👥 아이들 칸에서 데일리30을 한 아이가 회색 점(안 함)으로 나오던 문제를 고쳤다.
  - 원인: 시트 「주간 체크」 A칸은 「실명 (게임 이름)」인데, 명단 이름과 **글자가 똑같아야만** 줄을 찾았다(`kidRow`).
  - 고침: 정확히 같은 이름 → 괄호 안 이름 · 괄호 앞 이름 → 앞부분 맞춤(8자 이상) 순서로 찾는다. 두 줄 이상 맞으면 안 고른다. 못 찾으면 ✕ 대신 `?` 를 보이고, 표 아래에 「? 시트에서 줄을 못 찾음(N명)」을 적는다.
  - 시험 `tools/tests/kidrow753.py`(지어낸 이름 8가지): 고친 판은 ALL OK, 옛 v752 는 BAD 16.
  - 가지 `claude/determined-archimedes-cyjj20` 에서 만들어 사용자 허락(「합쳐줄래?」) 뒤 main 으로 fast-forward 했다.
- **아직 안 고친 것**(②): 시트 「주간 리포트」가 늦게 갱신되면 조용히 옛 값이 보인다. → 표 위에 「기준 시각」과 못 읽은 것을 보이기(§2-7).

### big753 (main e49a2034 v752 에서 갈라짐)
| 단계 | 한 것 (한 줄) | 결과 노트 |
|---|---|---|
| **P0 ①** 미러·나누기 | sw.js 미러(jsDelivr @태그 · 지문 확인) · 느린 서버 시험. index.html 3.8MB → **1.51MB**. 나눈 파일은 js/words · admin · paper · gramui · class · run.js, css/hy · admin · class · gramui · paper.css | `notes/0-*.md` · `0-9.md` · `0-T.md` |
| **P0 ②** 안 쓰는 코드·My Town 가볍게 | 안 쓰는 코드 지움 · 옛 섬 v4 지움 · `?lite` · 친구 낮은 도형 · 가림 검사/이름표 건너뜀 · 오락실 파일은 열 때 받기 · mtperf 넓힘 | `notes/P0b-*.md` |
| **7-1a**(P0 때 앞당김) | 규칙 판정기 `tools/tests/fbrules.js` — 진짜 `server/firebase-rules.json` 으로 허락/거부를 판단. 가짜 서버(fake_acct_srv.js)가 이것을 씀. 시험 gs_rules753 · gs_fakesrv753 | `notes/7-1a.md` |
| **P3** 움직임 | 친구 위치 보내기·받기 고침 · **구역 경로** `/hy/day/i5<날짜>z<구역>/<코드>`(10구역 · `?vz=0` = 옛 길) · 키보드/느린 기기 빠르기 · 조이스틱 · 카메라 · 문 끼임 봇 · 오락실 같이 하기(물총 아레나 · 발판) | `notes/S1~S7b.md` · `P3-8.md` (친구 튐 -38~-65% · 늦음 1.37→0.42초) |
| **P1** 관리 화면 | 버그 4개 · 아이 기기 `now.js`(/hy/now · 🆘 · 선생님 말 띠) · 🟢 지금 접속 · 📊 4주 · ⚔️ 수업 칩 · 📌 숙제 · 👥 계정 · 🏫 모두 종료 · 🙋 게스트 · PC 레일 · 📺 TV · 👏 칭찬 | `notes/P1-*.md` · `P1-I.md` · `P1-fix.md` |
| 핫픽스 옮김 | main 의 kidRow 고침을 `js/admin.js` 에 같은 모양으로 넣음(`d1a6382b`) + kidrow753 을 FAST 에 | `notes/d30admin_1211.md` · `d30miss_1211.md` |

**시험 결과 (P3+P1 합친 뒤 FAST 전체 · `notes/FAST_P1P3_1211.md`)**
- 355개(가벼운 것 240 · 3D 115). **새로 생긴 실패 0.** 그 뒤 kidrow753 을 더해 지금 FAST 는 356개.
- 예전부터 실패: `isle521`(고치기 전 base 에서도 실패) · `audit_c_acct_no_move_ask` · `nb693` ② · `acct723`("Acct is not defined" · v752 도 같음) · `load752` ②d(기계 속도).
- 같이 돌 때만 실패(혼자 통과 = 흔들림): `drag738` · `audit_c_leave_nosave`(포트 8910 겹침) · `winter747` · `isle608qa` · (P0 때) `dw740` · `swcache` · `aud377` · `battle382` · `arena598`.
- gs_*.js 22개 모두 통과(P1-I 때).

**가지 목록 (모두 push 됨 · 지우지 말 것)**
- `big753` ← 여기서 일한다.
- 단계 가지(합쳐진 것): `big753-p0a` · `-p0b` · `-p0m` · `-p0t` · `big753-p1a` 1c58018d · `big753-p1b` 9f372887 · `big753-p3a` a4126ee0 · `big753-p3b` 335300ed.
- `claude/determined-archimedes-cyjj20` = c03430a3(핫픽스) · `audit-ultra` c3e12230(11-30 점검 보고서 `tools/audit/AUDIT_2026-11-30.md`).
- 고치기 전 비교용: big753 의 `63e9e5d6`(P1·P3 전) · main `e49a2034`(v752). → `git worktree add .wt/base753 63e9e5d6 --detach` 처럼 써서 비교.

---

## 2. 2주차 할 일 (순서대로)

공통 「끝」 기준 = 구현 → 검토(Opus) → big753 에 합침 → 관계된 시험 + gs_*.js(서버를 고쳤으면) → FAST 전체(큰 단계 끝에) → push → 사용자에게 짧은 보고(한 것 · 시험 결과 · 남은 것 · 주간 사용량 한 줄 여쭙기).
단순한 일(시험 돌리기 · 정해진 옮기기 · 숫자 재기 · 표)은 Sonnet 하위 에이전트, 설계·화면·검토는 Opus.
단계 가지 `big753-p4a` 처럼 만들어 worktree 에서 일하고 big753 에 합친다.

### 2-1. P4 채팅 (약 23시간 계획 · 실제는 1.5~2배로 봄)
- 읽을 것: `stages/P4.json`(P4-A~I 자세히) **+ `stages/P4_r4.md`(시안 2~4차 뒤 바뀐 것 · P4.json 과 다르면 이쪽이 맞음)** · `PLAN_STAGES.md` 1203~1426줄 · `helpers/P4/`(api_contract.json · rules_kchat_draft.json · load_est.py · probe_*.py).
- 할 것: P4-A 서버 바탕(규칙 /kchat 새 칸 · Code.gs 선생님 기능 · 가짜 서버) → B 부하 줄이기 · chat-kit.js → C 수업 중 잠금 + 학원 패드 스위치 고침 → D 🔇 쉬기 · 🚩 맨 위 · 🙈 확인 → E 스티커 한 세트(HY_STK 20) · 유치부 = 스티커·빠른 말 → F 👫 친구 둘이 방(7일) → G 📮 편지 자유 쓰기·답장·선생님 탭 → H 마을 띠 글씨 · 💬 안 읽은 수 · 유치부/게스트 말풍선 → **J 선생님도 채팅방 안에(P4-M5-r4)** → I 마무리.
- 바뀐 것(P4_r4): **🧩 채팅 문장 만들기는 통째로 뺀다**(chat-kit 문장 화면 · chatwords.py · 첫 문장 🪙+5 · inbox 코인 모두 안 만듦). 선생님 채팅 = `t_` uid · 선생님 표시(민트 + ✓) · 권한은 관리 화면에서 준다 · **30분 코드는 10분 관리자 연결 코드와 이름을 따로**. 화면은 4차 그림보다 「더 단순하게 · 잘 보이게」(사용자 「조금더 가시성좋게 단순하게」).
- **꼭**: `proto/town-fac.js` SENT[7] 「Happy birthday! / 생일 축하해!」 → 「You make me happy! / 너 덕분에 기뻐!」(같은 번호). 아이 화면 어디에도 「생일」이 없어야 한다.
- 끝 기준: chat753 · rules753 · town753(3D) 새 시험이 FAST 에 들어가 통과 · chat748 · chat751 · pad749 · cup399 · cup401 · town544 · town473 · hud696 · adm735 · tour738 통과 · gs_*.js 전부 통과 · 「🧩 · 문장 만들기 단추가 어디에도 없음」 확인 · 2명 10분 부하 숫자(하루 MB · 목표 360MB 의 10% 아래) · 바뀐 화면 사진(390 · 820 · 768 · 1366 관리) · 4차 그림과 나란히 「더 단순해졌나」 사진.

### 2-2. P7 서버 — 파일만 (배포는 사람이 함)
- 읽을 것: `stages/P7.json` · `PLAN_STAGES.md` 2027~2160줄 · `helpers/P7/`(rules753_draft.json · rules753_phaseB.json · **rules_p1b_now.json** · open_write_table.tsv · playground_checks.tsv · rules_cases.js) · `notes/7-1a.md` · `notes/P1-I.md` §6 · `notes/P1-fix.md` 끝 · `notes/S3.md` 「P7 에 꼭 알릴 것」.
- 할 것 (7-1a 는 끝남):
  - **7-1b** `server/firebase-rules.json` v754 단계 A + 단계 B 파일.
    - /hy/now · /hy/msg 는 `rules_p1b_now.json` 모양으로(로그인한 아이만 · w 에 'h' 없음 · msg e = clap|tip|hand|moon · g 는 0|5). `gs_rules753.js` 154~161줄도 같이 고친다.
    - `/hy/roster/rng`(P1-E 저장한 범위)를 표에 더한다.
    - `/hy/acon/{pc,gst,out}` 는 기기가 직접 못 쓰게 닫고, 선생님 동작은 Code.gs `acctAcon` 으로.
    - **P3 구역 경로** `/hy/day/i5<날짜>z<구역>/<코드>` = PATCH {i,p} · PUT p(정수 8개) · DELETE. **얼음땡이 다른 아이 칸에 `z` · `t` 를 쓴다** → 「내 칸만」 규칙이어도 z·t 는 남의 칸 허락.
    - P4 /kchat 새 칸 · /kchat/tch · `t_` 선생님 uid.
  - **7-1c** 규칙 걸림(401) 훑기 브라우저 시험 하나(FAST).
  - **7-2a/b/c** Code.gs **SERVER_V 34**: 관리 기록 칸 · 선생님 말 **💎+5 는 서버가 세고 한도를 지킴**(지금은 기기마다 셈 = F7) · 학부모 문자 ✓ · acctAcon · acctOn PATCH · 코인 · 쓰지 않는 pMsg 지우기 · P4 채팅 서버 · 옛 게임(v752 이하)과 같이 돌기. **Code.gs 를 고치면 gs_*.js 모두.**
  - F4: Firebase 뿌리 통째 읽기 6초마다 → 줄이기(`notes/P1-fix.md`).
  - **7-3** /hy 아래 누구나 쓰기 칸 표 + 닫는 순서(표만 · 바로 닫지 않음 · 💎 /hy/gift · 명단 먼저).
  - **7-4** 올리는 순서(보고서 끝): ① 규칙 게시(플레이그라운드 확인) ② Apps Script 배포 관리 → ✏️ → 새 버전(배포 ID 그대로 · 「새 배포」 아님) ③ chatSetup 트리거 권한 ④ git 태그 **v754** push(jsDelivr) → `cdn.jsdelivr.net/gh/Misfits980/HY-ENG@v754/sw.js` 200 확인 ⑤ main.
  - P7-srvcard-r4 「서버 연결」 카드(관리 화면): 옛 열쇠 끄기는 접힌 줄 안 · 6자리 코드 두 종류는 이름을 따로.
- 끝 기준: gs_*.js 전부 통과 · rules 시험(fbrules 판정기)으로 새 칸의 허락/거부 표 통과 · 401 훑기 시험 FAST · 옛 게임 길(v752 요청)이 v34 서버에서 깨지지 않음 · 올리는 순서 표.

### 2-3. 4차 시안 반영 (모두 「좋아요」 · 그림 `mocks_r4/`)
- **P0b-m1-r4** 오락실 받는 중 = 작은 알약(와이파이처럼 가볍게).
- **P0b-HUD-r4** 왼쪽 위 내 그림: 캐릭터 9 · 꾸민 얼굴 · 펫 · 스티커 중 고르기 · 사진 올리기 없음.
- **P3-mgfriend-r4** 친구 따라 들어가기 단추: 「같이 하기」 · 꽉 차면 「나도 하기」.
- **P3-gridroom-r4 + gridroom8**:
  - 대기실 이름표는 4차 그대로(나 = 노란 알약 · 겹치면 뒤쪽을 위로). **게임 중 화면 글·판은 더 작게**(사용자 「게임안 ui는 너가 좀더 콤팩트하게」 · Claude 가 정함).
  - **8명**: `proto/mg-grid.js` MAXP 6→8 · 「최대 6명」 직접 적힌 곳(mg-grid 476 · 478 근처) 고침 · PCOL 에 민트 `#2ad4c4` · 분홍 `#ff6ec7` 더해 8색.
  - 대기실 자리 4칸×2줄(옆 2.5칸 · 줄 사이 3칸 · 앞줄부터) · 빈 자리 흰 동그라미 · 방 카드 점 8개.
  - 8명 그리기 무게(옛 패드 흉내)와 초록 칸에 몰릴 때 이름표 겹침을 잰다. 물총 아레나(mg-arena.js) 6명은 그대로.
- 끝 기준: grid736 등 오락실 시험 + 새 8명 시험 통과 · 390/820 사진 · 그리기 수 전후.

### 2-4. My Town 새 비 — **사용자 허락 뒤에만**
- `helpers/P6/rain/README.md`(넣는 법 4줄 · 숫자 · 걱정). 허락 = 새 비 넣고 옛 줄무늬 비 뺌.

### 2-5. P2 버그 + 2~4차 점검 (가장 큼 · 약 54.5시간 · 2,000만 토큰 계획)
- `stages/P2.json` · `PLAN_STAGES.md` 724~941줄. 시작 전에 사용자에게 ⑲ 범위(8영역 모두 / 일부)를 다시 묻는다(§5).
- 2-4(err.html 오류 기록)는 사용자가 Firebase 콘솔에서 `hy → day → er2026MMDD` JSON 을 올려 줘야 함.

### 2-6. P5 파닉스 · P6 My Town · P8 마지막 점검
- P5: `stages/P5.json` · PLAN_STAGES 1427~. 녹음은 저장소 파일 `audio/ph/*`(관리 🎙 → zip → 사용자가 커밋).
- P6: `stages/P6.json` · PLAN_STAGES 1663~. **시안 2차에서 대부분 「고쳐 줘」**(다트 · 볼링/다트 메뉴 · 타워 UI·난이도 · 블록 팡 「금방 만든 것 같다」 · ~~카트~~(❌ 12-17 포기) · 물총 가게 · 파티 · 나중 놀이 · 수수한 놀이). 단어 손님 · 다 같이 채우기만 「좋아요」. → 시작 전에 방향을 사용자에게 묻는다(§5).
- P8: SPEC §P8 — swhash · FAST 전부 + 3D + gs 전부 + perf738 · mtperf · tour738 전후 · 화면 투어 8크기 · 느린 와이파이(slowsrv).

### 2-7. 관리 화면 「기준 시각」 (데일리30 ②)
- 관리 화면 아이들 표 위에 시트 「주간 리포트」를 언제 기준으로 읽었는지, 못 읽은 것은 무엇인지 보이기. js/admin.js 의 recWeek 근처. v754 와 함께.

### 2-8. v754 내기
1. big753 에서 `git merge origin/main`(c03430a3). **충돌 3곳(12-17 미리 해 봄)**:
   - `index.html`: big753 은 관리 코드를 js/admin.js 로 옮겼고 거기 이미 같은 고침이 있다 → **big753 쪽을 쓴다**(kidRow 는 js/admin.js 에만).
   - `sw.js`: VERSION 은 `hyeng-v754` 로.
   - `tools/tests/run_all.py`: `kidrow753` 이 한 번만 있게.
   - `tools/tests/kidrow753.py` 는 두 쪽이 같다.
2. GAME_VER `v754` · sw.js `hyeng-v754` → **마지막 수정 뒤** `python3 tools/swhash.py` → `--check`.
   - run_all 기본 검사: GAME_VER 는 `v숫자` 이고 sw.js 와 같아야 하며, index.html 이 main 과 다르면 main 보다 커야 한다.
   - `IMPL_BRIEF.md` · `PLAN.md` §6 · SPEC 에 「v753」으로 적힌 버전·태그는 모두 v754 로 읽는다.
3. P8 점검 → 보고서 `tools/audit/BIG753_<날짜>.md`(SPEC §6 모양) → **main push 는 사용자에게 묻고 허락받은 뒤에.**

---

## 3. 먼저 읽을 파일 (순서대로)
1. 이 문서.
2. `tools/plan753/helpers/SPEC.md` — 사용자 지시서 원문(3절 꼭 지킬 것 · 4절 할 일 · P8 · 6절 보고).
3. `tools/plan753/PLAN.md` — §3 정할 것(①~㉖ 기본값 · 사용자 답) · §4 기본 · §6 사람이 할 일 · §7 주 단위 진행.
4. `tools/plan753/IMPL_BRIEF.md` — 하위 에이전트 공통 안내(규칙 · 시험법 · 커밋 꼬리 · 돌려줄 모양). 하위 에이전트에게 그대로 읽힌다.
5. 단계 계획: `tools/plan753/stages/<단계>.json` + `PLAN_STAGES.md`(줄: P4 1203 · P5 1427 · P6 1663 · P7 2027 · P2 724) + `stages/P4_r4.md` · `stages/P1_r3.md`.
6. 결과 노트: `tools/plan753/notes/`(FAST_P1P3_1211 · P1-I · P1-fix · P3-8 · S3 · 7-1a · reviews_1211 · reviews_r4_1211 · d30admin_1211).
7. 시안:
   - 확인 페이지(아티팩트 · 주인만 열림): https://claude.ai/artifact/9Bj5ZbH1ty7AD7gVPX2ACG
   - 목록과 정할 것: `tools/plan753/MOCKS.md`.
   - 4차 그림 7장: `tools/plan753/mocks_r4/*.webp`.
   - 2·3차 원본 그림은 저장소에 없고 확인 페이지에만 있다. `P4_r4.md` 에 적힌 스크래치 경로는 옛 세션 것이라 지금은 없다.
8. 도구: `tools/plan753/helpers/`(단계별 재기·시안 스크립트 · `mockkit.py`).
   - `helpers/wf/*.js` 는 1주차 Workflow 틀(P1 · P3 · 시안 4차 · 비 · 계획)이다. 단계 → 검토 → 합치기 → FAST 흐름을 그대로 다시 쓸 수 있다.
   - 안의 스크래치 경로(`/tmp/claude-0/...`)는 새 자리로 바꿔서 쓴다.

---

## 4. 꼭 지킬 것 (사용자 지시 원문 · SPEC 3절)
- 「진짜 서버에 쓰지 마: Firebase(/hy · /kacct · /kdev · /kchat …) · 구글 시트 · Apps Script 쓰기 금지. 시험은 harness · 가짜 서버로만. 바깥 연결은 시험에서 막아(죽은 프록시 `proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"}` — load752 처럼).」
- 「실제 사이트를 열어야 하면 index.html?qa=1(쓰기 막는 점검 모드) → 끝나면 배지 「끝내기」. 없는 주소는 열지 마(서비스 워커가 옛 게임을 켬).」
- 「비밀 값(FB_SECRET · ADMIN_KEY · 서비스 계정 키 · 스크립트 속성)은 찾아도 출력·저장·전송하지 말고 「있다」고만.」
- 「아이 실명(명단·시트 값)은 보고·시안·시험에 쓰지 마 — 지어낸 별명(토토·별사탕·콩콩·몽글·뭉치·젤리·쿠키·마루·포포·방울).」 — 사용자가 대화에서 말한 아이 이름도 커밋·보고서에 쓰지 않는다.
- 「main push · 서버 배포(Firebase 콘솔 규칙 게시 · Apps Script 배포) · git 태그 push · 파일/데이터 지우기(저장소 밖)는 하지 마. 서버 파일은 고치고 「올리는 순서」만 적어.」
  - main push 는 사용자가 그때그때 허락하면 한다(12-12 핫픽스 때처럼). 한 번 허락이 다음 push 허락이 아니다.
- 「bare `git stash` 쓰지 마(이름 붙이거나 worktree 로 비교).」
- 「server/Code.gs 를 고치면 tools/tests/gs_*.js 를 **모두** 돌려.」
- 「아이 화면에 「생일」이라는 글자를 쓰지 마. 운·뽑기(사행성) · 보석을 많이 주는 새 보상 · 매일 뜨는 공지 창 · 따라 말하기(음성 인식) · 오락실 게임 속 영어는 넣지 마(사용자 원칙).」
- 「옛 아이패드(사파리 15)에서 안 되는 것 쓰지 마: :has() · color-mix() · structuredClone · 정규식 뒤보기(?<=) · Array.at 등.」
- 구글 시트는 **읽기만**(사용자가 따로 시킬 때만 · 고치지 않음).
- 그 밖에(1주차에 정한 것):
  - 단순한 일은 Sonnet, 설계·화면·검토는 Opus.
  - 한 번에 한 단계만, 하위 에이전트는 동시에 2명까지.
  - 주간 85% 쯤이면 새 단계를 시작하지 않는다.
  - 「서버」 = 파일 · 시험 · 올리는 순서까지.
  - 시안에 없던 큰 화면 변경은 먼저 시안으로 보여 준다(hy-eng-mockup 스킬).

---

## 5. 답을 기다리는 질문 (사용자에게 · 기본값)
1. **새 비**: My Town 에 새 비를 넣고 옛 줄무늬 비를 뺄까요? (기본: 답 올 때까지 안 넣음 · 비교 그림 `helpers/P6/rain/rain_now|new_*.webp`)
2. **Apps Script v34 게시 때**: 언제 올리실지. 그 전에는 🪙 코인 · 🚪 모두 종료 · 🙋 게스트 단추에 「새 판(v34)으로 바꾼 뒤에 돼요」가 뜬다. (기본: v754 와 함께 · 올리는 순서 표대로)
3. **💎+5 를 서버가 세기**(F7 · 지금은 기기마다 셈): (기본: 예 · 한 아이 하루 3번 · 1분 1번)
4. **옛 :has() 규칙 정리**(hy.css · class.css · paper.css 가로 휴대폰 두 칸 등): (기본: PLAN ⑳ 대로 class 로 바꿈 · 학원 iPadOS 버전을 알려 주시면 범위를 맞춤)
5. **P6 방향**: 시안 2차에서 대부분 「고쳐 줘」 — 어느 놀이부터, 얼마나 크게 바꿀지. 꼬마 카트 = **❌ 사용자 12-17 「꼬마 카트 포기」 — 만들지 않음(⑪ 답 끝 · 다시 묻지 말 것)**.
6. MOCKS.md 「주인이 정할 것」: P5-M18 제목 「손짓 따라 해요」로? · P5-M13 스티커 수 = 실제 개수 · ~~M-P6-6 카트~~(포기로 닫힘) · P4-M6 글자 크기(패드 17px · 휴대폰 14px).
7. **P2 2~4차 점검 범위**(⑲): 8영역 모두(약 18시간 · 1,400만 토큰) / D·E·H·J 만 끝까지.
8. **err.html 오류 기록**(⑱ · 2-4): Firebase 콘솔에서 `hy → day → er2026MMDD` JSON 을 올려 주시면 읽음.
9. 시트 「모드 사용」 탭의 손 시험 줄(테스트 · 큐에이 등 11-12~11-24)을 지울지 — 사용자가 직접(Claude 는 시트에 안 씀).
10. **v754 를 main 에 언제 올릴지** — 끝나면 묻고 허락받은 뒤.

---

## 6. 일하는 법 메모
- 새 컨테이너는 저장소를 새로 받는다 → `git fetch origin big753 && git checkout big753`. 1주차 worktree(.wt/*)와 스크래치는 없다(필요하면 다시 만든다).
- 시험:
  - 전체: `HY_WORKERS=3 python3 tools/tests/run_all.py`(이름을 주면 그것만). 처음에 기본 검사(문법 · swhash --check · 버전)를 한다.
  - 진짜 3D: `HY_REAL3D=1`. **한 번에 하나만** — 1주차에는 `flock <스크래치>/3d.lock` 으로 줄 세움.
  - 컴퓨터는 CPU 4개다. FAST 전체 ≈ 2시간이라 둘로 나눠 돌림. 같이 돌 때만 실패하면 혼자 다시 돌려 「흔들림」으로 나눈다.
  - 로그의 `BAD` 줄을 직접 본다(종료 코드만 믿지 말 것).
- 브라우저: Playwright 크로미움은 이미 깔려 있다. 시험 브라우저는 죽은 프록시 `127.0.0.1:9` + `service_workers="block"`.
- 한도로 끊기면: 커밋 안 된 변경을 먼저 보고 이어 간다(1주차에 P1 · P3 이 이렇게 이어졌음 — Workflow 프롬프트에 「RESUME NOTE」를 넣음).
- 커밋 꼬리는 IMPL_BRIEF 모양을 따르되, 세션 줄(Claude-Session)은 **새 세션이 받은 안내의 것**으로 바꾼다. 커밋 메시지·코드 주석에 모델 이름을 쓰지 않는다.
