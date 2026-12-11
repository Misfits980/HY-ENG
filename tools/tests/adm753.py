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
    pos = await E("()=>{ const w=document.getElementById('adWarn').getBoundingClientRect(), n=document.getElementById('adNowB'), h=(n && !n.hidden ? n : document.querySelector('#shAdmin .adHead')).getBoundingClientRect(); return [Math.round(w.top-h.bottom), Math.round(w.height)]; }")   # (P1-C) 🟢 지금 접속 띠가 있으면 그 밑
    ok(-2 <= pos[0] <= 16 and pos[1] >= 40, "① C 띠는 머리 줄(🟢 띠) 바로 밑 %s" % pos)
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
    ctx, pg = await page(br, 820, 1180, "acct", errs=errs); E = pg.evaluate   # (v753 P1-F) 🔐 계정 카드는 ⚙️ 설정 → 🔐 계정
    await E("()=>{ const s0=Online.submit; window._acE='nokey'; window._acL=null; Online.submit=(o)=>o && o.type==='acctList' ? Promise.resolve(window._acL ? {ok:true, open:0, fb:{code:200, on:true}, list:window._acL} : {ok:false, err:window._acE}) : s0(o); Admin._tab('acct'); }")
    await pg.wait_for_timeout(1200); r = {}
    for k in ("nokey", "badkey", "type", "net"):
        await E("(k)=>{ window._acE=k; const b=document.querySelector('#acAdm [data-acx=re]'); if(b) b.click(); }", k); await pg.wait_for_timeout(500)
        r[k] = await E("()=>{ const c=document.getElementById('acAdm'); return c ? c.innerText : ''; }")
    ok("v27" not in r["nokey"] and "선생님 열쇠를 확인해요" in r["nokey"], "① B acctList nokey → 「v27」 없음 · 「선생님 열쇠를 확인해요 (⚙️ 🔌 연결)」")
    ok("v27" not in r["badkey"] and "v27" in r["type"] and "인터넷" in r["net"], "① B v27 안내는 type(서버가 acctList 를 모름) 일 때만")
    # ── F: 꼭대기 「1」 — 🔐 아이 계정 제목의 승인 숫자 ──
    await E("""()=>{ window._acL=[{uid:'k_a1', id:'toto', n:'토토', t:'t1', rid:'r1', st:'ok', devs:[], pend:[{pid:'p1', n:'휴대폰', at:Date.now()-300e3}]}]; const b=document.querySelector('#acAdm [data-acx=re]'); if(b) b.click(); }""")
    await pg.wait_for_timeout(900)
    # (v753 P1-F) 제목 숫자 대신 맨 위 🔔 새 기기 승인 카드 (시안 P1-4d 3차) — 카드 안 · 떠 있는 숫자 없음
    r = await E("""()=>{ const e=document.querySelector('#acAdm .acAppr'); if(!e) return null; const c=document.getElementById('acAdm').getBoundingClientRect(), b=e.getBoundingClientRect(), sh=document.querySelector('#shAdmin .sheetIn').getBoundingClientRect();
        const fl=[...document.querySelectorAll('#acAdm *')].filter(x=>/absolute|fixed/.test(getComputedStyle(x).position) && /^\\d+$/.test((x.textContent||'').trim())).length;
        return {pos:getComputedStyle(e).position, inCard:b.top>=c.top-1 && b.bottom<=c.bottom+1 && b.left>=c.left-1 && b.right<=c.right+1, nearTop:b.top-sh.top<40, t:e.innerText.replace(/\\s+/g,' '), fl}; }""")
    ok(r and r["pos"] == "static" and r["inCard"] and not r["nearTop"] and "새 기기 승인 1" in r["t"] and "토토" in r["t"] and r["fl"] == 0, "F 🔔 새 기기 승인 카드가 🔐 계정 맨 위 카드 안 · 떠 있는 숫자 없음 %s" % r)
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

# ───────────── part_C — P1-C 🟢 띠 · 지금 접속 판 · 한 아이 지금 · My Town 지금 · 주기 작은 창 · 아이 쪽 🪙 받기 ─────────────
NOWSEED = """()=>{ const n=Date.now(), dk=HyDay.key(), s=Math.round(n/1000);
  const R={ r3:{n:'콩콩',t:'t1',w:'s',m:'d30',d:'Stage 3',q:13,tot:30,ok:10,ng:3,h:'0111111100',x:{w:'library',a:'서점',k:2,s:n-80000},li:n-5000,at:n},
    r2:{n:'별사탕',t:'t1',w:'s',m:'d30',d:'Stage 5',q:21,tot:30,ok:18,ng:2,h:'1101111011',li:n-3000,at:n},
    r8:{n:'마루',t:'t2',w:'m',d:'⛲ 광장',p:[0,0],f:['쿠키'],li:n-2000,at:n}, r7:{n:'쿠키',t:'t2',w:'m',d:'⛲ 광장',p:[2,1],li:n-2000,at:n},
    r6:{n:'젤리',t:'t2',w:'m',d:'🎣 호수',p:[86,-74],li:n-2000,at:n}, r9:{n:'포포',t:'t2',w:'r',d:'Stage 4',sc:12400,li:n-1000,at:n},
    r10:{n:'방울',t:'t2',w:'s',m:'d30',li:n-180000,at:n}, r1:{n:'토토',t:'t1',w:'s',m:'d30',li:n-70000,at:n-70000} };
  return Promise.all([FB.set('/hy/now', R), FB.set('/hy/day/'+dk+'/r7', {n:'쿠키',t:'t2',la:n-480e3,lk:'m',tl:{['m'+(s-3000).toString(36)]:[s-3000, s-480]}}),
    FB.set('/hy/day/vc'+HyVc.ymd(0), {a1:{n:'마루',m:'hello',at:n-60e3}, a2:{n:'쿠키',m:'hi 마루',at:n-30e3}})]); }"""
SUB = "()=>{ window._sub=[]; const s=Online.submit; Online.submit=o=>{ if(o && o.type==='actAdd') window._sub.push(o); return s(o); }; }"
BAND = "()=>{ const b=document.getElementById('adNowB'); return b && !b.hidden ? b.innerText.replace(/\\s+/g,' ').trim() : ''; }"
# 넘침: 시트 · 판 · 작은 창 · 아이 한 장 — 상자 밖으로 나간 것(svg 안은 svg 하나로)
OVC = """(sel)=>{ const out=[]; document.querySelectorAll(sel).forEach(C=>{ if(!C.offsetParent && getComputedStyle(C).position!=='fixed') return; const cr=C.getBoundingClientRect(); if(C.scrollWidth>C.clientWidth+1) out.push(sel+' x '+(C.scrollWidth-C.clientWidth));
    C.querySelectorAll('*').forEach(e=>{ if(e.closest('svg') && e.tagName.toLowerCase()!=='svg') return; const r=e.getBoundingClientRect(); if(!r.width || !e.getClientRects().length) return; if(r.right>cr.right+1.5 || r.left<cr.left-1.5) out.push((e.className && e.className.baseVal===undefined ? e.className : e.tagName)+' '+(e.textContent||'').trim().slice(0,16)+' '+Math.round(r.left)+'~'+Math.round(r.right)+'/'+Math.round(cr.right)); }); });
  if(document.documentElement.scrollWidth>innerWidth+1) out.push('page x'); return out.slice(0,6); }"""


