/* (v723) 🔐 아이 계정 1단계 — 로그인 화면 · 내 기록 저장(/kacct) · 선생님 계정 관리
   사용자: 「아이디(영어 소문자) + 비밀번호(생일 6자리) · 넷플릭스처럼 누가 할까요 · 처음 쓰는 기기는 선생님 승인 · 우리 로고 포털이 열림 · 같은 반 같은 이름 막기 · 출입증 A」
   · 서버 v27 (Code.gs acct_ · acctT_) 이 비밀번호를 확인하고 출입증(Firebase 옛 방식 토큰 · 7일)을 줌 → /kacct/<uid>/main 에 내 기록
   · 1단계는 내 기기만 (공용 패드·선생님 기기는 지금처럼) · 예전 이름 고르기는 그대로 두되 로그인하면 명단 아이로 묶여서 저절로 안 물음
   · 계정을 켜기 전(선생님 「계정 켜기」)에는 아이 화면에 아무것도 안 보임 */
(function(){
"use strict";
const CSS=`#acctUI{position:fixed;inset:0;z-index:9000;display:none;color:#f4efff;font-family:var(--font,"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif);user-select:none;-webkit-user-select:none;background:#120f2b;overflow:hidden}
#acctUI.on{display:block}
body.acOpen{overflow:hidden}
#acctUI button{font-family:inherit;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
#acctUI .acBg{position:absolute;inset:-14px;background:radial-gradient(90% 55% at 50% 30%,rgba(120,70,220,.3),rgba(18,15,43,0) 70%),linear-gradient(180deg,rgba(18,15,43,.5),rgba(18,15,43,.72) 45%,rgba(12,10,30,.96)),url(assets/world/world-night.webp) 50% 40%/cover;filter:blur(3px)}
#acctUI .acSpk i{position:absolute;width:12px;height:12px;background:#fff;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);filter:drop-shadow(0 0 4px #e6d4ff);animation:acTw 3s ease-in-out infinite;animation-delay:var(--d,0s)}
@keyframes acTw{0%,100%{transform:scale(.45);opacity:.25}50%{transform:scale(1);opacity:1}}
#acctUI .acIn{position:absolute;inset:0;max-width:480px;margin:0 auto}
#acctUI .acS{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px calc(env(safe-area-inset-bottom,0px) + 16px);opacity:0;visibility:hidden;transform:translateX(var(--dx,24px));transition:opacity .28s,transform .28s,visibility 0s .28s}
#acctUI .acS.on{opacity:1;visibility:visible;transform:none;transition:opacity .28s,transform .28s}
#acctUI .grow{flex:1;min-height:6px}
#acctUI .acTop{width:100%;display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:34px}
#acctUI .acTop.end{justify-content:flex-end}
#acctUI .sp{width:34px}
#acctUI .acGold{width:100%;border:3px solid #2a1650;border-radius:18px;padding:13px 0 10px;background:linear-gradient(180deg,#fff4a8 0%,#ffcf3d 45%,#e39700 100%);color:#2a1650;font-weight:900;font-size:21px;line-height:1.15;box-shadow:inset 0 3px 0 rgba(255,255,255,.75),inset 0 -5px 0 rgba(150,80,0,.35),0 5px 0 #2a1650,0 10px 18px rgba(0,0,0,.45)}
#acctUI .acGold small,#acctUI .acSlab small{display:block;font-size:11.5px;font-weight:800;margin-top:3px;opacity:.85}
#acctUI .acGold:active{transform:translateY(3px);box-shadow:inset 0 3px 0 rgba(255,255,255,.75),0 2px 0 #2a1650}
#acctUI .acGold:disabled{filter:grayscale(.9) brightness(.65);cursor:default;transform:none}
#acctUI .acSlab{position:relative;border:2px solid transparent;border-radius:12px;padding:11px 18px 9px;background:linear-gradient(180deg,#4a3889,#2c2062) padding-box,linear-gradient(180deg,#ffe58a,#c58a14) border-box;color:#fff3c4;font-weight:900;font-size:15px;box-shadow:0 4px 0 #1a1238,0 8px 14px rgba(0,0,0,.35);white-space:nowrap}
#acctUI .acSlab.sm{font-size:12.5px;padding:7px 11px 6px;border-radius:10px}
#acctUI .acSlab:active{transform:translateY(2px);box-shadow:0 2px 0 #1a1238}
#acctUI button:focus-visible{outline:3px solid #ffe07a;outline-offset:2px}
#acctUI .acGt{background:linear-gradient(180deg,#fff7c2 0%,#ffd54a 50%,#e59a00 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(1.5px 0 0 #2a1650) drop-shadow(-1.5px 0 0 #2a1650) drop-shadow(0 1.5px 0 #2a1650) drop-shadow(0 -1.5px 0 #2a1650) drop-shadow(0 4px 4px rgba(0,0,0,.45))}
#acctUI .acBig{font-family:"Jua",var(--font,sans-serif);font-size:30px;line-height:1.2;text-align:center}
#acctUI .acFloat{width:100%;animation:acBob 3.2s ease-in-out infinite}
@keyframes acBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
#acctUI .acFloat.sm{width:56%}#acctUI .acFloat.big{width:100%;margin-top:6px}
#acctUI .acSmall{width:100%;display:block;max-width:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.4))}
#acctUI .acLogo{position:relative;width:100%;aspect-ratio:1024/679;--p:1;transform-origin:48.8% 42.5%;transition:transform 1s cubic-bezier(.6,0,.8,.4);filter:drop-shadow(0 8px 14px rgba(0,0,0,.45))}
#acctUI .acLogo img{position:absolute;inset:0;width:100%;height:100%;max-width:none}
#acctUI .acPg{position:absolute;left:48.8%;top:42.5%;width:30%;height:66%;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(255,255,255,.95),rgba(214,170,255,.85) 30%,rgba(150,80,255,.5) 55%,rgba(120,60,255,0) 72%);opacity:calc(.08 + var(--p) * .16);mix-blend-mode:screen;transition:opacity .25s}
#acctUI .acPs{position:absolute;left:48.8%;top:42.5%;width:26%;height:56%;transform:translate(-50%,-50%);border-radius:50%;background:conic-gradient(from 0deg,rgba(255,255,255,0),rgba(230,200,255,.9) 12%,rgba(255,255,255,0) 25%,rgba(200,150,255,.8) 40%,rgba(255,255,255,0) 52%,rgba(240,220,255,.9) 66%,rgba(255,255,255,0) 78%,rgba(190,140,255,.8) 90%,rgba(255,255,255,0));-webkit-mask:radial-gradient(ellipse,#000 30%,transparent 70%);mask:radial-gradient(ellipse,#000 30%,transparent 70%);mix-blend-mode:screen;opacity:calc(var(--p) * .13);animation:acSpin calc(6s - var(--p) * .7s) linear infinite}
@keyframes acSpin{to{transform:translate(-50%,-50%) rotate(360deg)}}
#acctUI .acFloat.dim .acLogo{--p:0}
#acctUI .acLogo.bad{animation:acShake .45s}
@keyframes acShake{20%{transform:translateX(-10px)}40%{transform:translateX(9px)}60%{transform:translateX(-6px)}80%{transform:translateX(4px)}}
#acctUI .acLogo.go{transform:scale(9)}#acctUI .acLogo.go .acPg,#acctUI .acLogo.go .acPs{opacity:1}
#acctUI .acStep{display:flex;align-items:center;gap:5px;font-size:11.5px;font-weight:900;color:#9e93c6}
#acctUI .acStep b.cur{color:#ffe07a}#acctUI .acStep i{width:16px;height:2px;background:#6a5aa8;border-radius:1px}
#acctUI .acPlate{width:calc(100% - 24px);position:relative;padding:8px 18px 10px;border-radius:14px;border:3px solid transparent;background:linear-gradient(180deg,#3d2e78,#231a4c) padding-box,linear-gradient(180deg,#fff0a0,#d09a1c 50%,#8a5a00) border-box;box-shadow:0 5px 0 #1a1238,0 12px 20px rgba(0,0,0,.4);margin-top:4px}
#acctUI .acPlate::before,#acctUI .acPlate::after{content:"";position:absolute;top:50%;width:18px;height:18px;transform:translateY(-50%) rotate(45deg);background:radial-gradient(circle,#c49bff 0 28%,#5a24c0 30% 40%,transparent 42%),linear-gradient(135deg,#fff1a0,#c98a14);border:2px solid #2a1650}
#acctUI .acPlate::before{left:-12px}#acctUI .acPlate::after{right:-12px}
#acctUI .acPlate .lab{display:block;font-size:11px;font-weight:900;color:#d9c9ff;text-align:center;letter-spacing:.04em}
#acctUI .acTyped{font-family:"Lilita One",var(--font,sans-serif);font-size:40px;letter-spacing:3px;line-height:1.1;min-height:46px;display:flex;justify-content:center;align-items:center}
#acctUI .acTyped .ph{color:rgba(255,255,255,.16)}
#acctUI .acTyped .nw{animation:acPop .25s}
@keyframes acPop{50%{transform:scale(1.35)}}
#acctUI .caret{display:inline-block;width:3px;height:32px;background:#ffd54a;margin-left:4px;border-radius:2px;animation:acBlink 1s steps(1) infinite}
@keyframes acBlink{50%{opacity:0}}
#acctUI .acHint{font-size:12.5px;color:#cfc4f0;font-weight:700;text-align:center;line-height:1.45}#acctUI .acHint b{color:#ffe07a}
#acctUI .acWho{display:flex;align-items:center;gap:6px;font-weight:900;font-size:14px;color:#fff3c4}
#acctUI .acWho i{width:30px;height:30px;border-radius:50%;background-color:#3d6db3;border:2px solid #ffd54a;box-shadow:0 0 0 2px #2a1650}
#acctUI .acGems{display:flex;gap:5px;padding:6px 14px;border-radius:14px;border:2px solid transparent;background:linear-gradient(180deg,#36296c,#1f1745) padding-box,linear-gradient(180deg,#ffe58a,#b47a10) border-box;box-shadow:0 4px 0 #1a1238}
#acctUI .acDm{width:35px;height:47px;overflow:visible;display:block}
#acctUI .acDm .o{fill:url(#acGold);stroke:#2a1650;stroke-width:3}
#acctUI .acDm .b{fill:#2a1650}#acctUI .acDm .cr{fill:url(#acOff)}#acctUI .acDm .hi{fill:rgba(255,255,255,.12)}#acctUI .acDm .sh{fill:rgba(0,0,0,.25)}
#acctUI .acDm.on .cr{fill:url(#acOn)}#acctUI .acDm.on .hi{fill:rgba(255,255,255,.45)}#acctUI .acDm.on{filter:drop-shadow(0 0 6px rgba(180,120,255,.95))}
#acctUI .acDm.pop{animation:acPop .3s}
#acctUI .acGems.au .acDm .cr{fill:url(#acAu)}#acctUI .acGems.au .acDm{filter:drop-shadow(0 0 8px rgba(255,230,140,1))}
#acctUI .acGems.bad .acDm .cr{fill:url(#acBad)}#acctUI .acGems.bad .acDm{filter:drop-shadow(0 0 6px rgba(255,90,80,.95))}
#acctUI .acMsg{min-height:20px;font-size:13.5px;font-weight:900;color:#f4efff;text-align:center;text-shadow:0 2px 0 #2a1650}#acctUI .acMsg.bad{color:#ffb4a8}#acctUI .acMsg.ok{color:#ffe07a}#acctUI .acMsg b{color:#ffe07a}
#acctUI .acKeys{display:grid;grid-template-columns:repeat(3,1fr);gap:8px 12px;width:100%;align-items:center}
#acctUI .acKeys button{height:62px;border:none;background:url(assets/ui/stone-p0.webp) center/100% 100% no-repeat;padding:0 0 9px;filter:drop-shadow(0 4px 4px rgba(0,0,0,.45))}
#acctUI .acKeys button span{font-family:"Lilita One",var(--font,sans-serif);font-weight:900;font-size:32px;line-height:1;background:linear-gradient(180deg,#fff7c2 0%,#ffd54a 50%,#e59a00 100%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(1.5px 0 0 #2a1650) drop-shadow(-1.5px 0 0 #2a1650) drop-shadow(0 1.5px 0 #2a1650) drop-shadow(0 -1.5px 0 #2a1650)}
#acctUI .acKeys button.g{height:42px;border:2px solid transparent;border-radius:30px;background:linear-gradient(180deg,#4a3889,#2c2062) padding-box,linear-gradient(180deg,#ffe58a,#c58a14) border-box;color:#fff3c4;font-weight:900;font-size:12.5px;padding:0;filter:none;box-shadow:0 3px 0 #1a1238}
#acAdm .acNote.bad{background:rgba(255,90,90,.14);border:1px solid rgba(255,120,120,.5);color:#ffd7d7}
#acctUI .acKeys .nil{display:block}
/* (v748) 🔑 영어+숫자 자판 (비밀번호 · 비밀번호 바꾸기) — 꽉 찬 큰 키 · 숫자 줄 파랑 · 들어가기 금색 */
/* (v751) ⌨️ 자판 = 화면에 맞춰 계산 — 사용자: 「키보드가 전혀 계산 안 되었어」 (패드에서 폭 480 에 갇혀 작고 · 가로 패드에선 「들어가기」가 화면 밖)
   UI.fitKb() 가 화면마다 한 칸 크기 --k · 사이 --kg 를 정함 · 7칸 그리드(abc 순서 그대로) · 숫자 줄은 10칸 · 남는 높이는 로고 · 가로 화면 = 왼쪽 정보 / 오른쪽 자판 */
#acctUI .acPk,#acctUI .acKb{display:grid;grid-template-columns:repeat(7,var(--k,46px));grid-auto-rows:calc(var(--k,46px)*.96);gap:var(--kg,6px);justify-content:center;flex:0 0 auto;width:auto;max-width:none;touch-action:manipulation;user-select:none;-webkit-user-select:none}
#acctUI .acPk .dg{grid-column:1/-1;display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:var(--kg,6px)}
/* (v751) 🪨 마법 돌 자판 — 사용자: 「키보드 외관이 안 이쁜데」 → 시안 B(섬 디딤돌) 「조금 더 꾸며서」 → 「왜 이리 갑갑해 보이지」 → 「A 금테 판」(여유)
   글자 = 돌 위에 떠 있는 빛 글자 · 보라 돌 한 가지 · 숫자 = 금빛 돌 · 얇은 금테 판(acTray) · 「✦ 비밀 주문 ✦」 · 사이 = 칸의 24%(패드) · 누르면 돌이 빛나고 글자가 톡 */
#acctUI .acTray{position:relative;flex:0 0 auto;padding:calc(var(--kg,6px)*2.2) calc(var(--kg,6px)*2) calc(var(--kg,6px)*2.4);border-radius:calc(var(--k,46px)*.38);
  background:linear-gradient(180deg,rgba(40,28,92,.62),rgba(16,11,42,.7));box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 0 0 2px rgba(222,172,70,.9),0 14px 30px rgba(0,0,0,.4)}
#acctUI .acTray>.ttl{position:absolute;left:50%;top:0;transform:translate(-50%,-55%);padding:calc(var(--k,46px)*.07) calc(var(--k,46px)*.38);border-radius:99px;background:linear-gradient(180deg,#ffe58a,#c98a10);border:2px solid #2a1650;color:#3a2000;font:900 max(11px,calc(var(--k,46px)*.2)) var(--font,sans-serif);white-space:nowrap;box-shadow:0 3px 0 #2a1650;z-index:2;pointer-events:none}
#acctUI .acPk button,#acctUI .acKb button{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-width:0;max-width:none;margin:0;padding:0;border:0;border-radius:0;
  background:url(assets/ui/stone-p0.webp) 50% 100%/104% auto no-repeat;box-shadow:none;color:#fff8e6;font-family:"Lilita One",var(--font,sans-serif);font-size:calc(var(--k,46px)*.47);line-height:1;-webkit-tap-highlight-color:transparent;transition:filter .12s,transform .12s}
#acctUI .acS.nar .acPk>button:not(.g):not(.go),#acctUI .acS.nar .acKb>button:not(.w){font-size:calc(var(--k,46px)*.56)}
#acctUI .acPk button::before,#acctUI .acKb button::before{content:"";position:absolute;left:50%;top:42%;width:62%;height:44%;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,rgba(40,14,90,.5) 0,rgba(40,14,90,0) 70%);pointer-events:none}
#acctUI .acPk button b,#acctUI .acKb button b{position:relative;z-index:1;font-weight:400;transform:translateY(-6%);transition:transform .12s;pointer-events:none;
  text-shadow:0 2px 0 #2a1150,1.5px 0 0 #2a1150,-1.5px 0 0 #2a1150,0 -1.5px 0 #2a1150,0 0 calc(var(--k,46px)*.16) rgba(205,150,255,.95),0 0 calc(var(--k,46px)*.32) rgba(150,90,255,.7)}
#acctUI .acPk .dg button{background-image:url(assets/ui/stone-y0.webp);background-size:100% auto;font-size:calc(var(--k,46px)*.46)}
#acctUI .acS.nar .acPk .dg button{font-size:calc(var(--k,46px)*.48)}
#acctUI .acPk .dg button b{color:#fffbe8;text-shadow:0 2px 0 #5a2a00,1.5px 0 0 #5a2a00,-1.5px 0 0 #5a2a00,0 -1.5px 0 #5a2a00,0 0 calc(var(--k,46px)*.14) rgba(255,190,80,.95)}
#acctUI .acPk .dg button::before{background:radial-gradient(circle,rgba(90,40,0,.45) 0,rgba(90,40,0,0) 70%)}
#acctUI .acPk button:active,#acctUI .acKb button:active{transform:translateY(2px);filter:drop-shadow(0 0 calc(var(--k,46px)*.18) rgba(210,160,255,1)) brightness(1.2)}
#acctUI .acPk button:active b,#acctUI .acKb button:active b{transform:translateY(-16%) scale(1.12)}
#acctUI .acPk>button.g,#acctUI .acKb>button.w{grid-column:span 2;background:rgba(130,90,230,.2);box-shadow:inset 0 0 0 1.5px rgba(214,186,255,.42);border-radius:calc(var(--k,46px)*.3);font:900 max(12px,calc(var(--k,46px)*.27))/1.15 var(--font,sans-serif);color:#efe4ff}
#acctUI .acPk .g::before,#acctUI .acKb .w::before,#acctUI .acPk .go::before{display:none}
#acctUI .acPk .g b,#acctUI .acKb .w b,#acctUI .acPk .go b{transform:none;font-weight:900;text-shadow:0 2px 0 #1a1238}
#acctUI .acPk>button.go{grid-column:span 5;gap:calc(var(--k,46px)*.14);border-radius:calc(var(--k,46px)*.3);font:900 max(15px,calc(var(--k,46px)*.38)) var(--font,sans-serif);color:#3a2300;
  background:radial-gradient(60% 120% at 50% 0%,rgba(255,255,255,.55),rgba(255,255,255,0) 60%),linear-gradient(180deg,#ffe27a,#f2a93a);box-shadow:inset 0 2px 0 rgba(255,255,255,.75),inset 0 -5px 0 rgba(150,80,0,.35),0 0 0 2px #6a3f00,0 4px 0 #6a3f00,0 0 22px rgba(255,214,90,.55)}
#acctUI .acPk .go b{text-shadow:0 1px 0 rgba(255,255,255,.6)}
#acctUI .acPk .go i{flex:0 0 auto;width:calc(var(--k,46px)*.46);height:calc(var(--k,46px)*.46);border-radius:50%;background:radial-gradient(circle,#fff 0,#e3c4ff 25%,#9b5cff 55%,#4b1aa8 80%);box-shadow:0 0 0 2px #6a3f00,0 0 12px rgba(170,110,255,.9);pointer-events:none}
#acctUI .acPk .go:active{filter:brightness(1.1);transform:translateY(3px)}
#acctUI .acPk .go:disabled{filter:none;opacity:1;background:rgba(255,214,110,.08);box-shadow:inset 0 0 0 2px rgba(255,214,110,.4);color:rgba(255,236,190,.6)}
#acctUI .acPk .go:disabled i{opacity:.4;box-shadow:none}#acctUI .acPk .go:disabled b{text-shadow:none}
#acctUI .acPk .go.rdy{animation:acGoRdy 1.3s ease-in-out infinite}
#acctUI .acPk .go.rdy i{animation:acOrb 1.3s ease-in-out infinite}
@keyframes acOrb{50%{box-shadow:0 0 0 2px #6a3f00,0 0 20px rgba(200,150,255,1);transform:scale(1.12)}}
#acctUI.kbx .acIn{max-width:none}
#acctUI [data-s=pw] .acWho i,#acctUI [data-s=cp] .acWho i{width:clamp(30px,calc(var(--k,46px)*.72),56px);height:clamp(30px,calc(var(--k,46px)*.72),56px)}
#acctUI [data-s=pw] .acWho,#acctUI [data-s=cp] .acWho{font-size:clamp(14px,calc(var(--k,46px)*.3),22px)}
#acctUI [data-s=pw] .acMsg,#acctUI [data-s=cp] .acMsg{margin-top:4px}
#acctUI .acS.land{display:grid;grid-template-columns:minmax(0,1fr) auto;align-content:center;align-items:center;justify-items:center;column-gap:clamp(16px,3vw,44px);row-gap:10px}
#acctUI .acS.land>*{grid-column:1}
#acctUI .acS.land>.acTop{position:absolute;top:calc(env(safe-area-inset-top,0px) + 10px);left:16px;right:16px;width:auto}
#acctUI .acS.land>.acTray{grid-column:2;grid-row:1/span 9;align-self:center}
#acctUI .acS.land>.grow{display:none}
#acctUI .acS.nar{padding-left:9px;padding-right:9px}#acctUI .acS.nar .acTray{padding-left:calc(var(--kg,6px)*1.1);padding-right:calc(var(--kg,6px)*1.1)}
#acctUI .acS.mid{justify-content:center}#acctUI .acS.mid>.grow{flex:0 0 clamp(14px,3.2vh,44px)}#acctUI .acS.mid>.acTop{position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);left:16px;right:16px;width:auto}
@keyframes acGoRdy{50%{box-shadow:0 4px 0 #b8741f,0 0 18px rgba(255,214,90,.9)}}
#acctUI .acGems .acSl{position:relative;display:block}
#acctUI .acGems .acSl .acDm{width:clamp(20px,calc(var(--k,46px)*.62),46px);height:auto}
#acctUI .acGems .acSl.x{display:none}
#acctUI .acGems .acSl b{position:absolute;inset:0;display:none;align-items:center;justify-content:center;font:900 30px/1 "Lilita One",var(--font,sans-serif);color:#ffe07a;text-shadow:0 2px 0 #2a1650,0 0 8px rgba(255,214,90,.7)}
#acctUI .acGems .acSl.ch b{display:flex}
#acctUI .acGems .acSl.ch .acDm{opacity:.18}
#acctUI .acKpop{position:absolute;z-index:9;left:0;top:0;min-width:58px;height:66px;padding:0 10px;margin:-74px 0 0 -29px;border-radius:16px;background:linear-gradient(180deg,#fff7d0,#ffd970);color:#3a2300;font:900 40px/66px "Lilita One",var(--font,sans-serif);text-align:center;box-shadow:0 6px 16px rgba(0,0,0,.45);opacity:0;transform:translateY(8px) scale(.8);pointer-events:none;transition:opacity .08s,transform .12s cubic-bezier(.34,1.56,.64,1)}
#acctUI .acKpop.on{opacity:1;transform:none}
#acctUI .acStp{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;font-size:13px;font-weight:900;color:#8f85b8}
#acctUI .acStp b{padding:4px 10px;border-radius:12px;background:rgba(255,255,255,.08)}
#acctUI .acStp b.done{color:#7fe3a0}#acctUI .acStp b.done::after{content:" ✓"}
#acctUI .acStp b.cur{background:linear-gradient(180deg,#ffd970,#f2a93a);color:#3a2300}
#acctUI .acRule{font-size:12.5px;color:#b9aee0;font-weight:700;text-align:center;line-height:1.5;min-height:18px}
#acctUI .acCpT{margin-top:8px}
@media (prefers-reduced-motion:reduce){#acctUI .acPk .go.rdy,#acctUI .acPk .go.rdy i{animation:none}#acctUI .acKpop{transition:none}}
#acctUI .acKeys button:active{transform:translateY(3px);filter:brightness(1.25) drop-shadow(0 0 12px rgba(190,140,255,.95))}
#acctUI .acPpl{display:flex;gap:16px;justify-content:center;width:100%;flex-wrap:wrap;margin-top:6px}
#acctUI .acPpl button{display:flex;flex-direction:column;align-items:center;gap:4px;background:none;border:none;color:#fff;padding:6px;border-radius:16px}
#acctUI .acPpl i{width:96px;height:96px;border-radius:50%;background-color:#3d6db3;border:5px solid #ffd54a;box-shadow:0 0 0 3px #2a1650,0 0 22px rgba(170,110,255,.55),0 10px 16px rgba(0,0,0,.45)}
#acctUI .acPpl button:active i{transform:scale(.95)}
#acctUI .acPpl b{font-family:"Jua",var(--font,sans-serif);font-size:20px;color:#fff3c4;text-shadow:0 2px 0 #2a1650}#acctUI .acPpl small{font-size:11px;color:#b9aee0;font-weight:700}
#acctUI .acRow{display:flex;gap:10px;width:100%}#acctUI .acRow .acSlab{flex:1}
#acctUI .acCrew{position:relative;width:100%;flex:1;min-height:120px;max-height:180px}
#acctUI .acCrew i{position:absolute;bottom:20px;width:72px;height:81px;background-repeat:no-repeat;filter:drop-shadow(0 6px 6px rgba(0,0,0,.5));animation:acHop 2.6s ease-in-out infinite}
#acctUI .acCrew .c1{left:2%;bottom:34px;animation-delay:.3s}#acctUI .acCrew .c5{right:2%;bottom:34px;animation-delay:1.1s}
#acctUI .acCrew .c2{left:20%;width:84px;height:94px;bottom:22px;animation-delay:.7s}#acctUI .acCrew .c4{right:20%;width:84px;height:94px;bottom:22px;animation-delay:1.5s}
#acctUI .acCrew .c3{left:50%;margin-left:-50px;width:100px;height:112px;bottom:8px;animation-delay:0s}
#acctUI .acCrew .gr{position:absolute;left:4%;right:4%;bottom:2px;height:40px;border-radius:50%;background:radial-gradient(ellipse,rgba(170,110,255,.55),rgba(120,70,220,.18) 55%,transparent 72%)}
@keyframes acHop{0%,100%{transform:translateY(0)}12%{transform:translateY(-10px)}24%{transform:translateY(0)}}
#acctUI .acSent{font-size:12px;font-weight:800;color:#e6dcff;background:rgba(20,14,48,.55);border:1px solid rgba(220,190,255,.3);border-radius:99px;padding:6px 12px;display:flex;align-items:center;gap:6px}
#acctUI .dots{display:inline-flex;gap:3px}#acctUI .dots i{width:5px;height:5px;border-radius:50%;background:#ffe07a;animation:acDot 1.2s ease-in-out infinite}#acctUI .dots i:nth-child(2){animation-delay:.2s}#acctUI .dots i:nth-child(3){animation-delay:.4s}
@keyframes acDot{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}
#acctUI .acCmp{display:grid;grid-template-columns:1fr 1fr;gap:8px;width:100%}#acctUI .acCmp div{background:rgba(20,14,48,.65);border:1px solid rgba(255,214,90,.25);border-radius:14px;padding:10px;font-size:13.5px;line-height:1.6;color:#d9d2ef}#acctUI .acCmp b{display:block;color:#fff3c4;font-size:14px;margin-bottom:2px}
#acctUI .acFlash{position:absolute;inset:0;background:radial-gradient(circle at 50% 30%,#fff,#ecdcff 40%,#a77cff);opacity:0;pointer-events:none;transition:opacity .45s;z-index:5}
#acctUI.go .acFlash{opacity:1;transition-delay:.55s}
#acctUI .acS.wel{z-index:6;justify-content:center;gap:12px;background:radial-gradient(120% 70% at 50% 25%,#3a2a80,#15112e 70%)}
#acctUI .acStats{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}#acctUI .acStats span{font-weight:900;font-size:13px;color:#ffe07a;background:rgba(20,14,48,.6);border:1px solid rgba(255,224,122,.35);border-radius:99px;padding:5px 10px}
#acctUI .acFace{position:relative;width:130px;height:130px;display:grid;place-items:center}
#acctUI .acFace i{position:relative;z-index:1;width:116px;height:116px;border-radius:50%;background-color:#3d6db3;border:6px solid #ffd54a;box-shadow:0 0 0 3px #2a1650,0 0 30px rgba(255,220,120,.6)}
#acctUI .acFace.sm{width:96px;height:96px}#acctUI .acFace.sm i{width:88px;height:88px}
#acctUI .acFace .burst{position:absolute;left:50%;top:50%;width:260px;height:260px;margin:-130px 0 0 -130px;background:repeating-conic-gradient(rgba(255,226,140,.5) 0 7deg,rgba(255,226,140,0) 7deg 20deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 66%);mask:radial-gradient(circle,#000 20%,transparent 66%);animation:acSpin2 12s linear infinite}
@keyframes acSpin2{to{transform:rotate(360deg)}}
#acctUI .acConf{position:absolute;inset:0;overflow:hidden;pointer-events:none}
#acctUI .acConf b{position:absolute;top:-20px;width:8px;height:13px;border-radius:2px;background:var(--c);transform:rotate(var(--r));opacity:0}
#acctUI .acS.wel.on .acConf b{animation:acFall 2.4s ease-in var(--t) 1 forwards}
@keyframes acFall{0%{opacity:1;transform:translateY(0) rotate(var(--r))}100%{opacity:.9;transform:translateY(110vh) rotate(calc(var(--r) + 540deg))}}
#acctUI .acS.wel.on .acFace{animation:acPopIn .5s cubic-bezier(.3,1.6,.5,1)}
@keyframes acPopIn{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}
#acctUI .acCard{width:100%;display:flex;flex-direction:column;gap:6px}
#acctUI .acCard div{display:flex;justify-content:space-between;align-items:center;gap:8px;border-radius:12px;padding:10px 12px;border:1.5px solid transparent;background:linear-gradient(180deg,#2e2366,#1d1645) padding-box,linear-gradient(180deg,#ffe58a88,#c58a1466) border-box;font-size:13.5px}
#acctUI .acCard span{color:#cfc4f0}#acctUI .mono{font-family:"Lilita One",monospace;font-size:17px;color:#ffd65a;letter-spacing:1px}
#acctUI .acHold{position:relative;width:100%;display:flex;align-items:center;justify-content:center;gap:6px;padding:14px;border-radius:14px;font-weight:900;font-size:16px;color:#ffe1da;background:linear-gradient(180deg,#7a2a3a,#4a1828) padding-box,linear-gradient(180deg,#ff9a8c,#b0382b) border-box;border:2px solid transparent;overflow:hidden}
#acctUI .acHold small{font-size:11px;font-weight:700;color:#ffc9bf}
#acctUI .acHold .fill{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(255,160,140,.3)}
#acctUI .acHold.hold .fill{width:100%;transition:width 2s linear}

@media (min-width:700px) and (min-height:950px){#acctUI .acIn{max-width:600px}#acctUI .acS[data-s=home]{justify-content:center;gap:16px}#acctUI .acS[data-s=home]>.acTop{position:absolute;top:calc(env(safe-area-inset-top,0px) + 14px);left:16px;right:16px;width:auto}#acctUI .acCrew{max-height:250px}#acctUI .acGold{font-size:25px;padding:17px 0 13px}#acctUI .acGold small,#acctUI .acSlab small{font-size:13.5px}#acctUI .acSlab{font-size:17px}#acctUI .acSlab.sm{font-size:14px}#acctUI .acKeys{gap:14px 26px}#acctUI .acKeys button{height:84px}#acctUI .acKeys button span{font-size:40px}#acctUI .acKeys button.g{height:50px;font-size:15px}}
@media (prefers-reduced-motion:reduce){#acctUI .acFloat,#acctUI .acSpk i,#acctUI .caret,#acctUI .acPs,#acctUI .acCrew i,#acctUI .dots i,#acctUI .acFace .burst,#acctUI .acS.wel.on .acConf b{animation:none!important}#acctUI .acLogo{transition:none}#acctUI .acLogo.go{transform:none}#acctUI .acS{transition:none}}
/* (v743) 🏠 첫 화면 왼쪽 위 = 내 얼굴(초록 ✓) + 주간 보스 고리 한 캡슐 (시안 2 D · 사용자 「작지만 확인 가능하고 로그인되어 있다를 보여 주고 싶어」)
   평소 = 얼굴 42px · 켤 때 2.5초 이름·상태를 펼침 · 누르면 확인 카드(#acPop) · ✓ 자리 색 = 상태(초록 저장됨 · 노랑 저장 중 · 주황 인터넷 끊김) · 서버 요청은 늘지 않음(기기 안 값만 봄) */
#scStart .topPl{position:absolute;top:calc(env(safe-area-inset-top,0px) + 8px);left:calc(env(safe-area-inset-left,0px) + 10px);z-index:5;display:flex;align-items:center;gap:6px;padding:3px;border-radius:30px;background:rgba(18,12,46,.62);border:1px solid rgba(255,229,138,.38);box-shadow:0 3px 0 rgba(10,6,30,.55);transform-origin:0 0;transition:background .3s,border-color .3s,box-shadow .3s}
#scStart .topPl.pop{z-index:22}
#scStart .topPl.open{background:linear-gradient(180deg,#4a3889,#2c2062);border-color:#ffe58a;box-shadow:0 3px 0 #1a1238,0 0 18px rgba(47,211,107,.35)}
#scStart .topPl .hbBan.hbCorner{position:relative;top:auto;left:auto;z-index:auto;width:auto;flex:none}
#scStart .topPl .hbRing{width:42px;height:42px;padding:3px;box-shadow:0 0 0 1.5px rgba(255,140,170,.5)}
#scStart .topPl .hbRing::before{inset:3px}
#scStart .topPl .hbL,#scStart .topPl .hbT{display:none}
#scStart .topPl .hbChip{top:-6px;right:-9px;min-width:0;padding:0 5px;font-size:10.5px;line-height:15px}
#scStart .topPl .hbCorner.hot .hbRing{animation:acHbHot 1.4s ease-in-out infinite}
@keyframes acHbHot{50%{box-shadow:0 0 0 2px rgba(255,140,170,.95),0 0 12px rgba(255,120,160,.75)}}
#scStart .topPl .hbCorner:active .hbRing{transform:translateY(2px)}
.acChip{appearance:none;position:relative;display:flex;align-items:center;gap:0;margin:0;padding:0;border:0;background:none;color:#fff3c4;font-family:var(--font,sans-serif);cursor:pointer;-webkit-tap-highlight-color:transparent}
.acChip:active .acF{transform:translateY(2px) scale(.96)}
.acChip:focus{outline:none}.acChip:focus-visible .acF i{box-shadow:0 0 0 3px #fff,0 0 0 5px #3d6db3}
.acF{position:relative;flex:none;width:42px;height:42px;transition:transform .12s}
.acF i{display:grid;place-items:center;width:100%;height:100%;box-sizing:border-box;border-radius:50%;border:2.5px solid #ffd54a;background-color:#3d6db3;font-style:normal;font-size:21px}
.acF.gs i{border:2.5px dashed #9aa3c7;background:#2c3157}
.acDot{position:absolute;right:-3px;bottom:-3px;width:18px;height:18px;box-sizing:border-box;border-radius:50%;border:2px solid #1a1238;display:grid;place-items:center;text-decoration:none;font:900 11px/1 var(--font,sans-serif);color:#fff;background:#2fd36b;box-shadow:0 0 8px rgba(47,211,107,.75);transition:background .25s,box-shadow .25s}
.acDot::before{content:"";display:block}
[data-st=ok] .acDot::before{width:4px;height:8px;margin-top:-2px;border:solid #fff;border-width:0 2.2px 2.2px 0;transform:rotate(45deg)}
[data-st=sv] .acDot{background:#ffc83d;box-shadow:0 0 8px rgba(255,200,61,.7)}
[data-st=sv] .acDot::before{width:7px;height:7px;border-radius:50%;border:2px solid #3a2600;border-top-color:transparent;animation:acSpin2 .9s linear infinite}
[data-st=off] .acDot{background:#ff8a3d;box-shadow:0 0 8px rgba(255,138,61,.7)}
[data-st=off] .acDot::before{content:"!";color:#fff}
[data-st=dn] .acDot{background:#e5484d;box-shadow:0 0 8px rgba(229,72,77,.7)}
[data-st=dn] .acDot::before{content:"!";color:#fff}
.acF.gs .acDot{background:#ffd23f;box-shadow:none;font-size:10px}
.acNm{display:flex;flex-direction:column;align-items:flex-start;line-height:1.12;max-width:0;opacity:0;overflow:hidden;white-space:nowrap;transition:max-width .35s ease,opacity .25s ease,padding .35s ease}
.acNm b{font:900 15px var(--font,sans-serif);color:#fff3c4}
.acNm small{font:800 10.5px var(--font,sans-serif);color:#7dffb0}
[data-st=sv] .acNm small{color:#ffe07a}[data-st=off] .acNm small{color:#ffb27a}[data-st=dn] .acNm small{color:#ff9a9d}
.topPl.open .acNm{max-width:170px;opacity:1;padding:0 4px 0 8px}
.acGs{position:absolute;left:-3px;top:calc(100% + 7px);padding:2px 9px;border-radius:10px;background:rgba(18,12,46,.8);border:1px solid rgba(255,229,138,.38);font:800 10.5px var(--font,sans-serif);color:#ffe9a8;white-space:nowrap}
/* 누르면 확인 카드 */
#scStart .acPopBg{position:absolute;inset:0;z-index:20;background:rgba(6,4,20,.45)}
/* (v749) 🏫 학원 패드 — 반 → 얼굴 · 🚪 다 했어요 · 10분 안 만지면 저절로 나가기 */
#acctUI .acPadN{font:900 13px var(--font,sans-serif);color:#fff3c4;background:rgba(20,14,48,.6);border:1px solid rgba(255,214,90,.35);border-radius:99px;padding:7px 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:60%}
#acctUI [data-s=pad]{gap:8px}#acctUI [data-s=pad] .acBig{margin:2px 0 0}
#acctUI .acCls{display:flex;gap:8px;overflow-x:auto;width:100%;flex:0 0 auto;padding:4px 2px 8px;scrollbar-width:none;-webkit-overflow-scrolling:touch}#acctUI .acCls::-webkit-scrollbar{display:none}
#acctUI .acCls button{position:relative;flex:0 0 auto;min-height:46px;border:2px solid transparent;border-radius:99px;padding:8px 15px 7px;background:linear-gradient(180deg,#3d2e78,#231a4c) padding-box,linear-gradient(180deg,#9c88e0,#4a3889) border-box;color:#e6dcff;font:900 15px var(--font,sans-serif);white-space:nowrap;box-shadow:0 3px 0 #1a1238;-webkit-tap-highlight-color:transparent}
#acctUI .acCls button.on{background:linear-gradient(180deg,#fff4a8,#ffcf3d 45%,#e39700) padding-box,linear-gradient(180deg,#fff,#c58a14) border-box;color:#2a1650}
#acctUI .acCls button em{position:absolute;top:-8px;right:-4px;font:900 10px/16px var(--font,sans-serif);font-style:normal;color:#fff;background:#ff5a7a;border-radius:9px;padding:0 6px;box-shadow:0 2px 0 #7a1a30}
#acctUI .acPadP{display:grid;grid-template-columns:repeat(auto-fill,96px);justify-content:center;gap:12px 4px;width:100%;flex:1 1 auto;min-height:0;overflow-y:auto;align-content:start;padding:6px 0 12px;margin:0;-webkit-overflow-scrolling:touch}
#acctUI .acPadP button{padding:4px 2px}#acctUI .acPadP i{width:78px;height:78px;border-width:4px}#acctUI .acPadP b{font-size:17px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#acctUI .acPadE{grid-column:1/-1;text-align:center;color:#d9d2ef;font-weight:800;font-size:14px;line-height:1.6;padding:24px 8px}
@media (min-width:700px){#acctUI .acPadP{grid-template-columns:repeat(auto-fill,132px);gap:18px 8px}#acctUI .acPadP i{width:108px;height:108px;border-width:5px}#acctUI .acPadP b{font-size:20px}#acctUI .acCls button{font-size:17px;min-height:52px;padding:10px 18px 9px}}
.topPl .acDone{appearance:none;border:2px solid transparent;border-radius:99px;margin:0 3px 0 2px;padding:7px 12px 6px;min-height:40px;font:900 13.5px var(--font,sans-serif);color:#2a1650;white-space:nowrap;background:linear-gradient(180deg,#fff4a8,#ffcf3d 45%,#e39700) padding-box,linear-gradient(180deg,#fff,#a86d00) border-box;box-shadow:0 3px 0 #6a3f00;cursor:pointer;-webkit-tap-highlight-color:transparent}
.topPl .acDone:active{transform:translateY(2px);box-shadow:0 1px 0 #6a3f00}
#acIdle{position:fixed;inset:0;z-index:9100;display:flex;align-items:center;justify-content:center;background:rgba(10,6,30,.72);font-family:var(--font,sans-serif)}
#acIdle .in{width:min(360px,calc(100vw - 32px));border-radius:22px;padding:22px 18px 18px;text-align:center;color:#fff;background:linear-gradient(180deg,#3f2f7e,#241a55) padding-box,linear-gradient(180deg,#ffe58a,#c58a14) border-box;border:2px solid transparent;box-shadow:0 14px 34px rgba(0,0,0,.6)}
#acIdle b{display:block;font:900 22px var(--font,sans-serif);color:#fff3c4}#acIdle p{margin:8px 0 14px;font-weight:800;color:#d9d2ef;line-height:1.5}#acIdle .n{font:900 46px/1 "Lilita One",var(--font,sans-serif);color:#ffd65a;margin:4px 0 6px}
#acIdle.out .in{background:linear-gradient(180deg,#4a2a5e,#2a1650) padding-box,linear-gradient(180deg,#ff9aa8,#e8485e) border-box}#acIdle.out b{font-size:20px;line-height:1.35}
#acctUI .acPadG{margin-top:auto;display:flex;flex-direction:column;align-items:center;gap:2px}#acctUI .acPadG small{font-size:12.5px;font-weight:800;opacity:.8}#acctUI .acPadG[hidden]{display:none}
#acIdle button{width:100%;min-height:54px;border:3px solid #2a1650;border-radius:16px;background:linear-gradient(180deg,#fff4a8,#ffcf3d 45%,#e39700);color:#2a1650;font:900 19px var(--font,sans-serif);box-shadow:0 5px 0 #2a1650}
#scStart .acPop .bye{appearance:none;width:100%;min-height:48px;border:0;border-radius:12px;font:900 15px var(--font,sans-serif);color:#2a1650;background:linear-gradient(180deg,#fff4a8,#ffcf3d 45%,#e39700);box-shadow:0 3px 0 #6a3f00;cursor:pointer}
#scStart .acPop{--pt:calc(env(safe-area-inset-top,0px) + 66px);position:absolute;z-index:21;left:calc(env(safe-area-inset-left,0px) + 10px);top:var(--pt);width:262px;max-width:calc(100vw - 20px);box-sizing:border-box;padding:12px;border-radius:18px;border:1.5px solid transparent;background:linear-gradient(180deg,#3f2f7e,#241a55) padding-box,linear-gradient(180deg,#ffe58a,#c58a14) border-box;box-shadow:0 10px 26px rgba(0,0,0,.55);display:flex;flex-direction:column;gap:8px;color:#fff;font-family:var(--font,sans-serif);transform-origin:0 0;animation:acPopDn .18s ease-out}
@keyframes acPopDn{0%{opacity:0;transform:translateY(-6px)}100%{opacity:1;transform:none}}
#scStart .acPop::before{content:"";position:absolute;left:17px;top:-8px;width:14px;height:14px;transform:rotate(45deg);background:#3f2f7e;border-left:1.5px solid #ffe58a;border-top:1.5px solid #ffe58a}
.acPop .hd{display:flex;align-items:center;gap:10px}
.acPop .hd .acF{width:52px;height:52px}.acPop .hd .acDot{width:21px;height:21px}
.acPop .hd b{display:block;font:900 20px var(--font,sans-serif);color:#fff3c4}
.acPop .hd small{display:block;font:800 12px var(--font,sans-serif);color:#7dffb0;margin-top:2px;white-space:normal}
.acPop[data-st=sv] .hd small{color:#ffe07a}.acPop[data-st=off] .hd small{color:#ffb27a}.acPop[data-st=dn] .hd small{color:#ff9a9d}
.acPop .rw{display:flex;flex-direction:column;gap:4px;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.25)}
.acPop .rw div{display:flex;justify-content:space-between;gap:8px;font:700 12px var(--font,sans-serif);color:#cdbdf5}
.acPop .rw div b{color:#fff;font-weight:900;white-space:nowrap}.acPop .rw div b.g{color:#7dffb0}
.acPop .bt{display:flex;gap:6px}
.acPop .bt button{appearance:none;position:relative;overflow:hidden;flex:1;min-height:44px;padding:6px 4px;border:0;border-radius:12px;font:900 13px var(--font,sans-serif);color:#fff3c4;background:#5a46a8;box-shadow:0 3px 0 #2a1d63;cursor:pointer;-webkit-user-select:none;user-select:none;touch-action:none}
.acPop .bt button:active{transform:translateY(2px);box-shadow:0 1px 0 #2a1d63}
.acPop .bt button.out{background:#5a2534;color:#ffe1da;box-shadow:0 3px 0 #2e0f18}
.acPop .bt button small{display:block;font:700 10px var(--font,sans-serif);opacity:.8}
.acPop .bt .fill{position:absolute;left:0;top:0;bottom:0;width:0;background:rgba(255,160,140,.32)}
.acPop .bt .out.hold .fill{width:100%;transition:width 2s linear}
.acPop .pw{appearance:none;display:flex;align-items:center;gap:8px;width:100%;min-height:46px;margin-top:2px;padding:6px 12px;border:2px solid #ffe58a;border-radius:14px;background:linear-gradient(180deg,#4a3889,#2c2062);color:#fff3c4;font:900 14px var(--font,sans-serif);cursor:pointer}
.acPop .pw small{margin-left:auto;font:800 11px var(--font,sans-serif);color:#b9aee0}
.acPop .pw:active{transform:translateY(2px)}
.acPop .ht{font:700 11px/1.35 var(--font,sans-serif);color:#bfb3e8;text-align:center}
.acLater{appearance:none;align-self:center;margin-top:4px;min-height:44px;padding:6px 18px;border:0;background:none;color:#cfc4f0;font:800 14px var(--font,sans-serif);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
@media (min-width:700px) and (min-height:700px){#scStart .topPl{transform:scale(1.2)}#scStart .acPop{--pt:calc(env(safe-area-inset-top,0px) + 76px);transform:scale(1.2)}#scStart .acPop{animation:none}}
@media (prefers-reduced-motion:reduce){.acNm,#scStart .topPl,.acDot{transition:none}[data-st=sv] .acDot::before{animation:none}#scStart .acPop{animation:none}}
#btnShop.acLk{position:relative;opacity:.62}#scSetup .acLkC{filter:saturate(.6) brightness(.93)}#scSetup .acLkC .townTag{color:#4b3527;background:#ffe08a}
.acLkB{position:absolute;left:50%;bottom:8px;transform:translateX(-50%);padding:3px 10px;border-radius:99px;background:rgba(20,14,48,.88);border:1.5px solid #ffd54a;color:#ffe9a8;font:900 12px var(--font,sans-serif);white-space:nowrap;pointer-events:none;z-index:2}
#btnShop.acLk .acLkB{left:auto;right:6px;top:4px;bottom:auto;transform:none;padding:1px 6px;font-size:12px}
.acAdm .acPend{border:1.5px solid #ffd54a;background:rgba(255,200,80,.1);border-radius:12px;padding:8px 10px;margin:6px 0;display:flex;flex-direction:column;gap:6px}
.acAdm .acPend .row{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.acAdm .acPend .row span{flex:1;min-width:160px}
.acAdm .acBar,.acAdm .acTabs{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}
.acAdm .acList{display:flex;flex-direction:column;gap:6px}
.acAdm .acR{border:1px solid rgba(255,214,90,.25);border-radius:12px;overflow:hidden}
.acAdm .acRh{width:100%;display:flex;align-items:center;gap:8px;padding:9px 10px;background:rgba(40,30,90,.5);border:none;color:inherit;font:inherit;text-align:left;cursor:pointer}
.acAdm .acRh b{font-size:15px}.acAdm .mono{font-family:"Lilita One",monospace;color:#ffd65a;letter-spacing:1px}
.acAdm .st{margin-left:auto;font-size:11.5px;font-weight:900;padding:3px 9px;border-radius:99px;white-space:nowrap}
.acAdm .st.ok{background:#1d3b2a;color:#9be8a6}.acAdm .st.lock{background:#4a1f2e;color:#ffb4a8}.acAdm .st.wait{background:#4a3a12;color:#ffe07a}.acAdm .st.none{background:#2c2850;color:#b9aee0}
.acAdm .acD{padding:8px 10px;display:flex;flex-direction:column;gap:7px;background:rgba(20,14,48,.4)}
.acAdm .kv{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.acAdm .kv>span{min-width:120px;font-size:13px;color:#cfc4f0}.acAdm .kv.col{flex-direction:column;align-items:flex-start}
.acAdm .kv input,.acAdm .kv select{flex:1;min-width:90px;max-width:160px;padding:7px 8px;border-radius:8px;border:1px solid rgba(255,255,255,.25);background:rgba(10,8,30,.6);color:#fff;font:inherit;font-size:14px}
.acAdm .dv{display:flex;align-items:center;gap:8px;font-size:13px}
.acAdm .mini.warn{background:#7a2a3a;color:#ffe1da}
.acAdm .acMk{display:flex;flex-direction:column;gap:6px;margin-top:6px}
.acAdm .acNote{font-size:13px;color:#ffe07a;margin:4px 0}
.acAdm .acPads{margin-top:10px;padding:8px 10px;border-radius:12px;background:rgba(0,0,0,.18)}.acAdm .acPads .kv{display:flex;gap:8px;align-items:center;margin-top:6px}.acAdm .acPads .kv span{flex:1;font-weight:800}
.acAdm .acRes{margin-top:8px;font-size:13px;line-height:1.7}.acAdm .acRes em{font-style:normal;color:#ffd27a}
`;
try{ if(!document.getElementById("acctCss")){ const st=document.createElement("style"); st.id="acctCss"; st.textContent=CSS; document.head.appendChild(st); } }catch(e){}
const AK="hyeng_acct", AL="hyeng_acct_list", AS="hyeng_acct_sync", SKIPK="hyeng_acct_skip";
const PADIN="hyeng_pad_in", PADGS="hyeng_pad_gst", PADOS="hyeng_pad_out";   /* (v753 P1-G) 🏫 학원 패드: 이 아이가 들어온 때 · 🙋 게스트 시작 때 · 이미 본 「모두 종료」 시각 */
/* (v749) 🏫 학원 패드 — 등록 정보(패드 비밀값) · 얼굴 목록 캐시 (둘 다 기기 칸 · 계정 묶음에 안 들어감) */
const PADK="hyeng_acpad", PADL="hyeng_acpad_kids", PAD_IDLE=10*60000;
const padOf=()=>{ try{ return Kid.acPad(); }catch(e){ return null; } };
/* (v751) 🗂 다른 탭에서 게임이 켜져 쉬는 탭(guard.js HY_TAB) = 서버에 저장·받아 오기 안 함 (기록은 지금 쓰는 탭이 맡음 · 쉬는 탭이 몰래 받아 와서 새로 켜며 앞 탭을 재우지 않게) */
const tabOff=()=>{ try{ return !!(window.HY_TAB && HY_TAB.off()); }catch(e){ return false; } };
const $$=id=>document.getElementById(id);
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const jget=(k,d)=>{ try{ const v=JSON.parse(localStorage.getItem(k)||"null"); return v==null?d:v; }catch(e){ return d; } };
const jset=(k,v)=>{ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); }catch(e){} };
const CH=["hero","explorer","archer","mage","knight","scholar","ghost","cat","wolf"];
const myChar=()=>{ try{ const s=JSON.parse(localStorage.getItem("hyeng_setup_v1")||"null"); const c=s && s.char; return CH.indexOf(c)>=0 ? c : "hero"; }catch(e){ return "hero"; } };
const kinderNow=()=>{ try{ return !!(window.HYCHAT && HYCHAT.kinder()); }catch(e){ return false; } };   /* (v748) 유치부 계정 = 비밀번호 바꾸기 없음 (chat.js 가 반 구분을 봄) */
const face=c=>'background-image:url(assets/chars/char-portraits.webp);background-size:900% 100%;background-position:'+(Math.max(0,CH.indexOf(c))*12.5)+'% 0';
const cheer=c=>'background-image:url(assets/chars/char-cheer.webp);background-size:900% 100%;background-position:'+(Math.max(0,CH.indexOf(c))*12.5)+'% 0';
const devName=()=>{ const u=navigator.userAgent||""; const os=/iPad|Macintosh.*Mobile/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1)?"아이패드":/iPhone/.test(u)?"아이폰":/Android/.test(u)?(/Mobile/.test(u)?"안드로이드 폰":"안드로이드 패드"):/CrOS/.test(u)?"크롬북":/Windows/.test(u)?"윈도우 PC":/Mac/.test(u)?"Mac":"기기";
  const br=/SamsungBrowser/.test(u)?"삼성 인터넷":/CriOS|Chrome/.test(u)?"크롬":/Safari/.test(u)?"사파리":/Firefox/.test(u)?"파이어폭스":""; return (os+(br?" · "+br:"")).slice(0,30); };
