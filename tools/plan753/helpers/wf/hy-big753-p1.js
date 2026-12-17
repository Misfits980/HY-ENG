export const meta = {
  name: 'hy-big753-p1',
  description: 'HY ENG big753 P1 관리 화면 — 줄1(now.js·받는 중·기록·수업) ∥ 줄2(버그·지금 접속·숙제·계정·PC) → 합치기 → 두 눈 점검 → 고치기 → 시험',
  phases: [
    { title: 'Lane1', detail: '.wt/p1a: P1-B → P1-B2(P0a-m1·m3) → P1-D → P1-E' },
    { title: 'Lane2', detail: '.wt/p1b: P1-A → P1-C → P1-F → P1-G → P1-H' },
    { title: 'Merge', detail: 'p1a → p1b' },
    { title: 'Review', detail: '규칙·정확성 ∥ 화면·시안' },
    { title: 'Fix' },
    { title: 'Test', detail: 'P1-I 관련 시험 · 사진 · 노트' },
  ],
}
const R = '/home/user/HY-ENG'
const S = '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad'
const MK = S + '/b753/mock'
const IMPL = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['done', 'partial', 'blocked'] },
    summary: { type: 'string' },
    commits: { type: 'array', items: { type: 'string' } },
    tests: { type: 'array', items: { type: 'object', properties: { name: { type: 'string' }, result: { type: 'string' }, note: { type: 'string' } }, required: ['name', 'result'] } },
    numbers: { type: 'string' },
    left: { type: 'string' },
    next_notes: { type: 'string' },
    user_questions: { type: 'string' },
  },
  required: ['status', 'summary', 'commits', 'tests', 'left', 'next_notes'],
}
const FIND = {
  type: 'object',
  properties: {
    findings: { type: 'array', items: { type: 'object', properties: {
      id: { type: 'string' }, severity: { type: 'string', enum: ['high', 'mid', 'low'] }, where: { type: 'string' },
      what: { type: 'string' }, evidence: { type: 'string' }, fix: { type: 'string' } }, required: ['id', 'severity', 'where', 'what', 'evidence', 'fix'] } },
    checked: { type: 'string' },
  },
  required: ['findings', 'checked'],
}
const COMMON = (wt, br) => `
너는 HY ENG v753 큰 작업 P1(선생님 관리 화면) 구현 담당이다.
먼저 ${R}/tools/plan753/IMPL_BRIEF.md 를 읽고 그대로 따른다(꼭 지킬 것 · 커밋 형식 · 돌려줄 것).
작업 폴더: ${wt} (가지 ${br}). 이 폴더에서만 고치고 커밋한다. push 하지 마.
단계 자세히: ${R}/tools/plan753/stages/P1.json 의 steps 와 questions(기본값) · ${R}/tools/plan753/stages/P1_r3.md(시안 3차 뒤 바뀐 것 — P1.json 과 다르면 이쪽이 맞음). 계획 때 쓴 도구: ${S}/b753/plan/P1/ (p1_admin_open.py 로 관리 화면을 가짜 명단 · 가짜 서버로 엶).
시안 그림: 2차 ${MK}/final/<id>.png · 3차 ${MK}/final3/<id>.png(3차가 있으면 3차). 구현한 화면을 390 · 820 · 1366 에서 찍어 시안과 Read 로 나란히 보고 맞춘다.
관리 화면은 P0 에서 js/admin.js(+ css/admin.css)로 나뉘었다. 줄 번호는 v752 기준이라 밀렸으니 함수 이름으로 찾는다.
다른 줄 담당이 같은 파일(js/admin.js · index.html · acct.js)의 **다른 함수**를 동시에 고친다. 네 단계 함수 밖은 손대지 마(줄 정리 · 포맷 바꾸기 · 이름 바꾸기 금지). 나중에 합칠 때 겹침이 적어야 한다.
proto/house.html 은 P3 가 크게 고치는 중이다 — 꼭 필요한 한두 줄만.
CPU 4개를 P3 담당 둘 · 시안 담당과 같이 쓴다: 여러 시험을 묶어 돌릴 땐 \`flock ${S}/b753/p1test.lock env HY_WORKERS=1 <명령>\`, 진짜 3D 는 \`flock ${MK}/3d.lock <명령>\`. 흔들린 시험은 혼자 다시 돌려 본다.
새 시험은 계획에 적힌 이름(adm753.py ①~⑦ 등)으로 만들고 run_all.py FAST 에 넣는다. adm753.py 를 두 줄 담당이 같이 늘리므로, 네 부분은 따로 함수(예: part_C())로 두고 맨 아래 실행 목록에 한 줄만 더한다.
`
const step = (id, extra) => `이번 단계: **${id}**. ${extra || ''}\n끝나면 노트를 ${'tools/plan753/notes/'}${id}.md 로 남기고(한 것 · 시험 · 숫자 · 다음 담당이 알 것) 커밋한다.`
const L1 = { wt: R + '/.wt/p1a', br: 'big753-p1a', phase: 'Lane1', steps: [
  { id: 'P1-B', extra: '\n\n이어서 하기: 이 단계는 컨테이너가 다시 켜지면서 중간에 끊겼다. 작업 폴더에 **같은 단계**의 앞 시도가 남긴 커밋 안 된 고침이 있다(git status · git diff · 새 파일). 먼저 읽고, 맞는 것은 살려서 거기서부터 끝내. 틀렸다고 확인하기 전에는 git checkout · reset · clean 으로 버리지 마(버리면 까닭을 적어). 끊기기 전에 돌던 시험은 없어졌으니 필요한 것은 다시 돌려. P1.json 의 P1-B(now.js · /hy/now 쓰기 · 선생님 말 받기) + P1_r3.md 의 「P1-B」 절(띠 크기 3차 P1-1e). /hy/now 한 줄 모양은 P1.json 그대로 — 줄2(P1-C)가 같은 모양을 읽는다. 바꾸면 next_notes 에 정확히 적어.' },
  { id: 'P1-B2', extra: 'P1_r3.md 의 「P0a-m1 · P0a-m3」 절: 문법 처음 열 때 화면 틀 + 수업 게임 로그인 아이 한 단추 들어가기(js/class.js RaidJoin.open 등). 시험: 새 load753 계열 또는 gram/raid 관련 기존 시험을 늘림(이름은 네가 정하되 FAST 에 넣기). 계획 시간 3시간.' },
  { id: 'P1-D', extra: 'P1.json 의 P1-D(Code.gs rstat_ 4주 · 관리 📊 기록) + P1_r3.md 「P1-D」 절(지난주 보기 · 월요일 시작 · 반별 문법 정답률 칸). Code.gs 를 고치므로 gs_*.js 를 모두 돌려 결과를 적어. SERVER_V 는 올리지 말고(P7), v33 서버일 때도 화면이 깨지지 않게.' },
  { id: 'P1-E', extra: 'P1.json 의 P1-E(⚔️ 수업: ⭐ 저장한 범위 칩 · ● 진행 중 띠 · 🔁 최근 수업 다시). 시안 P1-3(2차 좋아요).' },
]}
const L2 = { wt: R + '/.wt/p1b', br: 'big753-p1b', phase: 'Lane2', steps: [
  { id: 'P1-A', extra: '\n\n이어서 하기: 이 단계는 컨테이너가 다시 켜지면서 중간에 끊겼다. 작업 폴더에 **같은 단계**의 앞 시도가 남긴 커밋 안 된 고침이 있다(git status · git diff · 새 파일). 먼저 읽고, 맞는 것은 살려서 거기서부터 끝내. 틀렸다고 확인하기 전에는 git checkout · reset · clean 으로 버리지 마(버리면 까닭을 적어). 끊기기 전에 돌던 시험은 없어졌으니 필요한 것은 다시 돌려. P1.json 의 P1-A(1-7 버그 넷) + P1_r3.md 「P1-A」 절(비밀번호 칸 먼저 P0a-m2 3차 · 꼭대기 「1」 버그 · 관리 쪽과 gramui.css 의 :has() 없애기). 시안 P1-7 · P0a-m2.' },
  { id: 'P1-C', extra: 'P1.json 의 P1-C(🟢 띠 · 지금 접속 · 한 아이 지금 · My Town 지금) + P1_r3.md 「P1-C」 절(지금 접속 묶음 4개 3차 P1-1b · 「주기」 줄 숙제/복습/보석/코인 3차 P1-1c · 띠 승인 칩). /hy/now 는 줄1(P1-B)이 쓰는 모양(P1.json)을 가짜로 넣어 시험. 코인 받기의 아이 쪽(proto/town-eco.js inbox → TECO.addCoin · 하루 200)도 이 단계에서. 복습 숙제가 P1-F 의 단어 숙제(@words)를 쓰므로, 먼저 만들면 함수 이름을 next_notes 에.' },
  { id: 'P1-F', extra: 'P1.json 의 P1-F + P1_r3.md 「P1-F」 절: 틀린 것으로 숙제 단어|문법 탭(3차 P1-4a) · 학부모 문자 기능 없애기(목록대로 · 로그인 쪽지와 채팅 기록은 남김) · 「생일 축하해요 🎂」 메모 칩 빼기 · ☰ 상태 숫자(P1-4c) · ⚙️ 설정 한 곳 + 새 기기 승인 카드 · 30초 다시 불러오기 · 🔓 칩 · 계정 꺼짐 줄(3차 P1-4d) · 단어 숙제 칩(P1-4e). 반별 문법 정답률은 줄1(P1-D)이 서버에 칸을 더한다 — 없을 때(v33) 전체 값 + 「반 전체 값」 표시.' },
  { id: 'P1-G', extra: 'P1.json 의 P1-G + P1_r3.md 「P1-G」 절(3차 P1-5: 두 글자 단추 · ⓘ · 되돌리기 10초 · 「모두 종료」 확인 창). fake_acct_srv.js 로 시험.' },
  { id: 'P1-H', extra: 'P1.json 의 P1-H(PC·가로 패드 왼쪽 레일 + 두 칸 · 📺 TV 로 크게 · 👏 모두에게 칭찬). 시안 P1-6(2차 좋아요). 앞 단계들이 바꾼 화면이 레일 · 두 칸에서도 맞는지 1366×900 · 1180×820 에서 확인.' },
]}
async function runLane(L) {
  const out = []
  let notes = ''
  for (const s of L.steps) {
    const r = await agent(COMMON(L.wt, L.br) + '\n' + step(s.id, s.extra) + (notes ? `\n\n앞 단계 담당이 남긴 것:\n${notes}` : ''),
      { label: s.id, phase: L.phase, schema: IMPL })
    out.push({ id: s.id, r })
    if (!r) { log(`${s.id}: 결과 없음 — 이 줄 멈춤`); break }
    log(`${s.id}: ${r.status} · 커밋 ${r.commits.length}`)
    notes += `\n[${s.id} · ${r.status}] ${r.next_notes}${r.left ? '\n  남은 것: ' + r.left : ''}`
    if (r.status === 'blocked') { log(`${s.id} blocked — 이 줄 멈춤: ${r.left}`); break }
  }
  return out
}
const lanes = await parallel([() => runLane(L1), () => runLane(L2)])
const l1 = lanes[0] || [], l2 = lanes[1] || []
const blocked = [...l1, ...l2].filter(x => !x.r || x.r.status === 'blocked')
if (blocked.length) return { stopped: 'blocked', l1, l2 }
const allNotes = [...l1, ...l2].map(x => `[${x.id} · ${x.r.status}] ${x.r.summary}\n  다음: ${x.r.next_notes}\n  남은 것: ${x.r.left}`).join('\n')

