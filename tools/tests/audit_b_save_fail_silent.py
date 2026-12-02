"""(audit 1차 · v742) 💾💎 저장 공간이 꽉 찬 기기 — Daily 30 에서 받은 💎·★ 가 저장되지 않는데 아이에게 아무 안내가 없고,
   앱을 닫았다 켜면 💎·★ 가 말없이 사라지는지 보는 재현 시험

무엇을 보나
  학원 옛 아이패드(768×1024 · 진짜 터치) 한 대. 같은 주소(misfits980.github.io)를 쓰는 다른 페이지·오래 쌓인 기록 때문에
  기기 저장 공간(localStorage)이 꽉 찬 상태를 「진짜로」 만든다 — setItem 을 바꿔치기하지 않고, 남는 칸이 0 이 될 때까지
  다른 열쇠(qa_other_N)에 글자를 채워 넣음 → 그 뒤로 게임이 저장을 늘리려 하면 브라우저가 QuotaExceededError 를 냄.
  준비(evaluate 는 여기만): G1-2 책을 고른 아이 · 💎 12 가 있는 지갑을 저장에 넣음 · 막힌 수업 서버 안 기다림 · 저장 공간 채우기 ·
       화면 글자 지켜보기(0.5초마다 보이는 글자에서 「저장이 안 돼요 / 저장 공간 / 꽉 차」 같은 안내를 찾음 · alert/confirm 창 글도 봄) · 저장 읽기.
  ① 아직 비어 있을 때 첫 화면 → 안내 글이 없는지(평소 글자가 잘못 걸리지 않는지) 먼저 확인
  ② 저장 공간을 꽉 채우고 앱을 다시 켬 → 첫 화면 (여기서 「⚠️ 이 기기는 기록이 저장되지 않아요」 같은 안내가 나와야 함)
  ③ 「게임 시작」 → 「📚 Daily 30」 → 지도 첫 동그라미 → 「배우기」 → 끝까지 맞는 답을 진짜 터치 → 끝 화면 (💎·★ 받음 — 화면에서는 보임)
  ④ 「스테이지로 돌아가기」 → 앱을 닫았다 켬(새로 고침) → 💎 · Stage ★ 를 다시 읽음
  진짜로 누를 곳을 못 찾은 문제만 SOLVE 로 넘김(몇 번인지 찍음). 진짜 서버·Firebase·시트에는 요청 안 함 (harness route 로 막음).

버그가 있으면
  「BAD 저장 공간이 꽉 찬 기기에서 Daily 30 한 판으로 받은 것이 앱을 다시 켜자 말없이 사라짐: 💎 12→13 받았는데 다시 켜자 💎 12 ·
   Stage 1-1 ★1 땄는데 다시 켜자 ★0 — 첫 화면·공부 중·끝 화면 어디에도 「저장이 안 돼요」 안내가 없었음 (저장 실패 193번 …)」
   가 찍히고 exit 1 (v742 에서 세 번 돌려 세 번 다 이렇게 나옴 · 보물상자가 나온 판은 💎 가 더 많음)
  — Wallet.save / Study.save … 모든 save 가 try{ localStorage.setItem(…) }catch(e){} 로 실패를 삼키고, 켤 때 시험 쓰기나
    「저장 안 됨」 알림 코드가 index.html 에 없음 (My Town house.html 은 은행·패드 받아 오기만 알림).
고쳐지면 「OK …」 한 줄 · exit 0 (기록이 남거나, 사라지기 전에 안내가 보였으면).  콘솔 오류는 「errs [...]」.  시험 준비가 안 되면 「OOPS …」 · exit 2.
"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from harness import *
import asyncio, re
from playwright.async_api import async_playwright

SET = "basic"     # G1-2
# 첫 실행만 저장을 비우고 별명을 넣음 · 화면 글자 지켜보기(안내가 잠깐 떴다 사라져도 잡게) · 저장 실패 수 세기(바꿔치기 없이 감싸서 세기만)
INIT = r"""window.HY_FB_LOCAL=true;
try{ if(!sessionStorage.getItem('qa_sf_t0')){ sessionStorage.setItem('qa_sf_t0','1'); localStorage.clear(); localStorage.setItem('hyeng_nick','QA'); } }catch(e){}
(function(){
  window.__qaFail=[]; const P=Storage.prototype, f=P.setItem;
  P.setItem=function(k,v){ try{ return f.call(this,k,v); }catch(e){ if(this===window.localStorage) window.__qaFail.push(String(k)+' '+(e&&e.name)); throw e; } };
  const RX=/(저장|기록)[^\n]{0,16}(안 ?(돼|되|됨)|되지 않|못 ?(해|했|하|함|돼|되)|실패|불가|안 남|남지 않|사라)|저장 ?공간|꽉 ?차|사생활 ?(모드|탭|브라우징)/;
  window.__qaRX=RX; window.__qaWarn=[]; window.__qaSave=[];
  setInterval(()=>{ try{ const t=document.body ? document.body.innerText : ''; t.split('\n').forEach(l=>{ l=l.trim(); if(l && RX.test(l) && window.__qaWarn.indexOf(l)<0) window.__qaWarn.push(l.slice(0,120)); if(l && /저장/.test(l) && window.__qaSave.indexOf(l.slice(0,80))<0) window.__qaSave.push(l.slice(0,80)); }); }catch(e){} }, 500);
})();"""
RX = re.compile(r"(저장|기록)[^\n]{0,16}(안 ?(돼|되|됨)|되지 않|못 ?(해|했|하|함|돼|되)|실패|불가|안 남|남지 않|사라)|저장 ?공간|꽉 ?차|사생활 ?(모드|탭|브라우징)")

# 준비: G1-2 책 · 💎 12 가 있는 지갑 (꽉 차기 전에 저장해 둔 옛 기록)
SEED = """()=>{ const s=Study.load(); s.book='g12'; s.set='basic'; Study.save();
  localStorage.setItem(Kid.k('hyeng_wallet_v1'), JSON.stringify({gems:12, pts:0, owned:[], wear:{}, paid:{}, earned:12, log:[[Date.now(),12,'qa 예전 기록',12]]}));
  const L=Study.lessons('basic'); return {n:L[0].n, sn:Study.stageNo('basic', L[0].n)}; }"""
PREP = """()=>{ try{ Online.on=()=>false; }catch(e){} try{ StudyUI.FAST=0; }catch(e){} }"""
# 같은 주소의 다른 페이지 기록으로 저장 공간을 남김없이 채움 (진짜 QuotaExceededError 가 나게)
FILL = r"""()=>{ const P='qa_other_'; let i=0, step=1<<20, last=null, lastV='';
  const Q=e=>/quota/i.test(((e&&e.name)||'')+' '+((e&&e.message)||''));
  while(step>=16){ const k=P+i, v='x'.repeat(step); try{ localStorage.setItem(k,v); last=k; lastV=v; i++; }catch(e){ if(!Q(e)) return {err:String(e)}; step>>=1; } }
  if(!last) return {err:'한 칸도 못 채움'};
  let s=8; while(s>=1){ try{ localStorage.setItem(last, lastV+'x'.repeat(s)); lastV+='x'.repeat(s); }catch(e){ if(!Q(e)) return {err:String(e)}; s>>=1; } }
  let probe='ok'; try{ localStorage.setItem('t','1'); localStorage.removeItem('t'); }catch(e){ probe=e.name; }
  let tot=0; for(let j=0;j<localStorage.length;j++){ const k=localStorage.key(j); tot+=k.length+(localStorage.getItem(k)||'').length; }
  window.__qaFail=[]; return {keys:i, probe, chars:tot}; }"""
# 지금 아이가 보는 💎·★ (앱 안 기억) 과 기기 저장에 실제로 있는 것
STATE = """(n)=>{ let raw={}, s={}; try{ raw=JSON.parse(localStorage.getItem(Kid.k('hyeng_wallet_v1')))||{}; }catch(e){} try{ s=JSON.parse(localStorage.getItem(Kid.k('hyeng_study_v1')))||{}; }catch(e){}
  let log=[]; try{ log=(Wallet.raw().log||[]).slice(-4).map(x=>x[2]+':'+x[1]); }catch(e){}
  return { gems: Wallet.gems(), log, lv: Study.lv('basic', n), rawGems: raw.gems|0, rawLv: ((s.lv||{})['basic-'+n])|0, fails: (window.__qaFail||[]).length, failKeys: [...new Set((window.__qaFail||[]).map(x=>x.split(' ')[0].replace(/@.*/,'')))].slice(0,6) }; }"""
WARN = "()=>(window.__qaWarn||[]).slice()"

# 지금 문제에서 「다음에 누를 것」(맞는 답) 하나를 표시(data-hyt) — 누르기는 파이썬 touchscreen.tap (진짜 터치)
NEXT = r"""()=>{ const U=StudyUI, $=id=>document.getElementById(id);
  document.querySelectorAll('[data-hyt]').forEach(e=>e.removeAttribute('data-hyt'));
  const mk=(el, kind)=>{ if(!el) return {kind:'none', why:kind, i:U.i}; el.setAttribute('data-hyt','1'); return {kind, i:U.i}; };
  const done=$('stDone'); if(done && done.style.display!=='none') return {kind:'done'};
  if(!$('stLesson') || $('stLesson').style.display==='none') return {kind:'off'};
  const ck=$('stCheck');
  if(U._brk) return mk(ck,'brk');
  const q=U.qs[U.i]; if(!q) return {kind:'noq'};
  if(U.locked) return mk(ck,'cont');
  const opt=k=>document.querySelector('#stQ .stOpt[data-k="'+k+'"]');
  if(q.t==='intro'){
    if(q.hd==='sort'){ q.pick=q.pick||{}; const w=q.ws.find(o=>!q.pick[o.en]); if(w){ const i=q.ws.indexOf(w); return mk(document.querySelector('[data-sr="'+CSS.escape(w.en)+'"][data-sv="'+(i%3===0?'s':'c')+'"]'),'sort'); } return mk(ck,'intro'); }
    if(q.hd==='think'){ const st=q.rd&&q.rd.st; if(st && st.ch && q.pick==null) return mk(document.querySelector('[data-thc="0"]'),'think'); if($('rdThink') && !$('rdThink').value) return {kind:'type', sel:'#rdThink', text:'happy'}; return mk(ck,'intro'); }
    if(q.hd==='guess' && q.gp==null){ const b=document.querySelector('#stQ [data-g]'); if(b) return mk(b,'guess'); }
    return mk(ck,'intro'); }
  if(q.so) return mk(opt(q.opts.indexOf(q.ans)),'opt');
  if(q.t==='order'){ const pk=q.pk||[]; if(pk.length<q.x.ch.length){ const c=q.x.ch[pk.length]; const k=q.tiles.findIndex((ci,j)=>q.x.ch[ci]===c && pk.indexOf(j)<0); return mk(document.querySelector('.odT[data-o="'+k+'"]'),'order'); } return mk(ck,'check'); }
  if(q.t==='kdict'){ const A=q.kans||q.w.en, g=q.got||''; if(g.length<A.length) return mk(document.querySelector('.kdK[data-kk="'+CSS.escape(A[g.length])+'"]'),'key'); return mk(ck,'check'); }
  if(q.t==='match'){ q.ok=q.ok||{}; const w=q.ws.find(o=>!q.ok[o.en]); if(!w) return {kind:'wait'}; if(q.pick!==w.en) return mk(document.querySelector('.stM.en[data-en="'+CSS.escape(w.en)+'"]'),'mEn'); return mk(document.querySelector('.stM.ko[data-ko="'+CSS.escape(w.en)+'"]'),'mKo'); }
  if(q.t==='drag'){ q.done=q.done||{}; const w=q.ws.find(o=>!q.done[o.en]); if(!w) return {kind:'wait'}; if(q.pick && q.pick.dataset && q.pick.dataset.en===w.en) return mk(document.querySelector('.dgT[data-en="'+CSS.escape(w.en)+'"]'),'dgT'); return mk(document.querySelector('.dgChip[data-en="'+CSS.escape(w.en)+'"]'),'dgChip'); }
  if(q.t==='blend') return mk(opt(q.opts.indexOf(q.mid)),'opt');
  if(q.t==='sentp') return mk(opt(q.opts.indexOf(q.form)),'opt');
  if(q.t==='past') return mk(opt(q.opts.indexOf(q.w.en)),'opt');
  if(q.t==='find') return mk(opt(q.toks.findIndex(o=>o.ok)),'opt');
  if(q.t==='spell'||q.t==='dict'){ const A=q.w.en, g=q.got||''; if(g.length<A.length){ const b=[...document.querySelectorAll('#stQ .stTile')].find(x=>!x.disabled && x.textContent===A[g.length]); return mk(b,'tile'); } return mk(ck,'check'); }
  if(q.t==='ox'||q.t==='oxs') return mk(opt(q.truth?0:1),'opt');
  return mk(opt(q.opts.findIndex(o=>o.en===q.w.en)),'opt'); }"""
# 누를 것의 가운데 (덮여 있으면 hit=false)
XY = """(sel)=>{ const el=document.querySelector(sel); if(!el) return null; el.scrollIntoView({block:'center', inline:'center'}); const r=el.getBoundingClientRect(); const x=r.left+r.width/2, y=r.top+r.height/2;
  const top=document.elementFromPoint(x,y); return {x, y, hit: !!top && (top===el || el.contains(top)), vis: r.width>0 && r.height>0 && getComputedStyle(el).display!=='none'}; }"""
ST = """()=>{ const U=StudyUI; return {i:U.i, n:(U.qs||[]).length, nOk:U.nOk|0, wrong:U.wrong|0}; }"""

async def tap(pg, sel, what):
    c = await pg.evaluate(XY, sel)
    if not c or not c["vis"]: raise RuntimeError("안 보임: " + what + " " + sel)
    await pg.touchscreen.tap(c["x"], c["y"])
    return c["hit"]

async def news_ok(pg):
    """새 소식 창이 떠 있으면 「확인」을 진짜 터치 (꽉 찬 기기는 「봤음」 표시를 못 써서 켤 때마다 다시 뜰 수 있음)"""
    for _ in range(3):
        b = pg.locator("#btnNewsOk")
        if await b.count() and await b.first.is_visible():
            await b.first.tap(); await pg.wait_for_timeout(400)
        else: return

async def open_map(pg):
    """시작 화면 「게임 시작」 → 「📚 Daily 30」 카드 → 길(지도) 화면 — 진짜 터치"""
    await pg.locator("#btnGo").tap()
    await pg.wait_for_selector("#selRule [data-v='daily']", state="visible", timeout=10000)
    await pg.wait_for_timeout(300)
    await pg.locator("#selRule [data-v='daily']").first.scroll_into_view_if_needed()
    await pg.locator("#selRule [data-v='daily']").first.tap()
    await pg.wait_for_function("()=>document.getElementById('stPath') && document.getElementById('stPath').style.display!=='none'", timeout=10000)
    await pg.wait_for_timeout(600)

async def answer(pg, max_taps=900):
    """진짜 터치로 맞는 답을 끝까지 누름 → (누른 수, SOLVE 로 넘긴 수, 끝 모양)"""
    taps = auto = 0
    for _ in range(max_taps):
        n = await pg.evaluate(NEXT); k = n["kind"]
        if k == "done": return taps, auto, "done"
        if k in ("off", "noq"): return taps, auto, k
        if k == "wait": await pg.wait_for_timeout(300); continue
        if k == "none":
            await pg.evaluate("(s)=>{ (new Function('return ('+s+')'))()(false); }", SOLVE); auto += 1
            await pg.wait_for_timeout(120); continue
        if k == "type":
            await tap(pg, n["sel"], "글칸"); await pg.keyboard.type(n["text"]); continue
        await tap(pg, "[data-hyt]", k); taps += 1
        await pg.wait_for_timeout(450 if k in ("dgChip", "dgT") else 80)
    return taps, auto, "max"

async def main():
    errs = []; oops = []; dlg = []; res = {}
    async with async_playwright() as p:
        br = await p.chromium.launch(proxy={"server": "http://127.0.0.1:9"})   # 바깥으로 새는 요청 막기: route·가짜 서버가 안 받은 요청은 어디로도 못 나감
        try:
            ctx = await br.new_context(viewport={"width": 768, "height": 1024}, device_scale_factor=2, is_mobile=True, has_touch=True,
                                       timezone_id="Asia/Seoul", locale="ko-KR", service_workers="block")
            await ctx.add_init_script(INIT)
            pg = await ctx.new_page()
            pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
            async def on_dialog(d):
                dlg.append(d.message[:120])
                try: await d.accept()
                except Exception: pass
            pg.on("dialog", lambda d: asyncio.ensure_future(on_dialog(d)))

            await boot(pg)
            st = await pg.evaluate(SEED); n0 = st["n"]; sname = f"Stage {st['sn']}"
            await pg.reload(); await settle(pg, 1500); await news_ok(pg); await pg.evaluate(PREP)
            w1 = await pg.evaluate(WARN); s1 = await pg.evaluate(STATE, n0)
            print(f"① 저장이 비어 있을 때 첫 화면: 💎 {s1['gems']} · {sname} ★{s1['lv']} · 안내 글 {w1}", flush=True)
            if w1: oops.append(f"평소 첫 화면 글자가 안내로 잘못 걸림 {w1}")

            fill = await pg.evaluate(FILL)
            if fill.get("err") or fill.get("probe") == "ok": oops.append(f"저장 공간을 꽉 못 채움 {fill}")
            await pg.reload(); await settle(pg, 2500); await news_ok(pg); await pg.evaluate(PREP)
            await pg.wait_for_timeout(1500)
            w2 = await pg.evaluate(WARN); s2 = await pg.evaluate(STATE, n0)
            print(f"② 저장 공간을 꽉 채움(다른 기록 {fill.get('chars')}글자 · 시험 쓰기 → {fill.get('probe')}) → 앱을 다시 켬: 💎 {s2['gems']} · {sname} ★{s2['lv']}"
                  f" · 켜는 동안 저장 실패 {s2['fails']}번 · 첫 화면 안내 글 {w2}", flush=True)

            await open_map(pg)
            dot = f"#stPath .stDot[data-s='{SET}'][data-i='0']"
            await pg.evaluate("(q)=>document.querySelector(q).scrollIntoView({block:'center', inline:'center'})", dot)
            await pg.wait_for_timeout(300)
            await pg.locator(dot).tap(force=True)
            go = "#stPop [data-act='go'][data-i='0']"
            await pg.wait_for_selector(go, timeout=5000)
            lbl = (await pg.inner_text(go)).strip().replace("\n", " ")
            await pg.locator(go).tap()
            await pg.wait_for_function("()=>document.getElementById('stLesson').style.display!=='none'", timeout=10000)
            await pg.wait_for_timeout(500)
            nq = (await pg.evaluate(ST))["n"]
            taps, auto, how = await answer(pg)
            q = await pg.evaluate(ST)
            await pg.wait_for_timeout(1500)
            done_txt = await pg.evaluate("()=>{ const d=document.getElementById('stDoneIn'); return d ? d.innerText.replace(/\\s+/g,' ').slice(0,160) : ''; }")
            s3 = await pg.evaluate(STATE, n0); w3 = await pg.evaluate(WARN)
            print(f"③ 「게임 시작」→「Daily 30」→ {sname} 「{lbl}」 문제 {nq}개 → {how} (진짜 터치 {taps}번 · SOLVE {auto}번 · 맞힘 {q['nOk']} 틀림 {q['wrong']})", flush=True)
            print(f"   끝 화면: 「{done_txt}」", flush=True)
            print(f"   아이가 보는 것: 💎 {s3['gems']} (지갑 기록 {s3['log']}) · {sname} ★{s3['lv']}  |  기기 저장에 실제로 있는 것: 💎 {s3['rawGems']} · ★{s3['rawLv']}"
                  f" · 저장 실패 {s3['fails']}번 {s3['failKeys']} · 지금까지 안내 글 {w3} · 알림 창 {dlg}", flush=True)
            if how != "done": oops.append(f"{sname} 을 못 끝냄 ({how})")
            if s3["gems"] <= s2["gems"] and s3["lv"] <= s2["lv"]: oops.append(f"한 판으로 💎·★ 를 못 받음 (💎 {s2['gems']}→{s3['gems']} · ★{s2['lv']}→{s3['lv']})")

            try: await tap(pg, "#stBack", "스테이지로"); await pg.wait_for_timeout(800)
            except Exception as e: print("   (스테이지로 단추 못 누름:", str(e)[:80], ")")
            await pg.reload(); await settle(pg, 2500); await news_ok(pg)
            await pg.wait_for_timeout(1000)
            s4 = await pg.evaluate(STATE, n0); w4 = await pg.evaluate(WARN)
            print(f"④ 앱을 닫았다 켬: 💎 {s4['gems']} · {sname} ★{s4['lv']} · 첫 화면 안내 글 {w4} · 알림 창 {dlg}", flush=True)
            print("   (눈 확인용 — 이번 켬에서 「저장」 이 들어간 보이는 줄:", await pg.evaluate("()=>(window.__qaSave||[]).slice(0,6)"), ")", flush=True)
            res = dict(s2=s2, s3=s3, s4=s4, warn=w2 + w3 + w4, sname=sname)
        except Exception as e:
            oops.append("시험 중 오류: " + str(e)[:300])
        finally:
            await br.close()
    re_ = [e for e in real_errs(errs) if "quota" not in e.lower()]
    print("errs", re_[:4])
    if oops:
        print("OOPS " + " · ".join(oops)); sys.exit(2)
    s2, s3, s4, sname = res["s2"], res["s3"], res["s4"], res["sname"]
    warn = res["warn"] + [d for d in dlg if RX.search(d)]
    lost = []
    if s4["gems"] < s3["gems"]: lost.append(f"💎 {s2['gems']}→{s3['gems']} 받았는데 다시 켜자 💎 {s4['gems']}")
    if s4["lv"] < s3["lv"]: lost.append(f"{sname} ★{s3['lv']} 땄는데 다시 켜자 ★{s4['lv']}")
    if lost and not warn:
        print("BAD 저장 공간이 꽉 찬 기기에서 Daily 30 한 판으로 받은 것이 앱을 다시 켜자 말없이 사라짐: " + " · ".join(lost)
              + f" — 첫 화면·공부 중·끝 화면 어디에도 「저장이 안 돼요」 안내가 없었음 (저장 실패 {s3['fails']}번 {s3['failKeys']} · 모두 빈 catch)")
        sys.exit(1)
    if lost:
        print(f"OK 저장은 안 됐지만 아이에게 안내가 보였음: {warn[:2]}"); sys.exit(0)
    print(f"OK 다시 켜도 💎 {s4['gems']} · {sname} ★{s4['lv']} 그대로 (안내 {warn[:2]})"); sys.exit(0)

asyncio.run(main())
