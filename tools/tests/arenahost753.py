"""(v753 P3-3 · S7 나 (d)) 💦 물총 아레나 — 방장이 바뀌면 봇 줄(track) 비우기
   둘(토토 = 방장 · 콩콩)이 같이 하기 → 시작 → 가짜 세 번째 기기 「CCCC」(쿠키)를 방장으로 (h/c) → CCCC 시계는 3초 늦음 · 봇을 5m 옆에서 1.5m/초로 움직임
   ① 둘이 같이 시작 · 콩콩 = 받는 쪽 · 봇 모두 토토 것을 받아 그림
   ② 방장이 바뀐 뒤 0.8~2.6초 동안 콩콩 화면 봇 ↔ 새 방장 자리 거리 가운데 1.2m 아래
      (전: 새 방장 것을 보낸 시각이 「옛것」이라 버려 ~5m 떨어진 채 그대로 → 3초 뒤 툭)
      · 한 번 더(가짜 「DDDD」 젤리): 방장 바뀜이 먼저 오고 새 방장 첫 자리는 0.4초 뒤 · 옛 방장이 0.1초 뒤 한 번 더 보냄 · 시계 3초 더 늦음
   ③ 토토 화면도 방장이 아님 → 봇을 받아 그림 · 페이지 오류 없음
   가짜 Firebase(fakefb) · 가짜 계속 받기(FAKE_ES · mgnet714 와 같은 것을 옮겨 씀) · 죽은 프록시(harness) · service_workers=block · 진짜 3D(swiftshader) → 무거운 줄"""
import asyncio, sys, os
os.environ["HY_REAL3D"] = "1"
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from fakefb import fake
from playwright.async_api import async_playwright

FAKE_ES = """(()=>{ class FES{ constructor(url){ this.url=url; this.readyState=0; this.L={}; this.first=true; this.closed=false; this.onerror=null; setTimeout(()=>this.run(), 30); }
    addEventListener(k,f){ (this.L[k]=this.L[k]||[]).push(f); } close(){ this.closed=true; this.readyState=2; }
    emit(k,m){ (this.L[k]||[]).forEach(f=>{ try{ f({data:JSON.stringify(m)}); }catch(e){} }); }
    async run(){ this.readyState=1; while(!this.closed){ let d=null; try{ const r=await fetch(this.url+(this.url.indexOf('?')>=0?'&':'?')+'fes=1', {cache:'no-store'}); d=await r.json(); }catch(e){} if(this.closed) break; this.diff(d); await new Promise(r=>setTimeout(r,40)); } }
    diff(d){ const J=x=>JSON.stringify(x===undefined?null:x); if(this.first){ this.first=false; this.prev=JSON.parse(J(d)); this.emit('put',{path:'/',data:d}); return; }
      const P=this.prev||{}, N=d||{}; if(!d && this.prev){ this.emit('put',{path:'/',data:null}); this.prev=null; return; }
      new Set([...Object.keys(P),...Object.keys(N)]).forEach(k=>{ const a=P[k], b=N[k]; if(J(a)===J(b)) return;
        if(a && b && typeof a==='object' && typeof b==='object' && !Array.isArray(a) && !Array.isArray(b) && k!=='h'){ new Set([...Object.keys(a),...Object.keys(b)]).forEach(kk=>{ if(J(a[kk])!==J(b[kk])) this.emit('put',{path:'/'+k+'/'+kk, data:b[kk]===undefined?null:b[kk]}); }); }
        else this.emit('put',{path:'/'+k, data:b===undefined?null:b}); });
      this.prev=JSON.parse(J(d)); } }
  window.EventSource=FES; })();"""

# 콩콩 화면에서: 가짜 기기 nc 를 살아 있게 하고 방장으로 → lag ms 늦은 시계로 봇 자리를 0.12초마다 보냄 → 콩콩 화면 봇이 따라오는지 잼
#   dly = 새 방장의 첫 자리가 「방장 바뀜」보다 dly ms 늦게 옴 (진짜 Firebase 순서: 받는 쪽은 방장 바뀜을 먼저 보고, 새 방장은 그걸 안 뒤에야 보내기 시작)
#   late = 옛(가짜) 방장이 바뀐 것을 늦게 알아 0.1초 뒤 한 번 더 보냄
HOSTSW = """([nc, nm, lag, dly, late])=>new Promise(res=>{ const R=MG.run, N=R.NETR, bots=R.ACT.filter(a=>a.bot && a.rb); if(!bots.length) return res({err:'받는 봇 없음'});
  const host0=N.d.h.c, base=bots.map(a=>[a.i, a.p.x+5, a.p.y, a.p.z]), t0=performance.now(), C=()=>N.now()-lag;
  const row=(b, k)=>[b[0], +(b[1]+k*1.5).toFixed(2), b[2], b[3], 0, 0, 0, 1, 0, 0, 0, 0, Math.round(C())];
  const put=()=>{ const k=(performance.now()-t0)/1000; N.put('b', base.map(b=>row(b, k))); };
  const alive=()=>N.put('p/'+nc, {n:nm, t:N.now(), x:0, y:0, z:0, al:1});
  const old=window.__hsw; if(old){ clearInterval(old.iv); clearInterval(old.iv2); }   /* 앞 가짜 방장은 보내기를 멈춤 */
  alive(); N.put('h/c', nc); const me={iv:null, iv2:setInterval(alive, 1000), put}; window.__hsw=me;
  if(late && old) setTimeout(old.put, 100);
  const go=()=>{ put(); me.iv=setInterval(put, 120); }; if(dly) setTimeout(go, dly); else go();
  const D=[]; const f=()=>{ const k=(performance.now()-t0)/1000; if(k>.8 && k<2.6){ let s=0; bots.forEach((a,j)=>{ const b=base[j]; s+=Math.hypot(a.p.x-(b[1]+k*1.5), a.p.z-b[3]); }); D.push(s/bots.length); }
    if(k<2.6) requestAnimationFrame(f); else { D.sort((x,y)=>x-y); res({host0, host:N.d.h.c, n:D.length, med:+(D[D.length>>1]||99).toFixed(2), max:+(D[D.length-1]||99).toFixed(2), trk:bots.map(a=>a.trk?a.trk.b.length:-1)}); } };
  requestAnimationFrame(f); })"""
