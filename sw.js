/* HY ENG 서비스워커 — 게임 파일을 캐시해 두 번째부터는 오프라인에서도 실행됩니다.
   게임을 수정한 뒤에는 아래 VERSION 숫자를 꼭 올리세요. 그래야 새 버전이 반영됩니다. */
const VERSION = "hyeng-v788";
/* (v322) 그림(assets/)은 버전마다 다시 받지 않게 이름이 고정된 캐시에 따로 둔다 — 업데이트마다 그림 130개(약 22MB)를 다시 받았다.
   그림 파일을 '같은 이름으로' 새로 바꿨을 때만 아래 숫자를 올리세요 (새 이름의 그림은 그냥 올리면 됨). */
const ART = "hyeng-art-v1";
/* (v385) 발음 파일(audio/*.mp3 · 15MB)은 이름이 고정된 캐시에 따로 둔다 — 업데이트마다 다시 받지 않게. 같은 이름으로 새로 바꿨을 때만 숫자를 올리세요 */
const AUDIO = "hyeng-audio-v1";
const isAudio = u => /\/audio\/[^/]+\.mp3$/.test(new URL(u, self.location.href).pathname);
async function fillAudio() {
  try {
    const list = await (await fetch("./audio/list.json", {cache: "no-cache"})).json();
    const c = await caches.open(AUDIO);
    const have = new Set((await c.keys()).map(r => new URL(r.url).pathname));
    const todo = list.filter(k => !have.has(new URL("./audio/" + k + ".mp3", self.location.href).pathname));
    let i = 0;
    const work = async () => { while (i < todo.length) { const k = todo[i++]; try { const u = "./audio/" + k + ".mp3"; const r = await fetch(u); if (r && r.ok) await c.put(u, r); } catch (e) {} } };
    await Promise.all([work(), work(), work(), work(), work(), work()]);
  } catch (e) {}
}
const isArt = u => new URL(u, self.location.href).pathname.indexOf("/assets/") >= 0;
/* (v677) 선생님 PC 크롬에서 켤 때마다 첫 화면이 7초 넘게 걸림 — 원인: caches.match(…, {ignoreSearch:true}) 가 발음 파일 3,620개 저장소까지
   하나하나 뒤져서 한 번에 4.2초(그냥 찾기는 0.001초). → 주소 뒤 ?… 를 직접 떼고 그냥 찾음 */
