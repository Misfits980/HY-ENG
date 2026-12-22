# 🍏 초1-2 단어 2 (basic2) — 우리가 만든 책 (v758)
교재가 없어서 처음부터 우리가 만든 책: 15과 × 20단어 = 300 (유치원 · 단어 1 · 초3-4 와 안 겹침)
- words.json — 과 이름 · [영어, 뜻, 이모지, 새 낱말] / s1~s3.txt — 단어마다 예문 2 · 대화 1 / newdex.txt — 앱에 처음 온 낱말 46 (도감) / t2.txt — 그 낱말 두 번째 대화 / story.txt — 짧은 글 15
- 고친 뒤: `node tools/b2/check.js` (단어 한 번만 · 길이 · 모르는 낱말) → `node tools/b2/build.js` (data/b2.json · easy · talk · dex1 · rdst · js/words.js 의 AUTO-B2 칸) → `python3 tools/rdst_check.py` → `python3 tools/swhash.py`
- 그림: pics.js → `python3 tools/b2/export.py [단어 …]` → assets/words/b2_*.webp (300장). 아이콘 재료 = Microsoft Fluent Emoji (MIT License, https://github.com/microsoft/fluentui-emoji) + 있던 단어 그림 + 직접 그린 모양
- 소리: Kokoro(Apache-2.0) 목소리 af_heart, 빠르기 0.94 (-teen 숫자는 뒤에 힘) · 24kHz 32kb/s — 이번에 63개 추가 (audio/list.json)
- 시험: tools/tests/b2_758.py (HY_ALL=1 이면 45 Stage 전부)
