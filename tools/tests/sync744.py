"""(v744) 🔐 계정 저장 공통(acct-sync.js) — 1차 점검 C2·C4·C5·C6·C14 고침의 바탕
   ① HYSYNC.SKIP 이 index.html Move.SKIP 과 같음 (둘이 달라지면 게임·My Town 묶음이 갈림)
   ② 기기 칸(효과음 · 화질 · 렉 단계 · 사용 시간 · 랭킹 캐시 · 출입증 캐시 · hyeng_me)은 계정 묶음에 없음 · 사용 시간이 바뀌어도 「그대로」
   ③ 받아 오기(Acct.apply 길) = 기기 칸은 그대로 · 계정 칸만 바뀜 · 선생님 조치 처리 표시(hyeng_acts_v1)는 합침
   ④ 옛 해시(v743 까지 · 기기 칸 포함)로 맞춘 기기도 「그대로」로 앎 (업데이트 날 쓸데없는 맡김 없게)
   ⑤ My Town(proto/house.html)도 acct-sync.js 를 싣고 같은 묶음·해시 (HYSYNC.lite)"""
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
        br = await p.chromium.launch(); pg = await br.new_page(); pg.on("pageerror", lambda e: errs.append(str(e)))
        await boot(pg); E = pg.evaluate
        r = await E("()=>({same:String(Move.SKIP)===String(HYSYNC.SKIP), has:typeof HYSYNC.lite.start})")
        ok(r["same"] and r["has"] == "function", "① HYSYNC.SKIP = Move.SKIP · lite 있음 %s" % r)
        r = await E("""()=>{ localStorage.setItem('hyeng_sound_v1','{"sfx":0}'); localStorage.setItem('hyeng_qual_v1','low'); localStorage.setItem('hyeng_perf_lv','3');
            localStorage.setItem('hyeng_use_v1','{"d":"x","s":1}'); localStorage.setItem('hyeng_rkc_easy_week','{"t":1}'); localStorage.setItem('hyeng_fb_auth','tok');
            localStorage.setItem('hyeng_wallet_v1', JSON.stringify({gems:77, earned:77})); localStorage.setItem('hyeng_acts_v1', JSON.stringify({a1:1}));
            const P=HYSYNC.pack(), k=Object.keys(P); const S={h:HYSYNC.cur().h, hv:HYSYNC.HV};
            localStorage.setItem('hyeng_use_v1','{"d":"x","s":99}'); const still=HYSYNC.same(S);
            localStorage.setItem('hyeng_wallet_v1', JSON.stringify({gems:78, earned:78})); const moved=!HYSYNC.same(S);
            return {dev:['hyeng_sound_v1','hyeng_qual_v1','hyeng_perf_lv','hyeng_use_v1','hyeng_rkc_easy_week','hyeng_fb_auth','hyeng_me'].filter(x=>k.indexOf(x)>=0), acts:k.indexOf('hyeng_acts_v1')>=0, wallet:k.indexOf('hyeng_wallet_v1')>=0, still, moved}; }""")
        ok(not r["dev"] and r["acts"] and r["wallet"] and r["still"] and r["moved"], "② 기기 칸 빠짐 · 조치 표시·지갑 들어감 · 사용 시간만 바뀌면 그대로 · 💎 바뀌면 바뀜 %s" % r)
        r = await E("""()=>{ const srv={rev:5, sm:{g:5}, d:JSON.stringify({hyeng:'v', data:{hyeng_wallet_v1:JSON.stringify({gems:5}), hyeng_sound_v1:'{"sfx":1}', hyeng_acts_v1:JSON.stringify({b2:1}), hyeng_qual_v1:'high', hyeng_new_k:'1'}})};
            localStorage.setItem('hyeng_old_k','1'); HYSYNC.wipe(); HYSYNC.write(HYSYNC.unpack(srv));
            return {snd:localStorage.getItem('hyeng_sound_v1'), q:localStorage.getItem('hyeng_qual_v1'), w:JSON.parse(localStorage.getItem('hyeng_wallet_v1')).gems, acts:Object.keys(JSON.parse(localStorage.getItem('hyeng_acts_v1'))).sort(), oldk:localStorage.getItem('hyeng_old_k'), newk:localStorage.getItem('hyeng_new_k')}; }""")
        ok(r["snd"] == '{"sfx":0}' and r["q"] == "low" and r["w"] == 5 and r["acts"] == ["a1", "b2"] and r["oldk"] is None and r["newk"] == "1", "③ 받아 오기: 기기 칸 그대로 · 계정 칸 바뀜 · 조치 표시 합침 %s" % r)
        r = await E("()=>{ const legacy=HYSYNC.hash(JSON.stringify(HYSYNC.pack(true))); return HYSYNC.same({h:legacy}) && !HYSYNC.same({h:'zz'}); }")
        ok(r is True, "④ 옛 해시(기기 칸 포함)로 맞춘 기기도 그대로로 앎")
        await br.close()
    src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "proto", "house.html"), encoding="utf-8").read()
    ok('src="../acct-sync.js"' in src and "HYSYNC.lite.start()" in src, "⑤ My Town 이 acct-sync.js 를 싣고 lite 시작")
    ok(not real_errs(errs), "오류 없음 %s" % real_errs(errs)[:3])
    print("== 문제 %d" % len(bad)); sys.exit(1 if bad else 0)
if __name__ == "__main__":
    asyncio.run(main())
