# P1-E 결과 (선생님 관리 ⚔️ 수업 — ⭐ 저장한 범위 칩 · ● 진행 중 띠 · 🔁 최근 수업 다시)

**진짜 서버(Firebase · 시트 · Apps Script)에는 아무것도 안 씀 · 배포 안 함.** 시험은 기기 안 흉내(HY_FB_LOCAL) · 죽은 프록시(harness) · 가짜 명단/시트(adm735)로만. 아이 이름은 지어낸 별명만.
GAME_VER · sw.js VERSION 안 바꿈. js/admin.js · css/admin.css 지문이 바뀌어 `python3 tools/swhash.py` 다시 돌림(index.html MODH 1줄 · sw.js HASH 1줄 · `--check` OK). server/Code.gs 안 고침.
시안: 2차 `mock/final/P1-3.png`(3차 없음 · P1_r3 「P1-E 는 2차 그대로」).

## 한 것 (js/admin.js · 내 함수만)
### 1. ⭐ 저장한 범위 칩
- `nowPane()` 📚 오늘 단어 줄(a3Sc) 바로 아래에 `<div class="full a3RgW" id="a3Rg">` 한 줄.
- 새 함수: `rngs()`(at → id 순 · 8개) · `rngNow()` · `rngHtml()` · `paintRng()` · `rngBind(W)`(꾹 550ms = 빼기 · 10px 넘게 움직이면 취소 · 꾹 뒤 클릭은 삼킴) · `RNG_MAX=8`.
- 자리: **`/hy/roster/rng/<FB.id()>` = `{nm, set, f, t, at}`** (한 줄 약 75바이트 · 8개까지). nm = `Study.tag(set)+" "+단원`(24자까지).
- 칩 누르면(`rngGo`) adNowSet → (책이 다르면 change) → adNowFrom/To 채우고 To 에 change 한 번 → nowRng 의 sync 가 반 범위 저장 · 📚 줄 · 배틀 칸까지 바꿈. 지금 범위와 같은 칩은 노랑(.on).
- 「＋ 지금 범위 저장」(`rngSave`): 같은 범위면 「이미 저장한 범위예요」 · 8개면 「＋」 대신 「8개 다 찼어요 · 칩을 꾹 = 빼기」.
- 꾹(`rngDel`) → FB.set null + ↩️ 되돌리기(undo kind **"rng"** · 저장한 때 at 그대로 돌려놓음).
- 명단(HyBoss.R)이 바뀌면 paintFav → paintRng 로 다른 기기/탭에도 바로.

### 2. ● 진행 중 띠
- `rmHtml()`: 방마다 띠 `.rmBd > button.rmBar[data-ad=rmOpen]` + 오른쪽 단추 하나(기다림 ▶ 시작 · 3·2·1/진행/멈춤 ■ 끝내기 · 끝 🔁 한 판 더). 끝내기는 **예전처럼 두 번**(rmArm 그대로).
  띠 글: 「● 진행 중 · 4:14 남음 · 🏫 교실 배틀 · 방 4321 · 들어온 아이 3 / 🐬 3반 5 ▾」(휴대폰 ≤640 은 세 줄 grid).
- 접힘이 기본 · 누르면(`rmOpen`) 아래에 예전 카드(아이 · 점수 · 😴 안 들어온 아이). 아이 칩은 3개 + 「＋ N명」(`rmAll`) → 모두.
- 새 `rmSt(x)`(방 하나 지금 상태 · 띠/카드/칩이 같이 씀). 사라진 방 카드 · 📺 tvBack 은 그대로.

### 3. 🟢 맨 위 띠 칩 (P1-C 와 이어짐)
- P1-C 의 `HyNowT.cls` 자리에 `rmChip` 을 끼움: `rmHook()`(IIFE 로드 때 + rmHtml 첫 줄). P1-C 가 없으면(이 가지) 아무것도 안 함.
- 칩 = `<span class="cl rmCl">⚔️<span class="lg">&nbsp;수업 중 ·</span>&nbsp;4:14 남음</span>` (휴대폰은 .lg 숨김 → 「⚔️ 4:14 남음」) · 방이 없으면 빈 글.
- 다른 탭에서도 남은 시간이 흐르게: `rmBand()`(HyNowT.cls===rmChip)이면 **draw() 가 rmSync(false) 를 안 부름**(📡 줄 한 곳 고침) · rmSync 1초 타이머가 `HyNowT.band()` 도 부름 · `rmWatch()` 가 방 목록이 바뀌면 다시 들음.

### 4. 🔁 최근 수업 다시
- `favHtml()` 새로 씀 · `#adFav` 를 놀이 그림(.a3G) 바로 밑으로 옮김. 「🔁 최근 수업 다시 · 누르면 그 설정 그대로 바로 방」 + 카드(이름 · 「⭐ 즐겨찾기 / 어제 · 3일 전 · 지난주」 · ▶).
  휴대폰 한 줄에 하나 · 넓으면 3칸. 즐겨찾기 ⭐ 는 왼쪽 위 작은 동그라미(오른쪽에 두면 390 에서 7px 넘쳤음).
- 새 `agoR(at)`(방금/분/시간/어제/일/지난주/주 · 이 기기 달력 날). 누르면 예전 favGo 그대로(startCfg → 바로 방). favGo/favStar/favDel/favEdit 이름 · .adFavC.fav 그대로.

