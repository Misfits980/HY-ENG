/* ═════════ (v753 시제품 2) My Town 비 — 화면 줄무늬 대신 3D 세계 속 빗줄기 · 땅에 튀는 물방울 · 물 위 동그란 물결 · 겨울 섬은 눈송이
   사용자: 「마이타운 날씨 비 올 때 진짜 그냥 줄 쫙쫙 그어버리는 거 같아」
   · 빗줄기 = 카메라가 보는 곳을 감싼 상자 안에서 떨어지는 가는 줄 — 그리기 1번(한 덩어리 · 줄 1개 = 네모 1개)
     움직임은 셰이더 시간 값(uTime) → 매 프레임 JS 는 값 몇 개만 넣음
     줄마다 길이·투명도·빠르기가 조금씩 다름 · 살짝 바람 기울기 · 원근(멀면 짧고 가늘게) · 안개(멀면 흐리게) · 카메라 바로 앞은 흐리게
     가운데는 밝고 가장자리는 살짝 어두운 줄 → 풀밭(어두움)에서도 모래·눈(밝음)에서도 보임 (화소 비율 1.25 이하 = 테두리 없이 넓은 가운데)
   · 상자 틀은 세계에 고정: 나(camC)가 걸어도 · 카메라를 끌어 돌려도 비는 세계 제자리에 있음(지나쳐 감)
     상자는 카메라가 ±25° 돌아도 덮을 만큼 크게 · 6° 넘게 돌면 새 틀(도는 쪽으로 조금 앞서)을 만들고 방울은 「땅에 닿아 위로 돌아갈 때」 하나씩 새 틀로 옮김
     (→ 한꺼번에 흩어지는 일 없음 · 확대·축소로 상자가 바뀔 때도 같은 방법) · 빠르게 25° 넘게 돌리면 그때만 남은 방울이 한 번 흩어짐
   · 빽빽함 = 상자 바닥 1m² 에 몇 줄 → 휴대폰 · 패드 · 카메라 각도와 상관없이 같은 빽빽함 (줄 수가 바뀌면 줄이 서서히 나타나고 사라짐)
   · 카메라가 가까울 때(옷장 · 대화): 줄을 짧게 · 나와 카메라 사이 방울은 옅게 · 화면 길이 상한 · 양 0.35배
   · 튀김 = 내 둘레 땅에 작은 왕관(확대하면 수를 줄임)(물방울 3~5개 + 납작한 고리 · 튀김마다 모양이 다름) · 물(바다 · 호수 · 분수 · 마당 연못) 위는 동그란 물결 2겹(물 밖으로 안 넘침)
     묶음 40개를 돌려 씀(그리기 1번) · 겨울(물이 얼음)에는 물결 대신 안 튐
   · 겨울 섬(눈 덮임) = 같은 덩어리 · 같은 셰이더로 눈송이(느리고 둥근 점 · 좌우로 살랑) · 튀김 끔
   · 분위기 = 화면 가장자리 살짝 어둑 + 아주 옅은 차가운 색(#rainV · #tint 처럼) · 밤에는 #tint 가 이미 어둑하게 하므로 차가운 색만 · 구름 회색(밤에는 짙은 회색)
   · 비가 시작·끝날 때 2초 동안 서서히 · envApply(true)(시험 · 강제) 는 곧바로 · 실내·하늘 타워·게임 타워에서는 안 보임(곳이 바뀌면 바로)
   · 다시 그리기: 비만을 위해서는 초당 30번까지(넘친 시간은 다음으로 넘김 · 다른 것이 이미 그리면 그걸로 셈)
   · 가볍게: 빽빽함 0단계 3.5 · 1단계 2.3 · 2단계 2.0(튀김 끔 · 양 1.2배) · 3단계 1.35 · 움직임 줄이기 = 0.85 · 느리고 옅게 · 튀김 끔
   · 처음 밖에 나가고 1.5초 뒤 보이지 않게 한 번 그려 셰이더를 미리 컴파일(처음 비 올 때 멈칫 없음)
   · 옛 아이패드(사파리 15 · WebGL1/2): three r128 ShaderMaterial(GLSL ES 1.0 문법) · 인스턴싱 · 텍스처 · 미분 확장 · 새 JS 문법 안 씀(ES5)

   ── house.html 에 넣을 때 (세 줄 + 지우기 · 줄 번호 말고 기준 글로 찾기) ──
   ① 「<script src="isle-day.js"></script>」 줄 다음:   <script src="town-rain.js"></script>
   ② envApply() 「try{ townEnv(out, ti, rn); }catch(e){ console.warn(e); }」 바로 뒤:   try{ if(window.RAIN) RAIN.env(rn, place.key, force); }catch(e){}
   ③ loopBody() 「if(anim) dirty=true;」 바로 앞:   try{ if(window.RAIN && RAIN.tick(dt, dirty||anim)){ anim=true; idleT=0; } }catch(e){}
      (idleT=0 = 마당 초당 20번 · 마을 8번 다시 그리기를 비의 초당 30번에 맞춤 → 고르게)
   ④ 지우기: CSS #rain · body.rain #rain · @keyframes rainA · reduced-motion #rain 줄 + <div id="rain"></div>
      (body.rain 클래스는 그대로 둬도 됨) · perfApply 는 안 고침(RAIN 이 1초마다 PLV() 를 봄)
*/
(function(){
  if(window.RAIN) return;
  var T3=THREE;
  /* 단계별 빽빽함 = 상자 바닥 1m² 에 몇 줄 (시제품 1 = 휴대폰 3.9 · 패드 2.8 · 마당 2.5 → 0단계 3.5 로 고르게) */
  var Q={ dens:[3.5, 2.3, 2.0, 1.35], rm:0.85, splash:[40, 28, 0, 0], nMin:120 };
  var MAXD=4000, MAXS=40;
  var CFG={ speed:7.2, wind:0.17, windZ:-0.06, len:1.1, wpx:4.4, alpha:0.95, nearA:2.2, nearB:5.0, H:9.0, lo:-1.25,
            col:0xf0f6ff, dark:0x1f2d46, colN:0x8496bd, fade:2.0, hz:30, crown:1.25, ripple:1.15,
            lmax:100, lmaxNear:60, close:0.35, cover:25, turn:6, lead:18, lowAmt:1.2,
            snowSpeed:1.25, snowWind:0.22, snowPx:5.0 };
  var OUTK={isle:1, yard:1, village:1, yvisit:1};
  var S={on:false, tgt:0, amt:0, key:"", built:false, n:0, nT:0, ns:0, lv:-1, rmW:null, lvT:0, rm:false, T:0, man:null, dirtyT:0, fitT:0,
         js:0, jsN:0, jsMax:0, resp:0, cloudBase:null, cloudEm:null, cloudHex:-1, fogN:200, show:false,
         snow:false, nsE:0, hd:null, hdT:0, om:0, tr:false, tsw:-99, trDur:1.6, soft:0, hard:0, warm:0, warmT:0, cd:20, k:0, nA:2.2, nB:5, closeK:1, low:false};
  var rainM=null, splM=null, vEl=null, splPos=null, splInf=null, splGeo=null;
  var V=new T3.Vector3(), V2=new T3.Vector3(), CR=new T3.Vector3(), A0=null, DL=new T3.Vector3();
  var FZc=new T3.Vector3(0,0,-1), RXc=new T3.Vector3(1,0,0), NB={w:0, d:0, cx:0, cz:0, cd:20};
  var GRAY=new T3.Color(0x7d8796), GRAYN=new T3.Color(0x394150), GTMP=new T3.Color(), C_COL=null, C_COLN=null;
  var ROT=[]; (function(){ for(var k=-2;k<=2;k++){ var a=k/2*CFG.cover*Math.PI/180; ROT.push([Math.cos(a), Math.sin(a)]); } })();
  try{ var mq=window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)"); S.rm=!!(mq && mq.matches);
    if(mq && mq.addListener) mq.addListener(function(e){ S.rm=!!e.matches; }); }catch(e){}
  function lin(hex){ return new T3.Color(hex).convertSRGBToLinear(); }
  function plv(){ var l=0; try{ l=PLV(); }catch(e){} try{ if(OLDDEV && l<2) l=2; }catch(e){} return Math.max(0, Math.min(3, l|0)); }
  function placeKey(){ try{ return HOUSE.place(); }catch(e){ return S.key; } }
  function iced(){ try{ return !!(window.ISLE && ISLE.snowOn && ISLE.snowOn()); }catch(e){ return false; } }
  function lightK(){ var li=1; try{ li=Math.max(0.35, Math.min(1, (sun.intensity*0.55+hemiL.intensity*0.6)/0.68)); }catch(e){} return (li-0.35)/0.65; }   /* 1 = 낮 · 0 = 밤 */
  function closeCam(){ try{ return !!(avOpen || talkN); }catch(e){ return false; } }
  function touching(){ try{ return !!(ISLE.CAM && ISLE.CAM.pts && ISLE.CAM.pts.size); }catch(e){ return false; } }

  /* ── 화면 가장자리 어둑 + 옅은 차가운 색 (#tint 처럼 · 줄무늬 없음) — 밤에는 #tint 가 이미 가장자리를 어둡게 하므로 차가운 색만 ── */
  function css(){ if(vEl) return; var st=document.createElement("style"); st.id="rainVcss";
    st.textContent="#rainV{position:fixed;top:0;left:0;right:0;bottom:0;z-index:1;pointer-events:none;opacity:0;display:none;"
      +"background:radial-gradient(ellipse 118% 88% at 50% 46%,rgba(150,170,210,0) 0%,rgba(120,140,182,.12) 52%,rgba(36,50,84,.44) 100%),linear-gradient(rgba(124,146,186,.16),rgba(124,146,186,.10) 40%,rgba(124,146,186,.12))}"
      +"body.night #rainV{background:linear-gradient(rgba(80,100,150,.12),rgba(80,100,150,.06) 45%,rgba(80,100,150,.09))}";
    document.head.appendChild(st); vEl=document.createElement("div"); vEl.id="rainV"; var t=document.getElementById("tint");
    (t && t.parentNode ? t.parentNode : document.body).insertBefore(vEl, t||null); }

  /* ── 빗줄기 셰이더 ──
     세로(높이 · 떨어지기)는 한 틀 · 가로(오른쪽 rx · 앞 fz · 상자 B · 자리 K · 바람)는 틀 두 개(0 = 옛 · 1 = 새)
     방울은 uTsw 뒤에 「땅에 닿아 위로 돌아간」 적이 있으면 새 틀(s1=1) — 그 순간은 바닥(안 보임) → 위(새로 생김)라 옮겨도 안 보임 */
  var RAIN_VS=[
    "attribute vec3 aR; attribute vec2 aC;",
    "uniform float uTime, uLen, uWpx, uAmt, uNearA, uNearB, uFogN, uFogF, uLmax, uSnow, uSnowPx, uH, uLoY, uKy, uVy, uTsw, uN;",
    "uniform vec3 uA, uRx0, uFz0, uRx1, uFz1; uniform vec4 uB0, uB1, uKW0, uKW1; uniform vec2 uRes;",
    "varying float vA; varying vec2 vUV;",
    "void main(){",
    "  float sp=0.8+0.4*aR.x;",
    "  float vy=uVy*sp;",
    "  float yv=position.y*uH+vy*uTime+uKy-uLoY;",
    "  float ny=floor(yv/uH);",
    "  float y=uLoY+yv-ny*uH;",                                        /* = lo + mod(yv, H) */
    "  float nsw=floor((position.y*uH+vy*uTsw+uKy-uLoY)/uH);",
    "  float s1=step(ny+0.5,nsw);",                                     /* 바꾼 뒤 위로 한 번 이상 돌아감 = 새 틀 */
    "  vec3 rx=mix(uRx0,uRx1,s1), fz=mix(uFz0,uFz1,s1);",
    "  vec4 B=mix(uB0,uB1,s1), KW=mix(uKW0,uKW1,s1);",
    "  vec2 hv=position.xz*B.zw+KW.zw*(sp*uTime)+KW.xy-B.xy;",
    "  vec2 h=B.xy+hv-floor(hv/B.zw)*B.zw;",                           /* 틀 안 가로 자리 = lo + mod */
    "  float sw=uSnow*sin(uTime*(0.9+0.6*aR.y)+aR.x*6.283);",          /* 눈: 좌우로 살랑 */
    "  vec3 p=uA+rx*(h.x+0.35*sw)+fz*(h.y+0.2*sw*aR.y); p.y+=y;",
    "  vec3 dir=normalize(rx*(KW.z*sp)+fz*(KW.w*sp)+vec3(0.0,vy,0.0));",
    "  vec4 vh=viewMatrix*vec4(p,1.0);",
    "  float dist=-vh.z;",
    "  float len=uLen*(0.6+0.7*aR.y)*(0.75+0.5*(sp-0.8)/0.4);",       /* 빠른 방울 = 조금 더 긴 줄 */
    "  vec4 ch=projectionMatrix*vh;",
    "  vec4 ct=projectionMatrix*(viewMatrix*vec4(p-dir*len,1.0));",
    "  vec2 sh=ch.xy/max(ch.w,1e-3), st=ct.xy/max(ct.w,1e-3);",
    "  vec2 d=(sh-st)*uRes; float dl=length(d);",
    "  vec2 n=dl>1e-4 ? vec2(-d.y,d.x)/dl : vec2(1.0,0.0);",
    "  ct=mix(ch,ct,min(1.0,uLmax/max(dl,1e-3)));",                    /* 화면 길이 상한 — 가까운 방울이 화면을 가로지르지 않게 */
    "  vec4 c;",
    "  if(uSnow>0.5){ float sz=uSnowPx*clamp(15.0/dist,0.5,1.6)*(0.7+0.6*aR.y); c=ch; c.xy+=vec2(aC.x,aC.y*2.0-1.0)*sz/uRes*c.w; }",
    "  else { float w=uWpx*clamp(15.0/dist,0.55,1.45); c=mix(ct,ch,aC.y); c.xy+=n*(aC.x*w)/uRes*c.w; }",
    "  vec2 r=h-(B.xy+0.5*B.zw);",
    "  float ex=1.0-smoothstep(0.36,0.5,abs(r.x)/B.z);",
    "  float ez=1.0-smoothstep(0.36,0.5,abs(r.y)/B.w);",
    "  float hy=(y-uLoY)/uH;",
    "  float ey=smoothstep(0.0,0.03,hy)*(1.0-smoothstep(0.82,1.0,hy));",
    "  float nf=smoothstep(uNearA,uNearB,dist);",
    "  float fg=1.0-smoothstep(uFogN,uFogF,dist);",
    "  float on=clamp((uN-aR.z)/60.0,0.0,1.0);",                       /* 줄 수가 바뀔 때 서서히 나타나고 사라짐 */
    "  vA=min(1.0,uAmt*ex*ez*ey*nf*fg*on*(0.55+0.45*fract(aR.x*7.31+aR.y*3.17)));",
    "  vUV=aC;",
    "  if(ch.w<0.1 || ct.w<0.1 || vA<0.004) c=vec4(2.0,2.0,2.0,1.0);",  /* 안 보이는 방울 = 화면 밖으로 */
    "  gl_Position=c;",
    "}"].join("\n");
  var RAIN_FS=[
    "uniform vec3 uCol, uDark; uniform float uRim, uCoreA, uCoreB, uSnow;",
    "varying float vA; varying vec2 vUV;",
    "void main(){",
    "  float core, rim;",
    "  if(uSnow>0.5){ float r=length(vec2(vUV.x,vUV.y*2.0-1.0)); core=1.0-smoothstep(0.3,1.0,r); rim=0.0; }",
    "  else {",
    "    float x=abs(vUV.x);",
    "    float lg=smoothstep(0.0,0.75,vUV.y)*(0.5+0.5*vUV.y);",          /* 꼬리는 흐리고 머리(아래)는 진하게 */
    "    core=(1.0-smoothstep(uCoreA,uCoreB,x))*lg;",
    "    rim=smoothstep(0.45,0.7,x)*(1.0-smoothstep(0.78,1.0,x))*lg*uRim;",
    "  }",
    "  float a=max(core,rim)*vA;",
    "  if(a<0.003) discard;",
    "  vec3 c=mix(uDark,uCol,core/(core+rim+1e-4));",
    "  gl_FragColor=linearToOutputTexel(vec4(c,a));",
    "}"].join("\n");

  /* ── 튀김: 묶음 40개 · 땅 = 서 있는 작은 왕관(카메라를 봄 · 튀김마다 점 수 · 기울기 · 높이가 다름) · 물 = 누운 동그란 물결 2겹 ── */
  var SPL_VS=[
    "attribute vec2 aC; attribute vec4 aI;",
    "uniform float uTime, uAmt, uFogN, uFogF; uniform vec3 uCamR;",
    "varying vec2 vUV; varying float vT, vK, vA, vH;",
    "void main(){",
    "  float t=(uTime-aI.x)/aI.y;",
    "  vT=t; vK=aI.z; vUV=aC;",
    "  vH=fract(sin(dot(position.xz,vec2(12.9898,78.233))+aI.x*3.7)*43758.5453);",
    "  float s=aI.w; vec3 p=position;",
    "  if(aI.z>0.5) p+=vec3(aC.x*s,0.0,aC.y*s);",
    "  else p+=uCamR*(aC.x*s)+vec3(0.0,(aC.y*0.5+0.5)*s*1.15,0.0);",
    "  vec4 mv=viewMatrix*vec4(p,1.0);",
    "  float fg=1.0-smoothstep(uFogN,uFogF,-mv.z);",
    "  float live=step(0.0,t)*step(t,1.0);",
    "  vA=uAmt*fg*live;",
    "  gl_Position=projectionMatrix*mv;",
    "  if(vA<0.004) gl_Position=vec4(2.0,2.0,2.0,1.0);",
    "}"].join("\n");
  var SPL_FS=[
    "uniform vec3 uCol, uDark;",
    "varying vec2 vUV; varying float vT, vK, vA, vH;",
    "void main(){",
    "  float t=clamp(vT,0.0,1.0), a=0.0, rim=0.0;",
    "  if(vK>0.5){",                                                    /* 물결: 퍼지는 고리 2겹 + 처음 작은 점 */
    "    float r=length(vUV);",
    "    float R1=0.1+0.9*t, R2=max(0.0,t-0.3)*1.12, w=0.06+0.05*t;",
    "    float a1=(1.0-smoothstep(0.0,w,abs(r-R1)))*pow(1.0-t,1.2);",
    "    float a2=(1.0-smoothstep(0.0,w,abs(r-R2)))*(1.0-t)*0.7*step(0.3,t);",
    "    float a0=(1.0-smoothstep(0.0,0.14,r))*(1.0-smoothstep(0.0,0.2,t));",
    "    a=max(max(a1,a2),a0)*0.8;",
    "    rim=(1.0-smoothstep(0.0,w*2.2,abs(r-R1+w*1.6)))*pow(1.0-t,1.2)*0.28*(1.0-a);",
    "  } else {",                                                       /* 왕관: 납작한 고리 + 튀어 오르는 방울 3~5개 */
    "    float xx=vUV.x, yy=(vUV.y*0.5+0.5)*1.15;",
    "    float rx=0.36+0.54*t, ry=rx*0.4;",                              /* 고리 최소 반지름 — 처음 흰 알약처럼 안 보이게 */
    "    float d=length(vec2(xx/rx,(yy-0.1)/ry));",
    "    float ring=(1.0-smoothstep(0.0,0.2,abs(d-1.0)))*pow(1.0-t,1.1)*0.75;",
    "    float nd=3.0+floor(vH*2.999), tl=(fract(vH*7.13)-0.5)*0.4, hg=0.75+0.5*fract(vH*3.71);",
    "    float dots=0.0;",
    "    for(int i=0;i<5;i++){ float fi=float(i); if(fi<nd){",
    "      float jj=fract(vH*11.0+fi*0.618);",
    "      float k=fi/(nd-1.0)*2.0-1.0+tl;",
    "      float px=k*(0.12+0.74*t)*(0.85+0.3*jj), py=0.1+hg*(0.8+0.4*fract(jj*5.3))*(t*(1.8-0.35*abs(k))-1.95*t*t), pr=0.11*(1.0-0.45*t)*(0.8+0.4*jj);",
    "      float dd=length(vec2(xx-px,(yy-py)*1.1));",
    "      dots=max(dots,1.0-smoothstep(pr*0.5,pr,dd));",
    "      rim=max(rim,(1.0-smoothstep(pr,pr*1.5,dd))*0.4); } }",
    "    dots*=(1.0-t*t);",
    "    a=max(ring,dots); rim*=(1.0-t)*(1.0-dots);",
    "    float fi0=smoothstep(0.0,0.12,t)*0.7;",                         /* 앞 12% 서서히 · 전체 0.7 */
    "    a*=fi0; rim*=fi0;",
    "  }",
    "  float aa=max(a,rim)*vA;",
    "  if(aa<0.004) discard;",
    "  gl_FragColor=linearToOutputTexel(vec4(mix(uDark,uCol,a/(a+rim+1e-4)),aa));",
    "}"].join("\n");

  var U=null, U2=null;
  function build(){ if(S.built) return; S.built=true; css();
    C_COL=lin(CFG.col); C_COLN=lin(CFG.colN);
    /* 빗줄기 덩어리 — 방울 1개 = 점 4개(같은 자리 · 모서리 표시 aC) · 삼각형 2개 · aR.z = 순번(줄 수 조절용) */
    var g=new T3.BufferGeometry(), N=MAXD, P=new Float32Array(N*4*3), R=new Float32Array(N*4*3), C=new Float32Array(N*4*2), I=new (N*4>65535?Uint32Array:Uint16Array)(N*6);
    var sd=7531; function rnd(){ sd=(sd*16807)%2147483647; return (sd-1)/2147483646; }
    var cs=[[-1,0],[1,0],[1,1],[-1,1]];
    for(var i=0;i<N;i++){ var x=rnd(), y=rnd(), z=rnd(), r1=rnd(), r2=rnd();
      for(var k=0;k<4;k++){ var o=i*4+k; P[o*3]=x; P[o*3+1]=y; P[o*3+2]=z; R[o*3]=r1; R[o*3+1]=r2; R[o*3+2]=i; C[o*2]=cs[k][0]; C[o*2+1]=cs[k][1]; }
      var b=i*4, j=i*6; I[j]=b; I[j+1]=b+1; I[j+2]=b+2; I[j+3]=b; I[j+4]=b+2; I[j+5]=b+3; }
    g.setAttribute("position", new T3.BufferAttribute(P,3)); g.setAttribute("aR", new T3.BufferAttribute(R,3)); g.setAttribute("aC", new T3.BufferAttribute(C,2)); g.setIndex(new T3.BufferAttribute(I,1));
    g.boundingSphere=new T3.Sphere(new T3.Vector3(), 1e5);
    U={uTime:{value:0}, uLen:{value:CFG.len}, uWpx:{value:CFG.wpx}, uAmt:{value:0}, uNearA:{value:CFG.nearA}, uNearB:{value:CFG.nearB}, uFogN:{value:60}, uFogF:{value:120},
       uLmax:{value:300}, uSnow:{value:0}, uSnowPx:{value:CFG.snowPx}, uH:{value:CFG.H}, uLoY:{value:CFG.lo}, uKy:{value:0}, uVy:{value:-CFG.speed}, uTsw:{value:-99}, uN:{value:0},
       uA:{value:new T3.Vector3()}, uRx0:{value:new T3.Vector3(1,0,0)}, uFz0:{value:new T3.Vector3(0,0,-1)}, uRx1:{value:new T3.Vector3(1,0,0)}, uFz1:{value:new T3.Vector3(0,0,-1)},
       uB0:{value:new T3.Vector4(-10,-10,20,20)}, uB1:{value:new T3.Vector4(-10,-10,20,20)}, uKW0:{value:new T3.Vector4()}, uKW1:{value:new T3.Vector4()}, uRes:{value:new T3.Vector2(1,1)},
       uCol:{value:C_COL.clone()}, uDark:{value:lin(CFG.dark)}, uRim:{value:0.26}, uCoreA:{value:0.12}, uCoreB:{value:0.72}};
    /* ⚠ DoubleSide: 머리(아래)가 꼬리(위)보다 화면 아래라 네모가 뒤집혀 그려짐 → 한쪽 면만 그리면 다 사라짐(시제품 1 처음에 안 보이던 까닭) */
    rainM=new T3.Mesh(g, new T3.ShaderMaterial({uniforms:U, vertexShader:RAIN_VS, fragmentShader:RAIN_FS, transparent:true, depthWrite:false, depthTest:true, side:T3.DoubleSide, fog:false}));
    rainM.name="rain753"; rainM.frustumCulled=false; rainM.renderOrder=6; rainM.visible=false; rainM.raycast=function(){}; rainM.matrixAutoUpdate=false; rainM.userData.noFade=1; rainM.userData.noSnow=1;
    scene.add(rainM);
    /* 튀김 묶음 */
    var M=MAXS; splGeo=new T3.BufferGeometry(); splPos=new Float32Array(M*4*3); splInf=new Float32Array(M*4*4); var SC=new Float32Array(M*4*2), SI=new Uint16Array(M*6);
    var sc=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(var s=0;s<M;s++){ for(var q=0;q<4;q++){ var oo=s*4+q; SC[oo*2]=sc[q][0]; SC[oo*2+1]=sc[q][1]; splInf[oo*4]=-99; splInf[oo*4+1]=1; }
      var bb=s*4, jj=s*6; SI[jj]=bb; SI[jj+1]=bb+1; SI[jj+2]=bb+2; SI[jj+3]=bb; SI[jj+4]=bb+2; SI[jj+5]=bb+3; }
    splGeo.setAttribute("position", new T3.BufferAttribute(splPos,3)); splGeo.setAttribute("aC", new T3.BufferAttribute(SC,2)); splGeo.setAttribute("aI", new T3.BufferAttribute(splInf,4)); splGeo.setIndex(new T3.BufferAttribute(SI,1));
    splGeo.attributes.position.setUsage(T3.DynamicDrawUsage); splGeo.attributes.aI.setUsage(T3.DynamicDrawUsage);
    splGeo.boundingSphere=new T3.Sphere(new T3.Vector3(), 1e5);
    U2={uTime:{value:0}, uAmt:{value:0}, uFogN:{value:60}, uFogF:{value:120}, uCamR:{value:new T3.Vector3(1,0,0)}, uCol:{value:lin(0xf2f8ff)}, uDark:{value:lin(0x2c3c58)}};
    splM=new T3.Mesh(splGeo, new T3.ShaderMaterial({uniforms:U2, vertexShader:SPL_VS, fragmentShader:SPL_FS, transparent:true, depthWrite:false, depthTest:true, side:T3.DoubleSide, fog:false}));
    splM.name="rain753s"; splM.frustumCulled=false; splM.renderOrder=5; splM.visible=false; splM.raycast=function(){}; splM.matrixAutoUpdate=false; splM.userData.noFade=1; splM.userData.noSnow=1;
    scene.add(splM);
    A0=null; S.tr=false; S.n=0; S.nT=0; U.uN.value=0;
    levelApply(true);
  }

  /* ── 곳마다 땅 높이 · 물 (튀김이 어디에 떨어지는지) ── */
  function waters(pk){ var L=[];
    try{ if(pk==="isle"){ var OX=ISLE.OX, OZ=ISLE.OZ, ic=iced();
        if(!ic){ L.push({x:OX, z:OZ, rx:0.54, rz:0.54, y:1.735}); L.push({x:OX, z:OZ, rx:1.66, rz:1.66, y:0.485});   /* 광장 분수 (위 · 아래 그릇) */
          var lk=ISLE.lake(); if(lk) L.push({x:lk.x, z:lk.z, rx:lk.hw/0.8*0.92, rz:lk.hd/0.8*0.92, y:lk.wl+0.012, lake:1}); } }
      else if(pk==="yard" || pk==="yvisit"){ var w=scene.userData.water; if(w){ w.updateMatrixWorld(); w.getWorldPosition(V2); L.push({x:V2.x, z:V2.z, rx:w.scale.x*0.97, rz:w.scale.z*0.97, y:V2.y+0.02}); } }
      else if(pk==="village"){ var f=scene.userData.fwater; if(f){ f.updateMatrixWorld(); f.getWorldPosition(V2); L.push({x:V2.x, z:V2.z, rx:0.82, rz:0.82, y:V2.y+0.025}); } } }catch(e){}
    return L; }
  var WL=[], WLk="";
  function surf(pk, x, z){ for(var i=0;i<WL.length;i++){ var w=WL[i], dx=(x-w.x)/w.rx, dz=(z-w.z)/w.rz; if(dx*dx+dz*dz<=1){ if(w.lake){ try{ if(!ISLE.waterCell(Math.floor(x), Math.floor(z))) continue; }catch(e){} } return {y:w.y, w:1}; } }
    if(pk==="isle"){ try{ if(!ISLE.inIsle(x,z)) return {y:-0.745, w:1}; if(ISLE.waterCell(Math.floor(x), Math.floor(z))) return iced() ? null : {y:-0.168, w:1}; }catch(e){} return {y:0.02, w:0}; }
    if(pk==="yard" || pk==="yvisit"){ try{ if(x<0.3 || z<0.3 || x>YN-0.3 || z>YN-0.3) return null; }catch(e){} return {y:0.015, w:0}; }
    if(pk==="village"){ try{ if(x<0.3 || z<0.3 || x>VN-0.3 || z>VN-0.3) return null; }catch(e){} return {y:0.015, w:0}; }
    return null; }
  /* 물결이 같은 물 위에만 있는지: 네 방향 끝(±s)이 같은 높이의 물인가 */
  function sameWater(pk, x, z, y, s){ var o=[[s,0],[-s,0],[0,s],[0,-s]];
    for(var i=0;i<4;i++){ var q=surf(pk, x+o[i][0], z+o[i][1]); if(!q || !q.w || Math.abs(q.y-y)>0.02) return false; } return true; }

  /* 화면 안 아무 곳(아래쪽 · 나 둘레에 더 많이)에서 땅까지 → 그 자리 땅/물 */
  /* ww = 물 칸(묶음의 앞 30%) — 물결은 오래 살아서 같은 확률로 뽑으면 묶음이 물결로 다 참 → 칸을 나눔 · 물이 안 보이면 땅에 */
  function spawnAt(pk, out, ww){ var cp=camera.position; out.lim=99;
    for(var tr=0;tr<5;tr++){
      if(WL.length && ww && tr<3){ var w=WL[(Math.random()*WL.length)|0]; V.set(w.x,w.y,w.z).project(camera);
        if(Math.abs(V.x)<1.05 && Math.abs(V.y)<1.05 && V.z<1){ var a=Math.random()*6.2832, rmax=w.rx<1 ? 0.5 : 0.86, rr=Math.sqrt(Math.random())*rmax;
          var x0=w.x+Math.cos(a)*w.rx*rr, z0=w.z+Math.sin(a)*w.rz*rr; var s0=surf(pk,x0,z0);
          if(s0 && s0.w){ out.x=x0; out.y=s0.y; out.z=z0; out.w=1; out.lim=Math.min(w.rx,w.rz)*(1-rr)*0.95/1.12; return true; } } }   /* 고리 바깥 끝(반지름 ×1.12)이 그릇 안에 */
      var sx=(Math.random()*2-1)*0.97, sy=-0.97+Math.pow(Math.random(),0.85)*1.6; if(ww && tr<3) continue;
      V.set(sx,sy,0.5).unproject(camera).sub(cp).normalize(); if(V.y>-0.04) continue;
      var t=(0.02-cp.y)/V.y, x=cp.x+V.x*t, z=cp.z+V.z*t; var s=surf(pk,x,z); if(!s) continue;
      if(Math.abs(s.y-0.02)>0.01){ t=(s.y-cp.y)/V.y; x=cp.x+V.x*t; z=cp.z+V.z*t; s=surf(pk,x,z); if(!s) continue; }
      if(t>S.fogN) continue;
      out.x=x; out.y=s.y; out.z=z; out.w=s.w; return true; }
    return false; }
  var SP={x:0,y:0,z:0,w:0,lim:99};
  function respawn(i, now, pk, first){ var o=i*4, ok=spawnAt(pk, SP, i<Math.round(S.nsE*0.3));
    var life=SP.w ? 0.95+Math.random()*0.45 : 0.32+Math.random()*0.14, size=!ok ? 0 : SP.w ? (0.34+Math.random()*0.22)*CFG.ripple : (0.19+Math.random()*0.08)*CFG.crown;
    if(ok && SP.w){ size=Math.min(size, SP.lim);
      if(!sameWater(pk, SP.x, SP.z, SP.y, size*1.12)){ size*=0.55; if(!sameWater(pk, SP.x, SP.z, SP.y, size*1.12)) ok=false; }   /* 바다 · 호수 가장자리 = 작게 · 그래도 넘치면 안 만듦 */
      if(size<0.1) ok=false; }
    if(!ok) size=0;
    var b=!ok ? now+0.12 : first ? now-Math.random()*life : now;   /* 처음엔 나이를 흩어 한꺼번에 안 튀게 */
    for(var k=0;k<4;k++){ var q=o+k; splPos[q*3]=SP.x; splPos[q*3+1]=SP.y+(SP.w?0.004:0); splPos[q*3+2]=SP.z;
      splInf[q*4]=b; splInf[q*4+1]=life; splInf[q*4+2]=SP.w; splInf[q*4+3]=size; }
    S.resp++; }

  /* ── 단계 · 줄 수 ── */
  function wantN(){ var B=U ? U.uB1.value : null, area=B ? B.z*B.w : 300, dn=S.rm ? Q.rm : Q.dens[S.lv<0?0:S.lv];
    if(S.snow) dn*=0.8;
    return Math.max(Q.nMin, Math.min(MAXD, Math.round(dn*area))); }
  function levelApply(force){ var l=plv(), rm=S.rm, sn=S.snow; if(!force && l===S.lv && rm===S.rmW && sn===S.snW) return; S.lv=l; S.rmW=rm; S.snW=sn;
    S.ns=(rm || sn) ? 0 : Q.splash[l]; S.nsE=-1; S.nT=wantN(); }

  function cloudTint(a){ try{ if(typeof cloudMat==="undefined") return; var h=cloudMat.color.getHex(); if(h!==S.cloudHex || S.cloudBase==null){ S.cloudBase=cloudMat.color.clone(); S.cloudEm=cloudMat.emissiveIntensity; }
      GTMP.copy(GRAYN).lerp(GRAY, lightK());                                                /* 밤 = 짙은 회색 (원래 밤 구름보다 밝아지지 않게) */
      cloudMat.color.copy(S.cloudBase).lerp(GTMP, 0.5*a); cloudMat.emissiveIntensity=S.cloudEm*(1-0.7*a); S.cloudHex=cloudMat.color.getHex(); }catch(e){} }

  /* ── 상자: 카메라가 지금 틀에서 ±cover° 돌아도 보이는 곳(카메라 앞 dN ~ 나 너머 땅)을 다 덮는 크기 — 카메라 수평 틀 기준 → NB ── */
  function need(A){ camera.updateMatrixWorld(); var cp=camera.position, e=camera.matrixWorld.elements, fx=-e[8], fy=-e[9], fz=-e[10];
    var cd=cp.distanceTo(A), dN=Math.max(S.nA, S.nB*0.6), dF=cd*1.35+3, gl=A.y+CFG.lo+0.3, top=A.y+CFG.lo+CFG.H;
    var mnx=1e9, mxx=-1e9, mnz=1e9, mxz=-1e9;
    for(var i=0;i<4;i++){ V.set((i&1)?1:-1, (i&2)?1:-1, 0.5).unproject(camera).sub(cp); var fw=V.x*fx+V.y*fy+V.z*fz; if(fw<1e-4) continue; V.multiplyScalar(1/fw);   /* 앞 성분 1 (setViewOffset 도 반영) */
      var dfar=dF; if(V.y<-1e-4){ var dg=(cp.y-gl)/(-V.y); if(dg<dfar) dfar=dg; }
      var dnr=dN; if(cp.y>top && V.y<-1e-4) dnr=Math.max(dN, (cp.y-top)/(-V.y));   /* 비 꼭대기보다 높은 카메라 앞쪽은 빼기 */
      for(var k=0;k<2;k++){ V2.copy(V).multiplyScalar(k ? dfar : Math.min(dnr, dfar*0.98)).add(cp).sub(A);
        var lx=V2.x*RXc.x+V2.z*RXc.z, lz=V2.x*FZc.x+V2.z*FZc.z;
        for(var r=0;r<ROT.length;r++){ var c=ROT[r][0], s=ROT[r][1], x=lx*c-lz*s, z=lx*s+lz*c;
          if(x<mnx) mnx=x; if(x>mxx) mxx=x; if(z<mnz) mnz=z; if(z>mxz) mxz=z; } } }
    var pad=0.8; NB.w=Math.max(4, Math.min(70, mxx-mnx+pad*2)); NB.d=Math.max(6, Math.min(80, mxz-mnz+pad*2)); NB.cx=(mnx+mxx)/2; NB.cz=(mnz+mxz)/2; NB.cd=cd; return cd; }
  function camFrame(){ camera.updateMatrixWorld(); var e=camera.matrixWorld.elements; FZc.set(-e[8], 0, -e[10]); if(FZc.lengthSq()<1e-6) FZc.set(0,0,-1); FZc.normalize(); RXc.set(-FZc.z, 0, FZc.x); }
  function copySlot(){ U.uRx0.value.copy(U.uRx1.value); U.uFz0.value.copy(U.uFz1.value); U.uB0.value.copy(U.uB1.value); U.uKW0.value.copy(U.uKW1.value); }
  function windSet(K){ var sp=S.snow ? 1 : CFG.speed*(S.rm?0.45:1); K.z=(S.snow ? CFG.snowWind : CFG.wind)*sp; K.w=(S.snow ? -CFG.snowWind*0.4 : CFG.windZ)*sp; }
  /* 새 틀: hard = 바꾸는 중이어도 곧바로(아직 안 옮긴 방울만 한 번 흩어짐) · reset = 처음 · 곳이 바뀜(옛 틀도 같게) */
  function newFrame(how){ var B=U.uB1.value, w=NB.w*1.06, d=NB.d*1.06;
    if(how!=="reset"){ copySlot(); U.uTsw.value=S.T; S.tsw=S.T; S.tr=true; if(how==="hard") S.hard++; else S.soft++; }
    /* 돌리는 중이면 새 틀을 도는 쪽으로 조금 앞서 둠(최대 18°) → 다음 틀 바꿈까지 더 오래 덮음 */
    var ld=how==="reset" ? 0 : Math.max(-CFG.lead, Math.min(CFG.lead, S.om*0.6))*Math.PI/180, hd=Math.atan2(FZc.x, FZc.z)+ld;
    U.uFz1.value.set(Math.sin(hd), 0, Math.cos(hd)); var F1=U.uFz1.value; U.uRx1.value.set(-F1.z, 0, F1.x); B.set(NB.cx-w/2, NB.cz-d/2, w, d); var K=U.uKW1.value; K.x=0; K.y=0; windSet(K);
    S.nT=wantN();
    if(how==="reset"){ copySlot(); S.tr=false; U.uTsw.value=-1e4; S.n=S.nT; } }   /* 처음 · 곳이 바뀜 = 줄 수도 곧바로 */
  function frameCheck(){ var F=U.uFz1.value, ang=Math.abs(Math.atan2(F.x*FZc.z-F.z*FZc.x, F.x*FZc.x+F.z*FZc.z))*57.2958, B=U.uB1.value;
    var grow=NB.w>B.z*1.001 || NB.d>B.w*1.001, big=NB.w>B.z*1.15 || NB.d>B.w*1.15, waste=NB.w*NB.d<B.z*B.w*0.62;
    if(ang>CFG.cover-2 || (S.tr && big)) return newFrame("hard");
    if(!S.tr && (ang>CFG.turn || grow || (waste && !touching()))) return newFrame("soft");
    /* 틀은 그대로 · 상자 가운데만 따라감(흩어지지 않음 — 가장자리에서 돌아 나옴) */
    B.x=NB.cx-B.z/2; B.y=NB.cz-B.w/2; if(!S.tr) U.uB0.value.copy(B); }

  var API={
    /* envApply 에서: rn = 지금 비 + 바깥 · key = 곳 이름(바뀌면 바로 켜고 끔) · force = envApply(true)(시험 · 곳 옮김) → 서서히 말고 곧바로 */
    env:function(rn, key, force){ var on=!!rn && !!OUTK[key]; if(key!==S.key || force){ S.key=key; S.amt=on?1:0; WLk=""; A0=null; } S.on=on; S.tgt=on?1:0; if(on) build(); if(S.amt>0 || on) cloudTint(S.amt);
      if(!S.warmT && OUTK[key]){ S.warmT=setTimeout(function(){ try{ if(!S.built){ build(); S.warm=2; try{ dirty=true; }catch(e2){} } }catch(e){} }, 1500); } },   /* 셰이더 미리 컴파일 */
    /* loopBody 에서: drawn = 이번 프레임은 어차피 그림(dirty||anim) · 비 때문에 더 그려야 하면 true (초당 30번까지) */
    tick:function(dt, drawn){ if(!S.built) return false; var t0=performance.now();
      var pk=placeKey(), mg=false; try{ mg=!!(window.MG && MG.on); }catch(e){}
      if(!OUTK[pk]){ S.tgt=0; S.amt=0; }                                  /* 실내 · 타워 = 바로 끔(env 가 오기 전이라도) */
      var was=S.amt; if(S.amt!==S.tgt){ var st=dt/CFG.fade; S.amt=S.tgt>S.amt ? Math.min(S.tgt, S.amt+st) : Math.max(S.tgt, S.amt-st); }
      var a=S.amt*S.amt*(3-2*S.amt);
      if(S.amt!==was) cloudTint(a);
      if(vEl){ var vo=mg ? 0 : a*(S.rm?0.7:1); if(vEl._o!==vo){ vEl._o=vo; vEl.style.display=vo>0 ? "block" : "none"; vEl.style.opacity=vo.toFixed(3); } }
      var show=a>0.001 && !mg;
      rainM.visible=show; splM.visible=show && S.ns>0; S.show=show;
      if(!show){ if(S.warm>0){ S.warm--; rainM.visible=true; splM.visible=true; U.uAmt.value=0; U2.uAmt.value=0; return true; }   /* 안 보이게 한 번 그림 = 셰이더 컴파일 */
        var dj=performance.now()-t0; S.js+=dj; S.jsN++; return S.amt!==was; }
      if(S.man==null) S.T+=dt; else S.T=S.man;
      if(S.T>7200){ S.T-=7200; U.uTsw.value=-1e4; S.tr=false; copySlot(); }  /* 2시간마다 한 번 시간을 되돌림(그때만 방울이 흩어짐) */
      var T=S.T;
      /* 겨울 섬 = 눈 */
      var sn=pk==="isle" && iced(); if(sn!==S.snow){ S.snow=sn; A0=null; levelApply(true); }
      S.lvT-=dt; if(S.lvT<=0){ S.lvT=1; levelApply(false); }
      /* 틀: A = 카메라가 보는 가운데(camC) — A 가 움직인 만큼 두 틀의 K 를 거꾸로 → 비는 세계에 그대로 */
      var A=(typeof camC!=="undefined") ? camC : HOUSE.hero().g.position;
      camFrame();
      /* 카메라 도는 빠르기(°/s · 비 시간 기준) */
      var hd=Math.atan2(FZc.x, FZc.z); if(S.hd!=null && T>S.hdT){ var dh=hd-S.hd; if(dh>Math.PI) dh-=2*Math.PI; if(dh<-Math.PI) dh+=2*Math.PI; var om=dh*57.2958/(T-S.hdT); S.om+=(om-S.om)*Math.min(1, (T-S.hdT)*8); } S.hd=hd; S.hdT=T;
      var cl=closeCam(), cd0=camera.position.distanceTo(A), k=Math.max(0, Math.min(1, (10-cd0)/5));   /* k = 카메라가 가까운 정도(10m → 0 · 5m → 1) */
      S.k=k; S.nA=CFG.nearA+(cd0*0.55-CFG.nearA)*k; S.nB=CFG.nearB+(cd0*1.05-CFG.nearB)*k;
      var vy=-(S.snow ? CFG.snowSpeed : CFG.speed)*(S.rm?0.45:1); if(U.uVy.value!==vy){ U.uVy.value=vy; A0=null; }
      S.trDur=CFG.H/(-vy*0.8)+0.15;
      if(!A0){ need(A); newFrame("reset"); S.fitT=0.25; A0=A.clone(); }
      else { DL.subVectors(A, A0); if(DL.lengthSq()>1e-10){ var Ks=[U.uKW0.value, U.uKW1.value], Rs=[U.uRx0.value, U.uRx1.value], Fs=[U.uFz0.value, U.uFz1.value], Bs=[U.uB0.value, U.uB1.value];
          for(var q=0;q<2;q++){ var K=Ks[q], Bq=Bs[q]; K.x-=DL.x*Rs[q].x+DL.z*Rs[q].z; K.y-=DL.x*Fs[q].x+DL.z*Fs[q].z; K.x-=Math.floor(K.x/Bq.z)*Bq.z; K.y-=Math.floor(K.y/Bq.w)*Bq.w; }
          var ky=U.uKy.value-DL.y; U.uKy.value=ky-Math.floor(ky/CFG.H)*CFG.H; A0.copy(A); } }
      if(S.tr && T-S.tsw>S.trDur){ S.tr=false; copySlot(); }
      S.fitT-=dt; if(S.fitT<=0){ S.fitT=0.25; S.cd=need(A); frameCheck(); }
      else { var F=U.uFz1.value, ang=Math.abs(Math.atan2(F.x*FZc.z-F.z*FZc.x, F.x*FZc.x+F.z*FZc.z))*57.2958; if(ang>CFG.cover-2 || (!S.tr && ang>CFG.turn)){ S.cd=need(A); frameCheck(); } }
      /* 줄 수: 목표로 서서히 (초당 600줄) */
      if(S.n!==S.nT){ S.n+=(S.nT-S.n)*Math.min(1, dt*3); if(Math.abs(S.n-S.nT)<2) S.n=S.nT; }   /* 줄 수는 0.3초쯤에 걸쳐 따라감 */
      U.uN.value=S.n; rainM.geometry.setDrawRange(0, Math.min(MAXD, Math.ceil(Math.max(S.n, S.nT))+60)*6);
      U.uA.value.copy(A); U.uTime.value=T; U.uSnow.value=S.snow ? 1 : 0;
      var low=S.lv>=2, amt=a*CFG.alpha*(S.rm?0.5:1)*(low?CFG.lowAmt:1)*(cl?CFG.close:1);
      U.uAmt.value=amt; U.uLen.value=CFG.len*(S.rm?0.7:1)*Math.max(0.35, Math.min(1, cd0/14));
      U.uNearA.value=S.nA; U.uNearB.value=S.nB;
      var fN=200, fF=400; if(scene.fog){ fN=scene.fog.near; fF=scene.fog.far; } S.fogN=Math.min(fN, (S.cd||20)+16);
      U.uFogN.value=fN*0.8; U.uFogF.value=fF*0.85; U2.uFogN.value=fN; U2.uFogF.value=fF;
      renderer.getDrawingBufferSize(U.uRes.value); var pr=renderer.getPixelRatio();
      U.uWpx.value=CFG.wpx*Math.max(0.8, Math.min(1.3, pr/1.5));
      U.uLmax.value=2*pr*(CFG.lmax+(CFG.lmaxNear-CFG.lmax)*k);   /* 화면 길이 상한 (css px · 셰이더 단위는 2배) */
      U.uSnowPx.value=CFG.snowPx*pr;
      S.low=pr<=1.25; U.uRim.value=S.low ? 0 : 0.26; U.uCoreA.value=S.low ? 0.3 : 0.12; U.uCoreB.value=S.low ? 1.0 : 0.72;   /* 화소가 굵으면 테두리 없이 넓은 가운데 */
      /* 밤·저녁 = 빗줄기도 어둡게 (빛 세기로) */
      U.uCol.value.copy(C_COLN).lerp(C_COL, lightK());
      /* 튀김 */
      var nsE=Math.round(S.ns*Math.max(0.3, Math.min(1, (S.cd/19)*(S.cd/19))));   /* 확대하면(보이는 땅이 좁음) 튀김도 적게 */
      if(nsE!==S.nsE){ S.nsE=nsE; splM.geometry.setDrawRange(0, nsE*6); }
      if(S.ns>0){ if(WLk!==pk){ WLk=pk; WL=waters(pk); }
        var e=camera.matrixWorld.elements; CR.set(e[0], 0, e[2]).normalize(); U2.uCamR.value.copy(CR); U2.uTime.value=T; U2.uAmt.value=a*(cl?CFG.close:1);
        var ch=false; for(var i=0;i<S.nsE;i++){ var b=splInf[i*16], lf=splInf[i*16+1]; if(T-b>lf || b-T>2){ respawn(i, T+Math.random()*0.06, pk, b<-90); ch=true; } }
        if(ch){ splGeo.attributes.position.needsUpdate=true; splGeo.attributes.aI.needsUpdate=true; } }
      var dtJ=performance.now()-t0; S.js+=dtJ; S.jsN++; if(dtJ>S.jsMax) S.jsMax=dtJ;
      /* 다시 그리기: 이번에 어차피 그리면 그걸로 셈 · 아니면 초당 30번(넘친 시간은 다음으로 넘김 — 1ms 단위 rAF 에서도 고르게) */
      if(drawn){ S.dirtyT=0; return false; }
      var per=1/CFG.hz; S.dirtyT+=dt; if(S.dirtyT<per-0.004) return false;
      S.dirtyT-=per; if(S.dirtyT>per || S.dirtyT<-per) S.dirtyT=0;
      return true; },
    /* 시험용: 시간을 손으로 (움직이는 그림 프레임) — 처음 걸 때 튀김 나이를 다시 흩음 · 바꾸는 중인 틀은 끝냄 */
    clock:function(t){ if(t!=null && S.man==null && splInf){ for(var i=0;i<MAXS;i++) splInf[i*16]=-99; if(U){ S.tr=false; copySlot(); U.uTsw.value=-1e4; } } S.man=(t==null) ? null : t; },
    instant:function(){ S.amt=S.tgt; S.n=S.nT; },
    stats:function(reset){ var B=U ? U.uB1.value : {z:0, w:0}; var o={amt:+S.amt.toFixed(3), on:S.on, key:S.key, lv:S.lv, rm:S.rm, snow:S.snow, drops:Math.round(S.n), dropsT:S.nT, splash:S.ns,
        box:[+B.z.toFixed(1), CFG.H, +B.w.toFixed(1)], need:[+NB.w.toFixed(1), +NB.d.toFixed(1)], cd:+(S.cd||0).toFixed(2), close:+S.k.toFixed(2), splashOn:S.nsE, turnDps:+S.om.toFixed(1), soft:S.soft, hard:S.hard, tr:S.tr, low:S.low,
        jsAvg:S.jsN ? +(S.js/S.jsN).toFixed(4) : 0, jsMax:+S.jsMax.toFixed(3), frames:S.jsN, resp:S.resp, built:S.built};
      if(reset){ S.js=0; S.jsN=0; S.jsMax=0; S.resp=0; S.soft=0; S.hard=0; } return o; },
    cfg:CFG, Q:Q, S:S, meshes:function(){ return [rainM, splM]; },
    dispose:function(){ [rainM, splM].forEach(function(m){ if(!m) return; scene.remove(m); m.geometry.dispose(); m.material.dispose(); }); rainM=splM=null; U=U2=null; S.built=false; A0=null; if(vEl){ vEl.remove(); vEl=null; } var st=document.getElementById("rainVcss"); if(st) st.remove(); }
    /*PROTO{*/,
    /* 시제품 전용: house.html 을 안 고친 채 페이지에 덧붙일 때 — envApply 감싸기 · 내 rAF 로 tick · 예전 #rain 줄무늬 숨기기.
       proto(false) = 예전 줄무늬로 되돌림(지금 | 새 비 나란히 찍기) — 배포 파일에서는 빠짐 */
    glue:function(){ if(S.glued) return; S.glued=true;
      var st=document.createElement("style"); st.id="rain753off"; st.textContent="#rain{display:none!important;animation:none!important}"; document.head.appendChild(st);
      var oe=window.envApply; window.envApply=function(force){ var r=oe.apply(this, arguments); try{ if(S.proto!==false) API.env(document.body.classList.contains("rain"), placeKey(), !!force); }catch(e){} return r; };
      var last=performance.now(); (function f(now){ requestAnimationFrame(f); var dt=Math.min(0.05, (now-last)/1000); last=now;
        try{ if(window.MG && MG.on) return; if(API.tick(dt, false)){ dirty=true; try{ if(typeof idleT!=="undefined") idleT=0; }catch(e2){} } }catch(e){ console.warn("rain753", e); } })(last);
      try{ envApply(true); }catch(e){} },
    proto:function(on){ API.glue(); S.proto=!!on; var st=document.getElementById("rain753off"); if(st) st.disabled=!on;
      if(on){ API.env(document.body.classList.contains("rain"), placeKey(), true); } else { S.tgt=0; S.amt=0; S.on=false; cloudTint(0); }
      try{ dirty=true; }catch(e){} },
    /* 시험용: 방울 i 의 지금 세계 자리(셰이더와 같은 계산 · 눈 살랑은 뺌) → [x, y, z, 새 틀?] */
    probe:function(i){ function ss(a, b, x){ var t=Math.max(0, Math.min(1, (x-a)/(b-a))); return t*t*(3-2*t); } if(!rainM) return null; var g=rainM.geometry, P=g.attributes.position.array, Rr=g.attributes.aR.array, o=i*4, px=P[o*3], py=P[o*3+1], pz=P[o*3+2], r1=Rr[o*3];
      var sp=0.8+0.4*r1, vy=U.uVy.value*sp, H=U.uH.value, T=U.uTime.value, lo=U.uLoY.value, ky=U.uKy.value;
      var yv=py*H+vy*T+ky-lo, ny=Math.floor(yv/H), y=lo+yv-ny*H, nsw=Math.floor((py*H+vy*U.uTsw.value+ky-lo)/H), s1=nsw>=ny+0.5 ? 1 : 0;
      var rx=s1 ? U.uRx1.value : U.uRx0.value, fz=s1 ? U.uFz1.value : U.uFz0.value, B=s1 ? U.uB1.value : U.uB0.value, K=s1 ? U.uKW1.value : U.uKW0.value;
      var hx=px*B.z+K.z*sp*T+K.x-B.x, hz=pz*B.w+K.w*sp*T+K.y-B.y; hx=B.x+hx-Math.floor(hx/B.z)*B.z; hz=B.y+hz-Math.floor(hz/B.w)*B.w;
      var ex=1-ss(0.36, 0.5, Math.abs(hx-(B.x+B.z/2))/B.z), ez=1-ss(0.36, 0.5, Math.abs(hz-(B.y+B.w/2))/B.w), hy=(y-lo)/H, ey=ss(0, 0.03, hy)*(1-ss(0.82, 1, hy));
      var A=U.uA.value; return [A.x+rx.x*hx+fz.x*hz, A.y+y, A.z+rx.z*hx+fz.z*hz, s1, ex*ez*ey]; }
    /*}PROTO*/
  };
  window.RAIN=API;
  /* 늦게 실려도 지금 날씨로 바로 맞춤 */
  try{ if(/*PROTO{*/!window.RAIN_PROTO && /*}PROTO*/document.body.classList.contains("rain")) API.env(true, placeKey(), true); }catch(e){}
  /*PROTO{*/if(window.RAIN_PROTO) API.glue();/*}PROTO*/
})();