const tone=(f,d,t,v)=>{ try{ SFX.tone(f,d||.15,t||"triangle",v||.05); }catch(e){} };

/* ───────────── 계정 상태 · 서버 · 내 기록 ───────────── */
const Acct = {
  get(){ const a=jget(AK,null); return a && a.uid && a.ds ? a : null; },
  on(){ try{ if(window.HY_ACCT_OFF) return false; }catch(e){} return !!this.get(); },
  list(){ const L=jget(AL,[]); return Array.isArray(L) ? L.filter(x=>x && x.id).slice(0,4) : []; },
  remember(a){ if(padOf()) return; const L=this.list().filter(x=>x.id!==a.id), o={id:a.id, n:a.n, c:myChar(), at:Date.now()};
    /* (v751 · 서버 v33) 이 기기 비밀값(ds)도 기억 — 로그아웃했다 다시 들어와도 「아는 기기」(서버가 기기 코드 + 비밀값을 봄 · 기기 코드만으로는 승인 없이 못 들어감) */
    if(a.ds && a.dk) Object.assign(o, {dk:a.dk, ds:a.ds}); L.unshift(o); jset(AL, L.slice(0,4)); },
  /* 아이디로 기억해 둔 이 기기 비밀값 — 기기 코드가 지금 이 기기일 때만 */
  dsOf(id){ id=String(id||"").toLowerCase(); const x=this.list().find(y=>y.id===id); let d=""; try{ d=Online.dev(); }catch(e){} return x && x.ds && x.dk && x.dk===d ? x.ds : ""; },
  forget(id){ jset(AL, this.list().filter(x=>x.id!==id)); },
  /* 공용 패드 · 선생님 기기는 1단계에 안 씀 */
  usable(){ try{ if(TEST_STAGE) return false; }catch(e){} try{ const q=new URLSearchParams(location.search); if(q.has("admin") || q.has("vs")) return false; }catch(e){} try{ if(Kid.shared() || Kid.teacher()) return false; }catch(e){ return false; }
    try{ if(HY_STAFF_NAME.test(Kid.nick())) return false; }catch(e){}   /* (v732) 「선생님」 이름 기기 = 선생님 것 (아이는 이런 이름을 못 씀) — 아이 로그인 안 띄움 */
    /* (v725) 선생님 휴대폰(관리 화면을 6자리 코드로 연결한 기기 · 이번에 관리 화면을 연 기기)도 아이 로그인 안 띄움 — 사용자 「나도 로그인하라고 뜬다」 */
    try{ if(/^[0-9a-f]{40,}$/.test(localStorage.getItem("hyeng_admin_key")||"")) return false; }catch(e){}
    try{ if(sessionStorage.getItem("hyeng_admin_ok")) return false; }catch(e){}
    return true; },
  call(o){ try{ return Online.submit(o).then(r=>r||{ok:false, err:"net"}).catch(()=>({ok:false, err:"net"})); }catch(e){ return Promise.resolve({ok:false, err:"net"}); } },
  base(){ try{ return FB_URLS[0]; }catch(e){ return ""; } },
  async tok(){ const a=this.get(); if(!a) return ""; let need=false; try{ need=!a.tag && !sessionStorage.getItem("hyeng_acct_tg"); }catch(e){} if(a.tok && Date.now()<a.exp-864e5 && !need) return a.tok;
    try{ sessionStorage.setItem("hyeng_acct_tg","1"); }catch(e){}
    const r=await this.call({type:"acctRenew", uid:a.uid, dev:a.dk, ds:a.ds});
    if(r && r.ok && r.tok){ const b=Object.assign({}, a, {tok:r.tok, exp:r.exp}, r.acct||{}); jset(AK, b); try{ if(/^\d{4}$/.test(b.tag||"")) localStorage.setItem("hyeng_tag", b.tag); }catch(e){} return b.tok; }
    if(r && r.err==="gone"){ this.kicked(); return ""; }
    return a.tok && Date.now()<a.exp ? a.tok : ""; },
  async fb(path, method, val, re){ const t=await this.tok(), b=this.base(); if(!t || !b) return {ok:false, err:this.on() ? "tok" : "gone"};
    try{ const r=await fetch(b+path+".json?auth="+encodeURIComponent(t), method==="GET" ? {cache:"no-store"} : {method, headers:{"Content-Type":"application/json"}, body:JSON.stringify(val)});
      if(r.status===401){
        /* (v745 · 1차 점검 C15) 읽기가 거절 = 출입증 문제(선생님이 기기를 뺌 · 계정 닫음) — 출입증을 바로 다시 받아 봄: 빠졌으면 로그인 풀림 · 새로 받으면 한 번 더
           (쓰기 거절은 rev 규칙(C7)일 수도 있어서 부르는 쪽이 rev 를 다시 읽어 가름) */
        if(method==="GET" && !re){ const w=await this.reauth(); if(w==="new") return this.fb(path, method, val, 1); if(w==="gone") return {ok:false, err:"gone"}; }
        return {ok:false, err:"deny"}; }
      if(!r.ok) return {ok:false, err:"http"+r.status}; return {ok:true, v:await r.json()}; }catch(e){ return {ok:false, err:"net"}; } },
  /* (v745 · C15) 출입증 다시 받기 (1분에 한 번까지) → "new" 새로 받음 · "gone" 이 기기 빠짐(로그인 풀림) · "" 모름(인터넷 등) */
  async reauth(){ const a=this.get(); if(!a) return "gone"; if(Date.now()-(this.raAt||0)<60000) return ""; this.raAt=Date.now();
    const r=await this.call({type:"acctRenew", uid:a.uid, dev:a.dk, ds:a.ds});
    if(r && r.ok && r.tok){ const b=Object.assign({}, a, {tok:r.tok, exp:r.exp}, r.acct||{}); jset(AK, b); try{ if(/^\d{4}$/.test(b.tag||"")) localStorage.setItem("hyeng_tag", b.tag); }catch(e){} return "new"; }
    if(r && r.err==="gone"){ this.kicked(); return "gone"; }
    return ""; },
  /* 이 기기 기록 묶음 (예전 ☁️ 백업과 같은 모양) */
  pack(){ try{ return HYSYNC.pack(); }catch(e){ return {}; } },   /* (v744) 공통 묶음 — 기기 칸(효과음·화질·사용 시간 …) 뺌 · 선생님 조치 처리 표시 넣음 (acct-sync.js) */
  sum(){ try{ return Cloud.sum(); }catch(e){ return {}; } },
  hash(t){ try{ return HYSYNC.hash(t); }catch(e){ return String(t.length); } },
  empty(){ try{ return Cloud.empty(); }catch(e){ return false; } },
  body(c, rev){ return HYSYNC.body(this.get(), c, rev, this.sum()); },   /* c = HYSYNC.cur() — main.h = 보낸 묶음 해시 (답만 끊겼을 때 「내 것」인지 알아보는 데 씀) */
  /* 서버 기록을 이 기기에 넣고 새로 켬 */
  apply(m, why){ const a=this.get(); if(!a || !m || !m.d) return false;
    HYSYNC.wipe(); const bad=HYSYNC.write(HYSYNC.unpack(m));   /* (v744) 기기 칸은 그대로 · 조치 처리 표시는 합침 */
    this.bind(a); HYSYNC.mark(a, m.rev|0, bad ? "part" : HYSYNC.cur().h, m.sm);
    /* (v751 · 1차 점검 C storage_fail_silent) 저장 공간이 꽉 차 몇 칸을 못 넣음 → 「다 못 받음」(part) — 이 기기는 서버에 올리지 않음(빠진 기록으로 다른 기기 것을 지우지 않게) · 띠·알림 */
    if(bad){ const S=jget(AS,{}); S.part=1; jset(AS, S); try{ HYFULL.bar(); }catch(e){} }
    try{ sessionStorage.setItem("hyeng_acct_why", bad ? "part" : (why||"")); sessionStorage.removeItem("hyeng_acct_pend"); }catch(e){}
    setTimeout(()=>location.reload(), 500); return true; },
  /* 이 기기를 계정 아이로 — 예전 「나는 누구?」가 저절로 안 묻게 (명단 아이 · 게임 이름) */
  bind(a){ try{ if(a.rid) localStorage.setItem("hyeng_me", JSON.stringify({id:a.rid, at:Date.now(), t:a.t||"", acct:1})); }catch(e){}
    try{ if(a.n) localStorage.setItem("hyeng_nick", a.n); }catch(e){} try{ localStorage.removeItem("hyeng_kid"); }catch(e){}
    try{ const el=document.getElementById("nick"); if(el && a.n) el.value=a.n; if(typeof NameCard!=="undefined") NameCard.draw(); }catch(e){}   /* (v754 2차 D nick_player_run) 새로 켜지 않아도 달리기 이름 칸 = 계정 이름 (PLAYER 로 가던 것) */
    /* (v727) 🏷 계정 태그(서버 v28) = 이 기기 태그 — 랭킹·통계·My Town·도전장이 기기가 아니라 아이를 따라감 */
    try{ if(/^\d{4}$/.test(a.tag||"")) localStorage.setItem("hyeng_tag", a.tag); }catch(e){} },
  /* 이 기기 기록을 선생님께 맡김 — 맡기기가 끊기면 false: 부르는 쪽은 이 기기 기록을 지우거나 바꾸지 않음 (v745 · 1차 점검 C10) */
  async park(why){ const a=this.get(); if(!a) return false; const r=await this.fb("/kacct/"+a.uid+"/park/"+a.dk+"_"+Date.now().toString(36), "PUT", Object.assign(this.body(HYSYNC.cur(), 0), {why, own:this.owner()})); return r.ok; },
  /* (v754 P2) 맡긴 기록의 원래 주인(이 기기가 묶여 있던 명단 아이 · 이름 · 태그) — 묶음(pack)에는 계정 칸이 빠지므로 따로 적음 · 선생님이 누구 것인지 알게 */
  owner(){ const g=k=>{ try{ return localStorage.getItem(k)||""; }catch(e){ return ""; } }; let me=null; try{ me=JSON.parse(g("hyeng_me")||"null"); }catch(e){}
    return {rid:String((me && me.id) || "").slice(0,40), t:String((me && me.t) || "").slice(0,20), n:g("hyeng_nick").slice(0,16), tag:/^\d{4}$/.test(g("hyeng_tag")) ? g("hyeng_tag") : ""}; },
  parkFail(){ try{ hyToast("📦 기록을 선생님께 맡기지 못했어요 — 이 기기 기록은 그대로 둬요 · 인터넷이 되면 다시 해요"); }catch(e){} },
  async put(rev){ const a=this.get(); if(!a) return {ok:false}; const c=HYSYNC.cur(); if(c.t.length>3500000) return {ok:false, err:"big"};
    const S=jget(AS,{}), sm=this.sum(); if(S.uid===a.uid) jset(AS, Object.assign({}, S, {p:{rev:rev|0, h:c.h}}));   /* (v744 · C4) 보내는 중 — 서버엔 들어갔는데 답만 끊겨도 다음에 「내 것」으로 알아봄 */
    const r=await this.fb("/kacct/"+a.uid+"/main", "PUT", this.body(c, rev)); if(r.ok) HYSYNC.mark(a, rev, c.h, sm); return r; },
  busy:false, bad:0, svLong:0,
  /* 저장 — 서버 rev 가 내가 마지막으로 맞춘 것과 같을 때만 (늦게 깬 기기가 새 기록을 덮지 않게) */
  async save(force){ if(this.busy || !this.on() || tabOff() || HYSYNC.hold()) return false; const a=this.get(); let S=jget(AS,{}); if(S.uid!==a.uid){ this.retry1(); return false; }
    if(HYSYNC.shrunk(S)) return await this.shrink(a);   /* (v789) */
    if(S.part){ this.partWarn(); return false; }   /* (v751) 계정 기록을 다 못 받은 기기 = 올리지 않음 */   /* (v744 · C8) 로그인 때 첫 저장이 안 됐으면 다시 */
    let h=HYSYNC.cur().h; if(!force && HYSYNC.same(S)){ if(S.hv!==HYSYNC.HV) HYSYNC.mark(a, S.rev, h, S.sm); if(this.bad===1 && navigator.onLine!==false){ this.bad=0; Chip.paint(); } return true; }   // 바뀐 게 없으면 서버에 안 감 (= 이미 저장됨)
    this.busy=true; const sv=setTimeout(()=>{ this.svLong=1; Chip.paint(); }, 400);   /* (v743) 0.4초 넘게 걸릴 때만 노랑 ↻ (짧은 저장은 깜빡이지 않게) */
    try{ const rv=await this.fb("/kacct/"+a.uid+"/main/rev", "GET"); if(!rv.ok){ this.bad=this.badOf(rv.err); return false; } this.bad=0; const sr=rv.v|0;
      if(sr!==(S.rev|0)){ if(await HYSYNC.own(this.fb.bind(this), a, S, sr)){ S=jget(AS,{}); h=HYSYNC.cur().h; if(!force && h===S.h) return true; }   /* (v744 · C4) 내가 보낸 게 들어가 있음 → 맞추고 이어서 */
        else { await this.conflict(sr, !HYSYNC.same(S)); return false; } }
      const S0=S, r=await this.put(sr+1); if(r.ok){ this.bad=0; return true; }
      if(r.err==="deny") return await this.lost(a, S0, sr);
      if(r.err==="big") this.slow("기록이 너무 큼", 1); this.bad=1; return false; } finally{ clearTimeout(sv); this.busy=false; this.svLong=0; this.slow(); Chip.paint(); } },
  /* (v789) 인터넷은 되는데 10분 넘게 계정 저장이 안 되면 선생님 화면(🏠 오늘 · 오류 기록)에 알림 */
  slow(m, now){ if(!this.bad && !m){ this.bdAt=0; return; } if(navigator.onLine===false) return; if(!this.bdAt) this.bdAt=Date.now(); if(now || Date.now()-this.bdAt>600000){ try{ window.GUARD && GUARD.report("save", "계정 저장이 안 됨 ("+(m || (this.bad===2 ? "서버가 막음" : "인터넷·서버"))+")"); }catch(e){} } },
  /* (v789) 🛟 모은 💎 · ★ 이 마지막으로 서버와 맞춘 것보다 줄었음(저장이 깨졌거나 사라짐) — 올리지 않고 ① 이 기기 여벌 ② 서버 기록으로 되살림. 지금 것은 선생님께 맡김(📦) */
  async shrink(a){ this.busy=true; try{ if(await HYSAFE.fix()) return false;
      if(!this.home()){ this.pend=1; return false; }
      const m=await this.fb("/kacct/"+a.uid+"/main", "GET"); if(!m.ok){ this.bad=this.badOf(m.err); return false; }
      if(!m.v || !m.v.d || !HYSAFE.less(HYSAFE.sums(), m.v.sm)){ HYSAFE.rebase(); return false; }   /* 서버 것도 더 많지 않음 = 그대로 두고 다음에 저장 */
      if(!(await this.park("shrink"))){ this.parkFail(); return false; } try{ window.GUARD && GUARD.report("save", "기록이 줄어듦 — 서버 것으로 되살림"); }catch(e){} this.apply(m.v, "safe"); return false; }
    finally{ this.busy=false; } },
  /* (v789) 🗓 하루 한 번 — 서버에 있던 기록을 요일 칸(park/auto_0~6)에 남겨 둠 → 선생님이 ⚙️ 🔐 계정 → 📦 에서 지난 7일로 되살릴 수 있음 (자동 시험은 window.HY_DAILY 일 때만) */
  async daily(){ if(!this.on() || this.dyBusy || tabOff() || HYSYNC.hold() || (navigator.webdriver && !window.HY_DAILY)) return; const a=this.get(), kd=t=>new Date((+t||0)+9*3600e3).toISOString().slice(0,10), d=kd(Date.now()), K="hyeng_acct_day";
    try{ if(localStorage.getItem(K)===d+a.uid) return; }catch(e){ return; } this.dyBusy=1;
    try{ const p="/kacct/"+a.uid+"/park/auto_"+new Date(Date.now()+9*3600e3).getUTCDay(), t=await this.fb(p+"/at", "GET"); if(!t.ok) return;
      if(!(t.v && kd(t.v)===d)){ const m=await this.fb("/kacct/"+a.uid+"/main", "GET"); if(!m.ok) return; if(m.v && m.v.d && ((m.v.sm||{}).e|0)+((m.v.sm||{}).st|0)>0){ const r=await this.fb(p, "PUT", Object.assign({}, m.v, {why:"day", at:Date.now(), mat:+m.v.at||0})); if(!r.ok) return; } }
      try{ localStorage.setItem(K, d+a.uid); }catch(e){} }finally{ this.dyBusy=0; } },
  /* (v777) 나가기 전 저장 — 자동 저장(💎 받은 3초 뒤 등)이 도는 중이면 save() 가 바로 false 라서, 저장이 잘 되고 있는데도 「저장이 안 돼서 아직 안 나갔어요」가 떴음(느린 와이파이일수록 잦음)
     → 앞 저장이 끝나기를 12초까지 기다렸다가 저장. 그 사이에 또 자동 저장이 끼면 한 번 더 */
  async saveOut(){ clearTimeout(this.snT); const t=Date.now(); for(;;){ while(this.busy && Date.now()-t<12000) await new Promise(r=>setTimeout(r, 100)); if(this.busy) return false; const p=this.save(true); const r=await p; if(r || !this.busy || Date.now()-t>=12000) return r; } },
  /* (v745 · 1차 점검 C9) 판이 끝나 💎 가 생기면 3초 뒤 저장 — 60초 시계를 기다리지 않음 (바뀐 게 없으면 서버에 안 감 · 여러 번 불려도 한 번) */
  soon(){ if(!this.on()) return; clearTimeout(this.snT); this.snT=setTimeout(()=>{ if(!document.hidden) this.save(); }, 3000); },
  /* (v745 · C9) 화면을 내리거나 탭을 닫을 때 — rev 를 묻지 않고 PUT 하나(keepalive · rev = 마지막으로 맞춘 rev + 1)로 보냄: 페이지가 내려가는 중에도 나감
     그새 다른 기기가 저장했으면 규칙(C7 · rev+1 만)이 거절 → 다시 켤 때 받아 오기/맡기기 · 답이 끊겨도 「보내는 중 {rev, h}」 으로 다음에 「내 것」으로 앎(C4)
     묶음이 크면(60KB 넘음 = keepalive 한도) 예전처럼 save() */
  leave(){ if(!this.on() || tabOff() || HYSYNC.hold()) return; const a=this.get(), S=jget(AS,{}); if(S.uid!==a.uid || this.bad===2 || S.part || HYSYNC.same(S) || HYSYNC.shrunk(S)) return;
    const c=HYSYNC.cur(); if(this.kpH===c.h) return;
    const tk=a.tok && Date.now()<(a.exp||0)-60000 ? a.tok : "", b=this.base(), rev=(S.rev|0)+1, sm=this.sum();
    let txt="", n=1e9; try{ txt=JSON.stringify(this.body(c, rev)); n=new TextEncoder().encode(txt).length; }catch(e){}
    if(!tk || !b || !txt || n>60000){ this.save(); return; }
    jset(AS, Object.assign({}, S, {p:{rev, h:c.h}})); this.kpH=c.h;
    const end=ok=>{ this.kpH=""; if(ok){ const S2=jget(AS,{}); if(S2.uid===a.uid && (S2.rev|0)===rev-1) HYSYNC.mark(a, rev, c.h, sm); if(this.bad===1) this.bad=0; } else { this.pkAt=0; if(ok===null) this.bad=this.bad||1; } try{ Chip.paint(); }catch(e){} };
    try{ fetch(b+"/kacct/"+a.uid+"/main.json?auth="+encodeURIComponent(tk), {method:"PUT", keepalive:true, headers:{"Content-Type":"application/json"}, body:txt}).then(r=>end(r.ok), ()=>end(null)); }catch(e){ this.kpH=""; this.save(); } },
  badOf(e){ return e==="deny" ? 2 : e==="gone" ? 0 : 1; },   /* (v745 · C15) 2 = 서버가 이 기기를 막음(인터넷 끊김과 다르게 보임) */
  /* (v745 · 1차 점검 C7) 저장이 거절됨 — 규칙이 「rev = 지금 rev + 1」 만 받음. rev 를 다시 읽어 그새 다른 기기가 저장했으면(겹친 저장) 받아 오기/맡기기 · 그대로면 출입증 문제 */
  async lost(a, S0, sr){ const r2=await this.fb("/kacct/"+a.uid+"/main/rev", "GET");
    if(r2.ok && (r2.v|0)!==sr){ this.bad=0; if(await HYSYNC.own(this.fb.bind(this), a, jget(AS,{}), r2.v|0)) return true; await this.conflict(r2.v|0, !HYSYNC.same(S0)); return false; }
    this.bad=r2.ok ? 2 : this.badOf(r2.err); return false; },
  /* 다른 기기가 그새 저장함 → 여기서 바뀐 게 없으면 받아 오기 · 있으면 여기 것은 선생님께 맡기고 받아 오기 */
  async conflict(sr, changed){ const a=this.get();
    if(!this.home()){ if(!this.pend){ try{ hyToast("📱 다른 기기에서 한 기록이 있어요 — 첫 화면으로 가면 받아 와요"); }catch(e){} } this.pend=1; return; }   // 하는 중이면 첫 화면에 돌아왔을 때 (v744: 큰 기록은 그때 받음)
    const m=await this.fb("/kacct/"+a.uid+"/main", "GET"); if(!m.ok || !m.v) return;
    if(changed && !(await this.park("conflict"))){ this.pend=1; this.parkFail(); return; }   /* (v745 · C10) 맡기기가 끊기면 지우지 않음 — 다음에 첫 화면에서 다시 */
    this.apply(m.v, changed ? "conflict" : "pull"); },
  /* (v751) 다 못 받은 기기 알림 (1분에 한 번까지) */
  partWarn(){ try{ HYFULL.bar(); }catch(e){} if(Date.now()-(this.pwAt||0)<60000) return; this.pwAt=Date.now(); try{ hyToast("⚠️ 이 기기 저장 공간이 꽉 차서 계정 기록을 다 못 받았어요 — 여기서 한 것은 서버에 저장이 안 돼요 · 선생님께 말해 줘요"); }catch(e){} },
  /* 켤 때 · 첫 화면에 돌아올 때 */
  async check(){ if(!this.on() || this.busy || tabOff() || HYSYNC.hold()) return; const a=this.get(); let S=jget(AS,{}); if(S.uid!==a.uid) return this.home() ? UI.resume(false) : null;   /* (v744 · C1) 「이 기기 기록 맞아요?」를 묻게 되면 창을 끝까지 닫음 · 이름도 묶음 */
    /* (v751) 다 못 받은 기기: 이 탭에서 한 번만 다시 받아 봄(자리가 났으면 정상으로) · 아니면 알림만 */
    if(S.part){ let tried=""; try{ tried=sessionStorage.getItem("hyeng_acct_ptry")||""; }catch(e){} if(this.home() && !tried){ try{ sessionStorage.setItem("hyeng_acct_ptry","1"); }catch(e){} const m=await this.fb("/kacct/"+a.uid+"/main", "GET"); if(m.ok && m.v && m.v.d){ this.apply(m.v, "pull"); return; } } this.partWarn(); return; }
    this.pkAt=Date.now(); const rv=await this.fb("/kacct/"+a.uid+"/main/rev", "GET"); if(!this.on()) return; this.bad=rv.ok ? 0 : this.badOf(rv.err); Chip.paint(); if(!rv.ok) return;
    if((rv.v|0)!==(S.rev|0)){ if(!(await HYSYNC.own(this.fb.bind(this), a, S, rv.v|0))) return this.conflict(rv.v|0, !HYSYNC.same(S)); S=jget(AS,{}); }
    if(this.home()){ try{ sessionStorage.removeItem("hyeng_acct_pend"); }catch(e){} }
    clearTimeout(this.dyT); this.dyT=setTimeout(()=>this.daily(), 9000);   /* (v789) */
    if(!HYSYNC.same(S)) setTimeout(()=>this.save(), 1500); },   /* (v744) 서버와 같고 여기서 바뀐 게 있으면(My Town 에서 한 것 등) 1분 기다리지 않고 바로 저장 */
  home(){ try{ return $$("scStart").classList.contains("on"); }catch(e){ return true; } },
  /* (v744 · C2) 앱을 다시 켤 때 · 첫 화면에 돌아올 때 — 서버 rev 만 살짝 봄 (다른 기기가 저장했으면 판을 하기 전에 받아 옴) */
  peek(min){ if(!this.on() || this.busy || tabOff()) return; if(Date.now()-(this.pkAt||0)<(min==null?15000:min)) return; this.pkAt=Date.now(); this.check(); },
  /* (v744 · C8) 로그인 순간 서버에 못 맞췄으면 — 첫 화면에서 · 인터넷이 돌아오면 다시 (서버가 비어 있으면 묻지 않고 올림) */
  retry1(){ const a=this.get(); if(!a || this.r1Busy) return; const S=jget(AS,{}); if(S.uid===a.uid) return; if(!this.home() || (UI.el && UI.el.classList.contains("on"))) return;
    if(Date.now()<(this.r1Next||0)) return; this.r1Next=Date.now()+20000; this.r1Busy=1; Promise.resolve(UI.resume(true)).catch(()=>0).then(()=>{ this.r1Busy=0; }); },
  /* 이 기기에서 이 계정으로 처음 — 「이 기기 기록 맞아요?」 */
  /* (v754 P2) 이 기기 이름·명단 아이(bind)는 「이 기기 기록 맞아요?」에 대답한 뒤에 바꿈 — 묻기 전에 동생 것으로 바뀌고 「동생·친구 거예요」 맡김에도 동생이 주인으로 적히던 것 */
  async first(auto){ const a=this.get(); let r; try{ r=await this.first0(auto); } finally { try{ if(a && this.get()) this.bind(a); }catch(e){} } return r; },
  async first0(auto){ const a=this.get(); const m=await this.fb("/kacct/"+a.uid+"/main", "GET"); if(!m.ok) return {err:m.err};
    const srv=m.v && m.v.d ? m.v : null, sm=(srv && srv.sm) || {}, sEmpty=!srv || (!(sm.g|0) && !(sm.e|0) && !(sm.st|0) && !(sm.dx|0));
    /* (v749) 🧸 학원 패드로 등록할 때 맡긴 「주인 패드」 기록(/hy/move/<명단 번호>) — 계정이 비었으면 그걸로 시작 · 아니면 선생님께 맡김(📦) */
    const mv=await this.moveIn(a, srv, sEmpty); if(mv && mv.applied) return mv;
    /* (v749) 🏫 학원 패드에 앞 친구 기록이 남아 있으면(나가기가 끊김) 묻지 않고 선생님께 맡김 — 패드 기록은 이 아이 것이 아님 */
    if(padOf() && !this.empty()){ if(!(await this.park("pad"))){ this.parkFail(); return {err:"park"}; } HYSYNC.wipe(); }
    /* (v751) 계정도 이 기기도 비었으면 예전 ☁️ 백업(/hy/acct/<명단 번호> · 계정 전 자기 기기가 3분마다 올리던 것)으로 시작 — 기기를 잃었거나 새 기기로 처음 로그인한 아이 */
    const ci=await this.cloudIn(a, srv, sEmpty); if(ci && (ci.applied || ci.err)) return ci;
    const lEmpty=this.empty(), gift=()=>setTimeout(()=>{ try{ Gift.recv(); }catch(e){} }, 1200);   /* (v751) 새로 켜지 않는 길(올리기)도 기다리던 수업 선물을 바로 받음 — 예전엔 첫 화면에 다시 올 때(1분에 한 번)까지 기다림 */
    if(lEmpty){ if(srv){ this.apply(srv, "load"); return {applied:1}; } this.bind(a); const r=await this.put(1); if(r.ok) gift(); return r.ok ? {ok:1} : {err:r.err}; }   /* (v751) 빈 기기·빈 계정도 이 아이로 묶음(명단 번호 → 선물·태그) */
    if(auto && !srv){ this.bind(a); const r=await this.put(1); if(r.ok) gift(); return r.ok ? {ok:1, auto:1} : {err:r.err}; }   /* (v744 · C8) 로그인 뒤 이 기기로 해 온 것 · 서버는 비어 있음 → 묻지 않고 올림 (「인터넷이 되면 저절로 해요」) */
    const pick=await UI.mine(a, this.sum(), srv ? sm : null);
    if(pick==="later") return {later:1};
    if(pick==="mine"){ this.bind(a);   /* 내 기록 = 이 아이로 묶고 올림 */
      const L=this.sum(), score=x=>((x.st|0)*1000+(x.dx|0)*10+((x.e|0)>0?1:0)), lw=sEmpty || score(L)>=score(sm);
      if(lw){ let cur=srv;
        /* (v745 · C7) 「이 기기 기록 맞아요?」를 보는 사이 다른 기기가 저장했으면 rev 가 달라 거절됨 → 새 서버 기록도 맡기고 그 위에 (3번까지) */
        for(let i=0;i<3;i++){
          if(cur){ const pk=await this.fb("/kacct/"+a.uid+"/park/srv_"+Date.now().toString(36), "PUT", Object.assign({}, cur, {why:"merge-srv"})); if(!pk.ok) return {err:pk.err||"park"}; }   /* (v745 · C10) 서버 것을 못 맡기면 덮지 않음 */
          const r=await this.put(((cur && cur.rev)|0)+1); if(r.ok) return {ok:1, merged:srv?1:0}; if(r.err!=="deny") return {err:r.err};
          const m2=await this.fb("/kacct/"+a.uid+"/main", "GET"); if(!m2.ok) return {err:m2.err}; const n2=m2.v && m2.v.d ? m2.v : null;
          if(((n2 && n2.rev)|0)===((cur && cur.rev)|0)) return {err:"deny"}; cur=n2; }
        return {err:"rev"}; }
      if(!(await this.park("merge"))){ this.parkFail(); return {err:"park"}; } this.apply(srv, "merge"); return {applied:1}; }
    if(!(await this.park("other"))){ this.parkFail(); return {err:"park"}; }   // 동생·친구 것 → 선생님께 (v745 · C10: 맡기기가 끊기면 지우지 않고 다음에 다시 물음)
    if(srv){ this.apply(srv, "other"); return {applied:1}; }
    HYSYNC.wipe();   /* (v744) 기기 칸(효과음·화질 …)은 남김 */
    this.bind(a); const r=await this.put(1); setTimeout(()=>location.reload(), 400); return r.ok ? {ok:1} : {err:r.err}; },
  /* (v749) 맡긴 주인 패드 기록 가져오기 — 한 번만(done) · 계정도 이 기기도 비었으면 그걸로 시작 · 아니면 📦 맡긴 기록(선생님이 보고 되살리기) */
  async moveIn(a, srv, sEmpty){ if(!a || !a.rid) return null; let sid=""; try{ sid=Gift.sid(a.rid); }catch(e){ return null; } let d=null;
    try{ await FB.ready(); d=await FB.get("/hy/move/"+sid); }catch(e){ return null; } if(!d || d.done || !d.d) return null;
    let data=null; try{ data=Move.unpack(a.rid, (JSON.parse(d.d)||{}).data||{}); }catch(e){ return null; } if(!data || !Object.keys(data).length) return null;
    const done=()=>{ try{ FB.update("/hy/move/"+sid, {done:Date.now(), dev:String(a.dk||"").slice(0,40), acct:a.uid}); }catch(e){} };
    let W=null; try{ W=JSON.parse(data.hyeng_wallet_v1||"null"); }catch(e){} const msm={g:(W && W.gems)|0, e:(W && W.earned)|0};
    if(sEmpty && this.empty()){ HYSYNC.write(data); this.bind(a); const r=await this.put(((srv && srv.rev)|0)+1); if(!r.ok){ HYSYNC.wipe(); return {err:r.err||"put"}; }
      done(); try{ sessionStorage.setItem("hyeng_acct_why", "pad"); }catch(e){} setTimeout(()=>location.reload(), 400); return {applied:1}; }
    const t=JSON.stringify(data), body=Object.assign(HYSYNC.body(a, {data, h:HYSYNC.hash(t)}, 0, msm), {why:"pad", from:String(d.from||"").slice(0,20)});
    const pk=await this.fb("/kacct/"+a.uid+"/park/pad_"+Date.now().toString(36), "PUT", body); if(pk.ok) done(); return null; },
  /* (v751) 예전 ☁️ 백업으로 시작 — 계정·기기 둘 다 비었을 때만(잃을 것 없음) · 백업도 비었으면 안 함 */
  async cloudIn(a, srv, sEmpty){ if(!sEmpty || !this.empty() || !a || !a.rid) return null; let d=null; try{ d=await Cloud.get(a.rid); }catch(e){ return null; } if(!d || !d.d) return null;
    const sm=d.sm||{}; if(d.sm && !(sm.g|0) && !(sm.e|0) && !(sm.st|0) && !(sm.dx|0)) return null;
    let data=null; try{ data=Move.unpack(a.rid, (JSON.parse(d.d)||{}).data||{}); }catch(e){ return null; } if(!data || !Object.keys(data).length) return null;
    HYSYNC.write(data); this.bind(a); const r=await this.put(((srv && srv.rev)|0)+1); if(!r.ok){ HYSYNC.wipe(); return {err:r.err||"put"}; }
    try{ sessionStorage.setItem("hyeng_acct_why", "cloud"); }catch(e){} setTimeout(()=>location.reload(), 400); return {applied:1}; },
  /* (v751) 🏫 다 했어요인데 서버가 이 기기를 막음(저장 못 함) — 패드는 비워야 하니 그 아이 기록을 공개 맡김 칸(/hy/move/<명단 번호>)에 두고 감
     → 그 아이가 다음에 로그인하면 moveIn 이 계정이 비었으면 그걸로 · 아니면 📦 선생님 맡김(why pad) · 아직 안 가져간 다른 맡김이 있으면 덮지 않음 */
  async stash(a){ if(!a || !a.rid || this.empty()) return false; let sid=""; try{ sid=Gift.sid(a.rid); }catch(e){ return false; }
    try{ await FB.ready(); const cur=await FB.get("/hy/move/"+sid); if(cur && cur.d && !cur.done) return false; const P=padOf();
      const data=HYSYNC.pack(), body={at:Date.now(), from:"🏫 "+String((P && P.n) || "학원 패드").slice(0,18), n:String(a.n||"").slice(0,12), v:GAME_VER, d:JSON.stringify({hyeng:GAME_VER, data})};
      const r=await FB.set("/hy/move/"+sid, body); return r!==false; }catch(e){ return false; } },
  /* 로그인 · 승인 기다림 */
  async login(id, pw){ const P=padOf(), o={type:"acctLogin", id, pw, dev:Online.dev(), n:devName()}; if(P) o.pad=P.ps; else { const ds=this.dsOf(id); if(ds) o.ds=ds; }   /* (v751) 아는 기기 = 비밀값까지 */   /* (v749) 🏫 등록한 학원 패드 = 선생님 승인 없이 */
    const r=await this.call(o); if(r && r.ok && r.tok) this.won(r); return r; },
  /* (v749) 🏫 학원 패드 얼굴 목록 — 10분 동안은 이 패드에 둔 것 (서버 v32 acctPadKids · 등록 패드만) */
  async padKids(fresh){ const P=padOf(); if(!P) return {err:"nopad"}; const c=jget(PADL,null);
    if(!fresh && c && Array.isArray(c.list) && Date.now()-(c.at||0)<6e5) return c;
    const r=await this.call({type:"acctPadKids", dev:Online.dev(), ps:P.ps});
    if(r && r.ok && Array.isArray(r.list)){ const o={at:Date.now(), list:r.list, n:r.n||P.n}; jset(PADL, o); return o; }
    if(c && Array.isArray(c.list)) return Object.assign({old:1}, c); return {err:(r && r.err)||"net"}; },
  /* (v749) 😀 얼굴 번호를 서버에 (바뀌었을 때만 · 학원 패드 얼굴 목록) */
  async face(){ if(!this.on() || this.fcBusy) return; const a=this.get(), f=CH.indexOf(myChar()); if(f<0 || a.f===f || Date.now()-(this.fcAt||0)<6e4) return;
    this.fcBusy=1; this.fcAt=Date.now(); try{ const r=await this.call({type:"acctFace", uid:a.uid, dev:a.dk, ds:a.ds, f}); if(r && r.ok){ const b=this.get(); if(b && b.uid===a.uid) jset(AK, Object.assign({}, b, {f})); } }finally{ this.fcBusy=0; } },
  /* (v749) 🚪 다 했어요 (학원 패드) — 서버에 저장 ✅ 확인 → 이 아이 기기 목록에서 패드 빼기 → 패드 비우기 · 저장이 안 되면 나가지 않음 */
  async padOut(auto){ if(!this.on()) return {ok:1}; const a=this.get();
    const ok=await this.saveOut(), part=!!jget(AS,{}).part; if(!ok && this.on() && this.bad!==2 && !part) return {err:"save"};   /* part(저장 공간 꽉 참) = 올릴 수 없음 → 맡기고 나감 */
    let st=false; if(!ok){ st=this.stP ? await this.stP : await this.stash(a); }   /* (v751) 저장 못 하고 나가는 경우(서버가 막음 · 선생님이 기기를 뺌) = 기록을 /hy/move 에 맡겨 두고 · 못 맡기면 패드에 둠(다음 로그인 때 📦) */
    if(this.on()){ try{ await this.call({type:"acctOut", uid:a.uid, dev:a.dk, ds:a.ds}); }catch(e){} }
    this.forget(a.id); const s=this.sum();
    try{ const c=jget(PADL,null), f=CH.indexOf(myChar()), x=c && (c.list||[]).find(y=>y.id===a.id); if(x && f>=0 && x.f!==f){ x.f=f; jset(PADL, c); } }catch(e){}   /* 얼굴 목록에도 바로 내 캐릭터 */
    if(ok || st) HYSYNC.wipe(); ["hyeng_me","hyeng_kid","hyeng_tag","hyeng_acts_v1",AK,AS].forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} }); try{ localStorage.setItem("hyeng_nick",""); }catch(e){}
    try{ sessionStorage.setItem("hyeng_acct_bye", JSON.stringify({n:a.n, c:myChar(), g:s.g|0, st:s.st|0, auto:auto?1:0})); }catch(e){}
    this.stP=null; return {ok:1, kept:ok ? 0 : st ? 1 : 2}; },   /* kept 1 = 선생님 맡김 칸에 · 2 = 패드에 둠 */
  won(r){ const a=Object.assign({uid:r.uid, dk:r.dk, ds:r.ds, tok:r.tok, exp:r.exp}, r.acct||{}); jset(AK, a); try{ localStorage.removeItem("hyeng_acct_kick"); }catch(e){} this.remember(a); try{ if(/^\d{4}$/.test(a.tag||"")) localStorage.setItem("hyeng_tag", a.tag); }catch(e){} try{ sessionStorage.removeItem(SKIPK); }catch(e){} Lock.set(false); if(padOf()){ try{ localStorage.setItem(PADIN, String(Date.now())); localStorage.removeItem(PADGS); }catch(e){} setTimeout(()=>{ try{ Idle.start(); }catch(e){} }, 0); } },   /* (v753 P1-G) 들어온 때 = 「모두 종료」는 이 뒤에 누른 것만 */
  wait(id, pid){ return this.call({type:"acctWait", id, pid}); },
  /* 로그아웃 — 서버에 저장된 걸 확인한 뒤에만 · 이 기기 기록은 지움 (다음 아이가 섞이지 않게) */
  async logout(){ if(!this.on()) return {ok:1}; if(padOf()){ const r=await this.padOut(); if(r && r.ok) setTimeout(()=>location.reload(), 300); return r; } const a0=this.get();
    if(jget(AS,{}).uid!==a0.uid){ const f=await this.first(true); if(!this.on()) return this.gone(); if(f && f.err==="deny") return this.drop(); if(f && (f.applied || f.later || f.err)) return {err:"save"}; }   /* (v744 · C8) 로그인 때 못 맞춘 기록부터 */
    const ok=await this.saveOut(); if(!ok){ if(!this.on()) return this.gone(); if(this.bad===2) return this.drop(); return {err:"save"}; }   /* (v745 · C15) 서버가 이 기기를 막으면 「인터넷」 탓으로 멈추지 않음 */
    const a=this.get(); this.remember(a);
    HYSYNC.wipe();   /* (v744) 기기 칸(효과음·화질 …)은 남김 · 계정 칸만 지움 */
    ["hyeng_me","hyeng_kid","hyeng_tag","hyeng_acts_v1",AK,AS].forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} });   /* (v744) 선생님 조치 처리 표시도 계정 것 */ try{ localStorage.setItem("hyeng_nick",""); }catch(e){}   // (v727) 태그도 — 다음 아이 기록이 이 아이 태그로 가지 않게
    setTimeout(()=>location.reload(), 300); return {ok:1}; },
  kicked(msg){ const a=this.get(); if(padOf() && a && !this.stP){ this.stP=this.stash(a).then(ok=>{ if(ok){ try{ HYSYNC.wipe(); }catch(e){} } return ok; }); }   /* (v751) 🏫 학원 패드 = 그 아이 기록을 /hy/move 에 맡기고 비움 (다음 아이 계정 📦 에 잘못 들어가지 않게) · 못 맡기면 예전처럼 둠 */
    try{ localStorage.setItem("hyeng_acct_kick", "1"); }catch(e){}   /* (v754 2차 D kicked_public_up) 계정이던 기기 — 공개 ☁️ /hy/acct 백업을 쓰지 않음(다시 로그인하면 풀림) */
    jset(AK, null); jset(AS, null); ["hyeng_me","hyeng_tag"].forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} }); try{ localStorage.setItem("hyeng_nick",""); }catch(e){}   /* (v727) 선생님이 기기를 뺐으면 이 기기는 그 아이가 아님 — 기록은 두고 이름·명단 아이·태그만 */ try{ hyToast(msg || ("🔐 이 기기는 로그인이 풀렸어요"+(a?" ("+esc(a.n)+")":"")+" — 다시 로그인해요")); }catch(e){}
    /* (v745 · 1차 점검 C15) 새로 켜지 않아도 바로 게스트로 — 첫 화면이면 로그인 화면 · 하는 중이면 첫 화면에 돌아올 때 */
    try{ this.acon=true; this.bad=0; Pop.close(); Lock.set(true); Chip.draw(); if(this.home()) UI.open(padOf() ? "pad" : this.list().length ? "who" : "home"); else this.kickUI=1; }catch(e){} },
  /* (v745 · C15) 로그아웃하려는데 서버가 이 기기를 뺐음(gone) · 계속 막음(deny) — 올릴 수 없으니 기록은 이 기기에 두고 로그아웃 (다음 아이는 「이 기기 기록 맞아요?」로 가름) */
  gone(){ return {ok:1, kept:1}; },
  drop(){ const a=this.get(); if(a) this.remember(a); this.kicked("🔐 로그아웃했어요 — 서버가 이 기기 저장을 받지 않아서 기록은 이 기기에 남겨 뒀어요 · 선생님께 말해 줘요"); return {ok:1, kept:1}; },
  /* 게임 이름 바꾸기 — 같은 반에 있는 이름은 서버가 막음 */
  async rename(nm){ const a=this.get(); if(!a) return ""; const r=await this.call({type:"acctName", uid:a.uid, dev:a.dk, ds:a.ds, name:nm});
    if(r && r.ok){ jset(AK, Object.assign({}, a, {n:r.n})); return ""; } if(r && r.err==="dup") return "같은 반에 「"+nm+"」 친구가 있어요 — 다른 이름을 골라 줘 (💎 는 그대로예요)";
    if(r && r.err==="bad") return "「선생님 · 관리자」 같은 이름은 쓸 수 없어요"; return "지금은 이름을 못 바꿔요 — 인터넷을 확인해요"; },
  /* 계정을 켰는지 (선생님) — /hy/acon */
  /* (v754 P2) 못 읽으면(와이파이 끊김) 마지막으로 읽은 값(hyeng_acon_last) — 끊긴 채 켜면 게스트 잠금이 풀리던 것 · 인터넷이 돌아오면 다시 읽음(reacon) */
  async enabled(){ const LK="hyeng_acon_last"; let v;
    let m="";
    try{ m=await FB.ready(); v=await FB.get("/hy/acon", m==="fb"); }
    catch(e){ this.aconUnk=1; let l=null; try{ l=localStorage.getItem(LK); }catch(er){} return l==="1"; }
    this.aconUnk=0; const on=!!(v && v.on); if(m==="fb") try{ localStorage.setItem(LK, on ? "1" : "0"); }catch(e){} return on; },
  reacon(){ if(!this.aconUnk || this.on() || !this.usable() || this._rac) return; this._rac=1;
    this.enabled().then(on=>{ this._rac=0; if(this.aconUnk) return; const was=!!this.acon; this.acon=on; Lock.set(on); if(on) Chip.draw();
      if(on && !was && this.home && this.home()){ let skip=false; try{ skip=sessionStorage.getItem(SKIPK)==="1"; }catch(e){} if(padOf()) UI.open("pad"); else if(!skip) UI.open(this.list().length ? "who" : "home"); } }, ()=>{ this._rac=0; }); },
  async boot(){ if(!this.usable()){ Lock.set(false); return; } if(this.on()){ Lock.set(false); Chip.draw(); this.check(); setTimeout(()=>this.face(), 4000); if(padOf()) Idle.start(); return; }
    let skip=false; try{ skip=sessionStorage.getItem(SKIPK)==="1"; }catch(e){}
    const on=await this.enabled(); this.acon=on; Lock.set(on); if(!on) return; Chip.draw(); if(padOf()){ UI.open("pad"); return; } if(skip) return; UI.open(this.list().length ? "who" : "home"); },
  /* (v726) ①-c 게스트 = 계정 켜짐 · 아이 개인 기기(공용 패드·선생님 기기 아님) · 로그인 안 함 → My Town · 수업 게임 · 상점 잠김 (Adventure · Daily 30 은 그대로) */
  locked(){ return !!this.acon && !this.on() && this.usable(); },
  guestNo(){ let n=""; try{ n=localStorage.getItem("hyeng_acct_gn")||""; if(!/^\d{4}$/.test(n)){ n=String(1000+Math.floor(Math.random()*9000)); localStorage.setItem("hyeng_acct_gn", n); } }catch(e){ n="0000"; } return n; }
};
window.Acct=Acct;
/* (v732) 켜 둔 채로 선생님 기기가 되면(관리 비밀번호 · 「🧑‍🏫 선생님이에요」 · #0000) — 새로 켜기 전까지 🔒 게스트 잠금(hyeng_acct_glock)이 남아 My Town 을 누르면 첫 화면으로 튕겼음 → 바로 풂 */
Acct.recheck=function(){ try{ if(this.usable()) return; Lock.set(false); Chip.draw(); if(!this.on()) UI.close(); }catch(e){} };

