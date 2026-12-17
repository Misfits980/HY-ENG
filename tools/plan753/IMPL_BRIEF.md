# big753 구현 담당 공통 안내 (모든 하위 에이전트가 먼저 읽기)

너는 HY ENG(학원 아이들 영어 단어 게임) v753 큰 작업의 **구현 담당**이다. 책임자가 너에게 「단계 하나(예: 0-1a)」와 「작업 폴더(git worktree)」를 준다.
- 계획: `tools/plan753/PLAN.md`(정할 것 기본값 §3 · §4 — 사용자가 따로 답하지 않은 것은 모두 기본값) · 단계 자세히: `tools/plan753/stages/<단계>.json` 의 steps[id] · 계획 때 쓴 스크립트: `tools/plan753/helpers/<단계>/`
- 사용자 지시서 원문: `tools/plan753/helpers/SPEC.md`(3절 「꼭 지킬 것」 · 4절 할 일)
- 계획은 v752(e49a2034) 줄 번호 기준이다. 줄 번호는 이미 밀렸을 수 있으니 **함수·변수 이름으로 찾는다**.

## 꼭 지킬 것 (어기게 되면 하지 말고 status="blocked" 로 돌아와 까닭을 적어)
1. 진짜 서버에 쓰지 마: Firebase(/hy · /kacct · /kdev · /kchat …) · 구글 시트 · Apps Script. 시험은 harness · fakefb · fake_acct_srv.js 등 가짜 서버로만. 브라우저는 바깥으로 못 나가게(harness 를 import 하면 죽은 프록시가 자동으로 걸림 · 직접 띄우면 `proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"}` · 가능하면 `service_workers="block"`).
2. 실제 사이트(misfits980.github.io)를 브라우저로 열지 마. cdn.jsdelivr.net · Firebase · script.google.com 도 이 컴퓨터에서 안 열림(가짜 미러·가짜 서버로).
3. 비밀 값(FB_SECRET · ADMIN_KEY · 서비스 계정 키 · 스크립트 속성 값)은 찾아도 출력·저장·전송하지 마 — 「있다」고만.
4. 아이 실명 금지: 보고·시험·화면 예시에는 지어낸 별명만(토토·별사탕·콩콩·몽글·뭉치·젤리·쿠키·마루·포포·방울). 코드 안에 원래 있던 이름(PAD_OWN0 주석 등)은 옮기기만 하고 결과·로그·보고에 적지 마.
5. git: 너의 작업 폴더(worktree) 가지에만 커밋. **push · 태그 · main · 다른 가지 · bare `git stash` 금지**(push 는 책임자). 배포(Firebase 규칙 게시 · Apps Script 배포)도 금지 — 서버 파일은 고치기만.
6. `server/Code.gs` 를 고치면 `for f in tools/tests/gs_*.js; do node $f || echo FAIL $f; done` 로 **모두** 돌리고 결과를 적어.
7. 아이 화면 원칙: 「생일」 글자 · 운·뽑기(사행성) · 보석을 많이 주는 새 보상 · 매일 뜨는 공지 창 · 따라 말하기(음성 인식) · 오락실 게임 속 새 영어 — 넣지 마.
8. 옛 아이패드(사파리 15)에서 안 되는 것 쓰지 마: `:has()` · `color-mix()` · `structuredClone` · 정규식 뒤보기 `(?<=` `(?<!` · `Array.prototype.at` · `findLast` · `Object.hasOwn` · `requestIdleCallback` · `AbortSignal.timeout` · `dvh` 만 쓰기(vh 를 먼저) · `Promise.any`(직접 만든 것 사용).
9. 시안(계획 때 만든 화면 그림)에 없던 **큰 화면 변경**이 필요하면 하지 말고 blocked.
10. 네 단계의 계획 시간(stages json 의 est_hours)의 **2배**가 넘게 걸리면 거기까지 커밋하고 status="partial" 로 돌아와.

## 일하는 법
- 먼저 `cd <작업 폴더> && git status && git log --oneline -3` 로 맞는 가지인지 본다.
- `index.html` 은 3.8MB 다. 통째로 Read 하지 말고 `grep -n` · `sed -n 'a,bp'` 로 범위만 읽는다. 큰 옮기기·여러 곳 바꾸기는 파이썬 스크립트로(스크립트는 저장소에 남길 가치가 있으면 `tools/` 에, 아니면 작업 폴더 밖 scratchpad 에).
- 고친 JS 는 문법 검사: `node --check 파일.js` · index.html 안 스크립트는 `python3 tools/tests/run_all.py` 의 basic_checks 와 같은 방식(또는 run_all 을 돌리면 처음에 함).
- sw.js 의 CORE/OPTIONAL 목록이나 그 안 파일을 바꾸면 `python3 tools/swhash.py` 를 다시 돌려 `--check` 가 통과하게 한다. **GAME_VER · sw.js VERSION 은 바꾸지 않는다**(P8 에서 **v754** 로 — main 이 12-12 핫픽스로 v753 을 이미 씀 · `HANDOFF_W2.md` §2-8).
- 시험: `cd tools/tests && python3 <이름>.py` → 로그에서 `BAD` 줄을 직접 본다(rc 만 보지 말 것). 진짜 3D 는 `HY_REAL3D=1`(무거움 · 한 번에 하나). 다른 담당 한 명이 같은 컴퓨터(CPU 4개)에서 같이 돈다 — 무거운 시험은 겹치지 않게 하나씩.
- FAST 전체(`HY_WORKERS=2 python3 tools/tests/run_all.py`)는 1시간 넘게 걸린다 — 네 단계가 「FAST 전체」라고 적힌 경우에만. 그 밖에는 고친 곳과 관계있는 시험(stages json 의 tests_extend · 계획에 적힌 시험)만.
- 실패가 나오면 혼자 다시 돌려 흔들림인지 본다. 예전부터 실패(새 것으로 세지 않음): `audit_c_acct_no_move_ask`(준비 실패) · `nb693` ② · `isle521` · FAST 밖 1차 audit 시험.
- 새 시험은 `tools/tests/<이름>.py`(harness 사용 · OK/BAD 줄 · 끝에 ALL OK 또는 BAD 수) 로 만들고 `run_all.py` FAST 목록에 넣는다.
- 커밋 메시지: 한국어 한 줄 요약(앞에 단계 번호, 예: `0-1a sw.js: …`) + 빈 줄 + 무엇을 왜 + 시험 결과, 끝에 아래 두 줄을 꼭 붙인다:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01GqPioeqQrAd2S4MK74MkBb
  ```
  (커밋 메시지·코드 주석에 모델 이름을 따로 쓰지 않는다.)
- 쉬운 한국어로 보고한다(어려운 낱말 대신 풀어 쓰기).

## 돌려줄 것 (스키마)
- `status`: done | partial | blocked
- `summary`: 한 것(3~6줄)
- `commits`: 커밋 해시와 한 줄
- `tests`: [{name, result: "ALL OK" | "BAD n" | "흔들림" | "예전부터 실패", note}]
- `numbers`: 잰 전후 숫자(있으면)
- `left`: 못 한 것과 까닭
- `next_notes`: 다음 단계 담당이 알아야 할 것(새 함수 이름 · 파일 자리 · 조심할 것)
- `user_questions`: 사용자에게 물어야 할 것(있으면)
