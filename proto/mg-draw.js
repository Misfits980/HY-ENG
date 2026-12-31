/* ═════════ 🎨 그림 맞히기 — 🎡 놀이 섬 그림 공방
   (v635) 사용자: 「1번 응 다 좋은데 글자를 직접 써야 한다고 봐」
   · ▶ 혼자 「그림 퍼즐」: 물감 칸이 하나씩 떨어지며 그림이 드러남 → 영어 단어를 직접 쳐서 맞힘 (8문제)
       💡 글자 힌트(점수 조금 깎임) · 🤔 모르겠어요 = 정답 보고 그 단어는 뒤에 한 번 더 나옴(다시 풀기)
   · 👫 같이 「그리고 맞히기」(2~6명): 차례로 그리는 사람 → 3단어 중 하나 고름 → 60초 그림 → 나머지는 영어로 쳐서 맞힘
       친 글자는 다른 친구에게 안 보임 — 친구 화면엔 ❌ / 🔥(거의) / ✅ 만 · 시간이 지나면 글자 힌트
   · 🖍️ 그려 보기: 단어 골라 그리고 🖼️ 그림첩에 저장 (같이 하기에서 내가 그린 그림도 저장)
   · 상: MG 공통 하루 3판 🪙 (혼자 = 맞힌 수 · 같이 = 1등 10 · 2등 6 · 3등 5 · 그 밖 4)
   방 데이터 /hy/day/mgd<날짜>/<방>/ { h, p, e, fd, g(방장 상태), s/<라운드>/k<n>(그림 줄) }
   시험 손잡이: MG.run.mode · .S · .G · .ready · .menuGo(k) · .key(ch) · .typeWord(s) · .submit() · .giveUp() · .hint() · .pick(i) · .demo() · .fast · .ans() */
