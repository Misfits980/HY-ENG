# P3-M 메모 — P3 두 줄(A · B) 합치기

가지 `big753` · 2026-12-11 · 합치기 전 big753 = `864beefd` (63e9e5d6 위에 메모 커밋 5개만 더 있음 · 게임 파일은 같음)

## 한 것
1. `git merge --no-ff big753-p3a` → `41e7891d`
   - 겹침 없음 (big753 쪽은 메모만 바뀜).
2. `git merge --no-ff big753-p3b` → `5192c6d8`
   - **저절로 합쳐진 것** (두 쪽 줄이 다 남았는지 눈으로 봄):
     - `proto/house.html`
       - A: vlSend · vlPause · NMOVE · vlTick (자기 받기 시계 performance.now) · NET.putQ/patchQ · 구역 함수들
       - B: focus 의 섬 pitch `+ CAM.lift`(최대 1.3) · updCam 의 `rt`(CAM.fast 안이면 10) · `k = 1 − e^(−rt·dt)` · loopBody 의 `rdt` · `ISLE.tick(dt, rdt)` · `updCam(rdt)`
       - loopBody 의 `vlTick(dt)` 줄은 그대로: A 는 vlTick 안에서 rdt 를 따로 셈하니 B 의 rdt 를 넘길 필요 없음.
     - `proto/mg-core.js`
       - A: MG.enter / exit 의 `HOUSE.vlPause(true/false)`
       - B: `track()` 의 `clear()`
       - 서로 다른 자리라 둘 다 남음.
       - A(발판)는 mg-core 에 비우기 도우미를 따로 만들지 않았음. mg-grid.js 는 tp 가 바뀌면 `pp.trk = MG.track()` 으로 새 줄을 만듦. 하는 일이 같아서 하나로 합칠 것은 없음.
     - `tools/tests/run_all.py`: A 는 맨 위 FAST 줄에 `net753`·`mgmove753`, B 는 `FAST +=` 줄 3개(joy753 · door753 · mgmove753+arenahost753).
   - **손으로 합친 것**:
     - `tools/tests/mgmove753.py` (두 쪽 모두 새로 만든 파일 · add/add 겹침)
       - A 파일(③④ `grid_coop` · `mg_boot` · `FAKE_ES` · `--only`)을 바탕으로 함.
       - A 의 빈 `part1` / `part2` 자리에 B 의 ①② 코드를 그대로 옮겨 넣음: `MAPS` · `SEED` · `SOLO` · `BOTMOVE` · `LIM1` · `part1_bots` · `DIFFIC` · `RESET` · `one` · `BEFORE` · `TOL2` · `part2_diff` · `boot`.
       - ①② 는 `arena_parts()` 하나가 아레나 혼자 하기 페이지 한 개를 띄워 차례로 돌린 뒤 닫음. 그 페이지 오류도 끝의 「페이지 오류 없음」에 모음.
       - 고르는 법: `--only 1,2,3,4`(A 식)와 `MGMOVE_ONLY=1|2|3|4`(B 식 · 쉼표로 여럿) 둘 다 받음. 아무것도 안 주면 넷 다. `MGMOVE_V=1` 이면 ② 판마다 줄.
       - 끝은 A 식 그대로: `ALL OK` 또는 `BAD n` · BAD 면 종료 코드 1.
     - `tools/tests/run_all.py`
       - `mgmove753` 이 FAST 에 **두 번** 들어가던 것(A 맨 위 줄 + B `FAST +=` 줄)을 한 번만 남김.
       - B 줄은 `FAST += ["arenahost753"]` 로 바꿈.
       - run_all 은 같은 이름을 걸러 내지 않아서 두 번 돌 뻔했음.
       - 확인: FAST 에 두 번 든 이름 0개.
   - `sw.js` 는 두 줄 모두 안 건드림. 바뀐 proto 파일은 sw.js 목록 밖이라 HASH 블록 겹침도 없음.
3. 합친 뒤 따로 고친 「P3-M …」 커밋: **없음**. 시험이 모두 첫 번에 통과해서 고칠 합치기 실수가 없었음.

## 검사
| 검사 | 결과 |
|---|---|
| `python3 tools/swhash.py --check` | OK (hyeng-v752 · TAG v752 · 파일 48개 · MODH 9 · ?h= 7) |
| `python3 tools/modcheck.py` | 묶음 5 · 대역 24 · 문제 0 |
| `node --check` 바뀐 js (isle · isle-hud · isle-vil · isle-map5 · isle-play · mg-arena · mg-core · mg-grid · shop-in · jump_sim) | 모두 OK |
| house.html 안 스크립트 6개 `node --check` | 모두 OK |
| GAME_VER · sw VERSION | v752 · hyeng-v752 그대로 |