async def part_C(br):
    print("== part_C · P1-C 🟢 띠 · 지금 접속 판 · 한 아이 지금 · My Town 지금 · 주기")
    errs = []
    for w, h in ((390, 844), (820, 1180), (1366, 900)):
        full = w == 390; tg = str(w)
        ctx, pg = await page(br, w, h, "today", errs=errs); E = pg.evaluate
        # ── 아무도 없음: 「지금 0명 · 마지막 14:57 콩콩」(오늘 하루 기록에서) · 🏠 오늘의 옛 「지금 하는 중」 줄은 없음 ──
        for _ in range(12):
            bt = await E(BAND)
            if "마지막" in bt: break
            await pg.wait_for_timeout(300)
        ok("지금 0명" in bt and "마지막 14:57 콩콩" in bt, "② %s 아무도 없음 → 🟢 띠 「지금 0명 · 마지막 14:57 콩콩」 %s" % (tg, bt))
        ok(await E("()=>document.querySelectorAll('#adBody .a2Live').length") == 0, "② %s 🏠 오늘의 「지금 하는 중」 줄은 띠로 옮김 (.a2Live 없음)" % tg)
        # ── 가짜 /hy/now 8줄 ──
        await E("()=>Admin.close()"); await E(NOWSEED); await E(SUB)
        await E("()=>{ Admin.open(); Admin._tab('today'); }")
        for _ in range(15):
            bt = await E(BAND)
            if "지금 6명" in bt: break
            await pg.wait_for_timeout(300)
        ok("지금 6명" in bt and "📖 2" in bt and "🏡 3" in bt and "🏃 1" in bt and "🆘 1" in bt and "⚔️" not in bt, "② %s 띠 「지금 6명 · 📖 2 · 🏡 3 · 🏃 1 · 🆘 1」 (💤 · 70초 전 줄은 안 셈) %s" % (tg, bt))
        r = await E("""()=>{ const T=document.querySelector('#shAdmin .adTop') || document.querySelector('#shAdmin .adHead').parentNode, ids=[...T.children].map(e=>e.id||e.className.split(' ')[0]);
            const b=document.getElementById('adNowB').getBoundingClientRect(), hd=document.querySelector('#shAdmin .adHead').getBoundingClientRect(), tb=document.getElementById('adTabs').getBoundingClientRect();
            return {ids, gap:Math.round(b.top-hd.bottom), under:b.bottom<=tb.top+1 || getComputedStyle(document.getElementById('adTabs')).display==='none', h:Math.round(b.height)}; }""")
        i = r["ids"]
        ok("adNowB" in i and i.index("adNowB") == i.index("adHead") + 1 and r["gap"] >= -1 and r["under"] and 30 <= r["h"] <= 60, "② %s 띠 자리 = 머리 줄 바로 밑 · 탭 위 %s" % (tg, r))
        await pg.screenshot(path=OUT + "adm753_C_%s_band.png" % tg)
        # ── 판 열기 ──
        await E("()=>document.querySelector('#adNowB .nwBar').click()"); await pg.wait_for_timeout(700)
        r = await E("""()=>{ const S=document.getElementById('adNowSh'), P=S && S.querySelector('.nwPan'); if(!S || S.hidden) return null; const b=P.getBoundingClientRect();
            return {cls:S.className, top:Math.round(b.top), bot:Math.round(b.bottom), l:Math.round(b.left), r:Math.round(b.right), w:Math.round(b.width), iw:innerWidth, ih:innerHeight, cols:getComputedStyle(document.getElementById('nwGs')).gridTemplateColumns.split(' ').length,
              sos:(document.getElementById('nwSos').innerText||'').replace(/\\s+/g,' '), gs:[...document.querySelectorAll('#nwGs [data-g]')].map(b=>b.dataset.g), z:(()=>{ const z=document.querySelector('#nwGs .n3C.z'); return z ? +getComputedStyle(z).opacity : 1; })(),
              y:[...document.querySelectorAll('#nwGs .nm span.y')].map(e=>e.textContent), rd:[...document.querySelectorAll('#nwGs .nm span.r')].map(e=>e.textContent), hd:document.getElementById('nwHd').innerText.replace(/\\s+/g,' ')}; }""")
        ok(r is not None, "③ %s 띠 누르면 지금 접속 판 열림" % tg)
        if r is None: await ctx.close(); continue
        ok("콩콩" in r["sos"] and "library" in r["sos"] and "2번 틀림" in r["sos"] and "1분 20초" in r["sos"] and "💡" in r["sos"], "③ %s 맨 위 🆘 한 줄 (콩콩 · library · 2번 틀림 · 1분 20초 · 💡 말) %s" % (tg, r["sos"]))
        ok(r["gs"] == ["s", "m", "r", "z"] and r["z"] < .7 and r["y"] and r["y"][0].startswith("쿠키") and len(r["y"]) == 1 and r["rd"] and "콩콩" in r["rd"][0], "③ %s 묶음 📖 · 🏡 · 🏃 · 💤(흐림 %.2f) · 노랑 = 쿠키(공부 0 + My Town 42분) · 🆘 칩 빨강 %s %s" % (tg, r["z"], r["gs"], r["y"]))
        ok("지금 접속 6명" in r["hd"], "③ %s 판 제목 「지금 접속 6명」 %s" % (tg, r["hd"]))
        if w <= 640: ok("ph" in r["cls"] and r["bot"] >= r["ih"] - 1 and r["top"] >= 100 and r["l"] <= 1 and r["r"] >= r["iw"] - 1, "③ 390 휴대폰 = 아래에서 올라온 한 장 (위 %d)" % r["top"])
        elif w < 1100: ok("pad" in r["cls"] and r["w"] <= 680 and abs((r["l"] + r["r"]) / 2 - r["iw"] / 2) <= 2 and r["cols"] == 2, "③ 820 패드 = 가운데 한 장 · 묶음 2줄 %s" % {k: r[k] for k in ("w", "l", "r", "cols")})
        else: ok("dock" in r["cls"] and r["w"] == 440 and r["r"] <= r["iw"] - 1 and r["top"] >= 100, "③ 1366 PC = 오른쪽 440 칸에 붙음 (P1-H 두 칸 · 서랍 아님) %s" % {k: r[k] for k in ("w", "l", "r", "top")})
        ov = await E(OVC, "#adNowSh .nwPan"); ok(not ov, "③ %s 판 옆 넘침 0 %s" % (tg, ov))
        await pg.screenshot(path=OUT + "adm753_C_%s_panel.png" % tg)
        # 📖 펼치기 → 아이마다 줄 · 10칸 점
        await E("()=>document.querySelector('#nwGs [data-g=s]').click()"); await pg.wait_for_timeout(400)
        r = await E("()=>[...document.querySelectorAll('#nwGs .n3C.op .n3K')].map(k=>[k.querySelector('.nk').textContent, k.querySelectorAll('.dt i').length, k.querySelectorAll('.dt i.x').length])")
        ok(len(r) == 2 and all(x[1] == 10 for x in r) and r[0][0].startswith("🆘") and r[0][2] == 3, "③ %s 📖 펼침 → 2줄 · 최근 10문제 점 (🆘 콩콩 먼저 · 틀림 3) %s" % (tg, r))
        ov = await E(OVC, "#adNowSh .nwPan"); ok(not ov, "③ %s 📖 펼침 넘침 0 %s" % (tg, ov))
        await pg.screenshot(path=OUT + "adm753_C_%s_study.png" % tg)
        # 🏡 펼치기 → My Town 지금 (지도 · 곳마다 · 노랑 · 마을 대화)
        await E("()=>document.querySelector('#nwGs [data-g=m]').click()")
        for _ in range(15):
            if await E("()=>document.querySelectorAll('#nwTw svg.mtMap g.kd').length"): break
            await pg.wait_for_timeout(300)
        r = await E("""()=>({kd:[...document.querySelectorAll('#nwTw g.kd')].map(g=>+g.dataset.n), rows:[...document.querySelectorAll('#nwTw .mtR')].map(e=>e.innerText.replace(/\\s+/g,' ')), y:[...document.querySelectorAll('#nwTw .mtY')].map(e=>e.innerText.replace(/\\s+/g,' ')),
            v:[...document.querySelectorAll('#nwTw .mtV p')].map(e=>e.innerText.replace(/\\s+/g,' ')), open:document.querySelectorAll('#nwGs .n3C.op').length, svgH:Math.round((document.querySelector('#nwTw svg.mtMap')||{getBoundingClientRect:()=>({height:0})}).getBoundingClientRect().height)})""")
        ok(sum(r["kd"]) == 3 and len(r["kd"]) == 2 and len(r["rows"]) == 2 and "광장" in r["rows"][0] and "2명" in r["rows"][0], "④ %s 🏡 My Town 지금: 지도 점 3명(광장 둘은 한 점) · 곳 2줄 %s %s" % (tg, r["kd"], r["rows"]))
        ok(len(r["y"]) == 1 and "쿠키" in r["y"][0] and "42분" in r["y"][0] and "말 보내기" in r["y"][0], "④ %s 노랑 = 「쿠키 — 오늘 공부 0 · My Town 42분 · 💬 말 보내기」 %s" % (tg, r["y"]))
        ok(len(r["v"]) == 2 and "hi 마루" in r["v"][0] and r["svgH"] >= 200, "④ %s 💬 마을 대화 방금 (새것 먼저) · 지도 높이 %d %s" % (tg, r["svgH"], r["v"]))
        ov = await E(OVC, "#adNowSh .nwPan"); ok(not ov, "④ %s My Town 넘침 0 %s" % (tg, ov))
        await E("()=>{ const t=document.getElementById('nwTw'); if(t) t.scrollIntoView({block:'start'}); }"); await pg.wait_for_timeout(200)
        await pg.screenshot(path=OUT + "adm753_C_%s_town.png" % tg)
        if full:
            # 🆘 줄 💡 말 → /hy/msg/r3 {e:'tip', g:0}
            await E("()=>document.querySelector('#nwSos .go').click()"); await pg.wait_for_timeout(400)
            m = await E("()=>FB.get('/hy/msg/r3').then(v=>Object.values(v||{}))")
            ok(len(m) == 1 and m[0].get("e") == "tip" and m[0].get("g") != 5, "⑤ 💡 말 → /hy/msg/r3 한 줄 {e:'tip', g:0} %s" % m)
            ok("✓ 보냄" in await E("()=>document.getElementById('nwSos').innerText"), "⑤ 🆘 줄 단추 「✓ 보냄」")
        # ── 한 아이 지금 (🆘 줄을 누름) ──
        await E("()=>document.querySelector('#nwSos .n3Sos .t').click()"); await pg.wait_for_timeout(800)
        r = await E("""()=>{ const s=document.getElementById('adKidSh'); if(!s || s.hidden) return null; const q=x=>[...s.querySelectorAll(x)];
            return {nm:(s.querySelector('.kshTop b')||{}).textContent, cl:(s.querySelector('.knCl')||{}).textContent, st:(s.querySelector('#nwKSt')||{}).textContent, cells:q('.knGrid i').length, o:q('.knGrid i.o').length, x:q('.knGrid i.x').length, now:q('.knGrid i.now').length,
              sos:(s.querySelector('.knSos')||{}).innerText||'', give:q('.gvRow button').map(b=>b.dataset.g), wk:q('details.knWk').length, wkOpen:!!(s.querySelector('details.knWk')||{}).open, msg:q('.knMsg button').length, tg:!!s.querySelector('.knTg'), bar:q('.dyBar').length, pan:!document.getElementById('adNowSh').hidden}; }""")
        ok(r is not None and r["nm"] == "콩콩" and not r["pan"], "⑥ %s 🆘 줄 → 콩콩 한 장 (판은 닫힘) %s" % (tg, r and r["nm"]))
        if r is None: await ctx.close(); continue
        ok(r["cells"] == 30 and r["o"] == 10 and r["x"] == 3 and r["now"] == 1, "⑥ %s 30칸 = 맞힘 10 · 틀림 3 · 지금 1 %s" % (tg, {k: r[k] for k in ("cells", "o", "x", "now")}))
        ok("library" in r["sos"] and "도서관" in r["sos"] and "서점" in r["sos"], "⑥ %s 🆘 지금 문제 = library · 정답 도서관 · 고른 것 서점 %s" % (tg, r["sos"].replace("\n", " ")))
        ok("지금 📖 Daily 30" in r["st"] and "🐬 3반" in r["cl"], "⑥ %s 이름 옆 반 · 지금 칩 %s %s" % (tg, r["cl"], r["st"]))
        ok(r["give"] == ["hw", "rv", "gem", "coin"] and r["wk"] == 1 and not r["wkOpen"] and r["msg"] == 4 and r["tg"] and r["bar"] == 1, "⑥ %s 금색 주기 4개 · 💬 말 4개 + 💎 스위치 · ⏰ 오늘 막대 · 📅 이번 주(접힘) %s" % (tg, r))
        ov = await E(OVC, "#adKidSh"); ok(not ov, "⑥ %s 아이 한 장 넘침 0 %s" % (tg, ov))
        await pg.screenshot(path=OUT + "adm753_C_%s_kid.png" % tg)
        if full:
            # 💎 스위치 → 👏 → g:5 · 스위치는 다시 꺼짐
            await E("()=>document.querySelector('#adKidSh .knTg').click()"); await pg.wait_for_timeout(300)
            ok(await E("()=>document.querySelector('#adKidSh .knTg').classList.contains('on')"), "⑦ 💎+5 스위치 켜짐")
            await E("()=>document.querySelector('#adKidSh .knMsg [data-e=clap]').click()"); await pg.wait_for_timeout(400)
            m = await E("()=>FB.get('/hy/msg/r3').then(v=>Object.values(v||{}).filter(x=>x.e==='clap'))")
            ok(len(m) == 1 and m[0].get("g") == 5, "⑦ 💎 켜고 👏 → /hy/msg/r3 {e:'clap', g:5} %s" % m)
            r = await E("()=>[document.querySelector('#adKidSh .knTg').classList.contains('on'), (document.querySelector('#adKidSh .knTg small')||{}).textContent, (document.querySelector('#adKidSh .knSent')||{}).textContent||'']")
            ok(not r[0] and "2번 남음" in r[1] and "💎+5" in r[2], "⑦ 보낸 뒤 스위치 꺼짐 · 오늘 2번 남음 · 「✓ 👏 💎+5 보냄」 %s" % r)
            # 📅 이번 주 펼침 = 옛 kidV2 그대로
            await E("()=>document.querySelector('#adKidSh details.knWk summary').click()"); await pg.wait_for_timeout(300)
            ok(await E("()=>document.querySelector('#adKidSh details.knWk').open && document.querySelector('#adKidSh details.knWk').innerText.length>40"), "⑦ 📅 이번 주 펼치면 예전 아이 기록")
        # ── 주기 작은 창 ──
        await E("()=>document.querySelector('#adKidSh .gvRow [data-g=gem]').click()"); await pg.wait_for_timeout(400)
        r = await E("""()=>{ const P=document.getElementById('adGv'); if(!P || P.hidden) return null; const p=P.querySelector('.gvPop').getBoundingClientRect();
            return {t:P.innerText.replace(/\\s+/g,' '), amt:[...P.querySelectorAll('.amt button')].map(b=>b.textContent), on:(P.querySelector('.seg .on')||{}).dataset.g, go:!P.querySelector('.go').disabled, l:Math.round(p.left), r:Math.round(p.right), b:Math.round(p.bottom), w:Math.round(p.width), iw:innerWidth, ih:innerHeight}; }""")
        ok(r and r["on"] == "gem" and r["amt"] == ["💎 +10", "💎 +30", "💎 +50"] and r["go"], "⑧ %s 💎 → 작은 창 (+10 · +30 · +50 · 보내기) %s" % (tg, r and r["amt"]))
        if r: ok((r["b"] >= r["ih"] - 1 and r["l"] <= 1) if w < 700 else (r["w"] <= 440 and abs((r["l"] + r["r"]) / 2 - r["iw"] / 2) <= 2), "⑧ %s 작은 창 자리 (휴대폰 아래 · 넓으면 가운데) %s" % (tg, r))
        ov = await E(OVC, "#adGv .gvPop"); ok(not ov, "⑧ %s 작은 창 넘침 0 %s" % (tg, ov))
        await pg.screenshot(path=OUT + "adm753_C_%s_gem.png" % tg)
        if full:
            await E("()=>document.querySelector('#adGv .go').click()"); await pg.wait_for_timeout(500)
            s = await E("()=>window._sub.slice()")
            ok(len(s) == 1 and s[0]["kind"] == "보석" and s[0]["value"] == "+10" and s[0]["who"] == "콩콩", "⑧ 💎 +10 보내기 → actAdd 보석 +10 (콩콩) %s" % s)
            ok("오늘 콩콩에게 보낸 보석 10" in await E("()=>document.getElementById('adGv').innerText"), "⑧ 이 기기 오늘 보낸 보석 10")
            # 🪙 코인: 서버 v33 = 막힘 · v34 = 보냄
            await E("()=>document.querySelector('#adGv .seg [data-g=coin]').click()"); await pg.wait_for_timeout(300)
            r = await E("()=>[document.querySelector('#adGv .go').disabled, document.getElementById('adGv').innerText.replace(/\\s+/g,' ')]")
            ok(r[0] and "v34" in r[1], "⑨ 🪙 코인: 서버 v33 → 보내기 꺼짐 + 「새 판(v34)」 한 줄 %s" % r[1][-80:])
            await E("()=>{ Admin._srv().v=34; document.querySelector('#adGv .seg [data-g=coin]').click(); }"); await pg.wait_for_timeout(300)
            await E("()=>document.querySelector('#adGv .amt [data-n=\"20\"]').click()"); await pg.wait_for_timeout(200)
            ok(not await E("()=>document.querySelector('#adGv .go').disabled"), "⑨ 서버 v34 → 🪙 보내기 켜짐")
            await pg.screenshot(path=OUT + "adm753_C_390_coin.png")
            await E("()=>document.querySelector('#adGv .go').click()"); await pg.wait_for_timeout(500)
            s = await E("()=>window._sub.slice(1)")
            ok(len(s) == 1 and s[0]["kind"] == "코인" and s[0]["value"] == "+20" and s[0]["who"] == "콩콩" and s[0].get("tk") == "testkey", "⑨ 🪙 +20 → actAdd 코인 +20 (열쇠 포함) %s" % s)
            await E("()=>{ const s=Online.submit; Online.submit=o=>o && o.kind==='코인' ? Promise.resolve({ok:false, err:'kind'}) : s(o); document.querySelector('#adGv .go').click(); }"); await pg.wait_for_timeout(500)
            ok("v34" in await E("()=>document.getElementById('adMsg').textContent"), "⑨ 서버가 코인을 모르면(err kind) 「v34 로 바꾼 뒤」 알림")
            # 🔁 복습 → /hy/hw/cur 단어 숙제(@words) 콩콩 한 명
            await E("()=>document.querySelector('#adGv .seg [data-g=rv]').click()"); await pg.wait_for_timeout(300)
            r = await E("()=>[...document.querySelectorAll('#adGv .wd span')].map(e=>e.textContent)")
            ok(r and r[0] == "library" and len(r) <= 5, "⑩ 🔁 복습 단어 = 지금 막힌 단어 먼저 + 이번 주 틀린 단어 %s" % r)
            await pg.screenshot(path=OUT + "adm753_C_390_rv.png")
            await E("()=>document.querySelector('#adGv .go').click()"); await pg.wait_for_timeout(1500)
            hw = await E("()=>FB.get('/hy/hw/cur').then(v=>Object.values(v||{}))")
            wd = [x for x in hw if x.get("kind") == "words"]
            ok(len(wd) == 1 and wd[0].get("set") == "@words" and wd[0].get("kid") == "r3" and "library" in wd[0].get("ws", []) and wd[0].get("goal") == 2 and wd[0].get("team") == "all"
               and any(x.get("id") == "hw1" for x in hw), "⑩ 🔁 복습 내기 → /hy/hw/cur 단어 숙제 {set:'@words', kid:r3, goal:2} · 옛 숙제 그대로 %s" % wd)
            ok(await E("()=>{ const P=document.getElementById('adGv'); return !P || P.hidden; }"), "⑩ 낸 뒤 작은 창 닫힘")
            # 📝 숙제 → 숙제 탭 · 문법 숙제 칸이 콩콩
            await E("()=>document.querySelector('#adKidSh .gvRow [data-g=hw]').click()"); await pg.wait_for_timeout(300)
            await E("()=>document.querySelector('#adGv .go').click()"); await pg.wait_for_timeout(1700)
            r = await E("()=>({tab:(document.querySelector('#adNav button.on, #adTabs button.on')||{}).dataset, kid:(document.getElementById('adGwKid')||{}).value, team:(document.getElementById('adHwTeam')||{}).value})")
            ok(r["kid"] == "r3" and r["team"] == "t1", "⑪ 📝 숙제 → 숙제 탭 · 문법 숙제 아이 = 콩콩 · Stage 숙제 반 = 3반 %s" % r)
            await pg.screenshot(path=OUT + "adm753_C_390_hw.png")
        else:
            await E("()=>document.querySelector('#adGv .seg [data-g=coin]').click()"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=OUT + "adm753_C_%s_coin.png" % tg)
            ok(await E("()=>document.querySelector('#adGv .go').disabled"), "⑨ %s 서버 v33 → 🪙 보내기 꺼짐" % tg)
            # 아이 한 장 닫기 → 지금 접속 판으로 돌아감
            await E("()=>document.querySelector('#adGv .x').click()"); await pg.wait_for_timeout(200)
            await E("()=>document.querySelector('#adKidSh .kshTop [data-ad=tmPick]').click()"); await pg.wait_for_timeout(500)
            ok(await E("()=>document.getElementById('adKidSh').hidden && !document.getElementById('adNowSh').hidden"), "⑥ %s 판에서 연 아이 한 장을 닫으면 판으로 돌아감" % tg)
            # 다른 탭에서도 띠 · ⚙️ 설정 탭에서 판 열기
            await E("()=>{ document.getElementById('adNowSh').hidden=true; Admin._tab('set'); }"); await pg.wait_for_timeout(500)
            ok("지금 6명" in await E(BAND), "② %s ⚙️ 설정 탭에도 같은 띠" % tg)
        # 지금 상태가 바뀜 → 15초 안에 띠가 바뀜 (FB 듣기)
        await E("()=>FB.set('/hy/now/r9', null)"); await pg.wait_for_timeout(900)
        bt = await E(BAND)
        ok("지금 5명" in bt and "🏃" not in bt, "② %s 아이 하나가 나가면 띠가 바로 「지금 5명」 %s" % (tg, bt))
        ov = await E(OVC, "#shAdmin .sheetIn"); ok(not ov, "② %s 관리 시트 옆 넘침 0 %s" % (tg, ov))
        # 닫으면 /hy/now 듣기 끝
        await E("()=>Admin.close()"); await pg.wait_for_timeout(200)
        st = await E("()=>FB.stat().paths")
        ok(not any(p.endswith("/hy/now") for p in st), "② %s 관리 닫으면 /hy/now 듣기 끝 %s" % (tg, [p for p in st if 'now' in p]))
        await ctx.close()

    # ── FB 듣기 prio: 실시간 4개가 hy/… 로 차 있어도 /hy/now 는 실시간 ──
    from fakefb import fake
    ctx = await br.new_context(viewport={"width": 1366, "height": 900}, service_workers="block")
    q = await ctx.new_page(); q.on("pageerror", lambda e: errs.append("es " + str(e)[:300]))
    await q.add_init_script("window.EventSource=class{ constructor(u){ this.u=u; this.readyState=1; } addEventListener(){} close(){ this.readyState=2; } };")
    await q.route("**/*", fake); await q.goto(ORIGIN + "index.html"); await q.wait_for_timeout(1500)
    r = await q.evaluate("""async()=>{ const m=await FB.ready(); if(m!=="fb") return ['mode', m]; const w=t=>new Promise(r=>setTimeout(r,t)); FB.stat().paths.forEach(()=>{});
        const H=['/hy/dmg/a','/hy/dmg/b','/hy/dmg/c','/hy/dmg/d'].map(p=>FB.listen(p, ()=>{})); await w(150); const s0=FB.stat();
        const N=FB.listen('/hy/now', ()=>{}, {prio:1}); await w(150); const s1=FB.stat();
        const X=FB.listen('/hy/dmg/e', ()=>{}); await w(150); const s2=FB.stat();
        const R=FB.listen('/battle/1234', ()=>{}); await w(150); const s3=FB.stat();
        R.close(); X.close(); N.close(); H.forEach(h=>h.close()); await w(150);
        return {es0:s0.es, es1:s1.es, now1:s1.paths.indexOf('/hy/now')>=0, low1:s1.paths.filter(p=>p.indexOf('~/hy/dmg')===0).length, now2:s2.paths.indexOf('/hy/now')>=0, e2:s2.paths.indexOf('~/hy/dmg/e')>=0, now3:s3.paths.indexOf('/hy/now')>=0, bt3:s3.paths.indexOf('/battle/1234')>=0, es3:s3.es}; }""")
    ok(isinstance(r, dict) and r["es1"] == 4 and r["now1"] and r["low1"] == 1 and r["now2"] and r["e2"] and r["now3"] and r["bt3"] and r["es3"] == 4,
       "⑫ FB.listen prio: hy/… 실시간 4개 → /hy/now 는 실시간(나중 hy/… 하나를 읽기로) · 새 hy/… 는 읽기 · 방 듣기가 와도 /hy/now 는 그대로 %s" % r)
    await ctx.close()

    # ── 아이 쪽: Town.coin (하루 200) · 선생님 조치 「코인」 · My Town 받은 편지함 ──
    ctx = await br.new_context(viewport={"width": 390, "height": 844}, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
    await ctx.add_init_script("window.HY_FB_LOCAL=true;")
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append("kid " + str(e)[:300])); await pg.clock.set_fixed_time(NOW); await boot(pg); E = pg.evaluate
    r = await E("""()=>{ const a=Town.coin(150), b=Town.coin(100), c=Town.coin(5); let o=null; try{ o=JSON.parse(localStorage.getItem(Town.k(Town.IN))); }catch(e){} return [a, b, c, o && o.coin]; }""")
    ok(r == [150, 50, 0, 200], "⑬ Town.coin 하루 200 까지 (150 · 50 · 0) · 받은 편지함 coin 200 %s" % r)
    r = await E("""()=>{ localStorage.removeItem(Town.k(Town.CIN)); localStorage.removeItem(Town.k(Town.IN)); Online.submit=()=>Promise.resolve({ok:true});
        const n=Acts.apply([{id:'x1', kind:'코인', value:'+30', memo:''}], '콩콩'); let o=null; try{ o=JSON.parse(localStorage.getItem(Town.k(Town.IN))); }catch(e){}
        const t=(document.getElementById('actNote')||{}).innerText||''; const n2=Acts.apply([{id:'x1', kind:'코인', value:'+30'}], '콩콩'); return [n, o && o.coin, t.replace(/\\s+/g,' '), n2]; }""")
    ok(r[0] == 1 and r[1] == 30 and "코인 +30" in r[2] and r[3] == 0, "⑬ 선생님 조치 「코인 +30」 → 받은 편지함 30 · 「📮 🪙 코인 +30」 · 같은 조치 두 번 안 받음 %s" % r)
    await ctx.close()
    import subprocess
    p = subprocess.run(["node", os.path.join(HERE, "adm753_teco.js"), os.path.join(ROOT, "proto", "town-eco.js")], capture_output=True, text=True, timeout=60)
    try: j = json.loads(p.stdout.strip().splitlines()[-1])
    except Exception: j = None
    ok(j and j["stubs"] == 0 and j["a"]["c1"] == 30 and len(j["a"]["toasts"]) == 1 and j["a"]["left"] is True and j["b"]["add"] == 200 and len(j["b"]["toasts"]) == 2 and "미끼" in j["b"]["toasts"][0] and "🪙" in j["b"]["toasts"][1] and j["c"]["add"] == 0,
       "⑬ My Town 이 열 때 받은 편지함 🪙 → 코인 + 「선생님이 🪙 n 보냈어요」 (미끼 다음 · 두 번 안 받음) %s %s" % (j, p.stderr[-200:]))
    e = real_errs(errs); ok(not e, "part_C 페이지 오류 없음 %s" % e[:3])


