/* ═════════ 🍉 과일 합치기 — 🎡 놀이 섬 과일 가게
   (v636) 사용자: 「2번은 그 게임 안에 랭킹 이번 주 · 이번 달 · 전체 랭킹 이런 식으로 나와야 해 — 형광판 같은 느낌으로」
   · 위에서 과일을 떨어뜨리면 같은 과일끼리 닿아 다음 과일로 합쳐짐 (체리 → … → 수박 11단계 · 수박 둘이면 펑! 큰 점수)
   · 합쳐질 때 과일 영어 이름이 뿅 (처음 만든 과일은 소리로도) — 그림 = 우리가 그린 웃는 과일 (캔버스)
   · 선 위로 과일이 2.5초 넘게 있으면 끝
   · 📟 형광판(LED) 랭킹: 이번 주 · 이번 달 · 전체 (탭 · 저절로 돌아감) — 시작 화면과 게임 중 둘 다
     서버 /hy/day/frW<해><주>/<코드> · /hy/day/frM<해월>/<코드> · /hy/day/frA/<코드> = {n, s, at} (내 기록이 오를 때만 씀)
   · 상: MG 공통 하루 3판 🪙 (점수 300 / 800 / 1500 넘으면 5 / 7 / 9 · 그 밑 3)
   시험 손잡이: MG.run.B(과일) · .score · .over · .aim(x) · .drop() · .bot · .fast · .board · .tab(k) · .phase · .ready · .lb */
