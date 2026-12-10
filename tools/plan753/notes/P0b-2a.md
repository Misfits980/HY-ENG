# P0b-2a 메모 — 확실히 안 쓰는 것 지우기 (index.html · sw.js 몫)

가지 `big753-p0a` · 시작 2026-12-10 08:31 UTC · 약 1시간 (계획 1.2시간) · proto/house.html · mg-sport.js 는 다른 줄(P0b-2b) 몫이라 안 건드림

## 한 것 (쉬운 말)
1. **저택 탈출 이름**: 레이드 화면 이름표 `NM` 에서 `esc` 줄과 설명 주석의 「esc 저택 탈출」을 뺐습니다. 서버 시트 칸(Code.gs)은 옛 기록이라 그대로 둠.
2. **sw.js 그림 11개**: OPTIONAL 목록에서 빼고 그림 파일도 `git rm` (정할 것 기본 = 파일도 뺌). 273,720B. 지우기 전에 다시 grep: 이름은 sw.js 에만 있었음. `python3 tools/swhash.py` 도 다시 돌려 `--check` 통과(index.html 이 CORE 라서 index.html 을 고칠 때마다 한 번 더 돌려야 함).
3. **안 부르는 함수·메서드(index.html)**: `CH2_END` `limb` `refreshQualTiles` `syncCharRow` · 메서드 `toDex` `dexHtml` `pageDone` `lineDone` `rowDone` `colDone` `bossHtml` `_spikes` · Study 내보내기 줄의 `_gx` `_strict` `_cz`(쉼표 하나씩 조심해서). `_gxAll` · `_err` 는 그대로. 지우기 전 tools/tests · server 까지 grep → 부르는 곳 0.
4. **CSS 212규칙(18.8KB)**: P0b-1 의 193개 + 위 코드를 지워서 새로 주인 없어진 19개. 도구가 「확실히 안 씀」으로 잡은 것 전부. 비어 버린 `@media` 2개와 빈 줄 덩어리도 정리.
5. **주석**: 지운 코드 설명하던 주석 3개(`타이틀(구)` · `머리 카드 안 칸` · `오늘 할 것 서랍`) 지움. 도구의 `HAND_SURE` 표에서 index.html · sw 몫 항목(limb · colDone · 그림 11개)도 같이 줄임.

## 숫자
| | 전 | 후 | 줄어듦 |
|---|---|---|---|
| index.html | 3,793,898 B · 32,035 줄 | 3,770,576 B · 31,863 줄 | 23,322 B · 172 줄 |
| sw.js | 28,583 B | 28,229 B | 354 B (HASH 새로) |
| 그림 파일 11개 | 273,720 B | 없음 | 273,720 B (앱 받는 크기엔 OPTIONAL 이라 평소엔 안 받던 것) |

도구 결과: index.html 몫 「확실히 안 씀」 함수·메서드·CSS·sw 그림 모두 **0**. 남은 것은 전부 P0b-2b 몫(house.html 함수 6 · 내보내기 7 · mg-sport laneThrow 1).

## 시험
- run_all 기본 검사(스크립트 문법 · 버전) 통과 · load752 모두 통과 · swreload 통과 · sw360 ALL OK
- tour738 (휴대폰 · 패드 세로 · 패드 가로 · TV 73화면): 문제 0. 사진 비교는 첫 화면 · 시작 화면이 계속 움직여서 픽셀이 매번 달라짐(안 지운 쪽끼리도 최대 수만 점 차이). 그래서 눈으로 비교: 관리 보내기 탭(공지 칸이 늦게 뜨는 것은 시간 차이였음 — 지우기 전 원본과 같음) · 이름 쓰는 화면 같음. CSS 는 이름(클래스)이 소스 어디에도 없는 것만 지웠으므로 화면에 나올 수 없음.

## 못 한 것 · 정할 것
- `rankWeekRows` (시험 rank631 만 부름, 약 2KB): 시험도 같이 정리해야 해서 **남김**(정할 것 기본 = 남김).
- 「의심」 CSS 198개 · 「문자열 속 일치」 20개는 그대로.

## 다음 담당에게
- P0b-2b: house.html · mg-sport.js 몫. 지운 뒤 `python3 tools/deadscan753.py --check-zero` 가 0 이 되게, 도구 `HAND_SURE` 의 tickers · setCrown · ySel · yUpd 도 같이 줄인다.
- sw.js 목록이나 index.html 을 또 고치면 `python3 tools/swhash.py` 다시.