# ══ part_F — P1-F 틀린 것 숙제(→ hw753) · 학부모 문자 없앰 · 🎂 칩 없앰 · 설정 한 곳 + 🔔 새 기기 승인 카드 · ☰ 상태 숫자 ══
ACL = """(a)=>{ window._acN=0; window._acAp=[]; window._acL=a[0]; window._acOpen=a[1]||0; window._acOn=a[2]; const s0=Online.submit;
  Online.submit=(o)=>{ if(o && o.type==='acctList'){ window._acN++; return Promise.resolve({ok:true, open:window._acOpen, fb:{code:200, on:window._acOn}, list:JSON.parse(JSON.stringify(window._acL))}); }
    if(o && o.type==='acctApprove'){ window._acAp.push({pid:o.pid, yes:o.yes, uid:o.uid}); const x=window._acL.find(q=>q.uid===o.uid), p=x && (x.pend||[]).find(q=>q.pid===o.pid); if(!p) return Promise.resolve({ok:false, err:'pid'}); if(o.yes) x.pend=x.pend.filter(q=>q!==p); return Promise.resolve({ok:true}); }
    if(o && o.type==='acctOn'){ window._acOn=!!o.on; return Promise.resolve({ok:true}); }
    return s0(o); }; return FB.set('/hy/acon', {on:!!a[2]}); }"""
ACC1 = [{"uid": "k_a2", "id": "byeol", "n": "별사탕", "t": "t1", "rid": "r2", "st": "ok", "devs": [], "pend": [{"pid": "p1", "n": "안드로이드 폰", "at": 0}]},
        {"uid": "k_a1", "id": "toto", "n": "토토", "t": "t1", "rid": "r1", "st": "ok", "devs": [], "pend": []}]
