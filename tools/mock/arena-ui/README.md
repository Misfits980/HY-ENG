# 💦 물총 아레나 — 두 손 물총 · 새 화면 UI 시안 (게임 코드 아님)
사용자(12-04): 「총을 손으로 잡고 쏘는 느낌도 안 들고 UI 들이 너무 성의 없어 · 대충 만든 느낌 · 시안에 넣어서 보여 줘」
- `fp_inject.js` — 아레나를 켠 뒤 붙여 넣음: `FPM.buildArms()` 두 손(손잡이 둘레를 감싸는 손가락 띠 · 엄지 · 래시가드 소매 = 내 옷 색) · `FPM.pose(k)` 반동 · `FPM.jet(true)` 총구 물줄기 · `FPM.icons()` 3D 물총 → 그림 · `FPM.views()` 여러 각도
- `hud_inject.js` — `MKHUD(state)`: 구명 튜브 시계 · 물길 8단계 · 순위판 · 물방울 조준점(+맞힘) · 내 젖음 물통 · 방아쇠 단추(쏘는 간격 링) · 그림 점프/슬라이드 · 움직이기 판 · 짧은 안내 · 흠뻑! · 다음 물총 카드 (클래스는 모두 `k-` · house.html 의 `.tl` 같은 이름과 겹치지 않게)
- `scenes.py phone|pad '<pose>' '<pos>' A,B,C` → S_<기기>_<장면>.png · `icons.py` → icons.json · `board.html` → 한 장 보드
- 게임에 넣을 때: VMG(내 화면 총) 안에 손 묶음 · vmSet 마다 다시 · 무기 그림은 처음 한 번 찍어 캐시 · HUD 는 mg-arena.js 의 hud HTML/CSS 를 바꿈
