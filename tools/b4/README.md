# 🍀 초3-4 단어 2 (elem2) — 우리가 만든 책 (v759)
교재가 없어서 처음부터 우리가 만든 책: 20과 × 30단어 = 600 (유치원 · 초1-2 두 권 · 단어 1 과 안 겹침 · 초3-4 라 그림 없음)
- words.json — 과 이름 · [영어, 뜻, 이모지, 새 낱말]
- s1~s4.txt — 새로 쓴 예문 2 · 대화 1 (빈 칸이면 picked.json 것을 씀) / picked.json — 앱에 있던 예문·대화 중 짧고(9낱말까지) 뜻이 맞는 것
- newdex.txt — 앱에 처음 온 낱말 84 (도감) / t2.txt — 그 낱말 두 번째 대화 / story.txt — 짧은 글 20
- 고친 뒤: `node tools/b4/check.js ko` (단어 한 번만 · 길이 · 모르는 낱말 · 해석에 뜻) → `node tools/b4/build.js` (data/b4.json · talk · dex2 · rdst · js/words.js 의 AUTO-B4 칸) → `python3 tools/rdst_check.py` → `python3 tools/swhash.py`
- 새 낱말에는 `b4:1` 표시 — G5-6 예전 묶음(★2 단어를 25개씩 나눈 Stage)에 끼면 번호가 밀려 아이들 별이 어긋나므로 거기서 뺌
- 소리: Kokoro(Apache-2.0) af_heart 빠르기 0.94 · 이번에 115개 (taekwondo 는 발음 기호로 직접)
- 시험: tools/tests/b4_759.py (HY_ALL=1 이면 80 Stage 전부)