phase('Merge')
const merge = await agent(COMMON(R + '/.wt/p1b', 'big753-p1b') + `
이번 일: 줄1 가지 big753-p1a 를 ${R}/.wt/p1b(big753-p1b)에 합친다(git merge --no-ff big753-p1a). 겹친 곳은 두 쪽 뜻을 모두 살려 고친다(어느 한쪽을 통째로 버리지 마). 합친 뒤:
- node --check 로 고친 js 전부 · python3 tools/swhash.py --check · tools/tests/modcheck(있으면) 통과
- P1 새 시험 전부(adm753 · now753 · hw753 · acct753 · gs_rstat753 · 줄1 P1-B2 시험 등)와 관리 화면 기존 시험(adm735 · acct723 · rank631 · tag404 등 계획에 적힌 것)을 flock 으로 감싸 HY_WORKERS=1 로 돌림 · gs_*.js 모두
- 실패는 혼자 다시 돌려 흔들림인지 보고, 합치기 때문이면 고쳐 커밋

RESUME NOTE: 이 단계의 앞 시도가 사용 한도로 끊겼어. 합치기 커밋은 이미 있어(09752ddb 「P1 합치기: big753-p1a(...) → big753-p1b(...)」) — 다시 merge 하지 마. 워크트리에 그 시도가 남긴 커밋 안 된 시험 고침이 있어: tools/tests/adm753.py · classtest.py · split753.py (git diff 로 봐). 맞는 고침이면 살리고 아니면 되돌려(되돌릴 땐 git checkout -- 그 파일만). 그다음 위 목록 중 아직 안 돌린 시험부터 마저 돌리고, 끝나면 커밋해. 무엇을 앞 시도에서 이미 확인했는지는 git log 와 시험 출력 파일(${'$'}S/p1bmerge 가 있으면 거기)로 판단해.
각 단계 담당 보고:\n${allNotes}`, { label: 'merge p1a→p1b', phase: 'Merge', schema: IMPL })
if (!merge || merge.status === 'blocked') return { stopped: 'merge', l1, l2, merge }