/* (v777) 🧩 옛 화면 + 새 게임 파일 섞임 막기 — 마을에 있는 동안 새 버전이 깔리면 옛 mg-core 가 새 게임 파일을 받음(볼링이 「안 열렸어요」만 되풀이) → 마을을 한 번 새로 엶 (1분에 한 번만 · 새 mg-core 는 MG.fresh 가 있음) */
(function(){ try{ if(!window.MG || MG.fresh) return; var t=+sessionStorage.getItem("hy_rl")||0; if(Date.now()-t<60000) return; sessionStorage.setItem("hy_rl", String(Date.now())); location.reload(); }catch(e){} })();
(function(){
"use strict";
if(!window.MG) return;
const FR=[ /* 이름 · 뜻 · 반지름(상자 600 기준) · 색 · 진한 색 */
  ["cherry","체리",22,"#e8344e","#a8132e"],["strawberry","딸기",30,"#ff4d5e","#c62238"],["grape","포도",40,"#9466ee","#5d34b0"],["lemon","레몬",50,"#ffd84a","#d9a90f"],["orange","오렌지",61,"#ff9a3d","#d8641a"],
  ["apple","사과",74,"#f2453d","#b31f1a"],["pear","배",88,"#cfe063","#93a52a"],["peach","복숭아",102,"#ffb19a","#e57a69"],["pineapple","파인애플",118,"#f6c63b","#c48d12"],["melon","멜론",136,"#b8e27c","#6fae3a"],["watermelon","수박",158,"#38b25a","#1d6e35"]];
const EMO=["🍒","🍓","🍇","🍋","🍊","🍎","🍐","🍑","🍍","🍈","🍉"];
const PTS=[1,3,6,10,15,21,28,36,45,55,66], BW=600, BH=820, LINE=128, HOLD_Y=80, GRAV=1500;
const esc=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const st=(k,v)=>{ try{ return typeof store==="function" ? store(k,v) : (v===undefined?JSON.parse(localStorage.getItem(k)||"null"):localStorage.setItem(k,JSON.stringify(v))); }catch(e){ return null; } };
const sayW=w=>{ try{ say(w); }catch(e){} };
/* 한국 날짜 → 주 · 달 열쇠 */
function keys(ms){ const d=new Date(ms+9*3600e3), y=d.getUTCFullYear(), m=d.getUTCMonth()+1;
  const t=new Date(Date.UTC(y, d.getUTCMonth(), d.getUTCDate())), dn=(t.getUTCDay()+6)%7; t.setUTCDate(t.getUTCDate()-dn+3); const y1=new Date(Date.UTC(t.getUTCFullYear(),0,4)); const wk=1+Math.round(((t-y1)/864e5-3+((y1.getUTCDay()+6)%7))/7);
  return {W:"frW"+t.getUTCFullYear()+String(wk).padStart(2,"0"), M:"frM"+y+String(m).padStart(2,"0"), A:"frA"}; }
const TABS=[["W","이번 주"],["M","이번 달"],["A","전체"]];

/* ── 🍉 새 과일 그림 (12-22) — 사용자 「과일은 그래픽 구리고」 → 과일마다 진짜 모양 · 두 단계 그림자 · 테두리 · 살아 있는 얼굴 (반지름 100 기준) · 크기·점수·규칙은 그대로 ── */
const fruitNew=(()=>{ const INK="#3b2433";
const blob = (g, P) => { /* 부드러운 닫힌 선 */ const n = P.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.beginPath(); let s = m(P[n - 1], P[0]); g.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const e = m(P[i], P[(i + 1) % n]); g.quadraticCurveTo(P[i][0], P[i][1], e[0], e[1]); } g.closePath(); };
const star = (g, x, y, r, k) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); };   /* (v761) 빠져 있던 함수 */
const LW = 8, line = (g, w = LW, col = INK) => { g.lineWidth = w; g.lineJoin = g.lineCap = "round"; g.strokeStyle = col; g.stroke(); };
function leaf(g, x, y, l, rot, col = "#5ccf5f") { g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * .25, -l * .42, l * .8, -l * .36, l, 0); g.bezierCurveTo(l * .75, l * .3, l * .25, l * .3, 0, 0); g.closePath(); g.fillStyle = col; g.fill(); g.save(); g.clip(); g.fillStyle = "rgba(20,90,50,.28)"; g.fillRect(0, 0, l, l); g.restore(); line(g, 7); g.beginPath(); g.moveTo(l * .12, 0); g.quadraticCurveTo(l * .5, -l * .06, l * .82, -l * .01); line(g, 4, "rgba(30,100,55,.75)"); g.restore(); }
function stem(g, x0, y0, cx, cy, x1, y1, w = 13) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); line(g, w + 8); line(g, w - 2, "#9a6236"); }
/* 모양 안쪽 칠: 밑색 → 아래 그늘 → 위 밝음 → 반짝 */
function shade(g, path, base, dark, lite, extra) { path(); g.fillStyle = base; g.fill(); g.save(); path(); g.clip(); const r = g.createRadialGradient(-28, -34, 20, -6, -4, 122); r.addColorStop(0, lite); r.addColorStop(.42, base); r.addColorStop(1, base); g.fillStyle = r; g.fillRect(-140, -140, 280, 280); if (extra) extra(); g.beginPath(); g.rect(-150, -150, 300, 300); g.moveTo(84, -22); g.ellipse(-20, -22, 104, 100, 0, 0, Math.PI * 2, true); g.closePath(); g.fillStyle = dark; g.globalAlpha = .55; g.fill("evenodd"); g.globalAlpha = 1; g.beginPath(); g.ellipse(30, 78, 46, 11, -.35, 0, 7); g.fillStyle = "rgba(255,255,255,.2)"; g.fill(); g.restore(); path(); line(g); }
function gloss(g, x, y, s = 1, rot = -.6) { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.ellipse(0, 0, 21 * s, 11 * s, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-29 * s, 5 * s, 6 * s, 5 * s, 0, 0, 7); g.fill(); g.restore(); }
function face2(g, ex, y = 8, s = 1, dx = 0) { g.save(); g.translate(dx, y); g.scale(s, s); const e = 29; g.fillStyle = "rgba(255,95,125,.5)"; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 51, 20, 13, 8.5, 0, 0, 7); g.fill(); }
  for (const d of [-1, 1]) { if (ex === "s") { g.beginPath(); g.moveTo(d * e - 11 * d, -9); g.lineTo(d * e + 8 * d, 0); g.lineTo(d * e - 11 * d, 9); line(g, 6.5); } else if (ex === "h") { g.beginPath(); g.arc(d * e, 4, 11, Math.PI * 1.08, Math.PI * 1.92); line(g, 6.5); } else if (ex === "z") { g.beginPath(); g.moveTo(d * e - 10, 1); g.lineTo(d * e + 10, 1); line(g, 6); } else { const b = ex === "w" ? 1.28 : 1; g.fillStyle = INK; g.beginPath(); g.ellipse(d * e, 0, 12 * b, 15.5 * b, 0, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.ellipse(d * e - 3, -5 * b, 5.2 * b, 6.2 * b, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(d * e + 4, 6 * b, 2.2, 2.6, 0, 0, 7); g.fill(); } }
  if (ex === "w") { g.beginPath(); g.ellipse(0, 26, 8, 11, 0, 0, 7); g.fillStyle = "#7a1f38"; g.fill(); line(g, 5); } else if (ex === "s") { g.beginPath(); for (let i = 0; i < 5; i++) g.lineTo(-14 + i * 7, 24 + (i % 2 ? -4 : 4)); line(g, 5.5); } else { const M = () => { g.beginPath(); g.moveTo(-16, 15); g.quadraticCurveTo(0, 20, 16, 15); g.quadraticCurveTo(13, 37, 0, 38); g.quadraticCurveTo(-13, 37, -16, 15); g.closePath(); }; M(); g.fillStyle = "#8c2440"; g.fill(); g.save(); g.clip(); g.fillStyle = "#ff8fa3"; g.beginPath(); g.ellipse(0, 37, 11, 8, 0, 0, 7); g.fill(); g.restore(); M(); line(g, 5.5); } g.restore(); }
function fruit2(g, lv, ex = "n") {
  const C = (rx, ry = rx, x = 0, y = 0) => () => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); };
  if (lv === 0) { stem(g, -44, -14, -30, -84, 26, -112, 10); stem(g, 50, -10, 46, -70, 26, -112, 10); leaf(g, 24, -112, 60, .12); leaf(g, 24, -112, 48, 2.75); for (const [x, y, r] of [[50, 40, 52], [-42, 34, 60]]) { g.save(); g.translate(x, y); g.scale(r / 100, r / 100); shade(g, () => blob(g, [[0, -78], [44, -104], [104, -62], [102, 30], [58, 100], [0, 104], [-58, 100], [-102, 30], [-104, -62], [-44, -104]]), "#ff3558", "#9c0f3a", "#ff95a8"); g.restore(); g.save(); g.translate(x, y); g.scale(r / 100, r / 100); blob(g, [[0, -78], [44, -104], [104, -62], [102, 30], [58, 100], [0, 104], [-58, 100], [-102, 30], [-104, -62], [-44, -104]]); line(g, 13); gloss(g, -44, -46, 1.1); g.restore(); } g.save(); g.translate(-42, 36); face2(g, ex, 2, .82); g.restore(); g.save(); g.translate(50, 42); face2(g, ex === "n" ? "h" : ex, 2, .7); g.restore(); return; }
  if (lv === 1) { shade(g, () => blob(g, [[0, -80], [58, -94], [112, -52], [96, 24], [44, 92], [0, 118], [-44, 92], [-96, 24], [-112, -52], [-58, -94]]), "#ff4d58", "#b31538", "#ff949a", () => { [[-62, -30], [62, -30], [-74, 14], [74, 14], [-40, 62], [40, 62], [0, 88], [-30, -56], [30, -56]].forEach(([x, y]) => { g.save(); g.translate(x, y); g.rotate(x * .004); g.beginPath(); g.moveTo(0, -9); g.quadraticCurveTo(8, 3, 0, 8); g.quadraticCurveTo(-8, 3, 0, -9); g.fillStyle = "#ffe58a"; g.fill(); line(g, 2.6, "rgba(140,20,50,.7)"); g.restore(); }); }); for (const [a, l] of [[-2.75, 50], [-2.15, 46], [-1.0, 46], [-.4, 50], [-1.57, 44]]) leaf(g, Math.cos(a) * 8, -76 + Math.sin(a) * 4, l, a); stem(g, 0, -88, 4, -108, 14, -118, 9); gloss(g, -54, -40, .8); }
  if (lv === 2) { stem(g, 0, -70, 4, -104, 22, -122, 11); leaf(g, 12, -92, 66, -.18); const B = [[-52, -38], [52, -38], [0, -52], [-70, 14], [70, 14], [-38, 58], [38, 58], [0, 84]]; for (const [x, y] of B) { g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, 37, 0, 7); const q = g.createRadialGradient(-10, -12, 4, 0, 0, 38); q.addColorStop(0, "#d2aaff"); q.addColorStop(.5, "#9d62ff"); q.addColorStop(1, "#6a33cf"); g.fillStyle = q; g.fill(); line(g, 7); g.beginPath(); g.ellipse(-13, -15, 8, 5, -.6, 0, 7); g.fillStyle = "rgba(255,255,255,.85)"; g.fill(); g.restore(); } g.beginPath(); g.arc(0, 8, 58, 0, 7); const q = g.createRadialGradient(-18, -14, 6, 0, 8, 60); q.addColorStop(0, "#d2aaff"); q.addColorStop(.5, "#a46bff"); q.addColorStop(1, "#7a40dd"); g.fillStyle = q; g.fill(); line(g, 7); gloss(g, -24, -24, .62); }
  if (lv === 3) { g.save(); g.rotate(-.38); shade(g, () => blob(g, [[-128, 0], [-108, -22], [-70, -88], [0, -100], [70, -88], [108, -22], [128, 0], [108, 22], [70, 88], [0, 100], [-70, 88], [-108, 22]]), "#ffdc3a", "#d99a06", "#fff3a0", () => { g.fillStyle = "rgba(205,140,0,.35)"; [[-60, -42], [-10, -74], [44, -58], [78, -8], [60, 44], [10, 76], [-46, 58], [-84, 4]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4.5, 0, 7); g.fill(); }); }); g.restore(); leaf(g, 34, -84, 58, -.5); gloss(g, -40, -52); }
  if (lv === 4) { shade(g, C(100), "#ff9a2b", "#cf5a08", "#ffc676", () => { g.fillStyle = "rgba(190,80,0,.32)"; for (let i = 0; i < 22; i++) { const a = i * 2.4, r = 34 + (i * 37) % 60; g.beginPath(); g.arc(Math.cos(a) * r, Math.sin(a) * r, 4, 0, 7); g.fill(); } }); g.save(); g.translate(0, -86); star(g, 0, 0, 17, .3); g.fillStyle = "#4eb04f"; g.fill(); line(g, 6); g.restore(); leaf(g, 6, -92, 62, -.3); gloss(g, -46, -46); }
  if (lv === 5) { stem(g, 0, -62, -4, -98, 14, -124, 12); leaf(g, 8, -98, 64, -.3); shade(g, () => blob(g, [[0, -64], [40, -100], [98, -84], [108, -10], [84, 74], [36, 106], [0, 88], [-36, 106], [-84, 74], [-108, -10], [-98, -84], [-40, -100]]), "#ff4646", "#a80f2e", "#ff8f86", () => { g.fillStyle = "rgba(255,230,120,.5)"; g.beginPath(); g.ellipse(0, -72, 34, 14, 0, 0, 7); g.fill(); }); g.beginPath(); g.moveTo(-24, -70); g.quadraticCurveTo(0, -54, 24, -70); line(g, 6); gloss(g, -56, -42, 1.05); }
  if (lv === 6) { stem(g, 0, -108, 0, -130, 16, -142, 11); leaf(g, 6, -122, 58, -.05); shade(g, () => blob(g, [[0, -122], [44, -112], [54, -62], [92, -26], [106, 38], [72, 100], [0, 108], [-72, 100], [-106, 38], [-92, -26], [-54, -62], [-44, -112]]), "#cbe35c", "#7e9a1c", "#f0fba6", () => { g.fillStyle = "rgba(110,120,20,.35)"; [[-60, 10], [-30, 74], [40, 80], [72, 22], [30, -46], [-34, -40], [66, 60], [-72, 54]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }); g.fillStyle = "rgba(255,150,90,.28)"; g.beginPath(); g.ellipse(62, 50, 44, 36, 0, 0, 7); g.fill(); }); gloss(g, -48, -28, .95, -.9); }
  if (lv === 7) { leaf(g, -4, -86, 66, -2.62); leaf(g, 4, -86, 70, -.42); shade(g, () => blob(g, [[4, -80], [54, -106], [106, -56], [102, 28], [56, 92], [4, 118], [-52, 92], [-102, 28], [-106, -56], [-50, -102]]), "#ffb0a0", "#d8617a", "#ffe0c4", () => { const q = g.createRadialGradient(70, 20, 10, 50, 20, 120); q.addColorStop(0, "rgba(255,95,130,.75)"); q.addColorStop(1, "rgba(255,95,130,0)"); g.fillStyle = q; g.fillRect(-130, -130, 260, 260); }); g.beginPath(); g.moveTo(6, -82); g.quadraticCurveTo(38, -50, 24, -18); line(g, 6, "rgba(200,70,100,.8)"); stem(g, 0, -80, 0, -96, 4, -104, 10); gloss(g, -52, -44); }
  if (lv === 8) { for (const [a, l] of [[-2.7, 66], [-.44, 66], [-2.25, 80], [-.9, 80], [-1.57, 92]]) leaf(g, Math.cos(a) * 6, -80, l, a, a === -1.57 ? "#74dd6a" : "#4fc25a"); shade(g, () => blob(g, [[0, -98], [62, -96], [100, -44], [102, 32], [68, 98], [0, 108], [-68, 98], [-102, 32], [-100, -44], [-62, -96]]), "#ffc62e", "#cf7f08", "#ffe98c", () => { g.strokeStyle = "rgba(190,110,0,.6)"; g.lineWidth = 5.5; for (let k = -6; k <= 6; k++) { g.beginPath(); g.moveTo(k * 38 - 130, -130); g.quadraticCurveTo(k * 38, 0, k * 38 + 130, 130); g.stroke(); g.beginPath(); g.moveTo(k * 38 + 130, -130); g.quadraticCurveTo(k * 38, 0, k * 38 - 130, 130); g.stroke(); } g.fillStyle = "rgba(255,220,90,.94)"; g.beginPath(); g.ellipse(0, 20, 66, 42, 0, 0, 7); g.fill(); }); gloss(g, -50, -54, .9); }
  if (lv === 9) { g.beginPath(); g.moveTo(0, -92); g.lineTo(0, -118); line(g, 20); line(g, 11, "#8aa65a"); g.beginPath(); g.moveTo(-26, -122); g.quadraticCurveTo(0, -130, 28, -120); line(g, 19); line(g, 10, "#8aa65a"); shade(g, C(101, 99), "#a9e27f", "#4d9a48", "#ddf9b4", () => { g.strokeStyle = "rgba(246,255,226,.95)"; g.lineWidth = 6; g.lineCap = "round"; const R = (i => () => (i = (i * 16807) % 2147483647) / 2147483647)(77); for (let y = -100; y < 110; y += 31) for (let x = -110; x < 115; x += 34) { const X = x + (((y + 100) / 31) % 2) * 17, a = [X + R() * 9, y + R() * 8]; for (const [dx, dy] of [[17, 30], [-17, 30], [30, 4]]) { if (R() < .16) continue; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(a[0] + dx * .5 + R() * 10 - 5, a[1] + dy * .5 + R() * 8 - 4, a[0] + dx, a[1] + dy); g.stroke(); } } g.fillStyle = "rgba(178,232,140,.93)"; g.beginPath(); g.ellipse(0, 22, 72, 44, 0, 0, 7); g.fill(); }); gloss(g, -48, -50); }
  if (lv === 10) { g.beginPath(); g.moveTo(0, -94); g.bezierCurveTo(-4, -124, 26, -132, 36, -118); g.bezierCurveTo(46, -100, 18, -104, 30, -126); line(g, 17); line(g, 8, "#6cb84e"); shade(g, C(102, 100), "#4fd070", "#12703a", "#a6f5a0", () => { g.fillStyle = "#1c8a47"; for (let k = -3; k <= 3; k++) { const w = 13 - Math.abs(k) * 1.6, X = q => k * 40 * Math.cos((q - .5) * Math.PI * .98); g.beginPath(); for (let i = 0; i <= 12; i++) { const q = i / 12; g.lineTo(X(q) - w * Math.sin(q * Math.PI) + (i % 2 ? 6 : -4), -106 + q * 212); } for (let i = 12; i >= 0; i--) { const q = i / 12; g.lineTo(X(q) + w * Math.sin(q * Math.PI) + (i % 2 ? 6 : -4), -106 + q * 212); } g.closePath(); g.fill(); } g.fillStyle = "rgba(92,214,120,.9)"; g.beginPath(); g.ellipse(0, 20, 68, 42, 0, 0, 7); g.fill(); }); gloss(g, -48, -52, 1.1); }
  const f = [[10, 1], [6, .96], [8, .82], [8, 1], [10, 1], [12, 1], [28, 1], [14, 1], [20, 1], [20, 1], [18, 1.02]][lv]; face2(g, ex, f[0], f[1]);
}
return fruit2; })();
/* ── 예전 과일 그림 (웃는 얼굴) — 새 그림이 안 되면 이걸로 ── */
function fruitArt(g, lv, R, ex){ ex=ex||"n"; try{ g.save(); g.scale(R/100, R/100); fruitNew(g, lv, ex); g.restore(); return; }catch(e){ try{ g.restore(); }catch(_){} } const f=FR[lv], c=f[3], dk=f[4]; g.save();
  const gr=g.createRadialGradient(-R*.35,-R*.4,R*.1,0,0,R*1.05); gr.addColorStop(0,"#fff8"); gr.addColorStop(.25,c); gr.addColorStop(1,dk);
  g.beginPath(); g.arc(0,0,R,0,7); g.fillStyle=gr; g.fill();
  g.save(); g.beginPath(); g.arc(0,0,R*.98,0,7); g.clip();
  if(lv===1){ g.fillStyle="#ffe58a"; for(let i=0;i<14;i++){ const a=i*2.4, r=R*(.25+.6*((i*37)%10)/10); g.beginPath(); g.ellipse(Math.cos(a)*r,Math.sin(a)*r+R*.1,R*.05,R*.08,a,0,7); g.fill(); } }
  if(lv===2){ g.fillStyle="rgba(255,255,255,.18)"; [[-.4,-.2],[.05,-.35],[.45,-.1],[-.2,.25],[.25,.3],[-.55,.3],[.55,.35],[0,.62]].forEach(([x,y])=>{ g.beginPath(); g.arc(x*R,y*R,R*.24,0,7); g.fill(); }); }
  if(lv===3||lv===4){ g.fillStyle="rgba(255,255,255,.22)"; for(let i=0;i<22;i++){ const a=i*2.17, r=R*(.15+.75*((i*53)%11)/11); g.beginPath(); g.arc(Math.cos(a)*r,Math.sin(a)*r,R*.035,0,7); g.fill(); } }
  if(lv===6){ g.fillStyle="rgba(120,90,20,.25)"; for(let i=0;i<18;i++){ const a=i*2.3, r=R*(.2+.7*((i*29)%9)/9); g.beginPath(); g.arc(Math.cos(a)*r,Math.sin(a)*r,R*.03,0,7); g.fill(); } }
  if(lv===7){ g.strokeStyle="rgba(200,80,80,.35)"; g.lineWidth=R*.06; g.beginPath(); g.moveTo(R*.15,-R); g.quadraticCurveTo(R*.45,0,R*.1,R); g.stroke(); }
  if(lv===8){ g.strokeStyle="rgba(140,90,0,.4)"; g.lineWidth=R*.045; for(let k=-4;k<=4;k++){ g.beginPath(); g.moveTo(k*R*.4-R,-R); g.lineTo(k*R*.4+R,R); g.stroke(); g.beginPath(); g.moveTo(k*R*.4+R,-R); g.lineTo(k*R*.4-R,R); g.stroke(); } }
  if(lv===9){ g.strokeStyle="rgba(255,255,240,.55)"; g.lineWidth=R*.028; for(let i=0;i<16;i++){ g.beginPath(); const a=i*.9; g.arc(Math.cos(a)*R*.7,Math.sin(a)*R*.7,R*.55,a,a+1.6); g.stroke(); } }
  if(lv===10){ g.fillStyle="#1d6e35"; for(let k=-3;k<=3;k++){ g.beginPath(); g.moveTo(k*R*.34,-R); g.bezierCurveTo(k*R*.34+R*.14,-R*.4,k*R*.34-R*.14,R*.3,k*R*.34+R*.05,R); g.lineTo(k*R*.34+R*.14,R); g.bezierCurveTo(k*R*.34-R*.03,R*.3,k*R*.34+R*.25,-R*.4,k*R*.34+R*.09,-R); g.fill(); } }
  g.restore();
  /* 꼭지 · 잎 */
  if(lv===1||lv===8){ g.fillStyle=lv===1?"#3fc46a":"#4caf50"; const n=lv===1?5:7, w=lv===1?.22:.18; for(let i=0;i<n;i++){ const a=-Math.PI/2+(i-(n-1)/2)*.32; g.beginPath(); g.moveTo(Math.cos(a)*R*.85,Math.sin(a)*R*.85); g.lineTo(Math.cos(a-w)*R*.7,Math.sin(a-w)*R*.7); g.lineTo(Math.cos(a)*R*(lv===8?1.35:1.08),Math.sin(a)*R*(lv===8?1.35:1.08)); g.closePath(); g.fill(); } }
  else { g.strokeStyle="#7a4f2a"; g.lineWidth=Math.max(2,R*.07); g.lineCap="round"; g.beginPath(); g.moveTo(0,-R*.82); g.quadraticCurveTo(R*.05,-R*1.05,R*(lv===0?.25:.1),-R*1.18); g.stroke();
    if(lv!==2 && lv!==10){ g.fillStyle="#4cc36a"; g.beginPath(); g.ellipse(R*.28,-R*1.02,R*.24,R*.11,-.5,0,7); g.fill(); } }
  /* 얼굴 */
  const ey=-R*.02, exx=R*.3, er=Math.max(2.2,R*.1);
  g.strokeStyle=g.fillStyle="#2b1d2a"; g.lineWidth=Math.max(1.6,R*.055); g.lineCap="round";
  if(ex==="s"){ [-1,1].forEach(s=>{ g.beginPath(); g.moveTo(s*exx-er*s,ey-er*.8); g.lineTo(s*exx+er*.6*s,ey); g.lineTo(s*exx-er*s,ey+er*.8); g.stroke(); }); g.beginPath(); for(let i=0;i<=4;i++) g.lineTo(-R*.14+i*R*.07, R*.2+(i%2?-1:1)*R*.03); g.stroke(); }
  else if(ex==="w"){ [-1,1].forEach(s=>{ g.beginPath(); g.arc(s*exx,ey,er*1.15,0,7); g.fill(); }); g.fillStyle="#fff"; [-1,1].forEach(s=>{ g.beginPath(); g.arc(s*exx-er*.35,ey-er*.4,er*.45,0,7); g.fill(); }); g.fillStyle="#2b1d2a"; g.beginPath(); g.ellipse(0,R*.24,R*.09,R*.12,0,0,7); g.fill(); }
  else { [-1,1].forEach(s=>{ g.beginPath(); g.ellipse(s*exx,ey,er*.85,er,0,0,7); g.fill(); }); g.fillStyle="#fff"; [-1,1].forEach(s=>{ g.beginPath(); g.arc(s*exx-er*.3,ey-er*.38,er*.36,0,7); g.fill(); }); g.beginPath(); g.arc(0,R*.14,R*.16,.15*Math.PI,.85*Math.PI); g.stroke(); }
  g.fillStyle="rgba(255,110,140,.45)"; [-1,1].forEach(s=>{ g.beginPath(); g.ellipse(s*R*.52,R*.2,R*.13,R*.08,0,0,7); g.fill(); });
  g.restore(); }