/* (v777) 🧩 옛 화면 + 새 게임 파일 섞임 막기 — 마을에 있는 동안 새 버전이 깔리면 옛 mg-core 가 새 게임 파일을 받음(볼링이 「안 열렸어요」만 되풀이) → 마을을 한 번 새로 엶 (1분에 한 번만 · 새 mg-core 는 MG.fresh 가 있음) */
(function(){ try{ if(!window.MG || MG.fresh) return; var t=+sessionStorage.getItem("hy_rl")||0; if(Date.now()-t<60000) return; sessionStorage.setItem("hy_rl", String(Date.now())); location.reload(); }catch(e){} })();
(function(){
"use strict";
if(!window.MG) return;
/* ── 단어 [영어, 뜻, 그림, 학년, 표시] (v719 사용자: 「어려움에 코끼리 · 다 명사라 행동 동사도 · 어려움 = 초5-6 · 보통 = 초1-2·초3-4 · 쉬움 = 유아·초1-2」)
   학년 1 = 유아·초1-2(유치원·G1-2 그림 단어) · 2 = 초3-4(G3-4 책) · 3 = 초5-6(G5-6·리딩 책) — 책에 처음 나오는 곳 + key·fire 같은 쉬운 말은 1
   표시 v = 동사 · x = 혼자 퍼즐엔 안 냄(그림 이모지가 물건으로 읽힘 · 옛 기기에 없는 그림) — 같이·그려 보기에는 나옴
   ⚠ 같이 하기는 단어 번호를 주고받음 → 새 단어는 맨 뒤에만 붙일 것 (앞 139개 순서 그대로) ── */
const W=[
  ["cat","고양이","🐱",1,""],["dog","개","🐶",1,""],["bird","새","🐦",1,""],["fish","물고기","🐟",1,""],["cow","소","🐮",1,""],["pig","돼지","🐷",1,""],["duck","오리","🦆",1,""],["lion","사자","🦁",1,""],
  ["bear","곰","🐻",1,""],["frog","개구리","🐸",1,""],["ant","개미","🐜",1,""],["bee","벌","🐝",1,""],["fox","여우","🦊",1,""],["crab","게","🦀",1,""],["worm","지렁이","🪱",2,""],["horse","말","🐴",1,""],
  ["sheep","양","🐑",1,""],["mouse","쥐","🐭",1,""],["tiger","호랑이","🐯",1,""],["zebra","얼룩말","🦓",1,""],["snake","뱀","🐍",1,""],["whale","고래","🐋",1,""],["shark","상어","🦈",1,""],["panda","판다","🐼",1,""],
  ["camel","낙타","🐫",2,""],["hippo","하마","🦛",1,""],["rabbit","토끼","🐰",2,""],["monkey","원숭이","🐵",1,""],["turtle","거북이","🐢",2,""],["spider","거미","🕷️",2,""],["parrot","앵무새","🦜",2,""],["chicken","닭","🐔",2,""],
  ["elephant","코끼리","🐘",2,""],["giraffe","기린","🦒",2,""],["butterfly","나비","🦋",2,""],["dolphin","돌고래","🐬",1,""],["penguin","펭귄","🐧",2,""],["crocodile","악어","🐊",2,""],["pear","배","🍐",1,""],["corn","옥수수","🌽",1,""],
  ["cake","케이크","🍰",1,""],["milk","우유","🥛",1,""],["egg","달걀","🥚",1,""],["pie","파이","🥧",1,""],["apple","사과","🍎",1,""],["grape","포도","🍇",1,""],["lemon","레몬","🍋",2,""],["bread","빵","🍞",1,""],
  ["candy","사탕","🍬",1,""],["pizza","피자","🍕",2,""],["banana","바나나","🍌",1,""],["cheese","치즈","🧀",1,""],["carrot","당근","🥕",2,""],["tomato","토마토","🍅",1,""],["cookie","쿠키","🍪",1,""],["popcorn","팝콘","🍿",2,""],
  ["pumpkin","호박","🎃",2,""],["hamburger","햄버거","🍔",1,""],["strawberry","딸기","🍓",2,""],["watermelon","수박","🍉",2,""],["bag","가방","🎒",1,""],["bed","침대","🛏️",1,""],["box","상자","📦",1,""],["key","열쇠","🔑",1,""],
  ["cup","컵","🥤",1,""],["ball","공","⚽",1,""],["kite","연","🪁",1,""],["hat","모자","🎩",1,""],["cap","야구모자","🧢",1,""],["shoe","신발","👟",1,""],["sock","양말","🧦",1,""],["ring","반지","💍",1,""],
  ["bell","종","🔔",1,""],["lamp","램프","💡",1,""],["door","문","🚪",1,""],["book","책","📕",1,""],["drum","북","🥁",1,""],["gift","선물","🎁",1,""],["fork","포크","🍴",1,""],["chair","의자","🪑",1,""],
  ["ruler","자","📏",1,""],["clock","시계","🕐",1,""],["spoon","숟가락","🥄",1,""],["robot","로봇","🤖",1,""],["piano","피아노","🎹",1,""],["shirt","셔츠","👕",1,""],["pants","바지","👖",1,""],["dress","원피스","👗",1,""],
  ["glove","장갑","🧤",1,""],["broom","빗자루","🧹",1,""],["bottle","병","🍼",1,""],["mirror","거울","🪞",1,""],["guitar","기타","🎸",2,""],["pencil","연필","✏️",1,""],["basket","바구니","🧺",2,""],["crayon","크레용","🖍️",1,""],
  ["balloon","풍선","🎈",1,""],["glasses","안경","👓",2,""],["umbrella","우산","☂️",1,""],["scissors","가위","✂️",2,""],["computer","컴퓨터","💻",2,""],["snowman","눈사람","⛄",2,""],["monster","괴물","👾",2,""],["sun","태양","☀️",1,""],
  ["moon","달","🌙",1,""],["star","별","⭐",1,""],["rain","비","🌧️",1,""],["snow","눈","❄️",1,""],["tree","나무","🌳",1,""],["leaf","나뭇잎","🍃",1,""],["fire","불","🔥",1,""],["cloud","구름","☁️",1,""],
  ["heart","하트","❤️",1,""],["flower","꽃","🌷",1,""],["island","섬","🏝️",1,""],["rainbow","무지개","🌈",2,""],["mountain","산","⛰️",1,""],["eye","눈","👁️",1,""],["ear","귀","👂",1,""],["nose","코","👃",1,""],
  ["hand","손","✋",1,""],["foot","발","🦶",1,""],["mouth","입","👄",1,""],["tooth","이빨","🦷",1,""],["car","자동차","🚗",1,""],["bus","버스","🚌",1,""],["bike","자전거","🚲",1,""],["ship","배","🚢",1,""],
  ["boat","보트","⛵",1,""],["king","왕","🤴",1,""],["baby","아기","👶",1,""],["train","기차","🚂",1,""],["truck","트럭","🚚",1,""],["plane","비행기","✈️",1,""],["house","집","🏠",1,""],["queen","여왕","👸",2,""],
  ["rocket","로켓","🚀",1,""],["school","학교","🏫",1,""],["bridge","다리","🌉",2,""],["run","달리다","🏃",1,"v"],["walk","걷다","🚶",1,"v"],["swim","수영하다","🏊",1,"v"],["dance","춤추다","💃",1,"v"],["jump","뛰어오르다","🤸",1,"v"],
  ["clap","박수 치다","👏",1,"v"],["cry","울다","😭",1,"v"],["smile","미소 짓다","😊",1,"v"],["sleep","자다","😴",1,"v"],["hug","껴안다","🤗",1,"v"],["wave","손을 흔들다","👋",1,"v"],["think","생각하다","🤔",1,"v"],["wink","윙크하다","😉",1,"v"],
  ["cook","요리하다","🍳",1,"v"],["write","쓰다","✍️",1,"v"],["sing","노래하다","🎤",1,"v"],["ride","타다","🚴",1,"v"],["kiss","뽀뽀하다","😘",1,"v"],["ski","스키를 타다","⛷️",1,"v"],["skate","스케이트를 타다","⛸️",1,"v"],["lift","들어 올리다","🏋️",1,"v"],
  ["punch","주먹으로 치다","👊",1,"v"],["hide","숨다","🙈",1,"v"],["sit","앉다","🪑",1,"vx"],["eat","먹다","🍽️",1,"vx"],["drink","마시다","🥤",1,"vx"],["read","읽다","📖",1,"vx"],["cut","자르다","✂️",1,"vx"],["kick","발로 차다","🦵",1,"vx"],
  ["fly","날다","🕊️",1,"vx"],["draw","그리다","🎨",1,"vx"],["play","놀다","🎮",1,"vx"],["catch","잡다","🥎",1,"vx"],["bake","굽다","🥧",1,"vx"],["stand","서다","🧍",1,"vx"],["smell","냄새 맡다","👃",1,"vx"],["hop","깡충 뛰다","🐇",1,"vx"],
  ["dive","뛰어들다","🤿",1,"vx"],["sail","항해하다","⛵",1,"vx"],["fight","싸우다","🤺",1,"vx"],["beard","턱수염","🧔",2,""],["jacket","재킷","🧥",2,""],["tongue","혀","👅",2,""],["firefighter","소방관","🧑‍🚒",2,""],["scientist","과학자","🧑‍🔬",2,""],
  ["homework","숙제","📝",2,""],["football","미식축구공","🏈",2,""],["badminton","배드민턴","🏸",2,""],["goal","골대","🥅",2,""],["hospital","병원","🏥",2,""],["museum","박물관","🏛️",2,""],["station","역","🚉",2,""],["stadium","경기장","🏟️",2,""],
  ["building","건물","🏢",2,""],["potato","감자","🥔",2,""],["onion","양파","🧅",2,""],["cereal","시리얼","🥣",2,""],["pasta","파스타","🍝",2,""],["salad","샐러드","🥗",2,""],["ocean","바다","🌊",2,""],["desert","사막","🏜️",2,""],
  ["wolf","늑대","🐺",2,""],["globe","지구본","🌐",2,""],["ticket","표","🎫",2,""],["painting","그림","🖼️",2,""],["trash","쓰레기","🗑️",2,""],["shower","샤워","🚿",2,""],["money","돈","💵",2,""],["bathroom","욕실","🛁",2,""],
  ["plate","접시","🍽️",2,"x"],["knife","칼","🔪",2,""],["toilet","변기","🚽",2,""],["wedding","결혼식","💒",2,""],["stone","돌","🪨",2,"x"],["ladder","사다리","🪜",2,"x"],["climb","오르다","🧗",2,"v"],["laugh","웃다","😂",2,"v"],
  ["hurt","다치다","🤕",2,"v"],["worry","걱정하다","😟",2,"v"],["speak","말하다","🗣️",2,"v"],["teach","가르치다","🧑‍🏫",2,"v"],["ask","묻다","🙋",2,"v"],["wash","씻다","🧼",2,"vx"],["listen","귀 기울이다","🎧",2,"vx"],["call","전화하다","📞",2,"vx"],
  ["build","짓다","🏗️",2,"vx"],["cheer","응원하다","📣",2,"vx"],["hunt","사냥하다","🏹",2,"vx"],["drive","운전하다","🚗",2,"vx"],["talk","이야기하다","💬",2,"vx"],["watch","지켜보다","👀",2,"vx"],["throw","던지다","⚾",2,"vx"],["push","밀다","🛒",2,"vx"],
  ["pull","당기다","🧲",2,"vx"],["fall","넘어지다","🍂",2,"vx"],["carry","나르다","📦",2,"vx"],["pack","짐을 싸다","🧳",2,"vx"],["pilot","조종사","🧑‍✈️",3,""],["unicorn","유니콘","🦄",3,""],["bandage","붕대","🩹",3,""],["firework","불꽃놀이","🎆",3,""],
  ["castle","성","🏰",3,""],["bagel","베이글","🥯",3,""],["eagle","독수리","🦅",3,""],["candle","양초","🕯️",3,""],["fairy","요정","🧚",3,""],["puzzle","퍼즐","🧩",3,""],["chocolate","초콜릿","🍫",3,""],["volleyball","배구공","🏐",3,""],
  ["temple","절","🛕",3,""],["noodle","국수","🍜",3,""],["circus","서커스","🎪",3,""],["camera","카메라","📷",3,""],["broccoli","브로콜리","🥦",3,""],["cherry","체리","🍒",3,""],["chopsticks","젓가락","🥢",3,""],["mermaid","인어","🧜",3,""],
  ["kangaroo","캥거루","🦘",3,""],["ladybug","무당벌레","🐞",3,""],["diamond","다이아몬드","💎",3,""],["goggles","물안경","🥽",3,""],["lettuce","상추","🥬",3,""],["garlic","마늘","🧄",3,""],["violin","바이올린","🎻",3,""],["leopard","표범","🐆",3,""],
  ["peanut","땅콩","🥜",3,""],["mushroom","버섯","🍄",3,""],["radio","라디오","📻",3,""],["cactus","선인장","🌵",3,""],["rooster","수탉","🐓",3,""],["forest","숲","🌲",3,""],["grasshopper","메뚜기","🦗",3,""],["wallet","지갑","👛",3,""],
  ["planet","행성","🪐",3,""],["mosquito","모기","🦟",3,""],["sunset","해 질 녘","🌇",3,""],["squid","오징어","🦑",3,""],["motorcycle","오토바이","🏍️",3,""],["lizard","도마뱀","🦎",3,""],["lightning","번개","⚡",3,""],["dragon","용","🐉",3,""],
  ["tower","탑","🗼",3,""],["sunrise","해돋이","🌅",3,""],["muscle","근육","💪",3,""],["ambulance","구급차","🚑",3,""],["ballet","발레","🩰",3,""],["chef","요리사","🧑‍🍳",3,""],["hockey","하키","🏒",3,""],["cart","수레","🛒",3,""],
  ["earth","지구","🌍",3,""],["astronaut","우주비행사","🧑‍🚀",3,""],["calendar","달력","📅",3,""],["couch","소파","🛋️",3,""],["alarm","알람","⏰",3,""],["envelope","봉투","✉️",3,""],["luggage","여행 짐","🧳",3,""],["subway","지하철","🚇",3,""],
  ["medicine","약","💊",3,""],["cucumber","오이","🥒",3,""],["honey","꿀","🍯",3,""],["theater","극장","🎭",3,""],["hammer","망치","🔨",3,""],["shrimp","새우","🦐",3,""],["taxi","택시","🚕",3,""],["painter","화가","🧑‍🎨",3,""],
  ["battery","건전지","🔋",3,""],["keyboard","자판","⌨️",3,""],["printer","프린터","🖨️",3,""],["television","텔레비전","📺",3,""],["headphone","헤드폰","🎧",3,""],["germ","세균","🦠",3,""],["medal","메달","🏅",3,""],["trophy","트로피","🏆",3,""],
  ["fountain","분수","⛲",3,""],["ghost","유령","👻",3,""],["sunglasses","선글라스","🕶️",3,""],["smartphone","스마트폰","📱",3,""],["pineapple","파인애플","🍍",3,""],["taco","타코","🌮",3,""],["avocado","아보카도","🥑",3,""],["ribbon","리본","🎀",3,""],
  ["factory","공장","🏭",3,""],["turkey","칠면조","🦃",3,""],["squirrel","다람쥐","🐿️",3,""],["angel","천사","👼",3,""],["cottage","오두막","🏡",3,""],["bookmark","책갈피","🔖",3,""],["hotel","호텔","🏨",3,""],["hero","영웅","🦸",3,""],
  ["newspaper","신문","📰",3,""],["golfer","골프 선수","🏌️",3,""],["beef","소고기","🥩",3,""],["blood","피","🩸",3,""],["feather","깃털","🪶",3,"x"],["bucket","양동이","🪣",3,"x"],["needle","바늘","🪡",3,"x"],["olive","올리브","🫒",3,"x"],
  ["magic","마법","🪄",3,"x"],["sneeze","재채기하다","🤧",3,"v"],["surf","파도타기를 하다","🏄",3,"v"],["scream","비명을 지르다","😱",3,"v"],["celebrate","축하하다","🥳",3,"v"],["freeze","얼다","🥶",3,"v"],["pray","기도하다","🙏",3,"v"],["whisper","속삭이다","🤫",3,"v"],
  ["taste","맛보다","😋",3,"v"],["shout","소리치다","📢",3,"vx"],["shiver","떨다","🥶",3,"vx"],["knit","뜨개질하다","🧶",3,"vx"],["fry","튀기다","🍤",3,"vx"],["crash","충돌하다","💥",3,"vx"],["shave","면도하다","🪒",3,"vx"],["bloom","꽃이 피다","🌸",3,"vx"],
  ["sweep","쓸다","🧹",3,"vx"],["sew","바느질하다","🧵",3,"vx"],["paint","칠하다","🖌️",3,"vx"],["bark","짖다","🐕",3,"vx"],["greet","인사하다","🙇",3,"vx"],["relax","쉬다","🛀",3,"vx"],["search","찾다","🔍",3,"vx"],["crawl","기어가다","🐛",3,"vx"]];
const tier=i=>{ const n=W[i][0].length; return n<=4?1:n<=6?2:3; };
const TIERS=[[],[],[],[]]; W.forEach((w,i)=>TIERS[tier(i)].push(i));   /* ⭐ 수 = 철자 길이 (같이 하기 점수) */
const LV=[null,{nm:"쉬움",ic:"⭐",gr:"유아·초1-2"},{nm:"보통",ic:"⭐⭐",gr:"초1-2·초3-4"},{nm:"어려움",ic:"⭐⭐⭐",gr:"초5-6"}];
const isV=i=>!!W[i] && W[i][4].indexOf("v")>=0, soloOK=i=>!!W[i] && W[i][4].indexOf("x")<0;
/* (v719) 난이도 = 학년: 쉬움 = 학년 1 · 보통 = 학년 2 + 학년 1 가운데 5글자 넘는 것 · 어려움 = 학년 3 */
const POOL=lv=>W.map((w,i)=>i).filter(i=>{ const g=W[i][3]; return lv===1 ? g===1 : lv===3 ? g===3 : (g===2 || (g===1 && W[i][0].length>=5)); });
/* 정답 = 그 낱말 (글자 칸이 낱말 길이라 running·~s 는 칠 수 없음 — 칸이 바로 「원래 모양」을 알려 줌) */
const okAns=(i,v)=>!!W[i] && !!v && v===W[i][0];
/* 그릴 단어 셋: 동사 하나 + 길이가 다른 이름씨 둘 (안 쓴 것 먼저) */
function pick3(lv, used){ used=used||[]; const P=POOL(lv), fr=P.filter(i=>used.indexOf(i)<0), src=fr.length>=6?fr:P; const V=shuffle(src.filter(isV)), N=shuffle(src.filter(i=>!isV(i))), out=[], seen={};
  if(V.length) out.push(V[0]); N.forEach(i=>{ if(out.length<3 && !seen[tier(i)]){ seen[tier(i)]=1; out.push(i); } }); N.concat(V.slice(1)).forEach(i=>{ if(out.length<3 && out.indexOf(i)<0) out.push(i); });
  return out.sort((a,b)=>tier(a)-tier(b) || W[a][0].length-W[b][0].length); }
const chTag=i=>W[i][1]+(isV(i)?' · <b class="dwVt">동사</b>':'')+' · '+"⭐".repeat(tier(i));
/* (v736) 사용자: 「그림 그리기 도구가 부족해」 → 색 15 + 🌈 무지개 · 굵기 4 · 🪣 채우기 · ⭐ 도장(그려 보기만 — 같이 하기는 답이 보여서 뺌)
   같이 하기 글(enc)은 그대로: 색 칸(c) · 굵기 칸(s) 번호만 늘림 → 옛 기기는 새 색 = 검정 · 채우기·도장 = 점 하나로 보임 (깨지지 않음)
   c 0~7 · 8 = 지우개(흰색) · 9~15 새 색 · 30 = 🌈 무지개 · s 0~3 굵기 · 20 = 🪣 채우기 · 21~ = 도장 (도장은 c = 크기) */
const COLS=["#2b2233","#ff5a5f","#ff9a3d","#ffd23f","#3fc46a","#3ea2ff","#9a6bff","#8a5a3c","#ffffff","#ff8fc4","#ffcfa3","#9aa0ad","#9fdcff","#b6e36b","#1f7a3a","#26408f"], SIZES=[7,16,34,62], PW=1000, PH=750;
const RB=30, FILLS=20, ST0=21, STAMPS=["⭐","❤️","🌸","✨","🎀","🐾"], STSZ=[70,110,160,230];
/* (v740) 사용자: 「rgb 형태로 고르는 방식도 · 윈도우 그림판처럼 도구 추가」 — 같이 하기 글(enc)에 칸만 더함
   c 31 = 🎨 내가 고른 색 (글 맨 앞 세 값 = R G B) · s 4~7 📏 직선 · 8~11 ⬜ 네모 · 12~15 ⭕ 동그라미 · 16~19 💨 뿌리기 (굵기 = s % 4)
   직선·네모·동그라미 = 점 두 개(처음 · 끝) · 뿌리기 = 지나간 점마다 같은 씨앗으로 같은 점들 → 기기마다 똑같이 그려짐 */
const CU=31, SH={line:4, rect:8, oval:12, spray:16}, KIND=s=>s<4?"pen":s<8?"line":s<12?"rect":s<16?"oval":s<20?"spray":s===FILLS?"fill":"stamp", SZI=s=>s<4?s:(s-4)%4;
const hex2=n=>("0"+(n|0).toString(16)).slice(-2), rgbHex=(r,g,b)=>"#"+hex2(r)+hex2(g)+hex2(b);
const colOf=(S,i)=>S.c===RB ? "hsl("+(((i|0)*9)%360)+",92%,55%)" : S.c===CU ? (S.x||"#2b2233") : (COLS[S.c]||COLS[0]);
const PAL=[0,1,2,3,4,5,6,7,9,10,11,12,13,14,15];
const B36="0123456789abcdefghijklmnopqrstuvwxyz";
const PTL={d:2,g:2,b:3,c:3,m:3,p:3,f:4,h:4,v:4,w:4,y:4,k:5,j:8,x:8,q:10,z:10};
const e2=n=>{ n=Math.max(0,Math.min(1295,Math.round(n))); return B36[(n/36)|0]+B36[n%36]; };
const enc=S=>{ let o=B36[S.c]+B36[S.s]; if(S.c===CU){ const x=S.x||"#2b2233"; o+=e2(parseInt(x.slice(1,3),16))+e2(parseInt(x.slice(3,5),16))+e2(parseInt(x.slice(5,7),16)); } for(let i=0;i<S.p.length;i++) o+=e2(S.p[i]); return o; };
const dec=str=>{ if(typeof str!=="string" || str.length<2) return null; const S={c:B36.indexOf(str[0]), s:B36.indexOf(str[1]), p:[]}; for(let i=2;i+1<str.length;i+=2) S.p.push(B36.indexOf(str[i])*36+B36.indexOf(str[i+1]));
  if(S.c===CU){ const q=S.p.splice(0,3); S.x=rgbHex(q[0]&255, q[1]&255, q[2]&255); } return S; };
const norm=s=>String(s||"").toLowerCase().replace(/[^a-z]/g,"");
function lev(a,b){ const m=a.length, n=b.length; if(Math.abs(m-n)>2) return 9; let p=Array.from({length:n+1},(_,j)=>j); for(let i=1;i<=m;i++){ const c=[i]; for(let j=1;j<=n;j++) c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); p=c; } return p[n]; }
const near=(g,w)=>g.length>=2 && lev(g,w)<=(w.length>=7?2:1);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const st=(k,v)=>{ try{ return typeof store==="function" ? store(k,v) : (v===undefined?JSON.parse(localStorage.getItem(k)||"null"):localStorage.setItem(k,JSON.stringify(v))); }catch(e){ return null; } };
const sayW=w=>{ try{ say(w); }catch(e){ try{ const u=new SpeechSynthesisUtterance(w); u.lang="en-US"; u.rate=.9; speechSynthesis.speak(u); }catch(_){} } };
const encW=(i,rd)=>(i+37*rd)*3+1, decW=(v,rd)=>((v|0)-1)/3-37*rd;
const shuffle=(a,r)=>{ r=r||Math.random; for(let i=a.length-1;i>0;i--){ const j=Math.floor(r()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

/* ════ (v760) 겉모습 — 미술실 벽 · 나무 책상 · 이젤 · 크레용 · 그린 도구 그림 (그리기·맞히기 규칙은 그대로) ════ */
const DWU=s=>'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
const DWI=(()=>{ const o='stroke="#3b2433" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"', w=(b)=>'<svg viewBox="0 0 32 32" aria-hidden="true">'+b+'</svg>'; return {
  pen:w('<g '+o+'><path d="M6 26l1.6-6.4L21.2 6l4.8 4.8L12.4 24.4z" fill="#ffd23f"/><path d="M18.4 8.8l4.8 4.8L26 10.8 21.2 6z" fill="#ff8fb0"/><path d="M6 26l1.6-6.4 4.8 4.8z" fill="#ffe7c9"/></g><path d="M6 26l.7-2.9 2.2 2.2z" fill="#3b2433"/>'),
  spray:w('<g '+o+'><rect x="13" y="12" width="12" height="16" rx="3" fill="#3ea2ff"/><path d="M15 12V8.5h8V12z" fill="#e8f3ff"/><path d="M13 18h12v5H13z" fill="#ffd23f"/></g><g fill="#ff5a5f"><circle cx="9.5" cy="7" r="1.7"/><circle cx="5" cy="4.5" r="1.5"/><circle cx="5" cy="9.5" r="1.5"/><circle cx="10" cy="11.5" r="1.3"/></g>'),
  line:w('<g '+o+'><path d="M4.5 21.5L21.5 4.5l6 6L10.5 27.5z" fill="#ffc46b"/><path d="M9 17l2.5 2.5M13 13l3.5 3.5M17 9l2.5 2.5" fill="none"/></g>'),
  rect:w('<rect x="5.5" y="7" width="21" height="18" rx="2.5" fill="#d6f1ff" '+o+'/><rect x="5.5" y="7" width="21" height="18" rx="2.5" fill="none" stroke="#3ea2ff" stroke-width="4"/><rect x="3.6" y="5.1" width="24.8" height="21.8" rx="4" fill="none" stroke="#3b2433" stroke-width="1.6"/>'),
  oval:w('<circle cx="16" cy="16" r="10" fill="#ffe3e3" stroke="#ff5a5f" stroke-width="4"/><circle cx="16" cy="16" r="12.2" fill="none" stroke="#3b2433" stroke-width="1.6"/>'),
  fill:w('<g '+o+'><path d="M9 13l9-8 9 9.5-9.5 9z" fill="#c9d3e6"/><path d="M9 13l9-8" fill="none"/><path d="M10 13.5l16 1.2L17.5 23.5z" fill="#3fc46a"/><path d="M13.5 9.5C9 7 5.5 10 7 14" fill="none"/></g><path d="M7.5 17.5c2 3 3 4.5 3 6.2a3 3 0 0 1-6 0c0-1.7 1-3.2 3-6.2z" fill="#3fc46a" stroke="#3b2433" stroke-width="1.8"/>'),
  pick:w('<g '+o+'><path d="M6 26l1-4.5L17 11.5l3.5 3.5L10.5 25z" fill="#e5f5ff"/><path d="M15.5 10l6.5 6.5 1.8-1.8-1.6-1.6 3.3-3.3a3.1 3.1 0 0 0-4.3-4.3l-3.3 3.3-.6-.6z" fill="#9a6bff"/></g><path d="M8 24.5l1-3 3.5-3.5 2 2-4 4z" fill="#ff5a9a"/>'),
  erase:w('<g '+o+'><path d="M4.5 20.5L17 8l9 9-10 10h-6z" fill="#ff9fc0"/><path d="M11.5 13.5l9 9L26 17l-9-9z" fill="#5b8cff"/><path d="M10 27h17" fill="none"/></g>'),
  stamp:w('<g '+o+'><path d="M12 17c1-3-1.5-5-1.5-8a5.5 5.5 0 0 1 11 0c0 3-2.5 5-1.5 8z" fill="#ff7a6b"/><rect x="6" y="17" width="20" height="6" rx="2" fill="#ffd23f"/><path d="M8 27h16" fill="none"/></g>'),
  undo:w('<path d="M12 6L5 13l7 7v-4.5h6a4.5 4.5 0 0 1 0 9h-6V29h6a9 9 0 0 0 0-18.5h-6z" fill="#3ea2ff" '+o+'/>'),
  clr:w('<g '+o+'><path d="M8 11h16l-1.5 16h-13z" fill="#d7deea"/><path d="M5.5 8h21v3.2h-21z" fill="#ff7a6b"/><path d="M13 8V5h6v3" fill="none"/><path d="M13 15l.6 8M19 15l-.6 8" fill="none"/></g>') }; })();
/* 벽: 위 들보 · 옅은 세로줄 · 창문 · 액자 · 선반 물감 (글자 뒤라 옅게) */
const [DWWALL,DWDECO]=(()=>{ const f=(x,y,w,h,c,b)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" fill="#c98f58"/><rect x="'+(x+6)+'" y="'+(y+6)+'" width="'+(w-12)+'" height="'+(h-12)+'" fill="'+c+'"/>'+b; const H='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="620" viewBox="0 0 900 620"><g opacity=".95">', B='<g transform="translate(26 74)"><rect width="132" height="150" rx="8" fill="#fff"/><rect x="9" y="9" width="114" height="132" rx="4" fill="#bfe8ff"/><circle cx="96" cy="38" r="13" fill="#ffe9a0"/><path d="M20 92q16-26 34 0q20-18 36 4q10-8 24 0v45H9V96z" fill="#a9e0a6"/><path d="M66 9v132M9 75h114" stroke="#fff" stroke-width="7"/><rect x="-10" y="148" width="152" height="12" rx="5" fill="#e6cda8"/></g>'
  +f(742,86,128,96,"#fff6dc",'<path d="M772 164a34 34 0 0 1 68 0" fill="none" stroke="#ff8a80" stroke-width="9"/><path d="M781 164a25 25 0 0 1 50 0" fill="none" stroke="#ffd46b" stroke-width="9"/><path d="M790 164a16 16 0 0 1 32 0" fill="none" stroke="#8fd0ff" stroke-width="9"/>')
  +f(756,214,92,82,"#ffe9ef",'<path d="M802 280c-34-20-24-46-8-42 5 1 8 7 8 7s3-6 8-7c16-4 26 22-8 42z" fill="#ff9fb2"/>')
  +f(48,262,88,76,"#eef6ff",'<path d="M92 280l7 14 15 2-11 11 3 15-14-7-14 7 3-15-11-11 15-2z" fill="#ffd46b"/>')
  +'<g transform="translate(722 330)"><rect y="54" width="170" height="11" rx="4" fill="#c98f58"/><g><rect x="14" y="18" width="30" height="36" rx="5" fill="#fff"/><rect x="14" y="30" width="30" height="24" rx="5" fill="#ff8a80"/><rect x="56" y="18" width="30" height="36" rx="5" fill="#fff"/><rect x="56" y="34" width="30" height="20" rx="5" fill="#8fd0ff"/><rect x="98" y="18" width="30" height="36" rx="5" fill="#fff"/><rect x="98" y="26" width="30" height="28" rx="5" fill="#ffd46b"/></g><path d="M142 54V20m8 34V12m8 42V24" stroke="#a86f3f" stroke-width="4" stroke-linecap="round"/><circle cx="142" cy="17" r="5" fill="#a9e0a6"/><circle cx="150" cy="9" r="5" fill="#ff9fb2"/><circle cx="158" cy="21" r="5" fill="#c7b2ff"/></g>'
  +'</g></svg>'; return [DWU(H+'<rect width="900" height="16" fill="#c98f58"/><rect y="16" width="900" height="5" fill="#a86f3f"/>'+B), DWU(H+B)]; })();
const DWDESK=DWU('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="132" viewBox="0 0 420 132"><rect width="420" height="132" fill="#efc893"/><rect y="0" width="420" height="44" fill="#f2cd9b"/><rect y="88" width="420" height="44" fill="#ecc28b"/><g stroke="#c08a4e" stroke-opacity=".45" stroke-width="2"><path d="M0 1h420M0 45h420M0 89h420M150 1v44M330 45v44M80 89v43"/></g><g stroke="#fff" stroke-opacity=".45" stroke-width="2"><path d="M0 4h420M0 48h420M0 92h420"/></g><g fill="none" stroke="#b9813f" stroke-opacity=".22" stroke-width="2"><path d="M0 18q105 8 210 0t210 0M0 32q105-7 210 0t210 0M0 62q105 7 210 0t210 0M0 77q105-6 210 0t210 0M0 106q105 8 210 0t210 0M0 121q105-6 210 0t210 0"/></g><g fill="#b9813f" fill-opacity=".25"><ellipse cx="250" cy="24" rx="11" ry="6"/><ellipse cx="60" cy="69" rx="10" ry="5"/><ellipse cx="300" cy="112" rx="11" ry="6"/></g></svg>');
const DWPAPER=DWU('<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160"><g fill="#8a6a3c" fill-opacity=".05"><circle cx="14" cy="22" r="1.5"/><circle cx="52" cy="9" r="1"/><circle cx="88" cy="40" r="1.6"/><circle cx="130" cy="18" r="1.2"/><circle cx="30" cy="70" r="1.2"/><circle cx="71" cy="92" r="1.5"/><circle cx="112" cy="78" r="1"/><circle cx="148" cy="104" r="1.5"/><circle cx="20" cy="128" r="1.5"/><circle cx="60" cy="146" r="1"/><circle cx="104" cy="132" r="1.6"/></g></svg>');
const DWPROP=DWU('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 230"><g stroke="#5a3520" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="206" cy="196" rx="126" ry="12" fill="#7a4a20" fill-opacity=".22" stroke="none"/><path d="M92 136c0-46 56-78 116-78s112 28 112 68c0 26-22 30-42 28-18-2-26 8-20 22 8 20-10 32-46 32-66 0-120-26-120-72z" fill="#e9b67c"/><ellipse cx="232" cy="160" rx="17" ry="12" fill="#efc893"/><g stroke-width="2.6"><circle cx="138" cy="122" r="17" fill="#ff6b6f"/><circle cx="176" cy="92" r="17" fill="#ffd23f"/><circle cx="222" cy="82" r="17" fill="#3fc46a"/><circle cx="268" cy="98" r="17" fill="#3ea2ff"/><circle cx="154" cy="164" r="17" fill="#9a6bff"/></g><g transform="translate(398 0)"><path d="M26 92L8 22M52 90V10M78 92l20-66" stroke="#a86f3f" stroke-width="9"/><path d="M3 26C-4 10 4 2 10-2c8 6 10 14 3 24zM45 14c-3-10 2-18 7-22 6 4 10 12 7 22zM93 30c2-12 10-18 17-20 2 8 0 18-8 24z" fill="#ff8fb0" stroke-width="2.6"/><path d="M8 92h88l-9 104H17z" fill="#8fd0ff"/><path d="M11 122h82l-3 26H14z" fill="#fff" stroke="none"/><path d="M4 88h96v14H4z" fill="#bfe6ff"/></g><g transform="translate(330 176) rotate(-14)"><path d="M0 0h52v17H0z" fill="#ff9a3d"/><path d="M52 0l17 8.500L52 17z" fill="#ff9a3d"/><path d="M10 0v17M42 0v17" stroke-width="2"/></g></g></svg>');
const DWSKIN=()=>`
#mgUI .dwR{--desk:38%;background:${DWWALL} 50% 0/max(100%,900px) auto no-repeat,repeating-linear-gradient(90deg,#e4f6ec 0 34px,#ddf2e6 34px 68px)}
#mgUI .dwR>.dwDesk{position:absolute;left:0;right:0;bottom:0;height:var(--desk);z-index:0;pointer-events:none;background:linear-gradient(180deg,#fbe3bf 0 8px,#cf9455 8px 11px,rgba(120,70,25,.2) 11px,rgba(120,70,25,0) 34px),${DWDESK};border-top:3px solid #a86f3f;box-shadow:0 -6px 14px rgba(120,80,40,.14)}
#mgUI .dwBar,#mgUI .dwPl,#mgUI .dwLine,#mgUI .dwBx,#mgUI .dwFb,#mgUI .dwKb,#mgUI .dwTl{position:relative;z-index:1}
#mgUI .dwBd{z-index:1}
/* 이젤 */
#mgUI .dwBd .ez{position:absolute;inset:0;z-index:-1;pointer-events:none}
#mgUI .dwBd .ez i{position:absolute;width:18px;border-radius:7px;background:linear-gradient(90deg,#d69a5e,#c17f45 60%,#a8693a);border:2px solid #7d4b2b}
#mgUI .dwBd .ez i.a{left:15%;top:-34px;height:60px;transform:rotate(5deg)} #mgUI .dwBd .ez i.b{right:15%;top:-34px;height:60px;transform:rotate(-5deg)}
#mgUI .dwBd .ez i.c{left:11%;bottom:-46px;height:60px;transform:rotate(5deg)} #mgUI .dwBd .ez i.d{right:11%;bottom:-46px;height:60px;transform:rotate(-5deg)}
#mgUI .dwBd canvas{box-shadow:0 0 0 2px #8a5a3c,0 0 0 9px #d9a066,0 0 0 11px #a86f3f,0 0 0 13px #7d4b2b,0 16px 22px 8px rgba(80,50,20,.24)}
#mgUI .dwBd .pp{position:absolute;inset:0;border-radius:6px;pointer-events:none;background:${DWPAPER},linear-gradient(135deg,rgba(255,250,235,.0) 60%,rgba(214,180,130,.16));box-shadow:inset 0 3px 8px rgba(120,80,40,.18)}
#mgUI .dwBd .ledge{left:-20px;right:-20px;bottom:-30px;height:20px;border:2px solid #7d4b2b;border-radius:7px;background:linear-gradient(180deg,#eab980 0 5px,#d09156 5px);box-shadow:0 5px 0 rgba(80,45,20,.22)}
#mgUI .dwBd .ledge i{bottom:14px;width:9px;height:26px;border:1.5px solid rgba(60,36,51,.55);border-radius:4px 4px 2px 2px}
#mgUI .dwBd::before,#mgUI .dwBd::after{width:64px;height:20px;top:-9px;opacity:.92;background:repeating-linear-gradient(90deg,#ff9f8a 0 8px,#ffb7a6 8px 16px)} #mgUI .dwBd::after{background:repeating-linear-gradient(90deg,#7cc4ff 0 8px,#a3d7ff 8px 16px)}
/* 위 띠 */
#mgUI .dwBar b{box-shadow:0 3px 0 #4A2E1F,0 6px 10px rgba(80,50,20,.16)} #mgUI .dwTm{height:18px;box-shadow:0 3px 0 rgba(74,46,31,.25)} #mgUI .dwTm i{background:linear-gradient(180deg,rgba(255,255,255,.55) 0 35%,rgba(255,255,255,0) 36%),linear-gradient(90deg,#3fc46a,#ffd23f)} #mgUI .dwTm.low i{background:linear-gradient(180deg,rgba(255,255,255,.5) 0 35%,rgba(255,255,255,0) 36%),#ff5a5f}
#mgUI .dwLine:empty{height:36px} #mgUI .dwLine figure{border-radius:3px;box-shadow:0 3px 7px rgba(80,50,20,.28)} #mgUI .dwLine figure::before{border-radius:3px;box-shadow:inset -2px 0 0 rgba(0,0,0,.14),0 1px 2px rgba(0,0,0,.2)}
/* 고르기 카드 = 스케치북 종이 */
#mgUI .dwOv{border-radius:6px;background:repeating-linear-gradient(180deg,rgba(120,170,220,.16) 0 1.5px,transparent 1.5px 30px),#fffaf0;color:#3b2433}
#mgUI .dwOv .ch{gap:12px;padding-top:8px} #mgUI .dwOv .ch button[data-p]{position:relative;border:2.5px solid #e6cfa6;background:#fff;box-shadow:0 5px 0 #d9bfa0,0 10px 16px rgba(120,80,40,.14);min-height:140px;padding-top:16px}
#mgUI .dwOv .ch button[data-p]:nth-child(1){transform:rotate(-1.6deg)} #mgUI .dwOv .ch button[data-p]:nth-child(3){transform:rotate(1.6deg)} #mgUI .dwOv .ch button[data-p]:active{transform:translateY(3px)}
#mgUI .dwOv .ch button[data-p]::before{content:"";position:absolute;left:50%;top:-9px;width:46px;height:16px;margin-left:-23px;border-radius:2px;background:repeating-linear-gradient(90deg,#ffd46b 0 6px,#ffe19a 6px 12px);transform:rotate(-3deg)} #mgUI .dwOv .ch button[data-p]:nth-child(2)::before{background:repeating-linear-gradient(90deg,#8fd0ff 0 6px,#b5e1ff 6px 12px)} #mgUI .dwOv .ch button[data-p]:nth-child(3)::before{background:repeating-linear-gradient(90deg,#ff9fb2 0 6px,#ffbccb 6px 12px)}
#mgUI .dwOv .ch button[data-a]{transform:translateX(calc(50% + 6px));border:2.5px solid #e6cfa6;box-shadow:0 5px 0 #d9bfa0} #mgUI .dwOv .pic{width:min(46%,300px);aspect-ratio:4/3;border:9px solid #d9a066;outline:2px solid #7d4b2b;outline-offset:-1px;border-radius:6px;background:#fff;box-shadow:0 8px 14px rgba(80,50,20,.28);transform:rotate(-2deg);overflow:hidden} #mgUI .dwOv .pic img{width:100%;height:100%;display:block;object-fit:cover}
@media (min-width:700px) and (min-height:900px) and (orientation:portrait){ #mgUI .dwOv .ch button[data-a]{transform:translateX(calc(50% + 8px))} #mgUI .dwOv .ko{font-size:24px} #mgUI .dwOv .en{font-size:52px} }
/* 글자 칸 · 자판 */
#mgUI .dwBx i{background:linear-gradient(180deg,#fff,#f4f0ff);box-shadow:0 3px 0 rgba(91,58,122,.35)}
#mgUI .dwFb,#mgUI .dwTl .wd{color:#4a2c14;text-shadow:0 1px 0 rgba(255,246,226,.75)} #mgUI .dwTl .wd b{color:#5b2f86}
/* 크레용 */
#mgUI .dwTl{gap:5px} #mgUI .dwTl div.r.cl{align-items:flex-end;gap:2px 5px;align-self:center;max-width:100%;padding:4px 10px 4px;border-radius:16px;background:linear-gradient(180deg,rgba(110,66,26,.34),rgba(110,66,26,.14));box-shadow:inset 0 3px 6px rgba(80,45,15,.35),0 2px 0 rgba(255,246,226,.7)}
#mgUI .dwTl div.r.cl button.c{position:relative;width:32px;height:30px;margin-top:10px;border-radius:3px 3px 6px 6px;border:0;box-shadow:inset 3px 0 0 rgba(255,255,255,.32),inset -4px 0 0 rgba(0,0,0,.14),0 3px 3px rgba(80,45,15,.35);transition:transform .14s cubic-bezier(.34,1.56,.64,1)}
#mgUI .dwTl div.r.cl button.c::before{content:"";position:absolute;left:3px;right:3px;top:-10px;height:11px;background:inherit;clip-path:polygon(36% 0,64% 0,100% 100%,0 100%);filter:brightness(.9)}
#mgUI .dwTl div.r.cl button.c::after{content:"";position:absolute;left:0;right:0;top:6px;bottom:5px;background:linear-gradient(180deg,rgba(40,20,30,.35) 0 2px,rgba(255,255,255,.34) 2px calc(100% - 2px),rgba(40,20,30,.35) calc(100% - 2px));pointer-events:none}
#mgUI .dwTl div.r.cl button.c.on{transform:translateY(-7px) scale(1.08);z-index:1;box-shadow:inset 3px 0 0 rgba(255,255,255,.32),inset -4px 0 0 rgba(0,0,0,.14),0 0 0 3px #fff,0 0 0 6px #5b3a7a}
#mgUI .dwTl div.r.cl button.c.rb{background:linear-gradient(180deg,#ff5a5f 0 17%,#ff9a3d 17% 34%,#ffd23f 34% 51%,#3fc46a 51% 68%,#3ea2ff 68% 84%,#9a6bff 84%)} #mgUI .dwTl div.r.cl button.c.rb::before{background:#ff5a5f}
#mgUI .dwTl label.c.cu{width:38px;height:38px;align-self:center;box-shadow:0 0 0 3px #fff,0 3px 4px 2px rgba(80,45,15,.4)} #mgUI .dwTl label.c.cu.on{box-shadow:0 0 0 3px #fff,0 0 0 6px #5b3a7a}
/* 도구 */
#mgUI .dwTl button.m svg,#mgUI .dwTl button[data-t] svg{width:24px;height:24px;display:block}
#mgUI .dwTl button.m{height:47px;min-width:49px;border:2.5px solid #c99a62;background:linear-gradient(180deg,#fffdf7,#fff1d8);box-shadow:0 4px 0 #a86f3f;color:#4a2c14;padding:0 6px;gap:0} #mgUI .dwTl button.m small{font-size:11.5px;opacity:1;margin-top:1px}
#mgUI .dwTl button.m.on{background:linear-gradient(180deg,#ffe08a,#ffc23d);border-color:#5b3a7a;color:#3b2433;box-shadow:0 1px 0 #5b3a7a,0 0 0 3px rgba(91,58,122,.28);transform:translateY(3px)}
#mgUI .dwTl button[data-t=undo],#mgUI .dwTl button[data-t=clr]{display:inline-flex;align-items:center;justify-content:center;width:46px;height:46px;border:2.5px solid #c99a62;background:linear-gradient(180deg,#fffdf7,#fff1d8);box-shadow:0 4px 0 #a86f3f}
#mgUI .dwTl button.s{border:2.5px solid #c99a62;background:linear-gradient(180deg,#fffdf7,#fff1d8);box-shadow:0 4px 0 #a86f3f} #mgUI .dwTl button.s.on{border-color:#5b3a7a;background:#ffd46b;box-shadow:0 0 0 3px #fff,0 0 0 6px #ff8466}
#mgUI .dwTl button.go{background:linear-gradient(180deg,#5bd883,#33b45c);box-shadow:0 4px 0 #1f7d3e;font-size:18px;height:46px;text-shadow:0 1px 0 rgba(0,60,20,.4)}
#mgUI .dwKb button{background:linear-gradient(180deg,#fffaf0,#f4deb4);border:2px solid #c99a62;box-shadow:0 4px 0 #a86f3f}
#mgUI .dwKb button.go{background:linear-gradient(180deg,#5bd883,#33b45c);border-color:#1f7d3e;box-shadow:0 4px 0 #1f7d3e} #mgUI .dwKb button.gv{background:linear-gradient(180deg,#f6edff,#e3d1ff);border-color:#a98ad0;box-shadow:0 4px 0 #8a68b8}
/* 손에 든 크레용 (그리는 자리를 따라다님) */
#mgUI .dwPen{position:absolute;left:0;top:0;width:58px;height:58px;z-index:2;pointer-events:none;opacity:0;transition:opacity .18s;will-change:transform} #mgUI .dwPen.on{opacity:1} #mgUI .dwPen svg{position:absolute;left:0;bottom:0;width:100%;height:100%;filter:drop-shadow(3px 4px 2px rgba(60,36,20,.28))}
/* 그림첩 = 벽에 건 액자 */
#mgUI .dwGal{background:${DWWALL} 50% 58px/max(100%,900px) auto no-repeat,repeating-linear-gradient(90deg,#e4f6ec 0 34px,#ddf2e6 34px 68px)} #mgUI .dwGal .gh{background:#fff6e3;border-bottom:3px solid #c98f58}
#mgUI .dwGal figure{border-radius:6px;border:7px solid #d9a066;outline:2px solid #7d4b2b;outline-offset:-1px;box-shadow:0 8px 12px rgba(80,50,20,.26);background:#fffaf0} #mgUI .dwGal figure img{border-radius:2px}
/* 학원 아이패드(768×954 쯤) — 높이는 예전만큼(종이가 안 작아지게) · 옆으로만 넓게 */
@media (min-width:700px) and (min-height:900px) and (max-height:1099px) and (orientation:portrait){
  #mgUI .dwTl{gap:4px;width:min(100%,780px)} #mgUI .dwTl .wd{line-height:1.15} #mgUI .dwKb{width:min(100%,780px)} #mgUI .dwKb button{max-width:70px;font-size:23px}
  #mgUI .dwTl div.r.cl{gap:3px 6px;padding:3px 14px 3px;flex-wrap:nowrap} #mgUI .dwTl div.r.cl button.c{flex:0 1 35px;min-width:0;width:35px;height:28px;margin-top:9px} #mgUI .dwTl div.r.cl button.c::before{top:-9px;height:10px} #mgUI .dwTl label.c.cu{width:36px;height:36px}
  #mgUI .dwTl div.r.dwTr{flex-wrap:nowrap;gap:6px} #mgUI .dwTl button.m,#mgUI .dwTl div.r.dwTr button.m{width:60px;min-width:0;flex:0 1 60px;height:46px;padding:0 2px} #mgUI .dwTl button[data-t=undo],#mgUI .dwTl button[data-t=clr]{width:46px;height:44px;flex:none} #mgUI .dwTl button.s,#mgUI .dwTl button.go{height:42px} #mgUI .dwTl button.s{width:42px}
  #mgUI .dwOv .ch{width:min(100%,560px);gap:16px} #mgUI .dwOv .ch button[data-p]{min-height:170px} #mgUI .dwOv .ch button .e{font-size:62px} #mgUI .dwOv .ch button .w{font-size:24px} #mgUI .dwOv>div:first-child{font-size:23px!important} #mgUI .dwPen{width:80px;height:80px}
}
/* 큰 패드 세로 — 도구를 크게 */
@media (min-width:700px) and (min-height:1100px) and (orientation:portrait){
  #mgUI .dwTl{gap:9px;width:min(100%,780px)} #mgUI .dwTl .wd{font-size:21px;line-height:1.2} #mgUI .dwTl .wd b{font-size:28px}
  #mgUI .dwTl div.r{gap:9px} #mgUI .dwTl div.r.cl{gap:6px 6px;padding:8px 14px 7px;flex-wrap:nowrap} #mgUI .dwTl div.r.cl button.c{flex:0 1 35px;min-width:0;width:35px;height:42px;margin-top:15px} #mgUI .dwTl div.r.cl button.c::before{top:-15px;height:16px} #mgUI .dwTl div.r.cl button.c::after{top:12px;bottom:10px} #mgUI .dwTl label.c.cu{width:48px;height:48px}
  #mgUI .dwTl div.r.dwTr{gap:7px;flex-wrap:nowrap} #mgUI .dwTl button.m,#mgUI .dwTl div.r.dwTr button.m{width:59px;min-width:0;height:64px;padding:0 2px;border-radius:16px;flex:0 1 59px} #mgUI .dwTl button.m svg,#mgUI .dwTl button[data-t] svg{width:34px;height:34px} #mgUI .dwTl button.m small{font-size:13px}
  #mgUI .dwTl button[data-t=undo],#mgUI .dwTl button[data-t=clr]{width:56px;height:56px;flex:none} #mgUI .dwTl button.s{width:52px;height:52px} #mgUI .dwTl button.st{width:56px;height:56px;font-size:30px} #mgUI .dwTl button.go{height:54px;font-size:23px;padding:0 26px}
  #mgUI .dwKb{gap:9px;width:min(100%,780px)} #mgUI .dwKb div{gap:7px} #mgUI .dwKb button{max-width:70px;min-height:56px;font-size:27px;border-radius:12px} #mgUI .dwKb button.w{font-size:19px} #mgUI .dwBx i{height:58px;width:max(var(--bw,36px),46px);font-size:32px} #mgUI .dwFb{font-size:21px}
  #mgUI .dwOv .ch{width:min(100%,640px);gap:18px} #mgUI .dwOv .ch button[data-p]{min-height:200px} #mgUI .dwOv .ch button .e{font-size:76px} #mgUI .dwOv .ch button .w{font-size:28px} #mgUI .dwOv .ch button small{font-size:16px} #mgUI .dwOv>div:first-child{font-size:26px!important}
  #mgUI .dwBar{width:min(100%,780px)} #mgUI .dwBar b{font-size:20px;padding:5px 16px} #mgUI .dwMe{width:58px;height:58px} #mgUI .dwTm{height:22px}
  #mgUI .dwPen{width:92px;height:92px}
}
/* 가로 화면 · 낮은 화면 */
#mgUI .dwR.dwLand .dwBd .ez{display:none} #mgUI .dwR.dwLand{background:linear-gradient(180deg,#c98f58 0 16px,#a86f3f 16px 21px,rgba(0,0,0,0) 21px),repeating-linear-gradient(90deg,#e4f6ec 0 34px,#ddf2e6 34px 68px)}
/* 도구가 없을 때(단어 고르기) 책상 위 — 팔레트 · 붓통 · 크레용 */
#mgUI .dwSp{position:relative;z-index:1;width:min(100%,560px);background:${DWPROP} 50% 62%/contain no-repeat;pointer-events:none} #mgUI .dwR.dwLand .dwSp{background:none}
@media (orientation:landscape) and (min-height:700px){ #mgUI .dwR.dwLand.dwK{background:linear-gradient(180deg,#c98f58 0 16px,#a86f3f 16px 21px,rgba(0,0,0,0) 21px),${DWDECO} 100% 116px/900px auto no-repeat,repeating-linear-gradient(90deg,#e4f6ec 0 34px,#ddf2e6 34px 68px)} }
@media (max-height:740px) and (orientation:portrait){ #mgUI .dwTl{gap:3px} #mgUI .dwTl div.r.cl{padding:2px 8px 3px;gap:1px 5px} #mgUI .dwTl div.r.cl button.c{width:31px;height:24px;margin-top:9px} #mgUI .dwTl div.r.cl button.c::before{top:-9px;height:10px} #mgUI .dwTl div.r.cl button.c::after{top:6px;bottom:5px} #mgUI .dwTl button.m{height:43px} #mgUI .dwTl button.m svg,#mgUI .dwTl button[data-t] svg{width:21px;height:21px} #mgUI .dwTl button[data-t=undo],#mgUI .dwTl button[data-t=clr],#mgUI .dwTl button.go{height:44px} #mgUI .dwTl label.c.cu{width:34px;height:34px} }
/* (v765) 좁은 휴대폰 세로(갤럭시 360 · 384 · 412) — 도구가 336px 이라 그림판이 150px 이던 것 → 크레용 한 줄 10개(2줄) · 도구 8개 한 줄 · 굵기+되돌리기+지우기 한 줄 (≈ 230px) */
@media (max-width:430px) and (orientation:portrait){
  #mgUI .dwFb{font-size:14.5px;letter-spacing:-.02em} #mgUI .dwBx:empty{min-height:16px} #mgUI .dwR.dwTight{gap:6px}
  #mgUI .dwTl{gap:5px} #mgUI .dwTl .wd{font-size:14.5px;line-height:1.2} #mgUI .dwTl .wd b{font-size:19px}
  #mgUI .dwTl div.r.cl{width:100%;box-sizing:border-box;justify-content:flex-start;gap:1px 2px;padding:3px 8px 4px} #mgUI .dwTl div.r.cl button.c{flex:0 0 calc((100% - (var(--n,10) - 1) * 2px - 0.5px) / var(--n,10));width:auto;min-width:0} #mgUI .dwTl label.c.cu{flex:0 0 auto;width:28px;height:28px;margin:5px 0 0}
  #mgUI .dwTl div.r.dwTr.nr{flex-wrap:nowrap;gap:3px} #mgUI .dwTl div.r.dwTr.nr button.m{flex:1 1 0;min-width:0;padding:0 1px;height:46px} #mgUI .dwTl div.r.dwTr.nr button.m small{font-size:10px;letter-spacing:-.08em;white-space:nowrap}
  #mgUI .dwTl div.r.dwTr.n9{gap:2px} #mgUI .dwTl div.r.dwTr.n9 button.m{padding:0} #mgUI .dwTl div.r.dwTr.n9 button.m small{font-size:9.5px;letter-spacing:-.12em}
  #mgUI .dwTl div.r.dwSz{gap:7px} }
#mgUI .dwTl div.r.dwSz{align-items:center} #mgUI .dwTl div.r.dwSz button[data-t=undo]{margin-left:8px}
#mgUI .dwR.dwTight .dwLine{display:none} #mgUI .dwR.dwTight .dwBd .ez i.a,#mgUI .dwR.dwTight .dwBd .ez i.b{top:-8px;height:34px}   /* 빨랫줄이 없으면 이젤 못이 위 이름표를 덮음 → 못을 짧게 */
@media (orientation:landscape) and (max-height:620px){ #mgUI .dwTl div.r.cl{padding:4px 8px 3px;gap:3px 4px} #mgUI .dwTl div.r.cl button.c{width:26px;height:22px;margin-top:8px} #mgUI .dwTl div.r.cl button.c::before{top:-8px;height:9px} #mgUI .dwTl div.r.cl button.c::after{top:5px;bottom:4px} #mgUI .dwTl label.c.cu{width:28px;height:28px} #mgUI .dwTl button.m svg,#mgUI .dwTl button[data-t] svg{width:22px;height:22px} #mgUI .dwTl button[data-t=undo],#mgUI .dwTl button[data-t=clr],#mgUI .dwTl button.s{width:38px;height:38px} #mgUI .dwTl button.go{height:38px;font-size:15px} #mgUI .dwKb button{border-width:1.5px;box-shadow:0 3px 0 #a86f3f} }
@media (prefers-reduced-motion:reduce){ #mgUI .dwTl div.r.cl button.c{transition:none} }
`;
function css(){ if(document.getElementById("dwCss")) return; const s=document.createElement("style"); s.id="dwCss"; s.textContent=`
#mgUI .dwR{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:7px;pointer-events:auto;color:#3b2433;font-family:var(--kr);
  padding:calc(56px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) calc(8px + env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));
  background:radial-gradient(circle at 12% 18%,rgba(255,90,95,.18) 0 46px,transparent 47px),radial-gradient(circle at 88% 12%,rgba(62,162,255,.2) 0 38px,transparent 39px),radial-gradient(circle at 92% 78%,rgba(255,210,63,.25) 0 54px,transparent 55px),radial-gradient(circle at 6% 86%,rgba(63,196,106,.2) 0 40px,transparent 41px),
  repeating-linear-gradient(90deg,#fff3dd 0 26px,#ffeccc 26px 52px)}
#mgUI .dwR *{box-sizing:border-box}
#mgUI .dwBar{display:flex;align-items:center;gap:8px;width:min(100%,640px);flex:none}
#mgUI .dwMe{width:46px;height:46px;border-radius:50%;flex:none;border:3px solid #fff;box-shadow:0 2px 0 #d9bfa0,0 0 0 2px #5b3a7a;background:#2b3a5a;transition:transform .2s}
#mgUI .dwMe.hop{animation:dwHop .5s}
@keyframes dwHop{30%{transform:translateY(-10px) scale(1.12)}60%{transform:translateY(0) scale(.95)}}
#mgUI .dwPl span canvas{width:26px;height:26px;border-radius:50%;vertical-align:middle;margin:-4px 4px -4px -4px;background:#2b3a5a}
#mgUI .dwLine{position:relative;width:min(100%,640px);height:58px;flex:none;display:flex;justify-content:space-around;align-items:flex-start}
#mgUI .dwLine::before{content:"";position:absolute;left:-2%;right:-2%;top:8px;height:16px;border-top:2px solid #8a5a3c;border-radius:50%}
#mgUI .dwLine figure{margin:10px 0 0;width:58px;height:44px;background:#fff;box-shadow:0 2px 4px rgba(0,0,0,.18);transform:rotate(var(--r,0deg));position:relative;display:flex;align-items:center;justify-content:center;font-size:24px}
#mgUI .dwLine figure img{width:100%;height:100%;object-fit:cover}
#mgUI .dwLine figure::before{content:"";position:absolute;left:50%;top:-8px;width:8px;height:16px;margin-left:-4px;background:var(--pc,#ff8466);border-radius:2px}
@media (max-height:760px){ #mgUI .dwLine{display:none} #mgUI .dwBd .ez i.a,#mgUI .dwBd .ez i.b{top:-8px;height:34px} }   /* (v765) 못이 이름표·「그려 보기」를 덮던 것 */
#mgUI .dwCfL{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:9}   /* (v740) 색종이가 화면 밑으로 나가며 판이 한순간 길어지던 것(89~104px) → 잘리는 층 안에서만 */
#mgUI .dwCf{position:absolute;top:-20px;width:10px;height:14px;pointer-events:none;animation:dwFall 1.6s ease-in forwards;z-index:9}
@keyframes dwFall{to{transform:translateY(110vh) rotate(720deg)}}
#mgUI .dwBar b{background:#FFF6E3;color:#4A2E1F;border:3px solid #4A2E1F;box-shadow:0 3px 0 #4A2E1F;border-radius:999px;padding:3px 11px;font-weight:400;font-size:16px;white-space:nowrap}
#mgUI .dwTm{flex:1;height:16px;border-radius:9px;background:#fff;overflow:hidden;border:3px solid #4A2E1F}
#mgUI .dwTm i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#3fc46a,#ffd23f);transform-origin:left;transition:transform .2s linear}
#mgUI .dwTm.low i{background:#ff5a5f}
#mgUI .dwPl{display:flex;flex-wrap:wrap;gap:5px;justify-content:center;width:min(100%,640px);flex:none}
#mgUI .dwPl span{background:#fff;border:2px solid #e4cfb0;border-radius:12px;padding:3px 8px;font-size:13.5px;position:relative;transition:transform .15s}
#mgUI .dwPl span.me{border-color:#ff8466} #mgUI .dwPl span.dr{background:#ffe9a8;border-color:#ffb02e} #mgUI .dwPl span.ok{background:#d6f7de;border-color:#3fc46a}
#mgUI .dwPl span em{position:absolute;right:-6px;top:-12px;font-style:normal;font-size:18px;animation:dwPop .9s forwards}
@keyframes dwPop{0%{transform:scale(.3)}25%{transform:scale(1.3)}70%{opacity:1}100%{opacity:0;transform:translateY(-8px)}}
#mgUI .dwBd{position:relative;flex:none;margin-top:auto;margin-bottom:20px;width:min(100%,640px,calc((100vh - 410px)*4/3));width:min(100%,640px,calc((100dvh - 410px)*4/3));aspect-ratio:4/3;max-width:100%}
#mgUI .dwBd.dwT{width:min(100%,640px,calc((100vh - 330px)*4/3));width:min(100%,640px,calc((100dvh - 330px)*4/3))}
#mgUI .dwBd canvas{position:absolute;inset:0;width:100%;height:100%;border-radius:6px;background:#fff;touch-action:none;box-shadow:0 0 0 7px #c48a58,0 0 0 10px #8a5a3c,0 14px 24px rgba(91,58,122,.25)}
#mgUI .dwBd .ledge{position:absolute;left:-14px;right:-14px;bottom:-24px;height:14px;background:linear-gradient(#b07a50,#8a5a3c);border-radius:4px;box-shadow:0 3px 0 rgba(0,0,0,.15);pointer-events:none}
#mgUI .dwBd .ledge i{position:absolute;bottom:10px;width:7px;height:34px;border-radius:3px 3px 1px 1px;transform:rotate(var(--r));transform-origin:bottom}
#mgUI .dwBd::before,#mgUI .dwBd::after{content:"";position:absolute;width:70px;height:20px;top:-8px;background:rgba(255,132,102,.7);border-radius:3px;z-index:2;pointer-events:none}
#mgUI .dwBd::before{left:14px;transform:rotate(-8deg)} #mgUI .dwBd::after{right:14px;transform:rotate(7deg);background:rgba(62,162,255,.6)}
#mgUI .dwVb{display:none;position:absolute;left:50%;bottom:-13px;transform:translateX(-50%);z-index:3;white-space:nowrap;background:#5b3a7a;color:#fff;border:2px solid #fff;border-radius:99px;padding:2px 12px;font-size:14px;font-weight:700;box-shadow:0 2px 0 rgba(0,0,0,.18);pointer-events:none}
#mgUI .dwVb.on{display:block}
#mgUI .dwVt{display:inline-block;background:#5b3a7a;color:#fff;border-radius:6px;padding:0 5px;font-size:.92em;font-weight:700}
#mgUI .puSeg button .dwSg{display:block;font-size:11px;opacity:.85;line-height:1.15;margin-top:1px}
#mgUI .dwCov{position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(3,1fr);border-radius:14px;overflow:hidden;pointer-events:none}
#mgUI .dwCov i{display:flex;align-items:center;justify-content:center;font-style:normal;font-size:min(7vw,34px);color:rgba(255,255,255,.75);font-family:var(--en);font-weight:900;transition:transform .55s cubic-bezier(.5,-0.4,.8,.6),opacity .55s;box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)}
#mgUI .dwCov i.off{transform:translateY(130%) rotate(24deg) scale(.6);opacity:0}
#mgUI .dwOv{position:absolute;inset:0;border-radius:14px;display:none;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(255,248,234,.94);z-index:3;text-align:center;padding:10px}
#mgUI .dwOv.on{display:flex}
#mgUI .dwVote{position:absolute;inset:0;z-index:30;display:none;flex-direction:column;align-items:center;gap:8px;overflow:auto;color:#fff;font-family:var(--kr);
  padding:calc(56px + env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) calc(12px + env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));
  background:radial-gradient(circle at 50% 30%,rgba(255,201,74,.25),transparent 60%),radial-gradient(circle at 20% 15%,#fff 0 1.3px,transparent 2px) 0 0/58px 58px,linear-gradient(#2a1d6e,#0e1240)}
#mgUI .dwVote.on{display:flex}
#mgUI .dwVote h3{margin:0;font-weight:400;font-size:clamp(28px,8vw,40px);color:#ffd860;-webkit-text-stroke:7px #0D0F33;paint-order:stroke fill;transform:rotate(-3deg);text-align:center;line-height:1.15}
#mgUI .dwVote .sub{font-size:16px;background:rgba(255,255,255,.13);border-radius:999px;padding:4px 14px;text-align:center}
#mgUI .dwVote .tm{width:min(100%,520px);height:12px;border:2px solid #FFC94A;border-radius:8px;background:#0D0F33;overflow:hidden;flex:none} #mgUI .dwVote .tm i{display:block;height:100%;background:#FFC94A;transform-origin:left;transition:transform .3s linear}
#mgUI .dwVote .gr{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;width:min(100%,560px);padding:6px 2px 10px}
@media (min-width:640px){ #mgUI .dwVote .gr{grid-template-columns:repeat(3,1fr)} }
#mgUI .dwVote figure{margin:0;position:relative;background:#FFF6E3;border:3px solid #4A2E1F;border-radius:14px;padding:6px 6px 4px;box-shadow:0 0 0 3px #FFC94A,0 6px 0 3px #0D0F33;color:#4A2E1F;cursor:pointer;transform:rotate(var(--r,0deg));transition:transform .15s}
#mgUI .dwVote figure:nth-child(odd){--r:-1.5deg} #mgUI .dwVote figure:nth-child(even){--r:1.5deg}
#mgUI .dwVote figure:active{transform:scale(.96)}
#mgUI .dwVote figure .im{width:100%;aspect-ratio:4/3;border-radius:8px;background:#fff center/cover;display:flex;align-items:center;justify-content:center;font-size:48px;border:2px solid rgba(74,46,31,.25)}
#mgUI .dwVote figcaption{display:flex;justify-content:space-between;align-items:center;gap:4px;padding:4px 2px 0;font-size:14px;white-space:nowrap;overflow:hidden}
#mgUI .dwVote figcaption b{font-family:var(--en);font-weight:900;font-size:15px;overflow:hidden;text-overflow:ellipsis}
#mgUI .dwVote figure.mine{cursor:default;opacity:.62} #mgUI .dwVote figure.mine::after{content:"내 그림";position:absolute;top:-10px;left:-6px;background:#3ea2ff;color:#fff;border:2px solid #4A2E1F;border-radius:9px;font-size:12px;padding:1px 7px;transform:rotate(-8deg)}
#mgUI .dwVote figure.pick{box-shadow:0 0 0 4px #FF4FA8,0 6px 0 4px #0D0F33;transform:scale(1.04) rotate(0deg)} #mgUI .dwVote figure.pick::after{content:"❤️ 내 투표";position:absolute;top:-12px;right:-6px;background:#FF4FA8;color:#fff;border:2px solid #4A2E1F;border-radius:9px;font-size:13px;padding:1px 8px;transform:rotate(8deg)}
#mgUI .dwVote.done figure:not(.pick){opacity:.5}
#mgUI .dwVote .vc{position:absolute;bottom:34px;right:4px;background:#FF4FA8;color:#fff;border:2px solid #4A2E1F;border-radius:999px;font-size:15px;padding:0 9px;font-family:var(--en);font-weight:900}
#mgUI .dwVote .aw{display:flex;flex-direction:column;align-items:center;gap:6px;width:min(100%,420px)}
#mgUI .dwVote .aw figure{width:100%;cursor:default;--r:-2deg} #mgUI .dwVote .aw .rb{background:#2FD49A;border:3px solid #0D0F33;border-radius:14px;padding:4px 20px;font-size:24px;box-shadow:0 5px 0 #0D0F33;margin-bottom:-4px;z-index:1}
#mgUI .puR .dwAw{display:flex;align-items:center;gap:8px;justify-content:center;margin:0 0 8px;font-size:15px} #mgUI .puR .dwAw img{width:64px;height:48px;object-fit:cover;border-radius:8px;border:2px solid #FFC94A;background:#fff}
#mgUI .dwOv .big{font-size:min(20vw,110px);line-height:1}
#mgUI .dwOv .en{font-family:var(--en);font-weight:900;font-size:min(10vw,46px);color:#5b3a7a;letter-spacing:.04em}
#mgUI .dwOv .ko{font-size:18px;opacity:.8}
#mgUI .dwOv .ch{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:min(100%,520px)}   /* (v757) 세 장이 2+1 로 꺾이던 것 → 한 줄에 셋 */
#mgUI .dwOv .ch button{font:inherit;border:0;border-radius:16px;background:#fff;box-shadow:0 4px 0 #d9bfa0;padding:10px 4px;min-width:0;min-height:128px;justify-content:center;display:flex;flex-direction:column;align-items:center;gap:2px;color:#3b2433}
#mgUI .dwOv .ch button .e{font-size:44px;line-height:1.15} #mgUI .dwOv .ch button .w{font-family:var(--en);font-weight:900;font-size:clamp(15px,4.4vw,21px);max-width:100%;overflow-wrap:anywhere;line-height:1.1} #mgUI .dwOv .ch button small{font-size:12px;opacity:.75}
#mgUI .dwOv .ch button:active{transform:translateY(3px);box-shadow:0 1px 0 #d9bfa0}
#mgUI .dwBx{display:flex;gap:4px;justify-content:center;flex:none;min-height:46px;transition:transform .1s}
#mgUI .dwBx i{width:var(--bw,36px);height:46px;border-radius:10px;background:#fff;border:3px solid #5b3a7a;display:flex;align-items:center;justify-content:center;font-style:normal;font-family:var(--en);font-weight:900;font-size:24px;color:#3b2433}
#mgUI .dwBx i.h{color:#c9b6e0} #mgUI .dwBx i.cur{border-color:#ff8466;box-shadow:0 0 0 3px rgba(255,132,102,.35)} #mgUI .dwBx.ok i{background:#d6f7de;border-color:#3fc46a} #mgUI .dwBx.no{animation:dwShake .35s}
@keyframes dwShake{25%{transform:translateX(-9px)}50%{transform:translateX(8px)}75%{transform:translateX(-5px)}}
#mgUI .dwFb{min-height:24px;font-size:17px;flex:none;text-align:center;margin-bottom:auto}
#mgUI .dwKb{margin-top:auto;width:min(100%,640px);display:flex;flex-direction:column;gap:6px;flex:none}
#mgUI .dwKb div{display:flex;gap:5px;justify-content:center}
#mgUI .dwKb button{font:inherit;flex:1;max-width:58px;min-height:48px;border:0;border-radius:8px;background:linear-gradient(#fff8e6,#f1dcb2);box-shadow:0 4px 0 #b88a55,inset 0 -2px 0 rgba(120,80,30,.12);position:relative;font-family:var(--en);font-weight:900;font-size:21px;color:#6a4022;padding:0;touch-action:manipulation}
#mgUI .dwKb button.dn{transform:translateY(3px);box-shadow:none;background:#ffe9a8}
#mgUI .dwKb button.w{max-width:none;flex:1.6;font-family:var(--kr);font-weight:400;font-size:15px;white-space:nowrap;letter-spacing:-.02em} #mgUI .dwKb button.go{background:#3fc46a;color:#fff;box-shadow:0 3px 0 #2a8a4a} #mgUI .dwKb button.gv{background:#efe3ff;box-shadow:0 3px 0 #c9b6e0}
#mgUI .dwKb.off{opacity:.45;pointer-events:none}
/* (v740) 같이 하기: 자판 ↔ 도구 ↔ 아무것도 없음(고르기·보여 주기) 이 바뀌어도 칠판 크기 그대로 — 둘 중 큰 높이를 아래에 늘 비워 둠 (사용자: 「자판 나오면 화면이 작아지고 커지고」) */
#mgUI .dwKb,#mgUI .dwTl{justify-content:flex-end} #mgUI .dwSp{flex:none;margin-top:auto;display:none} #mgUI .dwPr{position:absolute!important;left:0;top:0;visibility:hidden!important;pointer-events:none!important;display:flex!important;margin:0!important}
#mgUI .dwTl{margin-top:auto;width:min(100%,720px);display:flex;flex-direction:column;gap:6px;flex:none}
#mgUI .dwTl .wd{text-align:center;font-size:16px} #mgUI .dwTl .wd b{font-family:var(--en);font-weight:900;font-size:21px;color:#5b3a7a}
#mgUI .dwTl div.r{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
#mgUI .dwTl button{font:inherit;border:0;border-radius:50%;width:44px;height:44px;box-shadow:0 3px 0 rgba(0,0,0,.18);padding:0;font-size:20px;background:#fff;touch-action:manipulation}
#mgUI .dwTl div.r.cl{gap:5px} #mgUI .dwTl div.r.cl button.c{width:36px;height:36px} #mgUI .dwTl button.c.rb{background:conic-gradient(#ff5a5f,#ffd23f,#3fc46a,#3ea2ff,#9a6bff,#ff5a5f)}
#mgUI .dwTl button.m{border-radius:14px;width:auto;min-width:52px;height:46px;padding:0 9px;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;line-height:1;font-size:20px;gap:1px}
#mgUI .dwTl button.m small{font-size:10.5px;opacity:.8} #mgUI .dwTl button.m.on{background:#5b3a7a;color:#fff;box-shadow:0 3px 0 #3b2450}
#mgUI .dwTl button.st{font-size:24px} #mgUI .dwTl button.st.on{box-shadow:0 0 0 3px #fff,0 0 0 6px #ff8466}
#mgUI .dwTl .c.off{opacity:.45}
/* (v740) 고른 표시 = 단추 모양 그대로 동그란 고리 (outline 은 옛 아이패드 사파리 15 에서 네모로 그려졌음 — 사용자 사진) · 🎨 내 색 = 기기 색 고르기 창(RGB) · 도구 줄 */
#mgUI .dwTl label.c.cu{position:relative;display:inline-block;flex:none;width:36px;height:36px;border-radius:50%;background:conic-gradient(from 0deg,#ff3b3b,#ffd23f,#3fc46a,#3ea2ff,#9a6bff,#ff3b3b);box-shadow:0 3px 0 rgba(0,0,0,.18);overflow:hidden;cursor:pointer}
#mgUI .dwTl label.c.cu::before{content:"";position:absolute;inset:7px;border-radius:50%;background:var(--cu,#ff6fae);border:2px solid #fff}
#mgUI .dwTl label.c.cu b{position:absolute;right:-3px;bottom:-4px;font-size:15px;line-height:1;font-weight:400;pointer-events:none}
#mgUI .dwTl label.c.cu input{position:absolute;inset:0;width:100%;height:100%;opacity:0;border:0;padding:0;margin:0;cursor:pointer}
#mgUI .dwTl label.c.cu.on{box-shadow:0 0 0 3px #fff,0 0 0 6px #5b3a7a;overflow:visible}
#mgUI .dwTl label.c.cu.on input{border-radius:50%}
#mgUI .dwTl div.r.dwTr{gap:4px} #mgUI .dwTl div.r.dwTr button.m{min-width:46px;padding:0 5px}
#mgUI .dwTl .hint{align-self:center;font-size:14px;color:#5b3a7a}
#mgUI .dwTl .c.on{box-shadow:0 0 0 3px #fff,0 0 0 6px #5b3a7a} #mgUI .dwTl button.s{display:flex;align-items:center;justify-content:center} #mgUI .dwTl button.s i{display:block;background:#3b2433;border-radius:50%}
#mgUI .dwTl button.s.on{box-shadow:0 0 0 3px #fff,0 0 0 6px #ff8466} #mgUI .dwTl button.tx{border-radius:14px;width:auto;padding:0 14px;font-size:16px} #mgUI .dwTl button.go{background:#3fc46a;color:#fff}
#mgUI .dwMenu{position:absolute;inset:0;background:inherit;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:calc(58px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));z-index:4}
#mgUI .dwMenu.on{display:flex}
#mgUI .dwMenu h2{margin:0;font-weight:400;font-size:34px;color:#5b3a7a;text-shadow:0 3px 0 #fff} #mgUI .dwMenu .sub{font-size:14px;opacity:.8;text-align:center}
#mgUI .dwMenu .g{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:min(100%,520px)}
#mgUI .dwMenu .g button{font:inherit;border:0;border-radius:20px;padding:12px 8px;min-height:104px;background:#fff;box-shadow:0 5px 0 #d9bfa0;color:#3b2433;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:18px}
#mgUI .dwMenu .g button .e{font-size:36px} #mgUI .dwMenu .g button small{font-size:12.5px;opacity:.75} #mgUI .dwMenu .g button.big{grid-column:1/-1;background:linear-gradient(135deg,#ff8466,#ffb02e);color:#fff;box-shadow:0 5px 0 #c8642e;min-height:92px}
#mgUI .dwMenu .g button:active{transform:translateY(4px);box-shadow:0 1px 0 #d9bfa0}
#mgUI .dwMenu .lv{display:flex;gap:6px} #mgUI .dwMenu .lv button{font:inherit;border:0;border-radius:14px;padding:8px 12px;min-height:44px;background:rgba(255,255,255,.7);color:#3b2433;font-size:15px} #mgUI .dwMenu .lv button.on{background:#5b3a7a;color:#fff}
#mgUI .dwMenu .out{font:inherit;border:0;border-radius:14px;padding:10px 18px;min-height:46px;background:rgba(91,58,122,.15);color:#3b2433;font-size:16px}
#mgUI .dwMenu .bst{font-size:13.5px;opacity:.85;text-align:center}
#mgUI .dwGal{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;gap:10px;padding:0 14px calc(14px + env(safe-area-inset-bottom));z-index:5;background:#fff3dd;overflow:auto}   /* (v756) 사용자 12-21 「혼자 그리기 할 때 창이 겹쳐서 안 나가진다」 — 그림첩이 「✕ 나가기」를 반투명으로 덮어(눌러도 안 됨) · 「☰ 메뉴」는 그림 12장 밑(휴대폰 화면 밖) → 불투명 · 위에 늘 보이는 「◀ 메뉴」 줄 */
#mgUI .dwGal .gh{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;width:calc(100% + 28px);margin:0 -14px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:#fff3dd;box-shadow:0 4px 10px rgba(91,58,122,.12)}
#mgUI .dwGal .gh h3{flex:1;text-align:center} #mgUI .dwGal .gh .n{font-size:14px;color:#5b3a7a;opacity:.75;min-width:64px;text-align:right} #mgUI .dwGal .gh button{min-height:48px;padding:8px 14px;box-shadow:0 4px 0 #3b2352}
#mgUI .dwGal.on{display:flex} #mgUI .dwGal h3{margin:0;font-weight:400;font-size:24px;color:#5b3a7a}
#mgUI .dwGal .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;width:min(100%,720px)}
#mgUI .dwGal figure{margin:0;background:#fff;border-radius:12px;padding:6px;box-shadow:0 4px 0 #e0c39a;text-align:center;font-size:13px}
#mgUI .dwGal figure img{width:100%;border-radius:8px;display:block;aspect-ratio:4/3;object-fit:cover} #mgUI .dwGal figure b{font-family:var(--en);font-weight:900;font-size:16px;color:#5b3a7a}
#mgUI .dwGal .none{opacity:.7;margin:30px 0} #mgUI .dwGal button{font:inherit;border:0;border-radius:14px;padding:10px 18px;min-height:46px;background:#5b3a7a;color:#fff;font-size:16px}
@media (orientation:landscape) and (max-height:620px){
  #mgUI .dwR{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto auto auto 1fr;grid-template-areas:"bd bar" "bd pl" "bd bx" "bd fb" "bd kb";column-gap:14px;row-gap:5px;align-items:start;justify-items:center;padding-top:calc(52px + env(safe-area-inset-top))}
  #mgUI .dwBd,#mgUI .dwBd.dwT{grid-area:bd;width:auto;height:calc(100vh - 62px - env(safe-area-inset-top) - env(safe-area-inset-bottom));height:calc(100dvh - 62px - env(safe-area-inset-top) - env(safe-area-inset-bottom));max-width:58vw}
  #mgUI .dwBar{grid-area:bar} #mgUI .dwPl{grid-area:pl} #mgUI .dwBx{grid-area:bx} #mgUI .dwFb{grid-area:fb} #mgUI .dwKb,#mgUI .dwTl{grid-area:kb;align-self:end}
  #mgUI .dwKb button{min-height:36px;font-size:17px} #mgUI .dwBx i{height:38px;font-size:20px} #mgUI .dwBx{min-height:40px} #mgUI .dwMe{width:34px;height:34px;border-width:2px} #mgUI .dwBd,#mgUI .dwBd.dwT{margin-bottom:0} #mgUI .dwKb{gap:4px}
  #mgUI .dwMenu .g{grid-template-columns:repeat(4,1fr);width:min(100%,760px)} #mgUI .dwMenu .g button.big{grid-column:auto}
  #mgUI .dwTl button{width:38px;height:38px;font-size:18px} #mgUI .dwTl div.r.cl{gap:4px} #mgUI .dwTl div.r.cl button.c,#mgUI .dwTl label.c.cu{width:30px;height:30px} #mgUI .dwTl label.c.cu::before{inset:6px} #mgUI .dwTl button.m,#mgUI .dwTl div.r.dwTr button.m{height:38px;min-width:36px;padding:0 4px} #mgUI .dwTl button.m small{display:none} #mgUI .dwTl{gap:4px} #mgUI .dwTl div.r{gap:4px}
  #mgUI .dwTl .wd{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:14px;max-width:100%} #mgUI .dwTl .wd b{font-size:17px} #mgUI .dwTl button.tx{font-size:14px;padding:0 10px}
}
/* (v736) 사용자: 「가로 세로 크기가 안 맞아」 — 가로 화면(패드 가로 · PC)은 칠판이 작게 가운데 + 옆이 텅 빔 · 낮은 가로에선 칠판이 4:3 이 아니게 늘어남
   → 가로면 늘 칠판 왼쪽 · 도구 오른쪽 · 칠판 크기는 fitBd 가 남은 자리에 맞춰 4:3 그대로 (가로 · 세로 모두 정해 줌) */
#mgUI .dwR.dwLand{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:auto auto auto auto 1fr;grid-template-areas:"bd bar" "bd pl" "bd bx" "bd fb" "bd kb";column-gap:14px;row-gap:5px;align-items:start;justify-items:center;padding-top:calc(52px + env(safe-area-inset-top))}
#mgUI .dwR.dwLand .dwBd{grid-area:bd;margin:0;max-width:none} #mgUI .dwR.dwLand .dwBar{grid-area:bar} #mgUI .dwR.dwLand .dwPl{grid-area:pl} #mgUI .dwR.dwLand .dwBx{grid-area:bx} #mgUI .dwR.dwLand .dwFb{grid-area:fb} #mgUI .dwR.dwLand .dwKb,#mgUI .dwR.dwLand .dwTl{grid-area:kb;align-self:end}
/* (v765) 가로로 든 휴대폰(높이 400 아래 · 크롬 주소창이 있으면 320쯤) — 「✔ 확인」·굵기 줄이 화면 아래로 나가 누를 수 없었음(740×320 에서 37px)
   까닭: 「✕ 나가기」를 피하려고 화면 전체를 52px 내렸는데 나가기는 왼쪽(칠판 쪽)에만 있음 → 칠판만 내리고 오른쪽 줄은 맨 위부터 · 아주 낮으면 칸·자판을 조금 납작하게 */
@media (orientation:landscape) and (max-height:400px){ #mgUI .dwR,#mgUI .dwR.dwLand{padding-top:calc(6px + env(safe-area-inset-top))} #mgUI .dwBd,#mgUI .dwBd.dwT,#mgUI .dwR.dwLand .dwBd{margin-top:46px} }
@media (orientation:landscape) and (max-height:345px){ #mgUI .dwR,#mgUI .dwR.dwLand{row-gap:3px} #mgUI .dwFb{min-height:18px;font-size:13.5px} #mgUI .dwBx{min-height:34px} #mgUI .dwBx i{height:32px;font-size:18px} #mgUI .dwKb button{min-height:32px;font-size:16px} #mgUI .dwKb{gap:3px}
  #mgUI .dwTl button,#mgUI .dwTl button.m,#mgUI .dwTl div.r.dwTr button.m{width:34px;height:34px;min-width:34px} #mgUI .dwTl div.r.cl button.c{height:19px} #mgUI .dwTl{gap:3px} }
#mgUI .dwR.dwLand .dwLine{display:none}
/* (v741) 낮은 가로 휴대폰(667×375): 빈 글자 칸(46px)·빈 안내 줄(24px)이 자리를 먹어 「✔ 다 그렸어요」·굵기 줄이 화면 밖 → 비었으면 접음 */
#mgUI .dwR.dwLand .dwBx:empty,#mgUI .dwR.dwLand .dwFb:empty{display:none}
#mgUI .dwR.dwLand .dwBar,#mgUI .dwR.dwLand .dwPl,#mgUI .dwR.dwLand .dwKb,#mgUI .dwR.dwLand .dwTl{width:100%}`+DWSKIN(); document.head.appendChild(s); }

function start(api){
  const SFX=api.sfx, O=api.opt||{};
  api.menu=true; css();
  let gone=false, paused=false, fast=0, mode="menu", ready=false;
  const SET=Object.assign({lv:2}, st("hyeng_proto_dwset")||{});
  const now=()=>{ try{ return srvNow(); }catch(e){ return Date.now(); } };
  const TM=[]; const later=(s,fn)=>TM.push({t:fast?Math.min(s,.05):s, fn});
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(50,1,.1,10);
  /* ── 화면 ── */
  const U=api.ui, R=document.createElement("div"); R.className="dwR"; U.insertBefore(R, U.querySelector(".mgTop"));
  R.innerHTML='<div class="dwDesk"></div><div class="dwBar"><canvas class="dwMe dwPor" data-k="me"></canvas><b class="rd"></b><div class="dwTm"><i></i></div><b class="sc"></b></div><div class="dwPl"></div>'+
    '<div class="dwLine"></div><div class="dwBd"><div class="ez"><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i></div><div class="ledge"><i style="left:18px;--r:-12deg;background:#ff5a5f"></i><i style="left:30px;--r:-4deg;background:#3ea2ff"></i><i style="left:42px;--r:8deg;background:#ffd23f"></i><i style="right:30px;--r:10deg;background:#3fc46a"></i></div><canvas width="'+PW+'" height="'+PH+'"></canvas><div class="pp"></div><div class="dwPen"></div><div class="dwCov"></div><div class="dwVb">🏃 무엇을 하고 있나요? · 동사</div><div class="dwOv"></div></div>'+
    '<div class="dwBx"></div><div class="dwFb"></div><div class="dwKb"></div><div class="dwTl"></div><div class="dwSp"></div><div class="dwKb dwPr" aria-hidden="true"></div><div class="dwTl dwPr" aria-hidden="true"></div>'+
    '<div class="dwMenu"></div><div class="dwGal"></div><div class="dwVote"></div>';
  ["pointerdown","pointermove","pointerup"].forEach(t=>R.addEventListener(t, e=>e.stopPropagation()));
  const $=s=>R.querySelector(s);
  /* (개선) 얼굴 사진 (나 · 친구) — 캐릭터를 작은 장면에 세워 찍어 둠 */
  const PSc=new THREE.Scene(); PSc.background=new THREE.Color(0x2b3a5a); PSc.add(new THREE.HemisphereLight(0xffffff,0x445566,.85)); { const l=new THREE.DirectionalLight(0xffffff,.55); l.position.set(.6,1.4,1.4); PSc.add(l); }
  const AVS={}, PCACHE={}; let porDirty=1, frN=0;
  function avFor(k, av){ if(AVS[k]) return AVS[k]; try{ const A=buildAvatar(av||{}); const i=Object.keys(AVS).length; A.g.position.x=i*4; PSc.add(A.g); const cm=new THREE.PerspectiveCamera(26,1,.1,10); cm.position.set(i*4+.05,1.0,1.75); cm.lookAt(i*4,.88,0); AVS[k]={A, cm}; porDirty=1; return AVS[k]; }catch(e){ return null; } }
  avFor("me", api.av);
  function react(k, ex, s){ const o=AVS[k]; if(!o) return; o.A.setExpr(ex); o.t=s||1.4; porDirty=1; if(k==="me"){ const m=$(".dwMe"); if(m){ m.classList.remove("hop"); void m.offsetWidth; if(ex==="grin") m.classList.add("hop"); } } }
  function porRender(rn){ frN++; Object.keys(AVS).forEach(k=>{ const o=AVS[k]; if(o.t>0){ o.t-=1/60; if(o.t<=0){ o.A.setExpr(o.A.expr0||"smile"); porDirty=1; } } });
    if(!porDirty){ if(frN%30===0) porCopy(); return; } porDirty=0;   /* (v714) 🐢 그림(그래픽 → 캔버스 옮기기)은 표정이 바뀔 때만 · 30프레임마다는 이미 그린 것을 새 칸에 붙이기만 */ const sz=64; Object.keys(AVS).forEach(k=>{ const o=AVS[k]; let c=PCACHE[k]; if(!c){ c=PCACHE[k]=document.createElement("canvas"); c.width=c.height=sz*2; }
      try{ rn.setScissorTest(true); rn.setScissor(0,0,sz,sz); rn.setViewport(0,0,sz,sz); rn.render(PSc,o.cm); const pr=rn.getPixelRatio(), q=Math.round(sz*pr); c.getContext("2d").clearRect(0,0,c.width,c.height); c.getContext("2d").drawImage(rn.domElement,0,rn.domElement.height-q,q,q,0,0,c.width,c.height); }catch(e){} });
    rn.setScissorTest(false); const cv0=rn.domElement; rn.setViewport(0,0,cv0.width/rn.getPixelRatio(),cv0.height/rn.getPixelRatio()); porCopy(); }
  function porCopy(){ R.querySelectorAll("canvas.dwPor").forEach(el=>{ const c=PCACHE[el.dataset.k]; if(!c) return; if(el.width!==c.width){ el.width=c.width; el.height=c.height; } const q=el.getContext("2d"); q.clearRect(0,0,el.width,el.height); q.drawImage(c,0,0); }); }
  function confetti(n){ const C=["#ff5a5f","#ffd23f","#3fc46a","#3ea2ff","#9a6bff","#ff8466"]; for(let i=0;i<n;i++){ const d=document.createElement("i"); d.className="dwCf"; d.style.left=(Math.random()*100)+"%"; d.style.background=C[i%6]; d.style.animationDelay=(Math.random()*.4)+"s"; d.style.animationDuration=(1.2+Math.random()*.8)+"s"; let L=R.querySelector(".dwCfL"); if(!L){ L=document.createElement("div"); L.className="dwCfL"; R.appendChild(L); } L.appendChild(d); setTimeout(()=>d.remove(), 2600); } }
  const GL=()=>{ const L=st("hyeng_proto_dwg"); return Array.isArray(L) ? L.filter(x=>x && typeof x==="object" && x.d) : []; };   /* (v777) 그림첩 — 깨진 칸은 빼고 */
  function lineGal(){ const L=GL().slice(0,5), el=$(".dwLine"); if(!el) return; const PC=["#ff8466","#3ea2ff","#3fc46a","#ffd23f","#9a6bff"]; const n=Math.max(4, L.length);
    el.innerHTML=Array.from({length:n},(_,i)=>{ const x=L[i]; return '<figure style="--r:'+((i%2?1:-1)*(3+i*2))+'deg;--pc:'+PC[i%5]+'">'+(x?'<img src="'+x.d+'" alt="">':["🎨","🖌️","🌈","⭐","🖍️"][i%5])+'</figure>'; }).join(""); }
  const cv=$(".dwBd canvas"), g=cv.getContext("2d"), BD=$(".dwBd"), COV=$(".dwCov"), OV=$(".dwOv"), BX=$(".dwBx"), FB=$(".dwFb"), KB=$(".dwKb"), TL=$(".dwTl"), PL=$(".dwPl"), VB=$(".dwVb"), MENU=$(".dwMenu"), GAL=$(".dwGal"), VT=$(".dwVote");
  const FIT={now:0}; const show=(el,v)=>{ el.style.display=v?"":"none"; FIT.now=1; };   /* (v740) 자판·도구가 바뀐 다음 틱에 바로 맞춤 (12틱 기다리면 느린 패드에서 칠판이 한 번 튐) */
  const SNAP={k:[], cv:null};   /* (v736) 다시 그리기 빠르게: 마지막 하나 빼고 그린 모습을 기억 (채우기가 많아도 느려지지 않게) */
  function clearBoard(){ g.globalCompositeOperation="source-over"; g.fillStyle="#fff"; g.fillRect(0,0,PW,PH); SNAP.k=[]; }
  const rbCol=i=>"hsl("+((i*9)%360)+",92%,55%)";
  function flood(x0, y0, hex){ x0=Math.max(0,Math.min(PW-1,x0|0)); y0=Math.max(0,Math.min(PH-1,y0|0)); let im; try{ im=g.getImageData(0,0,PW,PH); }catch(e){ return; } const d=im.data;
    const r=parseInt(hex.slice(1,3),16), gg=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16), o0=(y0*PW+x0)*4, tr=d[o0], tg=d[o0+1], tb=d[o0+2];
    if(Math.abs(tr-r)+Math.abs(tg-gg)+Math.abs(tb-b)<12) return;
    const TOL=120, seen=new Uint8Array(PW*PH), m=i=>{ const o=i*4; return Math.abs(d[o]-tr)+Math.abs(d[o+1]-tg)+Math.abs(d[o+2]-tb)<=TOL; }, stk=[y0*PW+x0];
    while(stk.length){ let i=stk.pop(); if(seen[i]) continue; const y=(i/PW)|0; let x=i-y*PW; while(x>0 && !seen[i-1] && m(i-1)){ x--; i--; } let up=false, dn=false;
      for(; x<PW && !seen[i] && m(i); x++, i++){ seen[i]=1; if(y>0){ const u=i-PW; if(!seen[u] && m(u)){ if(!up){ stk.push(u); up=true; } } else up=false; } if(y<PH-1){ const v=i+PW; if(!seen[v] && m(v)){ if(!dn){ stk.push(v); dn=true; } } else dn=false; } } }
    for(let y=0;y<PH;y++) for(let x=0;x<PW;x++){ const i=y*PW+x; if(!seen[i] && !((x>0&&seen[i-1]===1)||(x<PW-1&&seen[i+1]===1)||(y>0&&seen[i-PW]===1)||(y<PH-1&&seen[i+PW]===1))) continue; const o=i*4; d[o]=r; d[o+1]=gg; d[o+2]=b; d[o+3]=255; }   /* 1칸 더 = 선 둘레 흰 테두리 없게 */
    g.putImageData(im,0,0); }
  /* (v740) 💨 뿌리기 점 — 점 자리·순서로 정한 씨앗 (기기마다 같음) */
  function sprayAt(x, y, k, w){ let sd=(x*73856093 ^ y*19349663 ^ k*83492791)>>>0; const rnd=()=>{ sd=(sd*1664525+1013904223)>>>0; return sd/4294967296; }, R=w*1.5, n=12+Math.round(w*.6), d=Math.max(3.2, w/5.5);   /* 점 크기·수 = 굵기에 맞춤 */
    for(let j=0;j<n;j++){ const a=rnd()*6.2832, r=Math.sqrt(rnd())*R; g.fillRect(x+Math.cos(a)*r-d/2, y+Math.sin(a)*r-d/2, d, d); } }
  function paint(S){ const p=S.p; if(!p || !p.length) return; const K=KIND(S.s);
    if(S.s===FILLS){ flood(p[0], p[1], S.c===RB ? "#ff5a5f" : colOf(S)); return; }
    if(K==="line" || K==="rect" || K==="oval" || K==="spray"){ const w=SIZES[SZI(S.s)]||SIZES[1]; g.strokeStyle=g.fillStyle=colOf(S); g.lineWidth=w; g.lineCap=g.lineJoin="round";
      if(K==="spray"){ for(let i=0;i+1<p.length;i+=2){ if(S.c===RB) g.fillStyle=colOf(S, i/2); sprayAt(p[i], p[i+1], i/2, w); } return; }
      const x0=p[0], y0=p[1], x1=p.length>=4?p[p.length-2]:x0, y1=p.length>=4?p[p.length-1]:y0; if(S.c===RB) g.strokeStyle=colOf(S, 6);
      g.beginPath(); if(K==="line"){ g.moveTo(x0,y0); g.lineTo(x1,y1); } else if(K==="rect"){ g.rect(Math.min(x0,x1), Math.min(y0,y1), Math.abs(x1-x0), Math.abs(y1-y0)); }
      else { const rx=Math.abs(x1-x0)/2, ry=Math.abs(y1-y0)/2; if(rx<1 && ry<1){ g.arc(x0,y0,w/2,0,7); g.fill(); return; } g.ellipse((x0+x1)/2, (y0+y1)/2, Math.max(rx,.5), Math.max(ry,.5), 0, 0, 7); }
      g.stroke(); return; }
    if(S.s>=ST0 && S.s<ST0+STAMPS.length){ const z=STSZ[S.c]||STSZ[1]; g.save(); g.textAlign="center"; g.textBaseline="middle"; g.font=z+'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(STAMPS[S.s-ST0], p[0], p[1]); g.restore(); return; }
    const rb=S.c===RB, c=colOf(S, 0), w=SIZES[S.s]||SIZES[1]; g.strokeStyle=g.fillStyle=c; g.lineWidth=w; g.lineCap=g.lineJoin="round";
    if(p.length<=2){ g.beginPath(); g.arc(p[0],p[1],w/2,0,7); g.fill(); return; }
    if(rb){ for(let i=2;i<p.length;i+=2){ g.strokeStyle=rbCol(i/2); g.beginPath(); g.moveTo(p[i-2],p[i-1]); g.lineTo(p[i],p[i+1]); g.stroke(); } return; }
    g.beginPath(); g.moveTo(p[0],p[1]); for(let i=2;i<p.length-2;i+=2){ g.quadraticCurveTo(p[i],p[i+1],(p[i]+p[i+2])/2,(p[i+1]+p[i+3])/2); } g.lineTo(p[p.length-2],p[p.length-1]); g.stroke(); }
  function redraw(list, keys){ keys=keys||list; const K=SNAP.k; let n=0;
    if(SNAP.cv && K.length && K.length<=keys.length && K.every((k,i)=>k===keys[i])) n=K.length;
    if(n){ g.globalCompositeOperation="source-over"; g.drawImage(SNAP.cv,0,0); } else clearBoard();
    const L=list.length; for(let i=n;i<L;i++){ if(i===L-1 && L-1>n){ try{ if(!SNAP.cv){ SNAP.cv=document.createElement("canvas"); SNAP.cv.width=PW; SNAP.cv.height=PH; } const q=SNAP.cv.getContext("2d"); q.clearRect(0,0,PW,PH); q.drawImage(cv,0,0); SNAP.k=keys.slice(0,L-1); }catch(e){} } paint(list[i]); } }
  /* (v777) 큰 그림이 흐렸음 — 글꼴 이모지는 작은 사진(아이패드 160px · 갤럭시 136px)이라 520px 로 늘리면 뭉개짐 → 선으로 된 그림(assets/mg/draw/*.svg · Twemoji CC-BY)을 받아 또렷하게. 못 받으면 전처럼 글꼴로 */
  const EPB="../assets/mg/draw/", EPI={}; let epN=0;
  function epCode(e){ const c=[...e].map(x=>x.codePointAt(0).toString(16)); return (c.indexOf("200d")>=0 ? c : c.filter(x=>x!=="fe0f")).join("-"); }
  function epLoad(e){ if(EPI[e]) return EPI[e]; return EPI[e]=new Promise((ok,no)=>{ const m=new Image(); m.onload=()=>ok(m); m.onerror=()=>{ delete EPI[e]; no(); }; m.src=EPB+epCode(e)+".svg"; }); }
  function emojiPic(e){ const n=++epN; const font=()=>{ clearBoard(); g.save(); g.textAlign="center"; g.textBaseline="middle"; g.font='520px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; g.fillText(e, PW/2, PH/2+30); g.restore(); };
    font(); epLoad(e).then(m=>{ if(n!==epN || !S || W[S.cur]===undefined || W[S.cur][2]!==e) return; const z=Math.min(PW,PH)*.8; clearBoard(); g.drawImage(m,(PW-z)/2,(PH-z)/2,z,z); }).catch(()=>{}); const nx=S && S.q && S.q[0]; if(nx!==undefined && W[nx]) epLoad(W[nx][2]).catch(()=>{}); }
  function thumb(){ try{ const c=document.createElement("canvas"); c.width=200; c.height=150; c.getContext("2d").drawImage(cv,0,0,200,150); return c.toDataURL("image/jpeg",.7); }catch(e){ return ""; } }
  function galAdd(i){ const L=GL(); const d=thumb(); if(!d) return; L.unshift({w:W[i][0], ko:W[i][1], d, at:Date.now()}); st("hyeng_proto_dwg", L.slice(0,12)); }
  /* ── 내 기록 ── */
  const REC=()=>{ let r=st("hyeng_proto_dwr"); if(!r || typeof r!=="object" || Array.isArray(r)) r={};   /* (v777) 저장값이 깨져도 열리게 */ r.best=r.best|0; r.ok=r.ok|0; r.drawn=r.drawn|0; r.recent=Array.isArray(r.recent)?r.recent:[]; return r; };
  const saveRec=r=>st("hyeng_proto_dwr", r);
  /* ── 글자 칸 · 자판 ── */
  let typed="", wordLen=0, hintMap={}, kbOn=false, onSubmit=null;
  function boxes(okWord){ const n=wordLen; if(!n){ BX.innerHTML=""; return; } const bw=Math.max(22,Math.min(38, Math.floor((Math.min(BD.clientWidth||360, 640)-4*n)/n))); BX.style.setProperty("--bw", bw+"px");
    let h=""; for(let i=0;i<n;i++){ const t=okWord?okWord[i]:typed[i]; h+='<i class="'+(t?"":(hintMap[i]?"h":""))+(!okWord && i===typed.length?" cur":"")+'">'+esc(t||hintMap[i]||"")+'</i>'; } BX.innerHTML=h; BX.classList.toggle("ok", !!okWord); }
  function kb(on){ kbOn=on; KB.classList.toggle("off", !on); }
  function kbBuild(extra, noHint){ KB.innerHTML=kbHtml(extra, noHint); }
  function kbHtml(extra, noHint){ const rows=["qwertyuiop","asdfghjkl","zxcvbnm"]; return rows.map((r,i)=>'<div>'+r.split("").map(c=>'<button data-k="'+c+'">'+c+'<sub style="position:absolute;right:4px;bottom:2px;font-size:9px;opacity:.6">'+(PTL[c]||1)+'</sub></button>').join("")+(i===2?'<button class="w" data-k="bs">⌫</button>':'')+'</div>').join("")+
      '<div>'+(noHint?'':'<button class="w gv" data-k="hint">💡 힌트</button>')+(extra||'')+'<button class="w go" data-k="ok" style="flex:2.4">✔ 확인</button></div>'; }
  KB.addEventListener("pointerdown", e=>{ const b=e.target.closest("button"); if(!b) return; e.preventDefault(); b.classList.add("dn"); setTimeout(()=>b.classList.remove("dn"),110); key(b.dataset.k); });
  function key(k){ if(!kbOn || gone) return; if(S){ S.idle=0; } if(k==="bs"){ typed=typed.slice(0,-1); boxes(); return; } if(k==="ok"){ if(onSubmit) onSubmit(); return; } if(k==="hint"){ if(mode==="solo") soloHint(); return; } if(k==="give"){ if(mode==="solo") giveUp(); return; }
    if(/^[a-z]$/.test(k) && typed.length<wordLen){ typed+=k; try{ SFX.tone(700+typed.length*40,.05,"triangle",.03); }catch(e){} boxes(); if(typed.length===wordLen) setTimeout(()=>{ if(typed.length===wordLen && onSubmit) onSubmit(); }, 160); } }
  const onKey=e=>{ if(gone || !kbOn) return; if(e.key==="Backspace"){ key("bs"); e.preventDefault(); } else if(e.key==="Enter") key("ok"); else if(/^[a-zA-Z]$/.test(e.key)) key(e.key.toLowerCase()); };
  window.addEventListener("keydown", onKey);
  const fb=(t)=>{ FB.textContent=t||""; };
  const shake=()=>{ BX.classList.remove("no"); void BX.offsetWidth; BX.classList.add("no"); };
  /* ── 위 막대 ── */
  const TMB=$(".dwTm i"), TMW=$(".dwTm");
  function bar(rd, sc, frac){ $(".dwBar .rd").textContent=rd; $(".dwBar .sc").textContent=sc; TMB.style.transform="scaleX("+Math.max(0,Math.min(1,frac))+")"; TMW.classList.toggle("low", frac<.2); }

  /* ══ 메뉴 ══ */
  function menuShow(){ mode="menu"; kb(false); VB.classList.remove("on"); show(KB,0); show(TL,0); GAL.classList.remove("on"); const r=REC(), G0=GL();
    PUI.menu(U, {g:"draw", title:"그림 맞히기", sub:"친구 그림을 보고 영어로 직접 써서 맞혀요", av:api.av, nick:api.nick, stats:[["trophy",r.best,"최고 점수"],["✅",r.ok,"맞힌 단어"],["🖍️",r.drawn,"그린 그림"]],
      tiles:[{k:"solo", emoji:"🧩", pic:PUI.ic3("puzzle"), bg:"#fff0c4", nm:"혼자 연습", sub:"그림 퍼즐 · 8문제"},{k:"sketch", emoji:"🖍️", pic:PUI.ic3("crayon"), bg:"#dff2ff", nm:"그려 보기", sub:"그림첩에 쏙"},{k:"gal", emoji:"🖼️", pic:PUI.ic3("frame"), bg:"#ffe6ee", nm:"그림첩", sub:G0.length+"장"}],
      seg:{items:[1,2,3].map(i=>[String(i), LV[i].ic+" "+LV[i].nm+'<small class="dwSg">'+LV[i].gr+'</small>']), on:SET.lv, pick:v=>{ SET.lv=+v; st("hyeng_proto_dwset", SET); menuShow(); }},
      primary:{k:"co", label:"친구랑 그리고 맞히기", sub:"2~6명 · 그리고, 영어로 맞히고, 작품 투표!", ic:"swords"}, primaryTop:true, pay:MG.payLeft("draw"), onPick:k=>menuGo(k)});
    bar("","",1); }
  function menuGo(m){ PUI.menuHide(U); if(m==="solo") startSolo(); else if(m==="co") startCo(); else if(m==="sketch") startSketch(); else if(m==="gal") galShow(); }
  function galShow(){ mode="gal"; GAL.classList.add("on"); const L=GL();
    GAL.innerHTML='<div class="gh"><button data-g="menu">◀ 메뉴</button><h3>🖼️ 내 그림첩</h3><span class="n">'+L.length+'장</span></div>'+(L.length?'<div class="gr">'+L.map(x=>'<figure><img src="'+x.d+'" alt=""><b>'+esc(x.w)+'</b> · '+esc(x.ko)+'</figure>').join("")+'</div>':'<div class="none">아직 그림이 없어요 — 「🖍️ 그려 보기」나 「👫 같이」에서 그려 봐요!</div>')+'<button>☰ 메뉴</button>';
    GAL.querySelectorAll("button").forEach(b=>b.onclick=()=>{ GAL.classList.remove("on"); menuShow(); }); GAL.scrollTop=0; }

  /* ══ 🧩 혼자: 그림 퍼즐 ══ */
  const TILE_T=1.15, NQ=8, TCOL=["#ff5a5f","#ff9a3d","#ffd23f","#3fc46a","#3ea2ff","#9a6bff","#ff7eb6","#2fc4c4"];
  let S=null;
  function startSolo(){ mode="solo"; lineGal(); const r=REC(), P=POOL(LV[SET.lv]?SET.lv:2).filter(soloOK), fr=P.filter(i=>r.recent.indexOf(W[i][0])<0), src=fr.length>=NQ+4?fr:P;
    const V=shuffle(src.filter(isV)), N=shuffle(src.filter(i=>!isV(i))), nv=Math.min(3, V.length), q0=shuffle(V.slice(0,nv).concat(N.slice(0,NQ-nv)));   /* (v719) 8문제 중 동사 3 */
    S={q:q0, n:NQ, done:0, sc:0, ok:0, streak:0, res:[], again:{}, cur:-1, t:0, pop:0, hint:0, miss:0, wait:false};
    r.recent=r.recent.concat(S.q.map(i=>W[i][0])).slice(-40); saveRec(r);
    show(KB,1); show(TL,0); show(PL,0); BD.classList.remove("dwT"); kbBuild('<button class="w gv" data-k="give">🤔 모르겠어요</button>'); onSubmit=soloSubmit; nextQ(); }
  function nextQ(){ if(!S.q.length){ soloEnd(); return; } S.cur=S.q.shift(); S.t=0; S.pop=0; S.hint=0; S.miss=0; S.wait=false; S.idle=0; S.left=0; typed=""; hintMap={}; wordLen=W[S.cur][0].length; OV.classList.remove("on");
    emojiPic(W[S.cur][2]); COV.style.display=""; const ord=shuffle([...Array(12).keys()]); S.ord=ord; COV.innerHTML=ord.map((_,i)=>{ const q=k=>30+((i*37+k*53+S.done*11)%35); return '<i style="margin:-7px;border-radius:'+q(1)+'% '+q(2)+'% '+q(3)+'% '+q(4)+'% / '+q(5)+'% '+q(6)+'% '+q(7)+'% '+q(8)+'%;background:radial-gradient(circle at 30% 28%,rgba(255,255,255,.45) 0 16%,transparent 17%),'+TCOL[(i*5+S.done)%8]+'">?</i>'; }).join("");
    boxes(); VB.classList.toggle("on", isV(S.cur)); fb(isV(S.cur)?"하는 일(동사)을 영어로 써 봐요 ✏️":"그림이 보이면 영어로 써 봐요 ✏️"); kb(true); bar((S.done+1)+" / "+S.n, "⭐ "+S.sc, 1); }
  function popTile(){ if(S.pop>=12) return; const i=S.ord[S.pop++]; const el=COV.children[i]; if(el) el.classList.add("off"); try{ SFX.tone(300+S.pop*35,.08,"sine",.03); }catch(e){} if(S.pop===12 && !S.hint) addHint(); }
  function addHint(){ const w=W[S.cur][0]; const free=[...Array(w.length).keys()].filter(i=>!hintMap[i] && i>=typed.length); if(!free.length) return false; const i=S.hint===0?free[0]:free[Math.floor(Math.random()*free.length)]; hintMap[i]=w[i]; S.hint++; boxes(); return true; }
  /* (v762) 사용자: 「그림 맞히기는 혼자 하기 하면 중간에 멈추고」 — 그림이 다 열리면(14초) 시간 막대가 0 인 채 아무 일도 안 일어나 멈춘 것처럼 보였음
     → 자판을 쉬고 있으면 5초마다 글자를 하나씩 보여 주고, 다 보여 준 뒤에도 쉬면 답을 알려 주고 다음 문제로 (자판을 누르면 다시 기다림) */
  function soloIdle(dt){ S.idle=(S.idle||0)+dt; const w=W[S.cur][0]; if(S.idle<(fast?.6:S.left?7:5)) return; S.idle=0; const n=Object.keys(hintMap).length;
    if(n<Math.max(1,w.length-1) && addHint()){ fb("💡 글자를 하나 더 보여 줄게요 — 자판으로 써 봐요"); try{ SFX.tone(880,.1,"triangle",.04); }catch(e){} }
    else if(!S.left){ S.left=1; fb("🤔 이제 거의 다 보여요! 써 볼까요?"); } else giveUp(); }
  function soloHint(){ if(!S || S.wait) return; if(S.hint>=Math.ceil(W[S.cur][0].length/2)){ fb("힌트는 여기까지! 🤔 모르겠어요를 눌러도 돼요"); return; } if(addHint()){ fb("💡 글자 하나 보여 줬어요 (−10점)"); try{ SFX.tone(880,.1,"triangle",.04); }catch(e){} } }
  function soloSubmit(){ if(!S || S.wait) return; const w=W[S.cur][0], v=norm(typed); if(!v){ fb("자판으로 영어를 써 봐요 ⌨️"); return; }
    if(okAns(S.cur, v)){ S.wait=true; kb(false); const pts=Math.max(10, 20+(12-S.pop)*6-S.hint*10-S.miss*3); S.streak=(S.hint||S.miss)?0:S.streak+1; const bon=S.streak>=2?10:0; S.sc+=pts+bon; S.ok++; S.done++; S.res.push([S.cur,1]);
      boxes(w); fb("✅ 정답! +"+pts+(bon?" · 🔥 "+S.streak+"연속 +"+bon:"")); try{ SFX.clear(); }catch(e){} sayW(w); react("me","grin",1.6); confetti(S.streak>=2?40:24); for(let k=S.pop;k<12;k++) COV.children[S.ord[k]] && COV.children[S.ord[k]].classList.add("off"); S.pop=12;
      later(1.7, nextQ); return; }
    S.miss++; typed=""; shake(); try{ SFX.bad(); }catch(e){} react("me","wow",1);
    if(near(v,w)) fb("🔥 거의 맞았어요! 철자를 다시 봐요"); else fb("❌ 아니에요 — 다시 써 봐요"); if(S.miss%3===0) addHint(); boxes(); }
  function giveUp(){ if(!S || S.wait) return; S.wait=true; kb(false); const w=W[S.cur][0]; S.streak=0; boxes(w); for(let k=S.pop;k<12;k++) COV.children[S.ord[k]] && COV.children[S.ord[k]].classList.add("off"); S.pop=12; sayW(w);
    if(!S.again[S.cur]){ S.again[S.cur]=1; S.q.splice(Math.min(S.q.length, 2), 0, S.cur); fb("정답은 「"+w+"」 ("+W[S.cur][1]+") — 조금 뒤에 다시 나와요!"); } else { S.done++; S.res.push([S.cur,0]); fb("정답은 「"+w+"」 ("+W[S.cur][1]+")"); }
    later(2.4, nextQ); }
  function soloEnd(){ mode="solo-end"; kb(false); VB.classList.remove("on"); const r=REC(), isBest=S.sc>r.best; r.best=Math.max(r.best, S.sc); r.ok+=S.ok; saveRec(r);
    const coins=S.ok>=7?8:S.ok>=5?6:S.ok>=3?5:3, lv=LV[SET.lv]||LV[2];
    const got=PUI.award(api, {title:S.ok+" / "+S.n, sub:"그림 퍼즐", rows:null, coins, again:{go:"solo"}, upd:(b,t)=>{ b.best=Math.max(b.best|0, S.sc); t.ok=(t.ok|0)+S.ok; }}), left=MG.payLeft("draw");
    PUI.result(U, {res:"win", stars:S.ok>=7?3:S.ok>=5?2:S.ok>=3?1:0, title:S.ok+" / "+S.n+" 맞혔어요!", sub:"그림 퍼즐 · "+lv.ic+" "+lv.nm, av:api.av,
      rewards:[["🪙", got>0?"+"+got:"0", got>0?"코인":"오늘 상 끝"],["star", S.sc, "점", isBest],["✅", r.ok, "모은 단어"]],
      extra:'<div style="display:flex;flex-wrap:wrap;gap:5px;justify-content:center">'+S.res.map(([i,o])=>'<span style="background:'+(o?"#cdeecb":"#efe3d2")+';color:#4a3228;border-radius:10px;padding:2px 8px;font-size:13.5px">'+W[i][2]+' <b style="font-family:var(--en)">'+W[i][0]+'</b></span>').join("")+'</div>',
      prog:{t:"오늘 🪙 상 "+(3-left)+" / 3판", v:(3-left)/3}, onAgain:()=>api.restart({go:"solo"}), onMenu:()=>api.restart({}), onOut:()=>MG.exit()}); }

  /* ══ 🖍️ 그리기 도구 (같이 · 그려 보기) ══ */
  /* (v740) 도구: ✏️ 그리기 · 💨 뿌리기 · 📏 직선 · ⬜ 네모 · ⭕ 동그라미 · 🪣 채우기 · 💧 색 집기 · 🧽 지우개 · (⭐ 도장) · 🎨 내 색(기기 색 고르기 창 = RGB) */
  const TOOL={c:0, s:1, m:"pen", e:0, x:(st("hyeng_proto_dwcol")||{}).x||"#ff6fae"};
  const myCols=()=>{ const o=st("hyeng_proto_dwcol")||{}; return (o.L||[]).filter(x=>/^#[0-9a-f]{6}$/.test(x)).slice(0,4); };
  const keepCol=x=>{ const L=[x].concat(myCols().filter(y=>y!==x)).slice(0,4); st("hyeng_proto_dwcol", {x, L}); };
  let MY=[], cur=null, drawOK=false, onStroke=null, myKey=0;
  let stampOK=false;
  function toolsBuild(word, extra, stamps){ stampOK=!!stamps; if(TOOL.m==="stamp" && !stampOK) TOOL.m="pen"; if(TOOL.c===8) TOOL.c=0; toolsDraw(word, extra); }
  const SIZED={pen:1, spray:1, line:1, rect:1, oval:1, erase:1};
  function toolsDraw(word, extra){ if(word!=null){ TL._w=word; TL._x=extra||""; } TL.innerHTML=toolsHtml(TL._w, TL._x); toolsBind(); FIT.now=1; }
  const NAR=()=>innerWidth<=430 && innerHeight>innerWidth;   /* (v765) 좁은 휴대폰 세로 */
  const LANP=()=>innerWidth>innerHeight && innerHeight<=620;   /* 가로로 든 휴대폰 — 휴지통만 혼자 다음 줄로 넘어가 한 줄 더 먹던 것 → 되돌리기·지우기를 굵기 줄로 */
  function toolsHtml(w, x){ const nar=NAR(), mv=nar||LANP(), UD='<button data-t="undo" aria-label="되돌리기">'+DWI.undo+'</button><button data-t="clr" aria-label="다 지우기">'+DWI.clr+'</button>'; const M=TOOL.m, dim=(M==="stamp"||M==="erase"||M==="pick")?" off":"";
    const mb=(k,ic,t)=>'<button class="m'+(M===k?" on":"")+'" data-m="'+k+'" aria-label="'+t+'">'+ic+'<small>'+t+'</small></button>';
    const cOn=i=>TOOL.c===i && M!=="erase" && M!=="pick";
    const nIt=PAL.length+2+myCols().filter(x=>x!==TOOL.x).slice(0,3).length;   /* 크레용 + 🌈 + 내 색(3개까지) + 색 고르기 — 좁은 휴대폰은 늘 두 줄 */
    return '<div class="wd">'+w+'</div><div class="r cl"'+(nar?' style="--n:'+Math.ceil(nIt/2)+'"':'')+'>'+PAL.map(i=>'<button class="c'+(cOn(i)?" on":"")+dim+'" data-c="'+i+'" style="background:'+COLS[i]+'" aria-label="색"></button>').join("")
      +'<button class="c rb'+(cOn(RB)?" on":"")+dim+'" data-c="'+RB+'" aria-label="무지개"></button>'
      +myCols().filter(x=>x!==TOOL.x).slice(0,3).map(x=>'<button class="c my'+dim+'" data-cx="'+x+'" style="background:'+x+'" aria-label="내 색"></button>').join("")
      +'<label class="c cu'+(cOn(CU)?" on":"")+dim+'" style="--cu:'+TOOL.x+'" aria-label="색 고르기 (RGB)"><input type="color" value="'+TOOL.x+'"><b>🎨</b></label></div>'
      +'<div class="r dwTr'+(nar?" nr"+(stampOK?" n9":""):"")+'">'+mb("pen",DWI.pen,"그리기")+mb("spray",DWI.spray,"뿌리기")+mb("line",DWI.line,"직선")+mb("rect",DWI.rect,"네모")+mb("oval",DWI.oval,"동그라미")+mb("fill",DWI.fill,"채우기")+mb("pick",DWI.pick,"색 집기")+mb("erase",DWI.erase,"지우개")+(stampOK?mb("stamp",DWI.stamp,"도장"):"")
      +(mv?"":UD)+'</div>'
      +'<div class="r'+(mv?" dwSz":"")+'">'+(M==="stamp" ? STAMPS.map((e,i)=>'<button class="st'+(TOOL.e===i?" on":"")+'" data-e="'+i+'">'+e+'</button>').join("") : "")+(SIZED[M]||M==="stamp" ? SIZES.map((z,i)=>'<button class="s'+(TOOL.s===i?" on":"")+'" data-s="'+i+'"><i style="width:'+(5+i*6)+'px;height:'+(5+i*6)+'px"></i></button>').join("") : (M==="pick" ? '<span class="hint">그림에서 색을 톡 — 그 색으로 그려요</span>' : ""))+(mv?UD:"")+(x||"")+'</div>'; }
  function toolsBind(){ const ci=TL.querySelector(".cu input"); if(ci){ ci.addEventListener("input", ()=>{ TOOL.x=ci.value; TOOL.c=CU; if(TOOL.m==="erase"||TOOL.m==="stamp"||TOOL.m==="pick") TOOL.m="pen"; const L=ci.parentNode; L.style.setProperty("--cu", TOOL.x); TL.querySelectorAll(".c.on").forEach(x=>x.classList.remove("on")); L.classList.add("on"); });
      ci.addEventListener("change", ()=>{ TOOL.x=ci.value; TOOL.c=CU; keepCol(TOOL.x); if(TOOL.m==="erase"||TOOL.m==="stamp"||TOOL.m==="pick") TOOL.m="pen"; setTimeout(()=>toolsDraw(), 30); }); } }
  TL.addEventListener("pointerdown", e=>{ if(e.target.closest(".cu")){ if(TOOL.c!==CU || TOOL.m==="erase"||TOOL.m==="pick"||TOOL.m==="stamp"){ TOOL.c=CU; if(TOOL.m==="erase"||TOOL.m==="stamp"||TOOL.m==="pick") TOOL.m="pen"; const L=e.target.closest(".cu"); TL.querySelectorAll(".c.on").forEach(x=>x.classList.remove("on")); L.classList.add("on"); TL.querySelectorAll(".c.off").forEach(x=>x.classList.remove("off")); } return; }   /* 🎨 = 기기 색 고르기 창이 열려야 해서 preventDefault 안 함 */
    const b=e.target.closest("button"); if(!b) return; e.preventDefault();
    if(b.dataset.cx){ TOOL.x=b.dataset.cx; TOOL.c=CU; keepCol(TOOL.x); if(TOOL.m==="erase" || TOOL.m==="stamp" || TOOL.m==="pick") TOOL.m="pen"; toolsDraw(); }
    else if(b.dataset.c){ TOOL.c=+b.dataset.c; if(TOOL.m==="erase" || TOOL.m==="stamp" || TOOL.m==="pick") TOOL.m="pen"; toolsDraw(); }
    else if(b.dataset.m){ TOOL.m=b.dataset.m; toolsDraw(); }
    else if(b.dataset.e){ TOOL.e=+b.dataset.e; toolsDraw(); }
    else if(b.dataset.s){ TOOL.s=+b.dataset.s; TL.querySelectorAll(".s").forEach(x=>x.classList.toggle("on", x===b)); }
    else if(b.dataset.t==="undo"){ const s=MY.pop(); if(s){ redraw(MY.map(x=>x.S)); onStroke && onStroke("undo", s); } }
    else if(b.dataset.t==="clr"){ if(!MY.length) return; MY=[]; clearBoard(); onStroke && onStroke("clr"); }
    else if(b.dataset.t==="done"){ sketchDone(); } });
  const toPt=e=>{ const r=cv.getBoundingClientRect(); return [Math.max(0,Math.min(PW,Math.round((e.clientX-r.left)/r.width*PW))), Math.max(0,Math.min(PH,Math.round((e.clientY-r.top)/r.height*PH)))]; };
  const SHAPE={line:1, rect:1, oval:1};
  /* (v760) 그리는 자리에 크레용이 따라다님 (내 그림 · 친구 그림 둘 다 — 그림만, 누르기는 안 막음) */
  const PEN=BD.querySelector(".dwPen"); let penT=0, penK=""; function penAt(x, y, S){ if(!S || !PEN) return; const er=S.c===8, k=KIND(S.s); if(k==="fill" || k==="stamp") return; const c=er?"#ff9fc0":colOf(S, (S.p.length/2|0)-1), key=(er?"e":"p")+(S.c===RB?"rb":c); if(key!==penK){ penK=key; const b=S.c===RB?"#ff9a3d":c;
      PEN.innerHTML=er ? '<svg viewBox="0 0 60 60"><g stroke="#3b2433" stroke-width="2.5" stroke-linejoin="round"><path d="M4 46L30 20l18 18-18 18H14z" fill="#ff9fc0"/><path d="M20 30l18 18 14-14-18-18z" fill="#5b8cff"/></g></svg>'
        : '<svg viewBox="0 0 60 60"><g stroke="#3b2433" stroke-width="2.200" stroke-linejoin="round"><path d="M1 59l4-13 9 9z" fill="'+b+'"/><path d="M5 46L42 9l9 9-37 37z" fill="'+b+'"/><path d="M12 39l24-24 9 9-24 24z" fill="#fff" fill-opacity=".45"/></g><path d="M8 47L44 11" stroke="#fff" stroke-opacity=".55" stroke-width="2.500" stroke-linecap="round"/></svg>'; }
    const w=PEN.offsetWidth||58; PEN.style.transform="translate("+(x/PW*BD.clientWidth).toFixed(1)+"px,"+(y/PH*BD.clientHeight-w).toFixed(1)+"px)"; PEN.classList.add("on"); penT=.5; }
  let prevRaf=0; const preview=()=>{ if(prevRaf) return; prevRaf=requestAnimationFrame(()=>{ prevRaf=0; if(cur) redraw(MY.map(x=>x.S)); }); };
  function pickAt(p){ try{ const d=g.getImageData(Math.min(PW-1,p[0]), Math.min(PH-1,p[1]), 1, 1).data; TOOL.x=rgbHex(d[0],d[1],d[2]); TOOL.c=CU; keepCol(TOOL.x); TOOL.m="pen"; toolsDraw(); try{ SFX.tick(); }catch(_){} }catch(e){} }
  cv.addEventListener("pointerdown", e=>{ if(!drawOK) return; e.preventDefault(); const p=toPt(e), M=TOOL.m;
    if(M==="pick"){ pickAt(p); return; }
    const col=()=>{ const S={c:TOOL.c}; if(TOOL.c===CU) S.x=TOOL.x; return S; };
    if(M==="fill" || (M==="stamp" && stampOK)){ const one={S:M==="fill" ? Object.assign(col(), {s:FILLS, p:[p[0],p[1]]}) : {c:TOOL.s, s:ST0+TOOL.e, p:[p[0],p[1]]}, k:"k"+(myKey++), sent:0}; MY.push(one); paint(one.S); try{ SFX.tick(); }catch(_){} onStroke && onStroke("end", one); return; }   /* 🪣 · ⭐ = 한 번 누르면 끝 */
    try{ cv.setPointerCapture(e.pointerId); }catch(_){}
    const S=M==="erase" ? {c:8, s:TOOL.s, p:[p[0],p[1]]} : Object.assign(col(), {s:(SH[M]!=null ? SH[M] : 0)+TOOL.s, p:SHAPE[M] ? [p[0],p[1],p[0],p[1]] : [p[0],p[1]]});
    cur={S, k:"k"+(myKey++), sent:0}; MY.push(cur); paint(cur.S); penAt(p[0], p[1], cur.S); });
  cv.addEventListener("pointermove", e=>{ if(!cur || !drawOK) return; const p=toPt(e), q=cur.S.p, K=KIND(cur.S.s); penAt(p[0], p[1], cur.S);
    if(SHAPE[K]){ q[q.length-2]=p[0]; q[q.length-1]=p[1]; preview(); return; }   /* 📏⬜⭕ 끝점만 따라감 · 그린 모습 위에 다시 */
    const lx=q[q.length-2], ly=q[q.length-1]; if(Math.hypot(p[0]-lx,p[1]-ly)<(K==="spray"?7:4)) return; q.push(p[0],p[1]);
    if(K==="spray"){ g.fillStyle=colOf(cur.S, q.length/2-1); sprayAt(p[0], p[1], q.length/2-1, SIZES[SZI(cur.S.s)]); if(q.length>1200) endStroke(); return; }
    g.strokeStyle=colOf(cur.S, q.length/2-1); g.lineWidth=SIZES[cur.S.s]; g.lineCap=g.lineJoin="round"; g.beginPath(); g.moveTo(lx,ly); g.lineTo(p[0],p[1]); g.stroke(); if(q.length>1200) endStroke(); });
  function endStroke(){ if(!cur) return; const c=cur; cur=null; redraw(MY.map(x=>x.S)); onStroke && onStroke("end", c); }
  cv.addEventListener("pointerup", endStroke); cv.addEventListener("pointercancel", endStroke);
  function demo(n){ /* 시험: 동그라미 · 줄 몇 개 */ n=n||3; for(let j=0;j<n;j++){ const S0={c:(j%7), s:1, p:[]}; for(let a=0;a<=24;a++){ const t=a/24*Math.PI*2; S0.p.push(Math.round(500+Math.cos(t)*(120+j*60)), Math.round(375+Math.sin(t)*(90+j*40))); } const c={S:S0, k:"k"+(myKey++), sent:0}; MY.push(c); onStroke && onStroke("end", c); } redraw(MY.map(x=>x.S)); }

  /* ══ 🖍️ 그려 보기 (혼자) ══ */
  let SK=null;
  function startSketch(){ mode="sketch"; { const ln=$(".dwLine"); if(ln) ln.innerHTML=""; } show(PL,0); show(KB,0); show(TL,0); BD.classList.add("dwT"); COV.style.display="none"; clearBoard(); wordLen=0; boxes(); fb(""); MY=[]; drawOK=false; onStroke=null;
    const ch=pick3(LV[SET.lv]?SET.lv:2); SK={ch, i:-1, t:0};
    OV.innerHTML='<div style="font-size:19px">무엇을 그릴까요?</div><div class="ch">'+ch.map((i,k)=>'<button data-p="'+k+'"><span class="e">'+W[i][2]+'</span><span class="w">'+W[i][0]+'</span><small>'+chTag(i)+'</small></button>').join("")+'</div>'; OV.classList.add("on");
    OV.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>sketchPick(+b.dataset.p)); bar("🖍️ 그려 보기","",1); }
  function sketchPick(k){ if(!SK || SK.i>=0) return; SK.i=SK.ch[k]; OV.classList.remove("on"); drawOK=true; show(TL,1); toolsBuild('<b>'+W[SK.i][0]+'</b> '+W[SK.i][1]+(isV(SK.i)?' — 하는 모습을 그려요 🖍️':' 을(를) 그려요 🖍️'), '<button class="tx go" data-t="done">✔ 다 그렸어요</button>', true); sayW(W[SK.i][0]); }
  function sketchDone(){ if(mode!=="sketch" || !SK || SK.i<0 || SK.done) return; if(!MY.length){ api.msg("조금이라도 그려 봐요 🖍️", 1100); return; } SK.done=1; drawOK=false; show(TL,0); galAdd(SK.i);   /* (v756) 다 그린 뒤 도구판이 판 밑에 남아 창이 둘로 겹쳐 보이고 · 「다 그렸어요」를 또 누르면 그림첩에 같은 그림이 두 번 들어감 → 도구판 숨김 · 한 번만 */ const r=REC(); r.drawn++; saveRec(r);
    OV.innerHTML=(()=>{ const d=thumb(); return d ? '<div class="pic"><img src="'+d+'" alt=""></div>' : '<div class="big">🖼️</div>'; })()+'<div class="en">'+W[SK.i][0]+'</div><div class="ko">그림첩에 넣었어요!</div><div class="ch"><button data-a="again" style="min-height:56px"><span class="w">🖍️ 또 그리기</span></button><button data-a="menu" style="min-height:56px"><span class="w">☰ 메뉴</span></button></div>'; OV.classList.add("on"); try{ SFX.clear(); }catch(e){}
    OV.querySelector('[data-a="again"]').onclick=()=>startSketch(); OV.querySelector('[data-a="menu"]').onclick=()=>{ OV.classList.remove("on"); show(TL,0); BD.classList.remove("dwT"); menuShow(); }; }

  /* ══ 👫 같이: 그리고 맞히기 (MG.room · 2~6명 · 방장이 판을 돌림) ══ */
  const LOC={}, ART={}; let RM=null, G={}, hostC="", hostMiss=0, lastSq=-1, strokeSig="", seenOk={}, myRd=0, lowT=0, drGone=0, alone=0, lostT=0;
  const T=()=>fast?{pick:2500, draw:9000, show:1500, vote:30000, award:1500}:{pick:12000, draw:60000, show:5000, vote:25000, award:6500};
  const live=()=>RM?RM.live(true).map(p=>p.k):[];
  const hostCode=()=>{ if(!RM || !RM.d) return hostC; const L=live(), h=RM.d.h||{}; return L.indexOf(h.c)>=0?h.c:(L[0]||h.c); };
  const amHost=()=>!!RM && hostC===RM.code;
  const nmOf=c=>(G.nm&&G.nm[c])||"친구";
  function startCo(){ mode="co"; Object.keys(ART).forEach(k=>delete ART[k]); myVote=null; vtKey=""; awFx=false; VT.classList.remove("on"); lineGal(); KB.innerHTML=""; show(KB,0); show(TL,0); show(PL,0); COV.style.display="none"; clearBoard(); wordLen=0; boxes(); fb(""); OV.classList.remove("on"); bar("👫","",1);
    RM=MG.room(api, {pre:"mgd", title:"그림 맞히기 같이", ic:"🎨", max:6, fill:false, keep:1, wait:6000, send:.5, poll:.3, h:()=>({lv:SET.lv}), tag:h=>{ const L=LV[h && h.lv]||LV[2]; return L.ic+" "+L.nm+" · "+L.gr; }, back:()=>{ try{ RM.dispose(); }catch(e){} RM=null; menuShow(); }}); RM.node=()=>({av:api.av||null});
    { const st0=RM.start; RM.start=async()=>{ const L=live(); if(L.length<2){ api.msg("친구가 1명 더 들어오면 시작할 수 있어요 👫", 1600); return; } const ro=L.slice(0,6); try{ await NET.patch(RM.path+"/h", {ro}); }catch(e){} if(RM.d && RM.d.h) RM.d.h.ro=ro; return st0(); }; }
    RM.onEv=e=>{ if(e && amHost()) hostEv(e.s, e); };
    RM.onFeed=f=>{ if(f && (f.t==="x"||f.t==="nr") && f.s!==RM.code){ chipPop(f.s, f.t==="x"?"❌":"🔥"); react(f.s, "wow", 1); } };
    RM.onStart=(h, L)=>{ const ro=(h.ro && h.ro.length? h.ro : L.map(p=>p.k)).slice(0,6); hostC=h.c; mode="co-play"; const PD=(RM.d&&RM.d.p)||{}, nm={}; ro.forEach(c=>{ const p=Object.assign({}, PD[c]||{}, L.find(q=>q.k===c)||{}); nm[c]=String(p.n||"친구").slice(0,8); });
      show(PL,1); if(amHost()) hostInit(ro, nm); else { G={ph:"wait", ro, nm, sc:{}, ok:{}}; render(); } };
  }
  function toHost(o){ if(!RM) return; if(amHost()) hostEv(RM.code, o); else RM.ev(hostC||hostCode(), Object.assign({s:RM.code}, o)); }
  /* 방장 */
  function pubG(){ G.sq=(G.sq|0)+1; RM.put("g", G); render(); }
  function hostInit(ro, nm){ const h=(RM && RM.d && RM.d.h)||{}; G={ph:"pick", rd:0, nr:ro.length<=3?ro.length*2:ro.length, ro, nm, sc:{}, ok:{}, used:[], sq:0, lv:LV[h.lv]?+h.lv:(LV[SET.lv]?SET.lv:2)}; ro.forEach(c=>G.sc[c]=0); nextRound(); }
  function nextRound(){ const L=live(); if(G.rd>0) G.hist=(G.hist||[]).concat([Object.keys(G.ok||{}).length]); G.rd++; if(G.rd>G.nr || L.length<2){ if(L.length>=2 && Object.keys(G.drs||{}).length>=2){ voteStart(); return; } G.ph="end"; pubG(); return; }
    let dr=null; for(let k=0;k<G.ro.length;k++){ const c=G.ro[(G.rd-1+k)%G.ro.length]; if(L.indexOf(c)>=0){ dr=c; break; } } if(!dr){ G.ph="end"; pubG(); return; }
    if(G.rd>1) RM.put("s/"+(G.rd-1), null);
    const ch=pick3(G.lv||2, G.used);
    Object.assign(G, {dr, ch, w:0, wl:0, hi:{}, ok:{}, ph:"pick", t0:now(), tot:T().pick, dl:now()+T().pick, ans:-1}); drGone=0; pubG(); }
  function hostPick(k){ if(G.ph!=="pick") return; const i=G.ch[k]; if(i==null) return; G.used.push(i); Object.assign(G, {w:encW(i,G.rd), wl:W[i][0].length, vb:isV(i)?1:0, ph:"draw", t0:now(), tot:T().draw, dl:now()+T().draw}); pubG(); }
  function hostEv(s, e){ if(!e || !s) return;
    if(e.t==="pk" && s===G.dr) hostPick(e.k|0);
    else if(e.t==="vt" && G.ph==="vote" && G.vt && G.vt[s]==null && G.drs && G.drs["r"+(e.r|0)]!=null && G.drs["r"+(e.r|0)]!==s){ G.vt[s]=e.r|0; pubG(); }
    else if(e.t==="ok" && G.ph==="draw" && s!==G.dr && G.ok[s]==null && decW(G.w,G.rd)===e.i){ const left=Math.max(0,(G.dl-now())/G.tot), first=!Object.keys(G.ok).length, tr=tier(e.i);
      const pts=Math.round((30+60*left)*(1+.25*(tr-1)))+(first?15:0); G.ok[s]=pts; G.sc[s]=(G.sc[s]||0)+pts; G.sc[G.dr]=(G.sc[G.dr]||0)+10+5*tr; pubG(); } }
  /* (작품 투표) 마지막 판 뒤 — 오늘 그린 그림 중 마음에 드는 것 하나 (내 그림 빼고) */
  function voteStart(){ if(G.rd>1) RM.put("s/"+(G.rd-1), null); Object.assign(G, {ph:"vote", vt:{}, t0:now(), tot:T().vote, dl:now()+T().vote}); pubG(); }
  function voteDone(){ const vc={}, vp={}; Object.keys(G.vt||{}).forEach(c=>{ const k="r"+G.vt[c], d=G.drs[k]; if(d==null) return; vc[k]=(vc[k]|0)+1; vp[d]=(vp[d]|0)+1; G.sc[d]=(G.sc[d]|0)+10; });
    const best=Math.max(0, ...Object.values(vc)); G.vc=vc; G.vp=vp; G.aw=best>0?Object.keys(vc).filter(k=>vc[k]===best):[]; Object.assign(G, {ph:"award", t0:now(), tot:T().award, dl:now()+T().award}); pubG(); }
  function hostReveal(){ G.ans=decW(G.w,G.rd); G.drs=Object.assign({}, G.drs||{}); G.drs["r"+G.rd]=G.dr; G.wds=Object.assign({}, G.wds||{}); G.wds["r"+G.rd]=G.ans; Object.assign(G, {ph:"show", t0:now(), tot:T().show, dl:now()+T().show}); pubG(); }
  function hostTick(dt){ const t=now(), L=live();
    alone=L.length<2?alone+dt:0; if(alone>8 && G.ph!=="end"){ G.ph="end"; pubG(); return; }
    if(G.ph==="pick"){ if(L.indexOf(G.dr)<0) drGone+=dt; else drGone=0; if(drGone>3){ nextRound(); return; } if(t>G.dl) hostPick(1); }
    else if(G.ph==="draw"){ const f=(t-G.t0)/G.tot, i=decW(G.w,G.rd), w=W[i]?W[i][0]:""; const want=Math.min(Math.floor(w.length/3), f>.7?2:f>.4?1:0);
      if(Object.keys(G.hi).length<want){ const free=[...Array(w.length).keys()].filter(k=>!G.hi[k]); if(free.length){ const k=free[Math.floor(Math.random()*free.length)]; G.hi[k]=w[k]; pubG(); } }
      const guess=L.filter(c=>c!==G.dr && G.ro.indexOf(c)>=0); if(L.indexOf(G.dr)<0) drGone+=dt; else drGone=0;
      if(t>G.dl || drGone>4 || (guess.length && guess.every(c=>G.ok[c]!=null))) hostReveal(); }
    else if(G.ph==="show"){ if(t>G.dl) nextRound(); }
    else if(G.ph==="vote"){ const can=c=>Object.keys(G.drs||{}).some(k=>G.drs[k]!==c), V=L.filter(c=>G.ro.indexOf(c)>=0 && can(c)); if(t>G.dl || (V.length && V.every(c=>G.vt[c]!=null))) voteDone(); }
    else if(G.ph==="award"){ if(t>G.dl){ G.ph="end"; pubG(); } } }
  /* 모두 */
  function chipPop(c, e){ const el=PL.querySelector('[data-c="'+c+'"]'); if(!el) return; const m=document.createElement("em"); m.textContent=e; el.appendChild(m); setTimeout(()=>m.remove(), 950); }
  function render(){ if(mode!=="co-play" || !RM) return; const me=RM.code, iDraw=G.dr===me, t=now(); VB.classList.toggle("on", G.ph==="draw" && !iDraw && !!G.vb);   /* (v719) 동사면 맞히는 친구에게 「동사」 */
    (G.ro||[]).forEach(c=>{ if(!AVS[c]) avFor(c, c===me?api.av:(((RM.d&&RM.d.p)||{})[c]||{}).av); });
    PL.innerHTML=(G.ro||[]).map(c=>'<span data-c="'+esc(c)+'" class="'+(c===me?"me ":"")+(c===G.dr?"dr ":"")+(G.ok&&G.ok[c]!=null?"ok":"")+'"><canvas class="dwPor" data-k="'+esc(c)+'"></canvas>'+(c===G.dr?"🖍️ ":G.ok&&G.ok[c]!=null?"✅ ":"")+esc(nmOf(c))+' <b style="font-family:var(--en)">'+((G.sc&&G.sc[c])|0)+'</b></span>').join("");
    if(G.rd!==myRd || G.ph==="vote") artSnap();
    if(G.ph!=="vote" && G.ph!=="award") VT.classList.remove("on");
    if(G.ph==="vote" || G.ph==="award"){ myRd=G.rd; voteRender(); return; }
    if(G.rd!==myRd){ myRd=G.rd; MY=[]; myKey=0; cur=null; strokeSig=""; clearBoard(); typed=""; seenOk={}; }
    Object.keys(G.ok||{}).forEach(c=>{ if(!seenOk[c]){ seenOk[c]=1; if(c!==me){ fbFeed("✅ "+nmOf(c)+" 맞혔어요!"); chipPop(c,"✅"); react(c,"grin",1.6); try{ SFX.tone(1046,.12,"triangle",.04); }catch(e){} } } });
    if(G.ph==="wait"){ OV.innerHTML='<div class="big">🎨</div><div class="ko">곧 시작해요…</div>'; OV.classList.add("on"); show(KB,0); show(TL,0); return; }
    if(G.ph==="end"){ coEnd(); return; }
    const rdT=G.rd+" / "+G.nr+" 판", myS="⭐ "+((G.sc&&G.sc[me])|0);
    if(G.ph==="pick"){ drawOK=false; wordLen=0; boxes(); show(KB,0); show(TL,0); fb("");
      if(iDraw){ OV.innerHTML='<div style="font-size:19px">🖍️ <b>내 차례!</b> 무엇을 그릴까요?</div><div class="ch">'+G.ch.map((i,k)=>'<button data-p="'+k+'"><span class="e">'+W[i][2]+'</span><span class="w">'+W[i][0]+'</span><small>'+chTag(i)+'</small></button>').join("")+'</div><div class="ko" style="font-size:13.5px">⭐ 많을수록 점수도 많아요 · 글자는 쓰면 안 돼요!</div>';
        OV.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{ OV.querySelectorAll("[data-p]").forEach(x=>x.disabled=true); toHost({t:"pk", k:+b.dataset.p}); }); }
      else OV.innerHTML='<div class="big">🤔</div><div class="ko"><b>'+esc(nmOf(G.dr))+'</b> 친구가 그릴 단어를 고르는 중…</div>';
      OV.classList.add("on"); return; }
    if(G.ph==="draw"){ OV.classList.remove("on"); const i=iDraw?decW(G.w,G.rd):-1;
      if(iDraw){ show(KB,0); show(TL,1); BD.classList.add("dwT"); wordLen=0; boxes(); if(!drawOK){ drawOK=true; onStroke=coStroke; toolsBuild('그릴 단어: '+W[i][2]+' <b>'+W[i][0]+'</b> '+W[i][1]+(isV(i)?' · 하는 모습을 그려요':'')); } fb("글자 말고 그림으로! 친구들이 맞히면 나도 점수 ⭐"); }
      else { drawOK=false; show(TL,0); show(KB,1); BD.classList.remove("dwT"); const done=G.ok&&G.ok[me]!=null; if(!KB.children.length) kbBuild('', true); wordLen=G.wl|0; hintMap=Object.assign({}, G.hi||{}); onSubmit=coSubmit; kb(!done);
        if(done){ boxes(myAns||""); fb("✅ 정답! 친구들을 기다려요"); } else { boxes(); if(!FB.textContent) fb("영어로 써서 맞혀요 ✏️"); } }
      return; }
    if(G.ph==="show"){ drawOK=false; kb(false); const i=G.ans; if(iDraw && MY.length && i>=0 && !LOC["gal"+G.rd]){ LOC["gal"+G.rd]=1; galAdd(i); const r=REC(); r.drawn++; saveRec(r); }
      const n=Object.keys(G.ok||{}).length; OV.innerHTML='<div class="big">'+(W[i]?W[i][2]:"🎨")+'</div><div class="en">'+(W[i]?W[i][0]:"")+'</div><div class="ko">'+(W[i]?W[i][1]:"")+'</div><div class="ko" style="font-size:15px">'+(n?'✅ '+n+'명이 맞혔어요!':'아무도 못 맞혔어요 — 다음엔 맞힐 수 있어요!')+'</div>';
      OV.classList.add("on"); if(W[i] && !LOC["say"+G.rd]){ LOC["say"+G.rd]=1; sayW(W[i][0]); } myAns=""; return; } }
  let myAns="";
  /* 판마다 그림을 내 기기에만 찍어 둠 (서버에 그림을 안 올림) */
  function artSnap(){ const rd=myRd, k="r"+rd; if(!rd || ART[k] || !G.drs || G.drs[k]==null) return; const mine=G.drs[k]===RM.code; if(mine? !MY.length : !strokeSig) return;
    try{ const c=document.createElement("canvas"); c.width=320; c.height=240; c.getContext("2d").drawImage(cv,0,0,320,240); ART[k]=c.toDataURL("image/jpeg",.75); }catch(e){} }
  function artCard(k, extra){ const i=(G.wds||{})[k], w=W[i]||["?","","🎨"], d=G.drs[k]; return '<figure data-v="'+k.slice(1)+'" class="'+(extra||"")+'"><div class="im" style="'+(ART[k]?'background-image:url('+ART[k]+')':'')+'">'+(ART[k]?'':w[2])+'</div><figcaption><b>'+w[2]+' '+w[0]+'</b><span>'+esc(nmOf(d))+'</span></figcaption></figure>'; }
  let vtKey="", awFx=false;
  function voteRender(){ const me=RM.code, ks=Object.keys(G.drs||{}).sort((a,b)=>(+a.slice(1))-(+b.slice(1))); drawOK=false; kb(false); show(TL,0); show(KB,0); OV.classList.remove("on"); VT.classList.add("on");
    if(G.ph==="vote"){ const my=G.vt&&G.vt[me]!=null?G.vt[me]:myVote, n=Object.keys(G.vt||{}).length, key="v"+ks.join(",")+"|"+my+"|"+n;
      if(key===vtKey) return; vtKey=key;
      VT.classList.toggle("done", my!=null);
      VT.innerHTML='<h3>🗳️ 최고의 작품은?</h3><div class="sub">'+(my!=null?'❤️ 투표했어요! 친구들을 기다려요 ('+n+'명 투표)':'내 그림 말고 마음에 드는 그림을 하나 콕!')+'</div><div class="tm"><i></i></div><div class="gr">'+
        ks.map(k=>artCard(k, (G.drs[k]===me?"mine ":"")+(my!=null && "r"+my===k?"pick":""))).join("")+'</div>';
      VT.querySelectorAll("figure").forEach(f=>f.onclick=()=>vote(+f.dataset.v)); return; }
    const key="a"+(G.aw||[]).join(","); if(key===vtKey) return; vtKey=key; VT.classList.remove("done");
    const aw=G.aw||[], vc=G.vc||{};
    VT.innerHTML=aw.length? '<h3>🏅 인기 작품상!</h3><div class="aw">'+aw.map(k=>'<div class="rb">❤️ '+(vc[k]|0)+'표</div>'+artCard(k)).join("")+'</div><div class="sub">받은 표마다 ⭐ +10점</div>'+
      '<div class="gr">'+ks.filter(k=>aw.indexOf(k)<0).map(k=>artCard(k).replace("</figure>", (vc[k]?'<span class="vc">❤️ '+vc[k]+'</span>':'')+"</figure>")).join("")+'</div>'
      : '<h3>🎨 모두 멋진 작품!</h3><div class="gr">'+ks.map(k=>artCard(k)).join("")+'</div>';
    if(aw.length && !awFx){ awFx=true; confetti(50); try{ SFX.win(); }catch(e){} if(aw.some(k=>G.drs[k]===me)) react("me","grin",2); } }
  let myVote=null;
  function vote(r){ if(G.ph!=="vote" || myVote!=null || (G.vt&&G.vt[RM.code]!=null)) return; const k="r"+r; if(!G.drs || G.drs[k]==null) return;
    if(G.drs[k]===RM.code){ api.msg("내 그림 말고 친구 그림에 투표해요 😉", 1300); return; } myVote=r; try{ SFX.tone(880,.1,"triangle",.05); }catch(e){} toHost({t:"vt", r}); vtKey=""; voteRender(); }
  function fbFeed(t){ fb(t); clearTimeout(fbFeed.h); fbFeed.h=setTimeout(()=>{ if(FB.textContent===t) fb(""); }, 1800); }
  function coSubmit(){ if(G.ph!=="draw" || !RM || (G.ok&&G.ok[RM.code]!=null)) return; const i=decW(G.w,G.rd), w=W[i]?W[i][0]:"", v=norm(typed); if(!v) return;
    if(okAns(i, v)){ myAns=w; kb(false); boxes(w); react("me","grin",1.6); confetti(26); fb("✅ 정답! 「"+w+"」 "+W[i][1]); try{ SFX.clear(); }catch(e){} toHost({t:"ok", i}); return; }
    typed=""; shake(); try{ SFX.bad(); }catch(e){} const nr=near(v,w); fb(nr?"🔥 거의 맞았어요! 철자를 다시 봐요":"❌ 아니에요 — 다시!"); RM.feed({t:nr?"nr":"x", s:RM.code}); boxes(); }
  /* 그리는 사람 → 방에 줄 올리기 */
  let upT=0;
  function coStroke(k, c){ if(!RM || G.ph!=="draw") return; const base="s/"+G.rd+"/";
    if(k==="end"){ c.sent=c.S.p.length; RM.put(base+c.k, enc(c.S)); } else if(k==="undo"){ RM.put(base+c.k, null); } else if(k==="clr"){ RM.put("s/"+G.rd, null); } }
  function liveUpload(dt){ if(!cur || !RM || G.ph!=="draw") return; upT+=dt; if(upT<.2) return; upT=0; if(cur.S.p.length!==cur.sent){ cur.sent=cur.S.p.length; RM.put("s/"+G.rd+"/"+cur.k, enc(cur.S)); } }
  function remoteStrokes(){ if(!RM || !RM.d || G.dr===RM.code || (G.ph!=="draw" && G.ph!=="show")) return; const s=(RM.d.s||{})[G.rd]||{}; const ks=Object.keys(s).filter(k=>typeof s[k]==="string").sort((a,b)=>(+a.slice(1))-(+b.slice(1)));
    const kk=ks.map(k=>k+":"+s[k].length), sig=kk.join(","); if(sig===strokeSig) return; strokeSig=sig; const L=[], K=[]; ks.forEach((k,i)=>{ const S=dec(s[k]); if(S){ L.push(S); K.push(kk[i]); } }); redraw(L, K); if(G.ph==="draw" && L.length){ const S=L[L.length-1], q=S.p; if(q && q.length>1) penAt(q[q.length-2], q[q.length-1], S); } }
  function coTick(dt){ if(!RM) return; try{ RM.tick(dt); }catch(e){} if(mode!=="co-play") return;
    if(RM.lost()){ lostT+=dt; if(lostT>.8 && G.ph!=="end"){ lostT=-2.6; api.msg("📶 다시 잇는 중…", 1600); } hostMiss=0; return; } lostT=0;   /* (v764) 패드가 꺼졌다 켜짐 · 와이파이 끊김 = 새 소식을 받을 때까지 판을 안 건드림 */
    const hc=hostCode(), wr=!!(RM.d && RM.d.h && RM.d.h.c===hc);   /* wr = 방에 적힌 방장이 살아 있음 → 바로 따름 (둘이 같이 판을 돌리지 않게) */
    hostMiss=(hc!==hostC)?hostMiss+dt:0; if(hc!==hostC && (wr || hostMiss>7)){ hostC=hc; hostMiss=0; drGone=alone=0; if(amHost()){ if(RM.d && RM.d.g) G=Object.assign({}, RM.d.g); if(G.ph!=="end") api.msg("👑 내가 이어서 진행해요", 1500); } }
    if(amHost()){ if(G.ph && G.ph!=="end" && G.ph!=="wait"){ hostTick(dt); lowT+=dt; if(lowT>1.5){ lowT=0; RM.put("g", G); } } }
    else { const gg=RM.d && RM.d.g; if(gg && gg.sq!==lastSq && gg.ph){ lastSq=gg.sq; G=Object.assign({}, gg); render(); } }
    remoteStrokes(); liveUpload(dt);
    if(G.ph==="vote"){ const f=G.tot?Math.max(0,(G.dl-now())/G.tot):1, b=VT.querySelector(".tm i"); if(b) b.style.transform="scaleX("+f+")"; }
    if(G.ph==="draw"||G.ph==="pick"||G.ph==="show"){ const left=Math.max(0,(G.dl-now())/1000), frac=G.tot?Math.max(0,(G.dl-now())/G.tot):1; bar(G.rd+" / "+G.nr, "⭐ "+((G.sc&&G.sc[RM.code])|0), frac);
      if(G.ph==="draw" && left<=5 && left>0 && Math.ceil(left)!==coTick.lc){ coTick.lc=Math.ceil(left); try{ SFX.tick(); }catch(e){} } } }
  let ended=false;
  function coEnd(){ if(ended) return; ended=true; VT.classList.remove("on"); drawOK=false; kb(false); show(TL,0); show(KB,0); const me=RM.code, ord=(G.ro||[]).slice().sort((a,b)=>((G.sc[b]|0)-(G.sc[a]|0))), rank=ord.indexOf(me)+1;
    OV.innerHTML='<div class="big">🏆</div><div class="ko">'+esc(nmOf(ord[0]))+' 1등!</div>'; OV.classList.add("on");
    later(1.2, ()=>{ const got=PUI.award(api, {title:rank+"등", sub:"그림 맞히기 같이", rows:ord.map(c=>[nmOf(c), (G.sc[c]|0)+"점", c===me]), coins:[0,10,6,5][rank]||4, upd:(b,t)=>{ t.co=(t.co|0)+1; if(rank===1) t.win=(t.win|0)+1; }}), left=MG.payLeft("draw");
      PUI.result(U, {res:rank===1?"win":"draw", stars:rank===1?3:rank===2?2:1, title:rank===1?"1등!":rank+"등!", sub:"그림 맞히기 · 같이 "+ord.length+"명", av:api.av,
        rewards:[["🪙", got>0?"+"+got:"0", got>0?"코인":"오늘 상 끝"],["star", (G.sc[me]|0), "점"],["trophy", rank+"등", "순위"]],
        extra:((G.aw||[]).length?'<div class="dwAw">🏅 인기 작품상 '+G.aw.map(k=>(ART[k]?'<img alt="" src="'+ART[k]+'">':'')+'<b>'+esc(nmOf(G.drs[k]))+'</b>').join(" · ")+' ❤️ '+((G.vc||{})[G.aw[0]]|0)+'표</div>':'')+'<div class="puRank">'+ord.map((c,i)=>'<div class="'+(c===me?"me":"")+'"><span>'+(i<3?["🥇","🥈","🥉"][i]:(i+1)+".")+' '+esc(nmOf(c))+'</span><b>'+(G.sc[c]|0)+'점</b></div>').join("")+'</div>',
        prog:{t:"오늘 🪙 상 "+(3-left)+" / 3판", v:(3-left)/3}, onAgain:()=>api.restart({}), onMenu:()=>api.restart({}), onOut:()=>MG.exit()});
      try{ RM.dispose(); }catch(e){} RM=null; }); }

  /* ══ 틀 ══ */
  /* (v718) 사용자 사진(옛 아이패드 세로): 아래 「✔ 확인」 단추가 화면 밖 — 칠판 크기 = (화면 높이 − 410px) 어림이라 친구 줄·그림 줄이 두 줄이면 넘침(사파리 15 초반은 dvh 도 없음)
     → 넘치면 칠판을 그만큼 줄임 (화면·모드·줄 높이가 바뀔 때만 잼 · 그림 좌표는 PW×PH 비율이라 그대로) */
  /* (v736) 칠판 = 남은 자리에 꽉 차게 · 늘 4:3 (가로·세로를 둘 다 정함 — 예전엔 낮은 가로에서 max-width 에 걸려 4:3 이 깨지고, 큰 화면에선 640px 에 묶여 작았음) */
  /* (v740) 같이 하기 아래 칸 = 자판·도구 중 큰 높이 (숨은 판으로 미리 잼 · 화면 크기마다 한 번) — 내가 그릴 차례 ↔ 맞힐 차례 ↔ 고르기에도 칠판이 그대로 */
  const PRK=R.querySelector(".dwKb.dwPr"), PRT=R.querySelector(".dwTl.dwPr"), SP=R.querySelector(".dwSp"); let resK="", resH=0, resKb=0, resTl=0, resRole="k";
  function coRes(land){ const co=/^co/.test(mode), sk=mode==="sketch"; if(!(co||sk) || land){ KB.style.minHeight=TL.style.minHeight=""; SP.style.display="none"; return 0; }
    const k=innerWidth+"x"+innerHeight+"|"+mode+"|"+stampOK; if(k!==resK){ resK=k; const cs=getComputedStyle(R), cw=R.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), m0=TOOL.m, w0='그릴 단어: 🐘 <b>elephant</b> 코끼리 · 하는 모습을 그려요';
      const bigP=innerWidth>=700 && innerHeight>=900 && innerHeight>innerWidth; PRK.style.width=Math.min(cw, bigP?780:640)+"px"; PRT.style.width=Math.min(cw, bigP?780:720)+"px"; resKb=resTl=0;
      if(co){ PRK.innerHTML=kbHtml(); resKb=Math.ceil(PRK.offsetHeight); }
      ["pen"].forEach(m=>{ TOOL.m=m; PRT.innerHTML=toolsHtml(w0, sk?'<button class="tx go">✔ 다 그렸어요</button>':""); resTl=Math.max(resTl, Math.ceil(PRT.offsetHeight)); }); TOOL.m=m0;
      PRK.innerHTML=PRT.innerHTML=""; }   /* 도구는 ✏️ 그리기(굵기 줄) 때가 가장 높음 → 도구를 바꿔도 칠판 그대로 (⭐ 도장 줄은 그려 보기에서만 · 휴대폰에서 한 줄 더라 그때만 칠판이 조금 작아짐 — 늘 비워 두면 칠판이 너무 작아서) */
    /* (v765) 사용자 12-24 사진 「말도 안 되게 작은데」 — 친구랑 할 때 갤럭시(360×800)에서 그림판이 화면 너비의 42~49% (그리는 아이는 150px)
       까닭: 맞히는 아이도 「도구(336px)」 높이만큼 비워 둠 + 빈 글자 칸 + 빨랫줄 그림 → 맞히는 아이 = 자판 높이만 · 그리는 아이 = 도구 높이만 (도구는 좁은 휴대폰에서 줄 수를 줄임 · 아래 NAR) */
    if(TL.style.display!=="none") resRole="t"; else if(KB.style.display!=="none") resRole="k";
    resH=(sk || resRole==="t" || !resKb) ? resTl : resKb;
    KB.style.minHeight=(resKb||resH)+"px"; TL.style.minHeight=resTl+"px"; const none=KB.style.display==="none" && TL.style.display==="none"; SP.style.display=none?"block":"none"; SP.style.height=resH+"px"; return resH; }
  let fitSig="", fitN=0; function fitBd(){ const W=BD && BD.parentNode; if(!W || !W.clientHeight) return; let mq=false; try{ mq=matchMedia("(orientation:landscape) and (max-height:620px)").matches; }catch(e){} const land=innerWidth>innerHeight*1.15 || mq;
    const sig=innerWidth+"x"+innerHeight+"|"+mode+"|"+BD.className+"|"+(KB.style.display)+(TL.style.display)+"|"+(PL.offsetHeight|0)+"|"+(BX.offsetHeight|0)+"|"+land+"|"+((/^co/.test(mode) || mode==="sketch") ? resH+"|"+stampOK+"|"+Math.max(0,(TL.offsetHeight|0)-resH-2)+"|"+Math.max(0,(KB.offsetHeight|0)-resH-2) : (KB.offsetHeight|0)+"|"+(TL.offsetHeight|0)); if(sig===fitSig) return; fitSig=sig;
    coRes(land);
    W.classList.toggle("dwLand", land); const cs=getComputedStyle(W), pw=W.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight), ph=W.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom);
    const set=w=>{ w=Math.max(150, Math.floor(w)); BD.style.width=w+"px"; BD.style.height=Math.floor(w*3/4)+"px"; return w; };
    W.classList.remove("dwTight"); if(land){ const side=(KB.style.display!=="none" || /^co/.test(mode)) ? Math.max(280, pw*.42) : Math.max(innerHeight<=620?290:230, pw*.3); const mt=parseFloat(getComputedStyle(BD).marginTop)||0; set(Math.min(pw-Math.min(side, 440)-14, (ph-mt-4)*4/3)); return; }   /* (v765) mt = 낮은 가로 화면에서 칠판만 「✕ 나가기」 아래로 내린 만큼 */
    let w=set(Math.min(pw, 960)), over=W.scrollHeight-W.clientHeight;
    if(over>1 && (w*3/4-over-6)*4/3 < w*0.86){ const ln=W.querySelector(".dwLine"); if(ln && ln.offsetHeight){ W.classList.add("dwTight"); over=W.scrollHeight-W.clientHeight; } }   /* (v765) 그림판이 너비의 86% 아래로 줄어야 할 때만 빨랫줄 그림을 먼저 치움 (전: 그림판만 줄임 · 패드처럼 조금만 줄면 빨랫줄 그대로) */
    if(over>1) set((w*3/4-over-6)*4/3); }
  const kbNo=()=>/^co/.test(mode); let dkH=-1; function deskFit(){ if(mode==="menu" || !BD.offsetHeight) return; const land=R.classList.contains("dwLand"); R.classList.toggle("dwK", KB.style.display!=="none" && !kbNo()); const h=land ? (()=>{ const q=TL.style.display!=="none" ? TL.querySelector(".wd") : KB.style.display!=="none" ? KB : null; if(!q) return Math.round(R.clientHeight*.3); const y=q.getBoundingClientRect().top-R.getBoundingClientRect().top; return Math.max(60, Math.min(Math.round(R.clientHeight*.8), Math.round(R.clientHeight-y+12))); })() : Math.max(60, Math.round(R.clientHeight-BD.offsetTop-BD.offsetHeight-44)); if(h!==dkH){ dkH=h; R.style.setProperty("--desk", h+"px"); } }
  function tick(dt){ if(gone || paused) return; if(++fitN%12===1 || FIT.now){ FIT.now=0; try{ fitBd(); deskFit(); }catch(e){} } if(penT>0){ penT-=dt; if(penT<=0) PEN.classList.remove("on"); }
    for(let i=TM.length-1;i>=0;i--){ TM[i].t-=dt; if(TM[i].t<=0){ const f=TM[i].fn; TM.splice(i,1); try{ f(); }catch(e){ console.warn("DW", e); } } }
    if(mode==="solo" && S && !S.wait){ S.t+=dt; const step=fast?.05:TILE_T; while(S.t>=step*(S.pop+1) && S.pop<12) popTile(); if(S.pop>=12) soloIdle(dt); bar((S.done+1)+" / "+S.n, "⭐ "+S.sc, 1-S.pop/12); }
    if(RM) coTick(dt); }
  function dispose(){ gone=true; TM.length=0; try{ avFree(PSc); }catch(e){} window.removeEventListener("keydown", onKey); try{ if(RM) RM.dispose(); }catch(e){} RM=null; try{ R.remove(); }catch(e){} }
  if(O.join) menuGo("co"); else if(O.go==="solo") startSolo(); else menuShow();   /* (v754 4차 P3-mgfriend) 섬 「같이 하기」 = 바로 같이 → 친구 방 */
  ready=true;
  return {scene, cam, tick, render:rn=>{ try{ porRender(rn); }catch(e){} }, dispose, pause:v=>{ paused=!!v; },
    get mode(){ return mode; }, get S(){ return S; }, get G(){ return G; }, get RM(){ return RM; }, get ready(){ return ready; }, get MY(){ return MY; }, W,
    set fast(v){ fast=v?1:0; }, get fast(){ return fast; }, menuGo, menuShow, key, typeWord:s=>{ String(s).split("").forEach(c=>key(c)); }, submit:()=>key("ok"), giveUp, hint:soloHint, demo,
    W, POOL, okAns, pick3, LV, get SK(){ return SK; }, TOOL, enc, dec, CU, SH, get resH(){ return resH; }, px:(x,y)=>{ const d=g.getImageData(x,y,1,1).data; return rgbHex(d[0],d[1],d[2]); },   /* (v740) 시험 */ get lv(){ return SET.lv; }, setLv:v=>{ SET.lv=+v; }, pick:k=>{ if(mode==="sketch") sketchPick(k); else if(mode==="co-play") toHost({t:"pk", k}); }, sketchDone, ans:()=>mode==="solo"&&S?W[S.cur][0]:(G.w?W[decW(G.w,G.rd)][0]:""), get typed(){ return typed; }, get sig(){ return strokeSig; }, get wl(){ return wordLen; }, get hints(){ return Object.assign({}, hintMap); }, get amHost(){ return amHost(); }, get fb(){ return FB.textContent; }, vote, get ART(){ return ART; } };
}

MG.reg("draw", {ic:"🎨", nm:"그림 맞히기", tag:"그림 보고 영어로 써서 맞히기 · 친구랑 그리고 맞히기", bg:"linear-gradient(135deg,#ff8466,#ffd23f 50%,#3ea2ff)", big:"🎨✏️", menu:true,
  how:[["🧩","그림이 보이면 <b>영어 단어를 직접 써서</b> 맞혀요"],["👫","친구가 그린 그림을 맞혀요"]], payTxt:"맞힌 만큼 🪙 3~10",
  bestTxt:(b,t)=>'🏆 최고 '+(b.best|0)+'점 · ✅ '+(t.ok|0)+'단어', ui:{look:false, btns:[]}, start});
})();
