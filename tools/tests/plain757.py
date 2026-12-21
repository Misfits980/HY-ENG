"""(v757) 수수한 놀이 2차 — 사용자 12-21 「개선 많이 해야 한다」 · 「그래 넣자」 (2차 시안 mock_puzzle2 · beat2 · bug2)
   A 🔴 4줄 팡 🧩 퍼즐 길: 날마다 새 돌 2개(모두 같은 판) · 4종(🌱 한 번에 · 🛡 막고 이기기 · 🌿 두 갈래 · 🌳 세 번에) · 앞 돌을 깨야 다음 돌
     · ⭐ 3/2/1 · 그림 조각 9 · 처음 한 번 손가락 안내 · 💡 한 번 = 두 줄 · 두 번 = 한 줄 + 화살표 · 🪙 는 하루 첫 성공만(하루 3판 안)
     · ✕ 나가기를 가리지 않음 (12-21 그림 맞히기 버그와 같은 꼴 막기)"""
import asyncio, sys, os
os.environ["HY_REAL3D"]="1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from draw635 import boot
from fakefb import fake
from playwright.async_api import async_playwright
OUTD=OUT+"plain757/"; os.makedirs(OUTD, exist_ok=True)
STEP = """async (n)=>{ for(let i=0;i<n;i++){ MG.step(.05,false); await null; await null; } }"""

async def enter(pg):
    for _ in range(30):
        if not await pg.evaluate("()=>MG.on"): break
        await pg.wait_for_timeout(200)
    await pg.evaluate("()=>MG.lobby('c4')")
    for _ in range(80):
        if await pg.evaluate("()=>!!(MG.on && MG.run && MG.run.ready)"): break
        await pg.wait_for_timeout(200)
    await pg.wait_for_timeout(500)

GEN = """()=>{ const R=MG.run, L4=R.line4, out=[]; let mx=0;
  const wins=(bd,p)=>{ const w=[]; for(let c=0;c<7;c++){ if(bd[c].length>=6) continue; bd[c].push(p); if(L4(bd,c,bd[c].length-1)) w.push(c); bd[c].pop(); } return w; };
  for(let i=0;i<90;i++){ const t0=performance.now(), P=R.ppMake(i), ms=performance.now()-t0; mx=Math.max(mx,ms); if(!P){ out.push([i,'none']); continue; }
    const bd=Array.from({length:7},()=>[]); let bad=''; P.mv.forEach((c,k)=>{ bd[c].push(k%2); if(L4(bd,c,bd[c].length-1)) bad='win-in-setup'; });
    if(P.mv.length%2!==P.p) bad='who'; if(P.kind!==R.ppKind(i)) bad='kind '+P.kind;
    const mw=wins(bd,P.p), ow=wins(bd,1-P.p);
    if(P.kind==='w1' && !(mw.length===1 && !ow.length && P.keys[0]===mw[0])) bad='w1';
    if(P.kind==='blk' && !(ow.length===1 && !mw.length && P.keys.join()===String(ow[0]))) bad='blk';
    if(P.kind==='two' && (mw.length || ow.length || R.keysN(bd,P.p,2).join()!==P.keys.join())) bad='two';
    if(P.kind==='w3' && (mw.length || ow.length || R.keysN(bd,P.p,2).length || R.keysN(bd,P.p,3).join()!==P.keys.join())) bad='w3';
    if(JSON.stringify(R.ppMake(i))!==JSON.stringify(P)) bad=bad||'not-same';
    out.push([i, bad]); }
  return [out.filter(x=>x[1]), Math.round(mx), R.ppOpen('2026-12-21'), R.ppOpen('2026-12-24'), R.ppOpen('2027-06-01')]; }"""

