"""P5 계획: 파닉스 판·단어 세기 (저장소 읽기만 · 가짜 서버 harness · 바깥 연결 막힘)"""
import asyncio, sys, json
sys.path.insert(0, '/home/user/HY-ENG/tools/tests')
from harness import route, ORIGIN, boot, real_errs
from playwright.async_api import async_playwright
DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
JS = r"""()=>{ const out={}; const SETS=['kinder','abc','short','long','digr','vowel2','sight'];
  const allU={}, phU={};
  for(const st of SETS){ const L=Study.lessons(st); const u={}; let fin=0, plain=0, occ=0, noPic=[], noEmo=0;
    L.forEach(x=>{ if(x.fin) fin++; else plain++; x.ws.forEach(w=>{ occ++; u[w.en]=w; allU[w.en]=1; if(st!=='kinder') phU[w.en]=1; }); });
    Object.values(u).forEach(w=>{ if(!w.emoji) noPic.push(w.en); });
    out[st]={stages:L.length, plain, fin, uniq:Object.keys(u).length, occ, noPic};
  }
  // PH_WORLDS 원래 단어 중 WORD_BANK 에 없어 빠진 것
  const miss=[]; Object.keys(PH_WORLDS).forEach(set=>PH_WORLDS[set].forEach(W=>{ const ws=W.st?W.st.flatMap(s=>s[1].split('|')):W.mix.split('|'); ws.forEach(en=>{ if(!WORD_BANK.some(w=>w.en===en)) miss.push(set+':'+en); }); }));
  out._miss=miss; out._allUniq=Object.keys(allU).length; out._phUniq=Object.keys(phU).length;
  return out; }"""
async def main():
    errs=[]
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        ctx = await br.new_context(service_workers='block'); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await boot(pg)
        R = await pg.evaluate(JS)
        json.dump(R, open('count_ingame.json','w'), ensure_ascii=False, indent=1)
        for k,v in R.items():
            if k.startswith('_'): print(k, v if not isinstance(v,list) else (len(v), v[:30]))
            else: print(k, {a:(b if not isinstance(b,list) else (len(b), b[:40])) for a,b in v.items()})
        print('errs', real_errs(errs)[:3])
        await br.close()
asyncio.run(main())
