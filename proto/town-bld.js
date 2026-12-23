/* (v757) 🏠 마을 건물 부품 세트 — 사용자: 「마이타운 건물이 너무 서로 괴리감 드는 게 많아 그러니까 더 꾸며야 해」
   가게(isle.js shopBody) · 은행/우체국/박물관/도서관/기차역(town-fac.js) · 오락실(mg-core.js) · 시내(isle.js city)가 저마다 다른 그림체였음
   → 주민 집(KayKit: 나무 기둥 · 회벽 · 돌 받침 · 기와 지붕)에 맞춘 부품을 같이 씀. 자리 · 크기 · 가게마다의 상징(아이스크림 · 물고기 · 볼링핀 …)은 그대로
   · emit(geo, col, matrix) 로만 내보냄 → 부르는 쪽이 한 덩어리로 합침(그리는 횟수 그대로) · 간판 글씨만 따로(그림 한 장을 같이 씀)
   · 느린 기기(LOW · 옛 아이패드 · 가볍게 2단계)는 기와를 줄로만 · 끄기 ?bld=0 */
const BLD=(()=>{
  const off=()=>/[?&]bld=0/.test(location.search);
  const low=()=>{ try{ return LOW || OLDDEV || PLV()>=2; }catch(e){ return false; } };
  const winter=()=>{ try{ return hySeason()==="winter"; }catch(e){ return false; } };
  const G={}, g_=(k,f)=>G[k]||(G[k]=f());
  const UB=()=>g_("b",()=>new THREE.BoxGeometry(1,1,1)), CY=(a,b,h,n)=>g_("c"+[a,b,h,n],()=>new THREE.CylinderGeometry(a,b,h,n||14)), SP=(r,n)=>g_("s"+[r,n],()=>new THREE.SphereGeometry(r,n||12,Math.max(6,Math.round((n||12)*.7))));
  /* 색 — 주민 집에서 재 온 나무색 · 돌색 */
  const P={tim:0x99563a, tim2:0x7c432d, pla:0xf1e2c8, cream:0xfbf3e2, st:[0xa7abb1,0xbcbfc2,0x92979f,0xb3aaa0], gl:0xa4dcff, gold:0xf2b92e, lampB:0x4a3a44, lampY:0xffe9a0};
  const c3=new THREE.Color(), hs={h:0,s:0,l:0};
  function sh(col, k){ c3.setHex(col); c3.getHSL(hs); c3.setHSL(hs.h, Math.min(1, hs.s*(k<0?1.04:1)), Math.max(0, Math.min(1, hs.l*(1+k)))); return c3.getHex(); }
  function kit(emit, o){ o=o||{}; let M=new THREE.Matrix4(); const LO=o.low!=null?o.low:low(); let r=(o.seed||7)*7919%2147483647; const R=()=>{ r=(r*16807)%2147483647; return r/2147483647; };
    const E=new THREE.Euler(0,0,0,"YXZ"), Q=new THREE.Quaternion(), V=new THREE.Vector3(), S=new THREE.Vector3();
    const K={signs:[], R, LO, P, sh};
    const put=K.put=(geo,col,x,y,z,q)=>{ q=q||{}; E.set(q.rx||0,q.ry||0,q.rz||0); Q.setFromEuler(E); V.set(x,y,z); S.set(q.sx||1,q.sy||1,q.sz||1); emit(geo,col,new THREE.Matrix4().multiplyMatrices(M,new THREE.Matrix4().compose(V,Q,S))); };
    K.at=(x,y,z,ry,fn)=>{ const M0=M; M=M.clone().multiply(new THREE.Matrix4().makeTranslation(x,y,z)).multiply(new THREE.Matrix4().makeRotationY(ry||0)); try{ fn(); }finally{ M=M0; } };
    const box=K.box=(w,h,d,col,x,y,z,q)=>put(UB(),col,x,y+h/2,z,Object.assign({},q,{sx:w,sy:h,sz:d}));   /* y = 바닥 */
    const cyl=K.cyl=(a,b,h,col,x,y,z,q,n)=>put(CY(a,b,h,n),col,x,y+h/2,z,q);
    const sph=K.sph=(rr,col,x,y,z,q,n)=>put(SP(rr,n||(LO?8:12)),col,x,y,z,q);
    /* 🪨 돌 받침 — 크기·색이 조금씩 다른 돌을 앞·옆에 두름 (문 앞은 비움) */
    K.plinth=(w,d,q)=>{ q=q||{}; const h=q.h||.24, gap=q.gap; box(w+.1,h*.72,d+.1,sh(P.st[2],-.12),0,0,0); if(LO){ box(w+.2,h*.5,d+.2,P.st[0],0,0,0); return; }
      const row=(len,skip)=>{ let u=-len/2; while(u<len/2-.05){ const sw=Math.min(len/2-u,.24+R()*.24); const m=u+sw/2; if(!(skip && m>skip[0] && m<skip[1])) box(sw-.025,h*(.72+R()*.34),.13,P.st[Math.floor(R()*4)],m,0,.02,{rx:(R()-.5)*.08}); u+=sw; } };
      K.at(0,0,d/2,0,()=>row(w+.16,gap)); K.at(w/2,0,0,Math.PI/2,()=>row(d+.16)); K.at(-w/2,0,0,-Math.PI/2,()=>row(d+.16)); if(q.back) K.at(0,0,-d/2,Math.PI,()=>row(w+.16)); };
    /* 🧱 벽 + 나무 기둥·보 */
    K.walls=(w,h,d,col,q)=>{ q=q||{}; const y=q.y||0, T=q.tim==null?P.tim:q.tim, t=q.t||.14; box(w,h,d,col,0,y,0); if(q.low2) box(w+.02,q.low2h||h*.34,d+.02,q.low2,0,y,0);
      if(!T) return; [-1,1].forEach(a=>[-1,1].forEach(b=>box(t,h,t,T,a*(w/2-t*.32),y,b*(d/2-t*.32))));
      const ring=(yy,hh,c)=>{ [-1,1].forEach(b=>box(w+t*.5,hh,t*.62,c,0,yy,b*(d/2))); [-1,1].forEach(a=>box(t*.62,hh,d+t*.5,c,a*(w/2),yy,0)); };
      ring(y+h-t*.85,t*.85,T); if(q.mid) ring(y+q.mid,t*.7,T);
      if(q.brace && !LO) [-1,1].forEach(a=>{ const L=q.bl||.62; box(t*.6,L,.05,T,a*(w/2-.3),y+h-.12-L*.86,d/2+.02,{rz:-a*.72}); [-1,1].forEach(b=>K.at(a*(w/2),0,0,a*Math.PI/2,()=>box(t*.6,L,.05,T,b*(d/2-.3),y+h-.12-L*.86,.02,{rz:-b*.72}))); }); };
    /* 🪵 널빤지 벽 */
    K.planks=(w,h,d,col,q)=>{ q=q||{}; const y=q.y||0; box(w,h,d,col,0,y,0); if(LO){ return; } const row=(len)=>{ const n=Math.max(3,Math.round(len/.3)), s=len/n; for(let i=0;i<n;i++) box(s-.03,h-.04,.05,sh(col,(R()-.5)*.16),-len/2+s*(i+.5),y+.02,.012); };
      K.at(0,0,d/2,0,()=>row(w)); K.at(w/2,0,0,Math.PI/2,()=>row(d)); K.at(-w/2,0,0,-Math.PI/2,()=>row(d)); };
    /* 🏠 맞배지붕 — 기와를 줄줄이 겹침 · 박공 테 · 용마루 (앞뒤로 세모) */
    K.gable=(w,d,rise,y,q)=>{ q=q||{}; const col=q.col, ov=q.ov==null?.26:q.ov, oz=q.oz==null?ov:q.oz, a=Math.atan2(rise,w/2), hw=w/2+ov, L=hw/Math.cos(a), D=d+oz*2, T=q.tim==null?P.tim:q.tim, wall=q.wall||P.pla;
      { const s=new THREE.Shape(); s.moveTo(-w/2,0); s.lineTo(w/2,0); s.lineTo(0,rise); s.lineTo(-w/2,0); const g=new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}); g.translate(0,0,-d/2); put(g,wall,0,y,0); }
      const rl=q.rl||.33, n=Math.max(3,Math.round(L/rl)), step=L/n;
      [-1,1].forEach(sd=>{ const pt=(t,up)=>[sd*(t*Math.cos(a)+up*Math.sin(a)), y+rise-t*Math.sin(a)+up*Math.cos(a)];
        { const [x0,y0]=pt(L/2,.03); put(UB(),sh(col,-.3),x0,y0,0,{rz:-sd*a,sx:L,sy:.06,sz:D-.04}); }
        for(let i=0;i<n;i++){ const t=(i+.5)*step, [px,py]=pt(t,.085), m=LO?1:Math.max(3,Math.round(D/.44)), tw=D/m; for(let j=0;j<m;j++){ const of=(!LO && i%2)?(j-.5+.0):j, z0=Math.max(-D/2, -D/2+of*tw), z1=Math.min(D/2, -D/2+(of+1)*tw); if(z1-z0<.05) continue;
            put(UB(),sh(col,(i%2?.03:-.05)+(R()-.5)*.12),px,py,(z0+z1)/2,{rz:-sd*(a+.09),sx:step+.07,sy:.065,sz:z1-z0-.025}); }
          if(!LO && i%2 && m>1){ const z0=-D/2+(m-.5)*tw; put(UB(),sh(col,(R()-.5)*.12),px,py,(z0+D/2)/2,{rz:-sd*(a+.09),sx:step+.07,sy:.065,sz:D/2-z0-.025}); } }
        if(T) [-1,1].forEach(b=>{ const [bx,by]=pt(L/2,.02); put(UB(),T,bx,by-.03,b*(D/2+.01),{rz:-sd*a,sx:L+.1,sy:.17,sz:.09}); }); });
      put(UB(),sh(col,-.16),0,y+rise+.1,0,{rz:Math.PI/4,sx:.17,sy:.17,sz:D+.06});
      if(T && q.king!==0){ [1,-1].forEach(b=>{ if(q.king!==2) box(.11,rise*.86,.06,T,0,y,b*(d/2+.015)); box(w*.98,.12,.08,T,0,y-.04,b*(d/2+.02)); }); }
      if(q.fin!==0) [-1,1].forEach(b=>sph(.075,q.finc||P.gold,0,y+rise+.24,b*(D/2-.02))); };
    /* 🏯 모임지붕 — 층층이 겹친 네모 기와 (위가 평평해도 됨: top 0~1) */
    K.hip=(w,d,rise,y,q)=>{ q=q||{}; const ov=q.ov==null?.22:q.ov, W=w+ov*2, D=d+ov*2, n=LO?3:(q.n||Math.max(4,Math.round(rise/.2))), top=q.top||.02, col=q.col; for(let i=0;i<n;i++){ const k0=1-(1-top)*i/n, k1=1-(1-top)*(i+1)/n, b=k0, t=k1+.0, hh=rise/n;
          const g=g_("hp"+[Math.round(t/b*1000)],()=>{ const g=new THREE.CylinderGeometry((t/b)*Math.SQRT1_2,Math.SQRT1_2,1,4,1); g.rotateY(Math.PI/4); const f=g.toNonIndexed(); f.computeVertexNormals(); return f; }); put(g,sh(col,(i%2?.05:-.06)),0,y+hh*(i+.5)+.03,0,{sx:W*b+.07,sy:hh+.03,sz:D*b+.07}); }
      if(q.fin!==0) { sph(.1,P.gold,0,y+rise+.1,0); } };
    /* ▭ 평평한 지붕 — 처마 테 · 톱니 · 난간 */
    K.flat=(w,d,y,q)=>{ q=q||{}; const c=q.col||P.cream, c2=q.trim||P.tim, ph=q.ph==null?.24:q.ph; box(w+.1,.1,d+.1,c,0,y,0); box(w+.3,.12,d+.3,c2,0,y+.08,0); if(!LO){ const n=Math.round(w/.3); for(let i=0;i<n;i++) box(.12,.1,.1,c2,-w/2+w/n*(i+.5),y-.02,d/2+.09); }
      if(ph){ [-1,1].forEach(s=>{ box(w+.2,ph,.14,c,0,y+.2,s*(d/2+.03)); box(.14,ph,d+.2,c,s*(w/2+.03),y+.2,0); box(w+.28,.07,.22,c2,0,y+.2+ph,s*(d/2+.03)); box(.22,.07,d+.28,c2,s*(w/2+.03),y+.2+ph,0); }); if(q.balls!==0) [-1,1].forEach(a=>[-1,1].forEach(b=>sph(.1,q.bc||P.gold,a*(w/2+.03),y+.36+ph,b*(d/2+.03)))); } };
    /* 🪟 창 — 테 · 살 · 창턱 · 덧문 · 꽃 상자 · 둥근 머리 (자리 = 창 가운데) */
    K.win=(x,y,z,w,h,q)=>{ q=q||{}; K.at(x,y,z,q.ry||0,()=>{ const f=q.fr||P.cream, T=q.tim==null?P.tim:q.tim; if(q.round){ cyl(w/2+.07,w/2+.07,.09,f,0,-.045,0,{rx:Math.PI/2},22); cyl(w/2,w/2,.12,P.gl,0,-.06,.01,{rx:Math.PI/2},22); box(.045,w,.05,f,0,-w/2,.06); box(w,.045,.05,f,0,-.0225,.06); return; }
        box(w+.15,h+.15,.09,f,0,-h/2-.075,0); box(w,h,.1,P.gl,0,-h/2,.012); if(q.arch){ put(g_("ha"+w,()=>new THREE.CylinderGeometry(w/2+.075,w/2+.075,.09,18,1,false,Math.PI/2,Math.PI)),f,0,h/2,0,{rx:Math.PI/2}); put(g_("hg"+w,()=>new THREE.CylinderGeometry(w/2,w/2,.1,18,1,false,Math.PI/2,Math.PI)),P.gl,0,h/2,.012,{rx:Math.PI/2}); }
        const hv=q.nv==null?1:q.nv, hh=q.nh==null?1:q.nh; for(let i=1;i<=hv;i++) box(.045,h,.05,f,-w/2+w*i/(hv+1),-h/2,.055); for(let i=1;i<=hh;i++) box(w,.045,.05,f,0,-h/2+h*i/(hh+1)-.022,.055);
        if(T && !q.arch) box(w+.26,.09,.15,T,0,h/2+.06,.02); box(w+.24,.07,.18,T||f,0,-h/2-.13,.04);
        if(q.shut){ const sw=w*.4; [-1,1].forEach(s=>{ const sx=s*(w/2+sw/2+.09); box(sw,h+.06,.06,q.shut,sx,-h/2-.03,.02); if(!LO) for(let i=0;i<3;i++) box(sw-.07,.035,.03,sh(q.shut,-.2),sx,-h/2+h*(i+.6)/3.2,.055); }); }
        if(q.box!=null){ box(w+.1,.14,.18,q.boxc||P.tim2,0,-h/2-.29,.12); const n=LO?3:Math.max(4,Math.round(w/.13)), wn=winter(), fc=q.box||0xff7aa8; for(let i=0;i<n;i++){ const u=-w/2+w*(i+.5)/n; sph(.075,wn?0x3f8f55:0x5fb85a,u,-h/2-.13,.13,{sy:.9},8); if(i%2===0 || !wn) sph(wn?.038:.05,wn?0xe23a45:(i%2?0xffffff:fc),u+.02,-h/2-.075,.18,null,8); } } }); };
    /* 🚪 문 — 문틀 · 널빤지 · 경첩 · 손잡이 · 디딤돌 · 양옆 등불 (자리 = 문 밑 가운데) */
    K.door=(x,z,w,h,q)=>{ q=q||{}; K.at(x,q.y||0,z,q.ry||0,()=>{ const c=q.col||0xa8653f, T=q.tim==null?P.tim2:q.tim, ar=q.arch!==0, bh=ar?h-w/2:h;
        [-1,1].forEach(s=>box(.1,bh,.16,T,s*(w/2+.05),0,.02)); if(ar){ put(g_("da"+w,()=>new THREE.CylinderGeometry(w/2+.1,w/2+.1,.16,18,1,false,Math.PI/2,Math.PI)),T,0,bh,.02,{rx:Math.PI/2}); put(g_("db"+w,()=>new THREE.CylinderGeometry(w/2,w/2,.18,18,1,false,Math.PI/2,Math.PI)),c,0,bh,.022,{rx:Math.PI/2}); } else box(w+.28,.13,.2,T,0,bh,.03);
        box(w,bh,.18,c,0,0,.01); if(!LO){ for(let i=1;i<4;i++) box(.02,bh-.04,.02,sh(c,-.28),-w/2+w*i/4,.02,.105); [.22,.72].forEach(k=>box(w*.62,.05,.02,P.lampB,-w*.16,bh*k,.112)); }
        if(q.pane){ box(w*.5,bh*.34,.03,P.cream,0,bh*.52,.1); box(w*.42,bh*.28,.04,P.gl,0,bh*.55,.102); } sph(.045,P.gold,w*.33,bh*.46,.13,null,8);
        if(q.step!==0){ box(w+.5,.09,.42,P.st[1],0,0,.26); box(w+.34,.09,.24,P.st[3],0,.08,.18); }
        if(q.lamp!==0) (q.lamp===1?[1]:[-1,1]).forEach(s=>K.lamp(s*(w/2+.27),Math.min(bh+.12,q.ly||9),.06)); }); };
    K.lamp=(x,y,z)=>{ box(.05,.2,.04,P.lampB,x,y-.02,z-.03); box(.04,.04,.14,P.lampB,x,y+.14,z+.03); box(.13,.03,.13,P.lampB,x,y+.08,z+.1); box(.095,.15,.095,P.lampY,x,y-.07,z+.1); box(.12,.025,.12,P.lampB,x,y-.09,z+.1); };
    /* ⛱ 줄무늬 차양 — 앞에 물결 단 */
    K.awn=(x,y,z,w,dep,c1,c2,q)=>{ q=q||{}; const n=Math.max(4,Math.round(w/.3)), s=w/n, tl=q.tilt||.42; K.at(x,y,z,q.ry||0,()=>{ for(let i=0;i<n;i++){ const u=-w/2+s*(i+.5), c=i%2?c2:c1; put(UB(),c,u,-Math.sin(tl)*dep/2,Math.cos(tl)*dep/2,{rx:tl,sx:s,sy:.05,sz:dep}); put(CY(s/2,s/2,.05,12),sh(c,-.05),u,-Math.sin(tl)*dep-.02,Math.cos(tl)*dep,{rx:Math.PI/2}); } box(w+.06,.07,.08,P.tim,0,-.02,.02); }); };
    K.chim=(x,y,z,h,q)=>{ q=q||{}; box(.34,h,.34,P.st[2],x,y,z); if(!LO) for(let i=0;i<4;i++) box(.15,.1,.36,P.st[i%4],x+(i%2?.09:-.09),y+h*(.15+i*.2),z); box(.44,.09,.44,P.st[1],x,y+h,z); [-.08,.08].forEach(u=>cyl(.055,.065,.13,0xb5654a,x+u,y+h+.09,z,null,8)); };
    K.pot=(x,z,q)=>{ q=q||{}; cyl(.17,.13,.24,q.c||0xb5654a,x,0,z,null,12); if(q.tall){ cyl(.03,.03,.3,P.tim2,x,.22,z,null,6); sph(.2,0x3f8f55,x,.62,z,null,10); } else sph(.2,winter()?0x3f8f55:0x5fb85a,x,.36,z,{sy:.85},10); [[-.1,.12],[.11,.1],[0,.17]].forEach(([a,b],i)=>sph(.035,winter()?0xe23a45:[0xffffff,0xff7aa8,0xffd23f][i],x+a,(q.tall?.62:.38)+b*.6,z+.13,null,6)); };
    K.barrel=(x,z,q)=>{ q=q||{}; const s=q.s||1; cyl(.2*s,.17*s,.2*s,0xa9683f,x,0,z,null,12); cyl(.17*s,.2*s,.2*s,0xa9683f,x,.2*s,z,null,12); [.08,.3].forEach(k=>cyl(.205*s,.205*s,.035*s,P.lampB,x,k*s,z,null,12)); };
    K.crate=(x,z,s,q)=>{ q=q||{}; const c=q.c||0xc08a55; K.at(x,q.y||0,z,q.ry||0,()=>{ box(s,s*.8,s,c,0,0,0); if(!LO){ [-1,1].forEach(a=>{ box(s*.12,s*.82,.03,sh(c,-.22),a*s*.43,0,s/2+.005); box(s,s*.1,.03,sh(c,-.22),0,a>0?s*.7:0,s/2+.005); }); } }); };
    /* 🪧 나무 간판 — 글씨는 그림 한 장(SG)에서 */
    K.sign=(key,x,y,z,w,q)=>{ q=q||{}; const h=w*.42; K.at(x,y,z,q.ry||0,()=>{ box(w+.1,h+.1,.09,P.tim2,0,-h/2-.05,0); if(q.hang){ [-1,1].forEach(s=>box(.03,q.hang,.03,P.lampB,s*w*.36,h/2,0)); } const m=M.clone().multiply(new THREE.Matrix4().makeTranslation(0,0,.052)); K.signs.push({key,w,h,m}); }); };
    /* 둥근 집 — 기둥 · 띠 */
    K.round=(rad,h,col,q)=>{ q=q||{}; const n=q.n||24, m=q.posts==null?8:q.posts; cyl(rad,rad*1.03,h,col,0,q.y||0,0,null,n); cyl(rad*1.06,rad*1.1,.22,P.st[0],0,0,0,null,n); for(let i=0;i<m;i++){ const a=(i+.5)/m*Math.PI*2; box(.12,h,.09,P.tim,Math.sin(a)*rad*1.005,q.y||0,Math.cos(a)*rad*1.005,{ry:a}); } cyl(rad*1.035,rad*1.035,.12,P.tim,0,(q.y||0)+h-.12,0,null,n); };
    /* 둥근 지붕 — 겹친 고리 */
    K.dome=(rad,rise,y,q)=>{ q=q||{}; const n=LO?4:(q.n||7), ov=1.08; for(let i=0;i<n;i++){ const a0=i/n*Math.PI/2, a1=(i+1)/n*Math.PI/2, r0=Math.cos(a0)*rad*ov, r1=Math.max(.03,Math.cos(a1)*rad*ov), y0=Math.sin(a0)*rise, y1=Math.sin(a1)*rise; put(g_("dm"+[r0.toFixed(3),r1.toFixed(3),(y1-y0).toFixed(3)],()=>new THREE.CylinderGeometry(r1,r0,y1-y0+.02,26)),sh(q.col,i%2?.05:-.06),0,y+(y0+y1)/2,0,{sx:1+.012*(i%2),sz:1+.012*(i%2)}); } };
    return K; }
  /* 간판 그림 한 장 — 영어 이름(크게) + 그림 글자 */
  const SG={bank:["BANK","🏦","#fff1c9","#8a5a12"], post:["POST OFFICE","📮","#ffe3dd","#a5312f"], museum:["MUSEUM","🏛","#f6efdf","#6b5a3a"], library:["LIBRARY","📚","#dcecff","#23558f"], station:["STATION","🚂","#dff5d6","#2f7a3a"], school:["SCHOOL","🏫","#fff3cf","#a5442f"],
    fish:["FISH","🐟","#dff1ff","#1f5f9e"], clothes:["CLOTHES","👕","#ffe3ec","#b03a63"], mart:["MART","🛒","#e4f6df","#2f7a3a"], hair:["HAIR","✂️","#ffe4f3","#a2478a"], snack:["SNACKS","🍦","#fff0f5","#c04a72"], furn:["FURNITURE","🪑","#fff0cf","#8a5a12"], pet:["PETS","🐾","#fff3cf","#7a5a1a"], photo:["PHOTO","📷","#ece4ff","#5a3fa0"], rest:["ROSA'S","🍳","#ffe6e6","#b0344a"],
    arena:["WATER BATTLE","💦","#dff4ff","#1f6fb5"], grid:["TILE JUMP","🟦","#e4e4ff","#3b3f9e"], card:["CARD CAFE","🃏","#fff1dc","#5b3a7a"], draw:["ART STUDIO","🎨","#fffaf0","#c0563a"], fruit:["FRUIT POP","🍉","#fff6d6","#c0344a"], c4:["FOUR IN A ROW","🔴","#e8eeff","#2a4fd0"], bowl:["BOWLING · DARTS","🎳","#efe6ff","#5b3aa8"],
    bakery:["BAKERY","🥐","#fff0d8","#9a5a1c"], books:["BOOKS","📖","#e6f0ff","#2c5a94"], toys:["TOYS","🧸","#ffe9d6","#b05a24"], cafe:["CAFE","☕","#f5e6d6","#7a4a2a"], flower:["FLOWERS","🌷","#ffe6ef","#b03a63"], hotel:["HOTEL","🛎","#fff1c9","#8a5a12"], music:["MUSIC","🎵","#ece4ff","#5a3fa0"], candy:["CANDY","🍬","#ffe3f1","#c04a8a"]};
  const KEYS=Object.keys(SG), COL=4, ROW=8; let mat=null;
  function sgMat(){ if(mat) return mat; const W=256, H=108, c=document.createElement("canvas"); c.width=W*COL; c.height=H*ROW; const g=c.getContext("2d"); KEYS.forEach((k,i)=>{ const [t,e,bg,fg]=SG[k], x=(i%COL)*W, y=Math.floor(i/COL)*H; g.save(); g.translate(x,y); g.fillStyle=bg; g.fillRect(0,0,W,H); g.strokeStyle=fg; g.globalAlpha=.55; g.lineWidth=4; g.strokeRect(8,8,W-16,H-16); g.globalAlpha=1;
        g.textAlign="center"; g.textBaseline="middle"; g.fillStyle=fg; g.font="38px sans-serif"; g.fillText(e,W/2,36); let fs=34; g.font="900 "+fs+"px Nunito, 'Pretendard', sans-serif"; while(g.measureText(t).width>W-34 && fs>16){ fs-=2; g.font="900 "+fs+"px Nunito, 'Pretendard', sans-serif"; } g.fillText(t,W/2,78); g.restore(); });
    const t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; t.anisotropy=4; mat=new THREE.MeshStandardMaterial({map:t, roughness:.9}); mat.userData.noSnow=1; return mat; }
  /* 간판들을 한 덩어리로 → 그룹에 붙임 */
  function signMesh(L){ L=L.filter(s=>SG[s.key]); if(!L.length) return null; const n=L.length, Ps=new Float32Array(n*12), Ns=new Float32Array(n*12), Uv=new Float32Array(n*8), I=[]; const v=new THREE.Vector3(), nm=new THREE.Matrix3();
    L.forEach((s,i)=>{ const k=KEYS.indexOf(s.key), cx=k%COL, cy=Math.floor(k/COL), u0=(cx+.02)/COL, u1=(cx+.98)/COL, v1=1-(cy+.03)/ROW, v0=1-(cy+.97)/ROW; nm.getNormalMatrix(s.m); [[-1,-1,u0,v0],[1,-1,u1,v0],[1,1,u1,v1],[-1,1,u0,v1]].forEach(([a,b,u,w],j)=>{ v.set(a*s.w/2,b*s.h/2,0).applyMatrix4(s.m); Ps.set([v.x,v.y,v.z],(i*4+j)*3); v.set(0,0,1).applyMatrix3(nm).normalize(); Ns.set([v.x,v.y,v.z],(i*4+j)*3); Uv.set([u,w],(i*4+j)*2); }); const o=i*4; I.push(o,o+1,o+2,o,o+2,o+3); });
    const g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(Ps,3)); g.setAttribute("normal",new THREE.BufferAttribute(Ns,3)); g.setAttribute("uv",new THREE.BufferAttribute(Uv,2)); g.setIndex(I); g.computeBoundingSphere(); const m=new THREE.Mesh(g,sgMat()); m.receiveShadow=true; m.name="bldSign"; m.raycast=()=>{}; return m; }
  /* 땅에 가까울수록 살짝 어둡게 (건물이 땅에 앉아 보이게) — 합친 덩어리의 꼭짓점 색에 곱함 */
  function ground(m, y0, k){ try{ const P_=m.geometry.attributes.position, C=m.geometry.attributes.color; if(!C) return m; for(let i=0;i<P_.count;i++){ const t=Math.max(0,Math.min(1,(P_.getY(i)-(y0||0))/.75)), f=1-(k||.2)*(1-t)*(1-t); C.setXYZ(i,C.getX(i)*f,C.getY(i)*f,C.getZ(i)*f); } C.needsUpdate=true; }catch(e){} return m; }

  /* ═════ 가게 9 — 몸은 같은 부품, 지붕 위 상징·앞 소품은 그대로 (로컬 +z = 길) · 지붕 위 자리는 산타 모자(town-xmas)와 맞음 ═════ */
  function shop(k, K, col){ const {put,box,cyl,sph}=K, P_=P, D=1.1, HP=Math.PI/2, sg=(y,w,z)=>K.sign(k,0,y,z,w);
    const side=(w,y,ww,hh,q)=>[-1,1].forEach(s=>K.win(s*(w/2+.02),y,-.1,ww,hh,Object.assign({ry:s*HP},q||{})));
    if(k==="fish"){ K.plinth(2.6,2.2,{gap:[-.6,.3]}); K.planks(2.6,1.65,2.2,0x9fc4d8); K.walls(.01,.01,.01,P_.pla,{tim:0}); [-1,1].forEach(a=>[-1,1].forEach(b=>box(.15,1.65,.15,P_.tim,a*1.27,0,b*1.07))); box(2.7,.13,.1,P_.tim,0,1.5,D+.02);
      K.gable(2.6,2.2,1.0,1.65,{col:0x3f7fc0,wall:0xdceaf0}); sg(2.1,1.25,D+.31);
      sph(.62,0x5aa7ff,0,3.05,0,{sx:1.7,sy:.85,sz:.55},16); sph(.5,0xcfe9ff,.1,2.88,0,{sx:1.6,sy:.6,sz:.5},14); put(new THREE.ConeGeometry(.45,.65,4),0x3d8be0,-1.2,3.05,0,{rz:HP}); put(new THREE.ConeGeometry(.2,.4,4),0x3d8be0,0,3.6,0); sph(.11,0xffffff,.7,3.2,.25); sph(.06,0x3b2433,.74,3.2,.3); cyl(.05,.05,.45,0x8a8a96,0,2.55,0);
      K.win(.78,.95,D+.03,.5,.5,{box:0x7fc8f8}); K.door(-.2,D,.6,1.3,{col:0x4d86b0,lamp:0}); side(2.6,.95,.55,.5); put(new THREE.TorusGeometry(.22,.07,8,18),0xff5a5a,-.95,1.05,D+.08); [0,1,2,3].forEach(i=>put(new THREE.TorusGeometry(.22,.074,8,6,.4),0xffffff,-.95,1.05,D+.082,{rz:i*HP+.6}));
      K.barrel(1.15,D+.42); K.crate(1.05,D+.95,.34,{ry:.3}); [[-.06,0xff9a3d],[.08,0x5aa7ff]].forEach(([o,c])=>sph(.07,c,1.05+o,.32,D+.95,{sx:1.8,sy:.7,sz:.8})); }
    else if(k==="clothes"){ K.plinth(2.6,2.2,{gap:[-1.15,-.35]}); K.walls(2.6,1.95,2.2,0xf7d3dd,{low2:0xe99ab2,low2h:.5}); K.flat(2.6,2.2,1.95,{col:0xfff1f4,trim:P_.tim,ph:.12,balls:0});
      K.win(.48,.93,D+.03,1.2,1.0,{nv:2,nh:0,box:0xff7aa8}); cyl(.12,.15,.55,0xff9ac8,.25,.45,D-.02); sph(.1,0xf3d6c0,.25,1.12,D-.02); cyl(.12,.15,.55,0x7fc8f8,.72,.45,D-.02); sph(.1,0xf3d6c0,.72,1.12,D-.02); K.door(-.75,D,.6,1.35,{col:0xb04a7a,pane:1,lamp:0}); side(2.6,1.0,.6,.7,{shut:0xd9708e});
      sg(2.26,1.15,D+.3); box(1.3,1.0,.2,col,0,2.32,0); box(.42,.5,.2,col,-.82,2.62,0,{rz:.6}); box(.42,.5,.2,col,.82,2.62,0,{rz:-.6}); box(.5,.16,.22,0xffffff,0,3.25,0); box(1.3,.09,.22,0xffffff,0,2.36,0); [-.3,0,.3].forEach(u=>sph(.075,0xffffff,u,2.8,.1)); }
    else if(k==="mart"){ K.plinth(2.8,2.3,{gap:[-.5,.5]}); K.walls(2.8,1.55,2.3,P_.cream,{low2:0x6fbf6b,low2h:.42}); K.flat(2.8,2.3,1.55,{col:0xf4f7ec,trim:0x4d9a55,ph:.16,bc:0xff5a5a});
      [-.92,.92].forEach(u=>K.win(u,.92,D+.08,.62,.68,{nv:1,nh:1})); K.door(0,D+.05,.74,1.28,{col:0x3b8a3a,pane:1,lamp:0}); side(2.8,.95,.8,.6); sg(2.2,1.2,D+.3);
      sph(.62,0xff4b4b,0,2.35,0,{sy:.92},18); sph(.12,0xffc4c4,-.25,2.6,.42,{sy:1.5,sz:.4}); cyl(.05,.05,.3,0x6a4430,0,2.9,0); sph(.2,0x5cc46a,.22,3.05,0,{sx:1.6,sy:.5,sz:.8,rz:-.4}); cyl(.04,.04,.75,0x8a8a96,0,1.6,0);
      [[-1.05,0xff9a3d],[1.05,0x7fd36a]].forEach(([px,c])=>{ K.crate(px,D+.5,.44); for(let q=0;q<4;q++) sph(.085,c,px-.14+q*.095,.38+(q%2)*.05,D+.46+(q%2)*.08); }); }
    else if(k==="hair"){ K.round(1.2,1.75,0xf0d9f2,{posts:8}); K.dome(1.25,1.18,1.72,{col:0xf08fc0}); cyl(1.36,1.36,.11,0xffffff,0,1.68,0,null,26); sph(.18,0xffd23f,0,3.05,0);
      K.at(0,0,0,0,()=>K.door(0,1.14,.62,1.3,{col:0x9b5fc0,pane:1,lamp:0})); [-.72,.72].forEach(a=>K.at(0,0,0,a,()=>K.win(0,.98,1.2,.42,.5,{box:0xff7aa8}))); [-1.9,1.9].forEach(a=>K.at(0,0,0,a,()=>K.win(0,.98,1.2,.42,.5)));
      for(let q=0;q<6;q++) cyl(.11,.11,.17,[0xff4b4b,0xffffff,0x5aa7ff][q%3],1.02,.35+q*.17,1.0,null,12); cyl(.14,.16,.12,P_.lampB,1.02,.24,1.0,null,12); sph(.13,0xffffff,1.02,1.45,1.0); sg(2.2,1.0,1.42);
      put(new THREE.TorusGeometry(.16,.05,8,16),0xc9ccd6,-.2,2.5,.95); put(new THREE.TorusGeometry(.16,.05,8,16),0xc9ccd6,.2,2.5,.95); box(.07,.7,.05,0xc9ccd6,-.1,2.55,.95,{rz:-.35}); box(.07,.7,.05,0xc9ccd6,.1,2.55,.95,{rz:.35}); }
    else if(k==="snack"){ cyl(1.3,1.36,.2,P_.st[0],0,0,0,null,24); put(new THREE.CylinderGeometry(1.15,.86,1.5,22),0xe3aa5e,0,.86,0); for(let j=0;j<11;j++){ const a=j/11*Math.PI*2; [-1,1].forEach(s=>K.at(0,.15,0,a,()=>box(.045,1.62,.05,0xc07f3e,0,-.05,1.01,{rx:.19,rz:s*.42}))); }
      sph(1.3,0xffb6d1,0,2.05,0,{sy:.85},22); for(let j=0;j<11;j++){ const a=j/11*6.28; sph(.25,0xffb6d1,Math.cos(a)*1.14,1.62-(j%3)*.07,Math.sin(a)*1.14,{sy:1.25+(j%3)*.35}); } sph(.85,0x9fe6cf,0,2.95,0,{sy:.85},20); for(let j=0;j<8;j++){ const a=j/8*6.28+.2; sph(.17,0x9fe6cf,Math.cos(a)*.76,2.66-(j%2)*.06,Math.sin(a)*.76,{sy:1.3}); } sph(.2,0xff4b4b,0,3.72,0); cyl(.02,.02,.3,0x3b8a3a,.05,3.82,0,{rz:.4});
      for(let j=0;j<16;j++){ const a=j*2.4, rr=.5+(j%5)*.13; box(.16,.055,.055,[0xff4b4b,0xffd23f,0x5aa7ff,0x7a5bd0][j%4],Math.cos(a)*rr*1.45,2.05+Math.sqrt(Math.max(0,1-rr*rr))*1.08,Math.sin(a)*rr*1.45,{ry:j*1.3,rx:.3}); }
      K.door(0,1.02,.62,1.28,{col:0xc94545,pane:1,lamp:0}); [-.95,.95].forEach(a=>K.at(0,0,0,a,()=>K.win(0,.92,1.05,.4,.46))); sg(2.2,1.0,1.42); }
    else if(k==="furn"){ K.plinth(2.7,2.3,{gap:[-.65,.65]}); K.planks(2.7,1.7,2.3,0xc48a58); [-1,1].forEach(a=>[-1,1].forEach(b=>box(.17,1.7,.17,P_.tim2,a*1.3,0,b*1.1))); K.gable(2.7,2.3,1.05,1.7,{col:0xc9503f,wall:0xe2b782,king:1}); [-1,1].forEach(a=>box(.09,.8,.06,P_.tim,a*.42,1.7,D+.09,{rz:a*.62}));
      box(1.2,.12,.16,P_.tim2,0,1.24,D+.07); box(1.1,1.22,.1,0x6a4430,0,0,D+.04); [-1,1].forEach(a=>{ box(.52,1.18,.07,0xb5753f,a*.33,0,D+.13,{ry:a*-.35}); box(.46,.07,.03,P_.cream,a*.33,.52,D+.19,{ry:a*-.35}); }); side(2.7,1.0,.6,.55,{shut:0xb0563f}); [-1,1].forEach(a=>K.lamp(a*.98,1.12,D+.1)); sg(2.02,1.25,D+.34);
      box(1.3,.35,.75,col,0,2.85,0); box(1.3,.65,.2,col,0,3.1,-.3); box(.22,.5,.75,sh(col,-.1),-.65,3.0,0); box(.22,.5,.75,sh(col,-.1),.65,3.0,0); [-.28,.28].forEach(u=>box(.5,.12,.6,sh(col,.16),u,3.18,.04)); cyl(.04,.04,.35,0x8a8a96,0,2.5,0); }
    else if(k==="pet"){ K.plinth(2.5,2.2,{gap:[-.5,.5]}); K.walls(2.5,1.4,2.2,0xf0cf9a,{}); K.gable(2.5,2.2,1.5,1.4,{col:0xcf5548,wall:0xf0cf9a,king:0,ov:.24}); sg(2.14,.95,D+.36);
      { const ar=(w,h,c,z)=>{ const a=new THREE.Shape(); a.moveTo(-w,0); a.lineTo(-w,h); a.absarc(0,h,w,Math.PI,0,true); a.lineTo(w,0); a.lineTo(-w,0); put(new THREE.ExtrudeGeometry(a,{depth:.06,bevelEnabled:false}),c,0,0,z); }; ar(.5,.78,P_.tim,D+.0); ar(.39,.76,0x4a3038,D+.03); }
      cyl(.09,.09,.6,0xffffff,0,3.0,D+.3,{rz:HP}); [-.34,.34].forEach(o=>[-.08,.08].forEach(t2=>sph(.12,0xffffff,o,3.3+t2,D+.3))); [-.86,.86].forEach(u=>K.win(u,.85,D+.03,.42,.5,{round:1})); side(2.5,.85,.6,.5,{shut:0xcf7a4a}); box(.5,.08,.35,0xff5a5a,1.05,0,D+.55); cyl(.16,.13,.1,0x5aa7ff,1.05,.08,D+.55,null,12); K.pot(-1.05,D+.5); }
    else if(k==="photo"){ K.plinth(2.8,2.0,{gap:[-1.2,-.5]}); box(2.8,1.75,2.0,0x8a5a4a,0,0,0); if(!K.LO) for(let i=0;i<9;i++) for(let j=0;j<3;j++) sph(.035,0x764838,-1.2+i*.3+(j%2)*.15,.42+j*.45,D-.08,null,5); box(2.86,.34,2.06,P_.cream,0,0,0); box(2.86,.3,2.06,0xe9dfd0,0,1.6,0); box(2.92,.07,2.12,P_.tim,0,1.56,0); box(2.92,.09,2.12,P_.tim,0,1.88,0);
      box(.8,.35,.6,0xe9dfd0,-.7,2.05-.1,0); box(.5,.22,.08,0xfff6c4,-.7,2.05,.31); sph(.12,0xff4b4b,1.0,2.08,.5); box(.9,.12,.5,0xc9ccd6,.6,1.96,0); cyl(.16,.16,.14,0xc9ccd6,1.0,1.95,-.3);
      cyl(.86,.86,.2,0xc9ccd6,.55,.88,D-.02,{rx:HP},28); cyl(.8,.8,.35,0x4a3a44,.55,.8,D+.05,{rx:HP},28); cyl(.6,.6,.38,0x8ac8f0,.55,.79,D+.08,{rx:HP},28); cyl(.3,.3,.4,0x3b6fb0,.55,.78,D+.1,{rx:HP},20); sph(.1,0xffffff,.38,1.18,D+.32);
      K.door(-.85,D-.08,.58,1.28,{col:0xa8653f,pane:1,lamp:0}); [-1,1].forEach(s=>K.win(s*1.42,1.0,-.1,.6,.5,{ry:s*HP})); K.sign(k,.35,2.2,D+.28,1.05); }
    else if(k==="rest"){ K.plinth(2.7,2.3,{gap:[-.5,.5]}); K.walls(2.7,1.75,2.3,0xf8e6cc,{low2:0xe88a92,low2h:.42}); K.gable(2.7,2.3,1.0,1.75,{col:0xe0607a,wall:0xf8e6cc}); K.chim(.85,1.95,-.55,.95);
      cyl(.34,.38,.32,0xffffff,0,2.55,-.35); cyl(.4,.4,.06,0xffd23f,0,2.53,-.35); sph(.3,0xffffff,-.24,3.02,-.35); sph(.36,0xffffff,0,3.12,-.35); sph(.3,0xffffff,.24,3.02,-.35); sph(.24,0xffffff,0,3.38,-.35);
      [-.88,.88].forEach(u=>K.win(u,1.0,D+.08,.52,.56,{box:0xff7aa8})); K.door(0,D+.05,.66,1.32,{col:0xc23a55,pane:1,lamp:0}); side(2.7,1.0,.7,.6,{shut:0xd9606e}); sg(2.12,1.15,D+.38); K.pot(1.2,D+.55,{tall:1}); }
    else return false; return true; }

  /* ═════ 마을 시설 5 — 은행 · 우체국 · 박물관 · 도서관 · 기차역 (로컬 +z = 앞) · 크기(w·d·h)는 town-fac.js FAC 그대로 ═════ */
  function fac(k, K, f){ const {put,box,cyl,sph}=K, w=f.w, d=f.d, h=f.h, fr=d/2, P_=P, HP=Math.PI/2; const side=(y,ww,hh,q,zs)=>[-1,1].forEach(s=>(zs||[-.55,.55]).forEach(z=>K.win(s*(w/2+.03),y,z,ww,hh,Object.assign({ry:s*HP},q||{}))));
    const clock=(cy,cz,rr,rim)=>{ cyl(rr+.07,rr+.07,.07,rim,0,cy-.035,cz,{rx:HP},26); cyl(rr,rr,.09,0xffffff,0,cy-.045,cz+.008,{rx:HP},26); for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, bg=i%3===0, L=bg?.085:.05; put(UB(),0x4a3038,Math.sin(a)*rr*.8,cy+Math.cos(a)*rr*.8,cz+.055,{rz:-a,sx:bg?.04:.024,sy:L,sz:.02}); } [[300,.5,.05],[60,.8,.034]].forEach(([dg,q,wd])=>{ const a=dg*Math.PI/180, L=rr*q; put(UB(),0x4a3038,Math.sin(a)*L/2,cy+Math.cos(a)*L/2,cz+.065,{rz:-a,sx:wd,sy:L,sz:.02}); }); cyl(.035,.035,.03,0xe24b4b,0,cy-.015,cz+.075,{rx:HP},10); };
    if(k==="post"){ K.plinth(w,d,{h:.3,gap:[-.75,.75]}); K.walls(w,h,d,0xf6e7d2,{y:.12,low2:0xdd8a7c,low2h:.7,t:.18,mid:.86}); K.gable(w,d,1.25,h+.12,{col:0xd2493f,wall:0xf6e7d2,ov:.34,rl:.36}); K.chim(-1.1,h+.35,-.6,1.25);
      K.door(0,fr,.95,1.75,{y:.12,col:0xc4433c,pane:1}); [-1,1].forEach(s=>K.win(s*1.35,1.35,fr+.03,.72,.72,{shut:0xc4433c,box:0xff7aa8,nv:1,nh:1})); side(1.35,.7,.7,{shut:0xc4433c});
      K.sign("post",0,h+.52,fr+.46,1.55); K.awn(0,1.98+.12,fr+.05,1.6,.62,0xd2493f,0xfff6ea);
      { const mx=w/2+.6, mz=fr+.6; box(.12,.42,.12,P_.tim2,mx,0,mz); box(.5,.5,.42,0xe24b4b,mx,.36,mz); put(new THREE.CylinderGeometry(.25,.25,.42,16,1,false,0,Math.PI),0xe24b4b,mx,.86,mz,{rx:HP,rz:HP}); box(.3,.05,.03,0x4a3038,mx,.74,mz+.21); box(.34,.2,.02,0xffffff,mx,.44,mz+.215); box(.04,.22,.04,0xffd23f,mx+.27,.86,mz+.05); }   /* 우체통 */
      K.crate(-w/2-.42,fr+.2,.5,{ry:.2}); K.crate(-w/2-.36,fr+.18,.36,{ry:-.25,y:.4,c:0xd6a268}); K.crate(-w/2-.02,fr+.62,.34,{ry:.5}); }
    else if(k==="bank"){ box(w+1.1,.14,d+1.5,P_.st[1],0,0,.3); box(w+.7,.14,d+1.1,P_.st[3],0,.14,.2); if(!K.LO) for(let i=0;i<12;i++) box(.42,.1,.06,P_.st[i%4],-w/2-.45+i*.48,.02,fr+1.06);
      K.walls(w,h,d,0xf3e3c3,{y:.24,t:.18,tim:P_.tim}); [-1,1].forEach(a=>{ for(let i=0;i<5;i++) box(.42-(i%2)*.12,.26,.1,P_.st[i%4],a*(w/2-.2),.28+i*.5,fr+.03); });
      [-1.65,-.62,.62,1.65].forEach(cx=>{ cyl(.17,.2,h-.12,0xfbf3e2,cx,.36,fr+.5,null,14); box(.46,.14,.46,P_.st[1],cx,.28,fr+.48); box(.46,.14,.46,P_.gold,cx,h+.13,fr+.48); cyl(.215,.215,.06,P_.gold,cx,.5,fr+.5,null,14); });
      box(w+.5,.3,d+1.1,0xf6ecd6,0,h+.2,.25); box(w+.6,.09,d+1.2,P_.tim,0,h+.48,.25); K.at(0,0,.25,0,()=>K.gable(w+.1,d+.7,1.05,h+.55,{col:0xe0a52c,wall:0xf6ecd6,ov:.26,king:0,rl:.36}));
      { const cz=.25+(d+.7)/2+.05; cyl(.44,.44,.12,0xffd23f,0,h+.98,cz,{rx:HP},26); cyl(.33,.33,.16,0xe0a020,0,h+.96,cz,{rx:HP},22); put(new THREE.OctahedronGeometry(.17),0x8fe0ff,0,h+1.04,cz+.1,{sy:1.15,sz:.5}); }
      K.sign("bank",0,h+.32,fr+.86,1.05); K.door(0,fr,.98,1.8,{y:.24,col:0x6e7f94,step:0}); cyl(.3,.3,.07,0xb9c0ca,0,1.08,fr+.12,{rx:HP},20); put(new THREE.TorusGeometry(.19,.03,6,16),0x7d8796,0,1.12,fr+.19); for(let i=0;i<4;i++) box(.42,.035,.03,0x7d8796,0,1.1,fr+.19,{rz:i*Math.PI/4});
      [-1,1].forEach(s=>K.win(s*1.14,1.5,fr+.03,.56,.9,{arch:1})); side(1.5,.62,.9,{arch:1});
      [[-1,0xd9a62e],[1,0x7fbf6a]].forEach(([s2,c])=>{ sph(.3,c,s2*(w/2+.55),.36,fr+.3,null,12); cyl(.08,.13,.16,c,s2*(w/2+.55),.6,fr+.3,null,10); put(new THREE.TorusGeometry(.105,.03,6,12),P_.tim2,s2*(w/2+.55),.62,fr+.3,{rx:HP}); cyl(.09,.09,.02,0xffd23f,s2*(w/2+.55),.36,fr+.6,{rx:HP},14); }); }
    else if(k==="museum"){ box(w+1.3,.16,d+1.7,P_.st[1],0,0,.3); box(w+.9,.16,d+1.3,P_.st[3],0,.16,.2); K.walls(w,h,d,0xeadfc9,{y:.3,t:.2,tim:0}); [-1,1].forEach(a=>{ for(let i=0;i<5;i++) box(.5-(i%2)*.14,.3,.1,P_.st[i%4],a*(w/2-.24),.34+i*.52,fr+.03); });
      [-1.9,-.78,.78,1.9].forEach(cx=>{ cyl(.2,.24,h-.2,0xf7efdf,cx,.44,fr+.55,null,16); box(.54,.14,.54,P_.st[1],cx,.32,fr+.55); box(.54,.14,.54,P_.st[1],cx,h+.18,fr+.55); if(!K.LO) for(let i=0;i<6;i++){ const a=(i/5-.5)*2.4; box(.03,h-.4,.03,0xe2d6bf,cx+Math.sin(a)*.215,.56,fr+.55+Math.cos(a)*.215); } });
      box(w+.6,.34,d+1.2,0xf1e6d1,0,h+.28,.28); box(w+.72,.1,d+1.32,P_.tim,0,h+.6,.28); K.at(0,0,.28,0,()=>K.gable(w+.3,d+.9,1.15,h+.68,{col:0x5d9a94,wall:0xf1e6d1,ov:.28,king:0,rl:.38}));
      cyl(.36,.36,.1,0xffd23f,0,h+1.02,.28+(d+.9)/2+.03,{rx:HP},24); sph(.2,0x5aa7ff,0,h+1.07,.28+(d+.9)/2+.12,{sx:1.2,sy:.7,sz:.4},10); put(new THREE.ConeGeometry(.12,.2,4),0x3d8be0,-.27,h+1.07,.28+(d+.9)/2+.12,{rz:HP,sz:.4});
      K.sign("museum",0,h+.45,fr+.94,1.25); K.door(0,fr,1.1,1.95,{y:.3,col:0x8a5236,step:0}); [-1,1].forEach(s=>{ K.win(s*1.34,1.5,fr+.03,.6,1.0,{arch:1}); box(.46,1.5,.04,s<0?0xd2574b:0x3f7fc0,s*(w/2+.02-.02)+s*.12,1.0,fr+.98); box(.5,.06,.08,P_.gold,s*(w/2)+s*.12,2.5,fr+.98); cyl(.05,.06,2.7,P_.tim2,s*(w/2)+s*.42,0,fr+.98,null,8); sph(.12,P_.gold,s*(w/2)+s*.12,1.9,fr+1.0,{sz:.3},10); }); side(1.6,.7,1.0,{arch:1}); }
    else if(k==="library"){ K.plinth(w,d,{h:.3,gap:[-.75,.75]}); K.walls(w,h,d,0xf4e4c6,{y:.12,t:.18,mid:1.62,brace:1,bl:.6}); K.gable(w,d,1.4,h+.12,{col:0x4a8fd6,wall:0xf4e4c6,ov:.34,rl:.36,king:2}); K.chim(1.3,h+.35,-.7,1.3);
      K.door(0,fr,.95,1.62,{y:.12,col:0x3f6fa8,pane:1}); [-1,1].forEach(s=>K.win(s*1.5,1.1,fr+.03,.72,.68,{shut:0x4a7fc0,box:0xffd23f})); [-1,0,1].forEach(c=>K.win(c*1.45,2.52,fr+.03,.62,.66,{arch:1})); side(1.1,.7,.66,{shut:0x4a7fc0}); side(2.5,.6,.6);
      clock(h+.72,fr+.12,.34,0x2f6fc4); K.sign("library",0,2.02,fr+.32,1.25);
      [[0xff6b6b,0,0],[0x5aa7ff,.32,.08],[0xffd23f,.64,-.06]].forEach(([c,y,o],i)=>{ box(1.1-i*.12,.3,.75,c,-w/2-.85,y,fr-.1,{ry:o}); box(1.02-i*.12,.2,.72,0xfff8ea,-w/2-.83,y+.05,fr-.07,{ry:o}); }); K.pot(w/2+.5,fr+.3,{tall:1}); }
    else if(k==="station"){ K.plinth(w,d,{h:.28,gap:[-.75,.75]}); K.walls(w,h,d,0xf6e7d2,{y:.12,low2:0x7fb87a,low2h:.7,t:.18,mid:.86}); K.gable(w,d,1.1,h+.12,{col:0xd05a45,wall:0xf6e7d2,ov:.32,rl:.36,king:0});
      put(UB(),0x4d9a55,0,h-.02,-fr-1.25,{sx:w+4.2,sy:.12,sz:2.4}); if(!K.LO) for(let i=0;i<7;i++) put(UB(),i%2?0x57a85f:0x468f4e,0,h+.06,-fr-.2-i*.34,{sx:w+4.24,sy:.05,sz:.33}); box(w+4.25,.1,.08,P_.tim,0,h-.2,-fr-2.45); [-1,0,1].forEach(s=>{ box(.15,h-.14,.15,P_.tim,s*(w/2+1.75),0,-fr-2.38); if(s) [-1,1].forEach(b=>box(.08,.5,.08,P_.tim,s*(w/2+1.75)+b*.16,h-.62,-fr-2.38,{rz:-b*.75})); });
      K.door(0,fr,.95,1.75,{y:.12,col:0x3f8a4a,pane:1}); [-1,1].forEach(s=>K.win(s*1.45,1.38,fr+.03,.74,.72,{shut:0x4d9a55,box:0xff7aa8})); side(1.38,.7,.7,{shut:0x4d9a55},[0]); K.awn(0,2.12,fr+.05,1.7,.6,0x4d9a55,0xfff6ea);
      clock(h+.66,fr+.36,.3,0xc94545); K.sign("station",0,2.42,fr+.3,1.15); K.crate(-w/2-.4,fr-.1,.44,{ry:.2,c:0xb5654a}); K.crate(-w/2-.36,fr-.1,.3,{ry:-.3,y:.36,c:0x4a7fc0}); K.lamp(w/2-.24,1.7,fr+.05); K.lamp(-w/2+.24,1.7,fr+.05); }
    else if(k==="school"){   /* (v764) 🏫 학교 — 혼자만 예전 작은 교회 모형을 고쳐 쓰고 있었음 → 양쪽 교실 + 가운데 종탑(시계 · 종) · 큰 연필 · 책 · 깃발 (막는 동그라미 2.6 안) */
      K.plinth(w,d,{h:.3,gap:[-.8,.8]}); K.walls(w,h,d,0xfbe7c2,{y:.12,low2:0xd9826a,low2h:.62,t:.16,mid:.78}); K.hip(w,d,.92,h+.12,{col:0x3f83cf,top:.5,ov:.3,n:4,fin:0}); box((w+.6)*.5,.09,(d+.6)*.5,sh(0x3f83cf,-.2),0,h+1.04,0);
      [-1,1].forEach(s=>{ K.win(s*1.42,1.3,fr+.03,.84,.74,{nv:2,nh:1,box:s<0?0xffd23f:0xff7aa8,shut:null}); box(1.02,.09,.13,P_.tim,s*1.42,1.75,fr+.05); }); side(1.3,.62,.66,{nv:1,nh:1},[-.5,.45]);
      const tw=1.56, td=1.3, th=h+1.22, tz=fr-.33; K.at(0,0,tz,0,()=>{ const f2=td/2;
        K.plinth(tw,td,{h:.3,gap:[-.62,.62]}); K.walls(tw,th,td,0xfff3da,{y:.12,low2:0xd9826a,low2h:.62,t:.16}); box(tw+.3,.12,td+.3,P_.tim,0,th+.12,0); box(tw+.16,.1,td+.16,P_.cream,0,th+.24,0);
        [-1,1].forEach(a=>[-1,1].forEach(b=>box(.13,.68,.13,P_.tim,a*(tw/2-.12),th+.34,b*(td/2-.12)))); [-1,1].forEach(b=>box(tw-.1,.07,.07,P_.cream,0,th+.52,b*(td/2-.1))); [-1,1].forEach(a=>box(.07,.07,td-.1,P_.cream,a*(tw/2-.1),th+.52,0));
        cyl(.035,.035,.2,P_.lampB,0,th+.86,0,null,8); cyl(.07,.24,.3,P_.gold,0,th+.6,0,null,16); cyl(.27,.27,.05,0xd99a1c,0,th+.57,0,null,16); sph(.06,P_.lampB,0,th+.55,0,null,8);   /* 종 */
        K.hip(tw,td,.86,th+1.0,{col:0x3f83cf,ov:.26,n:5}); clock(h+.84,f2+.05,.33,0x2f6fc4); K.door(0,f2,.92,1.5,{y:.12,col:0xb5533f,pane:1}); K.sign("school",0,1.99,f2+.13,1.28); });
      { const px=-1.18, pz=fr+.34; cyl(.125,.125,1.02,0xffc83d,px,.2,pz,null,6); cyl(.13,.13,.1,0xc9ccd6,px,.16,pz,null,12); cyl(.12,.12,.12,0xff8fb0,px,.05,pz,null,12); cyl(.03,.125,.22,0xf3d2a4,px,1.22,pz,null,6); cyl(.004,.034,.08,0x4a3038,px,1.42,pz,null,6); }   /* ✏️ 큰 연필 */
      [[0xe25548,0,0],[0x4a8fd6,.17,.22],[0xffc83d,.34,-.16]].forEach(([c,y,o],i)=>{ box(.52-i*.05,.16,.38,c,1.14,y,fr+.36,{ry:o}); box(.47-i*.05,.11,.37,0xfff8ea,1.155,y+.025,fr+.375,{ry:o}); }); sph(.1,0xe23a45,1.14,.6,fr+.36,{sy:.92},12); cyl(.012,.012,.08,P_.tim2,1.14,.68,fr+.36,null,6);   /* 📚 책 위 사과 */
      { const gx=w/2-.12, gz=fr+.34; cyl(.14,.17,.12,P_.st[1],gx,0,gz,null,12); cyl(.03,.036,2.5,0xffffff,gx,.1,gz,null,8); sph(.07,P_.gold,gx,2.64,gz,null,10); box(.62,.4,.03,0x3f83cf,gx+.33,2.14,gz); box(.62,.12,.034,0xffffff,gx+.33,2.28,gz); sph(.08,0xffd23f,gx+.33,2.34,gz+.012,{sz:.35},8); } }
    else return false; return true; }

  /* ═════ 오락실 7 — 몸은 같은 부품, 지붕 위 큰 상징(빛나는 것)은 그대로 · g_ = 빛나는 조각(가운데 높이 기준, mg-core 의 P 와 같은 셈) ═════ */
  function game(k, K, g_){ const {put,box,cyl,sph}=K, P_=P, HP=Math.PI/2, BX=(w,h,d)=>new THREE.BoxGeometry(w,h,d), S_=r=>new THREE.SphereGeometry(r,18,12);
    /* 몸 = 돌 받침 + 벽 + 층층 기와 치마(맨사드) */
    const body=(w,h,d,wall,roof,q)=>{ q=q||{}; K.plinth(w,d,{h:.3,gap:q.gap||[-.8,.8]}); K.walls(w,h,d,wall,Object.assign({y:.12,t:.19},q)); K.hip(w,d,.62,h+.1,{col:roof,top:.8,ov:.24,n:3,fin:0}); box((w+.48)*.8,.1,(d+.48)*.8,sh(roof,-.18),0,h+.7,0); };
    const side=(w,y,ww,hh,q,zs)=>[-1,1].forEach(s=>(zs||[-.7,.7]).forEach(z=>K.win(s*(w/2+.03),y,z,ww,hh,Object.assign({ry:s*HP},q||{}))));
    if(k==="card"){ body(4.4,2.75,3.8,0xf8e8cf,0x7a5ab0,{low2:0xd9a0a8,low2h:.75,mid:.9}); K.door(0,1.9,1.05,1.85,{y:.12,col:0x7a4a34,pane:1}); [-1,1].forEach(s=>K.win(s*1.42,1.5,1.94,.86,.8,{shut:s<0?0xff6a6f:0x3ea2ff,box:0xffc83d}));
      for(let i=0;i<8;i++){ const c=[0xff5a5f,0xffc83d,0x3fc46a,0x3ea2ff][i%4], u=-1.4+i*.4; put(UB(),c,u,2.42,2.26,{rx:.42,sx:.4,sy:.06,sz:.8}); cyl(.2,.2,.06,sh(c,-.06),u,2.2,2.63,{rx:HP},12); } side(4.4,1.5,.8,.8,{shut:0x7a5ab0}); K.sign("card",0,3.0,2.32,1.6);
      [[0xff5a5f,-.42],[0xffc83d,-.14],[0x3fc46a,.14],[0x3ea2ff,.42]].forEach(([cc,a],i)=>{ g_(Math.sin(a)*.9,4.35+Math.cos(a)*.35-.35,i*.02,BX(.95,1.35,.06),0xfff8ea,{rz:-a},1); g_(Math.sin(a)*.9,4.35+Math.cos(a)*.35-.35,.04+i*.02,BX(.8,1.2,.04),cc,{rz:-a,glow:1}); }); box(.16,.6,.18,P_.tim2,0,3.4,-.04);
      box(.7,1.0,.09,P_.tim2,2.75,.05,2.1,{rx:-.18}); g_(2.75,.62,2.17,BX(.55,.7,.04),0xffe14d,{rx:-.18,glow:1}); K.pot(-2.5,2.2,{tall:1}); }
    else if(k==="draw"){ body(4.2,2.75,3.6,0xfbf3e2,0x3f9aa8,{t:.19}); const PC=[0xff5a5f,0xffd23f,0x3fc46a,0x3ea2ff,0x9a6bff,0xff9a3d]; for(let i=0;i<8;i++){ const hh=.35+((i*37)%5)*.12, u=-1.75+i*.5; box(.34,hh,.07,PC[i%6],u,2.62-hh,1.83); put(S_(.17),PC[i%6],u,2.62-hh,1.84,{sz:.4}); }
      K.door(0,1.82,1.0,1.75,{y:.12,col:0x3ea2ff,pane:1}); [-1,1].forEach(s=>{ K.win(s*1.42,1.5,1.85,.8,.8,{round:1}); }); side(4.2,1.45,.8,.8,{shut:0x3f9aa8}); K.sign("draw",0,2.98,2.24,1.6);
      [-.85,.85].forEach((u,j)=>put(UB(),P_.tim,u,4.25,-.35,{rz:j?-.12:.12,sx:.13,sy:2.4,sz:.13})); box(.12,1.6,.12,P_.tim2,0,3.35,-.75); box(2.4,.12,.45,P_.tim,0,3.69,0); box(2.5,1.85,.08,P_.tim,0,3.725,-.2); box(2.3,1.65,.06,0xffffff,0,3.825,-.14);
      g_(-.65,5.05,-.09,S_(.28),0xffd23f,{sz:.12,glow:1}); g_(.35,4.15,-.09,S_(.85),0x3fc46a,{sy:.42,sz:.08,glow:1}); g_(.55,4.55,-.08,BX(.42,.34,.04),0xff5a5f,{glow:1}); g_(.55,4.78,-.075,BX(.5,.14,.04),0x9a6bff,{glow:1}); g_(.45,5.1,-.08,S_(.2),0x7fe0ff,{sz:.12,glow:1});
      cyl(.22,.22,2.7,0xffd23f,2.55,.25,1.3,null,6); put(new THREE.ConeGeometry(.22,.55,6),0xf3c99b,2.55,3.22,1.3); sph(.075,0x3b2433,2.55,3.44,1.3); cyl(.23,.23,.18,0xc8c8d0,2.55,.23,1.3,null,6); cyl(.22,.22,.22,0xff7eb6,2.55,.02,1.3,null,6);
      cyl(.36,.3,.52,0x3ea2ff,-2.5,.01,1.65,null,14); g_(-2.5,.55,1.65,new THREE.CylinderGeometry(.33,.33,.04,14),0xff5a5f,{glow:1}); cyl(.25,.21,.36,0xffd23f,-2.15,0,2.1,null,12); g_(-2.15,.37,2.1,new THREE.CylinderGeometry(.23,.23,.03,12),0x3fc46a,{glow:1}); }
    else if(k==="fruit"){ K.plinth(4.1,3.4,{h:.3,gap:[-.8,.8]}); K.walls(4.1,2.55,3.4,0xf9ebc2,{y:.12,t:.19,low2:0x8fcf8a,low2h:.7}); put(S_(2.35),0x3aa85a,0,2.72,0,{sy:.62}); cyl(2.38,2.38,.3,0xff5a68,0,2.57,0,null,30); cyl(2.24,2.4,.08,0xfff6e8,0,2.87,0,null,30); for(let i=0;i<8;i++){ const a=i/8*Math.PI*2; K.at(0,2.72,0,a,()=>put(S_(.5),0x1f7a3c,0,.86,1.6,{sx:.3,sy:.9,sz:.75,rx:-.75})); }
      for(let i=0;i<11;i++){ const u=-1.85+i*.37; put(UB(),i%2?0xfff6ea:0xff5a68,u,2.3,2.0,{rx:.42,sx:.37,sy:.06,sz:.8}); cyl(.185,.185,.06,i%2?0xf2e8da:0xe84a5a,u,2.08,2.37,{rx:HP},12); }
      K.door(0,1.72,1.0,1.7,{y:.12,col:0x8a5236,pane:1}); [-1.42,1.42].forEach((u,j)=>{ K.crate(u,2.05,.62); K.crate(u+(j?.5:-.5),2.12,.42,{ry:.2}); [[0xff9a3d,-.2],[0xf2453d,0],[0xffd84a,.2],[0xf2453d,-.1],[0xff9a3d,.1]].forEach(([cc,du],i)=>sph(.13,j?[0x9466ee,0x38b25a,0xff4d5e,0x9466ee,0x38b25a][i]:cc,u+du,i>2?.68:.56,2.03+(i%2)*.1)); K.win(u,1.45,1.75,.72,.6,{nv:1,nh:1}); }); side(4.1,1.5,.8,.7,{shut:0x4fa85a});
      [[-.45,0],[.45,.25]].forEach(([u,dz])=>{ g_(u,4.55,dz,S_(.55),0xe8344e,{glow:1}); g_(u-.15,4.75,dz-.2,S_(.13),0xffffff,{glow:1}); }); put(UB(),0x3f9a4a,0,5.35,.1,{rz:.5,sx:.08,sy:.9,sz:.08}); put(UB(),0x3f9a4a,.22,5.32,.2,{rz:-.45,sx:.08,sy:.9,sz:.08}); put(S_(.24),0x4cc36a,.08,5.75,.1,{sx:1.6,sy:.5}); K.sign("fruit",0,3.02,2.55,1.5); K.pot(-2.45,1.9,{tall:1}); }
    else if(k==="c4"){ body(4.0,2.3,3.2,0xf5ecd8,0x3d6fd6,{low2:0xf2c445,low2h:.75,mid:.9}); K.door(0,1.64,1.0,1.65,{y:.12,col:0x2a4fd0,pane:1}); [-1,1].forEach(s=>K.win(s*1.3,1.42,1.65,.74,.7,{shut:s<0?0xff4d5e:0xf2b92e,box:0xff4d5e})); side(4.0,1.42,.74,.7,{shut:0x3d6fd6}); K.sign("c4",0,2.52,2.02,1.45);
      g_(0,3.95,.2,BX(3.7,2.7,.34),0x3b6cff,{},1); [-1.95,1.95].forEach(u=>g_(u,3.7,.2,BX(.24,3.3,.5),0x2a4fd0,{},1)); box(4.2,.18,.7,0xffc83d,0,2.98,.2); box(3.9,.14,.5,P_.tim,0,5.28,.2);
      const PAT=["ryry","yrry","ryyr"]; for(let r=0;r<3;r++) for(let c=0;c<4;c++) g_(-1.26+c*.84,3.2+r*.8,.4,S_(.33),PAT[r][c]==="r"?0xff4d5e:0xffd23f,{sz:.3,glow:1}); [[0,0],[1,1],[2,2]].forEach(([c,r])=>g_(-1.26+c*.84,3.2+r*.8,.5,S_(.14),0xffffff,{sz:.3,glow:1}));
      g_(1.5,5.85,.2,S_(.5),0xff4d5e,{sz:.3,glow:1}); g_(1.5,5.85,.32,S_(.2),0xffffff,{sz:.2,glow:1}); g_(.9,5.7,.2,S_(.35),0xffd23f,{sz:.3,glow:1}); }
    else if(k==="bowl"){ body(4.1,2.5,3.4,0xd9ccf2,0x6a4fc0,{low2:0x8f78d8,low2h:.75,mid:.9}); g_(0,2.38,1.86,BX(3.7,.07,.04),0xff5ce1,{glow:1}); K.door(-.7,1.72,.95,1.7,{y:.12,col:0x3d2f7a,pane:1});
      cyl(.72,.72,.12,P_.tim2,1.12,1.42,1.76,{rx:HP},26); [[1.0,0xffffff],[.82,0x2b2233],[.62,0xff4d5e],[.48,0x3fc46a],[.3,0xffd84a],[.14,0xff4d5e]].forEach(([r,cc],i)=>g_(1.12,1.48,1.83+i*.012,S_(r*.62),cc,{sz:.04,glow:i>=2?1:0},i<2?1:0)); side(4.1,1.45,.8,.7,{shut:0x6a4fc0}); K.sign("bowl",0,2.78,2.18,1.75);
      sph(.62,0xfffaf2,0,3.15,-.3,{sy:1.25},18); cyl(.26,.36,.6,0xfffaf2,0,3.65,-.3,null,18); sph(.36,0xfffaf2,0,4.45,-.3,null,16); [4.0,4.15].forEach(y=>cyl(.29,.3,.07,0xff4d5e,0,y-.035,-.3,null,18)); g_(1.25,3.55,.4,S_(.62),0xff5ce1,{glow:1}); [[1.05,3.8,.88],[1.3,3.88,.95],[1.18,3.6,1.0]].forEach(([u,y,v])=>g_(u,y,v,S_(.09),0x1d1640,{},1));
      sph(.4,0xfffaf2,-1.35,3.3,.4,{sy:1.2},14); sph(.22,0xfffaf2,-1.35,3.85,.4,null,12); cyl(.17,.18,.05,0xff4d5e,-1.35,3.7,.4,null,12); }
    else if(k==="arena"){ cyl(2.36,2.42,.3,P_.st[0],0,0,0,null,30); if(!K.LO) for(let i=0;i<26;i++){ const a=i/26*Math.PI*2; box(.44,.24,.14,P_.st[i%4],Math.sin(a)*2.36,.02,Math.cos(a)*2.36,{ry:a}); } cyl(2.1,2.22,2.5,0xbfe2f5,0,.12,0,null,30); cyl(2.24,2.27,.75,0x5aa9e0,0,.12,0,null,30);
      for(let i=0;i<10;i++){ const a=(i+.5)/10*Math.PI*2; box(.16,2.5,.12,P_.tim,Math.sin(a)*2.14,.12,Math.cos(a)*2.14,{ry:a}); } cyl(2.27,2.27,.12,P_.tim,0,.85,0,null,30); cyl(2.2,2.2,.18,P_.tim,0,2.5,0,null,30);
      [-1.26,-.63+0,1.26,1.9,-1.9,2.52,-2.52].filter(a=>Math.abs(a)>.7).forEach(a=>K.at(0,0,0,a,()=>K.win(0,1.6,2.17,.56,.62,{round:0,arch:1}))); K.dome(2.12,1.05,2.66,{col:0x3d8fe0,n:5}); cyl(1.0,1.06,.14,0xffd23f,0,3.6,0,null,24);
      g_(0,4.7,0,S_(.95),0x7fe0ff,{glow:1}); g_(0,5.85,0,new THREE.ConeGeometry(.66,1.25,18),0x7fe0ff,{glow:1}); g_(.32,4.95,.72,S_(.22),0xffffff,{glow:1});
      K.box(1.7,2.05,.5,0xf5ecd8,0,.1,2.06); K.door(0,2.24,1.1,1.75,{y:.12,col:0x2f6fae,pane:1}); K.gable(1.7,.6,.6,2.12,{col:0xff8466,wall:0xf5ecd8,ov:.16,rl:.26,king:0,fin:0}); /* 문간 지붕 */ K.sign("arena",0,2.62,2.62,1.35);
      put(UB(),0xff9a3d,-2.5,2.2,.8,{rx:-.2,sx:.5,sy:.55,sz:1.9}); put(CY(.33,.33,.95,16),0x46b3ff,-2.5,2.75,.6,{rx:HP-.2}); put(UB(),0xff9a3d,-2.5,1.75,.2,{rx:.3,sx:.36,sy:.75,sz:.36}); put(CY(.11,.14,.5,10),0xffd23f,-2.5,2.42,1.85,{rx:HP-.2}); cyl(.08,.1,1.5,P_.tim2,-2.5,0,.5,null,8); }
    else if(k==="grid"){ body(4.0,3.1,3.6,0xb9c0ee,0x3b4596,{low2:0x5660b8,low2h:.7,t:.2}); const T=[0x46b3ff,0x46b3ff,0x5ee36b,0x46b3ff,0xff4d6d,0x46b3ff,0x5ee36b,0x46b3ff,0x46b3ff,0xff4d6d,0x46b3ff,0x5ee36b,0x46b3ff,0x46b3ff,0x46b3ff,0x5ee36b];
      box(3.5,2.86,.06,0x2c2f5a,0,.16,1.8); for(let i=0;i<4;i++) for(let j=0;j<4;j++){ if(j<2 && (i===1||i===2)) continue; if(j===2 && (i===1||i===2)) continue; g_(-1.29+i*.86,.55+j*.72,1.84,BX(.74,.6,.06),T[i*4+j],{glow:1}); } g_(-.43,2.71,1.84,BX(.74,.6,.06),T[7],{glow:1}); g_(.43,2.71,1.84,BX(.74,.6,.06),T[11],{glow:1}); K.door(0,1.82,1.05,1.85,{y:.12,col:0x4a55b0,pane:1}); side(4.0,1.6,.8,.8,{shut:0x5660b8}); K.sign("grid",0,3.32,2.2,1.4);
      [[0,4.45,0,0x46b3ff,.2],[-.9,5.05,.3,0x5ee36b,-.25],[.85,5.6,-.2,0xff4d6d,.35]].forEach(([u,y,v,cc,r])=>{ g_(u,y,v,BX(1.1,.16,1.1),cc,{glow:1,ry:r}); g_(u,y-.11,v,BX(1.16,.06,1.16),0x2c2f5a,{ry:r},1); }); cyl(.08,.08,1.0,0x9aa0c8,0,3.75,0,null,8); }
    else return false; return true; }
  return {off, low, kit, shop, fac, game, signMesh, ground, P, SG, sh, winter};
})();
window.BLD=BLD;
