export const meta = {
  name: 'hy-big753-plan',
  description: 'HY ENG big753 — 단계(P0~P7)마다 지금 코드를 읽고 할 일·파일·시험·예상·시안 목록·질문을 정리 (읽기만)',
  phases: [{ title: 'Plan', detail: '단계마다 1~2명 · 저장소는 안 고침' }],
}
const B = '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753'
const PLAN = {
  type: 'object',
  properties: {
    stage: { type: 'string' },
    summary: { type: 'string', description: '5~8줄 · 쉬운 한국어 · 이 단계에서 무엇을 어떻게' },
    now: { type: 'array', items: { type: 'object', properties: { fact: { type: 'string' }, where: { type: 'string' } }, required: ['fact', 'where'] }, description: '지금 코드에서 확인한 사실(파일:줄 · 함수)' },
    steps: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, title: { type: 'string' }, what: { type: 'string' },
      files: { type: 'array', items: { type: 'string' } }, functions: { type: 'array', items: { type: 'string' } },
      tests_new: { type: 'array', items: { type: 'string' } }, tests_extend: { type: 'array', items: { type: 'string' } },
      est_hours: { type: 'number', description: '하위 에이전트 작업 시간(벽시계 · 시험 포함)' },
      est_tokens_k: { type: 'number', description: '예상 토큰(천 단위 · 하위 에이전트 합)' },
      split: { type: 'string', description: '하위 에이전트를 어떻게 나눌지' },
      risks: { type: 'string' },
    }, required: ['id', 'title', 'what', 'files', 'functions', 'tests_new', 'tests_extend', 'est_hours', 'est_tokens_k', 'split', 'risks'] } },
    mockups: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, title: { type: 'string' }, sizes: { type: 'array', items: { type: 'string' } },
      current_how: { type: 'string', description: 'harness 로 지금 화면에 가는 방법(JS·누르기 순서) — 시안 담당이 그대로 따라 함' },
      new_desc: { type: 'string', description: '바뀐 화면에 무엇이 어디에 · 글자·숫자 예시(지어낸 별명)' },
    }, required: ['id', 'title', 'sizes', 'current_how', 'new_desc'] } },
    measurements: { type: 'array', items: { type: 'object', properties: { what: { type: 'string' }, how: { type: 'string' }, result: { type: 'string' } }, required: ['what', 'how', 'result'] } },
    questions: { type: 'array', items: { type: 'object', properties: { q: { type: 'string' }, default: { type: 'string' }, why: { type: 'string' } }, required: ['q', 'default', 'why'] } },
    rule_risks: { type: 'array', items: { type: 'string' }, description: '꼭 지킬 것과 부딪힐 수 있는 곳' },
    notes_for_lead: { type: 'string' },
  },
  required: ['stage', 'summary', 'now', 'steps', 'mockups', 'measurements', 'questions', 'rule_risks', 'notes_for_lead'],
}
const COMMON = `너는 HY ENG(아이용 영어 단어 웹게임) big753 큰 작업의 계획 담당이다. 먼저 ${B}/BRIEF.md 와 ${B}/SPEC.md 를 끝까지 읽어라.
지금은 계획 단계다: 저장소(/home/user/HY-ENG)를 한 글자도 고치지 말고, 메모·측정 스크립트·결과는 ${B}/plan/<네 단계 이름>/ 안에만 만든다.
코드를 직접 열어 확인하고(줄 번호·함수 이름 정확히), 계획은 「시작」 뒤 하위 에이전트가 그대로 따라 할 만큼 구체적으로 쓴다. 예상 시간·토큰은 현실적으로(이 저장소는 index.html 한 파일이 3.8MB · 32,000줄).
시안이 필요한 화면은 mockups 에 적는다: 시안 담당이 harness 로 지금 화면을 찍고 그 위에 새 화면을 얹어 찍을 수 있게 current_how(가는 길)를 정확히. 크기: 휴대폰 390x844 · 패드 820x1180 · 관리 화면은 PC 1366x900 도.
지시서 「정할 것」 가운데 네 단계에 걸린 것은 questions 에 기본값과 함께, 그 밖에 새로 물어야 할 것도 적는다.`