phase('Review')
const RV = `HY ENG v753 P1(선생님 관리 화면) 구현을 점검한다. 고치지 말고 찾기만(파일 · git 쓰기 금지, 시험 · 사진은 scratchpad ${S}/b753/p1rev/ 에). 대상: ${R}/.wt/p1b 가지 big753-p1b 의 \`git diff c313ca58..HEAD\`. 계획: ${R}/tools/plan753/stages/P1.json · P1_r3.md · IMPL_BRIEF.md(꼭 지킬 것). 단계 보고:\n${allNotes}\n합치기 보고: ${merge.summary}\n`
const reviews = await parallel([
  () => agent(RV + `
네 눈: **규칙과 정확성**. 
- 꼭 지킬 것 위반: 진짜 서버 쓰기 길(navigator.webdriver 막기 · 시험의 죽은 프록시) · 비밀 값 출력 · 실명 · 아이 화면 「생일」/뽑기/매일 창/새 큰 보상(🪙 하루 200 · 💬+💎5 하루 3번만 허용) · 사파리 15 금지 문법(:has · color-mix · structuredClone · (?<= · .at( · findLast · Object.hasOwn · requestIdleCallback · AbortSignal.timeout · dvh 단독 · Promise.any) — 새로 들어간 코드에서 grep 으로 확인.
- 학부모 문자 기능이 목록대로 다 빠졌는지, 로그인 쪽지와 채팅 기록은 남았는지.
- 경쟁 상태 · 타이머 새는 곳(관리 닫으면 /hy/now 듣기 · 30초 승인 다시 불러오기 멈춤) · 오류 처리 · v33 서버일 때 화면 · 빈 자료일 때 · Firebase 다운로드 숫자(FB.stat).
- Code.gs 바뀐 곳과 gs 시험, firebase-rules.json 초안이 새 길(/hy/now · /hy/msg · 코인)을 다 받는지.
찾은 것마다 근거(파일:줄 · 재현 · 시험 출력)를 꼭 붙여. 추측은 severity low 로.`, { label: 'review:rules', phase: 'Review', schema: FIND }),
  () => agent(RV + `
네 눈: **화면과 시안**. ${S}/b753/plan/P1/p1_admin_open.py 의 admin_page 로 .wt/p1b 를 열어(도우미의 저장소 경로를 .wt/p1b 로 바꿔 쓰거나 harness 의 root 옵션 사용) 390×844 · 820×1180 · 1366×900 에서 탭마다(🏠 오늘 · 지금 접속 · ⚔️ 수업 · 📊 기록 지난주 포함 · 📝 숙제 단어|문법 · 👥 계정 · ⚙️ 설정) 찍고, 시안 ${MK}/final3/(P1-1b · 1c · 1e · 2 · 4a · 4d · 5 · P0a-m1 · m2 · m3)와 ${MK}/final/(P1-1a · 1d · 3 · 4c · 4e · 6 · 7)을 Read 로 나란히 본다. 아이 화면(선생님 말 띠 · 단어 숙제 칩 · 문법 틀 · 수업 게임 한 단추 · My Town 코인 토스트)도.
- 시안과 크게 다른 곳 · 글이 잘리거나 겹치는 곳 · 옆으로 넘침(scrollWidth) · 44px 보다 작은 누르는 단추 · 다크/라이트 · 숫자끼리 안 맞는 곳(띠 숫자 = 묶음 합 등).
찾은 것마다 사진 경로를 근거로.`, { label: 'review:screens', phase: 'Review', schema: FIND }),
])
const finds = reviews.filter(Boolean).flatMap(r => r.findings)
log(`점검: 찾은 것 ${finds.length}개 (high ${finds.filter(f => f.severity === 'high').length})`)

