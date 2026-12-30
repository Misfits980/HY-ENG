#!/usr/bin/env python3
"""(v777) 🧩 마을에 있는 동안 새 버전이 깔릴 때 — 진짜 서비스 워커로
   ① 옛 mg-core(MG.fresh 없음) 화면이 새 게임 파일을 받으면 → 마을이 한 번 새로 열리고, 다시 누르면 볼링이 열림
   ② 새 mg-core 화면에서 또 새 버전이 깔리면 → 게임 파일을 받기 전에 마을을 새로 엶(HYNEW) · 되풀이해서 열리지 않음
   바깥 연결은 막음(죽은 프록시)"""
import asyncio, http.server, threading, os, re, hashlib, mimetypes
from playwright.async_api import async_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),"..",".."))
VER=re.search(r'const VERSION = "hyeng-(v\d+)"', open(os.path.join(ROOT,"sw.js"),encoding="utf-8").read()).group(1).encode()
ST={"bump":b"", "old":False}; BAD=[]
def ok(c,m): print(("OK  " if c else "BAD ")+m,flush=True); (None if c else BAD.append(m))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        p=self.path.split("?")[0].split("#")[0]; p=p[len("/HY-ENG/"):] if p.startswith("/HY-ENG/") else p.lstrip("/"); f=os.path.join(ROOT,p)
        if not os.path.isfile(f): return self.send_error(404)
        b=open(f,"rb").read()
        if p=="sw.js" and ST["bump"]: b=b.replace(VER,ST["bump"])
        if p=="proto/mg-core.js" and ST["old"]: b=b.replace(b"return {fresh:1, reg,",b"return {reg,").replace(b"if(window.HYNEW && HYNEW()) return new Promise(()=>{});",b"")
        e='"'+hashlib.md5(b).hexdigest()+'"'
        if self.headers.get("If-None-Match")==e: self.send_response(304); self.send_header("ETag",e); self.end_headers(); return
        self.send_response(200); self.send_header("Content-Type",mimetypes.guess_type(f)[0] or "application/octet-stream"); self.send_header("Content-Length",str(len(b))); self.send_header("ETag",e); self.end_headers()
        try: self.wfile.write(b)
        except Exception: pass
    def end_headers(self): self.send_header("Cache-Control","max-age=600"); super().end_headers()
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); B=f"http://127.0.0.1:{srv.server_address[1]}/HY-ENG/"
async def isle(pg):
    await pg.wait_for_function("()=>typeof HOUSE!=='undefined' && window.MG && document.readyState==='complete'",timeout=120000)
    for _ in range(200):
        if await pg.evaluate("()=>{ try{ if(HOUSE.place()!=='isle' && !HOUSE.trip().busy) HOUSE.exitRoom(); }catch(e){} return HOUSE.place()==='isle' && !HOUSE.trip().busy; }"): return
        await pg.wait_for_timeout(500)
async def bump(pg, v, gone):
    ST["bump"]=v; await pg.evaluate("async()=>{ const r=await navigator.serviceWorker.getRegistration(); await r.update(); }"); ks=[]
    for _ in range(200):
        ks=[k for k in await pg.evaluate("()=>caches.keys()") if re.match(r"hyeng-v\d",k)]
        if ks==["hyeng-"+v.decode()]: break
        await pg.wait_for_timeout(500)
    await pg.wait_for_timeout(1500); ok(ks==["hyeng-"+v.decode()], f"마을에 있는 동안 새 버전이 깔림 {gone} → {ks}")
OPEN="(g)=>{ window.__in=0; MG.need(g).then(()=>{ window.__in=MG.enter(g,{})?1:2; }, e=>{ window.__in='실패 '+e.message; }); }"
async def once(pg, nav, nm, g):
    await pg.evaluate("()=>{ window.__old=1; }"); n=len(nav); await pg.evaluate(OPEN,g); await pg.wait_for_timeout(6000)
    await pg.wait_for_function("()=>!window.__old && typeof HOUSE!=='undefined'",timeout=90000); ok(len(nav)==n+1, f"{nm} 게임을 누르면 마을이 한 번 새로 열림 {len(nav)-n}번")
    t=""
    for _ in range(60):
        t=await pg.evaluate("()=>(document.getElementById('toast')||{}).textContent||''")
        if "새 버전" in t: break
        await pg.wait_for_timeout(500)
    ok("새 버전" in t, f"{nm} 알림 「{t}」"); await isle(pg); await pg.evaluate(OPEN,g)
    try: await pg.wait_for_function("()=>MG.on && MG.run",timeout=60000)
    except Exception: pass
    r=await pg.evaluate("()=>[window.__in, MG.on, MG.k, !!MG.run]"); ok(r==[1,True,g,True], f"{nm} 다시 누르면 게임이 열림 {r}"); ok(len(nav)==n+1, f"{nm} 또 새로 열리지 않음")
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"], proxy={"server":"http://127.0.0.1:9","bypass":"127.0.0.1,localhost"})
        ctx=await br.new_context(viewport={"width":1024,"height":768},has_touch=True); await ctx.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
        pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200])); nav=[]; pg.on("framenavigated",lambda f:nav.append(f.url))
        ST["old"]=True; ST["bump"]=b"v700"; await pg.goto(B+"index.html")
        for _ in range(160):
            k=await pg.evaluate("async()=>[await caches.keys(), !!navigator.serviceWorker.controller]")
            if k[1] and "hyeng-v700" in k[0]: break
            await pg.wait_for_timeout(700)
        await pg.evaluate("()=>{ localStorage.setItem('hyeng_town_ok', String(Study.today())); localStorage.setItem('hyeng_proto_code', JSON.stringify('QAAR1')); localStorage.setItem('hyeng_nick','콩콩'); localStorage.setItem('hyeng_proto_tut', JSON.stringify({s:99})); localStorage.setItem('hyeng_isle_v5','1'); }")
        await pg.goto(B+"proto/house.html?isle=1&mglazy=1"); await isle(pg); ok(await pg.evaluate("()=>!MG.fresh"), "① 옛 mg-core 로 켜짐")
        ST["old"]=False; await bump(pg, b"v701", "v700"); await once(pg, nav, "①", "bowl"); ok(await pg.evaluate("()=>MG.fresh===1"), "① 새 mg-core")
        await pg.evaluate("()=>MG.exit()"); await pg.wait_for_timeout(1500); await pg.evaluate("()=>sessionStorage.removeItem('hy_rl')")
        await bump(pg, b"v702", "v701"); await once(pg, nav, "②", "fruit")
        ok(not errs, f"오류 없음 {errs[:4]}"); await br.close()
asyncio.run(main()); print("결과:", "모두 통과" if not BAD else f"BAD {len(BAD)}"); raise SystemExit(1 if BAD else 0)
