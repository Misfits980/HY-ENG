# P0b-2b 결과 (③ 중 proto/house.html · proto/mg-sport.js 몫)

한 것: 아무도 안 부르는 것을 지웠다. 지우기 전에 저장소 전체(proto · tools/tests · index.html)를 이름으로 찾아 정의 한 줄만 나오는 것만 지움.
- house.html: tickers, yIT, TORSO_PTS, HIP_PTS, twSideUpd, nearestWater 지움.
- HOUSE 내보내기에서 PADX · yPaintK · ySel · yUpd · setEditY · setCrown · setAv 뺌 (안의 함수 PAD · yPaint · ySelect · yUpdGhost · setEdit 는 다른 곳에서 쓰니 남김).
- mg-sport.js: 내보내기의 laneThrow 뺌 (throwLane 함수 자체는 계속 쓰임).

숫자 (바이트): house.html 748405 -> 747042 (-1363, 줄 4933 -> 4925) · mg-sport.js 72469 -> 72417 (-52, 줄 그대로 457).

시험: node 문법 검사(house.html 안 스크립트 전부 · mg-sport.js) 통과. bowl731 · av461 · cook747 BAD 없음.
index.html · sw.js 몫은 건드리지 않음.
