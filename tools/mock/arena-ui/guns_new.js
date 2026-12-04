/* 시안 전용 — Gemini 설계도(버블건 · 오리 · 펌프 · 물뿌리개 · 고래 · 눈사람)를 보고 쉬운 도형으로 만든 3D 물총
   앞 = -z · 위 = +y · 손잡이 = 뒤쪽 아래 · 굵은 남색 테두리(캐릭터·두 손과 같은 선) · 투명 물통 + 안에 물 */
(function(){
const V3=THREE.Vector3, Z=Math.PI/2;
const MC={}; const M=c=>MC[c]||(MC[c]=(()=>{ const m=new THREE.MeshStandardMaterial({color:new THREE.Color(c).convertSRGBToLinear(), roughness:.55}); try{ TOON.mat(m); }catch(e){} return m; })());
const OL=new THREE.MeshBasicMaterial({color:0x22304a, side:THREE.BackSide});
const TK=new THREE.MeshStandardMaterial({color:new THREE.Color("#cfefff").convertSRGBToLinear(), transparent:true, opacity:.42, roughness:.1, depthWrite:false});
const WT=new THREE.MeshStandardMaterial({color:new THREE.Color("#3aa8ff").convertSRGBToLinear(), transparent:true, opacity:.88, roughness:.2});
const HL=new THREE.MeshBasicMaterial({color:0xffffff, transparent:true, opacity:.85});
function P(G, geo, mat, p, r, s, ol){ const m=new THREE.Mesh(geo, mat); if(p) m.position.set(p[0],p[1],p[2]); if(r) m.rotation.set(r[0]||0,r[1]||0,r[2]||0); if(s) m.scale.set(s[0],s[1],s[2]);
  if(ol!==0 && mat!==TK && mat!==WT && mat!==HL){ const o=new THREE.Mesh(geo, OL); o.scale.setScalar(ol||1.07); o.renderOrder=-1; m.add(o); } G.add(m); return m; }
const box=(w,h,d,r)=>{ try{ return rbox(w,h,d,r==null?Math.min(w,h,d)*.28:r); }catch(e){ return new THREE.BoxGeometry(w,h,d); } };
const cyl=(r,h,n,r2)=>new THREE.CylinderGeometry(r2==null?r:r2, r, h, n||20);
const sph=(r)=>new THREE.SphereGeometry(r, 20, 14);
const tor=(R,t,a)=>new THREE.TorusGeometry(R, t, 10, 26, a||Math.PI*2);
const cone=(r,h,n)=>new THREE.ConeGeometry(r, h, n||18);
/* 투명 물통 (z 방향 캡슐) — 겉 = 투명 · 안 = 물 · 위 = 빛 줄 */
function tank(G, p, r, L, cap){ const T=new THREE.Group(); T.position.set(p[0],p[1],p[2]); G.add(T);
  P(T, cyl(r, L, 22), TK, [0,0,0], [Z,0,0]); [1,-1].forEach(e=>P(T, sph(r), TK, [0,0,e*L/2], null, [1,1,.75]));
  P(T, cyl(r*.8, L*.96, 22), WT, [0,-r*.14,0], [Z,0,0]); [1,-1].forEach(e=>P(T, sph(r*.8), WT, [0,-r*.14,e*L/2*.98], null, [1,1,.7]));
  P(T, new THREE.BoxGeometry(r*.22, r*.12, L*.7), HL, [-r*.38, r*.72, 0], [0,0,.35]);
  if(cap!==false){ P(T, cyl(r*.32, r*.5, 14), M(cap||"#ffffff"), [0, r*1.05, L*.25]); }
  return T; }
function grip(G, c, p, h, tilt, w, d){ return P(G, box(w||.046, h||.13, d||.062, .016), M(c), p, [tilt==null?-.28:tilt,0,0]); }
function trig(G, c, p){ P(G, box(.014,.04,.022,.006), M(c), p, [.3,0,0]); P(G, tor(.026,.006,Math.PI), M("#3a3f52"), [p[0],p[1]-.006,p[2]+.004], [0,Z,0], null, 1.25); }

const B={
  bubble(){ const G=new THREE.Group(), LV="#c7a4f2", PU="#9a6ae0", DK="#5c4a86";
    P(G, cyl(.072, .2, 26), M(LV), [0,0,.07], [Z,0,0]); P(G, cyl(.075, .035, 26), M(PU), [0,0,.15], [Z,0,0]); P(G, cyl(.06, .014, 24), M(PU), [0,0,.176], [Z,0,0]);
    P(G, cyl(.064, .05, 24, .05), M(LV), [0,0,-.055], [Z,0,0]); P(G, cyl(.022, .05, 14), M(PU), [0,0,-.1], [Z,0,0]);
    P(G, tor(.072, .015), M(PU), [0,0,-.13]); P(G, tor(.056, .006), HL, [0,0,-.128]);
    tank(G, [0,.098,.07], .036, .11, "#ffffff"); P(G, cyl(.012,.03,10), M(LV), [0,.07,.04]);
    grip(G, DK, [0,-.095,.13], .12, -.32); P(G, box(.056,.024,.07,.01), M(LV), [0,-.158,.15], [-.32,0,0]); trig(G, "#ffd23f", [0,-.06,.07]);
    [[.04,.07,-.2,.02],[-.03,.1,-.24,.014],[.05,.12,-.27,.011]].forEach(b=>P(G, sph(b[3]), TK, [b[0],b[1],b[2]]));
    return G; },
  duck(){ const G=new THREE.Group(), YL="#ffd23f", YD="#f5b81f", OR="#ff8a1f";
    P(G, sph(.08), M(YL), [0,.0,.05], null, [.95,.82,1.45]); P(G, sph(.05), M(YL), [0,.055,.17], [-.75,0,0], [.75,.55,1.25]); P(G, sph(.03), M(YL), [0,.085,.205], [-.9,0,0], [.7,.6,1.1]);   /* 꼬리 = 위로 살짝 들린 둥근 꼬리 */
    [1,-1].forEach(e=>P(G, sph(.05), M(YD), [e*.066,.005,.07], null, [.35,.7,1.15]));
    P(G, sph(.058), M(YL), [0,.105,-.08]); P(G, box(.06,.022,.07,.01), M(OR), [0,.09,-.145], [.12,0,0]);   /* 머리 · 부리(= 총구) */
    [1,-1].forEach(e=>{ P(G, sph(.011), M("#14284b"), [e*.046,.122,-.106], null, null, 1.2); P(G, sph(.004), HL, [e*.05,.127,-.112]); });
    tank(G, [0,.085,.07], .033, .09, "#ffffff");
    grip(G, YL, [0,-.09,.1], .11, -.3); trig(G, OR, [0,-.05,.035]);
    return G; },
  pump(){ const G=new THREE.Group(), BL="#3d8bff", BD="#2a62c9", YL="#ffd23f", WH="#f4f8ff";
    P(G, box(.072,.075,.46,.02), M(BL), [0,0,-.06]); P(G, box(.075,.03,.14,.01), M(YL), [0,.008,.05]);
    P(G, cyl(.022,.07,16), M(WH), [0,.006,-.32], [Z,0,0]); P(G, cyl(.03,.02,18), M(YL), [0,.006,-.29], [Z,0,0]);
    P(G, cyl(.02,.3,14), M("#c9d4e3"), [0,-.055,-.14], [Z,0,0]);
    { const p=P(G, box(.064,.052,.1,.016), M(YL), [0,-.058,-.2]); [-1,0,1].forEach(i=>P(G, box(.068,.008,.012,.003), M("#e0a800"), [0,-.03,-.2+i*.028], null, null, 0)); }   /* 펌프 손잡이 */
    tank(G, [0,.1,-.04], .058, .1, YL);
    grip(G, BD, [0,-.1,.12], .12, -.3, .05, .066); P(G, box(.06,.05,.06,.015), M(BD), [0,0,.19]); trig(G, YL, [0,-.06,.05]);
    return G; },
  can(){ const G=new THREE.Group(), TE="#1fb3a4", TD="#14857a", WH="#f4f8ff";
    /* 물뿌리개 통 = 투명 물통 (세로) · 흰 뚜껑 · 청록 바닥 */
    const T=new THREE.Group(); T.position.set(0,.03,.06); G.add(T);
    P(T, cyl(.075,.13,26), TK); P(T, cyl(.064,.085,24), WT, [0,-.018,0]); P(T, new THREE.BoxGeometry(.012,.07,.012), HL, [-.05,.01,-.05]);
    P(T, cyl(.08,.022,26), M(WH), [0,.072,0]); P(T, cyl(.03,.02,18), M(TE), [0,.088,0]); P(T, cyl(.082,.022,26), M(TE), [0,-.072,0]);
    P(G, tor(.05,.014,Math.PI), M(TE), [0,.04,.155], [0,Z,0]);   /* 뒤 손잡이 고리 */
    { const a=new V3(0,-.01,-.005), b=new V3(0,.08,-.25); const d=b.clone().sub(a), L=d.length(); const m=P(G, cyl(.018,L,16,.014), M(TE), [0,0,0]); m.position.copy(a).addScaledVector(d,.5); m.quaternion.setFromUnitVectors(new V3(0,1,0), d.clone().normalize());
      const h=P(G, cyl(.042,.028,22,.03), M(TE), [0,0,0]); h.position.copy(b).addScaledVector(d.clone().normalize(),.012); h.quaternion.copy(m.quaternion);
      const f=P(G, cyl(.039,.006,22), M(WH), [0,0,0], null, null, 0); f.position.copy(b).addScaledVector(d.clone().normalize(),.027); f.quaternion.copy(m.quaternion); }   /* 주둥이 · 샤워 꼭지 */
    grip(G, TD, [0,-.1,.08], .1, -.25); trig(G, WH, [0,-.06,.03]);
    return G; },
  whale(){ const G=new THREE.Group(), BL="#3f86d8", BD="#2b5fa8", BE="#dce9ff";
    P(G, sph(.09), M(BL), [0,.0,.02], null, [1,.82,1.75]); P(G, sph(.075), M(BE), [0,-.03,-.03], null, [.92,.55,1.5], 1.03);
    P(G, sph(.05), M("#1b2f5a"), [0,-.012,-.135], null, [1,.58,.5], 1.04);   /* 벌린 입 = 넓은 총구 */
    P(G, cone(.05,.12), M(BL), [0,.01,.2], [-Z,0,0]); [1,-1].forEach(e=>P(G, box(.08,.016,.05,.008), M(BL), [e*.04,.012,.27], [0,e*.5,e*.3]));   /* 꼬리 */
    [1,-1].forEach(e=>P(G, sph(.035), M(BD), [e*.08,-.03,-.01], [0,0,e*.6], [.3,1,.6]));   /* 지느러미 */
    [1,-1].forEach(e=>P(G, tor(.011,.0035,Math.PI), M("#14284b"), [e*.072,.045,-.08], [0,e*Z,0], null, 0));   /* 웃는 눈 */
    tank(G, [0,.1,.0], .036, .1, "#ffffff");
    grip(G, BD, [0,-.1,.1], .11, -.28); trig(G, "#ffd23f", [0,-.065,.04]);
    return G; },
  snow(){ const G=new THREE.Group(), WH="#f4f8ff", OR="#ff8a1f", RD="#e8403e", HK="#2a2e3a";
    P(G, sph(.075), M(WH), [0,-.012,.08]); P(G, sph(.058), M(WH), [0,.07,-.02]);   /* 몸 · 머리 */
    P(G, cone(.02,.1), M(OR), [0,.068,-.11], [-Z,0,0]);   /* 당근 코 = 총구 */
    [1,-1].forEach(e=>P(G, sph(.009), M(HK), [e*.024,.092,-.065], null, null, 1.2));
    [0,1].forEach(i=>P(G, sph(.008), M(HK), [-.075,-.005-i*.03,.07+i*.01], null, null, 1.2));
    P(G, tor(.05,.017), M(RD), [0,.025,.03], [Z*.8,0,0]); P(G, box(.03,.07,.016,.006), M(RD), [-.04,-.03,.0], [.3,0,.2]);   /* 목도리 */
    P(G, cyl(.064,.01,24), M(HK), [0,.122,-.02]); P(G, cyl(.044,.055,22), M(HK), [0,.155,-.02]); P(G, cyl(.045,.012,22), M(RD), [0,.135,-.02]);   /* 모자 */
    tank(G, [0,.205,-.02], .03, .06, "#ffffff");   /* 모자 위 투명 물통 */
    grip(G, WH, [0,-.105,.12], .1, -.3); trig(G, OR, [0,-.065,.07]);
    return G; }
};
const LIST=[["bubble","버블건","#c7a4f2"],["duck","오리 물총","#ffd23f"],["pump","펌프 물총","#3d8bff"],["can","물뿌리개 대포","#1fb3a4"],["whale","고래 물대포","#3f86d8"],["snow","눈사람 물총","#f4f8ff"]];
/* 내 화면 총(VMG)에 끼우기 — Kenney 모양과 같은 자리·크기 (뒤 끝 z=.1 · 아래 끝 y=-.2 · 길이 L) */
function fit(G, L){ G.updateMatrixWorld(true); const bb=new THREE.Box3(); G.traverse(o=>{ if(o.isMesh && o.material!==OL && o.material!==HL) bb.union(new THREE.Box3().setFromObject(o)); });
  const s=L/(bb.max.z-bb.min.z); G.scale.setScalar(s); G.position.set(-(bb.min.x+bb.max.x)/2*s, -.2-bb.min.y*s, .1-bb.max.z*s); return G; }
window.NEWGUN={B, LIST, fit, OL, TK};
})();
