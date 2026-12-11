"""(v753) 📋 P1 선생님 관리 화면 시험 — 줄(단계)마다 part_X() 하나 · 맨 아래 PARTS 목록에 한 줄씩 (다른 줄 담당과 겹치지 않게)
   시각은 2026-11-26(목) 15:00 고정 · 이름은 지어낸 별명(adm735 와 같은 가짜 명단 · 가짜 시트) · 바깥 연결은 죽은 프록시(harness)

 part_A — P1-A 1-7 버그 넷 + 시안 3차(P1_r3)
   ① A 인터넷 잠깐 끊김 + 예전에 받은 반 기록 + 서버는 이미 새 판 → 「vNN 으로 올리/바꾸」 0개(시트 표 · 모든 탭) · 「📶 연결되면 보여요」 한 줄
       서버가 정말 낮으면(v20) 「v23 으로 바꾸면」 안내는 그대로 · 마지막으로 안 서버 버전(hyeng_admin_srvv) → ⚙️ 🔌 연결 「지난번 v33」
     B 🔐 아이 계정 err nokey → 「v27」 없음 · 「선생님 열쇠를 확인해요」 · type 일 때만 v27
     C ⚠️ 경고 띠: 탭 6개를 돌아도 화면에 1개(탭 안 .adSrv 0) · ✕ → 이 탭(세션) 동안 안 보임 · ⚙️ 🔌 연결에는 늘 자세히
       「겹친 줄 · 패드 이름」은 👥 정리 카드(#adFixW) 한 곳 · 🏠 할 일은 「👥 정리 › n」 한 줄 · 📌 확인 필요는 단어·문법 보기에만
     D 휴대폰 390: .adTbl 옆 넘침 0 (오늘 보기 · 시트 표 · 줄마다 카드) · PC 1366 은 표 그대로(.stk 없음)
     E 옛 브라우저 흉내(CSSOM 에서 :has( 규칙을 모두 지움) → 📊 기록 보기 줄 5개 한 줄 · 「모두 펼치기」 띠는 오늘 보기에만 ·
       관리 열면 html.adOpen · 닫으면 없음 · 관리 쪽 css/js · gramui.css 에 :has( 없음 · 문법 쓰기 문제 = .grWr
     F 화면 꼭대기 「1」: 🔐 아이 계정 카드 제목의 숫자가 카드 안(#shAdmin 기준으로 떠 있지 않음)
     G 비밀번호 칸 먼저(시안 P0a-m2 3차 · HY_LAZY 진짜 나중 받기): 관리 단추 → js/admin.js 를 받기 전에 #adPin ·
       맞는 비밀번호 + 아직 받는 중 → 단추 안 막대(.busy) → 받으면 그대로 열림 · 못 받음 → 주황 「🔄 다시」 + 한 줄 · 넣은 비밀번호 그대로 → 다시 → 열림
"""
import asyncio, sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import adm735 as A7          # 가짜 명단 · 가짜 시트 (SEED · MOCK · K · NOW) — adm735 를 불러오면 HY_ADM_PH 가 켜지므로 바로 지움
os.environ.pop("HY_ADM_PH", None)
from harness import *
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
BAD = []
def ok(c, m):
    print(("OK  " if c else "BAD ") + m)
    if not c: BAD.append(m)

K, NOW, SEED, MOCK = A7.K, A7.NOW, A7.SEED, A7.MOCK
SRVRX = r"v\d+ ?(으로|로) ?(올리|바꾸)"
def LOGIN(tab):
    return "()=>{ sessionStorage.setItem('hyeng_admin_ok', String(Date.now())); sessionStorage.setItem('hyeng_admin_tk', 'testkey'); sessionStorage.setItem('hyeng_admin_tab', %s); localStorage.removeItem('hyeng_admin_v2'); localStorage.removeItem('hyeng_admin_v2s'); }" % json.dumps(tab)
