# big753 단계별 계획 (자세히)

> 계획 담당 9명이 v752(e49a2034) 코드를 읽고 잰 결과를 그대로 옮긴 것입니다. 줄 번호는 v752 기준이라 P0-2(나누기) 뒤에는 **함수 이름으로** 찾습니다. 원본: `tools/plan753/stages/*.json` · 도우미 스크립트: `tools/plan753/helpers/`.


## P0 ① 미러 · index.html 나누기 (0-1 · 0-2)  — 약 28시간 · 2,570K 토큰

0-1 미러: 서비스 워커(sw.js)가 새 버전을 설치할 때와 저장본이 없을 때, 깃허브 페이지가 2.5초 안에 파일을 다 주지 못하면 jsDelivr(@v753 태그)에서도 받습니다. 내용 지문(HASH)이 맞는 쪽만 저장해서 틀린 파일은 들어갈 수 없습니다. 태그가 없거나 jsDelivr가 404·403을 주면 그 서비스 워커가 도는 동안 미러를 끄고 지금처럼 깃허브만 씁니다.
큰 위험이 하나 있습니다. jsDelivr는 깃허브 저장소를 50MB까지만 받는데, 우리 저장소는 248MB(압축해도 122MB)입니다. 그래서 .gitattributes 에 tools·assets·audio·docs 를 빼라고(export-ignore) 적어야 합니다. 이렇게 하면 17.6MB(압축 6.3MB)가 됩니다. jsDelivr가 이 설정을 따르는지는 태그를 올린 뒤 사람이 주소 하나를 열어 확인해야 합니다(짐작).
0-2 나누기: index.html(3,705KB · gzip 1,163KB)을 기계로 재서 덩어리 표를 만들었습니다. 단어 자료(WORD_BANK·COURSE·COURSE_KO·DEX)는 「같이 받는 파일」(js/words.js)로 옮깁니다. 관리 화면·시험지·문법 화면·수업 게임(레이드 포함)은 「필요할 때 받는 파일」(js/*.js·css/*.css)로 옮기고, 첫 화면 코드에는 작은 대역(stub)을 남겨 부르는 곳은 거의 고치지 않습니다.
흉내로 잰 숫자: 위 덩어리만 옮기면 약 2.2MB·689KB, CSS까지 밖으로 옮기면 약 1.64MB·556KB입니다. 목표인 1.5MB·500KB 아래로 가려면 달리기의 함정·바위·문지기도 나중에 받아야 합니다(약 1.43MB·489KB, 위험 큼). 이것은 질문으로 올렸습니다.
지금 첫 화면까지 걸리는 시간(CPU 4배 느리게, 2번 잼)은 4.19초·4.25초입니다.


<details><summary>지금 코드에서 확인한 것 (24)</summary>

- 서비스 워커 버전 · 그림·발음 캐시 이름 고정 (ART·AUDIO) — `sw.js:3 VERSION="hyeng-v752" · :6 ART · :8 AUDIO`
- CORE 15개(./ · index · three.min.js · guard·acct·acct-sync·chat·emoji-dom · lib 7개) · OPTIONAL = versus·html2canvas·data/*.json 12개·assets 그림. data/gcard·hsq·ppx·sva.json 은 목록에 없음(지문도 없음) — `sw.js:27-41 CORE · :42-95 OPTIONAL`
- 설치 = CORE 는 same()(저장본 지문이 HASH 와 같으면 그대로 옮김) 아니면 c.addAll(fresh) 로 한꺼번에(하나라도 실패하면 설치 실패) · 「./」= index 복사 · OPTIONAL 은 하나씩 차례로 · 그림은 ART 캐시. 시간 제한이 없음 — `sw.js:119-134 install · :110-118 same() · :99 fresh()(cache:no-cache)`
- HASH 블록은 swhash.py 가 씀 · HASH_FOR 가 VERSION 과 다르면 지문을 안 씀(전부 새로 받음) — `sw.js:104-107 · tools/swhash.py lists()(16-25: CORE·OPTIONAL 정규식) · compute()(33-44: assets·「./」 뺌) · block()(47-51) · main()(54-71, --check)`
- 화면(HTML)·data/*.json 길: 저장본이 있으면 「다 받았는지」로 3초(자료 6초) 경주 → 늦으면 저장본 · 저장본이 없으면 받는 대로 바로 줌(스트리밍). 그림·스크립트는 저장본 먼저 · 없으면 받아 VERSION/ART 캐시에. cdn.jsdelivr.net 은 페이지 요청 필터에 이미 들어 있음 — `sw.js:150-222 fetch · :163 isPage · :165-196 · :178 own() · :207-221 일반 길 · :158 다른 주소 필터`
- 느린 서버 흉내: 경로마다 hdr·bps·stall·hang · _new 는 sw.js VERSION·HASH_FOR·index 지문을 바꾸고 index 끝에 표시를 붙임 · 한 서버(한 주소)뿐 · CORS 머리 없음 · .css 형식 없음 — `tools/tests/slowsrv.py:1-47`
- load752 = ①끊김 안내·🔄·기록 ②three 안 옴 ③빛 번짐 하나 안 옴 ④SW 있음+느림/끊김 → 저장본 ⑤새 버전 = 안 바뀐 파일은 다시 안 받음 ⑥다시 켜기 반복 ⑦swhash --check · 브라우저는 죽은 프록시 + host-resolver-rules — `tools/tests/load752.py:56-57 · :71-148`
- 켜기 지킴이(HY_BOOT): mark()로 html→main→ready→three→libs→boot→art→done 단계 · where() 가 어디서 멈췄는지 · 7초 안내 · 15초 🔄 다시 켜기 · 25초 「켜기 멈춤」 · 20초 넘게 켜지면 「느리게 켜짐」 · 90초 안에 4번 넘게 새로 켜지면 「다시 켜기 반복」 — `index.html:7633-7666 (B.mark 7650 · where 7643 · tick 7653-7659 · HY_BOOT_K 7652)`
- 3D 엔진·빛 번짐 부르기: three.min.js → 실패면 cdnjs · 빛 번짐 7개는 하나에 6초 넘으면 건너뜀 — `index.html:7669-7694 (chain 7687 · afterThree 7689)`
- index.html 구조: 머리 1-42(guard.js·emoji-dom.js) · CSS 43-7147(827.4KB · gzip 191.9KB) · body HTML 7148-7632(32.7KB) · HY_BOOT 7633-7666 · 메인 스크립트 7695-32030("use strict" · 2,835KB · gzip 957KB) · 끝에 acct-sync.js·acct.js·chat.js — `index.html:43 <style> · 7147 </style> · 7695 <script> · 32030 </script> · 32031-32033`
- 단어 자료: WORD_BANK 7713-9000(123KB) + AUTO-WORDS push 9002-9004(77KB, sync.py 가 씀) · KO_ADD·koAdd·EMO_DROP·forEach 9008-9048 · COURSE·READING·PH_WORLDS·PHONICS 9169-9503 · COURSE_KO 는 Study 함수 안 18483(29.5KB, AUTO-KO 표시) · DEX_BASE·DEX_ALBUMS·DEX_ADD 22972-23104(AUTO-ALBUM 23060-23078). 이 자료는 메인 스크립트의 … — `index.html:7713 · 9001-9007 · 9008-9050 · 9169-9503 · 18482-18486 · 22972-23104`
- tools/words/sync.py 가 index.html 의 AUTO-WORDS·AUTO-KO·AUTO-ALBUM·COURSE 블록을 다시 씀(HTML 상수 15줄) · run_all 기본 검사가 sync.py --check 를 돌림 — `tools/words/sync.py:15 · render()(29-70) · main()(72-85) · tools/tests/run_all.py:87-88`
- 관리 화면(Admin)은 즉시 실행 함수(IIFE) 하나에 들어 있음(254.7KB). 밖에서 부르는 곳은 5줄이고 모두 try 로 감쌈. 공개 함수 = open·close·redraw·isOn·_srv·_pMsg·_tab·paintRaid. 들어가는 길 = 버전 글씨 2초 누르기(30529-30537) · 주소 ?admin(30538). 켤 때 도는 타이머는 없음 — `index.html:29051-30542 · return 30539 · 밖 25486·25581(HyHW)·26560(Cls.back)·27310(Board)·29049(HyBoss.onChange)`
- 시험지(Paper)는 24310-25094(Object.assign 포함 131.8KB). 부르는 곳: HyExam 선생님 칸 Paper.open(25217) · HyHW.slip(25526-25531, try 없이 Paper.lightBtn·printLabel·fit 등) · GramUI 가 Paper.gmMis(24939, 6줄짜리 순수 함수)를 씀(21886) — `index.html:24310-25094 · 25217 · 25526-25531 · 21886 · 24939`
- 수업 게임 묶음 26104-29041(436KB): BossLive·Arena·RaidStage·Raid·RaidTut·TvCast·RaidJoin·freeRoom·Board·BoardTV·BoardPad·MiniG·MG·B3·FlagRun·RunRace·Battle. 첫 화면 코드가 이 안의 것을 바로 읽는 곳: Raid.esc(HTML 글자 바꾸기, 66줄) · Raid.role/Battle.role(HY_NETTAG 25636-25642 · safeNow 31994-31995 typeof) · 그리기 반복의 Board.o·B3 … — `index.html:26104-29041 · Raid.esc 정의 26641 · 15373 · 25636-25642 · 31988-31999`
- 주간 보스(WeekBoss 24081-24307)는 열리면 RaidStage·BossLive 를 씀. 첫 화면 배지(banner 24295)는 Raid.esc 와 HyBoss 만 씀. banner 는 show('scStart')(18169)·18202·setInterval(24306)에서 부름 — `index.html:24081-24307 · 24295 · 24305-24307`
- 문법·생활영어 화면 GramUI(21793-22034)·LifeUI(22081-22210)=55KB. 그런데 Daily 30 쪽이 GramUI 의 도구를 씀: GNote.card→GramUI.ruleCard(21775, try 뒤 대체 글) · Life.opts→GramUI.shuf(22050, try 없음) · GramUI.start(22216·25480) · GramUI.mode(25644) — `index.html:21775 · 21878 ruleCard · 21798 shuf · 22050 · 22213-22217 · 25480 · 25644`
- Daily 30(Study·StudyUI·StoryQ…) 482KB 는 밖에서 283줄이 바로 부름 → 이번에 나누기엔 위험이 너무 큼 — `index.html:18423-21688 (분석 refs.py)`
- 시험 공용 route: 깃허브 주소를 저장소 파일로 돌려주고 바깥 주소는 막음 → 새 js/·css/ 파일도 그대로 나감. 시험 284개가 boot() 를 쓰고 126개는 직접 goto 함. Admin 을 쓰는 시험 54개 · Battle 34개 · Paper 22개 · HyBoss 77개 — `tools/tests/harness.py:23-34 route · 38-47 boot`
- 이미 navigator.webdriver 로 시험 때만 다르게 하는 선례가 있음(교실 배틀 보물 상자) — `index.html:28610 Battle.CHEST`
- perf738 은 브라우저를 죽은 프록시 없이 띄움(BRIEF 규칙과 다름) · 첫 화면 = scStart.on 까지 걸린 초(readyS) · CPU 4배 느리게 — `tools/tests/perf738.py:41 p.chromium.launch() · :47-49`
- run_all 기본 검사가 index.html 안 <script> 의 문법만 봄(node new Function). 새 js/*.js 는 검사 안 됨 — `tools/tests/run_all.py:79-83 basic_checks`
- index.html 글을 직접 읽는 시험·도구: qa337(Admin 안 글자) · bd713(Firebase 경로를 소스에서 찾음 → 수업 묶음) · v6test(index.html 만 복사) · audit_a_vhear_son · fix706 · spread374 · town406 · swcache(GAME_VER) / 도구: words/sync.py · basic/build.py · basic/v6.py · wordcheck.py · pic_audit.py · gram_mid651.py · check_gram.py · talk … — `tools/tests/qa337.py:95 · bd713.py:35 · v6test.py:21 · tools/*.py`
- 서비스 워커를 node 로 가짜 self·caches·fetch 에 넣어 도는지 보는 시험이 있음 → 새 sw.js 코드도 이 가짜 환경에서 문법·흐름이 맞아야 함 — `tools/tests/sw360.py:6-24`

</details>


| 번호 | 할 일 | 시간 · 토큰 |
|---|---|---|
| 0-1a | sw.js 미러(jsDelivr @태그) 받기 + 지문 확인 | 2.5h · 220K |
| 0-1b | 느린 서버 + 두 번째 서버(가짜 미러) 시험 | 2.5h · 200K |
| 0-2a | 나누기 바탕: 옮기기 도구 · 필요할 때 받기(HYMOD) · 시험용 「다 미리 넣기」 | 3h · 300K |
| 0-2b | 단어 자료 → js/words.js (같이 받는 파일) | 2h · 200K |
| 0-2c | 관리 화면·시험지·문법 화면 → js/admin.js · js/paper.js · js/gramui.js (+css) | 3.5h · 350K |
| 0-2d | 수업 게임 묶음 → js/class.js (+css/class.css) | 4h · 400K |
| 0-2e | 남은 CSS → css/hy.css (같이 받는 파일) | 2.5h · 250K |
| 0-2f | 시험 · 전후 숫자 · FAST | 4h · 250K |
| 0-2g | (선택 · 질문 ④) 달리기 함정·바위·문지기 → js/run.js | 4h · 400K |

### 0-1a sw.js 미러(jsDelivr @태그) 받기 + 지문 확인

① HASH 블록 안에 const TAG="v753"(swhash 가 VERSION 에서 만듦)와 MIRROR="https://cdn.jsdelivr.net/gh/Misfits980/HY-ENG@" 를 넣는다. MIRROR 도 swhash 칸 밖의 한 줄로 두어 시험이 바꿀 수 있게 한다.
② 새 함수 6개.
- ctype(r): 확장자로 형식을 고름. html=text/html;charset=utf-8 · js=application/javascript · json · css · webmanifest=application/manifest+json · png.
- sha16(buf): SHA-256 앞 16자리.
- mirrorOn(r): 미러를 써도 되는지. mirrorDead 아님 · TAG 있음 · HASH_FOR===VERSION · HASH[r] 있음 · crypto.subtle 있음.
- fromMirror(r, signal): fetch(MIRROR+TAG+'/'+r, {mode:'cors', credentials:'omit', signal}) → 404·403 이면 mirrorDead=true 하고 null · 그 밖의 실패도 null · arrayBuffer 지문이 HASH[r] 와 다르면 null · 맞으면 new Response(buf, {status:200, headers:{'Content-Type':ctype(r), 'X-HY-From':'mirror'}}).
- firstOk(list): 사파리 15 에서도 되게 Promise.any 대신 직접 만든 「먼저 성공한 것」.
- pull(u, wait=2500): 깃허브는 new Request(u,{cache:'no-cache', signal:A}) 로 바로 시작하고 res.clone().arrayBuffer() 로 다 받을 때까지 기다림. 깃허브가 실패하거나 wait 가 지날 때까지 못 끝내면 fromMirror 시작. 먼저 다 받은 쪽(미러는 지문이 맞을 때만)을 돌려주고 진 쪽은 abort. 깃허브가 먼저 다 받으면 미러는 아예 안 부름.
③ install: CORE 는 Promise.all(same(u)||pull(u)) 뒤 c.put. 하나라도 둘 다 실패하면 throw(지금처럼 설치 실패. 넣어 둔 것은 다음 설치 때 same() 로 다시 씀). index → 「./」 복사는 그대로. OPTIONAL 의 그림 아닌 것은 4개씩 같이 받고 실패는 건너뜀. 그림은 지금 그대로.
④ fetch 길: 화면·자료에서 저장본이 있을 때는 바꾸지 않음(3초/6초 경주). 저장본이 없고 mirrorOn 이면 pull 경주로 받고, 미러가 이기면 text/html Response 로 새로 만들어 VERSION 캐시(./index.html·./)에 넣음. 미러가 안 되면 지금처럼 got 스트리밍. 일반 길(js·css)도 저장본이 없고 HASH 에 있으면 pull.
⑤ LAZY 목록(설치는 안 하고 지문만): data/gcard·hsq·ppx·sva.json. 0-2 의 관리·시험지 파일도 여기 들어감.
⑥ swhash.py: lists() 가 LAZY 도 읽음 · block() 이 TAG 도 씀 · --check 는 TAG==VERSION 번호까지 …

- **고칠 파일**: sw.js · tools/swhash.py · .gitattributes
- **함수**: sw.js install 처리(119-134) · sw.js fetch 처리(150-222) · same()(110-118) · fresh()(99) · HASH 블록(104-107) · 새: pull · fromMirror · mirrorOn · firstOk · sha16 · ctype · mirrorDead · swhash.py lists() · compute() · block() · main()
- **새 시험**: tools/tests/mirror753.py (0-1b 에서 만듦)
- **넓힐 시험**: tools/tests/sw360.py — node 가짜 환경에서 pull(): 깃허브가 먼저 끝나면 미러 0번 · 깃허브가 실패하면 바로 미러 · 미러 지문이 틀리면 안 씀 · 404 뒤 mirrorDead · tools/tests/load752.py ⑦ — swhash --check 가 TAG 까지 확인
- **예상**: 2.5시간 · 220K 토큰 · **나누기**: 하위 에이전트 1명(sw.js·swhash·.gitattributes). sw.js 는 21KB 라 통째로 읽고 고쳐도 된다. 끝나면 0-1b 에이전트가 같은 가지에서 시험을 만든다(동시에 하지 말 것 — 같은 sw.js).
- **조심할 것**: 사파리 15: AbortSignal.timeout(사파리 16)·Promise.any 에 기대지 말 것(직접 만든 firstOk). crypto.subtle 은 https/localhost 에서만 됨 — 없으면 미러를 끔. c.addAll 이 「전부 아니면 하나도 안 넣기」였는데 하나씩 put 으로 바뀜 → 실패한 설치가 반쯤 찬 캐시를 남긴다(같은 이름이라 다음 설치 때 same() 으로 다시 써서 오히려 좋음. 하지만 activate 전에는 쓰이지 않는지 확인). 깃허브 응답은 지금처럼 지문을 보지 않고 받는다(지금 동작 그대로). 미러만 지문을 본다.

### 0-1b 느린 서버 + 두 번째 서버(가짜 미러) 시험

① slowsrv.py: 5번째 인자 --mirror(미러 모드)를 더한다.
- 경로 gh/<아무거나>@<태그>/<rel> 을 저장소 파일로 돌려줌.
- Access-Control-Allow-Origin:* 를 늘 붙임.
- .html 은 text/plain 으로 줌(jsDelivr 흉내).
- ctl: bad=1(내용 끝에 <!--bad-->) · all404=1(태그 없음) · hdr/bps/stall 그대로.
- _new 가 있으면 깃허브 서버와 같은 표시를 붙임.
- 깃허브 서버의 sw.js 는 ctl `_mirror` 값으로 MIRROR 줄을 늘 바꿔 줌 → 시험에서 진짜 jsDelivr 로 나가는 일 0. _new 에서는 TAG 도 v999 로 바꿈. .css 형식도 더함.
② 새 mirror753.py(load752 처럼 죽은 프록시 + host-resolver-rules · HY_BOOT_K=0.25):
- ⑧ SW 있음 · 새 버전 v999 · 깃허브 index.html 20KB/s · 미러 정상 → 12초 안에 hyeng-v999 캐시가 다 차고, index 끝이 <!--v999--> 이고, X-HY-From=mirror 이고, 미러 로그에 index.html 이 있음.
- ⑨ 미러 bad · 깃허브 보통 → 새 캐시는 깃허브 것(X-HY-From 없음).
- ⑩ 미러 all404 → 미러 요청은 한 번뿐 · 깃허브로 설치됨.
- ⑪ SW 있음 · 캐시만 지움 · 깃허브 index stall · 미러 정상 → booted · document.contentType=='text/html' · 15초 안.
- ⑫ HASH_FOR≠VERSION 흉내(sw.js 를 고쳐 줌) → 미러 요청 0번.
③ load752 ⑤의 「안 바뀐 파일」 목록에 0-2 새 파일을 더할 자리를 남김.

- **고칠 파일**: tools/tests/slowsrv.py · tools/tests/mirror753.py(새) · tools/tests/load752.py · tools/tests/run_all.py(FAST += mirror753)
- **함수**: slowsrv H.do_GET · mirror753 main · until() · served()
- **새 시험**: mirror753.py ⑧~⑫
- **넓힐 시험**: load752.py(TAG·MIRROR 줄이 바뀌어도 ①~⑦ 그대로 통과) · sw360.py
- **예상**: 2.5시간 · 200K 토큰 · **나누기**: 하위 에이전트 1명. 브라우저 시험은 한 번에 하나(CPU 4개를 다른 담당과 나눠 씀). mirror753 한 번에 3~4분으로 잡음.
- **조심할 것**: 두 서버는 주소(포트)가 달라 CORS 가 필요함 — 빠지면 SW fetch 가 opaque 가 되어 지문을 못 봄(그러면 미러를 안 쓰니 안전하지만 시험 ⑧이 실패). 진짜 jsDelivr 는 이 컴퓨터에서 못 열어 가짜 미러로만 확인됨 → 태그를 올린 뒤 사람이 확인(notes 참고). 흔들림 막기: 시간 기준은 넉넉히(12·15초).

### 0-2a 나누기 바탕: 옮기기 도구 · 필요할 때 받기(HYMOD) · 시험용 「다 미리 넣기」

① tools/split753.py(한 번 쓰는 옮기기 도구, 기록으로 남김). 줄 번호 대신 「const Admin = (function(){」~「})();」 처럼 이름표로 시작·끝을 찾아 덩어리를 js/<묶음>.js 로 옮김.
- 옮긴 파일 첫 줄은 "use strict".
- 대역(stub)이 있는 이름만 const→var 로 바꿈(var 는 다른 스크립트에서 다시 선언해도 오류 없음).
- CSS 는 cssmod 방식(그 묶음 JS 에만 나오는 class/id 로 된 규칙)으로 css/<묶음>.css 로 옮김.
- 같은 도구를 다시 돌려도 결과가 같게. 다른 단계의 계획이 index.html 줄 번호를 쓰므로 이름표 방식이 중요함.
② 메인 스크립트 맨 앞(7697 HY_BOOT.mark("main") 바로 뒤)에 HYMOD 를 넣음.
- need(k): deps 먼저 → fetch(f)(SW 저장본) → 지문을 HY_MODH[f] 와 비교 → 다르면 {cache:'reload'}로 한 번 더 → 그래도 다르면 「새 버전」 카드 · 실패는 0.7초·1.4초 쉬고 3번까지 → css 는 <style data-mod>, js 는 <script> 에 textContent + //# sourceURL=f 로 넣음 · done[k]=1.
- card(k,e): 못 받음 카드. GUARD.report('mod', …) 로 err.html 에도 남김.
- 0.4초 넘게 걸리면 「📦 준비 중」 작은 카드.
- HY_MODH_FOR 가 GAME_VER 와 다르면 지문을 안 봄(swhash 깜빡했을 때 · swcache 시험이 GAME_VER 를 바꿀 때).
③ 대역 자리: var 로 선언하고, 밖에서 바로 읽는 값(null·빈 함수)과 「받은 뒤 진짜를 다시 부르는」 함수만 둠. 예: open:()=>HYMOD.need('admin').then(()=>Admin.open()).
④ 시험용 미리 넣기: 메인 스크립트 끝에서 navigator.webdriver && !window.HY_LAZY 이면 document.write 로 모듈 <link>·<script src> 를 원래 자리(acct-sync.js 앞)에 넣음 → 410개 시험이 지금처럼 Admin.open() 을 바로 부를 수 있음. 진짜 나중 받기 길은 HY_LAZY=1 시험으로만 봄.
⑤ swhash.py: index.html 에 /* MODH:start */ const HY_MODH_FOR, HY_MODH={…} /* MODH:end */ 를 먼저 쓰고 그다음 sw.js HASH 를 계산(차례 중요) · --check 도 MODH 를 봄.
⑥ tools/gamesrc.py: read() = index.html + js/*.js + css/*.css 를 이어 붙인 글.
⑦ run_all 기본 검사에 더할 것: js/*.js 문법(node new Function) · swhash --check · tools/modcheck.py.
⑧ tools/modcheck.py: 첫 화면 코드에서 「모듈 이름.멤버」를 모아 대역에 그 멤버가 있는지 봄. 없으면 실패 → 나중에 누가 새로 불러도 잡힘.

- **고칠 파일**: tools/split753.py(새) · tools/gamesrc.py(새) · tools/modcheck.py(새) · tools/swhash.py · index.html(HYMOD·대역 자리·MODH 블록·끝의 미리 넣기) · tools/tests/run_all.py
- **함수**: HYMOD.need · get · put · card · done · swhash.py main() 에 MODH 쓰기 · run_all.py basic_checks()
- **새 시험**: tools/tests/split753.py 뼈대(0-2f 에서 채움)
- **넓힐 시험**: run_all.py 기본 검사(js 문법 · swhash --check · modcheck)
- **예상**: 3시간 · 300K 토큰 · **나누기**: 하위 에이전트 1명(다음 단계 모두가 이 도구를 씀). index.html 을 Edit 로 크게 고치지 말고 파이썬으로만(3.8MB). 끝나면 FAST 의 가벼운 것 몇 개(admin395 · battletest · study3)로 미리 넣기가 지금과 같은지 확인.
- **조심할 것**: script.textContent 로 넣은 코드는 오류 줄 번호가 sourceURL 로 보임(guard.js 기록 확인). document.write 는 파싱 중에만 됨 → 메인 스크립트 맨 끝 최상위에서만. 모듈이 중간에 오류가 나면 const 가 TDZ 로 남아 다시 넣을 수 없음 → 받기 실패(네트워크)만 다시 시도, 실행 오류는 카드만 보여 줌. MODH 를 index.html 에 쓰므로 swhash 를 한 번에 두 파일 고치는 순서(MODH → HASH)를 꼭 지킴.

### 0-2b 단어 자료 → js/words.js (같이 받는 파일)

① 옮길 것: 7713-9050(WORD_BANK·AUTO-WORDS·KO_ADD·koAdd·EMO_DROP·forEach) · 9169-9503(COURSE·COURSE.mv0/mv1/jl·Object.assign(COURSE)·READING·PH_WORLDS·PHONICS·PH_ORDER) · 18483 의 const COURSE_KO(Study 함수 밖, 맨 위로. 18485-18486 은 Study 에 남김) · 22972-23104(DEX_BASE·DEX_ALBUMS·DEX_ADD·AUTO-ALBUM).
② 파일 맨 끝에 try{ HY_BOOT.mark('words') }catch(e){}.
③ index.html: <head> 에 <link rel=preload as=script href=js/words.js> 를 넣고, 메인 <script> 바로 앞에 <script src=js/words.js onerror="window.HY_WORDS_BAD=1"> 를 넣음.
④ HY_BOOT where() 에 A.words==null → 「단어 파일(js/words.js)을 다 못 받음」 · HY_WORDS_BAD 면 바로 🔄 + 기록.
⑤ sw.js CORE 에 ./js/words.js.
⑥ 도구를 새 파일로: tools/words/sync.py(HTML → js/words.js, 겹침 검사는 gamesrc) · basic/build.py · basic/v6.py · wordcheck.py(--html 기본) · pic_audit.py · gram_mid651.py · check_gram.py · talk/checkb.py → gamesrc.read() 로 읽기.
⑦ 시험: v6test 는 js/ 도 복사 · datacheck 등 소스를 읽는 시험 확인.

- **고칠 파일**: js/words.js(새) · index.html · sw.js · tools/words/sync.py · tools/basic/build.py · tools/basic/v6.py · tools/wordcheck.py · tools/pic_audit.py · (+4)
- **함수**: HY_BOOT where()·tick() · Study 안 COURSE_KO 둘레(18482-18486) · sync.py render()·main()
- **새 시험**: split753.py ①: js/words.js 가 안 오면 🔄 · 기록 「단어 파일」
- **넓힐 시험**: load752.py: 새 경우 「js/words.js hang → 🔄·기록」 · ⑤ 안 바뀐 파일에 js/words.js · v6test.py · run_all basic(sync.py --check 가 words.js 를 봄)
- **예상**: 2시간 · 200K 토큰 · **나누기**: 하위 에이전트 1명(0-2a 바로 뒤). 도구 8개는 같은 고침(gamesrc.read) → 한 사람이 끝까지.
- **조심할 것**: words.js 가 첫 방문에 따로 한 번 더 받는 파일이 됨(깃허브 작은 요청도 10초 → 미리 받기(preload)로 index 와 같이 받게). 파일 순서가 바뀜(자료가 메인보다 먼저 돎) — 의존이 없음을 기계로 확인했지만 KO_ADD 를 쓰는 Study(18485)는 뒤에 돌아서 괜찮음. 사람이 단어를 손으로 고칠 곳이 바뀜 → README·sync.py 도움말 고치기.

### 0-2c 관리 화면·시험지·문법 화면 → js/admin.js · js/paper.js · js/gramui.js (+css)

① admin: Admin 29051-30542 + 선생님 도구 HyVc·HyChatT(25268-25327) · RosterMiss·StgPick(25409-25455) → js/admin.js + css/admin.css(약 55KB). deps=['cls','paper']. 버전 글씨 2초 누르기(30529-30537)와 ?admin(30538)은 첫 화면 코드로 옮겨 HYMOD.need('admin').then(()=>Admin.open()) 로. 대역 Admin={isOn:sessionStorage 'hyeng_admin_ok' 가 10분 안이면 true(지금 동작과 같게), open/_tab → 받고 다시 부름, close/redraw/paintRaid → 빈 함수}. 선생님 기기(Kid.teacher())는 첫 화면 8초 뒤 쉬는 틈에 미리 받기.
② paper: 24308-25094 → js/paper.js + css/paper.css(27KB). Paper.gmMis(24939, 6줄)는 첫 화면 Gram.mis 로 옮기고 Paper.gmMis=Gram.mis. 대역 Paper={open → 받고 부름}. HyHW.slip(25526) 맨 앞에 if(!HYMOD.done.paper) return HYMOD.need('paper').then(()=>this.slip(id)).
③ gramui: GramUI 21793-22034 · LifeUI 22081-22210 → js/gramui.js + css/gramui.css(22KB). 첫 화면에 남길 도구(Daily 30 이 씀): ruleCard·discCard·exRow·hl·E·plain·shuf → 새 GramCard 로 옮기고 GramUI 가 그것을 부름. 대역 GramUI={mode:null, key(){}, click → 받고 부름, start → 받고 부름, ruleCard:GramCard.ruleCard, shuf:GramCard.shuf} · LifeUI 도 같게.
④ sw.js: admin·paper 는 LAZY(아이 기기는 설치 때 안 받음), gramui 는 OPTIONAL.

- **고칠 파일**: js/admin.js(새) · css/admin.css(새) · js/paper.js(새) · css/paper.css(새) · js/gramui.js(새) · css/gramui.css(새) · index.html · sw.js · (+2)
- **함수**: Admin(IIFE)·return 30539 · 버전 글씨 길게 누르기 30529-30537 · Paper.open·gmMis · HyHW.slip(25521-25531) · GramUI.ruleCard·shuf·start·click·key · GNote.card(21775) · Life.opts(22050) · _stClick(22211-22265)
- **새 시험**: split753.py ②: HY_LAZY=1 → 처음엔 typeof Admin.open 이 대역 · 버전 글씨 2초 → js/admin.js·js/class.js·js/paper.js 를 받고 관리 화면이 뜸 · ③ js/admin.js 길을 한 번 끊으면 다시 받아 열림 · 3번 끊으면 카드+🔄 · ④ admin.js 내용을 바꿔 주면 「새 버전」 카드(코드는 안 돎)
- **넓힐 시험**: qa337.py·bd713.py·town406.py·fix706.py·spread374.py·audit_a_vhear_son.py → gamesrc.read() · adm735·adm728·admin395·tour738(관리 탭 전부)은 미리 넣기로 그대로 + tour738 을 HY_LAZY=1 로 한 번 · paper629·pp679·pp720·pdf674(시험지) · gram626·gram651·life626·life539(문법·생활)
- **예상**: 3.5시간 · 350K 토큰 · **나누기**: 하위 에이전트 1명이 split753.py 로 셋을 차례로 옮긴다(index.html 을 둘이 같이 고치면 부딪힘). 옮긴 뒤 시험 확인은 2명이 나눠도 됨(관리 / 시험지·문법).
- **조심할 것**: CSS 규칙 순서가 바뀜(모듈 CSS 가 핵심 CSS 뒤로) → 같은 세기의 규칙이면 이기는 쪽이 바뀔 수 있음 → 관리 6탭 × 390·820·1366 · 시험지 미리보기 · 문법 화면 사진을 전후로 비교. Admin 은 P1(관리 리뉴얼)에서 크게 고칠 곳 → 0-2 가 먼저 big753 에 합쳐져야 P1 이 js/admin.js 에서 일함. PIN 해시·시트 주소가 js/admin.js 로 옮겨 갈 뿐 공개 범위는 같음(보고에는 값을 적지 않음).

### 0-2d 수업 게임 묶음 → js/class.js (+css/class.css)

① 옮길 것: 26104-29041(BossLive·Arena·RaidStage·BtRace·Cls·Lob4·Raid·RaidTut·TvCast·RaidJoin·freeRoom·Board·BoardTV·BoardPad·MiniG·MG·B3·FlagRun·RunRace·Battle·클릭 처리 26196·26629·27010·27068·27139·29035) + css/class.css(약 163KB). sw.js OPTIONAL.
② 첫 화면에 새 hyEsc(t)를 넣음(Raid.esc 26641 과 똑같이). 대역 Raid={role:null, room:null, esc:hyEsc, now:()=>Date.now(), drawHost(){}, drawKid(){}} → Raid.esc 66곳은 고치지 않아도 됨.
③ 대역 값: Battle={role:null, join·reopen·setChar → 받고 부름, chRow:()=>''} · Board={o:null, setup → 받고 부름} · BoardTV={cfg:null, room:null} · BoardPad={room:null} · B3={R:null} · RunRace={frame(){}, done(){}} · RaidJoin={open → 받고 부름} · BossLive={on:()=>false} · RaidStage·Cls·Lob4·TvCast·TvRoom·LiveRoom=빈 대역(modcheck 가 멤버를 맞춤).
④ 주간 보스(WeekBoss)는 첫 화면에 남기고 open() 맨 앞에 if(!HYMOD.done.cls) return HYMOD.need('cls').then(()=>this.open(...arguments)). banner 는 그대로.
⑤ 첫 화면에서 바로 읽는 곳은 대역 덕에 고칠 필요 없음: 15373 그리기 반복 · HY_NETTAG 25636-25642 · safeNow 31994-31995(typeof 그대로 됨).

- **고칠 파일**: js/class.js(새) · css/class.css(새) · index.html · sw.js · acct.js(591 RaidJoin.open — 대역이라 고칠 필요 없음 · 확인만)
- **함수**: Raid.esc→hyEsc · WeekBoss.open(24084) · loopBody 15373 · HY_NETTAG(25636) · safeNow(31988) · menu 'join'(16244)·Board.setup(16248)·[data-raidjoin](22229)
- **새 시험**: split753.py ⑤: HY_LAZY=1 → 메뉴 「수업 게임 들어가기」 → js/class.js 를 받고 RaidJoin 창 · ⑥ 주간 보스 배지 누르기 → 받은 뒤 보스 화면 · ⑦ 첫 화면 30초 동안 ReferenceError 0
- **넓힐 시험**: battletest·raidtest·raid2test·classtest·board424·board428·board440·tv433·tv447·bt657·rdpad666·btpad665·bd668·bd713·cls656·cls738·lob738·flagtest·wbtest·weektest·boss392·raid392(미리 넣기로 그대로 통과) · perf738.py(HY_LAZY=1 로 재고 배틀·레이드 전에 await HYMOD.need('cls'))
- **예상**: 4시간 · 400K 토큰 · **나누기**: 하위 에이전트 1명(옮기기·대역), 그 뒤 시험 확인 2명(레이드·배틀 / 보드·TV). 0-2c 가 끝난 뒤(같은 index.html).
- **조심할 것**: 수업 중 새 버전이 깔리면 옛 화면이 새 class.js 를 받을 수 있음 → MODH 지문으로 막고 「새 버전」 카드(아이가 🔄 한 번). 아이가 수업 게임에 들어갈 때 SW 저장본이 없으면(첫 방문) 받는 시간만큼 늦음 → 「⚔️ 수업 게임 준비 중」 카드. 레이드·배틀 기기 이름표(HY_NETTAG)는 대역으로 빈 값 → 기록에 빈칸이 생길 수 있음(받은 뒤엔 정상).

### 0-2e 남은 CSS → css/hy.css (같이 받는 파일)

① 0-2c·0-2d 뒤 남은 핵심 CSS(약 560KB · gzip 약 134KB)를 css/hy.css 로 옮김. <head> 에 <link rel=stylesheet href=css/hy.css onerror="window.HY_CSS_BAD=1">(guard.js·emoji-dom.js 바로 뒤) · <style> 자리는 비움.
② HY_BOOT: HY_CSS_BAD 거나 getComputedStyle($('loading')).position!=='fixed' 이면 곧바로 🔄 + 기록 「켜기 멈춤: 모양 파일(css/hy.css)을 못 받음」.
③ sw.js CORE 에 ./css/hy.css.
④ 첫 화면이 그려지는 때는 지금과 같거나 빠름. 지금도 830KB CSS 가 HTML 맨 앞이라 다 받아야 로딩 화면이 뜨는데, 이제는 HTML 과 같이(병렬로) 받음.

- **고칠 파일**: css/hy.css(새) · index.html · sw.js
- **함수**: HY_BOOT where()·tick()
- **새 시험**: split753.py ⑧: css/hy.css 404 → 🔄·기록 「모양 파일」
- **넓힐 시험**: load752.py ⑤(안 바뀐 파일에 css/hy.css) · sw677.py(첫 화면 글꼴 링크가 막지 않음 — 새 link 와 같이) · screens·uitest·fixedscan·ipadtest(화면 사진 비교)
- **예상**: 2.5시간 · 250K 토큰 · **나누기**: 하위 에이전트 1명. 화면 사진 비교는 tour738 전후(8가지 크기)로.
- **조심할 것**: CSS 파일이 받다가 멈추면(끊김) 흰 화면 — 지금도 HTML 의 CSS 부분에서 끊기면 같음(load752 ①은 2MB 에서 끊음 → 숫자를 바꿔 CSS 파일 자체 hang 도 시험). 화면 사진에 작은 차이가 나면 규칙 순서부터 의심.

### 0-2f 시험 · 전후 숫자 · FAST

① split753.py 를 채움.
- index.html 크기·gzip 출력(목표 비교).
- HY_LAZY=1 경로 ①~⑧.
- 모든 js/·css/ 가 sw.js 목록과 MODH 에 있음.
- 모듈마다 「밖에서 부르는 이름 ⊂ 대역」(modcheck).
② perf738.py: 브라우저를 죽은 프록시로 띄움(규칙) · HY_LAZY=1 init · admin/battle/raid 앞에 await HYMOD.need. readyS·longMs·main/ready 표시를 전후로(지금 4.19/4.25초).
③ tour738 을 HY_LAZY=1 로 한 번 더(관리 탭 전부).
④ FAST 전체: HY_WORKERS=2 HY_HEAVY=1 run_all.py + mirror753 + load752. 실패하면 혼자 다시.
⑤ 첫 방문에 받는 양(index+words+css) · 새 버전 때 다시 받는 양(어느 파일이 바뀌었나)을 slowsrv 로그로 셈.

- **고칠 파일**: tools/tests/split753.py · tools/tests/perf738.py · tools/tests/tour738.py(HY_LAZY 옵션) · tools/tests/run_all.py(FAST += split753, mirror753)
- **함수**: perf738 main() · split753 main()
- **새 시험**: split753.py
- **넓힐 시험**: perf738.py · tour738.py · run_all.py FAST
- **예상**: 4시간 · 250K 토큰 · **나누기**: 하위 에이전트 1명. FAST 전체는 다른 담당과 겹치지 않을 때 2~3시간 한 번.
- **조심할 것**: 미리 넣기(webdriver) 때문에 FAST 가 다 통과해도 진짜 나중 받기 길이 깨질 수 있음 → split753·tour738(HY_LAZY) 이 그 길을 지킴. 흔들림이 새로 보이면 「같이 돌 때만」으로 따로 적기.

### 0-2g (선택 · 질문 ④) 달리기 함정·바위·문지기 → js/run.js

§9 함정 12052-14094 · §10 바위 14095-14378 · §BOSS 16602-17536(약 218KB)을 startGame() 때 받기.
- startGame 맨 앞에 if(!HYMOD.done.run) return HYMOD.need('run').then(()=>startGame()).
- 대역 Hazards={clear(){}, update(){}, list:[], _glowTex:null} · Boss·Chapter·TrapTip·Rocks 등은 modcheck 로 맞춤.
- 첫 화면 문(Attract)이 함정 코드를 쓰는지 먼저 확인.
- 이것까지 하면 약 1.43MB · gzip 약 489KB(흉내).

- **고칠 파일**: js/run.js(새) · index.html · sw.js
- **함수**: startGame(17560) · onResize(10539·10555 Hazards.clear) · loopBody(15371-15442) · spawnSet(11673) · judge(11921) · Attract(14760)
- **새 시험**: split753.py ⑨: HY_LAZY=1 로 달리기 시작 → js/run.js 를 받고 판이 돎
- **넓힐 시험**: runfix·shortrun·stagetest·bosstest·slimetest·zone371·gate370·tower 시험들 · runsweep(SLOW)
- **예상**: 4시간 · 400K 토큰 · **나누기**: 하위 에이전트 1명. 0-2f 숫자를 본 뒤 질문 ④ 답에 따라.
- **조심할 것**: 달리기 코드는 그리기 반복·판정·첫 화면 연출과 얽혀 있음(Hazards 를 밖에서 54줄이 부름) → 대역이 빠진 멤버 하나로 첫 화면 오류가 남. 계획의 두 배가 넘으면 멈추고 숫자만 보고.

<details><summary>잰 것 (9)</summary>

- **index.html 크기** — 3,793,899바이트 · 32,035줄 · gzip -9 1,190,267B(약 1,163KB) · gzip -6 1,195,682B(깃허브 페이지에 가까운 값)
- **index.html 덩어리 표(줄 범위 · KB · gzip KB)** — CSS 43-7147 827.4/191.9 · 머리+body+켜기 ~42/14 · WORD_BANK 7713-9000 123.1/34.8 · WORD_BANK push(AUTO) 9001-9007 77.5/22.1 · KO_ADD 등 9008-9168 15.5/7.3 · COURSE·READING·PH_WORLDS 9169-9503 54.7/25.6 · §6 SCENE 76.0/27.3 · §9 함정 12052-14094 136.9/41.0 · §11 플레이어·루프·소리·HUD 148.5/52.7 · §BOSS 16602-17536 66.1/22.6 · VS·gameOver·NEWS 76.5/28.6 · Study 18423-19912 228.9/86.0(COURSE_KO 29.5) · StudyUI 20147-21688 223.6/72.9 · 문법·생활 21689-22210 73.6/24.5 · DEX 22975-23104 48.5/18.1 · Dex·FB·Kid·HyBoss 130.7/44.6 · WeekBoss 31.2/11.5 · Paper 24308-25094 131.8/46.5 · HyExam 26.0/9.5 · 선생님·숙제·미션 25263-26103 116.9/40.4 · 레이드 묶음 26104-27167 150.5/53.6 · 수업판 27168-29041 285.4/97.9 · Admin 29051-30542 254.7 …
- **CSS 를 묶음별로 나누면** — 관리 55KB · 수업(레이드 포함) 163KB · 시험지 27KB · 문법 화면 22KB · 핵심 약 492KB(규칙) + 주석·빈칸 약 68KB
- **밖에서 바로 부르는 곳(대역이 필요한 곳)** — Admin 5줄(모두 try) · Paper 6(2줄 try 없음) · 문법 화면 15 · 선생님 도구 11 · 수업판만 50 · 레이드 묶음 158(그중 Raid.esc 66) · 주간 보스 8 · 함정 54 · 문지기 묶음 57 · Daily30 283(이번엔 안 나눔)
- **나누기 흉내 — 남는 index.html** — 지금 3705/1163KB → 자료만 3365/1045 → +관리·시험지·문법·수업판 2383/745 → +레이드 2205/689(S2', 주간 보스는 남김) → +CSS 전부 밖 1645/556(S3'') → +달리기 함정·바위·문지기 1426/489(S4'). 참고: Daily30 까지 옮기는 경우 1543/484(CSS 안)
- **JS 주석 몫(0-3 참고)** — 메인 JS 2,835KB 중 주석 약 427KB(15%) · 주석을 빼면 gzip 957→764KB(약 193KB 줄어듦) — 0-3 담당과 나눌 숫자
- **저장소 크기(jsDelivr 50MB 한도)** — git 파일 14,687개 · 248.4MB(tools 173.8 · assets 47.7 · audio 10.2 · data 8.7 · index 3.6 · proto 2.1) · 전체 tar.gz 122.3MB → 한도를 넘음. tools/assets/audio/docs 를 빼면 파일 73개 · tar 17.6MB · tar.gz 6.3MB
- **jsDelivr 제약(웹에서 찾음)** — 깃허브 패키지는 50MB 넘으면 지원 안 함(넘으면 403) · 한 파일 최대 크기·파일 수·패키지 크기 한도가 있음(숫자는 공개 안 됨 → 한 파일 20MB 쯤으로 짐작) · 저장소 파일 수는 권장 10,000(자주 받는 것) · 소프트 한도 100,000 · HTML 은 text/plain 으로 줌(그래서 우리가 text/html 로 새로 만듦) · CORS 는 Access-Control-Allow-Origin:*(짐작 · 널리 알려짐) · @태그 파일은 오래(사실상 영구) 저장하고, 태그를 옮겨도 옛것을 줄 수 있음(짐작 · 지문이 막아 줌) · export-ignore 를 따르는지는 확인 못 함(짐작: 깃허브 압축본을 받는다면 따름)
- **첫 화면까지(perf738 의 start 만 · 지금 v752)** — readyS 4.19초 / 4.25초 · 긴 작업 합 2,018 / 2,263ms(가장 긴 것 796 / 750ms) · HY_BOOT.at: main 689 / 812ms · ready 1,052 / 1,043ms · three 1,122 / 1,084 · done 2,808 / 2,962ms · JS 메모리 15.2MB · 오류 0 (결과 plan/P0a/first753_v752.json)

</details>


<details><summary>규칙과 부딪힐 수 있는 것 (9)</summary>

- 진짜 jsDelivr 는 이 컴퓨터에서 못 엶 → 모든 시험은 로컬 가짜 미러(slowsrv --mirror)로만. 시험에서 SW 가 진짜 cdn.jsdelivr.net 으로 나가지 않게 slowsrv 가 sw.js 의 MIRROR 줄을 늘 로컬 주소로 바꿔 주고, 브라우저는 죽은 프록시와 host-resolver-rules 로 띄운다
- git 태그 v753 을 올리는 것은 사람이 함(P7 ④ · main 보다 먼저 · 옮기지 않기). 에이전트는 태그를 만들지도 push 하지도 않음. .gitattributes 는 저장소 파일이라 고쳐도 되지만 ZIP 다운로드에 영향이 있어 질문으로 올림
- perf738.py:41 이 죽은 프록시 없이 브라우저를 띄움 → 그대로 돌리면 규칙 위반. 이번 측정은 따로 만든 first753.py(죽은 프록시)로 함 · 0-2f 에서 perf738 을 고침
- 사파리 15: 새 sw.js·HYMOD 는 Promise.any·AbortSignal.timeout·structuredClone·Array.at 을 쓰지 않음(직접 만든 firstOk · setTimeout+abort) · 새 CSS(로딩·못 받음 카드)는 :has()·color-mix() 를 쓰지 않음 · crypto.subtle 은 https/localhost 에서만 → 없으면 지문을 안 보고 미러를 끔
- 아이 화면 글: 「준비 중」·「못 받았어요」·「새 버전이 왔어요」 카드는 받기가 늦거나 실패할 때만 뜸(매일 뜨는 공지 창 아님) · 「생일」 같은 금지 글자 없음
- 옮기는 코드(Admin 의 PIN 해시·시트 주소 · PAD_OWN0 같은 주석의 아이 이름)는 새 파일로 그대로 옮겨질 뿐. 보고·시안·시험 출력에는 값이나 실명을 적지 않음(별명만)
- CSS 규칙 순서가 바뀌어 화면이 달라질 수 있음 → tour738 8가지 크기 전후 사진 비교. 시안에 없던 큰 화면 변경이 나오면 멈추고 묻기
- 다른 단계(P1 관리 리뉴얼 · P2 버그 · P0b 정리 등)의 계획은 index.html 줄 번호 기준임 → 0-2 뒤에는 js/admin.js · js/class.js 등으로 옮겨 감(이름으로 다시 찾기)
- git: 계획 단계에서 커밋·push·stash 없음 · 저장소 파일은 하나도 고치지 않음(git status 깨끗함을 확인)

</details>


<details><summary>이 단계 질문과 기본값 (8)</summary>

- **jsDelivr 50MB 한도 때문에 저장소에 .gitattributes 를 더해 tools/ assets/ audio/ docs/ 를 「압축본에서 빼기(export-ignore)」로 해도 될까요? (깃허브의 「ZIP 다운로드」에도 이 폴더가 빠집니다)** → 기본: 넣음. 태그 v753 을 올린 뒤 사람이 https://cdn.jsdelivr.net/gh/Misfits980/HY-ENG@v753/sw.js 를 한 번 열어 200 이 나오는지 봄. 403 이면 미러는 저절로 꺼지고 깃허브만 씀  
  _까닭_: 저장소가 248MB(압축 122MB)라 그대로면 jsDelivr 가 403 을 줘서 미러가 전혀 동작하지 않음. 빼면 17.6MB
- **export-ignore 를 해도 jsDelivr 가 403 을 주면, 게임 파일만 담은 작은 미러 저장소(예: HY-ENG-cdn)를 따로 둘까요?** → 기본: 이번엔 안 함(미러가 꺼져도 지금과 같음) · 403 이 나오면 다음에 정함  
  _까닭_: jsDelivr 가 압축본(export-ignore)을 쓰는지는 이 컴퓨터에서 확인할 수 없음(짐작)
- **미러를 언제 시작할까요? 깃허브가 2.5초 안에 다 못 주면 / 처음부터 둘 다** → 기본: 2.5초(깃허브가 빠르면 미러는 안 부름)  
  _까닭_: 처음부터 둘 다 받으면 학원 와이파이 데이터가 두 배가 됨
- **index.html 1.5MB·gzip 500KB 목표: 기본 단계(자료·관리·시험지·문법·수업 게임·CSS 밖으로)까지 하면 약 1.64MB·556KB입니다. 목표 아래로 가려면 달리기의 함정·바위·문지기도 나중에 받아야 합니다(약 1.43MB·489KB · 위험 큼). 어디까지 할까요?** → 기본: 기본 단계 + 0-3 정리 뒤 숫자를 재 보고, 그래도 넘으면 0-2g(달리기)를 시도. 시험 실패가 늘거나 계획의 두 배가 넘으면 되돌리고 숫자만 보고  
  _까닭_: 달리기 코드는 그리기 반복·판정과 얽혀 있어 대역이 하나만 빠져도 첫 화면 오류가 남
- **핵심 CSS(약 560KB)를 css/hy.css 로 빼도 될까요?** → 기본: 뺌(HTML 과 같이 받아 첫 화면이 그려지는 때는 지금과 같거나 빠름 · 안 오면 🔄·기록)  
  _까닭_: 지금도 CSS 830KB 를 HTML 맨 앞에서 다 받아야 로딩 화면이 뜸. 파일로 빼면 버전이 바뀌어도 CSS 가 그대로면 다시 안 받음
- **관리 화면·시험지 파일을 아이 기기도 미리 받아 둘까요? (서비스 워커 OPTIONAL) 아니면 선생님이 열 때만 받을까요? (LAZY)** → 기본: 관리·시험지 = 열 때만(LAZY · 선생님 기기는 첫 화면 8초 뒤 미리) · 수업 게임·문법 화면 = 미리(OPTIONAL)  
  _까닭_: 관리 화면은 P1 에서 버전마다 바뀌어 아이 패드 수십 대가 매번 약 81KB(gzip)를 다시 받게 됨
- **시험은 기본으로 「모듈 다 미리 넣기」(navigator.webdriver 일 때)로 돌리고, 진짜 나중 받기 길은 split753·tour738(HY_LAZY=1)로만 볼까요?** → 기본: 예(시험 410개를 안 고쳐도 됨 · Battle.CHEST 와 같은 방식)  
  _까닭_: Admin.open() 다음 줄에서 바로 Admin._tab() 을 부르는 시험이 많음(Admin 54개 · Battle 34개 · Paper 22개)
- **perf738.py 가 죽은 프록시 없이 브라우저를 띄웁니다(규칙과 다름). 0-2f 에서 고쳐도 될까요?** → 기본: 고침(route 가 바깥을 막고 있어 숫자는 그대로)  
  _까닭_: BRIEF 의 「Playwright 는 반드시 죽은 프록시」 규칙

</details>


## P0 ② 안 쓰는 코드 · My Town 가볍게 (0-3 · 0-4)  — 약 17시간 · 1,300K 토큰

0-3(안 쓰는 코드)과 0-4(My Town 가볍게)의 계획이에요. 저장소는 한 글자도 고치지 않았고, 표·측정 스크립트·결과는 plan/P0b/ 폴더에만 두었어요.
0-3: 표를 만들어 보니 「확실히 안 쓰는 것」은 생각보다 적어요. 저택 탈출 이름 2곳, sw.js 목록의 안 쓰는 그림 11개(약 274KB), 옛 섬 v4(?v5=0 · 약 12~15KB), 안 부르는 함수·메서드 약 4.5KB, 안 쓰는 CSS 후보(38KB 중 확인되는 만큼)예요. 지워도 index.html 은 20~40KB(1% 안팎)만 줄어요. 큰 크기 줄이기는 0-2(나누기)에서 해야 해요.
예전 공용 패드 묶음은 지우지 않아요. 위치 목록과 6단계 지울 순서만 적었어요. 다 지우면 index.html 은 약 35~45KB, house.html 은 약 12KB, 시험은 35개 안팎이 줄 거예요(짐작).
0-4: 바꿀 일은 넷이에요. ① 옛 기기(가볍게 2단계 이상)에서 친구와 섬 위의 나를 낮은 도형으로 그리고, 6칸 넘게 먼 친구는 테두리를 빼요. ② go() 한 곳에서 지금 없는 곳을 장면에서 떼어요. ③ 가림 검사와 이름표는 아무것도 안 움직이면 건너뛰어요(0.5초·1초마다는 무조건 함). ④ 오락실 파일(643KB)은 오락실에 들어갈 때 받고, 섬이 뜬 뒤 쉬는 틈에 미리 받아요. 받기에 실패하면 「다시」 카드가 나와요. ?lite=0 이면 모두 꺼져요.
옛 아이패드 흉내로 지금 숫자를 쟀어요. 친구 10명이면 그리기 107→233번, 삼각형 19만→37만 개, 한 프레임 JS 32→42ms예요. 페이지 안에서 바꿔 본 시험에서는 친구 삼각형 −63%, 가림·이름표 시간 −66%, 받는 JS −30%가 나왔어요. 장면 떼기는 들쭉날쭉해서 세 번씩 다시 재고 정해요.


<details><summary>지금 코드에서 확인한 것 (23)</summary>

- 마을·섬 친구(VLN)는 0.25초마다 위치를 쓰고 가까운 20명을 그림(2단계 10명 · 3단계 6명). 친구 모습은 보통 도형 buildAvatar 로 만들고, 낮은 도형(buildAvatarLo)은 쓰지 않음 — `proto/house.html:2838 VLN · 2867 vlSend · 2870 vlTick · 2872 near.slice(PLV()) · 2875 buildAvatar · 2880 lerp`
- 낮은 도형 스위치가 이미 있음: GEO_LO 가 켜진 동안 rbox·cyl·sph 조각 수를 줄임(삼각형 약 ⅓). 쓰는 곳은 컬러팡 옛 기기(mg-card.js:113) 하나뿐 — `proto/house.html:832~835 GEO_LO·buildAvatarLo · 836 rbox · 851 cyl · 852 sph`
- 아바타 테두리 = 뒤집은 껍데기 조각(tp(...,ol) → userData.ol). avBake 로 합친 뒤에도 합친 조각에 userData.ol=true 가 남음. 화면 전체 테두리(TOON.edge)는 1단계부터 이미 꺼짐 — `proto/house.html:1998 tp() · 2079 ol 그림자 끔 · 2091~2109 avBake(mm.userData.ol) · 795 TOON.edge · 4875 perfApply`
- 내 아바타는 makeHero() 하나에서 만듦(옷 바꾸기 openAv/closeAv 때 다시 만듦). 섬에 들어가고 나가는(go) 때는 다시 만들지 않음. 사진관은 자기 아바타를 따로 보통 도형으로 만듦 — `proto/house.html:2997 makeHero · 3000 buildAvatar(av) · 4224~4228 openAv/closeAv · proto/town-fac.js:389 openPhoto · 402 buildAvatar`
- 가볍게 단계 = GUARD.lv(0~3 · localStorage hyeng_perf_lv · 3초 평균 40ms 넘으면 한 단계 올림). 옛 아이패드(사파리 15 이하 OLDDEV)는 처음부터 2단계. ?perf=0 이면 0단계 — `guard.js:120~131 · proto/house.html:760 PLV · 763 OLDDEV · 764 PERF_FLOOR · 709 LOW`
- go()는 장소를 바꿀 때 visible 만 끔(roomG·yardG·villageG·mineG·towerG·ISLE.G). 장면에서는 떼지 않아서, 그릴 때마다 숨은 묶음까지 행렬 계산을 함(섬에 있을 때 1,673개) — `proto/house.html:4139 go() · 4143 [...].forEach(g=>g.visible=g===place.g) · 882·1357·2151·2209·2260 scene.add · proto/isle.js:14 ISLE.G`
- visible 을 '지금 여기인지'로 보는 코드가 있음 → 떼더라도 visible 은 그대로 맞춰야 함 — `proto/house.html:1348 roomTick(!roomG.visible) · 3544 라디오 · 4565 updOcclude(!g.visible) · proto/isle-vil.js:182 · proto/isle-guest.js:71`
- TOON.scan 은 30프레임마다 scene 전체를 훑어 새 재질을 툰으로 바꿈 → 뗐던 묶음을 다시 붙이면 첫 0.5초는 툰이 아닐 수 있음(붙일 때 TOON.scan(g) 필요) — `proto/house.html:4821 근처 T.draw(++T.n%30===1 → T.scan()) · T.scan(root)`
- 가림 검사는 0.1초마다 나·말 거는 NPC 쪽 광선 2~3개를 쏨(섬은 격자 OCC). 이름표(updLabels)는 그린 프레임마다 모든 이름표를 화면 좌표로 바꾸고 겹침을 계산. 둘 다 아무것도 안 움직여도 돎 — `proto/house.html:4527 occRc·occT · 4531 OCC · 4565~4573 updOcclude · 4611 LBL · 4613 drawLabels · 4620~4640 updLabels · 4878 loopBody(4885 vlTick · TOON.draw 뒤 …`
- 오락실 9개 파일(mg-ui·arena·grid·card-art·card·draw·fruit·c4·sport = 642,922B)을 house.html 이 처음부터 <script> 로 모두 받음. 게임은 MG.reg 로 붙음 — `proto/house.html:4921~4930 · proto/mg-core.js:15 reg · 각 파일 끝 MG.reg(mg-arena.js:1139 · mg-grid.js:476 · mg-card.js:570 · mg-draw.js:595 · mg-fruit.js:233 · mg- …`
- 섬이 게임 집을 지을 때와 이름표를 붙일 때 GM[k](게임 코드)가 있어야 함 → 나중에 받으려면 mg-core 에 이름·아이콘 표(META)가 있어야 함. 들어가기 = lobby(k) → enter(k) — `proto/mg-core.js:216 GATES · 221 build(GM[g.k]) · 302 labels(d.ic·d.nm) · 196 lobby · 146 enter · 454 내보내기 · proto/isle.js:913 MG.build · 1098 MG.labels · proto …`
- 게임 파일은 모두 (function(){…})() 로 싸여 있어 받는 차례만 맞추면 됨: mg-ui(window.PUI)가 먼저, 컬러팡은 mg-card-art(window.CPA)가 먼저. PUI 는 오락실 게임만 씀(SHOPUI 와 다름) — `proto/mg-ui.js:8·194 · proto/mg-card-art.js(window.CPA) · proto/mg-arena.js:7`
- FAST 시험 36개가 MG.GM·MG.enter·MG.lobby·PUI·CPA·CPF 를 페이지가 켜지자마자 바로 씀 → 나중에 받기를 하면 시험 쪽 대비가 필요함 — `tools/tests: arc718 arena598 arena599 arena730 arena731 arena747c arena750 bowl638 bowl729 bowl731 bowlco731 c4637 card634 cook747 cp740 draw635 dw719 dw740 fix …`
- mtperf.py 는 죽은 프록시 없이 브라우저를 띄움(지킬 것과 부딪힘). TOON 은 const 라 window.TOON 으로 감싸지 않아 'TOON.draw(그리기)' 시간이 잡히지 않음. 친구 넣기 기능도 없음. perf738·tour738·lite714 도 프록시 없음 — `tools/tests/mtperf.py:62 launch · WRAP wrapO(window.TOON,…) · tools/tests/perf738.py:41 · tour738.py:40 · lite714.py:26`
- 옛 아이패드 흉내 lite714 는 아바타 그림·그리기 수를 확인함 → 섬 위 낮은 도형 나를 넣으면 기대값을 다시 봐야 함 — `tools/tests/lite714.py:53(섬 그리기 140 아래) · 74(나 30번 이하) · 80~96(아바타 합침·그림 같음)`
- 하늘 타워 친구(TWN)도 같은 buildAvatar 로 그림(이번 범위 밖 · 한 줄로 같이 바꿀 수 있음) — `proto/house.html:2783 TWN · 2810 buildAvatar`
- 저택 탈출 코드는 v738 에 이미 빠졌음. 남은 것은 Use 이름표 NM.esc 와 주석 한 줄. 시트 칸 「저택 탈출(분)」은 옛 기록용 — `index.html:28606 · 25633 · 26560 · server/Code.gs:219 · tools/tests/gs_use654.js:34`
- 옛 섬 v4 는 ?v5=0(기기에 기억)으로만 켜짐. ISLE_MAP 은 window.ISLE_MAP5 가 있으면 그것을 씀. 옛 섬에서만 도는 FAST 시험 3개(farm580·yguide586·polish576) + yqa580. 친구 방 경로 /hy/day/il — `proto/isle-map5.js:9~13 · proto/isle-map.js:4 · tools/tests/run_all.py:47·52 V4_ONLY · harness.py:29~30 HY_V4 · proto/house.html:2839 vlNetPath · 1376 PLOTV5`
- sw.js OPTIONAL 에 있는데 부르는 곳이 없는 그림 11개(동적 이름까지 확인): rv-chest 3 · sign-day 3 · ic-target · ic-sleep · stone-g1 · stone-y1 · world-ice — `sw.js:58~61 · 64 · 79 · index.html:7700 AP() · 19913~19914 IC_EMO/ic() · 4714~4730 stone CSS`
- Kenney 모델 suburb·food·holiday·blasterx(약 2.65MB)는 저장소에만 있음. sw 목록에 없고 KK.load 도 안 함 → 아이 기기 영향 0 — `assets/town/kk · tools/kk/README.md:8~11 · KK.load: proto/isle.js:1002 · house.html:876·4794·4814·4856·4866 · mg-arena.js:392`
- 예전 공용 패드 묶음 위치(지우지 않음) — `index.html:23418 Kid(shared 23423) · 23526 Gift · 23636~23645 PAD_OWN0·padAutoOwner · 24016~24070 KidPick · 30450~30453 설정 패드 주인 · 31340 · Kid.shared() 42곳 · pr …`
- rpg.html(254KB 「수정 왕국 모험 시험판」)은 어디에서도 링크가 없음. 🎤 따라 말하기(Speak · v650)는 지금도 새 단어 카드에 보임(사용자 원칙과 부딪힘) — `rpg.html · index.html:19916 Speak · 20774 · 21149~21150`
- 주석은 고루 퍼져 있음: /* */ 약 403KB + // 약 90KB. 1.2KB 넘는 덩어리는 7개(9.8KB)뿐 → 손으로 지울 큰 덩어리가 없음 — `index.html 전체(재기: plan/P0b 에서 정규식으로)`

</details>


| 번호 | 할 일 | 시간 · 토큰 |
|---|---|---|
| P0b-1 | 0-3 안 쓰는 코드 표 확정 (지우기 전) | 1.5h · 150K |
| P0b-2 | 0-3 확실히 안 쓰는 것 지우기 (작은 것) | 2h · 180K |
| P0b-3 | 0-3 옛 섬 v4 지우기 (시험을 먼저 옮긴 뒤) | 3h · 260K |
| P0b-4 | 0-4 ?lite 스위치 + 친구·나 낮은 도형 + 먼 친구 테두리 빼기 | 2h · 150K |
| P0b-5 | 0-4 go() 한 곳에서 지금 없는 곳 장면에서 떼기 | 1.5h · 90K |
| P0b-6 | 0-4 가림 검사 · 이름표 = 안 움직이면 건너뜀 | 1.5h · 90K |
| P0b-7 | 0-4 오락실 게임 파일 나중에 받기 + 미리 받기 + 「다시」 카드 | 3h · 220K |
| P0b-8 | 0-4 재기 도구(mtperf 넓히기) · 전후 숫자 · 10% 기준 판정 | 2.5h · 160K |

### P0b-1 0-3 안 쓰는 코드 표 확정 (지우기 전)

plan/P0b 의 dead_scan.py · dead_methods.py · css_scan.py · sw_assets.py 를 tools/deadscan753.py 하나로 합쳐 저장소에 넣어요(읽기만 하는 도구). 동적 이름 걸러내기를 더해요: CSS 'sk-'·'lv-'·'ar-'·'t-'·'g-' 같은 접두 + 문자열을 이어 붙인 것, AP() 접두, ic() 이름표, TrapArt.names. 후보마다 grep 으로 data-*·Object.assign·tools/tests·server 까지 한 번 더 봐요. 결과 표(위치·줄 수·부르는 곳 0개 근거·분류 5가지)를 big753 보고서(tools/audit/BIG753_<날짜>.md)의 0-3 절에 붙여요. 출발점은 plan/P0b/dead_table.tsv 와 pad_list.tsv 예요.

- **고칠 파일**: tools/deadscan753.py(새로) · tools/audit/BIG753_<날짜>.md(0-3 절)
- **함수**: 
- **새 시험**: deadscan753.py 자체가 「확실히 안 씀」 목록을 다시 만들어 보고 0개인지 확인(지운 뒤) — FAST 에는 안 넣음(도구)
- **예상**: 1.5시간 · 150K 토큰 · **나누기**: 하위 에이전트 1명(읽기만). CSS 후보 417개는 둘로 나눠(앞·뒤 반) 2명이 같이 봐도 됨
- **조심할 것**: 문자열로 만든 클래스·아이디를 놓치면 화면이 깨짐 → CSS 는 「동적 접두 없음 + 시험 tour738 화면 전후 같음」인 것만 지움. index.html 3.8MB 라 통째로 읽지 말고 grep·줄 범위만

### P0b-2 0-3 확실히 안 쓰는 것 지우기 (작은 것)

① 저택 탈출 이름: index.html:26560 NM 의 esc:"🏚 저택 탈출" 를 빼고, 25633 주석에서 「esc 저택 탈출 ·」을 뺌. server/Code.gs:219 시트 칸은 남김(옛 기록). ② sw.js OPTIONAL 에서 그림 11개를 뺌: 58~61 rv-chest-open/sleep/empty · sign-day/-ready/-done · ic-target · ic-sleep, 64 stone-g1 · stone-y1, 79 world-ice. 그다음 python3 tools/swhash.py 를 돌림. 그림 파일을 지울지는 정할 것. ③ 안 부르는 함수·메서드: index.html:9835 CH2_END · 11128 limb · 16548 refreshQualTiles · 16591 syncCharRow · 21482 toDex(+dexHtml 확인) · 23151 pageDone · 23197 lineDone · 23205 rowDone · 23206 colDone · 26878 bossHtml, proto/house.html:1050 tickers · 1521 yIT · 2004 TORSO_PTS · 2005 HIP_PTS · 2633 twSideUpd · 3918 nearestWater, HOUSE 내보내기 4901~4902 의 PADX·yPaintK·ySel·yUpd·setEditY·setCrown·setAv, mg-sport.js:452 laneThrow. 하나씩 지우고 node 로 문법을 검사함. ④ P0b-1 에서 확인된 CSS 규칙. ⑤ 지운 코드를 설명하던 주석. 마지막에 줄어든 KB·줄 수를 잼(wc -c/-l 전후).

- **고칠 파일**: index.html · proto/house.html · proto/mg-sport.js · sw.js · tools/swhash.py(돌리기만)
- **함수**: Use(NM) · Quality·refreshQualTiles · syncCharRow · limb · twSideUpd · nearestWater · window.HOUSE 내보내기
- **새 시험**: 
- **넓힐 시험**: run_all.py 기본 검사(index.html 스크립트 문법 · GAME_VER=sw VERSION) · tour738(CSS 지운 뒤 화면 전후) · load752(sw 목록 바뀜) · swreload
- **예상**: 2시간 · 180K 토큰 · **나누기**: 1명: ①②③ · 1명: ④ CSS(P0b-1 결과 받아서). 같은 index.html 을 고치므로 차례대로(①②③ 끝 → ④)
- **조심할 것**: sw 목록에서 뺀 그림을 옛 화면이 부르면 404 → 지우기 전에 grep 한 번 더. swhash 를 빠뜨리면 HASH_FOR 가 안 맞아 모두 다시 받음(배포 전 P8 에서 다시 돎)

### P0b-3 0-3 옛 섬 v4 지우기 (시험을 먼저 옮긴 뒤)

① 시험 먼저: run_all.py:47 V4_ONLY 의 farm580 · yguide586 · polish576(FAST) · yqa580 에서 새 섬에서도 뜻이 있는 검사(지도 🚀 텔포 규칙 · 우물 · 놀이터 등)만 HY_V5 로 옮기고, 마당 밭(옛 섬 전용) 검사는 뺌. harness.py:29~30 HY_V4 와 run_all.py:52 를 지움. isle608qa 의 v5=0 비교 부분도 정리. ② 코드: proto/isle-map.js 4판 설계도(7.7KB)를 「window.ISLE_MAP5 를 그대로 ISLE_MAP 으로」 한두 줄로 줄임(window.ISLE_MAP 을 쓰는 곳은 home-life.js:75 · isle-day.js:31 · isle-hud.js:146~148 — 이름은 그대로 둠). isle-map5.js:9~13 의 ?v5=0 스위치를 빼고 늘 켬(hyeng_isle_v5 키는 읽지 않음). house.html:661 ISLE_V5_EARLY · 1376 PLOTV5 를 true 로 고정하고, 옛 가지(1377·1633·1699·1765·1806·1824·3427·4604·4612)와 마당 밭 yFarmAt(1809)·yFarmMarks(1815)를 정리. 2839 vlNetPath 의 /hy/day/il 을 지움. isle.js MAP.v5 10곳(95·100·287·289·380·390·423·425·426·435)은 v5 쪽만 남김. ③ 두 시간이 넘으면 멈추고 「시험 전용」으로 남겨 둠(정할 것).

- **고칠 파일**: proto/isle-map.js · proto/isle-map5.js · proto/isle.js · proto/house.html · tools/tests/run_all.py · tools/tests/harness.py · tools/tests/farm580.py · tools/tests/yguide586.py · (+3)
- **함수**: ISLE_MAP · ISLE_V5 · PLOTV5 · yFarmAt · yFarmMarks · vlNetPath · savePlotXY · farmGo · yData
- **새 시험**: 
- **넓힐 시험**: farm580·yguide586·polish576 → 새 섬(HY_V5)으로 · isle607v5 · isle608qa · isle521(흔들림 — 혼자 다시) · town473(친구 방 경로) · arcade749 · cook747 · fish745~747 · (+1)
- **예상**: 3시간 · 260K 토큰 · **나누기**: 1명: 시험 옮기기(farm580·yguide586·polish576·yqa580) → 끝나면 1명: 코드 정리(isle-map·isle.js·house.html). 같은 house.html 을 P0b-4~6 도 고치므로 이 단계를 먼저 끝내고 합침
- **조심할 것**: 마당 밭은 옛 섬에서만 쓰지만, 섬 없이 여는 시험(?isle=0 · 웹드라이버 기본)에서도 PLOTV5 가 true 라 영향이 없는지 town406·town434 로 확인. 섬 지도를 그리는 시험(vil587·day697·polish575)이 ISLE_MAP 모양에 기대는지 봄

### P0b-4 0-4 ?lite 스위치 + 친구·나 낮은 도형 + 먼 친구 테두리 빼기

house.html:760 PLV 옆에 LITE 를 둠: ?lite=0 → localStorage hyeng_lite='0'(기억) · ?lite=1 → 지움 · 기본 켬. LO=()=>LITE && PLV()>=2. ① vlTick(2875): c 를 만들 때 (LO()?buildAvatarLo:buildAvatar) 를 쓰고 c.lo=LO() 를 적어 둠. 단계가 바뀌어 c.lo 가 LO() 와 다르면 그 친구를 다시 만듦(2873 의 지우기 코드 재사용 + avFree). ② 먼 친구 테두리: 2880 줄 반복에서 LO() 일 때 나와의 거리가 6칸 넘으면 c.olL(처음 한 번 traverse 로 모은 userData.ol 조각)을 visible=false, 5.5칸 안으로 오면 다시 true(0.5칸 여유 · 바뀔 때만 손댐). ③ 나: makeHero(2997)가 heroLo()=LO() && PL.isle && place===PL.isle && !avOpen 일 때 낮은 도형으로 만들고 hero.lo 를 적음. heroLoSync() = hero.lo!==heroLo() 이면 makeHero(). 부르는 곳: go() 끝(4143 콜백 안) · openAv(4227) · closeAv(4228) · perfApply(4875). 사진관(town-fac.js:402)은 자기 아바타라 그대로. ④ 하늘 타워 친구(2810)도 같은 규칙(정할 것).

- **고칠 파일**: proto/house.html
- **함수**: PLV · LITE(새) · vlTick · makeHero · heroLoSync(새) · openAv · closeAv · perfApply · buildAvatarLo
- **새 시험**: mtlite753.py ①~③(아래 P0b-8 에서 함께 만듦)
- **넓힐 시험**: lite714(아바타 그림·그리기 수 기대값 — 섬 위 나 낮은 도형) · town473(친구 이름표·보임) · chat748(마을 말풍선이 낮은 도형 친구 머리 위에)
- **예상**: 2시간 · 150K 토큰 · **나누기**: 1명(house.html 한 파일 · P0b-5·6 과 같은 파일이라 한 사람이 차례대로 해도 됨)
- **조심할 것**: 낮은 도형으로 바꿔도 avBake 가 그대로 돌아야 함(GEO_LO 는 도형 열쇠 '|L' 로 따로 저장됨 — 메모리 두 벌). 말풍선·이름표(c.tag)는 다시 만들 때 옮겨 붙여야 함(vlTick 2876 이 c.nm 이 바뀔 때만 붙이므로 c.nm='' 로 비워 두기). 옷장(avOpen)에서 섬 배경 위 내가 낮은 도형이면 안 됨

### P0b-5 0-4 go() 한 곳에서 지금 없는 곳 장면에서 떼기

house.html:4143 의 forEach(g=>g.visible=g===place.g) 를 placeShow(g,on) 로 바꿈: g.visible=on 은 그대로 두고(visible 을 보는 코드가 있으므로), LITE 일 때 on 이면 붙이고(g.parent 없으면 scene.add(g) + TOON.scan(g) 바로) off 면 떼어요(g.parent===scene 이면 scene.remove(g)). 대상은 roomG·yardG·villageG·mineG·towerG·ISLE.G 예요(shop-in.js:10 shopIn G 는 그대로). 처음 켤 때(4584 makeHero 근처)도 한 번 불러 지금 아닌 곳을 뗌. 0-4 의 숫자 기준(아래 측정)을 못 넘으면 넣지 않아요.

- **고칠 파일**: proto/house.html
- **함수**: go · placeShow(새) · TOON.scan · ISLE.show
- **새 시험**: mtlite753 ④: 섬에 있을 때 scene.children 에 roomG·yardG·villageG·mineG·towerG 없음 · 집에 들어가면 ISLE.G 없음 · 돌아오면 다시 있고 툰 재질(userData.toon) · ?lite=0 이면 모두 붙어 있음
- **넓힐 시험**: town406·town434·house404·house409(방·마당·마을 오가기) · tower422·tower435(타워) · isle607v5 · fix741
- **예상**: 1.5시간 · 90K 토큰 · **나누기**: 1명
- **조심할 것**: 떼어 둔 묶음의 물건 위치(matrixWorld)를 다른 곳에서 읽는 코드가 있으면 낡은 값이 나옴. 그래서 scene.getObjectByName · getWorldPosition · 'scene.traverse' 쓰는 곳을 grep 으로 확인해요(house.html scene.add/remove 17곳). 붙일 때 TOON.scan 을 빠뜨리면 첫 0.5초가 툰이 아님

### P0b-6 0-4 가림 검사 · 이름표 = 안 움직이면 건너뜀

updOcclude(4565)는 occT 0.1초 검사 다음에 sig 를 만들어요: 카메라 위치·회전, 나(hero.g.position), talkN 위치를 0.001 단위로. sig 가 지난번과 같고 지난 실제 검사에서 0.5초가 안 지났으면 false 를 돌려줘요. updLabels(4620)도 sig 를 만들어요: 카메라 matrixWorld, 나의 위치, innerWidth·VH(), LBL.length, lblBump. sig 가 같고 1초가 안 지났으면 건너뛰어요. drawLabels(4613)와 'hot' 을 바꾸는 곳은 lblBump++ 로 바로 다시 그리게 해요. 둘 다 LITE 일 때만 적용해요.

- **고칠 파일**: proto/house.html
- **함수**: updOcclude · updLabels · drawLabels · HGHOST.chk
- **새 시험**: mtlite753 ⑤: 가만히 있을 때 1초 동안 updOcclude 실제 검사 ≤3번 · updLabels 실제 계산 ≤2번 · 나를 1칸 움직이면 다음 프레임에 이름표 자리가 바뀜 · 안내(hot) 켜면 바로 보임
- **넓힐 시험**: lite714 ②(가림 결과 같음) · arcade749(가까운 게임 집 단추 — LBL near) · isle528·isle535(이름표) · ui687
- **예상**: 1.5시간 · 90K 토큰 · **나누기**: 1명
- **조심할 것**: isle-hud.js:283 tick 이 LBL[].near 와 style.display 를 읽음 → 건너뛰는 동안에도 값이 남아 있어 괜찮음(코드로 봄). 창 크기가 바뀌는 순간, 글자가 바뀌는 이름표(❗ 표시 등)는 1초 늦을 수 있음 → hot·글자 바뀜은 lblBump

### P0b-7 0-4 오락실 게임 파일 나중에 받기 + 미리 받기 + 「다시」 카드

① mg-core.js 에 META 를 둠: {arena:{ic:'💦',nm:'물총 아레나',f:['mg-ui','mg-arena']}, grid:{…,f:['mg-ui','mg-grid']}, card:{…,f:['mg-ui','mg-card-art','mg-card']}, draw, fruit, c4:{f:['mg-ui','mg-c4']}, bowl:{f:['mg-ui','mg-sport']}}. 이름·아이콘은 각 MG.reg 와 똑같이. ② need(k)는 Promise 예요: 파일을 차례로 <script src> 로 넣고 같은 파일은 한 번만 받아요. 실패하면 reject 하고, 다음에 다시 시도할 수 있게 지워 둬요. ③ build(221)·labels(302)는 GM[g.k]||META[g.k] 를 써요. lobby(196)는 GM[k] 가 없으면 「🎮 ○○ 준비 중…」 카드(#mgLob 의 .bx 모양)를 띄우고 need(k).then(()=>lobby(k)) 로 가요. 실패하면 「📶 게임을 못 받았어요 · 🔄 다시 · ◀ 섬으로」 카드예요. ④ house.html:4921~4930 에서 mg-core.js 만 남기고 나머지 9줄을 지움. ⑤ 미리 받기: 섬 첫 장면이 뜨고 15초 뒤 setTimeout 로 시작해요(사파리 15 에는 requestIdleCallback 이 없음). navigator.connection.saveData 가 아니고 MG.on 이 아닐 때 파일 하나씩 fetch 만 해요(실행 안 함 → 서비스 워커·HTTP 캐시가 채워짐). ⑥ 시험 대비: navigator.webdriver 이고 ?mglazy=1 이 없거나, ?lite=0 이면 처음부터 다 받음(예전처럼 · 시험 36개 그대로). ⑦ MG.need·MG.META 를 내보냄.

- **고칠 파일**: proto/mg-core.js · proto/house.html
- **함수**: MG.reg · MG.build · MG.labels · MG.lobby · MG.enter · MG.need(새) · MG.META(새) · MG.prefetch(새) · HY_NETTAG
- **새 시험**: mglazy753.py(FAST · HY_REAL3D · 죽은 프록시 · ?isle=1&v5=1&mglazy=1): ① 섬까지 받은 js 에 mg-arena 등 9개 없음 · 게임 집 7채·이름표 7개는 있음 ② 7게임 각각 문 앞 → 준비 중 카드 → 로비/메뉴 → 한 판 시작 → 나가기 ③ META[k].nm·ic === GM[k].nm·ic ④ mg-fruit.js 를 route 로 5 …
- **넓힐 시험**: arcade749(문 앞 단추·🪙 남은 판) · mgnet714(같이 하기 방) · mg715~718 · card634 · fruit636 · c4637 · bowl638 · draw635 · (+1)
- **예상**: 3시간 · 220K 토큰 · **나누기**: 1명: mg-core.js(META·need·lobby 카드·prefetch) · 1명: mglazy753.py 시험 + 기존 오락실 시험 돌리기. 카드 모양은 시안(P0b-m1) 그대로
- **조심할 것**: 게임 파일이 처음 실행될 때 섬 쪽 값(store·dayKey·TECO·hero)을 읽으면 늦게 받아도 괜찮은지 확인(IIFE 안에서 MG·THREE 만 바로 씀 — 코드로 봄). 같이 하기 초대로 바로 들어가는 길이 있으면 그 길도 need 를 거쳐야 함. 서비스 워커에 proto 파일이 없어서(sw.js CORE/OPTIONAL 에 없음) 오프라인 첫 입장은 실패 → 「다시」 카드가 맞는 동작. 시험 36개는 webdriver 기본 = 예전처럼이라 그대로 두지만, 나중에 받는 길은 mglazy753 만 봄

### P0b-8 0-4 재기 도구(mtperf 넓히기) · 전후 숫자 · 10% 기준 판정

① tools/tests/mtperf.py: launch 에 proxy={'server':'http://127.0.0.1:9','bypass':'127.0.0.1,localhost'} 를 넣음(perf738·tour738·lite714 도 같이). WRAP 의 window.TOON → TOON(전역 const)으로 고쳐 그리기 시간을 잡음. scene.updateMatrixWorld 도 감싸서 잼. --friends N(기본 0): plan/P0b/mt10.py 의 FRIENDS 코드(NET.get(VLN.path) 바꾸기 + 0.25초마다 vlApply)로 2~9칸에 N명을 넣음. --q '&lite=0' 으로 주소 붙이기. --rep 3: 같은 것을 세 번 재서 가운데 값. 결과 JSON 에 friendDraws·friendTri·jsKB 를 넣음. ② 전후 재기(혼자 돌릴 때만): 옛 기기 old · 친구 0/10 · lite=0(전) / 기본(후) · 각 3번. ③ 판정: 낮은 도형+테두리 = 친구 삼각형 10% 넘게 줄면 넣음 · 건너뛰기 = updOcclude+updLabels ms · 장면 떼기 = updateMatrixWorld+renderer.render ms · 나중 받기 = 섬까지 받은 JS KB. 10% 안 되는 것은 코드를 빼고 보고서에 「안 넣음」으로 적음. ④ mtlite753.py(FAST): P0b-4~6 의 ①~⑤ 를 확인 + ?lite=0 이면 예전과 같음.

- **고칠 파일**: tools/tests/mtperf.py · tools/tests/perf738.py · tools/tests/tour738.py · tools/tests/lite714.py · tools/tests/mtlite753.py(새로) · tools/tests/mglazy753.py(새로 · P0b-7) · tools/tests/run_all.py(FAST 에 mtlite753 · mglazy753)
- **함수**: mtperf WRAP/UNWRAP/DRAWS · FRIENDS(새)
- **새 시험**: mtlite753.py · mglazy753.py
- **넓힐 시험**: mtperf.py(--friends · --rep · 프록시) · lite714
- **예상**: 2.5시간 · 160K 토큰 · **나누기**: 1명(브라우저 재기는 한 번에 하나만 · 다른 무거운 시험과 겹치지 않게)
- **조심할 것**: swiftshader + CPU 4배라 한 번 잰 값이 30%까지 흔들림(이번에 잰 친구 0명 JS 32ms/39ms). 그래서 세 번 재고 가운데 값을 씀. fps 는 판정에 쓰지 않음. 실제 옛 아이패드 숫자는 「못 본 것」으로 적음

<details><summary>잰 것 (6)</summary>

- **지금 My Town 섬 — 친구 0명 vs 10명 (옛 아이패드 흉내)** — 가볍게 단계 [2, 화소 1, 그림자 끔, 테두리 끔] · 그리기 107 → 233번(+126 = 친구 한 명 12.6번) · 삼각형 189,991 → 370,719(친구 180,728 = 한 명 약 1.8만) · 한 프레임 JS 평균 32.2 → 41.6ms(p95 47 → 123) · 가림 검사 6.2 → 8.6ms · 그리기(renderer.render) 18.2 → 24.1ms · 이름표 2.8 → 2.3ms · 오류 0 · 68초 걸림
- **실험 A — 친구 낮은 도형 + 6칸 넘는 친구 테두리 숨김 (페이지 안에서만 덮어씀)** — 친구 삼각형 180,728 → 67,275(−63%) · 전체 삼각형 366,062 → 247,952(−32%) · 그리기 230 → 221 · 친구 그리기 126 → 120(먼 친구 4명 테두리만 빠짐) · JS 평균 51.7 → 42.2ms(이 한 번은 흔들림이 커서 참고만)
- **실험 B — 가림 검사 0.5초 · 이름표 1초 (안 움직이면 건너뜀)** — 가림 검사 9.21 → 3.11ms/프레임 · 이름표 1.58 → 0.62ms · 한 프레임 JS 평균 42.2 → 33.4ms(−21%)
- **실험 C — 지금 없는 곳(방·마당·옛 마을·광산·타워) 장면에서 떼기** — 뗀 물건 1,673개 · renderer.render 25.2 → 21.3ms(−15%) 이지만 같은 창에서 가림 검사가 3.1 → 8.3ms 로 흔들려 판정 못 함 → P0b-8 에서 updateMatrixWorld 를 따로 감싸 세 번 재기
- **오락실 파일을 안 받으면 (나중 받기 흉내)** — 섬까지 받은 JS 2,110KB → 1,467KB(−643KB · −30%) · 첫 프레임 2.38/2.80초 vs 2.99/2.39초, 스크립트 시간 1.13/1.31초 vs 1.41/1.19초 → 이 흉내에서는 시간 차이가 흔들림 안에 묻힘(재 보려면 3번씩)
- **안 쓰는 코드 크기 (0-3)** — sw 목록 안 쓰는 그림 11개 약 274KB · 안 부르는 0칸 함수·상수 10개 약 2.5KB · 안 부르는 메서드 약 20개 약 2KB · CSS 후보 417규칙 약 38KB(동적 이름 확인 전) · 옛 섬 v4 약 12~15KB · 주석 /* */ 403KB + // 90KB(지울 큰 덩어리 없음) · rpg.html 254KB(링크 없음) · Kenney 안 쓰는 모델 2.65MB(기기 영향 0)

</details>


<details><summary>규칙과 부딪힐 수 있는 것 (8)</summary>

- 재기 도구 mtperf.py · perf738.py · tour738.py · lite714.py 는 지금 죽은 프록시 없이 브라우저를 띄워요(지킬 것 위반) → P0b-8 에서 고친 뒤에만 써요. 이번 계획 측정은 프록시를 넣은 복사본(plan/P0b/mt10.py)으로만 했어요
- 측정하는 동안 agent-proxy 가 android.clients.google.com 연결 하나를 막았어요. 내 브라우저는 죽은 프록시로 띄웠으니 다른 크롬(MCP 가 띄운 것)으로 짐작해요. 거절됐으니 바깥으로 나간 것은 없어요
- index.html:23637 PAD_OWN0 에 진짜 아이 이름이 있어요 → 표·시안·시험에는 옮기지 않아요(pad_list.tsv 에도 이름은 안 적음). 공용 패드를 지울 때도 이름을 보고서에 쓰지 않아요
- 사파리 15: 미리 받기에 requestIdleCallback 을 쓰면 안 돼요(사파리 15 에 없음) → setTimeout. 새 코드에 Array.at · structuredClone · :has() · (?<=) 금지(sig 만들 때 toFixed·join 만)
- 오락실 카드: 게임 속 영어 금지 → 「준비 중 / 못 받았어요 / 다시」는 한국어만. 보석·운 보상 없음
- sw.js 목록을 고치면 배포 전에 python3 tools/swhash.py 필수(P8). 그림 파일 지우기는 저장소 안에서만(저장소 밖은 안 지움)
- server/Code.gs 는 0-3 에서 안 건드려요(저택 탈출 시트 칸 · TAG_PADS 는 옛 기록 호환). 건드리게 되면 gs_*.js 를 모두 돌려야 해요
- git 커밋·push·stash 는 하위 에이전트가 하지 않아요(책임자가 함)

</details>


<details><summary>이 단계 질문과 기본값 (11)</summary>

- **⑥ 예전 공용 패드 코드(KidPick · Kid.shared 42곳 · padAutoOwner · /hy/pads · openWho · PAD.ns padPush · 공용 태그)는 이번에 목록과 지울 순서만 쓰고 지우지 않을까요?** → 기본: 이번엔 목록과 순서만(계정 없는 아이가 0명이 되면 지움)  
  _까닭_: 아직 계정 없는 아이가 있어요. 그리고 KidPick 은 레이드 「누구?」·보스 카드·시험지·가게에서도 써서, 그 길을 먼저 계정 이름으로 바꿔야 해요
- **옛 섬 v4(?v5=0)를 지울 때, 옛 섬에서만 도는 시험 4개(farm580 · yguide586 · polish576 · yqa580)는 새 섬에서도 뜻이 있는 검사만 옮기고 나머지(마당 밭)는 빼도 될까요?** → 기본: 새 섬에서 뜻 있는 검사만 옮기고 마당 밭 검사는 뺌 · 2시간 넘게 걸리면 이번엔 v4 를 「시험 전용」으로 남김  
  _까닭_: v4 는 아이 기기에서 v610 부터 안 쓰지만, FAST 시험 3개가 v4 로 돌아요
- **안 쓰는 그림 11개(약 274KB · 오늘 상자 rv-chest · 하루 팻말 sign-day · world-ice 등)를 sw.js 목록에서 뺄 때, 그림 파일도 저장소에서 지울까요?** → 기본: 목록에서 빼고 파일도 지움(git 기록에는 남음)  
  _까닭_: 새 기기가 처음 설치할 때 274KB 를 덜 받아요. 파일을 남기면 다음에 또 후보로 나와요
- **Kenney 모델 묶음 suburb · food · holiday · blasterx(약 2.65MB · 게임에서 안 받음)는 남겨 둘까요?** → 기본: 남김(나중 후보 · 아이 기기엔 영향 없음)  
  _까닭_: README 에 「아직 안 씀 — 후보」로 적혀 있어요. 물총 장애물 등으로 쓸 수 있어요
- **rpg.html(254KB · 「수정 왕국 모험 시험판」 · 어디에서도 링크 없음 · 마지막으로 손댄 때 v667)을 지울까요?** → 기본: 남김(사용자가 지우라고 하면 지움)  
  _까닭_: 링크는 없지만, 즐겨찾기로 여는 시험판일 수 있어요
- **🎤 따라 말하기(음성 인식 · v650)가 지금도 새 단어 카드에 보여요. 「음성 인식 넣지 마」 원칙과 부딪히는데 이번에 꺼 둘까요?** → 기본: 그대로 두고 표에 「원칙과 부딪힘」으로만 적음(답에 따라 끔)  
  _까닭_: 새로 넣는 것은 아니지만 원칙과 맞지 않아요. 끄면 아이 화면이 바뀌어요
- **설명 주석(약 490KB · 고루 퍼져 있음)은 지운 코드를 설명하던 것만 지우고 나머지는 둘까요?** → 기본: 지운 코드 설명만 지움 · 크기는 0-2(나누기)에서 줄임  
  _까닭_: 주석은 예전 결정을 적어 둔 기록이에요. 지울 만한 큰 덩어리(1.2KB 넘는 것)는 7개뿐이에요
- **?lite=0 을 기기에 기억할까요?** → 기본: 기억함(localStorage hyeng_lite) · ?lite=1 로 되돌림  
  _까닭_: 선생님이 아이패드에서 My Town 을 게임 첫 화면에서 열면 주소를 붙이기 어려워요. 한 번 넣으면 계속 꺼져 있어야 비교하기 쉬워요
- **화면에 안 보이는 가볍게(장면 떼기 · 가림·이름표 건너뛰기 · 오락실 나중 받기)는 모든 기기에 넣고, 보이는 것(낮은 도형 · 먼 친구 테두리)만 옛 기기(가볍게 2단계 이상)에 넣을까요?** → 기본: 그렇게 함(지시서 「옛 기기에서만 바꿈」은 보이는 것에만 적용)  
  _까닭_: 안 보이는 것은 새 기기에도 손해가 없어요. 오락실 나중 받기는 처음 켜는 시간도 줄여요
- **오락실 미리 받기는 섬이 뜨고 15초 뒤부터 7게임 파일(약 640KB)을 하나씩 받을까요?** → 기본: 15초 뒤 · 한 파일씩 · 받기만 하고 실행은 안 함 · 데이터 절약 모드면 안 함  
  _까닭_: 오락실 문 앞에서 기다리지 않게 하려는 거예요. 학원 와이파이가 막히지 않게 한 번에 하나씩 받아요
- **하늘 타워에서 보이는 친구(TWN)도 섬 친구처럼 옛 기기에서 낮은 도형으로 할까요?** → 기본: 예(같은 규칙 한 줄 · 효과는 mtperf 로 같이 잼)  
  _까닭_: 타워도 친구가 많으면 무거워요. 바꾸는 곳은 house.html:2810 한 줄이에요

</details>


## P1 관리자 모드 리뉴얼  — 약 38시간 · 1,820K 토큰

관리 화면(Admin · index.html 29051~30540 · 254.7KB) 전체를 읽고, 가짜 명단·가짜 서버로 휴대폰 390 · 패드 820 · PC 1366 에서 탭마다 열어 쟀습니다(저장소는 고치지 않았습니다).
1-7 버그 넷은 모두 재현했습니다. ① 인터넷이 잠깐 끊겼을 때 「시트 표」에 「서버를 v23/v21/v19/v20 으로」가 4개 뜹니다(서버는 이미 v33). ② 같은 경고가 3~4개 탭에 반복됩니다. ③ 휴대폰에서 표가 118~272px 옆으로 잘립니다. ④ 📊 기록 보기 줄이 4칸 틀에 5개라 「시트 표」가 둘째 줄로 밀립니다. 여기에 v737 의 :has() 고침은 옛 사파리에서 안 됩니다.
1-1 은 새 작은 파일(now.js)이 맡습니다. 아이 기기가 15~20초마다 /hy/now/<아이> 에 바뀐 칸만 씁니다. 선생님 화면은 관리 창을 연 동안만 듣고, 하루 3~19MB(무료 한도의 1~5%)로 셉니다. /kchat/on 과는 「상태 판단만 하나로 · 길은 둘」을 제안합니다. 까닭은 읽기 권한과 아이끼리의 사생활입니다.
1-2 의 4주 흐름과 지금 Stage 는 Code.gs 랭킹 통계(rstat_)에 칸만 더하면 됩니다(시트를 더 읽지 않음). 지난주 정답률은 이미 받는 자료(rk.per[1])에 있습니다.
일은 9단계, 약 38시간 · 180만 토큰입니다. 아이 쪽(now.js)과 버그 고침은 함께 돌리고, 관리 화면 쪽은 같은 파일이라 차례로 합칩니다.
시안 담당은 plan/P1/p1_admin_open.py 의 admin_page(가로, 세로, 탭, …) 하나로 지금 화면을 바로 열 수 있습니다(검증함).


<details><summary>지금 코드에서 확인한 것 (28)</summary>

- 관리 화면은 IIFE 하나(Admin)이고, 밖으로 내놓는 것은 open · close · redraw · isOn · _srv · _pMsg · _tab · paintRaid 입니다. ?admin 주소이거나 버전 글씨를 2초 누르면 열립니다. — `index.html:29051-30540 · 30538-30539`
- 탭: PC·패드 위 7개 (TABS: today·now·class·rec·work·prize·send) + ⚙️(SUBS: key·dev·fix·move). 휴대폰(≤640px · hyeng_admin_ph≠'0')은 아래 5개 (PTABS: today·now·class·rec·more) · 더보기 = work·prize·send·set — `index.html:29071-29081 (PH · PTABS · MORE · TABS · SUBS)`
- 탭마다 그리는 함수: body() 안의 표. 🏠 todayPane · ⚔️ nowPane · 👥 kidsShell+🏫 반 관리(team)+AcctAdm.card+rlvCard+tagCard · 📊 recPane · 🎁 raid('boss')+townClassCard · 📢 sendPane · 📝 HyHW.pane+HyExam.pane · ⚙️ setPane — `index.html:30113-30123 (body)`
- 📊 기록 = 보기 5개(RV: 오늘 · 이번 주 · 단어·문법 · 💬 채팅 · 시트 표). 오늘 = HyDay.card + HyDay.timeCard · 이번 주 = recWeek(출석 표 · 반 평균 · 반이 많이 틀린 단어) · 단어·문법 = checkCard · 채팅 = HyChatT + HyVc(마을 대화) · 시트 표 = klass(시트 요약 카드 10여 개) — `index.html:29967 (RV) · 29970 recWeek · 29985 recPane · 29360 klass`
- 🏠 오늘의 「🚨 챙길 아이」는 kModel() 이 명단 + 시트(weekly·week) + /hy/day 오늘 + 숙제 결과로 까닭(빠짐 · 숙제 · 정답률 75%↓)을 만듭니다. 「지금 하는 중 n명」(a2Live)은 /hy/day 의 마지막 시각(la)이 10분 안인 아이로 셉니다. 실시간이 아닙니다. — `index.html:29944 kModel · 29994-30027 todayPane (30004 a2Live)`
- 아이 한 명(v735)은 kidSheet() 가 kidV2() 를 휴대폰에서는 덮는 한 장으로, PC·패드에서는 오른쪽 서랍(.adKidSh.wd · 460px)으로 보여 줍니다. PC 1366 에서는 서랍이 표 위를 덮어 숙제·정답률 칸이 가려집니다(사진 out/verify_1366_class_kid.png). — `index.html:29218 kidSheet · 30061 kidV2 · CSS 1214`
- ⚔️ 수업(v738): 맨 위 📡 열린 방 카드(rmHtml: LiveRoom.list = /hy/roster/live · 남은 시간 · 들어온 아이 · ⏹ 두 번) · 📚 오늘 단어 한 줄 → 아래에서 올라오는 창(반·책·단원, 반마다 localStorage hyeng_now_rng) · 놀이 그림 4개 · ⭐ 즐겨찾기(/hy/roster/fav) + 🕘 최근(localStorage hyeng_admin_recent 4개)은 맨 아래 — `index.html:29701 nowPane · 29777 rmHtml · 29738 favHtml · 29807 nowRng · 27128 LiveRoom`
- /hy/day/<날>/<아이>/tl 은 이렇게 쌓입니다. 게임은 판이 끝날 때 HyDay.add 가 tl/<r|s|c><시작36진법> = [시작초, 끝초] 를 씁니다. My Town 은 mtLog 가 15초마다 확인해 약 55초마다, 화면을 숨길 때와 pagehide 때 tl/m<시작> 과 n·la·lk='m' 을 PATCH 합니다. 선생님 화면은 HyDay.timeCard(⏰ 언제 했나 · 📊 기록 → 오늘)에서 막대로 보여 주고, 너무 긴 구간(MAXM: 공부 65분 · My Town 180분)은 흐리게 그립니다. — `index.html:25335-25344 HyDay.add · 25364 spans · 25368 MAXM · 25370 timeCard · proto/house.html:3622-3641 mtLog`
- /kchat/on/<uid>(친구 상태 · v751)는 로그인한 아이 계정만 씁니다. {n, s(home·d30·run·town·class), at, f, tn} 를 바뀔 때와 1분마다 · 화면이 보일 때만 쓰고, 15초 타이머로 확인하며, pagehide 때 at=0 으로 지웁니다. 규칙상 읽기는 로그인한 아이 기기만 됩니다. 그래서 선생님 기기는 못 읽고, 계정 없는 아이·공용 패드는 못 씁니다. — `chat.js:9 · 93 stNow · 97 onPut · 100 onGone · 317 S.wt · 320 · server/firebase-rules.json kchat.on`
- 규칙: /hy 전체가 누구나 읽기(.read true)입니다. /hy/day/$d/$k 는 누구나 쓰기입니다. /hy/now · /hy/msg 는 아직 없습니다. /hy/acon 도 규칙 파일에 없는데, 선생님 「학원 패드 채팅」 단추가 FB.update('/hy/acon',{pc}) 로 씁니다. 그래서 실패해도 「켰어요」가 뜰 수 있습니다(코드로 봄 · FB.send 가 오류를 삼킴). — `server/firebase-rules.json (hy 키: roster·boss·dmg·exam·hw·day·cheer·life·pads·gift·move·acct·isle) · acct.js:909 · index.html:23357 FB.send`
- Firebase 실시간 연결은 한 화면에 4개까지입니다(MAXES=4). 넘으면 /hy/… 듣기는 6초마다 읽기로 바뀝니다. 선생님 관리 화면은 HyBoss.live 가 이미 /hy/roster · /hy/boss · /hy/dmg/<이번 주> · /hy/dmg/<지난주> 4개를 씁니다. 그래서 /hy/now 를 그냥 들으면 6초마다 통째로 읽게 됩니다(코드로 봄). 쓰기(FB.send)에는 print=silent 가 없어, 쓴 값을 돌려받는 만큼 다운로드가 늡니다. — `index.html:23336 MAXES · 23754-23757 HyBoss.live · 23357 send`
- 선생님 → 아이 말은 지금 시트 「조치」(actAdd · 선생님 열쇠) → 아이 게임이 켜질 때·첫 화면에 올 때 Acts.poll 로만 갑니다(몇 분 늦음). Firebase 로 바로 가는 길은 /hy/gift(💎 500까지 · 누구나 쓰기)뿐입니다. — `index.html:31348 Acts · 18371 Acts.poll · rules hy.gift`
- Code.gs 의 반 기록은 report_() 가 보냅니다. 시트 탭(확인 필요 · 주간 체크 · 오늘의 30 요약 · 주간 리포트 · 틀린 단어 · 수업 기록 · 진도표 · 기기별 이름)에 learn_()(며칠 뒤 기억 · 문법), rstat_()(랭킹 통계 per: 이번 주 · 지난주 · 이번 달 · 지난달 → 아이마다 한 날·푼 문제·정답률·끝낸 판), use_()(모드 사용), 마을 현황을 더합니다. rstat_ 는 이미 「지난달 첫 주 − 28일」부터 줄을 읽으므로, 4주치를 더해도 시트를 더 읽지 않습니다. 단어장 칸(C … — `server/Code.gs:1486 report_ · 1467 learn_ · 715-750 rstat_ (717 PER) · 263 use_ · index.html:21666 (set 칸)`
- 지난주 정답률은 이미 report.rk.per[1](지난주) 아이마다 ok% 로 옵니다. 4주 흐름과 「지금 Stage」는 시트에 없습니다. 「주간 체크」의 끝낸 Stage 칸(recWeek 의 stg)이 비면 —로 나옵니다. — `index.html:29379-29385 · 29975 stg`
- 숙제는 /hy/hw/cur/<id> 이고, 종류는 Stage 범위(set·from·to·goal) 또는 문법(kind 'gram' · set '@gram' — 옛 게임은 모르는 책이라 지나침)입니다. 단어 목록 숙제는 없습니다. 단어 목록으로 판을 만드는 Study.quick(ws)(단어마다 2문제)는 이미 있습니다. 「📌 숙제로 → 숙제·시험」 단추는 탭만 바꾸고 아무것도 채우지 않습니다. — `index.html:25456 HyHW · 25469 @gram · 19886 Study.quick · 29983 recWeek 단추`
- 학부모 문자: 시트 표 안에 「📋 n명 모두 한 번에 복사」(copyAllTxt)가 있고, 🏠·아이 한 장의 「학부모 문자 복사」는 v2Copy 가 ✓ 시각을 이 기기에 오늘만 기억합니다(v2() 날짜가 바뀌면 지움). 반 칩·남은 수는 없습니다. — `index.html:29430 · 30097 v2Copy · 29934 v2`
- ☰ 더보기(morePane)의 숫자는 숙제 수 하나뿐입니다. 연결 카드(connCard)는 더보기 맨 아래에 있습니다. 🔐 아이 계정 · 🏆 랭킹 단계 · 🏷 태그 카드는 👥 아이들 맨 아래에, 열쇠·6자리 연결은 ⚙️ 설정 「🔑 서버 열쇠」에 따로 있습니다. — `index.html:30102 morePane · 29928 connCard · 30116 class · 29909 keyPane · 29895 pairCard`
- 🧹 정리(rsClean · padClean · nocAll)와 반 지우기·아이 빼기는 모두 「한 번 더 누르면 지워요」(5초)로 두 번 눌러야 하고, 지운 뒤 ↩️ 되돌리기가 있습니다(undo kind 'ks'). 같은 「겹친 줄 · 패드 이름」 안내가 🏠 할 일(todo)과 👥 반 관리(team) 두 곳에 나옵니다. — `index.html:30291-30312 · 30313 undo · 29246-29247 · 29688-29689`
- 학원 패드(v749): 10분 동안 안 만지면 acct.js Idle 이 5초마다 확인하다 10초 세고 저장·나감(UI.bye(true)) · 패드 목록·패드 채팅 켜기는 AdmA.padHtml/act · 「모두 나가게」·게스트 단추는 없음 · 게스트(v726)는 개인 기기에만 — `acct.js:818-827 Idle · 841 AdmA · 903-910 padChat · 518 게스트`
- 1-7 ① 「서버를 vNN 으로」: klass() 의 랭킹 통계(v23) · 며칠 뒤 기억(v19) · 모드 사용(v21) · 문법(v20)이 조건을 「srv && srv.v>=NN 이 아니면 안내」로 씁니다. 그래서 서버 확인이 실패하거나(srv.v=-1) 아직 확인 중(srv=null)이고 예전 기록이 있으면, 새 서버(v33)에도 안내가 뜹니다. acct.js 는 err 'nokey'(열쇠 문제)도 「시트 서버를 v27 로 올려야 써요」로 보여 줍니다. — `index.html:29375 · 29396 · 29404 · 29413 · acct.js:849`
- 1-7 ② 같은 경고 반복: 서버 연결 줄(srvLine)을 nowPane · klass(시트 연결 전) · keyPane · sendPane · notice/send · connCard 가 각자 넣습니다. 시트 못 불러옴 알림(loadRep)은 30초가 지난 뒤 다시 그릴 때마다 또 뜹니다. 「📌 확인 필요」는 🏠 할 일 · 단어·문법(checkCard) · 시트 표(klass) 세 곳에 나옵니다. — `index.html:29542 srvLine · 29702 · 29362 · 29909 · 29910 · 29930 · 29321 · 29694 · 29801 · 29389`
- 1-7 ③ 폰 표 잘림: 표(.adTbl)는 옆으로 미는 방식이라 휴대폰에서 칸이 잘려 보입니다. 해당 표: 오늘 한 아이(HyDay.card dyT 8칸), 이번 주 출석(시트 9칸), 아이별 이번 주(13칸), 랭킹 통계, 며칠 뒤 기억, 문법, 최근 수업, 진도표, My Town 반 전체, 랭킹 단계, 태그. — `index.html:25394 · 29370 · 29421 · 29382 · 29401 · 29415 · 29432 · 29434 · 29356 · 29456 · 29468`
- 1-7 ④ 카테고리바 후보 셋: (가) 📊 기록 보기 줄 .a2Seg 가 4칸 틀(CSS 1285)인데 보기는 5개라(v748 💬 채팅 더함) 「시트 표」가 둘째 줄로 밀립니다(390·820·1366 모두). (나) v737 「위로 땡기면 카테고리바가 올라가」 고침이 html:has(#shAdmin.on)(CSS 1133)인데, :has() 는 사파리 15.4 아래·크롬 105 아래에서 안 됩니다. 그런 기기에서는 뒤 화면이 같이 끌립니다. (다) 「▾ 모두 펼치기 · ▸ 모두 접기」 띠(#adAccBar)를 accAll 이 기록 … — `index.html CSS 1285 · 1133 · 1301 · 29967 RV · 30171-30173 accAll`
- 관리 화면 안 죽은 함수(부르는 곳 0): dash() · kidInfo() · setup() — P0-3 정리 표에 넣을 것 — `index.html:29870 · 29192 · 29578`
- My Town 에서 쓸 자료: 곳 이름 = isle-hud.js where()(⛲ 광장 · 동네 · 🎣 호수 …) · 곳 바뀜 = house.html go(key) · 내 위치 = hero.g.position − ISLE.OX/OZ · 같은 곳 친구 = VLN.tree(…/i.n) · 섬 지도 = proto/isle-map5.js(15KB · 그림 없는 자료 · ISLE_MAP5) + isle-hud.js mapV5() 가 SVG 로 그림 · 마을 대화 = /hy/day/vc<YYYYMMDD> — `proto/isle-hud.js:144 where · 217 mapV5 · proto/house.html:4139 go · 2838 VLN · proto/isle-map5.js:142`
- 아이 쪽에서 /hy/now 를 걸 곳: StudyUI.begin(문제 수 · 시작) · show(문제 시작 시각) · result(✓✕) · retryResult(다시 문제에서 또 틀림 = 같은 문제 2번) · close/finish · 달리기 시작 G.running=true · Raid/Battle 아이 들어감 · 아이 id = Kid.me().id(HyDay 와 같음) · house.html = mtId() — `index.html:20555 · 20652 · 21176 · 21334 · 20161 · 21492 · 17602 · 23512 Kid.me · proto/house.html:3623 mtId`
- 관리 화면을 여는 FAST 시험이 51개입니다(adm735 · adm728 · admin395 · cls738 · tour738 · dup365 · roster751 · hw653 · rank631 · tag404 · acct723 · chat748 · chat751 · adacc548 · today667 · use654 · d650 …). 이 가운데 dup365 · roster751 은 🧹 정리를 「두 번 눌러야」 한다고 가정합니다. tour738 은 #adTabs [data-t] 를 차례로 누릅니다. — `tools/tests/run_all.py FAST · dup365.py:35-38 · roster751.py:48-49 · tour738.py:76-84`
- P0-2 계획(plan/P0a)은 관리 화면(JS 254.7KB · CSS 55KB)을 index.html 밖으로 빼서 열 때 받게 합니다. 그래서 P1 은 그 뒤에 시작해야 하고, 줄 번호는 바뀝니다(함수 이름으로 찾기). — `plan/P0a/regions.txt · sim_out.txt`

</details>


| 번호 | 할 일 | 시간 · 토큰 |
|---|---|---|
| P1-A | 1-7 버그 넷 먼저 (서버 안내 · 같은 경고 · 폰 표 · 카테고리바) | 3h · 150K |
| P1-B | 1-1 아이 기기: /hy/now 쓰기 · 선생님 말 받기 (새 파일 now.js) | 5h · 260K |
| P1-C | 1-1 선생님 화면: 🟢 맨 위 한 줄 · 지금 접속 · 한 아이 지금 · My Town 지금 | 6h · 300K |
| P1-D | 1-2 📊 기록: 반 4주 흐름 · 출석 표(지금 Stage · 지난주 정답률) · 많이 틀린 단어 → 숙제 | 4h · 190K |
| P1-E | 1-3 ⚔️ 수업: ⭐ 저장한 범위 칩 · ● 진행 중 띠 · 🔁 최근 수업 다시 | 3h · 130K |
| P1-F | 1-4 📌 틀린 단어 숙제 · 💬 학부모 문자 한꺼번에 · ☰ 상태 숫자 · ⚙️ 설정 한 곳 | 6h · 280K |
| P1-G | 1-5 👥 계정 관리: 🧹 한 번에 정리 · 🏫 모두 나가게 · 🙋 게스트 단추 · 계정 없는 아이 | 4h · 200K |
| P1-H | 1-6 PC·가로 패드: 왼쪽 세로 탭 + 두 칸 · 📺 TV 로 크게 · 👏 모두에게 칭찬 | 4h · 190K |
| P1-I | 묶기 · 시험 · 사진 · 부하 숫자 | 3h · 120K |

### P1-A 1-7 버그 넷 먼저 (서버 안내 · 같은 경고 · 폰 표 · 카테고리바)

① srvNeed(v)=srv&&srv.v>0&&srv.v<v 도우미를 만들고, 마지막으로 안 서버 버전을 기억합니다(localStorage hyeng_admin_srvv). klass 의 4곳(랭킹 통계·며칠 뒤·모드 사용·문법)은 srvNeed 일 때만 「Code.gs 를 vNN 으로」를 띄우고, 확인 중이거나 연결이 안 됐을 때는 「📶 연결되면 보여요」 한 줄만 둡니다. acct.js AdmA.inner 의 'nokey' 는 「선생님 열쇠를 확인해요 (⚙️ 🔌 연결)」로 바꿉니다(v27 글은 'type' 일 때만).
② 서버 연결 줄(srvLine)은 탭 안에서 빼고, 머리 줄 바로 아래 「⚠️ 한 줄 띠」 하나로 모읍니다(🟢 줄 밑 · 같은 글은 한 번 · ✕ 닫기는 sessionStorage). 자세한 글은 ⚙️ 🔌 연결에만 둡니다. loadRep 실패 알림은 같은 글을 5분 안에 다시 띄우지 않습니다. 「겹친 줄 · 패드 이름」은 👥 정리 카드 한 곳에 두고 🏠 할 일에는 「👥 정리 › n」 한 줄만 남깁니다. 「📌 확인 필요」는 단어·문법 보기 한 곳에 두고 🏠 할 일에는 한 줄만 남깁니다.
③ tblFit(root) 를 만듭니다. 휴대폰(≤640)에서 6칸 넘는 .adTbl 은 머리 글자를 칸마다 data-h 로 붙이고 .stk 로 바꿉니다. 그러면 줄마다 카드가 되어(첫 칸 = 이름 크게 · 나머지 「머리 값」 2칸 격자) 옆으로 잘리지 않습니다. draw() 끝과 MutationObserver(accAll 이 쓰는 것)에서 부릅니다. PC 는 그대로 둡니다.
④ .a2Seg 는 보기 수만큼 칸을 둡니다(5칸 · 휴대폰은 한 줄 가로 밀기 · 글자 13px). html:has(#shAdmin.on) 은 open()/close() 가 <html> 에 class adOpen 을 붙였다 떼는 방식으로 바꿉니다. #adBody:has() 대신 accAll 이 「모두 펼치기」 띠를 오늘 보기 칸(.a2RcV[data-rv=today]) 안에만 넣습니다. dvh 앞에는 vh 값을 먼저 씁니다(옛 사파리).

- **고칠 파일**: index.html (관리 화면 JS·CSS — P0-2 뒤면 나눈 관리 파일) · acct.js
- **함수**: Admin: klass · srvLine · nowPane · sendPane · notice · send · keyPane · connCard · loadRep · todo · (+11)
- **새 시험**: tools/tests/adm753.py ① — A: 인터넷 끊김 + 예전 반 기록 + v33 → 「v\d+ (으로|로) (올리|바꾸)」 0개 · B: acctList nokey → 「v27」 없음 · C: 경고 띠가 탭 6개를 돌아도 화면에 1개 · D: 390 에서 .adTbl scrollWidth−clientWidth 0 (오늘 보기 · 시트 표) · E: CSSOM 으로 ':has(' …
- **넓힐 시험**: adm735 (오프라인 경우 · 「v23 으로 바꾸면」 없음 확인을 offline 에도) · adm728 (연결 점·띠) · adacc548 (모두 펼치기 띠 자리) · dup365 (안내를 #adTmList .dyWarn 에서 찾는 것 → 새 정리 카드) · tour738
- **예상**: 3시간 · 150K 토큰 · **나누기**: 하위 1명. 관리 화면 문자열·CSS 위주라 P1-B(아이 쪽)와 같이 돌려도 됩니다.
- **조심할 것**: 관리 화면을 여는 FAST 시험 51개가 id·data-ad 이름에 기대므로, 이름은 바꾸지 말고 옮기기만 합니다. 표를 카드 모양으로 바꾸는 것은 ≤640 에서만 합니다(PC 표 시험은 그대로). 경고를 한 곳으로 모으면, 서버가 정말 낡았을 때 안내가 안 보이면 안 됩니다. 그래서 ⚙️ 🔌 연결에는 늘 둡니다.

### P1-B 1-1 아이 기기: /hy/now 쓰기 · 선생님 말 받기 (새 파일 now.js)

새 파일 now.js(약 6KB)를 만들어 index.html 과 proto/house.html 에 chat.js 처럼 붙입니다. sw.js CORE 와 tools/swhash.py 에도 넣습니다.
- HYNOW.set(part)·mode(). 타이머는 15초 + 0~5초 흔들기(아이마다 흩어지게)이고 화면이 보일 때만 돕니다. 처음 한 번은 PUT 으로 다 쓰고, 그 뒤에는 바뀐 칸만 PATCH 합니다(?print=silent). 모드가 바뀌거나 🆘 가 생기고 풀릴 때는 바로 씁니다(3초 간격). 화면을 숨기거나 pagehide 때는 fetch keepalive 로 DELETE 합니다. 선생님 기기(Kid.teacher), 이름을 안 고른 공용 패드, navigator.webdriver(HYNOW.force 가 없을 때)에서는 쓰지 않습니다. 실패해도 조용히 넘깁니다.
- 아이 id = Kid.me().id(HyDay·/hy/day 와 같은 id)이고, house.html 은 mtId() 를 씁니다.
- 한 줄 = {n, t(반), w:'s|r|m|c|h', m:'d30|gram|life|read|ph|exam|hw|quick', d:'G5-6 6-2'(공부)·'Stage 4'(달리기)·'⛲ 광장'(섬), q, tot, ok, ng, h:'1101110111'(최근 10문제), x:{w 단어, a 고른 답, k:2 같은 문제 2번 틀림 | 1 한 문제 60초↑}(막혔을 때만), li(마지막으로 만진 때), p:[x,z](섬만 · 정수), f:[같은 곳 친구 ≤3](섬만), sc(달리기 점수), at}.
- 걸 곳: StudyUI.begin · show(문제 시작) · result · retryResult(또 틀림 → x.k=2) · 타이머에서 60초 넘게 같은 문제면 x.k=1 · 맞히거나 다음 문제로 가면 x 를 지움 · close/finish → w:'h'. Gram/Life UI 는 시작·끝(m) 만 겁니다. 달리기는 시작(G.running)과 끝(gameOver), 수업 게임은 Raid/Battle 아이 들어감·나감입니다. house.html 은 go() 때 바로, 15초마다(mtLog 타이머 옆) where() · 내 위치 · VLN 가까운 친구 이름을 씁니다.
- 선생님 말: /hy/msg/<id>/<mid> = {e:'clap|tip|come|bye', g:0|5, at}. 아이는 화면이 보일 때 20초마다 GET 합니다. 받으면 화면 위 작은 띠를 3초 보여 줍니다(「🧑‍🏫 💡 천천히 다시 읽어 봐」 · 문제를 가리지 않게 위쪽). g=5 면 Wallet.addGems(5,'🧑‍🏫 선생님 칭찬')를 하는데, 하루 3번까지만 합니다(이 기기 기록). 받은 줄은 DELETE 합니다.
- chat.js stNow() 는 HYNOW 가 있으면 HYNOW.mode() 를 씁니다(상태 판단 하나). /kchat/on 은 그대로입니다(친구용 · 60초).
- server/firebase-rules.json 에 /hy/now/$k(쓰기 true · 칸 이름 목록 · 길이 · at≤now+2분 · $other 거부)와 /hy/msg/$k/$m(e 4가지 · g 0|5 · at 숫자) 초안을 넣습니다. 게시와 가짜 …

- **고칠 파일**: now.js (새) · index.html (<script src=now.js> · StudyUI · GramUI · LifeUI · startGame · gameOver · Raid/Battle 아이 쪽 걸기 · FB.send silent 옵션) · proto/house.html (<script> · go · 15초 타이머) · chat.js (stNow) · sw.js (CORE) · tools/swhash.py · server/firebase-rules.json
- **함수**: (새) HYNOW.set/mode/tick/flush/gone/msgPoll · StudyUI.begin · StudyUI.show · StudyUI.result · StudyUI.retryResult · StudyUI.close · StudyUI.finish · startGame / gameOver(달리기) · Raid·Battle 아이 들어감 · FB.send(print=silent) · (+2)
- **새 시험**: tools/tests/now753.py — 아이 기기(HY_FB_LOCAL · HYNOW.force · 죽은 프록시): Daily 30 3문제 → FB.get('/hy/now/<id>') q·tot·ok·ng·h · 처음 틀림 → 다시 문제 또 틀림 → x.k=2·x.w · clock.fast_forward 61초 → x.k=1 · 맞히면 x 없음 · 60초 동안 쓰기 3~4번(FB.send … · tools/tests/now753_town.py — proto/house.html?isle=1(가짜 3D) → w:'m' · d=곳 이름 · p 정수 2개 · go('yard') 하면 3초 안에 d 바뀜
- **넓힐 시험**: chat751 (친구 상태 s 그대로) · pad749 (학원 패드 로그인 아이 id 로 씀) · load752 (now.js 가 CORE 에 있어도 켜기) · mtperf (My Town 15초 계산 전후 JS ms · 10% 넘게 늘면 줄이기)
- **예상**: 5시간 · 260K 토큰 · **나누기**: 하위 1명(아이 쪽만 · 관리 화면 안 건드림). P1-A 와 같이 돌립니다. 데이터 모양(위 한 줄)은 P1-C 와 먼저 맞춥니다.
- **조심할 것**: 옛 아이패드 My Town 무게 때문에 15초 계산은 이미 있는 값만 읽습니다. webdriver 에서 끄지 않으면 다른 시험이 흔들립니다. chat.js 는 P4 도 고치므로 합칠 때 조심합니다. 이름을 안 고른 공용 패드는 안 씁니다(그래서 계정 없는 아이는 이름을 고른 뒤에만 보임). 💎 는 하루 3번 상한입니다(보석 원칙).

### P1-C 1-1 선생님 화면: 🟢 맨 위 한 줄 · 지금 접속 · 한 아이 지금 · My Town 지금

새 모듈 HyNowT(관리 파일 · HyChatT 옆):
- 관리 화면이 열린 동안만(open~close) FB.listen('/hy/now') 합니다. 60초 넘게 소식이 없는 줄은 셈에서 뺍니다. FB.listen 에 우선 옵션(prio)을 더해 /hy/now 는 실시간 연결을 지키고, 대신 /hy/dmg/<지난주> 를 6초 읽기로 내립니다(MAXES 4 · HyBoss.live 가 이미 4개 씀).
- 🟢 한 줄은 .adTop 안 머리 줄 밑에 둡니다(모든 탭 · 휴대폰·패드·PC). 「🟢 지금 6명 · 📖 2 · 🏡 3 · 🏃 1 · 🆘 1 ›」 이고, 아무도 없으면 「⚪ 지금 0명 · 마지막 14:52 콩콩」입니다. 받을 때만 0.5초씩 묶어서 다시 그립니다. 🏠 오늘의 a2Live 는 뺍니다. 수업 방이 열려 있으면 오른쪽에 「⚔️ 수업 중 2:14」를 둡니다(P1-E).
- 지금 접속 화면: 휴대폰은 아래에서 올라오는 한 장(adKidSh 방식), PC·패드는 오른쪽 칸입니다(P1-H 전까지는 서랍). 칩은 [전체 · 🆘 · 📖 · 🏡 · 🏃 · 💤] 입니다. 🆘 는 맨 위 빨강(단어 · 고른 답 · 몇 초째)으로 둡니다. 📖 는 Grade·Stage·몇 번째/30·최근 10 ✓✕, 🏡 는 곳·누구와, 🏃 는 Stage·점수를 보여 줍니다. 💤 는 li 가 2분 넘으면 흐리게 합니다. 노랑은 오늘 공부 0(HyDay.D 오늘 s 없음)이면서 My Town 30분 이상(HyDay.spans 의 m 합)인 아이입니다.
- 한 아이 지금: 줄을 누르면 kidSheet 맨 위에 「지금」 칸을 둡니다. 30칸 격자(h + q/tot), 🆘 지금 문제, 💬 정해진 말 4개(👏 잘하고 있어! · 💡 천천히 다시 읽어 봐 · 🙋 선생님한테 와 볼래? · 🌙 오늘은 여기까지!)와 「💎+5 같이」 토글(기본 끔)이 있고, 보내면 /hy/msg 에 쓴 뒤 「✓ 💡 보냄 14:58」을 보여 줍니다. ⏰ 오늘 시간 막대는 HyDay.timeCard 에서 한 아이 막대를 HyDay.bar(x) 로 뽑아 씁니다. 그 밑의 「이번 주 ›」가 지금의 kidV2 입니다.
- 🏡 My Town 지금: 처음 열 때 proto/isle-map5.js 를 받아, mapV5 의 섬·큰길·다리·광장만 SVG 로 그립니다. 그 위에 아이 점(p · 겹치면 숫자 묶음)을 찍고, 곳마다 목록과 「💬 마을 대화 방금」 3줄(/hy/day/vc<날> 마지막 3개)을 둡니다. 지도를 못 받으면 목록만 보여 줍니다.

- **고칠 파일**: index.html (관리 · FB.listen 옵션 · HyDay.bar) · proto/isle-map5.js (읽기만 · 관리 화면이 받음)
- **함수**: (새) HyNowT.listen/stop/html/top/kid/town/send · Admin.open · Admin.close · Admin.draw (머리 줄) · Admin.kidSheet · Admin.todayPane (a2Live 빼기) · Admin.act (nowOpen · nowMsg · nowChip) · FB.listen (prio) · (새) HyDay.bar
- **새 시험**: tools/tests/adm753.py ② — 가짜 /hy/now 8줄(공부 2 · 섬 3 · 달리기 1 · 🆘 1 · 💤 li 3분 1 · at 70초 전 1) → 🟢 글 「지금 6명 · 📖 2 · 🏡 3 · 🏃 1 · 🆘 1」 · 지금 접속 맨 위 🆘 · 💤 흐림 class · 노랑 1(오늘 s 0 + tl m 42분) · 한 아이 30칸 ✓10 ✕3 · 💡 보내기 → /hy/msg/<i …
- **넓힐 시험**: adm735 (지금 하는 중 줄 → 🟢 줄) · adm728 (머리 줄 높이 · 아래 탭) · tour738 (관리 탭 전부) · chat748 (기록 → 💬 채팅 그대로)
- **예상**: 6시간 · 300K 토큰 · **나누기**: 하위 1명(관리 화면). 가짜 /hy/now 로 P1-B 와 같은 때 시작할 수 있고, 합치기는 P1-A 다음입니다.
- **조심할 것**: FB 연결 4개 한도 때문에 /hy/now 가 6초 읽기로 떨어지면 다운로드가 오히려 늡니다. 시험으로 꼭 확인합니다. 휴대폰 머리 줄이 40px 늘어 화면이 좁아지므로 한 줄 · 14px 로 둡니다. 지도 파일 15KB 는 열 때 한 번만 받습니다. /hy 는 누구나 읽기라서 /hy/now 에 들어가는 단어·고른 답도 공개 자료가 됩니다(P7-3 표에 넣기).

### P1-D 1-2 📊 기록: 반 4주 흐름 · 출석 표(지금 Stage · 지난주 정답률) · 많이 틀린 단어 → 숙제

Code.gs rstat_ 에 out.wk 를 더합니다. 4주 시작 날(w3..w0)과 아이마다 {n, tag, real, days[4], q[4], ok[4], st} 이고, st 는 가장 최근 Daily 30 판의 단어장 칸 C.set 입니다. 이미 읽는 줄로 계산하므로 시트 읽기는 늘지 않습니다. 예전 per 4개는 그대로 둡니다(랭킹 통계 단추 수 그대로). SERVER_V 34 와 gs 전부는 P7 이 맡습니다.
관리 recWeek 위에 「📈 반 4주 흐름」을 둡니다. 반 칩은 그대로이고, 주마다 들어온 날 평균 막대 + 정답률 선(SVG) + 판 수 작은 글자, 지난주보다 ▲▼ 를 보여 줍니다. 이름 → 반은 명단 nkey 로 맞춥니다.
출석 표에는 「지금 Stage」(wk.st → 없으면 /hy/now d → 없으면 주간 체크 끝낸 Stage)와 정답률 옆 지난주(rk.per[1]) 화살표를 넣습니다. 빠짐 빨강과 반 평균 줄은 그대로입니다. 📕 많이 틀린 단어의 단추는 「📌 이 단어로 숙제」로 바꿔 P1-F 한 장을 엽니다.
서버 v34 전(rk.wk 없음)에는 이번 주·지난주 2묶음만 그리고, 「서버를 v34」 글은 띄우지 않습니다(1-7 원칙 · ⚙️ 연결에만 한 줄).

- **고칠 파일**: server/Code.gs · index.html (관리)
- **함수**: rstat_ (Code.gs) · recWeek · recPane · kModel (st · 지난주 정답률 붙이기) · (새) wk4Html
- **새 시험**: tools/tests/gs_rstat753.js — 가짜 시트 5주 줄 → wk 4칸 days·q·ok · st = 가장 최근 판 · per 4개 그대로 · 아이 이름·태그 · tools/tests/adm753.py ③ — rk.wk 있음 → 4묶음 · 3반만 고르면 3반 아이만 · 없음 → 2묶음 + 'v34' 글 없음 · 출석 표 Stage 칸 'G5-6 6-2' · 390 넘침 0
- **넓힐 시험**: gs_today667.js (rk 모양) · today667 (랭킹 통계 화면 단추 4개 그대로) · adm735 (이번 주 표) · gs_* 전부 (Code.gs)
- **예상**: 4시간 · 190K 토큰 · **나누기**: 하위 2명 가능 — Code.gs 1명(gs 시험 전부 돌림) · 관리 화면 1명(가짜 rk.wk 로 먼저)
- **조심할 것**: Code.gs 를 고치면 gs_*.js 를 모두 돌려야 합니다. rk.per 에 넣으면 랭킹 통계 단추가 늘어나므로 wk 는 따로 둡니다. 이름 맞추기가 어긋나면(공용 패드 이름 등) 반 평균이 틀어집니다. HyBoss.padN 이름은 뺍니다.

### P1-E 1-3 ⚔️ 수업: ⭐ 저장한 범위 칩 · ● 진행 중 띠 · 🔁 최근 수업 다시

📚 오늘 단어 한 줄(a3Sc) 아래에 ⭐ 범위 칩을 둡니다. /hy/roster/rng/<id> {nm, set, f, t, at} 이고 8개까지입니다. 「＋ 지금 범위 저장」이 있고, 길게 누르면 빼기 + ↩️ 되돌리기입니다. 칩을 누르면 adNowSet/From/To 를 채우고 nowRng 의 sync 를 부릅니다.
● 진행 중: rmHtml 을 맨 위 한 줄 띠로 접습니다. 「● 진행 중 · 🏫 교실 배틀 · 방 4321 · 2:14 · 들어온 아이 12/14 · ■ 끝내기」이고, 누르면 지금 카드(아이 · 💎 · 안 들어온 아이)를 펼칩니다. 끝내기는 두 번 그대로입니다. 🟢 맨 위 한 줄에도 「⚔️ 수업 중 2:14」가 나옵니다(모든 탭).
🔁 최근 수업 다시: recents()(이 기기 4개)와 ⭐ 즐겨찾기를 놀이 그림 바로 아래 한 줄로 옮깁니다. 「🔁 🏫 G5-6 6단원 배틀 5분 · 어제」를 누르면 startCfg 로 바로 방을 엽니다.

- **고칠 파일**: index.html (관리)
- **함수**: nowPane · rmHtml · paintRemote · favHtml · paintFav · nowRng · recents · act (새 rngSave · rngGo · rngDel · rmOpen)
- **새 시험**: tools/tests/adm753.py ④ — 범위 저장 → 칩 → 누르면 adNowSet/From/To 바뀜 · 다른 탭(같은 HY_FB_LOCAL)에서도 보임 · 진행 중 띠 남은 시간 · ■ 한 번은 안 끝남 · 최근 다시 → Battle.host 설정 그대로 · 390/820 넘침 0
- **넓힐 시험**: cls738 (그림 4개 · 창 · 넘침) · admin395 (📡 리모컨 · .adFavC.fav · 🕘 · ⭐ 되돌리기) · lob738
- **예상**: 3시간 · 130K 토큰 · **나누기**: 하위 1명 (P1-C 합친 뒤)
- **조심할 것**: admin395 의 선택자(#adRemote · .adFavC.fav · data-ad 이름)를 지킵니다. /hy/roster 는 아이 기기도 15초마다 읽으므로 범위 칩은 작게(8개 · 한 줄 80B) 둡니다. 파티 보드(BoardTV)는 LiveRoom 에 없으니 진행 중 띠에 안 나옴 → 필요하면 BoardTV 도 LiveRoom.put(코드로 봄).

### P1-F 1-4 📌 틀린 단어 숙제 · 💬 학부모 문자 한꺼번에 · ☰ 상태 숫자 · ⚙️ 설정 한 곳

(가) 📌 틀린 단어로 숙제: 아래에서 올라오는 한 장(a3Sh 모양)입니다. 반, 단어 8개(recWeek 의 반이 많이 틀린 단어 · ✕ 로 빼기), 방식 「🔁 두 번 맞히기」, 마감(내일/금요일/다음 주 월)이 미리 채워져 있고 「📌 3반에 숙제 내기」만 누르면 됩니다. → /hy/hw/cur/<id> {kind:'words', set:'@words', ws, goal:2, due, title:'틀린 단어 8개', team, on, at}.
아이 쪽 HyHW 에 isW/liveW 를 더합니다. Daily 30 지도 칩 「📌 단어 숙제 0/8」 + 「다음: 단어 숙제」를 누르면 Study.quick(ws) 판(16문제)이 열립니다. /hy/hw/res/<id>/<아이> {n, done = 두 번 다 맞힌 단어 수, tot 8} 이고, 선생님 숙제 표(rows/table)는 그대로 씁니다. 옛 게임은 '@words' 를 모르는 책으로 보고 지나칩니다(@gram 과 같은 방법).
(나) 💬 이번 주 학부모 문자 한꺼번에: 한 장입니다. 반 칩, 아이마다 글(pMsg · 빠짐이면 v2Txt), 복사하면 「✓ 14:02」, 「남은 3명 / 5명」, 「📋 남은 사람 모두 복사」가 있습니다. 이번 주(월요일 열쇠) 동안 이 기기에 기억합니다.
(다) ☰ 더보기 숫자: 숙제·시험(숙제 n · 열린 시험 n) · 보상(안 받은 보상 n · 줄 상품 n — todo 의 셈 재사용) · 보내기(보이는 공지 n) · 설정(승인 대기 n · 연결 문제 ●). PC·패드는 위/세로 탭에 작은 숫자로 보여 줍니다.
(라) ⚙️ 설정 한 곳: SUBS 를 🔌 연결(keyPane + connCard + pairCard) · 🔐 계정(AcctAdm.card) · 🏆 랭킹 단계(rlvCard) · 🏷 태그(tagCard) · 📊 이 기기 · 🛠 고치기 · 💾 옮기기로 바꿉니다. 👥 아이들 탭 아래 세 카드는 빼고, 아이 한 장 kdJump 는 ⚙️ 해당 칸으로 가게 합니다.

- **고칠 파일**: index.html (관리 · HyHW · StudyUI 지도 칩)
- **함수**: recWeek · act (새 wHwOpen · wHwGo · pmOpen · pmCopy) · HyHW.norm/mine/card/go/report/rows/pane (isW · liveW) · StudyUI.path / barUpd (칩) · morePane · setPane · body (class) · act kdJump · v2 / (새) pmWeek
- **새 시험**: tools/tests/hw753.py — 선생님 한 장 → /hy/hw/cur kind 'words' ws 8 · 3반 아이 지도 칩 「단어 숙제 0/8」 · Study.quick 16문제 SOLVE → res done 8/8 · 4반 아이 안 보임 · 선생님 숙제 표 8/8 · HyHW.live 에 '@words' 넣어도 옛 길(Stage 숙제) 안 깨짐 · tools/tests/adm753.py ⑤ — 문자 한 장: 남은 수 · ✓ 시각 · 다음 주(시계 +7일)면 지움 · 더보기 숫자 4개 · ⚙️ 칩 7개 · 👥 아이들에 랭킹·태그·계정 카드 없음 · kdJump → ⚙️ 🏆
- **넓힐 시험**: hw653 · hw355 · adm728 (더보기) · adm735 (kdJump) · rank631 · tag404 (카드 자리) · acct723 · acct742 · audit_c_approve_lost_relogin (계정 카드 자리) · tour738
- **예상**: 6시간 · 280K 토큰 · **나누기**: 하위 2명 — (가) 숙제(아이 쪽 포함) 1명 · (나)(다)(라) 관리 1명 · 같은 파일이라 책임자가 차례로 합침
- **조심할 것**: 아이 화면이 조금 바뀝니다(지도 칩 하나 · 시안 P1-4e). /hy/hw/res 규칙은 n 10자입니다. 계정·랭킹·태그 카드를 찾는 시험의 선택자가 많습니다(acct723 등). 숙제 문제 수 16개가 많으면 단어 6개로 줄입니다.

### P1-G 1-5 👥 계정 관리: 🧹 한 번에 정리 · 🏫 모두 나가게 · 🙋 게스트 단추 · 계정 없는 아이

👥 아이들 맨 위에 「👥 명단·계정 정리」 카드를 둡니다.
- 🧹 겹친 줄 n · 반 없음 n · 선생님 이름 줄 n → 「🧹 한 번에 정리」. rsClean · padClean · nocAll 은 두 번 누르기에서 빼고, 바로 지운 뒤 ↩️ 되돌리기를 10초 보여 줍니다. 반 지우기·아이 빼기는 두 번 그대로입니다.
- 🔐 계정 없는 아이 n명: AdmA.L 의 rid 를 명단과 맞춥니다. 표 이름 옆에 「🔐 없음」을 붙이고 칩으로 거릅니다. 「＋ 계정 만들기 ›」는 ⚙️ 🔐 로 가고, 🔔 승인 대기 n 도 둡니다.
🏫 학원 패드 「🚪 모두 나가게」: /hy/acon/out = 시각을 씁니다. 학원 패드만 acct.js Idle 이 30초마다 /hy/acon/out 을 읽고, 로그인 뒤의 값이면 「10초 뒤 저장하고 나가요」(Idle.ask 와 같은 창)를 띄운 뒤 UI.bye(true) 합니다. 저장(park)이 실패하면 나가지 않고 그대로 둡니다.
🙋 게스트 단추: /hy/acon/gst(없으면 끔)입니다. 켜졌을 때만 학원 패드 로그인 화면(UI 'pad')에 「🙋 게스트로 하기」가 나오고, v726 게스트와 같은 잠금을 씁니다.
규칙: /hy/acon/{pc,out,gst} 를 server/firebase-rules.json 에 더합니다(지금 없음). 게시는 P7 입니다.

- **고칠 파일**: index.html (관리) · acct.js (AdmA · Idle · UI pad) · server/firebase-rules.json
- **함수**: team · kidsTbl · act (rsClean · padClean · nocAll · undo) · AdmA.padHtml · AdmA.act (새 padOut · gst) · Idle.tick · UI (pad 화면)
- **새 시험**: tools/tests/acct753.py — fake_acct_srv.js + 죽은 프록시: 학원 패드 로그인(토토) → 선생님 「모두 나가게」 → 40초 안에 저장·나감 · 저장 실패 흉내 → 안 나감 · 게스트 끔 = 단추 없음 · 켬 = 🙋 → 게스트 잠금(My Town·상점 🔒) · tools/tests/adm753.py ⑥ — 🧹 한 번 → 지워짐 · ↩️ → 다시 · 계정 없는 아이 4명 표시 · 칩
- **넓힐 시험**: dup365 · roster751 (두 번 → 한 번 누르기로) · pad749 · acct723 · audit_c_kicked_dev_stuck · audit_c_leave_nosave (나가기 저장)
- **예상**: 4시간 · 200K 토큰 · **나누기**: 하위 1명
- **조심할 것**: 한 번에 지우면 실수할 수 있으므로 되돌리기가 꼭 있어야 합니다. 하는 중인 아이의 기록을 잃지 않게 저장이 먼저입니다. 규칙이 없으면 조용히 401 이 납니다(v354 때처럼). 그래서 acct753 에서 가짜 서버가 /hy/acon 쓰기를 받는지 봅니다.

### P1-H 1-6 PC·가로 패드: 왼쪽 세로 탭 + 두 칸 · 📺 TV 로 크게 · 👏 모두에게 칭찬

화면 폭 1100 넘음(PC 1366 · 가로 패드 1180×820):
- .sheetIn.adIn 폭은 최대 1500 입니다. #adTabs 는 왼쪽 세로 레일(84px · 아이콘+글자 · 🏠 숫자)로 바꾸고, tabInd 는 세로로 움직이게 하거나 끕니다.
- 본문은 두 칸 grid 입니다(왼쪽 목록 minmax(0,1fr) · 오른쪽 440px). 👥 아이들은 표 | 아이 한 명이고, adKidSh 를 겹치는 서랍 대신 오른쪽 칸(.wd2)에 넣어 겹침이 없습니다. 🏠 오늘은 챙길 아이 | 지금 접속, 📊 기록은 보기 | 고른 아이입니다.
- 1100 아래(세로 패드 820 · 1024)는 지금처럼 둡니다.
📺 TV 로 크게: 지금 접속 판을 전체 화면으로 크게 보여 줍니다(requestFullscreen · 안 되면 꽉 찬 겹). 이름 · 하는 곳 · 진행 막대만 보이고, 정답률·🆘·틀린 답은 숨깁니다. 「✕ 나가기」가 있습니다.
👏 모두에게 칭찬: 지금 접속한 아이 모두에게 /hy/msg {e:'clap'} 를 보냅니다(💎 없음 · 5분에 한 번).

- **고칠 파일**: index.html (관리 CSS · draw · kidSheet · tabInd)
- **함수**: draw · tabInd · kidSheet (.wd2) · body · (새) HyNowT.tv · (새) HyNowT.praiseAll
- **새 시험**: tools/tests/adm753.py ⑦ — 1366×900 · 1180×820: 레일 세로(버튼 left 같음) · 목록 오른쪽 끝 ≤ 그 아이 칸 왼쪽 · 820×1180 · 1024×1180 은 서랍 그대로 · 📺 화면 innerText 에 '%' 와 🆘 없음 · 👏 → /hy/msg 아이 수만큼 · 5분 안 다시 누르면 안 감
- **넓힐 시험**: tour738 (lpad 1180 · tv 1920) · adm735 (1024 패드 서랍) · lob738
- **예상**: 4시간 · 190K 토큰 · **나누기**: 하위 1명 (마지막 · 앞 단계 다 합친 뒤)
- **조심할 것**: 옛 사파리용으로 dvh·:has 없이 만듭니다. 1024 패드는 adm735 가 서랍을 보는 기준이라 1100 으로 나눕니다. tour738 의 '#adTabs [data-t]' 를 그대로 쓰므로 id 를 유지합니다. 📺 는 아이들이 보는 TV 라서 숨길 것을 꼭 확인합니다.

### P1-I 묶기 · 시험 · 사진 · 부하 숫자

관리 화면을 여는 FAST 시험 51개 + 새 adm753 · now753 · now753_town · hw753 · acct753 · gs_rstat753 를 FAST 에 넣습니다. Code.gs 를 고쳤으므로 gs_*.js 전부(P7 과 같이) 돌리고, tour738 을 4기기로 돌립니다. 관리 화면 사진은 전후로 찍습니다(390 · 820 · 1180×820 · 1366 · 탭마다). /hy/now 부하는 시험에서 센 쓰기 수 × 실제 크기로 하루 다운로드를 다시 셉니다. P0-3 정리 표에 Admin 죽은 함수(dash · kidInfo · setup)를 넘깁니다.

- **고칠 파일**: tools/tests/run_all.py · tools/audit/BIG753_*.md (보고 · 책임자)
- **함수**: 
- **새 시험**: 
- **넓힐 시험**: 관리 묶음 51개 전부 · tour738 phone/pad/lpad/tv
- **예상**: 3시간 · 120K 토큰 · **나누기**: 책임자 + 하위 1명(시험 돌리기 · HY_WORKERS=2)
- **조심할 것**: 같이 돌 때만 실패하는 시험은 혼자 다시 돌려 「흔들림」으로 따로 적습니다.

<details><summary>잰 것 (9)</summary>

- **휴대폰·패드·PC 에서 표(.adTbl)가 옆으로 잘리는 폭** — 390: 📊 기록 오늘 보기 118px(오늘 한 아이 8칸) · 시트 표 41px(이번 주 출석) · 272px(아이별 이번 주 13칸). 820: 시트 표 36 · 267px. 1366: 시트 표 75px. 화면 전체 옆 넘침은 모든 탭 0.
- **「서버를 vNN 으로」 안내가 새 서버(v33)에서도 나오는지** — 시트 표에 4개(v23 랭킹 통계 · v21 모드 사용 · v19 며칠 뒤 · v20 문법)가 나옵니다(사진 out/bug_A_rec_sheet.png). 👥 아이들 「🔐 아이 계정」에 「v27 로 올려야」 1개. 서버가 정상(v33)이고 연결이 될 때는 0개.
- **같은 경고가 몇 탭에 반복되나** — 연결 끊김: 「서버에 연결하지 못했어요」가 ⚔️ 수업 · ☰ 더보기 · 📊 시트 표 3탭. 이 기기 연결 안 됨(badkey): 「⚠️ 이 기기는 아직 선생님 기기로 연결되지 않았어요」가 ⚔️ · ☰ · 📊 시트 표 · ⚙️ 4탭. 서버 확인 중(늦은 답): 「서버 확인 중…」이 📊 시트 표 · ⚔️ 2탭.
- **카테고리바(📊 기록 보기 줄) 모양** — 세 크기 모두 5개 중 「시트 표」만 둘째 줄로 밀려 있습니다(4칸 틀). 크롬은 :has() 를 지원해 「모두 펼치기」 띠는 숨어 있습니다. 옛 사파리·옛 크롬에서는 보이고, 그런 기기는 여기서 못 돌립니다(이 컴퓨터에는 크로미움만 있음).
- **PC 1366 아이 한 명 서랍이 표를 덮는 정도** — 서랍 폭 460px(.wd)이 오른쪽에 겹쳐 👥 표의 숙제 일부와 정답률 칸이 가려집니다(사진 out/verify_1366_class_kid.png).
- **/hy/now 한 줄 크기와 선생님 화면 하루 다운로드** — JSON 99~203B(달리기 · 섬 · 공부 · 🆘) · SSE 한 번 151~255B. 지금 15명 · 선생님 화면 5시간 · 기기 1대 = 하루 3.0MB(무료 360MB 의 0.8%) · 30명 · 5시간 · 2대 = 12.1MB(3.4%) · 40명 · 6시간 · 2대 = 19.4MB(5.4%). 아이 쓰기 응답을 print=silent 로 하면 30명 × 1.5시간 4.6MB → 2.8MB(헤더만). 선생님 말 20초마다 읽기 = 30명 × 1.5시간 약 2.4MB. 바뀐 칸만 PATCH 하면 SSE 한 번이 약 100B 로 줄어듭니다(짐작).
- **선생님 기기 Firebase 실시간 연결 수** — 한도 4개를 HyBoss.live(/hy/roster · /hy/boss · /hy/dmg 이번 주 · 지난주)가 이미 다 씁니다(코드로 봄). /hy/now 를 그냥 더하면 6초마다 통째로 읽기로 떨어집니다(30명이면 약 5KB × 600번/시간 ≈ 3MB/시간 · 계산). 그래서 P1-C 에서 우선 옵션을 넣고, 시험에서 FB.stat() 로 확인합니다.
- **관리 화면에 걸린 시험 수** — FAST 51개(+ FAST 밖 perf738). 🧹 두 번 누르기를 가정하는 것은 dup365 · roster751 입니다.
- **지금 화면 열기 도우미 검증** — 390/820/1366 모두 페이지 오류 0입니다. 「연결 좋음」(FB.mode 바꿈) · 🧹 정리 카드 · 🔐 가짜 계정 6명 + 승인 1 · 진행 중 교실 배틀(방 4321 · 4:14 · 들어온 3 · 안 들어옴 2) · offline 안내 4개 · 아이 Daily 30 📌 숙제 칩까지 됐습니다. 사진은 plan/P1/out/*.png(지금 화면 30장)에 있습니다.

</details>


<details><summary>규칙과 부딪힐 수 있는 것 (11)</summary>

- 보석 원칙: 💬 정해진 말 + 💎+5 는 새 보상 길입니다. 선생님이 켤 때만 · 한 아이 하루 3번 · 👏 모두에게는 💎 없음으로 막고, 규칙에서 g 는 0|5 만 받습니다(질문 2).
- 사파리 15: 지금 관리 화면 CSS 에 이미 :has() 가 2곳(index.html CSS 1133 html:has(#shAdmin.on) · 1301 #adBody:has(...))이 있어 원칙에 어긋나고, 1-7 카테고리바 원인 후보입니다. 둘 다 JS class 로 바꿉니다. 새 코드에는 :has · color-mix · structuredClone · (?<=) · Array.at 을 쓰지 않습니다. 관리 창 높이의 dvh(873 · 1074 · 1129)는 사파리 15.4 아래에서 무시되므로 vh 값을 먼저 씁니다.
- 진짜 서버에 쓰지 않기: now.js 는 navigator.webdriver 에서 쓰지 않습니다(HYNOW.force 일 때만 · mtLog 와 같은 방식). 새 시험은 HY_FB_LOCAL 또는 fake_acct_srv.js 와 죽은 프록시 {server:'http://127.0.0.1:9'} · service_workers='block' 로만 돌립니다.
- 규칙 없이 쓰면 조용히 401 이 납니다(v354). /hy/now · /hy/msg · /hy/acon(pc·out·gst)이 server/firebase-rules.json 에 없습니다. 지금도 /hy/acon/pc 쓰기가 규칙에 없어 실패해도 「켰어요」가 뜰 수 있습니다(코드로 봄). 규칙 초안은 P1 이 쓰고, 게시·가짜 서버 흉내·플레이그라운드 목록은 P7 이 맡습니다.
- 보안: /hy 는 누구나 읽기이고 /hy/now · /hy/msg 는 누구나 쓰기가 됩니다. 칸 이름·길이·말 4종류만 받게 검사하고 P7-3 순서표에 넣습니다. 막힌 단어·고른 답이 공개 자료가 되는 점을 보고에 적습니다.
- Firebase 무료: 선생님 기기의 실시간 연결 한도(MAXES 4)를 HyBoss.live 가 이미 씁니다. /hy/now 가 6초 읽기로 떨어지면 다운로드가 늡니다. 우선 옵션과 print=silent 를 넣고, 아이 기기는 실시간 연결을 더 쓰지 않습니다(GET 20초 · 동시 연결 100 한도 지키기).
- 아이 화면 원칙: 선생님 말 띠는 보낼 때만 3초 나오는 작은 띠입니다(매일 뜨는 공지 창 아님). 아이에게는 정해진 말 4개만 가고 자유 글은 없습니다. 「생일」 글자는 아이 화면에 새로 넣지 않습니다(계정 만들기 칸의 「생일 6자리」는 선생님 화면 · 그대로).
- 아이 실명: 시험·시안은 지어낸 별명(토토 · 별사탕 · 콩콩 · 몽글 · 뭉치 · 젤리 · 쿠키 · 마루 · 포포 · 방울)만 씁니다. 도우미 p1_admin_open.py 도 별명만 씁니다.
- server/Code.gs(rstat_)를 고치면 tools/tests/gs_*.js 를 모두 돌립니다. SERVER_V 34 는 P7-2 와 한 번에 올립니다(옛 게임과 같이 돌아가게 per 모양은 그대로).
- 관리 화면을 여는 FAST 시험이 51개입니다. id·data-ad 이름(#adTabs · #adNav · #adBody · #adKidSh · #a2KList · #adRemote · .adFavC.fav · rsClean …)은 지킵니다. dup365 · roster751(두 번 누르기)과 rank631 · tag404 · acct723(카드 자리)은 같이 고칩니다.
- 옛 아이패드 My Town 무게: house.html 15초 계산은 이미 있는 값(where · hero 위치 · VLN.tree)만 읽고, mtperf 숫자 전후를 봅니다.

</details>


<details><summary>이 단계 질문과 기본값 (16)</summary>

- **/kchat/on(친구 상태)과 /hy/now(선생님용)를 하나로 합칠까요?** → 기본: 쓰는 곳(타이머 · 지금 무엇을 하나 판단)만 now.js 하나로 합치고, 길은 둘 그대로 둡니다. /kchat/on = 친구에게 보이는 짧은 상태(로그인한 아이만 · 1분마다) · /hy/now = 선생님만 보는 자세한 것(모든 아이 · 15~20초마다).  
  _까닭_: /kchat/on 은 규칙상 로그인한 아이 기기만 읽을 수 있어 선생님 기기가 못 읽습니다. 계정 없는 아이·공용 패드는 쓰지도 못합니다. 하나로 합치면 친구들이 서로의 「막힌 단어 · 정답률」을 보게 됩니다.
- **💬 정해진 말에 💎+5 를 같이 보낼 수 있게 할까요? (보석 원칙)** → 기본: 선생님이 「💎+5 같이」를 켤 때만 보냅니다(기본 끔). 한 아이가 하루에 3번(15개)까지만 받습니다. 👏 모두에게 칭찬은 💎 없이 보냅니다.  
  _까닭_: 사용자 원칙은 「보석을 많이 주는 새 보상 금지」입니다. 지금도 선생님 💎+10(조치)이 있어 작은 칭찬은 맞지만, 자주 누르면 쌓입니다. Firebase 로 바로 가는 💎 는 /hy/gift 처럼 누구나 쓰기가 되므로 규칙에서 g 를 0 또는 5 로만 받습니다.
- **「막힌 아이 🆘」는 언제로 볼까요?** → 기본: 같은 문제를 2번 틀림(처음 틀린 뒤 다시 문제에서 또 틀림)이거나, 한 문제에 60초 넘게 있을 때입니다. 맞히거나 다음 문제로 가면 풀리고, 3분이 지나도 저절로 내려갑니다.  
  _까닭_: 지금 Daily 30 은 처음 틀리면 바로 한 번 더(retryNow)라서 「2번 틀림 = 정답 보기 직전」이 가장 잘 맞습니다. 60초는 읽기가 느린 유치부에게 짧을 수 있습니다(유치부는 90초도 가능).
- **💤 「손 안 댐」과 「나감」 기준** → 기본: 화면이 켜져 있는데 2분 넘게 안 만지면 💤 흐리게 보입니다. 다른 앱으로 가거나 화면을 끄면(숨김) 바로 지웁니다. 60초 넘게 소식이 없는 줄도 선생님 화면에서 뺍니다.  
  _까닭_: 지시서는 pagehide 지움만 말합니다. 하지만 옛 아이패드 사파리는 앱을 바꿀 때 pagehide 가 잘 안 와서, 숨김(visibilitychange)도 지움으로 봐야 정확합니다.
- **📺 TV 로 크게 — 교실 TV 에 무엇을 보여 줄까요?** → 기본: 「지금 함께 공부 중」 판: 이름 · 하는 곳 · 진행 막대만 보여 주고, 정답률 · 🆘 · 틀린 답은 숨깁니다.  
  _까닭_: 교실 TV 는 아이들이 함께 봅니다. 막힌 아이·정답률이 보이면 놀림이 될 수 있습니다.
- **⚙️ 설정 한 곳으로 옮기면 👥 아이들 탭 아래의 🔐 아이 계정 · 🏆 랭킹 단계 · 🏷 태그 카드는 빠집니다. 괜찮을까요?** → 기본: 옮깁니다. 👥 아이들 = 명단 · 정리 · 계정 없는 아이 표시만 두고, 아이 한 장 「⋯ 더」에서 그 아이의 랭킹 단계·태그로 바로 가는 길은 둡니다.  
  _까닭_: 1-4(⚙️ 한 곳)와 1-5(👥 계정 관리)가 같은 카드를 말하고 있어 자리를 정해야 합니다. 시험 rank631 · tag404 · acct723 의 자리도 바뀝니다.
- **🧹 한 번에 정리 — 어디까지 한 번 누르기로 할까요?** → 기본: 정리 · 패드 이름 빼기 · 반 없음 모두 빼기 = 한 번 + ↩️ 되돌리기(10초). 반 지우기 · 아이 한 명 빼기 = 지금처럼 두 번.  
  _까닭_: 지시서는 정리 카드만 말합니다. 반 지우기는 영향이 커서 두 번이 안전합니다(v351: 패드에 따라 확인 창이 안 뜸).
- **🏫 「모두 나가게」를 누르면 하는 중인 아이도 바로 나가나요?** → 기본: 「10초 뒤에 저장하고 나가요」 창(지금 10분 자동 나가기와 같은 창)을 띄운 뒤 저장되면 나갑니다. 저장이 실패하면 나가지 않습니다.  
  _까닭_: 문제 풀던 기록을 잃지 않게 하려고 합니다. 패드는 30초마다 확인하므로 최대 40초쯤 걸립니다.
- **🙋 학원 패드 게스트 — 무엇을 할 수 있고 기록은?** → 기본: v726 게스트와 같게 Daily 30 · 달리기만 됩니다(My Town · 채팅 · 상점 · 수업 게임 잠김). 기록은 패드에 남기지 않습니다. 선생님이 끄면 다음 로그인부터 단추가 사라집니다.  
  _까닭_: 계정이 아직 없는 아이나 체험 온 아이를 위한 것이지만, 기록이 남으면 다음 아이 것과 섞입니다.
- **틀린 단어 숙제를 새 숙제 종류(단어 숙제)로 만들까요?** → 기본: 네. 반이 많이 틀린 단어 8개 · 단어마다 2문제(16문제) · 아이 Daily 30 지도 칩 「📌 단어 숙제」로 만들고, 옛 게임에는 안 보이게(@words) 합니다.  
  _까닭_: 지금 숙제는 Stage 범위·문법 단원뿐입니다. 단어를 Stage 로 바꾸면 여러 책에 흩어져 숙제가 너무 커집니다. 아이 화면이 조금(칩 하나) 바뀌므로 시안 P1-4e 를 함께 봐 주세요.
- **학부모 문자 「✓ 복사함」을 얼마나 기억할까요?** → 기본: 이번 주(월~일) 동안 이 기기에만 기억합니다(선생님 휴대폰과 PC 는 따로).  
  _까닭_: 지금은 오늘만 기억합니다(🏠 챙길 아이용). 주 단위 문자는 주 내내 남아야 「남은 수」가 맞습니다. 기기끼리 같이 쓰려면 /hy 에 써야 해서 아이 기기 다운로드가 늡니다.
- **반 4주 흐름 · 지금 Stage 자료는 어디서?** → 기본: Code.gs 랭킹 통계(rstat_)에 4주 칸 · 최근 Stage 를 더하고 서버 v34 로 올립니다(P7 과 같이 · Firebase 다운로드 0). 올리기 전에는 이번 주 · 지난주 2묶음만 보여 주고, 「서버를 v34」 글은 띄우지 않습니다.  
  _까닭_: /hy/day 로 계산하면 28일치 날 노드를 받아야 합니다(날마다 아이들 tl 이 들어 있어 무거움). 시트 쪽은 이미 그 줄을 읽고 있습니다.
- **(정할 것 ⑦) /hy 보안 — 새 길 /hy/now · /hy/msg 도 지금처럼 누구나 쓰기로 둘까요?** → 기본: 이번에는 /hy/day 처럼 누구나 쓰기로 두되, 규칙에서 칸 이름·길이·시각·말 종류(4가지)·💎(0|5)만 받습니다. 「로그인한 아이만 · 자기 칸만」으로 닫는 일은 P7-3 순서표에 넣습니다.  
  _까닭_: 계정 없는 아이(정할 것 ⑥)도 보여야 해서 지금 바로 로그인만으로 닫을 수 없습니다. 다만 /hy 는 누구나 읽기라서 막힌 단어·고른 답도 공개 자료가 됩니다(이름은 이미 /hy/day 에 있음).
- **(정할 것 ⑧) Firebase 무료 그대로?** → 기본: 무료 그대로 둡니다. /hy/now 는 하루 3~19MB(360MB 의 1~5%)로 셉니다. 선생님 기기의 연결 4개 한도 때문에 6초 읽기로 떨어지지 않게 하는 것을 시험으로 확인합니다.  
  _까닭_: 관리 화면을 두 기기에서 하루 종일 켜 두면 숫자가 두 배가 됩니다. 70% 를 넘을 일은 없다고 봅니다(계산).
- **(정할 것 ⑥) 계정 없는 아이(예전 공용 패드에서 이름 고르는 아이)도 「지금 접속」에 나와야 하나요?** → 기본: 이름을 고른 뒤에는 나옵니다(Kid.me 가 있을 때 · HyDay 와 같은 id). 이름을 안 고른 공용 패드는 안 나옵니다. 👥 아이들 표에는 「🔐 계정 없음」 표시를 붙입니다.  
  _까닭_: 공용 패드 코드는 이번에 지우지 않으므로(⑥ 기본), 그 아이들도 선생님이 봐야 합니다.
- **P1 을 P0-2(index.html 나누기) 뒤에 시작해도 될까요?** → 기본: 네. 관리 화면이 따로 파일로 옮겨진 뒤에 시작합니다. 그동안 P1-B(아이 쪽 now.js)와 Code.gs 칸 더하기는 먼저 해도 됩니다.  
  _까닭_: P0-2 계획이 관리 화면(JS 254.7KB · CSS 55KB)을 밖으로 뺍니다. 같은 줄을 두 단계가 동시에 고치면 합치기가 어렵습니다.

</details>


## P2 버그 + 2~4차 점검  — 약 54.5시간 · 20,180K 토큰

P2 에서 할 일은 여섯 가지입니다. ① 1차 점검 시험 가운데 아직 FAST 목록 밖에 있는 61개(세어 보니 지시서 숫자가 맞음)를 다시 돌려 ⓐ 이미 고쳐짐 · ⓑ 아직 버그 · ⓒ 예전 공용 패드 때문에 생기는 것으로 나눕니다. ② 아이들이 매일 겪는 버그부터 고칩니다(도전장 ✕ · 소리가 같은 말 · 이어 하기 기록 · 처음 이어서 하기 · 연타 · 답이 보이는 보기). 두 하위 담당이 맡고, 한 명은 공부 흐름을, 다른 한 명은 보기 만들기를 고칩니다. ③ 기기 시계에 기대는 하루 보상 7가지를 「서버 시각 공통 함수 하나」로 묶습니다. guard.js 에 두면 게임과 My Town 이 같은 함수를 씁니다. ④ 2~4차 점검(D~K 8영역)을 1차처럼 「찾기 → 반박 → 재현 → audit 시험」 순서로 둘씩 돌립니다. ⑤ 알려진 작은 것 8개를 고칩니다. 그중 fall/fail 이 생기는 까닭은 찾았습니다. fail 의 사전 뜻에 「(시험에) 떨어지다」가 있어서 fall(떨어지다)과 같이 정답이 됩니다. ⑥ err 기록은 사람이 허락한 뒤에 읽습니다. 표본 10개를 돌려 보니 4개는 이미 고쳐졌고 4개는 버그가 그대로였습니다. 나머지 2개는 시험 쪽 문제였습니다(탭 덮개가 꺼진 채 돌았고, 화면이 새로 켜지는 중에 읽기를 시도함).


<details><summary>지금 코드에서 확인한 것 (25)</summary>

- audit_*.py 76개 가운데 FAST 안에 있는 것은 15개(C 계정·저장 13개와 저장 실패 2개)이고, FAST 밖은 61개입니다. FAST 전체는 336개입니다(지시서의 333개에 load752 · arena747c · arena750 을 더한 수). 지시서가 ⓐ 예로 든 audit_c_storage_fail_silent 는 이미 FAST 안에 있습니다. — `tools/tests/run_all.py:19-24 (FAST) · 목록은 plan/P2/audit_lists.json`
- 1차 보고서의 줄 번호는 v752 와 어긋납니다. 18000~23000줄은 약 +100, 25000~26000줄은 약 +170, 30000줄 넘는 곳은 약 +200 밀렸습니다. 그래서 하위 담당은 줄 번호가 아니라 함수 이름으로 찾아야 합니다. — `예: 도전장 시작(StudyUI.startDuel)은 보고서 21390 → 지금 index.html:21487 · 오늘의 미션 날짜(DM.day)는 25734 → 25908 · 도전장 보석(Duel.gem)은 31434 → 31631`
- A1 도전장: 도전장 표시(duel)를 지우는 곳이 판 끝내기(finish) 한 곳뿐입니다. ✕ 를 누르면 기록(log)만 남기고 길 화면(path)을 부릅니다. 판을 여는 7곳(start · retry · readStory · weekly · exam · review · resume)은 도전장 표시를 지우지 않습니다. path() 도 도전장 표시가 남아 있어 내 책으로 돌아가지 않습니다. 시험을 다시 돌려 BAD 를 확인했습니다(13초). — `index.html:21487 StudyUI.startDuel · 21494 finish(this.duel=null) · 22245-22248 #stQuit · 20253 path() · 20526 start · 20550 retry · 20553 readStory · 20555 beg …`
- A3 오늘 기록: 「이 판은 이미 셌다」 표시(this._dy)가 메모리에만 있습니다. 이어 하기 저장(saveCur)에도 되살리기(resume)에도 이 표시가 없습니다. 오늘 기록 더하기(HyDay.add)는 FB.inc 로 그냥 더합니다. — `index.html:21655-21656 StudyUI.log · 20584 saveCur · 20596 resume · 25328 HyDay(add 25336)`
- A4 처음 이어서 하기: go() 가 자료 받기(DexData.load · loadEasy 가 다시 loadTalk · loadBex 를 부름)를 시작만 하고, 기다리지 않고 바로 판을 엽니다(resume 또는 start → Study.build). 이 받기 함수들은 기다릴 약속(Promise)을 돌려주지 않습니다. 자료 크기는 예문 bex 1.97MB · 대화 talk 1.91MB · 도감 dex2 1.62MB 입니다. sw.js 는 data/*.json 을 인터넷에서 먼저 받습니다. — `index.html:20611 StudyUI.go · 30752 loadTalk · 30755 loadBex · 30764 loadEasy · 30767 DexData.load · 20527 중등만 hsqLoad 를 기다림 · sw.js:164`
- 연타: 너무 빨리 누름 막기(FAST)는 🚩 시험(oly)과 ★2 확인(chk) 판에만 걸립니다. 누름 막기 시각(_guard)은 저절로 넘어갈 때만 생기고, 확인 단추(#stCheck)에만 걸립니다. 끝 화면 단추에는 막기가 없습니다. 상점의 「정말 살까요?」(arm) 다음 사기(buy)에도 시간 막기가 없습니다. — `index.html:21064 StudyUI.click(21084 FAST) · 21106 check · 21240·21352 _guard 생김 · 22255 #stCheck · 22256-22262 끝 화면 단추 · 30706 ShopUI.act(30713 this.arm=id) · …`
- 이어 하기 저장 목록(saveCur)에 빠진 칸이 있습니다. 문제 칸은 miss · hn · got · used(A7), up · upk · upNm(A17), 문법 카드 gk · c · ci · cn · dc(A16) 가 빠졌습니다. 판 칸은 rvN · rvOk · rvMiss · spW · 카드 통계 cs 가 빠졌습니다(§8). 처음 틀린 뒤 「한 번 더」(try2)는 저장을 부르지 않습니다. 문법 카드(GNote.card)는 오류가 나면 catch 안에서 c.h 를 또 읽습니다. — `index.html:20584-20589 saveCur · 21155 try2 · 21760 GNote.gate · 21775 GNote.card · 19538 Study.upQ`
- A2·A11·A19 소리가 같은 말: 소리 같은 말 목록(HOMO)에 짝 40여 개만 있습니다. board/bored · aunt/ant · weather/whether · waist/waste · fair/fare 등 17쌍이 빠졌습니다. 보기 거르기(decoys 안의 homo())와 받아쓰기 뜻 보이기(hasHomo)는 둘 다 이 목록만 봅니다. 모음 듣기(vhearQ)의 나머지 보기(rest)는 homo 로 거르지 않습니다. 듣기 시험을 다시 돌려 BAD 를 확인했습니다(51초). — `index.html:18613-18616 HOMO · 18621 homo/hasHomo · 18559-18568 decoys · 18830-18833 vhearQ · 19753 strictPool · 19760 strictOpts · 19784 chkQ listen · 20829 받아쓰 …`
- fall/fail: 보기를 만들어 보니 fall 이나 fail 이 든 Stage 10개 모두에서 둘이 60번 중 60번 같이 나왔습니다(elem 5-1·5-4 · g56 7-1·7-4·9-2·9-4 · jl 20-1·20-3 · mid 8-3·8-4). 사전(bex.json)에서 fail 의 뜻은 「실패하다, 떨어지다, (시험에) 떨어지다」입니다. 그래서 g56 7-4 「떨어지다, 넘어지다」 k2e 문제에서는 fail 도 정답이 됩니다. 보기 거르기(decoys)는 보기 단어의 Stage 뜻(x.ko)만 보고 사전 뜻은 보지 않습니 … — `index.html:18559 decoys(18562 kos·koParts 만) · data/bex.json fail.P · 측정 plan/P2/probe23.json`
- ≈ 비슷한 말: v737 에 넣은 뜻 맞추기 검사(relSense)는 뜻 자료(BEX 나 도감 D[10])가 있을 때만 걸러 줍니다. fair 는 자료가 있으면 숨겨집니다. 자료를 받기 전에 판을 만들면(A4 와 같은 때) 검사 결과가 null 이 되어 그대로 보입니다(코드로 봄). 뜻 자료가 원래 없는 단어 592개(그중 mid 413개)는 늘 보이고, 표본으로 본 것은 대체로 맞았습니다. — `index.html:19063 relSense · 10051 senseNos · 19069 grpCard · 21290-21293 cardX`
- 「a ___ hat」 꾸미는 자리: 빈칸 앞이 a/the/my 같은 말이고 뒤에 명사가 오면, 정답 형용사 말고 다른 형용사도 문장에 맞습니다. basic·elem·g56 앞쪽 400과에서 이런 경우가 36건 나왔습니다(예: 「A ___ girl helped me」 kind · 보기 ugly·careful·pretty). 빈칸 바로 앞 말이 FIT_STOP 목록(a·my…)에 있으면 비워 버리기 때문에, 오른쪽 명사와 같이 쓰인 예문(bex)으로만 거릅니다. — `index.html:18601-18609 blankAvoid · 18590 FIT_STOP · 18596 fitNb · 18670 sentsOf`
- 하루 날짜를 셈하는 방식이 제각각입니다. 기기 시간대 기준이 공부(Study.today)와 My Town 의 home-rooms.js:97 · isle-guest.js:30 · isle-vil.js:226 · house.html:645 입니다. 한국 시각이지만 기기 시계 기준이 단어 기록(WStat), 주간 보스·오늘 기록·미션(HyBoss.dayOf · HyDay.key · DM.day), 연구실 · 이번 주 목표 · 코스, 보드 판 보석(Board.pay), 도전장 보석(Duel.gem), 오늘 랭킹(TodayRank.dkey) … — `index.html:18718 · 9575 · 23716-23720 · 25330 · 25908 · 25855 · 25885 · 25986 · 27502 · 31631 · 31779`
- 서버 시각 함수는 이미 두 개 있습니다. 게임의 FB.clock(path) 는 path 에 {".sv":"timestamp"} 를 써서 시계 차이(ms)를 돌려주고, 배틀·레이드만 씁니다. 로컬 흉내 모드에서는 0 을 돌려줍니다. My Town 의 TWN8 · srvNow · twClock 은 /hy/day/ck<날짜>/<집 코드> 에 같은 것을 쓰고, 기기 시계가 몰래 바뀌는 것도 알아챕니다(performance.now 기준). 은행 · 타워 밤 · 놀이 시간이 이것을 씁니다. 규칙 /hy/day/$d/$k 는 누구나 쓸 수 있습 … — `index.html:23388-23390 FB.clock · proto/house.html:2579 TWN8 · 2583 srvNow · 2592 twClock · 3126 now() · 4371 dayKey · server/firebase-rules.json:85 day`
- B20 오락실 🪙 하루 3판: 판 수 기록(rec)이 날짜 하나만 기억하고, 날짜가 바뀌면 판 수를 지웁니다. dayKey 는 서버 시계를 맞췄을 때(TWN8.ok)만 서버 시각이고, 못 맞춘 동안에는 기기 시계입니다. — `proto/mg-core.js:14 today · 19 rec · 23 finish · proto/house.html:3126 · 4371`
- B13 하루 n번 한도가 날짜 하나만 기억합니다. 날짜가 다르면 0 으로 돌아갑니다. — `index.html:21408 rollChest(s.chest) · 19862-19863 dgLeft/dgUse · 31631 Duel.gem · 27502 Board.pay · B21 ★2 확인 19150 ckReady(today()>d1) · 19152 setD1 · A20 1872 …`
- v751 탭 덮개(guard.js HY_TAB)는 자동 브라우저(webdriver)에서는 window.HY_TAB_LOCK 이 있을 때만 켜집니다. audit_c_two_tab_stale 은 이 스위치를 켜서 OK 로 바뀌었습니다. audit_a_study_two_tab · audit_b_twotab_study_overwrite · audit_b_fbq_two_tabs_inc 는 스위치를 켜지 않아 아직 BAD 입니다(시험 쪽 문제일 수 있음). — `guard.js:194-197 · tools/tests/audit_c_two_tab_stale.py:77 · tab751.py:27`
- audit_c_acct_no_move_ask 는 판정 전에 「Execution context was destroyed」 오류로 멈춥니다(16초 · 준비 실패). 계정 로그인 뒤 화면이 새로 켜지는 순간에 evaluate 를 해서입니다. v751 커밋 37ac34db(계정·기기가 둘 다 비면 예전 백업으로 시작)로 동작도 바뀌었습니다. — `tools/tests/audit_c_acct_no_move_ask.py · 비슷한 고침 90c39198(audit_c_no_pull_on_resume)`
- 공용 패드 판단(Kid.shared())은 학원 패드 얼굴 로그인(acPad · v749)에서 false 입니다. 그래서 공용 패드 버그는 계정이 없는 아이(이름 「한양…패드」 기기)에게만 남습니다. ⓒ 를 가르는 근거입니다. — `index.html:23424 Kid.shared · 23479 padT · 23497 ownerMode`
- A21: 첫 화면 「📌 Stage」 번호를 i+1 로 적고, 다른 곳은 Stage 번호(stageNo)를 씁니다. — `index.html:18380 refreshResume · 18790 stageNo`
- 답이 보이는 보기의 다른 자리들: A8 고유명사 대문자는 dispEn·PROPER, A9 문법 순서 조각은 GramUI.prep·qHtml·fbHtml, A10 예문 두 개 빈칸은 sentsOf·mkDeep sent2·buildOly C, A12 이야기 그림은 StoryQ.build 의 mk(첫 뜻 koKey 만 거름) 에 있습니다. — `index.html:10065 dispEn · 10058 PROPER · 21864 GramUI.prep · 21909 qHtml · 21940 fbHtml · 18670 sentsOf · 19719 mkDeep sent2 · 18707 buildOly · 19953·19968-1997 …`
- My Town 아래 대화 띠(#vcFeed)의 글씨가 13px 이고 폭은 min(64vw,340px) 입니다. 패드 크기 규칙은 없습니다. 💬 말하기 단추(#bChat)에는 안 읽은 수가 없습니다. 안 읽은 수는 chat.js 가 첫 화면에서만 셉니다. 유치부·게스트는 학원 채팅을 쓸 수 없어서(HYC() false) 학원 채팅 말풍선을 받지 않습니다(vcHy · vcHyOn). P4 4-6 과 같은 일입니다. — `proto/house.html:513 #vcFeed · 519 #vcFeed div font-size:13px · 2892-2894 vcFeed · 2902-2909 HYC/vcOpen/vcHy/vcHyOn · 2922 #bChat · chat.js:85·297-313`
- 컬러팡 이름표(.cpPlate)는 글씨 14px 이고, 가로 휴대폰(max-height:420px)에서만 줄입니다(v741). 360 폭 세로 화면 규칙은 없습니다. — `proto/mg-card-art.js:130-142 · proto/mg-card.js:185-192`
- 흔들리는 시험 넷: isle521 · nb693 ②(대화창 이름표 하트) · mgnet714 ④(친구가 한 프레임에 건너뛰는 최대 거리 <0.35m) 는 진짜 3D(HY_REAL3D) 시험이고 FAST 안에 있습니다. audit_c_acct_no_move_ask 는 FAST 밖입니다. 이 컴퓨터에는 예전 실행 기록(out/*.log)이 없습니다. — `tools/tests/isle521.py · nb693.py:58 · mgnet714.py:109-111`
- 오류 기록 한 줄에는 {k 종류, m 글, p 화면, pl 어디, v 버전, d 기기, w 이름(hyeng_nick — 아이 이름일 수 있음), t 시각} 이 들어갑니다. 켜기 지킴이가 남기는 stuck · slow · loop 글에는 켜기 단계 · 서비스 워커 있음/없음 · 연결 종류 · 받은 KB · 첫 답 ms 가 들어 있습니다. — `guard.js:76 who · 82 rec · 90 /hy/day/er<날짜> · index.html:7643-7664 HY_BOOT · err.html:60`
- 사파리 15 정적 검사: :has() 가 37곳(index.html 34 · mg-ui.js 2 · house.html 1)이고 color-mix() 가 6곳입니다(index.html:5789 에 @supports 대체 있음). structuredClone · 정규식 뒤보기 · .at() · replaceAll · findLast 는 0곳입니다. :has 가운데 7054 · 6353 · 6637 은 「해석·뜻은 답한 뒤에」 가리기여서, :has 를 모르는 기기에서는 답 해석이 미리 보일 수 있습니다(코드로 봄). — `index.html:1133 · 6353 · 6637 · 7054-7055 · 4395 · 5404 · 5643-5748 · proto/mg-ui.js:67-68 · proto/house.html:345`

</details>


| 번호 | 할 일 | 시간 · 토큰 |
|---|---|---|
| 2-1-0 | FAST 밖 audit 61개 다시 돌려 ⓐⓑⓒ 로 가르기 | 1.5h · 180K |
| 2-1-A | 먼저 고칠 것 ① 공부 흐름(StudyUI) — A1 도전장 ✕ · A3 이어 하기 오늘 기록 · A4 처음 이어서 하기 · 연타 · 이어 하기 저장 목록 · A … | 5h · 800K |
| 2-1-B | 먼저 고칠 것 ② 보기·문제 만들기(Study) — 소리 같은 말(A2·A11·A19) · 답이 보이는 보기(A8·A9·A10·A12) · fall/fail · … | 4.5h · 700K |
| 2-1-C | 서버 시각 하나로 — B12 · B13 · B20 · B21 · A14 · A18 · A20 (+ §8 주간 보스 기기 시계) | 5.5h · 900K |
| 2-1-D | 나머지 ⓑ 고치기(2-1-0 결과로 확정 · 1차 기준 약 18건) | 7h · 1400K |
| 2-1-E | FAST 넣기 · ⓒ 표 · 2-1 보고 표 | 1.5h · 150K |
| 2-2a | 2~4차 점검 D~K — 찾기 → 반박 → 재현 → audit_<영역>_<이름>.py | 18h · 14000K |
| 2-2b | 2~4차 점검에서 나온 치명·높음 고치기 | 7h · 1500K |
| 2-3 | 알고 있는 작은 것 8가지 | 3.5h · 450K |
| 2-4 | err.html 오류 기록 읽기(켜기 멈춤 · 느리게 켜짐 · 다시 켜기 반복) — 사람 허락 뒤 | 1h · 100K |

### 2-1-0 FAST 밖 audit 61개 다시 돌려 ⓐⓑⓒ 로 가르기

1) 시험 손보기를 먼저 합니다(판정은 그대로 둠). 탭 두 개 시험 4개(audit_a_study_two_tab · audit_b_twotab_study_overwrite · audit_b_fbq_two_tabs_inc · audit_b_town_friquiz_twotab)에 add_init_script("window.HY_TAB_LOCK=1") 을 넣습니다. audit_c_two_tab_stale.py:77 과 같은 방법입니다. audit_c_acct_no_move_ask 는 새로 켜지는 순간의 evaluate 를 harness.eval_ok 로 감쌉니다. 그리고 v751 「계정·기기 둘 다 비면 예전 백업으로 시작」에 맞게 ① 대조 단계를 다시 봅니다. 2) plan/P2/rerun753.py 를 tools/audit/rerun753.py 로 옮겨 61개를 2개씩 돌립니다. 하나에 11~69초(표본 평균 32초)라서 약 20~25분 걸립니다. rc · 초 · BAD 첫 줄이 rerun753.json 에 남습니다. 3) 준비 실패(rc2 · timeout · Traceback · BAD 없는 rc1)는 다른 시험 없이 혼자 한 번 더 돌립니다. 4) 나누기: ⓐ 는 3번 다 OK 여야 FAST 후보가 됩니다. ⓑ 는 2-1-A~D 로 보냅니다. ⓒ 는 BAD 이면서 공용 패드(Kid.shared()) 길에서만 생기는 것입니다. 학원 패드(acPad)에서 같은 장면을 한 번 해 보고 근거(index.html:23424)를 붙여 표로만 남깁니다. 5) 짐작: ⓐ 8~10개(이미 확인 4개 = known_dev_no_secret · prize_race · login_global_wait · two_tab_stale, 그리고 탭 덮개를 켠 탭 두 개 시험 3~4개) · ⓒ 약 11개(공용 패드 표시 13개 중) · ⓑ 약 40개.

- **고칠 파일**: tools/tests/audit_a_study_two_tab.py · tools/tests/audit_b_twotab_study_overwrite.py · tools/tests/audit_b_fbq_two_tabs_inc.py · tools/tests/audit_b_town_friquiz_twotab.py · tools/tests/audit_c_acct_no_move_ask.py · tools/audit/rerun753.py (새 파일 · plan/P2/rerun753.py 에서 옮김)
- **함수**: harness.eval_ok · guard.js HY_TAB(194-223) · Kid.shared (index.html:23424)
- **새 시험**: tools/audit/rerun753.py (시험이 아니라 돌리기·표 만들기 도구)
- **넓힐 시험**: audit_a_study_two_tab · audit_b_twotab_study_overwrite · audit_b_fbq_two_tabs_inc · audit_b_town_friquiz_twotab (HY_TAB_LOCK 켬) · audit_c_acct_no_move_ask (준비 단계 eval_ok · v751 동작)
- **예상**: 1.5시간 · 180K 토큰 · **나누기**: 하위 담당 1명. 시험을 돌리는 동안 BAD 로그를 읽고, 1차 보고서 항목 번호와 맞춰 표(번호 · 시험 · 결과 · ⓐⓑⓒ · 근거 · 보낼 단계)를 만듭니다. 무거운 3D 시험은 없습니다(audit 76개 모두 HY_REAL3D 없음).
- **조심할 것**: 공용 패드 쪽 시험은 이름 「한양…패드」처럼 공용 패드 흉내를 넣으므로, ⓒ 로 판정하는 근거가 코드 길이어야 합니다. 시험 손보기가 판정까지 바꾸면 안 됩니다. 브라우저를 여는 줄만 바꿨는지 프로그램으로 비교합니다(1차 10-1 과 같게).

### 2-1-A 먼저 고칠 것 ① 공부 흐름(StudyUI) — A1 도전장 ✕ · A3 이어 하기 오늘 기록 · A4 처음 이어서 하기 · 연타 · 이어 하기 저장 목록 · A21

A1: start · retry · readStory · weekly · exam · review · resume 맨 앞에서 도전장이 아니면 this.duel=null 로 지웁니다. 도전장 판의 ✕(#stQuit)는 this.duel=null 로 지운 뒤 path() 를 불러 _dBack(내 책)으로 돌아가게 합니다. 도전장 · 복수전(retryMode) · 짧은 글(rdMode) 판의 ✕ 는 Stage 「중간에 나감」 기록(log)을 남기지 않습니다(§8 retry_quit_log). A3: 이어 하기 저장(saveCur)에 dy:{t0, s, so, sw}(이 판에서 📅 에 이미 보낸 몫)를 넣고 resume 에서 되살립니다. log() 는 s 를 t0 마다 한 번만 보내고, so · sw 는 「지금 − 이미 보낸 몫」 차이만 보냅니다(0 인 칸은 빼고 보냄). ✕ 로 기록한 뒤에는 saveCur() 를 한 번 더 부릅니다. A4: DexData.load · loadTalk · loadBex · loadEasy 가 기다릴 약속(Promise)을 기억해 돌려주게 합니다. StudyUI.dataReady(ms) 를 새로 만듭니다. go() 에서 이어 하기(resume)는 문제가 저장돼 있어 바로 엽니다. 📌 새 판은 「📚 문제 준비 중…」(hyToast) 안내 뒤 최대 6초 기다렸다 시작합니다(정할 것 질문). 첫 화면이 뜨고 3초 뒤 쉬는 틈에 자료를 미리 받습니다. 연타: show() 에서 this._qAt=지금, _guard=지금+300 을 넣습니다. click() 의 답 누름(.stOpt .stTile .stM .odT [data-kk] .dgChip [data-g] [data-thc] [data-kw] [data-sr])은 _guard 안이면 무시합니다. check() 도 _guard 안이면 무시합니다. result() · roundBreak() 는 +350, finish() 는 +500 을 넣습니다. 끝 화면 단추(#stBack [data-next] [data-same] [data-read] [data-retry])와 22258-22262 줄도 _guard 를 봅니다. 상점 ShopUI.act 의 garm · fxarm · arm 과 Prize pzarm 에 armAt 을 남기고, 400ms 안 사기(buy)는 무시합니다(B7). 이어 하기 저장: saveCur 의 문제 칸에 miss · hn · got · used · up · upk · upNm · gk · c · ci · cn · dc 를, 판 칸에 rvN · rvOk · rvMiss · spW · cs · dy 를 넣고, resume 이 되살립니다. try2() 끝에 saveCur() 를 부릅니다(A7). GNote.card 의 catch 는 c.h 를 다시 읽지 않습니다(A16). A21: refreshResume 의 "Stage "+(i+1) 을 Study.stageNo(set, Study.lessons(set)[i].n) 으로 바꿉니다.

- **고칠 파일**: index.html
- **함수**: StudyUI.start(20526) · retry(20550) · readStory(20553) · begin(20555) · saveCur(20584) · resume(20596) · go(20611) · weekly(20613) · exam(20616) · review(20620) · (+19)
- **새 시험**: tools/tests/study753.py — 진짜 터치(page.touchscreen.tap): ① 도전장 ✕ 뒤 보통 Stage · 복습 · 복수전 끝 화면이 제 판인지 · 내 책으로 돌아오는지 ② 이어 하기 왕복(✕ → 새로 켬 → 이어 하기)에서 저장 칸이 하나도 안 빠지는지(문제마다 칸 비교) ③ 끝 화면 · 「정말 살까요?」 50ms 두 번 톡 ④ 첫 화면 이어서 하기를 자료가 늦 …
- **넓힐 시험**: audit_a_duel_quit_leak · audit_a_day_resume_count · audit_a_cold_start_nosent · audit_a_fast_tap_next · audit_a_dbltap_skip_card · audit_b_shop_dbltap_confirm · audit_a_try2_resume_reset · audit_a_resume_gl_card · audit_ … · duel636(도전장) · retrytest · bottomtap · d30_736 · hsq680(중등 준비 기다림) · day354 · learn623
- **예상**: 5시간 · 800K 토큰 · **나누기**: 하위 담당 1명(X). 2-1-B 와 동시에 하되 따로 가지를 땁니다(big753-p2a). 이 단계는 index.html 20250~22270 · 30590~30720 만 고칩니다. 2-1-B 는 18550~19970 · 21860~21945 만 고쳐서 겹치지 않습니다. 끝나면 책임자가 합칩니다.
- **조심할 것**: 이어 하기 저장이 커지면 localStorage 용량을 더 씁니다(문제마다 저장 · 저장 공간 꽉 참 경고 guard.js 와 같이 봐야 함). _guard 를 너무 길게 잡으면 빨리 푸는 아이가 「안 눌린다」고 느낍니다(300ms 기준 · 시험으로 숫자 확인). A4 는 P0-1(sw.js 자료 받기 방식)과 P0-2(index.html 나누기)의 결과에 따라 기다리는 시간이 달라집니다. P0 를 합친 뒤에 합니다.

### 2-1-B 먼저 고칠 것 ② 보기·문제 만들기(Study) — 소리 같은 말(A2·A11·A19) · 답이 보이는 보기(A8·A9·A10·A12) · fall/fail · a ___ hat · ≈ 비슷한 말

HOMO 에 빠진 짝을 더합니다: board/bored · aunt/ant · waist/waste · role/roll · fair/fare · weather/whether · die/dye · site/sight · stair/stare · maid/made · bare/bear · sum/some · sole/soul · flu/flew · principal/principle · sew/so/sow · wrap/rap (audit 시험 CASES 목록). 그러면 decoys 의 homo() 가 듣기 · ★2 확인 · 주간 시험 보기에서 짝을 빼고, hasHomo 가 받아쓰기에 「뜻:」을 보여 줍니다(A11). vhearQ 의 나머지 보기(rest)에도 !homo(s.pre+v+s.post, w.en) 를 넣습니다(A19). fall/fail: decoys 의 add() 가 보기 후보의 사전 뜻 전부(BEX[x.en].P[*][1], 없으면 DexData D[10])와 정답의 사전 뜻 전부를 서로 비교해, 뜻 조각이 겹치면 뺍니다(koParts · koOv). a ___ hat: 빈칸 앞이 관사·소유 말이고 뒤가 낱말인 「꾸미는 자리」이면서 정답이 형용사일 때 이렇게 합니다. ① sentsOf · sentOf 가 꾸미는 자리가 아닌 예문을 먼저 고릅니다. ② 그런 예문뿐이면 그 문제는 해석 줄을 처음부터 보여 줘서 뜻으로 고르게 합니다(정할 것 질문). A8: 정답이 고유명사(isProper)면 보기도 PROPER 에서 같은 무리(언어·나라·명절·행성)로 먼저 채웁니다. 모자라면 보기를 모두 첫 글자 대문자로 그립니다. A9: GramUI.prep · qHtml 의 순서 조각은 첫 대문자를 소문자로 바꾸고(I · 고유명사는 그대로) 끝 . ? ! 를 떼어 문장 끝에 고정합니다(StudyUI.odShow · odEnd 21036·21050 과 같은 방식). 💡 q.w 는 답한 뒤에만 보여 줍니다. A10: sentsOf 에 「단어가 한 번만 나오고 붙임표·'s 에 붙지 않음」 거르기를 넣습니다(StoryQ.build 19957 과 같은 조건). A12: StoryQ.build 의 mk 가 정답과 같은 그림(pic)이거나 뜻 조각이 겹치는 보기를 뺍니다. ≈: relSense 는 뜻 자료를 아직 못 받았으면(DexData 의 그 책이 ok 가 아니고 BEX 도 비었을 때) 비슷한 말을 보여 주지 않습니다. 받은 뒤에도 자료가 없는 단어(mid 등)는 지금처럼 둡니다. fair 는 자료가 있으면 이미 숨겨져서, A4 와 같은 뿌리로 봅니다(짐작 · 재현 시험으로 확인).

- **고칠 파일**: index.html
- **함수**: decoys(18559) · blankAvoid(18601) · HOMO·homo·hasHomo(18613-18621) · sentsOf(18670) · buildOly(18683) · vhearQ(18830) · lOpts(18886) · relSense(19063) · grpCard(19065) · mkDeep sent2(19719) · (+9)
- **새 시험**: tools/tests/opts753.py — 모든 책 · 모든 Stage 보기를 판마다 30번씩 만들어 셉니다(브라우저 하나 · 약 3~5분). ① k2e·e2k·listen 보기에 「HOMO 짝」 · 「사전 뜻 겹침(fall/fail)」 0개 ② 꾸미는 자리 형용사 빈칸에서 다른 형용사 보기 0개(지금 36건) ③ 이야기 그림 같은 그림 0개 ④ 문법 순서 조각 첫 대문자·끝 마침표 0개 …
- **넓힐 시험**: audit_a_listen_homophone · audit_a_dict_homophone · audit_a_vhear_son · audit_a_proper_cap_hint · audit_a_gram_order_tiles · audit_a_sent2_leak · audit_a_story_same_pic → OK 이면 FAST · homotest · proper381 · datacheck · gram651 · gram626 · voca380
- **예상**: 4.5시간 · 700K 토큰 · **나누기**: 하위 담당 1명(Y). 2-1-A 와 동시에, 가지 big753-p2b. 고치기 전에 opts753 로 「지금 숫자」를 먼저 적어 둡니다(전후 비교).
- **조심할 것**: 보기를 너무 많이 빼면 보기가 3개 안 될 수 있습니다. decoys 가 뒤에서 규칙을 푸는(relax) 길이 생기는데, 그 숫자도 셉니다. 사전 뜻까지 비교하면 보기 만들기가 느려질 수 있습니다(뜻 조각을 단어마다 한 번 계산해 기억 · 시간 측정). 시험지(Paper · paperQ)도 sentsOf 를 써서 같이 바뀝니다. ppall(SLOW) 을 한 번 돌립니다.

### 2-1-C 서버 시각 하나로 — B12 · B13 · B20 · B21 · A14 · A18 · A20 (+ §8 주간 보스 기기 시계)

guard.js 에 공통 함수 window.HYCLK 을 둡니다. guard.js 는 게임(index.html:5)과 My Town(house.html:652) 둘 다 맨 앞에서 읽으므로 한 벌로 됩니다. 함수: now() · day()='YYYY-MM-DD'(한국) · dayNum()(한국 날짜 번호) · set(off) · ok · maxDay. set(off) 는 서버 시각과 기기 시계의 차이를 받아 localStorage 'hyeng_clk' {off, at} 에 둡니다. 기기 시계가 몰래 바뀌는 것은 performance.now 기준으로 알아챕니다(srvNow 2583 과 같은 방법 · 90초 넘게 어긋나면 ok=false 로 바꾸고 다시 맞춤). 마지막으로 서버가 알려 준 날짜(maxDay)를 기억합니다. 서버 시각을 아직 못 받았는데 기기 날짜가 maxDay 보다 앞이면 maxDay 로 셉니다. 게임은 켤 때 한 번 FB.clock('/hy/day/ck'+YYYYMMDD+'/'+기기) 로 차이를 받아 HYCLK.set 합니다. 다시 보일 때(visibilitychange)와 인터넷이 다시 될 때(online)는 ok 가 아닐 때만 다시 받습니다. My Town 은 twClock 이 받은 값을 HYCLK.set 에도 넣고, TWN8 은 그대로 둡니다. 바꾸는 곳: Study.today(18718)를 HYCLK.dayNum()(한국 · 기기 시간대 안 봄 = A14)으로 바꾸고, My Town 의 같은 셈 4곳(house.html:645 · home-rooms.js:97 · isle-guest.js:30 · isle-vil.js:226)도 같이 바꿉니다. WStat today(9575) · HyBoss.dayOf/monday/daysLeft 의 Date.now()(23716-23720) · HyDay.key(25330) · DM.day/load(25908·25913) · Lab.end(25855) · WeekGoal.wk(25885) · Course(25986) · Board.pay(27502) · Duel.gem(31631) · TodayRank.dkey(31779) 도 바꿉니다. 하루 n번 한도(rollChest · dgLeft/dgUse · Duel.gem · Board.pay · mg-core rec)는 날짜 하나 대신 「날짜별 수(지난 7일)」로 셉니다. 「오늘 < 가장 늦게 본 날」이면 그날 보상은 잠급니다(B13 · B20). 하루 보상 단추(미션 상자 · 보물상자 · 보라 별 · 도전장 · 오락실 🪙)는 서버 시각이 10분 넘게 다르거나 잠긴 날이면 창 안에 한 줄 안내를 띄웁니다(시안 P2-M1 · 팝업 아님). A18: begin() 에서 시작한 날(day0)을 기억해, 끝낼 때 didToday · dayTick · townTick · HyDay · 복습 열쇠 rv- 에 그 날을 씁니다. A20: srs 칸 오르기는 같은 판(t0)에서 한 번만, 칸에 올린 날을 r[2] 로 남깁니다. B21: setD1 이 시각도 남겨(d1t), ★2 확인은 「다음 날이면서 8시간 넘게 지남」일 때 엽니다.

- **고칠 파일**: guard.js · index.html · proto/house.html · proto/mg-core.js · proto/home-rooms.js · proto/isle-guest.js · proto/isle-vil.js · proto/town-eco.js(T() 확인만)
- **함수**: HYCLK(새 · guard.js) · FB.clock(index.html:23388) · Study.today(18718) · Study.mark/ret(18721-18726) · streak/townTick/dayTick/didToday(18740-18750) · ckReady/setD1(19150-19152) · dgLeft/dgUse(19862-19863) · StudyUI.begin(20555) · StudyUI.rollChest(21408) · StudyUI.finish(21492 · 21531 · 21594) · (+12)
- **새 시험**: tools/tests/clock753.py — 가짜 Firebase 가 .sv 에 진짜 시각으로 답합니다(audit_b_device_clock_daily 의 가짜 서버를 빌림). 기기 시계 ±1·2일 · 시간대 UTC 와 LA · 서버 시각이 있을 때와 없을 때(HY_FB_LOCAL) · 23:58 시작 00:01 끝 · 게임↔My Town 같은 날 번호 · 바꾸는 날 하루가 겹치지 않음(옛 …
- **넓힐 시험**: audit_a_today_device_tz · audit_a_midnight_streak · audit_a_midnight_srs_up · audit_b_device_clock_daily · audit_b_daycap_clock_flip · audit_b_arcade_day_flip · audit_b_ck2_midnight → OK 이면 FAST · day354 · day459 · today667 · week676 · wk392 · boss392 · arcade749 · arc718 · bank586 · econ563 · tower422(밤 닫힘)
- **예상**: 5.5시간 · 900K 토큰 · **나누기**: 하위 담당 1명. 2-1-A 를 합친 뒤에 합니다(begin · finish 를 같이 고쳐서). guard.js 를 P0 도 고친다면(켜기 지킴이 · 탭 덮개) P0 를 합친 뒤에 합니다. My Town 쪽 시험은 3D 라서 하나씩 돌립니다.
- **조심할 것**: 날짜 번호를 기기 시간대에서 한국으로 바꾸는 날, 한국 밖 시간대 기기는 하루가 겹치거나 빠질 수 있습니다(연속 날 · 오늘 칸 · 복습 날짜). 옮기는 코드는 days.last 가 하루 차이면 이어 붙입니다. 진짜 서버에 쓰기는 시험에서 절대 안 합니다(가짜 Firebase · HY_FB_LOCAL만). 실제 배포 뒤에는 기기마다 하루에 /hy/day/ck 쓰기가 한 번 늘어납니다(My Town 은 이미 씀 · 아주 작음). 「매일 뜨는 공지 창」은 금지라서 안내는 보상 자리 안 한 줄로만 합니다.

### 2-1-D 나머지 ⓑ 고치기(2-1-0 결과로 확정 · 1차 기준 약 18건)

2-1-0 에서 ⓑ 로 남은 것 가운데 먼저 고칠 것과 서버 시각 몫을 뺀 나머지입니다. 1차 기준 짐작 목록 D1(공부·보상): A15 연습판 My Town 칸 · A22 시험 시간 새로고침 · A23 도전 문제 틀림 기록 · A24 힌트·모르겠어요 복습 기록 · B10 보스 반격 한도 · B11 휘두름 수 · B15 팀 대항전 지난주 명단 · B8 우승·짝 퀘스트의 기기마다 몫. D2(저장·계정·My Town): B6 FB.flush 가 patch 를 버림 · B9 FB.inc 두 번 · B16 My Town 뒤로 가기(bfcache) 옛 아이 · B17 ☁️ 옛 기기 덮어쓰기 · B23 금요 퀴즈 두 탭 · C14 기기 설정이 계정 묶음에 들어감 · C16 새 기기 예전 백업 묻기 · C17 게스트 이름 바꿔 묶기 · C19 acon 못 읽으면 잠금 풀림 · C21 묻기 전에 묶기. B22(구매 줄 rid)는 Code.gs 를 고쳐야 해서 P7 의 SERVER_V 34 묶음으로 넘깁니다. 항목마다 1차 보고서의 「고치는 방법 제안」을 먼저 봅니다. 고친 뒤 그 audit 시험이 OK 로 바뀌면 FAST 에 넣습니다.

- **고칠 파일**: index.html · acct.js · proto/house.html · proto/town-fac.js · proto/town-eco.js · (B22만) server/Code.gs → P7
- **함수**: StudyUI.finish townTick(21492~) · StudyUI.tStart/exSave/exResume(21169 · 20565-20583) · StudyUI.check Rank.record(21138) · StudyUI.hint/idk/result(21306 · 21315 · 21176) · WeekBoss.okHit/fight · HyBoss.add(grep) · Cup.prize/teams/week(grep · 26013~) · PairQ.claim(grep) · FB.flush/send/inc(23340~23400) · Cloud.save/pack(grep) · Move.SKIP(grep) · (+3)
- **새 시험**: 
- **넓힐 시험**: 해당 audit_* 시험이 OK 로 바뀌면 FAST · boss392 · cup399 · cup401 · battletest · cloud418 · acct742 · acct727 · sync744 · gs_*.js(Code.gs 를 건드리면 전부)
- **예상**: 7시간 · 1400K 토큰 · **나누기**: 하위 담당 2명이 동시에 합니다(D1 공부·보상 / D2 저장·계정·My Town). 고치는 파일·함수가 겹치지 않게 나눴습니다. D2 의 My Town 시험(3D)과 D1 의 시험이 겹치지 않게 무거운 것은 하나씩 돌립니다.
- **조심할 것**: acct.js 저장 흐름(C14 · C16 · C21)은 v744~v751 에 크게 고친 곳이라 FAST 의 audit_c_* 15개를 꼭 같이 돌립니다. B22 는 서버 고침이라 P7 로 넘깁니다(이번에 Code.gs 를 고치면 gs_*.js 전부 + SERVER_V 를 하나로). 공용 패드 코드는 지우지 않습니다(정할 것 ⑥).

### 2-1-E FAST 넣기 · ⓒ 표 · 2-1 보고 표

ⓐ 와 고쳐서 OK 가 된 audit 시험을 run_all.py FAST 에 새 줄로 붙입니다. 예: FAST += [...] 에 주석 「(v753) 1차 점검 고친 것」을 답니다(다른 가지와 줄이 겹치지 않게 따로 붙임 · arena747c 줄처럼). 넣기 전에 HY_WORKERS=2 로 같이 돌려 3번 다 통과하는 것만 넣습니다. ⓒ 는 표로만 남깁니다(번호 · 무엇 · 학원 패드에서는 왜 안 생기나 · 계정 없는 아이가 0명이 되면 지울 코드). 이 표를 tools/audit/BIG753_<날짜>.md 의 P2 절에 넣습니다.

- **고칠 파일**: tools/tests/run_all.py · tools/audit/BIG753_<날짜>.md
- **함수**: run_all.FAST
- **새 시험**: 
- **넓힐 시험**: run_all.py FAST (+ ⓐ·고친 것 약 35~45개)
- **예상**: 1.5시간 · 150K 토큰 · **나누기**: 책임자, 또는 하위 담당 1명.
- **조심할 것**: FAST 에 시험이 늘면 전체 시간이 하나에 약 30초씩 늘어납니다(3줄이면 약 +8분). 흔들리는 시험은 넣지 않습니다.

### 2-2a 2~4차 점검 D~K — 찾기 → 반박 → 재현 → audit_<영역>_<이름>.py

1차(tools/audit/AUDIT_2026-11-30.md §2)와 같은 순서로 합니다. 영역마다 찾기 담당 2명(코드 따라 읽기 1 · 진짜로 눌러 보기 1 · 1차는 3명), 합치기 1명, 반박(치명·높음은 2명 · 보통·낮음은 1명), 재현(진짜 터치 먼저 · 시험이 BAD 를 찍고 exit 1 · 고치면 OK), 책임자 다시 돌림. 영역마다 반박·재현은 12건까지만 하고, 나머지는 「미룬 것」 표로 둡니다. 영역별로 볼 것: D 서버·보안 — Code.gs 입력 검사 · 같은 요청 두 번(rid) · 규칙의 누구나 쓰기 칸(P7-3 표와 같이) · innerHTML 에 escape 없이 들어가는 값(index.html 455곳 · 다른 파일 249곳) · 1차 §8 C 의 「2차에서 먼저 볼 것」(kicked_public_up · closed_id_reuse · wait_poll_load · priv_login_loop). 도구는 fake_acct_srv.js · gs_*.js 입니다. E 수업 게임 — 늦게 들어옴 · TV 탭 꺼짐 · 8명 넘음(fakefb 여러 탭). F 오락실 7게임 — 판 수 · 나가기 · 같이 하기(P6-0 재기와 같이). G My Town — 들어갔다 나오기 10번 메모리(heap 사진) · 옛 아이패드(mtperf · P0-4 숫자와 같이). H 화면 — 360×640 ~ 1180×820 · 단추 48px · 긴 이름(tour738 을 넓힘). I 성능 — 화면을 나가도 도는 setInterval · 리스너 · Firebase 듣기 수(EventSource 수를 세는 도우미). J 사파리 15 — 정적 검사(:has 37 · color-mix 6) · 「:has · color-mix 규칙을 지운 화면」 투어(옛 아이패드 768×1024)로 답 해석이 미리 보이는지(7054 · 6353 · 6637). 이 컴퓨터에는 WebKit 이 없습니다. K 인쇄 — 시험지 PDF(emulate_media print · ppall · pdf674).

- **고칠 파일**: tools/tests/audit_d_*.py ~ audit_k_*.py (새 파일) · tools/audit/AUDIT2_<날짜>.md 또는 BIG753 보고서 P2 절
- **함수**: (영역마다 다름 · 찾기 담당이 함수 이름으로 적음)
- **새 시험**: audit_d_* · audit_e_* · audit_f_* · audit_g_* · audit_h_* · audit_i_* · audit_j_* · audit_k_* (영역마다 최대 12개 · 모두 1차처럼 죽은 프록시 · service_workers=block) · tools/tests/sf15.py — 시험 페이지에서 :has() · color-mix() 든 CSS 규칙을 지운 뒤 화면 투어(J 영역 도우미) · tools/tests/listen_count.py — EventSource · setInterval 수를 화면마다 세는 도우미(I 영역)
- **넓힐 시험**: tour738(H · 360 · 긴 이름) · mtperf.py(G) · perf738.py(I)
- **예상**: 18시간 · 14000K 토큰 · **나누기**: 한 번에 둘씩, 네 차례로 돕니다(CPU 4개 · 무거운 3D 브라우저는 하나씩). 1차례 D + J(둘 다 브라우저 거의 안 씀) → 2차례 E + H → 3차례 F + G(둘 다 3D · 한쪽이 코드 읽는 동안 다른 쪽이 브라우저) → 4차례 I + K. 한 차례 = 찾기 약 1시간 → 합치기 0.3시간 → 반박 약 1시간 → 재현 약 2시간 → 책임자 다시 돌림 0.5시간 ≈ 4.5시간. 담당 수: 영역마다 찾기 2 + 합치기 1 + 반박 3~5 + 재현 3(한 명이 3~4건) ≈ 10명, 8영역이면 약 80명(가벼운 반박 담당이 대부분).
- **조심할 것**: 범위가 커서 시간이 가장 많이 걸립니다(정할 것 질문). P0-2(index.html 나누기)가 끝난 뒤에 해야 줄 번호와 파일이 맞습니다. 그래서 찾기 담당은 함수 이름으로 적습니다. D 는 진짜 서버를 건드리지 않습니다(Code.gs 는 fake_acct_srv · 규칙은 가짜 흉내). F · G · I 는 P6-0 · P0-4 · P3-1 측정과 겹치므로 같은 숫자를 씁니다. 찾은 것 가운데 이미 다른 단계(P1-7 · P3 · P4)가 고칠 것은 「그 단계로」 표시만 합니다.

### 2-2b 2~4차 점검에서 나온 치명·높음 고치기

2-2a 에서 재현된 치명·높음만 고치고, 보통·낮음은 표로 둡니다(지시서 2-2). 고친 것의 audit 시험이 OK 로 바뀌면 FAST 에 넣습니다. 숫자는 아직 모릅니다. 1차 비율(72건 중 치명·높음 15)로 보면 약 15~20건으로 짐작합니다.

- **고칠 파일**: index.html · acct.js · chat.js · proto/*.js · proto/house.html · (D 서버 몫) server/Code.gs · server/firebase-rules.json → P7 묶음
- **함수**: (2-2a 결과로 정함)
- **새 시험**: 
- **넓힐 시험**: 새 audit_d~k 시험 → OK 이면 FAST
- **예상**: 7시간 · 1500K 토큰 · **나누기**: 하위 담당 2명. 파일이 겹치지 않게 나눕니다(게임 index.html / My Town·오락실 proto). 서버 쪽은 P7 담당에게 넘깁니다.
- **조심할 것**: 치명·높음이 많이 나오면 이 단계가 계획의 두 배를 넘을 수 있습니다(지시서상 멈춤 조건). 그때는 책임자에게 목록을 보이고 멈춥니다.

### 2-3 알고 있는 작은 것 8가지

① k2e 7-4 fall/fail · ② ≈ 비슷한 말 · ③ a ___ hat 은 같은 코드라서 2-1-B 에서 합니다(위 내용). ④ My Town 아래 채팅 띠 글씨 · ⑤ 💬 말하기 안 읽은 수 · ⑥ 유치부·게스트 말풍선은 P4 4-6 과 같은 일이라 P4 에서 한 번에 합니다. P2 는 지금 모습을 재현 시험으로만 남깁니다(820 폭 #vcFeed 글씨 13px · #bChat 에 안 읽은 수 없음 · 유치부 기기에서 학원 채팅 말풍선 0). ⑦ 360 컬러팡 이름표: proto/mg-card-art.js:142 옆에 @media (max-width:380px) and (orientation:portrait) 규칙을 넣습니다(.cpPlate .nm 글씨 12px · 안쪽 여백 · gap 3px · u 11.5px · dot 8px). 이름표 셋의 상자가 서로 겹치지 않고 4px 이상 떨어졌는지 잽니다. ⑧ 흔들리는 시험 넷: isle521 · nb693 ② · mgnet714 ④ 는 혼자 5번, HY_WORKERS=2 로 다른 시험과 같이 3번 돌려 실패 비율과 로그를 봅니다. 게임 버그가 아니면 시험이 기다리는 조건(시간 대신 상태 기다리기)을 고칩니다. mgnet714 ④(친구가 한 프레임에 건너뛰는 최대 거리 0.13~0.38m)는 P3-3 이 고치는 것과 같아서 P3 에 넘깁니다. audit_c_acct_no_move_ask 는 2-1-0 에서 고칩니다.

- **고칠 파일**: proto/mg-card-art.js · tools/tests/isle521.py · tools/tests/nb693.py · tools/tests/mgnet714.py · tools/tests/cp740.py
- **함수**: .cpPlate CSS(mg-card-art.js:130-142) · PL 이름표 놓기(mg-card.js:185-192)
- **새 시험**: tools/tests/small753.py — 컬러팡 360×640 · 390×844 이름표 겹침 0(상자 좌표) · My Town 띠 글씨 · 💬 안 읽은 수 지금 값 적기(P4 가 고치면 판정을 OK 로 바꿈)
- **넓힐 시험**: cp740 ⑤ 360×640 이름표 · isle521 · nb693 · mgnet714 (기다리는 조건 손보기)
- **예상**: 3.5시간 · 450K 토큰 · **나누기**: 하위 담당 1명이 합니다. 흔들리는 시험 넷은 진짜 3D 라서 다른 무거운 시험과 겹치지 않는 때(2-2a 의 1차례 D+J 동안)에 혼자 돌립니다.
- **조심할 것**: 흔들리는 시험을 「시간을 늘려서」 통과시키면 진짜 버그를 가릴 수 있습니다. 실패한 판의 로그와 사진을 먼저 봅니다.

### 2-4 err.html 오류 기록 읽기(켜기 멈춤 · 느리게 켜짐 · 다시 켜기 반복) — 사람 허락 뒤

사람(사용자)이 허락하기 전에는 하지 않습니다. 이 컴퓨터는 Firebase 에 갈 수 없고(허용 목록 밖), 진짜 서버 읽기도 「꼭 지킬 것」에 걸립니다. 그래서 허락과 함께 Firebase 콘솔에서 /hy/day 아래 er<날짜>(v752 를 올린 날부터 오늘까지) JSON 내보내기 파일을 올려 달라고 부탁합니다. 받으면 tools/audit/err753.py 로 셉니다. 이름 칸(w)은 읽자마자 「아이#1」처럼 바꾸고, 원래 이름은 저장·출력하지 않습니다. 세는 것: 종류(k: stuck · slow · loop · err · promise · crash)별 수 · 버전(v) · 기기(d) · 켜기 단계(「게임 파일(index.html)을 다 못 받음」 등) · 서비스 워커 있음/없음 · 연결 종류 · 받은 KB · 첫 답 ms. 많이 나온 것부터 20개를 BIG753 보고서에 넣고, P0-1(jsDelivr 미러)이 무엇을 줄여야 하는지 숫자로 넘깁니다.

- **고칠 파일**: tools/audit/err753.py (새 파일)
- **함수**: guard.js report/send(80-96) · index.html HY_BOOT where/say/rep(7643-7664)
- **새 시험**: err753.py 자체 시험(지어낸 기록 30줄 → 셈 · 이름 가림 확인)
- **예상**: 1시간 · 100K 토큰 · **나누기**: 하위 담당 1명(파일을 받은 뒤). 될 수 있으면 P0-1 을 시작하기 전에 합니다.
- **조심할 것**: 기록에 아이 이름(hyeng_nick)이 들어 있습니다. 가려서 셈하고, 원본 파일은 작업 폴더 밖에 두거나 끝나면 사람에게 지워 달라고 합니다(저장소 밖 파일 지우기는 사람이 함). 허락 없이는 err.html 도 열지 않습니다.

<details><summary>잰 것 (10)</summary>

- **FAST 밖 audit 시험 수** — audit 76개 · FAST 안 15개 · FAST 밖 61개 — 지시서의 61 이 맞습니다. FAST 전체는 336개(333개 + load752 + arena747c + arena750)입니다. 1차 audit 시험 가운데 진짜 3D 시험은 0개라서 모두 가볍습니다.
- **표본 10개 다시 돌림(지금 v752 코드 · 바깥 연결 막음 · 하나씩)** — OK(ⓐ 후보): audit_c_known_dev_no_secret 36초 · audit_b_prize_race 11초 · audit_c_two_tab_stale 69초 · audit_c_login_global_wait 23초. BAD: audit_a_duel_quit_leak 13초 · audit_a_listen_homophone 51초 · audit_a_study_two_tab 35초 · audit_b_twotab_study_overwrite 51초 · audit_b_fbq_two_tabs_inc 17초(BAD 6줄). 탭 두 개 시험 셋은 탭 덮개 스위치(HY_TAB_LOCK)를 안 켜서 생긴 BAD 일 수 있습니다(짐작). 준비 실패: audit_c_acct_no_move_ask 16초(새로 켜지는 중 evaluate 가 끊김).
- **audit 시험 한 개 걸리는 시간** — 11~69초 · 평균 32초 → 61개를 혼자 돌리면 약 33분, 2개씩이면 약 20~25분(짐작 · 같이 돌면 조금 느려짐).
- **fall/fail 보기** — 10개 Stage 모두에서 fall 과 fail 이 60번 중 60번 같이 나왔습니다(elem 5-1 · 5-4 · g56 7-1 · 7-4 · 9-2 · 9-4 · jl 20-1 · 20-3 · mid 8-3 · 8-4). 사전 bex.json 에서 fail 의 뜻은 「실패하다, 떨어지다, (시험에) 떨어지다」, fall 은 「떨어지다, 넘어지다 / 가을」입니다.
- **새 단어 카드 ≈ 비슷한 말** — fair 는 자료를 받은 뒤에는 숨겨졌습니다(v737 고침이 돎). 뜻 자료가 원래 없어 늘 보이는 것은 592개입니다(mid 413 · g56 80 · rd1~3 60 …). 표본 25개는 대부분 맞았고, 「house ≈ home (가정」처럼 괄호가 잘린 것이 있었습니다.
- **「a ___ hat」 꾸미는 자리 빈칸** — 36건이었습니다. 예: 「A ___ girl helped me」 kind · 보기 ugly·careful·pretty / 「My ___ brother cried」 little · 보기 pretty·happy / 「I painted a ___ rabbit」 cute · 보기 healthy. 다른 형용사도 문장에 맞습니다.
- **사파리 15에서 안 되는 것(정적 검사)** — :has( 37곳 · color-mix( 6곳(index.html:5789 @supports 대체 있음) · structuredClone · (?<= · (?<! · .at(숫자) · replaceAll · findLast · Object.hasOwn · ??= · ||= 는 0곳입니다. 이 컴퓨터에는 WebKit 이 없습니다(Chromium 만).
- **하루 날짜 셈 곳** — index.html 의 Date.now() 는 352곳입니다. 하루 열쇠를 만드는 곳은 index.html 에 약 15곳, proto 에 기기 시간대 셈 4곳(house.html:645 · home-rooms.js:97 · isle-guest.js:30 · isle-vil.js:226)이 있습니다.
- **A4 와 관련된 자료 파일 크기** — bex.json 1,973,773 · talk.json 1,913,696 · dex2.json 1,615,132 · xtra.json 1,026,805 · dex1 502,808 · dex3 516,764 · easy 53,796 바이트
- **시안 가는 길 확인(P2-M1)** — 🎯 미션 3/3 → #dmBtn → #dmView 상자 「눌러서 열기! 💎5」를 찍었습니다(plan/P2/dm_now_390.png).

</details>


<details><summary>규칙과 부딪힐 수 있는 것 (10)</summary>

- 진짜 서버: 2-4 는 사람의 허락과 콘솔 내보내기 파일이 있어야 합니다. 이 컴퓨터에서 Firebase · err.html 을 열지 않습니다. 서버 시각 시험(clock753 · audit_b_device_clock_daily)은 가짜 Firebase(.sv 답) · HY_FB_LOCAL 로만 돌립니다.
- 아이 실명: 오류 기록의 w 칸은 hyeng_nick(아이 이름)이라서 셀 때 바로 가립니다. 새 시험과 시안은 지어낸 별명(토토 · 별사탕 · 콩콩 · 몽글 · 젤리 · 쿠키 · 마루)만 씁니다. 1차 시험 3개에 있던 실명은 이미 「도담」으로 바꿨습니다. 코드 주석과 PAD_OWN0 의 이름은 옮겨 적지 않습니다.
- 「생일」 글자 · 매일 뜨는 공지 창: 서버 시각 안내(P2-M1)는 보상 자리 안 한 줄로만 하고 팝업으로 만들지 않습니다.
- 운·뽑기 · 보석을 많이 주는 새 보상: 오늘의 미션 상자에는 이미 「가끔 💎 두 배」(DM.open 의 Math.random()<0.15)가 있습니다. 건드리지 않고 새로 더하지도 않습니다. 날짜별 한도로 바꾸면서 보상이 늘지 않게(하루 평균 그대로) 합니다.
- 사파리 15: 새로 쓰는 CSS · JS 에 :has() · color-mix() · structuredClone · (?<=) · Array.at 을 쓰지 않습니다. 2-2 J 에서 지금 있는 :has 37곳을 고칩니다(답 해석이 미리 보이는 3곳 먼저).
- Code.gs: B22(구매 줄 rid)나 2-2 D 에서 Code.gs 를 고치게 되면 tools/tests/gs_*.js 18개를 모두 돌리고, P7 의 SERVER_V 34 묶음과 하나로 올립니다(서버 배포는 사람이).
- 공용 패드 코드: ⓒ 는 표로만 남기고 Kid.shared · KidPick · padAutoOwner 같은 코드는 지우지 않습니다(정할 것 ⑥).
- git: 하위 담당은 커밋 · push · stash 를 하지 않습니다. 2-1-A · 2-1-B 를 동시에 할 때는 이름 붙인 가지나 worktree 를 쓰고 bare git stash 는 쓰지 않습니다.
- CPU 4개: audit 시험은 가벼워서 2개씩 돌려도 되지만, isle521 · nb693 · mgnet714 · cp740 같은 진짜 3D 시험은 하나씩 돌립니다. 바깥 연결은 죽은 프록시(127.0.0.1:9)와 service_workers=block 으로 막습니다.
- FAST 에 넣는 기준: 같이 돌려 3번 다 통과한 것만 넣습니다. 흔들리는 시험을 넣으면 P8 마지막 점검이 흔들립니다.

</details>


<details><summary>이 단계 질문과 기본값 (11)</summary>

- **(정할 것 ⑥) 예전 공용 패드 코드는 언제 지울까요? — 2-1 의 ⓒ 와 관계가 있습니다.** → 기본: 이번에는 지우지 않고 ⓒ 표(무엇 · 학원 패드에서는 왜 안 생기나 · 지울 코드)만 만듭니다.  
  _까닭_: ⓒ 는 학원 패드(v749 얼굴 로그인)에서는 생기지 않습니다(Kid.shared()=false). 계정 없는 아이가 아직 있어서 고치거나 지우면 그 아이 기록이 흔들립니다.
- **(정할 것 ⑦) /hy 보안 닫기 — 2-2 D 에서 찾은 「누구나 쓰기 칸」을 이번에 같이 닫을까요?** → 기본: 순서표만 만들고, 치명인 것만 P7 규칙 파일에 넣습니다(게시는 사람이).  
  _까닭_: 규칙을 닫으면 옛 버전 기기가 조용히 401 을 받습니다(v354 때처럼).
- **(정할 것 ⑧) Firebase 무료 요금제 그대로 둘까요? — 2-2 I(듣기 수 · 다운로드)와 서버 시각 쓰기 한 번 늘어남에 관계가 있습니다.** → 기본: 무료 그대로 · 하루 다운로드가 한도의 70% 를 넘으면 말씀드립니다.  
  _까닭_: 서버 시각은 기기마다 하루 한 번 작은 쓰기만 늘고, My Town 은 이미 쓰고 있습니다.
- **err.html 기록(/hy/day/er<날짜>)을 읽어도 될까요? 이 컴퓨터는 Firebase 에 갈 수 없어서, 허락하시면 Firebase 콘솔에서 hy → day → er2026MMDD(v752 를 올린 날부터) JSON 내보내기 파일을 올려 주셔야 합니다.** → 기본: 허락과 파일이 올 때까지 2-4 는 하지 않습니다. 받으면 이름 칸(w)은 「아이#번호」로 가리고 셉니다.  
  _까닭_: 지시서 2-4(읽기는 사람 허락) · 기록에 아이 이름(hyeng_nick)이 들어 있습니다. 결과(켜기 멈춤이 어느 단계에서 많은지)는 P0-1 을 시작하기 전에 있으면 좋습니다.
- **학원 옛 아이패드의 iPadOS 버전이 몇인가요(설정 → 일반 → 정보)?** → 기본: 15.4 이전으로 봅니다. :has() 를 쓰는 37곳 가운데 「해석·뜻은 답한 뒤에」 가리기 3곳(index.html:6353 · 6637 · 7054)을 먼저 class 로 바꿉니다.  
  _까닭_: :has() 는 사파리 15.4 부터 됩니다. 그 전 버전이면 문장 빈칸 해석이 미리 보여 답이 드러날 수 있습니다(코드로 봄 · 이 컴퓨터에는 WebKit 이 없어 화면으로 확인 못 함).
- **기기 시계가 서버와 10분 넘게 다르거나, 날짜를 뒤로 돌린 기기에서는 하루 보상을 어떻게 할까요?** → 기본: 서버 날짜로만 셉니다. 서버 시각을 아직 못 받았고 기기 날짜가 「가장 늦게 본 날」보다 앞이면 그날 보상만 잠그고, 보상 자리 안에 한 줄 안내를 띄웁니다(시안 P2-M1 · 팝업 아님).  
  _까닭_: B12 · B13 · B20 — 날짜를 앞뒤로 돌리면 보석·🪙 를 끝없이 받습니다. 매일 뜨는 공지 창은 금지라서 창 안 한 줄로만 합니다.
- **「a ___ hat」처럼 꾸미는 자리 빈칸(정답이 형용사)은 어떻게 고칠까요?** → 기본: ① 꾸미는 자리가 아닌 다른 예문을 먼저 고릅니다. ② 그런 예문뿐이면 그 문제는 해석 줄을 처음부터 보여 줘서 뜻으로 고르게 합니다.  
  _까닭_: 다른 형용사 보기를 다 빼면 품사만 보고 답을 알 수 있습니다. 남기면 정답이 둘이 됩니다(36건 · 예: A ___ girl helped me — kind / pretty).
- **fall/fail 처럼 사전의 다른 뜻까지 겹치는 보기를 넓게 뺄까요?** → 기본: 넓게 뺍니다(보기 단어와 정답 단어의 사전 뜻 전부를 서로 비교).  
  _까닭_: fail 의 사전 뜻 「(시험에) 떨어지다」 때문에 「떨어지다」 문제에서 정답이 둘이 됩니다. 넓게 빼면 보기가 조금 쉬워질 수 있어, 보기 수가 줄었는지 숫자로 같이 봅니다.
- **첫 화면 「이어서 하기」에서 자료(예문·대화)가 늦으면 몇 초까지 기다릴까요?** → 기본: 「📚 문제 준비 중…」을 보여 주고 최대 6초 기다립니다. 그래도 안 오면 지금처럼 시작합니다. 첫 화면이 뜨고 3초 뒤 쉬는 틈에 미리 받습니다.  
  _까닭_: A4 — 지금은 기다리지 않아 첫 판에 문장·대화 문제가 0개입니다. 예문·대화 자료는 각각 약 2MB 라서 느린 와이파이에서 오래 걸립니다(P0-1 과 같이 봐야 함).
- **2-2(2~4차 점검 D~K 8영역)를 이번에 모두 1차처럼 할까요?** → 기본: 8영역 모두 합니다. 영역마다 반박·재현 12건까지, 둘씩 네 차례(약 18시간 + 고치기 7시간). F · G · I 는 P6-0 · P0-4 · P3 측정 숫자를 같이 씁니다.  
  _까닭_: P2 에서 가장 오래 걸리는 일입니다. 줄인다면 D · E · H · J 를 먼저 하고 F · G · I · K 는 찾기만 하는 길이 있습니다.
- **2-3 의 My Town 채팅 세 가지(띠 글씨 · 💬 안 읽은 수 · 유치부·게스트 말풍선)는 P4 4-6 과 같은 일입니다. P4 에서 한 번에 할까요?** → 기본: P4 에서 한 번에 합니다. P2 는 지금 모습을 재현 시험(small753)으로만 남깁니다.  
  _까닭_: 같은 코드(house.html vcFeed · vcHy · chat.js)를 두 단계가 따로 고치면 겹칩니다. 말풍선 듣기는 연결 수가 늘지 않게 하는 설계(P4)가 필요합니다.

</details>


## P3 움직임  — 약 28시간 · 2,480K 토큰

P3 의 목표는 움직임을 부드럽게 하면서 서버 부담도 줄이는 것입니다.
① 섬 친구 위치: 지금은 걸을 때 0.25초마다 위치를 쓰고, 섬에 있는 아이 모두가 모두의 위치를 받습니다. 코드대로 다시 세면 15명 중 절반이 걸을 때 1시간 192MB(지시서의 197MB와 같음)입니다. 바꾸는 것: 걸을 때 0.5초마다 빠르기와 함께 보내고 멈추면 바로 한 번 보냄 → 받는 쪽은 그 빠르기로 앞으로 이어 그림 → 섬을 구역(섬마다)으로 나눠 내 구역만 받음 → 오락실 게임 중엔 받기를 멈춤. 이렇게 하면 15명이 한 곳에 모였을 때 약 99MB, 섬 여기저기에 흩어져 있으면 약 22MB(짐작 포함)입니다.
② 내 조이스틱: 이번에 확인한 문제들입니다. 한글 입력 상태에서는 WASD가 안 됨(0m). 💬 글 칸에 쓰면 내가 걸어가고 띄어쓰기가 사라짐. 화면이 20장/초보다 느리면 걷기도 느려져서 옛 아이패드(4~6장/초)는 원래 빠르기의 20~30%로만 걸음(코드로 봄). 손을 떼도 카메라가 0.6~2초 더 따라 움직임. 고칠 것: 키 읽는 방식 고치기, 실제 시간만큼 걷게 하기, 패드 조이스틱을 크게 하고 누른 자리에 생기게 하기, 「문 봇」으로 모든 문을 검사해 끼임·막힘 없애기.
③ 오락실: mgnet714 ④가 0.13~0.38m로 흔들리는 것은 대부분 화면 한 장 간격 차이 때문 → 진짜 움직임을 뺀 「튄 거리」로 바꿈. 발판 게임은 판이 바뀔 때 순간이동이라고 알려 주고 시작 자리를 나눔. 아레나 봇의 지그재그(분당 12~16번)와 아무 때나 하는 점프(분당 14~18번)를 줄임.
④ 새 도구 move753 으로 전후 숫자를 잼(튄 거리 · 입력이 화면에 나오기까지 ms · 옛 아이패드 흉내 fps · 1시간 다운로드).


<details><summary>지금 코드에서 확인한 것 (21)</summary>

- 섬 친구 위치는 학원 전체가 한 경로를 씁니다(새 섬 = /hy/day/i5<날짜>, 마을 = vl, 옛 섬 = il). 기록 모양은 {i:{이름 n, 옷 av, at}, p:[x, z, 얼굴, 동작, 시각]}입니다. — `proto/house.html:2827(주석) · 2839 vlNetPath()`
- 보내기 규칙(vlSend): 0.05m 넘게 움직였거나 동작이 바뀌었고 0.25초가 지났으면 PUT, 가만히 있으면 3초마다 PUT. 보내는 값은 [x(소수 2자리), z(2자리), 얼굴(2자리), 동작 글자, Date.now()]. 시간은 화면 한 장의 dt(최대 0.05초)로 세므로 느린 기기는 덜 보냅니다(4.7장/초에서 잰 값 0.82번/초). — `proto/house.html:2867-2869 vlSend()`
- 받기(vlNetStart): 처음에 i(이름·옷)를 PUT 1번 하고, 섬 경로 전체를 계속 받습니다(NET.stream = EventSource). 내가 쓴 것도 나에게 돌아오므로 받는 양은 사람 수의 제곱입니다. 계속 받기가 안 되면 2초마다 섬 전체를 GET 하는데, 앞 요청이 끝나기 전에도 또 보내서 늦게 온 옛 답이 새 답을 덮을 수 있습니다. — `proto/house.html:2853-2862 vlNetStart() · 2857 poll`
- 그리기(vlTick): 가까운 20명만 그리고, 가볍게 2단계면 10명, 3단계면 6명. 15초 동안 소식이 없으면 숨김. 받은 자리로 lerp(dt×6)로 따라가고 5m 넘게 떨어지면 순간이동. 보낸 시각으로 순서를 따지지 않음. — `proto/house.html:2870-2881 vlTick()`
- 오락실 게임 중(MG.on)에는 섬 계산을 아예 건너뜁니다. 그래서 섬 친구 받기(EventSource)는 열린 채로 계속 내려받고, 내 자리는 보내지 않아 15초 뒤 친구 화면에서 사라집니다. 같이 하기 방을 받는 연결까지 더해 연결이 2개가 됩니다. — `proto/house.html:4879 loopBody · 4885 vlTick 부르는 곳`
- NET.put 은 REST PUT 이고 쓴 값을 답으로 그대로 돌려받습니다(?print=silent 안 씀). — `proto/house.html:3591-3613 NET (req·stream)`
- loopBody 의 dt=min(0.05, 한 장 간격) 때문에 화면이 20장/초 아래면 걷기·카메라·보내기 시계가 모두 느려집니다. 옛 아이패드 기록(4~6장/초)이면 원래 빠르기의 20~30%로 걷습니다(코드로 봄). — `proto/house.html:4880`
- 얼음땡이 VLN.tree[k].p[0]·p[1]·p[4] 를 직접 읽고, 다른 아이 칸에 /z(얼음)·/t(술래)를 VLN.path 아래에 씁니다. — `proto/isle-play.js:120-140 tagPlayers()·frozen()`
- 하늘 타워 친구(TWN)도 같은 방식입니다: 움직이면 0.2초마다, 2초마다 1번, 받는 쪽은 lerp(dt×9). — `proto/house.html:2784-2822 twNetSend()·twNetTick()`
- 섬 조이스틱은 #ijoy 안에서 눌러야만 시작합니다. 손잡이가 움직이는 반지름 = 폭×0.36(46px), 데드존 0.12. 키보드는 e.key 로 읽어서 한글 입력 상태면 WASD 가 안 됩니다. 창 포커스를 잃어도 누른 키가 풀리지 않습니다. window keydown 이 글 칸 입력까지 잡아서 걷고, 스페이스를 막습니다. — `proto/isle.js:1014-1024 J·ui() · 1124 q/e 카메라(e.key)`
- 걷기: 빠르기 SPD 3.4 × TFAC.spd(0.8~1.15) × 민 정도(살짝 밀면 아주 느림). 가속도 미끄러짐도 없고, 1칸 격자에 점으로 부딪히며 축마다 미끄러집니다. 길 눌러 걷기(walkTo)는 SPEED 2.6 으로 조이스틱과 다릅니다. — `proto/isle.js:1026-1039 tick() · proto/town-fac.js:261 spd() · proto/house.html:3014 SPEED`
- 조이스틱 128px(휴대폰·패드 같음), 왼쪽 20px, 섬에서는 아래 26px. 점프 96px. — `proto/isle.js:1260-1262 CSS · proto/isle-hud.js:32`
- 섬 카메라는 나를 가운데에 두고 updCam 에서 lerp(dt×5)로 따라옵니다. 그래서 손을 뗀 뒤에도 화면이 60장/초에서 약 0.6초, 느린 그림에서는 1.5~2.5초(잰 값) 더 움직입니다. — `proto/house.html:4113 focus() · 4124 updCam()`
- 가림 처리: 0.1초마다 광선 3개(발쪽 하나 더)를 쏘고, 흐릴 수 있는 것은 반투명으로 만듭니다. 숲·가로수·도시 블록처럼 합친 큰 덩어리는 흐려지지 않아 보라색 실루엣(HGHOST)으로 보여 줍니다. 카메라 바로 앞은 바둑무늬로 비웁니다. — `proto/house.html:4524 setFade · 4531 OCC · 4565 updOcclude() · 4575 HGHOST · 788 TOON 가까운 곳 비움`
- 걸을 수 있는 칸은 칸 가운데를 기준으로 정합니다. 광장까지 길을 확인하고 막혔으면 뚫어 주는 것은 아이 집 문뿐입니다(v528). 시설(동그라미 충돌 + 문 자리), NPC 집, 오락실 문, 가게에서 나오는 자리는 확인하지 않습니다. — `proto/isle.js:973-989 walkmap()·ensureDoors()·stuckDoors()·blocked · proto/town-fac.js:123-125 · proto/isle-vil.js:159 · proto/mg-core.js:209·296 DOOR · proto/s …`
- 오락실 같이 하기 방: 내 칸을 0.1초마다 보내고, 계속 받기에 PUT 은 3개까지 겹침. track() 은 보낸 시각을 쓰고, 지연 0.12초 + 흔들림만큼 늦게 그리고, 옛것은 버리고, 튄 것은 0.12초 동안 메웁니다. — `proto/mg-core.js:306 room() · 392 보내기 · 406-430 track() · 432 liveSync()`
- 물총 아레나: 받는 쪽은 netApply·netVis(track.smooth), 봇은 방장이 0.12초마다 "b" 로 PUT. 봇 머리(botTick): 0.6~1.7초마다 옆걸음 방향을 확 뒤집고, 상대가 보이면 초당 0.35번 아무 때나 점프합니다. — `proto/mg-arena.js:589 botThink · 602-624 botTick · 656-669 netApply · 663 봇 보내기 · 671 netVis · 525 moveAct`
- 발판 게임: 0.15초마다 보냄. 같이 하기에서는 판마다 각자 가까운 초록 칸으로 순간이동하는데, 순간이동 표시가 없어 친구 화면에선 미끄러져 갑니다. 대기 바닥은 모두 같은 칸(cx(1),cx(N-2))에서 시작해 겹칩니다. — `proto/mg-grid.js:288 meNode · 329 보내기 · 337 peersTick · 204-207 nearGreen·newStage · 471 대기 바닥`
- mgnet714 ④는 B 화면에 보이는 A 의 「한 프레임 최대 이동 < 0.35m」입니다. A 는 3·sin 으로 최고 4.71m/s 로 움직이므로, 화면 한 장이 16.7ms 면 0.08m, 80ms 면 0.38m 가 진짜 움직임만으로도 나옵니다 → 지표 자체가 화면 간격에 따라 흔들림(코드로 봄). — `tools/tests/mgnet714.py:107-111`
- 규칙 /hy/day/$d/$k 는 .write true 라서 새 구역 경로(/hy/day/i5<날>z<구역>/<코드>)를 써도 규칙을 고칠 필요가 없습니다. 날짜가 지난 /hy/day 기록을 지우는 코드는 없습니다. — `server/firebase-rules.json hy.day.$d.$k`
- 가짜 Firebase 는 계속 받기를 503 으로 막아 2초 받기로만 돕니다. 가짜 계속 받기는 mgnet714 의 FAKE_ES(40ms마다 GET 해서 비교)를 씁니다. — `tools/tests/fakefb.py:20 · tools/tests/mgnet714.py:34-46`

</details>


| 번호 | 할 일 | 시간 · 토큰 |
|---|---|---|
| S1 | P3-0 잴 도구 move753 — 3-4를 먼저 만들어 지금 숫자 남기기 | 2.5h · 220K |
| S2 | P3-1 ① 친구 위치 보내기·받기 고치기 (같은 경로 · 옛 버전과도 됨) | 5h · 450K |
| S3 | P3-1 ② 구역 — 근처만 받기 (섬을 구역 경로로 나눔) | 4.5h · 400K |
| S4 | P3-2 ① 키보드 · 느린 기기에서도 실제 빠르기로 걷기 | 2.5h · 220K |
| S5 | P3-2 ② 조이스틱 크기·자리 + 카메라(손 뗄 때 · 가릴 때) | 3.5h · 320K |
| S6 | P3-2 ③ 문 끼임 · 길 막힘 — 「문 봇」 | 3.5h · 320K |
| S7 | P3-3 오락실 같이 하기 — 물총 아레나 · 발판 · 봇 | 4.5h · 400K |
| S8 | P3-4 마무리 재기 · FAST 넣기 | 2h · 150K |

### S1 P3-0 잴 도구 move753 — 3-4를 먼저 만들어 지금 숫자 남기기

tools/tests/move753.py 를 만든다. FAST 시험이 아니라 숫자를 남기는 도구다(perf738·mtperf 처럼). 결과는 out/move753_<GAME_VER>.json, 비교는 --cmp A B.
① 친구 튐: 페이지 하나에 가짜 친구 1명을 둔다. 두 가지 길로 걷는다: 원(걷기 3초 · 서기 1.5초) / 곧게 2초 → 90도 꺾어 1초 → 서기. 친구 쪽은 지금 보내기 규칙·새 규칙으로 보낸다. 그물 흉내: 늦음 60~250ms, 6%는 700ms, 순서는 그대로. 받은 것은 vlApply 로 넣는다. 매 프레임 VLN.peers 그림 자리를 재서 아래를 낸다(60장/초 · 8장/초 흉내 = 바쁜 기다림):
- 튄 거리(한 프레임 움직임 − 진짜 움직임) 최대·95%·평균
- 늦음(진짜 자리와 거리) 평균·최대
- 섰는데도 움직인 초
- 1분에 보낸 수
(plan/P3/jump_now.py 를 옮겨 씀)
② 입력→화면: #ijoy 에서 방향 자리를 바로 누름 → TOON.draw 를 감싸 첫 움직인 그림까지 ms. 뗌 → 멈춘 그림까지 ms · 더 간 거리 · 카메라가 멈출 때까지 ms. 보통 CPU 와 CPU 4배 둘 다(plan/P3/net_now.py).
③ 옛 아이패드 흉내(사파리 15 UA · 768×1024 · CPU 4배): 친구 10명이 움직일 때 fps · 한 프레임 JS ms(vlTick 따로) · 1초 걸어서 간 거리. P0b mt10.py 의 DRAWS/WRAP/FRIENDS 를 가져온다.
④ 1시간 다운로드: 두 기기 + FAKE_ES 로 1분 걷기/서기 → PUT 수를 세고, 계속 받기 한 번의 글 바이트를 그대로 세어 n²로 15·30명 값으로 바꾼다(plan/P3/calc_dl.py 식).
⑤ 오락실: 아레나 둘이 → 튄 거리 = 한 프레임 움직임 − A 진짜 움직임(sin 식), rAF 간격도 함께 기록. 발판 같이 하기에서 판 넘길 때 친구가 미끄러지는 거리. 봇 지표(plan/P3/bots_now.py: 뒤집기/분 · 점프/분 · 달리는 방향 °/s · 고개 °/s · 1초 멈춤/분).

- **고칠 파일**: tools/tests/move753.py (새)
- **함수**: (읽기만) vlApply · vlTick · VLN · TOON.draw · camC · MG.track · MG.run.ACT · MG.step · ISLE.enter
- **새 시험**: move753.py (숫자 도구 · FAST 아님)
- **예상**: 2.5시간 · 220K 토큰 · **나누기**: 하위 1명. 게임 코드는 안 건드림. S2·S4 와 같이 시작해도 됨(그 전에 지금 숫자를 한 번 저장).
- **조심할 것**: swiftshader 는 실제 GPU 보다 훨씬 느리므로 fps 는 같은 기계에서 전후 비교로만 씀. 3D 측정은 한 번에 하나(HY_HEAVY 1). Chromium 이 스스로 android.clients.google.com 에 붙으려 해도 죽은 프록시·에이전트 프록시가 막음(괜찮음).

### S2 P3-1 ① 친구 위치 보내기·받기 고치기 (같은 경로 · 옛 버전과도 됨)

(a) 보내기 vlSend: 시간은 벽시계로 셈.
- 걷는 동안 0.5초마다
- 출발·멈춤은 바로(0.05초 지났으면)
- 30도 넘게 꺾으면 0.2초 지나 바로
- 서 있으면 10초마다(옛 게임의 15초 숨김보다 짧게)
- p 뒤에 [vx, vz, tp] 를 붙임(옛 게임은 앞 5칸만 읽으니 그대로 됨)
- tp = 한 프레임에 2.5m 넘게 옮겨지면(문 나가기·워프·땅 이사) 1 올림
- 위치 PUT 은 새 NET.putQ(?print=silent · 답 본문 없음 · r.json() 안 부름)
(b) 받기 vlTick: VLN 옆에 작은 받기 도우미 NMOVE(~60줄, house.html 안. mg-core.js 는 P0 에서 나중에 받으므로 MG.track 에 기대지 않음).
- 보낸 시각 p[4] 보다 옛것은 버림
- 보낸 빠르기로 최대 0.35초까지 앞으로 그림
- 새 소식과 그리던 자리의 틈은 0.25초 동안 메움(한 프레임 최대 2.5m/s)
- tp 가 바뀌었거나 8m 넘게 떨어지면 바로 그 자리로
- 걷기 동작은 빠르기로 정함
- 숨김은 15초 → 25초
(c) 2초 받기(poll): 앞 요청이 끝나야 다음 요청. 아이마다 p[4] 가 더 옛것이면 그 아이만 버림.
(d) 오락실: MG.enter 에서 HOUSE.vlPause(true) → 내 칸에 동작 "mg" 를 한 번 쓰고 계속 받기를 닫음. MG.exit 에서 다시 엶. 친구 화면에는 오락실 문 앞에 🎮(정할 것 ⑫ 기본). "mg" 인 친구는 10분까지 숨기지 않음.
(e) 얼음땡은 p[0]·p[1]·p[4] 그대로이므로 이 단계에선 안 건드림.

- **고칠 파일**: proto/house.html (VLN 2825-2913 · NET 3591-3613 · loopBody 4879-4885) · proto/mg-core.js (enter 146-150 · exit 170-176 근처)
- **함수**: vlSend · vlTick · vlNetStart (poll·go) · vlApply · vlNetStop · NET.putQ(새) · NMOVE(새) · HOUSE.vlPause(새) · MG.enter · MG.exit
- **새 시험**: net753.py ①~⑥ — ① 걷기 10초 PUT 20±4번 · 서기 30초 3~4번 · 멈추면 0.1초 안에 1번 ② p 길이 8 · 옛 받는 쪽(v752 lerp 흉내)도 자리가 맞음 ③ 늦게 온 옛 소식(p[4] 작음) 버림 · 2초 받기 겹침 0 ④ 땅 이사·워프 뒤 친구 화면에서 미끄러지지 않고 바로 그 자리 ⑤ 오락실 들어가면 EventSource 0 · 나오면 1 · 친구 화면 …
- **넓힐 시험**: town473.py (마을 VLN 서로 보임·말풍선) · isle528.py ④ (실시간 서로 보임) · chat748.py (vcHy 띠) · qa561.py · lite714.py (가까운 10/6명) · guest695.py
- **예상**: 5시간 · 450K 토큰 · **나누기**: 하위 1명이 house.html VLN 만 맡고, S3 까지 같은 사람이 이어서 함. 시험도 같은 사람.
- **조심할 것**: house.html 은 한 줄이 아주 길어서 Edit 의 old_str 를 정확히 잡아야 함. P0-4 가 같은 vlTick(친구 낮은 도형)을 고치므로 P0 를 합친 뒤에 시작. 옛 버전 기기는 2번/초만 받아 친구가 조금 툭툭 끊겨 보임(옛 lerp). print=silent 의 204 답에서 r.json() 이 깨지지 않게.

### S3 P3-1 ② 구역 — 근처만 받기 (섬을 구역 경로로 나눔)

새 섬(v5)에만 적용한다.
- 구역 = 가장 가까운 구역 가운데. 구역 10개: 광장 · 서쪽 주택가 · 동쪽 주택가 · 북쪽(배움 언덕·시장) · 놀이 섬(오락실·놀이터) · 호수 섬 · 텃밭 섬 · 광산 섬 · 버섯 마을 · 등대 모래섬. isle-map5.js 에 NZ 표로 넣고, 경계가 바다·다리 위에 오게 함(plan/P3/calc_dl.py ZC 값으로 시작).
- 경로: /hy/day/i5<날>z<구역>/<코드> = {i, p}. p 는 정수 8개: [x×10, z×10, 얼굴×10, 동작 번호, 시각(그날 0.1초 단위), vx×10, vz×10, tp]. 한 번 받는 글이 86바이트 → 76바이트로 줄어듦.
- 경계에서 15칸 안이면 옆 구역에도 씀(쓰기 평균 1.1번).
- 받기는 내 구역 하나만. EventSource 1개는 지금과 같음.
- 구역 바꾸기는 새 구역 안으로 6칸 더 들어가야 함(왔다 갔다 막기). 바뀌면 새 구역에 i+p PUT → 옛 구역 칸 DELETE(겹침이 아니면) → 계속 받기 다시 열기. 친구는 이어 그림(새로 나타나지 않게).
- pagehide 때는 쓴 구역 모두 DELETE.
- 얼음땡은 vlP(d) 도우미로 읽음. 놀이터가 놀이 섬 구역 한가운데인지 확인.
- 옛 마을(vl)·옛 섬(il)은 그대로. ?vz=0 이면 예전처럼 한 경로(끄는 스위치).
- vlCount 는 「근처 친구 수」로 뜻이 바뀜.

- **고칠 파일**: proto/house.html (vlNetPath 2839 · vlSend · vlNetStart · vlNetStop · 2866 pagehide · vlTick) · proto/isle-map5.js (NZ 구역 표 추가 · window.ISLE_MAP5 에 내보냄) · proto/isle-play.js (120-140 tagPlayers·frozen·131·136·140)
- **함수**: vlNetPath · vlZone(새) · vlWriteSet(새) · vlSend · vlNetStart · vlNetStop · vlP(새) · tagPlayers · frozen
- **새 시험**: net753.py ⑦~⑩ — ⑦ 광장 아이 ↔ 오락실 아이는 서로 안 받고, 같은 구역끼리는 보임 ⑧ 경계 15칸 안이면 두 구역에 쓰고 옆 구역 아이가 봄 ⑨ 구역 넘기: 6칸 들어가야 바뀜 · 옛 구역 칸이 지워짐 · 친구가 사라졌다 다시 생기지 않음 ⑩ 얼음땡 둘이 그대로 됨(isle528 ⑦과 같은 흐름) · ?vz=0 이면 예전 경로 · 가짜 계속 받기(FAKE_ES)·2초 받기 둘 …
- **넓힐 시험**: isle528.py ④⑦ · lite714.py · chat748.py · mgnet714.py ③④ (오락실 들어가며 vlPause)
- **예상**: 4.5시간 · 400K 토큰 · **나누기**: S2 와 같은 하위가 S2 끝난 뒤에 함(같은 함수).
- **조심할 것**: 새 경로로 바꾸면 옛 버전(v752 이하) 아이와 섬에서 서로 안 보임(정할 것 ⑪). 관리 화면(P1)이 섬 경로를 읽으면 깨짐 → /hy/now 의 w 를 쓰게 할 것. 경계에 사람이 많으면 두 번 받음. 진짜 Firebase 에서 경로가 늘어나도 문제없는지는 이 컴퓨터에서 못 봄(가짜 서버로만).

### S4 P3-2 ① 키보드 · 느린 기기에서도 실제 빠르기로 걷기

(a) 키보드:
- isle.js:1023-1024 keydown/keyup 은 e.code(KeyW/A/S/D · Arrow*)로 읽음
- 글 칸(input·textarea·contenteditable)에 쓰는 중이거나 창이 떠 있으면(sheetOpen()·dlg) 건너뜀
- 글 칸에서는 스페이스(점프)를 막지 않음
- isle.js:1124 q/e 도 e.code
- blur·visibilitychange·pagehide 때 J.key={} · J.on=false · J.x=J.y=0
- lostpointercapture 도 손 뗌(up)으로 처리
(b) 실제 빠르기:
- loopBody(house.html:4880)에서 rdt=min(0.25, 한 장 간격)을 따로 넘김
- isle.js tick 에서 조이스틱·키 걷기만 rdt 를 0.05초씩 나눠 충돌을 확인(벽 뚫기 없음)
- 카메라 따라가기(updCam)·VLN 보내기 시계도 실제 시간으로
- 낚시·그림·다른 장소는 그대로

- **고칠 파일**: proto/isle.js (ui 1015-1024 · tick 1028-1039 · 1124) · proto/house.html (loopBody 4880-4885 · updCam 4124)
- **함수**: ui · tick · jump · updCam · loopBody
- **새 시험**: joy753.py ①~④ — ① 한글 입력 상태(key 'ㅈ', code KeyW) 0.7초 누르면 ≥2m(지금 0m) ② 누른 채 blur 하면 멈춤(지금 1.5초에 1.56m 더 감) ③ 💬 글 칸에 "wwww dddd" → 글 그대로(띄어쓰기 있음) · 나는 안 움직임(지금 1.91m 걷고 띄어쓰기 사라짐) ④ 6장/초 흉내에서 1초 걸으면 ≥3m(지금 ≈1m) · 벽 칸 뚫기 0
- **넓힐 시험**: isle521.py ④ (조이스틱·막힌 칸·점프) · joy378.py (index 달리기 조이스틱 — 안 건드렸는지 확인)
- **예상**: 2.5시간 · 220K 토큰 · **나누기**: 하위 1명이 isle.js 앞부분을 맡음. S2 와 같이 해도 됨(house.html loopBody 몇 줄만 겹침 → 늦게 끝난 쪽이 합침).
- **조심할 것**: 실제 시간으로 걸으면 옛 아이패드에서 한 장마다 최대 0.85m 씩 건너뜀(뚝뚝해 보임) → 정할 것 ⑮. 사파리 15 에서 e.code 는 됨.

### S5 P3-2 ② 조이스틱 크기·자리 + 카메라(손 뗄 때 · 가릴 때)

(a) 조이스틱 — 시안 P3-joy 승인 뒤:
- 휴대폰 128px 그대로, 패드(짧은 변 ≥700) 152px
- 왼쪽 아래 넓은 구역(폭 40% × 높이 35%, 💬·🔧·점프 단추 빼고) 어디를 눌러도 그 자리에 받침이 생김(떠다니기)
- 처음 3번만 흐린 👆 구역 표시
- 살짝 밀면 걷기 60%, 70% 넘게 밀면 달리기 100%(정할 것 ⑭) · 달릴 때 바깥 고리 노랑
(b) 손 뗄 때: 0.3초 동안 카메라가 빠르게 따라옴(k=dt×10) → 화면이 더 미끄러지지 않게.
(c) 가릴 때: HGHOST 가 0.4초 넘게 켜져 있으면 카메라를 0.5초 동안 조금 들어 올림(pitch +0.12). 가림이 풀리면 되돌림. 타워처럼(2742) 당겨 오지는 않음.

- **고칠 파일**: proto/isle.js (ui · CSS 1259-1262) · proto/isle-hud.js (32 · HUD 겹침) · proto/house.html (focus 4113 · updCam 4124 · HGHOST 4575)
- **함수**: ui · tick · focus · updCam · HGHOST.chk
- **새 시험**: joy753.py ⑤~⑧ — ⑤ 패드 820×1180 = 152px · 휴대폰 390 = 128px ⑥ 왼쪽 아래 아무 데나 누르면 그 자리에 받침 · 💬 단추를 누르면 조이스틱이 안 됨 ⑦ 손 떼고 카메라가 멈출 때까지 ≤0.5초(60장/초) ⑧ 숲 뒤에 서면 0.6초 안에 카메라가 들리고 실루엣 시간이 줄어듦 · 화면 8가지 사진(360×640~1366)에서 단추 안 겹침
- **넓힐 시험**: isle521.py ④ · lite714.py · tour738.py (섬 화면)
- **예상**: 3.5시간 · 320K 토큰 · **나누기**: 하위 1명. S4 다음.
- **조심할 것**: 떠다니는 조이스틱이 카메라 끌기(오른쪽)·이름표 누르기와 겹칠 수 있음 → 구역을 왼쪽 아래로만. 아이들이 익숙한 조이스틱 자리가 달라짐.

### S6 P3-2 ③ 문 끼임 · 길 막힘 — 「문 봇」

(a) 문 봇: 섬의 모든 문에서 검사한다(아이 집 lots.door · 가게 doorAt · 시설 TFAC.SP[k].door · NPC 집 n.door · 오락실 MG.DOOR · 타워·광산·텃밭 다리 SPOT). 검사 항목: 광장까지 길(reachFrom) · 나오는 칸의 8방향 중 3방향 넘게 걸을 수 있음 · 조이스틱을 8방향으로 0.6초씩 밀면 0.5m 넘게 움직임.
(b) 막힌 문: ensureDoors 처럼 문 앞에서 길 쪽으로 뚫음(아이 집만 하던 것을 모든 문으로). doorAt 은 막히지 않은 칸 중에서도 둘레가 트인 칸을 고름.
(c) 문 자석: 문 1.3m 안에서 미는 방향이 문 쪽 ±50° 이면 문 가운데 줄로 살짝 끌어 줌. 모서리에서 두 축이 다 막히면 ±45° 돌린 방향을 시도함(tick 1034-1035).

- **고칠 파일**: proto/isle.js (walkmap 973-979 · ensureDoors 982-988 · tick 1033-1035) · proto/shop-in.js (doorAt 269-271) · proto/town-fac.js (123-125) · proto/isle-vil.js (159) · proto/mg-core.js (296)
- **함수**: walkmap · ensureDoors · stuckDoors · doorCellOf · reachFrom · tick · doorAt
- **새 시험**: door753.py — ① 모든 문에서 광장까지 막힌 길 0 ② 나오는 칸의 트인 방향 ≥3 ③ 조이스틱 8방향 중 막힘 0 ④ 30° 비스듬히 걸어가도 3초 안에 문에 들어감(자석) ⑤ 땅 48칸이 다 찬 섬(isle528 ③처럼)에서도 ①~③
- **넓힐 시험**: isle528.py ③ · isle521.py ③④ · mg715.py (오락실 문)
- **예상**: 3.5시간 · 320K 토큰 · **나누기**: 하위 1명. S4 다음(같은 tick).
- **조심할 것**: 길을 뚫으면 장식(나무·등) 칸을 지나갈 수 있음 → 사진으로 확인. 땅이 다 차면 뚫을 자리가 없을 수 있음 → 표로 보고.

### S7 P3-3 오락실 같이 하기 — 물총 아레나 · 발판 · 봇

(a) mgnet714.py ④: 프레임 간격과 상관없는 「튄 거리」로 바꿈 = B 화면에서 A 의 한 프레임 움직임 − A 의 진짜 움직임(3·sin 식, 보낸 시각 기준). 기준은 S1 숫자를 보고 정함(짐작 ≤0.12m). rAF 간격도 기록. P2 의 「흔들리는 시험」 중 이것은 P3 가 맡음.
(b) 발판:
- meNode 에 tp 를 넣고 판 넘김·대기 바닥·구경 후 다시 들어올 때 올림
- 받는 쪽은 tp 가 바뀌면 track 을 비우고 바로 그 자리로
- 시작 자리 = 자리 번호(slotOf)마다 다른 초록 칸(2칸씩 떨어짐). 대기 바닥도 슬롯마다 다른 칸.
(c) 아레나 봇:
- 가고 싶은 방향을 0.15초 동안 부드럽게 바꿈
- 옆걸음 뒤집기는 1.2~2.5초마다, 0.3초 동안 섞어 바꿈
- 아무 때나 하는 점프(초당 0.35번) 대신 막혔을 때·앞에 턱이 있을 때·피할 때만 점프
- 길이 꺾이는 곳에서는 0.8m 전부터 미리 돎
- 고개는 달리는 방향을 0.2초 늦게 따라감
(d) 방장이 바뀌면 봇 track 비우기.

- **고칠 파일**: proto/mg-grid.js (meNode 288 · applyRoom 310-323 · peersTick 337 · newStage 204-207 · 471) · proto/mg-arena.js (botThink 589 · botTick 602-624 · netApply 656-669 · netVis 671) · proto/mg-core.js (track 406 — 비우기 도우미) · tools/tests/mgnet714.py
- **함수**: meNode · newStage · nearGreen · applyRoom · peersTick · botThink · botTick · netApply · netVis · MG.track
- **새 시험**: mgmove753.py — ① 봇: 뒤집기 ≤6/분(지금 12~16) · 점프 ≤7/분(지금 14~18) · 달리는 방향 바뀜 ≤75°/초(지금 114~125) · 1초 멈춤 ≤1/분 · arena731 ③(4초 넘게 멈춘 봇 0) 그대로 ② 난이도 그대로: 가만히 선 나를 봇이 맞힌 수, 고정 조준으로 봇을 맞힌 비율이 전후 ±20% 안 ③ 발판 같이 하기: 판 넘길 때 친구 화면 미끄러짐 …
- **넓힐 시험**: mgnet714.py ④ (지표 바꿈) · grid594.py · grid595.py · grid736.py · arena730.py · arena731.py · arena750.py · mg715.py~mg718.py
- **예상**: 4.5시간 · 400K 토큰 · **나누기**: 하위 2명 — (가) 발판 + mgnet714 지표 · (나) 아레나 봇. 파일이 안 겹침.
- **조심할 것**: 봇이 덜 흔들리면 맞히기 쉬워짐 → ② 로 난이도 확인. 옛 버전 방장과 섞이면 tp 가 없음(그대로 이어 그림).

### S8 P3-4 마무리 재기 · FAST 넣기

move753 전후(같은 기계·같은 설정·--cmp): 친구 튄 거리·늦음 · 입력→화면 ms · 옛 아이패드 흉내 fps(친구 10명) · 6장/초에서 1초 걷기 거리 · 1시간 다운로드 15·30명 · 봇 지표 · 아레나 튄 거리.
net753 · joy753 · door753 · mgmove753 를 run_all.py FAST 에 넣음(3D 는 heavy 목록).
기존 시험 다시: isle521 · isle528 · town473 · lite714 · mgnet714 · grid594/595/736 · arena730/731 · chat748 · qa561 · guest695 · mg715~718. 보고용 표를 만듦.

- **고칠 파일**: tools/tests/run_all.py · tools/tests/move753.py
- **함수**: FAST · heavy()
- **새 시험**: 
- **넓힐 시험**: run_all.py FAST (+4)
- **예상**: 2시간 · 150K 토큰 · **나누기**: 책임자 또는 하위 1명
- **조심할 것**: 같이 돌 때만 실패하면 혼자 다시 돌려 「흔들림」으로 따로 적음. CPU 4개 → 3D 시험은 하나씩.

<details><summary>잰 것 (11)</summary>

- **지금 내 자리 보내기 횟수와 크기** — 가만히: 4번(0.44번/초 — 안 움직이면 그리지 않아 60장/초라서 3초마다). 걷기: 7번(0.82번/초 — 그림이 4.7장/초라 0.25초를 0.05초씩 세서 1.26초마다). 한 번의 글 39~42바이트, 예 [97.51,168.32,3.08,"walk",1796878498025]
- **지금 1시간 다운로드 다시 셈 (사람 수의 제곱)** — 15명 중 절반이 걸을 때 191.8MB/시간(지시서 197MB 와 맞음). 포장을 빼면 142MB · 70% 걸으면 256MB · 모두 걸으면 352MB. 하루 짐작(평균 6명 4시간 + 15명 1시간) 315MB = 무료 360MB 의 88%
- **새 설계의 1시간 다운로드** — 같은 경로(빠르기 포함 97바이트): 118MB. 구역 + 정수(76바이트), 같은 구역에 15명: 98.7MB. 걷기 1.5번/초면 75MB. 섬 여기저기(받는 몫 22.5%): 22MB. 30명 여기저기(격자 구역): 131MB. PUT 답 본문 4.4MB → print=silent 로 0. 2초 받기 기기 하나: 6.5MB/시간(15명). 하루 짐작 315 → 57MB
- **지금 친구가 튀는 거리 · 늦음 (진짜 VLN 코드)** — 60장/초: 한 프레임 최대 0.21m · 95% 0.063m · 늦음 평균 1.10m(최대 3.2m) · 섰는데도 움직인 프레임 181/1321. 8장/초: 최대 0.84m · 95% 0.56m · 늦음 2.0m(최대 3.5m)
- **받는 방법 비교 (새 보내기 규칙)** — 보낸 수: 2.92 → 1.57번/초. dr2 는 60장/초에서 최대 0.098m · 95% 0.04m · 늦음 0.43~0.57m(지금 1.06~1.11m). 8장/초에서 최대 0.46~0.55m · 95% 0.125m(지금 0.70~0.76 / 0.39~0.40). 새 규칙 + lerp 그대로면 60장/초 최대 0.30~0.34m 로 나빠짐. buf 는 가끔 1.6m 튐. MG.track(0.12초)을 0.5초 간격에 그대로 쓰면 8장/초에서 19.7m 까지 튐 → 받기를 새로 만들어야 함
- **입력 → 화면 · 손 뗄 때** — 누름 → 첫 움직인 그림: 74~119ms(그림 간격 210ms). CPU 4배: 199~239ms(간격 239ms) → 둘 다 그림 한 장 안. 뗌 → 멈춘 그림: 25~284ms(한 장 안) · 더 간 거리 0m. 카메라는 1.5~2.5초 더 움직임(느린 그림 + dt 0.05 제한 · 60장/초면 약 0.6초, 코드로 셈)
- **키보드** — 한글 입력 상태 W: 0m. 'w': 0.78m · ↑: 0.78m(느린 그림이라 예상 2.4m 의 33%). D 를 누른 채 창 포커스를 잃으면 1.5초 동안 1.56m 계속 걸음
- **💬 마을 말하기 글 칸에 키보드로 쓰기** — 글이 'wwwwdddd' 가 됨(띄어쓰기 사라짐). 나는 1.91m 걸어감
- **아레나 봇 움직임 지표 (지금)** — 뒤집기(0.4초 안에 120° 넘게 방향 바뀜) 12.4~16.0번/분 · 점프 13.6~17.6번/분 · 달리는 방향 바뀜 114~125°/초 · 고개 65~82°/초 · 1초 넘게 멈춤 0~0.8번/분
- **옛 아이패드 흉내 fps (다른 담당 측정 인용)** — 친구 0명 5.9장/초 · 10명 4.2장/초 · vlTick 0.68ms/프레임 → 이 빠르기에서 지금 걷기는 원래의 21~30%(dt 0.05 제한, 코드로 셈)
- **mgnet714 ④ 가 0.13~0.38m 로 흔들리는 까닭** — 그림 한 장 16.7ms 면 진짜 움직임만으로 0.079m, 28ms 면 0.13m, 80ms 면 0.377m → 흔들림의 대부분은 B 쪽 그림 간격 차이. 진짜 움직임을 뺀 지표로 바꿔야 함

</details>


<details><summary>규칙과 부딪힐 수 있는 것 (10)</summary>

- 진짜 서버 금지: 새 시험(net753 · joy753 · door753 · mgmove753 · move753)은 fakefb + FAKE_ES(mgnet714)만 쓰고, 죽은 프록시 · service_workers='block'. 구역 경로가 진짜 Firebase 에서 어떻게 도는지는 이 컴퓨터에서 확인 못 함 → 보고에 「못 본 것」으로.
- 규칙 파일은 안 고쳐도 됨(/hy/day/$d/$k 가 열려 있음). 다만 P7-3 보안 순서표에 꼭 넣을 것: 새 경로 /hy/day/i5<날>z<구역>/<코드> · 키가 기기 코드(myCode)라는 것 · 얼음땡이 다른 아이 칸(/z·/t)에 쓴다는 것 → 「자기 칸만」으로 닫으면 얼음땡이 깨짐.
- Firebase 동시 연결 100: 구역 받기도 아이당 EventSource 1개 그대로. 오락실 같이 하기 중에는 2개 → 1개로 줄어듦.
- 아이 실명: 기존 시험(isle528·grid594·mgnet714 등)에 이미 든 이름은 그대로 두고, 새 시험·시안·사진에는 토토·콩콩·젤리 등 지어낸 별명만.
- 오락실 게임 속 영어 금지: 친구 「놀이 중」 표시는 🎮 그림과 한국어만.
- 사파리 15: e.code · PointerEvent · lostpointercapture · EventSource 는 됨. Array.at · structuredClone · :has() · color-mix() · (?<=) 는 안 씀(새 CSS·도우미 코드 포함).
- 운·뽑기 · 보석 많이 주는 새 보상 · 매일 뜨는 공지 창: P3 에는 없음. 처음 3번만 보이는 「👆 여기 아무 데나」는 공지 창이 아니라 흐린 표시.
- 실제 사이트·없는 주소 안 엶. 측정 중 Chromium 이 스스로 android.clients.google.com 에 붙으려다 막힘(우리 요청 아님).
- git 커밋·push·stash 안 함. 이번 계획 단계에서 저장소는 한 글자도 안 고쳤고, 스크립트·결과는 plan/P3/ 에만 있음.
- CPU 4개: 3D(swiftshader) 측정·시험은 한 번에 하나(HY_HEAVY=1). fps 숫자는 실제 기기가 아니라 전후 비교용.

</details>


<details><summary>이 단계 질문과 기본값 (10)</summary>

- **(정할 것 ①) 이동 개선에서 어느 게임이 가장 불편했나요? 고치는 순서는?** → 기본: My Town 친구 움직임(+구역) → 내 조이스틱(키보드·느린 기기·크기·문) → 물총 아레나·발판(지표·봇·시작 자리)  
  _까닭_: 3-1 은 하루 다운로드 한도(짐작 315MB/360MB)와 맞닿아 있어 가장 급하고, 3-2 는 아이들이 매일 느끼는 손맛입니다.
- **(정할 것 ⑧) Firebase 무료 요금제 그대로?** → 기본: 무료 그대로. 새 설계 숫자: 15명이 한 곳에 모이면 1시간 약 99MB, 섬 여기저기면 약 22MB, 하루 짐작 57MB(지금 315MB = 한도의 88%)  
  _까닭_: 지금은 15명이 1시간 모여 놀면 하루 한도의 절반을 씁니다. 한도의 70%를 넘는지 알려 달라는 원칙에 걸림.
- **⑪ 구역 경로로 바꾸는 날, 아직 옛 버전인 기기와 새 버전 기기는 섬에서 서로 안 보입니다. 괜찮나요?** → 기본: 괜찮음(보통 하루 안에 새 버전으로 바뀜). 안 되면 S2(같은 경로)만 v753 에 넣고 구역(S3)은 v754 에 켬  
  _까닭_: 구역 경로는 새 경로라 옛 게임이 읽지 못합니다. S2 는 옛 게임과도 같이 됩니다.
- **⑫ 친구가 오락실 게임 중일 때 섬에서 어떻게 보이게 할까요?** → 기본: 오락실 문 앞에 서 있고 머리 위에 🎮(그림만) · 10분 지나면 사라짐 (시안 P3-mgfriend)  
  _까닭_: 오락실 안에서는 섬 받기를 멈춰 다운로드·연결을 줄이는데, 지금은 15초 뒤 그냥 사라집니다.
- **⑬ 조이스틱을 왼쪽 아래 아무 데나 누르면 그 자리에 생기게(떠다니기) 할까요? 패드는 크게?** → 기본: 휴대폰·패드 모두 떠다니기. 패드 152px · 휴대폰 128px 그대로 (시안 P3-joy)  
  _까닭_: 지금은 128px 동그라미 안을 정확히 눌러야 하고, 패드에서도 크기가 같습니다.
- **⑭ 조이스틱을 살짝 밀면 어떻게 할까요?** → 기본: 두 단계: 살짝 = 걷기 60% · 70% 넘게 밀면 달리기 100%(바깥 고리 노랑)  
  _까닭_: 지금은 민 만큼 빨라서 살짝 밀면 아주 느리게 걷습니다(반응이 둔하게 느껴짐).
- **⑮ 옛 아이패드에서 느릿느릿 걷는 것을 실제 빠르기로 고칠까요? 대신 한 장마다 최대 0.85m 씩 건너뛰어 뚝뚝해 보일 수 있습니다.** → 기본: 고침(실제 시간 · 한 장 최대 0.25초 · 충돌은 0.05초씩 나눠 확인)  
  _까닭_: 지금은 화면이 20장/초보다 느리면 걷기도 느려져서 4~6장/초 옛 아이패드에서는 20~30% 빠르기로 걷습니다.
- **⑯ 걷는 동안 위치 보내기를 몇 번으로 할까요?** → 기본: 지시서대로 초당 2번. 같은 구역에 15명이 몰리면 약 99MB 라 겨우 목표 안이므로, 숫자가 모자라면 1.5번(75MB)  
  _까닭_: 빠르기를 같이 보내 앞으로 이어 그리기 때문에 1.5번이어도 늦음은 크게 안 늘어납니다(파이썬 모형으로 봄).
- **⑰ 하늘 타워 친구(움직이면 0.2초마다 보냄)도 이번에 같이 바꿀까요?** → 기본: 이번엔 안 함. 같은 받기 도구만 나중에 붙일 수 있게 두고, P6-0 타워 손볼 때 같이  
  _까닭_: P6-0 이 타워 규칙을 크게 바꾸고, 타워에 동시에 있는 사람은 섬보다 적습니다.
- **⑱ 문 근처에서 문 쪽으로 살짝 끌어 주는 「문 자석」을 넣을까요?** → 기본: 넣음(문 1.3m 안 · 미는 방향이 문 쪽 ±50°일 때만)  
  _까닭_: 「문에 끼임」은 비스듬히 다가갈 때 칸 모서리에 걸리는 경우가 많습니다(코드로 봄).

</details>


## P4 새 채팅  — 약 23시간 · 2,150K 토큰

P4 는 v748~v751 채팅(chat.js 한 파일 · /kchat)에 일곱 가지를 더합니다. 수업 중 잠금, 아이별 쉬기, 🚩 알린 말 처리, 친구 둘이 방, 🧩 문장 만들기와 스티커 한 세트, 편지 자유 쓰기, My Town 띠·안 읽은 수·유치부/게스트 말풍선입니다.
먼저 서버 쪽(규칙 /kchat 새 칸 · Code.gs 선생님 기능 · 가짜 서버 흉내)을 만들어 시험의 바탕으로 삼습니다. 그다음 채팅 화면(chat.js · 새 chat-kit.js · 관리 💬)과 My Town(house.html · town-fac.js · isle-hud.js)을 두 담당이 나눠 맡습니다.
코드를 열어 보니 고쳐야 할 것이 함께 나왔습니다(코드로 봄). ① 학원 패드 채팅 스위치(/hy/acon/pc)는 지금 규칙에 쓰기 칸이 없어서, 진짜 서버에서는 저장이 안 되는데도 화면에는 「켜요」로 나옵니다. ② 🙈 숨긴 친구의 말이 My Town 말풍선에는 그대로 보입니다. ③ 우체국 정해진 문장에 「생일 축하해!」가 있습니다. ④ 실시간 연결이 끊기면 4초마다 40개를 하루 끝까지 다시 읽습니다. ⑤ Apps Script 가 1시간마다 7일 치 채팅을 통째로 다시 읽습니다.
하루 다운로드를 짐작해 보면(아이 40명) 지금 약 48MB입니다. 새 기능을 넣고 읽는 횟수를 줄이면 약 13MB(무료 한도 360MB의 4%)가 됩니다.
규칙 거르기 초안은 기기 거르기와 2만 글로 맞춰 보았고, 기기가 통과시킨 글을 규칙이 막는 경우는 0건이었습니다.
시안은 6장(잠금 · 둘이 방 · 문장 만들기 · 편지 · 관리 🚩 · 마을 띠)입니다. 지금 화면으로 가는 길은 plan/P4/probe_*.py 로 실제로 열어 확인했습니다.
예상은 약 23시간(두 담당이 같이 돌면 벽시계로 약 13시간) · 약 215만 토큰입니다.


<details><summary>지금 코드에서 확인한 것 (25)</summary>

- 채팅 전체가 한 파일입니다(41KB · sw.js CORE · 게임 첫 화면 index.html:32033 과 My Town house.html:654 둘 다 실음). 내보내는 것: can · kinder · open · close · send · watch · unwatch · mount · badge · clean · night · ON · onPut · onGet · friends · townTag · padCfg 등 — `chat.js:12-14, chat.js:323 (window.HYCHAT)`
- 60자(MAX)와 3초(GAP)는 기기에서만 지킵니다. 규칙에는 60자만 있고 3초·거르기는 없습니다 — `chat.js:23 · send() chat.js:116-126 · server/firebase-rules.json:283-364`
- 거르기 clean(): 나쁜 말 BAD 65개(글자만 모아 찾음 → 띄어 써도 잡음) · 숫자 4개 이상 · 링크·메일 · 카톡·인스타 아이디 → ***. 걸리면 b=1 이고, 원래 글은 /kchat/r/<날>/<id> 에 남습니다(아이는 못 읽음) — `chat.js:18, chat.js:38-45, chat.js:125`
- can() = 로그인 계정 + (학원 패드면 S.pc) + 반 정보가 있음 + 유치부 아님. 유치부 판단 kinder() = 반 g==='k' 이거나 반 이름에 유치·새싹 등이 들어감 — `chat.js:52-55`
- 학원 패드 채팅 스위치: 패드는 /hy/acon/pc 를 켤 때와 5분마다 읽습니다. 선생님 쪽(acct.js padChat)은 FB.update('/hy/acon',{pc}) 로 쓰는데, 규칙 /hy 아래에 acon 쓰기 칸이 없어 진짜 서버에서는 401 이 납니다. FB.send 는 401 이면 조용히 false 를 돌려주므로 화면에는 「켜요」가 뜹니다(코드로 봄 · 진짜 콘솔 규칙은 확인 필요). 가짜 서버는 /hy 를 모두 허락해서 chat751 ⑦ 이 통과합니다 — `chat.js:57 padCfg · acct.js:909 padChat · index.html:23357-23358 FB.send · server/firebase-rules.json /hy(acon 없음) · tools/tests/fake_acct_srv.js:42`
- listen(): EventSource(/kchat/a/<날> limitToLast=40)로 실시간을 듣습니다. readyState 2(끊김 확정) · cancel · auth_revoked 가 오면 dead() 로 4초마다 40개 읽기로 내려앉고, 날이 바뀌거나 창을 닫았다 열 때까지 실시간으로 돌아가지 않습니다(마을에서는 계속 4초 읽기) — `chat.js:75-84`
- peek(): 💬 단추가 보이는 동안 30초마다 마지막 10개를 읽어 안 읽은 수를 셉니다. boot 에서 30초 · 1초(place) · 15초(onPut·townTag) · 5분(padCfg) 타이머가 돕니다 — `chat.js:88, chat.js:314-318`
- 친구 상태: onPut 은 /kchat/on/<uid> 에 1분마다(바뀌면 바로) 씁니다. onGet 은 /kchat/on 을 통째로 15초마다 읽습니다(창이 열렸을 때 · 「무엇을 할까요?」 townTag). 2.5분이 지난 상태는 안 보입니다 — `chat.js:91-112, chat.js:271`
- 🙈 숨기기 = localStorage hyeng_chat_hide[uid] (계정 묶음에 실림 · acct-sync.js SKIP 아님). 창 목록 · 빨간 수 · 미리보기 · 친구 줄에서는 빠집니다. 하지만 got() 가 마을 콜백(S.W)에 숨긴 친구 글도 넘겨서 My Town 말풍선·아래 띠에는 보입니다. 되돌리기 기능은 없는데, 토스트는 「다시 보려면 선생님께」라고 합니다 — `chat.js:65, chat.js:68-69, chat.js:247 · proto/house.html:2906-2907 vcHy`
- 🚩 알리기 = /kchat/rep/<날>/<id>/<내 uid> = 시각입니다. 선생님은 chatGet 의 rep 수(목록 안 「🚩 신고 n」 글자)로만 봅니다. 처리 표시 · 맨 위 모아 보기 · 쉬기 기능은 없습니다 — `chat.js:127 report · server/Code.gs:1373-1377 chatGet · index.html:25303-25310 HyChatT.html`
- HyBoss.nowT() = /hy/roster/now {t, at, until} 의 반이 명단에 있고 지금 < until 이면 그 반입니다. 선생님 ⚔️ 수업 반 칩(nowCls) · nowSet/nowOff 가 쓰고, 3시간 뒤 저절로 풀립니다(■ 수업 끝 = null). 아이 기기는 HyBoss.refresh(켤 때·화면이 돌아올 때 · 15초에 한 번)로만 읽어서 늦을 수 있습니다. /hy/roster 는 규칙상 누구나 쓰기입니다. My Town 에는 HyBoss 가 없습니다 — `index.html:23778 nowT · index.html:30393-30400 nowCls · index.html:30280 nowSet · index.html:30282 nowOff · index.html:23735 refresh · server/firebase-rules.jso …`
- 아이 토큰에는 {uid, dk} 만 들어 있습니다(반 없음). 그래서 규칙은 아이의 반을 몰라 수업 잠금을 규칙으로 막을 수 없습니다. 쉬기(uid 별)는 규칙으로 막을 수 있습니다 — `server/Code.gs:1167-1170 acTok_`
- 규칙 /kchat: a(로그인 기기 읽기 · 새 글만 · u=나 · n 선생님 이름 막기 · m≤60 · at ±10분 · $other 거절) · r(원래 글) · rep(내 uid 칸) · on(친구 상태). 거르기 .matches · 3초 · 쉬기 · 둘이 방 · 편지 칸은 없습니다 — `server/firebase-rules.json:283-364`
- Code.gs 채팅: 선생님 chatGet · chatDel · chatArc · chatSetup. 새 종류는 :134 teacher 목록에 넣어야 teacher_→chatT_ 로 갑니다. 시트 「채팅 YYYY-MM」 CH_COLS 10칸이고 9번째 「방」 칸이 이미 있습니다. 7일 지난 날은 지웁니다. chatArc_ 는 1시간마다 7일 치 a·r·rep 를 통째로 다시 읽습니다(새 글만 읽지 않음). acFbGet_ 은 쿼리 문자열을 못 받습니다 — `server/Code.gs:134, :1093, :1335-1382 (chatArc_ :1353 · chDayData_ :1350 · CH_COLS :1342) · :1176 acFbGet_ · SERVER_V :83 = 33`
- 관리 💬 채팅 = HyChatT(🎯 기록 → RV 「💬 채팅」 · 옆에 HyVc 마을 대화)입니다. 날짜 ◀▶ · 전체/⚠️ 거른 말/🚩 신고 거르기 · 🗑 지우기 · 📄 지금 시트로 · ⏰ 1시간마다 켜기가 있습니다. act() 는 index.html:30247 에서 부릅니다 — `index.html:25292-25330 HyChatT · :25268 HyVc · :29967 RV · :29991 recPane chat · :30247`
- My Town 마을 대화: 로그인한 초등·중등(HYC)은 HYCHAT.watch(vcHy)로 /kchat/a 를 듣고, 옛 줄(/hy/day/vc · VLN.mes)은 닫습니다. 유치부·게스트는 /hy/day/vc 만 듣습니다. 그래서 두 쪽이 서로의 말풍선을 못 봅니다. 유치부·게스트 대화 칸은 자유 글(30자)도 쓸 수 있습니다 — `proto/house.html:2903-2908 (HYC · vcOpen · vcHy · vcHyOn) · :2853-2862 vlNetStart · :2828-2837 VC_QUICK·VC_EMO·vcClean · :2909 vcSay · :2841 vcPath`
- 아래 띠 #vcFeed 글씨는 13px 이고 패드용 크기가 없습니다. 💬 말하기(#ihChat)에 빨간 수 모양(#ihChat u CSS)은 있지만 채우는 코드가 없습니다(:166 은 ihMenu 만 채움). 패드 미디어(:95-102)는 ihChat 을 1.25배로만 키웁니다 — `proto/house.html:513, :515, :518 · proto/isle-hud.js:17, :34, :100, :128, :166, :171`
- My Town 친구 목록 = /hy/life/fr/<내 집 코드>/<친구 집 코드> {n, g(태그), at} 입니다(수락 때 양쪽에 씀 · 누구나 쓰기). 집 코드는 hyeng_proto_code 입니다. 계정 uid 와 집 코드를 잇는 곳이 없습니다(/hy/life/h 에도 uid 없음). 친구 화면은 drawFr 이고 「🏠 놀러 가기」 단추가 있습니다 — `proto/house.html:3619 myCode · :3663 publish · :3666 loadSocial · :3676 drawFr · :3702-3705 accept`
- Daily 30 에서 연 단어 = localStorage hyeng_study_v1(공용 패드 아이는 Kid.k 로 @이름)의 .seen{en:1} · .sd{en:'YYYY-MM-DD'} 입니다. 주제는 DEX_ALBUMS(animal·food·play·place …)에 있고, 그림 단어 677개는 ISLE_WORDS [en, ko, 이모지, 단계]입니다(재 보니 동물 56 · 음식 57 · 장소 42 · 놀이 37 · 집 61) — `index.html:19908 Study.see · :18423-18426 Study load · :22975 DEX_ALBUMS · :18580 topicOf · proto/isle-words.js:2 ISLE_WORDS · index.html:23498 Kid.k`
- 스티커가 다섯 곳에 따로 있습니다. 채팅 EMO 12 · 마을 대화 VC_EMO 8 · 💌 응원 컵 Cup.EM 6(Cup.send 가 이 목록으로 검사 · 규칙 /hy/cheer e≤4글자) · 타워 이모트 TW_EMO 6 · 방명록 STK 8(/hy/life/gb e≤4) · 우체국 편지 STK 8. 우체국은 번호로 저장해서 순서를 바꾸면 예전 편지 그림이 바뀝니다 — `chat.js:22 · proto/house.html:2829 · index.html:26009, :26093 · proto/house.html:2820-2824 · proto/house.html:3673 · proto/town-fac.js:206`
- 📮 우체국: 정해진 문장 SENT 12개 → 낱말 조각 맞추기 → 스티커·간식 → /hy/isle/mail/<받는 집 코드>/m<t>_<내 코드> {f,n,s,st,g,t} (누구나 읽기·쓰기). 하루 3통 · 같은 친구 1통 · 보내면 payC(1)=🪙+5(C5=5). 받는 사람은 섬 이웃(ISLE.SRV)과 마을 사람입니다. 받은 편지에 ✏️ 답장이 있습니다. SENT[7] = 「Happy birthday! / 생일 축하해!」라서 아이 화면에 「생일」이 나옵니다 — `proto/town-fac.js:23 (C5·payC) · :204-256 (SENT :205 · STK :206 · loadMail :211 · openPost :215 · readMail :223 · friends :228 · writeTo :230 · buildSent :240 · …`
- 게임 → My Town 받은 칸(hyeng_town_inbox)은 미끼(bait)만 옮깁니다. 게임 화면에서 🪙 를 줄 길이 없습니다 — `index.html:22468-22490 Town · proto/town-eco.js:47 inbox()`
- 가짜 서버 규칙 흉내는 kacct·kdev·kchat(a·r·rep·on)만 합니다. 그 밖의 /hy 는 다 허락하고, PATCH 를 PUT 처럼 덮어쓰며, GET 쿼리(limitToLast·startAt·orderBy)는 무시합니다. UrlFetchApp 흉내 정규식은 ?auth= 뒤 쿼리를 못 나눕니다. .sv timestamp 도 없습니다 — `tools/tests/fake_acct_srv.js:27-43 allow · :56-60 fb · ctx.UrlFetchApp`
- 채팅 시험은 chat748(①~⑨ · ⑨ My Town 은 진짜 3D) · chat751(①~⑩) · pad749 · gs_chat748.js 입니다. FAST 에 chat748·chat751·pad749 가 있고 gs_*.js(18개)는 따로 돌립니다. 스티커·편지·마을 대화를 건드리는 시험: cup399 · cup401 · town544(우체국) · fix732 · town473 · isle528 · house410 · hud696 · isle535 · town684 — `tools/tests/run_all.py:19 FAST · tools/tests/chat748.py · chat751.py · pad749.py · gs_chat748.js`
- harness 에서 채팅 창은 가짜 계정(hyeng_acct · hyeng_chat_team · hyeng_chat_ok)만 넣으면 서버 없이 열립니다(390·820 확인). My Town 은 가짜 3D 로는 오류 3개(MAT is not defined 등)로 안 뜹니다. HY_REAL3D=1 과 swiftshader 가 있어야 섬·우체국까지 열립니다(확인) — `plan/P4/probe_chat.py · probe_town.py · probe_admin.py (scratchpad/b753/plan/P4)`

</details>


| 번호 | 할 일 | 시간 · 토큰 |
|---|---|---|
| P4-A | 서버 바탕 — 규칙 /kchat 새 칸 · Code.gs 선생님 기능 · 가짜 서버 흉내 (4-7 + 4-1·4-2·4-3·4-5 서버 쪽) | 3h · 260K |
| P4-B | 채팅 바탕 정리 — 부하 줄이기 · 새 API · chat-kit.js 나누기 | 2h · 180K |
| P4-C | 4-1 🧑‍🏫 수업 중 잠금 + 선생님 스위치(학원 패드 스위치 고침) | 1.5h · 140K |
| P4-D | 4-2 🔇 아이별 쉬기 · 🚩 알린 말 맨 위 · 🙈 숨기기 확인 | 2.5h · 230K |
| P4-E | 4-4 🌟 스티커 한 세트 · 🧩 문장 만들기 · 🐣 유치부 = 스티커·정해진 말 | 3h · 300K |
| P4-F | 4-3 👫 친구 둘이 방 (My Town 친구끼리 · 7일) | 4h · 380K |
| P4-G | 4-5 📮 편지 자유 쓰기 · 답장 · 선생님 📮 편지 · 시트 | 3h · 280K |
| P4-H | 4-6 마을 띠 글씨 · 💬 말하기 안 읽은 수 · 유치부·게스트 말풍선 | 2.5h · 250K |
| P4-I | 마무리 — 부하 숫자 재기 · 화면 사진 · FAST · 회귀 | 1.5h · 130K |

### P4-A 서버 바탕 — 규칙 /kchat 새 칸 · Code.gs 선생님 기능 · 가짜 서버 흉내 (4-7 + 4-1·4-2·4-3·4-5 서버 쪽)

① server/firebase-rules.json /kchat 에 초안(plan/P4/rules_kchat_draft.json)을 넣습니다. a 의 m 에 거르기 .matches(plan/P4/rules_regex_draft.txt · 313자)를 더합니다. last/<uid>(3초 · .sv timestamp · 처음엔 「last 가 없으면 통과」하는 느슨한 식) · mute/<uid>(Code.gs 만 씀) · cfg(Code.gs 만) · rok(Code.gs 만) · cu/<집코드>(처음 쓴 주인만) · dk/<pair>/<uid>(둘 다 true 여야 둘이 방 글) · d/<pair>/<id> · dr · dl/<받는uid>/<pair> · m/<받는uid>/<id>(100자) · mr 를 넣습니다. pair 식은 'k_a~k_b' 이고 상대 uid 는 $pair.replace(auth.uid,'').replace('~','') 로 구합니다. ② Code.gs: :134 teacher 목록에 chatCfg·chatMute·chatRep·chatRepOk 를 더하고 chatT_ 에 구현합니다. chatGet 은 kind a|d|m 과 cfg·mute·rok 를 함께 돌려줍니다. chatDel 은 kind 를 받게 합니다. chatArc_ 는 날마다 orderBy $key startAt 으로 새 글만 읽게 하고, 지우는 날은 shallow 로 봅니다. 둘이 방·편지도 같은 시트에 쓰고(방 칸 = 👫 이름·이름 / 📮 이름→이름) 7일이 지나면 지웁니다. acFbGet_(path, qs) 에 쿼리를 넣고, SERVER_V 34 는 P1·P7 과 같은 번호로 맞춥니다. ③ fake_acct_srv.js: 위 길을 모두 흉내 냅니다. PATCH 여러 길 합치기 · .sv timestamp · 3초 · 거르기 정규식은 firebase-rules.json 에서 그대로 읽어 JS RegExp 로 씁니다. GET 쿼리(orderBy $key · limitToLast · startAt · shallow)와 UrlFetchApp 의 &쿼리를 처리합니다. 응답 바이트를 길별로 적는 기록 GET /log 도 만듭니다. ④ 플레이그라운드에서 볼 것 목록(사람용)을 씁니다. 이 단계 결과(api_contract.json 모양)가 나머지 단계의 약속입니다.

- **고칠 파일**: server/firebase-rules.json · server/Code.gs · tools/tests/fake_acct_srv.js · tools/tests/gs_chat753.js (새) · tools/tests/rules753.py (새) + tools/tests/rules753.js (새) · tools/tests/gs_chat748.js
- **함수**: Code.gs chatT_ (:1372) · chatArc_ (:1353) · chDayData_ (:1350) · acFbGet_ (:1176) · 새 chatCfg_ · chatMute_ · chatRep_ · chatRepOk_ · :134 목록 · fake_acct_srv.js allow() (:28) · fb() (:56) · UrlFetchApp.fetch · 새 patch()/sv()/query()/log
- **새 시험**: gs_chat753.js ① chatCfg(cl·pc 병합 · 열쇠 없으면 못 함) ② chatMute 10분·오늘(한국 자정)·0=풀기 ③ chatRep(7일 · 큰 방·둘이 방·편지 키) → chatRepOk 뒤 목록에서 빠짐 ④ chatGet kind d·m ⑤ chatArc = 새 글만 읽음(읽은 바이트) · 둘이 방·편지 줄 · 두 번 돌려도 줄 안 늘어남 · 7일 지난 것 지움 ⑥ … · rules753.py(node 부름) ① 규칙 m 정규식 = chat.js clean() 2만 글에서 거짓 막힘 0 ② 거르기 없이 보낸 나쁜 글 막힘 ③ 새 길 읽기·쓰기 표(남의 둘이 방 401 · 남의 편지함 401 · 쉬는 중 401 · 3초 안 401 · dk 한쪽만이면 401) ④ 가짜 서버와 규칙 파일이 같은 정규식
- **넓힐 시험**: gs_chat748.js (chatArc 바뀐 읽기 · 시트 줄 그대로) · tools/tests/gs_*.js 18개 모두 (Code.gs 고침 = 지시서 필수)
- **예상**: 3시간 · 260K 토큰 · **나누기**: 서버 담당 한 명이 server/* · fake_acct_srv.js · gs_*.js 만 맡습니다(다른 담당과 파일이 안 겹침). P4-B 와 같이 시작하고, plan/P4/api_contract.json 을 약속으로 씁니다.
- **조심할 것**: 진짜 규칙 문법(.replace · newData.parent() · now · {6,40})은 가짜 서버로만 흉내 낼 수 있습니다 → 「규칙 플레이그라운드에서 볼 것」 목록이 꼭 필요합니다. /kchat/a 에 새 칸을 넣으면 규칙을 올리기 전 v753 글이 모두 401 이 납니다($other false) → 넣지 않습니다. 3초 규칙을 바로 엄격하게 하면 v752 기기는 못 보냅니다 → 느슨한 식으로 시작합니다. Code.gs 34 는 P1(관리 기록 칸)·P7 과 한 번에 올려야 합니다.

### P4-B 채팅 바탕 정리 — 부하 줄이기 · 새 API · chat-kit.js 나누기

chat.js 를 고칩니다. ① peek: 30초마다 limitToLast=1 만 읽고, 키가 바뀌었을 때만 10개를 읽습니다. ② 실시간이 끊기면 10초마다 startAt(마지막 키) 새 글만 읽고, 1분 뒤 EventSource 를 다시 엽니다. ③ onGet 15초 → 창 열림 30초 · townTag 60초 · onPut 은 print=silent 로 응답 0B 로 합니다. ④ 처음 40개 → 30개로 줄이고 첫 poll 겹침을 뺍니다. ⑤ fb() 에 PATCH(/kchat 여러 길 + last .sv)를 넣고, 보내기는 a/… 와 last/<uid> 를 한 번에 씁니다. ⑥ 새 API(api_contract.json): HY_STK · cfg()(/kchat/cfg + /hy/roster/now · 60초 캐시 · FB 있으면 FB.get) · locked() · muted() · canRead() · onBadge(fn) · kit()(chat-kit.js 를 한 번만 받기) · clean(s, max). ⑦ got() 에서 숨긴 친구 글은 S.W(마을) 콜백에도 안 넘깁니다. ⑧ chat-kit.js(새 · 문장 만들기 단어표·둘이 방·편지 화면)를 sw.js OPTIONAL 과 HASH(tools/swhash.py)에 넣습니다. 새 길이 401 이면(규칙을 아직 안 올림) 새 단추를 조용히 숨깁니다.

- **고칠 파일**: chat.js · chat-kit.js (새) · sw.js · tools/swhash.py
- **함수**: peek (:88) · listen (:75) · stopListen (:83) · onPut (:97) · onGet (:101) · townTag (:109) · fb (:60) · send (:116) · got (:68) · badge (:306) · clean (:38) · open (:269) · boot (:314) · 새 cfg · locked · muted · canRead …
- **새 시험**: chat753.py ① 부하: 가짜 서버 /log 로 2명 2분 — 첫 화면 peek 는 글 1개(새 글이 오면 10개) · 실시간 끊김(가짜 cancel) 뒤 startAt 새 글만 · 1분 안 실시간 다시 · 친구 상태 읽기 횟수 절반 이하
- **넓힐 시험**: chat748 (③ 보내기 = PATCH · ④ 3초 · ⑨ 마을) · chat751 (⑤ 상태 쓰기 타이밍 · ⑩ 미리보기)
- **예상**: 2시간 · 180K 토큰 · **나누기**: 채팅 화면 담당(C)이 맡습니다. P4-A 와 같이 돌고, API 이름은 api_contract.json 그대로 씁니다.
- **조심할 것**: P0-1(sw.js jsDelivr) · P0-2(index.html 나누기)와 sw.js·swhash 가 겹칩니다 → P0 이 끝난 뒤의 sw.js 위에서 작업합니다. EventSource 다시 열기가 겹쳐 두 줄이 되지 않게 합니다(연결 수).

### P4-C 4-1 🧑‍🏫 수업 중 잠금 + 선생님 스위치(학원 패드 스위치 고침)

locked() = cfg.cl!==0 이고, /hy/roster/now.t === 내 acct().t 이며, 지금 < until 일 때입니다. 잠기면 💬 창 대신 잠금 카드(반 이름 · 몇 시까지)를 보여 주고, 보내기·스티커·🧩 를 막고, 빨간 수·4초 미리보기를 안 띄우고, 캡슐 💬 에 🔒 를 붙입니다. 마을에서는 남의 말풍선만 보이고 내 보내기는 막습니다(정할 것 Q3 · Q4). 선생님 쪽: 관리 💬 맨 위 설정 줄에 「🧑‍🏫 수업 중 채팅 잠금 [켜짐]」과 지금 잠긴 반을 보여 주고, Code.gs chatCfg 로 /kchat/cfg 에 씁니다. acct.js padChat(:909)도 FB.update('/hy/acon') 대신 chatCfg{pc} 로 바꿉니다(진짜 서버 401 고침). 패드는 /kchat/cfg/pc 를 먼저 보고, 없으면 예전 /hy/acon/pc 를 봅니다. ⚔️ 수업 「지금 수업 반」 줄에도 「💬 이 반 채팅 잠김 · ■ 수업 끝 누르면 풀려요」 한 줄을 넣습니다(P1 화면 위).

- **고칠 파일**: chat.js · index.html (HyChatT :25292~ · nowBar :29239 · nowPane :29701 — P0-2 뒤 옮겨졌으면 grep 'const HyChatT') · acct.js · proto/house.html
- **함수**: chat.js locked · open (:269) · send (:116) · badge (:306) · mount (:303) · preview (:298) · padCfg (:57) · can (:55) · acct.js act('padChat') (:909) · act('pads') (:907) · index.html HyChatT.html/act (:25302 · :25318) · house.html vcOpen (:2904) · vcSay (:2909)
- **새 시험**: chat753.py ② ROSTER now={t:t1, until:+1h} → 토토(돌고래반) 잠금 카드 · 보내기 막힘 · 빨간 수·미리보기 없음 · 별사탕(다른 반)은 됨 · now=null → 1분(캐시) 안에 풀림 ③ 선생님 스위치 끔(chatCfg cl=0) → 잠금 없음
- **넓힐 시험**: chat751 ⑦ (학원 패드 스위치 = chatCfg · /kchat/cfg/pc · 예전 /hy/acon/pc 도 읽음) · pad749 (학원 패드 채팅 켜짐 판단)
- **예상**: 1.5시간 · 140K 토큰 · **나누기**: 채팅 화면 담당(C)이 맡습니다. house.html 두 줄(vcOpen·vcSay 잠금)은 My Town 담당(T)에게 넘깁니다.
- **조심할 것**: 선생님이 ■ 수업 끝을 안 누르면 3시간 동안 잠깁니다(Q4). /hy/roster/now 는 누구나 쓸 수 있어 잠금은 기기에서만 지켜집니다(규칙으로 못 막음 · P7-3 표에 적기). 첫 화면에 「매일 뜨는 창」이 생기지 않게, 잠금 안내는 💬 를 눌렀을 때만 보여 줍니다.

### P4-D 4-2 🔇 아이별 쉬기 · 🚩 알린 말 맨 위 · 🙈 숨기기 확인

아이 쪽: muted()(/kchat/mute/<나> · 열 때와 보내기 전 · 60초 캐시)가 켜져 있으면 「🔇 선생님이 채팅을 잠깐 쉬게 했어요 · 3:40 까지」를 보여 주고 보내기를 막습니다(규칙도 막음). report() 키를 큰 방 id / 'd~pair~id' / 'm~to~id' 로 늘립니다. 🙈: got() 숨김 거르기(P4-B), house.html vcHy 숨김, 📜 약속 카드에 「🙈 숨긴 친구 n명 · 다시 보기」를 넣고 토스트 글을 바꿉니다. 선생님 쪽(HyChatT): 맨 위에 빨간 카드 「🚩 알린 말 n · 아직 안 봄」(Code.gs chatRep · 7일 · 큰 방·둘이 방·편지)을 두고 [✓ 괜찮아요][🗑 지우기][🔇 10분][🔇 오늘] 단추를 답니다(chatRepOk/chatDel/chatMute). 처리한 것은 흐린 「처리함」으로 접습니다. 목록 줄마다 🔇 를 달고, 쉬는 아이에게 「🔇 3:40 까지 · 풀기」를 붙입니다. P1 맨 위 상태 줄용으로 HyChatT.repN() 를 내보냅니다.

- **고칠 파일**: chat.js · index.html (HyChatT) · proto/house.html
- **함수**: chat.js muted · report (:127) · build 약속 카드 (:233-235) · pb hide (:247) · got (:68) · send (:116) · index.html HyChatT.html/act/load · 새 HyChatT.rep()/repN() · house.html vcHy (:2906)
- **새 시험**: chat753.py ④ 선생님 chatMute 10분 → 별사탕 「3:40 까지」 · 보내기 막힘 · 규칙 흉내로 직접 PUT 도 401 · 풀기 → 됨 ⑤ 🚩 → 관리 💬 맨 위 카드 1 → ✓ 괜찮아요 → 처리함으로 · 🗑 → 아이 목록에서도 사라짐 ⑥ 🙈 숨긴 친구 말 = 창·빨간 수·마을 콜백(HOUSE.vcHy 흉내) 모두 없음 · 약속 카드에서 다시 보기
- **넓힐 시험**: chat748 ⑤ ⑥ (신고·숨기기 · 관리 카드 글) · adm735 · tour738 (관리 💬 화면 바뀜)
- **예상**: 2.5시간 · 230K 토큰 · **나누기**: 채팅 화면 담당(C)이 맡고, Code.gs 부분은 서버 담당(S, P4-A)이 맡습니다. house.html vcHy 한 곳은 T 에게 넘깁니다.
- **조심할 것**: 관리 화면은 P1 이 크게 바꿉니다 → HyChatT 안 내용만 바꾸고 자리(탭·두 칸)는 P1 을 따릅니다. 쉬는 아이에게 까닭을 보일지는 Q7 로 묻습니다.

### P4-E 4-4 🌟 스티커 한 세트 · 🧩 문장 만들기 · 🐣 유치부 = 스티커·정해진 말

① HY_STK 20개를 만듭니다(우체국 STK 8개 순서 그대로 앞 · 기본 목록 Q13). chat.js 😀 판은 스티커 판으로 바꿉니다(누르면 바로 보냄). m 이 HY_STK 하나와 똑같으면 말풍선 없이 56px 로 그립니다(새 칸 없음). Cup.EM · TW_EMO · VC_EMO · 방명록 STK · 우체국 STK 를 모두 HY_STK 에서 가져옵니다(Cup 은 index.html 끝에서 chat.js 가 실리므로 쓸 때 읽게 getter 로). ② chat-kit.js 문장 만들기: 틀 5개(I like ___ · Let's go to the ___ · Let's play ___ · I have a ___ · Look at the ___!)마다 주제 단어표를 둡니다(ISLE_WORDS 에서 도구로 뽑고, 복수·관사 손질표를 붙임 · 약 150개). hyeng_study_v1.seen 과 겹치는 것만 조각으로 쓰고, 나머지는 🔒「Daily 30 에서 열면 생겨요」로 보여 줍니다. 미리보기 🔊(TTS 만) · 보내기 m='I like pizza 🍕'. 하루 첫 새 문장만 🪙+5 입니다: 게임에서는 hyeng_town_inbox.coin, My Town 에서는 TECO.addCoin. town-eco.js inbox() 가 coin 도 받게 합니다. ③ 유치부: canRead() 로 마을에서 /kchat/a 를 듣고, house.html 말하기 판은 글 칸 없이 스티커 + VC_QUICK 만 둡니다 → HYCHAT.sendK. 첫 화면 💬 는 그대로 없습니다(Q5).

- **고칠 파일**: chat.js · chat-kit.js · index.html (Cup :26008-26100 · Town :22468) · proto/house.html (TW_EMO :2820 · VC_EMO :2829 · STK :3673 · vcOpen :2904 · vcPane 마크업) · proto/town-fac.js (STK :206) · proto/town-eco.js (inbox :47) · tools/chatwords.py (새 · 단어표 뽑기 도구)
- **함수**: chat.js build (:222 · em 판) · draw (:257) · send · 새 sendK · HY_STK · chat-kit.js 새 sent()·words()·frames() · index.html Cup.EM/Cup.send (:26093) · house.html twEmote (:2821) · vcSay (:2909) · stickerAsk (:3768) · town-eco.js inbox (:47)
- **새 시험**: chat753.py ⑦ 스티커 다섯 곳 = 같은 목록(Cup.EM ⊂ HY_STK · 우체국 앞 8개 순서 그대로) · 큰 스티커 그림 ⑧ 문장 만들기: 연 단어(가짜 seen)만 조각 · 안 연 것 🔒 · 보낸 글 = 「I like pizza 🍕」 · 하루 첫 새 문장만 hyeng_town_inbox.coin +5 · 같은 문장 또는 둘째 문장 = 없음 · 만들 수 있는 문장 전부가 허용 … · town753.py(진짜 3D) ① 유치부(새싹반) 섬 💬 말하기 = 글 칸 없음 · 스티커·정해진 말 → /kchat/a
- **넓힐 시험**: cup399 · cup401 (응원 이모지 목록) · house410 (방명록 스티커) · chat748 ⑦ (유치부 첫 화면 💬 없음 그대로) · town473 (마을 대화)
- **예상**: 3시간 · 300K 토큰 · **나누기**: chat.js · chat-kit.js · index.html 은 C, house.html · town-fac.js · town-eco.js 는 T 가 맡습니다. 단어표 도구는 C 가 먼저 만들고 hy-eng-word-check 방식으로 그림·뜻을 한 번 봅니다.
- **조심할 것**: 보석 금지 → 🪙 조금만 줍니다(하루 1번). 이모지는 옛 PC·옛 패드에서 깨지지 않는 2018년 전 것만 씁니다(emoji-dom.js 목록 밖). /hy/cheer·/hy/life/gb 규칙 e≤4글자를 넘는 이모지(🧑‍🏫 등)는 넣지 않습니다. index.html 은 3.8MB 라 grep·sed 범위로만 엽니다.

### P4-F 4-3 👫 친구 둘이 방 (My Town 친구끼리 · 7일)

chat.js/chat-kit.js: 창 머리의 🎒 줄을 탭 두 개 [🎒 학원 친구들][👫 둘이 방 n]으로 바꿉니다. 친구 목록은 GET /hy/life/fr/<내 집 코드> 로 가져오고, /kchat/cu/<코드> 로 uid 를 찾습니다(내 코드는 켤 때 한 번 cu 에 등록). 서로 친구면 dk/<pair>/<나>=true 를 저절로 씁니다(Q2). 방을 열면 /kchat/d/<pair> limitToLast=30 을 열려 있는 동안만 실시간으로 듣습니다. 보내기는 PATCH(d/<pair>/<id> + last/<나> + dl/<상대>/<pair> + 걸렸으면 dr)입니다. 안 읽은 수는 peek 때 /kchat/dl/<나>(60초)로 셉니다. 7일 지난 글은 안 보입니다. 친구 상태 얼굴을 누르면 「👫 둘이 이야기하기」가 나옵니다. house.html drawFr 의 👫 내 친구 줄에는 「💬 둘이」 단추를 달아 HYCHAT.openDM(code) 를 부릅니다. 관리 💬 에는 「👫 둘이 방」 탭(chatGet kind d)을 둡니다.

- **고칠 파일**: chat.js · chat-kit.js · proto/house.html (drawFr :3676) · index.html (HyChatT 탭)
- **함수**: chat-kit.js 새 rooms()·openDM()·dmSend()·dmListen()·friends2()·claimCode() · chat.js peek (:88 · dl 같이) · badge · paintOn (:105) 얼굴 누르기 (:248) · house.html drawFr (:3676) · frRow
- **새 시험**: chat753.py ⑨ 토토·별사탕(서로 /hy/life/fr) → 👫 탭에 별사탕 → 보내기 → 별사탕 💬 빨간 수 1 → 열면 0 · 콩콩(친구 아님)은 목록에 없고 직접 써도 401(dk 흉내) · 몽글 토큰으로 /kchat/d/<토토~별사탕> 읽기 401 · 선생님 chatGet kind d 에 보임 · 7일 지난 글 안 보임(가짜 시각)
- **넓힐 시험**: chat751 ② (친구 상태 얼굴 줄 누르기)
- **예상**: 4시간 · 380K 토큰 · **나누기**: C 가 맡고, drawFr 단추 한 곳은 T 에게 넘깁니다. 서버 쪽은 P4-A 에서 끝냅니다.
- **조심할 것**: /hy/life/fr 는 누구나 쓸 수 있어서 「친구끼리만」은 dk 두 쪽 동의로만 지킵니다(완전하지 않음 → P7-3 표). 집 코드가 바뀌면(adoptCode) cu 를 다시 등록해야 합니다. 둘이 방 실시간은 열려 있을 때만 들어서 연결 수가 늘지 않게 합니다.

### P4-G 4-5 📮 편지 자유 쓰기 · 답장 · 선생님 📮 편지 · 시트

town-fac.js writeTo(:230)에서 받는 사람을 고른 뒤 두 갈래를 보여 줍니다. [✏️ 내 말로 쓰기 · 100자](계정 있는 초등·중등 · 상대도 계정 있음 · HYCHAT.can())와 [🧩 영어 문장 만들기](지금 것 · 🪙+5 그대로 · Q10)입니다. 새 writeFree: 글 칸 100자 · 세는 수 · 스티커 8 · 간식 → HYCHAT.mailSend(toUid, m, st, 내 코드) → /kchat/m/<받는uid>/<id>(걸렸으면 mr). 하루 3통 · 같은 친구 1통은 두 갈래를 합쳐 셉니다. loadMail(:211)은 예전 /hy/isle/mail 과 HYCHAT.mailGet() 을 합칩니다. readMail(:223)은 자유 편지를 그대로 보여 주고(🔊 는 영어만), ✏️ 답장은 writeTo({c,n,u}) 로 갑니다. 받는 사람 목록(:228)에 /hy/life/fr 친구도 넣습니다. SENT[7] 「Happy birthday!/생일 축하해!」는 바꿉니다(Q15). 관리 💬 에 「📮 편지」 탭(chatGet kind m)을 두고, 시트는 P4-A chatArc 가 씁니다.

- **고칠 파일**: proto/town-fac.js · chat.js · chat-kit.js · index.html (HyChatT 📮 탭)
- **함수**: town-fac.js writeTo (:230) · 새 writeFree/sendFree · loadMail (:211) · readMail (:223) · friends (:228) · drawInbox (:219) · SENT (:205) · send (:250) · chat.js 새 mailSend · mailGet · clean(s,100)
- **새 시험**: town753.py(진짜 3D) ② 토토 → 별사탕 ✏️ 자유 편지(101자는 100에서 자름 · 나쁜 말 *** · 원래 글 mr) → 별사탕 받은 편지 = 자유 글 · ✏️ 답장 → 토토 받음 · 하루 3통 두 갈래 합침 · 선생님 chatGet kind m · 게스트·유치부는 ✏️ 갈래 없음
- **넓힐 시험**: town544 (우체국) · fix732
- **예상**: 3시간 · 280K 토큰 · **나누기**: T 가 맡고, chat.js mailSend/mailGet 은 C 가 P4-B 때 만들어 둡니다(약속 API).
- **조심할 것**: town-fac.js 91KB · house.html 748KB 는 grep·sed 범위로만 엽니다. 편지는 7일이 지나면 서버에서 지워지므로, 읽은 편지는 기기에 30통 남깁니다(Q12). 「생일」 글자를 빼는 것은 꼭 지킬 것입니다.

### P4-H 4-6 마을 띠 글씨 · 💬 말하기 안 읽은 수 · 유치부·게스트 말풍선

house.html: #vcFeed·.vcB 를 패드(min-width 700 · min-height 700)에서 17px · 띠 폭 min(56vw,520px)로 키우고, 휴대폰은 14px 로 합니다. isle-hud.js ihChat(:128)과 #bChat 에 <u hidden> 을 넣고 HYCHAT.onBadge 로 채웁니다(로그인 아이). 게스트는 /hy/day/vc 의 새 글 수로 채웁니다. vcHyOn(:2908)은 유치부(canRead)도 HYCHAT 한 줄로 듣게 합니다. 게스트를 위해서는 로그인 아이가 마을에 있는 동안 스티커·정해진 말·문장 만들기만 /hy/day/vc 에 {c,n,m,at} 로 복사합니다(자유 글은 공개 줄에 안 남김 · Q6). 게스트가 섬에 있을 때만(자리 i.g=1) 로그인 아이가 /hy/day/vc 마지막 6줄을 6초마다 읽습니다. 연결 수(EventSource)는 늘지 않습니다.

- **고칠 파일**: proto/house.html · proto/isle-hud.js · chat.js
- **함수**: house.html CSS (:513 · :515 · :518) · vcHyOn (:2908) · vcHy (:2906) · vlNetStart (:2853) · vcGot (:2850) · vcSay (:2909) · vcFeed (:2892) · isle-hud.js ihChat 마크업 (:128) · 패드 미디어 (:95-102) · chat.js need (:84) · canRead · onBadge
- **새 시험**: town753.py ③ 패드 820 띠 글씨 ≥16px · 휴대폰 ≥14px ④ 💬 말하기 빨간 수(새 글 2 → 2 · 열면 0) ⑤ 유치부 계정 섬 = 초등 글 말풍선 보임 · EventSource 수 그대로 ⑥ 게스트 = 초등 스티커 말풍선 보임 · 초등 자유 글은 /hy/day/vc 에 없음 ⑦ 숨긴 친구 말풍선·띠 없음
- **넓힐 시험**: chat748 ⑨ (마을 이어짐) · town473 · isle528 · hud696 · isle535 · town684 (HUD 💬 · 마을 대화)
- **예상**: 2.5시간 · 250K 토큰 · **나누기**: T 가 맡습니다. 3D 시험은 HY_REAL3D(무거움 · 한 번에 하나)로 돌립니다.
- **조심할 것**: P2-3(알고 있는 작은 것)에 같은 세 가지가 있습니다 → P4-6 에서 고치고 P2 표에는 「P4 에서」로 적습니다. 옛 아이패드 768×1024 도 패드 미디어에 걸려 글씨가 커지므로 띠가 조이스틱·점프 단추를 가리지 않는지 봅니다(화면 8가지). 공개 /hy 에 아이 자유 글을 복사하지 않습니다.

### P4-I 마무리 — 부하 숫자 재기 · 화면 사진 · FAST · 회귀

가짜 서버 /log 로 2명 10분 대본(첫 화면 · 창 열기 · 마을 · 둘이 방 · 편지)의 길별 바이트를 잽니다. plan/P4/load_est.py 의 짐작과 맞춰 하루 MB 를 고치고(목표 360MB 의 10% 아래), 보고서 표에 넣습니다. 바뀐 화면 사진을 찍습니다(390 · 820 · 768 옛 아이패드 · 1366 관리). FAST 에 chat753 · rules753 · town753(무거움)을 넣습니다. 회귀: chat748 · chat751 · pad749 · cup399 · cup401 · town544 · town473 · hud696 · adm735 · tour738 · gs_*.js 전부. 「규칙 플레이그라운드에서 볼 것」과 올리는 순서 메모를 P7 에 넘깁니다.

- **고칠 파일**: tools/tests/run_all.py · tools/tests/chat753.py · tools/tests/town753.py · tools/tests/rules753.py
- **함수**: run_all.py FAST 목록 (:19)
- **새 시험**: chat753 ⑩ 부하 기록(2명 10분 · 길별 바이트 → 하루 추정 출력)
- **넓힐 시험**: chat748 · chat751 · pad749 · cup399 · cup401 · town544 · town473 · hud696 · adm735 · tour738 · gs_*.js 전부
- **예상**: 1.5시간 · 130K 토큰 · **나누기**: 반박·점검 담당(R)이 규칙↔기기 거르기 · 화면 8가지 · 사파리 15 금지 문법(grep :has · color-mix · structuredClone · (?<= · .at( )를 봅니다. 숫자 재기는 C 가 합니다.
- **조심할 것**: CPU 4개 · 담당 둘이 같이 돕니다 → 3D 시험은 한 번에 하나만 돌리고, 같이 돌 때만 실패하면 혼자 다시 돌려 「흔들림」으로 나눕니다.

<details><summary>잰 것 (5)</summary>

- **채팅 하루 다운로드(아이 40명 · 쓰는 모습은 짐작 값)** — 지금 약 48.3MB/일(360MB 의 13.4%). 큰 것부터: 실시간 끊긴 뒤 4초 40개 읽기 18.6 · 친구 상태 통째 15초 11.4 · Apps Script chatArc 1시간마다 7일 통째 9.5 · peek 30초 10개 4.5 · 처음 40개 2.4 · onPut 1.3 · 새 글 실시간 0.6. 제안(P4-B 줄이기 + 새 기능 넣음) 뒤 약 13.2MB/일(3.7%)입니다. 새 기능 몫: 잠금 0.46 · 둘이 방 1.1 · 편지 0.23 · cfg 0.21.
- **글 한 개 크기** — 큰 방 글(키 포함) 184B · 60자 글 317B · 친구 상태 1명 89B · 둘이 방 글 115B · 편지 202B · /hy/roster/now 61B · 둘이 방 알림 75B
- **규칙 거르기 초안이 기기 거르기보다 넓지 않은지** — 기기가 통과시킨 글을 규칙이 막은 것 0건(2만 중). 거르기 없이 보낸 나쁜 글 74개 중 68개를 막았습니다. 못 막은 6개(「씨 발」「시1발」「f u c k」「ㅅ ㅂ」「카톡 아이디 abc12」「insta:qwe_1」)는 기기 거르기만 잡습니다. 정규식 길이 313자(rules_regex_draft.txt).
- **/kchat 규칙 초안 크기** — 8.3KB · JSON 정상(진짜 Firebase 문법은 플레이그라운드에서 확인해야 함)
- **지금 화면으로 가는 길(시안 담당용)** — 채팅 창(글 5개) · 꾹 메뉴 · 관리 💬(글 4개 · 거른 말 2 · 신고 2) · 섬 + 아래 띠 + 💬 말하기 · 우체국 쓰기·받은 편지가 모두 열렸고 페이지 오류는 0이었습니다. 가짜 3D My Town 은 오류 3개('MAT is not defined' 등)로 안 뜹니다. 사진은 scratchpad/b753/cur/P4/*.png 8장입니다.

</details>


<details><summary>규칙과 부딪힐 수 있는 것 (16)</summary>

- 진짜 서버에 쓰지 않기: 모든 시험은 fake_acct_srv.js 만 씁니다. 규칙 게시 · Apps Script 배포 · chatSetup 트리거는 사람이 합니다. 서버 파일은 고치고 「올리는 순서」만 적습니다(① /kchat 새 칸 규칙 ② Code.gs v34 새 버전 ③ 며칠 뒤 3초 규칙 엄격하게).
- 「생일」 글자: proto/town-fac.js:205 SENT[7] 「Happy birthday! / 생일 축하해!」가 이미 아이 화면(우체국)에 나옵니다 → P4-G 에서 바꿉니다(Q15). 새 문장 만들기 단어표에도 birthday 를 넣지 않습니다.
- 보석을 많이 주는 새 보상 금지: 문장 만들기·편지는 🪙(하루 첫 1번 +5)만 주고 💎 는 없습니다.
- 매일 뜨는 공지 창 금지: 수업 잠금·쉬기 안내는 💬 를 눌렀을 때만 보입니다. 둘이 방은 묻는 창 없이(Q2) 엽니다.
- 운·뽑기 금지: 스티커는 고르기만 합니다(뽑기·무작위 보상 없음).
- 음성 인식 금지: 문장 만들기·편지는 🔊 듣기(기기 읽어 주기)만 씁니다.
- 사파리 15: 새 CSS·JS 에 :has() · color-mix() · structuredClone · (?<=) · Array.at 을 쓰지 않습니다(chat.js 는 지금 깨끗함 · index.html:1301 관리 CSS 의 :has 는 예전 것이고 P1 몫). EventSource · textarea maxlength · enterkeyhint 는 사파리 15 에서 됩니다.
- 아이 실명: chat748·pad749 의 ROSTER 가 「김토토·이별·박새싹」을 씁니다(예전 것). 새 시험(chat753·town753·gs_chat753)과 시안은 토토·별사탕·콩콩·몽글·뭉치만 씁니다.
- 비밀 값: Code.gs 의 FB_SECRET · ADMIN_KEY 는 스크립트 속성에 「있다」고만 적고, 가짜 서버 값(TESTSECRET · TK)만 씁니다.
- /kchat/a 글에 새 칸(k 등)을 넣지 않습니다 — 규칙이 $other 를 거절해서, 규칙을 올리기 전 v753 글이 모두 401 이 됩니다.
- 새 길(/kchat/d·dk·dl·m·cu·mute·cfg·last)은 규칙을 올리기 전에는 401 입니다 → 기기는 새 단추를 조용히 숨기고 「선생님이 서버 규칙을 올리면 열려요」로 견딥니다(v354 처럼 조용한 401 로 기능이 사라지지 않게 시험에서 401 경우를 꼭 봄).
- 공개 /hy 에 아이 자유 글을 남기지 않습니다(게스트용 복사는 스티커·정해진 말만).
- 연결 수가 늘지 않게: 유치부는 예전 마을 줄 대신 학원 방 한 줄을 듣습니다. 둘이 방 실시간은 열려 있을 때만입니다. 게스트 줄 읽기는 게스트가 있을 때만 6초 읽기입니다.
- /hy/roster/now · /hy/life/fr 는 누구나 쓰기라서 수업 잠금·친구 판단은 기기에서만 지켜집니다 → P7-3 보안 표에 적습니다(바로 닫지 않음).
- Code.gs 를 고치므로 tools/tests/gs_*.js 18개를 모두 돌립니다. SERVER_V 34 는 P1·P7 과 한 번에 맞춥니다.
- git: 커밋·push·stash 는 하지 않습니다(책임자). 계획 단계에서는 저장소 파일을 하나도 고치지 않았습니다(git status 깨끗함 확인).

</details>


<details><summary>이 단계 질문과 기본값 (16)</summary>

- **(정할 것 ④) 친구 둘이 채팅을 넣을까요?** → 기본: 넣음 · 정해진 말·스티커·자유 입력 모두 · 선생님이 볼 수 있음(관리 💬 → 👫 둘이 방 · 시트에도)  
  _까닭_: 4-3 전체가 이 답에 걸려 있습니다.
- **둘이 방은 어떻게 열릴까요?** → 기본: 서로 My Town 친구(친구 요청을 수락한 사이)면 바로 열림 · 「같이 할래요?」 묻는 창 없음  
  _까닭_: My Town 친구 목록(/hy/life/fr)은 규칙상 누구나 쓸 수 있습니다. 그래서 두 아이 기기가 각자 「좋아요」 표시(dk)를 해야만 글을 쓰게 합니다. 묻는 창을 넣으면 더 안전하지만 한 단계가 늘어납니다.
- **🧑‍🏫 수업 중 잠금은 무엇을 막을까요?** → 기본: 💬 창 대신 「수업 중」 카드(읽기·보내기 모두 쉼) · 빨간 수·미리보기 안 띄움 · My Town 에서는 남의 말풍선만 보이고 내 보내기는 막힘  
  _까닭_: 「채팅 잠금」이 보내기만 막는 것인지, 읽기까지 막는 것인지가 지시서에 없습니다.
- **수업 중 잠금은 언제까지인가요?** → 기본: 「지금 수업 반」(⚔️ 수업에서 반 칩 · /hy/roster/now) 그대로 — 3시간 또는 선생님이 ■ 수업 끝을 누를 때까지. 관리 화면에 「💬 이 반 채팅 잠김 · ■ 수업 끝 누르면 풀려요」를 보여 줌  
  _까닭_: ■ 수업 끝을 깜빡하면 수업이 끝난 뒤에도 최대 3시간 동안 집에서 채팅이 잠깁니다. 잠금만 1시간 30분으로 줄일 수도 있습니다.
- **🐣 유치부 채팅은 어디까지 열까요?** → 기본: My Town 섬에서만 — 초등 아이 말풍선 보기 + 스티커·정해진 말 보내기(같은 학원 방 줄) · 첫 화면 💬 창은 지금처럼 없음  
  _까닭_: v748 에서는 「유치부 제외」였는데, 4-4·4-6 은 유치부도 스티커·정해진 말을 쓰고 말풍선을 보게 합니다. 첫 화면 창까지 열지 정해야 합니다.
- **게스트(로그인 안 한 아이)는 초등 아이 말풍선을 어떻게 볼까요?** → 기본: 초등·중등 아이 말 중 스티커·정해진 말·문장 만들기만 공개 마을 줄(/hy/day/vc)에 복사 · 자유 글은 복사하지 않음 · 게스트가 섬에 있을 때만 서로 읽음  
  _까닭_: 게스트는 로그인 토큰이 없어 /kchat 을 못 읽습니다. /hy 는 누구나 읽을 수 있는 곳이라 자유 글을 거기에 남기면 공개가 됩니다.
- **🔇 쉬는 아이에게 까닭을 보일까요?** → 기본: 「🔇 선생님이 채팅을 잠깐 쉬게 했어요 · 3:40 까지」  
  _까닭_: 「지금은 채팅이 쉬어요」만 보여서 까닭을 숨길 수도 있습니다.
- **🙈 숨긴 친구를 아이가 스스로 다시 볼 수 있게 할까요?** → 기본: 네 — 📜 약속 카드에 「🙈 숨긴 친구 n명 · 다시 보기」  
  _까닭_: 지금 토스트는 「다시 보려면 선생님께」인데, 선생님 쪽에는 되돌리는 기능이 없습니다.
- **🧩 문장 만들기 보상과 틀은 무엇으로 할까요?** → 기본: 하루 첫 새 문장만 🪙+5(💎 없음). 틀 5개: I like ___ · Let's go to the ___ · Let's play ___ · I have a ___ · Look at the ___! · 조각 = Daily 30 에서 연 그림 단어(안 연 것은 🔒)  
  _까닭_: 「🪙 조금」의 양과 문장 틀을 정해야 단어표(약 150개)를 만들 수 있습니다.
- **편지 보상은 어떻게 할까요?** → 기본: ✏️ 내 말로 쓰기 = 보상 없음 · 🧩 영어 문장 편지 = 지금처럼 payC(1) = 🪙+5  
  _까닭_: 지시서의 「영어 한 줄 = 🪙+1」이 지금 보상(1번 = 🪙5)을 뜻하는지, 🪙 1개를 뜻하는지 분명하지 않습니다.
- **편지 하루 수와 보관은 어떻게 할까요?** → 기본: 하루 3통(두 갈래 합쳐) · 같은 친구 하루 1통 그대로 · 서버는 7일(시트에는 계속) · 읽은 편지는 기기에 30통 남김  
  _까닭_: 자유 편지는 /kchat 에 두고 7일 뒤 지웁니다. 그래서 오래된 편지를 기기에 남길지 정해야 합니다.
- **스티커 한 세트 20개를 이 목록으로 할까요?** → 기본: 🌟💖🌈🐶🍦🎉🌸⚽ 👍👏👋😆😍😮😢 🔥💪⭐🐟❤️ (예전 편지 스티커 8개를 같은 순서로 앞에 둠 → 예전 편지 그림 안 바뀜 · 타워 이모트 😱 → 😮 · 채팅 😀🥲⚔️🏠 빠짐)  
  _까닭_: 다섯 곳(채팅 · 마을 · 응원 컵 · 타워 · 방명록)을 한 세트로 합치면 빠지는 이모지가 생깁니다.
- **선생님 스위치(수업 중 잠금 · 학원 패드 채팅)는 어디에 저장할까요?** → 기본: Code.gs(선생님 열쇠) → /kchat/cfg — 서버 v34 필요. 그전에는 기본값(잠금 켬 · 학원 패드 끔)으로 돕니다  
  _까닭_: 지금 학원 패드 스위치(/hy/acon/pc)는 규칙에 쓰기 칸이 없어 진짜 서버에 저장이 안 되는 것으로 보입니다(코드로 봄). 규칙에 /hy/acon/pc·cl 쓰기를 열면 쉽지만, 그러면 아이도 바꿀 수 있습니다.
- **우체국 정해진 문장 「Happy birthday! / 생일 축하해!」를 바꿔도 될까요?** → 기본: 「You make me happy! / 너 덕분에 기뻐!」로 바꿈(같은 번호라 예전 편지도 새 문장으로 보임)  
  _까닭_: 아이 화면에 「생일」 글자를 쓰지 말라는 원칙에 걸립니다(proto/town-fac.js:205).
- **(정할 것 ⑧) Firebase 요금제는 무료 그대로 갈까요?** → 기본: 무료 그대로 — 채팅은 줄이고 나서 하루 약 13MB(한도의 4%)로 짐작 · 70% 넘으면 말씀드림  
  _까닭_: P4 는 새 길(둘이 방·편지·잠금)을 더하므로 부하 숫자를 함께 봐야 합니다.
- **3초 간격 규칙은 언제 올릴까요?** → 기본: v753 게임이 퍼진 며칠 뒤 · 처음에는 「아직 v753 을 안 쓴 아이는 통과」하는 느슨한 식, 다음 버전에서 엄격하게  
  _까닭_: v752 이하 기기는 3초 표시(last)를 안 써서, 엄격한 규칙을 바로 올리면 그 기기에서는 「보낼 수 없어요」가 납니다.

</details>


## P5 파닉스  — 약 42.5시간 · 5,420K 토큰

P5 파닉스는 유치부 Daily 30 안에서 일곱 단계로 넣습니다: ① 자료 고치기 → ② 돌 모양 엔진·틀림 규칙·단자음/단모음 새 문제 → ③ 알파벳 새 책·사이트 워드 ❤️ → ④ 이중자음·이중모음·장모음 새 문제·🚩 셋 섞기 → ⑤ v6 활동 P1~P6·스티커북 → ⑥ 🎙 녹음 → ⑦ 진짜 터치 마무리.
지금 코드로 셌습니다. 파닉스 5갈래는 World 41, 판 149(보통 108 + 🚩 41)이고, (판, 단어) 짝은 682로 지시서와 같습니다. 「판 111」은 어떤 셈으로도 나오지 않아 시험은 자료에서 세어 전부 돌립니다.
지금 문제 만들기를 175판 × 별 3단계 × 4번(2,100번) 돌렸습니다. 오류·그림 없는 그림 문제·보기 겹침은 0입니다. 한글 소리가 남은 곳은 판·World 이름 13곳과 소리 조각 508단어, 유치부 카드(한글 소리·발음 기호·예문)입니다.
돌 모양은 지금 있는 소리 조각 나누기(SoundBuild.split) 위에 「돌 종류」만 붙입니다. 시제품으로 682짝을 나눠 보니 거의 맞고, 소리 안 나는 글자(thumb 의 b)와 ow 두 소리만 규칙을 더하면 됩니다.
새 코드(돌·새 문제 17종·활동 6·녹음)는 index.html 에 넣지 않고 새 파일 phonics.js 로 따로 두고 유치부를 열 때 받습니다. 문제 모양은 한 가지(q.t="ph", 종류는 q.x.k)로 통일합니다. 그래서 이어 하기 저장·시험 자동 풀이·틀림 규칙(try2)을 지금 것 그대로 씁니다.
녹음은 선생님 관리 화면 ⚙️ 설정 → 🎙 에서 67개(소리 41 + 글자 이름 26)를 녹음하고, 📦 zip 으로 내려받아 사용자가 audio/ph/ 에 커밋합니다(기본). 녹음 전에는 그림 중심 활동만 켭니다.
예상은 하위 에이전트 합 약 42시간 · 540만 토큰입니다(index.html 3.8MB · 유치부 갈래를 쓰는 FAST 시험 26개를 같이 고쳐야 함).


<details><summary>지금 코드에서 확인한 것 (24)</summary>

- 파닉스 자료는 data/ 파일이 아니라 index.html 안의 PH_WORLDS 한 덩어리입니다. abc(단자음 7 World) · short(7) · long(5) · digr(9) · vowel2(13) · sight(6) 이고, World 마다 {k 저장 번호, nm, emo, hl 강조, st:[[판 이름, 단어|…]] 또는 mix} 입니다. data/*.json 에는 파닉스가 없습니다. — `index.html:9434~9494 (const PH_WORLDS)`
- PHONICS·PH_ORDER·COURSE[set] 를 PH_WORLDS 에서 만듭니다. 판 저장 번호 n = k×10 + 순서이고, 🚩 모아서 복습 n = k×10 + 판 수 + 1 입니다. 그래서 한 World 의 판 수가 바뀌면 🚩 번호가 밀립니다(ew 나누기 위험). — `index.html:9495~9500`
- 강조 정규식(PH_RE) · 끝 e 예외 단어(G12X) · 소리 글자 밑줄(phonicsMark)이 있습니다. — `index.html:9523 · 9534 · 9536`
- 판 목록(Study.lessons)은 COURSE 단어를 WORD_BANK(byEn)로 바꾸고 PHONICS 정보(title·hl·wd·fin·W)를 붙입니다. 파닉스 판 뜻 고치기(PH_SENSE: saw 톱 · round 둥근 · tie 넥타이)도 여기 있습니다. 그림 단어(kinder)·G1-2 는 그림 파일(WIMG)로 바꿉니다. — `index.html:18484 PH_SENSE · 18488 function lessons(set)`
- 유치부 책은 BOOKS.k.sets=[kinder, abc, short, long, digr, vowel2, sight] 이고, 갈래 이름·설명은 SUB 입니다. 갈래 이름 목록이 여러 곳에 흩어져 있습니다(9926 RunBook DEF · 16279 색 · 18424 SETS · 20104 labs · 23170 PRI · 23706 EASY_SETS · 26102 win). 서버 Code.gs LV_R_ 에도 있어 새 갈래 alpha 를 넣으려면 모두 고쳐야 합니다. — `index.html:18758 BOOKS · 18764 SUB · server/Code.gs:422 LV_R_`
- 예전 파닉스 저장 옮기기(phMig, phv 2)가 있습니다. lv 키를 옮기는 방식이라 ew 판을 늘리면 phv 3 을 더해 vowel2-123 → 124 로 옮겨야 합니다. 보석 받은 표시(st-·stt-·wc-)와 이어 하기도 같이 옮겨야 합니다. — `index.html:18429 function phMig(m)`
- 유치부 ★1 문제 주머니(stepType)는 kid 면 0단계 {hpic, pic} → 1단계 {bal, sfs, hpic} → 2~3단계 {hpic, bal, sfs/pic} 입니다. 단모음은 vhear·svs, 소리 판(phc)은 blend 를 더합니다. 그림이 없으면 canPic 으로 그림 문제를 뺍니다. — `index.html:18981 function stepType · 18625 canPic · 18624 EMO_KID`
- ★1 새 단어 판(buildNew)은 단어마다 카드 → 3번 떠올리기(stepQ)이고, 사이사이에 아는 단어(famPick, 유치부 12개까지)를 넣습니다. 유치부는 한 판에 새 단어 10개(KIDNEW)까지입니다. — `index.html:19031 buildNew · 18951 famPick · 18949 KIDNEW`
- ★2·★3(kidStar)은 단어 12개를 골라 ★2 first/rpic, ★3 make(글자 타일)/rpic/hpic 를 냅니다. 단모음은 vhear·first·svs, 단자음(c1)은 first·sfs 를 냅니다. build() 에서 유치부 + 별 1 이상 + 새 단어 없음이면 kidStar 로 갑니다. 🚩(fin)이면서 별 0이면 buildOld 로 갑니다. — `index.html:19094 kidStar · 19103 function build(set,n,test)`
- 문제 만들기(makeQ)는 hpic·rpic(그림) · bal·first(첫 글자, 비슷한 소리 SAME 은 보기에서 뺌) · make → spell(kmk) · blend(소리 빈칸 · blendSeg · 같은 소리 묶음 BGS 는 보기에서 뺌) · vhear(=blend+aud) · svs 입니다. 헷갈리는 글자 표 CONFL 은 b/d · p/q · m/n · a/e · i/l 등입니다. — `index.html:18890 makeQ · 18843 blendSeg · 18830 vhearQ · 18834 svsQ · 19329 CONFL · 18877 KID_NO`
- 소리 조각(SoundBuild, v698)은 split() 이 두 글자 한 소리·겹자음·-le 를 한 조각으로 나눕니다. labs() 는 사전 발음 기호(없으면 fake 규칙 발음)로 조각마다 한글 소리(KO 표: b→브 · æ→애 · eɪ→에이)를 붙입니다. tap() 이 그 한글을 .sbSay 에 「/브/」·「소리 없음」으로 보여 줍니다. ok() 는 유치원·G1-2 책만 켜고, 자동 시험(webdriver)에서는 window.HY_SB 가 있어야 켜집니다. — `index.html:20064~20146 (KO 20068 · ok 20072 · split 20074 · labs 20104 · make 20126 · html 20129 · tap 20132 · done 20139)`
- 새 단어 카드는 그림 · 단어 🔊 · 🎤 따라 말하기(Speak, 음성 인식 · 유치부에도 나옴) · .stPron 한글 소리(DexData D[5]) + 발음 기호 D[4] · 뜻 · kidSnd(같은 첫소리 단어 둘 + 이어 듣기) · .stEx 영어 예문·해석·문장 듣기로 되어 있습니다. 소리 조각이 켜지면 다 만들 때까지 그림(흐림)과 조각만 보입니다. — `index.html:20768~20790 (StudyUI.show intro) · 21275 kidSnd · 19916 Speak`
- 문제 화면은 StudyUI.show 의 긴 if/else(q.t)입니다. 답 확인은 check() 입니다. 처음 틀리면 try2(정답 안 보여 줌 · 고른 보기 흐리게 · 💡 q.x.wr[고른 것] 한 줄)이고, 또 틀리면 result(false) → 정답 표시 → retryNow(바로 다시) + adapt(3문제 뒤 다시)입니다. try2Ok 는 보기 3개 이상 고르기만 됩니다(spell·drag·match 는 안 됨). — `index.html:20652 show · 21106 check · 21143 try2Ok · 21155 try2 · 21176 result · 21327 retryNow · 21357 adapt`
- 이어 하기 저장(saveCur)은 문제의 정해진 칸(t, w, opts, so, ans, x, tg, pre, mid …)만 저장합니다. 새 문제 정보는 x 안에 넣어야 다시 열 때 살아납니다. resume 은 opts 를 so·blend 면 글자 그대로, 아니면 단어로 되돌립니다. — `index.html:20584 saveCur · 20592 getCur · 20596 resume`
- Daily 30 화면 누르기는 한 곳(_stClick)에서 받습니다. 소리 조각은 if(t.closest('.sbT')) SoundBuild.tap 입니다. 새 돌·바구니도 여기에 한 줄씩 더합니다. — `index.html:22211 _stClick · 22252 .sbT`
- World 지도(path)는 연잎 돌 · World 상자(W.emo + W.nm) · 판 이름(x.title)입니다. 판 이름의 한글 소리가 그대로 화면에 나옵니다(사진 cur/P5/path_vowel2_w4_820.png: 「oo (우)」「ou · ow (아우)」「ow (아우)」). — `index.html:20253 path · 20302~20340`
- Stage 끝(finish)에서 유치부는 별 3개를 보여 주고 보라 별은 없습니다. 스티커북은 아직 없습니다(「스티커」는 단어 그림 카드 모양 이름뿐). — `index.html:21492 finish · 21569`
- 발음은 미리 만든 mp3(audio/*.mp3 3,620개 · Kokoro)를 WebAudio 로 틀고(Voice.getBuf/playClip), 없으면 기기 읽기(speechSynthesis)로 합니다. 낱소리·글자 이름 파일은 없습니다(글자 하나짜리는 a·i 뿐). 녹음 도구(MediaRecorder·getUserMedia)는 저장소에 없습니다. — `index.html:15701 Voice (loadClips · getBuf · playClip)`
- 서비스 워커는 발음 파일을 고정 이름 캐시(hyeng-audio-v1)에 두고 audio/list.json 으로 미리 받습니다. isAudio 정규식은 /audio/<이름>.mp3 만 봐서 audio/ph/ 아래 파일은 이 캐시에 안 들어갑니다. — `sw.js:7~19 (AUDIO · isAudio · fillAudio) · 42 OPTIONAL`
- 관리 ⚙️ 설정은 아래 탭 SUBS=[key 서버 열쇠, dev 이 기기, fix 고치기, move 옮기기]이고, setPane 이 고른 탭을 그립니다. 휴대폰 ☰ 더보기는 morePane(R 줄)입니다. 🎙 녹음은 여기에 탭 하나와 줄 하나를 더하면 됩니다(P1 리뉴얼과 자리 맞추기). — `index.html:29081 SUBS · 29911 setPane · 30102 morePane`
- 시험 풀이 도우미 SOLVE 는 q.so 면 .stOpt[data-k] 를 누르고, spell·blend·find·match·drag 따로입니다. 새 문제 종류는 여기서 못 풉니다. 유치부 갈래를 쓰는 FAST 시험이 26개(phonics2 · fix698 · voca380 · v243test · v246test · quiztest · study3 · done444 · datacheck · homotest …)입니다. — `tools/tests/harness.py:67~83 SOLVE · tools/tests/run_all.py FAST`
- fix698 시험이 소리 조각 한글 소리(「g=그 l=르 ue=우」 등 14단어)를 그대로 확인합니다. 5-1 에서 한글을 빼면 이 시험을 같이 바꿔야 합니다. — `tools/tests/fix698.py:72~85`
- 따라 쓰기 글꼴 HY Trace(학교 손글씨 · OFL)가 이미 있습니다(시험지 ✏️ 따라쓰기용). trace 문제·P1 침대 따라 그리기에 다시 씁니다. — `assets/fonts/hy-trace.ttf · index.html:3527 @font-face`
- 패드 세로·휴대폰 CSS 는 body.tabL(가로 패드)만 따로 있습니다. 유치부 문제 화면 전용 class 는 없습니다. 소리 조각 .sbT 62px · .sbS 56px 입니다. — `index.html:2516~2536 · 3481~3499 (.sbB .sbS .sbT .sbSay) · 2964~2971 (#stQ .bdT)`

</details>


| 번호 | 할 일 | 시간 · 토큰 |
|---|---|---|
| P5-1 | 5-1 자료 고치기 (판·단어·이름·카드·소리 조각 한글) | 3.5h · 420K |
| P5-2 | 5-2 돌 모양 엔진 + 5-4 틀림 규칙 + 단자음·단모음 새 문제 + @-1 새 소리 카드 + 패드 세로 판 키우기 | 10h · 1300K |
| P5-3 | 5-3 🔠 알파벳 새 책(alpha · 3 World) + 사이트 워드 ❤️ | 7h · 900K |
| P5-4 | 5-3 이중자음 team · 이중모음 sort2 · 장모음 magic + 🚩 World 셋 섞기 | 5h · 650K |
| P5-5 | 5-5 v6 「소리로 이해하기」 활동 P1~P6 + 🚩 스티커북 | 8h · 1000K |
| P5-6 | 5-6 🎙 낱소리 녹음 (관리 화면) + 소리 연결 | 6h · 750K |
| P5-7 | 마무리: 진짜 터치로 Stage 끝까지 · 화면 투어 · 전후 숫자 | 3h · 400K |

### P5-1 5-1 자료 고치기 (판·단어·이름·카드·소리 조각 한글)

아래 목록 그대로 고칩니다(전체 표: plan/P5/fix51_list.tsv · 판 이름 전부: plan/P5/stage_titles.txt).
① u_e 「유」/「우」 나누기: 장모음 World 4(k=7). 4-1(n=71) 「u_e 🎲」 = cute cube use huge mule, 4-2(n=72) 「u_e 🎵」 = rule June tune dune tube. tube 와 mule 만 자리를 바꾸므로 판 수·저장 번호는 그대로입니다.
② ew: 이중모음 World 11(k=12). 11-2(n=122) 「ew 🍲」 = chew grew drew flew blew stew(「우」). new·few(「유」)는 정할 것 Q4 기본대로 새 판 11-3 「ew 🆕」(n=123)로 둡니다. 그러면 🚩 가 124 로 밀리므로 phMig 에 phv 3 을 더합니다: m.lv['vowel2-123']→'vowel2-124', m.last.vowel2 123→124, 보석 받은 표시 키(st-·stt-·wc- + vowel2-123)도 옮기고, 이어 하기(hyeng_study_cur_v1)가 vowel2·123 이면 지웁니다.
③ ie: 이중모음 World 9(k=10) 9-2(n=102)에서 die 를 뺍니다 → pie tie lie fries flies.
④ 판·World 이름의 한글 소리 13곳을 뺍니다: c (크)→c · qu (쿠)→qu · x (끝소리 ks)→-x 📦 · th (드 소리)→th 👩 · World 「oa · ow (오우)」→oa · ow ⛵ · -ow (오우)→-ow ❄️ · oo (우-)→oo 🌙 · oo (우)→oo 📕 · World 「ou · ow (아우)」→ou · ow 🐮 · ow (아우)→ow 🐮 · World 「모음 y (아이 · 이)」→모음 y · y (아이)→y 🕊️ · y (이)→y 👶. 이모지는 윈도우 10 에서 나오는 옛 이모지만 씁니다.
⑤ 소리 조각 한글을 화면에서 뺍니다: SoundBuild.tap 이 .sbSay 에 /브/·「소리 없음」을 넣지 않고 글자만 보여 주고, 끝 e 는 🤫 를 보여 줍니다. labs()·KO 표는 지우지 말고 안에서만 씁니다(5-6 에서 녹음 파일 번호로 바꿈). G1-2 도 같은 코드라 같이 빠집니다(Q7).
⑥ 유치부 새 단어 카드(Study.isKid(set)): .stPron 한글 소리 · 발음 기호 <i> · .stEx 영어 예문과 3.1초 예문 자동 읽기 · 🎤 따라 말하기(Q6)를 그리지 않습니다. G1-2 위 카드는 그대로입니다.
⑦ 그림: PH_SENSE 에 cook:{emoji:null}(👨‍🍳 붙은 이모지가 윈도우에서 쪼개짐) · nurse:{emoji:null}(Q8)를 더합니다. 그림 없는 단어는 canPic 으로 이미 그림 문제에서 빠집니다(잰 것 0건). 시험에서 「붙은 이모지인데 EmojiFix.MAP 에 없는 것」도 그림 문제 금지로 확인합니다.
⑧ 지시서의 「판 111」은 지금 셈과 안 맞습니다. 시험은 PH_WORLDS 에서 세어 전부를 돌리고, 바뀐 뒤 숫자(판 150 · 짝 681 예상: die −1, new·few 는 판만 옮김)를 결과에 적습니다.

- **고칠 파일**: index.html · tools/tests/ph753_all.py (새) · tools/tests/ph753_card.py (새) · tools/tests/fix698.py · tools/tests/phonics2.py · tools/tests/v243test.py · tools/tests/v246test.py · tools/tests/quiztest.py · (+1)
- **함수**: PH_WORLDS (index.html:9436 abc k1 · 9440 k5 · 9442 k7 · 9457 long k7 · 9466 digr k3 · 9474~9476 vowel2 k3~5 · 9480 k10 · 9481 k11 · 9482 k12) · phMig (18429) → phv 3 · PH_SENSE (18484) · StudyUI.show 새 단어 카드 (20768~20790) · SoundBuild.tap (20132) · SoundBuild.done (20139)
- **새 시험**: ph753_all.py — 유치부 갈래 전부 · 판 전부(🚩 포함) × ★1·★2·★3 × 3번 만들기: 오류 0 · 빈 판 0 · (판, 단어) 짝마다 ★1 에 한 번 이상 나옴 · 그림 문제(pic hpic rpic opic drag-pic svs/sfs 그림)는 그림 있음 + 붙은 이모지 금지 · 보기 겹침(답 둘) 0 · 판/World 이름에 한글 소리 0 · 문제마다 StudyUI. … · ph753_card.py — 유치부 7갈래 새 단어 카드에 .stPron · 발음 기호 · .stEx · .stMic 없음 / G1-2 카드는 그대로 있음 · 소리 조각(HY_SB=1)을 다 눌러도 .sbSay 에 한글 0 · u_e·ew·ie 판 단어 목록 · cook 이 그림 문제에 안 나옴 · phv 3 옮기기(옛 저장 vowel2-123 ★2 → 124 · 이어 하기 비움)
- **넓힐 시험**: fix698.py — ① 조각 소리 표(14단어 한글)를 「화면에 한글 없음 + labs 는 안에서 그대로」로 바꿈 · phonics2.py — 판 이름이 바뀌어도 hl 별 소리 묶음 그대로인지 + ie 판 die 없음 · v243test.py · v246test.py — World 11 판 수(2→3) · 판 이름 출력 바뀜 · quiztest.py — 유치원 판 크기 · 🚩 모아서 복습(vowel2 124) · run_all.py FAST 에 ph753_all · ph753_card
- **예상**: 3.5시간 · 420K 토큰 · **나누기**: A(index.html 고치기 · 한 명) → B(시험 2개 새로 + 예전 시험 5개 고치기 · A 와 같이 시작하고 A 가 끝나면 돌림). 둘 다 sonnet 급이면 충분합니다.
- **조심할 것**: ew 판을 늘리면 🚩 저장 번호가 밀립니다. 옮기기를 빠뜨리면 🚩 별·보석 표시가 새 판 11-3 에 붙습니다(보석 두 번). 이모지 판 이름이 학원 PC(윈도우 10)에서 네모로 나오면 안 됩니다. P0-2 가 PH_WORLDS 를 data 파일로 옮기면 줄 번호 대신 이름으로 찾아야 합니다.

### P5-2 5-2 돌 모양 엔진 + 5-4 틀림 규칙 + 단자음·단모음 새 문제 + @-1 새 소리 카드 + 패드 세로 판 키우기

① 새 파일 phonics.js 를 만들고, 유치부 책을 열 때 한 번 받습니다(Study.phLoad(): script 붙이기 · Promise · 실패하면 예전 문제만). sw.js OPTIONAL 에 넣고 python3 tools/swhash.py 를 돌립니다. P0-2 에 나눈 파일 받기 도우미가 생기면 그것을 씁니다.
② PhStone.of(en, {ipa, ow}) 는 SoundBuild.split 조각에 종류를 붙입니다. 자음 c · 모음 v · 붙은 돌 쌍 bl(bl cl fl gl pl sl br cr dr fr gr pr tr sk sm sn sp st sw sc tw · 끝 nd nt mp lt lf lk ft pt ld lp) · 두 글자 한 소리 dg(sh ch th wh ph ck ng nk tch qu ll ss ff zz …) · 끝 e me + 앞 모음 vk 👑 · 모음 팀 vt(ee ea ai ay oa oo ue ie igh ew au aw ey) · 모음+r vr 🧲(ar or er ir ur) · 입 모양 둘 vd 👄👄(oi oy ou · ow 는 판 hl=ou 이거나 발음 기호 aʊ 일 때) · 소리 없는 글자 mute(mb kn wr gh)입니다. 시제품(plan/P5/stone_proto.js)을 그대로 옮기되 thumb 의 mb 는 mute 로 고칩니다.
③ PhStone.html(stones, {mode:'slot'|'tile'|'show', blank}) 와 CSS 를 만듭니다. 자음은 파랑 글자 회색 돌, 모음은 빨강 글자, dg·vt 는 1.6배 넓은 돌, bl 은 두 돌을 🔗 로 붙이고 처음 한 번 「🔗 빨리 붙여요」, me 는 흐림 + 🤫, vk 는 👑, vr 는 🧲, vd 는 👄👄 입니다. :has()·color-mix() 는 쓰지 않습니다.
④ 붙일 곳: SoundBuild.html·tap(새 단어 카드 빈칸·쟁반) · 소리 합치기 blend 의 #bdRow · 유치부 문제에서 맞힌 뒤 단어 보이기(StudyUI.wd 대신 PhStone show).
⑤ 문제 모양을 하나로 통일합니다: PhQ 는 {t:'ph', so, opts, ans, x:{k, …}} 를 만듭니다. 고르는 종류는 so·opts·ans 를 써서 SOLVE·try2·이어 하기를 그대로 탑니다. 만드는 종류(bridge·sort3·fam)는 PhQ.check·PhQ.tap·PhQ.testSolve 를 씁니다. StudyUI 에는 show 한 갈래 · check 한 갈래 · try2Ok 허용 · retryResult 정답 표시 · _stClick 의 .phT·.phSlot·.phBk 한 줄씩만 더합니다.
⑥ 새 문제 6종: endh(끝소리 듣고 글자 고르기 · so) · stone1(돌 하나 바꾸기 _at 에 b/c/h · so) · bridge(소리 다리: 듣고 돌을 판자 3칸에 · 만들기) · sort3(바구니 셋 첫소리로 그림 나누기 · 만들기) · mid5(c_t 에 모음 돌 5개 · so · 그림은 맞힌 뒤) · fam(단어 가족 집 -at 에 사는 그림 고르기 · 여러 개).
⑦ 넣는 곳: stepType 의 유치부 주머니(★1)에 갈래별 종류를 더합니다. kidStar(★2·★3 …

- **고칠 파일**: phonics.js (새) · index.html · sw.js · tools/swhash.py (돌리기만) · tools/tests/harness.py · tools/tests/ph753_stone.py (새) · tools/tests/ph753_touch.py (새) · tools/tests/ph753_pad.py (새) · (+2)
- **함수**: PhStone.of · PhStone.html (새) · PhQ.make · PhQ.html · PhQ.check · PhQ.tap · PhQ.testSolve (새 · endh stone1 bridge sort3 mid5 fam) · Study.phLoad (새) · Study.phConf (새 · m.phx) · SoundBuild.html (20129) · SoundBuild.tap (20132) · stepType (18981) · kidStar (19094) · build (19103) · StudyUI.show (20652) · blend 그리기 (20900) · check (21106) · try2Ok (21143) · try2 (21155) · retryResult (21334) · begin (20568 근처) · _stClick (22211) · harness.SOLVE (tools/tests/harness.py:67~83)
- **새 시험**: ph753_stone.py — 파닉스 단어 전부 PhStone.of: 돌 글자를 이으면 단어 · 종류 수 표 출력 · 30단어 기대값(cat c-v-c · frog [f+r]bl · ship dg · cake vk/me · rain vt · car vr · cow vd · snow vt · thumb mb=mute · apple pp dg+le) · 한글 0 · ph753_touch.py — 진짜 터치(has_touch · locator.tap) 820×1180 으로 단모음 2-1 「-at」 ★1 을 처음부터 끝까지: 돌 카드 → 문제마다 정답 돌·보기 누르기 · 한 문제는 처음에 틀림(💡 줄 · 정답 안 보임) · 만들기 문제는 틀린 돌만 쟁반으로 돌아감 · 끝 화면 별 · Study.lv 오름 · 중간에 새로 고침 → 이어 하기 · ph753_pad.py — 820×1180 · 768×1024 · 390×844 · 1180×820 에서 새 단어 카드·blend·mid5·bridge 의 빈 곳 %·돌 크기·옆 넘침 0 (패드 세로 6% 아래 · 돌 96px 이상)
- **넓힐 시험**: ph753_all.py — abc 에 endh·stone1·bridge·sort3, short 에 mid5·fam 이 판마다 나오는지 · 새 소리 카드가 World 첫 판에만 · sort3 카드 한 장이 바구니 하나에만 맞는지(답 둘 0) · fam 정답 그림 모두 진짜 -at 단어 · harness.py SOLVE — ph 종류 · phonics2.py · voca380.py · audit_a_vhear_son.py — blend 가 돌로 바뀌어도 소리 판 규칙 그대로 · fix698.py — 소리 조각이 돌(.phSt)로 그려짐 · v246test.py · study3.py · done444.py · quiztest.py — 새 종류가 섞인 유치부 판을 SOLVE 로 끝까지 · run_all.py FAST 에 ph753_stone · ph753_touch · ph753_pad
- **예상**: 10시간 · 1300K 토큰 · **나누기**: A(phonics.js 뼈대 + PhStone + CSS + SoundBuild/blend 붙이기 + 불러오기 + sw/swhash · 3시간) → B(PhQ 6종 + StudyUI/Study 고리 + 틀림 규칙·헷갈린 짝 + 새 소리 카드 · A 의 API 가 정해지면 시작 · 5시간) ∥ C(시험 3개 새로 + SOLVE + 예전 시험 고치기 · B 와 같이 · 3시간 · index.html 은 안 고침)
- **조심할 것**: 이름 겹침: StudyUI 에 이미 sent·flash·gap 이 있습니다(수업 게임에도 flash·gap). 그래서 새 종류는 t='ph' 하나로 하고 이름은 x.k 에만 둡니다. 새 종류가 유치부 판에 무작위로 섞이면 SOLVE 를 모르는 예전 시험(26개)이 멈출 수 있어 SOLVE 를 먼저 고칩니다. phonics.js 를 못 받는 기기(느린 와이파이·옛 캐시)에서는 예전 문제로 돌아가야 합니다. 패드 CSS 가 가로 패드(body.tabL)·G1-2 화면을 건드리면 안 됩니다. 터치 시험은 애니메이션 기다림 때문에 흔들릴 수 있습니다.

### P5-3 5-3 🔠 알파벳 새 책(alpha · 3 World) + 사이트 워드 ❤️

① 새 갈래 alpha: WORD_SETS.alpha {label:'알파벳', icon:'🔠', phonics:true, course:'alpha'} · BOOKS.k.sets 에 그림 단어 다음 · SUB.alpha {nm:'알파벳', emo:'🔠', sub:'글자 이름 · 모양 · 순서'} · PH_WORLDS.alpha 3 World(A–I · J–R · S–Z) × 글자 3개씩 3판 + 🚩 = 12판(Q10). 판 단어는 그 글자로 시작하는 그림 있는 쉬운 단어 2개씩(WORD_BANK level≤1 · 이모지 있음 · 파닉스 단어 먼저)으로 자동 후보를 뽑은 뒤 손으로 고릅니다. 갈래 이름 목록 7곳(9926 · 16279 · 18424 · 20104 · 23170 · 23706 · 26102)에 alpha 를 더하고, 서버 Code.gs LV_R_ 는 P7 에 「alpha:0」 한 줄로 넘깁니다.
② 새 문제 5종: lname(글자 이름 듣고 고르기 · 녹음 전에는 기기 읽기 글자 이름 · so) · lhear(낱소리 듣고 글자 · 녹음 없으면 그 글자로 시작하는 그림 단어 소리로 대신 · so) · lpair(큰 글자 B → 작은 글자 b d p · so) · lgap(글자 기차 a b _ d · so) · trace(따라 쓰기: 캔버스 + HY Trace 흐린 글자 · 시작 점 초록 · 손가락 길이 글자를 65% 넘게 덮고 시작이 시작 자리 근처면 맞음 · b d p q 는 시작 자리를 따로 봄 「d 는 동그라미가 먼저」). 글자만 묻는 종류는 단어 기록(Rank.record·틀린 단어)에 안 남기고(x.nr) 글자 기록 m.phl 에 따로 둡니다.
③ 사이트 워드 ❤️: HEART 표(124단어: 규칙대로 안 읽히는 글자 자리 · 예: said=ai · was=a · of=f · the=e · to=o · come=o_e · 규칙대로 읽히면 없음)를 만듭니다. 새 문제 3종: flash(번쩍 1.5초 보고 같은 단어 고르기 · 비슷한 모양 보기 the/then/they) · heart(단어 돌에서 ❤️ 자리 누르기 · so · 보기 = 돌 번호) · sent(짧은 문장 읽고 그림 고르기 · 예문 + 그림 있는 단어만 · 문장 안 사이트 워드 강조). 사이트 워드 카드는 돌 + ❤️ 자리 표시입니다.
④ ★1 주머니·kidStar 돌림표에 alpha·sight 종류를 넣습니다.

- **고칠 파일**: index.html · phonics.js · tools/tests/ph753_alpha.py (새) · tools/tests/ph753_sight.py (새) · tools/tests/ph753_all.py · tools/tests/datacheck.py · tools/tests/v246test.py · tools/tests/paper629.py · (+1)
- **함수**: WORD_SETS (9134 근처) · PH_WORLDS.alpha (새) · BOOKS/SUB (18758 · 18764) · SETS (18424) · RunBook DEF (9926) · 색 표 (16279) · SoundBuild.labs (20104) · PRI (23170) · EASY_SETS (23706) · win (26102) · PhQ lname lhear lpair lgap trace swflash heart swsent (새 · x.k 이름은 flash·heart·sent) · PhTrace (새 · 캔버스 · Pointer Events) · HEART 표 (새)
- **새 시험**: ph753_alpha.py — alpha 12판 만들기 · 글자 26개 모두 lname/lpair/lgap 에 나옴 · trace 를 터치 길로 그려 맞음(좋은 길)/틀림(d 를 막대부터) · 글자 문제는 틀린 단어 책·단어 기록에 안 남음 · 820/390 사진 · ph753_sight.py — 사이트 워드 124단어 HEART 정의 있음(없음도 명시) · heart 정답 자리 하나 · sent 문장 그림 있음 · flash 보기 셋이 서로 다름
- **넓힐 시험**: ph753_all.py — alpha·sight 갈래 · 새 종류 생성 수 · 그림/답 둘/한글 검사 · datacheck.py — alpha 판 단어 · 그림 · v246test.py — 유치부 갈래 수 7→8 · 길 화면 · paper629.py — 시험지 갈래 목록에 alpha 가 생겨도 깨지지 않는지 · run_all.py FAST
- **예상**: 7시간 · 900K 토큰 · **나누기**: A(alpha 자료·갈래 목록 7곳·단어 고르기 + 사이트 HEART 표 · 3시간) ∥ B(PhQ 8종 + trace 캔버스 · 4시간 · phonics.js 만) → C(시험 2개 + 고치기 · 2시간)
- **조심할 것**: 갈래 이름 목록이 7곳 + 서버에 흩어져 있어 하나라도 빠지면 시트 기록 등급이 -1 이 되거나(서버) 달리기 책 목록이 깨집니다. 글자 문제가 틀린 단어 책에 들어가면 「틀린 단어」 판에 b 같은 글자가 나옵니다. trace 의 Pointer Events 는 사파리 15 에서 되지만 touch-action:none 을 줘야 화면이 안 밀립니다. 글자 이름 기기 읽기가 기기마다 다를 수 있습니다(5-6 녹음 뒤 바꿈).

### P5-4 5-3 이중자음 team · 이중모음 sort2 · 장모음 magic + 🚩 World 셋 섞기

① team: 듣고 두 글자 한 소리 돌 고르기(sh/ch/th/wh/ph/ck/ng/nk)이고, 맞히면 s+h 두 돌이 합쳐지는 움직임이 나옵니다(so). 블렌드 판(bl·br·s-)은 「🔗 빨리 붙여요」 붙은 돌 고르기입니다.
② sort2: 소리 둘 바구니입니다. 이름표는 그림 단어(oo 🌙 / oo 📕 · ow ❄️ / ow 🐮 · y 🕊️ / y 👶 · ew 🍲 / ew 🆕 · u_e 🎲 / u_e 🎵 · th 👍 / th 👩)이고, 그림 카드 4~6장을 누르면 소리가 나고 바구니로 옮깁니다(만들기). 같은 그림·두 바구니에 다 맞는 카드는 뺍니다.
③ magic: 마법 e. cap 🧢 + ✨e → cape 처럼 짝 표(MAGIC: cap/cape · tap/tape · can/cane · kit/kite · pin/pine · hop/hope · not/note · cub/cube · tub/tube · mad/made · rid/ride …) 중 두 단어 모두 WORD_BANK 에 있는 것만 씁니다. 「🔊 cape — e 를 붙일까요?」에 그림 둘 또는 ✨ 돌 넣기/빼기로 답합니다(so).
④ 🚩 World 셋 섞기: 유치부 🚩(fin)을 PhQ.flag(set, les) 로 만듭니다. 그 World 의 종류 중 서로 다른 세 가족(듣고 그림 · 소리→글자 · 만들기)에서 하나씩 골라 4문제씩 12문제를 냅니다. 별 0 이어도 buildOld 대신 이것을 씁니다. 끝나면 5-5 스티커로 이어집니다.
⑤ ★1 주머니·kidStar 돌림표에 digr/vowel2/long 종류를 넣습니다.

- **고칠 파일**: phonics.js · index.html · tools/tests/ph753_flag.py (새) · tools/tests/ph753_all.py · tools/tests/quiztest.py · tools/tests/run_all.py
- **함수**: PhQ team sort2 magic flag (새) · MAGIC 짝 표 (새) · build (19103) 🚩 갈래 · kidStar (19094)
- **새 시험**: ph753_flag.py — 유치부 🚩 41+ 판 모두 12문제 · 서로 다른 종류 가족 3 · 그 World 단어만 · 끝내면 별 · 다시 하면 ★2/★3(kidStar)
- **넓힐 시험**: ph753_all.py — magic 짝 두 단어 다 진짜 · sort2 카드마다 바구니 하나 · team 보기에 같은 소리(ck/k) 없음 · quiztest.py — 🚩 모아서 복습 점검을 새 🚩 로 · run_all.py FAST 에 ph753_flag
- **예상**: 5시간 · 650K 토큰 · **나누기**: A(PhQ 3종 + MAGIC 표 · 3시간) ∥ B(🚩 만들기 + 시험 · 2시간)
- **조심할 것**: 🚩 가 바뀌면 「🚩 클리어」 판정(World 상자 clr)·보석 받은 표시가 예전과 같아야 합니다. 예전에 🚩 를 깬 아이의 별은 그대로 둡니다. sort2 의 끌기는 누르기 두 번으로도 되어야 합니다(진짜 터치 시험 · 옛 아이패드).

### P5-5 5-5 v6 「소리로 이해하기」 활동 P1~P6 + 🚩 스티커북

활동은 점수 없는 카드입니다({t:'intro', hd:'act', x:{k:'P1'…}}). 할 일 하나를 끝내면 「알겠어요」가 켜지고, 한 Stage 에 최대 하나입니다. 어디에 넣을지는 PH_ACT 표로 정합니다.
· P1 🛏️ b·d 침대: bed 글자가 침대 모양이고, b(막대 먼저)·d(동그라미 먼저)를 따라 그립니다(trace 엔진 다시 씀). 단자음 World 1(b·c·d) 1-1 과 b/d 헷갈린 짝 연습 때 넣습니다.
· P2 🐍 쭉~ / 🏀 톡!: 낱소리를 듣고 뱀 바구니(이어지는 소리 f l m n r s v z sh th) 또는 공 바구니(멈추는 소리 b d g k p t ch j)에 넣습니다. 녹음이 있어야 켜지고(PhSnd.has), 단자음 World 3 이후입니다.
· P3 🛝 소리 미끄럼틀: 글자 돌을 손가락으로 쓸면 지나가는 돌마다 그 소리가 나고, 빨리 쓸면 단어가 됩니다. 녹음이 있어야 켜지고, 단모음 World 2~6 입니다.
· P4 👄 입 모양 거울: f v p b l r th 입 그림(인라인 SVG · 우리가 그림)입니다. 단어를 듣고 맞는 입을 고르는데 둘 중 하나입니다. 카메라는 쓰지 않습니다(Q12). 단자음 f·v·p·b·l·r 판과 이중자음 th World 에 넣습니다.
· P5 🙌 손짓 소리: 소리마다 우리가 만든 손짓(이모지 손 + CSS 움직임 · 예: s 🐍 손 물결 · m 😋 배 문지르기)을 소리와 함께 보여 주고 「따라 해 봐요」 합니다. 따라 했는지 재지 않습니다. 새 소리 카드(@-1) 옆에 작게 넣습니다.
· P6 👫 모음 산책: 모음 돌 둘이 걸어가고, 앞 친구가 👑 이름 소리, 뒤 친구는 🤫 입니다. 「누가 말해요?」 두 돌 중 고르기입니다. 끝에 bread·said 는 ❤️(규칙과 달라요)이고, 이중모음 World 1~3 과 🚩 에 넣습니다.
· 스티커북: 🚩 를 깨면 그 World 스티커(World emo 를 스티커 카드 모양으로)가 Study 저장 m.stk['set-k']=날짜로 한 번 붙습니다. 길 위 칩 「📒 스티커 n/N」을 누르면 책이 열리고(받은 것 색 · 안 받은 것 회색 그림자), 끝 화면에 「🎉 World 2 스티커!」가 나옵니다. 무작위·보석 없음입니다.

- **고칠 파일**: phonics.js · index.html · tools/tests/ph753_act.py (새) · tools/tests/ph753_stk.py (새) · tools/tests/done444.py · tools/tests/run_all.py
- **함수**: PhAct.html · PhAct.tap · PhAct.done (새 · P1~P6) · PH_ACT 자리 표 (새) · PhStk.add · PhStk.book (새) · StudyUI.finish (21492) 스티커 줄 · StudyUI.path (20253) 칩
- **새 시험**: ph753_act.py — P1·P4·P5·P6 이 정한 판에서 820/390 으로 그려짐 · 할 일 끝 → 알겠어요 켜짐 · P2·P3 은 녹음 목록이 없으면 안 나오고, 가짜 audio/ph/list.json(route)이 있으면 나옴 · 점수·문제 수에 안 들어감 · ph753_stk.py — 🚩 깸 → 스티커 하나 · 다시 깨도 하나 · 보석 증가는 예전 Stage 보상과 같음 · 스티커북 열기·닫기 · 무작위 없음
- **넓힐 시험**: done444.py — 유치원 끝 화면에 스티커 줄 · run_all.py FAST 에 ph753_act · ph753_stk
- **예상**: 8시간 · 1000K 토큰 · **나누기**: A(P1·P4·P6 + 입 그림 SVG · 4시간) ∥ B(P5 손짓 + P2·P3 뼈대(녹음 문) + 스티커북 · 4시간) → C(시험 2개 · 1.5시간)
- **조심할 것**: 유명 파닉스 교재 손짓을 그대로 쓰지 않습니다(우리 손짓). 스티커북이 「매일 뜨는 창」이 되면 안 됩니다(🚩 끝 화면에서만). 활동 움직임은 옛 아이패드에서 가볍게 합니다(CSS transform · prefers-reduced-motion).

### P5-6 5-6 🎙 낱소리 녹음 (관리 화면) + 소리 연결

① 관리 ⚙️ 설정 아래 탭 SUBS 에 ['snd','🎙','소리 녹음'], 휴대폰 ☰ 더보기에 「🎙 파닉스 소리 녹음」 줄을 더합니다. P1 에서 ⚙️ 설정을 다시 짜면 그 자리에 맞춥니다. 화면은 phonics.js 의 PhRec.pane() 이고 관리 화면을 열 때 받습니다.
② 목록 67 = 소리 41(plan/P5/rec_list.tsv · x·qu·y(이) 는 조합이라 뺌) + 글자 이름 26(name_a~name_z)입니다. 칩마다 글자 + 보기 그림 단어 · ⏺ 녹음(1.2초 자동 멈춤 · 3·2·1) · ▶ 바로 듣기 · ✓ 표시이고, 한글 소리는 적지 않습니다. 위에 「녹음 23 / 67」 · 「📦 모두 내려받기」 · 올리는 방법 두 줄이 있습니다.
③ 녹음: getUserMedia(echoCancellation 끔) + MediaRecorder → decodeAudioData → 앞뒤 조용한 곳 자르기 → 크기 맞추기(-1dB) → 22.05kHz 모노 16bit WAV(Q2) → IndexedDB 'hyeng_phrec' 에 임시 저장(선생님 기기 안에서만)입니다. 📦 는 zip(압축 없음 STORE · CRC32 · 60줄 정도)에 audio/ph/<id>.wav + audio/ph/list.json 을 담아 내려받기만 합니다. 서버에 쓰지 않습니다. ⑤가 Firebase 로 정해지면 /hy/phsnd 와 P7 규칙으로 바꿉니다.
④ 아이 기기: PhSnd 가 audio/ph/list.json 을 받습니다(없음 404 = 녹음 전). play(id) 는 SFX.ctx WebAudio 로 틉니다. 돌을 누를 때·새 소리 카드·lhear·P2·P3 가 씁니다. 발음 기호 → 녹음 번호 표는 SoundBuild.labs 를 바꿔 씁니다. 글자 이름 문제(lname)도 녹음이 있으면 녹음을 씁니다.
⑤ sw.js: isAudio 가 /audio/ph/*.wav 도 보게 하고, fillAudio 가 ph 목록도 미리 받게 합니다. VERSION·swhash 는 P8 에서 한꺼번에 합니다.

- **고칠 파일**: phonics.js · index.html · sw.js · tools/tests/ph753_rec.py (새) · tools/tests/ph753_snd.py (새) · tools/tests/adm735.py · tools/tests/adm728.py · tools/tests/run_all.py
- **함수**: PhRec.pane · PhRec.rec · PhRec.wav · PhRec.zip (새) · PhSnd.load · PhSnd.has · PhSnd.play (새) · Admin SUBS (29081) · setPane (29911) · morePane (30102) · sw.js isAudio · fillAudio (7~19)
- **새 시험**: ph753_rec.py — 크롬 가짜 마이크(--use-fake-ui-for-media-stream --use-fake-device-for-media-stream) · 죽은 프록시 · 관리 화면 🎙 → 2개 녹음 → ▶ → 새로 고침해도 남음(IndexedDB) → 📦 내려받기(expect_download) → zip 안 RIFF/WAVE 머리 · 길이 0.2~1.5초 · list.json … · ph753_snd.py — route 로 가짜 audio/ph/list.json + wav 를 주면 PhSnd.has 참 · 돌 누를 때 PhSnd.play 불림(엿보기) · P2·P3 켜짐 · 목록 404 면 조용히 예전처럼 · 서비스 워커 isAudio 정규식 확인
- **넓힐 시험**: adm735.py · adm728.py — ⚙️ 설정 탭 수·☰ 더보기 줄 수(🎙 하나 더) · run_all.py FAST 에 ph753_rec · ph753_snd (가짜 마이크 깃발은 이 시험만)
- **예상**: 6시간 · 750K 토큰 · **나누기**: A(PhRec 녹음·WAV·zip·IndexedDB · 3시간) ∥ B(PhSnd + 붙이기 + sw.js · 2시간) → C(시험 2개 + 관리 시험 고치기 · 1.5시간)
- **조심할 것**: 마이크 허락은 선생님 기기에서만 묻습니다(아이 화면에 녹음·음성 인식 없음). WAV 는 커서(67개 ≈ 2~3MB) 처음 받는 시간이 늡니다. OPTIONAL·나중 받기로 하고 P0-1 미러·지문(swhash)과 맞춥니다. 사파리 15 는 녹음 화면을 안 쓰지만 WAV 재생은 해야 합니다(decodeAudioData). P1 이 ⚙️ 설정을 다시 짜는 중이라 자리가 겹칠 수 있습니다.

### P5-7 마무리: 진짜 터치로 Stage 끝까지 · 화면 투어 · 전후 숫자

① ph753_touch.py 를 넓힙니다. 진짜 터치로 alpha 1-1 · abc 1-1 · short 2-1 · vowel2 4-1 ★1 과 short 🚩 를 끝까지 하고(820×1180 · 390×844 · 768×1024), 이어 하기 · 틀림 규칙 · 스티커가 나오는지 봅니다.
② ph753_all 최종 숫자를 냅니다(판·짝·종류별 생성 수·검사 0건)와 걸린 시간.
③ tour738 에 유치부 파닉스 화면(길·카드·새 종류 4·활동 2·스티커북)을 넣고, 바뀐 화면 전후 사진을 보고서용으로 남깁니다.
④ 유치부 갈래를 쓰는 FAST 26개 + ph753_* 전부를 HY_WORKERS=2 로 돌리고, 같이 돌 때만 실패하면 혼자 다시 돌려 흔들림으로 따로 적습니다.

- **고칠 파일**: tools/tests/ph753_touch.py · tools/tests/ph753_all.py · tools/tests/tour738.py · tools/tests/run_all.py
- **함수**: (시험만)
- **새 시험**: 
- **넓힐 시험**: ph753_touch.py — 갈래 4 + 🚩 · 세 화면 크기 · tour738.py — 유치부 파닉스 화면
- **예상**: 3시간 · 400K 토큰 · **나누기**: 한 명(시험·사진만 · index.html 은 고치지 않음 · 고칠 것이 나오면 그 단계 담당에게 되돌림)
- **조심할 것**: 터치 시험이 CPU 4개 기기에서 느리면 기다림이 흔들립니다. 무거운 브라우저 측정은 한 번에 하나만 합니다.

<details><summary>잰 것 (8)</summary>

- **파닉스 판·단어 수 (「판 111 · 단어 682」 맞나)** — 5갈래(abc·short·long·digr·vowel2): World 41 · 판 149 = 보통 108 + 🚩 41(그중 섞어서 4) · (판, 단어) 짝 682 = 지시서와 같음 · 서로 다른 단어 577 · WORD_BANK 에 없어 빠지는 단어 0. 사이트 워드: World 6 · 판 26(보통 20) · 단어 124. 그림 단어(kinder) 15판 · 296단어. 「판 111」은 어떤 셈(108 · 112 · 149 · 사이트 포함 128/175)으로도 안 나옴.
- **지금 문제 만들기 기준선 (판 전부 × 별 3단계)** — 12.0초 · 만들기 오류 0 · 빈 판 0 · 그림 없는 그림 문제 0 · 보기 겹침 0 · 판 이름 한글 소리 10곳(World 이름 3곳 더하면 13) · 소리 조각에 한글 소리가 붙는 단어 508개. 종류 수(4번 합): abc intro 708 · blend 605 · sfs 601 · first 593 · bal 498 · hpic 492 · listen 334 · spell(kmk) 272 · pic 159 · rpic 98 / short blend(aud=vhear) 1235 · blend 1093 · svs 673 · hpic 435 · listen 392 … / vowel2 blend 3688 · hpic 937 · spell 806 · listen 576 / sight sent 1689 · listen 1343 · bal 1244 · find 843. 유치부 ★1 에 영어 고르기 listen 이 꽤 나와 「글자는 맞힌 뒤」와 어긋남.
- **파닉스 단어 그림(이모지)** — 656단어 중 그림 없음 384(58.5%) · 붙은 이모지(ZWJ) 2: cook 👨‍🍳 · nurse 👩‍⚕️ (EmojiFix.MAP 에 없음) · 같은 그림 18묶음(cup/drink 🥤 · dad/man/father 👨 · fin/shark 🦈 · lamp/light 💡 …) · 그림 파일(wimg) 3(rock chess seal).
- **돌 종류 시제품** — 자음 1046 · 모음 475 · 붙은 돌 360(180쌍) · 두 글자 한 소리 198 · 모음 팀 146 · 끝 e 105(+👑 105) · 모음+r 44 · 입 모양 둘 32 · -le 3. 예: frog [f+r] o g · ship sh i p · cake c a👑 k e🤫 · rain r ai n · car c ar🧲 · cow c ow👄👄. 고칠 것: thumb 의 mb 를 블렌드로 봄(→ 소리 없는 글자) · ow 두 소리는 판(hl)·발음 기호로 가름.
- **패드 세로·휴대폰 빈 곳 (문제 끝 ~ 아래 단추)** — 820×1180: 새 단어 카드 205px(화면의 17%) · 소리 합치기 144px(12%) · 첫 글자 169px(14%) · 만들기 91px(8%) · 문제 폭 654/820 · 소리 조각 돌 91px. 390×844: 175px(21%) · 132px(16%) · 225px(27%) · 121px(14%) · 돌 62px. 사이트 워드 said 카드는 패드 아래쪽 약 40%가 빔(cur/P5/card_said_820.png).
- **발음 파일** — 단어 발음 3,620개 · 파닉스 단어 중 파일 없는 것 5(mill dock plug snip born) · 글자 하나짜리는 a · i 뿐(b~z 글자 이름·낱소리 없음) · 형식 mp3 64kbps 24kHz 모노(cat 2.4KB).
- **시험 시간 · 영향받는 시험** — phonics2 5.2초 · fix698 26.4초 · 유치부 갈래를 쓰는 FAST 시험 26개(battleq bd713 boss392 chat748 cls656 datacheck done444 fix698 fr439 homotest kbt715 paper629 phonics2 purpletest quiztest rd712 runfix shortrun slimetest study3 ui683 v243test v246test v256test voca380 weektest) · 시험 뒤 git status 깨끗함.
- **지금 화면 사진** — cur/P5/ 에 39장 — 길(단모음·이중모음 World 4·단자음 World 1) · 새 단어 카드(cat·cake·cake 완성·said·ship·rain·bed·fan · 예전 카드) · blend(ship·cape·moon) · vhear · first · make · hpic · 관리 ⚙️ 설정 1366 · ☰ 더보기 390 (820·390 둘 다).

</details>


<details><summary>규칙과 부딪힐 수 있는 것 (11)</summary>

- 진짜 서버: 녹음은 선생님 기기 IndexedDB + 내려받기만 하고 Firebase·시트에 쓰지 않습니다. ⑤가 Firebase 로 정해지면 P7 규칙(/hy/phsnd)과 가짜 서버 흉내가 먼저 있어야 합니다. 시험은 죽은 프록시 + service_workers=block, 녹음 시험만 크롬 가짜 마이크 깃발을 씁니다.
- 음성 인식 금지: 아이 화면에는 녹음·말하기 판정을 넣지 않습니다(녹음은 관리 화면 선생님만). 지금 유치부 카드의 🎤 따라 말하기(v650)는 Q6 로 묻습니다.
- 사행성·보석 금지: 스티커북은 World 를 깨면 정해진 스티커 하나이고 무작위·보석이 없습니다. 활동(P1~P6)은 점수·보석이 없습니다.
- 매일 뜨는 공지 창 금지: 새 소리 카드·스티커는 Stage 안·🚩 끝 화면에서만 보이고 첫 화면 창은 없습니다.
- 「생일」 글자: P5 화면에는 쓸 일이 없지만 별명·스티커 글에도 넣지 않습니다.
- 사파리 15: 돌·바구니 CSS 에 :has()·color-mix() 를 쓰지 않습니다. PhStone 정규식에 뒤보기 (?<=) 를 쓰지 않고, Array.at·structuredClone 도 쓰지 않습니다. trace 는 Pointer Events + touch-action:none, 녹음 WAV 는 decodeAudioData 로 재생됩니다. 녹음 화면(MediaRecorder)은 선생님 PC/크롬 기준입니다.
- 아이 실명: 시안·시험 별명은 토토·별사탕 등만 씁니다(p5_open 은 「토토」).
- git: 계획·시안 담당은 커밋·push·stash 하지 않습니다. 녹음 파일 커밋은 사용자가 합니다.
- 예전 시험 26개가 유치부 판을 SOLVE 로 끝까지 풉니다. 새 종류가 섞이기 전에 harness.SOLVE 를 먼저 고치지 않으면 FAST 가 무더기로 멈춥니다.
- 저장 번호: ew 판을 늘리면 🚩 저장 번호가 밀립니다. 옮기기(phv 3)를 빠뜨리면 별·보석 받은 표시가 엉뚱한 판에 붙습니다(보석 두 번 = 보석 많이 주는 꼴).
- 오락실 게임 속 영어 금지와는 상관없습니다(파닉스는 Daily 30 안).

</details>


<details><summary>이 단계 질문과 기본값 (18)</summary>

- **⑤ 파닉스 녹음 저장 곳** → 기본: 저장소 파일 audio/ph/*. 관리 화면 🎙 에서 녹음 → 📦 zip 내려받기 → 사용자가 커밋  
  _까닭_: Firebase 에 두면 아이 기기마다 약 0.7~0.9MB 를 받아 무료 하루 360MB 를 깎습니다. 저장소 파일은 서비스 워커·미러로 캐시됩니다.
- **녹음 파일 모양** → 기본: WAV 22kHz 모노(브라우저에서 바로 만듦 · 모든 기기 재생 · 67개 ≈ 2~3MB)  
  _까닭_: 크롬 녹음은 webm/opus 라 옛 아이패드(사파리 15) 재생이 불확실합니다. mp3 로 하려면 인코더(약 100KB)를 더 넣어야 합니다.
- **녹음 목록 41개가 맞나요 (plan/P5/rec_list.tsv)** → 기본: 자음 18 + 두 글자 소리 5(sh ch th th-떨림 ng) + 단모음 5 + 장모음·모음 팀 6 + oo(짧게) 1 + 입 모양 둘 2 + 모음+r 3 + aw 1 = 41 · x·qu·y(이) 는 조합·같은 소리라 뺌 + 글자 이름 26  
  _까닭_: 지시서는 「41개」라고만 해서 어떤 소리인지 정해야 녹음 화면·파일 이름을 만들 수 있습니다.
- **ew 「유」(new · few)를 어떻게 나눌까요** → 기본: 이중모음 World 11 에 작은 판 11-3 「ew 🆕」(new few 2단어)을 더하고, 🚩 저장 번호를 123→124 로 옮김(옮기기 코드 phv 3)  
  _까닭_: 2단어 판이 작습니다. 대안: new·few 를 이 World 에서 빼고(new 는 이미 사이트 워드 4-2) ew 판을 「우」만 두면 판 수·저장 번호가 안 바뀝니다.
- **유치부 카드에서 빼는 범위** → 기본: 유치부 7갈래 모두(그림 단어·파닉스·사이트 워드) 한글 소리·발음 기호·영어 예문을 뺌 · 사이트 워드 문장은 ❤️ 「문장 읽고 그림」 문제로만  
  _까닭_: 사이트 워드는 문장 속에서 배우는 단어라 예문을 남길지 정해야 합니다.
- **유치부 카드의 🎤 따라 말하기(음성 인식, v650부터 있음)** → 기본: 유치부 카드에서는 안 보이게(G1-2 위는 그대로)  
  _까닭_: 원칙 「따라 말하기(음성 인식) 넣지 마」와 맞추려는 것인데, 지금 있는 기능을 빼는 일이라 확인이 필요합니다.
- **G1-2 소리 조각의 한글 소리** → 기본: G1-2 도 같이 뺌(같은 SoundBuild 코드) · G1-2 카드의 한글 소리·발음 기호·예문은 그대로  
  _까닭_: 조각 한글은 한 코드라 따로 두려면 갈래 조건을 더해야 합니다.
- **cook 👨‍🍳 · nurse 👩‍⚕️ 그림** → 기본: 둘 다 파닉스 판에서 그림을 빼 그림 문제에 안 냄  
  _까닭_: 지시서는 cook 만 말했습니다. nurse 도 붙은 이모지라 학원 PC(윈도우 10)에서 같이 쪼개질 수 있습니다(짐작). 대안은 cook 을 🍳 「요리하다」로 바꾸는 것입니다.
- **두 소리 판 이름을 그림 단어로 적는 모양** → 기본: 「oo 🌙」「oo 📕」처럼 글자 + 그림 하나(영어 단어는 안 씀)  
  _까닭_: 유치부는 영어 단어를 아직 못 읽어서 그림만으로 구분하게 하려는 것입니다.
- **🔠 알파벳 새 책 크기·자리** → 기본: 그림 단어 다음 · 3 World(A–I · J–R · S–Z) × 글자 3개씩 3판 + 🚩 = 12판 · 큰 글자/작은 글자 짝 · 순서 빈칸 · 따라 쓰기  
  _까닭_: 지시서는 「3 World」만 정해서 판 나누기·자리를 정해야 합니다.
- **새 갈래 alpha 를 서버(Code.gs LV_R_)에 넣기** → 기본: P7 SERVER_V 34 에 「alpha:0」 한 줄 + gs 시험  
  _까닭_: 안 넣으면 시트 기록 등급이 -1 로 남습니다.
- **새 문제 17종 뜻풀이가 맞나요 (기획 문서 hy-eng-plan-phonics-all · v6 은 이 컴퓨터에 없음)** → 기본: 이 계획의 풀이대로: endh 끝소리 · stone1 돌 하나 바꾸기(_at) · bridge 소리 다리 만들기 · sort3 첫소리 바구니 셋 · mid5 가운데 모음 5개 · fam 단어 가족 집(-at 에 사는 그림) · magic ✨e 붙이기 · team 두 글자 한 소리 고르기 · sort2 소리 둘 바구니 · flash 번쩍 같은 단어 · heart ❤️ 자리 · sent 문장 읽고 그림 · lname 이름 · lhear 소리 · lpair 큰/작은 · lgap 순서 빈칸 · trace 따라 쓰기  
  _까닭_: 기획 문서를 못 봐서 이름만으로 짐작한 것이 있습니다(특히 stone1 · fam · team · flash).
- **P4 입 모양 거울에 카메라를 쓸까요** → 기본: 안 씀 — 우리가 그린 입 그림만  
  _까닭_: 아이 기기 카메라는 허락 창·사생활 걱정이 있습니다.
- **P5 손짓 소리** → 기본: 우리가 새로 만든 손짓(그림 + 움직임) · 유명 교재 동작을 그대로 쓰지 않음  
  _까닭_: 교재 이름·동작 묶음을 그대로 쓰면 저작권·상표가 걱정됩니다.
- **🚩 스티커북 보상** → 기본: World 마다 정해진 스티커 하나(무작위·보석 없음) · 예전 Stage 보석은 그대로  
  _까닭_: 원칙: 뽑기·보석 많이 주는 새 보상 금지.
- **파닉스 판 ★1 의 영어 고르기(listen)** → 기본: 파닉스 5갈래 + 알파벳 ★1 에서는 빼고 새 종류로 바꿈(사이트 워드·그림 단어는 그대로)  
  _까닭_: 잰 것: 단자음 ★1 에 listen 334번 등 「소리 먼저 · 글자는 맞힌 뒤」와 어긋납니다.
- **패드 세로 「판 키우기」 범위** → 기본: 유치부 화면만(#scStudy.phK) · G1-2 위 Daily 30 은 그대로  
  _까닭_: 다른 학년 화면 크기를 바꾸면 tour738·ui683 사진이 모두 바뀝니다.
- **「판 111」은 어느 셈인가요** → 기본: 시험은 자료에서 세어 유치부 판 전부(5갈래 149 + 알파벳 12 + 사이트 26)를 돌리고 결과에 숫자를 적음  
  _까닭_: 지금 코드로는 108(🚩 빼고) · 149(🚩 포함) · 112(섞어서 포함)라 111 이 안 나옵니다.

</details>


## P6 My Town 다듬기 · 늘리기  — 약 74시간 · 5,030K 토큰

P6 은 「재미없는 놀이 손보기(다트·타워 먼저)」와 「새 놀이 늘리기」입니다. 코드로 확인해 보니 지시서 숫자가 맞습니다. 다트는 가운데에 두고 아무 때나 떼도 80.5% 가 BULL 이상이고, 타워 점프는 높이 1.61~1.66 · 멀리 3.1칸인데 발판 사이는 1.2칸 정도뿐입니다.
1) 먼저 놀이 17가지를 봇으로 같은 잣대로 재서 표를 만듭니다. 봇은 잘하는 봇 · 대충 봇 · 유치부 · 초등 넷이고, 시험 파일은 fun753 · fun753t · tower753 셋입니다.
2) 다트는 「위로 튕기는 세기 + 불규칙한 손 떨림 + 라운드 목표 + 301」로 바꿉니다. 모의로 상수를 맞춰 보니 BULL 이상 26%, 잘하는 봇은 대충 봇의 2.9배, 🪙 평균은 지금과 같습니다.
3) 타워는 「꾹 누른 길이 = 높이」와 끝에서 뛰어야 하는 새 구간을 넣고, 보통·어려움 체크포인트 · ⭐ 별 3개 · 👻 유령을 더합니다. 유치부 kid 모드는 그대로 둡니다.
4) 늘리기 ★4 가운데 단어 손님(17마리)과 마을 공사 자리(🚧 3곳)는 이미 있습니다. 그래서 「40마리로 늘리기」와 「꾸러미로 다리 놓기」로 계획했습니다.
5) ⚠️ 꼬마 카트: 옛 아이패드 흉내로 빈 트랙을 재 보니 17~19fps 로 30fps 가 안 나왔습니다. 그래서 「멈추고 물어볼 것」입니다. 다만 같은 흉내에서 지금 섬은 7fps, 오락실은 9~10fps 이므로 카트 빈 트랙이 약 2배 가볍습니다.
6) 다트·타워 · 섬 · HY폰 · 단어 손님 책 · 아레나 메뉴의 지금 화면 22장(390·820)을 실제로 찍어서 가는 길을 확인했습니다(cur/P6).


<details><summary>지금 코드에서 확인한 것 (19)</summary>

- 다트 조준 흔들림 = 사인 2개를 더한 늘 같은 모양(x: sin(1.7t)×0.07+sin(4.1t)×0.025). 시간은 계속 흐르고, 손을 떼면 「조준+흔들림」 그대로 날아감 → 힘·높이·손 떨림이 없음. 계산해 보니 흔들림 최대 반지름 0.123(판의 12.3%) · 가운데+아무 때나 BULL 이상 80.5% · 불스아이 9.9% · 한 개 평균 24.7점(9개 222점). 지시서 81%·10% 와 맞음 — `proto/mg-sport.js:397 wob() · :396 dartUp() · :412 dartStep()(DT.wob+=dt) · 계산 plan/P6/dart_now.py`
- 다트 점수는 불 0.094 · 불스아이 0.037 · 트리플 0.582~0.629 · 더블 0.953~1(scoreAt). 9개 = 3라운드(DN=9). 🪙 는 300/180/90점 → 9/7/5/3, 별은 250/150/80. 최고 기록은 hyeng_proto_spr.dt 와 MG 기록 hyeng_proto_mg b.bowl.dt 두 곳 — `proto/mg-sport.js:398 scoreAt · :389 DN · :406 dartEnd · :90 REC · :456 bestTxt`
- 다트 시험 손잡이: MG.run.dart(x,y)(바로 던짐) · .scoreAt · .dt(DT) · .fast · .menuGo('dart'). 맞힌 숫자를 영어로 말하고(sayW) 큰 영어 글(TRIPLE TWENTY!)도 이미 있음 — `proto/mg-sport.js:449~452 반환 객체 · :404 sayW · :398 t:"TRIPLE …"`
- 타워 물리 상수: TG 26 · TJV 9.3 · TSPD 4.4 · 코요테 0.13초 · 점프 미리 누르기 0.16초 · 벽 점프 TJV×1.12. twStep 과 같은 순서(1/90초)로 계산하면 높이 1.61(식으로는 1.66) · 공중 0.71초 · 멀리 3.13칸 · 코요테로 0.57칸 더 → 지시서 숫자가 맞음. 점프 높이는 하나뿐이라 꾹 누른 길이와 상관없음 — `proto/house.html:2264 상수 · :2673~2675 점프 · :2773 #twJump pointerdown(TW.buf=0.16) · :2777 Space · 계산 plan/P6/tower_jump.txt`
- 지금 구간의 발판 간격: gaps 구간은 g=(7−3L)/4 → 어려움 끝(lv=1)도 약 1.24칸으로, 최대 점프(3.1칸)의 40% 정도 → 「앞으로+점프」만으로 넘어감 — `proto/house.html:2385 TW_SECS.gaps · :2383~2511 구간 함수들`
- 타워 고르는 창에는 🟢 쉬움(kid 30층)과 🗼 도전(sky 40층) 두 개뿐. easy(10층)·hard(30층)는 코드에만 있음(봇 시험용). 지시서의 「보통·어려움」은 지금 화면에 없음 — `proto/house.html:2603 towerAsk · :2514 TW_N · :2513 TW_EASY/TW_HARD · :2516 TW_GENTLE`
- 타워 체크포인트: kid 는 1~9층 깃발 + 10·20층 🏝 땅. sky 는 체크포인트 없이 20층 땅 하나 · 떨어지면 아래층에 내려앉아 거기서 다시 · 용암·레이저에 닿으면 아래 땅으로. 시험 봇(TW.bot)만 층 발판에서 다시 시작 — `proto/house.html:2518 TW_PRACTICE · :2514 TW_GND · :2623 twGroundBelow · :2625 twSafeIdx · :2628 twDie`
- 타워에 이미 있는 것: ⭐ 숨은 별(층마다 1개 · sky 39개 · 하루 10개까지 🪙5) · 오늘 최고 높이 선 · 오늘 친구 기록판(/hy/life/h/<코드>.tw 로 공개). 기록 hyeng_proto_tower 는 날짜별로 14일 보관. 꼭대기 보상은 💎 가 아니라 🪙(15/12/6/4 ×5, 하루 처음 한 번). v559 부터 그럼 — `proto/house.html:2323 twStarAt · :2335 twHiLine · :2951 twPub · :2952 twBoard · :2724~2727 twWin · :3663 publish`
- 오락실 = 놀이 섬에 게임마다 건물 하나(GATES). 자리는 ISLE_MAP5.spots(mgArena[98,16] · mgGrid[118,16] · mgCard[108,7] · mgDraw[119.5,4] · mgFruit[108,-3.5] · mgC4[110,20] · mgBowl[96,10.5]). 볼링·다트는 한 건물 안 메뉴에서 고름. 게임 파일 10개는 house.html 이 처음부터 다 읽음 → P0-4 에서 「들어갈 때 받기」로 바꿀 예정 — `proto/mg-core.js:216 GATES · :217 build · :196 lobby · proto/isle-map5.js:95 · proto/house.html:4921~4930`
- MG 는 raf 로 frame()→step(dt,true) 를 돌림. 봇이 시간을 빨리 돌릴 손잡이(그리기 멈추기)는 없음. MG.step 은 밖으로 열려 있음 — `proto/mg-core.js:164 frame · :165 step · :454 반환`
- 🚧 빈 자리 3곳(free1 남서 버섯·꽃 섬 남쪽 [-96..-74,74..82] · free2 남동 놀이 섬 남쪽 [96..110,24..32] · free3 북쪽 광산 섬 [-18..-8,-104..-96])은 이미 🏗 다 같이 마을 공사 자리. 🪙 를 보태는 방식이고 목표는 수영장 6000 · 관람차 9000 · 성 놀이터 12000, 서버 칸은 /hy/isle/build. 잠긴 섬 🌫 안개 섬(-78,-92 · 부서진 다리 있음)과 🏝 비밀 섬(100,82)은 비어 있음 — `proto/isle-map5.js:131~133 zones · :44~54 isles · :56 broken · proto/town-eco.js:144 BUILD · :149 donate · server/firebase-rules.json hy.isle.build`
- 단어 손님은 v694 에 이미 있음: 17마리 · n/17 · 광장에만 나옴 · 움직이는 동물 모형 + 펫 가게 모형(petMesh) · 저장 hyeng_proto_guest. Daily 30 기억 칸은 hyeng_study_v1.srs[단어]=[칸, 날]. ISLE_WORDS 맨 앞 40개가 동물이라 n/40 이 됨 — `proto/isle-guest.js:6~24 D · :31 st · :35 who · :140 openBook · proto/isle-words.js:2 · index.html:18716 IV · :18721 mark · :18423 Study(KEY hyeng_study_v1)`
- 하루 리듬도 이미 있음: 가게·은행이 22~7시에 닫힘. 닫는 목록(CLOSE)에 🍳 Rosa 식당(rest)은 빠져 있음. 시험 때는 늘 낮 12시(HY_HOUR 로 바꿈). 타워는 따로 22~6시에 닫힘 — `proto/isle-day.js:9 HOURS · :10 CLOSE · :12 hour() · proto/house.html:2586 twNightAt`
- 요리를 냉장고에 넣었다 빼면 ★1 이 되는 까닭: 요리 별은 dq 줄(hyeng_proto_dq)에 두는데, 이 줄 길이를 가방 개수에 맞추면서 「늘면 새것 = ★1」로 채움. putIn/takeOut 이 별을 옮기지 않아서 생김 — `proto/house.html:3321~3325 dq·dqArr·dqAdd · :3442 putIn · :3447 takeOut · proto/cook.js:244 finish(make.st)`
- 물총 모양 = Kenney 블래스터 + 투명 물통 TANK(색 0x6fd0ff) · 물방울 SPL(InstancedMesh 500개) · 아레나 메뉴 아래 줄(⚙ 설정 · 🔫 무기 · 🏆 기록 · 🏝 섬으로) · 설정 저장 hyeng_proto_arenaset — `proto/mg-arena.js:235 KIT · :236 TANK · :239 gunModel · :397 SPL · :1009 aRow · :1013 · :1024 card · :33`
- 과일 합치기는 2D 캔버스에 빈 3D 장면을 붙인 틀이고, 순위는 /hy/day/frW<해주>·frM<해월>·frA/<코드>={n,s,at}에 내 기록이 오를 때만 씀 → 블록 팡이 그대로 본뜰 틀 — `proto/mg-fruit.js:7 · :22 keys() · :25 TABS · :110 scene · :131 lbLoad · :233 MG.reg`
- 서버 규칙에서 /hy/day/$d/$k 는 누구나 쓸 수 있음 → 블록 팡·카트 순위와 카트 방(MG.room pre)은 규칙을 안 바꿔도 돌아감. /hy/isle/build 는 free1~3 · {n,v,at}만 받음 → 꾸러미는 새 칸이 필요. 편지 /hy/isle/mail 의 선물 g 는 글자 12자까지(「eel rice bowl」 은 13자) — `server/firebase-rules.json hy.day · hy.isle.build · hy.isle.mail · proto/mg-core.js:303~309 room`
- 계정 저장: hyeng_* 칸은 모두 계정 묶음(/kacct)에 같이 감. 기기 칸은 DEV 정규식으로만 뺌 → 새 칸이 크면(유령 길) 계정 기록이 커짐 — `acct-sync.js:15 SKIP · :16 DEV · :22 pack · tools/tests/audit_c_pack_device_keys.py:52 DEVKEY`
- 옛 아이패드 판별과 그리기 설정: LOW(코어 4개 이하) · OLDDEV(사파리 15) → 픽셀 비율 1 · 그림자 끔 · 테두리(TOON edge) 없음. 오락실은 MG.enter 에서 픽셀 비율을 LOW 면 1, 아니면 1.5 까지로 낮춤. 안티에일리어싱은 house 그리기 판을 만들 때 정해져서 게임마다 끌 수 없음 — `proto/house.html:709 LOW · :763 OLDDEV · :756 renderer antialias:true · :764~767 PERF · proto/mg-core.js:152`

</details>


| 번호 | 할 일 | 시간 · 토큰 |
|---|---|---|
| P6-0a | 놀이 17가지 재미 표 (봇 4종) | 8h · 650K |
| P6-0b | 🎯 다트 새 던지기 (세기 · 손 떨림 · 목표 · 301) | 4h · 260K |
| P6-0c | 🗼 하늘 타워 — 꾹 점프 · 끝 점프 구간 · 체크포인트 · ⭐ 별 3개 · 👻 유령 | 7h · 480K |
| P6-0d | 수수한 놀이 4개 고치기 (표를 본 뒤) | 8h · 560K |
| P6-1 | 🧱 블록 팡 (8×8 · 오늘의 판 · 순위) | 6h · 380K |
| P6-2 | ~~🏎 꼬마 카트~~ ❌ 취소 — 사용자 12-17 「꼬마 카트 포기」(만들지 않음 · 시험·파일·카트장 자리 모두 안 함) | 0 |
| P6-3 | 🐾 단어 손님 17 → 40 · 마당 | 3h · 200K |
| P6-4 | 🤝 다 같이 채우기 → 다리 · 새 구역 | 7h · 450K |
| P6-5 | 🍳 요리 남은 것 (정할 것 ②에서 고르면) | 4h · 250K |
| P6-6 | 💦 물총 가게 (꾸미기만 · 고르면) | 4h · 260K |
| P6-7 | 🎉 달마다 파티 · 🕰 하루 리듬 (고르면) | 5h · 330K |
| P6-8 | 나중 놀이 시안만 (🛴 탈것 · 🔔 과일 종 땡 · ⛳ 미니 골프) | 1h · 60K |
| P6-T | P6 마무리 점검 | 3h · 200K |

### P6-0a 놀이 17가지 재미 표 (봇 4종)

같은 잣대로 17 놀이를 잽니다. 놀이는 오락실 8개(물총 · 발판 · 컬러팡 · 4줄 팡 · 그림 맞히기 · 과일 합치기 · 볼링 · 다트)와 타워 · 낚시 · 광산 · 텃밭 · 요리 · OX · 보물찾기 · 얼음땡 · 마을 공사입니다.
잣대 = 실력 지표(잘하는 봇 점수 ÷ 대충 봇 점수 · 1.3 아래면 수수함) · 첫 판 성공률 · 끝까지 시간 · 실패(떨어짐) 수 · 한 판 길이 · 1분에 고르는 순간(봇 입력이 바뀐 수) · 연출 체크(콤보·흔들림·꽃가루·소리를 코드에서 찾아 ○/×). 수준은 유치부 봇 · 초등 봇 둘입니다.
먼저 시험 손잡이 둘을 넣습니다. ① MG.sim(켜면 frame() 이 그리기를 건너뛰고, 봇이 MG.step(1/30,false) 로 시간을 빨리 돌림) ② TW.sim(진짜 아이와 같은 규칙으로 체크포인트·땅·죽기를 적용하되 알림·소리·서버는 끔).
봇(놀이마다 부르는 것):
· 물총(arena): 잘함 = 내 몸에 봇 두뇌 botThink 를 붙여 조준·피하기 / 대충 = 아무 방향 + 계속 쏘기 → 3분 동안 순위·적신 수
· 발판(grid): 잘함 = hzAt·plan 을 보고 안전 칸 + 빨강이 오면 점프 / 대충 = 아무 칸 → 버틴 단계
· 컬러팡(card): 잘함 = run.auto / 대충 = 낼 수 있는 카드 아무거나 → 이긴 비율
· 4줄 팡(c4): 잘함 = ai('hard') 수를 내가 둠 / 대충 = 아무 줄 → 보통 봇에게 이긴 비율
· 그림 맞히기(draw): .ans() 와 아무 글자 → 영어 실력 놀이로 따로 표시
· 과일(fruit): 잘함 = 같은 과일 위에 떨어뜨림 / 대충 = 아무 x → 점수
· 볼링: 잘함 = SKILL.hard / 대충 = 가운데에서 곧게 + 아무 세기 → 스트라이크 비율(「곧게 밀기만 해도 스트라이크가 잦은지」 의심 확인)
· 다트: 가운데+아무 때나 / 흔들림이 가장 작을 때 떼기
· 타워: P6-0c 의 봇 4종
· 낚시: 찌가 쑥 들어간 뒤 0.1초에 톡 + 줄다리기 / 아무 때나 톡
· 광산(mineHit) · 텃밭(plant/water/harvest) · 보물찾기 · 마을 공사: 실력이 아니라 기다리기·모으기 놀이 → 실력 지표 대신 「고르는 순간/분」만
· 요리: COOKX 단계를 딱 맞게 / 아무 때나 → 별 수
· OX: 늘 맞힘 / 50% → 공부 놀이로 표시
· 얼음땡: 친구랑 하는 실시간 놀이라 봇으로 못 잼 → 「사람 놀이」로 판 길이만
결과는 out/fun753_<v752|v753>.json 이고, fun753_table.py 가 보고서용 표(놀이마다 잘된 점 1 · 수수한 까닭 1~2 · 고칠 방법 · 아이 반응으로 볼 실험 하나)를 만듭니다. 바꾸기 전 v752 에서 한 번, 다 고친 뒤 한 번 돌립니다.

- **고칠 파일**: tools/tests/fun753.py (새 · 오락실 8) · tools/tests/fun753t.py (새 · 마을 놀이 8) · tools/tests/tower753.py (새 · 타워 봇 · P6-0c 와 같이 씀) · tools/tests/fun753_table.py (새 · 표 만들기) · proto/mg-core.js (MG.sim 손잡이 · frame :164) · proto/house.html (TW.sim 손잡이 · twDie :2628 · twStep :2641 · twWin :2724 · toast 막기)
- **함수**: MG.enter · MG.step(:165) · MG.run.* (arena: me·ACT·fire·moveAct·botThink(:589)·time / grid: hzAt·plan·cell·red·warn / card: auto·tapCard·myDraw / c4: play·ai / draw: ans·typeWord·submit / fruit: aim·drop·bot·score / bowl … · HOUSE.twBuild · twStep · twRespawn · TW · COOKX._s · castAt(house.html:3872) · bite(:3934) · fightStep · mineHit(:3259) · plant/water/harvest(:3264~3266) · IPLAY(ox·tr)
- **새 시험**: fun753.py — 오락실 8 × 봇(잘함·대충·초등·유치부) × 20판 · MG.sim 으로 빨리 · 한 번에 약 10분(HY_REAL3D=1 · 그리기 끔) · fun753t.py — 낚시·광산·텃밭·요리·OX·보물·얼음·공사 (약 6분) · fun753_table.py — json 두 개를 비교해 마크다운 표로
- **넓힐 시험**: arcade749 (오락실 문 → 들어가기 → 나오기 그대로인지) · mg715 · mg716 · mg717 · mg718 (MG.sim 이 꺼져 있을 때 예전과 같은지)
- **예상**: 8시간 · 650K 토큰 · **나누기**: 하위 에이전트 3+1: ① 오락실 8 봇(fun753.py · MG.sim) ② 타워 봇은 P6-0c-A 담당이 같이 만듦 ③ 마을 놀이 8 봇(fun753t.py) ④ 짧게: 표 합치기·글(kids-game-fun-check 스킬). ①과 ③은 같이 돌려도 되지만, 브라우저 측정은 한 번에 하나씩
- **조심할 것**: 그리기 없이 MG.step 만 돌리면 화면 크기에 기대는 놀이(다트 toBoard · 볼링 lanePt)는 카메라 맞추기(fitCam)를 먼저 불러야 함 · 같이 하기·얼음땡은 봇 표에서 빠짐 · 실제 기록(시트 「모드 사용」·판 수) 읽기는 사용자 허락 뒤(지시서) · 봇 수치는 「사람 대신 잣대」일 뿐이라 표에 그렇게 적기

### P6-0b 🎯 다트 새 던지기 (세기 · 손 떨림 · 목표 · 301)

① 던지기 = 위로 튕기는 세기. 누르면 지금처럼 손가락 70px 위에 조준점이 생기고, 위로 튕기며 떼면 세기 p = (마지막 80ms 위로 속도 ÷ 화면 높이) ÷ P0 입니다(P0 = 처음 값 1.6 화면/초 · 구현 때 봇·사람으로 맞춤). 세기 오차가 띠(1라운드 ±.16 · 2라운드 ±.11 · 3라운드 ±.07 · 유치부 2배) 밖이면 약하면 아래로 처지고 세면 위로 뜹니다(띠 밖 오차 × KP .55). 띠 안이어도 오차 × .12 만큼은 움직입니다. 튕기지 않고 그냥 떼면 「약하게 던지기」입니다.
② 손 떨림: 사인 3개(x 1.3·2.9·5.3 · y 1.1·3.3·4.7 · 던질 때마다 위상 무작위) + 보이지 않는 작은 무작위(σ .03). 크기 A0 는 1라운드 .10 · 2라운드 .125 · 3라운드 .15 이고, 1.2초부터 ×(1+0.9×(t−1.2))로 커져 최대 2.4배입니다. 유치부는 ×0.5.
③ 화면: 오른쪽에 세기 띠(라운드마다 초록 칸이 좁아짐) · 조준점 둘레 「꾹 고리」(1.2초 넘으면 주황→빨강).
④ 라운드 목표 칩(글은 한국어만): 1라운드 트리플 20 +30 · 2라운드 더블 아무거나 +20 · 3라운드 정확히 7 +15.
⑤ 🎯 301 모드: 3개씩 던져 정확히 0 을 만들고, 넘기면 그 라운드는 무효(버스트). 기록 = 가장 적은 다트 수.
⑥ 손맛(game-feel 스킬): 꽂힐 때 판이 0.12초 흔들림(움직임 줄이기 설정이면 끔) · 트리플·불 큰 글과 꽃가루(confStep 있음) · 한 라운드 3개가 다 트리플 이상이면 +25.
⑦ 🪙 문턱 300/180/90 → 200/100/60 · 별 250/150/80 → 170/100/55. 모의로는 🪙 평균 7.51 = 지금과 같음. 구현 뒤 dart753 봇으로 다시 맞춥니다.
⑧ 새 기록판(정할 것 ⑨): hyeng_proto_spr 에 dt3(v753 9개 최고)·d301(가장 적은 다트 수) 칸을 새로 만들고, 예전 dt 는 지우지 않고 「예전 N」으로 보여 줍니다. MG 기록 b.bowl.dt3 · bestTxt 도 바꿉니다.
⑨ 시험용 dart(x,y) 는 그대로 두고 새 flick({ax,ay,hold,pow}) · wobAt(t) 손잡이를 더합니다.
목표: 가운데+아무 때나 BULL 이상 20~30%(모의 26.4%) · 잘하는 봇 ÷ 대충 봇 2배 넘게(모의 2.91 · 가운데+아무 때나 대비 2.25).

- **고칠 파일**: proto/mg-sport.js
- **함수**: dartStart(:390) · dsheet(:391) · toBoard/toScr(:392~393) · dartDown(:394) · dartMove(:395) · dartUp(:396) → 튕김 속도 기록(trail · :380~385 HIT pointer 손잡이) · wob(:397) → wob2(ph, A) · 새 shake(t) · dart(x,y)(:401 그대로) + 새 flick(o) · dartLand(:403 목표·연속 보너스·301 버스트) · dartEnd(:406 문턱·별·dt3/d301) · dartStep(:412 꾹 고리·세기 띠 그리기) · menuShow(:216 다트 칸에 「9개 · 301」 · 최고/예전) · css() · REC(:90) · MG.reg bestTxt(:456) · 반환(:449~452)
- **새 시험**: dart753.py — 봇 4종(가운데+아무 때나 · 잘함(흔들림 가장 작을 때 · 세기 띠 가운데) · 대충(아무 데나·아무 세기) · 유치부) × 300판: BULL 이상 20~30% · 잘함/대충 ≥ 2 · 유치부 떨림 0.5배 · 301 버스트 · 목표 보너스 · 🪙 평균이 v752 와 ±5% 안 · 예전 기록 「예전」 표시 · 사진 390/820
- **넓힐 시험**: bowl638 · bowl729 · bowl731 · bowlco731 · patch_sport732 (볼링 그대로 · dart(x,y) 손잡이 그대로) · fix741 · arcade749
- **예상**: 4시간 · 260K 토큰 · **나누기**: 하위 에이전트 1명(game-feel 스킬). 상수 맞추기는 plan/P6/dart_new_sim.py · dart_coins.py 를 그대로 옮겨 시작
- **조심할 것**: 튕김 세기가 휴대폰·패드마다 다름 → 화면 높이로 나누고 처음 3개는 띠를 넓게 · 옛 아이패드 pointermove 간격이 들쭉날쭉 → 마지막 80ms 평균 · 기존 영어 숫자 말(sayW)은 두되 새 영어 글은 넣지 않음(정할 것 질문) · 「친구랑 같은 판」은 방 기능이 필요해 기본은 다음으로

### P6-0c 🗼 하늘 타워 — 꾹 점프 · 끝 점프 구간 · 체크포인트 · ⭐ 별 3개 · 👻 유령

A(규칙·구간):
① 짧게/길게 점프: #twJump 의 pointerup/cancel 과 Space keyup 에서 TW.jrel=1 을 표시합니다. twStep 에서 v.y > VCUT(7.21) 이면 v.y=VCUT 로 잘라 짧게 1.0(실제 0.96) ~ 길게 1.61 이 되게 합니다. kid 와 봇은 자르지 않습니다(예전 시험 그대로).
② 움직이는 발판에서 뛰면 발판 속도(dx/dt)를 v 에 더합니다(관성).
③ 새 구간 TW_SECS: edge(🦘 끝에서 점프 · 같은 높이 간격 2.6~2.9 · 발판 끝 노란 줄) · stepup(⬆️ 단차 1.3~1.5 · 간격 1.6~2.0 → 길게 꾹 · 계산상 단차 1.5 는 최대 2.0칸) · low(⛔ 낮은 천장 · 길게 뛰면 머리 위 막대에 닿음 → 짧게) · beat(🥁 박자 발판 · 시계 기준 0.8초 간격으로 켜졌다 꺼짐) · wind(🌬 좁은 다리 + 2초마다 옆바람 push) · wall2(🧗 벽 점프 2번 이어서).
④ 목록: 새 TW_MID(보통 = 기존 쉬움 장애물 + edge·beat) · TW_HARD 에 6개를 다 더함 · TW_EASY·TW_GENTLE(kid)는 그대로.
⑤ 체크포인트(질문 기본안): 🟢 쉬움(kid)은 그대로. 🗼 도전 1~10층 = 보통 규칙(2구간마다 🚩 깃발) · 11~40층 = 어려움 규칙(TW_GND.sky=[9,19,29] · 10층마다 🏝 땅). 위험(용암·레이저·빙글)에 닿으면 「그 구간 처음」에서 다시(억울하지 않게). 그냥 떨어지면 내려앉은 곳이나 마지막 깃발·땅.
⑥ 봇 4종(tower753.py · TW.sim): 잘함 = tower472 BOT 에 끝 점프·꾹·짧게를 더함 / 「앞으로+점프 꾹」 = 길을 따라가며 땅에 닿을 때마다 점프 / 초등 = 반응 0.18±0.06초 · 점프 시각 오차 σ0.07 · 방향 오차 15° · 10% 이르게 / 유치부 = 오차 2배 · 입력 70%. 6일(씨앗) × 모드별로 깸%·떨어짐 평균·시간을 냅니다.
목표: 「앞으로+점프」 = 쉬움은 깨도 됨 · 보통 30% 아래 · 어려움 0% / 잘함 = 모두 깸 / 초등 떨어짐 평균 3~8 / kid 는 지금보다 어렵지 않게(봇 수치가 v752 와 같거나 쉬움).
B(화면·기록):
⑦ ⭐ 별 3개 = 🏔 꼭대기 · ⏱ 정한 시간 안(쉬움 6분 · 도전 12분 → 초등 봇 가운데 값으로 맞춤) · 🪂 한 번도 안 떨어짐. 숨은 별 n/39 는 따로 표시합니다. 별은 칭호로만 주고 💎 는 늘리지 않습니다.
⑧ HUD 층 옆에 별 3칸 · 결과 창에 별 · 고르는 창에 오늘 별.
⑨ 👻 내 유령: 오늘 최고 기록의 길(0.2초마다 x,y,z · 0.05 단위 · 차이로 줄인 글)을 반투명 내 모습(avatar 복제 · 투명 0.35 · 그림자 없음 · 조각 1~2개)으로 다시 보여 줍니다. 저장은 기기 칸 hyeng_twghost(DEV 에 더함).
⑩ 오늘 순위(twBoard)에 ⭐·떨어짐 수를 같이 보여 주고, twPub 에 st·fl 를 더합니다(/hy/life/h 규칙에 막는 칸 없음).
⑪ 새 기록판: hyeng_proto_tw3 = {v:753, best:{kid,sky}, st:{kid,sky}}. 예 …

- **고칠 파일**: proto/house.html (타워 블록 :2251~2960 · #twUI CSS · #twJump) · acct-sync.js (:16 DEV 에 twghost) · tools/tests/audit_c_pack_device_keys.py (:52 DEVKEY 같이) · tools/tests/tower753.py (새)
- **함수**: twInput(:2760 · :2773 · :2777~2778 — pointerup/cancel/keyup → TW.jrel) · twStep(:2641 — 점프 자르기 · 발판 관성 · 바람 push) · TW_SECS(:2383~) 에 edge·stepup·low·beat·wind·wall2 · TW_HARD/새 TW_MID(:2513) · TW_N/TW_GND(:2514) · twBuild(:2519 — sky 1~10층 = TW_MID · secsB) · twDie(:2628) · twSafeIdx(:2625) · twGroundBelow(:2623) — 보통 깃발·위험이면 구간 처음 · twWin(:2724 별 판정·결과 창) · twHud(:2738) · twEnter(:2610 유령 켜기) · twExit(:2615) · twPub(:2951) · twBoard(:2952) · towerAsk(:2603) · 새 twGhostRec · twGhostTick · twStars
- **새 시험**: tower753.py — ① 점프 자르기: 짧게 0.96 · 길게 1.61 · kid 는 늘 길게 ② 새 구간 6개를 잘하는 봇이 다 깸(6일 씨앗) ③ 봇 4종 표(깸%·떨어짐·시간) · 목표 범위 ④ 깃발·땅·위험 다시 시작 자리 ⑤ ⭐ 3개 판정 · 숨은 별 따로 ⑥ 유령 저장 크기(< 12KB) · 기기 칸(계정 묶음에 없음) ⑦ 새 기록판·예전 표시 ⑧ 사진 390/820
- **넓힐 시험**: tower422 · tower435 · tower453 · tower455 · tower459 · tower462 · tower463 · tower467 · tower472 (고정 씨앗 기대값 · BOT 에 새 구간 처리) · sync744 · audit_c_pack_device_keys (DEV 칸) · tour738 (타워 화면)
- **예상**: 7시간 · 480K 토큰 · **나누기**: 하위 에이전트 2명, A → B 순서. A: 점프·구간·체크포인트·봇 4종(tower753 봇 부분 · TW.sim) / B: 별 3개·유령·순위판·새 기록판 화면(A 의 TW.sim·씨앗 고정 뒤)
- **조심할 것**: 예전 타워 시험 9개가 날짜 씨앗으로 구간 순서를 봄 → 새 구간이 섞이면 기대값이 바뀜(시험을 갱신하되 「kid 는 그대로」는 꼭 확인) · 끝 점프 창이 약 0.18초라 초등 봇에게 너무 어려울 수 있음 → 2.6칸부터 시작해 표를 보고 늘림 · 유령 = 조각 1~2개 더(옛 아이패드 무게 작음) · house.html 줄이 아주 길어서 Edit 는 줄 일부로 정확히

### P6-0d 수수한 놀이 4개 고치기 (표를 본 뒤)

P6-0a 표에서 실력 지표가 가장 낮은 4개를 고칩니다(정할 것 ⑩ 기본). 다트·타워는 따로입니다.
후보와 고칠 방법(예시 · 표를 보고 바꿈):
· 🎳 볼링: 곧게 밀기만 해도 스트라이크가 잦으면 → 핀 앞 기름 끝에서 공이 살짝 휨 · 세기 띠 · 1번 핀에 정확히 맞으면 휘는 정도가 커짐
· 🔴 4줄 팡: 봇 상대가 보통 규칙뿐 → 「오늘의 퍼즐: 3수 안에 이기기」 · 한 번 쓰는 🛡 막기 돌 · 10초 시계(유치부 끔)
· ⛏ 광산: 누르기만 함 → 금 간 곳 리듬 누르기(맞히면 2개 · 반짝 광석)
· 🎨 그림 맞히기: 혼자면 심심 → 미리 그린 선을 다시 그려 보여 주는 「봇 그림 맞히기」 · 하루 그림 모음
· 🌾 텃밭: 기다리기만 함 → 물 주기 타이밍 · 벌레 잡기 작은 놀이 · 친구 밭 물 주기
고친 뒤 fun753 을 다시 돌려 지표가 1.3 을 넘는지 봅니다.
화면이 크게 바뀌는 것은 시안 M12 로 미리 허락을 받습니다. 시안에 없는 큰 화면이 필요하면 멈추고 묻습니다.

- **고칠 파일**: proto/mg-sport.js · proto/mg-c4.js · proto/mg-draw.js (오락실 후보) · proto/house.html mineHit(:3259) · plant/water/harvest(:3264~3266) (광산·텃밭 후보)
- **함수**: 표에서 고른 놀이의 함수 (예: laneStep·throwBall · play/ai · mineHit · water)
- **새 시험**: fun753 · fun753t 다시(전후 표) · 놀이마다 작은 시험 1개(예: c4puz753 · mine753)
- **넓힐 시험**: bowl638/729/731 · c4637 · draw635 · farm580 · fish745~747 (고친 놀이 쪽)
- **예상**: 8시간 · 560K 토큰 · **나누기**: 표가 나온 뒤 놀이 하나에 하위 에이전트 하나(4명 · 겹치는 파일이 없으면 둘씩 같이)
- **조심할 것**: 어느 놀이를 고칠지는 표를 보고 정함 → 계획 시간이 흔들릴 수 있음(한 놀이 2시간 넘게 걸리면 줄여서 한 가지만) · 「오락실 게임 속 영어」를 넣지 않기 · 보상(💎)을 늘리지 않기

### P6-1 🧱 블록 팡 (8×8 · 오늘의 판 · 순위)

새 파일 mg-block.js 를 만듭니다. 틀은 mg-fruit.js(빈 3D 장면 + 2D 캔버스 · menu:true · PUI 메뉴·결과)를 그대로 따릅니다.
· 8×8 판 · 조각 3개를 끌어 놓기(손가락 위 60px 로 띄워 보이게) · 줄과 세로줄을 채우면 팡 · 연속 팡 콤보 · 놓을 곳이 없으면 끝
· 「📅 오늘의 판」: dayKey 씨앗으로 모두 같은 조각 순서 + 「자유 판」
· 순위 오늘·이번 주·이번 달: /hy/day/bpD<날> · bpW<해주> · bpM<해월> /<코드> = {n,s,at}. 내 기록이 오를 때만 쓰고 메뉴를 열 때만 읽음(fruit keys() 재사용)
· 기록 hyeng_proto_mg b.block{best, td}
· 🪙 하루 3판(MG.finish) · 문턱은 봇 점수 분포로 정함(예 800/400/150 → 9/7/5/3)
· 자리(질문 기본): 🍉 과일 가게 건물을 같이 써서 「퍼즐 가게」 메뉴에 🍉·🧱 두 칸(볼링·다트처럼) → 새 3D 건물이 없어 옛 아이패드가 가벼움
· 🧩 테트리스식 대결은 시안만 만들고 코드는 안 씀
· 화면 글은 한국어만 · 영어 없음

- **고칠 파일**: proto/mg-block.js (새) · proto/mg-fruit.js (메뉴에 블록 팡 칸 · 퍼즐 가게) · proto/mg-core.js (GATES·DOOR_V 이름 「퍼즐 가게」) · proto/house.html (script 또는 P0-4 로더 목록) · sw.js · tools/swhash.py (새 파일 지문)
- **함수**: MG.reg('block', {menu:true, ...}) · start(api) · paint() · drag(pointer) · place() · clear() · combo · bag(seed) · keys()·lbLoad 본뜸(mg-fruit.js:22 · :131) · MG.finish(mg-core.js:22)
- **새 시험**: block753.py — 잘하는 봇(빈칸을 가장 적게 남기는 탐색)·대충 봇 끝까지 · 실력 지표 ≥ 1.3 · 오늘의 판을 두 탭에서 = 같은 조각 순서 · 순위 쓰기 길(가짜 Firebase /hy/day/bpD) · 끌기 터치 · 화면 8가지 · 섬 문 → 들어가기 → 끝 → 섬으로
- **넓힐 시험**: fruit636 (퍼즐 가게 메뉴로 바뀐 뒤에도 그대로) · arcade749 · tour738
- **예상**: 6시간 · 380K 토큰 · **나누기**: 하위 에이전트 2명: ① 놀이 몸통 + 봇 + 오늘의 판 ② 메뉴·순위·섬 문·사진(mytown-polish 스킬)
- **조심할 것**: 끌 때 손가락이 조각을 가림 → 위로 띄움 · 옛 아이패드 dpr2 캔버스 → 판만 다시 그리기 · canvas roundRect 는 사파리 16부터 → 대신 그리기 · 조각 무작위는 판 안 놀이일 뿐 뽑기 보상 아님

### P6-2 🏎 꼬마 카트 — ❌ 취소 — 사용자 12-17 「꼬마 카트 포기」(만들지 않음 · 시험·파일·카트장 자리 모두 안 함)
> 아래는 예전 계획 기록. **하지 마세요.**

먼저 확인할 것(이번에 함): 옛 아이패드 흉내에서 빈 트랙이 17~19fps 로 30fps 가 안 나옴 → 「멈추고 물어볼 것」(notes_for_lead). 「만든다」로 정해지면 아래대로 합니다.
· mg-kart.js: 3바퀴 · 저절로 앞으로 · ◀▶(양손 엄지) · 한쪽을 0.35초 넘게 꾹 = 드리프트 → 불꽃 2단계 → 놓으면 부스트
· 🎁 아이템 상자: 💧 물풍선(앞 카트 1초 미끄러짐) · ⭐(2초 빠르게) · 🛡(물풍선 한 번 막음). 꼴찌일수록 ⭐ 이 잘 나옴(따라잡기 · 판 안에서만 · 보상 아님)
· 봇 3(곡선 따라가기 + 실수 확률 · 쉬움/보통) · 카트끼리 안 부딪힘(겹쳐 지나감)
· 같이 6명: MG.room(pre 'kt', max 6) + MG.liveSync/track 보간. 위치는 1초에 5번
· 섬 테마 트랙 3개(🏖 바닷가 · 🌸 꽃길 · 🍭 구름 · 한 번에 하나만 만듦)
· 기록 b.kart{lap:{트랙: 가장 빠른 바퀴}} · 순위 /hy/day/ktW<해주>t<트랙>/<코드>
· 가볍게: 길·연석·벽을 한 덩어리로 합침 · 카트 하나에 조각 1~2개 · 나무 instanced · 그림자 원 · 옛 기기 픽셀 비율 0.8 · TOON 테두리 끔 · 그리기 25개 아래가 목표(빈 트랙 측정은 60개)
· 자리: 놀이 섬 동쪽 「🏎 카트장」 건물(후보 [126,12] · 타워[126,-10] 아래 · ISLE.blocked 로 확인)
· 글은 한국어만(「2/3 바퀴」 · 「출발!」)

- **고칠 파일**: proto/mg-kart.js (새) · proto/mg-core.js (GATES 카트장 · DOOR_V) · proto/isle-map5.js (spots.mgKart) · proto/house.html (script 또는 P0-4 로더) · sw.js · tools/swhash.py
- **함수**: MG.reg('kart', {menu:true}) · start(api) · trackBuild(theme) · kartStep · botDrive · itemRoll · drift/boost · liveSync 연결(mg-core.js:432) · track(:406) · room(:309)
- **새 시험**: kart753.py — 봇 3이 3바퀴를 끝냄 · 드리프트 부스트 · 아이템 3가지 · 같이 2명(탭 둘 · 가짜 Firebase) 위치 보간 튐 · 섬 문 → 끝 → 섬 · 화면 8가지 · kartperf753.py — plan/P6/kart_fps.py 방식으로 실제 게임 장면 fps(옛 아이패드 흉내)를 v753 섬·아레나와 나란히
- **넓힐 시험**: arcade749 · mgnet714(같이 하기 줄) · tour738
- **예상**: 14시간 · 950K 토큰 · **나누기**: 하위 에이전트 3명: ① 트랙 3·카트 몸·봇·바퀴 셈 ② 아이템·화면(◀▶·드리프트·순위)·메뉴·결과 ③ 같이 6명·옛 기기 측정·가볍게. ③은 ①이 끝난 뒤
- **조심할 것**: ⚠️ fps(사람이 옛 아이패드로 한 번 확인 필요) · Firebase: 6명 × 5번/초 × 3분 — 계속 받기(SSE) 한 줄이라 방 하나에 몇 MB → 구현 때 load_est 로 계산(무료 360MB/일의 70% 넘으면 말하기) · 🎁 무작위가 「뽑기」로 보이지 않게 상·보석과 묶지 않음 · 한 단계가 계획(14h)의 두 배를 넘으면 멈춤

### P6-3 🐾 단어 손님 17 → 40 · 마당

· D 표에 동물 23마리를 더해 LIST 를 ISLE_WORDS 동물 40개로 맞춤
· 모형이 없는 동물은 「그림 카드」 손님: 서 있는 둥근 판(이모지 그림 · 흔들흔들 · 조각 1개)
· 영어 사실 한 줄 + 한국어 뜻 23개 더 · 🔊
· 이사 온 손님(기억 칸 3↑)은 광장 + 내 집 앞 땅(ISLE.SPOT.home 둘레)에 1~2마리
· HY폰 책 n/40 · 한 번에 4마리(옛 기기 2마리)는 그대로
· 보상은 하트만(지금 그대로)

- **고칠 파일**: proto/isle-guest.js · proto/isle-hud.js (배지 n/40) · proto/isle.js (내 땅 둘레 자리 · onBuild)
- **함수**: D(:6~24) · LIST · body(w)(:50 근처 · 그림 카드 몸) · spot(i,n)(:56) · picks(:41) · count(:44) · drawBook · openBook(:140)
- **새 시험**: guest753.py — srs 3↑ 40마리 → count 40 · 책 40칸 · 모형 없는 동물 = 그림 카드 · 마당 손님 · 사실 문장 40개(빈 것 0) · 옛 기기 2마리
- **넓힐 시험**: guest695 · hud696
- **예상**: 3시간 · 200K 토큰 · **나누기**: 하위 에이전트 1명(영어 사실 문장은 hy-eng-word-check 스킬로 그림·뜻 확인)
- **조심할 것**: 사실 문장 틀림(아이용 · 쉬운 영어) · 그림 없는 이모지가 윈도우에서 쪼개질 수 있음(emoji-dom.js)

### P6-4 🤝 다 같이 채우기 → 다리 · 새 구역

꾸러미 자리 3곳(질문 기본안):
· 북서 = 🌫 안개 섬 부서진 다리 앞(광산 섬 서쪽 끝 · broken 다리)
· 남동 = 놀이 섬 남쪽 바닷가(free2 옆) → 🏝 비밀 섬 새 다리
· 남서 = 버섯·꽃 섬 남쪽 바닷가(free1 옆) → 작은 새 섬
🏗 마을 공사(🪙)는 그대로 둡니다.
꾸러미 = 물건 목록(예: 🍎 apple 30 · 🐟 carp 20 · ⛓ iron 10 · 학원 모두의 목표). 아이는 가방에서 넣고(addMat −n · 물고기는 bag 에서), 서버 /hy/isle/pack/<nw|se|sw>/<코드> = {n, it:{apple:3,…}, at} 에 씁니다(값은 늘기만 함 · bdLoad 처럼 30초에 한 번 읽음).
다 차면 isle 다리 목록에 다리가 생기고 그 섬의 잠금이 풀립니다. 다리 판에 넣은 아이 이름이 남고(하트) 보석 보상은 없습니다.
첫 새 구역(시안 제안) = 🌫 안개 섬 → 「🐾 동물 숲」: 단어 손님 40마리가 모여 사는 숲 산책길 · 이름표는 영어. 옛 기기는 P0-4 「지금 없는 곳은 장면에서 떼기」와 같이 둡니다.

- **고칠 파일**: proto/town-eco.js (BUILD 옆 PACK · 꾸러미 창) · proto/isle.js (다리 links 더하기 · 잠금 풀기 · SPOT) · proto/isle-map5.js (isles lock · broken · zones) · proto/isle-guest.js (동물 숲 손님 · 선택) · server/firebase-rules.json (P7: hy.isle.pack) · tools/tests/fake_acct_srv.js (P7 규칙 흉내)
- **함수**: 새 packLoad · packGive(k, item, n) · packDone(k) · bridgeBuild(k) · zoneOpen(k) · bdLoad(town-eco.js:146) 본뜸 · addMat · bag · isle.js build ctx(links · cols · SPOT['free_'+k] :389)
- **새 시험**: pack753.py — 가짜 Firebase 로 두 탭이 넣기 → 합계 · 넘치게 넣기 막기 · 다 차면 다리·잠금 풀림 · 가방에서 정말 빠짐 · 새 구역 걸어가기 · 섬 지도 표시 · 옛 기기 그리기 수 전후
- **넓힐 시험**: econ563 (마을 공사 그대로) · isle528 · isle535 · mtperf(전후)
- **예상**: 7시간 · 450K 토큰 · **나누기**: 하위 에이전트 2명: ① 꾸러미 창·서버 칸·규칙 흉내 ② 다리·새 구역(동물 숲) 짓기·지도
- **조심할 것**: 물건이 빠져나가는 것을 아이가 「손해」로 느낄 수 있음 → 넣으면 이름 남김·하트 · 같은 칸 동시 쓰기는 자기 칸만이라 안전 · 새 구역 3D 무게 · 규칙을 안 올리면 401 로 조용히 실패(P7 7-1 목록에 넣기)

### P6-5 🍳 요리 남은 것 (정할 것 ②에서 고르면)

① 냉장고 별 지키기: putIn 때 dq 별 줄을 sto[k].q[n] 로 옮기고 takeOut 때 되돌림. 예전 기록은 ★1 그대로.
② Rosa 말 걸기: 식당 창에 「💬 이야기」. 오늘 기분·요리 팁 영어 한 줄 + 🔊 · ❤️ 단계별 대사 6개.
③ 요리 선물: 📮 편지에 요리를 붙임(g = 짧은 요리 id · 별은 gs 칸). 받은 친구 가방에 별 그대로 들어감.

- **고칠 파일**: proto/house.html (putIn :3442 · takeOut :3447 · dqArr :3322) · proto/cook.js (openRest·drawRest :276~) · proto/town-fac.js (우체국 :253 편지 g) · server/firebase-rules.json (P7: mail g 12자 · gs 칸)
- **함수**: putIn · takeOut · dqArr · dqTake · COOKX.openRest · drawRest · 우체국 send(:253)
- **새 시험**: cook753.py — ★3 요리 → 냉장고 → 빼기 = ★3 · Rosa 대사 · 선물 편지(가짜 Firebase) 받으면 ★ 그대로
- **넓힐 시험**: cook747 · life539
- **예상**: 4시간 · 250K 토큰 · **나누기**: 하위 에이전트 1명
- **조심할 것**: P4 4-5(편지 자유 쓰기 · /hy/isle/mail)와 같은 곳을 고침 → P4 뒤에 하기

### P6-6 💦 물총 가게 (꾸미기만 · 고르면)

아레나 메뉴 아래 줄에 「💦 가게」 단추를 더하고 card('shop') 을 엽니다. 꾸미기만 하고 세기·모양은 그대로입니다.
· 물총 색 8 + ❄️ 겨울 색 2(12~2월에만 · 다음 겨울에 또 나옴)
· 무늬 4(줄·점·별·물결 · 64×64 텍스처 하나)
· 물 색 4(TANK·물줄기·SPL)
· 물보라 3(방울·별·하트 · 색과 크기만)
· 값 🪙(질문) · 저장 hyeng_proto_arenaset.sk{c,p,w,s,own}
· 같이 하기에서 내 물총 색을 친구도 봄(PEER 상태에 sk 한 칸)
· 새 3D 물총 모양은 만들지 않음(지시서)

- **고칠 파일**: proto/mg-arena.js
- **함수**: aRow(:1009) · 단추 처리(:1013) · card(:1024 'shop') · gunModel(:239)·kitMat(색 곱하기) · TANK(:236) · SPL(:397) · 물줄기 그리기 · PEER 보내기
- **새 시험**: gunshop753.py — 사기·고르기·저장 · 판 안 모양 색 · 친구 화면에 색 · 그리기 수·조각 수 같음(성능 같음) · 겨울 색 기간
- **넓힐 시험**: arena598 · arena599 · arena730 · arena731 · arena747c · arena750
- **예상**: 4시간 · 260K 토큰 · **나누기**: 하위 에이전트 1명 · P3 3-3(아레나 움직임)이 mg-arena.js 를 끝낸 뒤
- **조심할 것**: P3 와 같은 파일 · 겨울 한정이 FOMO 가 되지 않게 「다음 겨울에도」라고 적기

### P6-7 🎉 달마다 파티 · 🕰 하루 리듬 (고르면)

하루 리듬(이미 있음):
· HOURS open 7 → 8(정할 것 ③ 기본 22~8 · 주말도 같게)
· CLOSE 에 🍳 Rosa 식당(rest) 더함
· 타워(22~6)도 맞출지는 질문
· 오락실·집·산책·낚시는 그대로
파티:
· PARTY 표(달 → {k, 이름, 기간, 꾸밈, 행사 단어 6, 가게 목록}) · 먼저 🎄 크리스마스(12월)와 🎍 새해(1월)
· 광장 꾸밈: 분수 둘레 전구 줄 · 큰 트리(FURN xmastree 있음) · 선물 상자 · 산타 이웃 — instanced 한 덩어리
· 파티 옷 3·가구 3 = 💎 로 삼(가구점·옷 가게 「🎉 파티」 탭). 끝나도 「지난 파티」에서 계속 살 수 있음
· 행사 단어 6개(Santa · gift · snow · star · bell · tree): 산타 말풍선 + 🔊 로만. 공부 화면엔 넣지 않음
· 알림은 HY폰 맨 위 소식 한 줄로만. 매일 뜨는 창 없음
· 시험·시안용 ?party=xmas

- **고칠 파일**: proto/isle-day.js (:9 HOURS · :10 CLOSE) · proto/town-fac.js (계절 꾸밈 옆 파티 꾸밈 · 가게 탭) · proto/house.html (FURN · PRICE_ADD :1240 · 옷 AV_OPT) · proto/isle-hud.js (:176 소식 한 줄)
- **함수**: DAYR night()·gnCheck · 새 PARTY · partyOn(date) · partyDeco(ctx) · 가게 탭 그리기
- **새 시험**: party753.py — ?party=xmas 꾸밈·조각 수 · 파티 가구 💎 사기 · 기간 밖 「지난 파티」 · HY_HOUR=23 가게 닫힘(Rosa 포함) · 7:30 닫힘 · 8:00 열림 · 창이 안 뜸
- **넓힐 시험**: day697 · fix699 · fix700 · nb693(밤 시험)
- **예상**: 5시간 · 330K 토큰 · **나누기**: 하위 에이전트 1~2명: ① 하루 리듬 + 가게 탭 ② 광장 꾸밈·산타
- **조심할 것**: 「매일 뜨는 공지 창」 금지 · 💎 를 쓰는 곳만 만들고 💎 를 주지 않기 · FOMO 없음(지난 파티) · 겨울 눈 꾸밈(isle.js:945)과 겹쳐 조각 수가 늘지 않게

### P6-8 나중 놀이 시안만 (🛴 탈것 · 🔔 과일 종 땡 · ⛳ 미니 골프)

코드는 쓰지 않고 시안 3장(휴대폰·패드)만 만듭니다. 탈것은 「도심·큰길이 먼저 있어야 의미」라는 메모를 같이 적습니다.

- **고칠 파일**: (시안만 · 저장소 안 고침)
- **함수**: 없음
- **새 시험**: 
- **예상**: 1시간 · 60K 토큰 · **나누기**: 시안 담당이 같이
- **조심할 것**: 없음

### P6-T P6 마무리 점검

새 시험을 FAST 에 넣습니다(dart753 · tower753 · block753 · guest753 · pack753 · 고른 것들 · fun753 은 숫자 도구라 FAST 밖).
· tour738 에 새 화면을 더함
· mtperf 친구 0·10명 전후 · 카트 장면 fps 전후
· 「놀이 섬 문 → 들어가기 → 끝 → 섬으로」(mytown-polish 스킬)
· 화면 8가지
· sw.js·swhash 에 새 파일
· 보고서 표(fun753_table)

- **고칠 파일**: tools/tests/run_all.py (FAST) · tools/tests/tour738.py · sw.js · tools/swhash.py
- **함수**: FAST += [...]
- **새 시험**: 
- **넓힐 시험**: run_all FAST 전부 · tour738 · mtperf
- **예상**: 3시간 · 200K 토큰 · **나누기**: 하위 에이전트 1명
- **조심할 것**: 3D 시험을 같이 돌리면 시간 초과 → HY_HEAVY=1

<details><summary>잰 것 (6)</summary>

- **🎯 다트 지금 (지시서 숫자 확인)** — 흔들림 최대 반지름 0.123(12.3%) · 가운데+아무 때나 BULL 이상 80.5% · 불스아이 9.9% · 한 개 평균 24.7점(9개 약 222점) · T20 노리고 아무 때나 = 평균 28.7 · 흔들림이 가장 작을 때(2초 안) 떼는 봇 = 한 개 44.7점(9개 402점) → 지시서 81%·10% 와 맞음
- **🎯 다트 새 규칙 상수 맞추기 (모의)** — A0 [.10, .125, .15] · 1.2초부터 ×(1+0.9t) · 최대 2.4 · 무작위 σ .03 · 세기 띠 ±.16/.11/.07 · KP .55일 때: 가운데+아무 때나 BULL 이상 26.4% · 잘하는 봇 314.7점 ÷ 대충(아무 데나) 108.2 = 2.91배 · 가운데+아무 때나(140.0) 대비 2.25배 · 유치부(떨림·힘 반) 가운데+아무 때나 BULL 61.9% · 🪙 문턱 200/100/60 → 🪙 평균 7.51 = 지금(300/180/90) 7.51
- **🗼 타워 점프 (지시서 숫자 확인)** — 평지 점프 높이 1.61(식으로는 1.66) · 공중 0.71초 · 멀리 3.13칸 · 코요테 0.13초 = 0.57칸 더 · 단차 +1.0/1.3/1.5 에 내려앉으면 멀리 2.54/2.25/2.00칸 · 짧게 점프(처음 속도 7.21) = 높이 0.96 · 멀리 2.40칸 · 벽 점프 높이 2.03 · 지금 gaps 구간 간격 약 1.1~1.25칸
- **🏎 카트 빈 트랙 fps (옛 아이패드 흉내)** — 안티에일리어싱 켜고 픽셀 비율 1 = 16.9fps(한가할 때) / 18.6fps(다른 일과 같이) · 안티에일리어싱 끔 25.2 · 꾸밈 뺌 19.2 · 땅+길만 22.5 · 픽셀 비율 0.75 = 30.7 · CPU 느리게 안 함 = 27.8 · JS 한 프레임 3.45ms(4배 느리게) / 0.54ms(그대로) · 패드 흉내 820×1180 픽셀 비율 1.5 = 9.5 → 30fps 안 나옴(그림을 CPU 로 그리는 swiftshader 가 막힘)
- **같은 흉내에서 지금 게임 (카트를 견줄 기준)** — 켜기 127초 · My Town 섬 7.3fps(그리기 107 · 삼각형 19만) · 🟦 발판 게임 9.0fps(그리기 76 · 삼각형 3.5만) · 💦 물총 아레나 메뉴 10.0fps → 카트 빈 트랙(17~19)이 지금 놀이의 약 2배
- **지금 화면 가는 길 확인 (시안 담당용)** — 22장 찍힘(오류 0) → cur/P6/: bowl_menu · dart · tower_ask · tower_in · isle_plaza · isle_park · isle_free2 · isle_fogbridge · hyphone · guest_book · arena_menu (_390 · _820). 한 번에 27~50초 · 단어 손님 준비 뒤 GUEST.count()=5 · 손님 4마리 · 자리 확인: free1 [55,218] · free2 [243,168] · free3 [127,40] · bowl [236,150.5] · fruit [248,136.5]

</details>


<details><summary>규칙과 부딪힐 수 있는 것 (15)</summary>

- 오락실 게임 속 영어: 다트에는 영어 숫자 말·큰 영어 글이 이미 있음(mg-sport.js:398·404). 새 글(다트 목표·301 · 블록 팡 · 카트 「2/3 바퀴」)은 한국어만. 단어 손님·동물 숲 이름표의 영어는 오락실이 아니라 마을이라 괜찮음
- 운·뽑기: 카트 🎁 아이템과 블록 팡 조각 순서는 판 안의 무작위일 뿐 보상이 아님. 「오늘의 판」은 모두 같은 순서. 상자 열기·뽑기 화면은 만들지 않음
- 보석을 많이 주는 새 보상 금지: 타워 별 3개 · 블록 팡/카트 순위 · 다 같이 채우기는 칭호·하트·이름·사진만. 💎 는 파티 옷·가구를 「쓰는 곳」만. 타워 첫 꼭대기는 🪙 그대로
- 매일 뜨는 공지 창 금지: 파티 알림은 HY폰 맨 위 소식 한 줄(isle-hud.js:176 방식)과 광장 꾸밈만
- FOMO 없음: 겨울 물총 색은 다음 겨울에 또 나오고, 파티 가구는 「지난 파티」 탭에서 계속 살 수 있음
- 「생일」 글자를 쓰지 않음(새 화면에 없음)
- 사파리 15: 새 CSS 에 :has()·color-mix() 를 쓰지 않음. JS 에 structuredClone·(?<=)·Array.at 을 쓰지 않음. canvas roundRect 는 사파리 16부터라 if(g.roundRect) 로 막고 대신 그림. 끌기는 pointer 이벤트
- 진짜 서버 금지: 순위·꾸러미·카트 같이 하기 시험은 fakefb / fake_acct_srv 만. 이번 측정에서 크롬이 android.clients.google.com 으로 한 번 나가려다 에이전트 프록시에서 막힘(페이지 요청 아님)
- 옛 아이패드 무게: 카트(큰 경고) · 새 구역(동물 숲) 장면 · 단어 손님 40(한 번에 4마리 그대로) · 유령(조각 1~2개) → mtperf 전후 숫자, 효과 없으면 빼기
- Firebase 무료(동시 100 · 하루 360MB): 카트 같이 6명(계속 받기 1줄/방) · 블록 팡 순위(오를 때만 쓰기 · 메뉴 열 때만 읽기) · 꾸러미(30초 묶어 읽기) → 구현 때 부하를 계산하고 70% 넘으면 말하기
- 계정 기록 크기: 유령 길은 기기 칸(acct-sync.js:16 DEV 에 twghost · audit_c_pack_device_keys DEVKEY 같이). 그 밖 새 칸은 작게
- 하트 안 줄어듦 · 🪙 하루 3판 그대로(MG.DAY_PAY 3 · 새 놀이도 MG.finish 를 거침)
- 유치부 kid 타워를 어렵게 하지 않음: TW_GENTLE·TW_EASY 그대로 · kid 는 점프를 자르지 않음 · 봇 수치가 v752 보다 어려우면 안 됨
- 서버 규칙: /hy/isle/pack 새 칸 · 편지 선물(g 12자 · gs) · bp*/kt* 순위 검사를 P7 7-1 목록에 넣음. 안 올리면 조용히 401
- git: 계획 단계라 저장소를 고치지 않음(지켰음 · 만든 파일은 모두 scratchpad/b753/plan/P6 와 cur/P6 안)

</details>


<details><summary>이 단계 질문과 기본값 (14)</summary>

- **⚠️ 꼬마 카트: 옛 아이패드 흉내에서 빈 트랙이 17~19fps(30 안 됨)입니다. 그래도 만들까요?** → 기본: 만듭니다. 다만 옛 기기는 픽셀 비율 0.8 · 그리기 25개 아래 · 테두리 끔으로 하고, 학원 옛 아이패드에서 사람이 한 번 켜 볼 때까지 오락실 카트장 문에 「🧪 시험 중」을 붙입니다. 「안 됨」이면 P6-2 를 빼고 그 시간은 블록 팡·고치기에 씁니다  
  _까닭_: 지시서가 「안 되면 계획에서 멈추고 말해」라고 함. 다만 같은 흉내에서 지금 섬은 7fps, 오락실은 9~10fps 라서 카트가 2배 가벼움 → 흉내 숫자만으로는 실제 기기를 알 수 없음
- **② My Town 늘리기는 무엇을 이번에 할까요? (단어 손님은 v694 에 17마리로 이미 있고, 🚧 빈 자리 3곳은 🏗 마을 공사 자리입니다)** → 기본: ★ 네 개 — 🧱 블록 팡 · 🏎 꼬마 카트(위 답에 따라) · 🐾 단어 손님 17→40 · 🤝 다 같이 채우기(다리 놓기). 요리·물총 가게·파티는 다음  
  _까닭_: P6 전체가 약 74시간이라, 고르는 만큼 시간이 크게 달라짐
- **⑨ 다트·타워 최고 기록은 새로 시작할까요?** → 기본: 「v753 부터」 새 기록판(다트 dt3·d301 · 타워 hyeng_proto_tw3) · 예전 기록은 지우지 않고 「예전 N」으로 같이 보여 줌  
  _까닭_: 규칙이 바뀌어 점수 크기가 달라짐(다트 평균 약 275 → 190)
- **⑩ 재 보고 수수한 놀이가 많으면 어디까지 고칠까요?** → 기본: 실력 지표가 가장 낮은 4개 + 다트 · 타워. 후보 5개(볼링 · 4줄 팡 · 광산 · 그림 맞히기 · 텃밭) 시안(M-P6-12)을 미리 보여 드리고 허락을 받아 둠  
  _까닭_: 표가 나와야 정해지는데, 시안에 없는 큰 화면 변경은 멈춤 조건이라서
- **타워 모드: 지금 고르는 창에는 🟢 쉬움(kid 30층) · 🗼 도전(sky 40층) 둘뿐입니다. 지시서의 「보통·어려움」은 어떻게 할까요?** → 기본: 버튼은 둘 그대로. 🗼 도전 1~10층 = 보통 규칙(2구간마다 🚩) · 11~40층 = 어려움 규칙(10층마다 🏝 땅) · 쉬움(kid)은 손대지 않음  
  _까닭_: easy(10층)·hard(30층)는 코드에만 있음. 버튼을 4개로 늘리면 화면이 바뀌어 시안이 더 필요함
- **타워 「💎 첫 꼭대기 보상 15/12/6/4」는 지금 코드에서 🪙(×5 = 75/60/30/20)로 줍니다. 그대로 둘까요?** → 기본: 그대로(🪙) · 숫자도 그대로  
  _까닭_: 지시서에는 💎 로 적혀 있지만 v559 부터 🪙. 💎 로 바꾸면 「보석을 많이 주는 새 보상」에 걸림
- **다 같이 채우기: 🚧 빈 자리 3곳은 이미 🏗 마을 공사(🪙 보태기 · 수영장·관람차·성 놀이터)입니다. 꾸러미는 어디에 둘까요? 첫 새 구역은?** → 기본: 마을 공사는 그대로. 꾸러미는 다리 앞 3곳(북서 = 🌫 안개 섬 부서진 다리 · 남동 = 놀이 섬 남쪽 → 🏝 비밀 섬 · 남서 = 버섯·꽃 섬 남쪽 → 작은 새 섬) · 첫 새 구역 = 🌫 안개 섬 「🐾 동물 숲」(단어 손님이 모여 사는 산책 숲)  
  _까닭_: 같은 자리를 두 놀이가 같이 쓰면 섞임 · 안개 섬은 부서진 다리가 이미 보여서 「다리를 놓는다」가 자연스러움
- **③ 하루 리듬(이미 있음 · 지금 22~7시): 몇 시까지 닫을까요? 주말은? 🍳 Rosa 식당·🗼 타워(지금 22~6시)도 맞출까요?** → 기본: 22~8시 · 주말도 같게 · Rosa 식당도 닫음 · 타워는 22~6 그대로(놀이라서) · 오락실·집·산책·낚시는 열림  
  _까닭_: 지시서 기본은 22~8시, 지금 코드는 22~7시이고 Rosa 식당은 닫는 목록에서 빠져 있음
- **P6-0a 표에 실제 기록(시트 「모드 사용」 · 오락실 판 수 · 한 번 하고 안 하는 놀이)을 읽어도 될까요?** → 기본: 읽지 않음 — 봇 표만 만들고 「실제 기록은 허락 뒤」라고 적음  
  _까닭_: 지시서: 「읽기는 나에게 허락받고」
- **다트 「친구랑 같은 판」도 이번에 넣을까요?** → 기본: 이번엔 혼자 9개 + 301 + 라운드 목표까지 · 친구 판은 다음  
  _까닭_: 같이 하기 방(MG.room) 연결은 따로 시험이 필요해 시간이 2시간쯤 더 듦
- **🧱 블록 팡은 어디에 둘까요?** → 기본: 🍉 과일 가게 건물을 같이 써서 「퍼즐 가게」 메뉴에 🍉·🧱 두 칸(볼링·다트처럼) — 새 3D 건물은 짓지 않음  
  _까닭_: 옛 아이패드가 가볍고 놀이 섬 빈자리를 아낌
- **🎉 파티(고르면): 기간 · 값 · 행사 단어를 어떻게 할까요?** → 기본: 크리스마스 12/18~12/31 · 파티 옷 3 · 가구 3을 💎 30~60 · 행사 단어 6개(Santa · gift · snow · star · bell · tree)는 광장 산타 말로만(공부 화면 X) · 끝나도 「지난 파티」에서 살 수 있음  
  _까닭_: 「놓치면 손해 없음」과 「매일 뜨는 창 없음」을 지키면서 💎 를 쓰는 곳을 만들려고
- **💦 물총 가게(고르면) 값은 🪙 일까요 💎 일까요?** → 기본: 🪙(색 60 · 무늬 90 · 물 색 60 · 물보라 120)  
  _까닭_: 꾸미기만 하는 것이라 아이들이 매일 버는 🪙 로
- **다트에 원래 있던 영어 숫자 말(「triple twenty!」 읽어 주기 · 큰 영어 글)은 그대로 둘까요?** → 기본: 그대로 둠 — 새로 더하는 글(라운드 목표 · 301)은 한국어만  
  _까닭_: 「오락실 게임 속 영어 넣지 마」 원칙과 예전 기능(v638 「숫자 영어 말하기 연습」)이 부딪힘

</details>


## P7 서버(파일만)  — 약 16.5시간 · 905K 토큰

P7은 서버 두 곳(Firebase 규칙, 구글 시트 Apps Script)의 파일만 고칩니다. 콘솔에 게시하거나 배포하는 일은 사람이 합니다.
7-1: 새 칸(지금 접속 /hy/now, 선생님 말 /hy/msg, 채팅 둘이 방·편지·쉬기, 블록 팡·카트 순위, 꾸러미)의 규칙 초안을 만들었습니다. 노드로 만든 규칙 판정기 시제품으로 103가지 경우를 돌려 보니 모두 기대대로 나왔습니다. 옛 앱(v752)도 같이 돌도록 규칙을 두 단계로 나눕니다. 단계 A는 지금 올리고, 단계 B(큰 방도 3초 간격 꼭 지키기)는 2주 뒤에 올립니다.
가짜 서버의 규칙 흉내를 손으로 적지 않고, 진짜 규칙 파일을 그대로 읽는 판정기(fbrules.js)를 시험 도구로 넣습니다. 그러면 '조용히 401(쓰기 거부)'이 시험에서 바로 잡힙니다. 이 판정기는 P1보다 먼저 만들기를 권합니다.
7-2: 시트 서버 v34에 넣을 것은 관리 기록 칸(4주 흐름·지금 Stage·지난주 정답률·이번 주 틀린 단어), 선생님 말 💎+5(서버만 만들고 하루 한도), 학부모 문자 ✓ 표시 나누기, 학원 패드 채팅 스위치 고침, P4 채팅 서버입니다. 새 종류를 더하기만 하므로 옛 게임도 그대로 돕니다. 서버 시험(gs_*.js) 18개는 한 번 돌리는 데 1.35초 걸립니다.
7-3: /hy 아래에서 누구나 쓸 수 있는 칸을 21줄 표로 정리했습니다. 가장 위험한 것은 💎 선물(/hy/gift)과 명단 통째 덮어쓰기입니다. 닫는 순서는 ① 선생님 출입증부터 ⑥ 읽기 닫기까지입니다.
7-4: 올리는 순서는 규칙 게시(플레이그라운드 22개 확인) → Apps Script 새 버전 → 트리거 → v753 태그 → main 입니다.
코드를 읽다가 찾은 버그: 학원 패드 채팅 스위치(/hy/acon/pc)는 규칙에 칸이 없어 서버에 저장되지 않는데, 화면에는 「켰어요」가 뜹니다(코드로 봄 · 판정기로 확인).


<details><summary>지금 코드에서 확인한 것 (17)</summary>

- /hy 는 읽기를 누구나 할 수 있습니다(.read true). 위에서 true 이면 아래 칸에서 막을 수 없어서, 명단 /hy/roster/k 의 이름과 /hy/acct·/hy/move 의 기록 통째도 주소만 알면 누구나 읽습니다. 쓰기는 칸마다 따로 정합니다. — `server/firebase-rules.json:36-37`
- 명단(/hy/roster)은 통째로 .write true 입니다. 선생님 화면 말고 아이 기기도 저절로 새 줄(k/<id>)과 상품 사기(pz)를 씁니다. — `server/firebase-rules.json:38-40 · index.html:23474(내 명단 줄 만들기) · 24048 · 23643 · 30602(FB.once pz)`
- 💎 선물 칸(/hy/gift)은 누구나 씁니다(한 번에 g ≤ 500 · 횟수 제한 없음). 만드는 곳은 Gift.send 이고, 아이는 받은 뒤 지웁니다. 판정기로 「로그인 없이 💎500 쓰기 = 허락」을 확인했습니다. — `server/firebase-rules.json:174-181 · index.html:23535 · 23551 · 23563`
- /hy/move 와 /hy/acct 는 d 가 400만 글자 미만이면 누구나 덮어씁니다. 예전 공용 패드 옮기기·졸업과 예전 기록 맡기기에 씁니다. — `server/firebase-rules.json:182-193 · index.html:23580 · 23608 · 23628 · 23659 · acct.js:452 · 469`
- /hy/acon 은 규칙에 칸이 없습니다. 선생님 기기가 FB.update('/hy/acon',{pc})로 학원 패드 채팅을 켜면 401 로 거부됩니다. 그런데 FB 쓰기 도우미(send)는 401 이어도 오류를 던지지 않고 false 만 돌려주고, 이 반환값을 보지 않아 화면에는 「켰어요」가 뜹니다. 또 Code.gs 의 acctOn 은 acFb_ 로 /hy/acon 통째를 덮어쓰기(PUT)하거나 지워서 pc 칸도 같이 지웁니다. — `acct.js:909 · index.html:23357 FB.send · server/Code.gs:1399 acctOn · :1173 acFb_`
- 하루 기록과 놀이 칸은 모두 /hy/day/$d/$k 아래에 있고 .write true 입니다. 검사는 vc 로 시작하는 칸만 합니다. 오락실 방·순위(frW·mgg 등), My Town 자리(i5·il·vl), 서버 시계(ck), 오류 기록(er)도 여기를 씁니다. — `server/firebase-rules.json:85-104 · proto/mg-core.js:309 · proto/mg-fruit.js:22-25 · 147 · proto/house.html:2592 · 2785 · 2839 · guard.js:90`
- 계정 출입증은 Firebase 옛 방식 토큰(FB_SECRET 서명 · d={uid, dk} · 7일)입니다. 규칙은 auth.uid 와 /kdev/<uid>/<dk> 를 봅니다. 새 /hy 칸도 이 출입증으로 '자기 칸만'을 지킬 수 있습니다(chat.js:60 fb() 가 ?auth=출입증 을 붙이는 방식과 같음). — `server/Code.gs:1167 acTok_ · 1251 acWin_ · chat.js:60 · acct.js:329`
- 익명 Firebase 로그인(FB_API_KEY)은 비어 있어 꺼져 있습니다. v419 때 만든 '로그인한 기기만' 규칙 초안 firebase-rules-auth.json 은 쓰지 않고, /kacct·/kchat 도 들어 있지 않은 옛 초안입니다. — `index.html:23277 FB_API_KEY · server/firebase-rules-auth.json`
- 채팅 v752 는 PUT /kchat/a/<날>/<id> 로 글을 쓰고 3초 간격은 화면에서만 지킵니다. 규칙에 3초 칸(last)이 없습니다. 그래서 새 규칙이 last 를 꼭 요구하면 옛 앱 채팅이 막힙니다. — `chat.js:124 · server/firebase-rules.json:283-338`
- 서버 판은 SERVER_V 33 입니다. 게임 요청 종류는 doPost 한 줄 목록에 있는 것만 선생님 쪽(teacher_)으로 갑니다. 모르는 종류는 err:'type' 으로 답하므로, 새 종류를 더해도 옛 서버와 옛 게임이 깨지지 않습니다. — `server/Code.gs:83 · :134 · :135`
- 관리 기록에 쓰는 rstat_ 는 이미 이번 주·지난주·이번 달·지난달마다 아이별 한 날·푼 문제·정답률(ok)을 셉니다. 그래서 지난주 정답률은 이미 있습니다(per[1].rows[].ok). 읽는 줄도 지난달 시작 주(4주 넘게 전)부터라, 4주 흐름과 지금 Stage 는 같은 돌기 안에서 거의 공짜로 더할 수 있습니다. — `server/Code.gs:715-747 rstat_ · :1486 report_`
- 학부모 문자의 「✓ 복사함」 시각은 이 기기의 오늘 localStorage 에만 남습니다(V2K). 문자 글 자체는 시트 「주간 리포트」 탭(수식)에서 읽습니다. — `index.html:29934-29935 v2/v2Put · 30097 v2Copy · server/Code.gs:1494 report_.weekly`
- 채팅 시트 저장(chatArc_)은 1시간마다 7일 치 날마다 a·r·rep 를 통째로 다시 읽습니다. 시트 칸에 「방」이 이미 있습니다(지금은 늘 '학원 친구들'). — `server/Code.gs:1342 CH_COLS · 1353-1366 chatArc_ · 1350 chDayData_`
- 가짜 서버(fake_acct_srv.js)의 규칙 흉내는 손으로 적었습니다. /kacct·/kdev·/kchat 만 막고, /hy 는 모두 허락합니다. PATCH 는 합치지 않고 통째로 바꾸며, .sv 와 쿼리도 흉내 내지 않습니다. 이 가짜 서버를 쓰는 시험은 33개이고, 그중 24개가 FAST 에 있습니다. — `tools/tests/fake_acct_srv.js:28 allow · :46 okMain · :56 fb · :67 UrlFetchApp`
- gs 시험의 가짜 UrlFetchApp 은 주소가 '.json?auth=…(&shallow=true)' 로 끝날 때만 받습니다. 그래서 chatArc 를 새 글만 읽는 쿼리(orderBy/startAt)로 바꾸면 gs_chat748 가 401 로 깨집니다. 가짜를 함께 넓혀야 합니다. — `tools/tests/gs_chat748.js:32 · tools/tests/gs_pad749.js:29`
- 규칙이 콘솔에 안 들어가 있으면 쓰기가 401 로 조용히 버려집니다(v354 때 겪음). 관리 화면에는 /hy/day 시험 쓰기(probe)만 있고, 새 칸이 들어갔는지 확인하는 길은 없습니다. — `index.html:25345-25349 HyDay.probe`
- 서버 시험 gs_*.js 는 18개이고 run_all.py FAST 목록 밖에 따로 있습니다(node 로만 돌림). — `tools/tests/gs_*.js · tools/tests/run_all.py:19`

</details>


| 번호 | 할 일 | 시간 · 토큰 |
|---|---|---|
| 7-1a | 규칙 판정기 + 규칙 시험 + 가짜 서버가 진짜 규칙 파일을 읽게 (P1 앞으로 당기기 권함) | 3.5h · 180K |
| 7-1b | server/firebase-rules.json v753 (단계 A) + 단계 B 파일 | 1.5h · 90K |
| 7-1c | 규칙 걸림(401) 훑기 — 브라우저 시험 하나 (FAST) | 2.5h · 140K |
| 7-2a | Code.gs v34 ① 관리 기록 칸 · 선생님 말 · 학부모 문자 ✓ · /hy/acon 고침 · 출입증 r | 3h · 170K |
| 7-2b | Code.gs v34 ② 채팅 서버 (P4 api_contract 그대로 · P4 에서 하면 P7 은 확인만) | 4h · 220K |
| 7-2c | SERVER_V 34 마무리 · 옛 게임과 같이 돌기 확인 · gs 전부 | 0.5h · 30K |
| 7-3 | /hy 아래 누구나 쓰기 칸 표 + 닫는 순서 (표만 · 바로 닫지 않음) | 1h · 50K |
| 7-4 | 올리는 순서 (보고서 끝 · 사람이 함) | 0.5h · 25K |

### 7-1a 규칙 판정기 + 규칙 시험 + 가짜 서버가 진짜 규칙 파일을 읽게 (P1 앞으로 당기기 권함)

① tools/tests/fbrules.js 를 새로 만듭니다. plan/P7/fbrules_proto.js 를 옮기면 됩니다. 판정 규칙은 이렇습니다: 읽기 = 뿌리부터 그 칸까지 .read 가 하나라도 true · 쓰기 = 그 칸이나 그 위 .write 가 true · 검사 = 뿌리부터 그 칸까지, 그리고 새로 쓴 값 아래의 .validate(값이 null 이면 안 봄) · $와일드카드 · PUT / PATCH(여러 경로를 한 번에) / DELETE · {.sv:timestamp} 와 increment · 글자 함수 matches·beginsWith·contains·replace(모두 바꿈) · 식 오류는 거부. ② tools/tests/gs_rules753.js 를 새로 만듭니다. plan/P7/rules_cases.js 를 옮기되 server/firebase-rules.json 과 단계 B 파일을 직접 읽게 합니다. 지금 칸이 그대로인지(kacct rev+1 · kchat a/r/rep/on · hy vc · lot2 · build · gift · acon)와 새 칸을 합쳐 140개쯤 봅니다. ③ fake_acct_srv.js 를 고칩니다: :28 allow() 와 :46 okMain() 대신 fbrules 의 read/write 를 쓰고, :56 fb() 의 PATCH 를 합치기로 바꾸고, .sv 처리를 넣고, 쿼리(orderBy="$key" · startAt · endAt · limitToLast · shallow)를 받게 하고, 이벤트 스트림은 503 으로 답합니다(폴링으로 돌게). 환경 변수 FAKE_RULES=old 이면 예전 흉내로 돌아가게 둡니다(깨진 시험을 하나씩 비교하려고). ④ 가짜 서버를 쓰는 33개 시험을 바꾸기 전과 후로 돌려 결과가 같은지 봅니다.

- **고칠 파일**: tools/tests/fbrules.js (새) · tools/tests/gs_rules753.js (새) · tools/tests/fake_acct_srv.js
- **함수**: fake_acct_srv.js allow() · okMain() · fb() · UrlFetchApp.fetch(가짜) · fbrules.load().read/write (새)
- **새 시험**: gs_rules753.js (node · 규칙 표 140개쯤 · 1초 안)
- **넓힐 시험**: acct723 · acct726 · acct727 · acct742 · chat748 · chat751 · gem751 · pad749 · sec751 · who732 · audit_c_* 가짜 서버 쓰는 23개 (acct_mine_stuck · acct_no_move_ask · acon_offline_unlock · acts_double_dev · approve_lost_relogin · bind_before_ask · chip_gone_reopen · first_fail_nosave · guest_nick_bind · kicked_dev_stuck · kn …
- **예상**: 3.5시간 · 180K 토큰 · **나누기**: 하위 1 = fbrules.js + gs_rules753.js (노드만 · 약 1.5시간). 하위 2 = 하위 1 이 끝난 뒤 fake_acct_srv.js 를 바꾸고 33개를 HY_WORKERS=2 로 전후 돌림. chat748 한 번이 94초였으므로 30~50분 걸림. 깨진 것은 FAKE_RULES=old 와 비교합니다.
- **조심할 것**: 판정기의 해석이 실제 Firebase 와 다를 수 있습니다(다중 경로 PATCH 의 newData · .sv 와 now 가 같은지 · 아래 칸 .write 를 안 보는 것). 그래서 사람이 플레이그라운드 22개(plan/P7/playground_checks.tsv)로 확인합니다. 예전 손흉내가 허락하던 것에 기대던 시험이 깨질 수 있는데, 지금 /hy 는 시험에서 거의 HY_FB_LOCAL(기기 안 흉내)이라 영향은 작을 것입니다(짐작).

### 7-1b server/firebase-rules.json v753 (단계 A) + 단계 B 파일

plan/P7/rules753_draft.json 의 새 칸을 server/firebase-rules.json 에 넣습니다(build_draft.py 가 만든 그대로 · 칸 이름은 (안)). 넣을 칸은 이렇습니다. /hy/now/$k: 로그인한 아이 자기 칸만 · 칸 n t r w m d q tot ok ng h x{w,a,k} p f sc li at · 모르는 칸 거부 · 지우기 허락. /hy/msg/$k/$id: 만들기는 Code.gs 만 · 받은 아이는 지우기만. /hy/rv/$v: 'r753' 만 씀(관리 화면이 규칙이 들어갔는지 확인). /hy/day/$d/$k 검사에 블록 팡·카트 순위 줄(bpD·bpW·bpM·kt1~3 + D·W·M·A: 집 코드 · n ≤12 · s 0~9999999 · at)을 덧붙임. /hy/isle/pack/$s: by/$c 는 넣기만 하고 줄이기·지우기는 거부 · done 은 한 번만. /kchat: a 의 쓰기에 🔇 쉬기를 더하고 3초 간격(last)은 단계 A 라 아직 안 쓴 앱도 허락 · d·dr·dk·dl(둘이 방 · 둘 다 좋아요 · 둘만 읽기) · m·mr(편지 100자 · 거르기 정규식 · 받은 아이만 읽기·지우기) · cu(집 코드 주인 · 처음 쓴 아이) · last(3초) · mute(내 것만 읽기) · cfg(로그인 읽기 · 쓰기는 Code.gs). 단계 B 는 server/firebase-rules-753b.json(새)에 둡니다: /kchat/a 도 3초를 꼭 지키고 큰 방 거르기 정규식을 넣음. 칸 이름은 P1·P4·P6 구현이 끝난 뒤 한 번에 맞추고, 그때 gs_rules753 를 다시 돌립니다. 단어 손님은 규칙이 필요 없습니다(내 기기·/kacct 기록). 친구 섬에 보이게 할 때만 /hy/life/h/<코드>.wg 에 크기 검사 한 줄을 더합니다. 녹음은 ⑤ 기본(저장소 파일)이면 규칙이 없습니다. Firebase 를 고르면 /hy/ph/$s 에 쓰기 칸 없이 Code.gs 만 씁니다.

- **고칠 파일**: server/firebase-rules.json · server/firebase-rules-753b.json (새)
- **함수**: (규칙) hy.now · hy.msg · hy.rv · hy.day.$d.$k(.validate) · hy.isle.pack · kchat.a(.write) · kchat.d/dr/dk/dl/m/mr/cu/last/mute/cfg
- **새 시험**: 
- **넓힐 시험**: gs_rules753.js (칸 이름 확정 뒤 · 단계 A/B 둘 다)
- **예상**: 1.5시간 · 90K 토큰 · **나누기**: 하위 1 명이 합니다. P1·P4·P6 의 칸 이름이 정해진 뒤에(그 단계 하위가 이 파일에 직접 손대지 말고 P7 에 이름만 넘김) 합니다.
- **조심할 것**: 규칙 파일은 15KB 에서 29KB 로 커집니다(한도 256KB 안). /hy 는 읽기가 누구나라서 /hy/now·/hy/msg 도 누구나 읽습니다. 그래서 개인정보 칸은 $other false 로 막습니다. 단계 A 에서는 last 를 일부러 안 쓰는 조작 앱이 3초 간격을 건너뛸 수 있습니다(2주 한정).

### 7-1c 규칙 걸림(401) 훑기 — 브라우저 시험 하나 (FAST)

tools/tests/rules753.py 를 새로 만듭니다. fake_acct_srv 로 Firebase 전부(/hy · /kchat · /kacct · /kdev)를 판정기를 거쳐 보냅니다(HY_FB_LOCAL 을 쓰지 않음). 로그인 아이 A·B 와 선생님으로 다음을 해 봅니다: Daily 30 Stage 하나(지금 접속 줄 쓰기 · 나가면 지움) → My Town 들어갔다 나오기 → 채팅 큰 방·편지·둘이 방 → 블록 팡 한 판 순위 → 꾸러미 넣기 → 관리 화면 🟢 지금 접속 · 💬 말 보내기(Code.gs nowMsg) → 아이가 받고 지움. 기대 결과: 401 이 7-3 표에서 이미 아는 것 말고는 0 개. 끝에 401 목록을 출력합니다. 죽은 프록시를 쓰고 서비스 워커는 막습니다.

- **고칠 파일**: tools/tests/rules753.py (새) · tools/tests/run_all.py (FAST 에 넣기)
- **함수**: (시험) wire 를 acct723.wire 에서 넓힘 — /hy 도 fake 로
- **새 시험**: rules753.py
- **예상**: 2.5시간 · 140K 토큰 · **나누기**: 하위 1 명이 맡고 P1·P4·P6 기능이 들어간 뒤 P7 끝에 합니다. 브라우저 시험이라 한 번에 하나만 돌립니다.
- **조심할 것**: 게임 기능이 다 들어가야 끝까지 볼 수 있습니다. 가짜 서버가 이벤트 스트림을 못 주니 폴링으로 돌아 느릴 수 있습니다(시험 한계 120~200초 · 짐작).

### 7-2a Code.gs v34 ① 관리 기록 칸 · 선생님 말 · 학부모 문자 ✓ · /hy/acon 고침 · 출입증 r

① SERVER_V 를 34 로 올리고(:83) 바로 아래에 주석 한 줄을 답니다. doPost 목록(:134)에 "nowMsg","pmMark","chatCfg","chatMute","chatRep","chatRepOk" 를 더합니다. ② rstat_(:715)의 같은 줄 돌기 안에서 아이마다 다음을 모읍니다: st = 가장 최근 오늘의 30 줄의 [단어장(set), 단계(stage), 때] · w4 = 이번 주를 포함한 4주 [한 날, 푼 문제, 정답률%, 끝까지 푼 판] · mw = 이번 주 틀린 단어(miss 칸) 많은 것 5개 · t = 반(계정 탭의 tag→t · chUsers_ :1349 와 같은 읽기 한 번). 이것을 out.w4={ws:[4주 시작 날], rows:[{n,g,tag,t,w,st,mw}]} 로 내보냅니다. 예전 out.per 는 그대로 둡니다(옛 관리 화면이 안 깨지게). 지난주 정답률은 이미 있는 per[1].rows[].ok 이고 w4 에도 같이 넣습니다. ③ teacher_(:1072)에 nowMsg 를 넣습니다: 받는 값 {uid(/^k_\w{6,40}$/ · 계정 탭에 있는 아이), e(clap|tip|hand|moon), g(0|5)} · 같은 아이는 60초에 1번 · 💎는 한 아이 하루 3번(💎15)까지(CacheService · 정할 것) · acFb_ 로 /hy/msg/<uid>/<id>={e,g,at,by:'t'} 를 씀. ④ pmMark {k, on}: 스크립트 속성 PM_MARK 에 이번 주와 지난주만 {주:{아이:시각}} 으로 남기고, report_(:1486) 답에 pm 으로 줍니다. ⑤ acFbPatch_ 를 새로 만듭니다(acFb_ :1173 옆 · method patch). acctOn(:1399)은 PATCH {on,at} 로 바꾸고, 끌 때는 {on:null, at:null} 로 보내 pc 를 지우지 않습니다. ⑥ acTok_(:1167)의 d 에 r(명단 번호)을 더합니다. 이번에는 규칙이 쓰지 않고 7-3 ③을 준비해 둡니다. acWin_(:1251)과 로그인 경로에서 a.rid 를 넘깁니다. 시트 칸(COLS)은 바꾸지 않습니다.

- **고칠 파일**: server/Code.gs
- **함수**: SERVER_V(:83) · doPost(:121 · 목록 :134) · rstat_(:715) · report_(:1486) · teacher_(:1072) nowMsg · pmMark · acTok_(:1167) · acWin_(:1251) · acFb_(:1173) + acFbPatch_(새) · acctT_ acctOn(:1399)
- **새 시험**: gs_srv753.js — w4·st·mw·t 모양 · 예전 per 그대로 · nowMsg 한도(60초·하루 3번)와 나쁜 uid·e 막기 · pmMark 주 넘김 · acctOn 뒤 pc 남음 · 출입증 d.r · 열쇠 없으면 badkey
- **넓힐 시험**: gs_today667.js (rk.per 그대로) · gs_pad749.js (acctOn PATCH) · gs_acct723.js (출입증 d 에 r · 예전 uid·dk 그대로)
- **예상**: 3시간 · 170K 토큰 · **나누기**: Code.gs 는 한 번에 한 하위만 고칩니다(7-2a → 7-2b 차례로 · 같은 파일 충돌을 피하려고). 시험 gs_srv753 은 다른 하위가 먼저 써 두어도 됩니다.
- **조심할 것**: report_ 가 느려질 수 있습니다. 계정 탭을 한 번 더 읽지만 줄 돌기는 같으므로 늘어나는 것은 작을 것입니다(짐작). 실제 Apps Script 시간은 사람이 배포한 뒤 관리 화면에서 봅니다. 💎 를 주는 새 길이므로 하루 한도를 꼭 둡니다(사용자 원칙: 보석을 많이 주는 새 보상 금지).

### 7-2b Code.gs v34 ② 채팅 서버 (P4 api_contract 그대로 · P4 에서 하면 P7 은 확인만)

chatT_(:1372)에 다음을 넣습니다. chatCfg {cl?, pc?}: acFbPatch_ 로 /kchat/cfg 를 쓰고, pc 는 /hy/acon/pc 에도 같이 씁니다(v751·752 패드가 읽음). chatMute {uid, min:10|'day'|0}: /kchat/mute/<uid> = 끝 시각(오늘이면 한국 자정). chatRep: 7일 안에 처리 안 한 🚩. chatRepOk {day,key,how}: /kchat/rok. chatGet: kind a(기본 · 지금과 똑같음) | d | m. chatDel: kind·pair·to. chatArc_(:1353)는 다음처럼 바꿉니다: 날마다 통째로 읽던 것을 새 글만(orderBy="$key"&startAt=마지막 id) 읽기 · 둘이 방은 /kchat/dl 을 한 번 읽고 바뀐 방만 · 편지 /kchat/m · 시트 「채팅 YYYY-MM」의 방 칸(👫 토토·콩콩 / 📮 토토→콩콩) · 7일 지난 것은 shallow 로 찾아 지움 · 같은 1시간 트리거에서 /hy/now 의 6시간 지난 줄과 /hy/msg 의 3일 지난 것을 지움. chFbKeys_(:1345)와 acFbGet_(:1176)에 쿼리를 붙이는 길을 만듭니다. 공용 가짜 tools/tests/gs_fake.js(시트 · PATCH · 쿼리 · .sv)를 만들고, gs_chat748.js:32 와 gs_pad749.js:29 의 가짜 UrlFetchApp 정규식을 넓힙니다.

- **고칠 파일**: server/Code.gs · tools/tests/gs_fake.js (새) · tools/tests/gs_chat748.js · tools/tests/gs_pad749.js
- **함수**: chatT_(:1372) chatCfg · chatMute · chatRep · chatRepOk · chatGet · chatDel · chatArc_(:1353) · chDayData_(:1350) · chFbKeys_(:1345) · acFbGet_(:1176) · chatArcRun(:1367) (청소 더함)
- **새 시험**: gs_chat753.js — 쉬기 시각(10분·오늘) · cfg 병합(pc 두 곳) · 🚩 목록과 처리 · 둘이 방·편지 시트 줄(방 칸) · 두 번 돌려도 같은 줄이 안 늘어남 · 새 글만 읽음(UrlFetch 수) · 7일 지움 · /hy/now 6시간 · /hy/msg 3일 청소
- **넓힐 시험**: gs_chat748.js (가짜 쿼리 · 기존 33개 그대로 통과) · gs_pad749.js
- **예상**: 4시간 · 220K 토큰 · **나누기**: P4 단계 하위가 클라이언트(chat.js)와 같이 만들기를 권합니다(시험 chat753 이 진짜 Code.gs 로 돌기 때문). 그렇게 하면 P7 은 이 칸들이 7-2a 와 합쳐졌는지만 확인합니다(0.5시간 · 30k).
- **조심할 것**: 1시간마다 UrlFetch 가 둘이 방 수만큼 늡니다(방 30개면 60번쯤 → 하루 1,440번 · 무료 한도 20,000 안 · 짐작). 트리거 한 번 시간도 늘어납니다(10~20초 · 짐작).

### 7-2c SERVER_V 34 마무리 · 옛 게임과 같이 돌기 확인 · gs 전부

Code.gs 머리 주석(:1~24)에 v34 한 줄을 넣습니다. 옛 게임과 같이 도는지 셋을 확인합니다: ① 예전 종류의 요청·답 칸이 그대로인지(새 칸만 더함) ② 시트 COLS 가 그대로인지 ③ 관리 화면은 srv.v>=34 일 때만 새 칸을 보여 주는지(P1 이 함 · 옛 서버면 「서버를 v34 로」 안내를 한 곳에 한 번만 · 1-7 버그와 같이). 그다음 gs_*.js 를 전부 돌립니다(지금 18개 + 새 gs_rules753·gs_srv753·gs_chat753 = 21개 · 2초 안).

- **고칠 파일**: server/Code.gs · tools/tests/gs_*.js
- **함수**: (머리 주석) · 모든 doPost 종류
- **새 시험**: 
- **넓힐 시험**: gs_*.js 전부 (for f in tools/tests/gs_*.js; do node $f; done)
- **예상**: 0.5시간 · 30K 토큰 · **나누기**: 책임자나 하위 1 명이 합니다.
- **조심할 것**: 시간 트리거는 '저장한 최신 코드'로 도는 것으로 압니다(짐작 · 문서로 확인 필요). 그렇다면 붙여 넣고 저장하는 순간 배포 전이라도 새 chatArc 가 돕니다. 그래서 7-4 ② 를 한 번에 끝내야 합니다.

### 7-3 /hy 아래 누구나 쓰기 칸 표 + 닫는 순서 (표만 · 바로 닫지 않음)

plan/P7/open_write_table.tsv(21줄: 경로 · 지금 규칙 · 누가 씀(파일:줄) · 위험 · 닫는 방법 · 순서)를 보고서(tools/audit/BIG753_<날짜>.md)의 한 절로 옮깁니다. 닫는 순서는 이렇습니다. ① 선생님만 쓰는 칸(gift · roster 대부분 · boss · exam open/hist · hw/cur · pads): Code.gs 가 선생님 열쇠를 확인한 뒤 선생님 출입증(tch:true · acTok_ 와 같은 꼴)을 주고, 규칙은 auth.tch === true. 아이 쪽 영향이 없어 가장 먼저 할 수 있습니다(다음 버전). ② 출입증에 명단 번호 r 넣기(이번 v753 에 미리 · 7일이면 모두 바뀜). ③ 명단 번호 칸(dmg · exam/res · hw/res · cheer · day/<날>/<아이>)은 auth.r === $k. ④ My Town 집 코드 칸(life · isle · day 의 코드 칸)은 집 코드 주인 표를 1~2주 채운 뒤. ⑤ 예전 공용 패드 칸(move · acct · pads · life/sv)은 계정 없는 아이가 0명이 되면 칸째 뺌(⑥). ⑥ 읽기 닫기(/hy .read 를 칸마다로) · raids/battle. 단계마다 '출입증을 붙이는 앱 먼저 → 1주 이상 오류 기록 보기 → 규칙 게시' 순서입니다. /hy/acon 은 닫기가 아니라 버그라서 이번에 7-2a·7-2b 로 고칩니다.

- **고칠 파일**: tools/audit/BIG753_<날짜>.md (보고서 절)
- **함수**: 
- **새 시험**: 
- **넓힐 시험**: gs_rules753.js 에 「지금 열린 칸」을 '알고 있음'으로 적어 둠(gift · roster · move · acct)
- **예상**: 1시간 · 50K 토큰 · **나누기**: 책임자가 보고서를 쓸 때 합니다.
- **조심할 것**: /hy/roster/k 의 실제 아이 이름이 누구나 읽을 수 있습니다. 이번에는 표에만 적습니다(⑦ 기본).

### 7-4 올리는 순서 (보고서 끝 · 사람이 함)

① Firebase 콘솔 → Realtime Database → 규칙에 server/firebase-rules.json(단계 A)을 붙여 넣고 → 규칙 플레이그라운드에서 plan/P7/playground_checks.tsv 22개를 확인 → 게시. 관리 화면 ⚙️ 서버 카드에서 '규칙 r753 ✓'(/hy/rv/r753 시험 쓰기)를 봅니다. 예전 규칙(v752 파일)은 되돌리기용으로 git 에 있습니다. ② Apps Script 편집기에 Code.gs 를 붙여 넣고 저장 → 배포 관리 → ✏️ → 버전 「새 버전」 → 배포(배포 ID 그대로 · 「새 배포」 아님) → 관리 화면에서 '시트 서버 v34 ✓'. ③ chatSetup 트리거: 이미 켜져 있으면 새 코드로 돌고, 새 권한도 묻지 않습니다(새 서비스를 안 씀 · 짐작). 꺼져 있으면 편집기에서 chatSetup 을 실행해 권한을 허락합니다(사용자). ④ git 태그 v753 push → jsDelivr 미러(P0-1)가 @v753 을 받는지 확인. ⑤ main push. ⑥ 2주 뒤 v752 이하 기기가 0 이면 단계 B(server/firebase-rules-753b.json)를 게시합니다. 비밀 값(FB_SECRET · ADMIN_KEY · ACCT_PEPPER · ADMIN_DEV · 스크립트 속성)은 「있다」고만 쓰고, 새로 필요한 비밀은 없습니다.

- **고칠 파일**: tools/audit/BIG753_<날짜>.md (보고서 끝)
- **함수**: 
- **새 시험**: 
- **예상**: 0.5시간 · 25K 토큰 · **나누기**: 책임자가 합니다.
- **조심할 것**: main 을 규칙보다 먼저 올리면 새 칸 쓰기가 조용히 401 로 버려집니다(v354). 태그보다 main 을 먼저 올리면 jsDelivr 가 404 를 내고 깃허브로만 받아 느립니다(동작은 함).

<details><summary>잰 것 (7)</summary>

- **서버 시험 gs_*.js 전부(지금 18개) 한 번 도는 시간** — 모두 통과(rc=0 · 확인 줄 OK 359개 · BAD 0). 모두 합쳐 1.35초(파일 하나 0.04~0.08초)
- **v753 규칙 초안이 맞게 허락·거부하는지** — ALL OK 103/103 · 0.04초 (plan/P7/rules_cases.out.txt)
- **지금 규칙의 빈틈과 버그 재현** — /hy/acon {pc:1} 선생님 기기 쓰기(로그인 없음) = 거부 → 학원 패드 채팅 스위치가 서버에 안 남음 · 로그인 없이 /hy/gift 💎500 = 허락 · /hy/move 아무나 덮기 = 허락 · /hy/now·/hy/msg = 거부(칸 없음 → 새 앱만 먼저 나가면 조용히 401)
- **가짜 서버를 쓰는 브라우저 시험 하나의 시간 (판정기로 바꾼 뒤 다시 돌릴 33개를 어림하려고)** — 94초 · ALL OK → 33개면 2개씩 30~50분쯤(어림)
- **규칙 파일 크기** — 지금 15,371B → 초안 A 29,064B · 단계 B 29,528B (Firebase 한도 256KB 안)
- **게임 코드의 Firebase 부르는 곳** — FB 도우미 부름 217곳 · 그중 쓰기 157곳(raids·battle 포함). /hy 쓰기 칸 종류는 open_write_table.tsv 21줄로 묶음
- **지금 접속(/hy/now) 부하 (P1 계산을 다시 돌림)** — 한 줄 99~203B · 40명·6시간·선생님 기기 2대 = 하루 19.4MB (무료 360MB 의 5.4%). P7 몫(1시간마다 /hy/now 청소 읽기)은 하루 0.2MB 쯤(어림). chatArc 를 새 글만 읽게 하면 하루 9.48MB → 0.31MB (P4 load_est.json)

</details>


<details><summary>규칙과 부딪힐 수 있는 것 (14)</summary>

- 진짜 서버에 쓰지 않습니다. 규칙은 판정기와 가짜 서버로만 보고, 플레이그라운드 확인·게시·Apps Script 배포·트리거 권한은 사람이 합니다. 시험 계정 하나는 별명으로 선생님이 만듭니다.
- 비밀 값(FB_SECRET · ADMIN_KEY · ACCT_PEPPER · ADMIN_DEV · 스크립트 속성)은 「있다」고만 씁니다. fake 의 'TESTSECRET'·'SECRET' 은 시험용 가짜입니다. 새로 필요한 비밀은 없습니다.
- /hy 는 읽기가 누구나이고 아래에서 못 막습니다. 그래서 /hy/now·/hy/msg 에 실명이나 자유 글이 들어가지 않게 $other false 로 칸을 막습니다(n 은 게임 이름 · x 는 막힌 단어와 고른 답만).
- 💎 를 주는 새 길(/hy/msg)은 Code.gs 만 만들고 하루 한도를 둡니다. 이것이 '보석을 많이 주는 새 보상 금지'에 걸리지 않게 하는 장치입니다.
- 규칙 게시 전에 새 앱(main)이 나가면 새 칸 쓰기가 조용히 401 이 됩니다(v354). 순서를 ① 규칙 → ② Code.gs → ④ 태그 → ⑤ main 으로 지키고, 관리 화면의 /hy/rv 확인을 둡니다.
- 채팅 단계 A 에는 3초 간격 빈틈이 있습니다(last 를 안 쓰는 조작 앱). 2주 한정이고, 단계 B 에서 닫습니다.
- 판정기는 실제 Firebase 를 흉내 낸 것이라 다를 수 있습니다(다중 경로 PATCH 의 newData · .sv 와 now · 아래 칸 .write). 그래서 플레이그라운드 22개를 사람이 꼭 확인합니다.
- Firebase 규칙 정규식에는 뒤보기((?<=))를 쓰지 않습니다. 거르기 정규식은 P4 의 rules_regex_draft.txt 를 그대로 씁니다.
- 아이 실명: /hy/roster/k 에 실명이 공개로 읽히는 문제는 이번에는 표에만 적습니다(⑦). 시험·시안에는 지어낸 별명만 씁니다(토토·콩콩·마루…).
- Code.gs 를 고치면 gs_*.js 를 모두 돌립니다(지시서 3절). gs_chat748·gs_pad749 의 가짜 UrlFetchApp 이 쿼리를 401 로 막으므로 같이 넓혀야 합니다.
- Apps Script 시간 트리거는 저장한 최신 코드로 돈다고 압니다(짐작). 붙여 넣기·저장·새 버전 배포를 한 번에 해야 합니다.
- main push · 태그 push · 규칙 게시 · 배포는 하지 않습니다(책임자와 사람).
- 꾸러미(/hy/isle/pack)는 줄이기·지우기는 막지만, 다른 아이 칸 덮어쓰기는 지금 /hy/isle 처럼 열려 있습니다(로그인 없음 → 7-3 ④).
- 집 코드 주인(/kchat/cu)은 처음 쓴 아이가 차지합니다. 남의 코드를 먼저 차지할 수 있지만, 둘이 방은 양쪽 「좋아요」가 있어야 열리므로 피해는 작습니다. 화면 이름은 글의 n 대신 계정 친구 목록에서 보여 주기를 권합니다(P4).

</details>


<details><summary>이 단계 질문과 기본값 (11)</summary>

- **⑦ /hy 보안 닫기를 이번에 같이 할까요, 다음에 할까요?** → 기본: 이번에는 순서표만 만듭니다. 다만 학원 패드 채팅 스위치(/hy/acon/pc)는 닫기가 아니라 버그라서 이번에 Code.gs 로 고칩니다. 가장 위험한 💎 선물(/hy/gift)과 명단은 다음 버전(v754)에 ① 선생님 출입증으로 가장 먼저 닫습니다.  
  _까닭_: 닫으려면 아이·선생님 앱이 출입증을 붙여서 먼저 나가 있어야 합니다. 그래서 한 버전 안에 규칙까지 바꾸면 옛 앱이 막힙니다.
- **⑤ 파닉스 녹음은 어디에 둘까요?** → 기본: 저장소 파일 audio/ph/* 로 둡니다. 그러면 규칙도 Code.gs 도 필요 없습니다. Firebase 를 고르면 /hy/ph/<소리> 에 Code.gs(선생님 열쇠)만 쓰고, 67개 × 10KB ≈ 0.7MB 를 기기마다 처음 한 번 받습니다.  
  _까닭_: Firebase 로 하면 규칙 칸과 Code.gs 종류(phSave)가 늘고, 하루 다운로드도 늘어납니다.
- **🟢 지금 접속(/hy/now)에 계정 없는 아이(예전 공용 패드)도 보여야 하나요?** → 기본: 계정 있는 아이만 보입니다(규칙 = 로그인한 아이 자기 칸만). 계정 없는 아이는 👥 계정 관리의 「계정 없음」 표시로 봅니다.  
  _까닭_: 로그인 없이 쓰게 열면 누구나 남의 줄을 덮을 수 있습니다. 반대로 계정만 받으면 계정 없는 아이가 화면에서 빠집니다.
- **선생님 💬 정해진 말에 붙는 💎+5 를 하루에 몇 번까지 줄까요?** → 기본: 한 아이에게 하루 3번(💎15)까지, 같은 아이에게는 1분에 1번까지 줍니다. 💎 없는 말(👏💡🙋🌙)은 1분에 1번만 지킵니다.  
  _까닭_: 사용자 원칙이 '보석을 많이 주는 새 보상 금지'입니다. 서버(Code.gs)가 한도를 지켜야 조작된 앱으로도 못 늘립니다.
- **학부모 문자의 「✓ 복사함」 시각을 선생님 기기끼리 나눌까요?** → 기본: 나눕니다. Code.gs pmMark 로 이번 주와 지난주만 스크립트 속성에 남깁니다.  
  _까닭_: 지금은 이 기기의 오늘에만 남아서 PC 와 휴대폰을 같이 쓰면 남은 수가 안 맞습니다.
- **편지·둘이 방 글을 시트에 둘 때 탭을 따로 만들까요?** → 기본: 같은 「채팅 YYYY-MM」 탭에 두고 「방」 칸에 👫 토토·콩콩 / 📮 토토→콩콩 으로 구별합니다(P4 계약과 같음).  
  _까닭_: 지시서는 '편지 시트'라고 했고, P4 는 같은 탭으로 정했습니다. 탭을 나누면 Code.gs 와 시험이 조금 늘어납니다.
- **채팅 규칙 단계 B(큰 방도 3초 간격 꼭 지키기 · 거르기 정규식)는 언제 올릴까요?** → 기본: v753 을 올리고 2주 뒤에 올립니다. v752 이하 기기가 0 일 때(오류 기록과 친구 상태의 버전으로 확인)입니다.  
  _까닭_: 단계 B 를 바로 올리면 아직 새 버전을 안 받은 아이의 채팅이 막힙니다(v752 는 last 를 안 씀).
- **규칙 판정기(7-1a)를 P1 앞으로 당길까요?** → 기본: 당깁니다. P0 끝이나 P1 시작 전에 만듭니다.  
  _까닭_: P1·P4·P6 이 새 칸을 쓸 때 시험에서 바로 401 을 잡을 수 있습니다. 끝에 몰아서 하면 고칠 곳이 한꺼번에 나옵니다.
- **출입증(토큰)에 명단 번호 r 을 이번에 미리 넣을까요?** → 기본: 넣습니다. 이번에는 쓰지 않고, 다음 '자기 칸만' 닫기를 준비해 둡니다.  
  _까닭_: 출입증은 7일마다 새로 나옵니다. 미리 넣어 두면 닫을 때 기다릴 필요가 없습니다.
- **수업 중 채팅 잠금을 규칙(서버)으로도 막을까요?** → 기본: 화면에서만 막습니다. 🔇 쉬기(mute)만 규칙으로도 막습니다.  
  _까닭_: 규칙으로 막으려면 출입증에 반을 넣어야 하는데, 반이 바뀌면 7일 동안 틀립니다. 또 수업 반 표시(/hy/roster/now)는 지금 누구나 바꿀 수 있습니다.
- **⑧ Firebase 요금제** → 기본: 무료 그대로 갑니다. P7 몫(청소 읽기 0.2MB/일 · chatArc 9.48 → 0.31MB/일)은 오히려 줄입니다. 전체 합(P1·P3·P4·P6)이 한도의 70% 를 넘으면 말합니다.  
  _까닭_: 지시서 ⑧

</details>


---
합계(P0~P7 · 계획 담당 짐작): 약 321.5시간 · 41,855K 토큰 (P8 마지막 점검 별도)