/* ───────────── 첫 화면 왼쪽 위 (v743 · 시안 2 D) — 내 얼굴 ✓ + 주간 보스 고리 한 캡슐 ─────────────
   평소 = 얼굴만(이름 숨김) · 켤 때 2.5초 이름·상태 펼침 · 누르면 확인 카드 · 게스트 = 점선 🙋 + 🔑
   상태 점은 기기 안 값(Acct.busy·bad·navigator.onLine·마지막 저장 시각)만 봄 — 서버에 따로 묻지 않음 */
const ST={ok:"✅ 로그인 · ☁️ 저장됨", sv:"저장하는 중…", off:"⚠️ 인터넷 끊김 · 기기에 모아 둬요", dn:"⛔ 저장이 막혔어요 · 선생님께"};
const ST2={ok:"✅ 로그인되어 있어요", sv:"☁️ 저장하는 중…", off:"⚠️ 인터넷이 끊겼어요 · 기록은 기기에 모아 뒀다가 보내요", dn:"⛔ 서버가 이 기기 저장을 받지 않아요 · 기록은 기기에 있어요 — 선생님께 말해 줘요"};   /* (v745 · C15) dn = 서버가 막음(인터넷 끊김과 다름) */
const Chip={ shown:false, T:0, wt:0, hbHome:null,
  st(){ if(!Acct.on()) return ""; return Acct.bad===2 ? "dn" : (navigator.onLine===false || Acct.bad) ? "off" : (Acct.busy && Acct.svLong) ? "sv" : "ok"; },
  /* (v748) 캡슐 = 내 얼굴 + 💬 학원 친구들 채팅 (chat.js) — 주간 보스는 「게임 시작」 → 무엇을 할까요? 아래 카드로 옮김 (사용자: 「주간 보스는 이제 게임하기 누르면 으로 바꾸기 · 채팅은 왼쪽 상단 애들 이름 나오는 곳에」) */
  wrap(sc){ let w=$$("topPl"); if(!w){ w=document.createElement("div"); w.id="topPl"; w.className="topPl"; sc.appendChild(w); }
    try{ if(window.HYCHAT) HYCHAT.mount(w); }catch(e){} return w; },
  unwrap(){ const w=$$("topPl"), hb=$$("hbBan"), H=this.hbHome; if(hb && w && hb.parentNode===w){ const P=(H && H.p) || $$("scStart"); P.insertBefore(hb, H && H.n && H.n.parentNode===P ? H.n : P.firstChild); } if(w) w.remove(); },
  draw(){ const sc=$$("scStart"); if(!sc) return; let c=$$("acChip"); if(!Acct.on() && !Acct.usable()){ if(c) c.remove(); this.unwrap(); Pop.close(); return; }
    if(!c){ c=document.createElement("button"); c.id="acChip"; c.type="button"; c.addEventListener("click", ()=>{ tone(660,.06); if(Acct.on()){ this.fold(); Pop.toggle(); } else UI.open(padOf() ? "pad" : Acct.list().length ? "who" : "id"); }); }   /* (v753 P1-G) 학원 패드 🙋 게스트 → 얼굴 화면 */
    const w=this.wrap(sc); if(c.parentNode!==w) w.insertBefore(c, w.firstChild);
    const a=Acct.get(); c.className=a ? "acChip in" : "acChip gs";
    const h=a ? '<span class="acF"><i style="'+face(myChar())+'"></i><u class="acDot"></u></span><span class="acNm"><b>'+esc(a.n)+'</b><small class="acSt"></small></span>'
              : '<span class="acF gs"><i>🙋</i><u class="acDot">🔑</u></span><span class="acGs">🙋 게스트 '+Acct.guestNo()+' · 눌러서 로그인</span>';
    if(c._h!==h){ c._h=h; c.innerHTML=h; c.removeAttribute("data-st"); }
    if(!a){ c.setAttribute("aria-label", "로그인하기 · 지금은 게스트 "+Acct.guestNo()); Pop.close(); }
    /* (v749) 🏫 학원 패드 = 캡슐에 「🚪 다 했어요」 (누르면 한 번 묻고 저장 → 나가기) */
    let dn=$$("acDone"); if(a && padOf()){ if(!dn){ dn=document.createElement("button"); dn.id="acDone"; dn.type="button"; dn.className="acDone"; dn.textContent="🚪 다 했어요"; dn.addEventListener("click", ()=>{ tone(660,.06); this.fold(); Pop.open(1); }); } if(dn.parentNode!==w) w.appendChild(dn); } else if(dn) dn.remove();
    this.paint();
    if(a) this.hello();
    Lock.paint(); },
  /* 켤 때 한 번 2.5초 펼침 — 이 페이지에서 처음 첫 화면이 보일 때 · 로그인 화면·소식 창이 덮고 있으면 닫힐 때까지 기다림(0.6초마다 · 30초까지) */
  hello(n){ if(this.shown || this.wt) return; const sc=$$("scStart"), w=$$("topPl");
    const free=sc && w && Acct.get() && sc.classList.contains("on") && !document.hidden && !(UI.el && UI.el.classList.contains("on")) && !document.querySelector(".sheet.on, .modal.on");
    if(!free){ if((n|0)<50){ this.wt=setTimeout(()=>{ this.wt=0; this.hello((n|0)+1); }, 600); } return; }
    this.shown=true; w.classList.add("open"); clearTimeout(this.T); this.T=setTimeout(()=>this.fold(), 2500); },
  fold(){ clearTimeout(this.T); const w=$$("topPl"); if(w) w.classList.remove("open"); },
  paint(){ const c=$$("acChip"), a=Acct.get(); if(!c || !a) return; const s=this.st(); if(c.dataset.st===s) return;
    c.dataset.st=s; const t=c.querySelector(".acSt"); if(t) t.textContent=ST[s]; c.setAttribute("aria-label", a.n+" · "+ST2[s]+" · 눌러서 내 계정"); if(Pop.on) Pop.fill(); } };
