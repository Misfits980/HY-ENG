# P1-B 결과 (1-1 아이 기기: /hy/now 쓰기 · 선생님 말 받기 — 새 파일 now.js)

걸린 때: 앞 시도가 00:38~01:35 에 거의 다 만들어 두고(커밋 전) 컨테이너가 다시 켜지며 끊김. 05:43 에 이어서 시작 → 남은 고침을 읽어 보니 계획대로 가고 있어 그대로 살림(버린 것 없음) → 빈틈 하나 고치고 시험을 다시 돌리고 커밋.
**진짜 서버(Firebase · 시트 · Apps Script)에는 아무것도 안 씀.** 시험은 기기 안 흉내(HY_FB_LOCAL) · 가짜 Firebase(fakefb) · 죽은 프록시로만.

## 한 것
1. **`now.js` (새 · 21.8KB · gzip 9.6KB · 설명 글이 절반)** — 게임(index.html)과 My Town(proto/house.html)이 같이 씀(chat.js 처럼 `<script>` 한 줄).
   - `HYNOW.mode()` = 「지금 무엇을 하나」 하나(home · d30 · run · town · class). **chat.js `stNow()` 가 HYNOW 가 있으면 이것을 씀**(친구 상태 /kchat/on 과 선생님 /hy/now 판단이 하나 · 길은 둘 그대로).
   - 누가 씀: 이름이 정해진 아이 기기. 아이 id = 게임 `Kid.me().id`(HyDay · /hy/day 와 같은 id) · My Town `mtId()`.
     안 씀: 선생님 기기(`Kid.teacher()` · `HY_DEVK().teacher`) · 이름을 안 고른 공용 패드 · 학원 패드 로그인 전 · 이름도 명단 연결도 없는 기기(「플레이어」) · 쉬는 탭(`HY_TAB.off`) · 인터넷 없음 · 자동 시험(`navigator.webdriver` — `HYNOW.force=1` 일 때만 씀).
   - 쓰기: 15초 + 0~5초 흔들기 · 화면이 보일 때만 · 처음은 PUT 으로 다 · 그 뒤는 바뀐 칸만 PATCH · `?print=silent`. 하는 곳(w·m · 공부 화면 종류 · My Town 곳)이 바뀌거나 🆘 가 생기고 풀릴 때는 바로(3초 간격). 화면 숨김 · pagehide = DELETE(keepalive). 실패하면 조용히 넘기고 다음엔 PUT 다시.
   - 서버 길: 게임 = `FB.ready()` 가 "fb" 일 때 `FB.base()` + `FBAuth.q()`(토큰 있으면) 로 fetch 를 바로 씀(FB.send 는 안 고침 · 겹침 줄이려고). 기기 안 흉내(HY_FB_LOCAL)면 FB.set/update/get. My Town = `NET.ready()` 가 "fb" 일 때 같은 주소로 바로.
   - 🆘: 같은 문제 2번 틀림(처음 틀림 → 「한 번 더」 → 또 틀림 = 정답 보기 직전) = `x.k=2` · 한 문제 60초 넘게 = `x.k=1`(1초마다 보는 watch). 맞히거나 다른 단어 문제로 가면 풀림(같은 단어 「바로 다시(retry)」는 그대로) · 3분 지나면 저절로 풀림.
   - 선생님 말: 화면이 보일 때 20초마다 `GET /hy/msg/<id>` → 받은 줄은 DELETE · 20분 넘은 말 · 모르는 말은 안 띄우고 지움 · 같은 mid 는 한 번(이 기기 2일 기억 `hyeng_now_seen`). `g=5` 면 💎+5(게임 `Wallet.addGems(5,'🧑‍🏫 선생님 칭찬')` · My Town = 마을 지갑 `hyeng_wallet_v1` 에 더하고 storage 이벤트) — **한 아이 하루 3번까지(이 기기 `hyeng_now_gem`)** · 4번째는 띠만(💎 알약 없음).
   - 띠(시안 P1-1e 3차): 한 줄 · 높이 휴대폰 26px / 700px 넘으면 32px · 글 13.5 / 16px · 테 2px · 남은 시간 줄은 띠 안 아래 2px · 3초 · 짧은 딩 하나 · 누르는 단추 없음.
     자리 = Daily 30 문제 화면: 진행 막대(`.stProg`) 밑 · 싸움 그림(`#stBt`) 위 끝을 8px 만 덮음 / My Town: 보석·코인 줄(`#ihRes`) 바로 밑 가운데 / 그 밖(달리기 등): 화면 위 56px 가운데.