V33 = "()=>{ Notice.fetch=()=>Promise.resolve({v:33, notices:[]}); }"
OFF = "()=>{ Notice.fetch=()=>Promise.resolve(null); }"
# 예전에 받아 둔 반 기록 (서버 v19~v23 칸 rk · learn · use 없음 — 이 기록 + 끊김 = 1-7 ① 버그 그대로)
REP_OLD = "()=>localStorage.setItem('hyeng_admin_rep', JSON.stringify({at:Date.now()-3600e3, d:{weekly:[['아이','들어온 날'],['토토','3']], week:[['아이','월'],['토토','✅ 6']], check:[['종류','아이'],['숙제 안 함','뭉치','이번 주']]}}))"
WARN = "()=>[...document.querySelectorAll('#shAdmin .adWarn')].filter(e=>!e.hidden && e.offsetParent!==null).length"
SRVIN = "()=>[...document.querySelectorAll('#adBody .adSrv')].filter(e=>e.offsetParent!==null).length"
BODY = "()=>document.getElementById('adBody').innerText"
GO = "(t)=>{ Admin._tab(t); }"


CHK = "()=>{ const s=Online.submit; Online.submit=o=>s(o).then(r=>{ if(o && o.type==='report' && r && r.rep) r.rep.check=[['종류','아이','내용'],['숙제 안 함','뭉치','이번 주 숙제 0/4']]; return r; }); }"


async def page(br, w, h, tab="today", ph=None, offline=False, rep_old=False, check=False, errs=None):
    ph = (w <= 640) if ph is None else ph
    ctx = await br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, has_touch=w < 1000, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
    await ctx.add_init_script("window.HY_FB_LOCAL=true;")
    pg = await ctx.new_page()
    if errs is not None: pg.on("pageerror", lambda e: errs.append("%d %s" % (w, str(e)[:300])))
    await pg.clock.set_fixed_time(NOW)
    if ph: os.environ["HY_ADM_PH"] = "1"
    try: await boot(pg)
    finally: os.environ.pop("HY_ADM_PH", None)
    E = pg.evaluate
    await E(SEED, K)
    if rep_old: await E(REP_OLD)
    await E(LOGIN(tab)); await pg.reload(); await pg.wait_for_timeout(1500)
    await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
    await E(MOCK, K); await E(OFF if offline else V33)
    if check: await E(CHK)
    if rep_old: await E("()=>{ const s=Online.submit; Online.submit=o=>o && o.type==='report' ? new Promise(()=>{}) : s(o); }")   # 끊긴 동안 새 반 기록이 안 옴
    await E("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); }"); await pg.wait_for_timeout(1500)
    await E(GO, tab); await pg.wait_for_timeout(900)
    return ctx, pg


async def rec_view(pg, v):
    await pg.evaluate("(v)=>{ Admin._tab('rec'); }", v); await pg.wait_for_timeout(700)
    await pg.evaluate("(v)=>{ const b=document.querySelector('#adBody .a2Seg [data-v=\"'+v+'\"]'); if(b) b.click(); }", v); await pg.wait_for_timeout(500)


