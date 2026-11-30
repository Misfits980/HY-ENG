"""(audit 1차 · v742) 공용 패드 — 📒 문법 쉬어 가기 별(hyeng_gram_v1)이 아이마다 따로인지 보는 재현 시험

무엇을 보나
  공용 패드(이름 「한양패드1」 · 갤럭시 탭 800×1280 · 진짜 터치)에서
  ① 아이 A(토리)가 이름 고르기 창에서 자기 이름을 누르고, G3-4 책 길의 첫 문법 돌 「a / an」(g34-1)을 눌러
     ★1 배우기(설명 카드 → 확인 문제 → 5문제)와 ★2 연습(「기억나요?」 → 6문제)을 진짜 터치로 끝낸다. (A 💎 +10)
  ② 4분 뒤(시계만 앞으로) 다음 아이 B(보리)가 같은 패드에서 「게임 시작」 → 「토리 맞아요?」 → 「바꾸기」 → 자기 이름을 누른다.
  ③ B 가 「📚 Daily 30」 → 같은 문법 돌을 누른다.
     B 는 이 문법을 처음 보므로 ★1 배우기(설명 카드)부터 시작해야 하고, 돌에 A 의 별이 보이면 안 된다.
  ④ B 가 그 판을 진짜 터치로 끝까지 풀고, 받은 💎 와 B 의 문법 별을 본다.
     B 가 가진 별마다 💎5 를 받았어야 한다 (별 N개 = 💎 5×N).
  준비로만 evaluate: 공용 패드 이름·명단(지어낸 아이 둘)·책 고른 저장(G3-4) · 소리 없는 기기(듣기 문제 → 글자) ·
  기록 보내기 막기 · 첫 이름 고르기 창 열기(보스가 없으면 길 화면에 이름 단추가 없음) · 시계 4분 앞으로.
  누를 곳(정답 보기·조각·단추)의 화면 좌표만 evaluate 로 읽고, 누름은 파이썬 touchscreen.tap / locator.tap.
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음 · HY_FB_LOCAL).

버그가 있으면 (Gram.all/put 이 Kid.k 를 안 써서 공용 패드 아이들이 한 칸을 같이 씀)
  「BAD 공용 패드 문법 별이 아이별이 아님 — B 처음인데 돌에 A 별 ★2 · ★3 「기억나요?」부터(설명 건너뜀) · 별 3 인데 💎 5 만 (★1·★2 💎10 못 받음)」
  같은 줄이 찍히고 exit 1
고쳐지면 「OK …」 한 줄 · exit 0 (B 의 돌 별 0 · B 첫 판 = ★1 설명 카드 · B 별 N개 = B 💎 5×N)
시험 준비가 안 되면(A 가 ★2 를 못 받음 · 이름 바꾸기 창이 안 뜸 등) 「OOPS …」 · exit 2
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

ROSTER = {"t": {"tA": {"n": "별반", "e": "🌟"}}, "k": {"k1": {"n": "토리", "t": "tA"}, "k2": {"n": "보리", "t": "tA"}}}

PREP = """(R)=>{ localStorage.setItem('hyeng_nick','한양패드1'); localStorage.removeItem('hyeng_tag'); localStorage.removeItem('hyeng_pad_owner');
  localStorage.setItem('hyeng_hb2', JSON.stringify({R, C:null, D:{}, PD:{}})); HyBoss.R=R; try{ sessionStorage.removeItem('hyeng_kid'); }catch(e){}
  try{ Voice.supported=()=>false; }catch(e){} try{ Online.on=()=>false; }catch(e){}
  window._subs=[]; try{ Online.submit=function(r){ window._subs.push(r); return Promise.resolve({ok:true}); }; }catch(e){}
  return FB.ready().then(()=>FB.set('/hy/roster', R)).then(()=>HyBoss.refresh(true)).catch(()=>{}).then(()=>({shared:Kid.shared(), kids:Object.keys(HyBoss.kids()).length})); }"""

# 책 고른 저장 — 지금 고른 아이 칸에 G3-4 (공부 저장은 Kid.k 로 아이마다 따로)
BOOK = "()=>{ const s=Study.load(); s.book='g34'; s.set='elem'; Study.save(); return Kid.k('hyeng_study_v1'); }"

ST = """(gid)=>{ const G=GramUI, el=document.getElementById('stGram'), k=Kid.get()||{};
  const vis=!!el && el.style.display!=='none' && document.getElementById('scStudy').classList.contains('on');
  const goal=(document.querySelector('#stGram .grGoal')||{}).textContent||'', head=(document.querySelector('#stGram .grHead small')||{}).textContent||'';
  const stone=document.querySelector('#stPath [data-gram="'+gid+'"]'), wn=stone && stone.closest('.grWN');
  return {vis, mode:G.mode, tier:G.tier, gid:G.g && G.g.id, goal:goal.trim(), head:head.trim(), recap:!!document.querySelector('#stGram .grRecap'),
    card:G.mode==='cards' && !!document.querySelector('#stGram .grCard'), stars:Gram.stars(gid), gems:Wallet.gems(),
    paid:[1,2,3,4,5,6].filter(t=>Wallet.paid('gr-'+gid+'-'+t)), who:k.n||null, kid:k.id||null,
    stoneDone:!!(wn && wn.classList.contains('done')), stoneOn:!!(wn && !wn.classList.contains('lock')),
    res:G.res ? {pass:G.res.pass, up:G.res.up, gem:G.res.gem, tier:G.res.tier} : null,
    keys:Object.keys(localStorage).filter(x=>/^hyeng_gram_v1/.test(x)), studyKey:Kid.k('hyeng_study_v1')}; }"""

# 지금 화면에서 「다음에 누를 것」의 화면 좌표 — 누름은 파이썬 touchscreen.tap (진짜 터치) · 언제나 맞는 답
PLAN = """()=>{ const G=GramUI, root=document.getElementById('stGram');
  const at=el=>{ if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; };
  const q1=sel=>root.querySelector(sel);
  const ans=q=>{
    if(q.ls && !q.lsT && !q.res){ const b=q1('[data-gr="lstxt"]'); if(b) return {k:'lstxt', p:at(b)}; }
    if(q.k==='pick'){ const k=q.opts.indexOf(q.a); return {k:'pick', p:at(q1('[data-gk="'+k+'"]'))}; }
    if(q.k==='ox') return {k:'ox', p:at(q1('[data-gox="'+(q.ok?'o':'x')+'"]'))};
    if(q.k==='fix'){ const k=q.s.split(' ').findIndex(t=>t.replace(/[.,!?]/g,'')===q.bad); return {k:'fix', p:at(q1('[data-gf="'+k+'"]'))}; }
    if(q.k==='order'){ if(q.pickd.length<q.w.length) return {k:'tile', p:at(q1('.grTiles [data-gt="'+q.pickd.length+'"]'))};
      return {k:'ochk', p:at(q1('[data-gr="ochk"]'))}; }
    return {k:'auto', t:q.k}; };
  if(!root || root.style.display==='none') return {k:'away', mode:G.mode};
  if(G.mode==='end') return {k:'end'};
  if(G.peek) return {k:'unpeek', p:at(q1('[data-gr="unpeek"]'))};
  if(G.mode==='recap') return {k:'go', p:at(q1('[data-gr="go"]'))};
  if(G.mode==='cards'){ if(!G.ck) return {k:'chk', p:at(q1('[data-gr="chk"]'))}; const q=G.cur(); if(!q) return {k:'none'};
    if(q.res==='ok') return {k:'cnext', p:at(q1('[data-gr="cnext"]'))}; return ans(q); }
  if(G.mode==='quiz'){ const q=G.qs[G.qi]; if(!q) return {k:'none'}; if(q.res) return {k:'qnext', p:at(q1('[data-gr="qnext"]'))}; return ans(q); }
  return {k:'away', mode:G.mode}; }"""


async def tap_sel(pg, sel, force=False):
    loc = pg.locator(sel).first
    await loc.scroll_into_view_if_needed()
    await loc.tap(force=force)


async def open_daily(pg):
    """「게임 시작」 다음 화면에서 「📚 Daily 30」 카드 → 길 화면 · 문법 돌이 생길 때까지"""
    await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000); await pg.wait_for_timeout(300)
    await tap_sel(pg, "#selRule [data-v='daily']")
    await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
    stone = f"#stPath [data-gram='{GID}']"
    await pg.wait_for_selector(stone, state="attached", timeout=15000)
    await pg.wait_for_timeout(600)


async def tap_stone(pg):
    stone = f"#stPath [data-gram='{GID}']"
    await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", stone)
    await pg.wait_for_timeout(300)
    await pg.locator(stone).first.tap(force=True)       # 돌이 통통 튀어서 force (누름은 진짜 터치)
    await pg.wait_for_function("(g)=>GramUI.g && GramUI.g.id===g && document.getElementById('stGram').style.display!=='none'", arg=GID, timeout=10000)
    await pg.wait_for_timeout(300)


async def play(pg, oops, tag):
    """지금 문법 판을 끝(end)까지 진짜 터치로 · 누른 횟수"""
    taps = 0
    for _ in range(160):
        pl = await pg.evaluate(PLAN)
        if pl["k"] == "end": return taps
        if pl["k"] in ("away", "none", "auto") or not pl.get("p"):
            oops.append(f"{tag}: 누를 곳을 모름 {pl}"); return taps
        await pg.touchscreen.tap(pl["p"]["x"], pl["p"]["y"]); taps += 1
        await pg.wait_for_timeout(110 if pl["k"] == "tile" else 200)
    oops.append(f"{tag}: 판이 안 끝남"); return taps


async def main():
    errs = []; oops = []; info = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 800, "height": 1280}, device_scale_factor=1.5, is_mobile=True, has_touch=True)
            await ctx.add_init_script("window.HY_FB_LOCAL=true;")
            await ctx.add_init_script(CLOCK)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)
            print("준비: 공용 패드", await pg.evaluate(PREP, ROSTER))

            # ① 아이 A(토리) — 이름 고르기 창에서 진짜 터치
            await pg.evaluate("()=>KidPick.open(()=>{})")
            await pg.wait_for_selector("#kidPick .kpK[data-kp='k1']", timeout=5000)
            await tap_sel(pg, "#kidPick .kpK[data-kp='k1']"); await pg.wait_for_timeout(300)
            print("   A 책 저장 칸:", await pg.evaluate(BOOK))
            await tap_sel(pg, "#btnGo"); await pg.wait_for_timeout(300)
            if await pg.evaluate("()=>!!document.getElementById('kidAsk')"): oops.append("A 가 방금 골랐는데 「맞아요?」가 뜸")
            await open_daily(pg)
            await tap_stone(pg)
            a1 = await pg.evaluate(ST, GID)
            print(f"① A({a1['who']}) 문법 돌 터치 → mode={a1['mode']} ★{a1['tier']} · 설명 카드={a1['card']} · 별 {a1['stars']} · 💎 {a1['gems']}")
            if not (a1["who"] == "토리" and a1["tier"] == 1 and a1["card"]): oops.append(f"A 첫 판이 ★1 설명이 아님 {a1['mode']} ★{a1['tier']}")
            n = await play(pg, oops, "A ★1")
            a2 = await pg.evaluate(ST, GID)
            print(f"   A ★1 끝 (터치 {n}번): {a2['res']} · 별 {a2['stars']} · 💎 {a2['gems']}")
            await tap_sel(pg, "#stGram [data-gr='again']"); await pg.wait_for_timeout(400)      # 「★2 도전 ▶」
            n = await play(pg, oops, "A ★2")
            a3 = await pg.evaluate(ST, GID)
            print(f"   A ★2 끝 (터치 {n}번): {a3['res']} · 별 {a3['stars']} · 💎 {a3['gems']} · 받은 표시 {a3['paid']} · 저장 칸 {a3['keys']}")
            if a3["stars"] != 2 or a3["gems"] != 10: oops.append(f"A 가 ★2·💎10 을 못 받음 (별 {a3['stars']} · 💎 {a3['gems']})")
            await tap_sel(pg, "#stGram [data-gr='home']"); await pg.wait_for_timeout(500)       # 「길로 돌아가기」
            await tap_sel(pg, "#scStudy [data-sb='close']"); await pg.wait_for_timeout(500)          # 길 화면 ✕ (메뉴로) → 첫 화면
            await pg.wait_for_function("()=>document.getElementById('scStart').classList.contains('on')", timeout=5000)

            # ② 4분 뒤 — 다음 아이 B(보리): 「게임 시작」 → 「토리 맞아요?」 → 「바꾸기」 → 보리
            await pg.evaluate("()=>window.__hyJump(4*60000)")
            await tap_sel(pg, "#btnGo")
            try:
                await pg.wait_for_selector("#kidAsk [data-ka='c']", timeout=5000)
            except Exception:
                oops.append("4분 뒤 「게임 시작」 에서 「토리 맞아요?」가 안 뜸")
                raise
            ask = await pg.evaluate("()=>(document.querySelector('#kidAsk b')||{}).textContent||''")
            await tap_sel(pg, "#kidAsk [data-ka='c']")
            await pg.wait_for_selector("#kidPick .kpK[data-kp='k2']", timeout=5000)
            await tap_sel(pg, "#kidPick .kpK[data-kp='k2']"); await pg.wait_for_timeout(400)
            print(f"② 「{ask}」 → 바꾸기 → B 고름 · B 책 저장 칸:", await pg.evaluate(BOOK))
            await open_daily(pg)
            b0 = await pg.evaluate(ST, GID)
            print(f"   B({b0['who']}) 길 화면: 문법 돌 열림={b0['stoneOn']} · 다 함 표시={b0['stoneDone']} · 별 {b0['stars']} · 💎 {b0['gems']} · 받은 표시 {b0['paid']}")
            if b0["kid"] != "k2": oops.append(f"B 로 안 바뀜 {b0['kid']}")
            info["b0"] = b0

            # ③ B 가 같은 문법 돌을 누름
            await tap_stone(pg)
            b1 = await pg.evaluate(ST, GID)
            print(f"③ B 문법 돌 터치 → mode={b1['mode']} ★{b1['tier']} · 설명 카드={b1['card']} · 「기억나요?」={b1['recap']} · 목표 「{b1['goal']}」")
            info["b1"] = b1

            # ④ B 가 그 판을 끝까지 풂
            n = await play(pg, oops, "B 첫 판")
            b2 = await pg.evaluate(ST, GID)
            print(f"④ B 첫 판 끝 (터치 {n}번): {b2['res']} · B 별 {b2['stars']} · B 💎 {b2['gems']} · 받은 표시 {b2['paid']} · 저장 칸 {b2['keys']}")
            info["b2"] = b2
            hw = await pg.evaluate("()=>window._subs.filter(r=>r.rule==='study-grammar').map(r=>r.set)")
            print("   보낸 문법 기록:", hw)
        except Exception as e:
            oops.append("시험 진행 실패: " + str(e).split("\n")[0][:200])
        finally:
            await br.close()
    re_ = real_errs(errs)
    print("errs", re_[:5])
    b0, b1, b2 = info.get("b0"), info.get("b1"), info.get("b2")
    if b0 and b1 and b2:
        why = []
        if b0["stars"] > 0 or b0["stoneDone"]:
            why.append(f"B 는 처음인데 길의 문법 돌에 앞 아이 별 ★{b0['stars']} (다 함 표시 {b0['stoneDone']})")
        if not (b1["tier"] == 1 and b1["card"]):
            why.append(f"B 첫 판이 ★1 설명 카드가 아니라 ★{b1['tier']} {'「기억나요?」' if b1['recap'] else b1['mode']}부터 (설명 건너뜀)")
        miss = 5 * b2["stars"] - b2["gems"]
        if miss > 0:
            lost = [t for t in range(1, b2["stars"] + 1) if t not in b2["paid"]]
            why.append(f"B 별 {b2['stars']} 인데 💎 {b2['gems']} 만 (★{'·★'.join(map(str, lost))} 💎{miss} 못 받음)")
        if why:
            print("BAD 공용 패드 문법 별(hyeng_gram_v1)이 아이별 칸이 아님 — " + " · ".join(why))
            sys.exit(1)
    if oops or not (b0 and b1 and b2):
        print("OOPS 시험 준비 안 됨:", "; ".join(oops) or "B 판을 못 봄")
        sys.exit(2)
    print(f"OK 공용 패드 문법 별이 아이마다 따로 — B 돌 별 0 · B 첫 판 ★1 설명 카드 · B 별 {b2['stars']} = 💎 {b2['gems']}")
    sys.exit(0)

asyncio.run(main())
