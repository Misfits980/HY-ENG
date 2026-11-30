"""(audit 1차 · v742) 🧭 이야기(StoryQ) 그림 고르기에 정답과 같은 그림(📚 library / 📚 bookstore 등)이 보기로 같이 나오는지 보는 재현 시험

무엇을 보나
  ① 진짜 화면 — G3-4(elem) Stage 1~7 판을 다 통과하고 이야기 1~6 은 이미 끝낸 아이(저장만 evaluate 로 넣음 ·
     이 묶음 단어는 단어 기록(Rank)에 「3번 연달아 맞힘」 으로 넣어 둠)가
     시작 화면 「📚 Daily 30」 → 지도 위 「🧭 이야기 7」 칩 → 「시작 ▶」 을 진짜로 누르고(page.click),
     장면마다 화면 그림 보기 4개의 그림 글자를 읽는다.
     정답 그림과 똑같은 그림을 가진 다른 보기가 있으면 → 그 보기(같은 그림)를 진짜로 눌러
     틀림(「Hmm… not ○○」)이 되는지 · 정답 단어의 단어 기록이 0 으로 내려가는지 본다.
     같은 그림이 없으면 정답을 눌러 「다음 장면 ▶」 · 마지막 장면은 ✕ 로 닫고 칩을 다시 눌러 새 이야기(보기는 매번 무작위)
     — 최대 OPENS 번.
  ② 숫자 — 그림으로 고르는 모든 묶음(kinder·abc·short·long·digr·vowel2·sight·basic·elem·phrase)의 이야기를
     REP 번씩 만들어(StoryQ.build) 그림 장면에서
       · 정답과 같은 그림(이모지, FE0F 빼고 같음)인 다른 보기
       · 정답과 뜻 조각(koParts)이 똑같이 겹치는 다른 보기 (teeth 「이, 이빨」 / tooth 「이빨」)
     가 든 장면 수를 센다 (고쳐지면 둘 다 0). 보기끼리(정답 아님) 같은 그림은 참고로만 찍음.
  진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 바깥 주소 막음). 저장소 파일은 안 고침.

버그가 있으면
  「BAD 화면: 「Where can I find books about space in this ___?」 정답 library📚 · 보기 library📚 | shop🏬 | hospital🏥 | bookstore📚
   → 같은 그림 bookstore📚 를 누르니 틀림(Hmm… not bookstore.) · 단어 기록 library 3→0」 ·
  「BAD 숫자: 그림 장면 N개 중 정답과 같은 그림 보기 M개 …」 · 「BAD 숫자: 뜻 조각 겹침 …」 줄이 찍히고 exit 1
고쳐지면 「OK ...」 한 줄 · exit 0  (시험 준비가 안 되면 「OOPS ...」 · exit 2)
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, json
from playwright.async_api import async_playwright

SET, BOOK, STORY = "elem", "g34", 7      # G3-4 이야기 7 = Stage 7-1·7-2·7-3 (library · bookstore 가 같이 듦)
OPENS = 40                                # 화면에서 이야기를 다시 여는 최대 횟수 (한 번 열 때 같은 그림이 나올 확률 약 16%)
REP = 20                                  # ② 이야기 하나를 몇 번 만들어 볼지
CHIP = '#sbChips [data-sbk="sty"]'        # 지도 맨 위 칸의 🧭 이야기 단추 (#stHead .stSty 는 숨은 원본)

READY = """()=>{ try{ return Object.keys(EASY).length>0 && [1,2,3].every(b=>DexData.st[b]==="ok") && Object.keys(BEX).length>0; }catch(e){ return false; } }"""

# 준비(저장만): Stage 1~7 판(시험 판 빼고 21개) 통과 · 이야기 6 까지 끝냄 · 이 묶음 단어 기록 = 3
PREP = """([set, book, n])=>{ const L=Study.lessons(set).filter(x=>!x.fin); if(L.length<3*n) return 'lessons '+L.length;
  const S=Study.load(); S.set=set; S.book=book; S.lv=S.lv||{}; L.slice(0, 3*n).forEach(x=>{ S.lv[Study.key(set, x.n)]=1; }); S.sty={}; S.sty[set]=n-1; Study.save();
  const K=Kid.k('hyeng_rank_v1'); let o={}; try{ o=JSON.parse(localStorage.getItem(K)||'{}')||{}; }catch(e){}
  const ws=[]; L.slice(3*n-3, 3*n).forEach(x=>(x.ws||[]).forEach(w=>{ o[w.en]=3; ws.push(w.en); })); localStorage.setItem(K, JSON.stringify(o));
  ['helloMt','rkAnn','pqMt'].forEach(i=>{ const d=document.getElementById(i); if(d) d.remove(); });
  return ws; }"""

# 지금 이야기 창 읽기 (읽기만 — 누름은 파이썬 page.click)
SCENE = """()=>{ const d=document.getElementById('styMt'), S=StoryQ.S; if(!d || !S) return {k:'none'};
  if(StoryQ.intro) return {k:'intro'}; if(S.end) return {k:'end'};
  const q=S.sc[S.i];
  const tiles=[...d.querySelectorAll('.styIt')].map(b=>({k:+b.dataset.k, pic:((b.querySelector('.styPic')||{}).textContent||''), en:(q.opts[+b.dataset.k]||{}).en, dis:b.disabled}));
  return {k:'scene', i:S.i, n:S.sc.length, pics:S.pics, story:S.n, ans:q.w.en, ansK:q.opts.findIndex(o=>o.en===q.w.en), ok:!!q.ok,
    say:(()=>{ const p=d.querySelector('.stySay p'); if(!p) return ''; const c=p.cloneNode(true); c.querySelectorAll('u').forEach(u=>u.textContent='___'); return c.textContent.trim(); })(), tiles}; }"""

RANK = """(en)=>{ try{ return (JSON.parse(localStorage.getItem(Kid.k('hyeng_rank_v1'))||'{}')||{})[en]; }catch(e){ return 'err'; } }"""

AFTER = """(k)=>{ const d=document.getElementById('styMt'), S=StoryQ.S, q=S && S.sc[S.i]; if(!d || !q) return null; const b=d.querySelector('.styIt[data-k="'+k+'"]');
  return {no:!!b && b.classList.contains('no'), dis:!!b && b.disabled, fix:((d.querySelector('.stySay .fix')||{}).textContent||'').trim(), ok:!!q.ok, tries:q.tries}; }"""

# ② 숫자 — 그림 장면 보기 중 정답과 같은 그림 · 뜻 조각 겹침
COUNT = """(rep)=>{ const E=e=>String(e||'').replace(/\\uFE0F/g,''), res={sets:[], scenes:0, twin:0, ov:0, dd:0, ex:[], exo:[], exd:[]}, seen={};
  for(const set of Study.SETS){ const b=StoryQ.book(set); if(b==='g56' || b==='mid') continue; const L=Study.lessons(set).filter(x=>!x.fin); let m=0;
    for(let n=1; 3*n<=L.length; n++) for(let r=0; r<rep; r++){ const S=StoryQ.build(set, n, L.slice(3*n-3, 3*n)); if(!S || !S.pics) continue;
      S.sc.forEach(q=>{ res.scenes++; m++; const pa=E(StoryQ.pic(q.w, S.b)), kp=koParts(q.w.ko), show=()=>q.opts.map(o=>o.en+StoryQ.pic(o, S.b)).join(' | ');
        const tw=q.opts.filter(o=>o.en!==q.w.en && E(StoryQ.pic(o, S.b))===pa);
        const ov=q.opts.filter(o=>o.en!==q.w.en && koParts(o.ko).some(p=>kp.indexOf(p)>=0));
        const em=q.opts.filter(o=>o.en!==q.w.en).map(o=>E(StoryQ.pic(o, S.b))), dd=em.some((e,i)=>em.indexOf(e)!==i);
        if(tw.length){ res.twin++; const key='t'+q.w.en+tw.map(o=>o.en).join(); if(!seen[key] && res.ex.length<10){ seen[key]=1; res.ex.push(set+'#'+n+' 정답 '+q.w.en+pa+' :: '+show()); } }
        if(ov.length){ res.ov++; const key='o'+q.w.en+ov.map(o=>o.en).join(); if(!seen[key] && res.exo.length<8){ seen[key]=1; res.exo.push(set+'#'+n+' 정답 '+q.w.en+' 「'+q.w.ko+'」 · '+ov.map(o=>o.en+' 「'+o.ko+'」').join(' · ')); } }
        if(dd){ res.dd++; const key='d'+show(); if(!seen[key] && res.exd.length<4){ seen[key]=1; res.exd.push(set+'#'+n+' 정답 '+q.w.en+' :: '+show()); } } }); }
    res.sets.push(set+' '+m); }
  return res; }"""


async def main():
    bad = []; oops = []; errs = []; notes = []
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 820, "height": 1180})   # 갤럭시 탭 세로 쯤
            await ctx.add_init_script("window.HY_STY=1; try{ localStorage.setItem('hyeng_nick','토끼'); }catch(e){}")   # 자동 시험에서도 이야기 켜기 (지어낸 별명)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            await boot(pg)

            # ── ① 진짜 화면
            ws = await pg.evaluate(PREP, [SET, BOOK, STORY])
            if not isinstance(ws, list):
                oops.append(f"준비 실패 {ws}")
            else:
                notes.append(f"이야기 {STORY} 단어 {len(ws)}개 (library {'library' in ws} · bookstore {'bookstore' in ws})")
                await pg.click("#btnGo"); await pg.wait_for_timeout(300)            # 시작 화면 「▶ 게임 시작」
                await pg.click("#selRule [data-v=daily]")                           # 「📚 Daily 30」 → 지도
                for _ in range(120):                                                # 예문 사전은 지도를 연 뒤 받음
                    if await pg.evaluate(READY): break
                    await pg.wait_for_timeout(500)
                else:
                    oops.append("예문 사전(DexData·EASY·BEX)이 안 뜸")
                try:
                    await pg.wait_for_selector(CHIP, state="visible", timeout=15000)
                except Exception:
                    oops.append("지도에 🧭 이야기 칩이 안 나옴")
            found = None; opens = 0; scenes = 0
            if not oops:
                chip = (await pg.text_content(CHIP) or "").strip()
                if not chip.startswith(f"🧭 이야기 {STORY}"):
                    oops.append(f"칩 글자가 다름 {chip!r}")
            while not oops and not found and opens < OPENS:
                opens += 1
                await pg.click(CHIP); await pg.wait_for_timeout(150)                      # 지도 위 칸 「🧭 이야기 7 NEW」
                st = await pg.evaluate(SCENE)
                if st["k"] != "intro":
                    oops.append(f"이야기 창이 시작 장면이 아님 {st['k']}"); break
                await pg.click("#styMt .styGo"); await pg.wait_for_timeout(120)           # 시작 ▶
                while True:
                    st = await pg.evaluate(SCENE)
                    if st["k"] != "scene":
                        oops.append(f"장면이 아님 {st['k']}"); break
                    if not st["pics"]:
                        oops.append("그림 고르기가 아님 (글자 장면)"); break
                    scenes += 1
                    T = st["tiles"]; ak = st["ansK"]
                    apic = next((t["pic"] for t in T if t["k"] == ak), "")
                    strip = lambda s: s.replace("️", "")
                    twins = [t for t in T if t["k"] != ak and strip(t["pic"]) == strip(apic) and apic]
                    if twins:
                        tw = twins[0]
                        r0 = await pg.evaluate(RANK, st["ans"])
                        await pg.click(f'#styMt .styIt[data-k="{tw["k"]}"]'); await pg.wait_for_timeout(150)   # 아이: 들은 단어 그림(📚)을 누름
                        a = await pg.evaluate(AFTER, tw["k"])
                        r1 = await pg.evaluate(RANK, st["ans"])
                        found = dict(st=st, tw=tw, apic=apic, r0=r0, r1=r1, a=a, open=opens)
                        break
                    last = st["i"] >= st["n"] - 1
                    if last:                                                              # 끝내면 이야기 7 이 「끝남」 → 마지막 장면은 ✕ 로 닫고 다시
                        await pg.click("#styMt .styX"); await pg.wait_for_timeout(150)
                        try: await pg.wait_for_selector(CHIP, state="visible", timeout=8000)
                        except Exception: oops.append("✕ 로 닫은 뒤 칩이 다시 안 나옴")
                        break
                    await pg.click(f'#styMt .styIt[data-k="{ak}"]'); await pg.wait_for_timeout(80)   # 정답 그림
                    await pg.click("#styMt .styGo"); await pg.wait_for_timeout(80)                  # 다음 장면 ▶
            notes.append(f"화면: 이야기 {opens}번 열어 그림 장면 {scenes}개 봄")
            if found:
                st, tw, a = found["st"], found["tw"], found["a"]
                show = " | ".join(f'{t["en"]}{t["pic"]}' for t in st["tiles"])
                wrong = a and a["no"] and not a["ok"]
                bad.append(f'화면({found["open"]}번째 열기): 「{st["say"]}」 정답 {st["ans"]}{found["apic"]} · 보기 {show}'
                           f' → 같은 그림 {tw["en"]}{tw["pic"]} 를 누르니 ' + (f'틀림({a["fix"]})' if wrong else f'결과 {a}')
                           + f' · 단어 기록 {st["ans"]} {found["r0"]}→{found["r1"]}')
                if not wrong: notes.append(f"같은 그림을 눌렀을 때 결과가 틀림 표시가 아님 {a}")
                try:
                    await pg.click("#styMt .styX"); await pg.wait_for_timeout(150)
                except Exception: pass
            elif not oops:
                notes.append(f"화면: {opens}번 열어도 정답과 같은 그림 보기 없음")

            # ── ② 숫자
            if not oops:
                r = await pg.evaluate(COUNT, REP)
                notes.append("묶음별 그림 장면 " + " · ".join(r["sets"]))
                if r["scenes"] == 0:
                    oops.append("그림 장면을 하나도 못 만듦")
                else:
                    if r["twin"]:
                        bad.append(f'숫자: 그림 장면 {r["scenes"]}개 중 정답과 같은 그림 보기가 든 장면 {r["twin"]}개 ({100*r["twin"]/r["scenes"]:.1f}%)')
                        for x in r["ex"]: print("   같은그림", x)
                    if r["ov"]:
                        bad.append(f'숫자: 그림 장면 {r["scenes"]}개 중 정답과 뜻 조각이 겹치는 보기가 든 장면 {r["ov"]}개 ({100*r["ov"]/r["scenes"]:.1f}%)')
                        for x in r["exo"]: print("   뜻겹침", x)
                    notes.append(f'참고: 보기끼리(정답 아님) 같은 그림 장면 {r["dd"]}개')
                    for x in r["exd"]: print("   참고", x)
        finally:
            await br.close()
    for n in notes: print("  ", n)
    E = real_errs(errs)
    print("errs", E[:6])
    if oops:
        print("OOPS", " / ".join(oops)); sys.exit(2)
    if bad:
        for b in bad: print("BAD", b)
        sys.exit(1)
    print(f"OK 🧭 이야기 그림 고르기 — 정답과 같은 그림·뜻이 겹치는 보기 없음 (화면 {OPENS}번 · 숫자 0)")
    sys.exit(0)

asyncio.run(main())
