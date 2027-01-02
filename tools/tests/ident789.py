"""(v789) 🪪 아이 아이디 · 관리 조치 점검 — 사용자(01-02): 「관리자모드랑 아이들 아이디 문제없는지 체크도 같이해줘」
  ① 관리: 보석 · 선물을 보낼 때 「대상」 = 아이 번호(#태그) → 모르면 괄호 안 게임 이름 (보낸 보석이 안 가던 것) · 명단에 없는 이름이면 먼저 물음
  ② 관리: 🏠 오늘에 「아직 로그인 못 한 아이」 · 🔐 계정 줄에 「n/n 승인 못 받음」 · 「아직 못 받은 선물」(서버 v36) · 반 옮길 때 같은 이름 막음
  ③ 아이 기기: 학원 친구 이름으로 못 바꿈 · 다른 친구 이름 고르기 = 선생님 비밀번호 · 로그인 안 한/한 기기는 못 고름 · 이름을 새로 써서 친구로 묶이는 길도 막음
  ④ 설정: 기록이 다른 이름으로 가면 알려 줌 · 「🧑‍🏫 선생님이에요」 창에서 명단으로 못 감
  ⑤ 🧸 주인 패드는 주인 이름으로 조치를 받음 · 다른 아이가 쓰는 중이면 안 받음 · 이름 조치로 패드 이름이 안 바뀜
  ⑥ 공개된 코드에 아이 이름이 없음(패드 주인 표 = 섞은 값) · 그래도 주인은 저절로 잡힘"""
import asyncio, sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import adm753 as A
from harness import *
from playwright.async_api import async_playwright
bad = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m, flush=True)
    if not c: bad.append(m)
_s = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "adm787.py"), encoding="utf-8").read(); _i = _s.index('CON = """') + 6; CON = eval(_s[_i:_s.index('"""', _i + 4) + 3])   # 글자 대비 재기 = adm787 과 같은 것
# 명단(adm 시험 아이): r1 토토 · r2 별사탕 · r3 콩콩 … — 시트 이름은 「실명 (게임 이름)」
ACC = lambda now: [
    {"uid": "k1", "id": "toto", "n": "토토", "t": "t1", "rid": "r1", "st": "", "tag": "0021", "devs": [{"dk": "d1", "n": "폰", "at": now, "u": now}], "pend": [], "last": now},
    {"uid": "k2", "id": "byeol", "n": "별사탕", "t": "t1", "rid": "r2", "st": "", "tag": "", "devs": [], "pend": [], "last": now - 15 * 864e5},
    {"uid": "k3", "id": "kong", "n": "콩콩", "t": "t1", "rid": "r3", "st": "", "tag": "", "devs": [], "pend": [], "last": 0},
    {"uid": "k4", "id": "kongb", "n": "콩콩", "t": "t2", "rid": "r77", "st": "", "tag": "0024", "devs": [], "pend": [], "last": now}]
REP = """()=>{ window._act=[]; const s=Online.submit; Online.submit=o=>{ if(o && o.type==='actAdd'){ window._act.push(o); return Promise.resolve({ok:true}); }
  return s(o).then(r=>{ if(o && o.type==='report' && r && r.rep){ r.rep.tags=[['0021','토토','토토'],['0022','반짝이','반짝이'],['0003','한양 나눔',''],['0025','마루','마루'],['0026','마루','마루']];
    const W=r.rep.weekly||[]; r.rep.weekly=(W.length?W:[['아이','들어온 날']]).concat([['새싹이 (반짝이)','3']]); r.rep.acts=[[Date.now()-3*864e5,'몽글','보석','+30'],[Date.now()-36e5,'포포','보석','+10']]; } return r; }); }; }"""
