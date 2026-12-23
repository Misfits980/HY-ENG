"""(v764) 사용자: 「올리고 다른것들도 그래픽 업데이트하면서 버그 A-Z까지 찾아서 고쳐줘」
   ① 👗 나 꾸미기 = 옷장 방 — 나·방만 그림(다른 물건이 얼굴을 못 가림) · 밀면 돌아감 · 톡 누르면 닫힘 · 닫으면 빛·카메라·층이 원래대로 (섬 · 집 · 밤)
   ② 가로 화면 = 왼쪽에 나, 오른쪽에 고르는 창 (안 겹침)
   ③ 패드에서 마을 창 글씨가 휴대폰 크기 그대로던 것 → 크게 · 창이 화면 안
   ④ 긴 창 위쪽이 까맣게 비던 것 · 가게 단추가 주인 얼굴을 가리던 것 · 편지 붙이기 · 기차역 갈 곳
   ⑥ 📚 도서관 그림책 = 문장마다 장면 그림 36장 (전엔 이모지 하나)
   ⑤ 게임 본체: 미션 창 · 이달의 나 창이 넘치지 않음 · 패드 첫 화면 카드 사진 · 기기 시계가 틀려도 「새 미션까지」가 맞음"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from harness import *
from harness import boot as gboot
from draw635 import boot
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
ST = "()=>({mask:camera.layers.mask, on:DRESS.on, room:!!(DRESS.g()&&DRESS.g().parent), hemi:+hemiL.intensity.toFixed(2), sun:+sun.intensity.toFixed(2), sr:+sun.shadow.camera.right.toFixed(1), bg:scene.background.isColor?scene.background.getHex():'그림', cls:document.body.classList.contains('dress'), av:avOpen})"
CALLS = "()=>{ renderer.info.autoReset=false; renderer.info.reset(); dirty=true; TOON.draw(); const n=renderer.info.render.calls; renderer.info.autoReset=true; return n; }"
HEAD = "()=>{ const v=hero.g.position.clone(); v.y+=.95; v.project(camera); const r=document.getElementById('avP').getBoundingClientRect(); return {x:Math.round((v.x+1)/2*innerWidth), y:Math.round((1-v.y)/2*VH()), L:Math.round(r.left), T:Math.round(r.top), W:innerWidth, H:innerHeight, R:Math.round(r.right), B:Math.round(r.bottom)}; }"
async def town(p, vp, night=False):
    br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    ctx, pg, e = await boot(br, "포포", "GFXA", vp=vp, isle=True)
    if night: await pg.evaluate("()=>{ tod=()=>'n'; envApply(true); }")
    return br, pg, e
async def main():
    async with async_playwright() as p:
        for vp, nt in (({"width": 820, "height": 1180}, False), ({"width": 1180, "height": 820}, True), ({"width": 390, "height": 844}, False)):
            nm = f"{vp['width']}×{vp['height']}" + (" 밤" if nt else ""); land = vp["width"] > vp["height"]
            br, pg, e = await town(p, vp, nt); await pg.wait_for_timeout(600)
            a = await pg.evaluate(ST); c0 = await pg.evaluate(CALLS)
            await pg.evaluate("openAv()"); await pg.wait_for_timeout(1500); b = await pg.evaluate(ST); c1 = await pg.evaluate(CALLS); h = await pg.evaluate(HEAD)
            ok(b["on"] and b["room"] and b["mask"] == 32 and b["hemi"] > .7 and c1 < c0 * .6, f"① {nm} 옷장 방 · 그리기 {c0} → {c1}번 · 밝기 {b['hemi']}")
            ok((h["x"] < h["L"] - 90 and h["R"] <= h["W"] and h["B"] <= h["H"]) if land else (h["y"] < h["T"] - 90 and abs(h["x"] - h["W"] / 2) < 20 and h["y"] > 60), f"② {nm} 얼굴이 창에 안 가림 {h}")
            v = await pg.evaluate("()=>{ const L=[]; scene.traverse(o=>{ if((o.isMesh||o.isSprite||o.isPoints) && o.layers.test(camera.layers)){ let q=o; while(q && q!==hero.g && q!==DRESS.g()) q=q.parent; if(!q) L.push(o.name||o.type); } }); return L.slice(0,5); }")
            ok(not v, f"① {nm} 나와 방 말고 그려지는 것 없음 {v}")
            x, y = (int(vp["width"] * .2), int(vp["height"] * .3)); await pg.mouse.move(x, y); await pg.mouse.down(); await pg.mouse.move(x + 60, y, steps=4); await pg.mouse.move(x + 140, y, steps=4); s = await pg.evaluate("[DRESS.spin(), +(hero.g.rotation.y-yaw).toFixed(2)]"); await pg.mouse.up(); await pg.wait_for_timeout(200)
            ok(abs(s[0] - 1.75) < .06 and await pg.evaluate("avOpen"), f"① {nm} 밀면 돌아감 {s} · 끌고 나서 창이 안 닫힘")
            await pg.evaluate("()=>{ window.__g=hero.g; document.querySelectorAll('[data-avt]')[1].click(); const c=[...document.querySelectorAll('#avBody .chip:not(.lk):not(.on)')]; c[0].click(); }"); await pg.wait_for_timeout(500)
            ok(await pg.evaluate("()=>{ let n=0,m=0; hero.g.traverse(o=>{ if(o.isMesh){ n++; if(o.layers.test(camera.layers)) m++; } }); return hero.g!==window.__g && n>5 && n===m; }"), f"① {nm} 갈아입어도 그대로 보임")
            await pg.mouse.click(x, y); await pg.wait_for_timeout(900); d = await pg.evaluate(ST)
            ok(not d["on"] and not d["av"] and d["mask"] == 1 and not d["room"] and not d["cls"] and d["hemi"] == a["hemi"] and d["sun"] == a["sun"] and d["bg"] == a["bg"] and d["sr"] == a["sr"], f"① {nm} 톡 → 닫히고 원래 빛 {d}")
            if not land and vp["width"] > 700:
                await pg.evaluate("ISLE.enterHome()"); await pg.wait_for_function("()=>place.key==='room' && !trip.busy", timeout=20000); await pg.wait_for_timeout(700); a = await pg.evaluate(ST)
                await pg.evaluate("openAv()"); await pg.wait_for_timeout(900); b = await pg.evaluate(ST); await pg.evaluate("closeAv()"); await pg.wait_for_timeout(700); d = await pg.evaluate(ST)
                ok(b["on"] and d == a, f"① 집에서도 열고 닫으면 그대로 {d}")
                await pg.evaluate("openAv()"); await pg.wait_for_timeout(300); await pg.evaluate("HOUSE.exitRoom()"); await pg.wait_for_function("()=>place.key==='isle' && !trip.busy", timeout=20000); await pg.wait_for_timeout(700); d = await pg.evaluate(ST)
                ok(d["mask"] == 1 and not d["on"] and not d["cls"] and not d["av"], f"① 옷장 방을 켠 채 밖으로 나가도 안 남음 {d}")
            # ③ 창 글씨
            if vp["width"] > 700:
                await pg.evaluate("()=>{ gems=900; ['bread','wood','apple'].forEach(n=>{ try{ if(MAT[n]) addMat(n,3); }catch(e){} }); }"); R = []
                for w in ("TFAC.openMuseum()", "TECO.openBank()", "TECO.openUpg()", "HOMEX.openUp()", "HOUSE.openFurn()", "HOUSE.openBag()", "ISLE.openHouse()", "VIL.open()", "GUEST.openBook()", "TFAC.openSnack()"):
                    await pg.evaluate("(w)=>(0,eval)(w)", w); await pg.wait_for_timeout(1300)
                    for _ in range(7):   # 올라오는 움직임이 느린 기기에서 덜 끝났을 수 있음
                        r = await pg.evaluate("""()=>{ const W=[...document.querySelectorAll('.hlP.on .lb,.sheet.on,#upP.on .lb,#lotP.on .lb,#hsP.on .lb')].pop(); if(!W) return null; const q=W.getBoundingClientRect(); let z=1,e=W; while(e){ z*=parseFloat(getComputedStyle(e).zoom)||1; e=e.parentElement; }
                        let n=0,s=0; const T=document.createTreeWalker(W,4); while(T.nextNode()){ const t=T.currentNode.textContent.trim(), P=T.currentNode.parentElement; if(!t||!P.offsetParent) continue; n+=t.length; if(parseFloat(getComputedStyle(P).fontSize)*z<12.9) s+=t.length; } return {z:+z.toFixed(2), sm:Math.round(s/n*100), in:q.left>=-1&&q.right<=innerWidth+1&&q.top>=-1&&q.bottom<=innerHeight+1}; }""")
                        if r and r['in']: break
                        await pg.wait_for_timeout(600)
                    R.append((w.split(".")[1][:-2], r)); await pg.evaluate("()=>{ for(let k=0;k<3;k++) document.querySelectorAll('[aria-label=닫기],.x,.stX,[data-x]').forEach(b=>{ if(b.offsetParent) try{ b.click(); }catch(e){} }); }"); await pg.wait_for_timeout(300)
                z = 1.14 if land else 1.25; lim = 45 if land else 12
                ok(all(r and abs(r["z"] - z) < .02 and r["in"] for _, r in R), f"③ {nm} 창 10개 {z}배 · 화면 안 {[(k, r) for k, r in R if not r or abs(r['z'] - z) > .02 or not r['in']]}")
                ok(sum(r["sm"] for _, r in R if r) / len(R) < lim, f"③ {nm} 13px 아래 글 평균 {sum(r['sm'] for _, r in R if r)/len(R):.0f}% (전엔 절반 넘음)")
            if not land and vp["width"] > 700:
                await pg.evaluate("HOMEX.openUp()"); await pg.wait_for_timeout(700); r = await pg.evaluate("()=>{ const L=document.querySelector('#upP .lb'); return getComputedStyle(L).backgroundColor; }"); await pg.evaluate("document.querySelector('#upP .x').click()")
                ok("0.99" in r, f"④ 긴 창 바탕 = 아주 조금 비침 {r}")
                ok(await pg.evaluate("()=>{ let s=0; ISLE.G.traverse(o=>{ if(o.material && o.material.alphaMap && o.material.transparent) s++; }); return s; }") == 0, "④ 땅 그늘이 딱딱한 검은 동그라미로 안 보임")
            # ⑥ 📚 그림책
            await pg.evaluate("TFAC.openLib()"); await pg.wait_for_function("()=>window.BOOKART && document.querySelectorAll('#tfLb .bkC').length===6", timeout=15000)
            r = await pg.evaluate("()=>{ const L=[]; TFAC.BOOKS.forEach(b=>b.p.forEach((q,i)=>{ if(!BOOKART.has(b.id,i)) L.push(b.id+i); else { const s=BOOKART.page(b.id,i); if(s.length<900 || /undefined|NaN/.test(s)) L.push(b.id+i+'!'); } })); return L; }")
            ok(not r, f"⑥ {nm} 그림책 36쪽 모두 장면 그림 {r}")
            await pg.evaluate("document.querySelector('#tfLb [data-bk=\"0\"]').click()"); await pg.wait_for_timeout(500)
            r = await pg.evaluate("()=>{ const L=document.querySelector('#tfLb .lb'), p=document.querySelector('#tfLb .bkP').getBoundingClientRect(), n=document.querySelector('#tfLb [data-next]').getBoundingClientRect(); return {over:L.scrollHeight-L.clientHeight, w:Math.round(p.width), next:n.bottom<=innerHeight && n.height>=40}; }")
            ok(r["over"] <= 2 and r["w"] > 250 and r["next"], f"⑥ {nm} 책 읽기 한 화면 {r}")
            await pg.evaluate("()=>{ for(let i=0;i<6;i++) document.querySelector('#tfLb [data-next]').click(); }"); await pg.wait_for_timeout(500)
            r = await pg.evaluate("()=>{ const B=document.querySelector('#hqP.on .b'); if(!B) return null; const q=B.getBoundingClientRect(); return {pic:!!B.querySelector('.bkP'), n:B.querySelectorAll('.o button').length, in:q.top>=0&&q.bottom<=innerHeight, h:Math.min(...[...B.querySelectorAll('.o button')].map(b=>Math.round(b.getBoundingClientRect().height)))}; }")
            ok(r and r["pic"] and r["n"] == 3 and r["in"] and r["h"] >= 48, f"⑥ {nm} 책 퀴즈도 그림으로 {r}")
            ok(not e, f"{nm} 오류 없음 {e[:3]}"); await br.close()
        # ⑤ 게임 본체
        b = await p.chromium.launch()
        for nm, vp in (("TV", (1920, 1080)), ("가로 휴대폰", (915, 412)), ("패드", (820, 1180)), ("가로 패드", (1180, 820))):
            pg = await b.new_page(viewport={"width": vp[0], "height": vp[1]}); errs = []; pg.on("pageerror", lambda x: errs.append(str(x)[:160])); await gboot(pg)
            r = await pg.evaluate("async()=>{ const o={}; DM.view(); await new Promise(z=>setTimeout(z,250)); let d=document.querySelector('#dmView .rdJoinIn'); o.mission=d.scrollHeight-d.clientHeight; const q=d.getBoundingClientRect(); o.in=q.top>=0&&q.bottom<=innerHeight+1; document.querySelectorAll('#dmView').forEach(x=>x.remove()); return o; }")
            ok(r["mission"] <= 2 and r["in"], f"⑤ {nm} 미션 창 안 넘침 {r}")
            if vp[0] > 700 and vp[1] > 700:
                await pg.evaluate("()=>{ const b=document.getElementById('btnPlay')||document.querySelector('#scStart .primary'); b&&b.click(); }"); await pg.wait_for_timeout(900)
                r = await pg.evaluate("()=>{ const t=document.querySelector('#selRule .tile.card[data-v=town]'); if(!t) return null; const s=getComputedStyle(t).backgroundImage+[...t.querySelectorAll('*')].map(x=>getComputedStyle(x).backgroundImage).join(''); return s.indexOf('town-card')>=0; }")
                ok(r is not False, f"⑤ {nm} 마을 카드 = 새 마을 사진 {r}")
            ok(not real_errs(errs), f"⑤ {nm} 오류 없음 {errs[:3]}"); await pg.close()
        await b.close()
    print("BAD", len(bad)); sys.exit(1 if bad else 0)
if __name__ == "__main__": asyncio.run(main())