2. **index.html** — `<script src="now.js?h=…">` 한 줄(chat.js 밑) + StudyUI 세 줄: `show`(새 문제 → `HYNOW.qOn`) · `try2`(처음 틀림 → `HYNOW.ans(this,false,1)`) · `result`(→ `HYNOW.ans(this,ok)`). 문법·생활 화면 · 달리기 시작/끝 · 레이드/배틀 들어감/나감 · Daily 30 닫기는 화면 상태(`#scStudy` · `#stGram` · `#stLife` · `G.running` · `#scRaid` · `Battle.role`)를 1초마다 보는 watch 로 잡음(함수마다 걸지 않음 · 겹침 줄이려고).
3. **proto/house.html** — `<script src="../now.js">` 한 줄만(chat.js 밑). 곳 이름 · 내 자리 · 가까운 친구 · 띠 자리는 now.js 가 읽음(`#ihMe small`(isle-hud where) · `hero` · `ISLE.OX/OZ` · `VLN.tree` · `place` · `#ihRes`). go() 로 곳이 바뀌면 watch 가 `place.key` 바뀜을 보고 바로 씀.
4. **chat.js `stNow()`** — 맨 앞에 `if(window.HYNOW) return HYNOW.mode();` 한 줄(아래 예전 판단은 now.js 가 없을 때). P4 도 chat.js 를 고치므로 합칠 때 이 줄만 보면 됨.
5. **sw.js CORE** 에 `./now.js` · `tools/swhash.py` 다시 돌림(HASH · HQ 에 now.js · index.html ?h= 지문). swhash.py 자체는 CORE 를 읽어서 고칠 것 없음. **GAME_VER · VERSION 은 안 바꿈.**
6. **규칙 초안** `tools/plan753/helpers/P7/rules_p1b_now.json` — /hy/now/$k(누구나 쓰기 · 칸 이름 목록 · 길이 · w·m 목록 · h 0/1 10개 · x 4칸 · p 정수 2 · f 이름 3 · at ≤ now+2분 · $other 거부) · /hy/msg/$k/$m(e 4가지 · g 0|5 · at 숫자 · $other 거부). **server/firebase-rules.json 에는 아직 안 넣음** — 넣으면 rules753(gs_rules753.js)이 「server 에 /hy/now 가 있음 = 7-1b 끝남」으로 보고 v753 새 칸 전부를 server 파일로 따져 실패함(7-1a 메모). P7 7-1b 가 이 초안을 옮김.
7. 시험: `now753.py`(새) · `now753_rules.js`(새 · now753 ⑪ 이 부름) · `now753_town.py`(새 · 진짜 3D) · `pad749.py` 두 줄 더함 · run_all FAST 에 `now753` · `now753_town`.

### 이번에 고친 빈틈 (앞 시도 코드)
- 켤 때(3초 뒤) 쓸 아이가 없으면(이름 안 고름 · 학원 패드 로그인 전) `write()` 가 다음 차례를 안 잡고 끝나서, **나중에 로그인·이름 고르기를 해도 화면을 껐다 켜기 전까지 안 썼음.** → 쓸 아이가 없어도 15초+흔들기마다 다시 봄(가벼운 `can()`·`who()` 만). now753 ⑫ 로 확인.