const rel=t=>{ if(!t) return "—"; const d=Date.now()-t; if(d<9e4) return "방금"; if(d<36e5) return Math.round(d/6e4)+"분 전"; return new Date(t).toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}); };
const Pop={ on:false,
  open(bye){ const a=Acct.get(), sc=$$("scStart"); if(!a || !sc) return; this.close(); const P=padOf();
    const bg=document.createElement("div"); bg.id="acPopBg"; bg.className="acPopBg"; bg.addEventListener("click", ()=>this.close());
    const d=document.createElement("div"); d.id="acPop"; d.className="acPop"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","내 계정");
    d.innerHTML='<div class="hd"><span class="acF"><i style="'+face(myChar())+'"></i><u class="acDot"></u></span><div><b>'+esc(a.n)+'</b><small class="st"></small></div></div>'
      +'<div class="rw"><div><span>🪪 아이디</span><b>'+esc(a.id||"")+'</b></div><div><span>☁️ 마지막 저장</span><b class="sv"></b></div><div><span>📱 이 기기</span><b>계속 로그인</b></div></div>'
      +(P ? '<button type="button" class="bye" data-pop="bye">👋 네, 다 했어요</button><div class="bt"><button type="button" data-pop="x">◀ 더 할래요</button></div><div class="ht">'+(bye?'다 했어요? ':'')+'☁️ 저장하고 나가요 · 다음 친구가 해요</div>'
        : '<div class="bt"><button type="button" data-pop="x">✕ 닫기</button><button type="button" class="out" data-pop="out"><span class="fill"></span>🚪 로그아웃<small>2초 꾹</small></button></div>'
      +'<div class="ht">다른 친구가 하려면 로그아웃해요 · 기록은 서버에 그대로 있어요</div>')
      +(kinderNow() ? '' : '<button type="button" class="pw" data-pop="pw">🔑 비밀번호 바꾸기<small>지금: '+(a.pk==="바꿈" ? "내가 바꾼 것" : "처음 비밀번호")+'</small></button>');   /* (v748) 유치부는 선생님만 */
    sc.appendChild(bg); sc.appendChild(d); this.on=true; this.fill(); const w=$$("topPl"); if(w) w.classList.add("pop");   // 캡슐은 어두운 막 위 (얼굴을 다시 누르면 닫힘)
    d.querySelector('[data-pop=x]').addEventListener("click", ()=>{ tone(520,.05); this.close(); });
    const pb=d.querySelector('[data-pop=pw]'); if(pb) pb.addEventListener("click", ()=>{ tone(660,.06); this.close(); UI.open("cp"); });
    const yb=d.querySelector('[data-pop=bye]'); if(yb){ yb.addEventListener("click", ()=>{ tone(784,.08); this.close(); UI.bye(false); }); if(P){ const rw=d.querySelector(".rw"), L=rw && rw.children[rw.children.length-1]; if(L){ L.querySelector("span").textContent="🏫 "+P.n; L.querySelector("b").textContent="다 하면 나가요"; } } return; }
    const ob=d.querySelector('[data-pop=out]'), ht=d.querySelector(".ht"); let hT=null; const stop=()=>{ clearTimeout(hT); ob.classList.remove("hold"); };
    ob.addEventListener("pointerdown", e=>{ e.preventDefault(); ob.classList.add("hold"); hT=setTimeout(async ()=>{ ob.classList.remove("hold"); ht.textContent="서버에 저장하는 중…"; const r=await Acct.logout(); if(r && r.err) ht.textContent="⚠️ 서버에 저장이 안 돼서 로그아웃을 멈췄어요 — 인터넷을 확인해요"; }, 2000); });
    ["pointerup","pointerleave","pointercancel"].forEach(ev=>ob.addEventListener(ev, stop)); },
  fill(){ const d=$$("acPop"); if(!d) return; const s=Chip.st()||"ok", S=jget(AS,{}); d.dataset.st=s;
    d.querySelector(".hd small").textContent=ST2[s]; const v=d.querySelector(".sv"); v.textContent=rel(S.at)+(s==="ok" && S.at ? " ✅" : ""); v.className="sv"+(s==="ok" ? " g" : ""); },
  close(){ ["acPop","acPopBg"].forEach(k=>{ const e=$$(k); if(e) e.remove(); }); const w=$$("topPl"); if(w) w.classList.remove("pop"); this.on=false; },
  toggle(){ this.on ? this.close() : this.open(); } };
