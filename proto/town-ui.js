/* (v757) 🪟 마을 창 한 모양으로 — 사용자: 「상점부터 경매하는 곳까지 A-Z까지 업데이트 해 보자」
   가게 창(shop-ui.js)은 크림색 종이 + 줄무늬 차양인데 은행·우체국·펫 가게·도서관·박물관·기차역·강화·지도는 굵은 검은 테 + 작은 창이라 다른 게임처럼 보였음
   → 모두 같은 종이 · 차양(시설마다 색) · 부드러운 테 · 머리줄은 위에 붙어 있어 ✕ 가 늘 보임 · 패드에서는 가운데 크게 · 가구 가게 = 사진 카드
   · 내용·단추·동작은 그대로 (CSS 만) · 끄기 ?ui=0 */
(()=>{ if(/[?&]ui=0/.test(location.search)) return;
  document.body.classList.add("tui"); const s=document.createElement("style"); s.id="tuiCss"; s.textContent=`
body.tui{--tl:#e2c49a;--tk:#4a3228;--ts:rgba(110,72,36,.16)}
body.tui .hlP,body.tui #ihMap{background:rgba(58,36,30,.40)}
body.tui .hlP .lb{--aw:#e8806a;background:rgba(255,249,238,.996);color:var(--tk);border:2.5px solid var(--tl);border-bottom:0;padding:0 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -10px 30px rgba(60,30,20,.18);overscroll-behavior:contain}
body.tui #teBank .lb{--aw:#e2a735} body.tui #teUpg .lb,body.tui #teBld .lb,body.tui #teAmt .lb{--aw:#c98a4a} body.tui #tfPo .lb{--aw:#dd5a4c} body.tui #tfMu .lb{--aw:#5d9a94} body.tui #tfLb .lb,body.tui #hlBk .lb{--aw:#5b93d8} body.tui #tfSt .lb{--aw:#58a05e} body.tui #tfPt .lb{--aw:#e59a3c} body.tui #tfPh .lb,body.tui #tfAl .lb{--aw:#8d74cc} body.tui #tfGo .lb{--aw:#e57aa0} body.tui #tfMe .lb{--aw:#e59a3c}
body.tui .hlP h3{position:sticky;top:0;z-index:3;margin:0 -16px 10px;padding:34px 16px 9px;font-size:22px;color:var(--tk);border-radius:23px 23px 0 0;
  background:linear-gradient(rgba(90,50,20,.16),rgba(90,50,20,0)) 0 20px/100% 7px no-repeat,radial-gradient(circle at 14px 0,var(--aw) 13.5px,transparent 14px) 0 16px/56px 14px repeat-x,radial-gradient(circle at 14px 0,#fffdf6 13.5px,transparent 14px) 28px 16px/56px 14px repeat-x,repeating-linear-gradient(90deg,var(--aw) 0 28px,#fffdf6 28px 56px) 0 0/100% 17px no-repeat,#fff9ee}
body.tui .hlP h3 small{color:#94765a;font-size:12.5px;line-height:1.3}
body.tui .hlP .x,body.tui #ihMap .mh button{flex:none;width:40px;height:40px;border:2.5px solid var(--tl);background:#fff;box-shadow:0 3px 0 var(--ts);color:var(--tk)}
body.tui .hlP .hlList button,body.tui .hlP .hlW button,body.tui .hlP .hlTiles div,body.tui .hlP .teBal div,body.tui .hlP .teRow,body.tui .hlP .teBtns button,body.tui .hlP .tfCard,body.tui .hlP .tfGrid button,body.tui .hlP .tfTwo button,body.tui .hlP .tfRow button,body.tui .hlP .tfFree textarea,body.tui .hlP .teRow button,body.tui .hlP .tfAns span{border:2.5px solid var(--tl);background:#fffefa;box-shadow:0 3px 0 var(--ts);color:var(--tk)}
body.tui .hlP button:active{transform:translateY(2px)}
body.tui .hlP .tfRow button.sel,body.tui .hlP .tfGrid button.can{background:#fff0c2;border-color:#e6b549}
body.tui .hlP .tfRow button.r,body.tui .hlP .tfAns span{background:#d3f2c2;border-color:#86c46c} body.tui .hlP .tfRow button.w{background:#ffd9d4;border-color:#e58a7e}
body.tui .hlP .tfGrid button.no{background:#f4ecdd;opacity:.6;box-shadow:none}
body.tui .hlP .teTabs button,body.tui .hlP .tfTabs button{height:42px;border:2.5px solid var(--tl);background:#fffefa;color:var(--tk);border-radius:999px}
body.tui .hlP .teTabs button.on,body.tui .hlP .tfTabs button.on{background:var(--aw);border-color:var(--aw);color:#fff;box-shadow:0 3px 0 var(--ts)}
body.tui .hlP .teBtns button.go,body.tui .hlP .teRow button.go,body.tui .hlP .hlBig:not([disabled]){background:linear-gradient(180deg,#74cd72,#50ad55);border-color:#4a9e50;color:#fff;text-shadow:0 1px 0 rgba(30,80,30,.35);box-shadow:0 4px 0 #3f8a45}
body.tui .hlP .teBtns button.go small{color:#f0ffe8}
body.tui .hlP .hlBig{border:2.5px solid var(--tl);box-shadow:0 3px 0 var(--ts);border-radius:18px}
body.tui .hlP .teRate{border:2.5px solid #ecc96a;background:linear-gradient(180deg,#fff6d8,#ffeebc)} body.tui .hlP .teLim{border:2px dashed #dcc09a;background:#fffdf6}
body.tui .hlP .teBar,body.tui .hlP .tfBar{border:2px solid var(--tl);background:#f5ead6;height:18px;border-radius:999px} body.tui .hlP .teBar i{background:linear-gradient(180deg,#8fdc7e,#5fbb5c);border-radius:999px} body.tui .hlP .tfBar i{border-radius:999px}
body.tui .hlP .hlBooks button{border:2.5px solid rgba(70,40,30,.35);box-shadow:inset 7px 0 0 rgba(0,0,0,.14),0 4px 0 var(--ts)}
body.tui .hlP .tfGrid button i{font-size:34px} body.tui .hlP .tfGrid button i.fPic{width:66px;height:66px}
body.tui #hqP{background:rgba(58,36,30,.46)} body.tui #hqP .b{border:2.5px solid var(--tl);background:#fff9ee;color:var(--tk);box-shadow:0 12px 34px rgba(60,30,20,.28)} body.tui #hqP .o button,body.tui #hqP .sb,body.tui #hqP .hqX{border:2.5px solid var(--tl);background:#fffefa;color:var(--tk);box-shadow:0 3px 0 var(--ts)} body.tui #hqP .o button.r{background:#d3f2c2;border-color:#86c46c} body.tui #hqP .o button.w{background:#ffd9d4;border-color:#e58a7e}
body.tui #ihMap .mb{border:2.5px solid var(--tl);background:#fff9ee;color:var(--tk);box-shadow:0 12px 34px rgba(60,30,20,.28)}
@media (min-width:700px) and (min-height:620px){ body.tui .hlP{align-items:center;padding:20px} body.tui .hlP .lb{width:min(640px,92vw);max-height:84vh;border-bottom:2.5px solid var(--tl);border-radius:26px;padding-bottom:20px;box-shadow:0 18px 50px rgba(60,30,20,.32)} body.tui .hlP h3{font-size:25px} }
/* (v764) 긴 창(집 넓히기 · 내 집 꾸미기) 위쪽이 까맣게 비던 것 — 크롬이 「안 비치는 창 뒤」라고 잘못 알고 마을 화면을 안 그림 → 아주 조금 비치는 색으로 (열 때마다 4번씩 재서 확인) */
body.tui #upP .lb,body.tui #lotP .lb,body.tui #hsP .lb{background:rgba(255,248,234,.996)}
/* (v764) 📐 패드에서 창 글씨 크게 — 재 보니 32개 창 거의 다 글의 절반 넘게 13px 아래(휴대폰 크기 그대로)였음 → 세로 패드 1.25배 · 가로 패드 1.14배 (오락실 게임과 같은 화면 기준) */
@media (min-width:700px) and (min-height:900px){ body.tui{--wz:1.25} } @media (min-width:1000px) and (min-height:700px) and (max-height:899px){ body.tui{--wz:1.14} }
@media (min-width:700px) and (min-height:900px),(min-width:1000px) and (min-height:700px){
  body.tui .hlP .lb{zoom:var(--wz,1);width:min(640px,calc(92vw / var(--wz,1)));max-height:calc(86vh / var(--wz,1))}
  body.tui #upP .lb,body.tui #lotP .lb,body.tui #hsP .lb{zoom:var(--wz,1);width:min(560px,calc(100vw / var(--wz,1)));max-height:calc(92vh / var(--wz,1))}
  body.tui #vlP,body.tui #gbP,body.tui #suP{zoom:var(--wz,1);width:min(720px,calc(98vw / var(--wz,1)));max-height:calc(80vh / var(--wz,1))}
  body.tui #nbP,body.tui #pkP{zoom:var(--wz,1);width:min(600px,calc(98vw / var(--wz,1)));max-height:calc(84vh / var(--wz,1))}
  body.tui .sheet,body.tui #drawer{zoom:var(--wz,1);max-height:calc(78vh / var(--wz,1))}
  body.tui #avP.sheet{max-height:calc(50vh / var(--wz,1))}
  body.tui #hqP .b{zoom:calc(var(--wz,1) * 1.2);width:min(380px,calc(90vw / var(--wz,1) / 1.2));max-height:calc(94vh / var(--wz,1) / 1.2);overflow:auto} body.tui #hqP .hqX{width:60px;height:60px;font-size:25px}
  body.tui #quiz .box,body.tui #info .box{zoom:calc(var(--wz,1) * 1.2)}
  body.tui #ask .box{zoom:var(--wz,1)} body.tui #ihMap .mt{font-size:16px} body.tui #ihMap .mh{font-size:1.15em} }
/* 🛋 가구 가게 = 사진 카드 */
i.fPic{background-image:url(../assets/town/furn.webp)!important;background-repeat:no-repeat!important;display:inline-block;font-style:normal;width:64px;height:64px}
body.tui #furnBody .fGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px}
body.tui #furnBody .fGrid .sRow{flex-direction:column;align-items:stretch;text-align:center;gap:2px;margin:0;padding:8px 8px 10px;border-radius:20px;background:#fffefa;box-shadow:0 3px 0 var(--ts)}
body.tui #furnBody .fGrid .sRow>i{width:100%;height:104px;font-size:52px;border-radius:15px;background-color:#f9efdc}
body.tui #furnBody .fGrid .sRow>i.fPic{width:104px;margin:0 auto;background-color:transparent}
body.tui #furnBody .fGrid .sRow>span{display:flex;flex-direction:column;align-items:center;justify-content:flex-start} body.tui #furnBody .fGrid .sRow b{font-size:15px;line-height:1.2} body.tui #furnBody .fGrid .sRow>span>small{justify-content:center;gap:2px 4px;font-size:11.5px;line-height:1.35;text-align:center;display:block;margin:2px 0 6px}
body.tui #furnBody .fGrid .sRow .btn{width:100%;margin-top:auto}
body.tui .card i.fPic{width:54px;height:54px;margin:-4px 0 -2px}
`; document.head.appendChild(s); })();