OVF = OVC.replace("if(!r.width || !e.getClientRects().length) return;", "if(!r.width || !e.getClientRects().length) return; for(let q=e.parentElement; q && q!==C; q=q.parentElement){ const o=getComputedStyle(q).overflowX; if(o==='auto' || o==='scroll') return; }")
APPR = "(w)=>{ const e=document.querySelector(w); return e ? e.innerText.replace(/\\s+/g,' ').trim() : null; }"
TABN = "()=>{ const o={}; document.querySelectorAll('#adNav [data-t], #adTabs [data-t]').forEach(b=>{ const e=b.querySelector('.adTabN'); if(b.offsetParent) o[b.dataset.t]=e ? [e.textContent, e.className] : null; }); return o; }"


async def pageF(br, w, h, tab, acl, errs):
    ctx = await br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, has_touch=w < 1000, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
    await ctx.add_init_script("window.HY_FB_LOCAL=true;")
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append("%d %s" % (w, str(e)[:300])))
    await pg.clock.set_fixed_time(NOW)
    if w <= 640: os.environ["HY_ADM_PH"] = "1"
    try: await boot(pg)
    finally: os.environ.pop("HY_ADM_PH", None)
    E = pg.evaluate
    await E(SEED, K); await E(LOGIN(tab)); await pg.reload(); await pg.wait_for_timeout(1500)
    await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
    await E(MOCK, K); await E(V33)
    a = json.loads(json.dumps(acl[0]))
    for x in a:
        for p in x["pend"]: p["at"] = await E("()=>Date.now()-300e3")
    await E(ACL, [a, acl[1], acl[2]])
    await E("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); }"); await pg.wait_for_timeout(1500)
    await E(GO, tab); await pg.wait_for_timeout(900)
    return ctx, pg


async def part_F(br):
    print("== part_F · P1-F 학부모 문자 · 🎂 · 설정 한 곳 · 🔔 승인 카드 · ☰ 상태 숫자")
    errs = []
    src = open(os.path.join(ROOT, "js", "admin.js"), encoding="utf-8").read()
    ok(not re.search(r"생일 축하해요|copyAllTxt|kdCopy|v2Copy|v2Txt|kidInfo|pmOf\(|학부모 문자 복사|data-ad=\"v2Pm\"|v2Hw", src), "① 학부모 문자 7곳(v2Pm·v2Hw·kdCopy·copyAllTxt·팀 안내·kidInfo·pMsg) · 「생일 축하해요 🎂」 칩 코드 없음")
    ix = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    ok('data-sl="copy"' not in ix and "부모님 확인 <u>" not in ix, "① 🖨 숙제 쪽지 「📋 알림 글 복사」 · 「부모님 확인」 칸 없음 (쪽지는 그대로)")
    ok("부모님께 로그인 쪽지" in open(os.path.join(ROOT, "acct.js"), encoding="utf-8").read(), "① 계정 카드 「🖨 부모님께 로그인 쪽지」는 그대로")

    # ── 390 휴대폰 ──
    ctx, pg = await pageF(br, 390, 844, "today", (ACC1, 0, True), errs); E = pg.evaluate
    for _ in range(12):
        t = await E(APPR, "#adApprT")
        if t and "새 기기 승인" in t: break
        await pg.wait_for_timeout(300)
    ok(t and "새 기기 승인 1" in t and "별사탕" in t and "🐬 3반" in t and "📱 휴대폰" in t and "5분 전" in t and "지금 게스트로 하는 중" in t and "들어오게" in t, "② 🏠 오늘 맨 위 🔔 승인 카드 「별사탕 🐬 3반 · 📱 휴대폰 · 5분 전 · 지금 게스트로 하는 중 [✅ 들어오게] [✕]」 %s" % t)
    r = await E("()=>{ const a=document.getElementById('adApprT'), b=document.getElementById('adBody'); const f=[...b.children[0].children].filter(e=>e.offsetParent && e.getBoundingClientRect().height>4); return [f.indexOf(a), f.slice(0,3).map(e=>e.id||e.className.split(' ')[0])]; }")
    ok(r[0] in (0, 1), "② 승인 카드가 🏠 오늘 맨 위 %s" % r)
    sz = await E("()=>[...document.querySelectorAll('#adApprT button')].map(b=>[b.textContent, Math.round(b.getBoundingClientRect().height), Math.round(b.getBoundingClientRect().width)])")
    ok(all(x[1] >= 44 and x[2] >= 44 for x in sz), "② ✅ · ✕ 단추 44 넘음 %s" % sz)
    bt = await E(BAND); n0 = await E(TABN)
    ok("🔐 1" in bt and await E("()=>!!document.querySelector('#adNowB .apv')"), "② 🟢 띠에 노란 「🔐 1」 (휴대폰 · PC 는 「🔐 승인 1」) %s" % bt)
    ok(n0.get("today") and int(n0["today"][0]) >= 1, "③ 🏠 탭 숫자 = 할 일 + 챙길 + 승인 %s" % n0)
    ok(await E("()=>document.getElementById('adGearBtn').classList.contains('dot')"), "③ ⚙️ 빨간 점 (승인 기다림)")
    ov = await E(OVC, "#shAdmin .sheetIn"); ok(not ov, "② 390 옆 넘침 0 %s" % ov)
    await pg.screenshot(path=OUT + "adm753_F_390_appr.png")
    # ✅ 들어오게 → 초록 · 띠 칩 없어짐 · 🏠 숫자 -1
    await E("()=>document.querySelector('#adApprT [data-acx=ap]').click()"); await pg.wait_for_timeout(900)
    t = await E(APPR, "#adApprT"); bt2 = await E(BAND); n1 = await E(TABN)
    ap = await E("()=>window._acAp.slice()")
    ok(ap and ap[0] == {"pid": "p1", "yes": 1, "uid": "k_a2"}, "② ✅ → acctApprove {pid p1, yes 1} %s" % ap)
    ok(t and "들어왔어요" in t and "되돌리기" in t and "새 기기 승인" not in t and await E("()=>!!document.querySelector('#adApprT .acAppr.ok')"), "② ✅ 뒤 초록 「✔ 별사탕 휴대폰이 들어왔어요 · ↩ 되돌리기」 %s" % t)
    ok("승인" not in bt2, "② 🟢 띠 「🔐 승인」 칩 없어짐 %s" % bt2)
    ok(n0.get("today") and int(n0["today"][0]) - 1 == (int(n1["today"][0]) if n1.get("today") else 0), "② 🏠 숫자 하나 줄어듦 %s → %s" % (n0.get("today"), n1.get("today")))
    await pg.screenshot(path=OUT + "adm753_F_390_ok.png")
    await E("()=>document.querySelector('#adApprT [data-acx=apu]').click()"); await pg.wait_for_timeout(700)
    ap = await E("()=>window._acAp.slice()")
    ok(len(ap) == 2 and ap[1]["yes"] == 0 and ap[1]["pid"] == "p1", "② ↩ 되돌리기 → acctApprove {yes 0} (이 가짜 서버는 pend 를 지웠으므로 「벌써 들어갔어요」) %s" % ap)
    # 30초마다 다시 (시험은 HY_APPR_MS=300) · 숨기면 쉼
    await E("()=>{ Admin.close(); window.HY_APPR_MS=300; window._acL[1].pend=[{pid:'p2', n:'아이패드', at:Date.now()-60e3}]; Admin.open(); Admin._tab('today'); }")
    await pg.wait_for_timeout(1800)
    c1 = await E("()=>window._acN"); t = await E(APPR, "#adApprT")
    ok(c1 >= 3 and t and "토토" in t and "패드" in t, "③ 관리가 열려 있는 동안 다시 불러옴 (%d번) · 새 기기 카드 「토토 · 패드」 %s" % (c1, t))
    await E("()=>{ Object.defineProperty(document, 'hidden', {configurable:true, get:()=>true}); }"); await pg.wait_for_timeout(300); c2 = await E("()=>window._acN"); await pg.wait_for_timeout(1200); c3 = await E("()=>window._acN")
    ok(c3 == c2, "③ 화면을 숨기면 안 불러옴 (%d → %d)" % (c2, c3))
    await E("()=>{ delete document.hidden; Admin.close(); }"); await pg.wait_for_timeout(300); c4 = await E("()=>window._acN"); await pg.wait_for_timeout(1000)
    ok(await E("()=>window._acN") == c4, "③ 관리를 닫으면 안 불러옴")
    await E("()=>{ window.HY_APPR_MS=0; Admin.open(); Admin._tab('more'); }"); await pg.wait_for_timeout(900)
    # ☰ 더보기 알약
    r = await E("()=>[...document.querySelectorAll('#adBody .moR')].map(b=>[(b.querySelector('.moT b')||{}).textContent, [...b.querySelectorAll('.moP em')].map(e=>e.textContent+'|'+e.className)])")
    d = {x[0]: x[1] for x in r}; print("   ", d)
    ok(any(x.startswith("숙제 1|b") for x in d.get("숙제 · 시험", [])), "③ ☰ 숙제·시험 알약 「숙제 1」 (파랑) %s" % d.get("숙제 · 시험"))
    ok(any(x.startswith("🔔 승인 대기 1|r") for x in d.get("설정", [])), "③ ☰ 설정 알약 「🔔 승인 대기 1」 (빨강) %s" % d.get("설정"))
    ok("학부모" not in await E(BODY), "① ☰ 더보기에 학부모 문자 없음")
    ov = await E(OVC, "#shAdmin .sheetIn"); ok(not ov, "③ ☰ 390 옆 넘침 0 %s" % ov)
    await pg.screenshot(path=OUT + "adm753_F_390_more.png")
    # ⚙️ 설정 칩 7개 · 🔐 계정 맨 위 같은 카드
    await E("()=>Admin._tab('set')"); await pg.wait_for_timeout(700)
    r = await E("()=>[...document.querySelectorAll('#adBody .adSub button')].map(b=>[b.dataset.s, b.innerText.replace(/\\s+/g,' ').trim(), Math.round(b.getBoundingClientRect().height)])")
    ok([x[0] for x in r] == ["key", "acct", "rlv", "tag", "dev", "fix", "move"] and "🔔1" in r[1][1] and all(x[2] >= 34 for x in r), "④ ⚙️ 설정 = 🔌 연결 · 🔐 계정 · 🏆 랭킹 단계 · 🏷 태그 · 📊 이 기기 · 🛠 고치기 · 💾 옮기기 (계정 🔔1) %s" % r)
    r = await E("()=>{ const s=document.querySelector('#adBody .adSub'); return [s.scrollWidth-s.clientWidth, getComputedStyle(s).overflowX]; }")
    ok(r[1] == "auto", "④ 390 설정 칩 줄은 옆으로 밀기 (화면은 안 넘침) %s" % r)
    await E("()=>document.querySelector('#adBody .adSub [data-s=acct]').click()"); await pg.wait_for_timeout(900)
    t = await E(APPR, "#acApprS")
    ok(t and "새 기기 승인 1" in t and "토토" in t, "④ ⚙️ → 🔐 계정 맨 위 같은 승인 카드 %s" % t)
    r = await E("()=>{ const a=document.getElementById('acAdm'), f=a && [...a.children].filter(e=>e.offsetParent); return f ? f.slice(0,2).map(e=>e.id||e.className) : null; }")
    ok(r and r[0] == "acApprS", "④ 승인 카드가 🔐 계정 카드 맨 위 %s" % r)
    ov = await E(OVF, "#shAdmin .sheetIn"); ok(not ov, "④ 🔐 계정 390 옆 넘침 0 (옆으로 미는 칩 줄 안은 빼고) %s" % ov)
    await pg.screenshot(path=OUT + "adm753_F_390_acct.png")
    for s in ("rlv", "tag"):
        await E("(s)=>document.querySelector('#adBody .adSub [data-s='+s+']').click()", s); await pg.wait_for_timeout(700)
        h = await E("()=>[...document.querySelectorAll('#adBody .adCard h3')].map(x=>x.textContent).join(' | ')")
        ok(("랭킹 단계" if s == "rlv" else "태그") in h, "④ ⚙️ %s 칩 → 카드 %s" % (s, h[:60]))
    # 👥 아이들 = 세 카드 없음 · kdJump → ⚙️
    await E("()=>Admin._tab('class')"); await pg.wait_for_timeout(900)
    h = await E("()=>[...document.querySelectorAll('#adBody .adCard h3, #adBody h3')].map(x=>x.textContent).join(' | ')")
    ok(not await E("()=>!!document.getElementById('acAdm')") and "랭킹 단계" not in h and "태그 (아이" not in h and "아이 계정" not in h, "④ 👥 아이들 에서 🔐 계정 · 🏆 랭킹 단계 · 🏷 태그 카드 빠짐 %s" % h[:120])
    await E("()=>{ const r=document.querySelector('#a2KList .a2KR[data-k=r1]'); if(r) r.click(); }"); await pg.wait_for_timeout(600)
    await E("()=>{ const b=document.querySelector('#adKidSh [data-ad=kdJump][data-j=rlv]'); if(b) b.click(); }"); await pg.wait_for_timeout(900)
    r = await E("()=>[(document.querySelector('#adBody .adSub button.on')||{}).dataset, (document.getElementById('adRlvQ')||{}).value, document.getElementById('adKidSh').hidden]")
    ok(r[0] and r[0].get("s") == "rlv" and r[2], "④ 아이 한 장 「🏆 랭킹 단계 ›」 → ⚙️ 설정 · 🏆 랭킹 단계 %s" % r)
    # 아이 한 장 · 🏠 오늘에 「학부모 문자」 없음
    await E("()=>Admin._tab('today')"); await pg.wait_for_timeout(700)
    tx = await E("()=>document.getElementById('shAdmin').innerText")
    ok("학부모 문자" not in tx and "문자 복사" not in tx and "생일" not in tx, "① 🏠 오늘에 학부모 문자 · 생일 없음")
    await E("()=>{ const b=document.querySelector('#a2Care .a2Who [data-ad=v2Kid]'); if(b) b.click(); }"); await pg.wait_for_timeout(600)
    tx = await E("()=>{ const s=document.getElementById('adKidSh'); return s && !s.hidden ? s.innerText : '(닫힘)'; }")
    ok(tx != "(닫힘)" and "학부모 문자" not in tx and "✓ 복사함" not in tx and "알림 문자" not in tx and "복사" not in tx, "① 아이 한 장(챙길 아이에서 엶)에 「학부모 문자 복사 / ✓ 복사함」 없음 %s" % tx[:40].replace("\n", " "))
    await E("()=>{ const s=document.getElementById('adKidSh'); const b=s && s.querySelector('.kshTop .mini'); if(b) b.click(); }")
    await E("()=>Admin._tab('class')"); await pg.wait_for_timeout(700)
    tx = await E("()=>document.getElementById('shAdmin').innerText")
    ok("학부모 문자" not in tx, "① 👥 반 관리(team) 안내에 「학부모 문자」 없음")
    await E("()=>Admin._tab('rec')"); await pg.wait_for_timeout(700)
    for v in ("today", "week", "words", "sheet"):
        await E("(v)=>{ const b=document.querySelector('#adBody .a2Seg [data-v=\"'+v+'\"]'); if(b) b.click(); }", v); await pg.wait_for_timeout(500)
        tx = await E("()=>document.getElementById('shAdmin').innerText")
        ok("학부모 문자" not in tx, "① 📊 기록 %s 보기에 「💬 학부모 문자 (이번 주)」 없음" % v)
    await ctx.close()

    # ── 🔓 승인 없이 ~11/29 (승인 기다림 없음) · 계정 꺼짐 한 줄 ──
    import datetime
    til = int(datetime.datetime.fromisoformat("2026-11-29T23:59:00+09:00").timestamp() * 1000)
    ctx, pg = await pageF(br, 390, 844, "today", ([{"uid": "k_a1", "id": "toto", "n": "토토", "t": "t1", "rid": "r1", "st": "ok", "devs": [], "pend": []}], til, False), errs); E = pg.evaluate
    for _ in range(10):
        bt = await E(BAND)
        if "~11/29" in bt: break
        await pg.wait_for_timeout(300)
    ok("🔓" in bt and "~11/29" in bt and "승인 " not in bt, "⑤ 🟢 띠 회색 칩 「🔓 ~11/29」 %s" % bt)
    ok(await E("()=>!document.querySelector('#adApprT .acAppr')"), "⑤ 기다리는 기기 없음 = 🏠 승인 카드 없음")
    await E("()=>document.querySelector('#adNowB .opv').click()"); await pg.wait_for_timeout(900)
    r = await E("()=>[(document.querySelector('#adBody .adSub button.on')||{}).dataset, (document.querySelector('#acAdm .acOff')||{}).innerText||'']")
    ok(r[0] and r[0].get("s") == "acct", "⑤ 🔓 칩 → ⚙️ 설정 · 🔐 계정 %s" % r[0])
    ok("계정 꺼짐" in r[1] and "로그인이 안 보여요" in r[1] and "켜기" in r[1], "⑤ 계정 꺼짐 → 맨 위 한 줄 「계정 꺼짐 — 아이 화면에 로그인이 안 보여요 [켜기]」 %s" % r[1].replace("\n", " "))
    await pg.screenshot(path=OUT + "adm753_F_390_off.png")
    await E("()=>document.querySelector('#acAdm .acOff [data-acx=on]').click()"); await pg.wait_for_timeout(900)
    ok(await E("()=>!document.querySelector('#acAdm .acOff') && window._acOn===true"), "⑤ [켜기] → acctOn · 한 줄 사라짐")
    await ctx.close()

    # ── 820 · 1366 : 승인 카드 · 탭 숫자 · 설정 칩 · 넘침 ──
    for w, h in ((820, 1180), (1366, 900)):
        ctx, pg = await pageF(br, w, h, "today", (ACC1, 0, True), errs); E = pg.evaluate
        for _ in range(12):
            t = await E(APPR, "#adApprT")
            if t and "새 기기 승인" in t: break
            await pg.wait_for_timeout(300)
        ok(t and "별사탕" in t and "들어오게" in t, "② %d 🏠 승인 카드 %s" % (w, t and t[:50]))
        n = await E(TABN)
        ok(n.get("today") and int(n["today"][0]) >= 1 and n["today"][1] == "adTabN", "③ %d 탭 숫자 🏠 %s" % (w, n))
        ok(n.get("work") and n["work"][0] == "1", "③ %d 📝 숙제·시험 숫자 1 (지금 숙제) %s" % (w, n.get("work")))
        ov = await E(OVC, "#shAdmin .sheetIn"); ok(not ov, "② %d 옆 넘침 0 %s" % (w, ov))
        await pg.screenshot(path=OUT + "adm753_F_%d_appr.png" % w)
        await E("()=>Admin._tab('acct')"); await pg.wait_for_timeout(900)
        r = await E("()=>[[...document.querySelectorAll('#adBody .adSub button')].map(b=>b.dataset.s).join(','), !!document.querySelector('#acApprS .acAppr')]")
        ok(r[0] == "key,acct,rlv,tag,dev,fix,move" and r[1], "④ %d ⚙️ 칩 7개 · 🔐 계정 맨 위 승인 카드 %s" % (w, r))
        ov = await E(OVF, "#shAdmin .sheetIn"); ok(not ov, "④ %d 🔐 계정 옆 넘침 0 %s" % (w, ov))
        await pg.screenshot(path=OUT + "adm753_F_%d_acct.png" % w)
        await ctx.close()
    e = real_errs(errs); ok(not e, "part_F 페이지 오류 없음 %s" % e[:3])