const bare = u => { const x = new URL(u, self.location.href); x.search = ""; x.hash = ""; return x.href; };
const own = async (req, alt) => (await caches.match(bare(req.url || req))) || (alt ? await caches.match(alt) : undefined);
const isData = u => /\/data\/[^/]+\.json$/.test(new URL(u, self.location.href).pathname);
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon-192.png",
  "./icon-512.png",
  "./three.min.js",                    // (v289) 3D 엔진 — 인터넷 없이도 켜지게 꼭 저장
  "./guard.js",                        // (v623) 🛡 오류 기록·멈춤 막기·렉 줄이기
  "./acct.js",                         // (v723) 🔐 아이 계정 · 로그인
  "./acct-sync.js",                    // (v744) 🔐 계정 저장 공통 (게임 · My Town)
  "./chat.js",                         // (v748) 💬 학원 친구들 채팅
  "./now.js",                          // (v753 P1-B) 🟢 지금 접속 · 선생님 말 띠 (게임 · My Town)
  "./emoji-dom.js",                    // (v684) 🪙 못 그리는 새 이모지 → 그림
  "./js/words.js",                    // (v753) 📚 단어 자료 (index.html 에서 나눔)
  "./css/hy.css",                     // (v753) 🎨 핵심 모양 (index.html 에서 나눔 · index.html 과 같이 받음)
  "./js/run.js",                      // (v753) 🏃 달리기 함정·바위·문지기 (index.html 에서 나눔 · 기본 놀이 = 달리기라 꼭 저장 — 0-9 에서 OPTIONAL → CORE)
  "./lib/CopyShader.js", "./lib/LuminosityHighPassShader.js", "./lib/EffectComposer.js", "./lib/RenderPass.js",
  "./lib/ShaderPass.js", "./lib/MaskPass.js", "./lib/UnrealBloomPass.js"
];
const OPTIONAL = [                    // 없으면 그냥 건너뜀 — 그림은 assets/ 아래 갈래별 폴더
  "./chat-kit.js",                     // (v754 P4) 💬 👫 둘이 방 · 📮 편지 (chat.js 가 쓸 때 받음 · 설치 때 미리)
  "./versus.html", "./icon-maskable-512.png", "./lib/html2canvas.min.js", "./audio/list.json",
  "./assets/boss/hb1.webp", "./assets/boss/hb2.webp", "./assets/boss/hb3.webp", "./assets/boss/hb4.webp", "./assets/boss/hb5.webp",
  "./assets/boss/boss-gate-bars.webp", "./assets/boss/boss-knight-2.webp", "./assets/boss/boss-knight-parts.webp", "./assets/boss/boss-knight.webp",
  "./assets/boss/boss-shield-2.webp", "./assets/boss/boss-shield.webp", "./assets/boss/boss-spike.webp", "./assets/boss/boss-warden.webp",
  "./assets/chars/char-archer.webp", "./assets/chars/char-cat.webp", "./assets/chars/char-cheer.webp", "./assets/chars/char-explorer.webp",
  "./assets/chars/char-ghost.webp", "./assets/chars/char-hero.webp", "./assets/chars/char-knight.webp", "./assets/chars/char-mage.webp",
  "./assets/chars/char-portraits.webp", "./assets/chars/char-scholar.webp", "./assets/chars/char-wolf.webp", "./assets/chars/outfit-hero-lava.webp", "./data/dex1.json", "./data/dex2.json", "./data/dex3.json", "./data/easy.json", "./data/b2.json", "./data/b4.json", "./data/talk.json", "./data/bex.json", "./data/mid.json", "./data/gram.json", "./data/life.json", "./data/xtra.json", "./data/rdst.json", "./data/lab.json", "./assets/chars/outfit-hero-lava-card.webp", "./assets/traps/bee.webp",
  "./assets/traps/block-castle.webp", "./assets/traps/block-hall.webp", "./assets/traps/block-plaza.webp", "./assets/traps/block-rampart.webp",
  "./assets/traps/blocks.webp", "./assets/traps/chandelier-hall.webp", "./assets/traps/cloud-fog.webp", "./assets/traps/crack-castle.webp",
  "./assets/traps/crumble-castle.webp", "./assets/traps/crumble-night.webp", "./assets/traps/crumble-volcano.webp", "./assets/traps/geyser-night.webp",
  "./assets/traps/hole-meadow.webp", "./assets/traps/hole-night.webp", "./assets/traps/ice-chunk.webp", "./assets/traps/ice-night.webp",
  "./assets/traps/knight-hall.webp", "./assets/traps/lava-pit.webp", "./assets/traps/quicksand-desert.webp", "./assets/traps/rock-castle.webp",
  "./assets/traps/rocks.webp", "./assets/traps/salamander-volcano.webp", "./assets/traps/statue-castle.webp", "./assets/traps/sunflower.webp",
  "./assets/ui/card-desert.webp", "./assets/ui/card-ice.webp", "./assets/ui/card-meadow.webp", "./assets/ui/card-night.webp",
  "./assets/ui/card-volcano.webp", "./assets/ui/hud-icons.webp", "./assets/ui/logo.webp", "./assets/ui/menu-icons.webp",
  "./assets/ui/boss-mound.webp", "./assets/ui/ic-pin.webp",
  "./assets/ui/ic-flag.webp", "./assets/ui/ic-swords.webp", "./assets/ui/ic-gift.webp",
  "./assets/ui/ic-fire.webp", "./assets/ui/ic-gem.webp", "./assets/ui/deco-bush.webp",
  "./assets/ui/deco-flowers.webp", "./assets/ui/deco-rock.webp", "./assets/ui/deco-tree.webp", "./assets/ui/deco-mushroom.webp",
  "./assets/ui/deco-pond.webp",   // (v331) 지도 속 캠프 그림
  "./assets/ui/stone-g0.webp", "./assets/ui/stone-g2.webp", "./assets/ui/stone-y0.webp", "./assets/ui/stone-y2.webp", "./assets/ui/stone-p0.webp", "./assets/ui/stone-p1.webp", "./assets/ui/stone-p2.webp",   // (v332) Stage 돌 그림
  "./assets/ui/result-badges.webp", "./assets/ui/ui-panel.webp", "./assets/ui/ui-round.webp", "./assets/ui/ui-wide.webp",
  "./assets/world/floor-castle.webp", "./assets/world/floor-desert.webp", "./assets/world/floor-hall.webp", "./assets/world/floor-ice.webp",
  "./assets/world/floor-meadow.webp", "./assets/world/floor-night.webp", "./assets/world/floor-plaza.webp", "./assets/world/floor-rampart.webp",
  "./assets/world/floor-volcano.webp", "./assets/world/gate-castle.webp", "./assets/world/gate-desert.webp", "./assets/world/gate-hall.webp",
  "./assets/world/gate-ice.webp", "./assets/world/gate-meadow.webp", "./assets/world/gate-night.webp", "./assets/world/gate-plaza.webp",
  "./assets/world/gate-rampart.webp", "./assets/world/gate-volcano.webp", "./assets/world/mountains-castle.webp", "./assets/world/mountains-desert.webp",
  "./assets/world/mountains-hall.webp", "./assets/world/mountains-ice.webp", "./assets/world/mountains-meadow.webp", "./assets/world/mountains-night.webp",
  "./assets/world/mountains-plaza.webp", "./assets/world/mountains-rampart.webp", "./assets/world/mountains-volcano.webp", "./assets/world/props-castle.webp",
  "./assets/world/props-desert.webp", "./assets/world/props-hall.webp", "./assets/world/props-ice.webp", "./assets/world/props-meadow.webp",
  "./assets/world/props-night.webp", "./assets/world/props-plaza.webp", "./assets/world/props-rampart.webp", "./assets/world/props-volcano.webp",
  "./assets/world/sign-castle.webp", "./assets/world/sign-desert.webp", "./assets/world/sign-hall.webp", "./assets/world/sign-ice.webp",
  "./assets/world/sign-meadow.webp", "./assets/world/sign-night.webp", "./assets/world/sign-plaza.webp", "./assets/world/sign-rampart.webp",
  "./assets/world/sign-volcano.webp",
  /* (v322) v298 뒤에 들어온 그림 — 첫 화면 카드·교재 표지·보스 공격 그림·달리기 캐릭터. (걷기 그림 walk/·이모지 emoji/ 는 쓸 때 받아 그림 캐시에 둔다) */
  "./assets/world/world-desert.webp", "./assets/world/world-meadow.webp", "./assets/world/world-night.webp", "./assets/world/town-card.webp", "./assets/world/town-card-x.webp", "./assets/raid/bg_castle.webp", "./assets/ui/ic-home.webp", "./assets/ui/lab-bg.webp", "./assets/ui/lab-pot.webp",   // (v764) 고르기 화면 바탕 · My Town 카드 · 집 그림 · 단어 연구소
 
  "./assets/world/world-volcano.webp", "./assets/books/book-abc.webp", "./assets/books/book-all.webp", "./assets/books/book-basic.webp",
  "./assets/books/book-digr.webp", "./assets/books/book-elem.webp", "./assets/books/book-g56h.webp", "./assets/books/book-g56v.webp",
  "./assets/books/book-jl.webp", "./assets/books/book-kinder.webp", "./assets/books/book-long.webp", "./assets/books/book-mid.webp",
  "./assets/books/book-mv1.webp", "./assets/books/book-rd1.webp", "./assets/books/book-rd2.webp", "./assets/books/book-rd3.webp",
  "./assets/books/book-short.webp", "./assets/books/book-sight.webp", "./assets/books/book-vowel2.webp", "./assets/ui/mode-e2k.webp",
  "./assets/ui/mode-k2e.webp", "./assets/ui/mode-mix.webp", "./assets/items/item-heart.webp", "./assets/items/item-hint.webp",
  "./assets/items/item-shield.webp", "./assets/items/item-slow.webp", "./assets/chars/run-archer.webp", "./assets/chars/run-cat.webp",
  "./assets/raid/bg_meadow.webp", "./assets/chars/side/hero_idle.webp", "./assets/chars/side/knight_idle.webp", "./assets/chars/side/wolf_idle.webp", "./assets/chars/side/explorer_idle.webp", "./assets/chars/side/archer_idle.webp",   // (v538) 옆모습 레이드 무대
  "./assets/chars/run-explorer.webp", "./assets/chars/run-ghost.webp", "./assets/chars/run-hero.webp", "./assets/chars/run-knight.webp",
  "./assets/chars/run-mage.webp", "./assets/chars/run-scholar.webp", "./assets/chars/run-wolf.webp", "./assets/boss/hb1-a.webp",
  "./assets/boss/hb1-b.webp", "./assets/boss/hb1-c.webp", "./assets/boss/hb2-a.webp", "./assets/boss/hb2-b.webp",
  "./assets/boss/hb2-c.webp", "./assets/boss/hb3-a.webp", "./assets/boss/hb3-b.webp", "./assets/boss/hb3-c.webp",
  "./assets/boss/hb4-a.webp", "./assets/boss/hb4-b.webp", "./assets/boss/hb4-c.webp", "./assets/boss/hb5-a.webp",
  "./assets/boss/hb5-b.webp", "./assets/boss/hb5-c.webp", "./assets/boss/hbS-a.webp", "./assets/boss/hbS-b.webp",
  "./assets/boss/hbS-c.webp", "./assets/boss/hbS.webp",
  "./js/gramui.js", "./css/gramui.css",   // (v753) 📒 문법·생활영어 화면 (index.html 에서 나눔 · 아이 기기도 설치 때 미리 받음)
  "./js/class.js", "./css/class.css",     // (v753) ⚔️ 수업 게임(레이드 · 배틀 · 파티 보드 · TV) — 아이 기기도 설치 때 미리 받음(수업 중 들어갈 때 바로)
  /* (v762) 🏡 My Town · 오락실 — 전엔 처음 들어갈 때 받아서(3MB · gzip 0.9MB) 새 버전 뒤 첫 마을이 오래 걸리고, 느리면 엉뚱한 화면이 떴음 → 설치 때 뒤에서 미리 (안 바뀐 파일은 same() 이 그대로 옮김) */
  "./proto/house.html", "./proto/town-thumb.js", "./proto/town-in.js", "./proto/town-ui.js", "./proto/shop-ui.js", "./proto/home-rooms.js",
  "./proto/isle-map5.js", "./proto/isle-map.js", "./proto/isle-words.js", "./proto/town-bld.js", "./proto/isle.js", "./proto/isle-play.js",
  "./proto/isle-hud.js", "./proto/home-life.js", "./proto/cook.js", "./proto/town-fac.js", "./proto/town-eco.js", "./proto/isle-vil.js",
  "./proto/isle-ani.js", "./proto/isle-guest.js", "./proto/isle-pack.js", "./proto/isle-day.js", "./proto/town-gfx.js", "./proto/town-xmas.js", "./proto/town-newyear.js", "./proto/fish-kit.js", "./proto/mine2.js", "./proto/hide-house.js", "./proto/town-rep.js", "./proto/fish2.js",
  "./proto/town-rain.js", "./proto/mg-core.js", "./proto/shop-in.js", "./proto/dress.js", "./proto/books-art.js", "./proto/mg-ui.js", "./proto/mg-stage.js", "./proto/mg-arena-fun.js", "./proto/mg-arena-team.js", "./proto/mg-arena-ui.js", "./proto/mg-arena.js",
  "./proto/mg-grid.js", "./proto/mg-card-art.js", "./proto/mg-card.js", "./proto/mg-draw.js", "./proto/mg-fruit.js", "./proto/mg-c4.js",
  "./proto/mg-dart.js", "./proto/mg-bowl.js", "./proto/mg-sport.js", "./proto/mg-hide-room.js", "./proto/mg-hide-maps.js", "./proto/mg-hide.js"
];
/* (v753) 설치 때는 받지 않고 지문(HASH)만 적어 두는 파일 — 쓸 때 처음 받을 때도 미러(jsDelivr)를 쓸 수 있게 (나눠 둔 관리·시험지 파일도 여기에) */
const LAZY = [
  "./data/gcard.json", "./data/hsq.json", "./data/ppx.json", "./data/sva.json",
  "./js/admin.js", "./css/admin.css", "./js/paper.js", "./css/paper.css"   // (v753) 👩‍🏫 관리 화면 · 🖨 시험지 — 선생님이 열 때만 받음(선생님 기기는 첫 화면 8초 뒤 미리)
];