const STAGES = [
  { key: 'P0a', title: 'P0 0-1 미러 · 0-2 index.html 나누기', task: `0-1 과 0-2 를 맡는다.
- sw.js 전체 · tools/swhash.py · tools/tests/slowsrv.py · load752.py · index.html 맨 앞 HY_BOOT(7640줄쯤) 를 읽어라.
- 0-1 미러 설계: 깃허브와 jsDelivr(@태그)를 같이 받거나 2~3초 늦으면 미러로, HASH 가 맞는 쪽만 씀 · HTML 은 우리 주소 응답으로 새로 만듦 · 태그 없거나 404 면 깃허브만. 사파리 15 서비스 워커에서 되는 API 만(Promise.any 는 사파리 14+ · AbortController 등). jsDelivr 의 제약(GitHub 저장소 크기 한도 · 파일 크기 한도 · 태그 캐시 · CORS · content-type)을 확인하라 — WebSearch 도구가 있으면 써서 찾고, 못 찾으면 (짐작) 표시. 이 저장소는 git 으로 올라간 파일이 아주 많다(assets 50MB · tools 60MB · audio 10MB 등) — jsDelivr 한도에 걸릴지 꼭 따져라.
- 0-2 나누기: index.html 을 기계로 재서 덩어리 표를 만들어라(줄 범위 · KB · gzip KB · 무엇 · 켤 때 누가 부르나). WORD_BANK push · COURSE_KO · DEX_ADD · 관리 화면(Admin) · 수업 게임(배틀·레이드·보드) · 시험지(Paper) · 문법/생활영어 자료 · CSS · 그 밖에 큰 것. 첫 화면 1.5MB(gzip 500KB) 아래로 가는 묶음과 「필요할 때 받기」 방법(스크립트 넣기 + 약속 · 실패 때 다시 · 서비스 워커 CORE/OPTIONAL · swhash), 부르는 곳을 어떻게 바꿀지, 위험(전역 변수 순서 · 시험이 그 이름을 바로 씀)을 적어라.
- 지금 perf738 의 「첫 화면까지」 숫자를 한 번 재 두면 좋다(오래 걸리면 생략하고 방법만).`},
  { key: 'P0b', title: 'P0 0-3 안 쓰는 코드 · 0-4 My Town 가볍게', task: `0-3 과 0-4 를 맡는다.
- 0-3: 안 쓰는 코드 후보를 찾아 표로(위치 · 줄 수 · 부르는 곳 0개 근거 · 분류: 확실히 안 씀 / 일부러 꺼 둠 / 시험 전용 / 옛 기록 호환 / 예전 공용 패드). 문자열로 부르는 곳(data-* · Object.assign · tools/tests)까지 grep 하라. 예: 저택 탈출 남은 이름 · 옛 섬 v4 · sw.js 목록에 있는데 안 쓰는 그림·모델(blasterx 등) · 큰 주석. 예전 공용 패드 묶음(KidPick · Kid.shared · padAutoOwner · /hy/pads · TownGate openWho · PAD.ns padPush · 공용 태그)은 위치 목록과 「지울 순서」만. 지우면 몇 KB·몇 줄 줄지 추정.
- 0-4: proto/house.html 과 isle*.js · town-fac.js 등에서 친구(VLN) 그리기 · go() · 가림 검사 · 이름표 · 오락실 mg-*.js 받는 곳을 찾아라. 지시서 0-4 세 가지를 어디를 어떻게 바꿀지(함수·줄) · ?lite=0 스위치 · 옛 기기 판정(GUARD.lv 등) · mtperf.py 로 친구 10명 전후를 재는 법. 가능하면 지금 mtperf 숫자를 한 번 재라(HY_REAL3D=1 이 필요하면 그렇게 · 10분 넘으면 생략).`},
  { key: 'P1', title: 'P1 관리자 모드 리뉴얼', task: `P1(1-1~1-7)을 맡는다.
- index.html 의 관리 화면(Admin · 탭 🏠 오늘 · 👥 아이들 · 아이 한 명 v735 · 📊 기록 v736 · ⚔️ 수업 v738 · 💬 채팅 v748)을 끝까지 읽고 지금 화면 구조를 정리하라. 시험 adm735 · adm728 · admin395 · cls738 · lob738 · tour738 이 무엇을 보는지.
- 1-1 /hy/now/<아이> 설계: 아이 기기 쪽 쓰는 곳(공부·My Town·달리기 어디서 무엇을) · 15~20초 · pagehide 지움 · 크기·횟수로 하루 다운로드 추정(선생님 화면만 듣기) · /kchat/on(chat.js 친구 상태)과 하나로 합칠지 제안 · 막힌 아이 판정(같은 문제 2번 틀림 · 한 문제 1분) · /hy/msg/<아이> 정해진 말 + 💎+5(보석 원칙과 부딪히는지) · /hy/day/<날>/<아이>/tl 이 지금 어떻게 쓰이는지.
- 1-2 기록: 반 4주 흐름 · 출석 표 · 많이 틀린 단어 → 숙제 — 데이터가 어디 있는지(시트 · /hy/day · Code.gs 함수 이름).
- 1-3~1-6 · 1-7 버그(「서버를 vNN 으로」 안내 · 같은 경고 반복 · 폰 표 잘림 · 카테고리바) 위치를 찾아라.
- 시안: 관리 화면을 harness 로 여는 법(예: Admin.open() · 선생님 기기 흉내 · 가짜 명단)을 확인해서 current_how 에. 시안 목록은 1-1(맨 위 한 줄 · 지금 접속 화면 · 한 아이 지금 · My Town 지금) · 1-2 · 1-3 · 1-4 · 1-5 · 1-6(PC 두 칸) 각각 휴대폰 390 · 패드 820 · PC 1366.`},
  { key: 'P2', title: 'P2 이번 버그 · 2~4차 점검', task: `P2(2-1~2-4)를 맡는다.
- tools/audit/AUDIT_2026-11-30.md 와 tools/tests/audit_*.py(76개), run_all.py 의 FAST 목록을 보고 FAST 밖 audit 시험 목록을 정확히 뽑아라(지시서는 61개라 함 — 실제 수를 세라). 다시 돌려 ⓐⓑⓒ 로 가르는 방법·시간(하나 20~110초 · 둘씩)을 적어라. 지금 다 돌리지는 마라(몇 개만 표본으로 돌려 봐도 됨).
- 「먼저 고칠 것」(A1 도전장 ✕ · A2 소리 같은 말(받아쓰기·모음) · A3 이어 하기 기록 · A4 처음 이어서 하기 판 · 연타 · 이어 하기 저장 목록 · 답이 보이는 보기)의 지금 코드 위치를 v752 에서 다시 찾아 고칠 방법을 구체적으로.
- 서버 시각: B12·B13·B20·B21·A14·A18·A20 이 기기 시계를 쓰는 곳을 찾고, Firebase .sv timestamp 한 번 읽어 차이를 기억하는 공통 함수(이미 비슷한 것 — 예: FB 시각 · srvNow · TownGate.srvM — 이 있으면 그것)로 묶는 계획.
- 2-2 D~K 점검을 1차처럼(찾기 → 반박 → 재현 → audit_*.py) 어떻게 나눌지 · 담당 수 · 시간.
- 2-3 작은 것 하나하나 위치(k2e 7-4 fall/fail · ≈ 비슷한 말 · a ___ hat · 채팅 띠 글씨 · 말하기 안 읽은 수 · 유치부 말풍선 · 360 컬러팡 이름표 · 흔들리는 시험 넷).
- 2-4 는 사람 허락이 필요함을 적어라.`},
  { key: 'P3', title: 'P3 게임 이동 개선', task: `P3(3-1~3-4)를 맡는다.
- My Town 친구 위치 주고받기: proto/house.html · isle*.js 에서 위치를 쓰는 곳(0.25초) · 듣는 곳 · Firebase 경로 · 한 번 보내는 크기를 찾아라. 「사람 수의 제곱」 다운로드를 숫자로(15명 같은 곳 1시간 ≈ 197MB 를 코드로 다시 셈). 움직일 때만 초당 2번 · 보간·늦은 것 버리기 · 구역(근처만 받기)을 RTDB 무료 요금으로 어떻게 할지(구역별 경로 · 쿼리) 설계.
- 내 조이스틱: 반응 · 미끄러짐 · 크기·자리 · WASD · 문 끼임 · 카메라 가림 · 길 막힘 코드 위치.
- 오락실 같이 하기: 물총 아레나(mg-arena.js) · 발판 게임 net 코드 · mgnet714 ④ 지표 · 봇 움직임.
- 3-4 잴 봇·지표(튀는 거리 · 입력→화면 ms · 옛 아이패드 fps)를 어떤 시험 파일로 만들지.`},
  { key: 'P4', title: 'P4 새 채팅', task: `P4(4-1~4-7)를 맡는다.
- chat.js(HYCHAT) 전체 · index.html 쪽 채팅 화면 · 관리 💬 · server/firebase-rules.json 의 /kchat · Code.gs 채팅 시트 · 시험 chat748 · chat751 · pad749 를 읽어라.
- 4-1 수업 중 잠금(HyBoss.nowT 가 무엇인지) · 4-2 쉬기·알린 말·숨기기 · 4-3 둘이 방(My Town 친구 목록이 어디에) · 4-4 문장 만들기 조각(Daily 30 연 단어가 어디 저장) · 스티커 세트로 합칠 곳 넷(마을 대화 이모지 · 응원 컵 · 타워 이모트 · 방명록) · 4-5 편지(지금 편지 코드) · 4-6 마을 띠·안 읽은 수·유치부 말풍선 · 4-7 규칙(.matches 거르기 · 3초 · 60자 · 둘만 읽기)과 하루 다운로드 추정.
- 시안: 채팅 화면 휴대폰·패드(수업 중 잠금 · 둘이 방 · 문장 만들기 · 편지 자유 쓰기 · 관리 🚩 알린 말).`},
  { key: 'P5', title: 'P5 파닉스', task: `P5(5-1~5-6)를 맡는다.
- 파닉스 자료(data/ 안 파닉스 판·단어 파일 · index.html 의 파닉스 World · SoundBuild.split · buildNew · kidStar · 유치부 카드)를 찾아 읽어라. 판 111개 · 단어 682개가 맞는지 세라.
- 5-1 자료 고치기를 판 이름·단어 하나하나로 목록(u_e 유/우 · ew 유/우 · ie · 한글 소리가 남은 판 이름 · 소리 조각 한글 · 유치부 카드 한글 소리·발음 기호·영어 예문 · 그림 없는 단어 · cook).
- 5-2 돌 모양 엔진: 조각 → 돌 종류 규칙과 그리는 곳 · 5-3 새 문제 종류마다 만드는 함수·화면 · 5-4 틀림 규칙 지금 코드 · 5-5 v6 활동 6개(P1~P6) · 5-6 녹음 화면과 저장(정할 것 ⑤).
- 넣는 차례대로 단계를 나누고 · 「판 111 · 단어 682 전부 문제 만들어 보기」 시험 설계.
- 시안: 유치부 패드 세로 820x1180 위주 + 휴대폰 — 돌 모양(자음·모음·블렌드·두 글자 한 소리·끝 e·모음 팀·모음+r) · 새 문제 종류 몇 개 · v6 활동 P1~P6 · 관리 🎙 녹음.`},
  { key: 'P6', title: 'P6 My Town 놀이 다듬기 · 늘리기', task: `P6(P6-0 · 6-1~6-8)을 맡는다.
- 다트(proto/mg-sport.js wob · scoreAt · dartUp)와 하늘 타워(proto/house.html TW · TJV · TG · TSPD · 코요테) 코드를 읽고 지시서의 잰 숫자(가운데+아무 때나 BULL 이상 81% · 점프 1.66 · 공중 0.72초 · 3.1칸)가 맞는지 코드로 확인하라.
- 0-a 놀이 표를 만들 봇(잘하는 봇 · 대충 봇 · 유치부/초등)을 놀이마다 어떻게 만들지(어느 함수를 부르나 · 화면 누르기) — 시험 파일 이름과 시간.
- 0-b 다트 · 0-c 타워 바꿀 것을 상수·함수 단위로(목표 숫자를 맞추는 방법) · 새 기록판(정할 것 ⑨) 저장 키.
- 6-1 블록 팡 · 6-2 꼬마 카트 · 6-3 단어 손님 · 6-4 다 같이 채우기 · 6-5 요리 · 6-6 물총 가게 · 6-7 파티·하루 리듬 · 6-8 시안만 — 각각 어디에 붙일지(오락실 메뉴 · 섬 자리) · 파일 · 저장 · 서버 칸.
- **꼬마 카트는 지시서대로 지금 확인**: 옛 아이패드 흉내(mtperf 방식 · 진짜 three.js r128 · HY_REAL3D=1 · CPU 느리게)로 빈 트랙(바닥 + 벽 + 카트 상자 6개 정도)을 ${B}/plan/P6/ 안의 작은 HTML 로 만들어 fps 를 재라(저장소는 건드리지 말 것). 30fps 근처가 안 나오면 「멈추고 말해」 대상으로 notes_for_lead 에 크게 적어라.
- 시안: 다트 새 던지기 화면 · 타워(별 3개 · 유령 · 새 구간) · 블록 팡 · 카트 · 단어 손님 · 다 같이 채우기 꾸러미 · 물총 가게 · 파티 광장 — 휴대폰·패드. 오락실·타워에 가는 current_how 를 정확히(proto/house.html 을 harness 로 여는 법 · 가짜 3D 에서 멈추면 HY_REAL3D=1).`},
  { key: 'P7', title: 'P7 서버 (규칙 · Code.gs)', task: `P7(7-1~7-4)를 맡는다.
- server/firebase-rules.json 전체 · server/Code.gs 의 SERVER_V · 관리 기록 함수 · 채팅·편지 시트 · tools/tests/gs_*.js 목록 · fake_acct_srv.js 의 규칙 흉내를 읽어라.
- 7-1 새 경로(/hy/now · /hy/msg · 채팅 둘이 방 · 수업 잠금·쉬기 · 블록 팡/카트 순위 · 꾸러미 · 단어 손님 · 녹음)마다 규칙 초안(누가 읽고 쓰나 · 크기 · .validate) — 다른 단계 담당이 정할 칸 이름은 (안)으로.
- 7-2 SERVER_V 34 에 넣을 것과 옛 게임 버전과 같이 도는 법 · gs_*.js 전부 돌리는 데 걸리는 시간(목록과 한 번 돌린 결과 · node 만 쓰면 돌려 봐도 됨).
- 7-3 /hy 아래 누구나 쓰기 칸 표(경로 · 지금 규칙 · 누가 씀 · 닫는 방법 · 순서) 미리 보기.
- 7-4 올리는 순서 초안. 비밀 값은 「있다」고만.`},
]

phase('Plan')
const res = await parallel(STAGES.map(s => () =>
  agent(`${COMMON}\n\n## 네 단계: ${s.key} · ${s.title}\n${s.task}\n\n결과는 StructuredOutput 으로. stage 칸에는 「${s.key}」.`,
    { label: 'plan:' + s.key, phase: 'Plan', schema: PLAN })))
const got = res.map((r, i) => r ? r : { stage: STAGES[i].key, failed: true })
log('끝난 단계: ' + got.filter(r => !r.failed).map(r => r.stage).join(' · '))
return got