PATH = """()=>{ const E=document.querySelector('#mgUI .c4PP'), S=[...E.querySelectorAll('.sn')]; const x=document.querySelector('#mgUI .mgX'), xb=x?x.getBoundingClientRect():null;
  const hit=xb?document.elementFromPoint(xb.left+xb.width/2, xb.top+xb.height/2):null, hd=E.querySelector('.hd').getBoundingClientRect();
  return {on:E.classList.contains('on'), n:S.length, cls:S.map(b=>b.className.replace('sn ','')), ss:S.map(b=>b.querySelector('.ss').textContent),
    xOk:!!(x && hit && (hit===x || x.contains(hit))), hdTop:Math.round(hd.top), xBot:xb?Math.round(xb.bottom):0, cells:E.querySelectorAll('.pg .cv i.g').length, txt:E.innerText.replace(/\\s+/g,' ').slice(0,160),
    right:Math.max(...S.map(b=>b.getBoundingClientRect().right)), left:Math.min(...S.map(b=>b.getBoundingClientRect().left)), W:innerWidth, hdR:Math.round(hd.right), btnH:Math.round(E.querySelector('.hd button').getBoundingClientRect().height)}; }"""

WIN1 = """()=>{ const R=MG.run, L4=R.line4; for(let c=0;c<7;c++){ if(R.bd[c].length>=6) continue; const b=R.bd.map(x=>x.slice()); b[c].push(R.me); if(L4(b,c,b[c].length-1)){ R.play(c); return c; } } return -1; }"""
BEST = """()=>{ const R=MG.run, k=R.keysN(R.bd.map(x=>x.slice()), R.me, Math.max(1, R.pz.n-R.pz.my)); if(!k.length) return -1; R.play(k[0]); return k[0]; }"""
BADMV = """()=>{ const R=MG.run, L4=R.line4, k=R.keysN(R.bd.map(x=>x.slice()), R.me, Math.max(1, R.pz.n-R.pz.my));
  const free=[0,1,2,3,4,5,6].filter(c=>R.bd[c].length<6 && k.indexOf(c)<0 && (()=>{ const b=R.bd.map(x=>x.slice()); b[c].push(R.me); return !L4(b,c,b[c].length-1); })()); R.play(free[0]); return free[0]; }"""

