/* 시안 전용 — 💦 물총 아레나 새 화면 UI (워터파크 장난감: 물이 차오르는 물길 · 구명 튜브 시계 · 물통 게이지 · 방아쇠 단추)
   window.MKHUD(state) — 예전 화면(#mgUI)은 숨기고 그 위에 새로 그림 */
(function(){
const css=`
#mk{position:fixed;inset:0;z-index:60;pointer-events:none;font-family:"Jua","Noto Sans CJK KR","Noto Sans KR",sans-serif;font-weight:900;color:#14284b;
  --u:1;--nv:#14284b;--nv2:#0d1b36;--aq:#2cc6f2;--dp:#1574e0;--rd:#ff4b5c;--yl:#ffd23f;--cr:#fff8ea;--lm:#7be36a;--or:#ff7a2f}
#mk *{box-sizing:border-box}
#mk .k-tl{position:absolute;left:calc(12px*var(--u));top:calc(10px*var(--u));display:flex;flex-direction:column;gap:calc(6px*var(--u))}
#mk .k-pz{width:calc(44px*var(--u));height:calc(44px*var(--u));border-radius:50%;background:linear-gradient(180deg,#fff 0,#e8f6ff 100%);border:calc(3px*var(--u)) solid var(--nv);box-shadow:0 calc(3px*var(--u)) 0 var(--nv);display:grid;place-items:center}
#mk .k-pz i{display:flex;gap:calc(5px*var(--u))} #mk .k-pz i b{width:calc(6px*var(--u));height:calc(16px*var(--u));border-radius:3px;background:var(--nv)}
#mk .k-feed{display:flex;flex-direction:column;gap:calc(4px*var(--u))}
#mk .k-fd{display:flex;align-items:center;gap:calc(3px*var(--u));background:rgba(20,40,75,.55);color:#fff;border-radius:999px;padding:calc(1px*var(--u)) calc(8px*var(--u)) calc(1px*var(--u)) calc(4px*var(--u));font-size:calc(11px*var(--u));font-weight:800}
#mk .k-fd img{height:calc(20px*var(--u))} #mk .k-fd .k-me{color:var(--yl)} #mk .k-fd .k-dr{display:inline-block;width:calc(14px*var(--u));height:calc(14px*var(--u))}
/* 위 가운데 — 구명 튜브 시계 + 물길(무기 8단계) */
#mk .k-top{position:absolute;left:50%;top:calc(8px*var(--u));transform:translateX(-50%);display:flex;align-items:center}
#mk .k-buoy{position:relative;z-index:2;width:calc(62px*var(--u));height:calc(62px*var(--u));border-radius:50%;background:conic-gradient(var(--rd) 0 12.5%,#fff 0 25%,var(--rd) 0 37.5%,#fff 0 50%,var(--rd) 0 62.5%,#fff 0 75%,var(--rd) 0 87.5%,#fff 0);border:calc(3px*var(--u)) solid var(--nv);box-shadow:0 calc(4px*var(--u)) 0 var(--nv);display:grid;place-items:center}
#mk .k-buoy b{width:calc(42px*var(--u));height:calc(42px*var(--u));border-radius:50%;background:var(--cr);border:calc(3px*var(--u)) solid var(--nv);display:grid;place-items:center;font-size:calc(16px*var(--u));letter-spacing:-.02em;font-family:"Nunito","Noto Sans CJK KR",sans-serif}
#mk .k-buoy.k-low b{color:var(--rd)}
#mk .k-pipe{position:relative;margin-left:calc(-10px*var(--u));height:calc(40px*var(--u));padding:0 calc(10px*var(--u)) 0 calc(18px*var(--u));display:flex;align-items:center;gap:calc(5px*var(--u));
  background:linear-gradient(180deg,rgba(255,255,255,.85),rgba(214,240,255,.78));border:calc(3px*var(--u)) solid var(--nv);border-radius:0 999px 999px 0;box-shadow:0 calc(4px*var(--u)) 0 var(--nv),inset 0 calc(3px*var(--u)) 0 rgba(255,255,255,.9)}
#mk .k-pipe .k-wt{position:absolute;left:calc(6px*var(--u));top:calc(7px*var(--u));bottom:calc(7px*var(--u));border-radius:999px;background:linear-gradient(180deg,#7fe2ff 0,#2cc6f2 45%,#1a8fe8 100%);box-shadow:inset 0 calc(2px*var(--u)) 0 rgba(255,255,255,.65)}
#mk .k-pipe .k-wt::after{content:"";position:absolute;right:calc(-6px*var(--u));top:50%;width:calc(12px*var(--u));height:calc(12px*var(--u));margin-top:calc(-6px*var(--u));border-radius:50%;background:#2cc6f2}
#mk .k-sl{position:relative;z-index:1;width:calc(30px*var(--u));height:calc(30px*var(--u));border-radius:50%;background:#fff;border:calc(2.5px*var(--u)) solid var(--nv);display:grid;place-items:center;flex:none}
#mk .k-sl img{width:118%;max-width:none;transform:translateY(calc(1px*var(--u)))}
#mk .k-sl.k-f img{filter:grayscale(1) brightness(1.15) opacity(.45)}
#mk .k-sl.k-d{background:#bdefff} #mk .k-sl.k-d::after{content:"";position:absolute;right:calc(-4px*var(--u));bottom:calc(-4px*var(--u));width:calc(13px*var(--u));height:calc(13px*var(--u));border-radius:50%;background:var(--lm) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 12'%3E%3Cpath d='M2.5 6.2l2.3 2.3 4.7-4.9' fill='none' stroke='%2314284b' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") center/80% no-repeat;border:calc(2px*var(--u)) solid var(--nv)}
#mk .k-sl.k-c{width:calc(46px*var(--u));height:calc(46px*var(--u));margin:calc(-10px*var(--u)) calc(2px*var(--u)) 0;background:radial-gradient(circle at 50% 35%,#fff 0,#fff6cf 70%);border:calc(3px*var(--u)) solid var(--nv);box-shadow:0 0 0 calc(4px*var(--u)) var(--yl),0 0 0 calc(6.5px*var(--u)) var(--nv),0 calc(8px*var(--u)) 0 calc(2px*var(--u)) rgba(13,27,54,.55)}
#mk .k-sl.k-c img{width:125%}
#mk .k-sl.k-c .k-nm{position:absolute;top:calc(100% + 8px*var(--u));left:50%;transform:translateX(-50%);white-space:nowrap;background:var(--nv);color:#fff;font-size:calc(12px*var(--u));padding:calc(1px*var(--u)) calc(8px*var(--u));border-radius:999px}
#mk .k-sl.k-n{border-style:dashed}
#mk .k-rays{position:absolute;inset:calc(-16px*var(--u));border-radius:50%;background:repeating-conic-gradient(rgba(255,210,63,.95) 0 10deg,transparent 10deg 30deg);-webkit-mask:radial-gradient(circle,transparent 52%,#000 53%,#000 70%,transparent 71%);mask:radial-gradient(circle,transparent 52%,#000 53%,#000 70%,transparent 71%);z-index:-1}
#mk .k-sl.k-c .k-nm em{font-style:normal;font-family:"Nunito","Noto Sans CJK KR",sans-serif;color:var(--yl);margin-left:2px}
#mk .k-sl .k-nx2{position:absolute;right:calc(-12px*var(--u));top:calc(-9px*var(--u));white-space:nowrap;background:var(--yl);color:var(--nv);border:calc(2px*var(--u)) solid var(--nv);font-size:calc(10px*var(--u));line-height:1.25;padding:0 calc(5px*var(--u));border-radius:999px;transform:rotate(8deg)}
/* 순위판 */
#mk .k-rank{position:absolute;right:calc(10px*var(--u));top:calc(10px*var(--u));display:flex;flex-direction:column;gap:calc(3px*var(--u));align-items:flex-end}
#mk .k-rk{display:flex;align-items:center;gap:calc(5px*var(--u));height:calc(22px*var(--u));padding:0 calc(9px*var(--u)) 0 calc(2px*var(--u));border-radius:999px;font-size:calc(12px*var(--u));background:rgba(20,40,75,.55);color:#fff}
#mk .k-rk.k-me{background:linear-gradient(180deg,#58d6ff,#2cb6f0);border:calc(2px*var(--u)) solid var(--nv);height:calc(25px*var(--u));font-size:calc(13px*var(--u));text-shadow:0 1px 0 rgba(13,27,54,.45)}
#mk .k-md{flex:none;width:calc(18px*var(--u));height:calc(18px*var(--u));border-radius:50%;border:calc(2px*var(--u)) solid var(--nv);display:grid;place-items:center;font-size:calc(11px*var(--u));color:var(--nv);font-family:"Nunito","Noto Sans CJK KR",sans-serif;text-shadow:none}
#mk .k-md.k-g{background:linear-gradient(180deg,#ffe37a,#ffbf1f)} #mk .k-md.k-s{background:linear-gradient(180deg,#f2f6fb,#c3cfdc)} #mk .k-md.k-b{background:linear-gradient(180deg,#ffc79a,#e38a4c)} #mk .k-md.k-x{background:#fff}
#mk .k-rk .k-n{white-space:nowrap}
#mk .k-rk .k-st{opacity:.85;font-family:"Nunito","Noto Sans CJK KR",sans-serif;font-size:calc(13px*var(--u));min-width:calc(14px*var(--u));text-align:right}
/* 조준점 */
#mk .k-cx{position:absolute;left:50%;top:50%;width:calc(64px*var(--u));height:calc(64px*var(--u));margin:calc(-32px*var(--u)) 0 0 calc(-32px*var(--u))}
#mk .k-cx svg{width:100%;height:100%;overflow:visible}
#mk .k-dmg{position:absolute;left:calc(50% + 22px*var(--u));top:calc(50% - 38px*var(--u));font-size:calc(18px*var(--u));color:var(--yl);-webkit-text-stroke:calc(4px*var(--u)) var(--nv);paint-order:stroke fill;font-family:"Nunito","Noto Sans CJK KR",sans-serif;transform:rotate(-8deg)}
#mk .k-dmg small{font-size:.6em;color:#fff}
/* 아래 가운데 — 물통 게이지 + 무기판 */
#mk .k-bc{position:absolute;left:calc(150px*var(--u));bottom:calc(16px*var(--u));display:flex;flex-direction:column;align-items:flex-start;gap:calc(6px*var(--u))}
#mk .k-soak{display:flex;align-items:center;gap:calc(6px*var(--u));font-size:calc(12px*var(--u));color:#fff;text-shadow:0 calc(1.5px*var(--u)) 0 var(--nv),0 0 calc(3px*var(--u)) var(--nv)}
#mk .k-tank{position:relative;width:calc(118px*var(--u));height:calc(20px*var(--u));border-radius:999px;background:rgba(255,255,255,.55);border:calc(3px*var(--u)) solid var(--nv);overflow:hidden;box-shadow:0 calc(3px*var(--u)) 0 var(--nv)}
#mk .k-tank i{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(180deg,#8ae6ff,#2cc6f2 50%,#1a7fe0);border-right:calc(2px*var(--u)) solid rgba(255,255,255,.8)}
#mk .k-tank i::after{content:"";position:absolute;inset:calc(2px*var(--u)) calc(4px*var(--u)) auto;height:calc(4px*var(--u));border-radius:9px;background:rgba(255,255,255,.6)}
#mk .k-tank s{position:absolute;top:0;bottom:0;width:calc(2px*var(--u));background:rgba(20,40,75,.25)}
#mk .k-tank.k-hot{border-color:#b3122a} #mk .k-tank.k-hot i{background:linear-gradient(180deg,#ff9aa5,#ff4b5c)}
#mk .k-soak .k-pc{font-family:"Nunito","Noto Sans CJK KR",sans-serif;font-size:calc(14px*var(--u));min-width:calc(36px*var(--u))}
#mk .k-wp{position:relative;display:flex;align-items:center;gap:calc(8px*var(--u));height:calc(46px*var(--u));padding:0 calc(12px*var(--u)) 0 calc(86px*var(--u));background:var(--cr);border:calc(3px*var(--u)) solid var(--nv);border-radius:999px;box-shadow:0 calc(4px*var(--u)) 0 var(--nv)}
#mk .k-wp .k-big{position:absolute;left:calc(-12px*var(--u));bottom:calc(-2px*var(--u));height:calc(70px*var(--u));filter:drop-shadow(0 0 0 var(--nv)) drop-shadow(calc(2px*var(--u)) 0 0 var(--nv)) drop-shadow(calc(-2px*var(--u)) 0 0 var(--nv)) drop-shadow(0 calc(2px*var(--u)) 0 var(--nv)) drop-shadow(0 calc(-2px*var(--u)) 0 var(--nv))}
#mk .k-wp .k-wn{font-size:calc(19px*var(--u));white-space:nowrap}
#mk .k-wp .k-lv{font-family:"Nunito","Noto Sans CJK KR",sans-serif;font-size:calc(13px*var(--u));background:var(--nv);color:#fff;border-radius:999px;padding:calc(1px*var(--u)) calc(8px*var(--u))}
#mk .k-wp .k-nx{display:flex;align-items:center;gap:calc(3px*var(--u));padding-left:calc(10px*var(--u));margin-left:calc(2px*var(--u));border-left:calc(2px*var(--u)) dashed rgba(20,40,75,.3);font-size:calc(12px*var(--u));color:#4a5d80;white-space:nowrap}
#mk .k-wp .k-nx img{height:calc(24px*var(--u));filter:saturate(.9)}
/* 오른쪽 — 방아쇠 · 점프 · 슬라이드 */
#mk .k-rb{position:absolute;right:calc(14px*var(--u));bottom:calc(12px*var(--u));width:calc(196px*var(--u));height:calc(232px*var(--u))}
#mk .k-fire{position:absolute;right:0;top:0;width:calc(112px*var(--u));height:calc(112px*var(--u));border-radius:50%;background:radial-gradient(circle at 50% 30%,#ffb067 0,#ff6a2f 45%,#e8402e 100%);border:calc(4px*var(--u)) solid var(--nv);box-shadow:0 calc(6px*var(--u)) 0 var(--nv),inset 0 calc(-6px*var(--u)) 0 rgba(150,20,10,.35),inset 0 calc(5px*var(--u)) 0 rgba(255,255,255,.45);display:grid;place-items:center}
#mk .k-fire img{width:84%;margin-top:0;filter:drop-shadow(0 calc(2px*var(--u)) 0 #fff) drop-shadow(0 calc(-2px*var(--u)) 0 #fff) drop-shadow(calc(2px*var(--u)) 0 0 #fff) drop-shadow(calc(-2px*var(--u)) 0 0 #fff)}
#mk .k-fire b{position:absolute;bottom:calc(10px*var(--u));left:50%;transform:translateX(-50%);font-size:calc(14px*var(--u));color:#fff;text-shadow:0 calc(1.5px*var(--u)) 0 #8a1a10}
#mk .k-fire svg.k-cd{position:absolute;inset:calc(-11px*var(--u));width:calc(100% + 22px*var(--u));height:calc(100% + 22px*var(--u))}
#mk .k-fire.k-dn{transform:translateY(calc(4px*var(--u)));box-shadow:0 calc(2px*var(--u)) 0 var(--nv),inset 0 calc(-3px*var(--u)) 0 rgba(150,20,10,.35)}
#mk .k-rbt{position:absolute;border-radius:50%;background:linear-gradient(180deg,#fff,#dff4ff);border:calc(3.5px*var(--u)) solid var(--nv);box-shadow:0 calc(4px*var(--u)) 0 var(--nv);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:calc(11px*var(--u))}
#mk .k-rbt svg{width:62%;height:62%}
#mk .k-jp{right:calc(2px*var(--u));bottom:0;width:calc(76px*var(--u));height:calc(76px*var(--u))}
#mk .k-sd{right:calc(96px*var(--u));bottom:calc(6px*var(--u));width:calc(64px*var(--u));height:calc(64px*var(--u))}
/* 왼쪽 아래 — 움직이기 판 */
#mk .k-joy{position:absolute;left:calc(26px*var(--u));bottom:calc(20px*var(--u));width:calc(108px*var(--u));height:calc(108px*var(--u));border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.08) 0,rgba(255,255,255,.26) 70%);border:calc(2.5px*var(--u)) solid rgba(20,40,75,.35)}
#mk .k-joy svg{position:absolute;inset:0;width:100%;height:100%}
#mk .k-joy .k-kn{position:absolute;left:50%;top:50%;width:calc(52px*var(--u));height:calc(52px*var(--u));margin:calc(-26px*var(--u)) 0 0 calc(-26px*var(--u));border-radius:50%;background:radial-gradient(circle at 50% 35%,#fff,#d8f1ff);border:calc(3px*var(--u)) solid var(--nv);box-shadow:0 calc(3px*var(--u)) 0 var(--nv)}
/* 처음 몇 초 — 손 가까이 짧은 안내 */
#mk .k-tip{position:absolute;display:flex;align-items:center;gap:calc(5px*var(--u));background:var(--nv);color:#fff;font-size:calc(13px*var(--u));padding:calc(4px*var(--u)) calc(11px*var(--u));border-radius:999px;white-space:nowrap;box-shadow:0 calc(3px*var(--u)) 0 rgba(13,27,54,.35)}
#mk .k-tip::after{content:"";position:absolute;width:calc(10px*var(--u));height:calc(10px*var(--u));background:var(--nv);transform:rotate(45deg)}
#mk .k-tip.k-dn::after{left:calc(50% - 5px*var(--u));bottom:calc(-4px*var(--u))} #mk .k-tip.k-rt::after{right:calc(-4px*var(--u));top:calc(50% - 5px*var(--u))}
#mk .k-tip svg{width:calc(20px*var(--u));height:calc(20px*var(--u))}
/* 흠뻑! */
#mk .k-soaked{position:absolute;left:50%;top:calc(66px*var(--u));transform:translateX(-50%) rotate(-3deg);display:flex;align-items:center;gap:calc(2px*var(--u))}
#mk .k-soaked .k-sp{position:relative;width:calc(132px*var(--u));height:calc(50px*var(--u))}
#mk .k-soaked .k-sp svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#mk .k-soaked .k-sp b{position:absolute;inset:0;display:grid;place-items:center;font-size:calc(20px*var(--u));color:#fff;-webkit-text-stroke:calc(5px*var(--u)) var(--nv);paint-order:stroke fill;letter-spacing:.01em}
#mk .k-soaked .k-who{background:var(--yl);border:calc(2.5px*var(--u)) solid var(--nv);border-radius:999px;padding:0 calc(9px*var(--u));font-size:calc(13px*var(--u));box-shadow:0 calc(2px*var(--u)) 0 var(--nv)}
#mk .k-up{position:relative;margin-top:calc(8px*var(--u));display:flex;align-items:center;gap:calc(6px*var(--u));background:var(--cr);border:calc(3px*var(--u)) solid var(--nv);border-radius:calc(14px*var(--u));padding:calc(4px*var(--u)) calc(12px*var(--u)) calc(4px*var(--u)) calc(6px*var(--u));box-shadow:0 calc(4px*var(--u)) 0 var(--nv);font-size:calc(14px*var(--u));transform:rotate(2deg)}
#mk .k-up img{height:calc(34px*var(--u))} #mk .k-up small{display:block;font-size:.85em;color:#4a5d80}


#mk .k-cd3{position:absolute;inset:0;background:rgba(13,27,54,.28)}
#mk .k-cd3 .k-num{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);font-size:calc(96px*var(--u));color:#fff;-webkit-text-stroke:calc(10px*var(--u)) var(--nv);paint-order:stroke fill;font-family:"Nunito","Noto Sans CJK KR",sans-serif;line-height:1}
#mk .k-cd3 .k-ready{position:absolute;left:50%;top:calc(44% + 62px*var(--u));transform:translateX(-50%);font-size:calc(16px*var(--u));color:#fff;text-shadow:0 2px 0 var(--nv);white-space:nowrap}
#mk .k-hint{position:absolute;display:flex;flex-direction:column;align-items:center;gap:calc(3px*var(--u));color:#fff;font-size:calc(14px*var(--u));text-shadow:0 calc(2px*var(--u)) 0 var(--nv),0 0 calc(4px*var(--u)) var(--nv);white-space:nowrap}
#mk .k-hint svg{width:calc(44px*var(--u));height:calc(44px*var(--u));filter:drop-shadow(0 calc(2px*var(--u)) 0 rgba(13,27,54,.6))}
`;
const DROP=(rot,s)=>`<g transform="rotate(${rot} 32 32)"><path d="M32 ${6} C 36 12, 37.5 16, 37.5 18.5 A 5.5 5.5 0 0 1 26.5 18.5 C 26.5 16, 28 12, 32 6 Z" fill="#7fe2ff" stroke="#14284b" stroke-width="2.4" stroke-linejoin="round" transform="translate(0 ${s||0})"/></g>`;
const CX=(hit, spread)=>`<svg viewBox="0 0 64 64">${hit?'<circle cx="32" cy="32" r="21" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="5 6" opacity=".9"/>':''}${[0,90,180,270].map(r=>DROP(r, spread||0)).join("")}
  ${hit?[45,135,225,315].map(r=>`<g transform="rotate(${r} 32 32)"><path d="M32 13 L32 22" stroke="#14284b" stroke-width="6" stroke-linecap="round"/><path d="M32 13 L32 22" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`).join(""):''}
  <circle cx="32" cy="32" r="3.6" fill="#fff" stroke="#14284b" stroke-width="2"/></svg>`;
const IC_JUMP=`<svg viewBox="0 0 40 40"><path d="M20 6 L32 19 H24.5 V30 H15.5 V19 H8 Z" fill="#2cc6f2" stroke="#14284b" stroke-width="3" stroke-linejoin="round"/><path d="M9 35 q5.5 -4 11 0 t11 0" fill="none" stroke="#14284b" stroke-width="3" stroke-linecap="round"/></svg>`;
const IC_SLIDE=`<svg viewBox="0 0 40 40"><path d="M5 12 C 14 12, 16 28, 34 28" fill="none" stroke="#14284b" stroke-width="7.5" stroke-linecap="round"/><path d="M5 12 C 14 12, 16 28, 34 28" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/><path d="M27 21.5 L35.5 28 L27 34" fill="none" stroke="#14284b" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const IC_DROP=`<svg viewBox="0 0 20 20"><path d="M10 2 C 13 6.5, 15.5 9.5, 15.5 12.5 A 5.5 5.5 0 0 1 4.5 12.5 C 4.5 9.5, 7 6.5, 10 2 Z" fill="#7fe2ff" stroke="#14284b" stroke-width="2" stroke-linejoin="round"/><circle cx="8" cy="12" r="1.6" fill="#fff"/></svg>`;
const IC_SWIPE=`<svg viewBox="0 0 24 24"><path d="M3 7 q9 -4 18 0" fill="none" stroke="#7fe2ff" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 2.4"/><path d="M18.5 4.8 l2.6 2.3 -3.2 1.3" fill="none" stroke="#7fe2ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.4 21 l-3.6 -4.6 a1.3 1.3 0 0 1 2 -1.6 l1.6 1.6 V9.6 a1.3 1.3 0 0 1 2.6 0 V14 l4.9 .9 a2 2 0 0 1 1.6 2.3 L17.8 21 Z" fill="#fff" stroke="#fff" stroke-width=".6" stroke-linejoin="round"/></svg>`;
const SPLASH=`<svg viewBox="0 0 260 96" preserveAspectRatio="none"><path d="M22 52 C 6 40, 14 18, 36 24 C 40 6, 66 4, 76 18 C 92 2, 122 6, 128 20 C 144 4, 176 6, 182 22 C 200 8, 232 14, 230 34 C 254 36, 258 60, 238 66 C 248 84, 222 94, 206 82 C 192 96, 160 94, 152 80 C 136 96, 104 94, 98 80 C 80 94, 50 92, 46 78 C 24 86, 8 70, 22 52 Z" fill="#2cc6f2" stroke="#14284b" stroke-width="5" stroke-linejoin="round"/><path d="M40 34 C 46 26, 60 24, 68 28" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".75"/><circle cx="16" cy="18" r="7" fill="#2cc6f2" stroke="#14284b" stroke-width="4"/><circle cx="248" cy="20" r="5.5" fill="#2cc6f2" stroke="#14284b" stroke-width="3.5"/><circle cx="238" cy="88" r="4" fill="#2cc6f2" stroke="#14284b" stroke-width="3"/></svg>`;
const JOY=`<svg viewBox="0 0 124 124">${[0,90,180,270].map(r=>`<path transform="rotate(${r} 62 62)" d="M55 17 L62 9 L69 17" fill="none" stroke="#14284b" stroke-opacity=".55" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`).join("")}</svg>`;

const H_MOVE=`<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 4"/><circle cx="31" cy="18" r="8" fill="#fff" stroke="#14284b" stroke-width="3"/><path d="M14 31 l7-7" stroke="#ffd23f" stroke-width="4" stroke-linecap="round"/><path d="M27 16 l6 0 0 6" fill="none" stroke="#ffd23f" stroke-width="0"/></svg>`;
const H_LOOK=`<svg viewBox="0 0 48 48"><path d="M6 14 q18 -9 36 0" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round"/><path d="M37 8.5 l5.5 5.5 -7 2.5" fill="none" stroke="#ffd23f" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 44 l-7-9 a2.6 2.6 0 0 1 4-3.2 l3.2 3.2 V20 a2.6 2.6 0 0 1 5.2 0 v8.8 l9.8 1.8 a4 4 0 0 1 3.2 4.6 L36 44 Z" fill="#fff" stroke="#14284b" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const H_TAP=`<svg viewBox="0 0 48 48"><circle cx="26" cy="15" r="9" fill="none" stroke="#ffd23f" stroke-width="3.5"/><circle cx="26" cy="15" r="15" fill="none" stroke="#ffd23f" stroke-width="2.5" opacity=".6"/><path d="M19 46 l-7-9 a2.6 2.6 0 0 1 4-3.2 l3.2 3.2 V18 a2.6 2.6 0 0 1 5.2 0 v10.8 l9.8 1.8 a4 4 0 0 1 3.2 4.6 L36 46 Z" fill="#fff" stroke="#14284b" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
const CD=k=>{ const r=60, c=2*Math.PI*r; return `<svg class="k-cd" viewBox="0 0 134 134"><circle cx="67" cy="67" r="${r}" fill="none" stroke="rgba(20,40,75,.35)" stroke-width="7"/><circle cx="67" cy="67" r="${r}" fill="none" stroke="#7fe2ff" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c*k} ${c}" transform="rotate(-90 67 67)"/></svg>`; };
const kc=v=>String(v==null?"":v).split(/\s+/).filter(Boolean).map(t=>"k-"+t).join(" ");
window.MKHUD=function(s){ let st=document.getElementById("mkcss"); if(!st){ st=document.createElement("style"); st.id="mkcss"; st.textContent=css; document.head.appendChild(st); }
  const ui=document.getElementById("mgUI"); let el=document.getElementById("mk"); if(!el){ el=document.createElement("div"); el.id="mk"; (ui||document.body).appendChild(el); }
  if(ui) [...ui.children].forEach(c=>{ if(c!==el) c.style.visibility="hidden"; });   /* 예전 화면 글자·단추는 숨김 (body.mgOn 이 #mgUI 밖은 다 숨겨서 #mgUI 안에 넣음) */
  const u=Math.max(.82, Math.min(1.25, Math.min(innerHeight/390, innerWidth/844))); el.style.setProperty("--u", u);
  const I=s.icons, WP=s.WP, wi=s.wi, L=WP.length;
  const slots=WP.map((w,i)=>`<div class="k-sl ${kc(i<wi?"d":i===wi?"c":i===wi+1?"f n":"f")}"><img src="${I[w.k]}">${i===wi && s.up!=null?`<i class="k-rays"></i>`:""}</div>`).join("");
  const medal=i=>i===0?"g":i===1?"s":i===2?"b":"x";
  el.innerHTML=`<div class="k-tl"><div class="k-pz"><i><b></b><b></b></i></div><div class="k-feed">${(s.feed||[]).slice(0,1).map(f=>`<div class="k-fd"><span class="${kc(f.me?"me":"")}">${f.a}</span><img src="${I[f.k]}"><span class="k-dr">${IC_DROP}</span><span>${f.b}</span></div>`).join("")}</div></div>
   <div class="k-top"><div class="k-buoy ${kc(s.low?"low":"")}"><b>${s.time}</b></div><div class="k-pipe"><div class="k-wt" style="width:calc(${(18+ (wi+.5)*35)}px*var(--u))"></div>${slots}</div></div>
   <div class="k-rank">${s.board.map((r,i)=>`<div class="k-rk ${kc(r.me?"me":"")}"><span class="k-md ${kc(medal(r.r!=null?r.r:i))}">${(r.r!=null?r.r:i)+1}</span><span class="k-n">${r.nm}</span><span class="k-st">${r.wi+1}</span></div>`).join("")}</div>
   <div class="k-cx">${CX(s.hit, s.spread)}</div>${s.dmg?`<div class="k-dmg">+${s.dmg}</div>`:""}
   <div class="k-bc"><div class="k-soak"><span style="width:calc(18px*var(--u));height:calc(18px*var(--u));display:inline-block">${IC_DROP}</span><div class="k-tank ${kc(s.soak>=70?"hot":"")}"><i style="width:${s.soak}%"></i>${[25,50,75].map(p=>`<s style="left:${p}%"></s>`).join("")}</div></div>
</div></div>
   <div class="k-rb"><div class="k-fire ${kc(s.fireDn?"dn":"")}">${CD(s.cd==null?1:s.cd)}<img src="${I[WP[wi].k]}"></div><div class="k-rbt k-sd">${IC_SLIDE}</div><div class="k-rbt k-jp">${IC_JUMP}</div></div>
   <div class="k-joy">${JOY}<div class="k-kn" style="${s.joy?`transform:translate(calc(${s.joy[0]}px*var(--u)),calc(${s.joy[1]}px*var(--u)))`:""}"></div></div>
   ${s.tips2?`<div class="k-tip k-dn" style="left:calc(28px*var(--u));bottom:calc(152px*var(--u))">끌어서 움직여요</div>
     <div class="k-tip" style="left:calc(50% + 70px*var(--u));top:calc(50% + 34px*var(--u))">${IC_SWIPE}화면을 끌면 둘러봐요</div>
     <div class="k-tip k-rt" style="right:calc(136px*var(--u));bottom:calc(172px*var(--u))">누르면 물이 나가요</div>`:""}
   ${s.count?`<div class="k-cd3"><div class="k-num">${s.count}</div><div class="k-ready">한 명 적실 때마다 다음 물총!</div>
     <div class="k-hint" style="left:calc(36px*var(--u));bottom:calc(140px*var(--u))">${H_MOVE}움직이기</div>
     <div class="k-hint" style="left:calc(50% + 120px*var(--u));top:calc(40%)">${H_LOOK}끌어서 둘러보기</div>
     <div class="k-hint" style="right:calc(134px*var(--u));bottom:calc(150px*var(--u))">${H_TAP}눌러서 쏘기</div></div>`:""}
   ${s.soaked?`<div class="k-soaked"><div class="k-sp">${SPLASH}<b>흠뻑!</b></div><div class="k-who">${s.soaked}</div></div>`:""}`;
  return u; };
})();
