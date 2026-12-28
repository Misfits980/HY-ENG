"use strict";
/* (v753) 📦 paper — tools/split753.py 가 index.html 에서 옮김 (필요할 때 HYMOD.need('paper') 로 받음) · 이제부터는 이 파일을 고침 */
/* ══ (v541) 🖨 시험지 (종이) — 사용자: "시험지 PDF 로 만드는 것" → 관리 📝 시험·숙제 탭에서 책·Stage·문제 수·형식을 골라 A4 미리보기 → 인쇄 / PDF 저장
   A형·B형(같은 문제 · 문제 순서·보기 순서만 다름) · 이름·반·점수 칸 · 답안지 따로 · 단어 그림은 게임 그림(이모지 svg · 단어 그림) 그대로 */
var Paper = {
  T:{ mean:["영어 단어의 뜻으로 알맞은 것을 고르세요.", "뜻 고르기", 1], k2e:["우리말 뜻에 알맞은 영어 단어를 고르세요.", "영어 고르기", 1], pic:["그림에 알맞은 영어 단어를 고르세요.", "그림 보고 고르기", 0, "k g12"],   /* (v679) 점검: G3-4 부터는 단어 그림이 없어 이것만 고르면 0문제 빈 시험지 → 그림 있는 책에서만 */
      sent:["빈칸에 들어갈 알맞은 단어를 고르세요.", "문장 빈칸", 1], talk:["대화의 빈칸에 들어갈 알맞은 단어를 고르세요.", "대화 빈칸", 1],
      match:["알맞은 것끼리 선으로 이으세요.", "선 잇기", 0], gap:["빈칸에 빠진 글자를 써서 단어를 완성하세요.", "빠진 글자", 0], scr:["글자의 순서를 바르게 고쳐 단어를 쓰세요.", "글자 순서", 0],
      wen:["우리말 뜻을 보고 영어 단어를 쓰세요.", "영어로 쓰기", 1], wko:["영어 단어의 뜻을 우리말로 쓰세요.", "뜻 쓰기", 0],
      /* (v542) 학년 문장형 — Daily 30 과 같은 만들기 (Study.paperQ) · [제목, 이름, -, 학년들, 만들 종류(앞에서부터 되는 것)] */
      def:["영어 뜻풀이에 알맞은 단어를 고르세요.", "영영풀이", 2, "mid", ["def"]], syn:["뜻이 비슷한 말을 고르세요.", "비슷한 말", 2, "g56 mid", ["syn"]], opp:["뜻이 반대인 말을 고르세요.", "반대말", 2, "g34 g56", ["opp"]],
      fam:["같은 가족 단어(모양이 바뀐 말)를 고르세요.", "가족 단어", 2, "mid", ["xfam"]], sent2:["두 문장의 빈칸에 공통으로 들어갈 단어를 고르세요.", "두 문장 빈칸", 2, "g56 mid", ["sent2"]],
      idm:["빈칸에 알맞은 말을 넣어 표현을 완성하세요.", "숙어·짝 표현", 2, "mid", ["xidm"]], ctx:["문맥상 쓰임이 어색한 낱말을 고르세요.", "어색한 낱말", 2, "mid", ["ctx"]],
      be:["빈칸에 알맞은 be동사를 고르세요.", "be동사", 2, "g34", ["be"]], pl:["여러 개일 때 알맞은 모양을 고르세요.", "여러 개 모양", 2, "g34", ["pl"]],
      prep:["빈칸에 알맞은 전치사를 고르세요.", "전치사", 2, "g34 g56", ["prep"]], verb:["해석을 보고 빈칸에 알맞은 동사 모양을 고르세요.", "동사 모양(시제)", 2, "g56 mid", ["pastc","tense"]],
      gram:["어법상 알맞은 것을 고르세요.", "어법", 2, "mid", ["xfrm","eob"]], conf:["빈칸에 알맞은 단어를 고르세요. (헷갈리는 짝)", "헷갈리는 짝", 2, "mid", ["conf2"]],
      frm:["밑줄 친 문장의 형식을 고르세요.", "문장 형식", 2, "mid", ["frm"]],
      /* (v543) 사용자: "과거형 과거분사 문제도" — 동사 변화(사전 데이터의 「변하는 모양」) · 불규칙 동사 먼저 */
      vtab:["동사의 변화형을 쓰세요.", "동사 변화 쓰기", 2, "g56 mid", null],
      adjc:["알맞은 비교급·최상급을 고르세요.", "비교급·최상급 고르기", 2, "g56 mid", null], adjt:["형용사의 비교급과 최상급을 쓰세요.", "비교급·최상급 쓰기", 2, "g56 mid", null], vform:["알맞은 동사 변화형을 고르세요.", "과거형·과거분사 고르기", 2, "g56 mid", null], gx:["해석을 보고 빈칸에 알맞은 말을 고르세요.", "문법 섞어서", 2, "g34 g56 mid", ["gx"]], err:["틀린 곳 하나에 밑줄을 긋고 바르게 고쳐 쓰세요.", "틀린 곳 고치기", 2, "g34 g56 mid", ["err"]] },
  ORD:["mean","k2e","pic","def","syn","opp","fam","match","gap","scr","sent","talk","sent2","idm","ctx","be","pl","prep","verb","gx","vform","vtab","adjc","adjt","gram","conf","frm","err","wen","wko"],
  DEF:{ k:["pic","match","gap"], g12:["mean","k2e","pic","sent","wen"], g34:["mean","k2e","sent","talk","be","pl","gx","wen"], g56:["mean","k2e","sent2","verb","gx","vform","adjc","syn","err","wen"], mid:["mean","def","sent2","ctx","gram","gx","vform","vtab","err","wen"] },
  /* 동사 변화 [원형, s, 과거, 과거분사, ing] — 도감 데이터(D[2]) 또는 교재 예문 데이터(BEX.f) · 「동사 …s · …ed · …ed · …ing / 명사 …」 */
  vf(w){ if(!/다(\s*\(.*\))?\s*$|다,|다\s/.test(String(w.ko||""))) return null;   /* Stage 뜻이 동사(…다)일 때만 — wind(바람)·coil(코일)처럼 명사 뜻인데 동사 변화가 나오던 것 */
    let f=""; try{ const D=DexData.of(w.en); if(D && /동사/.test(D[1]||"")) f=D[2]||""; }catch(e){} if(!f){ const b=BEX[w.en]; if(b && /동사/.test(b.p||"")) f=b.f||""; } if(!f) return null;
    const seg=String(f).split("/").find(x=>(x.match(/·/g)||[]).length===3); if(!seg) return null; const P=seg.replace(/^[^a-z]*/i,"").split("·").map(x=>x.trim());
    if(P.length!==4 || P.some(x=>!/^[a-z' -]+$/i.test(x))) return null; return [w.en, P[0], P[1], P[2], P[3]]; },
  /* (v545) 형용사 [원형, 비교급, 최상급] — 사전 「변하는 모양」 (bigger · biggest / more careful · most careful) · Stage 뜻이 꾸미는 말(…ㄴ/운/한/은)일 때만 */
  af(w){ let f="", D=null; try{ D=DexData.of(w.en); }catch(e){} if(D && /형용사/.test(D[1]||"")) f=D[2]||""; if(!f){ const b=BEX[w.en]; if(b && /형용사/.test(b.p||"")) f=b.f||""; } if(!f) return null;
    const k0=String(w.ko||"").split(/[,(]/)[0].trim(), ch=k0.charCodeAt(k0.length-1); if(!(ch>=0xAC00 && ch<=0xD7A3 && ((ch-0xAC00)%28===4 || k0.slice(-1)==="의"))) return null;   /* 첫 뜻 끝 글자 받침이 ㄴ (슬픈·행복한·큰) */
    const seg=String(f).split("/").map(x=>x.replace(/^[^a-z]*/i,"").trim()).find(x=>(x.match(/·/g)||[]).length===1); if(!seg) return null; const P=seg.split("·").map(x=>x.trim());
    if(P.length!==2 || P.some(x=>!/^[a-z ]+$/i.test(x)) || P[0]===w.en) return null; return [w.en, P[0], P[1]]; },
  irr(F){ if(!F) return false; const h=x=>String(x).split(" ")[0]; return !/ed$/.test(h(F[2])) || h(F[2])!==h(F[3]); },   /* look for → looked for 는 규칙 (첫 낱말만 봄) */
  /* 문장 속 과거분사 — 예문에 have/has/had · be 동사 뒤 과거분사가 있으면 그 자리를 빈칸으로 (없으면 null) */
  ppSent(w, F){ const L=((this.PPX||{})[w.en]||[]).slice(); try{ const D=DexData.of(w.en); if(D && D[3]) D[3].forEach(x=>L.push(x)); }catch(e){} ((BEX[w.en]||{}).x||[]).forEach(x=>L.push(x)); ((MIDX[w.en]||{}).x||[]).forEach(x=>L.push(x));
    const pp=F[3], re=new RegExp("\\b(have|has|had|haven't|hasn't|been|was|were|is|are|am|be|being)\\s+((?:not|never|already|just|ever|\\w+ly)\\s+)?("+pp.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")\\b");
    for(const x of L){ const m=re.exec(x[0]||""); if(!m) continue; const at=m.index+m[0].length-pp.length; return {pre:x[0].slice(0,at), post:x[0].slice(at+pp.length), ko:x[1]||"", aux:m[1]}; } return null; },
  LOC:{
    adjc(w, c, R){ const A=this.af(w); if(!A) return null; const E=x=>this.E(x), sup=R()<0.5, ans=sup ? A[2] : A[1], mo=/^more /.test(A[1]), b=A[0];
      let L=[ans, sup ? A[1] : A[2], mo ? b+"er" : "more "+b, mo ? b+"est" : "most "+b, b].filter((x,i,a)=>x && a.indexOf(x)===i); L=[ans].concat(this.sh(L.slice(1).filter(x=>x!==ans), R).slice(0,3));
      return {w, k:"adjc", lab:L, ans, html:'<span class="ppW">'+E(b)+'</span><small class="ppKo in">('+E(w.ko)+')</small><span class="ppAsk">→ <b>'+(sup?'최상급은':'비교급은')+'</b>?</span>', why:b+" – "+A[1]+" – "+A[2]}; },
    adjt(w, c){ const A=this.af(w); if(!A) return null; return {w, k:"adjt", at:1, A, key:A[1]+" – "+A[2], why:""}; },
    vtab(w, c){ const F=this.vf(w); if(!F) return null; const two=this.gr(c.set)==="mid";
      return {w, k:"vtab", vt:1, two, F, key: two ? F[2]+" – "+F[3] : F[2], why: this.irr(F) ? "불규칙" : ""}; },
    vform(w, c, R, md){ const F=this.vf(w); if(!F) return null; const mid=this.gr(c.set)==="mid", E=x=>this.E(x);
      const st = mid && md!=="w" && F[3]!==F[0] ? this.ppSent(w, F) : null, wantPP = mid && (st || R()<0.5), ans = wantPP ? F[3] : F[2];
      let L=[ans, F[1], F[4], F[0], wantPP ? F[2] : F[3], this.irr(F) ? F[0].replace(/e$/,"")+"ed" : ""].filter((x,i,a)=>x && a.indexOf(x)===i);   /* 틀린 보기: 다른 변화형 · 불규칙이면 -ed 를 붙인 잘못된 모양 (produceded 같은 말은 안 만듦) */ L=[ans].concat(this.sh(L.slice(1).filter(x=>x!==ans), R).slice(0,3)); if(L.length<3) return null;
      const why = wantPP ? (st ? (/^ha/.test(st.aux) ? st.aux+" + 과거분사 (완료: ~해 왔다·~한 적 있다)" : st.aux+" + 과거분사 (수동태: ~되다·~당하다)") : F[0]+" – "+F[2]+" – "+F[3]) : F[0]+" – "+F[2]+(mid?" – "+F[3]:"");
      const html = st ? '<span class="ppS">'+E(st.pre)+'<u>　　　　</u>'+E(st.post)+'</span>'+(st.ko?'<small class="ppKo">'+E(st.ko)+'</small>':'')+'<small class="ppKo">('+E(F[0])+')</small>'
        : '<span class="ppW">'+E(F[0])+'</span><small class="ppKo in">('+E(w.ko)+')</small><span class="ppAsk">→ <b>'+(wantPP?'과거분사는':'과거형은')+'</b>?</span>';
      return {w, k:"vform", lab:L, ans, html, why, sn:!!st}; } },
  gr(set){ try{ if((Study.BOOKS.k.sets||[]).indexOf(set)>=0) return "k"; }catch(e){} let b=""; try{ b=Study.gradeOf(set); }catch(e){} return /^(g12|g34|g56|mid)$/.test(b) ? b : "g34"; },
  vis(k, set){ const T=this.T[k]; return !T[3] || T[3].split(" ").indexOf(this.gr(set))>=0; },
  NUM:["①","②","③","④"], LET:["ⓐ","ⓑ","ⓒ","ⓓ","ⓔ"],
  E(x){ return Raid.esc(x); },
  rnd(seed){ let r=(seed|0)||7; return ()=>{ r=(r*1103515245+12345)&0x7fffffff; return r/0x7fffffff; }; },
  sh(a, R){ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(R()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; },
  pref(){ try{ return JSON.parse(localStorage.getItem("hyeng_paper"))||{}; }catch(e){ return {}; } },
  /* ── 창 ── */
  /* (v629) 기존 시험지 고치기 — 유치원 책(그림 단어 · 파닉스)도 시험지·따라쓰기에 (그림 보고 고르기 · 그림 선 잇기 · 빠진 글자) */
  psets(){ let K=[]; try{ K=(Study.BOOKS.k.sets||[]).filter(st=>Study.lessons(st).length>0); }catch(e){} return HyExam.sets().concat(K); },
  open(o){ this.close(); this._wasBk=false; o=o||{}; const P=this.pref(), E=x=>this.E(x), sets=this.psets(), set=o.set && sets.indexOf(o.set)>=0 ? o.set : (P.set && sets.indexOf(P.set)>=0 ? P.set : sets[0]);
    const d=document.createElement("div"); d.id="paper";
    d.innerHTML='<div class="ppBar"><button class="ppX" data-pp="x" aria-label="닫기">✕</button><b>🖨 시험지 · 따라쓰기</b>'
      +'<div class="ppMd" id="ppMd">'+[["test","📝 시험지"],["bk","📕 책 시험"],["kw","✏️ 단어 따라쓰기"],["ks","✏️ 문장 따라쓰기"],["lf","💬 생활영어"],["gm","📒 문법"]].map(m=>'<button data-pp="md" data-v="'+m[0]+'"'+(m[0]===(this.mode=o.mode||P.mode||"test")?' class="on"':'')+'>'+m[1]+'</button>').join('')+'</div>'
      +'<label class="ppWdO">책<select id="ppSet">'+sets.map(s=>'<option value="'+s+'"'+(s===set?' selected':'')+'>'+E(Study.label(s))+'</option>').join('')+'</select></label>'
      +'<label class="ppWdO ppRgO">Stage<select id="ppFrom"></select>~<select id="ppTo"></select></label>'
      +'<span class="ppPlan ppBkO" role="group" aria-label="책 시험 문제 수"><button class="ppNew'+(P.bkPlan!=="b"?' on':'')+'" data-pp="bkp" data-v="a">A안 · 50문제</button><button class="ppNew'+(P.bkPlan==="b"?' on':'')+'" data-pp="bkp" data-v="b">B안 · 100문제</button></span>'
      +'<label class="ppBkO" title="학원 프린터가 한 번에 많이 못 받으면 나눠서 — 시험지는 아이 수만큼 · 답안지는 한 장">인쇄<select id="ppOut"><option value="all">시험지 + 답안지</option><option value="test">시험지만</option><option value="key">답안지만</option></select></label>'
      +'<label class="ppBkO" title="반 오답 = 관리 → 👥 아이들 → 이번 주의 「📕 반이 많이 틀린 단어」 중 이 책 단어 (아이마다 달라서 모두에게 같은 시험지로 낼 때만)">단어<select id="ppBkW"><option value="even">책 전체 고르게</option><option value="miss"'+(P.bkW==="miss"?' selected':'')+'>반이 자주 틀린 단어 더</option></select></label>'
      +'<label class="ppChk ppBkO" title="시험지 끝에 번호표 한 쪽 — 선생님은 이 한 장으로 채점"><input type="checkbox" id="ppGrid"'+(P.bkGrid!==false?' checked':'')+'>✍️ 답 적는 칸</label>'
      +'<label class="ppLfO">수준<select id="ppLv">'+Object.keys(this.LV_NM).map(k=>'<option value="'+k+'"'+(k===(P.lfLv||"g12")?' selected':'')+'>'+this.LV_NM[k]+'</option>').join('')+'</select></label><label class="ppLfO">상황<select id="ppLF"></select>~<select id="ppLT"></select></label>'
      +'<label class="ppGmO">책<select id="ppGb">'+Object.keys(this.GB_NM).map(k=>'<option value="'+k+'"'+(k===(P.gmBk||"g34")?' selected':'')+'>'+this.GB_NM[k]+' 문법</option>').join('')+'</select></label><label class="ppGmO">문법<select id="ppGF"></select>~<select id="ppGT"></select></label>'
      +'<label class="ppNO"><span id="ppNL">문제</span><select id="ppN">'+Paper.NS.map(n=>'<option value="'+n+'"'+(n===(P.n||30)?' selected':'')+'>'+(n===Paper.ALL?'범위 전체':n)+'</option>').join('')+'</select></label>'
      +'<label class="ppKjO">번씩<select id="ppRep"></select></label><label class="ppChk ppKjO"><input type="checkbox" id="ppTr">첫 칸에 흐린 글씨</label>'
      +'<label class="ppKsO">📐 문법<select id="ppGm"><option value="off">끄기</option><option value="show">표시해서 보여 주기</option><option value="quiz">문제로 내기 (+답안지)</option></select></label>'
      +'<label>제목<input id="ppTitle" maxlength="30" placeholder="(비우면 자동)" value="'+E(o.title||"")+'"></label>'
      +'<div class="ppTy" id="ppTy"></div>'
      +'<div class="ppOpt"><label class="ppChk"><input type="checkbox" id="ppAB"'+(P.ab!==false?' checked':'')+'>A형·B형</label><label class="ppChk"><input type="checkbox" id="ppKey"'+(P.key!==false?' checked':'')+'>답안지</label><label class="ppChk" title="마지막 쪽 빈자리에 틀린 문제 다시 쓰기 칸"><input type="checkbox" id="ppNote"'+(P.note!==false?' checked':'')+'>오답 노트</label>'
      +'<button class="ppNew" data-pp="new">🔀 새로 뽑기</button>'+this.roomBtn()+this.lightBtn()+'<button class="ppGo" data-pp="print">'+this.printLabel()+'</button></div><small id="ppInfo"></small></div>'
      +'<div class="ppView"><div class="ppWrap" id="ppWrap"></div></div>';
    document.body.appendChild(d); document.body.classList.add("ppOn");
    const fill=keep=>{ const s=$("ppSet").value, L=Study.lessons(s), opt=L.map((x,i)=>'<option value="'+i+'">'+Study.stageNo(s,x.n)+(x.fin?' 🚩':'')+'</option>').join('');
      $("ppFrom").innerHTML=opt; $("ppTo").innerHTML=opt; const f=keep && o.from!=null ? o.from : 0, t=keep && o.to!=null ? o.to : Math.min(L.length-1, f+2); $("ppFrom").value=f; $("ppTo").value=t; };
    const tys=()=>{ const s=$("ppSet").value, g=this.gr(s), P0=this.pref(), on=(P0.tyG||{})[g] || this.DEF[g] || this.DEF.g34;   /* 학년마다 고른 형식 기억 */
      $("ppTy").innerHTML=this.ORD.filter(k=>this.vis(k, s)).map(k=>'<label class="ppChk'+(this.T[k][2]===2?' gr':'')+'"><input type="checkbox" value="'+k+'"'+(on.indexOf(k)>=0?' checked':'')+'>'+this.T[k][1]+'</label>').join(''); };
    this._tys=tys; fill(!!o.set); tys(); this.kjUi(true); this.lfFill(false); this.gmFill(false); this.modeUi();   /* (v629) 생활영어·문법 */
    this.seed=(Date.now()%100000)|0;
    d.addEventListener("change", e=>{ if(e.target.id==="ppSet"){ fill(false); tys(); this.kjUi(true); } if(e.target.id==="ppLv"){ this.lfFill(false); this.modeUi(); } if(e.target.id==="ppGb"){ this.gmFill(false); this.modeUi(); } if((e.target.id==="ppLF" && +$("ppLT").value < +$("ppLF").value) || (e.target.id==="ppGF" && +$("ppGT").value < +$("ppGF").value)) $(e.target.id==="ppLF" ? "ppLT" : "ppGT").value=e.target.value; if(e.target.id==="ppFrom" && +$("ppTo").value < +$("ppFrom").value) $("ppTo").value=$("ppFrom").value; this.make(); });
    d.addEventListener("input", e=>{ if(e.target.id==="ppTitle"){ clearTimeout(this._ti); this._ti=setTimeout(()=>this.make(), 400); } });
    d.addEventListener("click", e=>{ const q=e.target.closest && e.target.closest(".ppQ[data-src]");
      if(q && !(e.target.closest("[data-pp]"))){ d.querySelectorAll(".ppQ.sel").forEach(x=>x.classList.remove("sel")); const old=d.querySelector(".ppSwap"); if(old) old.remove();
        q.classList.add("sel"); q.insertAdjacentHTML("beforeend", '<button class="ppSwap" data-pp="swap" data-src="'+q.dataset.src+'">🔄 이 문제 바꾸기</button>'); return; }
      const b=e.target.closest && e.target.closest("[data-pp]"); if(!b) return; const a=b.dataset.pp;
      if(a==="bkp"){ try{ localStorage.setItem("hyeng_paper", JSON.stringify(Object.assign({}, this.pref(), {bkPlan:b.dataset.v}))); }catch(e){} d.querySelectorAll('[data-pp=bkp]').forEach(x=>x.classList.toggle("on", x===b)); try{ SFX.click(); }catch(e){} this.make(); return; }
      if(a==="swap"){ const [si,qi]=String(b.dataset.src).split(":").map(Number); if(this.B && this.B.swap(si, qi)) this.render(); else hyToast("바꿀 단어가 더 없어요 (범위를 넓혀 보세요)", 1800); return; }
      if(a==="md"){ this.mode=b.dataset.v; d.querySelectorAll("#ppMd button").forEach(x=>x.classList.toggle("on", x===b)); this.kjUi(true); this._kjMix=false; this.modeUi(); if(this.isX()) this.xLoad().then(()=>{ if(!$("paper")) return; this.lfFill(true); this.gmFill(true); this.modeUi(); this.make(); }); this.make(); return; }
      if(a==="x") this.close(); else if(a==="new"){ this._kjMix=true; this.seed=(this.seed*7+13)%100000; this.make(); } else if(a==="print"){ if(this.pdfMode()) this.pdf(); else this.print(); } else if(a==="pdfShare") this.pdfShare(); else if(a==="pdfOpen") this.pdfOpen(); else if(a==="pdfDl") this.pdfDl(); else if(a==="light") this.toggleLight(); else if(a==="ver") this.setVer(b.dataset.v); else if(a==="room") this.toggleRoom(); else if(a==="pdfX"){ const o=$("ppPdf"); if(o) o.remove(); } else if(a==="pdfStop") this.pdfStop(); else if(a==="pdfPlain") this.pdfPlain(); });
    this._rs=()=>this.fit(); addEventListener("resize", this._rs);
    try{ DexData.load(1); DexData.load(2); DexData.load(3); loadEasy(); }catch(e){}   /* 예문·대화 데이터 (처음이면 받는 동안 기다렸다가 다시) */
    if(!this.PPX) fetch("data/ppx.json").then(r=>r.json()).then(j=>{ this.PPX=j; if($("paper")) this.make(); }).catch(()=>{});   /* (v545) 과거분사 예문 (Claude 작성) */
    try{ if(document.fonts && document.fonts.ready) document.fonts.ready.then(()=>{ if(!$("paper")) return; if(this.mode==="kw" || this.mode==="ks"){ if(this.c) this.kjRender(); } else if(this.B) this.render(); }); }catch(e){}   /* (v577) 글꼴을 늦게 받으면 쪽 나누기를 다시 */
    this.make(); clearTimeout(this._lt); let tries=0; const again=()=>{ if(!$("paper")) return; const ok=Object.keys(TALK).length && Object.keys(BEX).length; this.make(); if(!ok && ++tries<6) this._lt=setTimeout(again, 800); }; this._lt=setTimeout(again, 700); },
  close(){ const d=$("paper"); if(d) d.remove(); document.body.classList.remove("ppOn"); if(this._rs) removeEventListener("resize", this._rs); this._rs=null; },
  cfg(){ const set=$("ppSet").value, f=+$("ppFrom").value||0, t=Math.max(f, +$("ppTo").value||0), ty=[...document.querySelectorAll("#paper .ppTy input:checked")].map(x=>x.value);
    const c={set, from:f, to:t, n:this.nSel(), all:this.nAll(), ty: ty.length ? ty : ["mean"], ab:$("ppAB").checked, key:$("ppKey").checked, note:!!(($("ppNote")||{}).checked), title:$("ppTitle").value.trim(), rep:+(($("ppRep")||{}).value)||5, tr:!!(($("ppTr")||{}).checked), gm:(/^(g12|k)$/.test(this.gr(set)) ? "off" : (($("ppGm")||{}).value || "off"))};
    try{ const P0=this.pref(), tyG=P0.tyG||{}; tyG[this.gr(set)]=c.ty; localStorage.setItem("hyeng_paper", JSON.stringify(Object.assign({}, P0, {set, n:c.all?this.ALL:c.n, tyG, ab:c.ab, key:c.key, note:c.note, mode:this.mode||"test", rep:Object.assign({}, P0.rep||{}, this.mode && this.mode!=="test" ? {[this.mode]:c.rep} : {}), tr:Object.assign({}, P0.tr||{}, this.mode && this.mode!=="test" ? {[this.gr(set)]:c.tr} : {}), gm:Object.assign({}, P0.gm||{}, (this.mode==="ks" || this.mode==="kw") && this.gr(set)!=="g12" ? {[this.mode+":"+this.gr(set)]:c.gm} : {})}))); }catch(e){} return c; },
  /* ── 문제 만들기 (단어 하나 = 문제 하나 · 같은 단어가 두 번 안 나옴) ── */
  build(c){ Study.ctx(c.set); const L=Study.lessons(c.set).slice(c.from, c.to+1), seen={}, ws=[];
    L.forEach(x=>(x.ws||[]).forEach(w=>{ if(w && w.en && w.ko && !seen[w.en]){ seen[w.en]=1; ws.push(w); } }));
    const R=this.rnd(this.seed), used=c.used||{}, out=[], warn=[]; let pool=this.sh(ws, R);
    /* (v710) 📕 책 전체 시험 — Stage 묶음마다 돌아가며 뽑음 (책 앞쪽 단어만 나오지 않게) · 여러 번 불러도 같은 단어가 두 번 안 나옴(used 를 같이 씀) */
    if(c.rr){ const G=[], ez=c.rr.ez; pool.forEach(w=>{ const b=c.rr.of[w.en]|0; (G[b]=G[b]||[]).push(w); }); const K=G.map((g,i)=>g ? i : -1).filter(i=>i>=0), o=(c.rr.off|0)%Math.max(1, K.length), P2=[];
      if(ez) G.forEach(g=>g && g.sort((x,y)=>(ez[x.en.toLowerCase()]?1:0)-(ez[y.en.toLowerCase()]?1:0)));   /* (v711) 아래 학년 책에도 있는 단어는 Stage 안에서 뒤로 */
      for(let r=0, more=true; more; r++){ more=false; for(let j=0;j<K.length;j++){ const g=G[K[(o+j)%K.length]]; if(r<g.length){ P2.push(g[r]); more=true; } } } pool=P2;
      if(c.rr.pri && c.rr.pri.length){ const pw=c.rr.pri.map(e=>pool.find(w=>w.en===e)).filter(Boolean); pool=pw.concat(pool.filter(w=>pw.indexOf(w)<0)); } }   /* (v711) 반이 자주 틀린 단어 먼저 */
    const ok={ mean:()=>true, k2e:()=>true, wen:w=>/^[a-z][a-z' -]{1,14}$/i.test(w.en), wko:()=>true, match:()=>true,
      pic:w=>!!w.emoji, sent:w=>{ try{ return !!Study.sentOf(w); }catch(e){ return false; } }, talk:w=>{ try{ return !!Study.talkOf(w); }catch(e){ return false; } },
      gap:w=>/^[a-z]{4,12}$/.test(w.en), scr:w=>/^[a-z]{3,9}$/.test(w.en) };
    const own=ws.map(w=>w.en), GQ={};   /* 학년 문장형 — 단어마다 만들어 보고 되는 것만 */
    c.ty.filter(k=>this.T[k][2]===2).forEach(k=>{ ok[k]=w=>{ const key=k+"|"+w.en; if(!(key in GQ)){ if(this.LOC[k]){ GQ[key]=this.LOC[k].call(this, w, c, R); return !!GQ[key]; }
      let q=null; const o2=this.sh(own, R).slice(0, 18); for(const t of this.T[k][4]){ q=Study.paperQ(t, w.en, c.set, o2); if(q) break; } GQ[key]=q ? this.norm(k, q, c) : null; } return !!GQ[key]; }; });
    /* (v547) 동사 변화 — 불규칙·규칙 반반. 범위에 불규칙이 모자라면 앞 단계 → 아래 학년(중등은 초등 5-6) → 뒤 단계에서 복습으로 가져옴 */
    const isV=k=>k==="vform" || k==="vtab", irrW=w=>this.irr(this.vf(w)), irrIn=pool.filter(irrW), regIn=pool.filter(w=>this.vf(w) && !irrW(w)), xIrr=[];
    if(c.ty.some(isV) && !c.bk){ const sx=Object.assign({}, seen), all=Study.lessons(c.set), flat=a=>[].concat(...a.map(x=>x.ws||[])), add=a=>this.sh(a, R).forEach(w=>{ if(w && w.en && w.ko && !sx[w.en] && irrW(w)){ sx[w.en]=1; xIrr.push(w); } });
      add(flat(all.slice(0, c.from))); ({mid:["g56"], g56:["g34"]}[this.gr(c.set)]||[]).forEach(s0=>{ try{ if(WORD_SETS[s0]){ Study.ctx(s0); add(flat(Study.lessons(s0))); } }catch(e){} }); Study.ctx(c.set); add(flat(all.slice(c.to+1))); }
    const vc={x:0}, pickV=k=>{ const v=vc[k]=vc[k]||{i:0, r:0}, f=x=>!used[x.en] && ok[k](x), I=()=>irrIn.find(f) || xIrr.find(f), G0=()=>regIn.find(f), w=(c.bk || v.i<=v.r) ? (I() || G0()) : (G0() || irrIn.find(f));   /* (v711) 책 시험 = 불규칙 먼저 (「end → ended」 같은 쉬운 것 덜) */   /* 복습 불규칙은 반까지만 */ if(w){ if(irrW(w)) v.i++; else v.r++; if(xIrr.indexOf(w)>=0) vc.x++; } return w; };   /* 형식마다 따로 반반 */
    const plIrr=w=>{ let f=""; try{ const D=DexData.of(w.en); f=(D && D[2])||""; }catch(e){} f=f || (BEX[w.en]||{}).f || ""; const m=String(f).split("/").map(x=>x.replace(/^[^a-z]*/i,"").trim()).find(x=>x && x.indexOf("·")<0); return !!m && !/(s|es)$/.test(m) && m!==w.en; };
    const poolP=pool.slice().sort((a,b)=>(plIrr(b)?1:0)-(plIrr(a)?1:0));   /* (v545) 여러 개 모양은 child → children 같은 불규칙 먼저 */
    /* 형식마다 고르게 — 선 잇기는 5개 한 묶음(30문제 넘으면 두 묶음) 먼저 · 나머지는 돌아가며 한 단어씩 (그 형식에 맞는 단어가 없으면 다른 형식이 채움) */
    const ty=c.ty.slice(), G={}; ty.forEach(k=>G[k]=[]); let left=Math.min(c.n, ws.length);
    if(G.match){ const m=ty.length===1 ? Math.max(5, Math.floor(Math.min(c.n, 40)/5)*5) : c.n>30 && ty.length<=3 ? 10 : 5, kp=this.gr(c.set)==="k";   /* (v679) 점검: 선 잇기만 20문제로 골라도 5문제 → 선 잇기만이면 문제 수만큼 (5개 묶음 · 40까지) */ pool.forEach(w=>{ if(G.match.length<m && left>0 && (!kp || w.emoji)){   /* (v629) 유치원 = 그림과 잇기 */ used[w.en]=1; G.match.push(w); left--; } }); if(G.match.length<3){ G.match.forEach(w=>delete used[w.en]); left+=G.match.length; G.match=[]; } }
    const rr=ty.filter(k=>k!=="match"); let guard=0;
    while(left>0 && rr.length && guard++<500){ let moved=false;
      rr.slice().sort((a,b)=>G[a].length-G[b].length).forEach(k=>{ if(left<=0) return; const w=isV(k) ? pickV(k) : (k==="pl" ? poolP : pool).find(x=>!used[x.en] && ok[k](x)); if(w){ used[w.en]=1; G[k].push(w); left--; moved=true; } });
      if(!moved) break; }
    ty.forEach(k=>{ if(G[k].length) out.push({k, ws:G[k]}); else warn.push(this.T[k][1]); });
    /* 보기 — 범위 안 비슷한 단어 (게임의 strictOpts) · 모자라면 범위의 다른 단어 */
    /* (v679) 점검: 보기 뜻이 겹쳐 답이 둘 (problem 「문제」 ~ trouble 「곤란, 문제」 · 유치원 사이트 워드 보기 「보다」「보다」) → 뜻 조각이 하나라도 같으면 보기로 안 씀 (답과도 · 보기끼리도) */
    const sns=x=>String(x.ko||"").split(/[,·/;]/).map(t=>t.replace(/\(.*?\)|\[.*?\]/g,"").replace(/^~/,"").trim()).filter(Boolean), clash=(a,b)=>{ const A=sns(a); return a.ko===b.ko || sns(b).some(t=>A.indexOf(t)>=0); };
    /* (v762) 글자만 넘겨서 늘 오류 → 비슷한 단어 보기가 한 번도 안 나오고 아무 단어나 섞이던 것 · 비슷한 단어는 시험 범위까지 배운 것만 */
    const learnt={}; try{ Study.lessons(c.set).slice(0, c.to+1).forEach(x=>(x.ws||[]).forEach(v=>{ if(v && v.en) learnt[v.en]=1; })); }catch(e){}
    const others=(w, f)=>{ let L0=[]; try{ L0=Study._opts(w, c.set, ws).filter(en=>en!==w.en && learnt[en]); }catch(e){} const byEn={}; ws.forEach(x=>byEn[x.en]=x);
      let o=L0.map(en=>byEn[en] || Study.word(en)).filter(x=>x && x.en!==w.en && !clash(x, w) && f(x)); if(o.length<3) o=o.concat(this.sh(ws.filter(x=>x.en!==w.en && !clash(x, w) && f(x) && o.indexOf(x)<0), R));
      const u={}, pk=[]; o.forEach(x=>{ if(pk.length<3 && !u[x.en] && !pk.some(y=>clash(x, y))){ u[x.en]=1; pk.push(x); } }); return pk; };
    const vfc={}, mk=(k, w)=>{ if(k==="vform" && this.gr(c.set)==="mid"){ const b=vfc[irrW(w)?"i":"r"]=vfc[irrW(w)?"i":"r"]||{s:0, w:0}, q=this.LOC.vform.call(this, w, c, R, b.s<=b.w ? "s" : "w") || GQ[k+"|"+w.en]; if(q) b[q.sn ? "s" : "w"]++; return q; }   /* (v547) 중등: 예문 문제 · 단어 문제 반반 */
      if(this.T[k][2]===2) return GQ[k+"|"+w.en]; const q={w};
      if(this.T[k][2]===1 && k!=="wen"){ q.opts=[w].concat(others(w, x=> k==="pic" ? !!x.emoji : true)); }
      if(k==="pic"){ q.opts=[w].concat(others(w, x=>x.emoji!==w.emoji && !picLook(w.en, x.en))); }
      if(k==="wen"){ /* (v629) 시험지 단어 쓰기 QA — 같은 뜻 단어가 책에 또 있으면(many·much / grandfather·grandpa) 앞 글자를 더 보여 줘서 답이 하나만 되게 · 답안지에 같은 뜻 단어 */
        const ko=String(w.ko).trim(), en=w.en.toLowerCase(), sib=[]; try{ Study.lessons(c.set).forEach(x=>(x.ws||[]).forEach(v=>{ if(v && v.en && String(v.ko||"").trim()===ko && v.en.toLowerCase()!==en && sib.indexOf(v.en)<0) sib.push(v.en); })); }catch(e){}
        let n=1; sib.forEach(o=>{ const t=o.toLowerCase(); let i=0; while(i<t.length && i<en.length && t[i]===en[i]) i++; n=Math.max(n, i+1); }); q.pre=w.en.slice(0, Math.min(n, Math.max(1, w.en.length-1))); q.sib=sib; }
      if(k==="sent"){ q.st=Study.sentOf(w); if(/g56|mid/.test(this.gr(c.set))) q.noKo=1; }   /* 고학년은 해석 없이 (Daily 30 처럼 — 해석이 답을 알려 줌) */ if(k==="talk"){ q.tk=Study.talkOf(w); }
      if(k==="gap"){ const n=w.en.length, kk=Math.max(1, Math.round(n/3)), idx=this.sh([...Array(n-1).keys()].map(i=>i+1), R).slice(0,kk); q.gap=w.en.split("").map((ch,i)=>idx.indexOf(i)>=0 ? "_" : ch); }
      if(k==="scr"){ let s=w.en; for(let t=0;t<9 && s===w.en;t++) s=this.sh(w.en.split(""), R).join(""); q.scr=s.split(""); }
      return q; };
    const S=out.map(sec=>({k:sec.k, qs: sec.k==="match" ? this.chunks(sec.ws, 5).map(g=>({w:g, ans:g})) : sec.ws.map(w=>mk(sec.k, w))}));
    /* (v545) 🔄 이 문제 바꾸기 — 같은 형식에 맞는 안 쓴 단어로 */
    const swap=(si, qi)=>{ const sec=S[si]; if(!sec || sec.k==="match") return false; const old=sec.qs[qi]; const ob=old && old.w && vfc[irrW(old.w)?"i":"r"]; if(ob && sec.k==="vform" && ob[old.sn ? "s" : "w"]>0) ob[old.sn ? "s" : "w"]--; if(old && old.w && vc[sec.k]){ if(irrW(old.w)) vc[sec.k].i--; else vc[sec.k].r--; }
      const w=isV(sec.k) ? pickV(sec.k) : this.sh(pool, Math.random).find(x=>!used[x.en] && ok[sec.k](x)); if(!w) return false;
      used[w.en]=1; sec.qs[qi]=mk(sec.k, w); return !!sec.qs[qi]; };
    return {S, warn, swap, total:S.reduce((a,x)=>a+(x.k==="match" ? x.qs.reduce((b,g)=>b+g.w.length,0) : x.qs.length),0), nw:ws.length, xv:vc.x||0}; },
  chunks(a, n){ const o=[]; for(let i=0;i<a.length;i+=n) o.push(a.slice(i,i+n)); return o.filter(g=>g.length>=3); },
  /* A형·B형 — 문제 순서 · 보기 순서만 다르게 */
  form(B, R){ return B.S.map((sec,si)=>({k:sec.k, si, pre:sec.pre, part:sec.part, partN:sec.partN, noSwap:sec.noSwap, full:sec.full, keep:sec.keep, qs:(sec.fixQ ? a=>a : a=>this.sh(a, R))(sec.qs.map((q,qi)=>Object.assign({}, q, {src:si+":"+qi}))).map(q=>{ const x=Object.assign({}, q);
      if(q.lab){ x.lab = q.fix ? q.lab.slice() : this.sh(q.lab, R); x.a=x.lab.indexOf(q.ans); return x; }
      if(q.opts){ x.opts=this.sh(q.opts, R); x.a=x.opts.indexOf(q.w); }
      if(sec.k==="match"){ x.right=this.sh(q.w, R); } return x; })})); },
  /* (v542) 게임 문제 → 시험지 문제 {w, lab(보기 글자), ans, fix(보기 순서 고정), 그리기 재료, why(답안지 한 줄)} */
  norm(k, q, c){ const w=q.w, E=x=>this.E(x), why=String((q.x && q.x.why) || "").replace(/^[^A-Za-z0-9가-힣'"(\s]+\s/, "").trim(), en=o=>typeof o==="string" ? o : dispEn(o.en);
    const blank=st=>E(st.pre)+'<u>　　　　</u>'+E(st.post);
    const base={w, k, why};
    if(q.t==="find"){ return Object.assign(base, {wr:1, toks:q.toks.map(t=>t.t), ko:(q.st&&q.st.ko)||"", key:q.bad+" → "+q.fix}); }
    if(q.t==="ctxq"){ const X=q.x, mk={}; X.marks.forEach((m,i)=>mk[m]=this.NUM[i]); return Object.assign(base, {fix:1, lab:q.opts.map(o=>String(o).replace(/^\S+\s/,"")), ans:String(q.ans).replace(/^\S+\s/,""),
      html:'<span class="ppS">'+X.toks.map((t,i)=>mk[i] ? '<u class="mk"><i>'+mk[i]+'</i>'+E(t)+'</u>' : E(t)).join(' ')+'</span>', noOpt:1}); }
    if(q.t==="def") return Object.assign(base, {lab:q.opts.map(en), ans:dispEn(w.en), html:'<span class="ppS en">'+E(q.d)+'</span>'});
    if(q.t==="rel"){ const kd=q.x && q.x.kd; return Object.assign(base, {lab:q.opts.map(en), ans:en(q.ans), html:'<span class="ppW">'+E(dispEn(w.en))+'</span><small class="ppKo in">('+E(w.ko)+')</small>', why: why || (dispEn(w.en)+" ↔ "+en(q.ans)+(q.x&&q.x.ako?" ("+q.x.ako+")":""))}); }
    if(q.t==="sent2") return Object.assign(base, {lab:q.opts.map(en), ans:dispEn(w.en), html:'<div class="ppS2">'+q.sts.map(st=>'<p>'+blank(st)+'</p>').join('')+'</div>'});
    if(q.t==="sent" && q.idm) return Object.assign(base, {lab:q.opts.map(en), ans:dispEn(w.en), html:'<span class="ppS">'+blank(q.st)+'</span><small class="ppKo">'+E(q.st.ko)+'</small>'});
    if(q.t==="sentp") return Object.assign(base, {lab:q.opts.map(en), ans:q.form, html:'<span class="ppS">'+blank(q.st)+'</span>'+(q.st.ko?'<small class="ppKo">'+E(q.st.ko)+'</small>':'')+'<small class="ppKo">('+E(dispEn(w.en))+')</small>'});
    if(q.t==="frm"){ const X=q.x; return Object.assign(base, {lab:q.opts.map(en), ans:q.ans, html:'<span class="ppS"><u class="ul">'+E(X.e)+'</u></span>'+(X.k?'<small class="ppKo">'+E(X.k)+'</small>':'')}); }
    if(q.t==="conf") return Object.assign(base, {lab:q.opts.map(en), ans:q.ans, html:'<span class="ppS">'+blank(q.st)+'</span>'+(q.st.ko?'<small class="ppKo">'+E(q.st.ko)+'</small>':''), why: why || (q.ans+" = "+w.ko)});
    if(q.t==="gram"){ const X=q.x||{}, hd = X.kind==="pl" ? '<span class="ppS">one <b>'+E(w.en)+'</b> → '+blank(q.st)+'</span>' : '<span class="ppS">'+blank(q.st)+'</span>';
      return Object.assign(base, {lab:q.opts.map(en), ans:q.ans, html:hd+(q.st && q.st.ko ? '<small class="ppKo">'+E(q.st.ko)+'</small>' : '')}); }
    return null; },
  /* ── 그리기 ── */
  pic(w){ return '<span class="ppPic">'+emoHtml(w.emoji)+'</span>'; },
  qHtml(k, q, no){ if(this.T[k][2]===2) return this.gHtml(q, no); const E=x=>this.E(x), op=q.opts ? '<ol class="ppOp'+(q.opts.some(o=>(k==="mean"?o.ko:o.en).length>9)?' long':'')+'">'+q.opts.map((o,i)=>'<li><i>'+this.NUM[i]+'</i>'+E(k==="mean" ? o.ko : dispEn(o.en))+'</li>').join('')+'</ol>' : '';
    const head='<b class="ppNo">'+no+'.</b>', line=n=>'<span class="ppLine" style="--n:'+n+'"></span>';
    if(k==="mean") return '<div class="ppQ">'+head+'<span class="ppW">'+E(dispEn(q.w.en))+'</span>'+op+'</div>';
    if(k==="k2e") return '<div class="ppQ">'+head+'<span class="ppW ko">'+E(q.w.ko)+'</span>'+op+'</div>';
    if(k==="pic") return '<div class="ppQ pic">'+head+this.pic(q.w)+op+'</div>';
    if(k==="sent"){ const s=q.st; return '<div class="ppQ">'+head+'<span class="ppS">'+E(s.pre)+'<u>　　　　</u>'+E(s.post)+'</span>'+(s.ko && !q.noKo?'<small class="ppKo">'+E(s.ko)+'</small>':'')+op+'</div>'; }
    if(k==="talk"){ const t=q.tk, ln=i=> i===t.k ? E(t.pre)+'<u>　　　　</u>'+E(t.post) : E(t.lines[i]); return '<div class="ppQ">'+head+'<div class="ppT"><p><b>A</b>'+ln(0)+'</p><p><b>B</b>'+ln(1)+'</p></div>'+op+'</div>'; }
    if(k==="wen") return '<div class="ppQ row">'+head+'<span class="ppW ko">'+E(q.w.ko)+'</span><span class="ppHint">('+E(q.pre || q.w.en.charAt(0))+'…)</span>'+line(Math.max(6, q.w.en.length))+'</div>';
    if(k==="wko") return '<div class="ppQ row">'+head+'<span class="ppW">'+E(dispEn(q.w.en))+'</span>'+line(8)+'</div>';
    if(k==="gap") return '<div class="ppQ row">'+head+'<span class="ppGap">'+q.gap.map(ch=>ch==="_"?'<i></i>':'<b>'+E(ch)+'</b>').join('')+'</span><small class="ppKo">'+E(q.w.ko)+'</small></div>';
    if(k==="scr") return '<div class="ppQ row">'+head+'<span class="ppScr">'+q.scr.map(ch=>'<b>'+E(ch)+'</b>').join('')+'</span><small class="ppKo">'+E(q.w.ko)+'</small>'+line(Math.max(6, q.w.en.length))+'</div>';
    if(k==="match"){ const n0=+String(no).split("~")[0]; return '<div class="ppQ match">'+head+'<div class="ppM"><ol>'+q.w.map((w,i)=>'<li><em>'+(n0+i)+'</em>'+E(dispEn(w.en))+'<i></i></li>').join('')+'</ol><ol class="r">'+q.right.map((w,i)=>'<li><i></i><em>'+this.LET[i]+'</em>'+(this.c && this.gr(this.c.set)==="k" && w.emoji ? '<span class="ppPic sm">'+emoHtml(w.emoji)+'</span>' : E(w.ko))+'</li>').join('')+'</ol></div></div>'; }
    return ''; },
  gHtml(q, no){ const E=x=>this.E(x), head='<b class="ppNo">'+no+'.</b>';
    if(q.oxi) return '<div class="ppQ oxi">'+head+'<span class="ppS">'+q.html+'</span><span class="ppOXc"><i>O</i><i>X</i></span></div>';   /* (v711) 책 시험 ⭕❌ — 문장 끝에 동그라미 */
    if(q.ow) return '<div class="ppQ'+(q.nol?'':' ow')+'">'+head+q.html+(q.nol?'':'<span class="ppLine" style="--n:'+(q.ln||12)+'"></span>')+'</div>';   /* (v629) 쓰기 (생활영어 뜻·순서 · 문법 순서) */
    if(q.po) return '<div class="ppQ">'+head+q.html+'<ol class="ppOp pic">'+q.lab.map((t,i)=>'<li><i>'+this.NUM[i]+'</i><span class="ppPic">'+emoHtml(t)+'</span></li>').join('')+'</ol></div>';
    if(q.at) return '<div class="ppQ row vt">'+head+'<span class="ppW">'+E(q.A[0])+'</span><small class="ppKo in">('+E(q.w.ko)+')</small><span class="ppVt"><em>비교급</em><span class="ppLine" style="--n:6"></span><em>최상급</em><span class="ppLine" style="--n:6"></span></span></div>';
    if(q.vt) return '<div class="ppQ row vt">'+head+'<span class="ppW">'+E(q.F[0])+'</span><small class="ppKo in">('+E(q.w.ko)+')</small><span class="ppVt"><em>과거</em><span class="ppLine" style="--n:5"></span>'+(q.two?'<em>과거분사</em><span class="ppLine" style="--n:5"></span>':'')+'</span></div>';
    if(q.wr) return '<div class="ppQ">'+head+'<span class="ppS">'+q.toks.map(E).join(' ')+'</span>'+(q.ko?'<small class="ppKo">'+E(q.ko)+'</small>':'')+'<span class="ppFix">'+'<span class="ppLine" style="--n:5"></span> → <span class="ppLine" style="--n:5"></span></span></div>';
    const op = q.noOpt ? '<ol class="ppOp row">'+q.lab.map((t,i)=>'<li><i>'+this.NUM[i]+'</i></li>').join('')+'</ol>' : '<ol class="ppOp'+(q.lab.some(t=>String(t).length>11)?' long':'')+'">'+q.lab.map((t,i)=>'<li><i>'+this.NUM[i]+'</i>'+E(t)+'</li>').join('')+'</ol>';
    return '<div class="ppQ">'+head+q.html+(q.noOpt?'':op)+'</div>'; },
  head(c, F, total){ const E=x=>this.E(x);
    return '<header class="ppHd"><div class="ppHdT"><b>'+E(c.title || this.ttl(c))+'</b><small>'+E(this.rng(c))+' · '+total+'문제</small></div>'+(F?'<em class="ppForm">'+F+'형</em>':'')
      +'<div class="ppHdF"><span>반 <i></i></span><span>이름 <i class="w"></i></span><span>날짜 <i class="d"></i></span><span>점수 <i></i> / '+(c.max||total)+'</span></div>'
      +(c.bk ? '<div class="ppHdN"><span>시험 시간 <i></i> 분</span><span>답은 번호에 ○ · O·X 문제는 O 나 X 에 ○</span>'+(c.grid ? '<span>다 풀면 마지막 쪽 「답 적는 칸」에도 써요</span>' : '')+'</div>' : '')+'</header>'; },   /* (v711) 책 시험 안내 한 줄 */
  ttl(c){ if(c.ttlT) return c.ttlT; const l=Study.label(c.set); return /단어( \d)?$/.test(l) ? l+" 시험" : l+" 단어 시험"; },
  rng(c){ if(c.rngT) return c.rngT; const L=Study.lessons(c.set), A=L[c.from], B=L[c.to]; return Study.label(c.set)+" Stage "+(A?Study.stageNo(c.set,A.n):"")+(c.to>c.from && B?" ~ "+Study.stageNo(c.set,B.n):""); },
  /* 쪽 나누기 — A4 (2단) 에 하나씩 넣어 보다가 넘치면 다음 단 · 다음 쪽 */
  pages(W, c, F, secs, total, tight){ const pages=[]; let page=null, cols=null, ci=0, fresh=false, gridP=null, regL=null; const KIND=[], kind=h=>/class="ppOXc"/.test(h) ? "ox" : /<ol class="ppOp/.test(h) ? "c" : "w";
    const newPage=(first, one)=>{ page=document.createElement("section"); page.className="pp"+(tight?" tight":""); page.innerHTML=(first ? this.head(c, F, total) : '<header class="ppHd sm"><b>'+this.E(c.title || this.ttl(c))+'</b>'+(F?'<em class="ppForm">'+F+'형</em>':'')+'</header>')+(one ? '<div class="ppBody one"><div class="ppCol"></div></div>' : '<div class="ppBody"><div class="ppCol"></div><div class="ppCol"></div></div>')+'<footer class="ppFt"></footer>'; W.appendChild(page); cols=page.querySelectorAll(".ppCol"); ci=0; pages.push(page); };
    const add=html=>{ if(fresh){ fresh=false; newPage(false); } const t=document.createElement("div"); t.innerHTML=html; const el=t.firstChild; cols[ci].appendChild(el);
      if(this.over(cols[ci]) && cols[ci].children.length>1){   /* (v608) 4px 여유 — 인쇄·글꼴 차이로 끝줄이 잘리지 않게 */ el.remove(); if(ci===0){ ci=1; } else newPage(false); cols[ci].appendChild(el); } return el; };
    newPage(true); let no=1;
    secs.forEach((s,si)=>{ const T=this.T[s.k]; if(s.full){ if(!regL) regL=page; no=this.fullPage(s, si, no, c, newPage, ()=>page, ()=>cols, add, KIND, kind); fresh=true; return; }   /* (v711) 이야기 = 글 하나 + 문제 한 쪽 */
      if(s.keep){ const n0=no, hs=s.qs.map(q=>{ const h=this.qHtml(s.k, q, no); KIND.push(kind(h)); no++; return h; });   /* (v712) 짧은 글 = 글 + 그 문제를 한 덩어리로 (단·쪽에서 안 갈라짐) · 한 단보다 크면 보통처럼 */
        const hd=(s.part ? '<div class="ppPart"><b>'+s.part+'</b><small>'+s.partN+'문제'+(c.pt ? ' · '+s.partN*c.pt+'점' : '')+'</small></div>' : '')+'<h4 class="ppSec"><b>'+String.fromCharCode(65+si)+'</b>글을 읽고 답하세요.<small class="ppRg">('+n0+'~'+(no-1)+'번)</small>'+(c.pt ? '<small class="ppPt">각 '+c.pt+'점</small>' : '')+'</h4>'+(s.pre||'');
        const g=add('<div class="ppGrp ppKeep">'+hd+hs.join('')+'</div>'); if(g && g.parentNode && this.over(g.parentNode)){ g.remove(); add('<div class="ppGrp">'+hd+hs[0]+'</div>'); hs.slice(1).forEach(h=>add(h)); } return; }
      const hd=(s.part ? '<div class="ppPart"><b>'+s.part+'</b><small>'+s.partN+'문제'+(c.pt ? ' · '+s.partN*c.pt+'점' : '')+'</small></div>' : '')+'<h4 class="ppSec"><b>'+String.fromCharCode(65+si)+'</b>'+T[0]+(c.pt ? '<small class="ppPt">각 '+c.pt+'점</small>' : '')+'</h4>'+(s.pre||'');   /* (v710) 책 전체 시험: Ⅰ~Ⅳ 머리 · 배점 · 이야기 글 */
      s.qs.forEach((q,qi)=>{ let h=this.qHtml(s.k, q, s.k==="match" ? no+"~"+(no+q.w.length-1) : no); for(let k=0, n=s.k==="match" ? q.w.length : 1; k<n; k++) KIND.push(kind(h)); no += s.k==="match" ? q.w.length : 1;
        if(s.k!=="match" && q.src && !s.noSwap) h=h.replace('<div class="ppQ', '<div data-src="'+q.src+'" class="ppQ');
        if(qi===0){ const g=add('<div class="ppGrp">'+hd+h+'</div>'); } else add(h); }); });
    /* (v577) 마지막 쪽에 문제 몇 개만 남으면(왼쪽 단 1/3 도 안 참) 문제 사이를 조금 좁혀서 한 쪽 줄여 봄 — 안 줄면 원래대로 */
    /* (v700) 「넉넉하게」(기본)일 때도 — 학원용(아래 28mm)에서 25번 한 문제만 다음 쪽으로 넘어가 종이 한 장을 쓰던 것 (QA) */
    /* (v711) ✍️ 답 적는 칸 — 시험지 맨 끝 한 쪽 (번호는 세로로 1~10 · 11~20 …) · ✎ = 시험지에 쓰는 문제 */
    if(c.bk && c.grid && KIND.length){ newPage(false, true); gridP=page; const n=KIND.length, cc=n>60 ? 10 : 5, rows=Math.ceil(n/cc), g=document.createElement("div"); g.className="ppAns";
      g.innerHTML='<h4>✍️ 답 적는 칸 <small>시험지에서 고른 번호를 여기에도 써요 · O·X 문제는 O 나 X · ✎ 는 시험지에 쓰는 문제</small></h4><div class="ppAG" style="--r:'+rows+';--c:'+cc+'">'+KIND.map((k,i)=>'<span class="'+k+'"><i>'+(i+1)+'</i><b>'+(k==="w" ? '✎' : '')+'</b></span>').join('')+'</div>'
        +'<div class="ppAS"><span>맞은 수 <i></i> 개</span><span>× '+(c.pt||1)+'점 = <i></i> 점</span><span>선생님 확인 <i></i></span></div>';
      page.insertBefore(g, page.querySelector(".ppBody")); }
    /* (v711) 책 시험: 「이야기 쪽 바로 앞 쪽」을 봄 (B안에서 문법 두 문제만 한 쪽에 따로 남던 것) */
    const LP=c.bk ? (regL || pages[pages.length-(gridP ? 2 : 1)]) : pages[pages.length-1];
    if(tight==null && pages.length>1 && LP && LP.querySelectorAll(".ppCol").length>1){ const L=LP, C=L.querySelectorAll(".ppCol"), e=C[0].lastElementChild, used=e ? (e.offsetTop+e.offsetHeight-C[0].offsetTop)/Math.max(1, C[0].clientHeight) : 0;
      if(!C[1].children.length && (used<0.4 || c.bk)){ const n0=pages.length;   /* 책 시험은 오른쪽 단이 비면 늘 한 번 좁혀 봄 (줄면 그것으로) */ pages.forEach(p=>p.remove()); const T=this.pages(W, c, F, secs, total, true); if(T.length<n0) return T; T.forEach(p=>p.remove()); return this.pages(W, c, F, secs, total, false); } }
    if(c.note!==false) this.noteBox(gridP || pages[pages.length-1], gridP ? 0 : 1);   /* (v711) 답 적는 칸이 있으면 그 쪽 아래에 (넓게) */
    pages.forEach((p,i)=>{ p.querySelector(".ppFt").textContent=(F?F+"형 · ":"")+(i+1)+" / "+pages.length; });
    return pages; },
  /* (v656) ✏️ 오답 노트 — 사용자: 「시험지·숙제 양식 개선」. 마지막 쪽이 반 넘게 비던 자리에 「틀린 문제 다시 쓰기」 칸 (번호 · 바른 답 · 세 번 쓰기) + 확인 칸.
     빈자리가 넉넉할 때만(5줄 이상) · 남은 높이만큼만 줄을 넣어 쪽 수는 그대로 */
  noteBox(page, ci){ if(!page) return; const C=[...page.querySelectorAll(".ppCol")]; if(ci==null) ci=1; if(C.length<=ci) return;
    const col=C[ci], last=col.lastElementChild, cr=col.getBoundingClientRect(), z=cr.height/Math.max(1, col.offsetHeight);
    const free=(cr.top+col.clientHeight*z-(last ? last.getBoundingClientRect().bottom : cr.top))/z, mm=96/25.4;   /* (v700) 1mm = 3.78px (예전: 단 너비 88.5mm 로 셈 — 학원용은 단이 좁아 틀림) */
    const rows=Math.min(12, Math.floor((free/mm-30)/(this.room()?11:9.5))); if(rows<5) return;   /* (v690) 넉넉하게 = 줄 11mm */
    const b=document.createElement("div"); b.className="ppNote"; b.innerHTML='<h4><b>✏️ 틀린 문제 다시 쓰기</b><small>틀린 번호와 바른 답을 쓰고, 두 번 더 써요</small></h4>'
      +'<div class="ppNR hd"><i>번호</i><i>바른 답</i><i>한 번 더</i><i>또 한 번</i></div>'+new Array(rows+1).join('<div class="ppNR"><i></i><i class="g"></i><i class="g"></i><i class="g"></i></div>')
      +'<div class="ppNS"><span>부모님 확인 <i></i></span><span>선생님 확인 <i></i></span></div>';
    /* (v700) 사용자: 「25문제 시험은 밑단이 종종 잘림」 — 25문제면 마지막 쪽이 반쯤 비어 이 칸이 쪽 맨 아래(14mm)까지 차고, 「부모님·선생님 확인」 줄이 제일 먼저 잘렸음
       → 보통 모양도 칸 아래를 단 끝에서 10mm 위에서 끝냄 (쪽 끝에서 24mm · 학원용은 쪽 여백이 28mm 라 그대로) */
    const low=()=>{ const cb=col.getBoundingClientRect(), z2=cb.height/Math.max(1, col.offsetHeight); return (cb.top+col.clientHeight*z2-b.getBoundingClientRect().bottom)/z2 < (this.safe() ? 0 : 10)*mm; };
    col.appendChild(b); while((this.over(col) || low()) && b.querySelectorAll(".ppNR:not(.hd)").length>4){ const r=b.querySelectorAll(".ppNR:not(.hd)"); r[r.length-1].remove(); } if(this.over(col) || low()) b.remove(); },
  /* (v610) QA: 50문제·A/B·설명(왜) 이 붙으면 답안지가 한 쪽을 넘어 아래가 잘렸음(최대 한 쪽 넘게) → 답안지도 넘치면 다음 쪽으로 (한 답씩 넣어 봄) */
  key(W, c, forms){ const E=x=>this.E(x), T=this.E(c.title || this.ttl(c)), pages=[]; let body=null, cols=null, ci=0;   /* 2단 (왼쪽 단 → 오른쪽 단 → 다음 쪽) */
    const newPage=()=>{ const p=document.createElement("section"); p.className="pp key";
      p.innerHTML='<header class="ppHd sm"><b>📗 답안지 — '+T+'</b><small>'+(pages.length ? '이어서' : E(this.rng(c)))+'</small></header><div class="ppKey"><div class="ppKC"></div><div class="ppKC"></div></div><footer class="ppFt"></footer>'; W.appendChild(p); pages.push(p); cols=[...p.querySelectorAll(".ppKC")]; ci=0; body=cols[0]; };
    const nextCol=()=>{ if(ci===0){ ci=1; body=cols[1]; } else newPage(); };
    const el=h=>{ const t=document.createElement("div"); t.innerHTML=h; return t.firstChild; };
    newPage();
    forms.forEach(f=>{ let no=1, kf=null, ks=null, lt=""; const UT={}, KA=[];
      const openF=cont=>{ kf=el('<div class="ppKF">'+(f.F?'<h4>'+f.F+'형'+(cont?' <small>(이어서)</small>':'')+'</h4>':'')+'</div>'); body.appendChild(kf); if(!cont && this.over(body) && body.children.length>1){ kf.remove(); nextCol(); body.appendChild(kf); } };
      const openS=cont=>{ ks=el('<div class="ppKS"><b>'+lt+'</b></div>'); kf.appendChild(ks); };
      const put=h=>{ const x=el(h); ks.appendChild(x); if(this.over(body) && body.children.length>0 && !(body.children.length===1 && kf.children.length<=2 && ks.children.length<=2)){ x.remove(); if(ks.children.length<=1) ks.remove(); if(!kf.querySelector(".ppKS")) kf.remove(); nextCol(); openF(true); openS(true); ks.appendChild(x); } };
      openF(false);
      f.secs.forEach((s,si)=>{ lt=String.fromCharCode(65+si); openS(false);
        s.qs.forEach(q=>{ if(c.bk && s.k!=="match" && q.u!=null) (UT[q.u]=UT[q.u]||[]).push(no);
          if(s.k==="match"){ q.w.forEach((w,i)=>{ KA.push(this.LET[q.right.indexOf(w)]); put('<span><i>'+(no+i)+'</i>'+this.LET[q.right.indexOf(w)]+'</span>'); }); no+=q.w.length; return; }
          if(this.T[s.k][2]===2){ const a = q.oxi ? '<b>'+E(q.ans)+'</b>' : q.wr || q.vt || q.at || q.ow ? E(q.key) : this.NUM[q.a]+(q.noOpt?' '+E(q.ans):''); KA.push(q.oxi ? E(q.ans) : q.wr || q.vt || q.at || q.ow ? "✎" : this.NUM[q.a]); put('<span class="g'+((q.why && !q.vt) || (q.ow && c.bk) ?' w':'')+'"><i>'+(no++)+'</i>'+a+(q.why?'<small>'+E(q.why)+'</small>':'')+'</span>'); return; }   /* (v710) 책 시험 생각 쓰기 예시 답은 줄바꿈 (한 줄이면 잘렸음) */
          KA.push(q.opts ? this.NUM[q.a] : s.k==="wko" ? "✎" : '<em>'+E(dispEn(q.w.en))+'</em>');
          const a = q.opts ? this.NUM[q.a] : s.k==="wko" ? E(q.w.ko) : E(dispEn(q.w.en))+(s.k==="wen" && q.sib && q.sib.length ? '<small> (같은 뜻 '+E(q.sib.join(', '))+' 와 구분: 앞 글자 '+E(q.pre)+')</small>' : ''); put('<span><i>'+(no++)+'</i>'+a+'</span>'); }); });
      /* (v710) 📕 책 전체 시험 — Stage 묶음마다 문제 번호 · 맞은 수 칸 (약한 Stage 찾기) */
      if(c.bk && c.unm){ const x=el('<div class="ppKU"><h4>📊 Stage별 맞은 수'+(f.F?' <small>('+f.F+'형)</small>':'')+'</h4>'+Object.keys(UT).sort((a,b)=>(a==="rd")-(b==="rd") || a-b).map(u=>'<div class="ppKUr"><b>'+E(u==="rd" ? "📖 이야기 읽기" : c.unm[u]||"")+'</b><span>'+UT[u].join(' · ')+'</span><i><u></u> / '+UT[u].length+'</i></div>').join('')+'<small class="ppKUt">틀린 번호가 몰린 Stage 는 Daily 30 에서 다시 해요</small></div>');
        body.appendChild(x); if(this.over(body) && body.children.length>1){ x.remove(); nextCol(); body.appendChild(x); } }
      /* (v711) ✍️ 답 적는 칸과 같은 모양의 정답 번호표 — 아이 번호표 옆에 놓고 채점 */
      if(c.bk && c.grid && KA.length){ const rows=Math.ceil(KA.length/5), x=el('<div class="ppKG"><h4>✍️ 정답 번호표'+(f.F?' <small>('+f.F+'형)</small>':'')+' <small>답 적는 칸과 같은 자리 · ✎ = 시험지에서 채점</small></h4><div class="ppKGg" style="--r:'+rows+'">'+KA.map((a,i)=>'<span><i>'+(i+1)+'</i>'+a+'</span>').join('')+'</div></div>');
        body.appendChild(x); if(this.over(body) && body.children.length>1){ x.remove(); nextCol(); body.appendChild(x); } } });
    pages.forEach((p,i)=>{ p.querySelector(".ppFt").textContent="답안지"+(pages.length>1 ? " · "+(i+1)+" / "+pages.length : ""); });
    return pages.length; },
  make(){ this._rfN=0; try{ $("paper").classList.toggle("ppSafe", this.safe()); $("paper").classList.toggle("ppRoom", this.room()); $("paper").classList.toggle("ppKwM", this.mode==="kw"); }catch(e){}
    if(this.mode==="bk"){ const c=this.bkCfg(); this.c=c; this.B=this.bkBuild(c); this.render(); return; }   /* (v710) 📕 책 전체 시험 */
    if(this.isX()){ this.B=null; if(!Life.D || !Gram.D){ this.xLoad().then(()=>{ if($("paper") && this.isX() && Life.D){ this.lfFill(true); this.gmFill(true); this.modeUi(); this.make(); } }); const W=$("ppWrap"); if(W) W.innerHTML=""; return; } const c=this.xCfg(); this.c=c; this.B = this.mode==="lf" ? this.lfBuild(c) : this.gmBuild(c); this.render(); return; } const c=this.cfg(); if(this.mode==="kw" || this.mode==="ks"){ this.B=null; this.c=c; this.kjRender(); return; } this.B=this.build(c); this.c=c; this.render(); },
  /* ══ (v580) ✏️ 따라쓰기(처음 이름 깜지) — 사용자: 「깜지 쓰는 거랑 문장 깜지 기능도」 → (v581) 「따라쓰기라고 · 더 이쁘게」
     단어 깜지 = 영어 단어 + 뜻 → 영어 줄(위·가운데·아래 줄) 칸에 N 번 쓰기 · 문장 깜지 = 예문 + 해석 → 줄에 N 번 베껴 쓰기
     초1-2·3-4 는 첫 칸에 흐린 글씨(따라 쓰기) · 범위 순서대로(🔀 누르면 섞기) · 같은 A4 · 인쇄·PDF 그대로 */
  KJ_REP:{kw:[3,5,8,10], ks:[1,2,3,5]}, KJ_DEF:{kw:5, ks:2},
  kjUi(reset){ const d=$("paper"); if(!d) return; const kj=this.mode==="kw" || this.mode==="ks"; d.classList.toggle("ppKj", kj); $("ppNL").textContent = kj ? "단어" : "문제";
    const g0=this.gr($("ppSet").value); d.classList.toggle("ppKs", (this.mode==="ks" || this.mode==="kw") && !/^(g12|k)$/.test(g0));   /* (v582) 📐 문법은 초3-4 부터 */
    if(!kj) return; const P=this.pref(), m=this.mode, L=this.KJ_REP[m], cur=+((P.rep||{})[m])||this.KJ_DEF[m], sel=$("ppRep"), g=g0, tr=(P.tr||{})[g];
    if(reset){ const G0=P.gm||{}, gm=G0[m+":"+g] || (m==="ks" ? G0[g] : ""); $("ppGm").value = gm || "show"; }
    if(reset || !sel.options.length){ sel.innerHTML=L.map(n=>'<option'+(n===cur?' selected':'')+'>'+n+'</option>').join(''); if(L.indexOf(cur)<0) sel.value=String(this.KJ_DEF[m]); $("ppTr").checked = tr!=null ? !!tr : (g==="k" || g==="g12" || g==="g34"); } },
  /* (v720) 사용자: 「g5-6 리딩 1권 총단어 쓰기 · 반 권 쓰기 · 1-1 부터 2-4 까지 여러 형식으로 해야 하는데 단어가 제한이 있더라」 — 최대 50 → 200 + 「범위 전체」(ALL = 999 · 범위 단어를 다) */
  NS:[20,25,30,40,50,60,80,100,150,200,999], ALL:999, CAP:400,   /* 「범위 전체」 = 범위 단어를 다 · 한 번에 400개까지 (휴대폰에서 쪽 만들기가 한 번에 돌아 화면이 멈추지 않게 — 리딩 1권 298 · 400 넘으면 안내) */
  nAll(){ return (+(($("ppN")||{}).value)||30)===this.ALL; }, nSel(){ const v=+(($("ppN")||{}).value)||30; return v===this.ALL ? this.CAP : v; },
  kjWords(c){ Study.ctx(c.set); const L=Study.lessons(c.set).slice(c.from, c.to+1), seen={}, ws=[];
    L.forEach(x=>(x.ws||[]).forEach(w=>{ if(w && w.en && w.ko && !seen[w.en]){ seen[w.en]=1; ws.push(w); } }));
    return this._kjMix ? this.sh(ws, this.rnd(this.seed)) : ws; },
  /* (v582) 📐 문장 성분 — data/sva.json (Claude 가 예문마다 S·V·O·C·형식·시제를 적음) { 문장: [형식, 시제, [[역할, 시작, 길이], …]] } */
  svaLoad(){ if(this.SVA) return Promise.resolve(this.SVA); if(this._svaP) return this._svaP;
    return (this._svaP=fetch("data/sva.json").then(r=>r.json()).then(j=>{ this.SVA=j; if($("paper") && this.mode==="ks" && this.c) this.kjRender(); return j; }).catch(()=>{ this._svaP=null; return null; })); },
  SV_LB:{ g34:{S:"누가", V:"해요"}, g56:{S:"주어", V:"동사", O:"목적어", IO:"~에게", DO:"~을", C:"보어", OC:"보어"}, mid:{S:"S", V:"V", O:"O", IO:"I.O.", DO:"D.O.", C:"C", OC:"O.C."} },
  SV_T4:{"현재":"현재", "과거":"과거", "미래":"미래", "현재진행":"-ing (진행)", "과거진행":"-ing (진행)"},
  kjGram(x, gr, quiz){ const E=t=>this.E(t), G=x.g, LB=this.SV_LB[gr]||this.SV_LB.mid, s=x.en, out=[]; let p=0;
    const plain=t=>t.split(/\s+/).filter(Boolean).forEach(w=>out.push('<span class="sg n'+(/^[.,!?;:'"’”)]+$/.test(w)?' pu':'')+'"><span class="sgT">'+E(w)+'</span><em></em></span>'));   /* 마침표만 남은 조각은 앞 말에 붙임 */
    (G[2]||[]).forEach(r=>{ const [ro, a, n]=r; if(!LB[ro]) return; if(a<p) return; plain(s.slice(p, a)); out.push('<span class="sg r-'+ro+(quiz?' q':'')+'"><span class="sgT">'+E(s.slice(a, a+n))+'</span>'+(quiz?'<em class="qb"></em>':'<em>'+LB[ro]+'</em>')+'</span>'); p=a+n; });
    plain(s.slice(p));
    let tag=""; const t=G[1]||"";
    if(gr==="mid") tag = '<span class="sgF">'+(quiz ? '(　　) 형식' : G[0]+'형식')+'</span>';
    else if(gr==="g34"){ const k=this.SV_T4[t]; if(k) tag = quiz ? '<span class="sgF t">언제? '+["현재","과거","미래","-ing (진행)"].map(o=>'<i>○ '+o+'</i>').join('')+'</span>' : '<span class="sgF">'+k+'</span>'; }
    else if(t) tag = '<span class="sgF">'+(quiz ? '시제 (　　　　)' : '시제: '+E(t))+'</span>';
    return '<p class="gm">'+out.join('')+tag+'</p>'; },
  kjKey(x, gr){ const G=x.g, LB=this.SV_LB[gr]||this.SV_LB.mid, s=x.en, E=t=>this.E(t);
    const parts=(G[2]||[]).filter(r=>LB[r[0]]).map(r=>'<span class="r-'+r[0]+'"><b>'+LB[r[0]]+'</b> '+E(s.slice(r[1], r[1]+r[2]))+'</span>');
    const t=G[1]||"", tail = gr==="mid" ? G[0]+'형식' : gr==="g34" ? (this.SV_T4[t]||"") : t;
    return parts.join('')+(tail?'<em>'+E(tail)+'</em>':''); },
  /* (v584) 사용자: 「단어 쓰는 건?」 → 단어 따라쓰기도 학년별 📐 — 품사 + 변화형 (초3-4 여러 개·과거 / 5-6 + 과거분사·비교급·최상급·반대말 / 중등 + 비슷한 말·파생어) */
  kjWx(w, gr){ let D=null; try{ D=DexData.of(w.en); }catch(e){} const ko=String(w.ko||""), F=this.vf(w), A=this.af(w), f=[], okW=x=>/^[a-z][a-z' -]*$/i.test(x||"");
    let p = F ? "동사" : A ? "형용사" : (D && /명사/.test(D[1]||"") && !/다(\s*\(.*\))?\s*$|다,|다\s/.test(ko)) ? "명사" : "";
    if(p==="명사"){ const pl=String((D && D[2])||"").split("/").map(x=>x.replace(/^[^a-z]*/i,"").trim()).find(x=>x && x.indexOf("·")<0); if(okW(pl) && pl.toLowerCase()!==w.en.toLowerCase() && !isProper(w.en)) f.push(["여러 개", pl]); }
    if(F){ f.push(["과거", F[2]]); if(gr!=="g34") f.push(["과거분사", F[3]]); }
    if(A && gr!=="g34"){ f.push(["비교급", A[1]]); f.push(["최상급", A[2]]); }
    if(gr!=="g34" && D && D[7]){ const one=k=>{ const t=String(D[7][k]||"").split(/[,·\/]/)[0].replace(/\(.*$/,"").trim(); return okW(t) && t.toLowerCase()!==w.en.toLowerCase() ? t : ""; };
      const o=one("o"); if(o) f.push(["반대말", o]);
      if(gr==="mid"){ const s0=one("s"); if(s0 && f.length<4) f.push(["비슷한 말", s0]); const fa=one("f"); if(fa && f.length<4) f.push(["같은 집안", fa]); } }
    return (p || f.length) ? {p, f:f.slice(0, 4)} : null; },
  kjWxHtml(X, gr, quiz){ const E=t=>this.E(t), PC={"명사":"n","동사":"v","형용사":"a"};
    const pos = quiz && gr==="g34" ? '<span class="kjPos q">'+["명사","동사","형용사"].map(o=>'<i>○ '+o+'</i>').join('')+'</span>' : quiz ? '<span class="kjPos q">품사 <u></u></span>' : X.p ? '<span class="kjPos '+(PC[X.p]||'')+'">'+X.p+'</span>' : '';
    const Rm=this.room(), gw=f=>Rm ? Math.max(30, Math.min(64, f[1].length*4.2+10)) : Math.max(22, Math.min(46, f[1].length*2.9+8));
    /* (v700) 사용자: 「단어 따라쓰기 여백이 너무 남는데?」 — 「여러 개 beards」 한 칸 뒤 오른쪽 12cm 가 비어 있었음
       → 따라 쓰는 칸 뒤에 「혼자 써 보기」 칸: 한 가지면 2칸, 여러 가지면 1칸씩 · 줄에 남는 자리만큼 늘어나고(자리가 없으면 0 → 줄바꿈·쪽 수 안 늘어남) 10mm 보다 좁으면 선을 숨김(fitTx) · 문제(quiz)는 그대로 */
    const ex=X.f.map(()=>quiz ? 0 : X.f.length===1 ? 2 : 1);
    /* (v701) 문제(quiz)는 쓰는 칸 하나가 줄 끝까지 늘어남 (옵션 훑기: 문제로 내기 줄마다 오른쪽이 비었음) */
    return '<div class="kjX'+(ex.some(Boolean) || quiz ?' fill':'')+'">'+pos+X.f.map((f,i)=>'<span class="kjXf'+(ex[i] || quiz ?' fx':'')+'"><b>'+f[0]+'</b><span class="kjStrip kjMini"><i class="g1"></i><i class="g2"></i><i class="g3"></i><i class="g4"></i><span class="kjC'+(quiz?' kjA':'')+'" style="width:'+gw(f).toFixed(0)+'mm">'+(quiz?'':'<em class="kjT">'+E(f[1])+'</em>')+'</span>'+'<span class="kjC kjE"></span>'.repeat(ex[i])+'</span></span>').join('')+'</div>'; },
  kjSent(w, gm){ if(gm && gm!=="off" && this.SVA){ let L=[]; try{ L=Study.sentsFull(w); }catch(e){}
      for(const x of L){ const g=x.en.length>=6 && x.en.length<=110 && this.SVA[x.en]; if(g) return {en:x.en, ko:x.ko, w:w.en, g}; } }
    let st=null; try{ st=Study.sentOf(w); }catch(e){} if(!st) return null; const full=(st.pre+(st.cap ? w.en.charAt(0).toUpperCase()+w.en.slice(1) : w.en)+st.post).replace(/\s+/g," ").trim();
    return full.length>=6 && full.length<=110 ? {en:full, ko:st.ko||"", w:w.en} : null; },
  /* (v708) 사용자: 「따라쓰기 줄 쓰는 거에 g 나 y 가 공중에 떠 있는 경우가 있네」 — 흐린 글씨 자리를 「빨간 줄 − .9em」 어림으로 잡아서 글꼴(기기)마다 글자 밑선이 빨간 줄 위로 떴음
     (아이폰 사진: 단어가 점선 쪽에 걸치고 g·y 꼬리가 줄 사이 공중) · 크기도 20pt 고정이라 소문자 몸통이 점선을 28% 넘음
     → 쓰는 글꼴을 직접 재서 (캔버스 = 글자 모양 · 숨은 글자 = 밑선 자리): 밑선 = 빨간 줄 · 소문자 몸통(x) = 점선~빨간 줄 · l b d 머리 = 맨 윗줄 안 · g y p q j 꼬리 = 아래 칸 */
  /* (v709) 사용자: 「조금 더 개선해 줄래 · 애들 쓰니까」 — 보통 글꼴은 g·y 꼬리가 아래 칸 절반까지만 → 흐린 글씨만 학교 손글씨 글꼴(HY Trace · 머리:몸통:꼬리 ≈ 0.85:1:0.85)
     글꼴이 아직 안 왔으면 지금 글꼴로 재고 · 오면 다시 재서 다시 그림 (같은 문제 그대로) */
  kjMet(){ const W=$("ppWrap"); if(!W) return; const KX=window.KJ_KX||1.04;
    let ff=getComputedStyle(W).fontFamily; try{ const e=document.createElement("em"); e.className="kjT"; e.style.display="none"; W.appendChild(e); ff=getComputedStyle(e).fontFamily||ff; e.remove(); }catch(e){}
    const FT='600 20px "HY Trace"', ready=!document.fonts || !/HY Trace/.test(ff) || document.fonts.check(FT);
    if(!ready && !this._kjWait){ this._kjWait=1; document.fonts.load(FT).then(()=>{ this._kjWait=0; this._kjm=null; const P=$("ppWrap"); if(P && P.querySelector(".pp.kj") && /^k[ws]$/.test(this.mode||"")) this.kjRender(); }).catch(()=>{ this._kjWait=0; }); }
    if(this._kjm===ff+KX+ready && document.getElementById("kjMet")) return;
    try{ const c=document.createElement("canvas").getContext("2d"); c.font="600 100px "+ff; const A=(L,k)=>Math.max(...L.map(x=>c.measureText(x)[k]||0))/100;
      const xh=A(["x","z","v"],"actualBoundingBoxAscent"), asc=A(["l","d","b","h","k"],"actualBoundingBoxAscent"), dsc=A(["g","y","p","q","j"],"actualBoundingBoxDescent");
      if(!(xh>0.3 && xh<0.8 && asc>xh*1.1 && dsc>0.05 && dsc<0.6)) return;   /* 못 재는 브라우저 = 예전 CSS 그대로 */
      const pr=document.createElement("div"); pr.className="pp kj"; pr.style.cssText="position:absolute;left:-9999px;top:0;visibility:hidden";
      pr.innerHTML='<div class="kjStrip"><span class="kjC"><em class="kjT" style="font-size:100px">x<span style="display:inline-block;width:0;height:0;vertical-align:baseline"></span></em></span></div>'; W.appendChild(pr);
      const t=pr.querySelector(".kjT"), B=(t.lastElementChild.getBoundingClientRect().top - t.getBoundingClientRect().top)/100; pr.remove();
      if(!(B>0.5 && B<1.3)) return;
      const F=Math.min(KX/xh, 1.9/asc, 0.96/dsc);   /* 글자 크기 = 줄 칸(sp) × F */
      let st=document.getElementById("kjMet"); if(!st){ st=document.createElement("style"); st.id="kjMet"; document.head.appendChild(st); }
      st.textContent='.pp.kj .kjT{font-size:calc(var(--sp)*'+F.toFixed(3)+');top:calc(var(--sp)*2 - '+B.toFixed(3)+'em);letter-spacing:.02em}';
      this._kjm=ff+KX+ready; this._kjInfo={font:ready && /HY Trace/.test(ff) ? 'HY Trace' : 'fallback', xh:+xh.toFixed(3), asc:+asc.toFixed(3), dsc:+dsc.toFixed(3), B:+B.toFixed(3), F:+F.toFixed(3)};
    }catch(e){} },
  kjRender(T){ const W=$("ppWrap"); if(!W) return; this.kjMet();   /* T = (v701) 모양 {on 좁히기, rx 쪼개기, probe 쪽 수만 셈} — 밖에서 부를 땐 없음 → 모양을 견줘 고름 */ const c=this.c, I=$("ppInfo"), top=W.parentNode.scrollTop, E=x=>this.E(x), m=this.mode, ks=m==="ks"; W.innerHTML=""; this.unfit(W);
    const all=this.kjWords(c); let items=[], miss=0;
    const gr=this.gr(c.set), gm = gr!=="g12" ? c.gm : "off", quiz=gm==="quiz";
    if(ks && gm!=="off" && !this.SVA){ this.svaLoad(); I.textContent="📐 문법 자료를 받는 중…"; }
    if(ks){ for(const w of all){ if(items.length>=c.n) break; const x=this.kjSent(w, gm); if(x) items.push(x); else miss++; } } else items=all.slice(0, c.n).map(w=>({en:dispEn(w.en), ko:w.ko, emo:w.emoji||"", x: gm!=="off" ? this.kjWx(w, gr) : null}));
    if(!items.length){ I.textContent = ks ? "이 범위엔 예문이 있는 단어가 없어요" : "범위에 단어가 없어요"; return; }
    const ttl=c.title || (Study.label(c.set)+(ks?" 문장 따라쓰기": /단어( \d)?$/.test(Study.label(c.set)) ? " 따라쓰기" : " 단어 따라쓰기")),   /* (v701) 「고학년 단어 단어 따라쓰기」 */ rep=c.rep, tr=c.tr, pages=[], young=/^g(12|34)$/.test(this.gr(c.set)), pic=!ks && young && items.some(x=>x.emo); let body=null;
    /* (v581) 사용자: 「깜지 말고 따라쓰기 · 조금 더 이쁘게」 → 영어 4선 공책 줄(빨간 바닥 줄) · 동그라미 번호 · 카드 줄 · 그림(초1-4) · 다 쓰면 ✔ 칸 · 머리에 「참 잘했어요」 도장 자리 */
    const head=first=>first
      ? '<header class="kjHd"><div class="kjTt"><b>✏️ '+E(ttl)+'</b><small>'+E(this.rng(c))+' · '+items.length+(ks?'문장':'단어')+' · '+rep+'번씩 써요</small></div><div class="kjStamp"><span>참<br>잘했어요</span></div>'
        +'<div class="kjInf"><span>반 <i></i></span><span>이름 <i class="w"></i></span><span>날짜 <i></i></span><em>다 쓰면 <u></u> 에 ✔</em></div></header>'
      : '<header class="kjHd sm"><b>✏️ '+E(ttl)+'</b><span>이름 <i class="w"></i></span></header>';
    let kHd=null;   /* (v679) 점검: 답안지가 한 쪽을 넘으면 다음 쪽이 학습지 머리(이름 칸)로 나왔음 → 답안지 머리 「(이어서)」 */
    const newPage=first=>{ const pg=document.createElement("section"); pg.className="pp kj"+(young?"":" big")+(kHd?" key":"")+(T && T.on && !kHd ? " tight" : "");
      pg.innerHTML=(kHd ? kHd.replace('</b>', ' <small>(이어서)</small></b>') : head(first))+'<div class="kjBody"></div><footer class="ppFt"></footer>'; W.appendChild(pg); pages.push(pg); body=pg.querySelector(".kjBody"); };
    const add=html=>{ const t=document.createElement("div"); t.innerHTML=html; const el=t.firstChild; body.appendChild(el);
      if(this.over(body) && body.children.length>1){ el.remove(); const lc=body.lastElementChild, lo=lc ? body.getBoundingClientRect().bottom-lc.getBoundingClientRect().bottom : 0;
        if(!ks && lo>0 && lo<45*96/25.4 && body.children.length>=4) body.classList.add("fill");   /* (v700) 단어 따라쓰기 꽉 찬 쪽 = 남는 아래 자리(45mm 미만)를 카드 사이로 나눔 · 문장 카드는 커서 사이가 벌어지므로 안 함 */
        newPage(false); body.appendChild(el); } return el; };
    /* (v701) 사용자: 「문장틀도 확인해봐 (옵션 바꿔 가며)」 — 문장 카드(문장 + 흐린 글씨 + 반복 줄)는 통째로만 넘어가서 쪽마다 5~13cm 가 비었음 (5번씩·넉넉하게 = 30문장에 28쪽)
       → 쪽 끝에 「문장 + 첫 한 번」(rx 면 「문장 + 흐린 글씨 줄」) 이상 들어가면 들어가는 만큼 두고, 남은 줄은 다음 쪽 「③ 이어서 + 문장(작게)」 카드로 · 한 번 쓰는 두 줄(긴 문장)은 같이 다님 */
    const addS=(html, x, i)=>{ const t=document.createElement("div"); t.innerHTML=html; const el=t.firstChild; body.appendChild(el);
      if(!(this.over(body) && body.children.length>1)) return el;
      const S=el.querySelector(".kjS"), moved=[], reps=()=>[...S.children].filter(r=>r.dataset.g!=="0");
      while(this.over(body)){ const lr=S.lastElementChild; if(!lr || lr.dataset.g==="0") break; const grp=[...S.children].filter(r=>r.dataset.g===lr.dataset.g); if(reps().length<=grp.length && !(T && T.rx && S.querySelector('[data-g="0"]'))) break;   /* rx = 흐린 글씨 줄이 있으면 「문장 + 흐린 글씨」만 남겨도 됨 */ grp.forEach(r=>r.remove()); moved.unshift(...grp); }
      if(this.over(body) || !moved.length){ moved.forEach(r=>S.appendChild(r)); el.remove(); newPage(false); body.appendChild(el); return el; }
      newPage(false); const c=document.createElement("div"); c.className="kjB s cont"; c.innerHTML='<b class="kjNo">'+(i+1)+'</b><div class="kjSt"><p class="kjCt"><span>이어서</span>'+E(x.en)+'</p><div class="kjS"></div></div>'; const cs=c.querySelector(".kjS"); moved.forEach(r=>cs.appendChild(r)); body.appendChild(c); return el; };
    const fitTx=el=>{ el.querySelectorAll(".kjE").forEach(c=>{ if(c.getBoundingClientRect().width<10*96/25.4) c.classList.add("thin"); });
      el.querySelectorAll(".kjT").forEach(t=>{ const P=t.parentNode, mx=P.clientWidth-6; let f=parseFloat(getComputedStyle(t).fontSize)||20, k=0; while(t.offsetWidth>mx && k++<14){ f*=0.92; t.style.fontSize=f+"px"; } }); };
    const strip=(cells, cw)=>'<div class="kjStrip"><i class="g1"></i><i class="g2"></i><i class="g3"></i><i class="g4"></i>'+cells.map(t=>'<span class="kjC"'+(cw?' style="width:'+cw+'mm"':'')+'>'+(t?'<em class="kjT">'+E(t)+'</em>':'')+'</span>').join('')+'</div>';
    newPage(true);
    items.forEach((x,i)=>{ const no='<b class="kjNo">'+(i+1)+'</b>', chk='<i class="kjChk"></i>';
      if(!ks){ const AW=pic ? 116 : 128, Rm=this.room(), wmin=Math.max(young?(Rm?32:24):(Rm?28:20), Math.min(AW, x.en.length*(young?(Rm?6:4):(Rm?4.2:2.8))+(young?(Rm?8:6):(Rm?7:5))));   /* (v690) 넉넉하게 = 글자마다 6mm · 4.2mm */ let per=Math.max(1, Math.min(rep, Math.floor(AW*1.15/wmin))); const lines=Math.ceil(rep/per); per=Math.ceil(rep/lines);   /* 한 줄에 고르게 */
        const pOnly=!!(x.x && x.x.p && !x.x.f.length && (!quiz || gr!=="g34"));   /* (v701) 문제로 낼 때도 「품사 ___」(초5-6·중등)는 뜻 밑으로 · 초3-4 「○명사 ○동사 ○형용사」는 넓어서 줄에 */   /* (v700) 품사만 있고 바뀌는 꼴이 없는 낱말(초3-4 형용사 등) = 아래 줄이 칩 하나에 빈 줄이었음 → 칩을 뜻 밑으로 · 줄 없앰(카드 낮아짐) */
        const cw=(AW/per).toFixed(1), L=[]; let k=0; for(let l=0;l<lines;l++){ const row=[]; for(let j=0;j<per && k<rep;j++,k++) row.push(k===0 && tr ? x.en : ""); L.push(strip(row, row.length<per ? (AW/row.length).toFixed(1) : cw)); }   /* (v700) 긴 단어 둘째 줄(칸이 적음)도 끝까지 — 오른쪽 한 칸이 비던 것 */
        fitTx(add('<div class="kjB'+(pic?' pic':'')+'">'+no+(pic?'<span class="kjPic">'+(x.emo?emoHtml(x.emo):'')+'</span>':'')+'<div class="kjW"><b'+(String(x.en).replace(/\s.*/,"").length>=13 ? ' class="xl"' : String(x.en).replace(/\s.*/,"").length>=10 ? ' class="lg"' : '')+'>'+E(x.en)+'</b><small>'+E(x.ko)+'</small>'+(pOnly ? (quiz ? '<span class="kjPos q in">품사 <u></u></span>' : '<span class="kjPos in '+({"명사":"n","동사":"v","형용사":"a"}[x.x.p]||'')+'">'+x.x.p+'</span>') : '')+'</div><div class="kjS">'+L.join('')+'</div>'+chk+(x.x && !pOnly ? this.kjWxHtml(x.x, gr, quiz) : '')+'</div>')); return; }
      const two=x.en.length>(young?(this.room()?30:46):(this.room()?48:72)), L=[], tg=(h, g)=>h.replace('<div class="kjStrip">', '<div class="kjStrip" data-g="'+g+'">');   /* (v690) 넉넉하게 = 긴 문장은 두 줄에 · (v701) data-g = 한 번 쓰는 묶음(긴 문장은 두 줄이 한 묶음) */
      if(tr) L.push(tg(strip([x.en]), 0)); for(let k=0;k<rep*(two?2:1);k++) L.push(tg(strip([""]), 1+Math.floor(k/(two?2:1))));
      fitTx(addS('<div class="kjB s">'+no+'<div class="kjSt">'+(x.g && gm!=="off" ? this.kjGram(x, gr, quiz) : '<p>'+E(x.en)+'</p>')+'<small>'+E(x.ko)+'</small><div class="kjS">'+L.join('')+'</div></div>'+chk+'</div>', x, i)); });
    /* (v700) QA: 마지막 쪽에 단어 1~2개만 넘어가 종이 한 장을 더 쓰던 것(학원용은 아래 여백이 커서 더 자주) → 카드 사이를 조금 좁혀 한 쪽 줄여 봄 · 안 줄면 원래대로 */
    /* (v701) 쪽 수가 가장 적은 모양을 고름: 카드 사이 좁히기(on) × 문장 카드 쪼개기(rx 0 = 「문장 + 한 번」까지 남김 · 1 = 「문장 + 흐린 글씨」만 남겨도 됨)
       — v700 의 「마지막 쪽에 1~2개면 좁혀 보기」를 넓힘 · 옵션 훑기에서 쪼개기 방식에 따라 쪽 수가 갈렸음(2번씩 12↔13쪽 · 5번씩 24↔22쪽) */
    if(!T && pages.length>1){ const V = ks ? (tr ? [{on:0,rx:0},{on:0,rx:1},{on:1,rx:0},{on:1,rx:1}] : [{on:0,rx:0},{on:1,rx:0}]) : [{on:0},{on:1}];
      const sc=(v, n)=>n*10+(v.on?2:0)+(v.rx?0:1);   /* 쪽 수가 같으면: 좁히기는 안 함 · 쪼개기는 함(빈 자리가 중간 쪽 대신 마지막 쪽으로) */
      let best={v:V[0], s:sc(V[0], pages.length)}; V.slice(1).forEach(v=>{ const k=sc(v, this.kjRender(Object.assign({probe:1}, v))); if(k<best.s) best={v, s:k}; });
      this.kjRender(Object.assign({}, best.v)); return; }
    if(T && T.probe) return pages.length;
    /* (v582) 📐 문제로 냈으면 맨 뒤에 답안지 */
    if(quiz && !ks && items.some(x=>x.x && x.x.f.length)){ const pg=document.createElement("section"); pg.className="pp kj key"+(young?"":" big"); kHd='<header class="kjHd sm"><b>📗 답안지 — '+E(ttl)+'</b><span>'+E(this.rng(c))+'</span></header>'; pg.innerHTML=kHd+'<div class="kjBody"></div><footer class="ppFt"></footer>'; W.appendChild(pg); pages.push(pg); body=pg.querySelector(".kjBody");
      items.forEach((x,i)=>{ if(x.x && (x.x.f.length || x.x.p)) add('<div class="kjK"><b class="kjNo">'+(i+1)+'</b><div><span><b style="color:#1d1b26">'+E(x.en)+'</b></span>'+(x.x.p?'<em>'+x.x.p+'</em>':'')+x.x.f.map(f=>'<span><b class="kjKl">'+f[0]+'</b> '+E(f[1])+'</span>').join('')+'</div></div>'); }); }
    if(quiz && items.some(x=>x.g)){ const pg=document.createElement("section"); pg.className="pp kj key"+(young?"":" big"); kHd='<header class="kjHd sm"><b>📗 답안지 — '+E(ttl)+'</b><span>'+E(this.rng(c))+'</span></header>'; pg.innerHTML=kHd+'<div class="kjBody"></div><footer class="ppFt"></footer>'; W.appendChild(pg); pages.push(pg); body=pg.querySelector(".kjBody");
      items.forEach((x,i)=>{ if(x.g) add('<div class="kjK"><b class="kjNo">'+(i+1)+'</b><div>'+this.kjKey(x, gr)+'</div></div>'); }); }
    pages.forEach((p,i)=>{ p.querySelector(".ppFt").textContent=(i+1)+" / "+pages.length; });
    W.parentNode.scrollTop=top;
    const ng=items.filter(x=>x.g).length, nw=items.filter(x=>x.x && x.x.f.length).length;
    I.textContent="✏️ "+(ks?"문장 따라쓰기":"단어 따라쓰기")+(!ks && gm!=="off" ? " · 📐 품사·변화형 "+nw+"단어" : "")+(ks && gm!=="off" ? (this.SVA ? " · 📐 문법 "+ng+"문장"+(ng<items.length?" (나머지 "+(items.length-ng)+"문장은 문법 표시 없음)":"") : " · 📐 문법 자료 받는 중…") : "")+" · "+items.length+(ks?"문장":"단어")+" × "+rep+"번 · "+pages.length+"쪽"+(ks && miss ? " · 예문이 없는 단어 "+miss+"개는 뺐어요" : "")+(all.length>items.length && !ks ? " · 범위 단어 "+all.length+"개 중 앞 "+items.length+"개 (🔀 = 섞어서)" : "")+(c.all && items.length>=c.n && all.length>c.n ? " · ⚠️ 한 번에 "+c.n+"개까지예요 — 범위를 나눠서 더 뽑아요" : "")+(this._kjMix?" · 🔀 섞음":" · 범위 순서대로");
    this.fit(); },
  render(){ const W=$("ppWrap"); if(!W) return; const c=this.c, B=this.B, I=$("ppInfo"), top=W.parentNode.scrollTop; W.innerHTML="";
    this.unfit(W);   /* (v577) 사용자 사진: 아이폰에서 만든 시험지 1쪽이 반만 차고 아래가 텅 빔 — 화면 맞춤(zoom)을 건 채로 「넘치나?」를 재면 사파리는 높이를 줄여서 알려 줘서 일찍 다음 쪽으로 넘김 → 쪽 나누기는 zoom 없이 재고 끝나면 다시 맞춤 */
    if(B.pre && !B.total){ const np0=this.prePages(W, c, B); I.textContent=B.info+" · "+np0+"쪽"; this.fit(); return; }   /* (v629) 읽기만 */
    if(B.nw<4){ I.textContent = B.info ? "고른 범위·형식으로 낼 문제가 없어요 — 범위를 넓히거나 형식을 골라 주세요" : "범위에 단어가 너무 적어요 (4개 이상)"; return; }
    if(!B.total && !(B.pre && B.pre.length)){ I.textContent="고른 형식("+((B.warn||[]).join(", ")||"-")+")으로 이 범위에서 낼 문제가 없어요 — 다른 형식을 더 고르거나 범위를 넓혀 주세요"; W.innerHTML='<div class="ppNone">📭 '+this.E(I.textContent)+'</div>'; this.fit(); return; }   /* (v679) 점검: 0문제인데 빈 시험지·빈 답안지가 나왔음 */
    const forms = c.ab ? [{F:"A", secs:this.form(B, this.rnd(this.seed+1))}, {F:"B", secs:this.form(B, this.rnd(this.seed+2))}] : [{F:"", secs:this.form(B, this.rnd(this.seed+1))}];
    let np=0, nk=0; if(B.pre && B.pre.length) np+=this.prePages(W, c, B); forms.forEach(f=>{ np+=this.pages(W, c, f.F, f.secs, B.total).length; }); if(c.key){ nk=this.key(W, c, forms); np+=nk; }
    W.parentNode.scrollTop=top;
    if(c.bk){ const o=c.out||"all"; I.textContent="문제를 누르면 🔄 다른 문제로 바꿀 수 있어요 · "+B.info+" · 시험지 "+(np-nk)+"쪽"+(nk ? " + 답안지 "+nk+"쪽" : "")+(o==="test" ? " · 🖨 시험지만 인쇄" : o==="key" ? " · 🖨 답안지만 인쇄" : ""); this.fit(); return; }
    if(B.info){ I.textContent="문제를 누르면 🔄 다른 문제로 바꿀 수 있어요 · "+B.info+" · "+np+"쪽"; this.fit(); return; }
    I.textContent="문제를 누르면 🔄 다른 문제로 바꿀 수 있어요 · 범위 단어 "+B.nw+"개 · "+B.total+"문제"+(c.ab?" × A·B형":"")+" · "+np+"쪽"+(B.xv?" · 불규칙 동사 "+B.xv+"개는 앞 단계·아래 학년에서 복습으로 넣었어요":"")+(c.all && B.nw>c.n ? " · ⚠️ 한 번에 "+c.n+"개까지예요 — 범위 단어 "+B.nw+"개라 범위를 나눠서 더 뽑아요" : "")+(c.all && B.total<Math.min(B.nw, c.n) ? " · 고른 형식으로 낼 수 있는 단어가 "+B.total+"개예요 (형식을 더 고르면 늘어요)" : "")+(B.total<c.n && !c.all ? (B.nw>=c.n ? " · 고른 형식으로 낼 수 있는 단어가 모자라 "+B.total+"문제만 (형식을 더 고르면 늘어요)" : " · 범위 단어가 모자라 "+B.total+"문제만") : "")+(B.warn.length?" · 이 범위엔 못 내는 형식: "+B.warn.join(", ")+" (그림·예문·대화가 있는 단어가 없어요 — 다른 형식으로 채웠어요)":"");
    this.fit(); },
  /* (v706) 사용자 아이폰 사진: 단어 따라쓰기 미리보기에서 ⑧⑨·⑰⑱번이 쪽 아래로 숨음 (시험지도) — 화면 맞춤을 zoom 으로 하면 작아진 글씨를 브라우저가 「최소 글씨 크기」로 키워서(사파리 9px · 크롬 6px)
     변화형 줄이 두 줄로 바뀌는 등 카드가 길어짐 · 쪽 나누기는 zoom 없이(인쇄·PDF 와 같게) 재므로 미리보기에서만 아래가 넘쳐 숨었음 (휴대폰 크롬에서도 2쪽이 16mm 넘침)
     → 미리보기는 transform 으로 그림만 줄임 (글줄·쪽 나누기는 인쇄와 똑같음) · 줄어든 만큼 아래 빈 스크롤은 margin 으로 당김 */
  fit(){ const W=$("ppWrap"), V=W && W.parentNode; if(!V) return; const mm=96/25.4, z=Math.min(1, (V.clientWidth-24)/(210*mm)); W.style.zoom="";
    if(z>0.995){ W.style.transform=""; W.style.marginBottom=""; V.style.overflowX=""; }
    else { W.style.transformOrigin="0 0"; W.style.transform="scale("+z.toFixed(4)+")"; W.style.marginBottom=(-W.offsetHeight*(1-z)).toFixed(1)+"px"; V.style.overflowX="hidden"; }
    this.settle(); },
  unfit(W){ if(W){ W.style.zoom=""; W.style.transform=""; W.style.marginBottom=""; } },
  /* (v608) 사용자: 「시험지 만들 때 잘리는 게 너무 많음 · 몇 개 넣고 뺄 때마다 줄이 안 맞음」(아이폰 사진: 쪽 아래 문제가 반쯤 잘림)
     원인: 쪽을 나눈 「뒤에」 한글 글꼴 조각(새로 쓰인 글자마다 따로 받음)·그림이 늦게 들어와 글줄이 길어짐 → 이미 나눈 쪽이 넘침
     → 나눈 뒤 0.25·0.9·2·4초에 다시 재 보고(글꼴을 다 받았을 때도) 넘친 단이 있으면 그대로 다시 나눔 (문제는 안 바뀜) */
  over(c){ if(c.scrollHeight>c.clientHeight+1) return true; const l=c.lastElementChild; return !!l && l.getBoundingClientRect().bottom > c.getBoundingClientRect().top+c.clientHeight-4; },
  settle(){ clearTimeout(this._stT); (this._stQ||[]).forEach(clearTimeout); const chk=last=>{ const W=$("ppWrap"); if(!W || !$("paper")) return; const z=W.style.zoom; W.style.zoom="";
      const bad=[...W.querySelectorAll(".ppCol,.kjBody")].some(c=>c.scrollHeight>c.clientHeight+1); W.style.zoom=z;
      if(bad && (this._rfN|0)<5){ this._rfN=(this._rfN|0)+1; if(this.mode==="kw" || this.mode==="ks"){ if(this.c) this.kjRender(); } else if(this.B) this.render(); } else if(last) this._rfN=0; };
    this._stQ=[250, 900, 2000, 4000].map((t,i,a)=>setTimeout(()=>chk(i===a.length-1), t));
    try{ if(document.fonts && !this._fl){ this._fl=1; document.fonts.addEventListener("loadingdone", ()=>{ clearTimeout(this._stT); this._stT=setTimeout(()=>chk(false), 120); }); } }catch(e){} },
  /* (v576) 사용자: 「휴대폰 홈 화면 앱에서 인쇄/PDF 저장이 안 됨」 — 아이폰·아이패드 홈 화면 앱(standalone)은 window.print() 가 아무 일도 안 함
     → 쪽마다 그림으로 찍어(html2canvas, lib/) 우리가 직접 PDF 파일을 만들고 → 📤 공유 창 (프린트 · 파일에 저장 · 카톡) */
  /* (v674) 사용자: PC 크롬으로 인쇄하면 한 장 뽑히고 멈춤 → 「가벼운 PDF」 설정 단추 — 켜면 쪽마다 그림 한 장인 PDF 를 우리가 만들어(아이패드 앱과 같은 길) 새 탭에서 인쇄
     (약한 프린터는 글자·그림 글자·여백 없는 쪽을 처리하다 메모리가 모자라 멈추는 일이 있음 — 그림 PDF 는 프린터가 받기 쉬움) · 기기에 기억 */
  LK:"hyeng_pp_light",
  /* (v690) 📏 넉넉하게 (기본 켜짐 · hyeng_paper.room) */
  room(){ return this.mode!=="kw" && this.pref().room!==false; },   /* (v692) 사용자: 「단어 따라쓰기는 원래 걸로 하자」 → 단어 따라쓰기는 늘 예전 크기 (단추도 숨김) */
  roomBtn(){ const on=this.room(); return '<button class="ppNew ppRm'+(on?' on':'')+'" data-pp="room" title="아이 글씨가 들어가게 쓰는 줄·빈칸·문제 사이를 넓혀요 (쪽 수는 늘어요) · 끄면 예전처럼 촘촘하게">📏 넉넉하게 <b>'+(on?'켜짐':'꺼짐')+'</b></button>'; },
  toggleRoom(){ const on=!this.room(); try{ localStorage.setItem("hyeng_paper", JSON.stringify(Object.assign({}, this.pref(), {room:on}))); }catch(e){}
    document.querySelectorAll("#paper .ppRm").forEach(b=>{ b.classList.toggle("on", on); b.innerHTML='📏 넉넉하게 <b>'+(on?'켜짐':'꺼짐')+'</b>'; }); this.make(); },
  /* (v700) 🖨 인쇄 두 가지 — 사용자: 「프린터가 구려서 버전을 두 개로 · 25문제 시험은 밑단이 종종 잘림」
     🏫 학원 프린터용(기본) = 여백 넉넉(아래 28mm — A4 를 Letter 용지·여백 큰 프린터로 뽑아도 글이 안 잘림) · 색 칠·그림자 없이 가늘게(잉크 적게) · 쪽마다 그림 한 장인 가벼운 PDF 로 인쇄
     🖨 보통 = 예전 모양 그대로 · 브라우저 인쇄. 기기마다 기억(hyeng_pp_ver) — 예전에 가벼운 PDF 를 켜 둔 기기는 학원용으로 시작 */
  VK:"hyeng_pp_ver",
  ver(){ try{ const v=localStorage.getItem(this.VK); if(v==="school" || v==="normal") return v; if(navigator.webdriver && !window.HY_PPVER) return "normal";   /* 자동 시험은 예전 모양(쪽 수·인쇄 길)이 기준 — 학원용은 HY_PPVER 로 */
      return localStorage.getItem(this.LK)==="0" ? "normal" : "school"; }catch(e){ return "school"; } },
  safe(){ return this.ver()==="school"; },
  light(){ return this.safe(); },
  lightBtn(){ const v=this.ver(); return '<span class="ppVer" role="group" aria-label="인쇄 모양"><button class="ppNew'+(v==="school"?' on':'')+'" data-pp="ver" data-v="school" title="여백을 넉넉히 두고 색 없이 가볍게 — 약한 프린터·용지 설정이 달라도 아래가 안 잘려요">🏫 학원 프린터용</button><button class="ppNew'+(v==="normal"?' on':'')+'" data-pp="ver" data-v="normal" title="예전 모양 그대로 · 브라우저 인쇄">🖨 보통</button></span>'; },
  setVer(v){ try{ localStorage.setItem(this.VK, v); localStorage.setItem(this.LK, v==="school"?"1":"0"); }catch(e){} try{ SFX.click(); }catch(e){}
    document.querySelectorAll("#paper .ppVer button").forEach(b=>b.classList.toggle("on", b.dataset.v===v));
    document.querySelectorAll('#paper [data-pp=print]').forEach(b=>{ b.textContent=this.printLabel(); }); this.make();
    try{ hyToast(v==="school" ? "🏫 학원 프린터용 — 여백 넉넉 · 색 없이 · 그림 PDF 로 인쇄" : "🖨 보통 — 예전 모양 · 브라우저 인쇄"); }catch(e){} },
  printLabel(){ return this.pdfMode() ? (this.light() && !this.iosApp() ? '🏫 인쇄용 PDF 만들기' : '📄 PDF 만들기 (인쇄·저장)') : '🖨 인쇄 / PDF 저장'; },
  toggleLight(){ const on=!this.light(); try{ localStorage.setItem(this.LK, on?"1":"0"); }catch(e){} try{ SFX.click(); }catch(e){}
    document.querySelectorAll("#paper .ppLt").forEach(b=>{ b.classList.toggle("on", on); b.innerHTML='🪶 가벼운 PDF <b>'+(on?'켜짐':'꺼짐')+'</b>'; });
    document.querySelectorAll('#paper [data-pp=print]').forEach(b=>{ b.textContent=this.printLabel(); });
    try{ hyToast(on ? "🪶 가벼운 PDF 켜짐 — 인쇄를 누르면 그림 PDF 를 만들어 새 탭에서 인쇄해요" : "🖨 보통 인쇄로 돌아왔어요"); }catch(e){} },
  iosApp(){ try{ const ua=navigator.userAgent||"", ios=/iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints>1); return ios && (navigator.standalone===true || matchMedia("(display-mode: standalone)").matches); }catch(e){ return false; } },
  mob(){ try{ const ua=navigator.userAgent||""; return /Android|iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints>1); }catch(e){ return false; } },
  pdfOpen(){ const u=this._pdfU; if(!u) return; let w=null; try{ w=window.open(u, "_blank"); }catch(e){} if(!w) this.pdfDl(); },
  pdfDl(){ const f=this._pdfF; if(!f) return; const a=document.createElement("a"); a.href=this._pdfU; a.download=f.name; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(), 500); },
  pdfMode(){ try{ if(this.forcePdf || this.light()) return true; const ua=navigator.userAgent||"", ios=/iP(hone|ad|od)/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints>1);
      return ios && (navigator.standalone===true || matchMedia("(display-mode: standalone)").matches); }catch(e){ return false; } },
  h2c(){ return this._h2c || (this._h2c=new Promise((ok, no)=>{ if(window.html2canvas) return ok(window.html2canvas); const sc=document.createElement("script"); sc.src="lib/html2canvas.min.js";
      sc.onload=()=>window.html2canvas ? ok(window.html2canvas) : no(new Error("h2c")); sc.onerror=()=>{ this._h2c=null; no(new Error("load")); }; document.head.appendChild(sc); })); },
  /* JPEG 쪽 그림들 → PDF (A4 · 쪽마다 그림 한 장) */
  pdfBlob(jp, title){ const enc=new TextEncoder(), parts=[], off=[]; let len=0; const put=x=>{ const b=typeof x==="string" ? enc.encode(x) : x; parts.push(b); len+=b.length; };
    const W=595.28, H=841.89, n=jp.length, obj=(i, body)=>{ off[i]=len; put(i+" 0 obj\n"); body(); put("\nendobj\n"); };
    put("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n"); obj(1, ()=>put("<< /Type /Catalog /Pages 2 0 R >>"));
    obj(2, ()=>put("<< /Type /Pages /Count "+n+" /Kids ["+jp.map((x,i)=>(3+i*3)+" 0 R").join(" ")+"] >>"));
    jp.forEach((x,i)=>{ const P=3+i*3, C=P+1, I=P+2, cs="q "+W+" 0 0 "+H+" 0 0 cm /Im0 Do Q";
      obj(P, ()=>put("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+H+"] /Resources << /XObject << /Im0 "+I+" 0 R >> >> /Contents "+C+" 0 R >>"));
      obj(C, ()=>{ put("<< /Length "+cs.length+" >>\nstream\n"+cs+"\nendstream"); });
      obj(I, ()=>{ put("<< /Type /XObject /Subtype /Image /Width "+x.w+" /Height "+x.h+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+x.b.length+" >>\nstream\n"); put(x.b); put("\nendstream"); }); });
    /* (v674) 문서 제목(Info) — 새 탭(크롬 PDF 보기) 위쪽에 「Grade 1-2 단어 시험」처럼 보이게 (UTF-16BE) */
    const IN=3+n*3, t=String(title||"HY ENG"); let hx="FEFF"; for(const ch of t){ const c=ch.codePointAt(0); if(c>0xffff){ const v=c-0x10000; hx+=(0xD800+(v>>10)).toString(16).padStart(4,"0")+(0xDC00+(v&0x3ff)).toString(16).padStart(4,"0"); } else hx+=c.toString(16).padStart(4,"0"); }
    obj(IN, ()=>put("<< /Title <"+hx.toUpperCase()+"> /Producer (HY ENG) >>"));
    const N=IN+1, xo=len; let xr="xref\n0 "+N+"\n0000000000 65535 f \n"; for(let i=1;i<N;i++) xr+=String(off[i]).padStart(10,"0")+" 00000 n \n";
    put(xr+"trailer\n<< /Size "+N+" /Root 1 0 R /Info "+IN+" 0 R >>\nstartxref\n"+xo+"\n%%EOF\n"); return new Blob(parts, {type:"application/pdf"}); },
  pdfBox(h){ let o=$("ppPdf"); if(!o){ o=document.createElement("div"); o.id="ppPdf"; $("paper").appendChild(o); } o.innerHTML='<div class="ppPdfC">'+h+'</div>'; return o; },
  /* (v700) 인쇄·PDF 직전 마지막 점검 — 사용자: 「25문제 시험은 밑단이 종종 잘림」
     쪽은 처음에 나누고 4초까지만 다시 재(settle) 봄 → 그 뒤에 글꼴 조각·그림이 늦게 들어와 단이 넘치면(.pp 는 overflow:hidden) 마지막 문제가 반쯤 잘린 채로 인쇄됐음
     → 인쇄·PDF 를 누르면 글꼴·그림을 다 받을 때까지 기다리고(최대 2.5초씩), 넘친 단이 있으면 그 자리에서 다시 나눔 (문제는 그대로 · 최대 3번) */
  bad(){ const W=$("ppWrap"); if(!W) return false; const z=W.style.zoom; W.style.zoom=""; const b=[...W.querySelectorAll(".ppCol,.kjBody")].some(c=>c.scrollHeight>c.clientHeight+1); W.style.zoom=z; return b; },
  async prep(){ const W=$("ppWrap"); if(!W) return true; const wait=(p, ms)=>Promise.race([p, new Promise(r=>setTimeout(r, ms))]);
    for(let k=0;k<4;k++){
      try{ if(document.fonts && document.fonts.ready) await wait(document.fonts.ready, 2500); }catch(e){}
      try{ await wait(Promise.all([...W.querySelectorAll("img")].map(i=>i.complete ? 0 : (i.decode ? i.decode().catch(()=>0) : 0))), 2500); }catch(e){}
      if(!this.bad()) return true; if(k===3) break;
      if(this.mode==="kw" || this.mode==="ks"){ if(this.c) this.kjRender(); } else if(this.B) this.render();
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))); }
    return false; },
  async pdf(){ if(this._pdfBusy) return; const W=$("ppWrap"); if(!W) return; if(!W.querySelector(".pp")) return;
    this._pdfBusy=1; this._pdfF=null; this._pdfStop=0; let host=null;
    /* (v720) 사용자: 「휴대폰에서 따라쓰기 프린트를 누르면 앱이 멈춰」 — 그림 도구(html2canvas)는 쪽마다 문서 전체를 복사하고 복사본의 글꼴·그림을 끝없이 기다림
       → 늦거나 멈춘 글꼴 요청(휴대폰 망)이 하나만 있어도 「쪽 확인 중…」에서 영영 멈추고 다시 눌러도 안 됨(_pdfBusy)
       → ① 복사는 <head> + 이 쪽까지 가는 길만(ignoreElements) ② 도구 쪽 기다림 3초(lib 고침) ③ 한 쪽 25초 넘으면 그만 + 「보통 인쇄」 ④ 만드는 중 「그만」 단추 */
    const T0=(p, ms)=>Promise.race([p, new Promise((_, no)=>setTimeout(()=>no(new Error("시간 초과")), ms))]);
    try{ this.pdfBox('<b>📄 PDF 만드는 중…</b><p id="ppPdfN">쪽 확인 중…</p><button class="ppNew" data-pp="pdfStop">✕ 그만</button>'); await this.prep(); if(this._pdfStop) throw new Error("stop"); const out=this.mode==="bk" && this.c ? (this.c.out||"all") : "all", pg=[...W.querySelectorAll(".pp")].filter(p=>out==="all" || (out==="key")===p.classList.contains("key")); if(!pg.length) throw new Error("빈 쪽");   /* (v710) 시험지만 · 답안지만 */ const h2c=await this.h2c();
      host=document.createElement("div"); host.className="ppWrap ppShot"; $("paper").appendChild(host); const jp=[];
      for(let i=0;i<pg.length;i++){ const c=pg[i].cloneNode(true); c.querySelectorAll(".ppSwap").forEach(x=>x.remove()); c.querySelectorAll(".ppQ.sel").forEach(x=>x.classList.remove("sel")); host.innerHTML=""; host.appendChild(c);
        const H=host, cv=await T0(h2c(c, {scale:1.6, backgroundColor:"#ffffff", useCORS:true, logging:false, scrollX:0, scrollY:0, windowWidth:Math.max(innerWidth, 900),
          ignoreElements:el=>!(el===document.documentElement || el===document.body || el.contains(H) || H.contains(el) || (el.closest && el.closest("head")))}), window.HY_PDF_TO||25000);
        if(this._pdfStop) throw new Error("stop");
        const u=cv.toDataURL("image/jpeg", this.mode==="bk" ? 0.8 : 0.9),   /* (v710) 책 시험(쪽이 많음) = 조금 더 가볍게 */ bin=atob(u.slice(u.indexOf(",")+1)), b=new Uint8Array(bin.length); for(let k=0;k<bin.length;k++) b[k]=bin.charCodeAt(k);
        jp.push({w:cv.width, h:cv.height, b}); cv.width=cv.height=0; const t=$("ppPdfN"); if(t) t.textContent=(i+1)+" / "+pg.length+"쪽"; await new Promise(r=>setTimeout(r, 30)); }
      const c=this.mode==="bk" && this.c ? this.c : this.cfg(), nm=String((c.title || c.ttlT || (l=>/단어( \d)?$/.test(l) ? l+" 시험" : l+" 단어 시험")(Study.label(c.set)))+(out==="key" ? " 답안지" : "")).replace(/[\\/:*?"<>|]+/g," ").replace(/\s+/g," ").trim().slice(0,40) || "시험지";
      const bl=this.pdfBlob(jp, nm); this._pdfF=new File([bl], nm+".pdf", {type:"application/pdf"}); this._pdfU && URL.revokeObjectURL(this._pdfU); this._pdfU=URL.createObjectURL(bl);
      if(this.iosApp() || this.mob()) this.pdfBox('<b>✅ PDF 완성 · '+pg.length+'쪽</b><p>아래를 누르면 📤 공유 창이 떠요 — 「프린트」 · 「파일에 저장」 · 카톡으로 보내기</p><button class="ppGo" data-pp="pdfShare">📤 공유 · 인쇄 · 저장</button>'+(this.iosApp() ? '' : '<button class="ppNew" data-pp="pdfDl" style="margin-bottom:8px">💾 PDF 파일로 받기</button>')+'<button class="ppNew" data-pp="pdfX">닫기</button>');   /* (v720) 휴대폰(안드로이드·아이폰) = 공유 창 — 갤럭시 크롬은 새 탭에서 PDF 를 못 보여 줌 */
      else this.pdfBox('<b>✅ 인쇄용 PDF 완성 · '+pg.length+'쪽</b><p>「인쇄 창 열기」를 누르면 새 탭에 PDF 가 열려요 — 거기서 🖨 인쇄를 눌러요</p><p class="ppTip">💡 인쇄 창에서 <b>용지 A4</b>인지 확인 · 그래도 아래가 잘리면 <b>배율 「맞춤」</b>(페이지·용지에 맞추기)으로</p><button class="ppGo" data-pp="pdfOpen">🖨 인쇄 창 열기</button><button class="ppNew" data-pp="pdfDl" style="margin-bottom:8px">💾 PDF 파일로 받기</button><button class="ppNew" data-pp="pdfX">닫기</button>');   /* (v674) PC = 새 탭(크롬 PDF 보기)에서 인쇄 · 내려받기 */
    }catch(e){ const m=e && e.message; if(m==="stop"){ const o=$("ppPdf"); if(o) o.remove(); }
      else this.pdfBox('<b>⚠️ PDF 를 못 만들었어요</b><p>'+(m==="시간 초과" ? '이 기기에서 그림 PDF 가 너무 오래 걸려요 — 「🖨 보통 인쇄」로 해 보세요' : '인터넷을 확인하고 다시 눌러 주세요')+(m ? ' <small>('+this.E(String(m).slice(0,40))+')</small>' : '')+'</p><button class="ppGo" data-pp="pdfPlain">🖨 보통 인쇄</button><button class="ppNew" data-pp="pdfX">닫기</button>'); }
    finally{ if(host) host.remove(); this._pdfBusy=0; } },
  pdfStop(){ this._pdfStop=1; const t=$("ppPdfN"); if(t) t.textContent="그만두는 중…"; const b=document.querySelector('#ppPdf [data-pp=pdfStop]'); if(b) b.disabled=true; },
  pdfPlain(){ const o=$("ppPdf"); if(o) o.remove(); this.print(); },   /* (v720) 그림 PDF 가 안 될 때 브라우저 인쇄로 한 번 (설정은 그대로) */
  pdfShare(){ const f=this._pdfF; if(!f) return; try{ if(navigator.canShare && navigator.canShare({files:[f]})){ navigator.share({files:[f], title:f.name}).catch(()=>{}); return; } }catch(e){}
    const a=document.createElement("a"); a.href=this._pdfU; a.download=f.name; a.target="_blank"; document.body.appendChild(a); a.click(); setTimeout(()=>a.remove(), 500); },
  print(){ const W=$("ppWrap"); if(!W) return; if(!this._prepd && ((document.fonts && document.fonts.status!=="loaded") || this.bad())){ this._prepd=1; try{ hyToast("🖨 쪽을 다시 맞추는 중…"); }catch(e){} this.prep().then(()=>{ this.print(); this._prepd=0; }); return; }   /* (v700) 넘친 단 = 다시 나눈 뒤 인쇄 */
    const z=W.style.zoom, out=this.mode==="bk" && this.c ? (this.c.out||"all") : "all"; W.style.zoom=""; document.body.classList.add("ppPrint"); document.body.classList.toggle("ppOutT", out==="test"); document.body.classList.toggle("ppOutK", out==="key");
    const done=()=>{ document.body.classList.remove("ppPrint", "ppOutT", "ppOutK"); W.style.zoom=z; removeEventListener("afterprint", done); };
    addEventListener("afterprint", done); setTimeout(()=>{ try{ window.print(); }catch(e){ done(); } }, 60); setTimeout(()=>{ if(document.body.classList.contains("ppPrint") && !matchMedia("print").matches) done(); }, 60000); }
};
/* ══ (v629) 🖨 💬 생활영어 · 📒 문법 시험지 — 사용자: 「프린트해서 쓸 수 있게 만드는 걸 개선」 (생활영어 · 문법 · 기존 시험지 셋 다)
   같은 시험지 창(📝 시험지 옆 모드) · 같은 A4 쪽 나누기·A형/B형·답안지·🔄 바꾸기·인쇄/PDF 를 그대로 씀 (B.S 섹션 → pages · key)
   📖 대화문·규칙 정리 = 문제 앞 「읽기 쪽」 (prePages) · 유치원 = 듣고 그림 고르기(답안지에 선생님이 읽을 말) ══ */
Object.assign(Paper.T, {
  lfr:["친구의 말에 알맞은 대답을 고르세요.", "대답 고르기", 2], lfs:["그림과 상황을 보고 알맞은 말을 고르세요.", "상황 보고 고르기", 2],
  lff:["빈칸에 알맞은 말을 고르세요.", "빈칸", 2], lfo:["대화가 이어지도록 ( ) 안에 순서대로 번호를 쓰세요.", "대화 순서", 2],
  lfk:["영어 문장의 뜻을 우리말로 쓰세요.", "뜻 쓰기", 2], lfp:["선생님이 읽어 주는 말을 듣고 알맞은 그림을 고르세요.", "듣고 그림 고르기", 2],
  gpk:["빈칸에 알맞은 말을 고르세요.", "고르기", 2], gox:["문장이 바르면 O, 틀리면 X 를 고르세요.", "O X", 2],
  gfx:["틀린 곳 하나를 찾아 바르게 고쳐 쓰세요.", "고쳐 쓰기", 2], god:["낱말을 바르게 늘어놓아 문장을 쓰세요.", "순서대로 쓰기", 2]
});
Object.assign(Paper, {
  LF_TY:[["lfd","📖 대화문"],["lfdk","📖 대화문 (해석 쓰기 칸)"],["lfp","듣고 그림 고르기"],["lfr","대답 고르기"],["lfs","상황 보고 고르기"],["lff","빈칸"],["lfo","대화 순서"],["lfk","뜻 쓰기"]],
  LF_DEF:{k:["lfd","lfp","lfs"], g12:["lfd","lfr","lfs","lff"], g34:["lfd","lfr","lfs","lff","lfo"], g56:["lfd","lfr","lfs","lff","lfo","lfk"]},
  GM_TY:[["gmr","📖 규칙 정리"],["gpk","고르기"],["gox","O X"],["gfx","고쳐 쓰기"],["god","순서대로 쓰기"]],
  GM_DEF:{g34:["gmr","gpk","gox","gfx","god"], g56:["gmr","gpk","gox","gfx","god"], mid:["gmr","gpk"]},
  LV_NM:{k:"🧸 유치원", g12:"🍎 Grade 1-2", g34:"🎒 Grade 3-4", g56:"🧭 Grade 5-6"},
  GB_NM:{g34:"🎒 Grade 3-4", g56:"🧭 Grade 5-6", mid:"🏫 중등"},
  isX(){ return this.mode==="lf" || this.mode==="gm"; },
  /* 모드마다 보이는 칸 · 형식 고르기 */
  modeUi(){ const d=$("paper"); if(!d) return; const lf=this.mode==="lf", gm=this.mode==="gm", P=this.pref(), bk=this.mode==="bk";
    d.classList.toggle("ppLfM", lf); d.classList.toggle("ppGmM", gm); d.classList.toggle("ppBkM", bk);
    if(bk!==!!this._wasBk){ this._wasBk=bk; const ab=$("ppAB"); if(ab) ab.checked = bk ? P.bkAb===true : P.ab!==false; }   /* (v710) 책 시험은 A·B형 기본 끔 (프린터 · 쪽 수 반) — 따로 기억 */
    if(!lf && !gm){ if(this._tys) this._tys(); return; }
    const g = lf ? $("ppLv").value : $("ppGb").value, def = (lf ? this.LF_DEF : this.GM_DEF)[g], ok=(lf ? this.LF_TY : this.GM_TY).map(t=>t[0]), sv=(((P[lf?"lfTy":"gmTy"]||{})[g])||[]).filter(k=>ok.indexOf(k)>=0), on = sv.length ? sv : def;
    $("ppTy").innerHTML=(lf ? this.LF_TY : this.GM_TY).filter(t=>!(lf && t[0]==="lfp" && g!=="k") && !(lf && t[0]==="lfo" && /^(k|g12)$/.test(g)) && !(lf && t[0]==="lff" && g==="k") && !(lf && t[0]==="lfr" && g==="k") && !(gm && g==="mid" && /^(gox|gfx|god)$/.test(t[0])))
      .map(t=>'<label class="ppChk'+(/^(lfd|lfdk|gmr)$/.test(t[0])?' rd':'')+'"><input type="checkbox" value="'+t[0]+'"'+(on.indexOf(t[0])>=0?' checked':'')+'>'+t[1]+'</label>').join(''); },
  lfFill(keep){ const s=$("ppLv"); if(!s) return; if(!$("ppLF").options.length) keep=false;   /* 처음엔 자료를 받기 전이라 비어 있음 → 기본 범위(1~3) */ const L=Life.list(s.value), o=L.map((x,i)=>'<option value="'+i+'">'+(i+1)+'. '+this.E(x.t)+'</option>').join(''), f0=keep ? +$("ppLF").value||0 : 0, t0=keep ? +$("ppLT").value||0 : Math.min(L.length-1, 2);
    $("ppLF").innerHTML=o; $("ppLT").innerHTML=o; if(L.length){ $("ppLF").value=Math.min(f0, L.length-1); $("ppLT").value=Math.min(Math.max(t0, f0), L.length-1); } },
  gmTopics(bk){ if(bk==="mid"){ const H=this.HSQ||[], C=GNote.C||{}; return GNote.LV[2][1].filter(k=>["conj","dur","inf"].indexOf(k)<0).concat(["conj","dur","inf"]).filter((k,i,a)=>a.indexOf(k)===i && H.some(x=>x.k===k && (x.lv|0)<=1)).map(k=>({id:k, t:GNote.nm(k), emo:"📒", mid:1, cards:C[k]||[]})); }
    return Gram.list(bk); },
  gmFill(keep){ const s=$("ppGb"); if(!s) return; if(!$("ppGF").options.length) keep=false; const T=this.gmTopics(s.value), o=T.map((g,i)=>'<option value="'+i+'">'+(i+1)+'. '+this.E(g.t)+'</option>').join(''), f0=keep ? +$("ppGF").value||0 : 0, t0=keep ? +$("ppGT").value||0 : Math.min(T.length-1, 1);
    $("ppGF").innerHTML=o; $("ppGT").innerHTML=o; if(T.length){ $("ppGF").value=Math.min(f0, T.length-1); $("ppGT").value=Math.min(Math.max(t0, f0), T.length-1); } },
  xLoad(){ const P=[]; try{ P.push(Life.load()); }catch(e){} try{ P.push(Gram.load()); P.push(GNote.load()); }catch(e){}
    if(!this.HSQ) P.push(fetch("data/hsq.json").then(r=>r.ok?r.json():null).then(j=>{ if(Array.isArray(j)) this.HSQ=j; }).catch(()=>{}));
    return Promise.all(P).catch(()=>{}); },
  xCfg(){ const lf=this.mode==="lf", ty=[...document.querySelectorAll("#paper .ppTy input:checked")].map(x=>x.value), g = lf ? $("ppLv").value : $("ppGb").value,
      f=+(lf ? $("ppLF") : $("ppGF")).value||0, t=Math.max(f, +(lf ? $("ppLT") : $("ppGT")).value||0);
    const c={x:this.mode, g, from:f, to:t, n:this.nSel(), all:this.nAll(), ty, ab:$("ppAB").checked, key:$("ppKey").checked, note:!!(($("ppNote")||{}).checked), title:$("ppTitle").value.trim()};
    const N = lf ? Life.list(g) : this.gmTopics(g), A=N[f], B=N[t], nm=(lf ? this.LV_NM : this.GB_NM)[g]||"";
    c.ttlT = nm+(lf ? " 생활영어" : " 문법")+(ty.some(k=>this.T[k]) ? " 시험" : "");
    c.rngT = nm+" · "+(A ? (f+1)+". "+A.t : "")+(t>f && B ? " ~ "+(t+1)+". "+B.t : "");
    try{ const P0=this.pref(), K=lf ? "lfTy" : "gmTy"; P0[K]=Object.assign({}, P0[K]||{}, {[g]:ty}); P0[lf ? "lfLv" : "gmBk"]=g; P0.mode=this.mode; P0.ab=c.ab; P0.key=c.key; P0.note=c.note; P0.n=c.all?this.ALL:c.n; localStorage.setItem("hyeng_paper", JSON.stringify(P0)); }catch(e){}
    return c; },
  /* ── 생활영어 문제 ── */
  lfQ(k, s, key, R){ const E=x=>this.E(x), i=+String(key).slice(1)||0;
    if(k==="lfr"){ const it=Life.item(s, key); if(!it) return null; return {k, src0:s.id+"|"+key, lab:it.o, ans:it.a, why:it.ko, html:'<div class="ppT"><p><b>A</b>'+E(it.p[1])+'</p><p><b>B</b><u>　　　　　　</u></p></div>'}; }
    if(k==="lfs"){ const it=Life.item(s, key); if(!it) return null; return {k, lab:it.o, ans:it.a, why:"", html:'<div class="ppSc"><span class="ppScE">'+emoHtml(it.pic)+'</span><span class="ppS">'+E(it.sc)+'</span></div>'}; }
    if(k==="lff"){ const it=Life.item(s, "f"); if(!it) return null; return {k, lab:[it.a].concat(it.o.filter(x=>x!==it.a)), ans:it.a, why:it.full, html:'<span class="ppS">'+E(it.s).replace("___", '<u>　　　　</u>')+'</span>'+(it.ko?'<small class="ppKo">'+E(it.ko)+'</small>':'')}; }
    if(k==="lfp"){ const it=Life.item(s, key); if(!it) return null; return {k, po:1, lab:it.o, ans:it.a, why:'🔊 「'+it.en+'」 '+it.ko, html:'<span class="ppSay">🔊 <i>잘 듣고 골라요</i></span>'}; }
    if(k==="lfk"){ const l=s.L[i]; if(!l) return null; return {k, ow:1, key:l[2], why:"", html:'<span class="ppS">'+E(l[1])+'</span>', ln:12}; }
    if(k==="lfo"){ const L=s.L.slice(0, 4); let o=this.sh([0,1,2,3], R); if(o.join()==="0,1,2,3") o=[1,0,3,2];
      return {k, ow:1, nol:1, key:o.map(j=>j+1).join(" - "), why:L.map(l=>l[1]).join(" / "), html:'<ul class="ppOrd">'+o.map(j=>'<li><span class="ppBx">(　)</span><b>'+(L[j][0]==="a" ? "A" : "B")+'</b>'+E(L[j][1])+'</li>').join('')+'</ul>'}; }
    return null; },
  lfBuild(c){ const L=Life.list(c.g).slice(c.from, c.to+1), R=this.rnd(this.seed), qT=c.ty.filter(k=>this.T[k]), S=[], warn=[], C={};
    qT.forEach(k=>{ C[k]=[]; L.forEach(s=>{ const rk=[]; s.L.forEach((l,i)=>{ if(i && l[0]==="b" && s.L[i-1][0]==="a") rk.push("r"+i); });
        if(k==="lfr") rk.forEach(x=>C[k].push([s, x]));
        if(k==="lfs") s.say.forEach((y,j)=>C[k].push([s, "s"+j]));
        if(k==="lff" && s.fb) C[k].push([s, "f"]);
        if(k==="lfo" && s.L.length>=4) C[k].push([s, "o"]);
        if(k==="lfk") s.L.forEach((l,i)=>{ if(l[1].split(" ").length>=3) C[k].push([s, "k"+i]); });
        if(k==="lfp") s.L.forEach((l,i)=>{ if(l[3]) C[k].push([s, "p"+i]); }); }); C[k]=this.sh(C[k], R); });
    const G={}; qT.forEach(k=>G[k]=[]); let left=c.n, moved=true;   /* 형식마다 돌아가며 하나씩 */
    while(left>0 && moved){ moved=false; qT.forEach(k=>{ if(left>0 && C[k].length){ G[k].push(C[k].shift()); left--; moved=true; } }); }
    qT.forEach(k=>{ const qs=G[k].map(x=>this.lfQ(k, x[0], x[1], R)).filter(Boolean); if(qs.length) S.push({k, qs}); else warn.push(this.T[k][1]); });
    const kd = c.ty.indexOf("lfdk")>=0, rd = kd || c.ty.indexOf("lfd")>=0;
    const pre = rd ? L.map((s,i)=>this.lfRead(s, c.from+i+1, kd)) : [];
    const swap=(si, qi)=>{ const sec=S[si]; const x=sec && C[sec.k].shift(); if(!x) return false; const q=this.lfQ(sec.k, x[0], x[1], R); if(!q) return false; sec.qs[qi]=q; return true; };
    const total=S.reduce((a,x)=>a+x.qs.length, 0);
    return {S, warn, swap, total, nw:Math.max(total, pre.length ? 4 : 0), xv:0, pre, preT:"📖 대화문"+(kd ? " — 우리말 뜻을 써 보세요" : ""),
      info:L.length+"개 상황 · "+(pre.length ? "대화문 · " : "")+total+"문제"+(c.ab && total ? " × A·B형" : "")+(warn.length ? " · 이 범위엔 못 내는 형식: "+warn.join(", ") : "")}; },
  lfRead(s, no, kd){ const E=x=>this.E(x), who=l=>l[0]==="a" ? "A" : "B";
    return '<div class="ppRd"><h5><b>'+no+'</b>'+emoHtml(s.emo)+' '+E(s.t)+'<small>'+E(s.sc)+'</small></h5><ul class="ppDl">'+s.L.map(l=>'<li><b>'+who(l)+'</b><span>'+E(l[1])+(kd ? '<span class="ppLine" style="--n:14"></span>' : '<small>'+E(l[2])+'</small>')+'</span></li>').join('')+'</ul></div>'; },
  /* ── 문법 문제 ── */
  gmQ(k, q, g){ const E=x=>this.E(x), ko=q.ko ? '<small class="ppKo">'+E(q.ko)+'</small>' : '';
    const dash=x=>x==="-" ? "(아무것도 안 씀)" : x;   /* 문법 데이터의 「-」 = 빈칸에 아무것도 안 들어감 */
    if(k==="gpk") return {k, lab:q.o.map(dash), ans:dash(q.a), why:(g.t ? "["+g.t+"] " : "")+(q.w||""), html:'<span class="ppS">'+E(q.s).replace("___", '<u>　　　　</u>')+'</span>'+ko};
    if(k==="gox") return {k, fix:1, lab:["O","X"], ans:q.ok ? "O" : "X", why:q.ok ? "" : "→ "+(q.fix||""), html:'<span class="ppS">'+E(q.s)+'</span>'+ko};
    if(k==="gfx") return {k, wr:1, toks:q.s.split(" "), ko:q.ko||"", key:q.bad+" → "+q.a, why:q.w||""};
    if(k==="god"){ const R=this.rnd(this.seed+q.w.length*7), base=q.w.map((x,i)=>{ x=x.replace(/[.!?]$/,""); return i===0 && !/^(I|I'm|I'll|I'd|Mina|Minsu|Jiho|Tom|Amy|Mr|Mrs|Ms|Korea|Seoul|Busan|Jeju)\b/.test(x) ? x.charAt(0).toLowerCase()+x.slice(1) : x; });   /* 첫 낱말 대문자로 답을 알려 주지 않게 */ let w=this.sh(base, R); for(let t=0;t<5 && w.join(" ")===base.join(" ");t++) w=this.sh(base, R);
      return {k, ow:1, key:q.w.join(" "), why:"", html:'<span class="ppWd">'+w.map(x=>'<i>'+E(x)+'</i>').join(' / ')+'</span>'+ko, ln:16}; }
    return null; },
  gmBuild(c){ const T=this.gmTopics(c.g).slice(c.from, c.to+1), R=this.rnd(this.seed), qT=c.ty.filter(k=>this.T[k]), S=[], warn=[], C={}, KK={gpk:"pick", gox:"ox", gfx:"fix", god:"order"};
    const qsOf = g => g.mid ? (this.HSQ||[]).filter(x=>x.k===g.id && (x.lv|0)<=1 && !x.sh && String(x.s||"").split("___").length===2 && Array.isArray(x.o) && x.o.length>=2).map(x=>({k:"pick", s:x.s, o:x.o.slice(0,4), a:x.o[0], ko:x.ko||"", w:x.why||""})) : (g.qs||[]);
    qT.forEach(k=>{ C[k]=[]; T.forEach(g=>qsOf(g).forEach(q=>{ if(q.k===KK[k] && !(k==="god" && (q.w||[]).length>9)) C[k].push([g, q]); })); C[k]=this.sh(C[k], R); });
    const G={}; qT.forEach(k=>G[k]=[]); let left=c.n, moved=true;
    while(left>0 && moved){ moved=false; qT.forEach(k=>{ if(left>0 && C[k].length){ G[k].push(C[k].shift()); left--; moved=true; } }); }
    qT.forEach(k=>{ const qs=G[k].map(x=>this.gmQ(k, x[1], x[0])).filter(Boolean); if(qs.length) S.push({k, qs}); else warn.push(this.T[k][1]); });
    const used=new Set(); qT.forEach(k=>G[k].forEach(x=>used.add(x[1])));   /* (v700) 규칙 정리의 「틀리기 쉬운 것」은 시험에 나온 문제와 겹치지 않게 */
    const rd=c.ty.indexOf("gmr")>=0, pre = rd ? T.map(g=>this.gmRead(g, used)).filter(Boolean) : [];
    const swap=(si, qi)=>{ const sec=S[si]; const x=sec && C[sec.k].shift(); if(!x) return false; sec.qs[qi]=this.gmQ(sec.k, x[1], x[0]); return !!sec.qs[qi]; };
    const total=S.reduce((a,x)=>a+x.qs.length, 0);
    return {S, warn, swap, total, nw:Math.max(total, pre.length ? 4 : 0), xv:0, pre, preT:"📖 규칙 정리",
      info:T.length+"개 문법 · "+(pre.length ? "규칙 정리 · " : "")+total+"문제"+(c.ab && total ? " × A·B형" : "")+(warn.length ? " · 이 범위엔 못 내는 형식: "+warn.join(", ") : "")}; },
  /* (v700) 사용자: 「문법도 조금 더 내용 있게」 — 규칙 정리에 예문 3개까지 · ⚠️ 틀리기 쉬운 것(✗ → ✓ + 까닭, 시험에 낸 문제는 빼고) · ✍️ 따라 써 보기 한 줄 */
  /* (v753) 0-2c: 몸은 첫 화면 Gram.mis (문법 화면도 씀 · 시험지는 필요할 때만 받으므로) */
  gmMis(g, used){ return Gram.mis(g, used); },
  gmRead(g, used){ const E=x=>this.E(x), cards=(g.cards||[]).filter(x=>x && x.k==="rule" && x.h); if(!cards.length) return null;
    const hl=s=>E(s).replace(/\{([^}]*)\}/g, '<b class="hl">$1</b>'), R=this.rnd(this.seed+String(g.id||g.t).length);
    const mis=this.sh(this.gmMis(g, used), R).slice(0, 2);
    const ex1=(()=>{ for(const cd of cards) for(const x of (cd.ex||[])){ const t=String(x[2]||"").replace(/[{}]/g,""); if(/\s/.test(t) && t.length<=40) return t; } return ""; })();
    return '<div class="ppRd gm"><h5>'+emoHtml(g.emo||"📒")+' '+E(g.t)+(g.sub?'<small>'+E(g.sub)+'</small>':'')+'</h5>'+cards.map(cd=>'<div class="ppRule"><b>'+E(cd.h)+'</b>'+(cd.p?'<p>'+E(cd.p)+'</p>':'')
      +'<ul>'+(cd.ex||[]).slice(0, 3).map(x=>'<li>'+hl(x[2])+(x[3]?'<small>'+E(x[3])+'</small>':'')+'</li>').join('')+'</ul></div>').join('')
      +(mis.length ? '<div class="ppMis"><b>⚠️ 이렇게 틀리기 쉬워요</b>'+mis.map(m=>'<p><s>'+E(m.bad)+'</s> → <em>'+E(m.good)+'</em>'+(m.why?'<small>'+E(m.why)+'</small>':'')+'</p>').join('')+'</div>' : '')
      +(ex1 ? '<div class="ppTry"><b>✍️ 따라 써 보기</b><i>'+E(ex1)+'</i><span class="ppLine"></span></div>' : '')+'</div>'; },
  /* 읽기 쪽 — 2단 · 넘치면 다음 단·쪽 (문제 쪽과 같은 재기) */
  prePages(W, c, B){ const pages=[]; let cols=null, ci=0;
    const newPage=()=>{ const p=document.createElement("section"); p.className="pp rd"; p.innerHTML='<header class="ppHd sm"><b>'+this.E(B.preT)+'</b><small>'+this.E(c.rngT||"")+'</small></header><div class="ppBody"><div class="ppCol"></div><div class="ppCol"></div></div><footer class="ppFt"></footer>';
      W.appendChild(p); pages.push(p); cols=[...p.querySelectorAll(".ppCol")]; ci=0; };
    newPage();
    B.pre.forEach(h=>{ const t=document.createElement("div"); t.innerHTML=h; const el=t.firstChild; cols[ci].appendChild(el);
      if(this.over(cols[ci]) && cols[ci].children.length>1){ el.remove(); if(ci===0) ci=1; else newPage(); cols[ci].appendChild(el); } });
    pages.forEach((p,i)=>{ p.querySelector(".ppFt").textContent=B.preT.replace(/ — .*/,"")+(pages.length>1 ? " · "+(i+1)+" / "+pages.length : ""); });
    return pages.length; }
});
/* ══ (v710) 📕 책 전체 시험 — 사용자: 「책 끝날 때 볼 시험지 (예: 초5-6 리딩 2권 전체) · 지금 시험지는 Stage 몇~몇」 「스토리형 문제도 있어야 해」
   「50문제 100문제 두 개로 A안 B안 · 우리 프린터를 고려해서」
   · 책 전체를 Stage 묶음마다 고르게 (단어를 Stage 돌아가며 뽑음) · Ⅰ 단어 · Ⅱ 문장 · Ⅲ 문법 · Ⅳ 이야기 · 100점 (A안 2점 · B안 1점)
   · Ⅳ 이야기 = 짧은 글 (리딩 1·2·3 = data/rdst.json · 중등 voca = xtra.json st) — 글마다 빈칸 · ⭕❌ 두 개 · 제목/요약 고르기 (+ 생각 쓰기)
   · 프린터: 학원 프린터용(여백 28mm · 색 칠 없이 선만 · 그림 PDF) 그대로 · A·B형은 기본 끔(쪽 수 반) · 「시험지만 / 답안지만」 나눠 인쇄 · 답안지에 Stage별 맞은 수 칸 ══ */
Object.assign(Paper.T, { rd:["다음 글을 읽고 물음에 답하세요.", "이야기", 2] });
Object.assign(Paper, {
  /* 학년마다 [이름, A안 형식, B안 형식, A안 수, B안 수] · st = 이야기 [글 수, 생각 쓰기 수] (A안, B안) — 이야기 = 50/100 에서 Ⅰ~Ⅲ 을 뺀 나머지 · 글이 없거나 모자라면 단어·문장에 나눔
     (v711) G5-6: 글마다 6문제(빈칸 · ⭕❌ 2 · 세부 내용 · 순서 · 제목/요약) 라 Ⅰ~Ⅲ 을 줄임 — A안 16·7·7 + 이야기 20 · B안 32·14·16 + 이야기 38 */
  BK:{ g56:{ p:[["단어",["mean","k2e","wen"],["mean","k2e","wen","syn","opp"],16,32], ["문장",["sent","sent2"],["sent","sent2"],7,14], ["문법",["vform","verb","prep","gx"],["vform","verb","prep","gx","adjc","err"],7,16]], st:[[3,2],[6,2]] },
       mid:{ p:[["단어",["mean","def","wen"],["mean","def","wen","syn","fam"],20,38], ["문장",["sent2","ctx"],["sent2","ctx","idm"],8,16], ["문법",["vform","gx","gram","err"],["vform","vtab","gx","gram","conf","err"],8,20]], st:[[3,2],[6,2]] },
       /* (v712) G3-4 · G1-2 도 이야기 (data/rdst.json elem · basic — Stage 마다 1편) · G3-4 글마다 4문제(빈칸 · O·X 2 · 세부 내용/제목) · G1-2 3문제(빈칸 · O·X 2) + 앞 두 편 생각 쓰기 */
       g34:{ p:[["단어",["mean","k2e","wen"],["mean","k2e","wen","opp"],18,36], ["문장",["sent","talk"],["sent","talk"],9,18], ["문법",["be","pl","prep","gx"],["be","pl","prep","gx","err"],9,20]], st:[[3,2],[6,2]] },
       g12:{ p:[["단어",["pic","mean","k2e","wen"],["pic","mean","k2e","wen","gap"],27,56], ["문장",["sent"],["sent","talk"],12,24]], st:[[3,2],[6,2]] },
       k:{ p:[["단어",["pic","gap"],["pic","gap","scr"],50,100]] } },
  PART:["Ⅰ","Ⅱ","Ⅲ","Ⅳ"],
  bkCfg(){ const set=$("ppSet").value, P=this.pref(), plan=P.bkPlan==="b" ? "b" : "a", L=Study.lessons(set), A=L[0], Z=L[L.length-1];
    const c={set, bk:1, plan, n:plan==="b" ? 100 : 50, pt:plan==="b" ? 1 : 2, from:0, to:Math.max(0, L.length-1), ab:$("ppAB").checked, key:$("ppKey").checked, note:!!(($("ppNote")||{}).checked), title:$("ppTitle").value.trim(), out:(($("ppOut")||{}).value)||"all",
      wsel:(($("ppBkW")||{}).value)==="miss" ? "miss" : "even", grid:!!(($("ppGrid")||{}).checked)};   /* (v711) 단어 고르기 · ✍️ 답 적는 칸 */
    c.ttlT=Study.label(set).replace(/^\S+\s/, "")+" 책 전체 시험";   /* 「🧭 Grade 5-6 · 리딩 2」 → 「Grade 5-6 · 리딩 2 책 전체 시험」 */
    c.rngT=(plan==="b" ? "B안" : "A안")+" · Stage "+(A ? Study.stageNo(set, A.n) : "")+" ~ "+(Z ? Study.stageNo(set, Z.n) : "")+" 전체";
    try{ localStorage.setItem("hyeng_paper", JSON.stringify(Object.assign({}, P, {set, mode:"bk", bkPlan:plan, bkAb:c.ab, key:c.key, note:c.note, bkW:c.wsel, bkGrid:c.grid}))); }catch(e){}
    return c; },
  /* Stage 묶음 — 책의 큰 Stage(1-1·1-2… 의 1)마다 · 12개가 넘으면 이웃끼리 묶어 12개 안쪽 (고학년 단어 50 → 「Stage 1~5」…) */
  bkUnits(set){ const L=Study.lessons(set), U=[], seen={}, uOf=(x,i)=>String(x.wd || (i+1)); L.forEach((x,i)=>{ const u=uOf(x,i); if(!seen[u]){ seen[u]=1; U.push(u); } });
    const sz=Math.max(1, Math.ceil(U.length/12)), band={}, lab=[]; U.forEach((u,i)=>{ const b=Math.floor(i/sz); band[u]=b; if(!lab[b]) lab[b]=[u,u]; lab[b][1]=u; });
    const of={}, ko={}; L.forEach((x,i)=>{ const b=band[uOf(x,i)]; (x.ws||[]).forEach(w=>{ if(w && w.en && of[w.en]==null){ of[w.en]=b; ko[w.en]=w; } }); });
    return {of, band, ko, nm:lab.map(([a,b])=>"Stage "+(a===b ? a : a+"~"+b))}; },
  bkU(q, U){ const w=q && q.w; return w && w.en && U.of[w.en]!=null ? U.of[w.en] : (q && q.u!=null ? q.u : null); },
  /* 이야기 글 — null = 아직 받는 중 (받으면 다시 만듦) */
  bkStories(set, U){ const g=this.gr(set), out=[], has=st=>(st.ws||[]).filter(e=>U.ko[e]).length>=2;   /* 그 책 단어가 둘 이상 들어간 글만 (다른 책 글이 섞이지 않게) */
    if(g!=="mid"){ if(!this.RDST){ if(!this._rdP) this._rdP=loadRd().then(j=>{ this.RDST=j||{}; if($("paper") && this.mode==="bk") this.make(); }); return null; }   /* (v712) 리딩 1·2·3 + G3-4(elem) · G1-2(basic) — 게임 📖 짧은 글과 같은 data/rdst.json */
      const D=this.RDST[set]||{}; Object.keys(D).sort((a,b)=>a-b).forEach(u=>(D[u]||[]).forEach((st,k)=>{ if(U.band[u]!=null && has(st)) out.push({u, b:U.band[u], st, id:set+"-"+u+"-"+k}); })); return out; }
    if(g==="mid"){ let X=null; try{ X=XT.st; }catch(e){} if(!X || !Object.keys(X).length){ try{ loadXt(); }catch(e){} if((this._xtN|0)<10){ this._xtN=(this._xtN|0)+1; clearTimeout(this._xtT); this._xtT=setTimeout(()=>{ if($("paper") && this.mode==="bk") this.make(); }, 700); return null; } return []; }
      const seen={}; Study.lessons(set).forEach((x,i)=>{ const day=String(x.pn||x.n), u=String(x.wd || (i+1)); if(seen[day]) return; seen[day]=1; (X[day]||[]).forEach((st,k)=>{ if(has(st)) out.push({u, b:U.band[u], st, id:"x"+day+"-"+k}); }); }); return out; }
    return []; },
  /* 고르게 n 편 — 책 앞·가운데·뒤에서 (같은 Stage 묶음은 한 편만) */
  bkPick(ST, n, R){ const B={}; ST.forEach(x=>{ (B[x.b]=B[x.b]||[]).push(x); }); const keys=Object.keys(B).sort((a,b)=>a-b), o=R(), out=[];
    if(!keys.length) return out; const m=Math.min(n, keys.length);
    for(let i=0;i<m;i++){ const L=B[keys[Math.min(keys.length-1, Math.floor((i+o)*keys.length/m))]]; const x=L[Math.floor(R()*L.length)]; if(out.indexOf(x)<0) out.push(x); }
    return out; },
  bkPos(en){ try{ const D=DexData.of(en); if(D && D[1]) return String(D[1]).split(/[\s,·/]/)[0]; }catch(e){} const b=BEX[en]; return b && b.p ? String(b.p).split(/[\s,·/]/)[0] : ""; },
  /* 글 하나 → 문제 (빈칸 · ⭕❌ 두 개 · 제목 또는 요약 · (생각 쓰기)) */
  bkStQ(x, i, think, R, U, used){ const st=x.st, E=t=>this.E(t), txt=st.s.map(s=>s[0]).join(" "), qs=[], lv=st.ch ? 1 : st.fr ? 2 : 3; let bl=null;   /* (v712) lv 1 = G1-2 · 2 = G3-4 · 3 = G5-6·중등 */
    const sns=w=>String(w.ko||"").split(/[,·/;]/).map(t=>t.replace(/\(.*?\)|\[.*?\]/g,"").replace(/^~/,"").trim()).filter(Boolean);
    /* 빈칸 — 그 과 단어가 글에 원래 모양 그대로 한 번만 (문장 첫 낱말 X) · 틀린 보기 = 이 책의 같은 품사 다른 단어 (글에 없는 것 · 뜻 안 겹침) */
    const esc=t=>String(t).replace(/[.*+?^${}()|[\]\\]/g,"\\$&"), wOf=tok=>(st.ws||[]).find(e=>U.ko[e] && tok.toLowerCase().indexOf(e.toLowerCase().replace(/e$/,""))===0);
    /* 리딩 1·2·3 = 손으로 고른 빈칸 (rdst.json bl: [글 속 낱말, 문맥에 안 맞는 보기 3]) — 자동으로 고르면 「These cookies are ( ) — delicious · sweet · fresh」처럼 답이 둘이 되던 것 */
    if(st.bl && st.bl.length===4){ const tok=st.bl[0], rx=new RegExp("\\b"+esc(tok)+"\\b"), si=st.s.findIndex(s=>s[0].search(rx)>0);
      if(si>=0){ const en=wOf(tok), w=en ? U.ko[en] : null; bl={si, at:st.s[si][0].search(rx), len:tok.length}; if(en) used[en]=1;
        qs.push({k:"rd", lab:st.bl.slice(), ans:tok, html:'<span class="ppAsk">글의 <b>( ⓐ )</b>에 들어갈 알맞은 말은?</span>', why:tok+(w ? " "+String(w.ko||"").split(",")[0] : "")}); } }
    const shown=[].concat((st.ox||[]).map(o=>o[0]), st.tc||[], st.sm||[]).join(" | ");   /* ⭕❌·제목·요약 글에 나오는 단어는 빈칸으로 안 냄 (답을 알려 줌 — 점검: 「allergy to ( ⓐ )」 + 「Sora had an allergy to pollen」) */
    if(!bl) for(const en of this.sh((st.ws||[]).filter(e=>U.ko[e] && !used[e]), R)){ const rx="\\b"+en.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\\b", all=txt.match(new RegExp(rx, "g")); if(!all || all.length!==1 || new RegExp("\\b"+en.replace(/e$/,"").replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"[a-z]{0,3}\\b", "i").test(shown)) continue;   /* barked·pizzas 같은 모양도 */
      const si=st.s.findIndex(s=>s[0].search(new RegExp(rx))>0); if(si<0) continue;   /* 한 번만 · 문장 첫 낱말이 아닌 곳 */
      const at=st.s[si][0].search(new RegExp(rx)), w=U.ko[en], P=this.bkPos(en), A=sns(w), low=txt.toLowerCase();
      const D=this.sh(Object.keys(U.ko).filter(o=>o!==en && /^[a-z][a-z -]*$/.test(o) && low.indexOf(o.toLowerCase())<0 && (!P || this.bkPos(o)===P) && !sns(U.ko[o]).some(t=>A.indexOf(t)>=0)), R).slice(0, 3);
      if(D.length<3) continue; bl={si, at, len:en.length}; used[en]=1;
      qs.push({k:"rd", lab:[en].concat(D), ans:en, html:'<span class="ppAsk">글의 <b>( ⓐ )</b>에 들어갈 알맞은 단어는? <small>(뜻: '+E(String(w.ko||"").split(",")[0])+')</small></span>', why:en+" "+String(w.ko||"").split(",")[0]}); break; }   /* 손으로 안 고른 글(중등) = 뜻을 같이 줘서 답이 하나만 되게 */
    (st.ox||[]).slice(0, 2).forEach(o=>qs.push({k:"rd", fix:1, oxi:1, lab:["O","X"], ans:o[2] ? "O" : "X", html:E(o[0]), why:o[3] ? "근거 "+o[3]+"번 문장" : ""}));   /* (v711) 보기 줄 대신 문장 끝 O · X */
    /* (v711) 세부 내용 (누가·무엇·어디·몇) — rdst.json wh = [질문, 뜻, 정답, 틀린 보기 3, 근거 문장] · 같은 글 ⭕❌·빈칸 답을 알려 주지 않게 손으로 씀 */
    const wh=()=>st.wh && st.wh.length>=6 && qs.push({k:"rd", lab:st.wh.slice(2, 6), ans:st.wh[2], html:'<span class="ppS">'+E(st.wh[0])+'</span><small class="ppKo">'+E(st.wh[1])+'</small>', why:st.wh[6] ? "근거 "+st.wh[6]+"번 문장" : ""});
    if(lv===3) wh();
    /* (v711) 순서 맞추기 — sq = 일어난 차례대로 [사건, 문장] × 3 → (A)(B)(C) 를 섞어 보여 주고 바른 차례를 고름 (글이 First · Then · After that · Finally 로 쓰여서) */
    if(lv===3 && st.sq && st.sq.length===3){ let ord=this.sh([0,1,2], R); if(ord.join()==="0,1,2") ord=[1,2,0]; const L=["(A)","(B)","(C)"], lb=i=>L[ord.indexOf(i)], ans=[0,1,2].map(lb).join("-");
      const P=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]].map(p=>p.map(lb).join("-")).filter(t=>t!==ans);
      qs.push({k:"rd", lab:[ans].concat(this.sh(P, R).slice(0, 3)), ans, html:'<span class="ppAsk">글에서 일어난 차례대로 바르게 놓은 것은?</span><span class="ppSq">'+ord.map((i,j)=>'<span><b>'+L[j]+'</b> '+E(st.sq[i][0])+'</span>').join('')+'</span>', why:"근거 "+st.sq.map(x=>x[1]).join("·")+"번 문장"}); }
    const tc=()=>st.tc && qs.push({k:"rd", lab:st.tc.slice(), ans:st.tc[0], html:'<span class="ppAsk">이 글의 제목으로 알맞은 것은?</span>', why:st.t && st.t[1] ? st.t[1] : ""}),
      sm=()=>st.sm && qs.push({k:"rd", lab:st.sm.slice(), ans:st.sm[0], html:'<span class="ppAsk">이 글의 내용을 가장 잘 정리한 것은?</span>', why:""});
    if(lv===3){ if(i%2) sm(); else tc(); if(!bl){ if(i%2) tc(); else sm(); } }   /* 빈칸을 못 내면 제목·요약 둘 다 */
    else if(lv===2){ if(i%2) tc(); else wh(); if(!bl){ if(i%2) wh(); else tc(); } }   /* (v712) G3-4 = 세부 내용 · 제목 번갈아 (빈칸을 못 내면 둘 다) · G1-2 = 빈칸 · O·X 만 */
    /* (v712) 생각 쓰기 — G1-2 = 둘 중 하나에 ○ (I like ( cats / dogs ).) · G3-4 = 한 낱말 쓰기 (I like ____ .) */
    const fr=String(st.fr||"").split("___"), F=k=>E((fr[k]||"").trim());
    if(think && st.q && st.ex && lv===1 && st.ch && fr.length===2) qs.push({k:"rd", ow:1, nol:1, key:"(예시) "+st.ex[0]+"  ✔ 하나에 ○ 하면 정답", why:"", html:'<span class="ppS">'+E(st.q[0])+'</span><small class="ppKo">'+E(st.q[1]||"")+' · 하나에 ○</small><span class="ppCh">'+F(0)+' ( <b>'+E(st.ch[0])+'</b> / <b>'+E(st.ch[1])+'</b> ) '+F(1)+'</span>'});
    else if(think && st.q && st.ex && lv===2 && fr.length===2) qs.push({k:"rd", ow:1, nol:1, key:"(예시) "+st.ex[0]+"  ✔ 빈칸에 알맞은 낱말을 쓰면 정답", why:"", html:'<span class="ppS">'+E(st.q[0])+'</span><small class="ppKo">'+E(st.q[1]||"")+'</small><span class="ppThk fr">'+(F(0) ? '<em>'+F(0)+'</em>' : '')+'<i></i>'+(F(1) ? '<em>'+F(1)+'</em>' : '')+'</span>'});
    else if(think && st.q && st.ex) qs.push({k:"rd", ow:1, nol:1, key:"(예시) "+st.ex[0]+"  ✔ I would ~ · because ~ 를 다 쓰면 정답", why:"", html:'<span class="ppS">'+E(st.q[0])+'</span><small class="ppKo">'+E(st.q[1]||"")+'</small><span class="ppThk"><em>I would</em><i></i></span><span class="ppThk"><em>because</em><i></i></span><span class="ppThk"><i></i></span>'});   /* (v711) 아이 글씨 — 3줄 */
    qs.forEach(q=>{ q.u = q.lab && q.ans===(bl && st.s[bl.si][0].substr(bl.at, bl.len)) ? x.b : "rd"; });   /* 빈칸(그 Stage 단어)만 Stage 칸 · 나머지는 「이야기 읽기」 칸 */
    return {qs, bl, lv}; },
  bkPsg(x, no, bl, lab, lv){ const E=t=>this.E(t);   /* (v712) G1-2 = 한 문장씩 한 줄 · 큰 글씨 */
    const body=x.st.s.map((s,i)=>{ const t=s[0], h='<sup>'+(i+1)+'</sup>'+(bl && bl.si===i ? E(t.slice(0, bl.at))+'<u class="bl">( ⓐ )</u>'+E(t.slice(bl.at+bl.len)) : E(t)); return lv===1 ? '<span class="ln">'+h+'</span>' : h; }).join(' ');
    return '<div class="ppRd ppPg'+(lv && lv<3 ? ' l'+lv : '')+'"><h5>📖 '+E(lab)+'</h5><p class="ppPs">'+body+'</p></div>'; },
  bkBuild(c){ const set=c.set, g=this.gr(set), PL=this.BK[g]||this.BK.g34, b=c.plan==="b", R=this.rnd(this.seed+5), U=this.bkUnits(set), used={};
    c.unm=U.nm; Study.ctx(set);
    /* Ⅳ 이야기 먼저 (빈칸 답 단어는 다른 문제에 안 나오게) */
    const want=PL.st ? PL.st[b ? 1 : 0] : null; let ST=[], wait=false;
    if(want){ const r=this.bkStories(set, U); if(r===null) wait=true; else ST=r; }
    const pick = want && !wait ? this.bkPick(ST, want[0], R) : [], stS=pick.map((x,i)=>{ const r=this.bkStQ(x, i, i<want[1], R, U, used); return Object.assign({k:"rd", qs:r.qs, fixQ:1, noSwap:1, pre:this.bkPsg(x, i+1, r.bl, "Stage "+x.u+" 이야기", r.lv)}, r.lv<3 ? {keep:1} : {full:1}); }).filter(s=>s.qs.length);   /* (v711) full = 글 하나 + 그 문제를 한 쪽에 · (v712) 짧은 글(G1-2·G3-4) = keep: 글 + 문제를 한 단에 붙여서 (한 쪽에 두 편) */
    const parts=PL.p.map(p=>({nm:p[0], ty:(b ? p[2] : p[1]).filter(k=>this.T[k] && this.vis(k, set)), n:b ? p[4] : p[3]})), sumP=parts.reduce((a,p)=>a+p.n, 0);
    const stN=stS.reduce((a,s)=>a+s.qs.length, 0), gap=want ? Math.max(0, c.n-sumP-stN) : 0;   /* (v711) 이야기 = 50/100 − Ⅰ~Ⅲ · 글이 없거나 모자라면 그만큼 단어·문장으로 */
    if(gap){ parts[0].n+=Math.ceil(gap/2); (parts[1]||parts[0]).n+=Math.floor(gap/2); }
    /* (v711) 단어 고르기 — 아래 학년 책에도 있는 기초 단어(dog·morning·weather)는 Stage 마다 뒤로 · 「반이 자주 틀린 단어 더」면 그 단어를 먼저(Ⅰ~Ⅲ 의 20%까지) */
    const ez=this.bkEasy(g), MS=c.wsel==="miss" ? this.bkMiss(U) : null, nP=parts.reduce((a,p)=>a+p.n, 0), pri=MS ? MS.list.filter(e=>!used[e]).slice(0, Math.round(nP*.2)) : [];
    Study.ctx(set);
    const S=[], subs=[], warn=[], PN=[]; let rr=0;
    parts.forEach(p=>{ if(!p.ty.length || p.n<=0) return; const B=this.build(Object.assign({}, c, {ty:p.ty, n:p.n, used, rr:{of:U.of, off:rr, ez, pri}})); rr+=p.n;
      B.S.forEach(s=>s.qs.forEach(q=>{ q.u=this.bkU(q, U); })); subs.push({off:S.length, B}); if(B.S.length) PN.push([p.nm, S.length, S.length+B.S.length]); S.push(...B.S); (B.warn||[]).forEach(x=>warn.indexOf(x)<0 && warn.push(x)); });
    if(stS.length){ PN.push(["이야기", S.length, S.length+stS.length]); S.push(...stS); }
    PN.forEach(([nm, a, z], i)=>{ if(!S[a]) return; S[a].part=this.PART[i]+" "+nm; S[a].partN=S.slice(a, z).reduce((t,s)=>t+s.qs.length, 0); });
    const swap=(si, qi)=>{ for(const sb of subs){ if(si>=sb.off && si<sb.off+sb.B.S.length){ const ok=sb.B.swap(si-sb.off, qi); const q=ok && S[si].qs[qi]; if(q) q.u=this.bkU(q, U); return ok; } } return false; };
    const total=S.reduce((a,s)=>a+s.qs.length, 0); c.max=total*c.pt;
    const cnt=PN.map(([nm, a])=>nm+" "+(S[a] ? S[a].partN : 0)).join(" · ");
    return {S, warn, swap, total, nw:Object.keys(U.of).length, xv:0,
      info:(b ? "B안" : "A안")+" "+total+"문제 · "+c.max+"점 (문제마다 "+c.pt+"점) · "+cnt+(stS.length ? " (글 "+stS.length+"편)" : want ? (wait ? " · 📖 이야기 글 받는 중…" : " · 이 책엔 이야기 글이 아직 없어서 단어·문장으로 채웠어요") : "")+(total<c.n ? " · 책 단어가 모자라 "+total+"문제만" : "")+(c.ab ? " · A·B형" : "")
        +(MS ? (!MS.has ? " · 반 오답 기록이 없어요 (관리 → 👥 아이들 → 이번 주에서 🔄 새로고침 뒤 다시)" : " · 반 오답 단어 "+pri.length+"개 먼저") : "")+(c.grid ? " · ✍️ 답 적는 칸" : "")}; },
  /* (v711) 이야기 쪽 — 사용자 시안 「글 하나 + 문제를 한 쪽에」: 새 쪽 · 위 = Ⅳ 머리 + 글(넓게 2단) · 아래 = 문제 두 단(높이를 맞춰 나눔) · 안 들어가면 보통처럼 다음 단·쪽 */
  fullPage(s, si, no, c, newPage, pg, cl, add, KIND, kind){ const T=this.T[s.k], n0=no, n1=no+s.qs.length-1;
    newPage(false); const page=pg(), cols=cl(), top=document.createElement("div"); top.className="ppTop";
    top.innerHTML=(s.part ? '<div class="ppPart"><b>'+s.part+'</b><small>'+s.partN+'문제'+(c.pt ? ' · '+s.partN*c.pt+'점' : '')+'</small></div>' : '')
      +'<h4 class="ppSec"><b>'+String.fromCharCode(65+si)+'</b>'+T[0]+'<small class="ppRg">('+n0+'~'+n1+'번)</small>'+(c.pt ? '<small class="ppPt">각 '+c.pt+'점</small>' : '')+'</h4>'+(s.pre||'');
    page.insertBefore(top, page.querySelector(".ppBody"));
    const els=s.qs.map(q=>{ const h=this.qHtml(s.k, q, no); KIND.push(kind(h)); no++; const t=document.createElement("div"); t.innerHTML=h; const e=t.firstChild; cols[0].appendChild(e); return e; });
    const H=col=>{ const l=col.lastElementChild; return l ? l.offsetTop+l.offsetHeight-col.offsetTop : 0; }; let best=els.length, bv=1e9;
    for(let k=els.length; k>=1; k--){ els.forEach((e,i)=>(i<k ? cols[0] : cols[1]).appendChild(e)); const v=Math.max(H(cols[0]), H(cols[1])); if(v<bv-1){ bv=v; best=k; } }
    els.forEach((e,i)=>(i<best ? cols[0] : cols[1]).appendChild(e));
    if(this.over(cols[0]) || this.over(cols[1])){ const hs=els.map(e=>e.outerHTML); els.forEach(e=>e.remove()); hs.forEach(h=>add(h)); }
    return no; },
  /* (v711) 아래 학년 책 단어 (쉬운 단어 뒤로 보낼 때) */
  bkEasy(g){ const low={g12:["k"], g34:["k","g12"], g56:["k","g12","g34"], mid:["k","g12","g34"]}[g]; if(!low) return null; this._ez=this._ez||{}; if(this._ez[g]) return this._ez[g];
    const o={}; let n=0; try{ this.psets().forEach(s=>{ if(low.indexOf(this.gr(s))<0 || s==="basic2" || s==="elem2") return;   /* (v758) 단어 2 는 새 책이라 위 학년 아이들이 아직 안 배웠음 — 쉬운 단어로 안 봄 */ Study.ctx(s); Study.lessons(s).forEach(x=>(x.ws||[]).forEach(w=>{ if(w && w.en && !o[w.en.toLowerCase()]){ o[w.en.toLowerCase()]=1; n++; } })); }); }catch(e){}
    if(n>50) this._ez[g]=o; return o; },
  /* (v711) 반이 자주 틀린 단어 — 선생님 기기에 받아 둔 기록(관리 → 기록, hyeng_admin_rep 「틀린 단어」) 중 이 책 단어 · 많이 틀린 순 */
  bkMiss(U){ let d=null; try{ d=JSON.parse(localStorage.getItem("hyeng_admin_rep")||"null"); }catch(e){} const rows=(d && d.d && d.d.miss)||[], lo={}, out=[];
    Object.keys(U.of).forEach(e=>{ lo[e.toLowerCase()]=e; });
    rows.forEach(r=>{ const en=r && r[0]!=null ? String(r[0]).trim().toLowerCase() : ""; if(!en || en==="단어") return; const k=lo[en]; if(k && out.indexOf(k)<0) out.push(k); });
    return {list:out, has:rows.filter(r=>r && r[0] && String(r[0]).trim()!=="단어").length>0}; }
});
try{ HYMOD.ran("paper"); }catch(e){}
