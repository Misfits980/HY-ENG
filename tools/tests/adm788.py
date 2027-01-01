"""(v788) 👩‍🏫 관리 화면 더 다듬기 — 사용자(01-01 16:09): 「광리자모드랑 … 더다듬어줘야해 관리자랑」
  ① 휴대폰 🏠 오늘 맨 위 = 지금 막힌 아이(바로 💡 보내기 · 이름 누르면 그 아이) · 없으면 안 보임 · PC 는 오른쪽 칸에 있으니 겹쳐 안 보임
  ② 챙길 아이가 많으면 몇 명만 먼저 → 누르면 다 · 「수업 시작」이 목록을 안 가림
  ③ 📢 보내기: 단추에 「누구에게 무엇」이 그대로 · 덜 고르면 무엇이 빠졌는지 · 휴대폰에서도 단추가 늘 보임 · PC 는 두 칸
  ④ ⏰ 언제 했나: 이름과 막대가 같은 줄 · 옆 넘침 0 · 오류 0"""
import asyncio, sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import adm753 as A
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        for w, h in ((390, 844), (1366, 900)):
            ph = w < 640; errs = []; ctx, pg = await A.page(br, w, h, "today", errs=errs); E = pg.evaluate; await pg.wait_for_timeout(600)
            ok(await E("()=>{ const e=document.getElementById('tdSos'); return !!e && !e.innerText.trim() && e.getBoundingClientRect().height===0; }"), "① %d 막힌 아이가 없으면 빈 칸도 없음" % w)
            await E(A.NOWSEED); await pg.wait_for_timeout(1200); await E("()=>{ HyNowT.paint(); }"); t = await E("()=>document.getElementById('tdSos').innerText.replace(/\\s+/g,' ')")
            if ph:
                ok("콩콩" in t and "library" in t and "1명" in t, "① 지금 막힌 아이 「%s」" % t[:60])
                r = await E("()=>{ const a=document.querySelector('#tdSos .n3Sos').getBoundingClientRect(), b=document.querySelector('#adBody .a2Stats').getBoundingClientRect(); return a.bottom<b.top; }"); ok(r, "① 숫자 셋보다 위")
                await pg.click("#tdSos [data-ad=nwTip]"); await pg.wait_for_timeout(700); ok(await E("()=>FB.get('/hy/tnote').then(v=>JSON.stringify(v||'')).catch(()=>'')") is not None and "보냄" in await E("()=>document.getElementById('tdSos').innerText"), "① 💡 누르면 바로 보내고 「✓ 보냄」")
                await E("()=>document.querySelector('#tdSos .n3Sos .t').click()"); await pg.wait_for_timeout(600); ok(await E("()=>{ const s=document.querySelector('.adKidSh'); return !!s && /콩콩/.test(s.innerText); }"), "① 이름을 누르면 그 아이 화면"); await E("()=>{ const b=[...document.querySelectorAll('.adKidSh button')].find(x=>/뒤로/.test(x.textContent)); b && b.click(); }"); await pg.wait_for_timeout(600); ok(await E("()=>{ const e=document.querySelector('.adKidSh'); return !e || e.hidden || !e.offsetParent && getComputedStyle(e).display==='none'; }"), "① ← 뒤로 = 오늘 화면")
            else: ok(not t.strip(), "① PC 는 오른쪽 「지금 접속」 칸에만")
            n0 = await E("()=>document.querySelectorAll('#adBody .a2Who').length"); mb = await E("()=>{ const b=document.querySelector('#adBody .a2More.care'); return b ? b.textContent : ''; }")
            if ph:
                ok(n0 == 4 and "나머지 2명" in mb, "② 챙길 아이 6명 → 4명 먼저 + 「%s」" % mb); await pg.click("#adBody .a2More.care"); await pg.wait_for_timeout(500); ok(await E("()=>document.querySelectorAll('#adBody .a2Who').length===6 && !document.querySelector('#adBody .a2More.care')"), "② 누르면 6명 다")
                ok(await E("()=>getComputedStyle(document.querySelector('#adBody .tdyGoW')).position") == "static", "② 「수업 시작」이 목록 위를 덮지 않음")
            else: ok(n0 == 6 and not mb, "② PC 는 6명 그대로")
            # 보내기
            await E("()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem('hyeng_admin_v2s'))||{}; }catch(e){} o.sd='gem'; localStorage.setItem('hyeng_admin_v2s',JSON.stringify(o)); Admin._tab('send'); }"); await pg.wait_for_timeout(700)
            L = "()=>[document.getElementById('adSendGo').textContent, document.getElementById('adSendQ').textContent, document.getElementById('adSendGo').classList.contains('rdy')]"
            a = await E(L); await pg.click('#adBody .adWhoPick .adKid[data-n="콩콩"]'); b = await E(L); await pg.click('#adValQ [data-v="+30"]'); c = await E(L)
            ok(a[0] == "📮 보내기" and "누구에게 · 무엇" in a[1] and not a[2] and "무엇을" in b[1] and c[0] == "📮 콩콩에게 💎 +30 보내기" and c[1] == "" and c[2], "③ %d 단추 글 %s → %s → %s" % (w, a[1], b[1], c[0]))
            await pg.fill("#adVal", "-5"); d = await E(L); ok(d[0] == "📮 콩콩에게 💎 -5 보내기" and await E("()=>!document.querySelector('#adValQ .go')"), "③ 직접 적어도 바로 바뀜 「%s」" % d[0])
            await pg.click('#adWhoSeg [data-k="all"]'); e = await E(L); ok(e[0] == "📮 모두에게 💎 -5 보내기" and await E("()=>!document.querySelector('.adWhoPick .adKid.on')"), "③ 모두 「%s」" % e[0])
            await pg.select_option("#adKind", "이름권"); f = await E(L); ok(f[0] == "📮 모두에게 🎫 이름 변경권 보내기", "③ 다른 것도 「%s」" % f[0])
            r = await E("()=>{ const b=document.getElementById('adSendGo').getBoundingClientRect(), n=document.getElementById('adNav'), t=n && n.offsetParent!==null || n && getComputedStyle(n).position==='fixed' ? n.getBoundingClientRect().top : innerHeight, c=[...document.querySelectorAll('#adBody .sd2>.adCard')].map(x=>Math.round(x.getBoundingClientRect().top)); return {in:b.top>0 && b.bottom<=(t>0?t:innerHeight)+1, same:c[0]===c[1]}; }")
            ok(r["in"] and r["same"] == (not ph), "③ %d 보내기 단추가 화면 안 · %s %s" % (w, "한 줄로" if ph else "두 칸", r))
            # 언제 했나
            await E("()=>{ const s=Math.round(Date.now()/1000), K=HyBoss.kids(), k=Object.keys(K).find(x=>K[x].n==='토토'); return FB.set('/hy/day/'+HyDay.key()+'/'+k+'/tl/m'+(s-3000).toString(36),[s-3000,s-900]); }"); await E("()=>{ let o={}; try{ o=JSON.parse(localStorage.getItem('hyeng_admin_v2s'))||{}; }catch(e){} o.rv='today'; o.rc='all'; localStorage.setItem('hyeng_admin_v2s',JSON.stringify(o)); Admin._tab('rec'); }"); await pg.wait_for_timeout(1200)
            await E("()=>{ document.querySelectorAll('#adBody .adCard.acc:not(.cI), #adBody .adCard.shut').forEach(()=>0); const b=[...document.querySelectorAll('#adBody button')].find(x=>/모두 펼치기/.test(x.textContent)); b&&b.click(); }"); await pg.wait_for_timeout(500)
            r = await E("()=>{ const R=[...document.querySelectorAll('#adBody .whGrid .whRow:not(.whAx)')].filter(x=>x.offsetParent); if(!R.length) return null; const q=R[0], n=q.querySelector('.whN').getBoundingClientRect(), b=q.querySelector('.whBar').getBoundingClientRect(); return [Math.round(Math.abs((n.top+n.bottom)/2-(b.top+b.bottom)/2)), Math.round(b.height), Math.round(b.width)]; }"); ok(r and r[0] <= 3 and r[1] >= 18 and r[2] > 150, "④ %d 이름과 막대가 같은 줄 %s" % (w, r))
            ok(await E("()=>document.documentElement.scrollWidth<=innerWidth+1") and not errs, "④ %d 옆 넘침 없음 · 오류 0 %s" % (w, errs[:2])); await ctx.close()
        await br.close()
    print("\n결과:", "모두 통과" if not bad else "실패 " + str(len(bad)) + " " + str(bad)); sys.exit(1 if bad else 0)
asyncio.run(main())
