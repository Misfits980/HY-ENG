/* (v747) 🍳 요리 모드 · 🍳 Rosa 식당 · 🍄 호수 섬 줍기
   사용자: 「올리기 전에 우리 요리 모드랑 음식 재료 · 낚시하는 생선 그 외 것들을 추가해 보자」
   고른 것: 손맛 + 주문 둘 다 · 영어 동사 + 읽어 주기 · 밭 씨앗 6 · 숲 줍기 3 · 마트 재료 5 · 호수 섬 물고기 6 · 바다 낚시터 + 바다 물고기 7 · 집 부엌 + 캠프 냄비 + Rosa 식당
   ① 손맛 놀이 — (재료 듣기 「Put in the X!」 최대 2) → 영어 동사 단계(Chop · Fry · Stir · Flip · Mix · Bake · 읽어 줌) → ★1~3 (실패는 없음 · 늦거나 타면 별이 적음)
      재료는 끝까지 한 뒤에만 씀 (중간에 닫으면 그대로) · 처음 만든 요리 = 📖 요리 도감 + 🪙 10
   ② Rosa 식당 (가게 거리 8번째 자리) — 하루 주문 3개 (이웃이 ★ 몇 개 이상 요리를 부탁) · 들어주면 🪙 + 선물 + Rosa ❤️ · ❤️3 = 🍱 eel rice bowl 배움
   ③ 🍄 줍기 — 호수 섬 버섯 · 벌집(꿀) · 밤나무(가을) · 자리마다 하루 한 번
   (v747b) 사용자: 「요리를 못하면 탄 요리가 나와야지 · 그리고 감탄사도 나오고」
   → 불 쓰는 단계(Fry 빨간 칸 오래 · Bake 빨간 칸에서 멈춤/넘김 · Flip 두 번 다 놓침)에서 타면 🔥 탄 요리(burnt food · 재료는 씀 · 먹어도 🍀 없음 · 🪙1)
   → 단계가 끝날 때마다 영어 감탄사 말풍선 + 읽어 줌 (Wow! · Nice! · Oops! · Oh no! …) · 완성 = Wow!/Yummy!/Okay! · 먹으면 Yummy! · 탄 것 Yuck! */
