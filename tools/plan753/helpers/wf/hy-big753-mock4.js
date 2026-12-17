export const meta = {
  name: 'hy-big753-mock4',
  description: 'HY ENG big753 시안 4차 — 사용자 3차 의견: 오락실 알약 · 섬 왼쪽 위 내 그림 · 대기실 이름표 · 오락실 친구 따라 들어가기 ∥ 선생님 채팅 권한 · 서버 카드 → 다시 점검',
  phases: [{ title: 'Draw', detail: '섬·오락실(3D) ∥ 채팅·서버(2D)' }, { title: 'Recheck' }],
}
const R = '/home/user/HY-ENG'
const S = '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad'
const M = S + '/b753/mock'
const COMMON = `
너는 HY ENG(학원 아이들 영어 게임) v753 시안 담당이다. 시안 4차: 사용자가 3차 시안 확인 페이지에 남긴 「고쳐 줘」를 반영해 다시 그린다. 게임 코드는 고치지 않는다(그림만).
먼저 읽을 것: ${M}/CANON.md(가짜 반 · 숫자 · 별명) · 사용자 결과 모음 ${R}/tools/plan753/notes/reviews_1211.md · 앞 시안 ${M}/final/(2차) · ${M}/final3/(3차, 일부는 지금 다른 담당이 작은 고침 중 — 덮어쓰지 마) · 앞 차례 스크립트 ${M}/X3MI/ · ${M}/X3P1/ · ${M}/MX/ 등(재사용).
시안 장 모양은 앞 차례와 같게: 폭 2400 한 장 · 맨 위 제목 · 칸마다 「지금」(진짜 화면) | 「4차」 · 휴대폰 390×844 와 패드 820×1180(필요하면 PC 1366) · 칸 아래 짧은 설명. 게임에 있는 진짜 그림(assets) · 글꼴 Pretendard/Noto Sans CJK KR. 장 설명 글에는 이모지를 넣지 마(시트 그림판이 지움 — 화면 안 그림은 괜찮음).
지켜야 할 것(어기면 멈추고 돌려줘):
- 저장소(${R}, .wt/*) 파일 고치지 마 · git 쓰지 마(읽기만). 작업 파일은 ${M}/X4/ 아래.
- 브라우저는 늘 죽은 프록시 proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"} · service_workers="block". 진짜 서버에 쓰지 마.
- 진짜 3D(섬 · 오락실 게임)는 \`flock ${M}/3d.lock <명령>\` 으로 감싸고 끝나면 브라우저를 닫아(P3 시험 · 다른 담당과 같이 씀 · 줄이 길 수 있음).
- 이름은 지어낸 별명(토토·별사탕·콩콩·몽글·뭉치·젤리·쿠키·마루·포포·방울)과 Mia 만.
- 아이 화면에 「생일」 · 뽑기 · 큰 보상 · 매일 뜨는 창 · 따라 말하기 · 오락실 게임 속 영어를 넣지 마. 아이 사진(카메라 · 앨범)을 올리는 길은 그리지 마(아이 얼굴 사진이 공용 패드와 친구 화면에 남음 — 사생활).
- 시안 HTML/CSS 에 :has() · color-mix() 쓰지 마. 캔버스는 roundRect 대신 arcTo(사파리 15).
- 결과: ${M}/final4/<id>.png. 다 만든 뒤 장마다 Read 로 직접 보고(필요하면 잘라 확대) 글 잘림 · 겹침이 없는지 확인.
돌려줄 것: items[{id, status(done|skipped), title(한국어 짧게), file, what(무엇이 바뀌었나 2~4문장 · 해요체), ask(사용자가 볼 점 1~2문장), gaps(지어낸 값 · 그림에 안 보이는 것 · 만들 때 필요한 것)}] · findings(코드에서 찾은 사실 · 파일:줄) · notes.
`
const TOWN = COMMON + `
이어서 하기: 컨테이너가 다시 켜지면서 앞 시도가 끊겼다. ${M}/X4/ 에 앞 시도가 만든 스크립트 · 사진이 남아 있을 수 있다 — 먼저 보고 쓸 만한 것은 살려 이어서 해.
담당: 섬 · 오락실(진짜 3D). 장 4개:
1) **P0b-m1** 오락실 게임 받는 중 알약 — 사용자 「조그만 더 정갈하게」. 3차(${M}/final3/P0b-m1.png)의 알약을 더 단정하게: 글자 · 아이콘 · 막대 정렬, 크기 한 단계 작게, 섬 HUD 줄과 줄 맞춤, 못 받음 상태도 같은 틀. 받는 중 / 다 받음(사라지기 전) / 못 받음 세 상태.
2) **P0b-HUD** 섬 화면 단추 — 사용자 「맘에 드네 근데 애들 저 왼쪽 상단에 자기 이미지 넣을 수 있게 가능한가」. 3차 안 A(가장자리 · 작게 · ⋯ 하나)를 기본으로, 걸을 때 흐려지기(안 B)를 함께 쓴 「합친 안」으로 그리고, 왼쪽 위 #ihMe(얼굴 · 시각 · 장소)에 **아이가 고른 내 그림**을 넣는다. 먼저 지금 게임에 아이별 그림이 이미 있는지 찾아(계정 동물 이모지 · My Town 캐릭터 · toon 얼굴 · 펫 · 스티커 등 — proto/house.html · isle-hud.js · acct.js · Kid.me 등) findings 에 적고, 있는 것을 써서 「내 그림 고르기」 판(칸 12개 안팎 · 내 캐릭터 얼굴 · 동물 · 펫 · 스티커 · 테두리 색)을 그린다. 사진 올리기는 그리지 않는다(사생활). 고른 그림이 친구 화면(이름표 · 채팅 사람 목록)에도 보이는지 한 칸.
3) **P3-gridroom** 발판 게임 대기실 · 게임 중 이름표 — 사용자 「게임 안에서 어차피 보여서 그런가? 그래도 애들 이름은 떠야 하는데 조금 더 개선해줘」. 3차 안 A/B 를 넘어서, 이름이 늘 또렷이 읽히되 가벼운 이름표 하나로: 글자 크기(휴대폰에서 실제 글 높이 13px 이상) · 색 점(아이 색) · 테두리/그림자 · 나는 「나」 표시 · 겹칠 때 처리 · 멀리 있을 때 크기. 대기실과 게임 중 둘 다, 휴대폰은 자리 5개가 다 보이게. 이름표를 캔버스로 그리면 arcTo.
4) **P3-mgfriend** 오락실 문 위 「🎮 2」 칩 — 사용자 「저 버튼을 누르면 누가 하는지, 따라 들어가기 이렇게 하는 식도 좋을 것 같아」. 칩을 누르면 작은 판: 지금 그 게임을 하는 친구(그림 · 이름 · 게임 이름 · 같이 하기 가능 여부) + 「같이 하기」(여럿이 하는 게임이면 같은 방으로) / 「나도 하기」(혼자 하는 게임이면 같은 게임 시작). 먼저 오락실 게임 가운데 여럿이 하는 것(발판 · 물총 아레나 등)과 방에 들어가는 길(proto/mg-*.js · mg-core.js · mgnet)을 찾아 findings 에 적어. 아이 화면 원칙: 친구 이름은 별명, 영어 글 없음.
id: P0b-m1, P0b-HUD, P3-gridroom, P3-mgfriend.`
const CHAT = COMMON + `
이어서 하기: 컨테이너가 다시 켜지면서 앞 시도가 끊겼다. ${M}/X4/ 에 앞 시도가 만든 스크립트 · 사진이 남아 있을 수 있다 — 먼저 보고 쓸 만한 것은 살려 이어서 해.
담당: 채팅 · 서버(2D). 장 2개:
1) **P4-M5** 선생님 관리 채팅 — 사용자 「그러면 더 깔끔하게 해 주고, 나도 아이들과 소통해야 하니까 관리자들은 따로 표시를 하고 내가 권한을 주는 형식으로 하면 되는 거 아니야? 관리자방에서」.
   먼저 지금 구조를 읽어 findings 에: chat.js(can · mount · STAFF · nm) · acct.js(usable) · js/admin.js HyChatT · server/firebase-rules.json /kchat · /kdev · server/Code.gs 채팅 보관. 3차 시안 ${M}/final3/P4-M5.png 와 X3MI/p4m5.py 를 다시 쓴다.
   그릴 것: (가) 관리자방 → 💬 채팅 → 「👩‍🏫 선생님 권한」 카드 — 채팅에 들어갈 수 있는 선생님 목록(이름 · 기기 · 켜짐/꺼짐), 「이 기기를 선생님 채팅에 넣기」, 다른 선생님 기기에 권한 주기(관리자가 6자리 일회용 코드를 만들고 그 기기 관리 화면에서 입력 · 30분 안), 권한 끄기. 주인(관리자 비밀번호를 아는 사람)만 줄 수 있음. (나) 선생님이 쓰는 채팅 화면 — 3차보다 깔끔하게: 머리 한 줄 · 사람 목록(선생님 맨 앞, 「선생님」 민트 표시) · 말풍선 · 아래 쓰기 칸 · 알린 말 관리는 ⋯ 안으로. (다) 아이 화면 — 선생님 말풍선과 「선생님」 표시가 아이 이름표와 확실히 다르게(아이가 「선생님」 흉내를 못 내게: 이름에 선생님 · 쌤 금지는 지금 그대로).
   휴대폰 390 · 패드 820 · PC 1366(관리). 머리에 빨간 「연결 문제」 같은 가짜 오류 칩 넣지 마.
2) **P7-srvcard** 서버 카드 — 2차 시안 ${M}/final/P7-srvcard.png 에 사용자 「조금만 더 깔끔하게 정리해줘」. ${R}/tools/plan753/MOCKS.md 와 ${M}/_gallery.json 에서 이 장의 뜻을 읽고, 글을 줄이고(한 줄 = 아이콘 · 이름 · 상태 · 단추) 자세한 것은 누를 때만. 숫자는 CANON.
id: P4-M5, P7-srvcard.`
const ITEMS = {
  type: 'object',
  properties: {
    items: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, status: { type: 'string' }, title: { type: 'string' }, file: { type: 'string' },
      what: { type: 'string' }, ask: { type: 'string' }, gaps: { type: 'string' } }, required: ['id', 'status', 'title', 'file', 'what', 'ask', 'gaps'] } },
    findings: { type: 'string' }, notes: { type: 'string' },
  },
  required: ['items', 'findings', 'notes'],
}
const RCH = {
  type: 'object',
  properties: {
    items: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, ok: { type: 'boolean' }, still: { type: 'array', items: { type: 'string' } } }, required: ['id', 'ok', 'still'] } },
    rules_ok: { type: 'boolean' }, overall: { type: 'string' },
  },
  required: ['items', 'rules_ok', 'overall'],
}
const LANES = [{ key: 'town', p: TOWN }, { key: 'chat', p: CHAT }]
const res = await pipeline(
  LANES,
  l => agent(l.p, { label: 'draw:' + l.key, phase: 'Draw', schema: ITEMS }),
  (r, l) => agent(`HY ENG v753 시안 4차를 점검해. 그린 담당 보고:\n${JSON.stringify(r, null, 1)}\n\n사용자 의견(${R}/tools/plan753/notes/reviews_1211.md 의 P0b-m1-r3 · P0b-HUD-r3 · P3-gridroom-r3 · P3-mgfriend-r3 · P4-M5-r3 · P7-srvcard 줄)을 먼저 읽고, 장마다 ${M}/final4/<id>.png 를 Read 로 직접(잘라서 확대도) 본다. 볼 것: 사용자 말이 반영됐는지 · 글 잘림 · 겹침 · 숫자가 CANON 과 맞는지 · 규칙(실명 · 생일 · 뽑기 · 오락실 속 영어 · 아이 사진 올리기 · :has · roundRect). 파일 고치지 마. 한국어로.`,
    { label: 'recheck:' + l.key, phase: 'Recheck', schema: RCH, model: 'sonnet' }).then(v => ({ draw: r, recheck: v })),
)
return { town: res[0], chat: res[1] }