document.addEventListener("keydown", e=>{ if(e.key==="Escape" && Pop.on) Pop.close(); });
["online","offline"].forEach(ev=>addEventListener(ev, ()=>{ if(ev==="online" && Acct.on() && (Acct.bad || jget(AS,{}).uid!==(Acct.get()||{}).uid)) Acct.save(); else Chip.paint(); }));   // (v744) 로그인 때 못 맞춘 것도 (save → retry1)   // 다시 연결되면 모아 둔 것 보내기 (바뀐 게 없으면 서버에 안 감)
/* (v726) ①-c 게스트 잠금 — 카드·단추에 🔒 · 누르면 로그인 화면 · My Town(house.html)은 hyeng_acct_glock 을 보고 첫 화면으로 */
const Lock={ NM:{town:"🏡 My Town은", join:"🎮 수업 게임은", shop:"💎 상점은"},
  set(on){ try{ if(on && Acct.locked()) localStorage.setItem("hyeng_acct_glock","1"); else localStorage.removeItem("hyeng_acct_glock"); }catch(e){} this.paint(); },
  paint(){ const L=Acct.locked(), sh=$$("btnShop");
    if(sh){ sh.classList.toggle("acLk", L); let b=sh.querySelector(".acLkB"); if(L && !b){ b=document.createElement("span"); b.className="acLkB"; b.textContent="🔒"; sh.appendChild(b); } else if(!L && b) b.remove(); }
    const j=document.querySelector('#selRule [data-v="join"]'); if(j){ if(!j.dataset.h0a) j.dataset.h0a=j.innerHTML; j.classList.toggle("acLkC", L);
      const h=L ? '<span class="townTag">🔒 로그인</span><b>🎮 수업 게임</b><small>로그인하면 열려요</small>' : j.dataset.h0a; if(j.innerHTML!==h) j.innerHTML=h; }
    try{ TownGate.card(); }catch(e){} },   // 🏡 My Town 카드는 TownGate.card 가 그림 (Acct.locked 보고 「🔒 로그인」)
  say(k){ try{ hyToast(k==="pick" ? "🙋 <b>로그인</b>하면 내 이름으로 해요" : "🔒 "+(this.NM[k]||"이건")+" <b>로그인</b>하면 열려요"); }catch(e){} if(Idle.gst()) return; UI.open(Acct.list().length ? "who" : "home"); },   /* (v753 P1-G) 학원 패드 🙋 게스트 = 알림만 (로그인 화면을 열면 게스트가 끝나므로) */
  wrap(){ try{ const o=RaidJoin.open; if(o && !o._acLk){ RaidJoin.open=function(){ if(Acct.locked()) return Lock.say("join"); return o.apply(this, arguments); }; RaidJoin.open._acLk=1; } }catch(e){}
    try{ const o=ShopUI.open; if(o && !o._acLk){ ShopUI.open=function(){ if(Acct.locked()) return Lock.say("shop"); return o.apply(this, arguments); }; ShopUI.open._acLk=1; } }catch(e){}
    /* (v727) 「나는 누구?」 명단 고르기 — 계정이 켜진 개인 기기의 게스트가 명단에서 아무 아이나 골라 그 아이(주간 보스·선물·시험)가 되지 않게 → 로그인 */
    try{ const o=KidPick.open; if(o && !o._acLk){ KidPick.open=function(){ if(Acct.locked()) return Lock.say("pick"); return o.apply(this, arguments); }; KidPick.open._acLk=1; } }catch(e){} } };
window.AcctLock=Lock;

/* ───────────── 로그인 화면 (시안 v16 · 로고 포털) ───────────── */
const DM='<svg class="acDm" viewBox="0 0 60 80" aria-hidden="true"><path class="o" d="M30 2 Q35 33 57 40 Q35 47 30 78 Q25 47 3 40 Q25 33 30 2 Z"/><path class="b" d="M30 15 L45 40 L30 65 L15 40 Z"/><path class="cr" d="M30 18 L42 40 L30 62 L18 40 Z"/><path class="hi" d="M30 18 L42 40 L30 40 Z"/><path class="sh" d="M30 40 L18 40 L30 62 Z"/></svg>';
/* (v748) 🔑 영어+숫자 자판 · 보석 칸 12개(누른 만큼 + 한 칸 · 적어도 6칸) */
/* (v751) 7칸 그리드: 숫자 10칸 한 줄 · a~g · h~n · o~u · v~z + ⌫(2칸) · 👁(2칸) + 들어가기(5칸) = 6줄 (abc 순서는 그대로) */
const KB_ABC="abcdefghijklmnopqrstuvwxyz".split("");
const KBK=c=>'<button type="button" data-k="'+c+'" aria-label="'+c+'"><b>'+c+'</b></button>';
const TRAY=(t, inner)=>'<div class="acTray"><span class="ttl">✦ '+t+' ✦</span>'+inner+'</div>';
const PKH=go=>'<div class="dg">'+"1234567890".split("").map(KBK).join("")+'</div>'+KB_ABC.map(KBK).join("")
  +'<button type="button" class="g" data-k="del" aria-label="지우기 (꾹 = 다 지우기)"><b>⌫ 지우기</b></button><button type="button" class="g" data-k="peek" aria-label="꾹 누르는 동안 비밀번호 보기"><b>👁 꾹 보기</b></button><button type="button" class="go" data-k="go" disabled><i></i><b>'+go+'</b></button>';
