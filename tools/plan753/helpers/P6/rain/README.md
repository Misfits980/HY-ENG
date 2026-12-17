# My Town 새 비 — 시제품 (2026-12-11 · 아직 게임에 안 넣음)

사용자: 「마이타운날씨 비올때 진짜 그냥 줄쫙쫙 그어버리는거같아」
→ 화면 위 CSS 줄무늬(`#rain`) 대신, 3D 세계 안에 빗줄기 · 땅에 튀는 물방울 · 물 위 물결을 그린다. 겨울 섬에서는 눈송이.

**넣기 전에 사용자 허락을 받는다**(아직 답 없음). 허락 = 「새 비 넣고 옛 줄무늬 비는 뺀다」.

## 파일
| 파일 | 무엇 |
|---|---|
| `town-rain.js` | **넣을 파일** (36KB). `proto/town-rain.js` 로 복사. `window.RAIN = {env, tick, …}` |
| `rain753.js` | 시제품 원본(시험용 glue `/*PROTO{*/ … /*}PROTO*/` 포함). `py/mkship.py` 가 이것에서 glue 를 빼 town-rain.js 를 만듦 |
| `rain_now_*.webp` · `rain_new_*.webp` | 지금 비 / 새 비 화면 (390 휴대폰 · 820 패드) |
| `py/` | 찍기·재기 스크립트(cap2 · compose2 · numtab · d1 · gl1check2 · gl1snow). **경로가 옛 세션 스크래치로 박혀 있음** → 쓰려면 `R=` · `L=` 줄을 새 자리로 고칠 것 |

## 넣는 법 (`proto/house.html` · 줄 번호 말고 글자로 찾기)
1. `<script src="isle-day.js"></script>` 바로 뒤에 `<script src="town-rain.js"></script>`
2. `envApply()` 안 `try{ townEnv(out, ti, rn); }catch(e){ console.warn(e); }` 바로 뒤:
   `try{ if(window.RAIN) RAIN.env(rn, place.key, force); }catch(e){}`
3. `loopBody()` 안 `if(anim) dirty=true;` 바로 앞:
   `try{ if(window.RAIN && RAIN.tick(dt, dirty||anim)){ anim=true; idleT=0; } }catch(e){}`
4. 옛 비 빼기: CSS `#rain` · `body.rain #rain` · `@keyframes rainA` · 움직임 줄이기(reduced-motion) 안 `#rain` 줄 · `<div id="rain">`
5. `sw.js` 의 CORE/OPTIONAL 에는 proto/ 파일이 없다(isle-day.js 도 없음, 12-17 확인) → sw.js 목록은 그대로. 끝에 `python3 tools/swhash.py --check` 만 확인.
6. 시험: 비 오는 날 섬 열기(3D · `HY_REAL3D=1`) · 겨울(눈) · 움직임 줄이기 · 「가볍게」 단계 0~3 · mtperf/tour738 전후.

## 잰 숫자 (소프트웨어 그림 · 진짜 아이패드 아님 · 전 → 후)
| | 그리기 수 | 한 장 평균 ms |
|---|---|---|
| 390 「가볍게」 0단계 광장 | 208 → 210 | 220.2 → 197.6 |
| 390 2단계 | 136 → 137 | 53.1 → 49.8 |
| 820 0단계 | 212 → 214 | 392.4 → 425 |
| 820 2단계 | 140 → 141 | **99.6 → 125.2** (가장 무거움) |
- 비 JS 한 장 0.04~0.16ms. 그리기는 1번 더(빗줄기 한 덩어리) + 튀김 1번.

## 남은 걱정
- 진짜 기기(옛 아이패드)에서 못 봄.
- 820 2단계 평균이 늘었음 → `Q.dens[2]` 2.0 → 1.4 로 낮추면 줄어듦(아직 안 해 봄).
- 겨울에도 위 띠(HUD)가 🌧 로 보임(눈인데) → 넣을 때 같이 고칠 것.
