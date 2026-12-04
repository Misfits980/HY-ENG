"""(v749) 🔊 효과음 다듬기 — 사용자: 「4번(효과음)도」
   ① 이름 있는 소리 9개(click·select·correct·wrong·start·crash·step·win·coin) + tone(…, at) + noise 가 오류 없이 남
   ② 모든 소리 = 압축기(DynamicsCompressor) 한 곳으로 · 소리 크기 0 이면 아무 소리도 안 만듦
   ③ 이어지는 소리는 소리 시계 예약(setTimeout 안 씀) — correct·win 을 불러도 setTimeout 이 늘지 않음
   ④ 소리로 그려 보기(OfflineAudioContext): 틀림(wrong) < 맞힘(correct) · 찢어짐(1.0 넘음) 없음"""
import asyncio, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harness import *
from playwright.async_api import async_playwright

async def main():
    bad = []; errs = []
    def ok(c, m):
        print(("OK  " if c else "BAD ") + m, flush=True)
        if not c: bad.append(m)
    async with async_playwright() as p:
        br = await p.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        pg = await br.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await boot(pg)
        r = await pg.evaluate("""()=>{ const out={}; let st=0; const T=window.setTimeout; window.setTimeout=function(f,ms){ st++; return T.apply(this, arguments); };
            try{ SFX.on=true; SFX.wake(); ['click','select','correct','wrong','start','crash','step','win','coin'].forEach(n=>{ try{ SFX[n](); out[n]=1; }catch(e){ out[n]=String(e); } });
              SFX.tone(660,.1,'triangle',.05,990,.2); SFX.tone(220,.1,'square',.05); SFX.noise(.1,.03,900); }finally{ window.setTimeout=T; }
            return {out, st, bus:!!SFX._bus && SFX._bus.constructor.name}; }""")
        ok(all(v == 1 for v in r["out"].values()), "① 이름 있는 소리 9개 오류 없음 %s" % r["out"])
        ok(r["bus"] == "DynamicsCompressorNode", "② 모든 소리 → 압축기 한 곳 (%s)" % r["bus"])
        ok(r["st"] == 0, "③ 이어지는 소리 = 소리 시계 예약 (setTimeout %d번)" % r["st"])
        r = await pg.evaluate("""async ()=>{ const sr=22050, off=new OfflineAudioContext(1, sr*3, sr), c0=SFX.ctx, b0=SFX._bus; SFX.ctx=off; SFX._bus=null;
            const rms=(ch,a,b)=>{ let s=0; for(let i=Math.floor(a*sr);i<Math.floor(b*sr);i++) s+=ch[i]*ch[i]; return Math.sqrt(s/((b-a)*sr)); };
            SFX._t0=.1; SFX.correct(); SFX._t0=1.1; SFX.wrong(); SFX._t0=2.0; SFX.win(); SFX._t0=0;
            const buf=await off.startRendering(), ch=buf.getChannelData(0); let pk=0; for(let i=0;i<ch.length;i++) pk=Math.max(pk, Math.abs(ch[i]));
            SFX.ctx=c0; SFX._bus=b0; return {c:rms(ch,.1,.6), w:rms(ch,1.1,1.6), pk}; }""")
        ok(r["w"] > 0 and r["w"] < r["c"], "④ 틀림 소리가 맞힘보다 작음 (%.4f < %.4f)" % (r["w"], r["c"]))
        ok(r["pk"] < 1.0, "④ 찢어짐 없음 (가장 큰 값 %.2f)" % r["pk"])
        r = await pg.evaluate("""()=>{ const m=SoundPref.sfx; SoundPref.sfx=0; let made=0; const c=SFX.ctx, O=c.createOscillator.bind(c); c.createOscillator=function(){ made++; return O(); }; try{ SFX.correct(); SFX.click(); }finally{ c.createOscillator=O; SoundPref.sfx=m; } return made; }""")
        ok(r == 0, "② 효과음 크기 0 = 소리를 아예 안 만듦 (%d)" % r)
        ok(not errs, "화면 오류 없음 %s" % errs[:2])
        await br.close()
    print("BAD %d" % len(bad) if bad else "ALL OK"); sys.exit(1 if bad else 0)

asyncio.run(main())
