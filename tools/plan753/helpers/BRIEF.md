# big753 계획 단계 — 하위 담당 공통 안내

- 지시서 원문: `/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/SPEC.md` (꼭 처음부터 끝까지 읽기 · 네 단계 절과 「꼭 지킬 것」·「정할 것」)
- 저장소: `/home/user/HY-ENG` · 가지 `big753` (= origin/main v752 e49a2034). **지금은 계획 단계라 저장소 파일을 하나도 고치지 않는다.** 만들 파일은 맡은 출력 폴더(아래) 안에만.
- 작업 폴더: `/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/` — 계획 메모는 `plan/<단계>/`, 시안은 `mock/<묶음>/`, 지금 화면 캡처는 `cur/<묶음>/`.

## 꼭 지킬 것 (지시서 3절 요약 · 어기게 되면 그 일을 멈추고 결과에 적기)
- 진짜 서버(Firebase /hy · /kacct · /kdev · /kchat · 구글 시트 · Apps Script)에 요청하지 않는다. 게임을 켤 때는 `tools/tests/harness.py`(route·boot)나 `fake_acct_srv.js` 만 쓴다.
- Playwright 브라우저는 **반드시** `p.chromium.launch(proxy={"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"})` 로 띄운다(가짜 서버가 안 받은 요청은 밖으로 못 나감). 컨텍스트는 `service_workers="block"` 도 준다(시험이 서비스 워커를 보려는 게 아니면).
- 실제 사이트(misfits980.github.io)를 열지 않는다. 없는 주소도 열지 않는다.
- 비밀 값(FB_SECRET · ADMIN_KEY · 키)은 찾아도 쓰지 말고 「있다」고만.
- 아이 실명을 쓰지 않는다. 코드 주석·PAD_OWN0 등에 진짜 아이 이름이 있다 — 시안·메모에는 지어낸 별명만: 토토·별사탕·콩콩·몽글·뭉치·젤리·쿠키·마루·포포·방울.
- 아이 화면에 「생일」 글자 · 운·뽑기 · 보석을 많이 주는 새 보상 · 매일 뜨는 공지 창 · 음성 인식 · 오락실 게임 속 영어 — 넣지 않는다.
- 사파리 15(옛 아이패드)에서 안 되는 것(:has() · color-mix() · structuredClone · (?<=) · Array.at)은 쓰지 않는다.
- git: 커밋·push·stash 하지 않는다(책임자가 함).
- 이 컴퓨터는 CPU 4개 · 담당이 둘씩 같이 돈다. 무거운 브라우저 측정은 한 번에 하나, 짧게.
- 이 컴퓨터의 바깥 연결은 허용 목록뿐이다(깃허브 페이지 등). jsDelivr·Firebase·script.google.com 은 열려 있지 않다 → 실제 CDN 은 못 보고, 시험은 로컬 가짜 미러로만.

## 도구
- `tools/tests/harness.py`: `ORIGIN=https://misfits980.github.io/HY-ENG/` 를 저장소 파일로 돌려주는 route · `boot(pg)` · `SOLVE` · `real_errs` · 3D 는 기본 `fake_three.js`(그림 없음) — 진짜 3D 는 `HY_REAL3D=1`.
- `fake_acct_srv.js <port>`: 진짜 Code.gs + 가짜 시트 + 가짜 Firebase. `acct723.py`·`acct727.py` 도우미.
- 측정: `perf738.py`(CPU 4배 느리게) · `mtperf.py`(옛 아이패드 My Town) · `tour738.py`(화면 투어) · `slowsrv.py`(느린 와이파이·진짜 서비스 워커) · `load752.py`.
- FAST 목록: `tools/tests/run_all.py` 의 FAST(333개).
- 그림: `assets/`(chars · ui · town · mg …). 시안 글꼴 "Pretendard","Noto Sans CJK KR".

## 결과 글쓰기
- 한국어 · 쉬운 말(선생님이 읽음). 코드 이름은 괄호 안에만. 파일:줄 · 함수 이름은 정확히.
- 추측은 「(코드로 봄)」·「(짐작)」으로 표시. 숫자는 잰 것만.