## 시험 (이번에 다시 돎 · 같은 컴퓨터에서 다른 담당 시험이 같이 돔)
| 시험 | 결과 | 비고 |
|---|---|---|
| now753 (새) | ALL OK (89줄) | ①~⑫ · 390/820/1366 · 규칙 초안 판정 포함 |
| now753_town (새 · 진짜 3D) | ALL OK (22줄) | 390/820 · 3d.lock 으로 혼자 · 띠 사진이 늦게 찍혀도 보이게 사진 찍을 때만 띠 3초로 고침 → 다시 돎(아래) |
| chat751 | ALL OK (24) | 친구 상태 그대로 |
| pad749 | ALL OK (36) | 로그인 전 = 안 씀 · 로그인 뒤 아이 id r1 |
| load752 | 모두 통과 (34 · BAD 0) | 앞 시도(01:22) 때는 고치기 전 가지(base)도 같은 ②d·②e BAD 3 → 부하 흔들림이었음 · 이번엔 통과 |
| swver753 · split753 · rules753 | ALL OK (26 · 140 · 320) | `HY_WORKERS=1 run_all.py chat751 pad749 load752 swver753 split753 rules753` 7분 · `swhash.py --check` OK |

## 시안과 나란히 보기 (시안 `mock/final3/P1-1e.png` 3차)
- Daily 30 문제 390 · 820 · 1366: 띠가 진행 막대 바로 밑 · 싸움 그림 위 끝을 8px 덮음 · 영웅 머리·적 체력 막대 안 가림 · 「🧑‍🏫 💡 천천히 다시 읽어 봐」 · 💎 알약 「💎+5」 — 시안 3차 ①② 와 자리·크기·색이 같음(390 26px · 820/1366 32px).
- My Town 390: 보석·코인 줄 바로 밑 가운데 작은 한 줄 — 시안 3차와 같음. 820 도 같은 자리(32px). Mia 말풍선(게임이 원래 띄우는 것)과 겹칠 때 띠가 위(z-index)에 옴.
  - 820 에서는 보석·코인 줄이 오른쪽이라 띠(가운데)가 화면 위 가운데의 「🎣 낚시 대회 · 뒤 시작」 알약 아래 끝을 5px 쯤 덮음(3초 · 띠가 위). P3 가 My Town 머리 줄을 고친 뒤 다시 볼 것(자리 계산은 now.js `top()` 한 곳).
- 사진: `tools/tests/out/now753/band_<390|820|1366>.png` · `band_gem_390.png` · `band_run_390.png` · `town_band_<390|820>.png` · `town_band_gem_390.png` (시험이 다시 만듦).

## 숫자
- 한 줄 JSON(UTF-8): 쉬는 중 69B · 공부 138B · 🆘 187~192B · 달리기 90B · 🆘 + 긴 이름 6자 + 반 id 20자 222B(≤260) · 칸마다 끝까지 채운 줄 451B(드묾).
- 처음 PUT 뒤 PATCH 한 번 평균 20B(한 줄 137B 의 15%) — 보통 `li` · `at` 만 바뀜.
- 쓰기 수: 60초에 3~4번(시험은 시간 1/5 로 12초 3번).
- My Town 무게(옛 아이패드 흉내 CPU 4배 · 가까운 친구 10명): 15초마다 한 줄 계산 0.105ms · 1초마다 보기 0.028ms = 1초에 0.035ms(이번 06:07 · 06:13 다시 = 0.090 · 0.002 · 0.008 · 앞 시도 01:35 = 0.093 · 0.025 · 0.031 — 값이 작아 흔들림이 큼). 한 프레임 JS 가 20~30ms 인 것에 견주면 0.1% 아래. mtperf 는 자동 시험(webdriver)이라 now.js 가 꺼져 있어 전후 차이를 못 봄 → now753_town ⑦ 에서 직접 잼.
- 다운로드(계산 · 진짜 아님): 아이 쓰기 응답은 print=silent 라 머리글만. 선생님 화면은 PATCH 한 번 ≈ 데이터 20B + SSE 틀 ≈ 100B → 30명 × 시간당 206번 ≈ 0.6MB/시간/선생님 기기(통째 PUT 이면 약 2배 · 처음 들어올 때 한 번). 선생님 말 GET(없으면 `null`) 20초마다 = 30명 × 1.5시간 ≈ 2.4MB(P1.json 계산 그대로).