# ══ part_G — P1-G 👥 명단·계정 카드(시안 P1-5 3차) · 정리 한 번 + ↩️ 10초 · 🔐 없음 · 🏫 모두 종료 · 🙋 게스트 ══
ACCG = [{"uid": "k_a1", "id": "toto", "n": "토토", "t": "t1", "rid": "r1", "st": "ok", "devs": [], "pend": []},
        {"uid": "k_a2", "id": "byeol", "n": "별사탕", "t": "t1", "rid": "r2", "st": "ok", "devs": [{"dk": "padonexx01", "n": "🏫 1층 패드"}], "pend": [{"pid": "p1", "n": "안드로이드 폰", "at": 0}]},
        {"uid": "k_a3", "id": "kong", "n": "콩콩", "t": "t1", "rid": "r3", "st": "ok", "devs": [], "pend": []},
        {"uid": "k_a6", "id": "jelly", "n": "젤리", "t": "t2", "rid": "r6", "st": "ok", "devs": [], "pend": []},
        {"uid": "k_a7", "id": "cookie", "n": "쿠키", "t": "t2", "rid": "r7", "st": "ok", "devs": [], "pend": []},
        {"uid": "k_a8", "id": "maru", "n": "마루", "t": "t2", "rid": "r8", "st": "ok", "devs": [], "pend": []}]
# 학원 패드 2대(1층 = 별사탕 로그인) · 정리할 줄 2 (r11 「👤토토」 반 없음 = 토토와 겹침 · r12 「콩콩」 반 없음 옛 줄)
PADSG = "()=>{ const s0=Online.submit; window._padN=0; Online.submit=(o)=>{ if(o && o.type==='acctPadList'){ window._padN++; return Promise.resolve({ok:true, list:[{dk:'padonexx01', n:'1층 패드', at:1, u:0},{dk:'padtwoxx02', n:'2층 패드', at:1, u:0}]}); } return s0(o); }; return FB.update('/hy/roster/k', {r11:{n:'👤토토'}, r12:{n:'콩콩'}}); }"
MCT = "()=>{ const c=document.getElementById('adFixW'); return c ? c.textContent.replace(/\\s+/g,' ').trim() : ''; }"
MCR = "()=>[...document.querySelectorAll('#adFixW .mcIt')].map(e=>[e.dataset.r, e.className.replace('mcIt','').trim(), [...e.querySelector('.mcT').children].map(x=>x.textContent).join(' ').replace(/\\s+/g,' ').trim()])"
RK = "()=>FB.get('/hy/roster/k').then(v=>Object.keys(v||{}).sort())"
CLK = "(s)=>{ const b=document.querySelector(s); if(!b) return false; b.click(); return true; }"


