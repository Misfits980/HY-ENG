# P4-A 서버 바탕 — 결과 (12-17)

사용자: 「아니 너가해줘 2주차꺼」 → 2주차 첫 일 = P4 채팅. 이 단계는 서버 쪽만(규칙 · Code.gs · 가짜 서버 · 시험). 화면은 P4-B~J.

## 바꾼 것
- `server/firebase-rules.json` /kchat (단계 A — v752·v753 기기와 같이 돎)
  - 식은 P7 초안(`helpers/P7/build_draft.py` 「P4 새 채팅」 줄)과 같게 맞춤 + P4-J(선생님 `t_`) + 고친 것
  - `a` 쓰기: 🔇 쉬기 · ⏱ 3초(느슨: last 를 한 번도 안 쓴 아이는 통과) — **`t_` 는 둘 다 안 걸림**. a 글 거르기 정규식은 단계 B(아래 파일)
  - `on` 쓰기: `k_` 만 (선생님은 「지금 n명」에 안 들어감)
  - 새 칸: `d` · `dr` · `dk` · `dl` · `m`(받은 아이 지우기 가능) · `mr` · `cu` · `last` · `mute` · `cfg` · `tch`(읽기만) · `rok`(규칙 칸 없음 = 서버만)
  - 고친 것: `last` 지우기 못 함(지우면 느슨한 3초를 건너뜀) · `m` · `mr` · `cu` 는 `k_` 만 · `mr/$to` 모양 검사
  - 단계 B 두 칸(큰 방 3초 꼭 · 큰 방 거르기) = `helpers/P4/kchat_phaseB_754.json` → P7 7-1b 가 `firebase-rules-753b.json` 만들 때 씀
- `server/Code.gs` (SERVER_V **34** — P1 · P4 · P7 한 번에)
  - `acFbGet_(path, qs)` 쿼리 덧붙임
  - 선생님(열쇠): `chatCfg` · `chatMute` · `chatRep` · `chatRepOk`(**`rk`** = 🚩 key — 「key」 칸은 시트 서버 요청 열쇠 HYENG 이라 못 씀) · `chatGet` kind a|d|m + cfg · mute · rok · `chatDel` kind · `chatTok` · `chatGrant` · `chatRevoke` · `chatTchList`
  - 열쇠 없음(선생님 기기): `chatRedeem`(코드 · 틀린 코드 5번 = 10분) · `chatRenew`(기기 비밀 ds — 7일 출입증 다시) ← P4_r4 에 없던 것. 코드로 연결한 기기가 7일 뒤 다시 코드를 받지 않게 더함
  - `chatArc_`: 큰 방 날마다 · 둘이 방 방마다 · 편지 받은 아이마다 **지난번 다음 글만**(orderBy $key startAt) · 시트 같은 탭(방 칸 = 학원 친구들 / 👫 이름·이름 / 📮 이름→이름) · 시각 순 · 7일 지우기는 하루 한 번(CHAT_GC) 얕게 · 선생님 글 = 보낸 아이 칸 이름 · 아이디 칸 t_<n> (CH_COLS 그대로)
  - 스크립트 속성 새로: `CHAT_ARC_DM`(둘이 방·편지 마지막 id) · `CHAT_GC`(지운 날) · `CHAT_TCH`(선생님 기기 목록 · 기기 비밀은 해시만)
- `tools/tests/fake_acct_srv.js`: `GET /log` (길별 응답 바이트 · `?clear=1` · `?full=1`) — 규칙은 원래부터 진짜 파일을 판정기로 읽음
- 시험: `gs_chat753.js`(97) · `gs_kchat754.js`(42) 새로 · `rules753.py` 묶음에 넣음 · `gs_chat748.js` 가짜 Firebase 에 쿼리 · `gs_rules753.js` 한 줄(칸이 생겼으니) · `gs_rstat753.js` V 34

## 시험
- `tools/tests/gs_*.js` 24개 모두 ALL OK (Code.gs 고침 = 모두 돌림)
- 브라우저: chat748 · chat751 ✅ (새 규칙에서 지금 chat.js 그대로 됨)

## 알려 둘 것
- 📮 편지는 받은 아이가 지울 수 있음(P7 초안 그대로) → 10분 안에 지우면 시트에 안 남음. 거른 말이 있던 편지는 `mr` 에 남음. 걱정되면 지우기를 「숨기기」로 바꾸는 것도 방법(사용자 결정).
- 틀린 코드 5번 잠금은 모든 기기 공통(관리 열쇠 잠금과 같은 꼴) — 아이가 일부러 틀려 10분 막을 수는 있음.

## 규칙 플레이그라운드에서 볼 것 (Firebase 콘솔 · 사람이 — 가짜 서버로는 흉내만 했음)
진짜 서버에 쓰지 말고 콘솔 「규칙 플레이그라운드」에서 「시뮬레이션」만. 인증 = 「맞춤」 `{"uid":"k_aaaaaa111111","dk":"devA"}` (선생님 줄은 `t_0`).
| # | 종류 | 위치 | 데이터 | 기대 |
|---|---|---|---|---|
| 1 | 업데이트 | `/kchat` | `{"a/20261217/mxx_aaaaaa": {"u":"k_aaaaaa111111","n":"토토","m":"안녕","at":<지금>}, "last/k_aaaaaa111111": {".sv":"timestamp"}}` | 허락 (kdev 칸을 먼저 「데이터」에 넣어야 함) |
| 2 | 설정 | `/kchat/last/k_aaaaaa111111` | `{".sv":"timestamp"}` (데이터에 last = 1초 전) | 거부 (3초) |
| 3 | 업데이트 | `/kchat` | `d/k_aaaaaa111111~k_bbbbbb222222/<id>` + last (dk 두 칸 true) | 허락 — **`$pair.replace(auth.uid,'').replace('~','')`** 가 진짜로 짝 uid 를 내는지 |
| 4 | 3 과 같고 dk 한 칸만 | | | 거부 |
| 5 | 설정 | `/kchat/m/k_bbbbbb222222/<id>` | m 에 「내 번호 010 1234 5678」 | 거부 — **한글이 든 긴 정규식(313자)** 이 콘솔에서 저장·동작하는지 |
| 6 | 설정 | `/kchat/a/20261217/<id>` (인증 `t_0`, last 없음, mute 있음) | 선생님 글 | 허락 — **`auth.uid.beginsWith('t_')`** |
| 7 | 읽기 | `/kchat/tch` (아이) | | 허락 · 쓰기는 거부 |
| 8 | 삭제 | `/kchat/last/k_aaaaaa111111` | | 거부 |
- 콘솔에 규칙을 붙여 넣고 「게시」를 누르기 **전** 위 8줄만 시뮬레이션. 게시는 v754 올리는 순서(P7 7-4)대로 사용자가.
