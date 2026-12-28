/* ☁️ 새 하늘 타워 자동 선수 (시험 전용 · 게임에는 안 들어감)
   T2BOT({mode, seed, wind, from, to, max, dumb, rnd})
   · 길 차례(TW.t2.route)를 따라 판에서 판으로 · 진짜 물리(twStep)로 1/90초씩
   · 똑똑한 선수: 움직이는 위험(막대·바늘·레이저·공)은 앞날을 계산해서 달리기/점프/기다리기/물러서기 중 안 맞는 것
     + 함정마다 요령 (벽 점프 · 원판 널빤지 · 시소 · 박자 · 구멍 벽 · 가짜 문 · 도망 발판 · 톡 점프 · 바람·미는 길 버티기)
   · dumb = 「앞으로 달리며 점프만 누르는 선수」 — 끝에서 뛰기 + 0.3~0.9초마다 아무 때나 점프 · 기다리지 않음 · 꾹만
   · stopFall = 떨어지거나 그물에 걸리면 바로 끝 (한 번에 깨기 시험) · clk = 시작 시각 (함정 박자 바꾸기)
   · (v755 재기) kid = 「보통 아이」 — 똑똑한 선수와 같은 길이지만 손이 조금 서툼: {e: 끝보다 이만큼(m) 일찍 뛸 수 있음 · lag: 막대 계획 점프가 이만큼(초) 늦거나 이르게 · aim: 옆으로 겨냥 흔들림(m)}
   · (v769) noWait = 「기다리지 않는 선수」 — 겨냥과 끝에서 뛰기는 똑똑한 선수와 같지만 한 번도 서서 기다리지 않음 (기믹이 정말 필요한지 재기 · 안 보이는 판은 가운데로, 반짝 젤리는 아무거나)
   · noSide = 옆으로 꺾기(도망 발판 미리 꺾기 · 바람/미는 길 버티기)를 안 하는 선수 — 「옆으로 뛰라던 곳이 그냥 지나가지는지」
   결과: {ok, t, falls, dead, k, n, stuck:[…], laneT:{id:초}, log:[…]} */