async def part_G(br):
    print("== part_G · P1-G 👥 명단·계정 카드 · 정리 한 번 + ↩️ · 🔐 없음 · 🏫 모두 종료 · 🙋 게스트")
    errs = []
    import datetime
    css = open(os.path.join(ROOT, "css", "admin.css"), encoding="utf-8").read(); cg = css[css.find("(v753 P1-G)"):]
    ok(cg and not re.search(r":has\(|color-mix\(|dvh", cg), "⓪ P1-G CSS 에 :has( · color-mix( · dvh 없음 (옛 iPad)")
    rules = json.load(open(os.path.join(ROOT, "server", "firebase-rules.json"), encoding="utf-8"))["rules"]["hy"]
    ok(set(rules.get("acon", {}).keys()) >= {"pc", "gst", "out"}, "⓪ 규칙 /hy/acon/{pc,gst,out} 있음 (게시는 P7)")
    for w, h in ((390, 844), (820, 1180), (1366, 900)):
        ctx, pg = await pageF(br, w, h, "today", (ACCG, 0, True), errs); E = pg.evaluate
        await E(PADSG); await E(GO, "class")
        for _ in range(20):
            t = await E(MCT)
            if "계정 없음" in t and "로그인" in t: break
            await pg.wait_for_timeout(300)
        await E("()=>{ const s=document.querySelector('#shAdmin .sheetIn'); if(s) s.scrollTop=0; }"); await pg.wait_for_timeout(300)
        rows = await E(MCR)
        print("   ", w, rows)
        R = {r[0]: r[2] for r in rows}
        first = await E("()=>{ const b=document.getElementById('adBody'); const c=b.querySelector('.adCard'); return c ? c.id : ''; }")
        ok(first == "adFixW" and await E("()=>document.getElementById('adFixW').classList.contains('mcC')"), "① %d 👥 아이들 맨 위 = 👥 명단·계정 카드(#adFixW) %s" % (w, first))
        ok("아이 10 · 계정 6" in t, "① %d 제목 「아이 10 · 계정 6」 %s" % (w, t[:40]))
        ok([r[0] for r in rows] == ["fix", "ac", "ap", "pad", "gst"], "① %d 줄 다섯: 🧹 · 🔐 · 🔔 · 🏫 · 🙋 %s" % (w, [r[0] for r in rows]))
        ok(R.get("fix") == "🧹 정리할 줄 2" and R.get("ac") == "🔐 계정 없음 4" and R.get("ap") == "🔔 새 기기 1 별사탕" and R.get("pad") == "🏫 패드 2대 · 로그인 1" and R.get("gst") == "🙋 게스트 · 꺼짐",
           "① %d 「정리할 줄 2 · 계정 없음 4 · 새 기기 1 별사탕 · 패드 2대 · 로그인 1 · 게스트 · 꺼짐」 %s" % (w, R))
        bt = await E("()=>[...document.querySelectorAll('#adFixW .mcRw > button:not(.mcT)')].map(b=>[b.dataset.ad, b.textContent.trim(), Math.round(b.getBoundingClientRect().height), Math.round(b.getBoundingClientRect().width)])")
        ok([b[1] for b in bt] == ["🧹 정리", "➕ 추가", "✅ 승인", "🚪 모두 종료", ""] and all(b[2] >= 44 and b[3] >= 44 for b in bt), "① %d 짧은 단추 [정리][추가][승인][모두 종료] + 켜고 끄기 · 44 넘음 %s" % (w, bt))
        ex = await E("()=>document.querySelectorAll('#adFixW .mcEx, #adFixW .mcTip').length")
        ok(ex == 0, "① %d 설명은 처음엔 접힘 (%d)" % (w, ex))
        cols = await E("()=>new Set([...document.querySelectorAll('#adFixW .mcIt')].map(e=>Math.round(e.getBoundingClientRect().left))).size")
        ok(cols == (1 if w < 700 else 2), "① %d 한 줄에 %d칸 (휴대폰 1 · 패드·PC 2)" % (w, cols))
        ch = await E("()=>[...document.querySelectorAll('#a2KCard .a2Chips button')].map(b=>b.textContent)")
        ok(ch[:3] == ["전체 10", "🚨 챙길 6", "🔐 계정 없음 4"] and "🐬 3반 5" in ch and "🦊 4반 5" in ch and not any("반 없음" in c for c in ch), "① %d 목록 칩 전체 10 = 3반 5 + 4반 5 · 🔐 계정 없음 4 · 정리할 줄은 안 셈 %s" % (w, ch))
        pl = await E("()=>[...document.querySelectorAll('#a2KList .a2KR')].filter(r=>r.querySelector('.a2NoAc')).map(r=>{ const p=r.querySelector('.a2NoAc'), b=p.getBoundingClientRect(), s=p.parentElement.getBoundingClientRect(); return [r.querySelector('.nm b').textContent, b.width>20 && b.right<=s.right+1 && b.left>=s.left-1]; })")
        ok(sorted(x[0] for x in pl) == sorted(["몽글", "뭉치", "포포", "방울"]) and all(x[1] for x in pl), "① %d 표 「🔐 없음」 4명 (몽글 · 뭉치 · 포포 · 방울) · 잘리지 않고 보임 %s" % (w, pl))
        ov = await E(OVF, "#shAdmin .sheetIn"); ok(not ov, "① %d 옆 넘침 0 %s" % (w, ov))
        await pg.screenshot(path=OUT + "adm753_G_%d.png" % w)
        if w != 390:
            # 넓은 화면 확인 창 = 가운데 상자
            await E(CLK, "#adFixW [data-ad=mcOut]"); await pg.wait_for_timeout(400)
            b = await E("()=>{ const e=document.querySelector('#adMcCf.on .mcCf'); if(!e) return null; const r=e.getBoundingClientRect(); return [Math.round(r.left+r.width/2), Math.round(r.top+r.height/2), Math.round(r.width)]; }")
            ok(b and abs(b[0] - w / 2) < 30 and abs(b[1] - h / 2) < 60 and b[2] <= 460, "③ %d 「모두 종료」 확인 = 가운데 상자 %s" % (w, b))
            await pg.screenshot(path=OUT + "adm753_G_%d_cf.png" % w)
            await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
            ok(not await E("()=>!!document.querySelector('#adMcCf.on')"), "③ %d Esc → 확인 창 닫힘" % w)
            await ctx.close(); continue

        # ── 390: 누르기 ──
        # ⓘ → 설명 + 「누구인지」(정리할 줄 · 계정 없음)만 펼침
        await E(CLK, "#adFixW [data-ad=mcInf]"); await pg.wait_for_timeout(300)
        op = await E("()=>[...document.querySelectorAll('#adFixW .mcIt.op')].map(e=>e.dataset.r)"); tip = await E("()=>{ const e=document.querySelector('#adFixW .mcTip'); return e ? e.textContent : ''; }")
        exs = await E("()=>[...document.querySelectorAll('#adFixW .mcEx')].map(e=>e.textContent.replace(/\\s+/g,' ').trim())")
        ok(tip and "한곳에서" in tip and op == ["fix", "ac"], "② ⓘ → 설명 한 줄 + 정리할 줄 · 계정 없음 펼침 %s %s" % (op, tip[:30]))
        ok(len(exs) == 2 and "👤토토" in exs[0] and "토토와 겹친 줄" in exs[0] and "콩콩" in exs[0] and "반 없음" in exs[0] and "몽글 · 뭉치 · 방울 · 포포" in exs[1] and "🔐 없음" in exs[1], "② 펼친 설명 「👤토토 — 토토와 겹친 줄 · 콩콩 옛 줄 — 반 없음」 「몽글 · 뭉치 · 방울 · 포포」 %s" % exs)
        await pg.screenshot(path=OUT + "adm753_G_390_info.png")
        await E(CLK, "#adFixW [data-ad=mcRow][data-r=fix]"); await pg.wait_for_timeout(250)
        op = await E("()=>[...document.querySelectorAll('#adFixW .mcIt.op')].map(e=>e.dataset.r)")
        ok(op == ["ac"] and not await E("()=>!!document.querySelector('#adFixW .mcTip')"), "② 펼친 줄을 누르면 그 줄만 접힘 (계정 없음은 그대로) %s" % op)
        await E(CLK, "#adFixW [data-ad=mcRow][data-r=ac]"); await E(CLK, "#adFixW [data-ad=mcRow][data-r=pad]"); await pg.wait_for_timeout(250)
        pe = await E("()=>{ const e=document.querySelector('#adFixW .mcIt[data-r=pad] .mcEx'); return e ? e.textContent.replace(/\\s+/g,' ') : ''; }")
        ok("1층 패드 — 별사탕" in pe and "2층 패드 — 없음" in pe and "10초" in pe, "② 🏫 줄을 누르면 「1층 패드 — 별사탕 · 2층 패드 — 없음」 %s" % pe[:80])
        await E(CLK, "#adFixW [data-ad=mcRow][data-r=pad]"); await pg.wait_for_timeout(200)

        # 🏫 반 관리 「모두 빼기」(nocAll) = 한 번 → 바로 + #adMsg ↩️
        k0 = await E(RK)
        ok("r11" in k0 and "r12" in k0, "④ 시작 명단에 반 없는 줄 r11 · r12")
        await E(CLK, "#a2Mgr [data-ad=nocAll]"); await pg.wait_for_timeout(700)
        k1 = await E(RK)
        ok("r11" not in k1 and "r12" not in k1 and len(k1) == 10, "④ 반 관리 「모두 빼기」 한 번 → 바로 뺌 (두 번 안 눌러도) %s" % k1)
        ok(await E(CLK, "#adMsg [data-ad=undo]"), "④ 「모두 빼기」 뒤 ↩️ 되돌리기 단추")
        await pg.wait_for_timeout(700); k2 = await E(RK)
        ok(k2 == k0, "④ ↩️ → 다시 그대로 %s" % k2)
        await pg.wait_for_timeout(700)

        # 🧹 정리 한 번 → 초록 「정리했어요 · ↩️ 되돌리기 10초」 → ↩️ → 그대로
        await E(CLK, "#adFixW [data-ad=rsClean]"); await pg.wait_for_timeout(700)
        k1 = await E(RK); rows = await E(MCR); okT = await E("()=>{ const e=document.querySelector('#adFixW .mcIt.ok'); return e ? e.textContent.replace(/\\s+/g,' ').trim() : ''; }")
        ok("r11" not in k1 and "r12" not in k1 and len(k1) == 10, "⑤ 🧹 정리 한 번 → 겹친 줄 · 반 없는 옛 줄 바로 지움 %s" % k1)
        ok(rows and rows[0][0] == "fix" and rows[0][1] == "ok" and "정리했어요" in okT and "2줄 지움" in okT and "되돌리기 10초" in okT, "⑤ 맨 위 줄 = 초록 「✓ 정리했어요 · 2줄 지움 [↩️ 되돌리기 10초]」 %s" % okT)
        ch = await E("()=>[...document.querySelectorAll('#a2KCard .a2Chips button')].map(b=>b.textContent)")
        ok(ch[0] == "전체 10", "⑤ 목록 숫자는 그대로 (정리할 줄은 원래 안 셈) %s" % ch[:2])
        await pg.screenshot(path=OUT + "adm753_G_390_done.png")
        await E(CLK, "#adFixW .mcIt.ok [data-ad=undo]"); await pg.wait_for_timeout(900)
        k2 = await E(RK); rows = await E(MCR)
        ok(k2 == k0 and rows and rows[0][2] == "🧹 정리할 줄 2", "⑤ ↩️ → 두 줄 그대로 돌아옴 · 「정리할 줄 2」 다시 %s %s" % (k2, rows[:1]))
        # 다시 정리 → 10초 지나면 ↩️ 없어짐
        await E(CLK, "#adFixW [data-ad=rsClean]"); await pg.wait_for_timeout(600)
        t0 = datetime.datetime.fromisoformat(NOW)
        await pg.clock.set_fixed_time(t0 + datetime.timedelta(seconds=11)); await pg.wait_for_timeout(900)
        u1 = await E("()=>[!!document.querySelector('#adFixW .mcIt.ok'), !!document.querySelector('#adMsg [data-ad=undo]'), [...document.querySelectorAll('#adFixW .mcIt')].map(e=>e.dataset.r)]")
        ok(u1[0] is False and u1[1] is False and u1[2] == ["ac", "ap", "pad", "gst"], "⑤ 10초 지나면 ↩️ 없어짐 · 정리할 줄 줄도 없어짐 %s" % u1)
        await pg.clock.set_fixed_time(t0)
        # 반 지우기 = 두 번 그대로
        await E(CLK, "#a2Mgr [data-ad=teDel][data-t=t2]"); await pg.wait_for_timeout(500)
        ok(await E("()=>FB.get('/hy/roster/t/t2').then(v=>!!v)"), "⑥ 「반 지우기」는 한 번 눌러서는 안 지움 (두 번 그대로)")

        # 🔐 칩 → 4명
        await E(CLK, "#a2KCard [data-ad=v2F][data-f=noac]"); await pg.wait_for_timeout(400)
        nm = await E("()=>[...document.querySelectorAll('#a2KList .a2KR:not(.avg) .nm b')].map(b=>b.textContent)")
        ok(sorted(nm) == sorted(["몽글", "뭉치", "포포", "방울"]), "⑦ 「🔐 계정 없음 4」 칩 → 4명만 %s" % nm)
        await E(CLK, "#a2KCard [data-ad=v2F][data-f=all]"); await pg.wait_for_timeout(300)

        # ✅ 승인 → 그 줄이 펼쳐지며 승인 카드 → 들어오게 → acctApprove
        await E(CLK, "#adFixW [data-ad=mcRow][data-r=ap]"); await pg.wait_for_timeout(400)
        a1 = await E("()=>{ const e=document.querySelector('#adFixW .mcIt.op[data-r=ap] .acApprW'); return e ? e.textContent.replace(/\\s+/g,' ') : ''; }")
        ok("별사탕" in a1 and "들어오게" in a1, "⑧ [✅ 승인] → 줄 안에 승인 카드 「별사탕 … 들어오게」 %s" % a1[:80])
        await E(CLK, "#adFixW .acApprW [data-acx=ap]"); await pg.wait_for_timeout(900)
        ap = await E("()=>window._acAp.slice()")
        ok(ap and ap[0] == {"pid": "p1", "yes": 1, "uid": "k_a2"}, "⑧ 들어오게 → acctApprove {pid p1 · yes 1} %s" % ap)

        # 🚪 모두 종료 → 확인(아래 한 장 · 빨간 단추) · 취소 = 안 씀 · 모두 종료 = /hy/acon/out
        await E(CLK, "#adFixW [data-ad=mcOut]"); await pg.wait_for_timeout(500)
        cf = await E("()=>{ const e=document.querySelector('#adMcCf.on .mcCf'); if(!e) return null; const r=e.getBoundingClientRect(), g=e.querySelector('.go'); return [e.textContent.replace(/\\s+/g,' ').trim(), Math.round(r.bottom), Math.round(r.left), Math.round(r.width), getComputedStyle(g).backgroundImage.indexOf('255, 122, 140')>=0 || getComputedStyle(g).backgroundImage.indexOf('232, 72, 94')>=0]; }")
        ok(cf and "학원 패드 2대를" in cf[0] and "모두 나가게 할까요?" in cf[0] and "취소" in cf[0] and "모두 종료" in cf[0] and cf[1] >= 842 and cf[2] <= 2 and cf[3] >= 386 and cf[4], "⑨ 확인 「학원 패드 2대를 모두 나가게 할까요? [취소] [모두 종료]」 = 아래 한 장 · 빨간 단추 %s" % cf)
        ok(await E("()=>!document.querySelector('#adToast.on')"), "⑨ 알림 띠가 확인 창을 안 가림")
        await pg.screenshot(path=OUT + "adm753_G_390_cf.png")
        await E(CLK, "#adMcCf [data-ad=mcCfNo].no"); await pg.wait_for_timeout(500)
        ok(await E("()=>FB.get('/hy/acon/out').then(v=>v==null)") and not await E("()=>!!document.querySelector('#adMcCf.on')"), "⑨ 취소 → 안 씀 · 닫힘")
        await E(CLK, "#adFixW [data-ad=mcOut]"); await pg.wait_for_timeout(300); await E(CLK, "#adMcCf [data-ad=mcOutGo]"); await pg.wait_for_timeout(800)
        o = await E("()=>Promise.all([FB.get('/hy/acon/out'), Date.now()])"); say = await E("()=>{ const e=document.querySelector('#adFixW .mcSay'); return e ? e.textContent : ''; }")
        ok(isinstance(o[0], (int, float)) and abs(o[0] - o[1]) < 5000, "⑨ 모두 종료 → /hy/acon/out = 지금 시각 %s" % o)
        ok("보냈어요" in say and "40초" in say, "⑨ 「🚪 보냈어요 — 학원 패드가 40초 안에 저장하고 나가요」 %s" % say)

        # 🙋 게스트 켜기 · 끄기 → /hy/acon/gst 1 · 0
        await E(CLK, "#adFixW [data-ad=mcGst]"); await pg.wait_for_timeout(700)
        g1 = await E("()=>FB.get('/hy/acon/gst')"); r1 = await E(MCR)
        ok(g1 == 1 and r1[-1][2] == "🙋 게스트 · 켜짐" and await E("()=>document.querySelector('#adFixW [data-ad=mcGst]').getAttribute('aria-checked')") == "true", "⑩ 게스트 켜기 → /hy/acon/gst = 1 · 「켜짐」 %s %s" % (g1, r1[-1]))
        await E(CLK, "#adFixW [data-ad=mcGst]"); await pg.wait_for_timeout(700)
        g0 = await E("()=>FB.get('/hy/acon/gst')"); r0 = await E(MCR)
        ok(g0 == 0 and r0[-1][2] == "🙋 게스트 · 꺼짐", "⑩ 게스트 끄기 → /hy/acon/gst = 0 · 「꺼짐」 %s %s" % (g0, r0[-1]))

        # ➕ 추가 → ⚙️ 🔐 계정 「계정 만들기」가 3반(첫 아이 몽글의 반)으로 펼쳐짐
        await E(CLK, "#adFixW [data-ad=mcAdd]"); await pg.wait_for_timeout(1200)
        mk = await E("()=>[document.querySelector('#adBody #acAdm') ? 1 : 0, [...document.querySelectorAll('#acAdm .acMk [data-mki]')].map(e=>e.dataset.mki), (document.getElementById('acE_t')||{}).value||'']")
        ok(mk[0] == 1 and mk[1] == ["r4", "r5"], "⑪ ➕ 추가 → ⚙️ 🔐 계정 · 계정 만들기 3반(몽글 · 뭉치) 펼침 %s" % mk)
        await ctx.close()
    e = real_errs(errs); ok(not e, "part_G 페이지 오류 없음 %s" % e[:3])