/* (v322) 설치할 때 HTTP 캐시(깃허브 페이지 max-age 10분)를 건너뛰고 서버에서 새로 받는다 (cache:'reload').
   예전엔 새 버전 캐시에 옛 data/*.json 이 그대로 들어가서, 업데이트해도 단어·대화 자료가 옛것이었다 */
const fresh = (u, signal) => {
  /* (v753 0-9) 🧷 index.html 이 ?h= 쪽지를 붙여 받는 파일(HQ — css/hy.css · js/words.js · acct.js …)은 화면과 같은 주소로 물음 → 화면이 막 받은 것(브라우저 HTTP 저장본)이면 짧은 답(304)으로 끝 (첫 방문 · 새 버전 날 두 번 받지 않게) */
  const x = new URL(u, self.location.href), r = rel(x.href);
  if (!x.search && HASH[r] && HQ.indexOf(r) >= 0) x.search = "?h=" + HASH[r].slice(0, 8);
  return new Request(x.href, {cache: "no-cache", signal});
};   /* (v752) reload → no-cache: 늘 서버에 「바뀌었나」 물어봄(옛것이 들어갈 일은 그대로 없음) · 안 바뀌었으면 짧은 답(304)으로 끝 — 처음 켤 때 화면이 막 받은 index.html(3.8MB)·three.min.js 를 또 받지 않음 */
/* (v752) 🐢 새 버전마다 기기 한 대가 약 6MB(gzip)를 다시 받았다 — index.html(3.8MB) 을 「./」·「./index.html」 두 번 + 안 바뀐 three.min.js·자료(data/*.json)까지 전부.
   학원에서 패드 여러 대가 같이 켜면 와이파이가 막혀 「모험 준비 중」에서 오래 멈춤(사용자 12-09) →
   ① index.html 은 한 번만 받아 「./」에도 넣음 ② 저장해 둔 파일 내용이 아래 HASH(내용 지문)와 같으면 다시 받지 않고 그대로 옮김.
   HASH 는 tools/swhash.py 가 채움(배포 전에 꼭) — HASH_FOR 가 VERSION 과 다르면(깜빡) 예전처럼 전부 새로 받음 · 지문이 다르면 새로 받음(틀린 파일이 남을 일 없음) */