window.T2BOT = function(opt){
  opt = Object.assign({mode:"t2c", seed:"2026-12-17", wind:"calm", from:0, to:null, max:1800, dumb:false, rnd:1, keep:false}, opt||{});
  const H = HOUSE, T = H.TW, X = 0.24, dt = 1/90;
  let rs = opt.rnd*9973 % 233280 || 7; const rnd = () => (rs = (rs*9301+49297) % 233280) / 233280;
  if(!opt.keep){ T.bot = true; T.seed = opt.seed; T.t2wind = opt.wind; H.twBuild(opt.mode); }
  const Q = T.t2; T.bot = true; T.on = true; T.fin = false; T.dead = 0; T.fall = 0; T.clk = opt.clk || 0; T.t0 = performance.now(); TW2.reset();
  TW2.padSpawn(opt.from, true); T.yaw = 0; T.jh = 0; T.buf = 0; T.inp.x = T.inp.y = 0; T.key = {};
  const R = Q.route, to = opt.to == null ? 1e9 : opt.to;
  const idxOf = s => (s && s.rti != null) ? s.rti : -1;
  let k = idxOf(T.cps[opt.from]); if(k < 0) k = 0;
  const top = s => s.max.y, ctr = s => [(s.min.x+s.max.x)/2, (s.min.z+s.max.z)/2];
  const onTop = (s, x, z) => s.rnd ? Math.hypot(x-s.rnd[0], z-s.rnd[1]) < s.rnd[2]+X*0.75 : (x+X > s.min.x && x-X < s.max.x && z+X > s.min.z && z-X < s.max.z);
  const near = (s, x, z) => { if(s.rnd){ const dx=x-s.rnd[0], dz=z-s.rnd[1], d=Math.hypot(dx,dz)||1, r=Math.max(0, s.rnd[2]-0.35); return d<=r ? [x,z] : [s.rnd[0]+dx/d*r, s.rnd[1]+dz/d*r]; }
    const m = Math.min(0.42, (s.max.x-s.min.x)/2-0.03), n = Math.min(0.42, (s.max.z-s.min.z)/2-0.03); return [Math.max(s.min.x+m, Math.min(s.max.x-m, x)), Math.max(s.min.z+n, Math.min(s.max.z-n, z))]; };
  const gapTo = (s, x, z) => { if(s.rnd) return Math.max(0, Math.hypot(x-s.rnd[0], z-s.rnd[1])-s.rnd[2]-X); const dx=Math.max(s.min.x-(x+X), (x-X)-s.max.x, 0), dz=Math.max(s.min.z-(z+X), (z-X)-s.max.z, 0); return Math.hypot(dx,dz); };
  const reach = rise => { const disc = 86.49-52*Math.max(-3, rise); if(disc < 0) return 0; const t = (9.3+Math.sqrt(disc))/26; return 4.4*t + 0.2; };
  /* (v769) 보고 기다리기 — 다음 판이 내려앉을 때 괜찮을지 */
  const NW = !!opt.noWait, sTop = TW2.lasU, seen = new Map();
  const boxAt = (s, t) => s.mv2 ? TW2.mvBox(s, t) : {x0:s.min.x, x1:s.max.x, z0:s.min.z, z1:s.max.z, y:s.max.y};
  const nearB = (b, x, z) => { const m=Math.min(0.42,(b.x1-b.x0)/2-0.03), n=Math.min(0.42,(b.z1-b.z0)/2-0.03); return [Math.max(b.x0+m,Math.min(b.x1-m,x)), Math.max(b.z0+n,Math.min(b.z1-n,z))]; };
  const gapB = (b, x, z) => Math.hypot(Math.max(b.x0-(x+X),(x-X)-b.x1,0), Math.max(b.z0-(z+X),(z-X)-b.z1,0));
  const okLeft = (s, t) => s.cy ? TW2.cyLeft(s, t) : 9;
  const isSch = s => !!(s && (s.cy || s.mv2 || s.spk || s.t2inv || s.pop));
  /* 지금 가면 되는가 → {go, aim, tl} */
  const hopPlan = (cur, tg, p, vf, contig, T0) => { let tl=T0+0.7, tj=T0, a=null, ok=true; const cb0=boxAt(cur,T0);
    for(let i=0;i<4;i++){ const b=boxAt(tg,tl); a=nearB(b,p.x,p.z); let ex=a[0]-p.x, ez=a[1]-p.z; const q=Math.hypot(ex,ez)||1; ex/=q; ez/=q; let ed=0; while(ed<4 && p.x+ex*ed+X>cb0.x0 && p.x+ex*ed-X<cb0.x1 && p.z+ez*ed+X>cb0.z0 && p.z+ez*ed-X<cb0.z1) ed+=0.05;
      const te=ed/4.4+Math.max(0,4.4-vf)/4.4*(cur.kind==="ice" ? Math.min(0.8/(cur.slip||2.2), ed*0.5) : 0.06); tj=T0+te; const b2=boxAt(tg,tl), c2=boxAt(cur,tj);
      if(contig){ tl=tj; ok=true; a=nearB(b2,p.x,p.z); continue; }
      const rise=b2.y-c2.y, dsc=86.49-52*Math.max(-3,rise); if(rise>1.35 || dsc<0){ ok=false; tl=tj+0.5; continue; } const fl=(9.3+Math.sqrt(dsc))/26; tl=tj+fl;
      const lx=p.x+ex*ed+(cur.mv2?boxAt(cur,tj).x0-cb0.x0:0), lz=p.z+ez*ed+(cur.mv2?boxAt(cur,tj).z0-cb0.z0:0), g=gapB(boxAt(tg,tl),lx,lz); ok = g < 4.4*fl-0.45; }
    if(ok && tg.cy) ok = okLeft(tg, tl-0.08) > 0.08+(contig?0.42:0.38) ; if(ok && cur.cy) ok = okLeft(cur, T0) > (tj-T0)+0.03;
    return {go:ok, aim:a, tl}; };
  /* 위험 앞날 (몸 = x,z · 발 높이 y · 시각 Tq) */
  const hazAt = (L, x, y, z, Tq) => { for(const s of L){
      if(s.kind==="spin" || s.kind==="sweep"){ if(y+1.15 < s.y0-0.02 || y > s.y1+0.02) continue; const a=-(Tq*s.sp+(s.ph||0)), ex=Math.cos(a), ez=Math.sin(a), rx=x-s.c[0], rz=z-s.c[1];
        let tt=Math.max(s.kind==="spin" ? -s.len : -(s.len2||0), Math.min(s.len, rx*ex+rz*ez)); if(s.r0 && Math.abs(tt)<s.r0) tt=(tt<0?-s.r0:s.r0); if(s.kind==="sweep" && Math.abs(tt)<=0.3) continue; if(Math.hypot(rx-ex*tt, rz-ez*tt) < (s.kind==="sweep" ? (s.th||0.1) : 0.09)+X+0.1) return s; }
      else if(s.kind==="laser"){ if(y+1.15 < s.y0-0.02 || y > s.y1+0.02) continue; const F=s.F, u=TW2.lasU(s,Tq); if(u==null) continue; const up=(x-F.cx)*F.d[0]+(z-F.cz)*F.d[1], wp=(x-F.cx)*F.n[0]+(z-F.cz)*F.n[1]; if(Math.abs(up-u) < (s.roll?0.24:0.07)+X+0.12 && Math.abs(wp) < 1.4) return s; }
      else if(s.kind==="pend"){ const th=s.amp*Math.sin(Tq*s.sp+s.ph), n=s.F.n, gx=s.G.position.x, gz=s.G.position.z, bx=gx+n[0]*Math.sin(th)*s.L, bz=gz+n[1]*Math.sin(th)*s.L, by=s.py-Math.cos(th)*s.L;
        const qx=Math.max(x-X,Math.min(x+X,bx)), qy=Math.max(y,Math.min(y+1.15,by)), qz=Math.max(z-X,Math.min(z+X,bz)); if(Math.hypot(qx-bx,qy-by,qz-bz) < s.rad+0.18) return s; }
      else if(s.kind==="kill"){ if(x+X>s.min.x-0.05 && x-X<s.max.x+0.05 && z+X>s.min.z-0.05 && z-X<s.max.z+0.05 && y+1.15>s.min.y && y<s.max.y) return s; } } return null; };
  const KID = opt.kid || null, kr = () => KID ? rnd() : 0;
  const st = {early:KID ? kr()*KID.e : 0, lag:0, aimO:0, aimK:-1, tr:[], t:0, falls0:0, stuck:[], laneT:{}, log:[], lastK:k, lastKT:0, jumpOn:false, tap:false, dumbT:0.5, wd:null, sawGo:false, plGo:false};
  let lane = -1, laneT0 = 0;
  Q.ev = []; let nHit = 0;
  while(st.t < opt.max && !T.fin && T.cp < to){
    if(opt.stopFall && Q.ev.length){ nHit = Q.ev.length; break; }   /* 한 번에 깨기 시험 — 떨어지거나 그물에 걸리면 끝 */
    /* (v773) 41층부터 = 새 기믹 — 그 칸 앞에 서면 nwplay.js 의 요령으로 넘고, 다시 여기로 */
    if(window.NWPs && T.onG && !opt.dumb){ const F=TW2.FR(Math.min(T.cp,Q.n-1)), a=(T.p.x-F.cx)*F.d[0]+(T.p.z-F.cz)*F.d[1], w=(T.p.x-F.cx)*F.n[0]+(T.p.z-F.cz)*F.n[1], e=Q.encs.find(q=>q.f===T.cp && NWK[q.k] && a>q.v-0.45 && a<q.v+({ufo:2.0,snow:1.3,moon:1.0,jet:1.0}[q.k]||0.8)); if(e && Math.abs(w)<2 && T.gnd && T.gnd.fl===T.cp){ const y=T.gnd.max.y, r=NWPs({f:e.f, v:e.v, ph:e.ph, k:e.k, y, end:e.v+TW2.E[e.k].len(TW2.zoneOf(e.f), e.ph)}, {how:"smart", cont:1, max:90, rnd:opt.rnd}); st.t+=r.t; (st.nw=st.nw||[]).push([e.f,e.k,e.ph,r.ok,r.t,r.falls]); if(!r.ok && !r.back){ st.stuck.push({nw:[e.f,e.k,e.ph], r}); break; } st.pp=null; st.spP=null; st.hop=null; st.lastKT=st.t; T.jh=0; if(r.ok){ const en=e.v+TW2.E[e.k].len(TW2.zoneOf(e.f), e.ph); for(let i=0;i<R.length;i++){ const s=R[i].s; if(!s || !s.min || R[i].f!==e.f || s.fl!==e.f) continue; const c=ctr(s), cv=(c[0]-F.cx)*F.d[0]+(c[1]-F.cz)*F.d[1]; if(cv<en && cv>e.v) k=Math.max(k,i); } st.lastK=k; } else if(T.gnd && idxOf(T.gnd)>=0) k=idxOf(T.gnd); continue; } }
    st.t += dt; const p = T.p, v = T.v;
    /* 다시 섰으면 (떨어짐 · 그물) — 선 자리의 길 차례로 */
    if(st.pp && Math.hypot(p.x-st.pp[0], p.y-st.pp[1], p.z-st.pp[2]) > 2.5){ let best = idxOf(T.cps[T.cp]); for(let i=0;i<R.length;i++){ const s=R[i].s; if(s && s.on && onTop(s, p.x, p.z) && Math.abs(top(s)-p.y) < 0.1 && Math.abs(i-st.lastK) < 80) best = i; } if(best >= 0) k = best; st.lastK = Math.min(st.lastK, k); }
    st.pp = [p.x, p.y, p.z];
    /* 지금 판 → 길 차례 k */
    const inC = s => !(s.cy && s.cy.ty==="hot") || (p.x>s.min.x && p.x<s.max.x && p.z>s.min.z && p.z<s.max.z);   /* 달아오르는 바닥 = 몸 가운데가 들어가야 그 줄 */
    if((T.onG || (T.gnd && T.gnd.kind==="bounce")) && T.gnd && inC(T.gnd)){ let j = idxOf(T.gnd); if(j < 0 && T.gnd.ss){ j = idxOf(T.gnd.ss.segs[0]); const u = T.gnd.k/(T.gnd.ss.segs.length-1); if(u > 0.5) j = idxOf(T.gnd.ss.segs[T.gnd.ss.segs.length-1]); }
      if(j < 0 && T.gnd.pl) j = idxOf(T.gnd.pl.disc.planks[2]);
      if(j >= 0 && (j > k || j < k-1)) k = j; else if(j >= 0 && j === k-1 && R[k] && R[k].s && !R[k].s.on) k = j; }
    if(T.onG){ let g=0; while(g++<4 && R[k+1] && R[k+1].s && R[k+1].act!=="climb" && onTop(R[k+1].s, p.x, p.z) && inC(R[k+1].s) && Math.abs(top(R[k+1].s)-p.y)<0.06) k++; }   /* 이미 다음 판 위 (쉼터 땅 위 등) */
    if(k > st.lastK){ st.lastK = k; st.lastKT = st.t; }
    if(st.t - st.lastKT > 25){ const g=T.gnd; st.stuck.push({k, kmax:st.lastK, f:T.cp, act:R[k+1] && R[k+1].act, p:[+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], onG:T.onG, g:g ? [g.kind, g.fl, g.rti, !!g.hw, !!g.t2net, +g.max.y.toFixed(2)] : null}); break; }
    const L0 = Q.laneOf[Math.min(T.cp, Q.n-1)]; if(L0 !== lane){ if(lane >= 0) st.laneT[lane] = +(st.t-laneT0).toFixed(1); lane = L0; laneT0 = st.t; }
    const nx = R[k+1]; if(!nx){ break; } let tg = nx.s; let cur = T.onG ? T.gnd : null;
    if(cur && R[k] && R[k].s && R[k].s !== cur && R[k].s.on && onTop(R[k].s, p.x, p.z) && Math.abs(top(R[k].s)-p.y) < 0.06) cur = R[k].s;   /* 두 판이 붙은 곳 = 길 차례 판 기준 */
    /* 겨냥점 */ let aim = near(tg, p.x, p.z);
    if(KID && KID.aim){ if(st.aimK !== k){ st.aimK = k; st.aimO = (kr()*2-1)*KID.aim; } const F0 = TW2.FR(tg.fl != null ? tg.fl : T.cp); aim = [aim[0]+F0.n[0]*st.aimO, aim[1]+F0.n[1]*st.aimO]; }
    if(nx.act === "saw0" && nx.sw){ aim = ctr(nx.sw.segs[Math.min(3, nx.sw.segs.length-1)]); }   /* 시소 첫 칸은 좁아서 안쪽을 겨냥 */
    if(nx.act === "dodge" && tg.t2dodge && !tg.t2dodge.go && !opt.noSide){ const c = ctr(tg); aim = [c[0]+tg.t2dodge.dir[0], c[1]+tg.t2dodge.dir[1]]; }
    for(const L of Q.lamps) if(L.k>0.4) L.L.forEach(s=>seen.set(s, T.clk||0)); for(const s of Q.spk) if(s.spk.k>0.5) seen.set(s, T.clk||0);
    if(tg.mv2 && !T.onG && st.hop && st.hop.k===k) aim = nearB(boxAt(tg, Math.max(T.clk||0, st.hop.tl)), p.x, p.z);
    if((NW || opt.dumb) && (tg.spk || tg.t2inv)){ const F=TW2.FR(tg.fl), c=ctr(tg), w=(c[0]-F.cx)*F.n[0]+(c[1]-F.cz)*F.n[1]; if(st.pickK!==k){ st.pickK=k; st.pick=tg.spk ? [-0.92,0,0.92][Math.floor(rnd()*3)] : 0; } aim=[c[0]+F.n[0]*(st.pick-w), c[1]+F.n[1]*(st.pick-w)]; }
    let dx = aim[0]-p.x, dz = aim[1]-p.z; const dl = Math.hypot(dx, dz); if(dl > 0.05){ dx /= dl; dz /= dl; st.ld = [dx, dz]; } else if(st.ld){ dx = st.ld[0]; dz = st.ld[1]; } else { dx = dz = 0; }   /* 겨냥점에 닿아도 멈추지 않음 (막대 앞에서 서 있지 않게) */
    let jump = false, tap = nx.act === "tap", wait = false;
    const rise = top(tg) - (cur ? top(cur) : p.y), gp = gapTo(tg, p.x, p.z), contig = gp < 0.1 && rise < 0.075 && rise > -0.9;
    /* 끝에서 뛰기 — 다음 걸음에 발밑이 없어지면 */
    const lead = 4.4*dt*1.6 + st.early, leaving = cur && !onTop(cur, p.x+dx*lead, p.z+dz*lead);
    if(T.onG && cur && cur !== tg){
      if(nx.act === "climb"){ /* 사다리 기둥 = 밀면 올라감 */ }
      else if(nx.act === "spring" && rise < 0.3){ }
      else if(!contig){ const dist = Math.hypot(aim[0]-p.x, aim[1]-p.z); const moving = tg.mv2 || tg.pl || tg.t2dodge || tg.beat || tg.hw;
        if(leaving){ if(!opt.dumb && !NW && dist > reach(rise)+0.1 && (moving || cur.mv2 || cur.pl)) wait = true; else jump = true; }
        else if(rise > 0.075 && gp < 0.25 && !tg.climb) jump = true; } }
    /* 함정마다 요령 (똑똑한 선수만) */
    if(!opt.dumb){
      /* 미는 길 · 바람 버티기 */ let px = 0, pz = 0; if(cur && cur.push){ px += cur.push[0]; pz += cur.push[1]; }
      if(Q.wind.k === "side"){ const kz=TW2.SIDE[TW2.zoneOf(T.cp)]*(T.onG?0.45*Math.min(1,Math.hypot(v.x,v.z)/1.5):1); px += Q.wdir[0]*kz; pz += Q.wdir[1]*kz; }
      for(const gu of Q.gusts){ if(p.x>gu.min[0] && p.x<gu.max[0] && p.y>gu.min[1] && p.y<gu.max[1] && p.z>gu.min[2] && p.z<gu.max[2] && (((T.clk||0)+gu.ph)%gu.per)<gu.on){ const kk=T.onG?0.5:1; px += gu.push[0]*kk; pz += gu.push[1]*kk; } }
      if(opt.noSide){ px = pz = 0; }
      if(KID && KID.wc != null){ px *= KID.wc; pz *= KID.wc; }   /* (v765) 바람을 이만큼만 버티는 아이 (1 = 딱 맞게 · 0.5 = 절반만) */
      if((px || pz) && (dx || dz)){ dx = dx*4.4-px; dz = dz*4.4-pz; const q = Math.hypot(dx,dz)||1; dx /= q; dz /= q; }
      /* 🛫 뛰는 자리 — 지금 판에서 다음 판과 가장 가까운 곳까지 걸어가서 뛰기 (비스듬히 멀리 뛰지 않게) */
      if(T.onG && cur && cur !== tg && !contig && !cur.rot && !cur.ss && !cur.mv2 && !cur.pl && !cur.beat && !cur.hw && !cur.push && nx.act !== "climb" && nx.act !== "wall" && !(R[k] && R[k].act === "disc")){
        const bp = near(cur, aim[0], aim[1]), dB = Math.hypot(aim[0]-bp[0], aim[1]-bp[1]), dN = Math.hypot(aim[0]-p.x, aim[1]-p.z), bq = Math.hypot(bp[0]-p.x, bp[1]-p.z);
        if(dN > dB+0.6 && bq > 0.25 && !(leaving && !onTop(cur, p.x+(bp[0]-p.x)/bq*lead, p.z+(bp[1]-p.z)/bq*lead))){ dx = (bp[0]-p.x)/bq; dz = (bp[1]-p.z)/bq; jump = false; wait = false; } }
      /* 🚪 번갈아 열리는 문 — 가장 먼저 열릴 문 앞에 가서 기다림 */
      if(cur && R[k] && R[k].act === "door"){ const F=TW2.FR(cur.fl), vw=(x,z)=>[(x-F.cx)*F.d[0]+(z-F.cz)*F.d[1], (x-F.cx)*F.n[0]+(z-F.cz)*F.n[1]], [vp,wp]=vw(p.x,p.z), T0=T.clk||0; const D=TW.S.filter(s=>s.kind==="door" && s.dr && s.fl===cur.fl && Math.abs(s.min.y-top(cur))<0.3).map(s=>({s, u:vw(...ctr(s))[0], w:vw(...ctr(s))[1]})).filter(d=>d.u>vp-0.42 && ctr(d.s)[0]>cur.min.x-0.2 && ctr(d.s)[0]<cur.max.x+0.2 && ctr(d.s)[1]>cur.min.z-0.2 && ctr(d.s)[1]<cur.max.z+0.2).sort((a,b)=>a.u-b.u);
        if(D.length){ const u0=D[0].u, row=D.filter(d=>Math.abs(d.u-u0)<0.3); let b=null, bs=1e9; row.forEach(d=>{ const walk=Math.hypot(d.w-wp,Math.max(0,u0-vp))/4.4, l=TW2.cyLeft(d.s,T0+walk), sc=l>0.32 ? 0 : l>0 ? 3.6 : -l; if(sc<bs){ bs=sc; b=d; } }); if(NW) b=row.sort((x,y)=>Math.abs(x.w-wp)-Math.abs(y.w-wp))[0];
          const lat=b.w-wp, inD=vp>u0-0.3, l=TW2.cyLeft(b.s,T0); let av, aw; if(NW || inD || (Math.abs(lat)<0.16 && l>(u0+0.42-vp)/4.4+0.05)){ av=1; aw=lat*2; } else { const dv=u0-0.8-vp; av=Math.abs(dv)<0.1?0:Math.max(-1,Math.min(1,dv*4)); aw=Math.abs(lat)<0.06?0:Math.max(-1,Math.min(1,lat*5)); }
          const q=Math.max(1,Math.hypot(av,aw)); dx=(F.d[0]*av+F.n[0]*aw)/q; dz=(F.d[1]*av+F.n[1]*aw)/q; jump=false; } }
      /* 🧗 벽 점프 */ if(nx.act === "wall"){ const Bw = tg; if(!(T.onG && T.gnd === Bw)){ if(!T.onG && p.y > top(Bw)+0.02){ const c=ctr(Bw), ex=c[0]-p.x, ez=c[1]-p.z, q=Math.hypot(ex,ez)||1; dx=ex/q; dz=ez/q; jump=false; } else if(!T.onG && T.wallT>0 && T.wallN){ dx=T.wallN[0]; dz=T.wallN[1]; jump=true; } else if(T.onG){ const c=ctr(Bw), ex=c[0]-p.x, ez=c[1]-p.z, q=Math.hypot(ex,ez)||1; dx=ex/q; dz=ez/q; jump = gapTo(Bw,p.x,p.z) < 0.3; } else if(st.wd){ dx=st.wd[0]; dz=st.wd[1]; } st.wd=[dx,dz]; } }
      /* 🎠 빙글 원판 — 출구에서 가장 가까운 원판 끝으로 (원판이 돌아도 계속 그쪽으로) */
      if(R[k] && R[k].act === "disc" && cur && cur.rot){ const c=cur.rot.c, e=ctr(tg), ex=e[0]-c[0], ez=e[1]-c[1], q=Math.hypot(ex,ez)||1, a=[c[0]+ex/q*1.25, c[1]+ez/q*1.25], gx=a[0]-p.x, gz=a[1]-p.z, gq=Math.hypot(gx,gz);
        const rx=p.x-c[0], rz=p.z-c[1], rp=Math.hypot(rx,rz), al=rp>0.01 ? (rx*ex+rz*ez)/(rp*q) : 0;
        if(rp > 1.0 && al > 0.94){ dx=ex/q; dz=ez/q; jump = !onTop(cur, p.x+dx*0.13, p.z+dz*0.13); } else { dx=gx/(gq||1); dz=gz/(gq||1); jump=false; } }
      /* ⚖️ 시소 — 끝에 서서 다 올라가면 달려가 뛰기 */
      if(nx.act === "saw1" || (nx.act === "sawTop" && cur && cur.ss)){ const sw = (nx.sw || cur.ss), N = sw.segs.length;
        if(nx.act === "saw1"){ if(T.onG && cur && cur.ss){ if(cur.k <= 1 && sw.a < sw.tilt-0.01 && !st.sawGo){ dx=dz=0; } else { st.sawGo = true; } jump = false; } }
        else { st.sawGo = false; if(cur.k < N-1){ const e=ctr(sw.segs[N-1]), ex=e[0]-p.x, ez=e[1]-p.z, q=Math.hypot(ex,ez)||1; dx=ex/q; dz=ez/q; jump=false; } else jump = true; } }
      /* 🥁 박자 — 내려앉을 때 켜져 있을 판으로 */
      if(tg.beat && T.onG && cur && cur !== tg){ const sl=Q.slow?0.6:1, per=tg.beat.per, on=(s,t)=>!s.beat || (((t*sl)%per)<per/2?0:1)===s.beat.grp, onFor=(s,t)=>{ let q=0; while(q<1.2 && on(s,t+q)) q+=0.02; return q; };
        const ed = (()=>{ let d=0; while(d<3 && onTop(cur, p.x+dx*d, p.z+dz*d)) d+=0.05; return d; })(), Tn=T.clk||0, tj=Tn+ed/4.4+Math.max(0,4.4-Math.max(0,v.x*dx+v.z*dz))/4.4*0.06, tl=tj+0.68;
        const good = onFor(cur, Tn) > ed/4.4+0.02 && on(tg, tl) && onFor(tg, tl) > 0.36;
        if(!good && !NW){ if(onFor(cur, Tn) > 0.25){ dx=dz=0; jump=false; wait=false; } else if(ed < 0.6){ jump=true; } } }   /* 🥁 걸어가 뛰면 내려앉을 때 켜져 있고 다시 뛸 틈이 있을 때만 · 아니면 서서 기다림 (지금 판이 꺼지기 직전이면 뜀) */
      /* 🧱 구멍 벽 — 벽이 오면 낮은 구멍 앞에 서서 기다림 */
      if(cur && R[k] && R[k].act === "hole"){ const W = Q.walls.filter(w => w.fl === cur.fl); let wsel=null, wbest=1e9; for(const wl of W){ const D=wl.v1-wl.v0, Tq=(T.clk||0), vv=wl.v1-((Tq*wl.sp*(Q.slow?0.6:1)+wl.ph*D)%D), F=wl.F, vp=(p.x-F.cx)*F.d[0]+(p.z-F.cz)*F.d[1]; if(vv > vp-0.6 && vv-vp < wbest){ wbest=vv-vp; wsel=wl; } }
        for(const wl of (wsel?[wsel]:[])){ const D=wl.v1-wl.v0, Tq=(T.clk||0), vv=wl.v1-((Tq*wl.sp*(Q.slow?0.6:1)+wl.ph*D)%D), F=wl.F, vp=(p.x-F.cx)*F.d[0]+(p.z-F.cz)*F.d[1];
          if(vv > vp-0.6 && vv < vp+6.0){ const lo = wl.holes.find(h=>h[0]==="low"), w0 = lo[1], wp=(p.x-F.cx)*F.n[0]+(p.z-F.cz)*F.n[1], close = vv-vp < 1.7; const lat=(w0-wp);
            if(Math.abs(lat) > 0.05){ const ax=F.n[0]*lat+(close?0:F.d[0]*0.6), az=F.n[1]*lat+(close?0:F.d[1]*0.6), q=Math.hypot(ax,az)||1; dx=ax/q; dz=az/q; } else if(close){ dx=dz=0; } else { dx=F.d[0]; dz=F.d[1]; } jump=false; } } }
      /* ⏳ (v769) 보고 기다리기 — 다음 판(피고 지는 꽃 · 자는 유령 · 배 · 버섯 · 달아오르는 바닥)이 내려앉을 때 괜찮으면 가고, 아니면 가장자리에서 기다림 */
      if(!NW && T.onG && cur && cur !== tg && (isSch(tg) || isSch(cur)) && nx.act !== "climb" && !(R[k] && R[k].act === "hole")){ const T0=T.clk||0, vf=Math.max(0,v.x*dx+v.z*dz), cA=boxAt(cur,T0), tA=boxAt(tg,T0), con2=contig || (!cur.mv2 && !tg.mv2 && Math.abs(rise)<0.075 && Math.max(tA.x0-cA.x1,cA.x0-tA.x1,tA.z0-cA.z1,cA.z0-tA.z1)<0.1);
        if(cur.pop){ const c=ctr(cur), ex=c[0]-p.x, ez=c[1]-p.z, q=Math.hypot(ex,ez); if(q>0.12){ dx=ex/q*Math.min(1,q*3); dz=ez/q*Math.min(1,q*3); } else dx=dz=0; jump=false; }
        else if(tg.pop && con2){ jump=false; }
        else { const P=hopPlan(cur, tg, p, vf, con2, T0); let go=P.go; if((tg.spk || tg.t2inv) && !(seen.has(tg) && (!KID || T0-seen.get(tg)<7))) go=false;
          if(KID){ if(go && st.goK!==k){ st.goK=k; st.goAt=T0+(st.held?kr()*0.22:0); } go = st.goK===k && T0>=st.goAt; }
          if(!go && cur.cy && cur.cy.ty!=="hot" && okLeft(cur,T0)<0.12){ go=true; }   /* 발밑이 곧 없어짐 = 뜀 */
          if(go){ st.held=0; st.hop={k, tl:P.tl}; const ex=P.aim[0]-p.x, ez=P.aim[1]-p.z, q=Math.hypot(ex,ez)||1; if(!px && !pz){ dx=ex/q; dz=ez/q; } else { const wx=ex/q*4.4-px, wz=ez/q*4.4-pz, wq=Math.hypot(wx,wz)||1; dx=wx/wq; dz=wz/wq; } if(tg.spk && !cur.spk){ const F=TW2.FR(tg.fl), lat=ex*F.n[0]+ez*F.n[1]; if(Math.abs(lat)>0.1 && gapTo(tg,p.x,p.z)>0.02){ const u=Math.sign(lat)*Math.min(1,Math.abs(lat)*4+0.2); dx=F.n[0]*u; dz=F.n[1]*u; } }   /* 진짜 젤리 앞으로 먼저 옆걸음 (가짜를 스치지 않게) */ jump = !con2 && !onTop(cur, p.x+dx*lead, p.z+dz*lead); wait=false; }
          else { st.held=1; const cb=boxAt(cur,T0), bp=cur.mv2 ? nearB(cb,P.aim[0],P.aim[1]) : nearB(cb,P.aim[0],P.aim[1]), ex=bp[0]-p.x, ez=bp[1]-p.z, q=Math.hypot(ex,ez); if(q>0.1){ const m=Math.min(1,q*3.5); dx=ex/q*m; dz=ez/q*m; } else dx=dz=0; jump=false; wait=false; } } }
      /* 🔴 빛 커튼 — 꺼진 동안 지나갈 수 있을 때만 */
      if(!NW && T.onG && cur){ const F=TW2.FR(cur.fl!=null?cur.fl:T.cp), vp=(p.x-F.cx)*F.d[0]+(p.z-F.cz)*F.d[1], T0=T.clk||0; let c=null; for(const s of TW.S) if(s.kind==="t2curt" && s.fl===cur.fl && Math.abs(s.y-p.y)<1.5 && s.u>vp-0.4 && (!c || s.u<c.u)) c=s;
        if(c && c.u-vp<1.6){ const t1=Math.max(0,(c.u-0.42-vp)/4.4), t2=(c.u+0.42-vp)/4.4+0.06, l=TW2.cyLeft(c,T0+t1), inn=vp>c.u-0.38; if(!inn && !(l>t2-t1+0.03+(KID?kr()*0.1:0))){ const dv=c.u-0.72-vp, m=Math.abs(dv)<0.08?0:Math.max(-1,Math.min(1,dv*4)); dx=F.d[0]*m; dz=F.d[1]*m; jump=false; } } }
      /* 🍬 사탕 공 — 이번 공을 다 지날 때까지 안 맞을 때만 · 아니면 공 사이 멈춤 자리에서 기다림 */
      let pnd=false; if(!NW && T.onG && cur && cur.t2pat==="warn"){ const F=TW2.FR(cur.fl), T0=T.clk||0, vf=Math.max(0,v.x*F.d[0]+v.z*F.d[1]); let b=null, ba=9; for(const s of TW.S) if(s.kind==="pend" && s.fl===cur.fl && Math.abs(s.fy-p.y)<0.3){ const al=(s.G.position.x-p.x)*F.d[0]+(s.G.position.z-p.z)*F.d[1]; if(al>-0.15 && al<ba){ ba=al; b=s; } }
        if(b && ba<2.6){ pnd=true; const D0=KID?0.04:0; let hit=false; for(let q=0;q<1.2;q+=1/45){ const d=4.4*q-(4.4-vf)*(1-Math.exp(-16*q))/16; if(d>ba+1.0) break; if(hazAt([b], p.x+F.d[0]*d, p.y, p.z+F.d[1]*d, T0+q+D0)){ hit=true; break; } }
          const c=ctr(cur), lw=(c[0]-p.x)*F.n[0]+(c[1]-p.z)*F.n[1], m=hit?Math.max(-1,Math.min(1,(ba-1.12)*4)):1, w=Math.max(-.4,Math.min(.4,lw*2)); dx=F.d[0]*m+F.n[0]*w; dz=F.d[1]*m+F.n[1]*w; const q=Math.max(1,Math.hypot(dx,dz)); dx/=q; dz/=q; jump=false; } }
      if(T.onG && T.gnd && T.gnd.hw){ const F=T.gnd.hw.wl.F; dx=F.d[0]; dz=F.d[1]; jump=false; }   /* 벽 구멍 턱에 올라탔으면 앞으로 내려감 */
      /* 🔴🕐🌀🔨 움직이는 위험 — 달리기 0.35초 → 안 되면 점프 → 기다리기 → 물러서기 */
      const runNode = (R[k] && R[k].act === "run" && cur === R[k].s);   /* 💥 쿵 천장 길 = 멈추지 않음 */
      if(T.onG && (dx || dz) && !runNode && !pnd){ const HL = NW ? [] : TW.S.filter(s => (s.kind==="spin"||s.kind==="sweep"||s.kind==="laser"||s.kind==="pend"||(s.kind==="kill" && s.noJump)) && (s.roll ? Math.hypot(s.F.P(s.u,0)[0]-p.x, s.F.P(s.u,0)[1]-p.z) < 7 : s.c ? Math.hypot(s.c[0]-p.x, s.c[1]-p.z) < 5.5 : s.G ? Math.hypot(s.G.position.x-p.x, s.G.position.z-p.z) < 5 : s.min ? Math.hypot((s.min.x+s.max.x)/2-p.x, (s.min.z+s.max.z)/2-p.z) < 5 : false) && Math.abs((s.y0!=null ? s.y0 : s.py!=null ? s.py-3.4 : s.min.y)-p.y) < 2.2);
        if(HL.length){ const T0 = T.clk||0, vf = v.x*dx+v.z*dz, y0 = p.y, ice = cur && cur.kind === "ice", noJ = HL.some(s => s.kind==="kill" && s.noJump);
          /* 계획하는 위험 = 빙글 막대 · 레이저 (중심 hc · 길 방향 반경 hr) */
          const hc = s => s.kind==="spin" ? s.c : s.F.P(s.u, 0), hr = s => s.kind==="spin" ? s.len : s.amp+0.07;
          let SP = HL.filter(s => (s.kind==="spin" || (s.kind==="laser" && !s.roll)) && (hc(s)[0]-p.x)*dx+(hc(s)[1]-p.z)*dz > -(hr(s)+0.33));
          if(SP.length){ /* 🌀🔴 가장 가까운 판(막대·빛 한두 개)을 다 지날 때까지 계획 (그냥 달리기 / 지금 점프 / 조금 뒤 점프 / 기다리기) */
            const alOf = s => (hc(s)[0]-p.x)*dx+(hc(s)[1]-p.z)*dz, a0 = Math.min(...SP.map(alOf));   /* 가장 가까운 판을 지날 때까지 계획 · 부딪힘은 근처 것 모두 */
            let far = 0; SP.forEach(s => { if(alOf(s) < a0+0.5) far = Math.max(far, alOf(s)+hr(s)+0.33+0.15); }); const H = 2.6;
            /* 게임 걸음(1/90초)을 그대로 따라 해 보기: 땅 가속 16 · 공중 10 · 점프 9.3 · 중력 26 */
            const CU = TW.S.filter(s=>s.kind==="t2curt" && Math.abs(s.y-p.y)<1.5 && Math.hypot((s.min.x+s.max.x)/2-p.x,(s.min.z+s.max.z)/2-p.z)<9);   /* 빛 커튼도 같이 봄 */
            const spHit = (x, y, z, Tq) => { for(const s of CU){ const F=s.F, vp=(x-F.cx)*F.d[0]+(z-F.cz)*F.d[1]; if(Math.abs(vp-s.u)<0.42 && TW2.cySt(s,Tq)===2) return true; } for(const s of SP){ if(!(y+1.15 > s.y0-0.03 && y < s.y1+0.03)) continue;
                if(s.kind==="laser"){ const F=s.F, u=TW2.lasU(s,Tq), vp=(x-F.cx)*F.d[0]+(z-F.cz)*F.d[1], wp=(x-F.cx)*F.n[0]+(z-F.cz)*F.n[1]; if(Math.abs(vp-u) < 0.07+X-0.05+0.06 && Math.abs(wp) < 1.15+X) return true; continue; }
                const a=-(Tq*s.sp+(s.ph||0)), ex=Math.cos(a), ez=Math.sin(a), rx=x-s.c[0], rz=z-s.c[1]; let tt=Math.max(-s.len, Math.min(s.len, rx*ex+rz*ez)); if(s.r0 && Math.abs(tt)<s.r0) tt=(tt<0?-s.r0:s.r0); if(Math.hypot(rx-ex*tt, rz-ez*tt) < 0.09+X+0.05) return true; } return false; };
            /* 돌려줌: 안 부딪히고 판 끝(far)을 지나 땅에 선 시각(초) · 부딪히면 false */
            const GS = []; for(let i=Math.max(0,k-1); i<Math.min(R.length,k+8); i++){ const s=R[i].s; if(s && s.on && !s.fake && Math.abs(top(s)-y0) < 0.06) GS.push(s); } if(cur && GS.indexOf(cur)<0) GS.push(cur);   /* 밟을 수 있는 같은 높이 판 */
            const sim = (tj, mode, ux, uz, noHaz) => { let x=p.x, y=p.y, z=p.z, vx=v.x, vz=v.z, vy=0, g=true; const n=Math.round((mode==="stay"?1.2:H)*90), ij = tj==null ? -1 : Math.round(tj*90);
              let gs = cur; for(let i=0; i<n; i++){ const Tq=T0+(i+1)/90, ic = g && gs && gs.kind==="ice", acc=Math.min(1,(ic ? (gs.slip||2.2) : g?16:10)/90), sm = ic ? 4.4*1.15 : 4.4, tgx = mode==="stay" ? 0 : ux*sm, tgz = mode==="stay" ? 0 : uz*sm; vx+=(tgx-vx)*acc; vz+=(tgz-vz)*acc;
                if(i===ij && g){ vy=9.3; g=false; } if(!g){ vy-=26/90; if(Q.wind.k==="feather") vy+=26*0.12/90; }
                let wx=0, wz=0; if(Q.wind.k==="side"){ const kw=TW2.SIDE[TW2.zoneOf(T.cp)]*(g?0.45*Math.min(1,Math.hypot(vx,vz)/1.5):1); wx+=Q.wdir[0]*kw; wz+=Q.wdir[1]*kw; }   /* 바람도 게임처럼 */
                for(const gu of Q.gusts){ if(x>gu.min[0] && x<gu.max[0] && y>gu.min[1] && y<gu.max[1] && z>gu.min[2] && z<gu.max[2] && ((Tq+gu.ph)%gu.per)<gu.on){ const kk=g?0.5:1; wx+=gu.push[0]*kk; wz+=gu.push[1]*kk; } }
                x+=(vx+wx)/90; z+=(vz+wz)/90; y+=vy/90; if(y<=y0){ y=y0; vy=0; g=true; } if(g){ gs = GS.find(s=>onTop(s, x, z)); if(!gs) return false; }   /* 발밑이 없으면 안 됨 · 얼음이면 미끄러움 */
                if(!noHaz && spHit(x, y, z, Tq)) return false; if(mode!=="stay" && g && (x-p.x)*ux+(z-p.z)*uz >= far) return (i+1)/90; } return mode==="stay"; };
            if(st.spP && T0 < st.spP.until){ /* 정한 계획대로 끝까지 (아래에서 방향·점프를 정함) */ }
            else if(!sim(null, "go", dx, dz, true)){ /* 막대 판까지 땅이 이어지지 않음 → 보통 요령으로 (뛰어서 건너기) */ }
            else { st.spP = null; let tjBest = undefined, tEnd = sim(null, "go", dx, dz); if(tEnd) tjBest = null; else for(let i=0; i<=120; i++){ tEnd = sim(i/90, "go", dx, dz); if(tEnd){ tjBest = i/90; break; } }
              if(tjBest !== undefined){ st.lag = KID ? (kr()*1.5-0.5)*(KID.lag||0) : 0; st.spP = {tj: tjBest == null ? null : T0+tjBest+st.lag, until: T0+tEnd, done:false, ux:dx, uz:dz}; }
              else if(sim(null, "stay", dx, dz)){ dx = dz = 0; jump = false; } else { dx = -dx; dz = -dz; jump = false; } } }
          if(SP.length){ /* 막대 판에서는 다른 위험 계산 안 함 */ }
          else { const dist = (q,a) => 4.4*q-(4.4-vf)*(1-Math.exp(-a*q))/a;
            const hit = (f, dur) => { for(let q=0; q<=dur; q+=1/45){ const [s1,h] = f(q); if(hazAt(HL, p.x+dx*s1, y0+h, p.z+dz*s1, T0+q)) return true; } return false; };
            const run = q => [dist(q,16), 0], jmp = q => [dist(q,10), Math.max(0, 9.3*q-13*q*q-0.145*q)], stay = q => [vf*(1-Math.exp(-16*q))/16, 0], back = q => [vf*(1-Math.exp(-16*q))/16-4.4*(q-(1-Math.exp(-16*q))/16), 0];
            if(!hit(run, 0.4)){ if(noJ) jump = false; } else if(!noJ && !hit(jmp, 0.8)){ jump = true; } else if(!ice && !hit(stay, 0.7)){ dx = dz = 0; jump = false; } else if(!ice && !hit(back, 0.4)){ dx = -dx; dz = -dz; jump = false; } else if(!noJ) jump = true; } } }
      if(wait && !runNode){ dx = dz = 0; jump = false; }
    } else {
      /* 점프만 누르는 선수 */ st.dumbT -= dt; if(st.dumbT <= 0){ st.dumbT = 0.3+rnd()*0.6; if(T.onG) jump = true; } if(wait){ jump = true; }
    }
    const inPlan = !opt.dumb && st.spP && (T.clk||0) < st.spP.until;
    if(inPlan){ dx = st.spP.ux; dz = st.spP.uz; jump = T.onG && st.spP.tj != null && !st.spP.done && (T.clk||0) >= st.spP.tj-1e-6; if(jump) st.spP.done = true; }   /* 막대 계획 중에는 방향 그대로 · 정한 때 한 번만 점프 */
    else if(!opt.dumb && !T.onG && T.coy > 0 && !st.jumpOn && v.y <= 0 && !jump && nx && nx.act !== "climb" && !(tg.kind==="bounce") && !(R[k] && R[k].s && R[k].s.pop)){ const rs=top(tg)-p.y; if(gapTo(tg, p.x, p.z) > 0.05 || rs > 0.1) jump = true; }   /* 발판 끝을 지나쳤으면 (0.13초 안) 바로 점프 */
    if(jump && (T.onG || T.coy > 0 || (T.wallT > 0 && T.wallN))){ if(KID) st.early = kr()*KID.e; T.buf = 0.16; T.jh = 1; st.tap = !opt.dumb && tap && !(st.spP && (T.clk||0) < st.spP.until); st.jumpOn = true; }
    if(st.jumpOn){ if(st.tap) T.jh = 0; if(v.y <= 0 && !T.onG){ T.jh = 0; st.jumpOn = false; } }
    if(!T.onG && !st.jumpOn) T.jh = 0;
    T.inp.x = dx; T.inp.y = -dz; H.twStep(dt);
    if(opt.trace){ st.tr.push([st.spP ? [+(st.spP.tj==null?-1:st.spP.tj-(T.clk||0)).toFixed(2), +(st.spP.until-(T.clk||0)).toFixed(2), st.spP.done?1:0] : null, +st.t.toFixed(2), k, +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2), +v.y.toFixed(1), T.onG?1:0, T.gnd?(T.gnd.rti!=null?T.gnd.rti:T.gnd.kind):null, jump?1:0, +dx.toFixed(2), +dz.toFixed(2)]); if(st.tr.length>opt.trace) st.tr.shift(); }
  }
  if(lane >= 0) st.laneT[lane] = +(st.t-laneT0).toFixed(1);
  const r = {ev:(Q.ev||[]).slice(-12), tr:st.tr, ok: T.fin || T.cp >= to, fin:T.fin, t:+st.t.toFixed(1), falls:Q.falls, dead:T.dead, k, n:R.length, cp:T.cp, nw:st.nw, stuck:st.stuck, laneT:st.laneT};
  T.inp.x = T.inp.y = 0; T.jh = 0; if(!opt.keepBot) T.bot = false; return r; };