HSWEND = "()=>{ const o=window.__hsw; if(o){ clearInterval(o.iv); clearInterval(o.iv2); } window.__hsw=null; }"


async def boot2(br, nick, code, errs):
    ctx = await br.new_context(viewport={"width": 480, "height": 320}, device_scale_factor=1, service_workers="block")
    await ctx.add_init_script(FAKE_ES)
    pg = await ctx.new_page(); pg.set_default_timeout(150000); pg.on("pageerror", lambda e: errs.append(nick + ": " + str(e)[:200]))
    await pg.route("**/*", fake); await pg.goto(ORIGIN + "proto/house.html?isle=1&perf=off"); await pg.wait_for_timeout(300)
    await pg.evaluate("([n,c])=>{ localStorage.setItem('hyeng_proto_code', JSON.stringify(c)); localStorage.setItem('hyeng_nick', n); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); }", [nick, code])
    await pg.reload(); await pg.wait_for_timeout(2400); return ctx, pg


async def run(br, ok):
    errs = []
    cA, A = await boot2(br, "토토", "AAAA5", errs); cB, B = await boot2(br, "콩콩", "BBBB6", errs)
    await A.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'easy', quick:1})"); await B.evaluate("()=>MG.enter('arena',{md:'gun',mode:'co', diff:'easy', quick:1})"); await A.wait_for_timeout(1800)
    await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-mk]').click()"); await A.wait_for_timeout(1500)
    for _ in range(40):
        if await B.evaluate("()=>document.querySelectorAll('#mgUI .mgRoomP [data-j]').length"): break
        await B.wait_for_timeout(300)
    await B.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-j]').click()"); await B.wait_for_timeout(2500)
    await A.evaluate("()=>document.querySelector('#mgUI .mgRoomP [data-st]').click()")
    st = False
    for _ in range(140):
        if [await x.evaluate("()=>MG.run.NETR && MG.run.NETR.phase") for x in (A, B)] == ["play", "play"]: st = True; break
        await A.wait_for_timeout(250)
    for x in (A, B): await x.evaluate("()=>{ renderer.render=()=>{}; }")
    await A.wait_for_timeout(8500)   # 소개 끝
    r0 = await B.evaluate("()=>{ const R=MG.run; return [R.NETR.authority(), R.ACT.filter(a=>a.bot).length, R.ACT.filter(a=>a.bot && a.rb).length, R.ACT.filter(a=>a.bot && a.trk && a.trk.b.length>2).length]; }")
    ok(st and r0[0] is False and r0[1] > 0 and r0[2] == r0[1] and r0[3] == r0[1], f"① 둘이 같이 시작 · 콩콩 = 받는 쪽 · 봇 {r0[1]}명 모두 방장(토토) 것을 받아 그림 {r0}")
    r = await B.evaluate(HOSTSW, ["CCCC", "쿠키", 3000, 0, False])
    ok(r.get("host") == "CCCC" and r.get("n", 0) > 5 and r.get("med", 99) < 1.2, f"② 방장이 바뀌고(시계 3초 늦음) 0.8~2.6초 동안 콩콩 화면 봇 ↔ 새 방장 자리 거리 가운데 {r.get('med')}m (1.2m 아래 · 전: 받은 것을 버려 ~5m 그대로) {r}")
    # (v753 검토) 진짜 순서: 방장 바뀜이 먼저 오고 새 방장 첫 자리는 0.4초 뒤 · 옛 방장이 0.1초 뒤 한 번 더 보냄 · 새 방장 시계는 3초 더 늦음
    #   (전: 바뀜을 본 순간 남아 있던 옛 방장 자리를 다시 쌓고, 늦게 온 옛 방장 자리까지 쌓아 → 새 방장 것을 모두 「옛것」으로 버림)
    r2 = await B.evaluate(HOSTSW, ["DDDD", "젤리", 6000, 400, True])
    await B.evaluate(HSWEND)
    ok(r2.get("host") == "DDDD" and r2.get("n", 0) > 5 and r2.get("med", 99) < 1.2, f"② 방장 바뀜이 먼저 오고 새 방장 자리는 0.4초 뒤 · 옛 방장이 한 번 더 보냄 · 시계 3초 더 늦음 → 0.8~2.6초 거리 가운데 {r2.get('med')}m (1.2m 아래) {r2}")
    ra = await A.evaluate("()=>{ const R=MG.run; return [R.NETR.authority(), R.ACT.filter(a=>a.bot && a.rb).length]; }")
    ok(ra[0] is False and ra[1] > 0, f"③ 토토 화면도 방장이 아님 → 봇을 받아 그림 {ra}")
    for x in (A, B): await x.evaluate("()=>MG.exit()")
    await cA.close(); await cB.close()
    e = real_errs(errs); ok(not e, f"③ 페이지 오류 없음 {e[:2]}")
    return r


async def main():
    bad = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
        await run(br, ok)
        await br.close()
    print("ALL OK" if not bad else f"BAD {len(bad)}", flush=True)
    return 1 if bad else 0

if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