async def part_A(br):
    print("== part_A · P1-A 1-7 버그 넷 + 시안 3차")
    errs = []
    # ── ① A · C: 390 휴대폰 · 인터넷 끊김 + 예전 기록 ──
    ctx, pg = await page(br, 390, 844, "rec", offline=True, rep_old=True, errs=errs); E = pg.evaluate
    await rec_view(pg, "sheet")
    tx = await E(BODY)
    ok(not re.search(SRVRX, tx), "① A 끊김 + 예전 기록 → 시트 표에 「서버를 vNN 으로」 없음 %s" % re.findall(SRVRX, tx))
    n_off = await E("()=>document.querySelectorAll('#adBody .adOff').length")
    ok(n_off >= 3 and "연결되면 보여요" in tx, "① A 카드 안은 「📶 연결되면 보여요」 한 줄 (%d곳)" % n_off)
    ok("📌 확인 필요" not in tx, "① C 📌 확인 필요는 시트 표에서 빠짐 (단어·문법 보기 한 곳)")
    await pg.screenshot(path=OUT + "adm753_A_390_sheet_off.png")
    seen = []
    for t in ["today", "now", "class", "rec", "more", "set"]:
        await E(GO, t); await pg.wait_for_timeout(700)
        tx = await E(BODY); w = await E(WARN); s = await E(SRVIN)
        seen.append((t, w, s))
        ok(not re.search(SRVRX, tx), "① A %s 탭에도 「서버를 vNN 으로」 없음" % t)
        ok(w == 1 and (s == 0 or t == "set"), "① C %s 탭: ⚠️ 띠 1개 · 탭 안 연결 줄 %d" % (t, s))
    await E(GO, "set"); await pg.wait_for_timeout(500)
    cc = await E("()=>{ const c=document.getElementById('adConnCard'); return c ? c.innerText.replace(/\\s+/g,' ') : ''; }")
    ok("연결 안 됨" in cc and "다시 확인" in cc, "① C ⚙️ 🔌 연결 카드에는 늘 자세히 %s" % cc[:80])
    ok(await E("()=>document.querySelectorAll('#adBody [data-ad=recheck]').length") == 1, "① C ⚙️ 🔌 연결: 「다시 확인」 단추 하나 (설정 카드 단추 겹침 없음)")
    wt = await E("()=>document.getElementById('adWarn').innerText.replace(/\\s+/g,' ')")
    ok("시트 서버 연결 안 됨" in wt and "11/26 14:00" in wt and "다시 확인" in wt, "① C 띠 = 「⚠️ 시트 서버 연결 안 됨 · 마지막으로 받은 기록 (11/26 14:00) · 다시 확인 ›」 %s" % wt)
    pos = await E("()=>{ const w=document.getElementById('adWarn').getBoundingClientRect(), h=document.querySelector('#shAdmin .adHead').getBoundingClientRect(); return [Math.round(w.top-h.bottom), Math.round(w.height)]; }")
    ok(-2 <= pos[0] <= 16 and pos[1] >= 40, "① C 띠는 머리 줄 바로 밑 %s" % pos)
    await E("()=>document.querySelector('#adWarn [data-x]').click()"); await pg.wait_for_timeout(300)
    for t in ["today", "rec"]:
        await E(GO, t); await pg.wait_for_timeout(500)
        ok(await E(WARN) == 0, "① C ✕ 닫으면 %s 탭에서도 안 보임 (이 탭 동안)" % t)
    await ctx.close()

    # ── ① A: 서버 v33 을 한 번 안 뒤 끊김 → 「지난번 v33」 · 서버가 정말 낮으면(v20) 안내 그대로 ──
    ctx, pg = await page(br, 1366, 900, "set", errs=errs); E = pg.evaluate
    ok(await E("()=>localStorage.getItem('hyeng_admin_srvv')") == "33", "① A 마지막으로 안 서버 버전을 이 기기에 기억 (hyeng_admin_srvv=33)")
    ok(await E(WARN) == 0, "① C 연결 좋음 = 띠 없음")
    await E(OFF); await E("()=>document.querySelector('#adBody [data-ad=recheck]').click()"); await pg.wait_for_timeout(900)
    cc = await E("()=>{ const c=document.getElementById('adConnCard'); return c ? c.innerText.replace(/\\s+/g,' ') : ''; }")
    ok("지난번 v33" in cc, "① A 끊기면 ⚙️ 🔌 연결에 「지난번 v33」 %s" % cc[:90])
    ok(await E(WARN) == 1, "① C 끊기면 PC 에도 띠 1개")
    await E("()=>{ Notice.fetch=()=>Promise.resolve({v:20, notices:[]}); }"); await E("()=>document.querySelector('#adBody [data-ad=recheck]').click()"); await pg.wait_for_timeout(1200)
    await rec_view(pg, "sheet"); tx = await E(BODY)
    ok("v23 으로 바꾸면" in tx and "연결되면 보여요" not in tx, "① A 서버가 정말 v20 이면 「v23 으로 바꾸면」 안내는 그대로")
    wt = await E("()=>{ const w=document.getElementById('adWarn'); return w && !w.hidden ? w.innerText : ''; }")
    ok("v26" in wt, "① C 서버 v20 → 띠 「Code.gs 를 v26 으로」 (⚙️ 🔌 연결 ›) %s" % wt.replace("\n", " ")[:60])
    await ctx.close()

    # ── ① B: 🔐 아이 계정 err ──
    ctx, pg = await page(br, 820, 1180, "class", errs=errs); E = pg.evaluate
    await E("()=>{ const s0=Online.submit; window._acE='nokey'; window._acL=null; Online.submit=(o)=>o && o.type==='acctList' ? Promise.resolve(window._acL ? {ok:true, open:0, fb:{code:200, on:true}, list:window._acL} : {ok:false, err:window._acE}) : s0(o); Admin._tab('class'); }")
    await pg.wait_for_timeout(1200); r = {}
    for k in ("nokey", "badkey", "type", "net"):
        await E("(k)=>{ window._acE=k; const b=document.querySelector('#acAdm [data-acx=re]'); if(b) b.click(); }", k); await pg.wait_for_timeout(500)
        r[k] = await E("()=>{ const c=document.getElementById('acAdm'); return c ? c.innerText : ''; }")
    ok("v27" not in r["nokey"] and "선생님 열쇠를 확인해요" in r["nokey"], "① B acctList nokey → 「v27」 없음 · 「선생님 열쇠를 확인해요 (⚙️ 🔌 연결)」")
    ok("v27" not in r["badkey"] and "v27" in r["type"] and "인터넷" in r["net"], "① B v27 안내는 type(서버가 acctList 를 모름) 일 때만")
    # ── F: 꼭대기 「1」 — 🔐 아이 계정 제목의 승인 숫자 ──
    await E("""()=>{ window._acL=[{uid:'k_a1', id:'toto', n:'토토', t:'t1', rid:'r1', st:'ok', devs:[], pend:[{pid:'p1', n:'휴대폰', at:Date.now()-300e3}]}]; const b=document.querySelector('#acAdm [data-acx=re]'); if(b) b.click(); }""")
    await pg.wait_for_timeout(900)
    r = await E("""()=>{ const e=document.querySelector('#acAdm h3 .adTabN'); if(!e) return null; const c=e.closest('.adCard,#acAdm').getBoundingClientRect(), b=e.getBoundingClientRect(), sh=document.querySelector('#shAdmin .sheetIn').getBoundingClientRect();
        return {pos:getComputedStyle(e).position, inCard:b.top>=c.top-1 && b.bottom<=c.bottom+1 && b.left>=c.left-1 && b.right<=c.right+1, nearTop:b.top-sh.top<40, t:e.textContent}; }""")
    ok(r and r["pos"] == "static" and r["inCard"] and not r["nearTop"] and r["t"] == "1", "F 「1」(승인 기다림 숫자)이 카드 제목 안 · 화면 꼭대기에 안 뜸 %s" % r)
    await ctx.close()

    # ── C: 🏠 할 일 한 줄 · 👥 정리 카드 한 곳 · 📌 확인 필요 = 단어·문법 보기 ──
    ctx, pg = await page(br, 390, 844, "today", check=True, errs=errs); E = pg.evaluate
    await E("()=>Promise.all([FB.set('/hy/roster/k/x1', {n:'👤토토', t:'t1'}), FB.set('/hy/roster/k/x2', {n:'방울'})])"); await pg.wait_for_timeout(600)
    await E(GO, "today"); await pg.wait_for_timeout(800)
    td = await E("()=>{ const t=document.getElementById('adTodo'); return t ? t.innerText.replace(/\\s+/g,' ') : ''; }")
    r = await E("()=>[document.querySelectorAll('#adTodo [data-sec=adFixW]').length, document.querySelectorAll('#adTodo [data-ad=rsClean], #adTodo [data-ad=padClean]').length]")
    ok("정리할 줄" in td and "👥 정리 ›" in td and "겹친 줄" in td and r == [1, 0], "① C 🏠 할 일 = 「정리할 줄 n · 👥 정리 ›」 한 줄 (🧹 단추는 정리 카드에) %s %s" % (r, td[:120]))
    await E("()=>document.querySelector('#adTodo [data-sec=adFixW]').click()"); await pg.wait_for_timeout(900)
    r = await E("()=>({tab:document.querySelector('#adNav button.on') && document.querySelector('#adNav button.on').dataset.t, fix:!!document.getElementById('adFixW'), btn:document.querySelectorAll('#adFixW [data-ad=rsClean]').length})")
    ok(r["tab"] == "class" and r["fix"] and r["btn"] == 1, "① C 「정리 ›」 → 👥 아이들 정리 카드(#adFixW · 🧹 정리 단추 1개) %s" % r)
    await rec_view(pg, "word")
    ok(await E("()=>{ const c=document.getElementById('adCheck'); return !!c && c.closest('.a2RcV').dataset.rv==='word'; }"), "① C 📌 확인 필요는 단어·문법 보기에")
    ok(await E("()=>document.querySelectorAll('#adBody #adCheck').length") == 1, "① C 📌 확인 필요 카드는 관리 화면에 하나")
    await rec_view(pg, "sheet")
    ok("📌 확인 필요" not in await E("()=>document.querySelector('#adBody .a2RcV[data-rv=sheet]').innerText"), "① C 시트 표에는 📌 확인 필요 카드 없음")
    await E(GO, "today"); await pg.wait_for_timeout(700)
    td = await E("()=>{ const t=document.getElementById('adTodo'); return t ? t.innerText.replace(/\\s+/g,' ') : ''; }")
    ok(td.count("확인할 것") == 1, "① C 🏠 할 일에는 「시트에서 확인할 것 n건」 한 줄 %s" % td[:160])
    await E("()=>{ const b=[...document.querySelectorAll('#adTodo [data-ad=tdSec]')].find(b=>b.dataset.sec==='adCheck'); if(b) b.click(); }"); await pg.wait_for_timeout(1200)
    ok(await E("()=>{ const c=document.getElementById('adCheck'); return !!c && c.offsetParent!==null && c.closest('.a2RcV').dataset.rv==='word'; }"), "① C 할 일 「확인」 → 📊 기록 단어·문법 보기의 📌 확인 필요")
    # ── D: 390 표 → 줄마다 카드 ──
    for v in ("today", "sheet"):
        await rec_view(pg, v)
        r = await E("()=>[...document.querySelectorAll('#adBody .adTbl')].filter(e=>e.offsetParent!==null).map(e=>[e.scrollWidth-e.clientWidth, e.classList.contains('stk')])")
        ok(r and all(x[0] <= 0 for x in r), "① D 390 %s 보기 표 옆 넘침 0 %s" % (v, r))
        if v == "sheet": ok(any(x[1] for x in r), "① D 시트 표 넓은 표 → 카드(.stk)")
        await pg.screenshot(path=OUT + "adm753_D_390_%s.png" % v)
    r = await E("""()=>{ const t=[...document.querySelectorAll('#adBody .adTbl.stk')].find(e=>e.offsetParent!==null); if(!t) return null; const r=t.querySelector('tr:not(.hd)'), td=[...r.cells];
        return {first:getComputedStyle(td[0]).fontSize, h:td.slice(1).filter(c=>getComputedStyle(c).display!=='none').every(c=>c.getAttribute('data-h')), grid:getComputedStyle(r).display}; }""")
    ok(r and r["grid"] == "grid" and r["h"] and float(r["first"][:-2]) >= 15, "① D 카드 = 첫 칸 이름 크게 · 나머지 「머리 값」 %s" % r)
    await ctx.close()
    ctx, pg = await page(br, 1366, 900, "rec", errs=errs); E = pg.evaluate
    await rec_view(pg, "sheet")
    ok(await E("()=>document.querySelectorAll('#adBody .adTbl.stk').length") == 0 and await E("()=>document.querySelectorAll('#adBody .adTbl').length") > 0, "① D PC 1366 표는 그대로 (.stk 없음)")
    await ctx.close()

    # ── E: 옛 브라우저(:has( 모름) 흉내 ──
    for f in ("css/admin.css", "js/admin.js", "css/gramui.css"):
        ok(":has(" not in open(os.path.join(ROOT, f), encoding="utf-8").read(), "① E %s 에 :has( 없음" % f)
    hy = open(os.path.join(ROOT, "css/hy.css"), encoding="utf-8").read()
    ok("html:has(#shAdmin" not in hy and "html.adOpen" in hy, "① E hy.css 관리 창 열림 = html.adOpen (html:has 없음)")
    for f in ("css/admin.css", "css/hy.css"):
        src = open(os.path.join(ROOT, f), encoding="utf-8").read(); miss = []
        for m in re.finditer(r"([\w-]+):\s*[\d.]+dvh", src):
            rule = src[src.rfind("}", 0, m.start()) + 1:m.start()]
            if f.endswith("hy.css") and not re.search(r"\.adIn\b|#shAdmin\.adPh|\.a3Sh", rule.split("{")[0]): continue   # hy.css 는 관리 창 규칙만 (나머지는 P1 범위 밖)
            if not re.search(re.escape(m.group(1)) + r":\s*[\d.]+vh;\s*$", rule): miss.append(rule[-60:] + m.group(0))
        ok(not miss, "① E %s 관리 쪽 dvh 앞에는 vh 먼저 %s" % (f, miss[:2]))
    for w, h in ((390, 844), (820, 1180)):
        ctx, pg = await page(br, w, h, "rec", errs=errs); E = pg.evaluate
        n = await E("""()=>{ let n=0; const kill=L=>{ for(let i=L.cssRules.length-1;i>=0;i--){ const r=L.cssRules[i]; if(r.cssRules && !r.selectorText){ kill(r); continue; } if(r.selectorText && r.selectorText.indexOf(':has(')>=0){ L.deleteRule(i); n++; } } };
            [...document.styleSheets].forEach(s=>{ try{ kill(s); }catch(e){} }); return n; }""")
        await rec_view(pg, "today")
        tops = await E("()=>[...document.querySelectorAll('#adBody .a2Seg button')].map(b=>Math.round(b.getBoundingClientRect().top))")
        ok(len(tops) == 5 and len(set(tops)) == 1, "① E %d 옛 브라우저(:has 규칙 %d개 지움) — 기록 보기 줄 5개 한 줄 %s" % (w, n, tops))
        r = await E("()=>{ const b=document.querySelectorAll('#adAccBar'); return [b.length, b.length ? !!b[0].closest('.a2RcV[data-rv=today]') : false, b.length ? b[0].offsetParent!==null : false]; }")
        ok(r == [1, True, True], "① E %d 「모두 펼치기」 띠는 오늘 보기 안 %s" % (w, r))
        await rec_view(pg, "week")
        ok(await E("()=>{ const b=document.getElementById('adAccBar'); return !b || b.offsetParent===null; }"), "① E %d 이번 주 보기에는 「모두 펼치기」 띠 안 보임" % w)
        ok(await E("()=>document.documentElement.classList.contains('adOpen')"), "① E %d 관리 열림 = html.adOpen" % w)
        ov = await E("()=>{ const d=document.scrollingElement; d.scrollTop=400; return [getComputedStyle(document.documentElement).overflow, getComputedStyle(document.body).overflow, d.scrollTop]; }")
        ok(ov[0] == "hidden" and ov[1] == "hidden", "① E %d 뒤 화면은 안 움직임 (html · body overflow hidden) %s" % (w, ov))
        await E("()=>Admin.close()"); await pg.wait_for_timeout(300)
        ok(not await E("()=>document.documentElement.classList.contains('adOpen')"), "① E %d 관리 닫으면 html.adOpen 없음" % w)
        if w == 390:
            await E("()=>Admin.open()"); await pg.wait_for_timeout(600)
            ok(await E("()=>document.documentElement.classList.contains('adOpen')"), "① E 다시 열면 html.adOpen")
            await E("()=>{ Admin.close(); }")
            # 문법 쓰기 문제 넓은 틀 = .grWr (gramui.css 의 has 선택자 대신)
            await E("""()=>{ StudyUI.open(); const G=GramUI; G.g=Gram.get('mid-1'); G.tier=4; G.peek=false; const qs=[].concat(...Gram.list('mid').map(g=>g.qs.filter(q=>q.k==='write'))); const q=G.prep(Object.assign({}, qs[0]));
                G.qs=[q]; G.qi=0; G.mode='quiz'; StudyUI.view('stGram'); G.draw(); }"""); await pg.wait_for_timeout(300)
            r = await E("()=>{ const g=document.getElementById('stGram'); return [!!g.querySelector('.grQ.wr'), g.classList.contains('grWr'), !!(g.closest('.stWrap') && g.closest('.stWrap').classList.contains('grWr'))]; }")
            ok(r == [True, True, True], "① E 문법 쓰기 문제 → #stGram · .stWrap 에 .grWr %s" % r)
            await E("()=>{ const G=GramUI; const q=G.prep(Object.assign({}, [].concat(...Gram.list('mid').map(g=>g.qs.filter(q=>q.k!=='write')))[0])); G.qs=[q]; G.qi=0; G.draw(); }"); await pg.wait_for_timeout(300)
            ok(await E("()=>!document.getElementById('stGram').classList.contains('grWr')"), "① E 쓰기 문제가 아니면 .grWr 없음")
        await ctx.close()

    # ── G: 비밀번호 칸 먼저 (HY_LAZY) ──
    for mode in ("slow", "fail"):
        hold = asyncio.Event(); st = {"mode": mode, "n": 0}
        def mk(st, hold):   # (route 함수는 인자 하나만 — 둘이면 playwright 가 request 를 둘째로 줌)
            async def rt(r):
                if r.request.url.startswith(ORIGIN + "js/admin.js"):
                    st["n"] += 1
                    if st["mode"] == "fail": return await r.abort()
                    await hold.wait()
                return await route(r)
            return rt
        rt = mk(st, hold)
        ctx = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1, has_touch=True, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
        await ctx.add_init_script("""window.HY_LAZY=1; window.HY_NOWARM=1; window.HY_FB_LOCAL=true;
          (()=>{ try{ const S=crypto.subtle, d=S.digest.bind(S); S.digest=function(a, b){ try{ if(new TextDecoder().decode(b)==='hyeng-admin:7777' && window.AdmPin) return Promise.resolve(new Uint8Array(AdmPin.H.match(/../g).map(x=>parseInt(x,16))).buffer); }catch(e){} return d(a, b); }; }catch(e){} })();""")
        pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append("lazy " + str(e)[:300])); E = pg.evaluate
        await pg.route("**/*", rt); await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
        await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); sessionStorage.removeItem('hyeng_admin_ok'); }")
        await E("()=>Admin.open()"); await pg.wait_for_timeout(250)
        r = await E("()=>({on:document.getElementById('shAdmin').classList.contains('on'), pin:!!document.getElementById('adPin'), done:!!HYMOD.done.admin, html:document.documentElement.classList.contains('adOpen'), tabs:getComputedStyle(document.getElementById('adTabs')).display})")
        ok(r["on"] and r["pin"] and not r["done"] and r["html"] and r["tabs"] == "none", "G %s 관리 단추 → 받기 전에 비밀번호 칸 바로 %s" % (mode, r))
        await pg.screenshot(path=OUT + "adm753_G_%s_pin.png" % mode)
        await pg.fill("#adPin", "1111"); await E("()=>document.querySelector('#adBody [data-ad=pin]').click()"); await pg.wait_for_timeout(400)
        r = await E("()=>[document.getElementById('adMsg').textContent, document.getElementById('adPin').value]")
        ok("비밀번호가 달라요" in r[0] and r[1] == "", "G %s 틀린 비밀번호 → 「비밀번호가 달라요」 · 칸 비움 %s" % (mode, r))
        await pg.fill("#adPin", "7777")
        if mode == "fail": await pg.wait_for_timeout(2600)   # 미리 받기(3번)가 다 실패한 뒤
        await E("()=>document.querySelector('#adBody [data-ad=pin]').click()"); await pg.wait_for_timeout(300)
        b = await E("()=>{ const b=document.querySelector('#adBody .adPinGo'); return {busy:b.classList.contains('busy'), fail:b.classList.contains('fail'), t:b.textContent, aria:b.getAttribute('aria-busy'), note:!document.getElementById('adPinNote').hidden, ok:sessionStorage.getItem('hyeng_admin_ok')!==null}; }")
        ok(b["busy"] and not b["fail"] and b["aria"] == "true" and b["ok"] and not b["note"], "G %s 맞는 비밀번호 + 아직 받는 중 → 단추 안 막대(.busy) %s" % (mode, b))
        await pg.screenshot(path=OUT + "adm753_G_%s_busy.png" % mode)
        if mode == "slow":
            hold.set()
            for _ in range(30):
                if await E("()=>!!HYMOD.done.admin && !document.getElementById('adPin') && getComputedStyle(document.getElementById('adTabs')).display!=='none' || !!document.querySelector('#adNav button')"): break
                await pg.wait_for_timeout(200)
            r = await E("()=>({done:!!HYMOD.done.admin, pin:!!document.getElementById('adPin'), nav:document.querySelectorAll('#adNav button, #adTabs button').length, on:document.getElementById('shAdmin').classList.contains('on'), card:!!document.getElementById('hyModCard')})")
            ok(r["done"] and not r["pin"] and r["nav"] >= 5 and r["on"] and not r["card"], "G slow 다 받으면 그대로 열림 (탭 · 비밀번호 칸 없음) %s" % r)
            ok(st["n"] == 1, "G slow js/admin.js 는 한 번만 받음 (%d)" % st["n"])
            await pg.screenshot(path=OUT + "adm753_G_slow_open.png")
        else:
            for _ in range(30):
                if await E("()=>document.querySelector('#adBody .adPinGo').classList.contains('fail')"): break
                await pg.wait_for_timeout(200)
            b = await E("()=>{ const b=document.querySelector('#adBody .adPinGo'); return {busy:b.classList.contains('busy'), fail:b.classList.contains('fail'), t:b.textContent, bg:getComputedStyle(b).backgroundColor, note:document.getElementById('adPinNote').hidden ? '' : document.getElementById('adPinNote').textContent, v:document.getElementById('adPin').value, card:!!document.getElementById('hyModCard')}; }")
            ok(b["fail"] and not b["busy"] and "다시" in b["t"] and b["bg"] == "rgb(255, 154, 60)" and "못 받았어요" in b["note"] and b["v"] == "7777" and not b["card"],
               "G fail 못 받음 → 주황 「🔄 다시」 + 한 줄 · 넣은 비밀번호 그대로 · 카드 없음 %s" % b)
            rec = await E("()=>(GUARD.sent||[]).filter(x=>x.k==='mod').map(x=>x.m)")
            ok(any("admin" in m for m in rec), "G fail 오류 기록 'mod' admin %s" % rec[:1])
            await pg.screenshot(path=OUT + "adm753_G_fail.png")
            st["mode"] = "ok"; hold.set()
            await E("()=>document.querySelector('#adBody [data-ad=pin]').click()")
            for _ in range(30):
                if await E("()=>!!HYMOD.done.admin && !document.getElementById('adPin')"): break
                await pg.wait_for_timeout(200)
            ok(await E("()=>!!HYMOD.done.admin && !document.getElementById('adPin') && document.getElementById('shAdmin').classList.contains('on')"), "G fail → 인터넷이 돌아온 뒤 「🔄 다시」 → 열림")
        await E("()=>document.getElementById('btnAdminX').click()"); await pg.wait_for_timeout(300)
        ok(not await E("()=>document.getElementById('shAdmin').classList.contains('on') || document.documentElement.classList.contains('adOpen')"), "G %s ✕ 닫기 · html.adOpen 없음" % mode)
        await ctx.close()
    # 받기 전에 ✕ → 닫힘 · 받은 뒤 저절로 다시 열리지 않음
    hold = asyncio.Event()
    async def rt2(r):
        if r.request.url.startswith(ORIGIN + "js/admin.js"): await hold.wait()
        return await route(r)
    ctx = await br.new_context(viewport={"width": 1366, "height": 900}, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
    await ctx.add_init_script("window.HY_LAZY=1; window.HY_NOWARM=1; window.HY_FB_LOCAL=true;")
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append("lazy2 " + str(e)[:300])); E = pg.evaluate
    await pg.route("**/*", rt2); await pg.goto(ORIGIN + "index.html"); await pg.wait_for_timeout(1500)
    await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
    await E("()=>Admin.open()"); await pg.wait_for_timeout(250)
    r = await E("()=>{ const s=document.querySelector('#shAdmin .sheetIn').getBoundingClientRect(), p=document.getElementById('adPin').getBoundingClientRect(); return [Math.round(p.width), Math.round(s.width), document.getElementById('shAdmin').classList.contains('adPh')]; }")
    ok(r[0] > 300 and not r[2], "G PC 1366 비밀번호 칸 (넓은 창 · 휴대폰 모양 아님) %s" % r)
    await pg.screenshot(path=OUT + "adm753_G_1366_pin.png")
    await E("()=>document.getElementById('btnAdminClose').click()"); await pg.wait_for_timeout(200)
    ok(not await E("()=>document.getElementById('shAdmin').classList.contains('on')"), "G 받기 전 「닫기」 → 닫힘")
    hold.set(); await pg.wait_for_timeout(1500)
    ok(await E("()=>!!HYMOD.done.admin && !document.getElementById('shAdmin').classList.contains('on')"), "G 뒤에서 다 받아도 저절로 다시 열리지 않음")
    await ctx.close()
    e = real_errs(errs); ok(not e, "part_A 페이지 오류 없음 %s" % e[:3])


PARTS = [part_A]


async def main():
    only = [a for a in sys.argv[1:] if not a.startswith("-")]
    async with async_playwright() as p:
        br = await p.chromium.launch()
        for f in PARTS:
            if only and f.__name__ not in only: continue
            try: await f(br)
            except Exception as e:
                import traceback; traceback.print_exc(); ok(False, "%s 멈춤 %s" % (f.__name__, str(e)[:200]))
        await br.close()
    print("FAIL " + str(len(BAD)) if BAD else "ALL OK"); sys.exit(1 if BAD else 0)

if __name__ == "__main__": asyncio.run(main())