const SLOTS=()=>Array.from({length:12}, ()=>'<span class="acSl">'+DM+'<b></b></span>').join("");
const PW_BAD=["123456","654321","012345","543210","1234567","12345678","123456789","1234567890","abcdef","abcdefg","abcdefgh","qwerty","qwerty12","asdfgh","zxcvbn","123123","121212","112233","abc123","password","iloveyou","000000"];
function pwWhy(pw, id){ pw=String(pw||""); if(!/^[a-z0-9]{6,12}$/.test(pw)) return "6~12글자로 만들어요"; if(/^(.)\1+$/.test(pw) || PW_BAD.indexOf(pw)>=0) return "너무 쉬워요 · 다른 걸로 해요"; if(id && pw===String(id).toLowerCase()) return "아이디와 달라야 해요"; return ""; }
const LOGO='<div class="acLogo"><img class="lb" src="assets/ui/logo.webp" alt="HY ENG 워드 게이트 러너"><div class="acPg"></div><div class="acPs"></div><img class="lf" src="assets/ui/logo-front.webp" alt="" onerror="this.remove()"></div>';
const UI={
  el:null, cur:"", idv:"", code:"", busy:false, left:5, T:[], who:null, pollT:null,
  build(){ if(this.el) return this.el; const d=document.createElement("div"); d.id="acctUI"; d.setAttribute("role","dialog"); d.setAttribute("aria-label","로그인");
    const kb=KB_ABC.map(c=>'<button type="button" data-l="'+c+'" aria-label="'+c+'"><b>'+c+'</b></button>').join("")+'<button type="button" class="w" data-l="del" aria-label="지우기"><b>⌫ 지우기</b></button>';   /* (v751) 7칸 그리드 · 크기는 fitKb */
    /* (v748) 🔑 비밀번호 = 게임 안 영어+숫자 자판 — 사용자: 「아이들 비밀번호는 영어까지 섞을 수 있어야 하는데 유치부도 그냥 자판 형식으로」 · 「키보드는 조금 더 개선」
       숫자 줄 + 아이디 자판과 같은 abc 순서 · 꽉 찬 큰 키 · 누르면 위로 큰 글자 풍선 · 방금 누른 글자 0.7초 보였다가 보석 · 👁 꾹 보기 · ⌫ 꾹 = 다 지우기 · 6~12글자 「들어가기」 */
    const pk=PKH("들어가기 ▶"), slots=SLOTS();
    d.innerHTML='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'
      +'<linearGradient id="acGold" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="#fff4a8"/><stop offset=".45" stop-color="#ffc93a"/><stop offset="1" stop-color="#b87400"/></linearGradient>'
      +'<linearGradient id="acOff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3d74"/><stop offset="1" stop-color="#1e1640"/></linearGradient>'
      +'<linearGradient id="acOn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1e0ff"/><stop offset=".45" stop-color="#a66bff"/><stop offset="1" stop-color="#4f1fb0"/></linearGradient>'
      +'<linearGradient id="acAu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#ffe79a"/><stop offset="1" stop-color="#ffb52e"/></linearGradient>'
      +'<linearGradient id="acBad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd0c8"/><stop offset=".5" stop-color="#ff5a4a"/><stop offset="1" stop-color="#a3161a"/></linearGradient></defs></svg>'
      +'<div class="acBg"></div><div class="acSpk" aria-hidden="true"><i style="left:12%;top:16%"></i><i style="left:84%;top:10%;--d:1.2s"></i><i style="left:76%;top:34%;--d:.6s"></i><i style="left:20%;top:44%;--d:1.8s"></i><i style="left:58%;top:6%;--d:2.4s"></i></div>'
      +'<div class="acIn">'
      /* 첫 화면 */
      +'<div class="acS" data-s="home"><div class="acTop end"><button type="button" class="acSlab sm" data-go="skip">✕ 닫기</button></div><div class="acFloat big">'+LOGO+'</div>'
      +'<div class="acCrew" aria-hidden="true"><div class="gr"></div><i class="c1" style="'+cheer("mage")+'"></i><i class="c5" style="'+cheer("cat")+'"></i><i class="c2" style="'+cheer("archer")+'"></i><i class="c4" style="'+cheer("wolf")+'"></i><i class="c3" style="'+cheer("hero")+'"></i></div>'
      +'<button type="button" class="acGold" data-go="id">🔑 로그인<small>내 기록이 어느 기기에서나 이어져요</small></button><button type="button" class="acSlab" data-go="skip">🙋 로그인 없이 해 보기</button></div>'
      /* 누가 할까요 */
      +'<div class="acS" data-s="who"><div class="acTop end"><button type="button" class="acSlab sm" data-go="skip">✕ 닫기</button></div><div class="acFloat sm"><img class="acSmall" src="assets/ui/logo.webp" alt="HY ENG"></div><div class="acBig acGt">누가 할까요?</div><div class="acPpl" id="acPpl"></div><div class="acHint">얼굴을 누르면 <b>비밀번호만</b> 눌러요</div><div class="grow"></div><div class="acRow"><button type="button" class="acSlab" data-go="id">＋ 다른 친구</button><button type="button" class="acSlab" data-go="skip">🙋 로그인 없이</button></div></div>'
      /* (v749) 🏫 학원 패드 — 반 → 내 얼굴 → 비밀번호만 */
      +'<div class="acS" data-s="pad"><div class="acTop"><span class="acPadN" id="acPadN">🏫 학원 패드</span><span class="sp"></span><button type="button" class="acSlab sm" data-go="padre" aria-label="목록 새로">↻</button></div>'
      +'<div class="acBig acGt">누가 할까요?</div><div class="acCls" id="acCls" role="tablist" aria-label="반"></div><div class="acPpl acPadP" id="acPadP"></div><div class="acHint" id="acPadH">내 얼굴을 누르고 <b>비밀번호</b>만 눌러요</div><button type="button" class="acSlab acPadG" id="acPadG" data-go="pgst" hidden>🙋 게스트로 하기<small>Daily 30 · 달리기만 · 기록은 안 남아요</small></button></div>'
      /* (v749) 👋 다 했어요 — 저장 ✅ 뒤 3초 → 다음 친구 */
      +'<div class="acS wel" data-s="bye"><div class="acFace"><span class="burst"></span><i id="acByeFace"></i></div><div class="acBig acGt" id="acByeT">잘 했어요!</div><div class="acStats" id="acByeS"></div><div class="acHint" id="acByeH">☁️ 저장하는 중…</div><div class="acRow" id="acByeB" style="display:none"><button type="button" class="acSlab" data-go="byere">↻ 다시 해 보기</button><button type="button" class="acSlab" data-go="byeno">◀ 더 할래요</button></div></div>'
      /* 아이디 */
      +'<div class="acS" data-s="id"><div class="acTop"><button type="button" class="acSlab sm" data-go="back">◀ 처음으로</button><span class="acStep"><b class="cur">아이디</b><i></i><b>비밀번호</b></span><span class="sp"></span></div><div class="acFloat sm"><img class="acSmall" src="assets/ui/logo.webp" alt="HY ENG"></div>'
      +'<div class="acPlate"><span class="lab">아이디</span><div class="acTyped" id="acIdT"></div></div><div class="acHint" id="acIdH">영어 소문자 3~12글자 · 잊었으면 <b>선생님께</b></div><div class="grow"></div>'+TRAY("내 아이디", '<div class="acKb" id="acKb">'+kb+'</div>')+'<button type="button" class="acGold" id="acIdNext" disabled>다음 ▶</button></div>'
      /* 비밀번호 */
      +'<div class="acS" data-s="pw"><div class="acTop"><button type="button" class="acSlab sm" id="acPwBack" data-go="idk">◀ 아이디</button><span class="acWho"><i id="acPwFace"></i><b id="acPwName"></b></span><span class="sp"></span></div><div class="acFloat">'+LOGO+'</div>'
      +'<div class="acGems" id="acGems" aria-label="누른 글자 0개">'+slots+'</div><div class="acMsg" id="acMsg" aria-live="polite">비밀번호를 눌러요</div><div class="grow"></div>'+TRAY("비밀 주문", '<div class="acPk" id="acKeys">'+pk+'</div>')+'<div class="acHint">잊어버렸어요 → <b>선생님께</b></div></div>'
      /* (v748) 🔑 내 비밀번호 바꾸기 (초등·중등 · 유치부는 선생님만) */
      +'<div class="acS" data-s="cp"><div class="acTop"><button type="button" class="acSlab sm" data-go="cpx">◀ 닫기</button><span class="acWho"><i id="acCpFace"></i><b id="acCpName"></b></span><span class="sp"></span></div>'
      +'<div class="acBig acGt acCpT">🔑 새 비밀번호</div><div class="acStp" id="acCpStp"><b data-i="0">① 지금 비밀번호</b><b data-i="1">② 새 비밀번호</b><b data-i="2">③ 한 번 더</b></div>'
      +'<div class="acGems" id="acGems2" aria-label="누른 글자 0개">'+slots+'</div><div class="acMsg" id="acCpMsg" aria-live="polite"></div><div class="acRule" id="acCpRule"></div><div class="grow"></div>'+TRAY("새 비밀 주문", '<div class="acPk" id="acKeys2">'+PKH("다음 ▶")+'</div>')+'</div>'
      /* 승인 기다림 */
      +'<div class="acS" data-s="wait"><div class="acTop"><button type="button" class="acSlab sm" data-go="back">◀ 처음으로</button><span class="sp"></span></div><div class="acFloat dim">'+LOGO+'</div><div class="acBig acGt">선생님이<br>확인하고 있어요</div>'
      +'<div class="acHint">처음 쓰는 기기라서 <b>한 번만</b> 확인해요 · 확인되면 저절로 들어가요</div><div class="acSent">🔔 선생님 화면에 떴어요 · 선생님께 말해 줘요<span class="dots"><i></i><i></i><i></i></span></div><div class="grow"></div><button type="button" class="acGold" data-go="guest">🙋 그동안 게스트로 놀기<small>확인되면 알려 줄게요</small></button></div>'
      /* 이 기기 기록 맞아요? */
      +'<div class="acS" data-s="mine"><div class="acTop"><span class="sp"></span></div><div class="acFloat sm"><img class="acSmall" src="assets/ui/logo.webp" alt=""></div><div class="acBig acGt" style="font-size:24px">📦 이 기기에 있던 기록</div><div class="acHint" id="acMineQ"></div><div class="acCmp" id="acCmp"></div><div class="grow"></div><button type="button" class="acGold" data-mine="mine">✅ 네, 제 기록이에요</button><button type="button" class="acSlab" data-mine="other">🙅 동생 · 친구 거예요<small>지우지 않고 선생님께 맡겨요</small></button><button type="button" class="acLater" data-mine="later">◀ 나중에 정할게요</button></div>'
      /* 어서 와 */
      +'<div class="acS wel" data-s="wel"><div class="acConf" aria-hidden="true">'+[8,18,29,40,52,63,74,85,93,35,68,12].map((x,i)=>'<b style="left:'+x+'%;--t:'+(i*.07).toFixed(2)+'s;--c:'+["#ffd54a","#b98cff","#7fe3ff","#ff8fb3","#9be07a"][i%5]+';--r:'+((i*37)%120-60)+'deg"></b>').join("")+'</div><div class="acFace"><span class="burst"></span><i id="acWelFace"></i></div><div class="acBig acGt" id="acWelT">어서 와!</div><div class="acStats" id="acWelS"></div><div class="acHint" id="acWelH">이 기기는 계속 로그인돼요</div><button type="button" class="acGold" data-go="done" style="width:auto;padding:10px 26px 8px">게임 시작 ▶</button></div>'
      /* 내 계정 (첫 화면 칩) */
      +'<div class="acS" data-s="me"><div class="acTop"><button type="button" class="acSlab sm" data-go="done">◀ 닫기</button><span class="sp"></span></div><div class="acFace sm"><i id="acMeFace"></i></div><div class="acBig acGt" id="acMeN"></div><div class="acCard" id="acMeC"></div><div class="grow"></div><button type="button" class="acHold" id="acOut"><span class="fill"></span>🚪 로그아웃 <small>2초 꾹 눌러요</small></button><div class="acHint" id="acOutH">로그아웃하면 이 기기 기록은 지워지고 서버에 그대로 있어요</div></div>'
      +'</div><div class="acFlash"></div>';
    document.body.appendChild(d); this.el=d; this.wire(); return d; },
  q(s){ return this.el.querySelector(s); },
  show(n){ const d=this.build(); const ORD={home:0,pad:.4,who:.5,id:1,wait:1.5,mine:1.6,pw:2,wel:3,bye:3,me:0,cp:2}; const dir=(ORD[n]||0)>=(ORD[this.cur]||0)?1:-1;
    d.querySelectorAll(".acS").forEach(s=>{ const on=s.dataset.s===n; if(on && this.cur!==n){ s.style.setProperty("--dx",(24*dir)+"px"); s.getBoundingClientRect(); } else if(s.classList.contains("on")) s.style.setProperty("--dx",(-24*dir)+"px"); s.classList.toggle("on", on); });
    this.cur=n; d.classList.toggle("kbx", /^(pw|cp|id|pad)$/.test(n)); if(n==="id") this.drawId(); if(n==="pw") this.resetPw(); if(n==="cp") this.cpReset(); if(n==="who") this.drawWho(); if(n==="pad") this.drawPad(); this.fitKb(); },
  /* (v751) ⌨️ 자판 크기 계산 — 화면 폭·높이에서 한 칸 크기(--k)를 구함 · 세로 = 자판 아래쪽 · 남는 높이만큼 로고(모자라면 숨김) · 가로(폭 > 높이×1.12) = 오른쪽 자판 · 왼쪽 정보
     칸 = 30~66px · 사이 = 칸의 24%(휴대폰 17% · 5~16px) · 자판 폭 600px 까지 · 높이는 남는 곳의 62%(휴대폰은 다) · 남는 높이면 가운데(mid) · 줄 수 = 비밀번호 6줄(숫자 · abc 4줄 · 👁+들어가기) / 아이디 4줄 */
  fitKb(){ const n=this.cur; if(!this.el || !/^(pw|cp|id)$/.test(n)) return; const S=this.q('[data-s="'+n+'"]'), K0=S && S.querySelector(n==="id" ? ".acKb" : ".acPk"); if(!K0) return; const K=K0.closest(".acTray")||K0;
    const W=S.clientWidth||innerWidth, H=S.clientHeight||innerHeight; if(!W || !H) return; const land=W>H*1.12, rows=n==="id" ? 4 : 6;
    S.classList.toggle("land", land); const F=S.querySelector(".acFloat"); if(F){ F.style.display=""; F.style.width=""; }
    const cs=getComputedStyle(S), pt=parseFloat(cs.paddingTop)||0, pb=parseFloat(cs.paddingBottom)||0, gap=parseFloat(cs.rowGap)||10, top=S.querySelector(".acTop");
    let others=0, cnt=0; [...S.children].forEach(c=>{ if(c===K || c===F || c.classList.contains("grow") || (land && c===top)) return; if(getComputedStyle(c).display==="none") return; others+=c.offsetHeight; cnt++; });
    /* 돌판(acTray) 여백 = 옆 2×(사이×2)+테두리 · 위아래 사이×4.6+테두리 · 「비밀 주문」 이름표가 위로 조금 나옴 */
    const nar=!land && W<500; S.classList.toggle("nar", nar);   /* 휴대폰 = 화면·돌판 옆 여백을 줄여 돌을 크게 */
    const px=nar ? 2.2 : 4, KW=(k,g)=>7*k+6*g+px*g+14, KH=(k,g)=>rows*k*.96+(rows-1)*g+4.6*g+14+k*.12;
    const tight=nar || H<500, gr=tight ? .17 : .24, fit=(aw, ah)=>{ let g=8, k=46; for(let i=0;i<4;i++){ k=Math.min((aw-(6+px)*g-14)/7, (ah-(rows+3.6)*g-14)/(rows*.96+.12)); k=Math.max(30, Math.min(66, k)); g=Math.round(Math.max(5, Math.min(16, k*gr))); } return {k:Math.floor(k), g}; };
    let r, room;
    if(land){ const th=top ? top.offsetHeight+10 : 0; r=fit(Math.min((W-32)*.56, 600), (H-pt-pb-th-6)*(tight ? 1 : .9)); const kw=KW(r.k, r.g), lw=W-32-kw-Math.min(44, Math.max(16, W*.03)); room={h:H-pt-pb-th-others-cnt*gap-8, w:lw}; }
    else { const fixed=pt+pb+others+cnt*gap+gap; r=fit(Math.min(W-(nar ? 18 : 32), 600), (H-fixed-8)*(nar ? 1 : .62)); const kh=KH(r.k, r.g); room={h:H-fixed-kh-12, w:W-32}; }
    S.style.setProperty("--k", r.k+"px"); S.style.setProperty("--kg", r.g+"px");
    let shown=0; if(F){ const lh=Math.min(room.h*.8, H*(land ? .34 : .24)); if(lh<84) F.style.display="none"; else { const fw=Math.floor(Math.min(room.w*.92, lh*1024/679)); F.style.width=fw+"px"; shown=fw*679/1024; } }
    S.classList.toggle("mid", !land && room.h-shown>40); },   /* 세로 화면에서 높이가 남으면 = 가운데로 모음 · 자판과 글 사이 빈 칸 없게 (로고 있어도) */
  open(n){ if(!Acct.on() && !Acct.usable()) return; this.build(); try{ if(window.HYCHAT && HYCHAT.isOpen()) HYCHAT.close(); }catch(e){}   /* (v751) 💬 창이 같은 높이(9000)라 위에 남아 👋 다 했어요·로그인 화면을 가리던 것 */ document.body.classList.add("acOpen"); this.el.classList.add("on"); this.show(n||"home"); },
  close(){ if(!this.el) return; this.el.classList.remove("on","go"); document.body.classList.remove("acOpen"); this.T.forEach(clearTimeout); this.T=[]; },
  skip(){ if(padOf() && !Acct.on()) return; try{ sessionStorage.setItem(SKIPK,"1"); }catch(e){} this.close(); Chip.draw(); },
  /* (v753 P1-G) 🙋 학원 패드 게스트 — 선생님이 켰을 때만(/hy/acon/gst · 없으면 끔 · 이 화면을 그릴 때마다 읽음 = 끄면 다음 친구부터 단추 없음)
     v726 게스트와 같은 잠금(Acct.locked → My Town · 수업 게임 · 상점 🔒 · 채팅 없음) · Daily 30 · 달리기만 · 기록은 패드에 안 남김(끝나면 비움 · 앞 친구 기록이 남아 있으면 안 함) */
  padGst(){ const b=$$("acPadG"); if(!b) return; Promise.resolve().then(()=>FB.ready()).then(()=>FB.get("/hy/acon/gst")).then(v=>{ b.hidden=!(+v>0 || v===true); }, ()=>{ b.hidden=true; }); },
  async padGuest(){ const b=$$("acPadG"), H=$$("acPadH"); let on=false; try{ await FB.ready(); const v=await FB.get("/hy/acon/gst"); on=+v>0 || v===true; }catch(e){}
    if(!on){ if(b) b.hidden=true; if(H) H.innerHTML='🙋 게스트는 선생님이 꺼 뒀어요 · 내 얼굴을 눌러요'; return; }
    if(!Acct.empty()){ if(H) H.innerHTML='⚠️ 이 패드에 앞 친구 기록이 남아 있어서 지금은 게스트가 안 돼요 · <b>선생님께</b> 말해 줘요'; return; }
    try{ localStorage.setItem(PADGS, String(Date.now())); }catch(e){} clearTimeout(this._twT); this.close(); Lock.set(true); Chip.draw(); try{ Idle.start(); Idle.last=Date.now(); }catch(e){}
    try{ hyToast("🙋 게스트로 해요 · Daily 30 · 달리기만 · 기록은 안 남아요"); }catch(e){} },
  gstEnd(){ try{ localStorage.removeItem(PADGS); }catch(e){} try{ HYSYNC.wipe(); }catch(e){}
    ["hyeng_me","hyeng_kid","hyeng_tag","hyeng_acts_v1"].forEach(k=>{ try{ localStorage.removeItem(k); }catch(e){} }); try{ localStorage.setItem("hyeng_nick",""); }catch(e){}
    setTimeout(()=>location.reload(), 200); },
  /* (v749) 🏫 학원 패드 얼굴 — 반 칩(지금 수업 반 먼저) · 얼굴(고른 캐릭터) + 게임 이름 · 누르면 비밀번호만 */
  async drawPad(fresh){ if(Idle.gst()){ if(this.el && this.el.classList.contains("on")) this.gstEnd(); return; }   /* (v753 P1-G) 🙋 게스트가 「로그인」을 눌러 이 화면에 옴 = 게스트 끝 (패드 비우고 다시) · 닫힌 뒤 늦게 온 다시 그리기(반 명단 기다림)는 그냥 지나감 */
    const P=padOf(), N=$$("acPadN"); if(N) N.textContent="🏫 "+((P && P.n)||"학원 패드"); const G=$$("acPadP"), C=$$("acCls"), H=$$("acPadH"); if(!G) return; this.padGst();
    if(!this.padL || fresh){ G.innerHTML='<div class="acPadE">친구들 얼굴을 불러오는 중…</div>'; C.innerHTML=""; const r=await Acct.padKids(fresh); if(this.cur!=="pad") return;
      if(r && r.err){ G.innerHTML='<div class="acPadE">'+(r.err==="nopad" ? "🏫 이 패드는 아직 등록이 안 됐어요<br><b>선생님께</b> 말해 줘요" : "⚠️ 친구 목록을 못 불러왔어요<br>인터넷을 확인하고 ↻ 를 눌러요")+'</div>'; return; }
      this.padL=r.list||[]; }
    let T={}; try{ T=HyBoss.teams()||{}; }catch(e){} let now=null; try{ now=HyBoss.nowT(); }catch(e){}
    if(!Object.keys(T).length && (this._tw|0)<12){ this._tw=(this._tw|0)+1; clearTimeout(this._twT); this._twT=setTimeout(()=>{ if(this.cur==='pad') this.drawPad(); }, 600); }   /* 반 명단이 아직 안 왔으면 조금 뒤 다시 (반 칩) */
    const L=this.padL, has={}; L.forEach(k=>{ has[k.t||""]=1; }); const ts=Object.keys(T).filter(t=>has[t]); if(has[""] || L.some(k=>k.t && !T[k.t])) ts.push("");
    if(this.padT==null || ts.indexOf(this.padT)<0) this.padT=(now && ts.indexOf(now)>=0) ? now : (ts[0]||"");
    const nm=t=>{ if(!t) return "🙂 반 없음"; const x=T[t]; return x ? ((x.e||"")+" "+x.n).trim() : "🙂 반 없음"; };
    C.innerHTML=ts.length>1 ? ts.map(t=>'<button type="button" role="tab" data-pt="'+esc(t)+'" class="'+(t===this.padT?'on':'')+'" aria-selected="'+(t===this.padT)+'">'+esc(nm(t))+(t===now?'<em>지금</em>':'')+'</button>').join("") : "";
    const K=L.filter(k=>this.padT ? k.t===this.padT : (!k.t || !T[k.t])).sort((x,y)=>String(x.n).localeCompare(String(y.n),"ko"));
    G.innerHTML=K.length ? K.map(k=>'<button type="button" data-pk="'+esc(k.id)+'"><i style="'+face(CH[k.f]||"hero")+'"></i><b>'+esc(k.n)+'</b></button>').join("") : '<div class="acPadE">이 반에는 계정이 있는 친구가 없어요</div>';
    if(H) H.innerHTML='내 얼굴을 누르고 <b>비밀번호</b>만 눌러요'; },
  /* (v749) 👋 다 했어요 화면 — 저장 → 패드 비우기 → 3초 뒤 다음 친구 (저장이 안 되면 나가지 않음) */
  async bye(auto){ const a=Acct.get(); if(!a) return; this.open("bye"); $$("acByeFace").setAttribute("style", face(myChar())); $$("acByeT").textContent=(auto?"⏰ ":"👋 ")+a.n+", 잘 했어요!";
    const s=Acct.sum(); $$("acByeS").innerHTML='<span>💎 '+(s.g|0).toLocaleString()+'</span><span>⭐ Stage '+(s.st|0)+'</span><span>📖 '+(s.dx|0)+'</span>'; $$("acByeB").style.display="none"; $$("acByeH").textContent="☁️ 저장하는 중…";
    const r=await Acct.padOut(auto); if(r && r.ok){ $$("acByeH").textContent=r.kept ? "📦 선생님께 맡겨 뒀어요 · 3초 뒤에 다음 친구" : "☁️ 저장했어요 ✅ · 3초 뒤에 다음 친구"; [784,988,1175].forEach((f,i)=>this.T.push(setTimeout(()=>tone(f,.3,"triangle",.05), i*110))); this.T.push(setTimeout(()=>location.reload(), 3000)); return; }
    $$("acByeH").textContent="⚠️ 저장이 안 돼서 아직 안 나갔어요 — 인터넷을 확인해요"; $$("acByeB").style.display=""; },
  drawWho(){ const L=Acct.list(); $$("acPpl").innerHTML=L.map(x=>'<button type="button" data-who="'+esc(x.id)+'"><i style="'+face(x.c)+'"></i><b>'+esc(x.n)+'</b><small>'+esc(x.id)+'</small></button>').join(""); },
  drawId(){ const v=this.idv; $$("acIdT").style.fontSize=(v.length>8 ? Math.max(24, Math.round(40*8.5/v.length)) : 40)+"px";   /* (v742) 9~12글자는 판 안에 들어가게 줄임 */ $$("acIdT").innerHTML=(v ? v.split("").map((c,i)=>'<span class="acGt'+(i===v.length-1?' nw':'')+'">'+c+'</span>').join("") : '<span class="ph">toto</span>')+'<i class="caret"></i>'; $$("acIdNext").disabled=v.length<3; },
  resetPw(){ this.code=""; this.busy=false; const G=$$("acGems"); G.className="acGems"; this.q('[data-s="pw"] .acLogo').className="acLogo"; const M=$$("acMsg"); M.className="acMsg"; M.innerHTML="비밀번호를 눌러요"; this.peekOn=false; this.lastT=0;
    const B=$$("acPwBack"); if(this.fromPad){ B.dataset.go="pad"; B.textContent="◀ 얼굴"; } else if(this.fromWho){ B.dataset.go="back"; B.textContent="◀ 누가 할까요"; } else { B.dataset.go="idk"; B.textContent="◀ 아이디"; }
    const w=this.who||{n:this.idv}; $$("acPwName").textContent=w.n||this.idv; $$("acPwFace").setAttribute("style", face(w.c||myChar())); this.drawPw(); },
  /* (v748) 보석 칸 = 누른 만큼 + 한 칸(적어도 6 · 많아야 12) · 방금 누른 글자는 0.7초 보임 · 👁 꾹 = 다 보임 */
  drawPw(){ const cp=this.cur==="cp", G=$$(cp?"acGems2":"acGems"), K=$$(cp?"acKeys2":"acKeys"); if(!G) return; const n=this.code.length, vis=Math.max(6, Math.min(12, n+1)), fresh=Date.now()-(this.lastT||0)<700;
    [...G.children].forEach((sl,i)=>{ const dm=sl.querySelector(".acDm"), b=sl.querySelector("b"); sl.classList.toggle("x", i>=vis); dm.classList.toggle("on", i<n);
      const show=i<n && (this.peekOn || (fresh && i===n-1)); sl.classList.toggle("ch", show); b.textContent=show ? this.code[i] : ""; });
    if(!cp){ const L=this.q('[data-s="pw"] .acLogo'); if(L) L.style.setProperty("--p", Math.min(6, n)); }
    G.setAttribute("aria-label","누른 글자 "+n+"개"); const go=K && K.querySelector('[data-k=go]'); if(go){ go.disabled=n<6 || this.busy; go.classList.toggle("rdy", n>=6 && !this.busy); } },
  msg(t, cls){ const M=$$(this.cur==="cp" ? "acCpMsg" : "acMsg"); if(!M) return; M.className="acMsg"+(cls?" "+cls:""); M.innerHTML=t; },
  bad(t){ const G=$$("acGems"), F=this.q('[data-s="pw"] .acLogo'); G.classList.add("bad"); F.classList.add("bad"); this.msg(t, "bad"); tone(220,.22,"square",.04); setTimeout(()=>tone(175,.28,"square",.04),120);
    this.busy=true; this.drawPw(); this.T.push(setTimeout(()=>{ this.code=""; this.busy=false; G.className="acGems"; F.className="acLogo"; this.drawPw(); }, 1100)); },
  async press(k){ if(this.busy) return; const cp=this.cur==="cp";
    if(k==="peek") return;
    if(k==="del"){ this.code=this.code.slice(0,-1); this.lastT=0; this.drawPw(); tone(330,.06); return; }
    if(k==="clr"){ this.code=""; this.lastT=0; this.drawPw(); tone(262,.12); return; }
    if(k==="go"){ if(this.code.length<6){ this.msg("6글자 넘게 눌러요", "bad"); return; } return cp ? this.cpNext() : this.submit(); }
    k=String(k||"").toLowerCase(); if(!/^[a-z0-9]$/.test(k) || this.code.length>=12) return;
    this.code+=k; this.lastT=Date.now(); this.drawPw(); clearTimeout(this.lastTO); this.lastTO=setTimeout(()=>this.drawPw(), 720);
    const G=$$(cp?"acGems2":"acGems"), sl=G && G.children[this.code.length-1]; if(sl){ const dm=sl.querySelector(".acDm"); dm.classList.remove("pop"); void dm.getBoundingClientRect(); dm.classList.add("pop"); }
    tone([523.25,587.33,659.25,698.46,783.99,880,987.77,1046.5,1174.66,1318.5,1396.9,1568][this.code.length-1]||880,.18);
    if(this.code.length===6 && !cp) this.msg("다 눌렀으면 <b>들어가기 ▶</b>"); },
  async submit(){ this.busy=true; this.drawPw(); this.msg("확인하는 중…");
    const r=await Acct.login(this.idv, this.code);
    if(r && r.ok && r.tok && !Acct.get()){ this.bad("이 브라우저는 기록을 <b>저장할 수 없어요</b> · 사생활 보호(비공개) 모드를 끄거나 다른 브라우저로 해요"); return; }   /* (v754 2차 D priv_login_loop) 말없이 첫 화면으로 가던 것 */
    if(r && r.ok && r.tok) return this.good();
    if(r && r.ok && r.wait){ this.pid=r.pid; this.show("wait"); this.poll(); return; }
    const e=r && r.err; this.bad(e==="pw" ? "앗, 다시 해 봐요 · "+(r.left|0)+"번 남았어요" : e==="lock" ? "잠깐 쉬었다가 해요 · "+Math.max(1,Math.ceil(((r.until||0)-Date.now())/60000))+"분 뒤에" : e==="tlock" ? "여러 번 틀려서 잠겼어요 · <b>선생님께</b> 풀어 달라고 해요"
      : e==="nosecret"||e==="fb" ? "지금은 로그인을 할 수 없어요 · <b>선생님께</b> 말해 줘요" : e==="noid" ? "아이디가 없어요 · 다시 확인해요" : e==="closed" ? "지금은 쓰지 않는 계정이에요 · 선생님께" : e==="wait" ? "잠깐 쉬었다가 다시 해요" : "인터넷을 확인하고 다시 해요");
    if(e==="noid") this.T.push(setTimeout(()=>this.show(this.fromPad ? "pad" : "id"), 1300)); },
  /* (v748) 🔑 내 비밀번호 바꾸기 — ① 지금 비밀번호 → ② 새 비밀번호 → ③ 한 번 더 → 서버 acctMyPw (이 기기 + 지금 비밀번호 확인) */
  cpReset(){ this.code=""; this.busy=false; this.cpS=0; this.cpOld=""; this.cpNew=""; this.peekOn=false; this.lastT=0; const a=Acct.get()||{};
    $$("acCpName").textContent=a.n||""; $$("acCpFace").setAttribute("style", face(myChar())); $$("acGems2").className="acGems"; this.cpPaint(); this.drawPw(); },
  cpPaint(){ const i=this.cpS|0; [...$$("acCpStp").children].forEach(b=>{ const k=+b.dataset.i; b.className=k<i?"done":k===i?"cur":""; });
    const a=Acct.get()||{}; this.msg(i===0 ? "지금 쓰는 비밀번호를 눌러요" : i===1 ? "새 비밀번호 · 영어·숫자 <b>6~12글자</b> · 섞으면 더 안전해요" : "새 비밀번호를 <b>한 번 더</b> 눌러요");
    $$("acCpRule").innerHTML=i===1 ? "❌ 같은 글자만 · 123456 · abcdef · 처음 비밀번호 · 내 아이디는 안 돼요<br>잊어버리면 선생님께 말해요" : "";
    const go=$$("acKeys2").querySelector('[data-k=go] b'); go.textContent=i===2 ? "바꾸기 ✓" : "다음 ▶"; },
  async cpNext(){ const i=this.cpS|0, a=Acct.get(); if(!a){ this.close(); return; }
    if(i===0){ this.cpOld=this.code; this.cpS=1; this.code=""; this.cpPaint(); this.drawPw(); tone(784,.08); return; }
    if(i===1){ const w=pwWhy(this.code, a.id); if(w){ this.cpBad(w); return; } if(this.code===this.cpOld){ this.cpBad("지금 비밀번호와 달라야 해요"); return; } this.cpNew=this.code; this.cpS=2; this.code=""; this.cpPaint(); this.drawPw(); tone(784,.08); return; }
    if(this.code!==this.cpNew){ this.cpBad("두 번 누른 게 달라요 · 새 비밀번호부터 다시"); this.cpS=1; this.T.push(setTimeout(()=>this.cpPaint(), 1150)); return; }
    this.busy=true; this.drawPw(); this.msg("바꾸는 중…");
    const r=await Acct.call({type:"acctMyPw", uid:a.uid, dev:a.dk, ds:a.ds, old:this.cpOld, pw:this.cpNew}); this.busy=false;
    if(r && r.ok){ try{ const b=Acct.get(); if(b){ b.pk="바꿈"; jset(AK, b); } }catch(e){} $$("acGems2").className="acGems au"; this.msg("🎉 바꿨어요! 다음부터 새 비밀번호로 들어와요", "ok"); [1046.5,1318.5,1568].forEach((f,k)=>this.T.push(setTimeout(()=>tone(f,.35,"triangle",.06), k*90)));
      this.T.push(setTimeout(()=>this.close(), 1900)); return; }
    const e=r && r.err, W={len:"6~12글자로 만들어요", easy:"너무 쉬워요 · 다른 걸로 해요", birth:"처음 비밀번호와 달라야 해요", id:"아이디와 달라야 해요"};
    if(e==="old"){ this.cpBad("지금 비밀번호가 달라요 · "+(r.left|0)+"번 남았어요"); this.cpS=0; this.T.push(setTimeout(()=>this.cpPaint(), 1150)); return; }
    if(e==="badpw"){ this.cpBad(W[r.why]||"다른 비밀번호로 해요"); this.cpS=1; this.T.push(setTimeout(()=>this.cpPaint(), 1150)); return; }
    this.cpBad(e==="lock" ? "잠깐 쉬었다가 해요 · "+Math.max(1,Math.ceil(((r.until||0)-Date.now())/60000))+"분 뒤에" : e==="tlock" ? "여러 번 틀려서 잠겼어요 · <b>선생님께</b>" : e==="kinder" ? "유치부는 <b>선생님</b>이 바꿔 줘요" : e==="gone" ? "다시 로그인한 뒤에 해요" : e==="type" ? "서버가 아직 준비 안 됐어요 · <b>선생님께</b>" : "인터넷을 확인하고 다시 해요");
    this.cpS=0; this.T.push(setTimeout(()=>this.cpPaint(), 1600)); },
  cpBad(t){ const G=$$("acGems2"); G.classList.add("bad"); this.msg(t, "bad"); tone(220,.22,"square",.04); this.busy=true; this.drawPw();
    this.T.push(setTimeout(()=>{ this.code=""; this.busy=false; G.className="acGems"; this.drawPw(); }, 1100)); },
  good(){ const G=$$("acGems"), F=this.q('[data-s="pw"] .acLogo'); G.classList.add("au"); this.msg("포털이 열려요!", "ok"); [1046.5,1318.5,1568].forEach((f,i)=>this.T.push(setTimeout(()=>tone(f,.4,"triangle",.06), i*90)));
    this.T.push(setTimeout(()=>{ F.classList.add("go"); this.el.classList.add("go"); }, 300));
    this.T.push(setTimeout(()=>this.enter(), 1450)); },
  async enter(){ const a=Acct.get(); this.el.classList.remove("go"); if(!a){ this.show("home"); return; }   /* (v754 P2) bind 는 Acct.first 가 대답 뒤에 */
    const r=await Acct.first(); if(r && r.applied) return;   // 새로 켜짐
    if(r && r.later){ this.later(); return; }
    this.welcome(r); },
  /* (v744 · C1) 켤 때(앱을 닫았다 켬) · 게스트로 놀다 승인됨 — 「이 기기 기록 맞아요?」를 물었으면 「어서 와」로 끝까지 닫음 · 이름도 계정으로 묶음 */
  async resume(auto){ const a=Acct.get(); if(!a) return null; const r=await Acct.first(auto); if(r && r.applied) return r;
    if(r && r.later){ this.later(); return r; }
    if(this.el && this.el.classList.contains("on")) this.welcome(r); else { Chip.draw(); if(r && r.auto){ try{ hyToast("☁️ 내 기록을 서버에 저장했어요"); }catch(e){} } }
    return r; },
  later(){ this.close(); Chip.draw(); Acct.r1Next=Date.now()+6e5; try{ hyToast("📦 다음에 켤 때 다시 물어볼게요"); }catch(e){} },
  welcome(r){ const a=Acct.get(); if(!a) return; if(!this.el || !this.el.classList.contains("on")) this.open("wel");
    $$("acWelFace").setAttribute("style", face(myChar())); $$("acWelT").textContent="어서 와, "+a.n+"!"; const s=Acct.sum();
    $$("acWelS").innerHTML='<span>💎 '+(s.g|0).toLocaleString()+'</span><span>⭐ Stage '+(s.st|0)+'</span><span>📖 '+(s.dx|0)+'</span>';
    $$("acWelH").textContent=r && r.err==="park" ? "⚠️ 선생님께 맡기지 못해서 이 기기 기록은 그대로 뒀어요 — 다음에 다시 물어볼게요" : r && r.err ? "⚠️ 서버에 아직 저장 못 했어요 — 인터넷이 되면 저절로 해요" : (r && r.merged ? "두 기록 중 더 많이 한 쪽으로 이어요 · 다른 쪽은 선생님께 맡겨 뒀어요" : "이 기기는 계속 로그인돼요");
    this.show("wel"); },
  poll(){ clearTimeout(this.pollT); let go=async()=>{ if(!this.pid) return; const r=await Acct.wait(this.idv, this.pid);
      if(r && r.ok && r.tok){ this.pid=null; Acct.won(r); Chip.draw();
        if(this.el && this.el.classList.contains("on")){ try{ hyToast("✅ 선생님이 확인했어요 — 로그인할게요"); }catch(e){} this.open("pw"); this.good(); }
        else { try{ hyToast("✅ 선생님이 확인했어요! 첫 화면으로 가면 내 기록으로 이어져요"); }catch(e){} Acct.pend=1; try{ if($$("scStart").classList.contains("on")){ Acct.pend=0; Acct.check(); } }catch(e){} }
        return; }
      if(r && r.err==="no"){ this.pid=null; try{ hyToast("🙅 이 기기는 로그인 안 돼요 — 선생님께 물어봐요"); }catch(e){} if(this.el.classList.contains("on")) this.show("home"); return; }
      if(r && r.err==="pid"){ this.pid=null; return; } this.pollT=setTimeout(go, gap()); };
    /* (v754 2차 D wait_poll_load) 처음 2분 5초 · 그 뒤 15초 · 화면이 꺼져 있으면 쉬었다가 · 2시간 지나면 멈춤(다시 로그인) */
    const t0=Date.now(), gap=()=>{ const el=Date.now()-t0; return el<120000 ? 5000 : 15000; }, go0=go;
    go=async()=>{ if(!this.pid) return; if(Date.now()-t0>7200000){ this.pid=null; return; } if(document.hidden){ this.pollT=setTimeout(go, 10000); return; } return go0(); };
    this.pollT=setTimeout(go, 4000); },
  mine(a, L, S){ return new Promise(res=>{ this.open("mine"); $$("acMineQ").innerHTML='이게 <b>'+esc(a.n)+'</b> 기록이 맞아요?';
    const box=(t,x)=>'<div><b>'+t+'</b>'+(x ? '💎 '+(x.g|0).toLocaleString()+'<br>⭐ Stage '+(x.st|0)+'<br>📖 '+(x.dx|0) : '아직 비어 있어요<br>(처음 로그인)')+'</div>';
    $$("acCmp").innerHTML=box("📱 이 기기", L)+box("🔐 "+esc(a.n)+" 계정", S); this._mine=res; }); },
  me(){ const a=Acct.get(); if(!a) return; this.open("me"); $$("acMeFace").setAttribute("style", face(myChar())); $$("acMeN").textContent=a.n;
    const S=jget(AS,{}); $$("acMeC").innerHTML='<div><span>🪪 아이디</span><b class="mono">'+esc(a.id)+'</b></div><div><span>📱 이 기기</span><b>계속 로그인 ✅</b></div><div><span>☁️ 마지막 저장</span><b>'+(S.at ? new Date(S.at).toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}) : "—")+'</b></div>'; },
  wire(){ const d=this.el;
    d.addEventListener("click", e=>{ const t=e.target;
      const go=t.closest("[data-go]"); if(go){ tone(660,.06); const g=go.dataset.go;
        if(g==="skip"||g==="guest"){ this.skip(); return; } if(g==="done"){ this.close(); Chip.draw(); return; } if(g==="pgst"){ this.padGuest(); return; }
        if(g==="back"){ this.pid=null; clearTimeout(this.pollT); this.show(padOf() ? "pad" : Acct.list().length ? "who" : "home"); return; }
        if(g==="padre"){ this.padL=null; this.drawPad(true); return; } if(g==="byere"){ this.bye(false); return; } if(g==="byeno"){ this.close(); Chip.draw(); return; }
        if(g==="idk"){ this.show("id"); return; }
        if(g==="cpx"){ this.close(); return; }
        if(g==="id"){ this.who=null; this.idv=""; } this.show(g); return; }
      const pt=t.closest("[data-pt]"); if(pt){ tone(620,.05); this.padT=pt.dataset.pt; this.drawPad(); return; }
      const pk=t.closest("[data-pk]"); if(pk){ tone(660,.06); const x=(this.padL||[]).find(y=>y.id===pk.dataset.pk); this.who=x ? {n:x.n, c:CH[x.f]||"hero"} : null; this.idv=pk.dataset.pk; this.fromPad=true; this.fromWho=false; this.show("pw"); return; }
      const w=t.closest("[data-who]"); if(w){ this.fromPad=false; tone(660,.06); const x=Acct.list().find(y=>y.id===w.dataset.who); this.who=x||null; this.idv=w.dataset.who; this.fromWho=true; this.show("pw"); return; }
      const l=t.closest("#acKb button"); if(l){ const v=l.dataset.l; if(v==="del") this.idv=this.idv.slice(0,-1); else if(this.idv.length<12) this.idv+=v; tone(v==="del"?330:520+this.idv.length*35,.07); this.drawId(); return; }
      if(t.closest("#acIdNext")){ this.fromPad=false; if(this.idv.length>=3){ this.who=Acct.list().find(y=>y.id===this.idv)||null; this.fromWho=false; this.show("pw"); } return; }
      const k=t.closest("#acKeys button, #acKeys2 button"); if(k){ if(k.dataset.k!=="peek" && !(k.dataset.k==="del" && this._clr)) this.press(k.dataset.k); this._clr=false; return; }
      const m=t.closest("[data-mine]"); if(m && this._mine){ const f=this._mine; this._mine=null; f(m.dataset.mine); return; } });
    document.addEventListener("keydown", e=>{ if(!this.el || !this.el.classList.contains("on")) return; const tg=e.target; if(tg && /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName)) return;
      if(this.cur==="id"){ if(/^[a-z]$/i.test(e.key) && this.idv.length<12){ this.idv+=e.key.toLowerCase(); this.drawId(); } else if(e.key==="Backspace"){ this.idv=this.idv.slice(0,-1); this.drawId(); } else if(e.key==="Enter" && this.idv.length>=3){ this.who=Acct.list().find(y=>y.id===this.idv)||null; this.fromWho=false; this.show("pw"); } }
      else if(this.cur==="pw" || this.cur==="cp"){ if(/^[0-9a-z]$/i.test(e.key)) this.press(e.key.toLowerCase()); else if(e.key==="Backspace") this.press("del"); else if(e.key==="Enter") this.press("go"); } });
    /* (v751) 화면이 돌거나 크기가 바뀌면 자판 다시 계산 */ let fkT=0; const refit=()=>{ clearTimeout(fkT); fkT=setTimeout(()=>{ if(this.el && this.el.classList.contains("on")) this.fitKb(); }, 120); };
    addEventListener("resize", refit); addEventListener("orientationchange", refit); try{ if(window.visualViewport) visualViewport.addEventListener("resize", refit); }catch(e){}
    /* (v748) 자판 손맛 — 누르면 위로 큰 글자 풍선 · 👁 꾹 보기 · ⌫ 꾹(0.6초) = 다 지우기 */
    const pop=document.createElement("b"); pop.className="acKpop"; pop.setAttribute("aria-hidden","true"); d.appendChild(pop); let popT=0, delT=0;
    d.addEventListener("pointerdown", e=>{ const b=e.target.closest && e.target.closest("#acKeys button, #acKeys2 button"); if(!b) return; const k=b.dataset.k;
      if(k==="peek"){ e.preventDefault(); this.peekOn=true; this.drawPw(); return; }
      if(k==="del"){ clearTimeout(delT); this._clr=false; delT=setTimeout(()=>{ this._clr=true; this.press("clr"); }, 600); return; }
      if(/^[a-z0-9]$/.test(k||"")){ const r=b.getBoundingClientRect(), R=d.getBoundingClientRect(); pop.textContent=k; pop.style.left=Math.max(36, Math.min(R.width-36, r.left-R.left+r.width/2))+"px"; pop.style.top=(r.top-R.top)+"px"; pop.classList.remove("on"); void pop.offsetWidth; pop.classList.add("on"); clearTimeout(popT); popT=setTimeout(()=>pop.classList.remove("on"), 380); } });
    ["pointerup","pointercancel","pointerleave"].forEach(ev=>d.addEventListener(ev, e=>{ clearTimeout(delT); if(this.peekOn && (ev!=="pointerleave" || e.target===d)){ this.peekOn=false; this.drawPw(); } }, true));
    /* 로그아웃 2초 꾹 */
    const ob=d.querySelector("#acOut"); let hT=null; const stop=()=>{ clearTimeout(hT); ob.classList.remove("hold"); };
    ob.addEventListener("pointerdown", ()=>{ ob.classList.add("hold"); hT=setTimeout(async ()=>{ ob.classList.remove("hold"); $$("acOutH").textContent="서버에 저장하는 중…"; const r=await Acct.logout(); if(r && r.err) $$("acOutH").textContent="⚠️ 서버에 저장이 안 돼서 로그아웃을 멈췄어요 — 인터넷을 확인해요"; }, 2000); });
    ["pointerup","pointerleave","pointercancel"].forEach(ev=>ob.addEventListener(ev, stop)); }
};

