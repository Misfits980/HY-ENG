"""P5 계획: 「판 전부 · 단어 전부 문제 만들어 보기」 지금 코드 기준선 — 유치부 6갈래(abc short long digr vowel2 sight)
   판마다 ★1(새 단어) · ★2 · ★3(kidStar) 을 5번씩 만들어 문제 종류 · 그림 없는 그림 문제 · 보기 겹침(답 둘) · 한글 소리 · 만들기 실패를 셈"""
import asyncio, sys, json, time
sys.path.insert(0, '/home/user/HY-ENG/tools/tests')
from harness import route, ORIGIN, boot, real_errs
from playwright.async_api import async_playwright
DEAD = {"server": "http://127.0.0.1:9", "bypass": "127.0.0.1,localhost"}
JS = r"""(REP)=>{ Voice.broken=false; Voice.noVoice=false; const out={stages:[], bad:{nopic:[], dup:[], ko:[], err:[], sbKo:[]}, types:{}, perSet:{}};
  const PICT={pic:1, hpic:1, rpic:1, opic:1}; const HANG=/[가-힣]/;
  const SETS=['abc','short','long','digr','vowel2','sight'];
  for(const st of SETS){ const L=Study.lessons(st); const ps=out.perSet[st]={stages:L.length, pairs:0, qs:0};
    L.forEach((x,i)=>{ ps.pairs += x.fin ? 0 : x.ws.length; const no=Study.stageNo(st,x.n);
      if(/\([^)]*[가-힣][^)]*\)/.test(x.title) && !/^\((앞|뒤|앞 · 그림)\)$/.test((x.title.match(/\([^)]*\)/)||[''])[0])) out.bad.ko.push(st+' '+no+' 「'+x.title+'」');
      for(const lv of [0,1,2]){ for(let r=0;r<REP;r++){ const s=Study.load(), K=Study.key(st,x.n); s.seen={}; s.lv={}; s.srs={}; if(lv){ x.ws.forEach(w=>s.seen[w.en]=1); s.lv[K]=lv; } Study.save();
        StudyUI.book='k'; StudyUI.set=st; let qs=null;
        try{ StudyUI.start(i,false); qs=StudyUI.qs; }catch(e){ out.bad.err.push(st+' '+no+' lv'+lv+' '+String(e).slice(0,120)); continue; }
        if(!qs || !qs.length){ out.bad.err.push(st+' '+no+' lv'+lv+' 빈 판'); continue; }
        if(r===0) out.stages.push([st, no, x.title, lv, qs.length, qs.filter(q=>q.t!=='intro').length]);
        qs.forEach(q=>{ const t=q.t+(q.aud?'(aud)':'')+(q.kmk?'(kmk)':''); out.types[st+'|'+t]=(out.types[st+'|'+t]||0)+1; ps.qs++;
          if(PICT[q.t]){ if(!q.w.emoji) out.bad.nopic.push(st+' '+no+' '+q.t+' '+q.w.en); (q.opts||[]).forEach(o=>{ if(!o.emoji) out.bad.nopic.push(st+' '+no+' '+q.t+' 보기 '+o.en); }); }
          if(q.t==='drag' && q.pic && q.ws.some(o=>!o.emoji)) out.bad.nopic.push(st+' '+no+' drag '+q.w.en);
          const O=q.opts||[]; const key=o=>typeof o==='object' ? (q.t==='e2k' ? o.ko : PICT[q.t] ? o.emoji : o.en) : o; const ks=O.map(key);
          if(new Set(ks).size!==ks.length) out.bad.dup.push(st+' '+no+' '+q.t+' '+q.w.en+' '+JSON.stringify(ks));
          if(q.t==='intro' && q.card && q.w && /^[a-z]{2,7}$/.test(q.w.en)){ try{ const a=SoundBuild.split(q.w.en), lab=SoundBuild.labs(a, '', st); if(lab.some(z=>HANG.test(z))) out.bad.sbKo.push(q.w.en); }catch(e){} }
        }); } } }); }
  out.bad.sbKo=[...new Set(out.bad.sbKo)];
  return out; }"""
async def main():
    errs=[]; t0=time.time()
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy=DEAD)
        ctx = await br.new_context(service_workers='block'); pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
        await boot(pg)
        await pg.evaluate("()=>{ StudyUI.open(); }"); await pg.wait_for_timeout(600)
        R = await pg.evaluate(JS, 4)
        json.dump(R, open('allq_now.json','w'), ensure_ascii=False, indent=0)
        print('time', round(time.time()-t0,1), 's · stages', len(R['stages']))
        print('perSet', R['perSet'])
        for k,v in R['bad'].items(): print(k, len(v), v[:12])
        ty={}
        for k,v in R['types'].items(): s,t=k.split('|'); ty.setdefault(s,{})[t]=v
        for s,d in ty.items(): print(s, dict(sorted(d.items(), key=lambda kv:-kv[1])))
        print('errs', real_errs(errs)[:3])
        await br.close()
asyncio.run(main())