/* (v753) 🪞 미러 — 느린 학원 와이파이에서 깃허브 페이지가 파일을 늦게 주거나 받다가 끊기면 「모험 준비 중」이 길었다(v752).
   새 버전 설치 · 저장본이 없을 때 · 저장본이 있는 화면·자료를 새로 받을 때(0-1c): 깃허브가 2.5초 안에 끝까지 다 못 주면 같은 버전 태그의 jsDelivr 에서도 받아 먼저 다 받은 쪽을 씀.
   미러 파일은 내용 지문(HASH)이 맞을 때만 씀(틀린 파일은 못 들어옴) · 태그가 없거나 404·403·지문 틀림이면 이 서비스 워커가 도는 동안 미러를 끔(지금처럼 깃허브만).
   TAG 는 아래 HASH 칸에 tools/swhash.py 가 VERSION 에서 만들어 씀 → 배포 때 git 태그(예: v753)도 꼭 올림.
   jsDelivr 는 저장소 압축본이 50MB 를 넘으면 403 → 저장소 맨 위 .gitattributes 가 tools·assets·audio·docs 를 압축본에서 뺌(그 폴더는 미러에 없음 · NOMIR) */
const MIRROR = "https://cdn.jsdelivr.net/gh/Misfits980/HY-ENG@";   // 이 한 줄은 시험(가짜 미러)이 바꿔 씀 · "" 이면 미러 안 씀
const HQWAIT = 12000;   // (v753 0-9) ?h= 지문이 이 서비스 워커보다 새것인데 깃허브 답이 이만큼(ms) 없으면 저장본(옛것)으로라도 켬 (시험 sw360 이 바꿔 씀)
/* HASH:start — tools/swhash.py 가 고침 (손으로 고치지 마세요) */
const HASH_FOR = "hyeng-v788";
const TAG = "v788";
const HASH = {"acct-sync.js":"2a4054c546bbd014","acct.js":"881781b63c6a6902","audio/list.json":"89e652280269095b","chat-kit.js":"5206ab1eadfcaa53","chat.js":"fe9092ff92464003","css/admin.css":"77f0178043e7f82d","css/class.css":"4104d892d8c4b4cc","css/gramui.css":"6501aa0502d3f1d2","css/hy.css":"9f9716b689a273a8","css/paper.css":"33875ef6ea7920b5","data/b2.json":"8bbc96d0a98346b2","data/b4.json":"49d81140bb9771c5","data/bex.json":"ac86fe8bd51608c6","data/dex1.json":"3deb1ca6b5f211fa","data/dex2.json":"107601c318638bfe","data/dex3.json":"6cc1f0b8ee00aeef","data/easy.json":"5a8874bb16c00583","data/gcard.json":"b5bf9fd3d9890244","data/gram.json":"db784a793382693f","data/hsq.json":"8041a6140fc5d318","data/lab.json":"3a756845f590032f","data/life.json":"090ca0fe3ac72b6c","data/mid.json":"520c325b67b18cb7","data/ppx.json":"72202e57c9653d6a","data/rdst.json":"5997788e150c5a8f","data/sva.json":"65e0a28ad9bbe7b6","data/talk.json":"8c73df6f4bbd54ef","data/xtra.json":"e9a5098c538d8665","emoji-dom.js":"35b7d73e46738845","guard.js":"f88010e9ed2be893","icon-192.png":"faed892286b761a3","icon-512.png":"3370ef5c039ab1db","icon-maskable-512.png":"d7e11342e0f9fa84","index.html":"47c6c57b670224ec","js/admin.js":"5aa06eeb893ce8f9","js/class.js":"241bad953bd19543","js/gramui.js":"8a16fc964063b3d2","js/paper.js":"5e671b4e933ff6aa","js/run.js":"6b8d3ae60b29200a","js/words.js":"402a33139c228d7d","lib/CopyShader.js":"6b5da4fe3b410286","lib/EffectComposer.js":"4fc320fa31858477","lib/LuminosityHighPassShader.js":"00ed0682e61ca207","lib/MaskPass.js":"32a23fb5a0786e14","lib/RenderPass.js":"57a549b2d6a947cd","lib/ShaderPass.js":"2e64890b8e4c4daf","lib/UnrealBloomPass.js":"1ed342b273e9b077","lib/html2canvas.min.js":"c9c85e441f835376","manifest.webmanifest":"d842e35f9ce17420","now.js":"15db2dfc938ceaa9","proto/books-art.js":"4ed21de8444d43c1","proto/cook.js":"697b0cfaebfa934a","proto/dress.js":"3dd407ed16a3f8dd","proto/fish-kit.js":"8e7593d54fcce360","proto/fish2.js":"4c14c44bdb8cbd8a","proto/hide-house.js":"449bbf8e7672ba8a","proto/home-life.js":"4585d11c41f5591d","proto/home-rooms.js":"ca2a3476a9f5e3b0","proto/house.html":"3118b7b65a8f6408","proto/isle-ani.js":"d76aa35a7a9c597c","proto/isle-day.js":"b8db577277280f54","proto/isle-guest.js":"ea5850d0d5e0caac","proto/isle-hud.js":"cb3d23d262bdcbdd","proto/isle-map.js":"afa309733fb9d3f6","proto/isle-map5.js":"3c25711ce77cf93d","proto/isle-pack.js":"a077bcbcb58bac82","proto/isle-play.js":"bc53b68eb916ad70","proto/isle-vil.js":"110b0cd17e229653","proto/isle-words.js":"23fdf6d587779edd","proto/isle.js":"a69edd84d000245a","proto/mg-arena-fun.js":"e414f40c70842678","proto/mg-arena-team.js":"3d1e48b5cb983b72","proto/mg-arena-ui.js":"35d353f9c6308b7d","proto/mg-arena.js":"f4470bdc8e4fd24c","proto/mg-bowl.js":"70de5d37ddda7865","proto/mg-c4.js":"82d77c8c325c618e","proto/mg-card-art.js":"be97542603ff6b2e","proto/mg-card.js":"7cc6a5be77b2637f","proto/mg-core.js":"7ad8b1eaae7a8188","proto/mg-dart.js":"5117b951a134b664","proto/mg-draw.js":"181724af79baf642","proto/mg-fruit.js":"915090ba26d95331","proto/mg-grid.js":"465286f94b058e33","proto/mg-hide-maps.js":"79c6d8fecca842df","proto/mg-hide-room.js":"ce5d614e541cd747","proto/mg-hide.js":"8bfc6ff81e5a740c","proto/mg-sport.js":"ddc788b6b1a0d2bf","proto/mg-stage.js":"a23f3fa24d09690d","proto/mg-ui.js":"2845913b814fd3d4","proto/mine2.js":"5e6f19e8c6cfaeac","proto/shop-in.js":"c2db603f2f2d5a32","proto/shop-ui.js":"b4b455141f5b506a","proto/town-bld.js":"faa2463120d591b2","proto/town-eco.js":"325daf87a6c23ea3","proto/town-fac.js":"a97ee6b079362dc4","proto/town-gfx.js":"e88bf0c84251c1de","proto/town-in.js":"947e9ca9d544c8fa","proto/town-newyear.js":"09ef4a7e4ef4b3af","proto/town-rain.js":"9384dbbebdf11302","proto/town-rep.js":"919fb1e55f341524","proto/town-thumb.js":"3f223a1bce229172","proto/town-ui.js":"ae99f365db9d2ffd","proto/town-xmas.js":"77a56f75a40dcfd7","three.min.js":"9274bbcec8d96168","versus.html":"f4d4c13dc21262f9"};
const HQ = ["acct-sync.js","acct.js","chat.js","css/hy.css","emoji-dom.js","guard.js","js/words.js","now.js"];
/* HASH:end */
const rel = u => { const p = new URL(u, self.location.href).pathname, b = new URL("./", self.location.href).pathname; return (p.indexOf(b) === 0 ? p.slice(b.length) : p) || "index.html"; };
const inApp = rq => { try { const f = rq.referrer ? new URL(rq.referrer) : null; return !!f && f.origin === self.location.origin && f.href.indexOf(new URL("./", self.location.href).href) === 0 && rq.cache !== "reload" && rq.cache !== "no-cache"; } catch (err) { return false; } };   // (v762) 우리 화면에서 넘어온 것 (새로 고침은 아님)
const offPage = () => new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>HY ENG</title><body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:linear-gradient(#bfe6ff,#eaf7ff);font-family:Jua,Pretendard,sans-serif;color:#3b2433"><div style="background:#fff8ea;border:3px solid #3b2433;border-radius:22px;box-shadow:0 5px 0 #3b2433;padding:22px 20px;margin:16px;max-width:320px;text-align:center"><div style="font-size:44px">📡</div><b style="font-size:20px">인터넷이 끊겼어요</b><p style="margin:8px 0 16px;font-size:15px">와이파이를 보고 다시 눌러 봐요</p><button onclick="location.reload()" style="font:inherit;font-size:18px;padding:12px 24px;border-radius:14px;border:3px solid #3b2433;background:#7bd389;box-shadow:0 3px 0 #3b2433">다시 해 보기</button><p style="margin:14px 0 0"><a href="'+new URL("./index.html", self.location.href).href+'" style="color:#3b2433">게임으로</a></p></div>', {status: 200, headers: {"Content-Type": "text/html; charset=utf-8"}});
const hex = buf => Array.from(new Uint8Array(buf)).map(x => x.toString(16).padStart(2, "0")).join("");
const sha16 = async buf => hex(await crypto.subtle.digest("SHA-256", buf)).slice(0, 16);   // (v753) 내용 지문 = SHA-256 앞 16자리 (swhash.py 와 같음)
async function same(u) {
  try {
    if (HASH_FOR !== VERSION) return null;
    const h = HASH[rel(u)]; if (!h || !self.crypto || !crypto.subtle) return null;
    /* (v753) 새 버전 캐시를 먼저 봄 — 설치가 중간에 실패해도 받아 넣어 둔 파일은 다음 설치 때 다시 씀 (caches.match 는 옛 버전 캐시를 먼저 찾음) */
    const k = bare(u), fit = async hit => !!hit && hit.ok && (await sha16(await hit.clone().arrayBuffer())) === h;
    const mine = await (await caches.open(VERSION)).match(k);
    if (await fit(mine)) return mine;
    const any = await caches.match(k);
    return (await fit(any)) ? any : null;
  } catch (e) { return null; }
}
/* (v753) 🪞 미러 도우미 */
const NOMIR = /^(tools|assets|audio|docs)\//;   // .gitattributes 의 export-ignore 와 같게 — jsDelivr 압축본에 없는 폴더
let mirrorDead = false;                          // 404·403·지문 틀림 → 이 서비스 워커가 도는 동안 미러 끔
const mirrorOn = r => !mirrorDead && !!MIRROR && !!TAG && HASH_FOR === VERSION && !!HASH[r] && !NOMIR.test(r) && !!(self.crypto && crypto.subtle);
const CTYPE = {html: "text/html; charset=utf-8", js: "application/javascript; charset=utf-8", json: "application/json; charset=utf-8",
  css: "text/css; charset=utf-8", webmanifest: "application/manifest+json", png: "image/png", webp: "image/webp"};
const ctype = r => CTYPE[(String(r).split("?")[0].split(".").pop() || "").toLowerCase()] || "application/octet-stream";   // jsDelivr 는 .html 을 text/plain 으로 줌 → 형식은 우리가 정함
async function fromMirror(r, signal) {
  try {
    const res = await fetch(MIRROR + TAG + "/" + r, {mode: "cors", credentials: "omit", signal});
    if (res.status === 404 || res.status === 403) { mirrorDead = true; return null; }   // 태그 없음 · 압축본 50MB 넘음 등
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    if ((await sha16(buf)) !== HASH[r]) { mirrorDead = true; return null; }   // 지문이 다름(태그가 다른 버전 등) → 안 씀 · 더 받아 봐야 낭비라 끔
    return new Response(buf, {status: 200, headers: {"Content-Type": ctype(r), "X-HY-From": "mirror"}});
  } catch (e) { return null; }
}
/* 먼저 「성공(null 이 아님)」한 것 — Promise.any 대신 직접 (옛 아이패드 사파리) · 다 실패면 null */
const firstOk = list => new Promise(done => {
  let left = list.length; if (!left) return done(null);
  const miss = () => { if (--left === 0) done(null); };
  list.forEach(p => Promise.resolve(p).then(v => (v ? done(v) : miss()), miss));
});
/* 받기 경주 — 깃허브(우리 사이트)를 바로 받기 시작해 「끝까지 다 받을 때까지」 기다림. 깃허브가 실패하거나 wait(2.5초) 안에 다 못 받으면 미러도 시작 →
   먼저 다 받은 쪽(미러는 지문이 맞을 때만)을 돌려주고 진 쪽은 끊음. 깃허브가 2.5초 안에 끝나면 미러는 아예 안 부름. 둘 다 안 되면 null.
   깃허브 응답은 예전처럼 지문을 보지 않음(미러만 봄) */
async function pull(u, wait) {
  const r = rel(u), A = new AbortController();
  const gh = fetch(fresh(u, A.signal)).then(res => (res && res.ok) ? res.clone().arrayBuffer().then(() => res) : null).catch(() => null);
  if (!mirrorOn(r)) return gh;
  let B = null, over = false, tm = 0;
  const mir = new Promise(go => { tm = setTimeout(go, wait || 2500); gh.then(res => { if (!res) go(); }); })   // 시간이 지나거나 깃허브가 실패하면 바로
    .then(() => { if (over || !mirrorOn(r)) return null; B = new AbortController(); return fromMirror(r, B.signal); });
  const win = await firstOk([gh, mir]);
  over = true; clearTimeout(tm);
  if (win && win.headers.get("X-HY-From") === "mirror") A.abort(); else if (B) B.abort();
  return win;
}
self.addEventListener("install", e => {
  e.waitUntil((async () => {
    const c = await caches.open(VERSION), art = await caches.open(ART);
    /* (v753) CORE 는 같이 받음: 저장본 지문이 맞으면 그대로(same) · 아니면 깃허브 + 늦으면 미러(pull). 받은 것은 바로 넣고,
       하나라도 못 받으면 설치 실패(예전 addAll 처럼 — 넣어 둔 것은 다음 설치 때 same() 이 새 버전 캐시에서 찾아 다시 씀. 켜지기(activate) 전에는 안 쓰임) */
    const miss = [], one = async u => { const r = (await same(u)) || (await pull(u)); if (r) await c.put(u, r); else miss.push(u); };
    await Promise.all(CORE.filter(u => u !== "./" && u !== "./index.html").map(one));
    await one("./index.html");   /* index(3.8MB)는 맨 끝에 — 새 버전을 올린 날 켜면 화면도 같은 새 index 를 받는 중이라, 그것이 저장된 뒤면 same() 으로 그대로 씀(두 번 안 받음) */
    if (miss.length) throw new Error("install: " + miss.join(" "));
    const ix = await c.match("./index.html"); if (ix) await c.put("./", ix);   /* (v752) 「./」 = index.html (두 번 받지 않음) */
    /* (v753) 그림이 아닌 OPTIONAL(자료·versus 등)은 4개씩 같이 · 못 받으면 건너뜀 */
    const opt = OPTIONAL.filter(u => !isArt(u)); let i = 0;
    const work = async () => { while (i < opt.length) { const u = opt[i++]; try { const r = (await same(u)) || (await pull(u)); if (r) await c.put(u, r); } catch (err) {} } };
    await Promise.all([work(), work(), work(), work()]);
    for (const url of OPTIONAL) {
      if (!isArt(url)) continue;
      try { if (!(await art.match(url))) await art.add(url); } catch (err) {}   // 그림은 이미 있으면 건너뜀 · (v337) QA: 그림은 이름이 안 바뀌니 보통 요청 (첫 방문에 첫 화면이 받은 그림을 또 받던 것 — 39MB)
    }
    self.skipWaiting();
  })());
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION && k !== ART && k !== AUDIO).map(k => caches.delete(k)));   // (v322) 그림 캐시는 남긴다
    self.clients.claim();
  })());
});