/* (v749) 🏫 학원 패드 — 10분 동안 아무도 안 만지면 10초 세고 저절로 「다 했어요」(저장 ✅ 뒤에만 나감) · 시험은 window.HY_PAD_IDLE(밀리초) */
const Idle={ on:false, last:Date.now(), T:0, cd:0, el:null, force:false,
  start(){ if(this.on) return; this.on=true; this.last=Date.now(); const poke=()=>{ this.last=Date.now(); if(this.el && !this.force) this.stop1(); };   /* (v753 P1-G) 선생님 「모두 종료」 창은 만져도 안 멈춤 */
    ["pointerdown","keydown","touchstart","wheel"].forEach(ev=>document.addEventListener(ev, poke, {capture:true, passive:true}));
    try{ if(Acct.on() && !(+localStorage.getItem(PADIN))) localStorage.setItem(PADIN, String(Date.now())); }catch(e){}   /* 예전 판에서 로그인해 둔 패드 = 지금부터 */
    this.T=setInterval(()=>this.tick(), 5000); document.addEventListener("visibilitychange", ()=>{ if(!document.hidden) this.tick(); }); },
  lim(){ let n=PAD_IDLE; try{ if(window.HY_PAD_IDLE) n=+window.HY_PAD_IDLE; }catch(e){} return n; },
  /* (v753 P1-G) 🙋 학원 패드 게스트(UI.padGuest)도 10분 · 「모두 종료」를 봄 — 끝나면 패드를 비우고 다음 친구 화면 */
  gst(){ try{ return !!padOf() && !Acct.on() && +localStorage.getItem(PADGS)>0; }catch(e){ return false; } },
  tick(){ if(!padOf() || !(Acct.on() || this.gst()) || (UI.el && UI.el.classList.contains("on") && UI.cur==="bye")) return; this.outChk(); if(this.el) return; if(Date.now()-this.last<this.lim()) return; this.ask(); },
  /* (v753 P1-G) 🏫 선생님 「🚪 모두 종료」 = /hy/acon/out(누른 시각) — 25초마다 읽고, 이 아이가 이 패드에 들어온 뒤의 값이면 10초 뒤 저장하고 나감
     (저장이 안 되면 UI.bye 가 나가지 않음 · 같은 값으로 두 번 묻지 않음 · 선생님이 다시 누르면 다시) */
  outAt:0, outBusy:0,
  since(){ try{ return +localStorage.getItem(Acct.on() ? PADIN : PADGS)||0; }catch(e){ return 0; } },
  outChk(){ if(this.force || this.outBusy || Date.now()-this.outAt<(+window.HY_PAD_OUT_MS||24000)) return;   /* 5초 tick → 25초마다 (늦어도 25초 + 10초 세기 + 저장 = 40초 안) */ this.outAt=Date.now(); this.outBusy=1;
    Promise.resolve().then(()=>FB.ready()).then(()=>FB.get("/hy/acon/out")).then(v=>{ this.outBusy=0; const t=+v||0, s=this.since(); let seen=0; try{ seen=+localStorage.getItem(PADOS)||0; }catch(e){}
      if(t && s && t>s && t>seen && t<Date.now()+36e5 && (Acct.on() || this.gst())){ try{ localStorage.setItem(PADOS, String(t)); }catch(e){} this.ask(true); } }, ()=>{ this.outBusy=0; }); },
  ask(f){ if(this.el) this.stop1(); this.force=!!f; const d=document.createElement("div"); d.id="acIdle"; if(f) d.className="out";
    d.innerHTML=f ? '<div class="in" role="alertdialog" aria-live="assertive"><b>🚪 선생님이 「모두 종료」를 눌렀어요</b><div class="n">10</div><p>하던 것은 저장하고 나가요<br>다음 친구가 할 수 있게요</p></div>'
      : '<div class="in" role="alertdialog" aria-live="assertive"><b>⏰ 아무도 없나요?</b><div class="n">10</div><p>조금 있으면 저장하고 나가요<br>다음 친구가 할 수 있게요</p><button type="button">✋ 계속할게요</button></div>';
    document.body.appendChild(d); this.el=d; let n=10; const N=d.querySelector(".n"); tone(523,.12);
    this.cd=setInterval(()=>{ n--; N.textContent=String(Math.max(0,n)); if(n<=3 && n>0) tone(660,.08); if(n<=0){ clearInterval(this.cd); d.remove(); this.el=null; this.force=false; if(Acct.on()) UI.bye(true); else if(this.gst()) UI.gstEnd(); } }, 1000); },
  stop1(){ clearInterval(this.cd); if(this.el) this.el.remove(); this.el=null; this.force=false; this.last=Date.now(); } };

/* ───────────── 저장 시계 ───────────── */
function loop(){ setInterval(()=>{ if(Acct.on() && !document.hidden){ Acct.save(); Acct.face(); } }, 60000);
  /* (v744 · 1차 점검 C2) 다시 보이면 pend 가 없어도 서버 rev 를 봄 — 다른 기기에서 한 것을 판을 하기 전에 받아 옴 (rev 는 작은 값 하나 · 15초에 한 번까지) */
  document.addEventListener("visibilitychange", ()=>{ if(!Acct.on()) return; if(document.hidden) Acct.leave(); else { if(Acct.pend && Acct.home()){ Acct.pend=0; Acct.check(); } else Acct.peek(); } });
  addEventListener("pageshow", e=>{ if(e.persisted && Acct.on()) Acct.peek(0); });   // 「뒤로 가기」로 그대로 돌아온 화면
  addEventListener("pagehide", ()=>{ if(Acct.on()) Acct.leave(); });   // (v745 · C9) keepalive PUT 하나 (내려가는 중에도 나감)
  /* 첫 화면에 돌아오면 미뤄 둔 받아 오기 · 아니면 30초에 한 번 rev 확인 */
  try{ const sc=$$("scStart"); new MutationObserver(()=>{ if(sc.classList.contains("on")){ Chip.draw(); if(!Acct.on()){ if(Acct.kickUI){ Acct.kickUI=0; try{ UI.open(Acct.list().length ? "who" : "home"); }catch(e){} } return; } if(Acct.pend){ Acct.pend=0; Acct.check(); } else if(jget(AS,{}).uid!==(Acct.get()||{}).uid) Acct.retry1(); else Acct.peek(30000); } else { Pop.close(); Chip.fold(); } }).observe(sc, {attributes:true, attributeFilter:["class"]}); }catch(e){} }

/* ───────────── 선생님: 👥 아이들 → 🔐 아이 계정 ───────────── */
const ROM={i:["g","kk","n","d","tt","r","m","b","pp","s","ss","","j","jj","ch","k","t","p","h"], v:["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"], f:["","k","k","k","n","n","n","t","l","k","m","l","l","l","p","l","m","p","p","t","t","ng","t","t","k","t","p","t"]};
function roman(s){ let o=""; for(const ch of String(s||"")){ const c=ch.charCodeAt(0)-0xAC00; if(c<0||c>11171){ if(/[a-z]/i.test(ch)) o+=ch.toLowerCase(); continue; } o+=ROM.i[Math.floor(c/588)]+ROM.v[Math.floor((c%588)/28)]+ROM.f[c%28]; } return o.replace(/[^a-z]/g,""); }
const AdmA={
  tk:"", L:null, busy:false, err:"", t:"", open:null, make:false, mk:{}, res:null, sure:"", note:"",
  card(tk){ this.tk=tk||this.tk; if(this.L===null && !this.busy) this.load(); if(!Object.keys(this.kids()).length && !this._rq){ this._rq=1; try{ HyBoss.refresh(true).then(()=>{ this._rq=0; this.paint(); }); }catch(e){ this._rq=0; } } return '<div class="adCard acAdm" id="acAdm">'+this.inner()+'</div>'; },
  load(q){ if(this.busy) return; this.busy=true; const o=q ? JSON.stringify([this.L, this.openUntil, this.onState, this.err]) : "";   /* (v753 P1-F) q = 30초마다 조용히 (실패면 보던 것 그대로 · 바뀐 게 없으면 안 그림) */
    Acct.call({type:"acctList", tk:this.tk}).then(r=>{ this.busy=false; if(r && r.ok){ this.L=r.list||[]; this.openUntil=r.open||0; this.err=""; this.fb=r.fb||null; if(r.fb && r.fb.code===200) this.onState=!!r.fb.on; } else if(q) return; else this.err=(r && r.err)||"net";
      if(q && JSON.stringify([this.L, this.openUntil, this.onState, this.err])===o) return; this.paint(q); }); },
  paint(q){ const c=$$("acAdm"); if(c){ const f=document.activeElement, keep=q && (this.make || this.open || (f && c.contains(f) && /^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName)));   /* 조용히 = 쓰는 중이면 승인 칸만 */
      if(keep){ const w=$$("acApprS"); if(w) w.innerHTML=this.apprHtml(); } else c.innerHTML=this.inner(); }
    document.querySelectorAll(".acApprW").forEach(w=>{ if(!c || !c.contains(w)) w.innerHTML=this.apprHtml(); }); try{ if(this.cb) this.cb(); }catch(e){} },
  teams(){ let T={}; try{ T=HyBoss.teams()||{}; }catch(e){} return T; }, kids(){ try{ return HyBoss.kids()||{}; }catch(e){ return {}; } },
  tn(t){ try{ return HyBoss.tName(t); }catch(e){ return t||"반 없음"; } },
  inner(){ const T=this.teams(), ts=Object.keys(T), L=this.L||[];
    if(this.err) return '<h3>🔐 아이 계정 <small>로그인 · 비밀번호 · 기기</small></h3><p class="adSmall">'+(this.err==="type" ? "시트 서버를 v27 로 올려야 써요 (Code.gs 새 버전 배포)" : this.err==="nokey"||this.err==="badkey" ? "선생님 열쇠를 확인해요 (⚙️ 🔌 연결)" : "불러오지 못했어요 · 인터넷 확인")+' <button class="mini" data-acx="re">다시</button></p>';   /* (v753 P1-A) nokey = 열쇠 문제 (「v27 로」는 서버가 acctList 를 모를 때 type 만) */
    if(this.L===null) return '<h3>🔐 아이 계정</h3><p class="adSmall">불러오는 중…</p>';
    if(!this.t || !T[this.t]) this.t=ts[0]||"";
    const live=L.filter(a=>a.st!=="closed");
    let h=(this.onState===false ? '<div class="acOff"><span>계정 꺼짐 — 아이 화면에 로그인이 안 보여요</span><button class="mini go" data-acx="on">켜기</button></div>' : '')   /* (v753 P1-F) 시안 P1-4d 3차 — 맨 위 한 줄 · 🔔 승인 카드 */
      +'<div class="acApprW" id="acApprS" data-w="set">'+this.apprHtml()+'</div><h3>🔐 아이 계정 <small>'+live.length+'명 · 로그인 · 비밀번호 · 기기</small></h3>';
    if(this.note) h+='<p class="acNote">'+this.note+'</p>';
    const fb=this.fb; if(fb && fb.code!==200) h+='<p class="acNote bad">⚠️ '+AdmA.fbWhy(fb.code)+'</p>';
    h+='<div class="acBar">'+(this.onState===false ? '' : '<button class="mini'+(this.onState?' go':'')+'" data-acx="on">'+(this.onState?'🔐 계정 켜짐 · 끄기':'확인 중…')+'</button>')+'<button class="mini" data-acx="open">'+(this.openUntil>Date.now()?'⏳ 승인 없이 ~'+(new Date(this.openUntil).getMonth()+1)+'/'+new Date(this.openUntil).getDate()+' · 끄기':'🚪 처음 기기 승인 없이 3일')+'</button><button class="mini" data-acx="re">↻</button></div>';
    h+='<div class="acTabs">'+ts.map(t=>'<button class="mini'+(t===this.t?' go':'')+'" data-acx="t" data-t="'+esc(t)+'">'+esc(this.tn(t))+'</button>').join("")+'</div>';
    const mine=live.filter(a=>a.t===this.t);
    h+='<div class="acList">'+(mine.length ? mine.map(a=>this.row(a)).join("") : '<p class="adSmall">이 반은 아직 계정이 없어요 — 아래 「＋ 계정 만들기」</p>')+'</div>';
    h+='<div class="acBar"><button class="mini go" data-acx="mk">'+(this.make?'✕ 닫기':'＋ 계정 만들기 (반 명단에서)')+'</button><button class="mini" data-acx="slip">🖨 부모님께 로그인 쪽지</button></div>';
    if(this.make) h+=this.makeForm(L);
    if(this.res) h+='<div class="acRes">'+this.res+'</div>';
    h+=this.padHtml();
    return h; },
  /* (v753 P1-F) 🔔 새 기기 승인 카드 (시안 P1-4d 3차) — 🏠 오늘 맨 위 · ⚙️ 설정 → 🔐 계정 맨 위 (같은 카드)
     「별사탕 🐬 3반 · 📱 휴대폰 · 5분 전 · 지금 게스트로 하는 중 [✅ 들어오게] [✕]」 · ✅ 뒤 2분 동안 초록 「들어왔어요 · ↩ 되돌리기」 */
  okd:[],
  ago(t){ const m=Math.max(0, Math.round((Date.now()-(+t||0))/60000)); return m<1 ? "방금" : m<60 ? m+"분 전" : Math.floor(m/60)+"시간 전"; },
  dvW(n){ n=String(n||""); return /폰/.test(n) ? "휴대폰" : /패드/.test(n) ? "패드" : /PC|Mac|크롬북/.test(n) ? n : "기기"; },
  apprHtml(){ if(this.err || this.L===null) return ""; const now=Date.now(); this.okd=this.okd.filter(x=>now-x.at<120000);
    const P=[]; (this.L||[]).forEach(a=>{ if(a && a.st!=="closed") (a.pend||[]).forEach(p=>P.push([a,p])); });
    const av=n=>'<i class="acApA" aria-hidden="true">'+esc(String(n||"?").replace(/^👤\s*/,"").slice(0,1))+'</i>', ic=n=>/PC|Mac|크롬북/.test(String(n||"")) ? "💻 " : "📱 ";
    const jo=(w,a,b)=>{ const c=String(w).charCodeAt(String(w).length-1); return (c>=0xAC00 && c<=0xD7A3 && (c-0xAC00)%28) ? a : b; };
    let h=P.length ? '<div class="acAppr"><div class="acApH"><b>🔐 새 기기 승인 '+P.length+'</b><small>들어오려고 기다려요</small></div>'+P.map(([a,p])=>'<div class="acApR">'+av(a.n)+'<span class="acApM"><b>'+esc(a.n)+' <small>'+esc(this.tn(a.t))+'</small></b><small>'+ic(p.n)+esc(this.dvW(p.n))+' · '+this.ago(p.at)+' · 지금 게스트로 하는 중</small></span>'
      +'<button class="mini go acApY" data-acx="ap" data-u="'+esc(a.uid)+'" data-p="'+esc(p.pid)+'">✅ 들어오게</button><button class="mini acApN" data-acx="no" data-u="'+esc(a.uid)+'" data-p="'+esc(p.pid)+'" aria-label="'+esc(a.n)+' 기기 막기" title="막기">✕</button></div>').join("")+'</div>' : '';
    this.okd.forEach(x=>{ h+='<div class="acAppr ok" role="status"><div class="acApH"><b>✔ '+esc(x.n)+' '+esc(x.dk)+jo(x.dk,'이','가')+' 들어왔어요</b></div><div class="acApR">'+av(x.n)+'<span class="acApM"><b>'+esc(x.n)+' <small>'+esc(this.tn(x.t))+'</small></b><small>다음부터는 이 '+esc(x.dk)+' 그냥 들어와요</small></span><button class="mini acApU" data-acx="apu" data-u="'+esc(x.u)+'" data-p="'+esc(x.p)+'">↩ 되돌리기</button></div></div>'; });
    return h; },
  /* (v749) 🏫 학원 패드 목록 (등록은 그 패드의 관리 화면에서) · 지우기 = 그 패드 얼굴 로그인 꺼짐 */
  padHtml(){ const P=this.pads; if(!P) return '<div class="acBar"><button class="mini" data-acx="pads">🏫 학원 패드 보기</button></div>';
    return '<div class="acPads"><b>🏫 학원 패드 '+P.length+'대</b> <small class="adSmall">등록 = 그 패드에서 관리 화면 → 🧸 이 패드 → 「학원 패드로 등록」</small>'+'<div class="kv"><span>💬 학원 패드에서 채팅</span><small class="adSmall">'+(this.pc===null ? "못 읽었어요" : this.pc ? "켜짐 · 초등·중등 아이" : "꺼짐 · 아이 개인 기기에서만")+'</small><button class="mini'+(this.pc?' warn':'')+'" data-acx="padChat">'+(this.pc ? "끄기" : "켜기")+'</button></div>'+(P.length ? P.map(x=>'<div class="kv"><span>'+esc(x.n)+'</span><small class="adSmall">'+(x.u ? "마지막 "+new Date(x.u).toLocaleDateString("ko-KR",{month:"numeric",day:"numeric"}) : "")+'</small><button class="mini warn" data-acx="padDel" data-dk="'+esc(x.dk)+'">'+(this.sure==="pad"+x.dk?"한 번 더 → 지우기":"지우기")+'</button></div>').join("") : '<p class="adSmall">아직 없어요</p>')+'</div>'; },
  fbWhy(c){ c=String(c); return c==="nosec" ? "시트 서버에 Firebase 열쇠(FB_SECRET)가 없어서 계정을 켤 수 없어요 — Apps Script ⚙ 프로젝트 설정 → 스크립트 속성에 FB_SECRET 을 넣어 주세요 (값은 아무에게도 보내지 마세요)"
      : c==="401" ? "시트 서버의 Firebase 열쇠(FB_SECRET)가 안 맞아요 — Firebase 콘솔의 데이터베이스 비밀번호를 다시 복사해 스크립트 속성 FB_SECRET 에 넣어 주세요"
      : "시트 서버가 Firebase 에 쓰지 못했어요 ("+c+") — 잠시 뒤 다시"; },
  /* (v789) 로그인은 했는데 선생님 승인을 못 받고 하루가 지난 아이 — 예전엔 기다리던 줄이 말없이 사라져 「아직 로그인 안 함」으로만 보였음 (서버 v36 = ask · 그 전 서버는 last = 마지막으로 비밀번호를 맞힌 때) */
  ask(a){ const t=+a.ask||+a.last||Date.parse(a.last||"")||0; return !a.tag && !(a.devs||[]).length && !(a.pend||[]).length && t>0 ? new Date(t).toLocaleDateString("ko-KR",{month:"numeric",day:"numeric"}).replace(/\.\s*$/,"").replace(/\.\s*/,"/") : ""; },
  row(a){ const st=a.tl?'<span class="st lock">🔒 선생님 풀기</span>':a.lock?'<span class="st lock">🔒 '+Math.ceil((a.lock-Date.now())/60000)+'분</span>':(a.pend||[]).length?'<span class="st wait">⏳ 승인</span>':(a.devs||[]).length?'<span class="st ok">✅ '+a.devs.length+'대</span>':a.tag?'<span class="st none">로그아웃함</span>':this.ask(a)?'<span class="st wait">⚠️ '+esc(this.ask(a))+' 승인 못 받음</span>':'<span class="st none">아직 로그인 안 함</span>';
    const op=this.open===a.uid; let h='<div class="acR'+(op?' op':'')+'"><button class="acRh" data-acx="op" data-u="'+a.uid+'"><b>'+esc(a.n)+'</b><small class="mono">'+esc(a.id)+(a.tag?' · #'+esc(a.tag):'')+'</small>'+st+'</button>';
    if(op){ const tsel=Object.keys(this.teams()).map(t=>'<option value="'+esc(t)+'"'+(t===a.t?' selected':'')+'>'+esc(this.tn(t))+'</option>').join("");
      h+='<div class="acD"><div class="kv"><span>🪪 아이디</span><input id="acE_id" value="'+esc(a.id)+'" maxlength="12" autocapitalize="off" autocomplete="off" spellcheck="false"><button class="mini" data-acx="eid" data-u="'+a.uid+'">바꾸기</button></div>'
        +'<div class="kv"><span>✏️ 게임 이름</span><input id="acE_n" value="'+esc(a.n)+'" maxlength="8"><button class="mini" data-acx="en" data-u="'+a.uid+'">바꾸기</button></div>'
        +'<div class="kv"><span>🏫 반</span><select id="acE_t">'+tsel+'</select><button class="mini" data-acx="et" data-u="'+a.uid+'">옮기기</button></div>'
        +'<div class="kv"><span>🔑 비밀번호 · '+(a.pk==="바꿈"?"바꿈":"처음(생일)")+'</span><input id="acE_pw" maxlength="12" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="영어·숫자 6~12"><button class="mini" data-acx="pw" data-u="'+a.uid+'">새로</button><button class="mini" data-acx="pwb" data-u="'+a.uid+'">생일로 되돌리기</button></div>'
        +((a.tl||a.lock)?'<div class="kv"><span>🔒 잠김</span><button class="mini go" data-acx="ul" data-u="'+a.uid+'">잠금 풀기</button></div>':'')
        +'<div class="kv col"><span>📱 기기 '+(a.devs||[]).length+'대</span>'+((a.devs||[]).map(x=>'<div class="dv">'+esc(x.n)+' <small>'+new Date(x.u||x.at).toLocaleDateString("ko-KR",{month:"numeric",day:"numeric"})+'</small><button class="mini" data-acx="dd" data-u="'+a.uid+'" data-d="'+esc(x.dk)+'">내보내기</button></div>').join("")||'<small>없음</small>')+'</div>'
        +this.parkHtml(a)
        +'<div class="kv"><span>🎓 졸업 · 그만둠</span><button class="mini'+(this.sure===a.uid?' warn':'')+'" data-acx="cl" data-u="'+a.uid+'">'+(this.sure===a.uid?'한 번 더 누르면 닫아요':'계정 닫기')+'</button></div></div>'; }
    return h+'</div>'; },
  /* (v744 · 1차 점검 C3) 📦 맡긴 기록 — 다른 기기와 부딪혀서 · 「동생·친구 거예요」로 · 되살리기 전 — 보고 되살리기 / 지우기 (둘 다 두 번 눌러야) */
  pk:{}, pkSure:"",
  pkLoad(uid){ const P=this.pk[uid]={busy:1}; this.paint();
    Acct.call({type:"acctPark", tk:this.tk, uid}).then(r=>{ if(r && r.ok){ P.list=r.list||[]; P.main=r.main||{}; P.err=""; } else P.err=(r && r.err)||"net"; P.busy=0; this.paint(); }); },
  parkHtml(a){ const P=this.pk[a.uid], WHY={conflict:"다른 기기와 부딪혀서", other:"「동생·친구 거예요」", merge:"두 기록 중 덜 한 쪽", "merge-srv":"서버에 있던 것(기기 쪽을 골라서)", pre:"되살리기 전 계정", shrink:"기록이 갑자기 줄어서", day:"🗓 날마다 저절로", pad:"학원 패드에서"};
    const sm=x=>'💎 '+((x&&x.g)|0).toLocaleString()+' · ⭐ Stage '+((x&&x.st)|0)+' · 📖 '+((x&&x.dx)|0);
    let h='<div class="kv col acPk"><span>📦 맡긴 기록 <small>아이 기기에서 「선생님께 맡겨 뒀어요」로 빠진 것 · 되살리면 지금 계정 기록은 「되살리기 전」으로 남아요</small></span>';
    if(!P || P.busy) return h+'<small>불러오는 중…</small></div>';
    if(P.err) return h+'<small>'+(P.err==="type" ? "⚠️ 시트 서버를 v29 로 올려야 볼 수 있어요" : "⚠️ 못 불러왔어요 ("+esc(P.err)+")")+'</small> <button class="mini" data-acx="pk" data-u="'+a.uid+'">다시</button></div>';
    h+='<small>지금 계정: '+sm(P.main && P.main.sm)+'</small>';
    const DY=(P.list||[]).filter(x=>x.why==="day"), OT=(P.list||[]).filter(x=>x.why!=="day"), one=x=>{ const id=a.uid+"|"+x.k, u=this.pkSure===id+"|u", d=this.pkSure===id+"|d";
      return '<div class="dv"><span>'+new Date(x.at).toLocaleString("ko-KR",{month:"numeric",day:"numeric",hour:"2-digit",minute:"2-digit"})+' · '+esc(WHY[x.why]||x.why||"맡김")+(x.own && x.own.n ? ' · 원래 주인 '+esc(x.own.n) : '')+'<br><small>'+sm(x.sm)+(x.used?' · ✅ 되살림':'')+'</small></span>'
        +'<button class="mini'+(u?' warn':' go')+'" data-acx="pku" data-u="'+a.uid+'" data-k="'+esc(x.k)+'">'+(u?'한 번 더 누르면 되살려요':'↩ 되살리기')+'</button>'
        +'<button class="mini'+(d?' warn':'')+'" data-acx="pkd" data-u="'+a.uid+'" data-k="'+esc(x.k)+'">'+(d?'한 번 더 누르면 지워요 (되돌릴 수 없어요)':'🗑 지우기')+'</button></div>'; };
    return h+(OT.length ? OT.map(one).join("") : '<small>맡긴 기록이 없어요 ✅</small>')+(DY.length ? '<details class="acDay"><summary>🗓 날마다 저절로 남긴 기록 '+DY.length+'개 <small>(지난 7일 · 잘못됐을 때만 되살려요)</small></summary>'+DY.map(one).join("")+'</details>' : '')+'</div>'; },
  makeForm(L){ const K=this.kids(), have={}; L.forEach(a=>{ if(a.rid && a.st!=="closed") have[a.rid]=1; });
    const ks=Object.keys(K).filter(k=>(K[k].t||"")===this.t && !have[k] && !K[k].nw);
    if(!ks.length) return '<p class="adSmall">이 반 명단의 아이는 모두 계정이 있어요 (명단에 없는 아이는 👥 명단에 먼저 넣어요)</p>';
    return '<div class="acMk"><p class="adSmall">아이디 = 영어 소문자 3~12글자(겹치면 철자를 다르게) · 생일 = 6자리(예: 2015년 3월 9일 → 150309) — 생일이 처음 비밀번호예요 · 화면엔 「생일」이라고 안 나와요</p>'
      +ks.map(k=>{ const n=String(HyBoss.plainN ? HyBoss.plainN(K[k].n) : K[k].n), sug=this.mk[k] ? this.mk[k].id : roman(n.length>=3 ? n.slice(1) : n).slice(0,12);
        return '<div class="kv"><span>'+esc(n)+'</span><input data-mki="'+esc(k)+'" value="'+esc(sug)+'" maxlength="12" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="아이디"><input data-mkb="'+esc(k)+'" value="'+esc(this.mk[k]?this.mk[k].bd:"")+'" inputmode="numeric" maxlength="6" placeholder="생일 6자리" type="password"></div>'; }).join("")
      +'<button class="mini go" data-acx="mkgo">계정 만들기</button></div>'; },
  async act(a, b){ const u=b.dataset.u, P={uid:u, tk:this.tk}; let r=null;
    if(a==="pads"){ r=await Acct.call({type:"acctPadList", tk:this.tk}); this.pads=r && r.ok ? (r.list||[]) : null; const c=await Acct.call({type:"chatCfg", tk:this.tk, get:1}).catch(()=>null); if(c && c.ok && c.cfg && (c.cfg.pc===0 || c.cfg.pc===1)) this.pc=c.cfg.pc===1; else { try{ await FB.ready(); const v=await FB.get("/hy/acon/pc"); this.pc=(v===1 || v===true); }catch(e){ this.pc=null; } }   /* (v754 P4-C) /kchat/cfg/pc 먼저 · 없으면 예전 /hy/acon/pc */ if(!this.pads){ this.note="⚠️ 학원 패드 목록을 못 불러왔어요 (서버 v32?)"; } this.paint(); return; }
    /* (v751) 🏫 학원 패드 채팅 켜기/끄기 — /hy/acon/pc (1 = 켬 · 기본 끔) · 패드는 켤 때·5분마다 읽음 */
    /* (v754 P4-C) 기기에서 /hy/acon 쓰기는 규칙이 막음(401) → 시트 서버 chatCfg{pc} 가 /kchat/cfg 에 씀 */
    if(a==="padChat"){ const nv=this.pc ? 0 : 1; r=await Acct.call({type:"chatCfg", tk:this.tk, pc:nv}).catch(()=>null);
      if(r && r.ok){ this.pc=!!nv; this.note=nv ? "💬 학원 패드에서도 채팅이 열려요 (패드는 5분 안에 · 다음 친구부터 바로)" : "💬 학원 패드 채팅을 껐어요"; } else this.note=r && r.err==="type" ? "⚠️ 시트 서버를 새 판(v34)으로 바꾼 뒤에 돼요" : "⚠️ 바꾸지 못했어요 · 인터넷 확인"; this.paint(); return; }
    if(a==="padDel"){ const dk=b.dataset.dk; if(this.sure!=="pad"+dk){ this.sure="pad"+dk; this.paint(); return; } this.sure=""; r=await Acct.call({type:"acctPadDel", tk:this.tk, dk}); if(r && r.ok) this.pads=(this.pads||[]).filter(x=>x.dk!==dk); this.paint(); return; }
    const done=(rr, ok)=>{ if(rr && rr.ok){ this.note=ok; this.load(); } else if(rr && rr.err==="badid" && /^[a-z]{9,12}$/.test(String(((document.getElementById("acE_id")||{}).value)||"").trim().toLowerCase())){ this.note="⚠️ 시트 서버가 아직 8글자까지 — 서버 새 버전을 올려야 9~12글자가 돼요"; this.paint(); } else { this.note="⚠️ "+({badid:"아이디는 영어 소문자 3~12글자예요",dupid:"이미 있는 아이디예요",dupname:"같은 반에 같은 이름이 있어요",badname:"이 이름은 쓸 수 없어요",badpw:"영어·숫자 6~12글자 · 쉬운 것(같은 글자·123456)·아이디·생일은 안 돼요",fb:"시트 서버가 Firebase 에 쓰지 못했어요 (FB_SECRET 확인)"}[rr&&rr.err]||"안 됐어요 ("+((rr&&rr.err)||"인터넷")+")"); this.paint(); } };
    if(a==="re"){ this.L=null; this.err=""; this.note=""; this.paint(); this.load(); return; }
    if(a==="t"){ this.t=b.dataset.t; this.open=null; this.res=null; this.paint(); return; }
    if(a==="op"){ this.open=this.open===u?null:u; this.sure=""; this.pkSure=""; this.paint(); if(this.open) this.pkLoad(u); return; }
    if(a==="pk"){ this.pkLoad(u); return; }
    if(a==="pku"||a==="pkd"){ const k=b.dataset.k, id=u+"|"+k+"|"+(a==="pku"?"u":"d");
      if(this.pkSure!==id){ this.pkSure=id; document.querySelectorAll('#acAdm [data-acx=pku],#acAdm [data-acx=pkd]').forEach(x=>{ if(x!==b && x.classList.contains("warn")){ x.classList.remove("warn"); x.textContent=x.dataset.acx==="pku"?"↩ 되살리기":"🗑 지우기"; if(x.dataset.acx==="pku") x.classList.add("go"); } });
        b.classList.remove("go"); b.classList.add("warn"); b.textContent=a==="pku"?"한 번 더 누르면 되살려요":"한 번 더 누르면 지워요 (되돌릴 수 없어요)"; return; }   /* 그 자리에서 글만 바꿈 (다시 그리면 깜빡이고 손가락 밑 단추가 바뀜) */
      this.pkSure="";
      r=await Acct.call(Object.assign(P, {type:a==="pku"?"acctParkUse":"acctParkDel", k})); if(r && r.ok){ this.note=a==="pku" ? "↩ 되살렸어요 — 아이 기기는 다음에 켤 때(또는 첫 화면에 올 때) 받아 와요" : "🗑 맡긴 기록을 지웠어요"; this.pkLoad(u); }
      else { this.note="⚠️ "+(r && r.err==="type" ? "시트 서버를 v29 로 올려야 해요" : "안 됐어요 ("+((r&&r.err)||"인터넷")+")"); this.paint(); } return; }
    if(a==="mk"){ this.make=!this.make; this.res=null; this.paint(); return; }
    if(a==="ap"||a==="no"){ b.disabled=true; const pid=b.dataset.p; r=await Acct.call(Object.assign(P, {type:"acctApprove", pid, yes:a==="ap"?1:0}));
      if(r && r.ok){ const A=(this.L||[]).find(x=>x.uid===u), p=A && (A.pend||[]).find(x=>x.pid===pid); if(A) A.pend=(A.pend||[]).filter(x=>x.pid!==pid);   /* (v753 P1-F) 바로 줄이고(띠 칩 · 🏠 숫자) 초록 카드 */
        if(a==="ap" && A) this.okd.push({u, p:pid, n:A.n, t:A.t, dk:this.dvW(p && p.n), at:Date.now()}); }
      return done(r, a==="ap" ? "" : "🙅 그 기기는 막았어요"); }
    if(a==="apu"){ b.disabled=true; const pid=b.dataset.p; r=await Acct.call(Object.assign(P, {type:"acctApprove", pid, yes:0})); this.okd=this.okd.filter(x=>x.p!==pid);   /* ↩ 되돌리기 = 그 기기 막기 (아이가 다시 로그인하면 또 물어봄) */
      if(r && r.ok) return done(r, "↩ 되돌렸어요 — 그 기기는 안 들어가요 (아이가 다시 로그인하면 또 물어봐요)");
      this.note=r && r.err==="pid" ? "벌써 들어갔어요 — 아래 그 아이 줄 → 📱 기기에서 「내보내기」로 빼 주세요" : "⚠️ 안 됐어요 ("+esc((r&&r.err)||"인터넷")+")"; this.paint(); return; }
    if(a==="on"){ const on=this.onState===false; r=await Acct.call({type:"acctOn", tk:this.tk, on:on?1:0}); if(r && r.ok) this.onState=on; else if(r && r.err==="fb"){ this.fb={code:r.why}; this.note="⚠️ 계정을 "+(on?"켜지":"끄지")+" 못했어요"; this.paint(); return; } return done(r, on?"🔐 계정을 켰어요 — 아이들 첫 화면에 로그인이 보여요":"계정을 껐어요 — 아이 화면은 예전처럼"); }
    if(a==="open"){ r=await Acct.call({type:"acctOpen", tk:this.tk, days:this.openUntil>Date.now()?0:3}); return done(r, this.openUntil>Date.now()?"승인 없이 기간을 끝냈어요":"3일 동안 처음 기기도 승인 없이 들어가요 (옮겨 가는 주에)"); }
    if(a==="eid"){ r=await Acct.call(Object.assign(P, {type:"acctEdit", id:($$("acE_id")||{}).value})); return done(r, "아이디를 바꿨어요 — 부모님께 새 쪽지를"); }
    if(a==="en"){ r=await Acct.call(Object.assign(P, {type:"acctEdit", n:($$("acE_n")||{}).value})); return done(r, "게임 이름을 바꿨어요"); }
    if(a==="et"){ const t=($$("acE_t")||{}).value, me=(this.L||[]).find(x=>x.uid===u), nn=x=>String(x||"").replace(/\s+/g,"").toLowerCase();   /* (v789) 옮길 반에 같은 이름이 있으면 막음 (이름 바꾸기 · 새로 만들기와 같게) */
      if(me && t!==me.t && (this.L||[]).some(x=>x.uid!==u && x.st!=="closed" && x.t===t && nn(x.n)===nn(me.n))){ this.note="⚠️ 그 반에 같은 이름 「"+esc(me.n)+"」 아이가 있어요 — 게임 이름을 먼저 바꿔 주세요"; this.paint(); return; }
      r=await Acct.call(Object.assign(P, {type:"acctEdit", t:($$("acE_t")||{}).value})); return done(r, "반을 옮겼어요"); }
    if(a==="pw"){ r=await Acct.call(Object.assign(P, {type:"acctPw", pw:String(($$("acE_pw")||{}).value||"").toLowerCase().replace(/[^a-z0-9]/g,"")})); return done(r, "새 비밀번호로 바꿨어요"); }
    if(a==="pwb"){ r=await Acct.call(Object.assign(P, {type:"acctPw", birth:1})); return done(r, "처음 비밀번호(생일)로 되돌렸어요"); }
    if(a==="ul"){ r=await Acct.call(Object.assign(P, {type:"acctUnlock"})); return done(r, "잠금을 풀었어요"); }
    if(a==="dd"){ r=await Acct.call(Object.assign(P, {type:"acctDev", dk:b.dataset.d})); return done(r, "그 기기를 내보냈어요 — 늦어도 7일 안에 로그인이 풀려요"); }
    if(a==="cl"){ if(this.sure!==u){ this.sure=u; this.paint(); return; } this.sure=""; r=await Acct.call(Object.assign(P, {type:"acctClose"})); this.open=null; return done(r, "계정을 닫았어요 (기록은 서버에 남아요)"); }
    if(a==="mkgo"){ const list=[]; document.querySelectorAll("#acAdm [data-mki]").forEach(i=>{ const k=i.dataset.mki, bd=(document.querySelector('#acAdm [data-mkb="'+k+'"]')||{}).value||"", K=this.kids()[k]; this.mk[k]={id:i.value, bd};
        if(K && i.value.trim() && bd.trim()) list.push({rid:k, n:HyBoss.plainN ? HyBoss.plainN(K.n) : K.n, t:K.t||"", id:i.value.trim().toLowerCase(), bd:bd.replace(/\D/g,"")}); });
      if(!list.length){ this.note="⚠️ 아이디와 생일을 적은 아이가 없어요"; this.paint(); return; }
      r=await Acct.call({type:"acctMake", tk:this.tk, list}); if(!r || !r.ok){ this.note="⚠️ 만들지 못했어요 ("+((r&&r.err)||"인터넷")+")"; this.paint(); return; }
      const E={badid:"아이디 모양(영어 소문자 3~12)",dupid:"이미 있는 아이디(졸업한 계정 것도)",dupname:"같은 반에 같은 이름",duprid:"이미 계정 있음",badbd:"생일 6자리 확인",badname:"쓸 수 없는 이름"};
      this.res='<b>만든 계정 '+(r.made|0)+'개</b>'+(r.res||[]).map(x=>'<div>'+(x.ok?'✅':'⚠️')+' '+esc(x.n)+' <span class="mono">'+esc(x.id)+'</span> '+(x.ok?((x.sameBirth||[]).length?'<em>같은 반에 생일이 같은 친구('+esc(x.sameBirth.join(", "))+') → 한 명은 🔑 새 6자리로</em>':''):esc(x.err==="badid" && /^[a-z]{9,12}$/.test(x.id) ? "시트 서버가 아직 8글자까지 — 서버 새 버전을 올려야 9~12글자가 돼요" : (E[x.err]||x.err)))+'</div>').join("");
      (r.res||[]).forEach(x=>{ if(x.ok) Object.keys(this.mk).forEach(k=>{ if(this.mk[k].id===x.id) delete this.mk[k]; }); }); this.load(); return; }
    if(a==="slip"){ this.print(); return; } },
  print(){ const L=(this.L||[]).filter(a=>a.st!=="closed" && a.t===this.t); if(!L.length){ this.note="이 반은 계정이 없어요"; this.paint(); return; }
    const w=window.open("", "_blank"); if(!w){ this.note="⚠️ 새 창이 막혔어요 — 팝업을 허용해 주세요"; this.paint(); return; }
    w.document.write('<!doctype html><meta charset="utf-8"><title>HY ENG 로그인 쪽지 · '+esc(this.tn(this.t))+'</title><style>body{font-family:"Pretendard","Apple SD Gothic Neo","Malgun Gothic",sans-serif;margin:12mm}.g{display:grid;grid-template-columns:1fr 1fr;gap:6mm}.s{border:2px dashed #b8902e;border-radius:4mm;padding:5mm;break-inside:avoid}.s img{width:45mm}.s b.id{display:block;font-size:22pt;letter-spacing:1px;margin:2mm 0;font-family:monospace}.s p{margin:1mm 0;font-size:10.5pt;color:#333}</style><div class="g">'
      +L.map(a=>'<div class="s"><img src="'+location.href.replace(/[^/]*$/,"")+'assets/ui/logo.webp"><p><b>'+esc(a.n)+'</b> · '+esc(this.tn(a.t))+'</p><p>아이디</p><b class="id">'+esc(a.id)+'</b><p>비밀번호: 처음엔 <b>아이 생일 6자리</b> (예: 2015년 3월 9일 → 150309)</p><p>처음 쓰는 기기는 선생님이 한 번 확인해요 · 집 기기는 처음 한 번만 넣어 주세요</p></div>').join("")
      +'</div><script>setTimeout(()=>print(),400)<\/script>'); w.document.close(); }
};
document.addEventListener("click", e=>{ const b=e.target.closest && e.target.closest("#acAdm [data-acx], .acApprW [data-acx]"); if(!b || b.disabled) return; e.preventDefault(); try{ SFX.click(); }catch(er){} AdmA.act(b.dataset.acx, b); });
try{ window.HYPAD={Idle, UI, Acct, padOf}; }catch(e){}
window.AcctAdm={ card:tk=>{ if(AdmA.onState===undefined){ AdmA.onState=null; Acct.enabled().then(v=>{ AdmA.onState=v; AdmA.paint(); }); } return AdmA.card(tk); }, roman };

