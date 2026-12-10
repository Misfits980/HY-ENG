"""P5 시안 담당이 쓸 「지금 화면 가는 길」 확인 겸 찍기"""
import asyncio, sys
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/plan/P5')
sys.path.insert(0, '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753')
from p5_open import kid_page
from mockkit import CUR, snap
C=[('card_bed', dict(set='abc',view='card',title='b',word='bed')),
   ('card_said', dict(set='sight',view='card',title='help · make · come',word='said')),
   ('blend_cape', dict(set='long',view='q',title='-ape · -ane · -ale',word='cape',t='blend')),
   ('blend_moon', dict(set='vowel2',view='q',title='oo (우-)',t='blend')),
   ('card_ship', dict(set='digr',view='card',title='sh- (앞)',word='ship')),
   ('card_rain', dict(set='vowel2',view='card',title='-ai-',word='rain')),
   ('hpic_short', dict(set='short',view='q',title='-at',t='hpic')),
   ('card_fan', dict(set='abc',view='card',title='f',word='fan')),
  ]
async def main():
    for w,h in [(820,1180),(390,844)]:
        for nm,kw in C:
            errs=[]
            try:
                async with kid_page(w,h,errs=errs,**kw) as pg:
                    await snap(pg, CUR+'P5/%s_%d.png'%(nm,w)); print(nm,w,'ok',errs[:1])
            except Exception as e: print(nm,w,'FAIL',e)
asyncio.run(main())