function css(){ if(document.getElementById("frCss")) return; const s=document.createElement("style"); s.id="frCss"; s.textContent=`
#mgUI .frR{position:absolute;inset:0;isolation:isolate;display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:auto;font-family:var(--kr);color:#24314a;
  padding:calc(56px + env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) calc(10px + env(safe-area-inset-bottom)) max(10px,env(safe-area-inset-left));
  background:repeating-linear-gradient(90deg,rgba(176,122,80,.10) 0 46px,rgba(176,122,80,0) 46px 92px),linear-gradient(#fff3d6,#ffd9a8)}
#mgUI .frR::before{content:"";position:absolute;left:0;right:0;top:0;height:calc(44px + env(safe-area-inset-top));background:radial-gradient(circle at 23px 100%,transparent 0 15px,#fff3d6 16px) 0 100%/46px 16px repeat-x,repeating-linear-gradient(90deg,#ff4d5e 0 23px,#fff 23px 46px);pointer-events:none;z-index:5}
#mgUI .frR::after{content:"";position:absolute;left:0;right:0;bottom:0;height:calc(26px + env(safe-area-inset-bottom));background:repeating-linear-gradient(90deg,#b07a50 0 70px,#9c6842 70px 72px),#b07a50;box-shadow:0 -4px 0 #8a5a3c;pointer-events:none;z-index:0}
#mgUI .frR > *{position:relative;z-index:1}
#mgUI .frR > .frBg{position:absolute;left:0;top:0;width:100%;height:100%;z-index:0;pointer-events:none}   /* (v761) 과일 가게 그림 */
#mgUI .frBox .frFr{position:absolute;left:50%;pointer-events:none;background:none;box-shadow:none;border-radius:0;z-index:0} #mgUI .frBox .frCv{position:relative;z-index:1}
#mgUI .frEvo{width:min(100%,560px);height:38px;flex:none;background:linear-gradient(#fffaf0,#ffeccb);border:2.5px solid #b8743f;border-radius:14px;box-shadow:0 3px 0 #8a5a3c,inset 0 2px 0 #fff}
#mgUI .frLed::before{content:"";position:absolute;inset:-9px;border-radius:20px;padding:6px;background:radial-gradient(circle,#ffe14d 0 2.6px,rgba(255,225,77,.25) 3.4px,transparent 4px) 0 0/14px 14px,#3b2a6a;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;animation:frBulb .8s steps(2) infinite;pointer-events:none}
@keyframes frBulb{50%{background-position:7px 0,0 0}}
#mgUI .frLed{position:relative;margin:6px 0}
#mgUI .frR *{box-sizing:border-box}
#mgUI .frLed{width:min(100%,560px);flex:none;background-color:#06090f;background-image:radial-gradient(rgba(120,255,190,.07) 1px,transparent 1.5px);background-size:4px 4px;border:3px solid #232a3f;border-radius:14px;
  box-shadow:inset 0 0 22px rgba(61,255,154,.12),0 0 0 2px #000,0 6px 18px rgba(0,0,0,.25);padding:6px 10px 8px;color:#3dff9a;font-family:"Courier New",ui-monospace,monospace;font-weight:700;text-shadow:0 0 3px #3dff9a,0 0 10px rgba(61,255,154,.55)}
#mgUI .frLed .mq{white-space:nowrap;overflow:hidden;font-size:13px;color:#ffe14d;text-shadow:0 0 4px #ffe14d,0 0 10px rgba(255,225,77,.6);border-bottom:1px dashed rgba(61,255,154,.3);padding-bottom:3px;margin-bottom:4px}
#mgUI .frLed .mq span{display:inline-block;padding-left:100%;animation:frMq 14s linear infinite}
@keyframes frMq{to{transform:translateX(-100%)}}
#mgUI .frLed .tb{display:flex;gap:6px;margin-bottom:4px}
#mgUI .frLed .tb button{font:inherit;flex:1;border:1.5px solid rgba(61,255,154,.35);background:transparent;color:rgba(61,255,154,.55);border-radius:8px;padding:4px 0;font-size:14px;text-shadow:none;min-height:34px} #mgUI .puM .frLed .tb button{min-height:42px}
#mgUI .frLed .tb button.on{color:#ff5ce1;border-color:#ff5ce1;text-shadow:0 0 4px #ff5ce1,0 0 12px rgba(255,92,225,.7);box-shadow:0 0 10px rgba(255,92,225,.35) inset}
#mgUI .frLed .rw{display:grid;grid-template-columns:2.4em minmax(0,1fr) auto;gap:6px;font-size:15px;line-height:1.55;padding:0 4px;border-radius:6px}
#mgUI .frLed .rw .n{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
#mgUI .frLed .rw.r1{color:#ffe14d;text-shadow:0 0 4px #ffe14d,0 0 12px rgba(255,225,77,.7)} #mgUI .frLed .rw.r2{color:#bfe6ff;text-shadow:0 0 4px #bfe6ff} #mgUI .frLed .rw.r3{color:#ffad6b;text-shadow:0 0 4px #ffad6b}
#mgUI .frLed .rw.me{background:rgba(255,92,225,.16);color:#ff8ef0;text-shadow:0 0 5px #ff5ce1;animation:frBl 1.2s steps(2) infinite}
@keyframes frBl{50%{background:rgba(255,92,225,.04)}}
#mgUI .frLed .em{font-size:14px;opacity:.75;padding:6px 4px}
#mgUI .frLed .rows{--lh:1.55;font-size:15px;min-height:calc(var(--n,4) * var(--lh) * 1em)}
#mgUI .frTop{display:flex;align-items:center;gap:8px;width:min(100%,560px);flex:none}
#mgUI .frTop b{background:#FFF6E3;color:#4A2E1F;border:3px solid #4A2E1F;box-shadow:0 0 0 2px #fff,0 4px 0 2px rgba(74,46,31,.35);border-radius:999px;padding:3px 12px;font-weight:400;font-size:16px;white-space:nowrap} #mgUI .frTop b.sc{color:#fff;-webkit-text-stroke:5px #4A2E1F;paint-order:stroke fill;font-family:var(--en);font-weight:900;font-size:19px;background:#ff8466}
#mgUI .frTop .nx{margin-left:auto;display:flex;align-items:center;gap:5px;background:rgba(255,255,255,.75);border-radius:14px;padding:2px 10px 2px 8px;font-size:13px}
#mgUI .frTop canvas{width:34px;height:34px}
#mgUI .frBox{position:relative;flex:1;min-height:0;width:100%;display:flex;justify-content:center;align-items:flex-start}
#mgUI .frBox canvas{display:block;border-radius:18px;touch-action:none;background:linear-gradient(#fffdf6,#fff3d9);box-shadow:0 0 0 2px #7a4a2c}
#mgUI .frSt{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;z-index:3;padding:calc(60px + env(safe-area-inset-top)) 14px calc(14px + env(safe-area-inset-bottom));background:linear-gradient(rgba(255,243,214,.93),rgba(255,217,168,.97))}
#mgUI .frSt.on{display:flex}
#mgUI .frSt h2{margin:0;font-weight:400;font-size:34px;color:#24314a;text-shadow:0 3px 0 #fff}
#mgUI .frSt .ch{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;font-size:22px;max-width:520px} #mgUI .frSt .ch span{display:flex;flex-direction:column;align-items:center;font-size:9.5px;font-family:var(--en);font-weight:900;color:#24314a;width:56px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} #mgUI .frSt .ch span i{font-style:normal;font-size:24px}
#mgUI .frSt .go{font:inherit;border:0;border-radius:20px;padding:12px 30px;min-height:58px;background:linear-gradient(135deg,#ff8466,#ffb02e);color:#fff;font-size:22px;box-shadow:0 5px 0 #c8642e}
#mgUI .frSt .go:active{transform:translateY(4px);box-shadow:0 1px 0 #c8642e}
#mgUI .frSt .out{font:inherit;border:0;border-radius:14px;padding:9px 18px;min-height:44px;background:rgba(36,49,74,.15);color:#24314a;font-size:15px}
#mgUI .frSt .sub{font-size:14px;opacity:.85;text-align:center}
#mgUI .frSt .frLed{max-width:420px}
@media (orientation:landscape) and (max-height:620px){
  #mgUI .frR{display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto auto 1fr;grid-template-areas:"top box" "evo box" "led box";column-gap:14px;align-items:start;padding-top:calc(50px + env(safe-area-inset-top))}
  #mgUI .frTop{grid-area:top} #mgUI .frEvo{grid-area:evo;width:100%} #mgUI .frLed{grid-area:led} #mgUI .frBox{grid-area:box;height:calc(100vh - 66px);height:calc(100dvh - 66px - env(safe-area-inset-bottom));width:calc((100vh - 78px)*600/820 + 22px);width:calc((100dvh - 78px - env(safe-area-inset-bottom))*600/820 + 22px)}
  #mgUI .frLed .rw{font-size:13px;line-height:1.4} #mgUI .frLed .rows{--lh:1.4;font-size:13px}
  #mgUI .frSt{flex-direction:row;flex-wrap:wrap;align-content:center}
}
/* (v777) 넓은 가로(패드): 랭킹판이 위에서 자리를 먹어 상자가 작았음(너비 390 → 560) → 왼쪽에 점수 · 랭킹, 가운데 상자를 화면 높이만큼 */
@media (orientation:landscape) and (min-height:621px){
  #mgUI .frR{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);grid-template-rows:auto auto auto minmax(0,1fr);grid-template-areas:"top box ." "led box ." "evo box ." ". box .";column-gap:26px;row-gap:12px;align-items:start;padding-top:calc(76px + env(safe-area-inset-top));padding-bottom:0}
  #mgUI .frTop,#mgUI .frLed,#mgUI .frEvo{width:min(100%,350px)!important;justify-self:end;margin:0} #mgUI .frTop{grid-area:top;flex-wrap:wrap} #mgUI .frTop .sc{font-size:34px;padding:4px 18px} #mgUI .frTop .bs{font-size:18px} #mgUI .frTop .nx{font-size:19px;flex-basis:100%;margin:0;justify-content:flex-start} #mgUI .frEvo{grid-area:evo;height:auto;aspect-ratio:560/176} #mgUI .frLed{grid-area:led}
  #mgUI .frBox{grid-area:box;margin-top:-22px;height:calc(100vh - 74px - env(safe-area-inset-top));width:calc((100vh - 96px)*600/820 + 22px)}
}`; document.head.appendChild(s); }