## 시험
- 하나씩 차례로, 모두 `flock …/b753/3d.lock` 안에서 돌림. 판정은 run_all 과 같음: 종료 코드 · Traceback · BAD 줄.
- 로그: scratchpad `p3m/<이름>.r1.log`.
- 컴퓨터가 한가할 때(부하 0.3~1) 돌림.

| 시험 | 결과 | 시간 | 숫자·메모 |
|---|---|---|---|
| net753 | ALL OK | 172초 | ⑥ 원: 튄 거리 최대 0.085 · 95% 0.043 · 늦음 0.30m / 꺾기: 0.099 · 0.041 · 0.43m · ① 걷기 10초 = 보내기 21번 · ⑨ 구역 넘는 동안 친구 빠짐 0/361 |
| joy753 | ALL OK | 158초 | ④ 6장/초 1초 → 3.4m · 물 뚫기 0 · ⑦ 손 떼고 카메라 343ms (예전 634) · ⑧ 가림 → 들기 423ms · 실루엣 0.98 → 0.37 |
| door753 | ALL OK | 25초 | 기본 섬 55문 · 48채 섬 102문 ①②③ 막힘 0 · 🧲 198/198 최대 0.6초 (끄면 99/198) · ⑥ 막은 5문 모두 뚫림 |
| mgmove753 (①②③④ 한 파일) | ALL OK | 75초 | ① 뒤집기 1.9~2.5/분 · 점프 5.35~5.6/분 · 방향 61~67°/초 · 가장 오래 멈춤 1.05초 · ② 맞힌 수 4337 → 4115 (−5%) · 고정 조준 .250 → .256 (+2%) · ③ 판 넘김 중간 프레임 0/252 · 시작 칸 겹침 0 · ④ 대기 칸 3.6m |
| arenahost753 | ALL OK | 40초 | ② 둘 다 0.25m |
| mgnet714 | 통과 | 134초 | ④ 튄 거리 최대 0.159 ≤0.2 · 95% 0.058 ≤0.08 · ③④ 게임 중 섬 계속 받기 0 → 나오면 1 |
| isle521 | PASS 0 | 35초 | 「예전부터 실패」 목록이지만 이번엔 0 |
| isle528 | PASS 0 | 140초 | |
| town473 | 통과 | 73초 | |
| lite714 | 모두 통과 | 113초 | |
| chat748 | ALL OK | 91초 | |
| grid594 · grid595 · grid736 | PASS 0 · PASS 0 · BAD: 0 | 57 · 12 · 9초 | |
| arena730 · arena731 | PASS 0 · PASS 0 | 35 · 57초 | |
| mg715 · mg716 · mg717 · mg718 | 모두 통과 | 6~11초 | |
| joy378 | 통과 | 7초 | |
| qa561 | 통과 | 47초 | |
| guest695 | 통과 | 79초 | |

- 흔들림 없음 (23개 모두 첫 번에 통과 · 다시 돌린 것 없음).
- 크로미움이 스스로 android.clients.google.com 에 붙으려다 막힌 것 한 줄은 우리 요청이 아님 (검토 A 메모와 같음).

## 다음 담당(S8 · 후속)에게
- **mgmove753 은 이제 한 파일에 ①~④.**
  - 아레나 봇 숫자만 볼 때: `MGMOVE_ONLY=1,2` (또는 `--only 1,2`).
  - 발판만 볼 때: `--only 3,4`.
- 발판 tp 받는 쪽(mg-grid.js `applyRoom`)은 새 `MG.track()` 을 만듦. 아레나(mg-arena.js)는 `trk.clear()` 를 씀. 둘 다 맞게 돎. 꼭 하나로 맞추고 싶으면 mg-grid 쪽을 `pp.trk.clear()` 로 바꾸면 됨 (이번엔 안 함 — 합치기 실수가 아니라서).
- 두 줄의 「남은 것」은 각 메모 그대로임 (이번 합치기로 생긴 새 것 없음).
  - A: 2초 받기에서 친구가 5m쯤 뒤처짐 (`P3-review-A.md` 1번) · 8장/초 받기 틈 메우기 (`S2.md`).
  - B: PC 마우스로 구역을 누르는 동작을 정해야 함 · 진짜 아이패드에서 만져 보기 · 다리 흔들기 `hero.t` 는 아직 dt (`P3-review-B.md`).
- `move753.py`(S1 재는 도구)는 이번에 안 돌림. 목록 밖이고, 합친 코드로 S8 이 전/후를 잴 때 씀.
- push 안 함 (책임자 몫).
