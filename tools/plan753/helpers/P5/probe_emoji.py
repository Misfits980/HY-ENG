"""P5: 파닉스 단어의 그림(이모지) 점검 — 없는 것 · 붙은 이모지(ZWJ) · 그림 파일(wimg) · 같은 그림 겹침"""
import asyncio, sys, json
sys.path.insert(0, '/home/user/HY-ENG/tools/tests')
from harness import route, ORIGIN, boot, real_errs
from playwright.async_api import async_playwright
DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
JS = r"""()=>{ const SETS=['abc','short','long','digr','vowel2','sight']; const R={};
  const MAPK = (()=>{ try{ return Object.keys(EmojiFix.MAP||{}); }catch(e){ return []; } })();
  for(const st of SETS){ Study.lessons(st).forEach(x=>{ if(x.fin) return; x.ws.forEach(w=>{ const e=w.emoji||''; const o=R[w.en]||(R[w.en]={en:w.en, ko:w.ko, emoji:e, level:w.level, sets:[]});
     o.sets.push(st+':'+Study.stageNo(st,x.n)+' '+x.title); }); }); }
  const L=Object.values(R); const emoCount={}; L.forEach(o=>{ if(o.emoji) (emoCount[o.emoji]=emoCount[o.emoji]||[]).push(o.en); });
  const zwj=L.filter(o=>/‍/.test(o.emoji)).map(o=>[o.en,o.emoji]);
  const fe0f=L.filter(o=>/️/.test(o.emoji) && !/‍/.test(o.emoji)).map(o=>[o.en,o.emoji]);
  const nopic=L.filter(o=>!o.emoji).map(o=>o.en);
  const dup=Object.entries(emoCount).filter(([e,a])=>a.length>1);
  const img=L.filter(o=>/^</.test(o.emoji)).map(o=>o.en);
  const lv2=L.filter(o=>o.emoji && (o.level||0)>1).map(o=>o.en);
  return {n:L.length, zwj, fe0f:fe0f.length, nopic, nopicN:nopic.length, dup, img, lv2, all:L}; }"""
async def main():
    errs=[]
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        ctx = await br.new_context(service_workers='block'); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await boot(pg)
        R = await pg.evaluate(JS)
        json.dump(R, open('emoji_ingame.json','w'), ensure_ascii=False, indent=0)
        print('words', R['n'], 'nopic', R['nopicN'])
        print('zwj', R['zwj'])
        print('dup', R['dup'][:40])
        print('img', R['img'][:20]); print('lv2 with pic', len(R['lv2']), R['lv2'][:30])
        await br.close()
asyncio.run(main())