function start(api){
  const SFX=api.sfx; api.menu=true; css();
  let gone=false, paused=false, fast=0, bot=false, phase="title", ready=false;
  const now=()=>{ try{ return srvNow(); }catch(e){ return Date.now(); } };
  const code=(()=>{ try{ return myCode; }catch(e){ return "ME"; } })(), nick=api.nick;
  const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(50,1,.1,10);
  const U=api.ui, R=document.createElement("div"); R.className="frR"; U.insertBefore(R, U.querySelector(".mgTop"));
  const ledHTML='<div class="frLed"><div class="mq"><span></span></div><div class="tb">'+TABS.map(([k,t])=>'<button data-t="'+k+'">'+t+'</button>').join("")+'</div><div class="rows"></div></div>';
  R.innerHTML='<canvas class="frBg"></canvas><div class="frTop"><b class="sc">0</b><b class="bs"></b><div class="nx">다음 <canvas width="68" height="68"></canvas></div></div>'+ledHTML+'<canvas class="frEvo" width="560" height="76"></canvas>'+'<div class="frBox"><canvas class="frCv"></canvas><canvas class="frFr"></canvas></div>'+
    '<div class="frSt"></div>';
  ["pointerdown","pointermove","pointerup"].forEach(t=>R.addEventListener(t, e=>e.stopPropagation()));
  const $=s=>R.querySelector(s), cv=$(".frCv"), g=cv.getContext("2d"), NX=$(".nx canvas"), nxg=NX.getContext("2d"), STP=$(".frSt");
  const REC=()=>Object.assign({best:0, top:0, n:0}, st("hyeng_proto_frr")||{});
  const EV=R.querySelector(".frEvo"), evg=EV.getContext("2d");
  function evoPaint(){ if(!ART.length) return; const big=innerWidth>innerHeight && innerHeight>620, H2=big?176:76; if(EV.height!==H2) EV.height=H2;   /* (v777) 넓은 가로 = 두 줄로 크게 */
    const w=EV.width, n=FR.length, per=big?Math.ceil(n/2):n, h=big?H2/2:H2, sp=w/per, mx=Math.max((()=>{ try{ return maxLv; }catch(e){ return 0; } })(), 0), best=REC().top|0; evg.clearRect(0,0,w,EV.height);
    for(let i=0;i<n;i++){ const A=ART[i], x=sp*(i%per)+sp/2, y=h/2+(i/per|0)*(h-6)+(big?3:0), R0=FR[i][2]*SC, sz=big?Math.min(sp*.72, 44+(i%per)*4):Math.min(sp*.8, 18+i*2.6), k=sz/(R0*2); const got=i<=Math.max(mx,4)||i<=best;
      if(i===mx && mx>0){ evg.fillStyle="rgba(255,225,77,.6)"; evg.beginPath(); evg.arc(x,y,sz/2+6,0,7); evg.fill(); }
      evg.save(); evg.globalAlpha=got?1:.28; evg.translate(x,y); evg.scale(k,k); evg.drawImage(A.c,-A.h,-A.h); evg.restore();
      if(i<n-1 && (i+1)%per){ const q=big?1.7:1; evg.fillStyle="rgba(176,122,80,.7)"; evg.beginPath(); evg.moveTo(x+sp/2-3*q,y-4*q); evg.lineTo(x+sp/2+3*q,y); evg.lineTo(x+sp/2-3*q,y+4*q); evg.fill(); } } }
  /* ── 과일 그림 미리 (크기별) ── */
  let SC=1; const ART=[];
  function bake(){ for(let lv=0;lv<FR.length;lv++){ const r=FR[lv][2]*SC, sz=Math.ceil(r*3.1), mk=ex=>{ const c=document.createElement("canvas"); c.width=c.height=sz; const q=c.getContext("2d"); q.translate(sz/2,sz/2); { const s=q.createRadialGradient(0,r*.1,r*.7,0,r*.1,r*1.16); s.addColorStop(0,"rgba(80,35,20,.42)"); s.addColorStop(.55,"rgba(80,35,20,.24)"); s.addColorStop(1,"rgba(80,35,20,0)"); q.fillStyle=s; q.beginPath(); q.arc(0,r*.1,r*1.16,0,7); q.fill(); } fruitArt(q, lv, r, ex); return c; }; ART[lv]={c:mk("n"), s:mk("s"), w:mk("w"), h:sz/2}; } boxBake(); evoPaint(); }
  /* (v761) 🎨 상자 안 바탕 = 한 번만 그려 두고 붙임 (전엔 매번 줄무늬 다시 칠함) */
  const GX=window.MGX||{}, BXC=document.createElement("canvas"), BGC=R.querySelector(".frBg"), FRC=R.querySelector(".frFr"); let bgK="";
  function boxBake(){ try{ BXC.width=cv.width; BXC.height=cv.height; const q=BXC.getContext("2d"); q.scale(SC,SC); let a=q.createLinearGradient(0,0,0,BH); a.addColorStop(0,"#eaf7ff"); a.addColorStop(.16,"#fffaf0"); a.addColorStop(.7,"#fff0d2"); a.addColorStop(1,"#ffdba6"); q.fillStyle=a; q.fillRect(0,0,BW,BH);
      q.fillStyle="rgba(255,176,96,.13)"; for(let i=0;i<BW;i+=60) q.fillRect(i,LINE,30,BH-LINE); let k=0; for(let y=LINE+50;y<BH-60;y+=92,k++) for(let x=(k%2?75:15)+30;x<BW;x+=120){ q.fillStyle="rgba(255,255,255,.75)"; (k%2?GX.heart:GX.star)(q,x,y,k%2?10:13); q.fill(); }
      GX.planks(q,0,BH-26,BW,26,{n:1,c:"#d99a5e",cut:4,s:2}); q.fillStyle="rgba(90,45,20,.28)"; q.fillRect(0,BH-30,BW,4);
      [[0,46,0],[BW,BW-46,1]].forEach(([x0,x1])=>{ a=q.createLinearGradient(x0,0,x1,0); a.addColorStop(0,"rgba(120,60,25,.34)"); a.addColorStop(.35,"rgba(120,60,25,.1)"); a.addColorStop(1,"rgba(120,60,25,0)"); q.fillStyle=a; q.fillRect(Math.min(x0,x1),0,46,BH); }); a=q.createLinearGradient(0,0,0,40); a.addColorStop(0,"rgba(120,60,25,.22)"); a.addColorStop(1,"rgba(120,60,25,0)"); q.fillStyle=a; q.fillRect(0,0,BW,40);
      q.fillStyle="rgba(255,255,255,.4)"; GX.rr(q,16,LINE+20,11,BH-LINE-90,6); q.fill(); GX.rr(q,34,LINE+42,5,BH-LINE-170,3); q.fill(); GX.rr(q,BW-24,LINE+60,8,170,4); q.fill(); { const r=cv.getBoundingClientRect(); if(r.width>20) frPaint(r.width,r.height); } bgPaint(); }catch(e){ console.warn("MGX 그림", e); } }
  /* 뒤 = 과일 가게 (빈 양옆에 나무 상자·선반·눈 오는 창) + 상자 나무틀 */
  function bgPaint(){ const W=innerWidth, H=innerHeight, rc=cv.getBoundingClientRect(), k=[W,H,Math.round(rc.left),Math.round(rc.top),Math.round(rc.width)].join(); if(k===bgK || rc.width<20) return; bgK=k; const d=Math.min(1.5,window.devicePixelRatio||1); BGC.width=Math.round(W*d); BGC.height=Math.round(H*d); const q=BGC.getContext("2d"); q.scale(d,d);
    GX.wall(q,W,H,{a:"#ffe9c4",b:"#fff4dd",sw:34,ic:["h","s"],ici:"rgba(255,255,255,.95)",wy:.74,w:"#e8b277",t:"#fffaf0",s:4}); { const y=H-Math.max(40,H*.06); GX.planks(q,0,y,W,H-y,{n:2,c:"#c98a55",cut:3,s:6}); }
    const fl=H-Math.max(34,H*.045);
    const crate=(x,y,w,h,a)=>{ const r=w*.155; [[-.3,a,.95],[0,(a+3)%8,1.06],[.3,(a+5)%8,.95]].forEach(([o,l,s])=>{ q.save(); q.translate(x+w*o,y-r*.52); fruitArt(q,l,r*s,"n"); q.restore(); }); q.fillStyle="rgba(70,35,10,.2)"; q.fillRect(x-w/2+5,y+h-2,w,8); GX.planks(q,x-w/2,y,w,h,{n:3,c:"#dda063",cut:0,s:a+2}); q.strokeStyle="#8a5230"; q.lineWidth=3; GX.rr(q,x-w/2,y,w,h,5); q.stroke(); [-1,1].forEach(s=>{ GX.planks(q,x+s*(w/2-w*.07)-w*.05,y,w*.1,h,{n:1,v:1,c:"#b8743f",cut:0}); }); q.fillStyle="#fffaf0"; q.strokeStyle="#8a5230"; q.lineWidth=2; GX.rr(q,x-w*.17,y+h*.27,w*.34,h*.46,5); q.fill(); q.stroke(); q.fillStyle="#ff6b6f"; GX.heart(q,x,y+h*.5,h*.13); q.fill(); };
    [[0,rc.left-12,0],[rc.right+12,W,1]].forEach(([x0,x1,s])=>{ const M=x1-x0; if(M<56) return; let top=70; if(M>220 && s===0){ const L=R.querySelector(".frLed"), lr=L&&L.getBoundingClientRect(), t=lr&&lr.right<rc.left?lr.bottom+16:0; if(t){ if(H-t<130) return; top=t; } }
      const nar=M<130, w=nar?M*1.5:Math.min(M*.84,210), h=w*.5, x=nar?(s?W-M*.3:M*.3):(x0+x1)/2, n=Math.max(0,Math.min(M>200?2:3,Math.floor((fl-top-w*.3)/(h+w*.33)))); let y=fl-h; for(let i=0;i<n;i++){ crate(x,y,w*(1-i*.06),h,(i*2+s*3)%8); y-=h+w*.31; } y+=h; const room=y-top;
      if(M>200 && room>w*1.5){ const ww=w*.72; GX.snowWin(q,x-ww/2,top+(room-w*1.1)/2,ww,ww*1.15,{s:7+s,f:"#c98f58",cur:s?"#7fcf8f":"#ff8f8f"}); }
      else if(room>w*.9){ const sy=top+room*.45; GX.shelf(q,x-w/2,sy,w,w*.06,"#c98f58"); [-.27,0,.27].forEach((o,i)=>{ const jx=x+w*o, jw=w*.2, jh=w*.26; q.fillStyle="rgba(255,255,255,.75)"; GX.rr(q,jx-jw/2,sy-jh,jw,jh,jw*.2); q.fill(); q.fillStyle=["#ff7b8f","#ffb347","#a47bff"][(i+s)%3]; GX.rr(q,jx-jw*.41,sy-jh*.72,jw*.82,jh*.66,jw*.15); q.fill(); q.fillStyle="#b8743f"; GX.rr(q,jx-jw*.44,sy-jh*1.12,jw*.88,jh*.18,3); q.fill(); }); } });
  }
  /* 상자 나무틀 · 위에 쌓인 눈 (상자에 붙어 다님) */
  function frPaint(w0,h0){ const t=9, m=26, d=Math.min(1.5,window.devicePixelRatio||1), w=w0+t*2, h=h0+t*2, x=m, y=m; FRC.width=Math.round((w+m*2)*d); FRC.height=Math.round((h+m*2)*d); FRC.style.width=(w+m*2)+"px"; FRC.style.height=(h+m*2)+"px"; FRC.style.top=(-t-m)+"px"; FRC.style.marginLeft=-(w/2+m)+"px"; const q=FRC.getContext("2d"); q.scale(d,d); q.save(); q.shadowColor="rgba(70,35,10,.4)"; q.shadowBlur=16; q.shadowOffsetY=6; q.fillStyle="#b8743f"; GX.rr(q,x,y,w,h,24); q.fill(); q.restore(); q.save(); GX.rr(q,x,y,w,h,24); q.clip(); GX.planks(q,x,y,w,t+18,{n:1,c:"#d99a5e",cut:2,s:3}); GX.planks(q,x,y+h-t-18,w,t+18,{n:1,c:"#c98a50",cut:2,s:8}); GX.planks(q,x,y+20,t+2,h-40,{n:1,v:1,c:"#d99a5e",cut:3,s:5}); GX.planks(q,x+w-t-2,y+20,t+2,h-40,{n:1,v:1,c:"#c98a50",cut:3,s:9}); q.restore(); q.strokeStyle="#7a4a2c"; q.lineWidth=2.5; GX.rr(q,x,y,w,h,24); q.stroke();
      q.fillStyle="#fff"; q.strokeStyle="rgba(120,160,210,.5)"; q.lineWidth=1.5; [[x+4,1],[x+w-4,-1]].forEach(([X,s])=>{ q.beginPath(); q.moveTo(X-s*3,y+12); q.quadraticCurveTo(X,y-7,X+s*22,y-6); q.quadraticCurveTo(X+s*52,y-8,X+s*74,y+1); q.quadraticCurveTo(X+s*62,y+8,X+s*48,y+4); q.quadraticCurveTo(X+s*34,y+13,X+s*22,y+5); q.quadraticCurveTo(X+s*8,y+20,X-s*3,y+12); q.fill(); q.stroke(); }); }
  let fitK="", fitC=0; function fit(force){ const k=innerWidth+"x"+innerHeight+"|"+phase; if(!force && k===fitK && ART.length && (++fitC%60)) return; const same=k===fitK && ART.length; fitK=k; if(!same) evoPaint(); const bx=cv.parentNode.getBoundingClientRect();
    if(bx.width>10 && bx.height>10){ const w=Math.floor(Math.min(bx.width-20, (bx.height-12)*BW/BH)), h=Math.floor(w*BH/BW), w0=parseFloat(cv.style.width)||0; if(!same || w<w0-1 || w>w0+16){ cv.style.width=w+'px'; cv.style.height=h+'px'; } }   /* 같은 화면이면 1초에 한 번만 · 작아질 때(넘침)만 바로 · 커지는 건 16px 넘게 남을 때만 */ const r=cv.getBoundingClientRect(); const dpr=Math.min(2, window.devicePixelRatio||1); const s=Math.max(.3, Math.min(2.4, (r.width||300)*dpr/BW)); if(Math.abs(s-SC)>.01 || !ART.length){ SC=s; cv.width=Math.round(BW*SC); cv.height=Math.round(BH*SC); bake(); } else { try{ if(Math.abs((parseFloat(FRC.style.width)||0)-70-r.width)>2) frPaint(r.width,r.height); bgPaint(); }catch(e){} } }
  /* ══ 📟 형광판 랭킹 ══ */
  const LB={W:null, M:null, A:null}; let tabK="W", tabT=0, tabHold=0, lbErr=false, K=keys(now()), newRec={};
  async function lbLoad(){ K=keys(now()); LBK=K; try{ await Promise.all(TABS.map(async([k])=>{ const v=await NET.get("/hy/day/"+K[k]); LB[k]=v||{}; })); lbErr=false; }catch(e){ lbErr=true; TABS.forEach(([k])=>{ if(!LB[k]) LB[k]={}; }); } ledPaint(); }
  function rows(k){ const o=LB[k]||{}; return Object.keys(o).map(c=>Object.assign({c}, o[c]||{})).filter(x=>x.s>0).sort((a,b)=>b.s-a.s || (a.at||0)-(b.at||0)); }
  /* (v718) 사용자: 「과일 합치기는 화면이 커졌다 작아졌다 해 · 과일들마다 화면이 달라지는 느낌」 — 랭킹 판이 5초마다 탭(이번 주·달·전체)을 돌면서 줄 수가 달라 높이가 바뀜 → 아래 과일 판이 그만큼 커졌다 작아졌다(그때마다 과일 그림도 다시 굽느라 툭툭)
     → 줄 칸 높이를 n줄로 고정(--n) · fit() 은 화면 크기가 바뀔 때만 다시 잼 */
  function ledPaint(){ U.querySelectorAll(".frLed").forEach(L=>{ const big=L.closest(".puM") || innerHeight>900 || (innerWidth>innerHeight && innerHeight<=620), n=big?8:4; L.style.setProperty("--n", Math.max(1, ...TABS.map(([k])=>Math.min(n, rows(k).length))));   /* 세 탭 가운데 가장 긴 줄 수만큼 (빈 줄로 판을 줄이지 않게) */
    L.querySelectorAll(".tb button").forEach(b=>b.classList.toggle("on", b.dataset.t===tabK));
    const rs=rows(tabK), me=rs.findIndex(x=>x.c===code); let show=rs.slice(0,n); if(me>=n) show=show.slice(0,n-1).concat([rs[me]]);
    L.querySelector(".rows").innerHTML=LB[tabK]==null?'<div class="em">불러오는 중…</div>':!rs.length?'<div class="em">'+(lbErr?'서버에 연결이 안 돼요 — 내 기록만 남아요':'아직 기록이 없어요 — 1등 해 봐요!')+'</div>':
      show.map(x=>{ const r=rs.indexOf(x)+1; return '<div class="rw r'+r+(x.c===code?" me":"")+'"><span>'+(r<=3?["🥇","🥈","🥉"][r-1]:r+".")+'</span><span class="n">'+esc(String(x.n||"친구").slice(0,8))+(newRec[tabK]&&x.c===code?" NEW!":"")+'</span><span>'+(x.s|0).toLocaleString()+'</span></div>'; }).join("");
    const top=TABS.map(([k,t])=>{ const r0=rows(k)[0]; return r0?"★ "+t+" 1등 "+String(r0.n||"").slice(0,8)+" "+(r0.s|0).toLocaleString()+"점":null; }).filter(Boolean);
    const mq=L.querySelector(".mq span"), tx=(top.length?top.join("   "):"★ 과일 합치기 랭킹 ★ 같은 과일을 합쳐서 수박을 만들어요!")+"   ★"; if(mq.textContent!==tx) mq.textContent=tx; }); }
  U.addEventListener("click", e=>{ const b=e.target.closest(".frLed .tb button"); if(!b) return; tabK=b.dataset.t; tabHold=12; tabT=0; ledPaint(); try{ SFX.tone(990,.05,"square",.02); }catch(_){} });
  /* (v734 #22·#23) 쓰기 전에 「이번 주·달·전체」의 내 칸을 서버에서 다시 읽고 더 높을 때만 씀
     예전: 순위를 못 받았으면(빈 목록) 서버의 더 높은 내 기록을 낮은 점수로 덮음 · 주·달이 바뀐 뒤엔 지난 주 기록과 비교해서 새 주 첫 기록이 안 남음 */
  let LBK=null;
  async function lbSave(score){ const K2=keys(now()); if(LBK) TABS.forEach(([k])=>{ if(LBK[k]!==K2[k]) LB[k]={}; }); K=K2; LBK=K2; newRec={}; const rec={n:String(nick||"친구").slice(0,8), s:score|0, at:now()};
    await Promise.all(TABS.map(async([k])=>{ const o=LB[k]=LB[k]||{}, path="/hy/day/"+K[k]+"/"+code; let mine;
      try{ mine=await NET.get(path); }catch(e){ mine=o[code]; if(lbErr || !mine) return; }   /* 내 칸을 못 읽으면 쓰지 않음 (다음 판에 다시) */
      if(mine) o[code]=mine;
      if(!mine || (mine.s|0)<score){ o[code]=rec; newRec[k]=1; try{ await NET.put(path, rec); }catch(e){} } }));
    ledPaint(); return newRec; }
  /* ══ 시작 화면 ══ */
  function title(){ phase="title"; const r=REC();
    PUI.menu(U, {g:"fruit", title:"과일 합치기", sub:"같은 과일끼리 닿으면 쑥! 수박까지 만들어요", av:api.av, nick:api.nick, stats:[["trophy",(r.best|0).toLocaleString(),"내 최고"],[EMO[r.top|0],FR[r.top|0][1],"가장 큰 과일"]],
      more:'<div class="puExtra">'+ledHTML+'</div>', st:{fruit:ART.map(a=>a.c)}, primary:{k:"go", label:"시작!", ic:"play"}, pay:MG.payLeft("fruit"), onPick:()=>{ try{ SFX.up(); }catch(e){} begin(); }});
    ledPaint(); }
  /* ══ 게임 ══ */
  let RG=[], combo=0, lastM=-9, gt=0, B=[], P=[], TX=[], score=0, aimX=BW/2, held=0, next=0, cool=0, danger=0, over=false, idn=0, made={}, maxLv=0, drops=0, merges=0, acc=0, holdOn=false, shake=0;
  const rnd=()=>{ const r=Math.random()*100; return r<30?0:r<55?1:r<75?2:r<90?3:4; };
  function begin(){ PUI.menuHide(U); phase="ready"; B=[]; P=[]; TX=[]; RG=[]; combo=0; lastM=-9; gt=0; score=0; over=false; danger=0; made={}; maxLv=0; drops=0; merges=0; cool=.2; held=rnd(); next=rnd(); aimX=BW/2; fit(); nxPaint(); top(); evoPaint(); PUI.count(U, ()=>{ if(phase==="ready") phase="play"; }, fast); }
  function nxPaint(){ nxg.clearRect(0,0,68,68); const a=ART[next]; if(!a) return; const s=Math.min(1, 26/(FR[next][2]*SC)); nxg.save(); nxg.translate(34,36); nxg.scale(s,s); nxg.drawImage(a.c,-a.h,-a.h); nxg.restore(); }
  function top(){ $(".frTop .sc").textContent=score.toLocaleString(); $(".frTop .bs").textContent="🏆 "+Math.max(REC().best|0, score).toLocaleString(); }
  function drop(){ if(phase!=="play" || over || cool>0) return; const r=FR[held][2]; const x=Math.max(r, Math.min(BW-r, aimX)); B.push({id:++idn, x, y:HOLD_Y, vx:(Math.random()-.5)*4, vy:60, r, lv:held, a:0, age:0, sc:1});
    drops++; held=next; next=rnd(); cool=fast?.3:.55; nxPaint(); try{ SFX.tone(520,.07,"sine",.04,300); }catch(e){} }
  function merge(a, b){ a.dead=b.dead=true; const lv=a.lv, mx=(a.x*a.r*a.r+b.x*b.r*b.r)/(a.r*a.r+b.r*b.r), my=(a.y*a.r*a.r+b.y*b.r*b.r)/(a.r*a.r+b.r*b.r); merges++;
    if(lv>=FR.length-1){ score+=PTS[lv]*4+100; burst(mx,my,lv,40); text(mx,my,"🍉🍉 펑! +"+(PTS[lv]*4+100),"#ff5ce1"); shake=.5; try{ SFX.win(); }catch(e){} return; }
    const n=lv+1, r=FR[n][2]; B.push({id:++idn, x:Math.max(r,Math.min(BW-r,mx)), y:Math.min(BH-r,my), vx:(a.vx+b.vx)/2, vy:Math.min(0,(a.vy+b.vy)/2)-60, r, lv:n, a:0, age:2, sc:.55}); score+=PTS[n];
    burst(mx,my,n,10+n*2); const nmT=FR[n][0]+"!"; RG.push({x:mx,y:my,r:r*.6,t:.45,c:FR[n][3]}); const nm=n>maxLv; maxLv=Math.max(maxLv,n); if(nm) evoPaint();
    combo=gt-lastM<1.1?combo+1:1; lastM=gt; if(combo<2) text(mx,my-r*.4,nmT,"#fff"); if(combo>=2){ const cb=combo*3; score+=cb; text(mx,my-r*.4,nmT+" 콤보 x"+combo+" +"+cb,"#ffe14d"); try{ SFX.tone(700+combo*90,.1,"square",.03); }catch(e){} }
    if(!made[n]){ made[n]=1; if(n>=4) sayW(FR[n][0]); } try{ SFX.tone(440*Math.pow(1.122,n),.14,"triangle",.05,0); SFX.tone(660*Math.pow(1.122,n),.12,"sine",.03,0,.05); }catch(e){} if(n>=8) shake=.25; top(); }
  function burst(x,y,lv,n){ for(let i=0;i<n;i++){ const a=Math.random()*7, s=120+Math.random()*320; P.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-120,t:.6+Math.random()*.4,c:i%3?FR[lv][3]:"#fff",r:3+Math.random()*5}); } }
  function text(x,y,t,c){ let hw=110; try{ g.font='900 32px Jua, "Noto Sans KR", sans-serif'; hw=Math.min(BW/2-4, Math.max(60, g.measureText(t).width/2+12)); }catch(e){}   /* (v757) 긴 글(「orange! 콤보 x2」)이 상자 왼쪽·오른쪽에서 잘리던 것 */ x=Math.max(hw,Math.min(BW-hw,x)); let cy=y; for(const o of TX.filter(o=>Math.abs(o.x-x)<200).sort((a,b)=>b.y-a.y)){ if(o.y>cy-40){ o.y=cy-40; o.tt=Math.min(o.tt,.6); } cy=o.y; } TX.push({x,y,t,c,tt:1.1}); }
  function phys(h){ const L=B;
    for(const b of L){ b.vy+=GRAV*h; b.vx*=1-.6*h; const sp=Math.hypot(b.vx,b.vy); if(sp>1400){ b.vx*=1400/sp; b.vy*=1400/sp; } if(b.vy<-700) b.vy=-700; b.x+=b.vx*h; b.y+=b.vy*h; b.a+=b.vx/b.r*h; b.age+=h; if(b.sc<1) b.sc=Math.min(1,b.sc+h*4); }
    for(const b of L) b.cn=0;
    for(let it=0;it<5;it++){
      for(let i=0;i<L.length;i++){ const a=L[i]; if(a.dead) continue;
        for(let j=i+1;j<L.length;j++){ const b=L[j]; if(b.dead) continue; const dx=b.x-a.x, dy=b.y-a.y, rr=a.r+b.r; if(dx*dx+dy*dy>=rr*rr+1) continue;
          if(a.lv===b.lv && a.age>.05 && b.age>.05){ merge(a,b); break; }
          const d=Math.sqrt(dx*dx+dy*dy)||.01, nx=dx/d, ny=dy/d, ov=rr-d; if(ov<=0) continue; const ma=a.r*a.r, mb=b.r*b.r, ta=mb/(ma+mb), tb=ma/(ma+mb);
          a.x-=nx*ov*ta; a.y-=ny*ov*ta; b.x+=nx*ov*tb; b.y+=ny*ov*tb; if(it===0){ a.cn++; b.cn++; if(!a.land && a.age>.2){ a.land=1; a.sq=.22; } if(!b.land && b.age>.2){ b.land=1; b.sq=.22; } }
          if(it===0){ const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny; if(vn<0){ const j=-(1.15)*vn/(1/ma+1/mb); a.vx-=j*nx/ma; a.vy-=j*ny/ma; b.vx+=j*nx/mb; b.vy+=j*ny/mb;
              const tx=-ny, ty=nx, vt=(b.vx-a.vx)*tx+(b.vy-a.vy)*ty, jt=vt*.08/(1/ma+1/mb); a.vx+=jt*tx/ma; a.vy+=jt*ty/ma; b.vx-=jt*tx/mb; b.vy-=jt*ty/mb; } } } }
      for(const b of L){ if(b.dead) continue; if(b.x<b.r){ b.x=b.r; if(b.vx<0) b.vx*=-.2; } if(b.x>BW-b.r){ b.x=BW-b.r; if(b.vx>0) b.vx*=-.2; } if(b.y>BH-b.r){ b.y=BH-b.r; if(b.vy>0) b.vy*=-.12; b.vx*=.985; if(!b.land){ b.land=1; b.sq=.22; } } } }
    if(L.some(b=>b.dead)) B=L.filter(b=>!b.dead); }
  function step(dt){ if(phase!=="play" || over) return; cool=Math.max(0,cool-dt); gt+=dt; for(const b of B) if(b.sq>0) b.sq=Math.max(0,b.sq-dt); for(const q of RG){ q.t-=dt; q.r+=dt*420; } RG=RG.filter(q=>q.t>0);
    acc+=dt; const H=1/120; let n=0; while(acc>=H && n<12){ phys(H); acc-=H; n++; } if(n>=12) acc=0;
    for(const p of P){ p.vy+=900*dt; p.x+=p.vx*dt; p.y+=p.vy*dt; p.t-=dt; } P=P.filter(p=>p.t>0); for(const t of TX){ t.tt-=dt; t.y-=40*dt; } TX=TX.filter(t=>t.tt>0); shake=Math.max(0,shake-dt);
    const hi=B.some(b=>b.age>1.5 && b.y-b.r<LINE); danger=hi?danger+dt:Math.max(0,danger-dt*2); if(danger>2.5) gameOver();
    if(bot && cool<=0 && !over){ botAim(); drop(); } }
  function botAim(){ /* 같은 과일 위로 · 없으면 아무 데나 */ const same=B.filter(b=>b.lv===held).sort((a,b)=>a.y-b.y)[0]; aimX=same && Math.random()<.35?same.x+(Math.random()-.5)*8:FR[held][2]+Math.random()*(BW-2*FR[held][2]); }
  async function gameOver(){ if(over) return; over=true; phase="over"; try{ SFX.bad(); }catch(e){} const r=REC(); const isBest=score>(r.best|0); r.best=Math.max(r.best|0,score); r.top=Math.max(r.top|0,maxLv); r.n=(r.n|0)+1; st("hyeng_proto_frr", r);
    const coins=score>=1500?9:score>=800?7:score>=300?5:3;
    const got=PUI.award(api, {title:score+"점", sub:"과일 합치기", rows:null, coins, again:{}, upd:(b,t)=>{ b.best=Math.max(b.best|0,score); t.top=Math.max(t.top|0,maxLv); }});   /* (v734 #48) 🪙 = 판이 끝난 순간 (예전: 순위 저장이 끝난 뒤 · 그 사이 닫으면 최고 기록만 남고 🪙 는 안 들어옴) */
    let nr={}; try{ nr=await lbSave(score); }catch(e){} if(gone) return; const rk=rows("W").findIndex(x=>x.c===code)+1;
    setTimeout(()=>{ if(gone) return; const left=MG.payLeft("fruit");
      PUI.result(U, {res:"win", stars:score>=1500?3:score>=800?2:score>=300?1:0, title:isBest?"내 최고 기록!":score.toLocaleString()+"점!", sub:"가장 큰 과일 "+EMO[maxLv]+" "+FR[maxLv][0]+" ("+FR[maxLv][1]+")", av:api.av,
        rewards:[["🪙", got>0?"+"+got:"0", got>0?"코인":"오늘 상 끝"],["🍉", score.toLocaleString(), "점", isBest],["trophy", rk?rk+"등":"-", "이번 주"]],
        extra:(nr.W?'📟 <b style="color:#c22f7e">이번 주 기록 NEW!</b> ':'')+(nr.A?'<b style="color:#c22f7e">전체 기록 NEW!</b>':''), prog:{t:"오늘 🪙 상 "+(3-left)+" / 3판", v:(3-left)/3},
        onAgain:()=>api.restart({go:"play"}), onMenu:()=>api.restart({}), onOut:()=>MG.exit()}); }, fast?50:900); }
  /* ── 조작: 상자를 눌러 끌기 → 떼면 떨어짐 · 키보드 ←→ 스페이스 ── */
  const toX=e=>{ const r=cv.getBoundingClientRect(); return (e.clientX-r.left)/r.width*BW; };
  cv.addEventListener("pointerdown", e=>{ if(phase!=="play") return; e.preventDefault(); holdOn=true; aimX=toX(e); try{ cv.setPointerCapture(e.pointerId); }catch(_){} });
  cv.addEventListener("pointermove", e=>{ if(phase!=="play") return; if(holdOn || e.pointerType==="mouse") aimX=toX(e); });
  const up=e=>{ if(!holdOn) return; holdOn=false; aimX=toX(e); drop(); }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", ()=>{ holdOn=false; });
  const onKey=e=>{ if(phase!=="play") return; if(e.key==="ArrowLeft") aimX-=24; else if(e.key==="ArrowRight") aimX+=24; else if(e.key===" "||e.key==="Enter"){ drop(); e.preventDefault(); } };
  window.addEventListener("keydown", onKey);
  /* ── 그리기 ── */
  function paint(){ fit(); const s=SC; g.setTransform(1,0,0,1,0,0); g.clearRect(0,0,cv.width,cv.height); const sh=shake>0?(Math.random()-.5)*shake*16*s:0; g.setTransform(s,0,0,s,sh,0);
    g.drawImage(BXC,0,0,BXC.width,BXC.height,0,0,BW,BH);
    /* 선 */ const dg=danger>0; if(dg){ const q=g.createLinearGradient(0,0,0,LINE+90); q.addColorStop(0,"rgba(255,59,92,"+(.2+.14*Math.sin(performance.now()/120))+")"); q.addColorStop(1,"rgba(255,59,92,0)"); g.fillStyle=q; g.fillRect(0,0,BW,LINE+90); }
    /* 사탕 줄 (넘치면 안 되는 선) */ g.lineCap="round"; g.strokeStyle=dg?"#ff3b5c":"rgba(255,120,130,.75)"; g.lineWidth=dg?9:7; g.beginPath(); g.moveTo(4,LINE); g.lineTo(BW-4,LINE); g.stroke(); g.strokeStyle=dg&&Math.floor(performance.now()/180)%2?"#ffe14d":"#fff"; g.lineWidth=dg?6:4.5; g.setLineDash([13,17]); g.beginPath(); g.moveTo(10,LINE); g.lineTo(BW-6,LINE); g.stroke(); g.setLineDash([]); g.lineCap="butt";
    if(phase==="play" && !over){ const r=FR[held][2], x=Math.max(r,Math.min(BW-r,aimX)); g.strokeStyle="rgba(36,49,74,.18)"; g.lineWidth=3; g.setLineDash([6,10]); g.beginPath(); g.moveTo(x,HOLD_Y+r); g.lineTo(x,BH); g.stroke(); g.setLineDash([]); cloud(x); if(cool<=0||fast) art(held,x,HOLD_Y,0,1, cool>0?.5:1); }
    for(const b of B) art(b.lv,b.x,b.y,b.a,b.sc,1, b.sc<.9||b.vy>520?"w":b.cn>=4?"s":"n", b.sq);
    /* 과즙 (고리 + 톡톡 튀는 물방울) */
    for(const q of RG){ const k=Math.max(0,q.t/.45); g.globalAlpha=k; g.strokeStyle="#fff"; g.lineWidth=13*k+3; g.beginPath(); g.arc(q.x,q.y,q.r,0,7); g.stroke(); g.strokeStyle=q.c; g.lineWidth=8*k+2; g.beginPath(); g.arc(q.x,q.y,q.r,0,7); g.stroke(); g.lineCap="round"; g.lineWidth=7*k+2; for(let i=0;i<10;i++){ const a=i*.628+q.x, r0=q.r*1.14, r1=q.r*(1.3+.12*(i%2)); g.beginPath(); g.moveTo(q.x+Math.cos(a)*r0,q.y+Math.sin(a)*r0); g.lineTo(q.x+Math.cos(a)*r1,q.y+Math.sin(a)*r1); g.stroke(); } g.lineCap="butt"; } g.globalAlpha=1;
    for(const p of P){ g.globalAlpha=Math.min(1,p.t*2); const v=Math.hypot(p.vx,p.vy)||1, cx=p.vx/v, sx=p.vy/v, L=p.r*(1.5+Math.min(1.6,v/320)); g.fillStyle=p.c; g.beginPath(); g.moveTo(p.x-cx*L,p.y-sx*L); g.quadraticCurveTo(p.x-sx*p.r*1.25,p.y+cx*p.r*1.25,p.x+cx*p.r,p.y+sx*p.r); g.quadraticCurveTo(p.x+sx*p.r*1.25,p.y-cx*p.r*1.25,p.x-cx*L,p.y-sx*L); g.fill(); if(p.r>4.5){ g.fillStyle="rgba(255,255,255,.8)"; g.beginPath(); g.arc(p.x-p.r*.15,p.y-p.r*.2,p.r*.26,0,7); g.fill(); } } g.globalAlpha=1;
    g.textAlign="center"; g.font='900 32px Jua, "Noto Sans KR", sans-serif'; for(const t of TX){ g.globalAlpha=Math.min(1,t.tt*1.6); g.lineWidth=6; g.strokeStyle="rgba(36,49,74,.8)"; g.strokeText(t.t,t.x,t.y); g.fillStyle=t.c; g.fillText(t.t,t.x,t.y); } g.globalAlpha=1;
    if(over){ g.fillStyle="rgba(36,49,74,.55)"; g.fillRect(0,0,BW,BH); g.fillStyle="#fff"; g.font='900 56px Jua, sans-serif'; g.fillText("끝!",BW/2,BH/2-10); g.font='900 34px sans-serif'; g.fillText(score.toLocaleString()+"점",BW/2,BH/2+44); } }
  function art(lv,x,y,a,sc,al,ex,sq){ const A=ART[lv]; if(!A) return; g.save(); g.globalAlpha=al; g.translate(x,y); const q=sq>0?Math.sin(sq/.22*Math.PI)*.16:0; g.scale(1+q,1-q); g.rotate(a*.35); const k=sc/SC; g.scale(k,k); g.drawImage(ex==="s"?A.s:ex==="w"?A.w:A.c,-A.h,-A.h); g.restore(); }
  function cloud(x){ const y=26, t=performance.now()/400; g.save(); g.translate(x, y+Math.sin(t)*3); const C=[[-34,6,20],[-14,-6,24],[12,-8,22],[32,4,18],[0,10,22]], all=(d,c)=>{ g.fillStyle=c; g.beginPath(); C.forEach(([cx,cy,r])=>{ g.moveTo(cx+r+d,cy); g.arc(cx,cy,r+d,0,7); }); g.fill(); }; all(3.5,"#7a93c4"); all(0,"#dcebff"); g.fillStyle="#fff"; g.beginPath(); C.forEach(([cx,cy,r])=>{ g.moveTo(cx+r*.9,cy-4); g.arc(cx,cy-4,r*.86,0,7); }); g.fill();   /* (v761) 뭉게구름 */
    g.fillStyle="#2b1d2a"; [-10,10].forEach(ex=>{ g.beginPath(); g.arc(ex,2,3.5,0,7); g.fill(); }); g.strokeStyle="#2b1d2a"; g.lineWidth=2.5; g.beginPath(); g.arc(0,6,5,.2*Math.PI,.8*Math.PI); g.stroke(); g.fillStyle="rgba(255,110,140,.5)"; [-18,18].forEach(ex=>{ g.beginPath(); g.ellipse(ex,9,5,3,0,0,7); g.fill(); }); g.restore(); }
  /* ── 틀 ── */
  function tick(dt){ if(gone || paused) return; if(fast) dt*=1; step(dt);
    tabT+=dt; tabHold=Math.max(0,tabHold-dt); if(tabT>5 && !tabHold){ tabT=0; tabK=TABS[(TABS.findIndex(t=>t[0]===tabK)+1)%3][0]; ledPaint(); } }
  function render(){ if(phase!=="title") paint(); }
  function dispose(){ gone=true; window.removeEventListener("keydown", onKey); try{ R.remove(); }catch(e){} }
  fit(); title(); lbLoad(); if((api.opt||{}).go==="play") begin(); ready=true;
  return {scene, cam, tick, render, dispose, pause:v=>{ paused=!!v; },
    get B(){ return B; }, get score(){ return score; }, get over(){ return over; }, get phase(){ return phase; }, get ready(){ return ready; }, get maxLv(){ return maxLv; }, get merges(){ return merges; }, get drops(){ return drops; }, get held(){ return held; },
    set bot(v){ bot=!!v; }, set fast(v){ fast=v?1:0; }, aim:x=>{ aimX=x; }, drop, begin, title, tab:k=>{ tabK=k; tabHold=12; ledPaint(); }, get tabK(){ return tabK; }, get lb(){ return LB; }, lbLoad, keys:()=>keys(now()), gameOver, FR, step:dt=>step(dt) };
}
MG.reg("fruit", {ic:"🍉", nm:"과일 합치기", tag:"같은 과일을 합쳐 수박까지 · 📟 이번 주 · 이번 달 · 전체 랭킹", bg:"linear-gradient(135deg,#ff4d5e,#ffd84a 45%,#38b25a)", big:"🍒🍉", menu:true,
  how:[["🍒","같은 과일끼리 닿으면 다음 과일로"],["📟","형광판 랭킹: 이번 주 · 이번 달 · 전체"]], payTxt:"점수 따라 🪙 3~9",
  bestTxt:(b,t)=>'🏆 최고 '+(b.best|0)+'점', ui:{look:false, btns:[]}, start});
})();