async def admin(br):
    import importlib
    errs = []; now = A.NOW if isinstance(A.NOW, (int, float)) else None
    ctx, pg = await A.pageF(br, 390, 844, "today", [ACC(now or 0), 0, True], errs); E = pg.evaluate
    now = await E("()=>Date.now()"); await E("(l)=>{ window._acL=l; }", ACC(now)); await E(REP)
    await E("()=>{ Admin._tab('set'); }"); await pg.wait_for_timeout(300)
    # 새 반 기록 · 계정 다시 받기
    await E("()=>{ const b=document.querySelector('#shAdmin [data-ad=repLoad]'); if(b) b.click(); }"); await E("()=>Admin._tab('rec')"); await pg.wait_for_timeout(500)
    await E("()=>{ const b=document.querySelector('#shAdmin [data-ad=repLoad],#shAdmin [data-ad=repRe]'); if(b) b.click(); }"); await pg.wait_for_timeout(900)
    got = await E("()=>{ try{ return Admin._rep ? Object.keys(Admin._rep()||{}) : null; }catch(e){ return String(e); } }"); print("   rep:", got)
    await E("()=>{ sessionStorage.setItem('hyeng_admin_sub','acct'); Admin._tab('set'); }"); await pg.wait_for_timeout(300)
    await E("()=>{ const b=document.querySelector('#adBody .adSub [data-s=acct]'); if(b) b.click(); }"); await pg.wait_for_timeout(900)
    await E("()=>{ const b=document.querySelector('#acAdm [data-acx=re]'); if(b) b.click(); }"); await pg.wait_for_timeout(900)
    r = await E("()=>[...document.querySelectorAll('#acAdm .acR')].map(x=>x.innerText.replace(/\\s+/g,' ').trim())"); ok(any("별사탕" in x and "승인 못 받음" in x for x in r) and any("콩콩" in x and "아직 로그인 안 함" in x for x in r) and any("토토" in x and "1대" in x for x in r), "② 계정 줄 — 승인 못 받음(날짜) · 아직 로그인 안 함 · 들어온 기기 %s" % r)
    # 반 옮기기 — 같은 이름
    await E("()=>{ const b=[...document.querySelectorAll('#acAdm .acRh')].find(x=>/콩콩/.test(x.innerText)); b.click(); }"); await pg.wait_for_timeout(300)
    await E("()=>{ window._ed=0; const s=Online.submit; const c=Online.post; const S=document.getElementById('acE_t'); S.value='t2'; document.querySelector('#acAdm [data-acx=et]').click(); }"); await pg.wait_for_timeout(500)
    r = await E("()=>{ const n=document.querySelector('#acAdm .acNote'); return n ? n.innerText : ''; }"); ok("같은 이름" in r and "콩콩" in r, "② 옮길 반에 같은 이름이 있으면 막음 — %s" % r)
    await pg.screenshot(path=OUT + "ident789_acct.png")
    c = await E(CON); ok(not c["lo"] and not c["sm"] and not c["x"], "② 🔐 계정 화면 글자 대비 4 이상 · 12px 보다 작은 글 없음 · 옆 넘침 없음 %s" % {k: c[k][:5] for k in c})   # v787 낮 모양에서 빠졌던 곳
    # 🏠 오늘
    await E("()=>Admin._tab('today')"); await pg.wait_for_timeout(900); t = await E("()=>document.getElementById('adBody').innerText.replace(/\\s+/g,' ')")
    ok("아직 로그인 못 한 아이 2명" in t and "별사탕" in t, "② 🏠 오늘 — 아직 로그인 못 한 아이 2명 (승인 못 받은 날도)"); ok("아직 못 받은 선물 1개" in t and "몽글" in t, "② 🏠 오늘 — 하루 지나도 못 받은 선물 1개")
    await E("()=>{ const t=[...document.querySelectorAll('#adBody .tdRow')].find(x=>/못 받은 선물/.test(x.innerText)); t && t.scrollIntoView({block:'center'}); }"); await pg.wait_for_timeout(300); await pg.screenshot(path=OUT + "ident789_today.png")
    # ① 대상
    B = "(a)=>{ const b=Admin._b ? Admin._b() : null; return b ? b.toWho(a[0], a[1]) : null; }"
    r = {}
    for n, k in (("토토", "r1"), ("토토", None), ("새싹이 (반짝이)", None), ("새싹이", None), ("반짝이", None), ("구름 (둥실이)", None), ("마루", None), ("모두", None), ("#25", None), ("👤토토", None)): r["%s|%s" % (n, k or "")] = await E(B, [n, k])
    ok(r == {"토토|r1": "#0021", "토토|": "#0021", "새싹이 (반짝이)|": "#0022", "새싹이|": "#0022", "반짝이|": "#0022", "구름 (둥실이)|": "둥실이", "마루|": "마루", "모두|": "모두", "#25|": "#0025", "👤토토|": "#0021"}, "① 대상 바꾸기 " + json.dumps(r, ensure_ascii=False))
    await E("()=>Admin._tab('send')"); await pg.wait_for_timeout(700); dl = []
    pg.on("dialog", lambda d: (dl.append(d.message), asyncio.ensure_future(d.accept())))
    await E("()=>{ const w=document.getElementById('adWho'); w.value='새싹이'; document.getElementById('adVal').value='+30'; document.querySelector('#adBody [data-ad=sendGo]').click(); }"); await pg.wait_for_timeout(500)
    await E("()=>{ const w=document.getElementById('adWho'); w.value='방굴'; document.getElementById('adVal').value='+30'; document.querySelector('#adBody [data-ad=sendGo]').click(); }"); await pg.wait_for_timeout(500)
    await E("()=>{ const b=document.querySelector('#adWhoSeg [data-k=dev]'); b.click(); const w=document.getElementById('adWho'); w.value='zzdevcode'; document.getElementById('adVal').value='+5'; document.querySelector('#adBody [data-ad=sendGo]').click(); }"); await pg.wait_for_timeout(500)
    S = await E("()=>window._act.map(o=>[o.who,o.kind,o.value,'k' in o,'dev' in o && !/^[a-z0-9]{8,}$/.test(String(o.dev))])")
    ok([x[:3] for x in S] == [["#0022", "보석", "+30"], ["방굴", "보석", "+30"], ["zzdevcode", "보석", "+5"]] and not any(x[3] for x in S), "① 보내기 탭 → 번호로 · 기기 코드는 그대로 %s" % S)
    ok(len(dl) == 3 and "명단에 없는 이름" not in dl[0] and "명단에 없는 이름" in dl[1] and "명단에 없는 이름" not in dl[2], "① 잘못 친 이름은 먼저 물어봄 %s" % [d[:24] for d in dl])
    ok(not real_errs(errs), "관리 화면 오류 없음 %s" % real_errs(errs)[:3]); await ctx.close()

