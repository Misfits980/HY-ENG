"""(v787) 👩‍🏫 관리 화면 낮 모양 + 🏝 마을 기록 — 사용자(01-01): 「… 관리자모드랑 다 이번에 한번다시해줘」
  ① 아이 기기: 놀이 기록 한 줄(TREP.sum) = 낚시 · 광산 · 타워 · OX · 오락실 숫자만 · 바뀌었을 때만 · 선생님 기기 / 모르는 공용 패드는 안 올림
  ② 선생님: 👥 아이들 → 🏝 마을 = 오늘 온 아이 · 칭찬할 기록(1등) · 아이 카드 · 반 고르기 · 정렬 · 아이 한 명에도 · 기록이 없으면 안내
  ③ 모든 탭 글자 대비 4 이상 · 12px 보다 작은 글 거의 없음 · 휴대폰 옆 넘침 0 · 오류 0"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import adm753 as A
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
TN = """()=>{ const now=Date.now(), dk=HyDay.key(), K=HyBoss.kids(), by={}; Object.keys(K).forEach(k=>by[K[k].n]=k); const P={};
  P[by['토토']]={n:'토토',t:'t1',at:now-36e5,f:[12,40,20,64],m:[3,9],w:32,x:6,g:{arena:[5,2],bowl:[3,120]}}; P[by['콩콩']]={n:'콩콩',t:'t1',at:now-26*36e5,f:[30,90,55,64],w:12}; P['d9zz']={n:'마루',t:'t2',at:now-3*864e5,x:9,g:{fruit:[4,3240]}};
  const s=Math.round(now/1000); return Promise.all([FB.set('/hy/day/tn',P), FB.set('/hy/day/'+dk+'/'+by['토토']+'/tl/m'+(s-1800).toString(36),[s-1800,s-360])]); }"""
CON = """()=>{ const P=c=>{ const m=c.match(/[\\d.]+/g).map(Number); return [m[0],m[1],m[2],m[3]==null?1:m[3]]; }, L=c=>{ const f=x=>{ x/=255; return x<=.04045?x/12.92:Math.pow((x+.055)/1.055,2.4); }; return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]); }, ov=(a,b)=>[0,1,2].map(i=>a[i]*a[3]+b[i]*(1-a[3])).concat(1);
 const bg=e=>{ const S=[]; for(let x=e;x;x=x.parentElement){ const s=getComputedStyle(x), g=s.backgroundImage; if(g && g!=='none'){ if(/url\\(/.test(g)) return null; const m=(g.match(/rgba?\\([^)]*\\)/g)||[]).map(P); if(m.length){ const a=[0,1,2,3].map(i=>m.reduce((q,v)=>q+v[i],0)/m.length); S.push(a); if(a[3]>.95) break; } } const c=P(s.backgroundColor); S.push(c); if(c[3]>.99) break; } let b=[255,255,255,1]; for(let i=S.length-1;i>=0;i--) b=ov(S[i],b); return b; };
 const lo=[], sm=[]; document.querySelectorAll('#shAdmin *').forEach(e=>{ if(!e.offsetParent || e.closest('.adTabs,.a3T,[disabled]')) return; const t=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(''); if(!/[\\w가-힣]/.test(t)) return; const r=e.getBoundingClientRect(), s=getComputedStyle(e); if(r.width<2||r.height<2||s.visibility==='hidden') return; let op=1; for(let x=e;x;x=x.parentElement) op*=+getComputedStyle(x).opacity; if(op<.95) return; const b=bg(e); if(!b) return; const c=ov(P(s.color),b), a=L(c), d=L(b), k=(Math.max(a,d)+.05)/(Math.min(a,d)+.05); if(k<4) lo.push(k.toFixed(2)+' '+(e.className||e.tagName)+' '+t.slice(0,12)); if(parseFloat(s.fontSize)<12) sm.push((e.className||e.tagName)+' '+s.fontSize+' '+t.slice(0,8)); });
 const W=innerWidth, x=[...document.querySelectorAll('#adBody *')].filter(e=>e.offsetParent && e.getBoundingClientRect().right>W+1 && !e.closest('.adTbl,.a2Chips')).map(e=>e.className||e.tagName); return {lo:[...new Set(lo)], sm:[...new Set(sm)], x:x.slice(0,3)}; }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        for w, h in ((390, 844), (1366, 900)):
            errs = []; ctx, pg = await A.page(br, w, h, "today", errs=errs); E = pg.evaluate
            # 빈 기록 안내 먼저
            await E("()=>{ localStorage.setItem('hyeng_admin_v2s', JSON.stringify({rv:'town', rc:'all'})); Admin._tab('rec'); }"); await pg.wait_for_timeout(900); t = await E("()=>document.querySelector('#adBody .a2RcV[data-rv=town]').innerText"); ok("아직 마을 기록이 없어요" in t, "② %d 기록이 없으면 안내" % w)
            await E(TN); await pg.click("#adBody [data-ad=tnRe]"); await pg.wait_for_timeout(700)
            r = await E("()=>{ const W=document.querySelector('#adBody .a2RcV[data-rv=town]'); return {top:[...W.querySelectorAll('.tnTc')].map(b=>b.innerText.replace(/\\s+/g,' ')), n:W.querySelectorAll('.tnC').length, on:W.querySelectorAll('.tnC:not(.no)').length, a:W.querySelector('.tnS .a2S b').innerText.replace(/\\s/g,''), first:W.querySelector('.tnC b').textContent, em:W.querySelector('.tnC em').textContent}; }")
            ok(any("콩콩" in x and "30" in x for x in r["top"]) and any("마루" in x and "9" in x and "OX" in x for x in r["top"]) and any("토토" in x and "32" in x for x in r["top"]), "② %d 놀이마다 1등 %s" % (w, r["top"][:3]))
            ok(r["n"] == 10 and r["on"] == 3 and r["a"] == "1/10" and r["first"] == "토토" and r["em"] == "오늘 24분", "② %d 아이 카드 10 · 기록 3 · 오늘 온 아이 1 · 오늘 논 아이 먼저 %s" % (w, {k: r[k] for k in ("n", "on", "a", "first", "em")}))
            await pg.click("#adBody .a2RcV[data-rv=town] [data-ad=v2Rc][data-c=t2]"); await pg.wait_for_timeout(300); r = await E("()=>{ const W=document.querySelector('#adBody .a2RcV[data-rv=town]'); return [W.querySelectorAll('.tnC').length, W.querySelectorAll('.tnTc').length]; }"); ok(r[0] == 5 and r[1] >= 2, "② %d 반 고르기 → 그 반만 %s" % (w, r))
            await pg.click("#adBody .a2RcV[data-rv=town] [data-ad=v2Rc][data-c=all]"); await pg.wait_for_timeout(200); await pg.click("#adBody [data-ad=tnSo][data-s=name]"); await pg.wait_for_timeout(200)
            await pg.click("#adBody .tnC:has-text('토토')"); await pg.wait_for_timeout(600); r = await E("()=>{ const s=document.getElementById('adKidSh'); return [!s.hidden, s.querySelectorAll('.tnT').length]; }"); ok(r[0] and r[1] >= 5, "② %d 카드를 누르면 아이 한 명 · 마을 기록도 %s" % (w, r)); await E("()=>{ const b=document.querySelector('#adKidSh .kshTop .mini'); b&&b.click(); }")
            LO, SM, OV = {}, {}, {}
            for t in ("today", "now", "class", "rec", "work", "chat", "send", "prize", "set"):
                for v in (("today", "week", "town", "word", "sheet") if t == "rec" else (None,)):
                    if v: await E("(v)=>{ const o=JSON.parse(localStorage.getItem('hyeng_admin_v2s'))||{}; o.rv=v; localStorage.setItem('hyeng_admin_v2s',JSON.stringify(o)); }", v)
                    await E("(t)=>Admin._tab(t)", t); await pg.wait_for_timeout(700); r = await E(CON); n = t+(":"+v if v else "")
                    if r["lo"]: LO[n] = r["lo"][:4]
                    if r["sm"]: SM[n] = r["sm"][:4]
                    if r["x"] and w < 600: OV[n] = r["x"]
            await E("()=>{ const o=JSON.parse(localStorage.getItem('hyeng_admin_v2s'))||{}; o.rv='today'; localStorage.setItem('hyeng_admin_v2s',JSON.stringify(o)); Admin._tab('rec'); }"); await pg.wait_for_timeout(700); r = await E("()=>{ document.querySelectorAll('#adBody .acc.shut .adAcc').forEach(b=>b.click()); return [...document.querySelectorAll('#adBody .whRow:not(.whAx) .whBar')].map(b=>Math.round(b.getBoundingClientRect().width)); }"); ok(r and min(r) > 120, "③ %d ⏰ 언제 했나 시간 막대가 제 너비 (예전 4px) %s" % (w, r))
            ok(not LO, "③ %d 모든 탭 글자 대비 4 이상 %s" % (w, LO)); ok(not SM, "③ %d 12px 보다 작은 글 없음 %s" % (w, SM)); ok(not OV, "③ %d 옆 넘침 없음 %s" % (w, OV)); ok(not errs, "③ %d 오류 0 %s" % (w, errs[:2])); await ctx.close()
        await br.close()
    # ① 마을 쪽
    os.environ["HY_REAL3D"] = "1"
    import importlib, harness as H; importlib.reload(H)
    from draw635 import boot
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"]); ctx, pg, errs = await boot(br, "포포", "REP787", vp={"width": 390, "height": 844}, isle=False); pg.set_default_timeout(90000); E = pg.evaluate
        await pg.goto(H.ORIGIN + "proto/house.html?isle=1&newyear=0&xmas=0"); await pg.wait_for_timeout(2600)
        r = await E("""()=>{ dex={}; FR={}; const a=JSON.stringify(TREP.sum()); const f=FISH.slice(0,3).map(x=>x.en); dex={[f[0]]:2,[f[1]]:1,[f[2]]:4}; FR={[f[0]]:{k:3},[f[1]]:{k:2}}; mres.c={stone:4,gold:1}; store('hyeng_proto_oxb',7); store('hyeng_proto_mg',{b:{arena:{},bowl:{bw:141,dt3:60}},t:{arena:{play:5,win:2},bowl:{play:3}}}); TW.rec={'2026-12-30':{t2c:{fl:23}}}; return [a, TREP.sum(), FISH.length]; }"""); s = r[1]
        ok(s["f"] == [3, 7, 5, r[2]] and s["m"] == [2, 5] and s["w"] >= 23 and s["x"] == 7 and s["g"] == {"arena": [5, 2], "bowl": [3, 141], "dart": [0, 60]}, "① 기록 한 줄 " + json.dumps(s))
        ok(len(json.dumps(s)) < 400 and all(isinstance(x, (int, float, list, dict)) for x in s.values()), "① 숫자만 · 짧음 (%d자)" % len(json.dumps(s)))
        r = await E("""async()=>{ const P=[], o=NET.put; NET.put=(p,v)=>{ P.push([p,v]); return Promise.resolve(); }; const mt=mtId; mtId=()=>'r1'; TREP.S.force=true; const a=TREP.push(true), b=TREP.push(true); mres.c.gold=2; const c=TREP.push(false); TREP.S.at=0; const d=TREP.push(false); const dk=HY_DEVK; HY_DEVK=()=>({teacher:true,shared:false}); mres.c.gold=3; const e=TREP.push(true); HY_DEVK=dk; mtId=()=>''; const f=TREP.push(true); mtId=mt; NET.put=o; return {a,b,c,d,e,f,n:P.length,p:P[0][0],k:Object.keys(P[0][1]).sort().join()}; }""")
        ok([r[k] for k in "abcdef"] == [True, False, False, True, False, False] and r["n"] == 2 and r["p"] == "/hy/day/tn/r1", "① 바뀌었을 때만 · 1분에 한 번 · 선생님 기기 / 모르는 공용 패드는 안 올림 " + str(r)); ok(not errs, "① 오류 0 " + str(errs[:2])); await ctx.close(); await br.close()
    print("\n결과:", "모두 통과" if not bad else "실패 " + str(len(bad)) + " " + str(bad)[:600]); sys.exit(1 if bad else 0)
asyncio.run(main())