/* (v347) 화면이 「너 몇 버전이야?」 하고 물으면 답한다 — 화면이 이미 같은 버전이면 다시 고치지 않게 */
self.addEventListener("message", e => {
  try { if (e.data === "hyVer" && e.source) e.source.postMessage({hyVer: VERSION}); } catch (err) {}
  try { if (e.data === "hyAudio") e.waitUntil(fillAudio()); } catch (err) {}
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  /* (v360) 큰 버그: 학원 서버(Firebase) 읽기도 아래 「그림·스크립트는 저장해 둔 것 먼저」에 걸려, 처음 읽은 값을 버전이 바뀔 때까지 계속 돌려줬다
     (숙제가 사라졌다 나타남 · 숙제 끄기 실패 · 오늘 한 아이 0명 · 새로 넣은 아이가 일부 패드에 안 보임 · 배틀 「한 판 더」 옛 점수 · 실시간 연결이 옛 내용을 되풀이)
     → 다른 주소는 CDN 스크립트만 저장하고 나머지(Firebase · 실시간 연결 · 그 밖)는 손대지 않음 */
  const accept = (e.request.headers && e.request.headers.get("accept")) || "";
  if (accept.indexOf("text/event-stream") >= 0) return;
  if (url.origin !== self.location.origin && !/^(cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.(googleapis|gstatic)\.com)$/.test(url.hostname)) return;
  // 학원 랭킹(구글 시트)은 저장하지 않는다 — 항상 최신 순위
  if (url.hostname.indexOf("script.google") >= 0 || url.hostname.indexOf("googleusercontent") >= 0) return;
  // 게임 화면(HTML)은 항상 새로 받아온다 — 올린 즉시 새 버전이 보이게.
  // 인터넷이 없을 때만 저장해 둔 것을 쓴다.
  const isPage = e.request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/");
  /* (v322) data/*.json(단어·대화 자료)도 인터넷이 되면 새로 받는다 (바뀐 게 없으면 서버가 짧게 '그대로'라고만 답함). 안 되면 저장해 둔 것 */
  if (isPage || (url.origin === self.location.origin && isData(e.request.url))) {
    e.respondWith((async () => {
      /* (v337) QA: 켤 때마다 index.html 을 통째로 다시 받고(no-store) 기다리는 시간 제한이 없어 느린 학원 와이파이에서 첫 화면이 늦었다
         → 바뀌었는지만 묻고(no-cache · 안 바뀌면 짧은 답) · 오래 걸리면 저장해 둔 것을 먼저 보여 줌 (받던 것은 끝까지 받아 저장)
         (v752) 🐢 「모험 준비 중」에서 멈춤 — 예전 3초 기다림은 서버의 「첫 답(머리)」만 봤다. 머리는 금방 오고 몸(3.8MB)이 느리거나 받다가 끊기면
         저장해 둔 화면이 있는데도 끝없이 기다렸다 → 이제 「끝까지 다 받았는지」로 고름: 화면 3초 · 자료 6초 안에 다 못 받으면 저장해 둔 것 */
      const start = () => fetch(e.request, {cache: "no-cache"}).then(res => {
        if (!res || !res.ok) return {res, all: Promise.resolve(false)};
        const keep = res.clone();
        const all = keep.clone().arrayBuffer().then(() => caches.open(VERSION).then(c => c.put(e.request, keep)).then(() => true, () => true));   // 끝까지 받음 → 저장 (res 는 그대로 줄 수 있게 남음)
        return {res, all};
      });
      /* (v753) 미러를 쓸 수 있는 우리 파일이면 저장본부터 봄(받기는 받기 경주 pull) · 아니면(지문 없음 · NOMIR · HASH_FOR≠VERSION) 예전처럼 바로 받기 시작 */
      const nm = url.origin === self.location.origin ? rel(e.request.url) : "", mir = !!nm && mirrorOn(nm);
      /* 받기 경주로 받은 것 → 새 버전 캐시의 맨 주소(?… 없이)에 넣음 · index 는 「./」에도 (복사는 바로 떠 둠 — 화면이 몸을 읽기 시작해도 되게) */
      const keepM = res => {
        const keys = nm === "index.html" ? ["./index.html", "./"] : [bare(e.request.url)], cp = keys.map(() => res.clone());
        return caches.open(VERSION).then(c => Promise.all(keys.map((k, i) => c.put(k, cp[i])))).catch(() => {});
      };
      let got = mir ? null : start();
      try {
        /* (v762) ⚠ 큰 버그: 마을(proto/house.html) 저장본이 없을 때(새 버전 뒤 첫 마을) 3초가 지나면 「첫 화면」 저장본을 마을 주소로 줬음 → 파일 길이 다 어긋나 「모험 준비 중」에서 영영 멈춤 (다시 켜야 풀림)
           → 첫 화면 저장본은 첫 화면 주소에만. 다른 화면은 저장본이 없으면 끝까지 받음 */
        const hit = isPage ? await own(e.request, nm === "index.html" ? "./index.html" : undefined) : await own(e.request);
        if (hit) {
          /* (v762) 🧊 사용자: 「나가기를 누르거나 막 누르다 보면 앱이 멈춘다」 — 마을 ↔ 게임을 오갈 때마다 저장본이 있는데도 새로 받기를 3초까지 기다려(느린 와이파이) 그동안 아무 반응이 없었음
             → 앱 안에서 넘어갈 때(보낸 쪽 = 우리 화면 · 주소에 ?… 없음)는 이 버전의 저장본을 바로 줌. 새 버전은 예전처럼 sw.js 가 바뀌면 따로 받고, 밖에서 새로 켤 때는 새것부터 */
          if (isPage && nm && !url.search && inApp(e.request) && ((HASH_FOR === VERSION && HASH[nm]) || await caches.open(VERSION).then(c => c.match(bare(e.request.url))))) return hit;
          const slow = new Promise(r => setTimeout(() => r(null), isPage ? 3000 : 6000));   /* (v677) 6초 → 3초 · (v752) 「다 받을 때까지」 3초 · 자료 6초 */
          /* (v753 0-1c) 🐢 저장본이 있을 때 「새로 받기」도 받기 경주(pull) — 예전엔 깃허브만 끝까지 기다려, 느린 와이파이에서 3초 뒤 저장본을 보여 준 다음에도
             뒤에서 index 를 몇 분씩 받았다. 그동안(e.waitUntil) 크롬은 미러로 다 받아 둔 새 서비스 워커를 켜지 않고 기다렸다(0-1b 에서 찾음: 설치 7초 · 켜짐 32초).
             이제 깃허브가 2.5초 안에 못 끝내면 이 서비스 워커 태그의 미러(지문이 맞을 때만)도 받아 먼저 끝난 쪽을 씀 → 진 깃허브는 끊김 → 뒤 일이 금방 끝나 새 버전이 바로 켜짐.
             (미러 것은 이 버전 그대로라 저장본과 같은 내용 · 새 버전은 새 서비스 워커가 자기 태그로 받음) */
          const job = mir ? pull(e.request.url).then(res => res || "bad", () => "bad")
            : got.then(g => (g.res && g.res.ok) ? g.all.then(() => g.res) : "bad", () => "bad");   /* (v677) 서버가 오류(5xx·404)를 주면 기다리지 않고 저장해 둔 것 */
          const won = await Promise.race([job, slow]);
          if (won && won !== "bad") { if (mir) e.waitUntil(keepM(won)); return won; }
          if (!won) e.waitUntil(job.then(r => (mir && r && r !== "bad") ? keepM(r) : null).catch(() => {}));   // 늦음 → 저장본을 주고, 받던 것은 끝까지 받아 저장
          return hit;
        }
        if (mir) {
          /* (v753) 저장본이 없음(지워짐 등) → 깃허브 2.5초 · 늦거나 실패하면 미러도 (먼저 다 받은 쪽) → 새 버전 캐시에 넣음 (index 는 「./」에도) */
          const res = await pull(e.request.url);
          if (res) { e.waitUntil(keepM(res)); return res; }
          got = start();   // 둘 다 안 됨 → 예전 길 (서버 오류 답은 그대로 · 끊김은 아래 catch)
        }
        const g = await got;   // 저장해 둔 게 없으면(처음 · 지워짐) 받는 대로 바로 보여 줌 (화면이 조금씩 뜨게)
        e.waitUntil(g.all.catch(() => {}));
        return g.res;
      } catch (err) {
        const hit = await own(e.request);
        if (hit) return hit;
        if (!isPage) return Response.error();
        return nm === "index.html" ? (await caches.match("./index.html")) : offPage();   // (v762) 다른 화면 = 「다시 해 보기」 카드 (전엔 첫 화면이 엉뚱한 주소에 떠서 멈춤)
      }
    })());
    return;
  }
  // (v385) 발음 파일 — 저장해 둔 것 먼저, 없으면 받아서 저장
  if (url.origin === self.location.origin && isAudio(e.request.url)) {
    e.respondWith((async () => {
      const c = await caches.open(AUDIO), hit = await c.match(e.request);
      if (hit) return hit;
      try { const res = await fetch(e.request); if (res && res.ok) c.put(e.request, res.clone()); return res; } catch (err) { return Response.error(); }
    })());
    return;
  }
  // 그림·스크립트는 저장해 둔 것을 먼저 쓴다 (빠르게)
  /* (v753) 화면의 HYMOD 가 「받은 묶음 파일 지문이 다름」 → ?hyr=시각 으로 다시 받음: 저장본은 건너뛰고 받은 것을 맨 주소(?hyr 없는) 자리에 넣어 옛 저장본을 바꿈
     (전에는 ?hyr= 붙은 주소로 따로 쌓여, 다음에 켤 때도 옛 저장본 → 다시 받기를 되풀이) */
  if (url.origin === self.location.origin && url.searchParams.has("hyr")) {
    e.respondWith((async () => {
      const key = bare(e.request.url); let res;   // 미러는 안 씀 — 이 서비스 워커 버전의 태그라 화면(새 버전)보다 옛것일 수 있음
      try { res = await fetch(e.request); } catch (err) { return Response.error(); }
      if (res && res.ok) { const keep = res.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(key, keep)).catch(() => {})); }
      return res;
    })());
    return;
  }
  /* (v753 0-9) 🧷 지문 쪽지(?h=) — index.html 이 <script src> · <link> 로 받는 우리 파일(css/hy.css · js/words.js · guard.js · acct.js …)에는 tools/swhash.py 가
     「?h=내용 지문 앞 8자리」를 붙여 둠. 새 버전을 올린 날 옛 서비스 워커가 새 index.html 을 주면 그 index 는 새 지문을 묻는데, 예전엔 옛 저장본(옛 모양 · 옛 단어)을 줘서
     「새 화면 + 옛 모양/단어」로 켜졌다 (GAME_VER 가 같아 다시 켜지지도 않음 → 세 번째 켤 때에야 맞음 · P0 검토).
     → 지문이 이 서비스 워커 HASH 와 같으면 저장본(맨 주소 · 예전처럼 먼저) · 다르면(이 서비스 워커가 화면보다 옛것) 깃허브에서 받아 줌:
       이 옛 캐시에는 안 넣음(곧 새 서비스 워커가 자기 것을 받음) · 미러는 안 씀(이 서비스 워커 태그 = 옛 내용이라 지문이 맞을 수 없음) ·
       못 받거나 HQWAIT(12초) 넘게 답이 없으면 저장본(옛것)으로라도 켜고 화면에 알림(오류 기록 「옛 모양/단어 파일로 켬」) */
  if (url.origin === self.location.origin && url.searchParams.get("h")) {
    e.respondWith((async () => {
      const r = rel(e.request.url), key = bare(e.request.url), want = url.searchParams.get("h"), have = HASH[r] || "";
      const c = await caches.open(VERSION);
      if (have.indexOf(want) === 0) {
        const hit = await c.match(key);
        if (hit) return hit;
        const res = mirrorOn(r) ? await pull(e.request.url) : null;   // 저장본이 없음(지워짐 등) → 깃허브 + 늦으면 미러(지문 맞을 때만) → 맨 주소에 넣음
        if (res) { const keep = res.clone(); e.waitUntil(c.put(key, keep).catch(() => {})); return res; }
        try {
          const r2 = await fetch(e.request);
          if (r2 && r2.ok) { const keep = r2.clone(); e.waitUntil(c.put(key, keep).catch(() => {})); }
          return r2;
        } catch (err) { return Response.error(); }
      }
      const old = (await c.match(key)) || (await caches.match(key));
      const net = fetch(e.request).catch(() => null);
      const res = old ? await Promise.race([net, new Promise(go => setTimeout(() => go(null), HQWAIT))]) : await net;
      if (res && res.ok) return res;
      if (old) {
        try { if (e.clientId) e.waitUntil(self.clients.get(e.clientId).then(cl => { if (cl) cl.postMessage({hyOld: r}); }).catch(() => {})); } catch (err) {}
        return old;
      }
      return res || Response.error();
    })());
    return;
  }
  e.respondWith((async () => {
    const hit = await caches.match(e.request);
    if (hit) return hit;
    /* (v753) 저장본이 없는 우리 스크립트·CSS 중 지문(HASH)이 있는 것 → 깃허브 + 늦으면 미러 (둘 다 안 되면 예전 길로 한 번 더) */
    if (url.origin === self.location.origin && mirrorOn(rel(e.request.url))) {
      const res = await pull(e.request.url);
      if (res) { const keep = res.clone(); e.waitUntil(caches.open(VERSION).then(c => c.put(e.request, keep)).catch(() => {})); return res; }
    }
    try {
      const res = await fetch(e.request);
      if (res && (res.ok || res.type === "opaque")) {
        const c = await caches.open(url.origin === self.location.origin && isArt(e.request.url) ? ART : VERSION);   // (v322) 그림은 그림 캐시에
        c.put(e.request, res.clone());
      }
      return res;
    } catch (err) {
      // (v289) 그림·스크립트·자료에 웹페이지(index.html)를 대신 주면 스크립트로 읽다 문법 오류가 난다 → 그냥 실패로 돌려준다
      return Response.error();
    }
  })());
});