## 다음 담당이 알 것
- **한 줄 모양(/hy/now/<id>) — P1.json 그대로이고 하나만 더함:** `x.s` = 막힌 그 문제를 시작한 때(ms · 선생님 화면 「1분 20초째」 = 지금 − x.s). 나머지 `{n, t, w:'s|r|m|c|h', m, d, q, tot, ok, ng, h, x:{w,a,k}, li, p:[x,z], f:[…≤3], sc, at}` 그대로.
  - `w:'c'` 의 d = '⚔️ 레이드' · '🏫 교실 배틀' · '🎲 파티 보드'. 교실 배틀 아이는 달리기 화면이어도 w 'c'.
  - `w:'s'` 인데 q·tot 이 없으면 = Daily 30 지도 · 끝 화면(문제 안 푸는 중 · d 는 책 이름만). P1.json 은 「finish → w:'h'」였지만 친구 상태(chat.js)가 지도도 d30 으로 보므로 판단 하나로 맞춤. 닫으면(close) w 'h'.
  - 문법(m 'gram')은 d = '📒 <문법 제목>' · 퀴즈 중이면 q/tot 만(ok·ng·h 없음). 생활 영어(m 'life')는 m 만.
  - `t` 는 반 id(명단 `/hy/roster/t` 키) · 명단에 반이 없으면 칸 없음. `n` 은 선생님 이름 꼴이면 「친구」.
  - `at`·`li` 는 **아이 기기 시계**. 기기 시계가 틀린 아이가 있을 수 있으니 P1-C 는 「60초 넘게 소식 없음」을 **선생님 기기가 받은 때**로 세는 편이 안전함(at 은 보여 주기용). 아이 시계가 2분 넘게 빠르면 규칙(at ≤ now+2분)에 걸려 조용히 못 씀.
- **선생님 말 보내기:** `HYNOW.tell(id, e, g)` → `FB.set('/hy/msg/<id>/<FB.id()>', {e, g:0|5, at})` (e = clap · tip · come · bye). 관리 화면(P1-C)은 이것을 부르면 됨(js/admin.js 에서 `window.HYNOW` 있음 — 선생님 기기에도 now.js 가 실림 · 쓰기만 안 함). 말 글은 `HYNOW.E[e] = [그림, 글]`.
- **시험 도우미:** `HYNOW.force=1` · `Object.assign(HYNOW.C, {TICK, JIT, GAP, POLL, STUCK, XTTL, BAND, MTTL, GEMS})` 로 시간 줄이기 · `HYNOW.row()`(쓰지 않고 지금 줄) · `HYNOW.write()` · `HYNOW.poll()` · `HYNOW.S.n/S.b`(쓴 번수·글자) · `HYNOW.who()`.
- **P7 과 어긋나는 곳(7-1b 때 꼭 볼 것):** `rules753_draft.json` 의 /hy/now · /hy/msg 는 계획 초기 모양이라 P1-B 와 다름 — /hy/now 를 로그인한 아이만(auth.uid === $k) · w 목록 `home|s|m|r|c|g|p|x`('h' 없음) · `f` 가 글자 · `x` 에 `s` 없음 · /hy/msg e 가 `clap|tip|hand|moon` · 아이는 지우기만(선생님은 Code.gs 로). **P1-B 는 PLAN ⑮ 기본값(누구나 쓰기 + 칸 검사)과 P1.json 모양을 따름 → 7-1b 는 `rules_p1b_now.json` 을 옮겨야 함**(gs_rules753.js 154~161줄의 now 표도 같이: f 배열 · x.s · w 'h' · 로그인 없이 허락).
- 보안(P7-3 표): /hy 는 누구나 읽기라 /hy/now 의 막힌 단어 · 고른 답 · 섬 자리 · 친구 이름이 공개 자료가 됨. /hy/msg 도 누구나 쓰기라 남이 💎+5 말을 보낼 수 있음(아이 기기에서 하루 3번 = 💎15 까지로 막힘).
- 아이 화면: 띠는 선생님이 보낼 때만 3초 · 매일 뜨는 창 아님 · 자유 글 없음(말 4가지) · 「생일」 글자 없음.
- 옛 사파리: `:has` · `color-mix` · `structuredClone` · 뒤보기 정규식 · `Array.at` · `Object.hasOwn` · `requestIdleCallback` · `AbortSignal.timeout` 안 씀. `AbortController` 는 try 로 감쌈. 띠 애니메이션은 -webkit- 도 씀.
- 다음 단계 P1-B2(문법 처음 열 때 틀 · 수업 게임 들어가기)는 이 단계와 겹치는 함수가 없음.
