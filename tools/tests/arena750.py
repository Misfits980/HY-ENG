"""(v750) 💦 물총 아레나 새 화면 — 사용자 「총을 손으로 잡고 쏘는 느낌도 안 들고 UI 들이 너무 성의 없어」 → 「텍스트가 많아서 시야를 가리는 게 너무 많아」 → 「그냥 UI 랑 물총 잔상만 올리자」
   ① 두 손: 8가지 무기 모두 손이 붙음(예전 공 손 숨김) · 재질마다 한 덩어리(그리기 7번 이하) · 쌍권총 왼손 = 왼쪽 한 자루에 붙음 · 무기 바꾸면 같은 모양 다시 씀
   ② 물줄기가 내 화면 총구에서 나감 (총구를 찍은 자리 ↔ 물줄기 시작 자리 40px 안)
   ③ 물길: 그림 8칸 · 지난 ✓(d) · 지금(c) · 다음(f n) · 물 차오름(--i) / 쏘기 단추 = 지금 무기 그림 / 무기 이름 줄 숨김
   ④ 순위 = 메달 동그라미 · 소식 한 줄 · 물통 70% 넘으면 빨강
   ⑤ 손 그림 안내 = 3·2·1 때만 (GO! 뒤 사라짐) · 화면 글자 수 줄어듦"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from arena599 import boot
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
TXT = """()=>{ const ui=document.getElementById('mgUI'); let n=0; const w=document.createTreeWalker(ui, NodeFilter.SHOW_TEXT); while(w.nextNode()){ const t=w.currentNode, e=t.parentElement; if(!e) continue; const cs=getComputedStyle(e); if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.fontSize)<1||!e.getClientRects().length) continue; let hid=false; for(let p=e;p&&p!==ui;p=p.parentElement){ const c=getComputedStyle(p); if(c.display==='none'||c.visibility==='hidden'||+c.opacity===0){ hid=true; break; } } if(!hid) n+=t.nodeValue.replace(/\\s/g,'').length; } return n; }"""
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        ctx, P, errs = await boot(br, 844, 390); E = P.evaluate
        await E("()=>MG.enter('arena',{md:'gun'})"); await P.wait_for_timeout(2500)
        await E("()=>{ const R=MG.run; R.setMap('pool'); R.beginSolo(); for(let i=0;i<200 && R.phase!=='play';i++) MG.step(.05,false); for(let i=0;i<20 && R.time.cd>2.2;i++) MG.step(.05,false); }")
        await P.wait_for_timeout(150)
        r = await E("()=>{ const h=document.querySelector('#mgUI .aHint'); return [h.classList.contains('ic'), getComputedStyle(h).display, h.querySelectorAll('svg').length, MG.run.time.cd>0]; }")
        ok(r[0] and r[1] != "none" and r[2] == 3 and r[3], f"⑤ 3·2·1 = 손 그림 안내 3개 {r}")
        await P.screenshot(path=OUT + "arena750_cd.png")
        r = await E("()=>{ const R=MG.run; for(let i=0;i<90 && R.time.cd>0;i++) MG.step(.05,false); for(let i=0;i<4;i++) MG.step(.05,false); return [R.time.cd<=0, getComputedStyle(document.querySelector('#mgUI .aHint')).display]; }")
        ok(r[0] and r[1] == "none", f"⑤ GO! 뒤 안내 사라짐 {r}")
        n = await E(TXT); ok(n <= 40, f"⑤ 놀 때 화면 글자 {n}자 (예전 91자 · 40 아래)")
        # ① 두 손 — 8가지
        r = await E("""()=>{ const R=MG.run, VM=R.VM, out=[]; for(let w=0;w<8;w++){ R.me.wi=w; R.vmSet(w); MG.step(.016,true); const G=VM.children.find(o=>o.type==='Group' && o.children.some(c=>c.name==='vmArms')) || null; let arms=null, twinArms=null, ball=null;
            VM.traverse(o=>{ if(o.name==='vmArms'){ if(o.parent && o.parent.parent && o.parent.parent.name!=='') {} if(!arms) arms=o; else twinArms=o; } if(o.isMesh && o.geometry && o.geometry.type==='SphereGeometry' && o.geometry.parameters.radius===.07) ball=o; });
            out.push({w, arms:!!arms, n:arms?arms.children.length:0, twin:!!twinArms, ball:ball?ball.visible:null, on:VM.userData.arms}); } return out; }""")
        ok(all(x["arms"] and x["on"] and x["ball"] is False for x in r), "① 8가지 무기 모두 두 손 · 예전 공 손 숨김 %s" % [(x["w"], x["arms"], x["ball"]) for x in r])
        ok(all(1 <= x["n"] <= 7 for x in r), "① 손·소매 = 재질마다 한 덩어리 (%s)" % [x["n"] for x in r])
        ok(r[1]["twin"] and not r[0]["twin"], "① 쌍권총 = 왼손이 왼쪽 한 자루에 %s" % r[1])
        r = await E("()=>{ const R=MG.run, VM=R.VM; R.vmSet(2); let a=null; VM.traverse(o=>{ if(o.name==='vmArms' && !a) a=o; }); R.vmSet(3); R.vmSet(2); let b=null; VM.traverse(o=>{ if(o.name==='vmArms' && !b) b=o; }); return a===b; }")
        ok(r, "① 무기 다시 = 만든 손 다시 씀 (새로 안 만듦)")
        # ② 물줄기 시작 = 화면 총구
        r = await E("""()=>{ const R=MG.run, me=R.me, VM=R.VM; me.wi=2; R.vmSet(2); MG.step(.016,true); const m=R.muzzle(me).project(R.cam); const t=R.vmTip().applyMatrix4(VM.matrixWorld).project(R.vmC);
            return [(m.x-t.x)*innerWidth/2, (m.y-t.y)*innerHeight/2]; }""")
        d = (r[0] ** 2 + r[1] ** 2) ** .5
        ok(d < 40, f"② 물줄기 시작 ↔ 화면 총구 {d:.0f}px")
        # ③ 물길 · 쏘기 단추
        r = await E("""()=>{ const R=MG.run; R.me.wi=2; R.vmSet(2); R.fireIc(); R.drawLadder(); const L=document.querySelector('#mgUI .aLad'), B=[...L.querySelectorAll('b')];
            const im=document.querySelector('#mgUI [data-b=fire] img.aWi'); return [B.length, B.filter(b=>b.querySelector('img')).length, B.map(b=>b.className).join('|'), L.style.getPropertyValue('--i'), getComputedStyle(L.querySelector('i.wt')).width, im?im.getAttribute('src'):'', getComputedStyle(document.querySelector('#mgUI .aWpn')).display]; }""")
        ok(r[0] == 8 and r[1] == 8, f"③ 물길 = 그림 8칸 {r[:2]}")
        ok(r[2].startswith("d|d|c") and "f n" in r[2], f"③ 지난 ✓ · 지금 · 다음 {r[2]}")
        ok(r[3] == "2" and float(r[4].replace("px", "")) > 60, f"③ 물이 지금 칸까지 차오름 --i={r[3]} · {r[4]}")
        ok(r[5].endswith("w2-shot.webp"), f"③ 쏘기 단추 = 지금 무기 그림 {r[5]}")
        ok(r[6] == "none", "③ 무기 이름 줄 숨김")
        await P.wait_for_timeout(400)
        r = await E("()=>[...document.querySelectorAll('#mgUI .aLad img, #mgUI [data-b=fire] img')].map(i=>i.complete && i.naturalWidth>0).every(Boolean)")
        ok(r, "③ 무기 그림 다 불러옴")
        # ④ 순위 · 소식 · 물통
        r = await E("""()=>{ const R=MG.run; R.drawBoard && R.drawBoard(); const bd=document.querySelector('#mgUI .aBd'); for(let i=0;i<4;i++) R.feedAdd && R.feedAdd('Tom', 'Lily', '💦'); R.drawFeed && R.drawFeed();
            R.me.soak=80; MG.step(.016,false); const hot=document.querySelector('#mgUI .aSoak').classList.contains('hot'); R.me.soak=10; MG.step(.016,false); const cold=document.querySelector('#mgUI .aSoak').classList.contains('hot');
            return [bd.querySelectorAll('div i.g, div i.s, div i.b').length, document.querySelectorAll('#mgUI .aFd > div').length, hot, cold]; }""")
        ok(r[0] == 3, f"④ 순위 = 금·은·동 메달 {r[0]}")
        ok(r[1] <= 1, f"④ 소식 = 한 줄 {r[1]}")
        ok(r[2] and not r[3], f"④ 물통 70% 넘으면 빨강 {r[2:]}")
        await P.screenshot(path=OUT + "arena750_play.png")
        ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:2])
        await br.close()
    print("\nFAIL" if bad else "\nPASS", len(bad)); sys.exit(1 if bad else 0)
if __name__ == "__main__": asyncio.run(main())