SET = """(a)=>{ ['hyeng_kid','hyeng_me','hyeng_teacher_dev','hyeng_tag','hyeng_pad_owner','hyeng_boss_pend','hyeng_rebind'].forEach(k=>localStorage.removeItem(k)); sessionStorage.removeItem('hyeng_kid'); localStorage.setItem('hyeng_nick', a[0]); const el=document.getElementById('nick'); if(el) el.value=a[0]; localStorage.setItem('hyeng_name_v1', JSON.stringify({free:3,n:0}));
  HyBoss.R=Object.assign(HyBoss.R||{}, {t:{a:{n:'초원',e:'🌱'}, b:{n:'바다',e:'🌊'}}, k:{k1:{n:'뭉치',t:'a'}, k2:{n:'김토토',t:'a'}, k3:{n:'몽글',t:'b'}, k4:{n:'구름이',t:''}}}); HyBoss.refresh=()=>Promise.resolve(HyBoss.R); HyBoss.ok=true; HyBoss.stale=0; if(a[1]) localStorage.setItem('hyeng_me', JSON.stringify({id:a[1], at:Date.now()})); window.Acct=Object.assign(window.Acct||{}, {}); return Kid.me(); }"""
async def kid(br):
    errs = []; ctx = await br.new_context(viewport={"width": 390, "height": 844}, has_touch=True, service_workers="block"); pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); await boot(pg); E = pg.evaluate
    # ③ 이름 바꾸기
    await E(SET, ["토토", "k2"]); r = await E("()=>[NameCard.change('뭉치'), NameCard.cur(), NameCard.pre('몽 글'), NameCard.change('구름이'), NameCard.cur(), NameCard.change('김토토'), NameCard.cur()]")
    ok("학원 친구 이름" in r[0] and r[1] == "토토" and "학원 친구 이름" in r[2], "③ 반 있는 친구 이름으로 못 바꿈 (띄어쓰기만 달라도) %s" % r[:3]); ok(r[3] == "" and r[4] == "구름이" and r[5] == "" and r[6] == "김토토", "③ 반 없는 남은 줄 이름 · 내 명단 이름은 됨 %s" % r[3:])
    free = await E("()=>NameCard.st().free"); ok(free == 1, "③ 막혔을 때는 무료권을 안 씀 (3 → 1 · 두 번 바꿈) %s" % free)
    await E(SET, ["", None]); r = await E("()=>[NameCard.change('뭉치'), NameCard.cur()]"); ok(r == ["", "뭉치"], "③ 처음 이름 정하기는 그대로 %s" % r)
    await E(SET, ["토토", "k2"]); r = await E("()=>[NameCard.change('뭉치','선생님'), NameCard.cur()]"); ok(r == ["", "뭉치"], "③ 선생님 조치는 그대로 %s" % r)
    # ③ 이름 고르기
    K = "()=>{ const d=document.querySelector('#kidPick'); return d ? d.innerText.replace(/\\s+/g,' ') : ''; }"; ME = "()=>(JSON.parse(localStorage.getItem('hyeng_me')||'null')||{}).id||''"
    await E(SET, ["토토", "k2"]); await E("()=>KidPick.open(()=>{}, {bind:true})"); await E("()=>document.querySelector('#kidPick .kpL [data-kp=k1]').click()"); await pg.wait_for_timeout(150); t = await E(K)
    ok("선생님이 골라 줘요" in t and await E(ME) == "k2", "③ 다른 친구 이름 → 선생님 비밀번호 %s" % t[:60])
    await pg.fill("#kpPin", "1111"); await pg.click("#kidPick [data-kptid]"); await pg.wait_for_timeout(300); t = await E(K); ok("비밀번호가 달라요" in t and await E(ME) == "k2", "③ 틀린 비밀번호 = 그대로"); await pg.screenshot(path=OUT + "ident789_pick.png")
    await E("()=>{ window.__h=hySha; hySha=()=>Promise.resolve(HY_PIN_H); }"); await pg.fill("#kpPin", "x"); await pg.click("#kidPick [data-kptid]"); await pg.wait_for_timeout(300); ok(await E(ME) == "k1" and not await E(K), "③ 맞는 비밀번호 = 그 이름으로"); await E("()=>{ hySha=window.__h; }")
    await E(SET, ["토토", "k4"]); await E("()=>KidPick.open(()=>{}, {bind:true})"); await E("()=>document.querySelector('#kidPick .kpL [data-kp=k2]').click()"); await pg.wait_for_timeout(150); t = await E(K); ok("정말 나예요" in t, "③ 비슷한 이름(토토 · 김토토)은 한 번 더 묻기만"); await E("()=>document.querySelector('#kidPick [data-sure]').click()"); ok(await E(ME) == "k2", "③ 네 → 묶임")
    await E(SET, ["토토", "k4"]); await E("()=>{ KidPick.open(()=>{}, {bind:true}); KidPick.newForm(); document.getElementById('kpNm').value='뭉치'; KidPick.nt='a'; KidPick.addNew(); }"); await pg.wait_for_timeout(150); t = await E(K); ok("선생님이 골라 줘요" in t and await E(ME) == "k4", "③ 친구 이름을 새로 써도 못 묶임"); await E("()=>KidPick.close()")
    await E(SET, ["토토", "k4"]); await E("()=>{ window.__L=Acct.locked; Acct.locked=()=>true; KidPick.open(()=>{}, {bind:true}); }"); ok(not await E("()=>!!document.querySelector('#kidPick [data-kp=k2]')"), "③ 로그인 안 한 기기(계정 켜짐) = 명단이 안 열림")
    await E("()=>{ document.querySelectorAll('.acPop,.acLk').forEach(e=>e.remove()); KidWho.click('tch'); }"); ok(await E("()=>!!document.getElementById('kpPin')"), "④ 계정이 켜져 있어도 「🧑‍🏫 선생님이에요」 창은 열림"); await E("()=>{ KidPick.close(); KidPick.open=KidPick.open; }")
    await E("()=>{ const o=Acct.locked; Acct.locked=()=>false; KidPick.open(()=>{}, {bind:true}); Acct.locked=o; document.querySelector('#kidPick .kpL [data-kp=k2]').click(); }"); await pg.wait_for_timeout(150); t = await E(K); ok("로그인하면" in t and await E(ME) == "k4", "③ 열려 있던 명단에서 눌러도 안 묶임"); await E("()=>{ Acct.locked=window.__L; KidPick.close(); }")
    await E(SET, ["토토", "k2"]); await E("()=>{ window.__o=Acct.on; window.__g=Acct.get; Acct.on=()=>true; Acct.get=()=>({uid:'k_1',rid:'k2',n:'토토'}); KidPick.open(()=>{}, {bind:true}); }"); await E("()=>document.querySelector('#kidPick .kpL [data-kp=k1]').click()"); await pg.wait_for_timeout(150); t = await E(K); ok("로그인한 이름으로만" in t and await E(ME) == "k2", "③ 로그인한 기기 = 계정 이름만"); await E("()=>{ Acct.on=window.__o; Acct.get=window.__g; KidPick.close(); }")
    # ④ 설정
    await E(SET, ["구름이", "k1"]); await E("()=>{ openSettings(); KidWho.draw(); }"); t = await E("()=>document.getElementById('kwRow').innerText.replace(/\\s+/g,' ')"); ok("기록이 「뭉치」 이름으로" in t and "명단에서 내 이름 고르기" in t, "④ 다른 친구 줄에 묶인 기기 → 설정에서 알려 줌 %s" % t[:70]); await pg.screenshot(path=OUT + "ident789_set.png")
    await E(SET, ["반짝이", "k1"]); await E("()=>KidWho.draw()"); t = await E("()=>document.getElementById('kwRow').innerText"); ok("기록이" not in t and "뭉치" in t, "④ 별명만 다른 아이는 그대로 (알림 없음)")
    await E("()=>document.querySelector('#kwRow [data-kw=tch]').click()"); await pg.wait_for_timeout(200); r = await E("()=>[!!document.getElementById('kpPin'), !!document.querySelector('#kidPick [data-kpback]'), !!document.querySelector('#kidPick [data-kp=\"\"]')]"); ok(r == [True, False, True], "④ 「🧑‍🏫 선생님이에요」 = 닫기만 (명단으로 못 감) %s" % r); await E("()=>{ document.querySelector('#kidPick [data-kp=\"\"]').click(); closeSettings(); }")
    # ⑤ 공용 패드
    await E("()=>{ window.__f=window.fetch; window._u=[]; window.fetch=u=>{ window._u.push(String(u)); return Promise.resolve({json:()=>({ok:true,list:window._ls||[]})}); }; window._ak=[]; window.__s=Online.submit; Online.submit=o=>{ window._ak.push(o); return Promise.resolve({ok:true}); }; }")
    NK = "()=>{ const u=window._u.filter(x=>/act=1/.test(x)).pop(); return u ? decodeURIComponent((u.match(/nick=([^&]*)/)||[])[1]||'') : null; }"
    await E(SET, ["한양 나눔", None]); await E("()=>{ localStorage.setItem('hyeng_pad_owner', JSON.stringify({k:'k3',n:'몽글',t:'b'})); window._u.length=0; window._ls=[{id:'a1',kind:'보석',value:'+20',memo:''},{id:'a2',kind:'이름',value:'뭉치',memo:''}]; window.__g0=Wallet.gems(); return Online.acts(); }"); await pg.wait_for_timeout(300)
    r = await E("()=>[Wallet.gems()-window.__g0, localStorage.getItem('hyeng_nick'), window._ak.filter(o=>o.type==='ack').map(o=>o.res)]"); ok(await E(NK) == "몽글" and r[0] == 20 and r[1] == "한양 나눔" and r[2][1] == "공용 패드라 안 바꿈", "⑤ 주인 패드 = 주인 이름으로 받음 · 이름 조치로 패드 이름 안 바뀜 %s" % r)
    await E("()=>{ window._u.length=0; Kid.set({id:'k1',n:'뭉치',t:'a',pk:Date.now()}); return Online.acts(); }"); ok(await E(NK) is None, "⑤ 다른 아이가 쓰는 중 = 안 받음 (그 아이 지갑으로 안 감)")
    await E(SET, ["토토", "k2"]); await E("()=>{ window._u.length=0; window._ls=[]; return Online.acts(); }"); ok(await E(NK) == "토토", "⑤ 자기 기기는 예전처럼"); await E("()=>{ window.fetch=window.__f; Online.submit=window.__s; document.querySelectorAll('.anIn button').forEach(b=>b.click()); }")
    # ⑥ 패드 주인 저절로
    r = await E("""async()=>{ const k0=Object.keys(PAD_OWN0)[0], sv=PAD_OWN0[k0], d=Online._dev; PAD_OWN0[k0]=Cloud.hash('몽글'); Online._dev=k0; localStorage.setItem('hyeng_nick','한양 배려'); localStorage.removeItem('hyeng_pad_owner'); const g=FB.get, s=FB.set, S=[]; FB.get=()=>Promise.resolve(null); FB.set=(p,v)=>{ S.push(p); return Promise.resolve(true); };
      const a=await padAutoOwner(); localStorage.removeItem('hyeng_pad_owner'); PAD_OWN0[k0]=Cloud.hash('없는이름'); const b=await padAutoOwner(); FB.get=g; FB.set=s; PAD_OWN0[k0]=sv; Online._dev=d; return {a, b, mk:S.filter(p=>/roster/.test(p)).length, v:Object.values(PAD_OWN0).every(x=>/^[0-9a-z]+\\.\\d+$/.test(x))}; }""")
    ok(r["a"] and r["a"]["k"] == "k3" and r["a"]["n"] == "몽글" and r["b"] is None and r["mk"] == 0 and r["v"], "⑥ 섞은 값으로도 주인을 찾음 · 명단에 없으면 새 줄을 안 만듦 %s" % r)
    ok(not real_errs(errs), "아이 화면 오류 없음 %s" % real_errs(errs)[:3]); await ctx.close()

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(); which = os.environ.get("P", "ak")
        if "k" in which: await kid(br)
        if "a" in which: await admin(br)
        await br.close()
    print("\n결과:", "모두 통과" if not bad else "실패 " + str(len(bad))); sys.exit(1 if bad else 0)
asyncio.run(main())