### 5. css/admin.css
- `@media (max-width:560px){.adRmT…}` 바로 뒤에 묶음 하나(63줄): `.rmW · .rmBd · .rmBar(b_w/b_e · 점 깜빡 · 휴대폰 3줄) · .a3Rg* · .a3Re · .a3Play · .adKid.rmMore`. `:has()` · `color-mix()` · `dvh` 안 씀 · 움직임 줄이기면 점 안 깜빡.
- **예전 버그 하나 같이 고침**: `.a3T{isolation:isolate}` — 놀이 그림의 ⚙/▶(z-index 3)가 스크롤하면 맨 위 sticky .adTop 위로 올라와 보였음.

## 시험
- **adm753.py part_E(새 · PARTS 에 한 줄)** — **ALL OK**(part_E 40칸 · part_D 42칸 함께 82칸 · 페이지 오류 0) · 390/820/1366.
  ① 범위 저장 → rng 한 줄(75B) · 노란 칩 · 같은 범위 또 = 안 늘어남 · 6단원 칩 → adNowSet/From/To · 📚 줄 · 배틀 칸
  ② 다른 탭에 칩 2개 · 그 탭에서 저장 → 이 탭에 바로 · 꾹 = 빼기(시작 안 함) → ↩️ → 다시 3개(at 그대로) · 8개면 안내
  ③ 띠 접힘 글 · 휴대폰 세 줄 + ■ · 누르면 카드(아이 3 · 😴 2명) · 7명 → 3 + 「＋ 4명」 → 7 · ■ 한 번 = 안 끝남(빨강 「한 번 더」) · 두 번 = cmd end
  ④ 🟢 칩 「⚔️ 수업 중 · 4:14 남음」 · 🏠 오늘 탭에서도 3:20 으로 흐름 · band 다시 그림 · 방 없으면 빈 글
  ⑤ 🔁 누르면 Battle.host 에 같은 설정(set g56 · 5~5 · dur 300 · cls t1 · score) ⑥ 넘침 0(접힘 · 펼침 · 7명 · 칩 · 최근)
- **admin395.py**(고침: 띠를 먼저 눌러 펼친 뒤 카드 확인 · 띠에 「4321」「들어온 아이 1 / 🦁 사자반 4」 · 아이 이름은 띠에 없음) — ALL OK.
- cls738 BAD 0 · lob738 BAD 0(고칠 것 없음).
- 기본 검사: `node --check js/admin.js` · `swhash --check` · `modcheck`(문제 0) OK · 바뀐 줄에 Safari 15 금지 문법 없음.
- **P1-C(big753-p1b 3707b243)와 시험 합치기**(버린 작업 폴더 · 지움): js/admin.js · css/admin.css 는 **겹침 없이** 합쳐짐. 겹친 곳은 index.html/sw.js 지문 · run_all.py FAST 줄 · adm753.py(둘 다 새로 만듦) 뿐.
  합친 상태에서 part_E ALL OK(진짜 HyNowT 띠에 「⚔️ 수업 중 · 4:14 남음」 · 휴대폰 「⚔️ 3:20 남음」).
- 화면: 시안 P1-3 과 390 · 820 · 1366(접힘 · 펼침 · 스크롤) 견줘 봄 — 띠 · ⭐ 칩 · 🔁 3장 자리 · 모양 맞음.

## 숫자
- js/admin.js +80/−16 · css/admin.css +63 · adm753.py +143(part_E) · admin395.py +4 · index.html/sw.js 지문 1줄씩.
- 새 Firebase 자리 1개: `/hy/roster/rng`(8줄 × 약 75B ≈ 0.6KB · 명단을 읽는 모든 기기가 같이 받음).
- 다른 탭에서 방이 열려 있으면 `/battle|/raids/<방>` 듣기를 계속함(관리 창이 열려 있을 때만 · 방 없으면 안 들음).

## 다음 담당이 알 것
- **P7(규칙)**: `/hy/roster` 는 지금 `.write: true` 라 rng 도 써짐. roster 아이 목록(fbcalls.json · open_write_table: k·t·now·fav·pz·pzoff·clog·hwl·bd·live)에 **`rng` 를 더해 주세요**.
- **합칠 때(P1-C 와)**: adm753.py 는 `PARTS.append(part_E)   # P1-E` 한 줄 + part_E 묶음(e_open · E_* 상수)을 그대로 두면 됨. index.html/sw.js 는 `python3 tools/swhash.py` 다시. run_all FAST 의 adm753 은 한 줄만.
  part_E 의 e_open 은 HyNowT 가 없을 때만 가짜 `{band(){}}` 를 둠 → P1-C 를 합치면 진짜 HyNowT 로 시험.
- **P1-C 담당**: `HyNowT.cls` 를 rmChip 이 덮어씀(rmHook). 칩에는 data-ad 가 없어서 누르면 P1-C 의 「지금 접속」 펼침이 그대로. 칩 안 띄어쓰기는 `&nbsp;`(inline-flex 라 보통 띄어쓰기는 사라짐). 휴대폰에서 `.lg` 가 숨는 규칙을 씀.
- `draw()` 📡 줄: `else if(!rmBand()) rmSync(false)` 로 바뀜 — 다른 탭으로 가도 띠 칩이 있으면 방 소식을 계속 들음. 이 줄을 고치는 사람은 주의.
- 새 act 이름: `rmOpen · rmAll · rngSave · rngGo · rngDel` · undo kind `"rng"`.
- 📺 BoardTV(TvRoom)는 LiveRoom 이 아니라 띠/칩에 안 나옴(예전 tvBack 카드 그대로).
- 띠의 「반 n」 은 방 cls 의 명단 아이 수(cls 가 all 이면 모든 아이). 들어온 아이는 /battle|/raids p 수.