async def main():
    bad=[]
    def ok(c,m):
        print(("OK  " if c else "BAD ")+m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
        ctx,pg,errs=await boot(br,"포포","PP757A", isle=False, vp={"width":820,"height":1180})
        async def wait_me(n=80):
            st=None
            for _ in range(n):
                st=await pg.evaluate("()=>[MG.run.over, MG.run.turn===MG.run.me, MG.run.falling]")
                if st[0] or (st[1] and not st[2]): return st
                await pg.evaluate(STEP, 4)
            return st
        async def wait_res(n=50):
            for _ in range(n):
                if await pg.evaluate("()=>!!document.querySelector('#mgUI .puR')"): return True
                await pg.evaluate(STEP, 6)
            return False
        async def wait_again(i):
            for _ in range(50):
                if await pg.evaluate("(i)=>MG.run.mode==='puz' && !MG.run.over && MG.run.pz.i===i && MG.run.pz.my===0 && MG.run.turn===MG.run.me", i): return True
                await pg.evaluate(STEP, 4)
            return False
        await enter(pg)
        await pg.evaluate("()=>{ MG.run.fast=true; }")
        r=await pg.evaluate(GEN)
        ok(not r[0], f"A 돌 90개 모두 만들어짐 · 종류대로(🌱 이기는 칸 하나 · 🛡 봇의 4줄 칸 = 답 · 🌿 두 번 안 · 🌳 두 번엔 안 되고 세 번엔 됨) · 다시 만들어도 같음 {r[0][:4]}")
        ok(r[1]<800, f"A 돌 하나 만드는 데 가장 오래 {r[1]}ms")
        ok(r[2:]==[4,10,90], f"A 처음 날 4개 · 날마다 2개씩 · 끝 90 {r[2:]}")
        # 메뉴 카드
        r=await pg.evaluate("()=>{ const b=document.querySelector('#mgUI .puM .c4Pz'); return [MG.run.mode, b?b.innerText.replace(/\\s+/g,' '):'', MG.run.ppOpen(dayKey())]; }")
        ok(r[0]=="menu" and "퍼즐 길" in r[1] and ("새 판 %d" % r[2]) in r[1] and "1번 돌" in r[1], f"A 메뉴에 🧩 퍼즐 길 카드 · 새 판 수 {r}")
        open_n=r[2]
        await pg.evaluate("()=>MG.run.menuGo('puz')"); await pg.wait_for_timeout(300)
        P=await pg.evaluate(PATH)
        exp=["now"]+["wait"]*(min(open_n,9)-1)+["lock"]*(9-min(open_n,9))
        ok(P["on"] and P["n"]==9 and P["cls"]==exp, f"A 퍼즐 길: 돌 9개 · 1번 = 여기! · 열린 돌 {open_n} · 나머지 🔒 {P['cls']}")
        ok(P["xOk"] and P["hdTop"]>=P["xBot"]-2, f"A 퍼즐 길이 ✕ 나가기를 가리지 않음 (✕ 누를 수 있음 · 머리 줄은 ✕ 밑) {P['xOk']} {P['hdTop']} {P['xBot']}")
        ok("그림 조각" in P["txt"] and P["cells"]==0, f"A 그림 조각 0/9 카드 {P['txt'][:80]!r}")
        await pg.screenshot(path=OUTD+"path_pad.png")
        await pg.evaluate("()=>document.querySelectorAll('#mgUI .c4PP .sn')[1].click()"); await pg.wait_for_timeout(200)
        r=await pg.evaluate("()=>[MG.run.mode, (document.getElementById('mgMsg')||document.body).innerText.indexOf('앞 돌을 먼저')>=0]")
        ok(r[0]=="menu", f"A 아직 못 가는 돌은 안 열림 {r}")
        c0=await pg.evaluate("()=>TECO.coins()")
        await pg.evaluate("()=>document.querySelector('#mgUI .c4PP .sn.now').click()"); await pg.evaluate(STEP, 30)
        r=await pg.evaluate("()=>{ const R=MG.run; return [R.mode, R.pz.i, R.pz.kind, R.pz.n, document.querySelector('#mgUI .c4PzTag').textContent, document.querySelector('#mgUI .c4Hand').classList.contains('on'), document.querySelector('#mgUI .c4PP').classList.contains('on')]; }")
        ok(r[0]=="puz" and r[1]==0 and r[2]=="w1" and r[3]==1 and "1번 돌" in r[4] and "내 알 1번" in r[4] and r[5] and not r[6], f"A 1번 돌 🌱 시작 · 「내 알 1번 남음」 · 처음 한 번 👆 손가락 안내 {r}")
        hb=await pg.evaluate("()=>{ const b=document.querySelector('#mgUI .c4Hand').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), innerWidth, innerHeight]; }")
        ok(0<hb[0]<hb[2] and 0<hb[1]<hb[3], f"A 손가락이 화면 안 {hb}")
        await pg.screenshot(path=OUTD+"hand_pad.png")
        await pg.evaluate(WIN1); await wait_res()
        rr=await pg.evaluate("(c0)=>{ const el=document.querySelector('#mgUI .puR'), rec=JSON.parse(localStorage.getItem('hyeng_proto_c4r')||'{}'); return [el.innerText.replace(/\\s+/g,' '), TECO.coins()-c0, rec.pp && rec.pp.s, el.querySelectorAll('.stars .off').length, el.querySelector('.again').innerText, document.querySelector('#mgUI .c4Hand').classList.contains('on')]; }", c0)
        ok("퍼즐 성공" in rr[0] and rr[1]>0 and rr[2]=={"0":3} and rr[3]==0 and "다음 돌" in rr[4] and "1/9" in rr[0] and not rr[5], f"A 풀면 ⭐⭐⭐ · 🪙 +{rr[1]} · 그림 조각 1/9 · 「다음 돌」 {rr}")
        await pg.screenshot(path=OUTD+"solved_pad.png")
        # 2번 돌: 두 번 틀리고 풀기 → 💡 두 줄 → 한 줄 + 화살표 → ⭐ 1 · 🪙 없음(오늘 받음)
        c1=await pg.evaluate("()=>TECO.coins()")
        await pg.evaluate("()=>document.querySelector('#mgUI .puR .again').click()")
        ok(await wait_again(1), "A 「다음 돌」 → 2번 돌")
        await pg.evaluate(BADMV); await pg.evaluate(STEP, 20)
        ok(await wait_again(1), "A 못 풀면 같은 돌 다시 (결과 창 없음)")
        await pg.evaluate(STEP, 4)
        h=await pg.evaluate("()=>{ MG.run.tick(.05); return [MG.run.pz.tries, MG.run.hint, MG.run.pz.keys[0], document.querySelector('#mgUI .c4Say').textContent]; }")
        ok(h[0]==1 and h[1]["on"] and h[1]["two"] and h[1]["k"]==h[2] and h[1]["v"]!=h[2] and "두 줄" in h[3], f"A 한 번 틀리면 💡 반짝 두 줄(답 + 하나) {h}")
        await pg.screenshot(path=OUTD+"hint1_pad.png")
        await pg.evaluate(BADMV); await pg.evaluate(STEP, 20); await wait_again(1); await pg.evaluate(STEP, 4)
        h=await pg.evaluate("()=>{ MG.run.tick(.05); return [MG.run.pz.tries, MG.run.hint, MG.run.pz.keys[0]]; }")
        ok(h[0]==2 and h[1]["on"] and not h[1]["two"] and h[1]["k"]==h[2], f"A 두 번 틀리면 💡 한 줄만 {h}")
        await pg.screenshot(path=OUTD+"hint2_pad.png")
        await pg.evaluate(WIN1); await wait_res()
        rr=await pg.evaluate("(c1)=>{ const el=document.querySelector('#mgUI .puR'); return [el.querySelectorAll('.stars .puI:not(.off)').length, TECO.coins()-c1, el.innerText.replace(/\\s+/g,' ')]; }", c1)
        ok(rr[0]==1 and rr[1]==0 and "2/9" in rr[2], f"A 세 번째에 풀면 ⭐ 1 · 🪙 는 하루 첫 성공만 · 조각 2/9 {rr[:2]}")
        # 3번 돌 🛡 막고 이기기
        await pg.evaluate("()=>document.querySelector('#mgUI .puR .again').click()"); ok(await wait_again(2), "A 3번 돌")
        r=await pg.evaluate("""()=>{ const R=MG.run, L4=R.line4, op=1-R.me, th=[]; for(let c=0;c<7;c++){ if(R.bd[c].length>=6) continue; const b=R.bd.map(x=>x.slice()); b[c].push(op); if(L4(b,c,b[c].length-1)) th.push(c); }
            return [R.pz.kind, R.pz.n, th, R.pz.keys, document.querySelector('#mgUI .c4PzTag').textContent, document.querySelector('#mgUI .c4Say').textContent, document.querySelector('#mgUI .c4Hand').classList.contains('on')]; }""")
        ok(r[0]=="blk" and r[1]==2 and r[2]==r[3] and "막고 이기기" in r[4] and "내 알 2번" in r[4] and "막고" in r[5] and not r[6], f"A 🛡 봇이 4줄 직전 · 답 = 그 칸 · 손가락은 처음 한 번만 {r}")
        await pg.evaluate(BEST); await wait_me(); await pg.evaluate(BEST); await wait_res()
        rr=await pg.evaluate("()=>{ const el=document.querySelector('#mgUI .puR'); return [el.querySelectorAll('.stars .puI:not(.off)').length, el.innerText.replace(/\\s+/g,' ')]; }")
        ok(rr[0]==3 and "3/9" in rr[1], f"A 🛡 막고 → 4줄 = ⭐⭐⭐ · 3/9 {rr}")
        # 🌳 세 번에 이기기 (9번 돌) — 정해진 판을 그대로 풀기(날짜와 상관없이 ppGo 로)
        await pg.evaluate("()=>{ document.querySelector('#mgUI .puR').remove(); MG.run.ppGo(8, true); }"); ok(await wait_again(8), "A 9번 돌 🌳")
        r=await pg.evaluate("()=>[MG.run.pz.kind, MG.run.pz.n, document.querySelector('#mgUI .c4PzTag').textContent]")
        ok(r[0]=="w3" and r[1]==3 and "내 알 3번" in r[2], f"A 🌳 세 번에 이기기 · 「내 알 3번 남음」 {r}")
        n=0
        for _ in range(3):
            if await pg.evaluate("()=>MG.run.over"): break
            await pg.evaluate(BEST); n+=1; await wait_me()
        ok(await wait_res() and n<=3, f"A 🌳 알 {n}번으로 4줄 (봇은 가장 좋게 막음)")
        # 퍼즐 길 다시: 깬 돌 ⭐ · 그림 칸 · 휴대폰
        await pg.evaluate("()=>{ document.querySelector('#mgUI .puR').remove(); MG.run.ppShow(); }"); await pg.wait_for_timeout(300)
        P=await pg.evaluate(PATH)
        ok(P["cls"][:3]==["ok","ok","ok"] and P["ss"][:3]==["⭐⭐⭐","⭐","⭐⭐⭐"] and P["cells"]==4, f"A 퍼즐 길: 깬 돌 ⭐ 표시 · 그림 조각 4칸 열림 {P['cls'][:4]} {P['ss'][:4]} {P['cells']}")
        await pg.set_viewport_size({"width":390,"height":844}); await pg.wait_for_timeout(500)
        P=await pg.evaluate(PATH)
        ok(P["left"]>=0 and P["right"]<=P["W"] and P["hdR"]<=P["W"] and P["btnH"]>=44 and P["xOk"], f"A 휴대폰: 돌·머리 줄 화면 안 · ◀ 메뉴 {P['btnH']}px · ✕ 누를 수 있음 {P['left']} {P['right']} {P['W']}")
        await pg.screenshot(path=OUTD+"path_phone.png")
        await pg.evaluate("()=>document.querySelector('#mgUI .c4PP [data-p=back]').click()"); await pg.wait_for_timeout(300)
        r=await pg.evaluate("()=>[MG.run.mode, !!document.querySelector('#mgUI .puM') && getComputedStyle(document.querySelector('#mgUI .puM')).display!=='none', document.querySelector('#mgUI .c4PP').classList.contains('on')]")
        ok(r==["menu",True,False], f"A ◀ 메뉴 → 4줄 팡 메뉴 {r}")
        ok(not real_errs(errs), f"A 오류 0 {real_errs(errs)[:3]}")
        await ctx.close()

        # ══ B ⛏ 박자 캐기 ══
        ctx=await br.new_context(viewport={"width":390,"height":844}, is_mobile=True, has_touch=True)
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
        await pg.route("**/*", route); await pg.goto(ORIGIN+"proto/house.html"); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{ Object.keys(localStorage).filter(k=>k.startsWith('hyeng_proto_')).forEach(k=>localStorage.removeItem(k)); "+LEGACY_ROOM+" }")
        await pg.reload(); await pg.wait_for_timeout(2500)
        await pg.evaluate("()=>{ HOUSE.setPick(true); HOUSE.go('village'); }"); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>HOUSE.go('mine')"); await pg.wait_for_timeout(1400)
        await pg.evaluate("()=>{ HOUSE.ffwd(13); HOUSE.regenMine(); }")
        r=await pg.evaluate("()=>{ const h=document.getElementById('mHud'); return [!!h && getComputedStyle(h).display!=='none', h?h.innerText.replace(/\\s+/g,' '):'', h?h.querySelectorAll('.lt i').length:0, h?h.querySelectorAll('.lt i.on').length:-1, document.getElementById('toast').innerText]; }")
        ok(r[0] and "콤보 0" in r[1] and r[2]==5 and r[3]==0 and "0/12" in r[1] and "햄찌" in r[4], f"B 광산에 들어가면 ⛏ 콤보 칸(등불 5 · ✨ 0/12) · 🐹 광부 햄찌 안내 {r}")
        HIT = """async ([i, gap])=>{ const a=HOUSE.mats()[HOUSE.oreType(i)]|0; if(gap>=0){ const w=gap-(performance.now()-(window._lh||0)); if(w>0) await new Promise(r=>setTimeout(r, w)); } HOUSE.mineHit(i); window._lh=performance.now(); const h=document.getElementById('mHud');
            return [HOUSE.mCombo(), (HOUSE.mats()[HOUSE.oreType(i)]|0)-a, HOUSE.mres().tut|0, HOUSE.mres().sh|0, h.querySelectorAll('.lt i.on').length, document.getElementById('toast').innerText.replace(/\\s+/g,' ')]; }"""
        base=lambda t: 2 if t=="stone" else 1
        t0=await pg.evaluate("()=>HOUSE.oreType(0)")
        r1=await pg.evaluate(HIT,[0,-1]); r2=await pg.evaluate(HIT,[0,560]); r3=await pg.evaluate(HIT,[0,560])
        ok(r1[2]==1 and "연습 1 / 3" in r1[5] and r2[0]==1 and r2[1]==base(t0)+1 and "잘했어요" in r2[5] and r3[0]==2 and r3[2]==3 and "혼자" in r3[5],
           f"B 처음 3번은 연습 — 0.56초(보통이면 이른 때)도 딱 · 3번 뒤 「이제 혼자」 {r1[:3]} {r2[:5]} {r3[:5]}")
        t1=await pg.evaluate("()=>HOUSE.oreType(1)")
        a=await pg.evaluate(HIT,[1,-1]); b=await pg.evaluate(HIT,[1,820]); c=await pg.evaluate(HIT,[1,820])
        ok(a[0]==2 and b[0]==3 and c[0]==4 and b[1]==base(t1)+1 and c[4]==4, f"B 다른 바위로 가도 콤보 이어짐 · 딱마다 등불 하나 {a[:5]} {b[:5]} {c[:5]}")
        t2=await pg.evaluate("()=>HOUSE.oreType(2)")
        a=await pg.evaluate(HIT,[2,-1]); b=await pg.evaluate(HIT,[2,820])
        ok(b[0]==5 and b[3]==1 and b[4]==5 and "반짝 바위" in b[5] and "자수정" in b[5] and "1 / 12" in b[5], f"B 딱 5번 이으면 ✨ 반짝 바위 · 정해진 첫 돌(자수정) · 등불 5개 {b}")
        c=await pg.evaluate(HIT,[2,300])
        await pg.screenshot(path=OUTD+"mine_shiny_phone.png")
        ok(c[0]==0 and c[1]==base(t2) and "콤보 5 끝" in c[5] and c[3]==1, f"B 너무 일찍 누르면 콤보만 처음부터 (캐지는 것은 그대로 · 반짝 돌은 남음) {c}")
        r=await pg.evaluate("()=>{ const m=HOUSE.mres(); return [m.cb && m.cb.b, m.cb && m.cb.d===HOUSE.dayKey(), JSON.parse(localStorage.getItem('hyeng_proto_mine')).sh, document.getElementById('mHud').innerText.replace(/\\s+/g,' ')]; }")
        ok(r[0]==5 and r[1] and r[2]==1 and "1/12" in r[3], f"B 오늘 최고 콤보 · 반짝 돌 저장 {r}")
        await pg.evaluate("()=>document.getElementById('mHud').click()"); await pg.wait_for_timeout(200)
        r=await pg.evaluate("()=>{ const D=document.getElementById('mDex'); if(!D) return null; const b=D.querySelector('.bx').getBoundingClientRect(); return [D.querySelectorAll('.g div').length, D.querySelectorAll('.g div.no').length, D.innerText.indexOf('자수정')>=0, Math.round(b.left), Math.round(b.right), innerWidth, Math.round(D.querySelector('button').getBoundingClientRect().height)]; }")
        ok(r and r[0]==12 and r[1]==11 and r[2] and r[3]>=0 and r[4]<=r[5] and r[6]>=48, f"B 콤보 칸 누르면 ✨ 반짝 돌 도감 12칸 (찾은 것 1 · 나머지 ?) {r}")
        await pg.screenshot(path=OUTD+"mine_dex_phone.png")
        await pg.evaluate("()=>document.querySelector('#mDex button').click()")
        hb=await pg.evaluate("()=>{ const b=document.getElementById('mHud').getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right), Math.round(b.top), Math.round(b.bottom), innerWidth]; }")
        tb=await pg.evaluate("()=>{ const L=[...document.querySelectorAll('button,.bar,.bbar,#bot,.dock')].filter(e=>e.offsetParent && e.id!=='mHud').map(e=>e.getBoundingClientRect()); const h=document.getElementById('mHud').getBoundingClientRect(); return L.filter(b=>!(b.right<=h.left||b.left>=h.right||b.bottom<=h.top||b.top>=h.bottom)).length; }")
        ok(not await pg.evaluate("()=>!!document.getElementById('mDex')") and hb[0]>=0 and hb[1]<=hb[4] and tb==0, f"B 도감 닫힘 · 콤보 칸 휴대폰 화면 안 · 단추와 안 겹침 {hb} {tb}")
        await pg.evaluate("()=>HOUSE.go('village')"); await pg.wait_for_timeout(800)
        r=await pg.evaluate("()=>[getComputedStyle(document.getElementById('mHud')).display, HOUSE.mCombo()]")
        ok(r==["none",0], f"B 광산을 나가면 콤보 칸 숨김 · 콤보 0 {r}")
        ok(not errs, f"B 오류 0 {errs[:3]}")
        await ctx.close()

        # ══ C 🐛 애벌레 지킴이 (텃밭 섬) ══
        for W,H,tag in [(820,1180,"pad"),(390,844,"phone")]:
            ctx=await br.new_context(viewport={"width":W,"height":H}, is_mobile=W<500, has_touch=True)
            pg=await ctx.new_page(); errs=[]; pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.route("**/*", fake); await pg.goto(ORIGIN+"proto/house.html?isle=1"); await pg.wait_for_timeout(400)
            await pg.evaluate("()=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify('BUG57'+'%s')); localStorage.setItem('hyeng_nick','포포'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_proto_ifd', '0'); }" % tag[0])
            await pg.reload(); await pg.wait_for_timeout(3000)
            await pg.evaluate("()=>HOUSE.go('isle')"); await pg.wait_for_timeout(3500)
            r=await pg.evaluate("""()=>{ for(let i=0;i<plotN;i++){ plots[i]={s:['carrot','tomato','strawberry','wheat'][i%4], g:0.6, wt:now(), le:now()}; } saveFarm();
                let i=-1; for(let k=0;k<16 && i<0;k++){ i=plots.slice(0,plotN).findIndex((pl,j)=>plotBug(pl,j)); if(i<0){ HOUSE.ffwd(3); plots.forEach(pl=>{ if(pl.s){ pl.g=0.6; pl.wt=now(); pl.le=now(); } }); } }
                try{ ISLE.fieldsBuild(); }catch(e){} const f=ISLE.SPOT.fields.find(f=>f.id===ISLE.myFd()); const [x,z]=f.door; hero.path=[]; hero.moving=false; hero.slide=null; hero.cx=x; hero.cz=z; hero.g.position.set(x+.5,0,z+.5); try{ ISLE.rebuild(); }catch(e){}
                ISLE.fieldTick(); const B=ISLE.bugG(); return {i, n:HOUSE.bugCount(), g:B?B.children.length:0, p:B&&B.children[0]?B.children[0].userData.p:-1, crop:plots[i]&&plots[i].s}; }""")
            ok(r["i"]>=0 and r["n"]>=1 and r["g"]==r["n"] and r["p"]<.3, f"C {tag} 애벌레가 밭 밖에서 나타남 (밭 그림과 따로 · 수 = 애벌레 수) {r}")
            await pg.evaluate("()=>ISLE.bugTick(1.2)"); await pg.wait_for_timeout(300)
            c=await pg.evaluate("()=>{ const C=document.getElementById('bugChip'); if(!C) return null; const b=C.getBoundingClientRect(); return [getComputedStyle(C).display, C.textContent, Math.round(b.left), Math.round(b.right), Math.round(b.top), Math.round(b.bottom), innerWidth]; }")
            ok(c and c[0]!="none" and ("%d마리" % r["n"]) in c[1] and c[2]>=0 and c[3]<=c[6], f"C {tag} 섬 칩 「🐛 밭에 애벌레가 와요! n마리」 {c}")
            await pg.evaluate("()=>{ for(let k=0;k<16;k++) ISLE.bugTick(1); }"); await pg.wait_for_timeout(200)
            a=await pg.evaluate("()=>{ const B=ISLE.bugG(), H=document.querySelector('.bugHand'), hb=H?H.getBoundingClientRect():null; return [B.children.every(g=>g.userData.p>=1), document.getElementById('toast').innerText, !!H && H.classList.contains('on'), hb?[Math.round(hb.left),Math.round(hb.top)]:null, innerWidth, innerHeight]; }")
            ok(a[0] and "냠냠" in a[1] and a[2] and 0<a[3][0]<a[4] and 0<a[3][1]<a[5], f"C {tag} 기어 와서 작물 옆 냠냠 · 처음 한 번 👆 (화면 안) {a}")
            await pg.wait_for_timeout(600); await pg.screenshot(path=OUTD+f"bug_{tag}.png")
            g0=await pg.evaluate("(i)=>plots[i].g", r["i"])
            k=await pg.evaluate("(i)=>{ const ok=HOUSE.catchBug(i); ISLE.fieldTick(); ISLE.bugTick(.1); const J=HOUSE.bugJ(); return [ok, J.j.length, J.fx, document.getElementById('toast').innerText, document.querySelector('.bugHand').classList.contains('on'), Math.round((plots[i].g-0)*100)/100]; }", r["i"])
            ok(k[0] and k[1]==1 and k[2]==1 and "애벌레 집" in k[3] and not k[4] and abs(k[5]-g0-1)<.05, f"C {tag} 톡 = 잡기 → 🫙 애벌레 집 1 · 쑥쑥 +1시간 · 👆 사라짐 {k}")
            h=await pg.evaluate("""()=>{ const J=HOUSE.bugJ(); J.j=J.j.map(([c,d])=>[c,'2000-01-01']); localStorage.setItem('hyeng_proto_bugj', JSON.stringify(J)); const n=HOUSE.bugHatch(); const J2=HOUSE.bugJ();
                ISLE.fieldTick(); ISLE.bugTick(.2); const F=ISLE.bflyG(); return [n, J2.j.length, J2.bf, document.getElementById('toast').innerText, ISLE.bflyCode(), F?F.children.length:0, F&&F.children[0]?Math.round(F.children[0].position.y*100)/100:0]; }""")
            ok(h[0]==1 and h[1]==0 and sum(h[2].values())==1 and "나비" in h[3] and len(h[4])==1 and h[5]>=1 and 0.8<h[6]<1.6, f"C {tag} 다음 날 🦋 나비가 나옴 (작물에 맞는 나비) · 내 밭 위를 날아요 {h}")
            await pg.wait_for_timeout(400); await pg.screenshot(path=OUTD+f"bfly_{tag}.png")
            await pg.evaluate("()=>document.getElementById('bugChip') ? HOUSE.openBugDex() : HOUSE.openBugDex()"); await pg.wait_for_timeout(200)
            d=await pg.evaluate("()=>{ const D=document.getElementById('bugDex'), b=D.querySelector('.bx').getBoundingClientRect(); return [D.querySelectorAll('.g div').length, D.querySelectorAll('.g div.no').length, D.innerText.replace(/\\s+/g,' ').slice(0,90), Math.round(b.left), Math.round(b.right), innerWidth, Math.round(b.top), Math.round(b.bottom), innerHeight]; }")
            ok(d[0]==8 and d[1]==7 and "1 / 8" in d[2] and d[3]>=0 and d[4]<=d[5] and d[6]>=0 and d[7]<=d[8], f"C {tag} 🦋 나비 도감 8칸 (찾은 것 1) · 화면 안 {d}")
            await pg.screenshot(path=OUTD+f"bugdex_{tag}.png")
            await pg.evaluate("()=>document.querySelector('#bugDex button').click()")
            await pg.evaluate("()=>HOUSE.go('yard')"); await pg.wait_for_timeout(900)
            ok(await pg.evaluate("()=>getComputedStyle(document.getElementById('bugChip')).display==='none'"), f"C {tag} 섬을 나가면 칩 숨김")
            ok(not errs, f"C {tag} 오류 0 {errs[:3]}")
            await ctx.close()
        await br.close()
    print("BAD:", len(bad)); sys.exit(1 if bad else 0)
if __name__=="__main__": asyncio.run(main())
