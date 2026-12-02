"""(audit 1차 · v742) 공용 패드 — 📒 문법 별과 📒 문법 숙제가 아이마다 따로인지 보는 재현 시험

무엇을 보나
  공용 패드(이름 「한양3반패드」 · 갤럭시 탭 800×1280 · 진짜 터치)에 선생님이 낸 📒 문법 숙제
  「a / an」(g34-1 · ★1 까지 · 반 전체) 가 하나 있다.
  ① 아이 A(하나)가 이름 고르기 창에서 자기 이름을 누르고 「게임 시작」 → 「📚 Daily 30」 → 길 화면 맨 위
     「📒 문법 숙제 0/1」 칩(숨은 숙제 카드의 「▶ 문법 숙제 하기」)을 눌러 ★1 배우기(설명 카드 → 확인 문제 → 5문제)를 진짜 터치로 다 맞힌다.
     → A 는 ★1 · 💎5 · 숙제 칩 「끝 ✓」 · 선생님 숙제 결과(/hy/hw/res/hwA/k1) done 1 이 맞다.
  ② 4분 뒤(시계만 앞으로) 다음 아이 B(두리)가 같은 패드에서 「게임 시작」 → 「하나 맞아요?」 → 「바꾸기」 → 자기 이름을 누른다.
  ③ B 의 길 화면: B 는 아직 문법을 하나도 안 했으니 위쪽 숙제 칩은 「📒 문법 숙제 0/1」(카드 0 / 1 단원) 이어야 한다.
  ④ B 가 같은 문법 돌을 누른다 → B 는 처음이니 ★1 배우기(설명 카드)부터여야 한다.
  ⑤ B 는 그 판에서 설명 카드 확인 문제만 맞히고, 혼자 푸는 문제는 전부 일부러 틀린다(진짜 터치).
     → B 는 별을 못 받아야 하고, 선생님 숙제 결과(/hy/hw/res/hwA/k2)는 done 0 이어야 한다.
  준비로만 evaluate: 공용 패드 이름·명단(지어낸 아이 둘)·문법 숙제(가짜 로컬 서버 HY_FB_LOCAL)·책 고른 저장(G3-4) ·
  소리 없는 기기(듣기 문제 → 글자) · 기록 보내기 막기 · 첫 이름 고르기 창 열기 · 시계 4분 앞으로.
  누를 곳의 화면 좌표만 evaluate 로 읽고, 누름은 파이썬 touchscreen.tap / locator.tap.
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음 · HY_FB_LOCAL 은 기기 안 가짜 저장).

버그가 있으면 (Gram.all/put 이 Kid.k 를 안 거쳐서 공용 패드 아이들이 hyeng_gram_v1 한 칸을 같이 씀)
  「BAD 공용 패드 문법 별·숙제가 앞 아이 것 — B 는 아직 안 했는데 숙제 칩 「끝 ✓」(1/1) · B 첫 판이 ★2 「기억나요?」부터(설명 건너뜀) ·
   B 가 문제를 다 틀렸는데 선생님 숙제 결과에 B done 1/1 (다 함)」 같은 줄이 찍히고 exit 1
고쳐지면 「OK …」 한 줄 · exit 0 (B 숙제 칩 0/1 · B 첫 판 ★1 설명 카드 · 다 틀린 B 의 숙제 결과 done 0)
시험 준비가 안 되면(A 가 ★1 을 못 받음 · 이름 바꾸기 창이 안 뜸 등) 「OOPS …」 · exit 2
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

GID = "g34-1"

# 시계 — Date 를 통째로 앞으로 (앞당긴 양은 이 탭 sessionStorage 에 둬서 새로 고침해도 그대로 · 타이머는 진짜 시간)
CLOCK = """(()=>{ const RD=Date, N=RD.now.bind(RD); let off=0; try{ off=+sessionStorage.getItem('__hyOff')||0; }catch(e){}
  function D(...a){ if(!new.target) return RD(); return a.length ? new RD(...a) : new RD(N()+off); }
  D.prototype=RD.prototype; D.now=()=>N()+off; D.UTC=RD.UTC; D.parse=RD.parse;
  window.Date=D; window.__hyJump=ms=>{ off+=ms; try{ sessionStorage.setItem('__hyOff', String(off)); }catch(e){} return off; }; })();"""

# 지어낸 반·아이 (실명 아님)
ROSTER = {"t": {"tA": {"n": "해반", "e": "🌞"}}, "k": {"k1": {"n": "하나", "t": "tA"}, "k2": {"n": "두리", "t": "tA"}}}

PREP = """(R)=>{ localStorage.setItem('hyeng_nick','한양3반패드'); localStorage.removeItem('hyeng_tag'); localStorage.removeItem('hyeng_pad_owner');
  localStorage.setItem('hyeng_hb2', JSON.stringify({R, C:null, D:{}, PD:{}})); HyBoss.R=R; try{ sessionStorage.removeItem('hyeng_kid'); }catch(e){}
  try{ Voice.supported=()=>false; }catch(e){} try{ Online.on=()=>false; }catch(e){}
  window._subs=[]; try{ Online.submit=function(r){ window._subs.push(r); return Promise.resolve({ok:true}); }; }catch(e){}
  const now=Date.now(), hw={hwA:{id:'hwA', kind:'gram', set:'@gram', title:'a / an', gids:['g34-1'], goal:1, on:1, team:'all', at:now, due:now+2*864e5}};
  return FB.ready().then(()=>FB.set('/hy/roster', R)).then(()=>FB.set('/hy/hw/cur', hw)).then(()=>HyBoss.refresh(true)).catch(()=>{})
    .then(()=>HyHW.check(true)).then(()=>Gram.load()).then(()=>({shared:Kid.shared(), kids:Object.keys(HyBoss.kids()).length, hw:(HyHW.L||[]).map(c=>c.id), mode:FB.mode()})); }"""

# 책 고른 저장 — 지금 고른 아이 칸에 G3-4 (공부 저장은 Kid.k 로 아이마다 따로)
BOOK = "()=>{ const s=Study.load(); s.book='g34'; s.set='elem'; Study.save(); return Kid.k('hyeng_study_v1'); }"

# 지금 화면 상태 (판정용 읽기)
ST = """(gid)=>{ const G=GramUI, k=Kid.get()||{};
  const card=document.querySelector('#stPath .hwCard.gw'), bar=card && card.querySelector('.hwBar span');
  const goal=(document.querySelector('#stGram .grGoal')||{}).textContent||'';
  return {who:k.n||null, kid:k.id||null, mode:G.mode, tier:G.tier, gid:G.g && G.g.id, goal:goal.trim(),
    cards:G.mode==='cards' && !!document.querySelector('#stGram .grCard'), recap:!!document.querySelector('#stGram .grRecap'),
    stars:Gram.stars(gid), gems:Wallet.gems(), prog:(()=>{ try{ const c=(HyHW.L||[]).find(x=>x.id==='hwA'); return c ? HyHW.progG(c) : null; }catch(e){ return String(e); } })(),
    hwCard:!!card, hwDone:!!(card && card.classList.contains('done')), hwBar:bar ? bar.textContent.trim() : null,
    hwBtn:!!document.querySelector('#stPath [data-hwg="hwA"]'), chip:((document.querySelector('#sbChips [data-sbk="gw"]')||{}).textContent||'').trim()||null,
    next:((document.querySelector('.sbNext')||{}).textContent||'').trim()||null,
    res:G.res ? {pass:G.res.pass, up:G.res.up, gem:G.res.gem, tier:G.res.tier} : null, first:G.first, n:G.n,
    gramKeys:Object.keys(localStorage).filter(x=>/^hyeng_gram_v1/.test(x)), studyKey:Kid.k('hyeng_study_v1')}; }"""

# 선생님 관리 화면이 읽는 숙제 결과 자리 (/hy/hw/res/<숙제>/<아이>) — 기기 안 가짜 저장(HY_FB_LOCAL)
RES = "()=>FB.get('/hy/hw/res/hwA').then(v=>v||{})"

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 — 누름은 파이썬 touchscreen.tap (진짜 터치)
#   wrong=true 면 혼자 푸는 문제(quiz)는 일부러 틀린 답 · 설명 카드 확인 문제는 늘 맞는 답 (틀리면 다시 풀어야 넘어가서)
PLAN = """(wrong)=>{ const G=GramUI, root=document.getElementById('stGram');
  const at=el=>{ if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const q1=sel=>root.querySelector(sel);
  const ans=(q, bad)=>{
    if(q.ls && !q.lsT && !q.res){ const b=q1('[data-gr="lstxt"]'); if(b) return {k:'lstxt', p:at(b)}; }
    if(q.k==='pick'){ const k=bad ? q.opts.findIndex(o=>o!==q.a) : q.opts.indexOf(q.a); return {k:'pick', p:at(q1('[data-gk="'+k+'"]'))}; }
    if(q.k==='ox') return {k:'ox', p:at(q1('[data-gox="'+((q.ok!==bad)?'o':'x')+'"]'))};
    if(q.k==='fix'){ const T=q.s.split(' '), st=t=>t.replace(/[.,!?]/g,''); const k=bad ? T.findIndex(t=>st(t)!==q.bad) : T.findIndex(t=>st(t)===q.bad); return {k:'fix', p:at(q1('[data-gf="'+k+'"]'))}; }
    if(q.k==='order'){ const want=bad ? q.w.map((w,i)=>i).reverse() : q.w.map((w,i)=>i);
      if(q.pickd.length<q.w.length) return {k:'tile', p:at(q1('.grTiles [data-gt="'+want[q.pickd.length]+'"]'))};
      return {k:'ochk', p:at(q1('[data-gr="ochk"]'))}; }
    return {k:'auto', t:q.k}; };
  if(!root || root.style.display==='none') return {k:'away', mode:G.mode};
  if(G.mode==='end') return {k:'end'};
  if(G.peek) return {k:'unpeek', p:at(q1('[data-gr="unpeek"]'))};
  if(G.mode==='recap') return {k:'go', p:at(q1('[data-gr="go"]'))};
  if(G.mode==='cards'){ if(!G.ck) return {k:'chk', p:at(q1('[data-gr="chk"]'))}; const q=G.cur(); if(!q) return {k:'none'};
    if(q.res==='ok') return {k:'cnext', p:at(q1('[data-gr="cnext"]'))}; return ans(q, false); }
  if(G.mode==='quiz'){ const q=G.qs[G.qi]; if(!q) return {k:'none'}; if(q.res) return {k:'qnext', p:at(q1('[data-gr="qnext"]'))}; return ans(q, !!wrong); }
  return {k:'away', mode:G.mode}; }"""


async def tap_sel(pg, sel, force=False):
    loc = pg.locator(sel).first
    await loc.scroll_into_view_if_needed()
    await loc.tap(force=force)


async def open_daily(pg):
    """「게임 시작」 다음 화면에서 「📚 Daily 30」 카드 → 길 화면 · 문법 돌·숙제 카드가 생길 때까지"""
    await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000); await pg.wait_for_timeout(300)
    await tap_sel(pg, "#selRule [data-v='daily']")
    await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
    await pg.wait_for_selector(f"#stPath [data-gram='{GID}']", state="attached", timeout=15000)
    try: await pg.wait_for_selector("#stPath .hwCard.gw", state="attached", timeout=8000)
    except Exception: pass
    await pg.wait_for_timeout(600)


async def wait_gram(pg):
    await pg.wait_for_function("(g)=>GramUI.g && GramUI.g.id===g && document.getElementById('stGram').style.display!=='none'", arg=GID, timeout=10000)
    await pg.wait_for_timeout(300)


async def tap_stone(pg):
    stone = f"#stPath [data-gram='{GID}']"
    await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", stone)
    await pg.wait_for_timeout(300)
    await pg.locator(stone).first.tap(force=True)       # 돌이 통통 튀어서 force (누름은 진짜 터치)
    await wait_gram(pg)


async def play(pg, oops, tag, wrong=False):
    """지금 문법 판을 끝(end)까지 진짜 터치로 · 누른 횟수"""
    taps = 0
    for _ in range(200):
        pl = await pg.evaluate(PLAN, wrong)
        if pl["k"] == "end": return taps
        if pl["k"] in ("away", "none", "auto") or not pl.get("p"):
            oops.append(f"{tag}: 누를 곳을 모름 {pl}"); return taps
        await pg.touchscreen.tap(pl["p"]["x"], pl["p"]["y"]); taps += 1
        await pg.wait_for_timeout(110 if pl["k"] == "tile" else 200)
    oops.append(f"{tag}: 판이 안 끝남"); return taps


async def to_start(pg):
    """문법 끝 화면 → 「길로 돌아가기」 → 길 화면 ✕ (메뉴로) → 첫 화면"""
    await tap_sel(pg, "#stGram [data-gr='home']"); await pg.wait_for_timeout(500)
    await tap_sel(pg, "#scStudy [data-sb='close']"); await pg.wait_for_timeout(500)
    await pg.wait_for_function("()=>document.getElementById('scStart').classList.contains('on')", timeout=5000)


async def main():
    errs = []; oops = []; info = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True,
                                       timezone_id="Asia/Seoul", locale="ko-KR")
            await ctx.add_init_script("window.HY_FB_LOCAL=true;")
            await ctx.add_init_script(CLOCK)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            pr = await pg.evaluate(PREP, ROSTER)
            print("준비: 공용 패드", pr)
            if not pr.get("shared") or pr.get("hw") != ["hwA"]: oops.append(f"공용 패드·숙제 준비 안 됨 {pr}")

            # ① 아이 A(하나) — 이름 고르기 창에서 진짜 터치 → 숙제 카드 「▶ 문법 숙제 하기」 → ★1 다 맞힘
            await pg.evaluate("()=>KidPick.open(()=>{})")
            await pg.wait_for_selector("#kidPick .kpK[data-kp='k1']", timeout=5000)
            await tap_sel(pg, "#kidPick .kpK[data-kp='k1']"); await pg.wait_for_timeout(300)
            print("   A 책 저장 칸:", await pg.evaluate(BOOK))
            await tap_sel(pg, "#btnGo"); await pg.wait_for_timeout(300)
            await open_daily(pg)
            a0 = await pg.evaluate(ST, GID)
            print(f"① A({a0['who']}) 길 화면: 위쪽 칩 「{a0['chip']}」 · 다음 할 것 「{a0['next']}」 · 숙제 카드 {a0['hwBar']} 끝={a0['hwDone']} · 별 {a0['stars']}")
            if not (a0["who"] == "하나" and a0["chip"] and not a0["hwDone"]): oops.append(f"A 숙제 칩이 처음 모양이 아님 {a0}")
            await tap_sel(pg, "#sbChips [data-sbk='gw']"); await wait_gram(pg)       # 위쪽 칩 「📒 문법 숙제 0/1」 (숨은 숙제 카드의 「▶ 문법 숙제 하기」를 누름)
            a1 = await pg.evaluate(ST, GID)
            print(f"   A 「📒 문법 숙제」 칩 → mode={a1['mode']} ★{a1['tier']} · 설명 카드={a1['cards']}")
            if not (a1["tier"] == 1 and a1["cards"]): oops.append(f"A 첫 판이 ★1 설명이 아님 {a1['mode']} ★{a1['tier']}")
            n = await play(pg, oops, "A ★1")
            a2 = await pg.evaluate(ST, GID)
            ra = await pg.evaluate(RES)
            print(f"   A ★1 끝 (터치 {n}번): {a2['res']} · 별 {a2['stars']} · 💎 {a2['gems']} · 숙제 진행 {a2['prog']} · 선생님 결과 {ra}")
            if a2["stars"] != 1 or a2["gems"] != 5: oops.append(f"A 가 ★1·💎5 를 못 받음 (별 {a2['stars']} · 💎 {a2['gems']})")
            if (ra.get("k1") or {}).get("done") != 1: oops.append(f"A 숙제 결과가 안 감 {ra}")
            await to_start(pg)

            # ② 4분 뒤 — 다음 아이 B(두리): 「게임 시작」 → 「하나 맞아요?」 → 「바꾸기」 → 두리
            await pg.evaluate("()=>window.__hyJump(4*60000)")
            await tap_sel(pg, "#btnGo")
            try:
                await pg.wait_for_selector("#kidAsk [data-ka='c']", timeout=5000)
            except Exception:
                oops.append("4분 뒤 「게임 시작」 에서 「하나 맞아요?」가 안 뜸")
                raise
            ask = await pg.evaluate("()=>(document.querySelector('#kidAsk b')||{}).textContent||''")
            await tap_sel(pg, "#kidAsk [data-ka='c']")
            await pg.wait_for_selector("#kidPick .kpK[data-kp='k2']", timeout=5000)
            await tap_sel(pg, "#kidPick .kpK[data-kp='k2']"); await pg.wait_for_timeout(400)
            print(f"② 「{ask}」 → 바꾸기 → B 고름 · B 책 저장 칸:", await pg.evaluate(BOOK))
            await open_daily(pg)

            # ③ B 의 길 화면 — 숙제 카드
            b0 = await pg.evaluate(ST, GID)
            print(f"③ B({b0['who']}) 길 화면: 위쪽 칩 「{b0['chip']}」 · 다음 할 것 「{b0['next']}」 · 숙제 카드 {b0['hwBar']} 끝={b0['hwDone']} · 숙제 진행 {b0['prog']} · 별 {b0['stars']} · 💎 {b0['gems']} · 문법 저장 칸 {b0['gramKeys']}")
            if b0["kid"] != "k2": oops.append(f"B 로 안 바뀜 {b0['kid']}")
            if not b0["hwCard"]: oops.append("B 길 화면에 숙제 카드가 없음")
            info["b0"] = b0

            # ④ B 가 같은 문법 돌을 누름
            await tap_stone(pg)
            b1 = await pg.evaluate(ST, GID)
            print(f"④ B 문법 돌 터치 → mode={b1['mode']} ★{b1['tier']} · 설명 카드={b1['cards']} · 「기억나요?」={b1['recap']} · 목표 「{b1['goal']}」")
            info["b1"] = b1

            # ⑤ B 는 혼자 푸는 문제를 전부 틀림 (진짜 터치)
            n = await play(pg, oops, "B 첫 판", wrong=True)
            b2 = await pg.evaluate(ST, GID)
            rb = await pg.evaluate(RES)
            print(f"⑤ B 첫 판 끝 (터치 {n}번 · 혼자 푼 문제 맞힘 {b2['first']}/{b2['n']}): {b2['res']} · B 별 {b2['stars']} · 숙제 진행 {b2['prog']}")
            print(f"   선생님 숙제 결과 (/hy/hw/res/hwA): {json.dumps(rb, ensure_ascii=False)}")
            info["b2"] = b2; info["rb"] = rb
            await tap_sel(pg, "#stGram [data-gr='home']"); await pg.wait_for_timeout(600)
            b3 = await pg.evaluate(ST, GID)
            print(f"   B 길로 돌아옴: 위쪽 칩 「{b3['chip']}」 · 숙제 카드 {b3['hwBar']} 끝={b3['hwDone']}")
            info["b3"] = b3
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:5])
    b0, b1, b2, rb = info.get("b0"), info.get("b1"), info.get("b2"), info.get("rb")
    if b0 and b1 and b2 and rb is not None:
        why = []
        if b0["hwDone"] or (isinstance(b0["prog"], list) and b0["prog"][0] > 0):
            why.append(f"B 는 문법을 아직 안 했는데 길 화면 숙제 칩 「{b0['chip']}」({b0['hwBar']}) · HyHW.progG {b0['prog']} (앞 아이 별 ★{b0['stars']})")
        if not (b1["tier"] == 1 and b1["cards"]):
            why.append(f"B 첫 판이 ★1 설명 카드가 아니라 ★{b1['tier']} {'「기억나요?」' if b1['recap'] else b1['mode']}부터 (설명 건너뜀)")
        rk2 = rb.get("k2") or {}
        if (rk2.get("done") or 0) >= 1:
            why.append(f"B 가 혼자 푼 문제를 {b2['n'] - b2['first']}/{b2['n']} 다 틀렸는데 선생님 숙제 결과에 B({rk2.get('n')}) done {rk2.get('done')}/{rk2.get('tot')} (다 함)")
        if why:
            print("BAD 공용 패드 문법 별·숙제(hyeng_gram_v1)가 아이별 칸이 아니라 앞 아이 것 — " + " · ".join(why))
            sys.exit(1)
    if oops or not (b0 and b1 and b2 and rb is not None):
        print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "B 판을 못 봄")
        sys.exit(2)
    print(f"OK 공용 패드 문법 별·숙제가 아이마다 따로 — B 숙제 칩 「{b0['chip']}」 · B 첫 판 ★1 설명 카드 · 다 틀린 B 숙제 결과 done {(rb.get('k2') or {}).get('done')}")
    sys.exit(0)

asyncio.run(main())
