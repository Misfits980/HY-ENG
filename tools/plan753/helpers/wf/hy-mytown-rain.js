export const meta = {
  name: 'hy-mytown-rain',
  description: 'HY ENG My Town 비 — 화면 줄무늬 대신 3D 빗줄기·튀는 물방울·물결 시제품을 진짜 섬에 얹어 전후 사진·움직이는 그림·부하 숫자로 → 점검 → 다듬기',
  phases: [{ title: 'Proto' }, { title: 'Review' }, { title: 'Polish' }],
}
const R = '/home/user/HY-ENG'
const S = '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad'
const W = S + '/b753/rain'
const LOCK = S + '/b753/3d.lock'
const RULES = `
지켜야 할 것(어기면 멈추고 돌려줘):
- 저장소(${R}, .wt/*) 파일을 고치지 마 · git 쓰지 마(읽기만). 모든 작업 파일은 ${W}/ 아래. 시제품은 페이지 안에 덧붙이는 스크립트(page.add_script_tag / evaluate)로만.
- 브라우저는 늘 죽은 프록시 proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"} · service_workers="block". 진짜 서버에 쓰지 마. (tools/tests/harness.py 를 import 하면 죽은 프록시가 걸림 — 그 도우미를 써도 됨.)
- 진짜 3D(섬)는 반드시 \`flock ${LOCK} <명령>\` 으로 감싸고 끝나면 브라우저를 닫아(P3 시험 · 시안 담당과 같이 쓰는 잠금 · 줄이 길 수 있음).
- 아이 이름은 지어낸 별명(토토·별사탕·콩콩·몽글·뭉치·젤리·쿠키·마루·포포·방울)만.
- 옛 아이패드(사파리 15 · WebGL 이 약함)에서 돌아야 한다: :has() · color-mix() · structuredClone · (?<= · Array.at · findLast · Object.hasOwn · roundRect 금지. 지금 three.js 판과 렌더러(WebGL1/2)를 먼저 확인하고 그 안에서만.
- 무서운 폭풍 · 번개 소리 같은 것은 넣지 마(아이들 · 차분하고 포근한 비).
`
const PROTO = `너는 HY ENG(학원 아이들 영어 게임) My Town(3D 섬, proto/house.html + proto/isle*.js, three.js) 의 비 효과를 다시 만드는 시제품 담당이다.
사용자 말: 「마이타운 날씨 비 올 때 진짜 그냥 줄 쫙쫙 그어버리는 거 같아」.
지금 구현(책임자가 본 것): proto/house.html CSS #rain = 화면 전체에 repeating-linear-gradient(104deg) 사선 줄무늬를 깔고 background-position 만 움직임(rainA .45s) — 3D 와 상관없는 줄무늬. 비 여부는 rainy()(3시간마다 28%, wxForce 로 강제 가능), envApply() 가 body.rain 을 켬(밖 장소일 때만), townEnv(out,ti,rn) 가 하늘색만 회색으로 섞음. 가볍게 모드: LITE · PLV() · LO() · GUARD.lv(proto/guard.js) · OLDDEV(사파리 15 이하 = 2단계).
${RULES}
이어서 하기: 앞 시도가 사용 한도로 끊겼다. ${W}/ 에 앞 시도가 남긴 프레임 · 스크립트가 있을 수 있다 — 먼저 보고 쓸 만한 것은 살려 이어서 해.
할 일:
1) 먼저 지금 비를 진짜 3D 섬(마당 · 마을 · 섬 광장)에서 휴대폰 390×844 · 패드 820×1180 으로 찍고(wxForce 로 비 켜기), 2초짜리 움직이는 그림(프레임 24장 안팎 → PIL 로 움직이는 webp, 폭 480)도 만든다. 앞 시안 스크립트 ${S}/b753/mock/X3MI/py/isle3.py · ${S}/b753/mock/X3P1/x1e.py 가 섬을 여는 법을 보여 준다. scene · camera · renderer 에 닿는 길(전역 · HOUSE · 내부 변수)을 찾아 적어.
2) 새 비 시제품 ${W}/rain753.js 를 만든다 — 나중에 proto/ 에 새 파일 하나로 넣을 수 있게, house.html 쪽 고침은 몇 줄이면 되게(붙이는 자리를 주석으로):
   - 화면 줄무늬 대신 **3D 세계 속 빗줄기**: 카메라 둘레 상자 안에서 떨어지는 가는 줄(길이 · 투명도 · 빠르기가 조금씩 다름, 살짝 바람 기울기, 원근 · 안개에 맞춤). 그리기 한 번(한 개의 LineSegments 또는 InstancedMesh/점 셰이더), 움직임은 셰이더 시간 값으로 → 매 프레임 JS 일 거의 0.
   - **바닥에 튀는 물방울**: 캐릭터 둘레 땅에 작은 왕관/점 튀김(묶음 40개 안팎 재사용), **물(바다 · 연못 · 호수) 위 동그란 물결**.
   - 분위기: 하늘 · 빛 조금 어둡게(지금 townEnv 를 살리되), 화면은 줄무늬 대신 아주 옅은 차가운 색 + 가장자리 살짝 어둑하게(#tint 처럼). 비 오는 동안 구름을 조금 더 짙게.
   - 가볍게 단계마다 양 줄이기(예: 0단계 1200줄 · 1단계 700 · 2단계 350 · 튀김은 2단계에서 끔) · prefers-reduced-motion 이면 아주 옅게. 실내 · 탑에서는 안 보임. 비가 시작 · 끝날 때 2초 동안 서서히.
   - 아이들 눈에 「진짜 비가 오네!」 하고 보이되 포근하게.
3) 진짜 섬에 덧붙여 1) 과 같은 자리 · 같은 크기로 「지금 | 새 비」 를 찍고, 움직이는 그림도 같은 길이로.
4) 숫자: 그리기 횟수(renderer.info.render.calls) · 삼각형 수 · 프레임마다 JS 시간(새 비 update 만) · 소프트웨어 렌더(swiftshader) 프레임 시간 전/후(참고용) · 메모리(geometry/texture 수). LITE 2단계 흉내로도 한 번.
5) 결과 장 ${W}/rain_sheet.png(폭 2400 · 맨 위 제목 「My Town 비 — 지금 | 새 비」 · 휴대폰 줄 · 패드 줄 · 칸 아래 짧은 설명 · 설명 글엔 이모지 없이)와 움직이는 그림 ${W}/rain_now_390.webp · rain_new_390.webp · rain_now_820.webp · rain_new_820.webp. 다 만든 뒤 Read 로 직접 보고 확인.
돌려줄 것: 한국어. 무엇을 어떻게 만들었는지, 파일 경로들, 숫자 표, 넣을 때 house.html 에서 바꿀 줄(함수 이름), 남은 아쉬운 점.`
const REVIEW = (p) => `HY ENG My Town 비 시제품을 점검해. 시제품 담당 보고:\n${p}\n
${RULES}
${W}/rain_sheet.png 와 움직이는 그림들(webp 는 PIL 로 프레임 몇 장을 PNG 로 뽑아 Read)과 ${W}/rain753.js 코드를 직접 본다. 볼 것:
- 사용자 불만(「줄 쫙쫙 그은 것 같다」)이 정말 풀렸나: 여전히 평평한 줄무늬처럼 보이는 곳 · 너무 규칙적인 무늬 · 너무 진하거나 흐린 곳 · 캐릭터 · 이름표 · 단추를 가리는 곳.
- 아이 눈높이: 예쁘고 포근한가, 무섭거나 어지럽지 않은가(깜빡임 · 화면 흔들림 없음).
- 옛 아이패드: 셰이더 문법이 WebGL1/GLSL ES 1.0 에서 되나(지금 렌더러 판 확인) · 정밀도 · 그리기 횟수 · 프레임마다 메모리 새로 만들기(가비지) · 가볍게 단계별 양 · 실내 전환 때 지우기 · dispose.
- 넣기 쉬움: house.html 고칠 줄이 적은가, P3 가 고치는 함수(vlSend · vlTick · NET · loopBody · updCam)와 겹치지 않는가.
고치지 말고, 구체적인 고칠 점 목록(심한 순)과 「그대로 좋음」 을 한국어로 돌려줘.`
const POLISH = (p, r) => `너는 My Town 비 시제품 담당이다(앞 시도 이어서). 앞 보고:\n${p}\n\n점검 결과:\n${r}\n
${RULES}
점검에서 나온 고칠 점을 ${W}/rain753.js 에 반영하고(심한 것부터 · 꼭 필요 없는 큰 변경은 하지 마), 같은 자리 · 크기로 다시 찍어 ${W}/rain_sheet.png 와 움직이는 그림 네 개를 새로 만든다(옛 것은 ${W}/v1/ 로 옮겨 둠). 숫자도 다시. Read 로 직접 확인.
돌려줄 것: 한국어로 — 바뀐 것, 파일 경로, 숫자 표(전 · 시제품1 · 최종), house.html 에 넣을 때 바꿀 줄과 새 파일 이름 제안, 남은 아쉬운 점, 사용자에게 보여 줄 3~4줄 설명(해요체).`
phase('Proto')
const p1 = await agent(PROTO, { label: 'rain:proto', phase: 'Proto' })
phase('Review')
const rv = await agent(REVIEW(p1), { label: 'rain:review', phase: 'Review' })
phase('Polish')
const p2 = await agent(POLISH(p1, rv), { label: 'rain:polish', phase: 'Polish' })
return { proto: p1, review: rv, final: p2 }