# ───────────── part_H — P1-H PC·가로 패드: 왼쪽 세로 탭 + 두 칸 · 📺 TV 로 크게 · 👏 모두에게 칭찬 ─────────────
# 레일: #adTabs 단추들(왼쪽 같음 · 위에서 아래로) · 🟢 띠 옆 📺 · 👏 단추 · 아래 탭 줄(#adNav) 숨김
RAIL = """()=>{ const T=document.getElementById('adTabs'), bs=[...T.querySelectorAll('button[data-t]')].filter(b=>b.offsetParent!==null), R=bs.map(b=>b.getBoundingClientRect());
  return {wd:document.getElementById('shAdmin').classList.contains('adWd'), ts:bs.map(b=>b.dataset.t), L:R.map(r=>Math.round(r.left)), T:R.map(r=>Math.round(r.top)), w:Math.round(T.getBoundingClientRect().width),
    bot:Math.round(Math.max(0, ...R.map(r=>r.bottom))), ih:innerHeight, sc:T.scrollHeight>T.clientHeight+1, lock:!!T.querySelector('[data-ad=lock]'),
    nav:(()=>{ const n=document.getElementById('adNav'); return !!(n && n.offsetParent!==null); })(), x:[...document.querySelectorAll('#adNowB [data-ad=nwTv], #adNowB [data-ad=nwClap]')].filter(b=>b.offsetParent!==null).length}; }"""
# 두 칸: 본문(#adBody) 오른쪽 끝 ≤ 오른쪽 칸(아이 한 장 · 지금 접속 판) 왼쪽 끝
TWO = """()=>{ const S=document.getElementById('adNowSh'), B=document.getElementById('adBody'), K=document.getElementById('adKidSh'), tp=document.querySelector('#shAdmin .adTop');
  const vis=e=>!!(e && !e.hidden && e.getClientRects().length), R=e=>{ const r=e.getBoundingClientRect(); return {l:Math.round(r.left), r:Math.round(r.right), t:Math.round(r.top), b:Math.round(r.bottom), w:Math.round(r.width)}; };
  return {pan:vis(S), dock:!!(S && S.classList.contains('dock')), kid:vis(K), wd2:!!(K && K.classList.contains('wd2')), kpos:K ? getComputedStyle(K).position : '', body:R(B), S:vis(S) ? R(S) : null, K:vis(K) ? R(K) : null, top:R(tp), iw:innerWidth,
    hd:((document.getElementById('nwHd')||{}).innerText||'').replace(/\\s+/g,' '), kn:((K && K.querySelector('.kshTop b'))||{}).textContent||''}; }"""
MSGS = "()=>FB.get('/hy/msg').then(v=>{ const o=[]; Object.keys(v||{}).forEach(id=>Object.values(v[id]||{}).forEach(m=>o.push([id, m.e, m.g]))); return o; })"
TVQ = """()=>{ const T=document.getElementById('adTv'); if(!T || T.hidden) return null; const r=T.getBoundingClientRect(), G=T.querySelector('.tvG');
  return {t:T.innerText, l:Math.round(r.left), tp:Math.round(r.top), w:Math.round(r.width), h:Math.round(r.height), iw:innerWidth, ih:innerHeight, c:T.querySelectorAll('.tvC').length, p:T.querySelectorAll('.tvP').length,
    nm:[...T.querySelectorAll('.tvT b')].map(b=>b.textContent), fit:G ? G.scrollHeight<=G.clientHeight+1 : false, cls:G ? G.className : '', fs:!!(document.fullscreenElement||document.webkitFullscreenElement)}; }"""
# 아이 12명 (TV 1920 에 다 들어가나) — 지어낸 별명만
NOW12 = """()=>{ const n=Date.now(), N=['토토','별사탕','콩콩','몽글','뭉치','젤리','쿠키','마루','포포','방울','토토 2','별사탕 2'], R={};
  N.forEach((x,i)=>{ R['t'+i]= i%3===0 ? {n:x,t:i%2?'t2':'t1',w:'s',m:'d30',d:'Stage 2',q:5+i,tot:30,ok:4+i,ng:1,li:n-1000,at:n} : i%3===1 ? {n:x,t:'t2',w:'m',d:'⛲ 광장',li:n-1000,at:n} : {n:x,t:'t1',w:'r',d:'Stage '+i,sc:1000*i,li:n-1000,at:n}; });
  return FB.set('/hy/now', R); }"""