/* (v753 P1-C) 🟢 관리 머리 줄 띠 「🔐 승인 n」 — 새 기기 승인을 기다리는 수 · 아직 안 불러왔으면 한 번 불러옴(tk) 그동안은 null */
/* (v753 P1-F) 🔔 승인 카드 html(🏠 오늘 · ⚙️ 🔐 계정) · 🔓 처음 기기 승인 없이 ~날짜(띠 회색 칩) · 관리 화면이 열려 있는 동안 30초마다 다시 불러옴(숨김이면 쉼 · HY_APPR_MS = 시험용) */
try{ const A=window.AcctAdm; A.appr=()=>{ try{ return AdmA.apprHtml(); }catch(e){ return ""; } };
  /* (v789) 조치 「대상」을 아이 번호로 — 계정의 명단 번호(rid) · 같은 이름이 하나일 때 · 번호를 모르면 "" */
  A.tagOf=(k, names)=>{ try{ const L=(AdmA.L||[]).filter(a=>a && a.st!=="closed"), q=x=>String(x||"").replace(/\s+/g,"").toLowerCase(), h=k && L.find(a=>a.rid===k); if(h) return /^\d{4}$/.test(h.tag||"") ? h.tag : "";
      const N=(names||[]).map(q).filter(Boolean), M=L.filter(a=>N.indexOf(q(a.n))>=0); return M.length===1 && /^\d{4}$/.test(M[0].tag||"") ? M[0].tag : ""; }catch(e){ return ""; } };
  A.stuck=()=>{ try{ return AdmA.onState===false ? [] : (AdmA.L||[]).filter(a=>a && a.st!=="closed" && !a.tag && !(a.devs||[]).length && !(a.pend||[]).length && !a.lock && !a.tl).map(a=>({n:a.n, t:a.t, ask:AdmA.ask(a)})); }catch(e){ return []; } };
  A.openTil=()=>(+AdmA.openUntil||0)>Date.now() ? +AdmA.openUntil : 0;
  A.poll=(on, tk, cb)=>{ clearInterval(AdmA._pt); AdmA._pt=0; AdmA.cb=on ? (cb||null) : null; if(!on) return; if(tk) AdmA.tk=tk;
    AdmA._pt=setInterval(()=>{ try{ const s=document.getElementById("shAdmin"); if(document.hidden || !s || !s.classList.contains("on") || !AdmA.tk || (AdmA.L===null && !AdmA.err)) return; AdmA.load(true); }catch(e){} }, +window.HY_APPR_MS||30000); }; }catch(e){}
try{ window.AcctAdm.pendN=tk=>{ try{ if(AdmA.L===null){ if(tk && !AdmA.busy && !AdmA._pn){ AdmA._pn=1; AdmA.tk=AdmA.tk||tk; AdmA.load(); } return null; } let n=0; AdmA.L.forEach(a=>{ if(a && a.st!=="closed") n+=(a.pend||[]).length; }); return n; }catch(e){ return null; } }; }catch(e){}
/* (v753 P1-G) 👥 명단·계정 카드(관리 👥 아이들 맨 위 · js/admin.js mcCard) — 계정 있는 명단 번호 · 승인 기다리는 아이 · 🏫 학원 패드(대수 · 로그인한 패드) · 🙋 게스트 단추(/hy/acon/gst)
   mc(tk) = 지금 아는 것(아직 안 불러왔으면 불러오기 시작 · 다 오면 AdmA.paint → 관리 화면 cb) · 학원 패드 목록 · /hy/acon 은 1분에 한 번까지
   mcSet("gst"|"out", v) = 시트 서버 acctAcon 이 /hy/acon 에 씀 (P1 고침 · 기기 쓰기는 규칙에 없음 · 서버 v34) · mkOpen(t) = ⚙️ 🔐 계정 「＋ 계정 만들기」를 그 반으로 펼침 */
try{ const A=window.AcctAdm;
  A.mc=(tk, fresh)=>{ try{ if(tk) AdmA.tk=AdmA.tk||tk; if(fresh && AdmA.err && !AdmA.busy){ AdmA.err=""; AdmA.L=null; AdmA._mcPE=""; }   /* ↻ 다시 = 못 불러온 것부터 새로 */
      if(AdmA.L===null && !AdmA.busy && AdmA.tk && !AdmA.err) AdmA.load();
      if(!AdmA._mcB && AdmA.tk && (fresh || Date.now()-(AdmA._mcAt||0)>60000)){ AdmA._mcB=1; AdmA._mcAt=Date.now();
        Promise.all([Acct.call({type:"acctPadList", tk:AdmA.tk}).then(r=>{ if(r && r.ok) AdmA.pads=r.list||[]; else if(!AdmA.pads) AdmA._mcPE=(r && r.err)||"net"; }),
          Promise.resolve().then(()=>FB.ready()).then(()=>FB.get("/hy/acon")).then(v=>{ v=v||{}; AdmA.pc=(v.pc===1 || v.pc===true); AdmA.gst=(+v.gst>0 || v.gst===true); AdmA.out=+v.out||0; }, ()=>{ if(AdmA.gst===undefined) AdmA.gst=null; })])
          .then(()=>{ AdmA._mcB=0; AdmA.paint(); }, ()=>{ AdmA._mcB=0; }); }
      const L=AdmA.L, live=(L||[]).filter(a=>a && a.st!=="closed"), rid={}, pend=[], devs={};
      live.forEach(a=>{ if(a.rid) rid[a.rid]=1; (a.pend||[]).forEach(p=>pend.push({n:a.n, t:a.t, at:p.at})); (a.devs||[]).forEach(d=>{ if(d && d.dk) devs[d.dk]=a.n; }); });
      const pads=Array.isArray(AdmA.pads) ? AdmA.pads.map(p=>({dk:p.dk, n:p.n, u:p.u, who:devs[p.dk]||""})) : null;
      return {ok:L!==null && !AdmA.err, err:AdmA.err||"", n:live.length, rid, pend, pads, padErr:pads ? "" : (AdmA._mcPE||""), gst:AdmA.gst===undefined ? null : AdmA.gst, out:AdmA.out||0, on:AdmA.onState}; }catch(e){ return {ok:false, err:"js", rid:{}, pend:[], pads:null, gst:null}; } };
  /* (v753 P1 고침) 기기가 /hy/acon 에 바로 쓰지 않음(규칙에 칸 없음 · 누구나 쓰면 아무 기기가 모든 학원 패드를 나가게 할 수 있음) → 시트 서버(선생님 열쇠 · acctAcon · 서버 v34)가 씀
     돌려줌: true · "old"(서버가 아직 v33 = 「type」) · false(인터넷 · 열쇠) · out 값은 서버 시각 */
  A.mcSet=(k, v)=>Acct.call({type:"acctAcon", tk:AdmA.tk, k, v}).then(r=>{ if(!r || !r.ok) return r && r.err==="type" ? "old" : false; if(k==="gst") AdmA.gst=!!v; if(k==="out") AdmA.out=+r.val||v; return true; }, ()=>false);
  A.mkOpen=t=>{ try{ AdmA.make=true; AdmA.res=null; AdmA.open=null; if(t) AdmA.t=t; }catch(e){} }; }catch(e){}

/* ───────────── 켜기 ───────────── */
function start(){ try{ const why=sessionStorage.getItem("hyeng_acct_why"); if(why){ sessionStorage.removeItem("hyeng_acct_why"); const a=Acct.get();
      const t={load:"☁️ "+(a?esc(a.n):"")+" 기록을 받아 왔어요", merge:"두 기록 중 더 많이 한 쪽으로 이어요 · 다른 쪽은 선생님께 맡겨 뒀어요", other:"이 기기에 있던 기록은 선생님께 맡겨 뒀어요", pull:"다른 기기에서 한 기록을 받아 왔어요", pad:"🧸 학원 패드에 있던 내 기록을 가져왔어요", cloud:"☁️ 예전에 저장해 둔 내 기록을 가져왔어요", part:"⚠️ 이 기기 저장 공간이 꽉 차서 계정 기록을 다 못 받았어요 — 여기서 한 것은 서버에 저장이 안 돼요 · 선생님께 말해 줘요", conflict:"다른 기기에서 한 기록을 받아 왔어요 · 여기서 한 것은 선생님께 맡겨 뒀어요", safe:"🛟 기록이 사라질 뻔해서 서버에 있던 것으로 되살렸어요"}[why];
      if(t) setTimeout(()=>{ try{ hyToast(t); }catch(e){} }, 1200); } }catch(e){}
  Lock.wrap(); if(location.hash==="#acctlock"){ try{ history.replaceState(null, "", location.pathname+location.search); }catch(e){} setTimeout(()=>{ if(Acct.locked()) Lock.say("town"); }, 1400); }
  /* (v749) My Town 에서 10분 안 만져서 돌아옴 → 바로 「다 했어요」 */
  let pb=false; try{ const q=new URLSearchParams(location.search); pb=q.get("padbye")==="1"; if(pb){ q.delete("padbye"); history.replaceState(null, "", location.pathname+(q.toString()?"?"+q:"")+location.hash); } }catch(e){}
  loop(); setTimeout(()=>{ Acct.boot().then(()=>{ if(pb && padOf() && Acct.on()) UI.bye(true); }).catch(e=>console.error(e)); }, 600); }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded", start); else start();
/* (v754 P2) 끊긴 채 켰다가 인터넷이 돌아오면 /hy/acon 을 다시 읽음 */
try{ addEventListener("online", ()=>setTimeout(()=>Acct.reacon(), 1200)); document.addEventListener("visibilitychange", ()=>{ if(!document.hidden) setTimeout(()=>Acct.reacon(), 800); }); }catch(e){}
})();