phase('Fix')
let fix = null
if (finds.length) {
  fix = await agent(COMMON(R + '/.wt/p1b', 'big753-p1b') + `
이번 일: 점검에서 나온 것을 고친다. 각 항목을 먼저 직접 확인하고(재현), 진짜면 고치고, 아니면 「아님」과 까닭을 적어. high · mid 는 모두 다루고, low 는 쉬운 것만. 큰 화면 변경이 필요하면 blocked 로 적고 넘어가.
고친 뒤 관계있는 시험을 다시 돌려 커밋. 노트 tools/plan753/notes/P1-fix.md.
찾은 것:\n${JSON.stringify(finds, null, 1)}`, { label: 'fix', phase: 'Fix', schema: IMPL })
}

phase('Test')
const test = await agent(COMMON(R + '/.wt/p1b', 'big753-p1b') + `
이번 단계: **P1-I**(묶기 · 시험 · 사진 · 부하 숫자). FAST 전체는 P3 와 합친 뒤 책임자가 돌리니 여기선 하지 마.
1) python3 tools/tests/run_all.py 의 FAST 목록 가운데 관리 · 계정 · 숙제 · 수업 · 문법 · now · 섬 코인 · 채팅에 관계된 시험과 P1 새 시험 전부, gs_*.js 전부를 flock 으로 감싸 HY_WORKERS=1 로 돌린다(백그라운드로 돌리고 끝날 때까지 기다림 · 2시간을 넘기지 않게 묶음을 나눔). 실패는 혼자 다시 돌려 흔들림/예전부터 실패/새 실패로 나눔. 새 실패는 고쳐 커밋.
2) 전후 사진: c313ca58(.wt/base753 와 같은 코드 + 메모)과 지금을 390/820/1366 에서 주요 화면별로 나란히 → tools/plan753/notes/P1/ 에 PNG(작게, 장마다 300KB 아래).
3) 숫자: index.html · js/admin.js · css/admin.css · now.js 크기(전/후), /hy/now 다운로드(FB.stat 로 잰 값), 관리 화면 처음 열기 시간.
4) 노트 tools/plan753/notes/P1-I.md: 단계별 한 것 · 시험 표 · 숫자 · 남은 것 · P7 에 넘길 것(규칙 초안 · SERVER_V 34 칸 · pMsg · /hy/acon 덮어쓰기 버그(Code.gs acctOn 이 /hy/acon 을 통째로 덮어써 pc 값이 지워짐)) · 사용자에게 물을 것.
단계 보고:\n${allNotes}\n합치기: ${merge.summary}\n고치기: ${fix ? fix.summary + '\n남은 것: ' + fix.left : '없음'}`, { label: 'P1-I', phase: 'Test', schema: IMPL, model: 'sonnet' })
return { l1, l2, merge, reviews, fix, test }