const COOKX=(()=>{
  const $=id=>document.getElementById(id), esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
  const RM=(()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } })();
  const VB={chop:["Chop!","톡톡 눌러서 썰어요","🔪"], fry:["Fry!","초록 칸에서 꾹 누르고 있어요","🍳"], stir:["Stir!","냄비 안을 빙글빙글 돌려요","🥄"], flip:["Flip!","초록 칸에 왔을 때 톡!","🥞"], mix:["Mix!","빠르게 톡톡톡 저어요","🥣"], bake:["Bake!","초록 칸에 왔을 때 멈춰요","🔥"]};
  const sayS=t=>{ try{ say(t); }catch(e){} }, snd=k=>{ try{ SND[k](); }catch(e){} }, cap=s=>s[0].toUpperCase()+s.slice(1);
  const icOf=n=>n==="🐟" ? "🐟" : (typeof FISH_BY!=="undefined" && FISH_BY[n]) ? fishE(FISH_BY[n]) : matE2(n);
  const enOf=n=>n==="🐟" ? "fish" : n;
  /* ── 모양 ── */
  const st=document.createElement("style"); st.textContent=`
/* (v747c) 요리 창 CSS = #ckX · #rsX 안에서만 — 예전엔 .ring · .pan · .gauge 같은 이름이 전체에 걸려 💦 물총 저격 조준경(.ring)이 왼쪽으로 밀리고 하얗게 됨 */
#ckX,#rsX{position:fixed;inset:0;z-index:23;display:none;align-items:center;justify-content:center;background:rgba(30,18,40,.55);font-family:var(--kr);color:#3b2433;touch-action:none}
#ckX.on,#rsX.on{display:flex}
#ckX .ckC,#rsX .ckC{position:relative;width:min(400px,94vw);max-height:94vh;overflow:hidden;background:linear-gradient(180deg,#fff3dc,#ffe7c2);border:3.5px solid #3b2433;border-radius:28px;box-shadow:0 7px 0 #3b2433;padding:12px 14px 16px;box-sizing:border-box;text-align:center}
#ckX .ckH,#rsX .ckH{display:flex;align-items:center;gap:8px;justify-content:space-between}
#ckX .ckDish,#rsX .ckDish{display:inline-flex;align-items:center;gap:6px;background:#fffdf7;border:2px solid #e4cda8;border-radius:999px;padding:4px 12px;font:900 15px var(--en)}
#ckX .ckX,#rsX .ckX{appearance:none;width:40px;height:40px;border-radius:50%;border:2.5px solid #3b2433;background:#fffdf7;font-size:18px;cursor:pointer;box-shadow:0 3px 0 #3b2433;color:#3b2433}
#ckX .ckX:active,#rsX .ckX:active{transform:translateY(3px);box-shadow:none}
#ckX .ckPills,#rsX .ckPills{display:flex;justify-content:center;gap:6px;margin:10px 0 2px;flex-wrap:wrap}
#ckX .ckPills span,#rsX .ckPills span{font:800 12px var(--en);padding:3px 10px;border-radius:999px;background:#f2e2c4;color:#9a7e63}
#ckX .ckPills span.now,#rsX .ckPills span.now{background:#ffd23f;color:#5a3000} #ckX .ckPills span.ok,#rsX .ckPills span.ok{background:#c9efc4;color:#2e7a2c}
#ckX .ckVerb,#rsX .ckVerb{display:flex;align-items:center;justify-content:center;gap:10px;margin-top:4px}
#ckX .ckVerb b,#rsX .ckVerb b{font:900 52px/1.05 var(--en);color:#2f86e0;letter-spacing:-1px;text-shadow:0 3px 0 #fff}
#ckX .ckVerb b.v-fry,#rsX .ckVerb b.v-fry,#ckX .ckVerb b.v-bake,#rsX .ckVerb b.v-bake{color:#f0502e} #ckX .ckVerb b.v-stir,#rsX .ckVerb b.v-stir,#ckX .ckVerb b.v-mix,#rsX .ckVerb b.v-mix{color:#e08a00} #ckX .ckVerb b.v-flip,#rsX .ckVerb b.v-flip{color:#9b4fd6} #ckX .ckVerb b.v-put,#rsX .ckVerb b.v-put{font-size:30px;color:#3b2433}
#ckX .ckSay,#rsX .ckSay{appearance:none;width:46px;height:46px;border-radius:50%;border:2.5px solid #3b2433;background:#fff;font-size:22px;cursor:pointer;box-shadow:0 3px 0 #3b2433}
#ckX .ckSay:active,#rsX .ckSay:active{transform:translateY(3px);box-shadow:none}
#ckX .ckHint,#rsX .ckHint{font-size:15px;color:#8a6a4a;margin:2px 0 8px;min-height:20px}
#ckX .ckStage,#rsX .ckStage{position:relative;height:250px;border-radius:22px;overflow:hidden;touch-action:none;-webkit-user-select:none;user-select:none}
#ckX .ckDots,#rsX .ckDots{display:flex;justify-content:center;gap:7px;margin-top:10px;min-height:16px} #ckX .ckDots i,#rsX .ckDots i{width:14px;height:14px;border-radius:50%;background:#e8d8bc;display:block} #ckX .ckDots i.on,#rsX .ckDots i.on{background:#3fae5a}
#ckX /* 도마 · 냄비 · 프라이팬 · 오븐 */
.board,#rsX /* 도마 · 냄비 · 프라이팬 · 오븐 */
.board{position:absolute;inset:10px;border-radius:20px;background:repeating-linear-gradient(90deg,#d9a463 0 22px,#d09a58 22px 44px);border:4px solid #a86e3e;box-shadow:inset 0 -8px 0 rgba(0,0,0,.08)}
#ckX .ckIng,#rsX .ckIng{position:absolute;width:84px;height:84px;margin:-42px 0 0 -42px;display:flex;align-items:center;justify-content:center;font-size:58px;border-radius:50%;cursor:pointer;transition:transform .12s}
#ckX .ckIng.tg::after,#rsX .ckIng.tg::after{content:"";position:absolute;inset:-4px;border-radius:50%;border:4px dashed #fff;animation:ckSpin 2.4s linear infinite;box-shadow:0 0 0 3px rgba(255,210,63,.75)}
#ckX .ckIng.hit,#rsX .ckIng.hit{transform:scale(.86)}
#ckX .ckSlice,#rsX .ckSlice{position:absolute;width:90px;height:6px;margin:-3px 0 0 -45px;background:#fff;border-radius:3px;pointer-events:none;animation:ckSl .35s ease-out forwards}
@keyframes ckSl{0%{opacity:1;transform:rotate(-30deg) scaleX(.2)}60%{opacity:1;transform:rotate(-30deg) scaleX(1)}100%{opacity:0;transform:rotate(-30deg) scaleX(1.1)}}
@keyframes ckSpin{to{transform:rotate(360deg)}}
#ckX .ckPop,#rsX .ckPop{position:absolute;pointer-events:none;font:900 22px var(--en);color:#fff;text-shadow:0 2px 0 #3b2433,0 0 6px rgba(0,0,0,.25);animation:ckUp .6s ease-out forwards;white-space:nowrap}
@keyframes ckUp{from{opacity:1;transform:translate(-50%,0) scale(1.1)}to{opacity:0;transform:translate(-50%,-46px) scale(1)}}
#ckX .pot,#rsX .pot{position:absolute;left:50%;top:52%;width:200px;height:200px;margin:-100px 0 0 -100px;border-radius:50%;background:radial-gradient(circle at 50% 45%,#ffd27a 0 52%,#e6a640 53% 60%,#5a5a66 61% 70%,#3b3b44 71%);box-shadow:0 8px 0 rgba(0,0,0,.18)}
#ckX .pot .sp,#rsX .pot .sp{position:absolute;left:50%;top:50%;width:14px;height:90px;margin:-90px 0 0 -7px;border-radius:8px;background:#c48a58;transform-origin:50% 100%;box-shadow:0 0 0 2px #8a5a34}
#ckX .pot .fl,#rsX .pot .fl{position:absolute;font-size:30px;transform:translate(-50%,-50%)}
#ckX .ckArc,#rsX .ckArc{position:absolute;left:50%;top:52%;width:230px;height:230px;margin:-115px 0 0 -115px;pointer-events:none}
#ckX .pan,#rsX .pan{position:absolute;left:50%;top:42%;width:190px;height:140px;margin:-70px 0 0 -110px;border-radius:50%;background:radial-gradient(ellipse at 50% 45%,#55555f 0 60%,#2f2f38 61%);box-shadow:0 8px 0 rgba(0,0,0,.2)}
#ckX .pan::after,#rsX .pan::after{content:"";position:absolute;right:-70px;top:62px;width:80px;height:22px;border-radius:12px;background:#3b2433}
#ckX .pan .fl,#rsX .pan .fl{position:absolute;font-size:40px;transform:translate(-50%,-50%)}
#ckX .pan.sz .fl,#rsX .pan.sz .fl{animation:ckSz .3s ease-in-out infinite alternate}
@keyframes ckSz{to{transform:translate(-50%,-56%) rotate(4deg)}}
#ckX .heat,#rsX .heat{position:absolute;left:16px;right:16px;bottom:58px;height:22px;border-radius:12px;background:linear-gradient(90deg,#7fc8f8 0 45%,#7fd36a 45% 75%,#ff7a59 75%);border:3px solid #3b2433}
#ckX .heat i,#rsX .heat i{position:absolute;top:-8px;width:8px;height:32px;margin-left:-4px;background:#3b2433;border-radius:4px;left:0}
#ckX .heatL,#rsX .heatL{position:absolute;left:16px;right:16px;bottom:84px;display:flex;justify-content:space-between;font-size:12px;color:#8a6a4a;pointer-events:none}
#ckX .hold,#rsX .hold{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);appearance:none;border:3px solid #3b2433;border-radius:999px;background:linear-gradient(180deg,#ffe58f,#ffb21f);font:900 18px var(--kr);padding:4px 26px;box-shadow:0 4px 0 #3b2433;color:#5a3000;cursor:pointer;touch-action:none}
#ckX .hold.dn,#rsX .hold.dn{transform:translateX(-50%) translateY(3px);box-shadow:0 1px 0 #3b2433}
#ckX .cprog,#rsX .cprog{position:absolute;left:50%;top:8px;transform:translateX(-50%);width:150px;height:12px;border-radius:8px;background:#f2e2c4;border:2px solid #3b2433;overflow:hidden} #ckX .cprog b,#rsX .cprog b{display:block;height:100%;width:0;background:#3fae5a}
#ckX .gauge,#rsX .gauge{position:absolute;left:18px;right:18px;bottom:64px;height:28px;border-radius:14px;border:3px solid #3b2433;background:linear-gradient(90deg,#f2e2c4 0 36%,#ffe58f 36% 41%,#7fd36a 41% 59%,#ffe58f 59% 64%,#f2e2c4 64%)}
#ckX .gauge.bk,#rsX .gauge.bk{background:linear-gradient(90deg,#f2e2c4 0 58%,#ffe58f 58% 62%,#7fd36a 62% 82%,#ffe58f 82% 86%,#ff7a59 86%)}
#ckX .gauge i,#rsX .gauge i{position:absolute;top:-9px;width:8px;height:40px;margin-left:-4px;background:#3b2433;border-radius:4px;left:0}
#ckX .bigT,#rsX .bigT{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);appearance:none;border:3px solid #3b2433;border-radius:999px;background:linear-gradient(180deg,#ffe58f,#ffb21f);font:900 20px var(--en);padding:6px 34px;box-shadow:0 4px 0 #3b2433;color:#5a3000;cursor:pointer}
#ckX .bigT:active,#rsX .bigT:active{transform:translateX(-50%) translateY(3px);box-shadow:0 1px 0 #3b2433}
#ckX .cake,#rsX .cake{position:absolute;left:50%;top:38%;font-size:84px;transform:translate(-50%,-50%);transition:transform .45s cubic-bezier(.34,1.56,.64,1)}
#ckX .oven,#rsX .oven{position:absolute;left:50%;top:40%;width:180px;height:130px;margin:-65px 0 0 -90px;border-radius:18px;background:#e9e2d6;border:4px solid #3b2433;box-shadow:0 6px 0 rgba(0,0,0,.18)}
#ckX .oven .w,#rsX .oven .w{position:absolute;left:20px;right:20px;top:22px;bottom:18px;border-radius:12px;background:#3b2433;display:flex;align-items:center;justify-content:center;font-size:46px;transition:background .2s}
#ckX .bowl,#rsX .bowl{position:absolute;left:50%;top:48%;width:200px;height:130px;margin:-40px 0 0 -100px;border-radius:0 0 110px 110px;background:linear-gradient(180deg,#9ad0ff,#5aa7ff);border:4px solid #3b2433;box-shadow:0 6px 0 rgba(0,0,0,.18)}
#ckX .bowl .mx,#rsX .bowl .mx{position:absolute;left:50%;top:-30px;font-size:44px;transform:translateX(-50%)}
#ckX .whisk,#rsX .whisk{position:absolute;left:50%;top:14%;font-size:58px;transform-origin:50% 90%;transform:translateX(-50%)}
#ckX .ring,#rsX .ring{position:absolute;left:50%;top:6px;transform:translateX(-50%);font:900 14px var(--en);background:#fffdf7;border:2px solid #e4cda8;border-radius:999px;padding:2px 10px}
#ckX .ckOpts,#rsX .ckOpts{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px}
#ckX .ckOpts button,#rsX .ckOpts button{appearance:none;height:104px;border-radius:22px;border:3px solid #e4cda8;background:#fffdf7;font-size:54px;cursor:pointer;box-shadow:0 4px 0 #e4cda8}
#ckX .ckOpts button:active,#rsX .ckOpts button:active{transform:translateY(3px);box-shadow:0 1px 0 #e4cda8}
#ckX .ckOpts button.r,#rsX .ckOpts button.r{border-color:#3fae5a;background:#e3f6dd;animation:ckPopK .45s cubic-bezier(.34,1.56,.64,1)} #ckX .ckOpts button.w,#rsX .ckOpts button.w{animation:ckSh .35s}
@keyframes ckPopK{50%{transform:scale(1.12)}} @keyframes ckSh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
#ckX /* 완성 */
.ckDone .big,#rsX /* 완성 */
.ckDone .big{font-size:96px;line-height:1.1;margin-top:6px;animation:ckRise .7s cubic-bezier(.34,1.56,.64,1)}
@keyframes ckRise{from{transform:translateY(60px) scale(.6);opacity:0}to{transform:none;opacity:1}}
#ckX .ckStars,#rsX .ckStars{font-size:48px;letter-spacing:4px;margin:2px 0}
#ckX .ckStars span,#rsX .ckStars span{display:inline-block;color:#e8d8bc} #ckX .ckStars span.on,#rsX .ckStars span.on{color:#ffc21a;text-shadow:0 3px 0 #c98a00;animation:ckStar .5s cubic-bezier(.34,1.56,.64,1) both}
@keyframes ckStar{from{transform:scale(0) rotate(-40deg)}to{transform:none}}
#ckX .ckTitle,#rsX .ckTitle{font:900 28px var(--en);color:#2e7a2c}
#ckX .ckList,#rsX .ckList{background:#fffdf7;border:2px solid #e4cda8;border-radius:18px;padding:8px 12px;margin:10px 0;text-align:left;font-size:15px;line-height:1.7}
#ckX .ckNew,#rsX .ckNew{background:#fff1c9;border:2px solid #f0d58a;border-radius:14px;padding:6px 10px;font-size:14px;margin-bottom:8px}
#ckX .ckBtns,#rsX .ckBtns{display:flex;gap:10px} #ckX .ckBtns button,#rsX .ckBtns button{flex:1;appearance:none;min-height:52px;border-radius:999px;border:3px solid #3b2433;font:900 17px var(--kr);cursor:pointer;box-shadow:0 4px 0 #3b2433;color:#3b2433}
#ckX .ckBtns button:active,#rsX .ckBtns button:active{transform:translateY(3px);box-shadow:0 1px 0 #3b2433}
#ckX .ckBtns .eat,#rsX .ckBtns .eat{background:linear-gradient(180deg,#ffe58f,#ffb21f)} #ckX .ckBtns .bag,#rsX .ckBtns .bag{background:#f2e2c4}
#ckX .ckSpark,#rsX .ckSpark{position:absolute;pointer-events:none;font-size:22px;animation:ckSpk .8s ease-out forwards}
@keyframes ckSpk{from{opacity:1;transform:translate(0,0) scale(.6)}to{opacity:0;transform:translate(var(--dx),var(--dy)) scale(1.2)}}
#ckX /* 🍳 Rosa 식당 */
.rsC,#rsX /* 🍳 Rosa 식당 */
.rsC{width:min(420px,94vw)}
#ckX .rsHd,#rsX .rsHd{display:flex;align-items:center;justify-content:space-between;gap:8px}
#ckX .rsHd b,#rsX .rsHd b{font:900 20px var(--kr)} #ckX .rsHd em,#rsX .rsHd em{font-style:normal;font:900 15px var(--en);background:#ffe0e6;color:#c23a55;border-radius:999px;padding:3px 10px}
#ckX .rsSay,#rsX .rsSay{display:flex;align-items:center;gap:10px;background:#fffdf7;border:2px solid #e4cda8;border-radius:18px;padding:8px 10px;margin:10px 0;text-align:left}
#ckX .rsSay i,#rsX .rsSay i{font-style:normal;font-size:34px} #ckX .rsSay b,#rsX .rsSay b{font:800 15px var(--en);display:block} #ckX .rsSay small,#rsX .rsSay small{color:#8a6a4a;font-size:13px}
#ckX .rsO,#rsX .rsO{display:flex;align-items:center;gap:10px;background:#fffdf7;border:2px solid #e4cda8;border-radius:18px;padding:8px 10px;margin-bottom:8px;text-align:left;box-shadow:0 3px 0 #e4cda8}
#ckX .rsO.done,#rsX .rsO.done{opacity:.6;box-shadow:none}
#ckX .rsO .who,#rsX .rsO .who{font-size:30px} #ckX .rsO .d,#rsX .rsO .d{flex:1;min-width:0} #ckX .rsO .d b,#rsX .rsO .d b{font:900 15px var(--en);display:block} #ckX .rsO .d small,#rsX .rsO .d small{display:block;font-size:13px;color:#8a6a4a}
#ckX .rsO .d u,#rsX .rsO .d u{text-decoration:none;color:#e0a000;font-size:13px;letter-spacing:-1px}
#ckX .rsO button,#rsX .rsO button{appearance:none;min-width:84px;min-height:46px;border-radius:999px;border:2.5px solid #3b2433;background:#f2e2c4;font:900 15px var(--kr);cursor:pointer;box-shadow:0 3px 0 #3b2433;color:#3b2433}
#ckX .rsO button.on,#rsX .rsO button.on{background:linear-gradient(180deg,#9ff08a,#3fae5a);color:#fff;text-shadow:0 1px 0 #2e7a2c}
#ckX .rsO button:active,#rsX .rsO button:active{transform:translateY(3px);box-shadow:none} #ckX .rsO button:disabled,#rsX .rsO button:disabled{opacity:.6}
#ckX .rsFt,#rsX .rsFt{font-size:14px;color:#8a6a4a;margin:4px 0 10px}
#ckX .rsGo,#rsX .rsGo{width:100%;appearance:none;min-height:54px;border-radius:999px;border:3px solid #3b2433;background:linear-gradient(180deg,#ffe58f,#ffb21f);font:900 18px var(--kr);cursor:pointer;box-shadow:0 4px 0 #3b2433;color:#5a3000}
#ckX .rsGo:active,#rsX .rsGo:active{transform:translateY(3px);box-shadow:0 1px 0 #3b2433}
#ckX .ckCheer,#rsX .ckCheer{position:absolute;left:50%;top:44%;z-index:5;transform:translate(-50%,-50%);pointer-events:none;background:#fffdf7;border:3.5px solid #3b2433;border-radius:26px;box-shadow:0 5px 0 #3b2433;padding:10px 22px 8px;text-align:center;animation:ckCh .85s cubic-bezier(.34,1.56,.64,1) both;white-space:nowrap}
#ckX .ckCheer b,#rsX .ckCheer b{display:block;font:900 44px/1.05 var(--en);color:#2e7a2c} #ckX .ckCheer small,#rsX .ckCheer small{display:block;font-size:15px;color:#8a6a4a;margin-top:2px}
#ckX .ckCheer.mid b,#rsX .ckCheer.mid b{color:#2f86e0} #ckX .ckCheer.low b,#rsX .ckCheer.low b{color:#e08a00} #ckX .ckCheer.bad b,#rsX .ckCheer.bad b{color:#d9483a}
#ckX .ckCheer::after,#rsX .ckCheer::after{content:"";position:absolute;left:50%;bottom:-14px;margin-left:-10px;border:10px solid transparent;border-top-color:#3b2433;border-bottom:0}
@keyframes ckCh{0%{opacity:0;transform:translate(-50%,-30%) scale(.5)}35%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}80%{opacity:1;transform:translate(-50%,-50%) scale(1)}100%{opacity:0;transform:translate(-50%,-62%) scale(.96)}}
#ckX .ckBurn,#rsX .ckBurn{display:inline-block;filter:brightness(.28) sepia(.7) saturate(.6)} #ckX .pan.burn .fl,#rsX .pan.burn .fl,#ckX .oven .w.burn,#rsX .oven .w.burn{filter:brightness(.25) sepia(.8)}
#ckX .ckSmoke,#rsX .ckSmoke{position:absolute;pointer-events:none;font-size:34px;opacity:0;animation:ckSm 1.6s ease-out infinite}
@keyframes ckSm{0%{opacity:0;transform:translate(-50%,0) scale(.6)}25%{opacity:.85}100%{opacity:0;transform:translate(-50%,-80px) scale(1.5)}}
#ckX .ckWow,#rsX .ckWow{font:900 30px var(--en);color:#e0a000;text-shadow:0 2px 0 #fff;margin-top:2px} #ckX .ckWow small,#rsX .ckWow small{font:700 14px var(--kr);color:#8a6a4a;margin-left:6px}
#ckX .ckDone.burnt .ckTitle,#rsX .ckDone.burnt .ckTitle{color:#d9483a} #ckX .ckDone.burnt .ckWow,#rsX .ckDone.burnt .ckWow{color:#d9483a}
#ckX .ckBtns .toss,#rsX .ckBtns .toss{background:#f2e2c4} #ckX .ckBtns .again,#rsX .ckBtns .again{background:linear-gradient(180deg,#9ff08a,#3fae5a);color:#fff;text-shadow:0 1px 0 #2e7a2c}
@media (min-width:600px) and (min-height:760px){ #ckX .ckC,#rsX .ckC{width:460px} #ckX .ckStage,#rsX .ckStage{height:300px} #ckX .ckVerb b,#rsX .ckVerb b{font-size:60px} #ckX .ckIng,#rsX .ckIng{font-size:66px} }
/* (v763) 📱 가로로 눕힌 휴대폰(높이 320~600) — 창 아래(요리 단추 · 「여기서 요리하기」)가 화면 밖으로 잘리고 밀 수도 없던 것 → 창은 밀어 보기 · 요리할 때는 왼쪽 설명 + 오른쪽 요리판 */
#ckX .ckC,#rsX .ckC{overflow-x:hidden;overflow-y:auto;touch-action:pan-y;-webkit-overflow-scrolling:touch}
#ckX .ckC.pl{overflow:hidden;touch-action:none}
@media (max-height:600px) and (min-width:520px){ #ckX .ckC,#rsX .ckC{width:min(560px,94vw);max-height:96vh}
 #ckX .ckC.pl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,340px);grid-template-rows:auto auto auto auto 1fr;column-gap:12px;width:min(700px,96vw);padding:10px 12px}
 #ckX .ckC.pl .ckStage{grid-column:2;grid-row:1 / span 5;height:min(250px,calc(96vh - 30px));align-self:center} #ckX .ckC.pl .ckVerb b{font-size:38px} #ckX .ckC.pl .ckVerb b.v-put{font-size:21px} #ckX .ckC.pl .ckDots{margin-top:6px;flex-wrap:wrap}
 #ckX .ckC.pl .ckPills{margin:8px 0 2px} #ckX .ckC.pl .ckHint{margin:4px 0 0} }
@media (prefers-reduced-motion: reduce){ #ckX .ckCheer,#rsX .ckCheer{animation:none} #ckX .ckSmoke,#rsX .ckSmoke{animation:none;opacity:.6} #ckX .ckIng.tg::after,#rsX .ckIng.tg::after,#ckX .pan.sz .fl,#rsX .pan.sz .fl,#ckX .ckDone .big,#rsX .ckDone .big,#ckX .ckStars span.on,#rsX .ckStars span.on,#ckX .ckOpts button.r,#rsX .ckOpts button.r,#ckX .ckOpts button.w,#rsX .ckOpts button.w{animation:none!important} #ckX .cake,#rsX .cake{transition:none} }`;
  document.head.appendChild(st);
  const box=document.createElement("div"); box.id="ckX"; box.innerHTML='<div class="ckC" id="ckC"></div>'; document.body.appendChild(box);
  const rbox=document.createElement("div"); rbox.id="rsX"; rbox.innerHTML='<div class="ckC rsC" id="rsC"></div>'; document.body.appendChild(rbox);
  let tok=0, raf=0, R=null, steps=[], si=0, scores=[], lm=0;
  const alive=t=>t===tok && box.classList.contains("on");
  function close(quit){ tok++; cancelAnimationFrame(raf); box.classList.remove("on"); if(quit) toast("🍳 요리를 그만뒀어요 — 재료는 그대로예요", 1600); }
  function pop(stage, x, y, t){ const p=document.createElement("div"); p.className="ckPop"; p.style.left=x+"px"; p.style.top=y+"px"; p.textContent=t; stage.appendChild(p); setTimeout(()=>p.remove(), 650); }
  function spark(el, n){ if(RM) return; const r=el.getBoundingClientRect(), c=$("ckC").getBoundingClientRect(); for(let i=0;i<(n||6);i++){ const s=document.createElement("div"); s.className="ckSpark"; s.textContent=["✨","⭐","💛"][i%3]; const a=i/(n||6)*6.28;
      s.style.left=(r.left-c.left+r.width/2-10)+"px"; s.style.top=(r.top-c.top+r.height/2-12)+"px"; s.style.setProperty("--dx", Math.cos(a)*70+"px"); s.style.setProperty("--dy", Math.sin(a)*60+"px"); $("ckC").appendChild(s); setTimeout(()=>s.remove(), 850); } }
  /* ── 🗣 감탄사 — 단계가 끝나면 말풍선 + 읽어 줌 (점수에 따라) ── */
  const CH={top:[["Wow!","우와!"],["Awesome!","멋져!"],["Perfect!","완벽해!"],["Super!","최고야!"]], mid:[["Nice!","좋아!"],["Good job!","잘했어!"],["Great!","훌륭해!"]], low:[["Oops!","앗!"],["Uh-oh!","어어!"],["Okay!","괜찮아!"]], bad:[["Oh no!","이런!"]]};
  let chI=0;
  function cheer(sc, brn){ const k=brn?"bad":sc>=.82?"top":sc>=.55?"mid":"low", L=CH[k], w=L[(chI++)%L.length], C=$("ckC"); if(!C) return w;
    const b=document.createElement("div"); b.className="ckCheer "+k; b.innerHTML='<b>'+w[0]+'</b><small>'+w[1]+'</small>'; C.appendChild(b); setTimeout(()=>b.remove(), 860);
    sayS(w[0]); try{ if(!brn && k!=="low") SND.sparkle(); }catch(_){} return w; }
  function smoke(el, n){ for(let i=0;i<(n||3);i++){ const s=document.createElement("span"); s.className="ckSmoke"; s.textContent="💨"; s.style.left=(30+i*20)+"%"; s.style.top="30%"; s.style.animationDelay=(i*.35)+"s"; el.appendChild(s); } }
  /* ── 화면 틀 ── */
  function frame(title, cls, hint, sayT){ const C=$("ckC"), e=MAT[R.id].e; C.classList.add("pl");
    C.innerHTML='<div class="ckH"><span class="ckDish">'+e+' '+esc(R.id)+'</span><button class="ckX" id="ckQ" aria-label="그만하기">✕</button></div>'
      +'<div class="ckPills">'+steps.map((s,i)=>'<span class="'+(i<si?'ok':i===si?'now':'')+'">'+(i+1)+' '+(s.k==="put"?"Put in":cap(s.k))+(i<si?' ✓':'')+'</span>').join("")+'</div>'
      +'<div class="ckVerb"><b class="v-'+cls+'">'+title+'</b><button class="ckSay" id="ckSay" aria-label="다시 듣기">🔊</button></div><div class="ckHint">'+hint+'</div><div class="ckStage" id="ckStage"></div><div class="ckDots" id="ckDots"></div>';
    $("ckQ").onclick=()=>close(true); $("ckSay").onclick=()=>sayS(sayT); sayS(sayT); return $("ckStage"); }
  function dots(n, k){ const d=$("ckDots"); if(d) d.innerHTML=Array.from({length:n},(_,i)=>'<i class="'+(i<k?'on':'')+'"></i>').join(""); }
  const ingsOf=r=>Object.keys(r.need).filter(n=>n!=="salt");
  /* ── 0 재료 듣기 (예전 「Put in the X!」) ── */
  function stPut(n, done){ const t=tok, nm=enOf(n), stage=frame('"Put in the '+esc(nm)+'!"', "put", "잘 듣고 맞는 재료를 눌러요", "Put in the "+nm);
    const pool=Object.keys(MAT).filter(x=>MAT[x].e && !MAT[x].food && !MAT[x].ore && !/seeds|stone|branch|wood|pet food/.test(x)); const opts=[[nm, icOf(n)]]; let g=0;
    while(opts.length<4 && g++<120){ const x=pool[Math.floor(Math.random()*pool.length)]; if(x!==nm && !opts.some(o=>o[0]===x || o[1]===MAT[x].e)) opts.push([x, MAT[x].e]); } opts.sort(()=>Math.random()-.5);
    stage.innerHTML='<div class="ckOpts">'+opts.map(o=>'<button data-w="'+esc(o[0])+'" aria-label="'+esc(o[0])+'">'+o[1]+'</button>').join("")+'</div>'; let lock=false;
    stage.onclick=e=>{ const b=e.target.closest("[data-w]"); if(!b || lock || !alive(t)) return;
      if(b.dataset.w===nm){ lock=true; b.classList.add("r"); snd("pop"); spark(b,5); setTimeout(()=>{ if(alive(t)) done(1); }, 520); }
      else { lm++; b.classList.add("w"); snd("snap"); sayS(nm); setTimeout(()=>b.classList.remove("w"), 400); } }; }
  /* ── 1 Chop — 반짝이는 동그라미를 톡 (6번) ── */
  function stChop(done){ const t=tok, stage=frame(VB.chop[0], "chop", VB.chop[1], "chop"), I=ingsOf(R).slice(0,3); while(I.length<3) I.push(I[0]||"carrot");
    stage.innerHTML='<div class="board"></div>'; const P=[[22,58],[50,40],[78,60]], els=I.map((n,i)=>{ const d=document.createElement("div"); d.className="ckIng"; d.innerHTML=icOf(n); d.style.left=P[i][0]+"%"; d.style.top=P[i][1]+"%"; stage.appendChild(d); return d; });
    const N=6; let k=0, miss=0, cur=-1, t0=performance.now(); dots(N,0);
    const next=()=>{ els.forEach(e=>e.classList.remove("tg")); let j; do{ j=Math.floor(Math.random()*els.length); }while(j===cur && els.length>1); cur=j; els[j].classList.add("tg"); };
    next();
    stage.onpointerdown=e=>{ if(!alive(t)) return; const hit=e.target.closest(".ckIng"); const r=stage.getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top;
      if(hit && hit===els[cur]){ k++; snd("click"); try{ navigator.vibrate&&navigator.vibrate(8); }catch(_){} hit.classList.add("hit"); setTimeout(()=>hit.classList.remove("hit"),110);
        const s=document.createElement("div"); s.className="ckSlice"; s.style.left=hit.style.left; s.style.top=hit.style.top; stage.appendChild(s); setTimeout(()=>s.remove(),380); pop(stage, x, y-10, "Chop!"); dots(N,k);
        if(k>=N){ els.forEach(e=>e.classList.remove("tg")); const sec=(performance.now()-t0)/1000, sc=Math.max(.35, Math.min(1, 1-(sec-4)/8) - Math.min(.3, miss*.05)); snd("win"); spark(stage,6); setTimeout(()=>{ if(alive(t)) done(sc); }, 450); } else next(); }
      else { miss++; } }; }
  /* ── 2 Mix — 그릇을 빠르게 톡톡 (12번) ── */
  function stMix(done){ const t=tok, stage=frame(VB.mix[0], "mix", VB.mix[1], "mix"), I=ingsOf(R).slice(0,2);
    stage.innerHTML='<div class="ring" id="ckN">0 / 12</div><div class="whisk" id="ckW">🥄</div><div class="bowl"><div class="mx">'+I.map(icOf).join("")+'</div></div>';
    const N=12; let k=0, t0=0; dots(0,0);
    stage.onpointerdown=e=>{ if(!alive(t) || k>=N) return; if(!t0) t0=performance.now(); k++; snd("click"); const w=$("ckW"); if(w && !RM) w.style.transform="translateX(-50%) rotate("+(k%2?-28:28)+"deg)"; $("ckN").textContent=k+" / "+N;
      const r=stage.getBoundingClientRect(); if(k%3===0) pop(stage, e.clientX-r.left, e.clientY-r.top-10, "Mix!");
      if(k>=N){ const sec=(performance.now()-t0)/1000, sc=Math.max(.35, Math.min(1, 1-(sec-3.2)/7)); snd("win"); spark(stage,6); setTimeout(()=>{ if(alive(t)) done(sc); }, 450); } }; }
  /* ── 3 Stir — 냄비 안을 빙글빙글 (3바퀴) ── */
  function stStir(done){ const t=tok, stage=frame(VB.stir[0], "stir", VB.stir[1], "stir"), I=ingsOf(R).slice(0,3);
    stage.innerHTML='<div class="ring" id="ckN">0 / 3</div><div class="pot" id="ckPot"><div class="sp" id="ckSp"></div>'+I.map((n,i)=>'<span class="fl" data-i="'+i+'" style="left:'+(50+Math.cos(i*2.1)*26)+'%;top:'+(50+Math.sin(i*2.1)*26)+'%">'+icOf(n)+'</span>').join("")+'</div>'
      +'<svg class="ckArc" viewBox="0 0 230 230" aria-hidden="true"><path d="M115 12 A103 103 0 1 1 26 66" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="4 12" stroke-linecap="round" opacity=".8"/><path d="M26 66 l-4 -22 M26 66 l20 -10" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".8"/></svg>';
    const N=3; let acc=0, la=null, t0=0, down=false, ph=0; dots(0,0);
    const ang=e=>{ const p=$("ckPot").getBoundingClientRect(); return Math.atan2(e.clientY-(p.top+p.height/2), e.clientX-(p.left+p.width/2)); };
    const spin=()=>{ const sp=$("ckSp"); if(sp) sp.style.transform="rotate("+(acc*57.3+90)+"deg)"; stage.querySelectorAll(".fl").forEach((f,i)=>{ const a=i*2.1+acc*.8; f.style.left=(50+Math.cos(a)*26)+"%"; f.style.top=(50+Math.sin(a)*26)+"%"; }); };
    stage.onpointerdown=e=>{ if(!alive(t)) return; down=true; la=ang(e); if(!t0) t0=performance.now(); try{ stage.setPointerCapture(e.pointerId); }catch(_){} };
    stage.onpointermove=e=>{ if(!down || !alive(t) || acc>=N*6.283) return; const a=ang(e); let d=a-la; if(d>Math.PI) d-=6.283; if(d<-Math.PI) d+=6.283; la=a; acc+=Math.abs(d)*.92; spin();
      const turns=Math.floor(acc/6.283); if(turns>ph){ ph=turns; snd("pop"); const r=stage.getBoundingClientRect(); pop(stage, r.width/2, 40, "Stir! "+Math.min(turns,N)); dots(N, Math.min(turns,N)); $("ckN").textContent=Math.min(turns,N)+" / "+N; }
      if(acc>=N*6.283){ down=false; const sec=(performance.now()-t0)/1000, sc=Math.max(.35, Math.min(1, 1-(sec-4.5)/9)); snd("win"); spark(stage,6); setTimeout(()=>{ if(alive(t)) done(sc); }, 450); } };
    stage.onpointerup=stage.onpointercancel=()=>{ down=false; };
    /* 끌기가 어려운 아이 — 톡 눌러도 반 바퀴의 1/4 (느리지만 끝남) */
    stage.addEventListener("click", ()=>{ if(!alive(t) || acc>=N*6.283 || down) return; if(!t0) t0=performance.now(); la=null; acc+=1.2; spin(); const turns=Math.floor(acc/6.283); if(turns>ph){ ph=turns; snd("pop"); dots(N, Math.min(turns,N)); $("ckN").textContent=Math.min(turns,N)+" / "+N; }
      if(acc>=N*6.283){ const sec=(performance.now()-t0)/1000, sc=Math.max(.35, Math.min(1, 1-(sec-4.5)/9)); snd("win"); setTimeout(()=>{ if(alive(t)) done(sc); }, 450); } }); }
  /* ── 4 Fry — 꾹 누르면 불이 세짐 · 초록 칸에서 익음 · 빨강 = 타요 ── */
  function stFry(done){ const t=tok, stage=frame(VB.fry[0], "fry", VB.fry[1], "fry"), I=ingsOf(R).slice(0,2);
    stage.innerHTML='<div class="cprog"><b id="ckPg"></b></div><div class="pan" id="ckPan">'+I.map((n,i)=>'<span class="fl" style="left:'+(36+i*30)+'%;top:48%">'+icOf(n)+'</span>').join("")+'</div>'
      +'<div class="heatL"><span>💧 약불</span><span>🔥 타요!</span></div><div class="heat"><i id="ckHt"></i></div><button class="hold" id="ckHold">🔥 꾹 누르기</button>';
    let h=0, pg=0, burn=0, hold=false, last=performance.now(), t0=last, fin=false, lastPop=0; dots(0,0);
    const B=$("ckHold"), on=v=>e=>{ if(!alive(t)) return; e.preventDefault(); hold=v; B.classList.toggle("dn", v); };
    B.onpointerdown=on(true); B.onpointerup=B.onpointercancel=B.onpointerleave=on(false);
    $("ckPan").onpointerdown=on(true); $("ckPan").onpointerup=$("ckPan").onpointercancel=on(false);
    const loop=now=>{ if(!alive(t) || fin) return; const dt=Math.min(.05,(now-last)/1000); last=now;
      h=Math.max(0, Math.min(1, h+(hold?.5:-.38)*dt)); const ht=$("ckHt"); if(ht) ht.style.left=(h*100)+"%";
      const green=h>=.45 && h<=.75, red=h>.75; $("ckPan").classList.toggle("sz", green||red);
      if(green){ pg+=dt/2.4; if(now-lastPop>700){ lastPop=now; snd("nib"); } } if(red){ burn+=dt; pg+=dt/4; if(now-lastPop>500){ lastPop=now; const r=stage.getBoundingClientRect(); pop(stage, r.width*.8, r.height*.55, burn>.8?"Burning!":"Too hot!"); try{ navigator.vibrate&&navigator.vibrate(15); }catch(_){} } }
      if(burn>=1.6){ fin=true; hold=false; const pn=$("ckPan"); if(pn){ pn.classList.add("burn"); pn.classList.remove("sz"); smoke(pn,3); } snd("snap"); setTimeout(()=>{ if(alive(t)) done(.15, true); }, 1100); return; }   /* (v747b) 빨간 칸에 1.6초 = 🔥 탐 */
      const pb=$("ckPg"); if(pb) pb.style.width=Math.min(100,pg*100)+"%";
      if(pg>=1){ fin=true; hold=false; const sec=(now-t0)/1000, sc=Math.max(.35, Math.min(1, 1-Math.min(.55, burn*.45)-Math.max(0,(sec-5)/14))); snd("win"); spark(stage,6); setTimeout(()=>{ if(alive(t)) done(sc); }, 450); return; }
      raf=requestAnimationFrame(loop); };
    raf=requestAnimationFrame(loop); }
  /* ── 5 Flip — 바늘이 초록 칸에 오면 톡 (2번) ── */
  function stFlip(done){ const t=tok, stage=frame(VB.flip[0], "flip", VB.flip[1], "flip"); const e=MAT[R.id].e;
    stage.innerHTML='<div class="pan" style="top:44%"></div><div class="cake" id="ckCk">'+e+'</div><div class="gauge"><i id="ckNd"></i></div><button class="bigT" id="ckT">Flip!</button>';
    const N=2; let k=0, sc=0, p=0, last=performance.now(), wait=0, rot=0, miss2=0; dots(N,0);
    const loop=now=>{ if(!alive(t)) return; const dt=Math.min(.05,(now-last)/1000); last=now; if(wait<=0){ p+=dt/2; } else wait-=dt;   /* (v747b) 두 번 다 놓치면 타니까 — 바늘 조금 느리게 · 초록 칸 넓게 */ const x=.5-.5*Math.cos(p*Math.PI*2); const nd=$("ckNd"); if(nd) nd.style.left=(x*100)+"%"; raf=requestAnimationFrame(loop); };
    raf=requestAnimationFrame(loop);
    $("ckT").onclick=()=>{ if(!alive(t) || wait>0 || k>=N) return; const x=.5-.5*Math.cos(p*Math.PI*2), d=Math.abs(x-.5), s=d<=.09?1:d<=.14?.65:.3; sc+=s; k++; wait=.55; dots(N,k);
      const ck=$("ckCk"); rot+=360; if(ck && !RM) ck.style.transform="translate(-50%,-50%) translateY(-60px) rotate("+rot+"deg)"; setTimeout(()=>{ if(ck) ck.style.transform="translate(-50%,-50%) rotate("+rot+"deg)"; }, 260);
      const r=stage.getBoundingClientRect(); pop(stage, r.width/2, r.height*.25, s>=1?"Perfect!":s>.5?"Good!":"Oops!"); snd(s>=1?"pop":"click"); try{ navigator.vibrate&&navigator.vibrate(10); }catch(_){}
      if(s<.5) miss2++;
      if(k>=N){ const brn=miss2>=N; setTimeout(()=>{ if(!alive(t)) return; if(brn){ const ck=$("ckCk"); if(ck){ ck.classList.add("ckBurn"); smoke(stage,3); } snd("snap"); setTimeout(()=>{ if(alive(t)) done(.15, true); }, 900); return; }   /* (v747b) 두 번 다 놓침 = 한쪽만 익어 탐 */
        snd("win"); spark(stage,6); setTimeout(()=>{ if(alive(t)) done(Math.max(.35, sc/N)); }, 300); }, 500); } }; }
  /* ── 6 Bake — 오븐 온도가 올라감 · 초록 칸에서 멈춰! ── */
  function stBake(done){ const t=tok, stage=frame(VB.bake[0], "bake", VB.bake[1], "bake"); const e=MAT[R.id].e;
    stage.innerHTML='<div class="oven"><div class="w" id="ckOv">'+e+'</div></div><div class="gauge bk"><i id="ckNd"></i></div><button class="bigT" id="ckT">Stop!</button>';
    let x=0, last=performance.now(), fin=false; dots(0,0);
    const end=(s,brn)=>{ fin=true; const r=stage.getBoundingClientRect(); pop(stage, r.width/2, r.height*.2, brn?"Burnt!":s>=1?"Perfect!":s>.5?"Good!":"Oops!"); snd(brn?"snap":s>=1?"pop":"click");
      if(brn){ const ov=$("ckOv"); if(ov){ ov.classList.add("burn"); ov.style.background="#2a120c"; smoke(ov.parentNode,3); } setTimeout(()=>{ if(alive(t)) done(.15, true); }, 1100); return; }   /* (v747b) 빨간 칸 = 🔥 탐 */
      setTimeout(()=>{ if(!alive(t)) return; snd("win"); spark(stage,6); setTimeout(()=>{ if(alive(t)) done(s); }, 300); }, 450); };
    const loop=now=>{ if(!alive(t) || fin) return; const dt=Math.min(.05,(now-last)/1000); last=now; x+=dt/(x<.55?2.0:3.2); const nd=$("ckNd"); if(nd) nd.style.left=Math.min(100,x*100)+"%";
      const ov=$("ckOv"); if(ov) ov.style.background=x<.62?"#3b2433":x<.86?"#c2571a":"#7a1a10"; if(x>=1){ end(.15, true); return; } raf=requestAnimationFrame(loop); };
    raf=requestAnimationFrame(loop);
    $("ckT").onclick=()=>{ if(!alive(t) || fin) return; if(x>.86){ end(.15, true); return; } const d=x>=.62 && x<=.82 ? 0 : Math.min(Math.abs(x-.62), Math.abs(x-.82)); end(d===0?1:d<=.04?.65:.35); }; }
  const RUN={chop:stChop, mix:stMix, stir:stStir, fry:stFry, flip:stFlip, bake:stBake};
  /* ── 놀이 시작 ── */
  let burnt=false;
  function play(r){ if(!r) return; tok++; R=r; si=0; scores=[]; lm=0; burnt=false;
    const ear=Object.keys(r.need).filter(n=>n!=="🐟" && n!=="salt").slice(0,2);
    steps=ear.map(n=>({k:"put", n})).concat((r.v||["mix"]).map(v=>({k:v})));
    box.classList.add("on"); next(); }
  function next(){ if(!box.classList.contains("on")) return; const s=steps[si]; if(!s){ finish(); return; }
    const t=tok, done=(sc, brn)=>{ if(!alive(t)) return; if(s.k==="put"){ si++; next(); return; } scores.push(sc); if(brn) burnt=true;
      cheer(sc, brn); setTimeout(()=>{ if(!alive(t)) return; si++; if(burnt){ finish(); return; } next(); }, 850); };   /* (v747b) 감탄사 1초 · 타면 바로 끝 */
    if(s.k==="put") stPut(s.n, done); else RUN[s.k](done); }
  function stars(){ const av=scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : .7, v=av-Math.min(.3, lm*.08); return v>=.8?3:v>=.5?2:1; }
  function finish(){ const t=tok, sN=stars(), id=R.id, e=MAT[id].e; let ok=false;
    if(burnt){ burntDone(); return; }
    make.st=sN; make.quiet=1; try{ ok=make("cook", id); }finally{ make.st=0; make.quiet=0; }
    if(!ok){ close(false); return; }
    const cd=store("hyeng_proto_cookdex")||{}, first=!cd[id]; cd[id]={n:((cd[id]||{}).n|0)+1, b:Math.max(sN, (cd[id]||{}).b|0)}; store("hyeng_proto_cookdex", cd);
    let bonus=0; if(first){ bonus=10; try{ TECO.addCoin(bonus); }catch(_){} }
    const nDex=COOK.filter(x=>cd[x.id]).length, title=(sN===3?"Perfect ":sN===2?"Good ":"Nice ")+id+"!", mins=[10,10,15,20][sN], wow=[null,["Okay!","괜찮아!"],["Yummy!","냠냠 맛있겠다!"],["Wow!","우와!"]][sN];
    try{ emote(hero,"😋"); }catch(_){}
    $("ckC").classList.remove("pl"); $("ckC").scrollTop=0; $("ckC").innerHTML='<div class="ckH"><span class="ckDish">'+e+' '+esc(id)+'</span><button class="ckX" id="ckQ" aria-label="닫기">✕</button></div><div class="ckDone"><div class="big" id="ckBig">'+e+'</div>'
      +'<div class="ckWow">'+wow[0]+'<small>'+wow[1]+'</small></div><div class="ckStars">'+[1,2,3].map(i=>'<span class="'+(i<=sN?'on':'')+'" style="animation-delay:'+(.25+i*.18)+'s">★</span>').join("")+'</div><div class="ckTitle">'+esc(title)+'</div>'
      +'<div class="ckList">😋 먹으면 🍀 lucky <b>'+mins+'분</b><br>🪙 팔면 약 <b>'+matP(id)+'</b> (★ 많을수록 비싸요)'+(sN<3?'<br><small style="color:#8a6a4a">💡 빠르고 정확하게 하면 ★★★</small>':'')+'</div>'
      +(first?'<div class="ckNew">📖 새 요리! 요리 도감 <b>'+nDex+' / '+COOK.length+'</b> · 첫 요리 🪙 +'+bonus+'</div>':'')
      +'<div class="ckBtns"><button class="eat" id="ckEat">😋 먹기</button><button class="bag" id="ckBag">🎒 가방에</button></div></div>';
    sayS(wow[0]+" "+title); try{ SND[sN===3?"big":"win"](); }catch(_){} setTimeout(()=>{ const b=$("ckBig"); if(b && alive(t)) spark(b, sN*3); }, 600);
    $("ckQ").onclick=$("ckBag").onclick=()=>{ close(false); toast(e+" <b>"+esc(id)+"</b> "+starS(sN)+" → 🎒", 1600); };
    $("ckEat").onclick=()=>{ close(false); try{ eatFood(id); }catch(_){} };
    try{ if(window.ISLE && ISLE.ON && place===PL.isle) tEv("cook_isle"); }catch(_){} }
  /* 🔥 탄 요리 — 재료는 쓰고 「burnt food」 하나 · 도감·첫 요리 🪙·할 일은 안 셈 */
  function burntDone(){ const id=R.id, e=MAT[id].e; let ok=false;
    make.burnt=1; make.quiet=1; try{ ok=make("cook", id); }finally{ make.burnt=0; make.quiet=0; }
    if(!ok){ close(false); return; }
    try{ emote(hero,"😵"); }catch(_){} try{ const cd=store("hyeng_proto_cookdex")||{}; cd._burnt=(cd._burnt|0)+1; store("hyeng_proto_cookdex", cd); }catch(_){}
    const again=canMake(R);
    $("ckC").classList.remove("pl"); $("ckC").scrollTop=0; $("ckC").innerHTML='<div class="ckH"><span class="ckDish">'+e+' '+esc(id)+'</span><button class="ckX" id="ckQ" aria-label="닫기">✕</button></div><div class="ckDone burnt"><div class="big" id="ckBigB" style="position:relative"><span class="ckBurn">'+e+'</span></div>'
      +'<div class="ckWow">Oh no!<small>이런!</small></div><div class="ckTitle">Burnt '+esc(id)+'!</div>'
      +'<div class="ckList">🔥 너무 오래 익혀서 <b>탔어요</b> — 재료는 썼어요<br>'+icOf("burnt food")+' <b>burnt food</b> 가 나왔어요 (먹어도 🍀 없어요 · 팔면 🪙1)<br><small style="color:#8a6a4a">💡 Fry · Bake 는 빨간 칸을 피하고 · Flip 은 초록 칸에서 톡!</small></div>'
      +'<div class="ckBtns">'+(again?'<button class="again" id="ckAgain">🔁 다시</button>':'')+'<button class="toss" id="ckToss">🗑 버리기</button><button class="bag" id="ckBag">🎒 가방에</button></div></div>';
    const bb=$("ckBigB"); if(bb) smoke(bb, 3);
    sayS("Oh no! Burnt "+id+"!"); try{ SND.snap(); }catch(_){}
    $("ckQ").onclick=$("ckBag").onclick=()=>{ close(false); toast(icOf("burnt food")+" burnt food → 🎒", 1500); };
    $("ckToss").onclick=()=>{ try{ if(has("burnt food",1)) addMat("burnt food",-1); }catch(_){} close(false); toast("🗑 탄 요리를 버렸어요", 1400); };
    const ag=$("ckAgain"); if(ag) ag.onclick=()=>{ try{ if(typeof cookFits==="function" && !cookFits(R, R.id)){ fullMsg(); return; } }catch(_){} play(R); }; }
  /* ═════════ 🍳 Rosa 식당 — 하루 주문 3개 ═════════ */
  const WHO=[["Tom","🧒"],["Lily","👧"],["Finn","🧔"],["Sam","👦"],["Joe","👴"],["Mia","👩"],["Leo","🧑"],["Max","🧰"]];
  const GIFT=[["bait",3,"🪱"],["rice seeds",2],["onion seeds",2],["cabbage seeds",1],["chili seeds",2],["bean seeds",2],["egg",2],["milk",2],["honey",1],["cucumber seeds",2]];
  const RS=()=>{ const s=store("hyeng_proto_rosa")||{}; const d=dayKey(); if(s.d!==d){ s.d=d; s.done=[0,0,0]; } s.h=s.h|0; return s; };
  function orders(){ const d=dayKey(), pool=COOK.filter(r=>!cookLocked(r) && r.id!=="honey tea"), used={}, out=[];
    for(let i=0;i<3;i++){ let r=null, g=0; while(g++<20){ const c=pool[Math.floor(hashf("ord|"+d+"|"+i+"|"+g)*pool.length)]; if(!used[c.id]){ r=c; break; } } if(!r) r=pool[i]; used[r.id]=1;
      const w=WHO[Math.floor(hashf("ordw|"+d+"|"+i)*WHO.length)], min=i===0?1:i===1?2:(hashf("ords|"+d)<.5?2:3), g2=GIFT[Math.floor(hashf("ordg|"+d+"|"+i)*GIFT.length)];
      out.push({i, who:w, id:r.id, min, coin:Math.round(MAT[r.id].p*2.5+8*min), gift:g2}); }
    return out; }
  const can=o=>(mats[o.id]|0)>0 && dqArr(o.id).some(v=>v>=o.min);
  const giftT=g=>(g[0]==="bait"?"🪱":matE(g[0].replace(/ seeds$/,"")))+" "+g[0]+" "+g[1];
  function openRest(){ drawRest(); rbox.classList.add("on"); sayS("Can you help me cook today?"); }
  function drawRest(){ const s=RS(), L=orders(), nx=COOK.filter(r=>r.heart && r.heart>s.h).sort((a,b)=>a.heart-b.heart)[0];
    $("rsC").innerHTML='<div class="rsHd"><b>🍳 Rosa 식당</b><em>❤️ '+s.h+'</em><button class="ckX" id="rsQ" aria-label="닫기">✕</button></div>'
      +'<div class="rsSay"><i>👩‍🍳</i><span><b>"Can you help me cook today?"</b><small>오늘 요리 도와줄래? · 주문한 요리를 가방에 담아 와요</small></span><button class="ckSay" id="rsSay" aria-label="다시 듣기">🔊</button></div>'
      +L.map(o=>{ const dn=s.done[o.i], c=can(o); return '<div class="rsO'+(dn?' done':'')+'"><span class="who">'+o.who[1]+'</span><span class="d"><b>'+esc(o.who[0])+' · '+MAT[o.id].e+' '+esc(o.id)+'</b><small><u>'+starS(o.min)+'</u> 이상 · 🪙 '+o.coin+' · '+giftT(o.gift)+'</small></span>'
        +(dn?'<button disabled>✅ 끝</button>':c?'<button class="on" data-give="'+o.i+'">주기</button>':'<button data-cook="'+o.i+'">🍳 요리</button>')+'</div>'; }).join("")
      +'<div class="rsFt">'+(nx?'❤️ '+nx.heart+' 이 되면 Rosa 가 '+MAT[nx.id].e+' <b>'+esc(nx.id)+'</b> 를 가르쳐 줘요':'❤️ Rosa 의 비밀 요리를 다 배웠어요!')+' · 주문은 날마다 바뀌어요</div>'
      +'<button class="rsGo" id="rsGo">🍳 여기서 요리하기</button>';
    $("rsQ").onclick=()=>rbox.classList.remove("on"); $("rsSay").onclick=()=>sayS("Can you help me cook today?");
    $("rsGo").onclick=()=>{ rbox.classList.remove("on"); openCraft("cook"); };
    $("rsC").querySelectorAll("[data-cook]").forEach(b=>b.onclick=()=>{ const o=L[+b.dataset.cook]; rbox.classList.remove("on"); openCraft("cook"); toast("🍳 "+MAT[o.id].e+" <b>"+esc(o.id)+"</b> "+starS(o.min)+" 이상을 만들어요", 2200); });
    $("rsC").querySelectorAll("[data-give]").forEach(b=>b.onclick=()=>give(L[+b.dataset.give])); }
  function give(o){ const s=RS(); if(s.done[o.i] || !can(o)) return; const g=o.gift;
    if(g[0]!=="bait" && typeof canAdd==="function" && !canAdd(g[0], g[1])){ fullMsg(); return; }
    const sv=dqTake(o.id, o.min); if(!sv) return; addMat(o.id, -1);
    try{ TECO.addCoin(o.coin); }catch(_){} if(g[0]==="bait"){ try{ setBait(bait+g[1]); }catch(_){} } else addMat(g[0], g[1]); try{ saveBag(); updBagBtn(); }catch(_){}
    s.done[o.i]=1; const h0=s.h; s.h=h0+1; store("hyeng_proto_rosa", s); try{ tEv("order"); }catch(_){}
    const un=COOK.find(r=>r.heart && r.heart>h0 && r.heart<=s.h);
    sayS("Thank you, "+o.who[0]+" will love it!"); try{ SND.win(); emote(hero,"❤️"); }catch(_){}
    toast(o.who[1]+" <b>"+esc(o.who[0])+"</b>: \"Yummy! Thank you!\"<br>🪙 +"+o.coin+" · "+giftT(g)+" · Rosa ❤️ "+s.h, 2600);
    if(un) setTimeout(()=>{ try{ SND.big(); }catch(_){} sayS(un.id); info('<div class="iBig">'+MAT[un.id].e+'</div><b>Rosa 가 새 요리를 가르쳐 줬어요!</b><br><span style="font:900 20px var(--en)">'+esc(un.id)+'</span><br><small>'+Object.keys(un.need).map(n=>icOf(n)+" "+n).join(" · ")+'</small>', "만들어 볼래요!", null); }, 1400);
    drawRest(); }
  /* ═════════ 🍄 줍기 — 호수 섬 (isle.js 가 자리를 만듦) ═════════ */
  const FG={mushroom:{n:2, ic:"🍄", t:"버섯 줍기", en:"mushroom"}, honey:{n:1, ic:"🍯", t:"꿀 따기", en:"honey"}, chestnut:{n:2, ic:"🌰", t:"밤 줍기", en:"chestnut", mon:[9,10,11]}};
  function fgState(){ const s=store("hyeng_proto_forage")||{}, d=dayKey(); if(s.d!==d) return {d, got:{}}; s.got=s.got||{}; return s; }
  const fgReady=k=>{ const F=FG[k]; if(!F) return false; if(F.mon && F.mon.indexOf(kMon())<0) return false; return !fgState().got[k]; };
  function forage(k){ const F=FG[k]; if(!F) return; const s=fgState();
    if(F.mon && F.mon.indexOf(kMon())<0){ toast("🌰 밤은 <b>가을(9~11월)</b>에 열려요 — 그때 다시 와요", 2200); return; }
    if(s.got[k]){ toast(F.ic+" 오늘은 다 주웠어요 — 내일 또 생겨요", 1800); return; }
    if(typeof canAdd==="function" && !canAdd(k, F.n)){ fullMsg(); return; }
    s.got[k]=1; store("hyeng_proto_forage", s); addMat(k, F.n); try{ act("pick"); emote(hero, F.ic); SND.pop(); }catch(_){} sayS(F.en);
    toast(F.ic+" <b>"+F.en+"</b> +"+F.n+" → 🎒<br><small>요리 재료예요 · 내일 또 생겨요</small>", 2000); try{ tEv("forage"); }catch(_){} try{ if(window.ISLE && ISLE.fgDraw) ISLE.fgDraw(); }catch(_){} }
  return {play, close, openRest, drawRest, orders, give, forage, fgReady, FG, cheer, stars:()=>stars(), _s:()=>({steps, si, scores, lm, R, burnt})};
})();
window.COOKX=COOKX;