async def part_H(br):
    print("== part_H · P1-H PC·가로 패드 레일 + 두 칸 · 📺 TV · 👏 모두에게 칭찬")
    errs = []
    css = open(os.path.join(ROOT, "css", "admin.css"), encoding="utf-8").read(); ch = css[css.find("(v753 P1-H"):]
    ok(ch and not re.search(r":has\(|color-mix\(|dvh", ch), "⓪ P1-H CSS 에 :has( · color-mix( · dvh 없음 (옛 iPad)")
    for w, h in ((1366, 900), (1180, 820)):
        tg = str(w)
        ctx, pg = await page(br, w, h, "today", errs=errs); E = pg.evaluate
        await E("()=>Admin.close()"); await E(NOWSEED); await E(SUB)
        await E("()=>{ Admin.open(); Admin._tab('today'); }")
        for _ in range(15):
            if "지금 6명" in await E(BAND): break
            await pg.wait_for_timeout(300)
        await pg.wait_for_timeout(600)
        # ── 레일 ──
        r = await E(RAIL)
        ok(r["wd"] and r["ts"] == ["today", "now", "class", "rec", "work", "prize", "send", "set"] and r["lock"] and not r["nav"], "① %s 왼쪽 세로 레일: 탭 7 + ⚙️ 설정 · 🔒 잠그기 · 아래 탭 줄 없음 %s" % (tg, r["ts"]))
        ok(max(r["L"]) - min(r["L"]) <= 1 and all(b > a for a, b in zip(r["T"], r["T"][1:])) and r["w"] <= 90, "① %s 레일 단추 왼쪽 같음 · 위→아래 · 폭 %d %s %s" % (tg, r["w"], r["L"][:3], r["T"]))
        ok(r["bot"] <= r["ih"] or r["sc"], "① %s 레일이 창 안 (아래 %d / %d · 넘치면 레일만 내림)" % (tg, r["bot"], r["ih"]))
        ok(r["x"] == 2, "① %s 🟢 띠 옆 📺 TV 로 크게 · 👏 모두에게 칭찬" % tg)
        # ── 🏠 오늘 = 챙길 아이 | 지금 접속 ──
        t = await E(TWO)
        ok(t["pan"] and t["dock"] and t["S"] and t["S"]["w"] == 440 and t["body"]["r"] <= t["S"]["l"] and t["S"]["r"] <= t["iw"] and t["S"]["t"] >= t["top"]["b"] - 8, "② %s 🏠 오늘 = 챙길 아이 | 지금 접속(오른쪽 440 · 겹침 없음) %s" % (tg, {k: t[k] for k in ("body", "S", "top")}))
        ok("지금 접속 6명" in t["hd"], "② %s 오른쪽 칸 제목 「지금 접속 6명」 %s" % (tg, t["hd"]))
        ov = await E(OVC, "#shAdmin .sheetIn"); ok(not ov, "② %s 관리 넘침 0 %s" % (tg, ov))
        await pg.screenshot(path=OUT + "adm753_H_%s_today.png" % tg)
        # Esc 를 눌러도 🏠 오늘의 오른쪽 칸은 그대로
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        ok((await E(TWO))["pan"], "② %s Esc 에도 🏠 오늘 오른쪽 칸 그대로" % tg)
        # 🆘 줄 → 오른쪽 칸이 콩콩 한 장으로 · ✕ 닫기 → 다시 지금 접속
        await E("()=>document.querySelector('#nwSos .n3Sos .t').click()"); await pg.wait_for_timeout(800)
        t = await E(TWO)
        ok(t["kid"] and t["wd2"] and t["kpos"] == "sticky" and not t["pan"] and t["kn"] == "콩콩" and t["K"]["w"] == 440 and t["body"]["r"] <= t["K"]["l"], "③ %s 🆘 → 오른쪽 칸 = 콩콩 한 장 (서랍 아님 · 판 닫힘) %s" % (tg, {k: t[k] for k in ("kpos", "body", "K", "kn")}))
        await E("()=>document.querySelector('#adKidSh .kshTop [data-ad=tmPick]').click()"); await pg.wait_for_timeout(600)
        t = await E(TWO); ok(not t["kid"] and t["pan"] and t["dock"], "③ %s 아이 한 장 ✕ 닫기 → 지금 접속으로 돌아감" % tg)
        # ── 👥 아이들 = 표 | 한 아이 ──
        await E(GO, "class"); await pg.wait_for_timeout(700)
        t = await E(TWO); ok(not t["pan"] and not t["kid"], "④ %s 👥 아이들로 가면 오른쪽 칸 닫힘 (표가 넓게)" % tg)
        await E("()=>document.querySelector('#adBody [data-ad=tmPick][data-k=r3]').click()"); await pg.wait_for_timeout(800)
        t = await E(TWO)
        ok(t["kid"] and t["wd2"] and t["kn"] == "콩콩" and t["K"]["w"] == 440 and t["body"]["r"] <= t["K"]["l"] and t["K"]["r"] <= t["iw"], "④ %s 👥 표 | 콩콩 한 장 (목록 오른쪽 %d ≤ 아이 칸 왼쪽 %d)" % (tg, t["body"]["r"], t["K"]["l"]))
        ov = await E(OVC, "#shAdmin .sheetIn"); ok(not ov, "④ %s 표 + 한 아이 넘침 0 %s" % (tg, ov))
        await pg.screenshot(path=OUT + "adm753_H_%s_class.png" % tg)
        # 내려도 오른쪽 칸 · 레일은 보임 (붙어 있음)
        await E("()=>{ document.querySelector('#shAdmin .sheetIn').scrollTop=600; }"); await pg.wait_for_timeout(400)
        r = await E("()=>{ const k=document.getElementById('adKidSh').getBoundingClientRect(), t=document.querySelector('#adTabs button[data-t]').getBoundingClientRect(); return [Math.round(k.top), Math.round(t.top), innerHeight]; }")
        ok(0 <= r[0] < r[2] - 200 and 0 <= r[1] < 300, "④ %s 아래로 내려도 아이 칸 · 레일 그대로 보임 %s" % (tg, r))
        await E("()=>{ document.querySelector('#shAdmin .sheetIn').scrollTop=0; }")
        # ── 📊 기록 = 보기 | 고른 아이 ──
        await E(GO, "rec"); await pg.wait_for_timeout(700)
        await E("()=>{ const b=document.querySelector('#adBody [data-ad=v2Kid]'); if(b) b.click(); }"); await pg.wait_for_timeout(800)
        t = await E(TWO)
        ok(t["kid"] and t["wd2"] and t["body"]["r"] <= t["K"]["l"], "⑤ %s 📊 기록 보기 | 고른 아이(%s)" % (tg, t["kn"]))
        ov = await E(OVC, "#shAdmin .sheetIn"); ok(not ov, "⑤ %s 기록 + 한 아이 넘침 0 %s" % (tg, ov))
        await pg.screenshot(path=OUT + "adm753_H_%s_rec.png" % tg)
        # 다른 탭(⚙️ 설정)에서 띠 → 오른쪽 칸에 지금 접속 · 탭을 바꾸면 닫힘
        await E(GO, "set"); await pg.wait_for_timeout(600)
        await E("()=>document.querySelector('#adNowB .nwBar').click()"); await pg.wait_for_timeout(600)
        t = await E(TWO); ok(t["pan"] and t["dock"] and t["body"]["r"] <= t["S"]["l"], "⑥ %s ⚙️ 설정에서 띠 → 오른쪽 칸 지금 접속" % tg)
        await pg.keyboard.press("Escape"); await pg.wait_for_timeout(300)
        ok(not (await E(TWO))["pan"], "⑥ %s 다른 탭은 Esc 로 오른쪽 칸 닫힘" % tg)
        await E(GO, "today"); await pg.wait_for_timeout(600)
        if w == 1366:
            # ── 📺 TV 로 크게 ──
            await pg.click("#adNowB [data-ad=nwTv]"); await pg.wait_for_timeout(900)
            v = await E(TVQ)
            ok(v is not None and v["l"] <= 0 and v["tp"] <= 0 and v["w"] >= v["iw"] - 1 and v["h"] >= v["ih"] - 1, "⑦ 📺 → 화면 가득 (전체 화면 %s) %s" % (v and v["fs"], v and {k: v[k] for k in ("w", "h")}))
            if v:
                t = v["t"]
                ok("%" not in t and "🆘" not in t and "정답" not in t and "library" not in t and "서점" not in t and "12,400" not in t and "점" not in t, "⑦ 📺 정답률(%) · 🆘 · 틀린 답 · 점수 없음")
                ok(v["c"] == 6 and sorted(v["nm"]) == sorted(["콩콩", "별사탕", "마루", "쿠키", "젤리", "포포"]) and v["p"] == 2 and "지금 함께 공부 중 6명" in t.replace("\n", " ") and "✕ 나가기" in t,
                   "⑦ 📺 이름 · 하는 곳 · 진행 막대(공부 2) · 6명 (💤 · 오래된 줄 없음) %s" % v["nm"])
                ok(v["fit"], "⑦ 📺 카드가 화면 안 %s" % v["cls"])
            await pg.screenshot(path=OUT + "adm753_H_1366_tv.png")
            await pg.click("#adTv .tvX"); await pg.wait_for_timeout(500)
            ok(await E(TVQ) is None and not await E("()=>!!(document.fullscreenElement||document.webkitFullscreenElement)"), "⑦ 📺 ✕ 나가기 → TV 닫힘 · 전체 화면 끝")
            await pg.click("#adNowB [data-ad=nwTv]"); await pg.wait_for_timeout(700)
            await pg.keyboard.press("Escape"); await pg.wait_for_timeout(700)
            ok(await E(TVQ) is None, "⑦ 📺 Esc → TV 닫힘")
            # ── 👏 모두에게 칭찬 ──
            ok(await E(MSGS) == [], "⑧ 시작: /hy/msg 비어 있음")
            await E("()=>document.querySelector('#adNowB [data-ad=nwClap]').click()"); await pg.wait_for_timeout(900)
            m = await E(MSGS)
            ids = sorted(x[0] for x in m)
            ok(len(m) == 6 and ids == sorted(["r3", "r2", "r8", "r7", "r6", "r9"]) and all(x[1] == "clap" and not x[2] for x in m), "⑧ 👏 → /hy/msg 6줄 = 지금 접속 6명 {e:'clap', g:0} (💤 방울 · 오래된 토토 없음) %s" % m)
            ok(await E("()=>window._sub.length") == 0, "⑧ 👏 는 💎 안 줌 (actAdd 없음)")
            r = await E("()=>[document.querySelector('#adNowB [data-ad=nwClap]').className, document.querySelector('#adNowB [data-ad=nwClap]').textContent, document.getElementById('adMsg').textContent]")
            ok("dn" in r[0] and "보냄" in r[1] and "6명" in r[2], "⑧ 👏 단추 「칭찬 보냄 ✓」 · 알림 6명 %s" % r[1:])
            await pg.screenshot(path=OUT + "adm753_H_1366_clap.png")
            await E("()=>document.querySelector('#adNowB [data-ad=nwClap]').click()"); await pg.wait_for_timeout(700)
            ok(len(await E(MSGS)) == 6 and "5분" in await E("()=>document.getElementById('adMsg').textContent"), "⑧ 5분 안에 또 누름 → 안 보냄 · 「5분에 한 번」")
            await E("()=>{ Admin.close(); Admin.open(); }"); await pg.wait_for_timeout(1500)
            await E("()=>{ const b=document.querySelector('#adNowB [data-ad=nwClap]'); if(b) b.click(); }"); await pg.wait_for_timeout(700)
            ok(len(await E(MSGS)) == 6, "⑧ 관리를 닫았다 열어도 5분 안에는 안 보냄")
            await E("()=>{ localStorage.setItem('hyeng_admin_clap', String(Date.now()-301000)); HyNowT.clapAt=0; HyNowT.paint(); }"); await pg.wait_for_timeout(300)
            await E("()=>document.querySelector('#adNowB [data-ad=nwClap]').click()"); await pg.wait_for_timeout(900)
            ok(len(await E(MSGS)) == 12, "⑧ 5분 지나면 다시 보냄 (12줄)")
        # ── 1100 아래로 줄이면 서랍 · 다시 넓히면 레일 ──
        await E(GO, "class"); await pg.wait_for_timeout(500)
        await E("()=>document.querySelector('#adBody [data-ad=tmPick][data-k=r3]').click()"); await pg.wait_for_timeout(600)
        await pg.set_viewport_size({"width": 1024, "height": h}); await pg.wait_for_timeout(900)
        r = await E(RAIL); t = await E(TWO)
        ok(not r["wd"] and r["x"] == 0 and len(set(r["T"])) == 1 and t["kid"] and not t["wd2"] and t["kpos"] == "fixed" and t["K"]["r"] >= t["iw"] - 1, "⑨ %s → 1024 줄이면 가로 탭 · 오른쪽 서랍 %s" % (tg, {k: t[k] for k in ("kpos", "K")}))
        await pg.set_viewport_size({"width": w, "height": h}); await pg.wait_for_timeout(900)
        r = await E(RAIL); t = await E(TWO)
        ok(r["wd"] and max(r["L"]) - min(r["L"]) <= 1 and t["kid"] and t["wd2"] and t["body"]["r"] <= t["K"]["l"], "⑨ 1024 → %s 다시 넓히면 레일 + 두 칸" % tg)
        await ctx.close()
    # ── 1100 아래(세로 패드 820 · 1024 · 휴대폰 390)는 그대로 ──
    for w, h in ((820, 1180), (1024, 1180), (390, 844)):
        ctx, pg = await page(br, w, h, "today", errs=errs); E = pg.evaluate
        await E("()=>Admin.close()"); await E(NOWSEED); await E("()=>{ Admin.open(); Admin._tab('class'); }"); await pg.wait_for_timeout(1500)
        r = await E(RAIL)
        ok(not r["wd"] and r["x"] == 0 and not r["lock"], "⑩ %d 레일 아님 · 📺 · 👏 없음 (그대로)" % w)
        if w > 640:
            ok(len(set(r["T"])) == 1, "⑩ %d 탭은 가로 한 줄 그대로 %s" % (w, r["T"]))
            await E("()=>document.querySelector('#adBody [data-ad=tmPick][data-k=r3]').click()"); await pg.wait_for_timeout(800)
            t = await E(TWO)
            ok(t["kid"] and not t["wd2"] and t["kpos"] == "fixed" and t["K"]["r"] >= t["iw"] - 1 and t["K"]["t"] <= 1, "⑩ %d 아이 한 장 = 오른쪽 서랍 그대로 %s" % (w, t["K"]))
            await E("()=>{ document.querySelector('#adKidSh .kshTop [data-ad=tmPick]').click(); Admin._tab('today'); }"); await pg.wait_for_timeout(600)
            ov = await E(OVC, "#shAdmin .sheetIn"); ok(not ov, "⑩ %d 관리 넘침 0 %s" % (w, ov))
            await E("()=>document.querySelector('#adNowB .nwBar').click()"); await pg.wait_for_timeout(600)
            t = await E(TWO)
            ok(t["pan"] and not t["dock"] and "td" not in await E("()=>document.getElementById('adNowSh').className"), "⑩ %d 띠 → 지금 접속은 겹치는 한 장 그대로" % w)
        else:
            ok(await E("()=>document.documentElement.scrollWidth<=innerWidth+1 && !!document.getElementById('adNav') && document.getElementById('adNav').offsetParent!==null"), "⑩ 390 아래 탭 줄 그대로 · 화면 옆 넘침 0")
        await ctx.close()
    # ── 📺 TV 1920 · 아이 12명: 카드가 한 화면 ──
    ctx, pg = await page(br, 1920, 1080, "today", errs=errs); E = pg.evaluate
    await E("()=>Admin.close()"); await E(NOW12); await E("()=>{ Admin.open(); Admin._tab('today'); }"); await pg.wait_for_timeout(1800)
    await E("()=>document.querySelector('#adNowB [data-ad=nwTv]').click()"); await pg.wait_for_timeout(900)
    v = await E(TVQ)
    ok(v and v["c"] == 12 and v["fit"] and "%" not in v["t"], "⑪ 📺 1920 · 12명 → 카드 12장 한 화면 (%s)" % (v and v["cls"]))
    await pg.screenshot(path=OUT + "adm753_H_1920_tv12.png")
    await ctx.close()
    e = real_errs(errs); ok(not e, "part_H 페이지 오류 없음 %s" % e[:3])


PARTS = [part_A]
PARTS.append(part_C)   # P1-C
PARTS.append(part_F)   # P1-F
PARTS.append(part_G)   # P1-G
PARTS.append(part_H)   # P1-H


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
