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


# ───────────── part_D — P1-D 📊 기록: 📈 반 4주 흐름 · 출석 표(지금 Stage · ▲▼) · [‹ 지난주 | 이번 주 ›] · 📕 → 📌 숙제 ─────────────
#  ① rk.wk 있음(서버 v34) → 4묶음 · 날짜 머리 = 월요일(11/2주 · 11/9주 · 11/16주 · 이번 주) · 3반 막대 3.4·3.8·2.8·2.2 · 선 84·86·83·86% · 판 41·47·38·24 · 지난주보다 ▲3
#  ② 반 칩: 3반이면 3반 아이만 · 4반이면 4반 아이만 (이름 ↔ rk 줄: 명단 이름 = 줄 n 또는 게임 이름 g)
#  ③ 출석 표 「지금 Stage」 = G5-6 / 6-2 (rk.wk st · 게임 이름으로 맞춘 콩콩도) · 정답률 옆 지난주보다 ▲3 ▼5 ▲2 ▲1 · 반 평균 ▲3 · rk 줄 없는 아이는 /hy/now d (P1-C HyNowT)
#  ④ ‹ 지난주 → 그 카드만 지난주(11/16 ~ 11/22 · 노란 꼬리표·테 · 그때 Stage · ✓✕ · 반 평균 2.8일 83%) · 많이 틀린 단어는 따로 ‹ → because 2명 · tomorrow 2명 …
#  ⑤ ‹ 를 또 누르면 2주 전 · 3주 전(‹ 흐림 · 더 안 감) · 「이번 주 ›」 → 이번 주(› 흐림)
#  ⑥ 📌 이 단어로 숙제 → (P1-F 전) 📝 숙제·시험 탭 · 🏫 이 단어로 배틀 → 배틀 단어 칸 = 카드에 보이는 단어
#  ⑦ 서버 v33(rk.wk 없음) → 2묶음(11/16주 · 이번 주) · ‹ 는 지난주에서 멈춤 · 단어 카드 주 바꾸기 없음 · 「vNN」 글 없음 · rk 없음 → 4주 카드·주 바꾸기 없음(예전 표)
#  ⑧ 390 옆 넘침 0 · 820/1366 4주 카드는 두 칸 가로 다 · 출석 표 · 단어 카드는 나란히
RKD = r"""(mode)=>{ const B=(a)=>a.reduce((s,v,i)=>s|(v?1<<i:0),0);
  const D=[   /* 이름, 게임 이름, [3주 전 · 2주 전 · 지난주 · 이번 주] 요일, 푼 문제, 정답률, 끝낸 판, 그 주 끝 Stage, 지금 Stage, 그 주 틀린 단어 */
    ['토토','', [B([1,1,1,0,0]),B([1,1,1,1,0]),B([1,1,1,0,1]),B([1,1,1,1,0])], [40,60,50,60], [85,88,89,92], [9,10,9,8], ['G5-6 5-2','G5-6 5-4','G5-6 6-1','G5-6 6-2'], 'G5-6 6-2', [['apple'],['apple','banana'],['because','tomorrow'],['apple']]],
    ['별사탕','', [B([1,1,1,0,1]),B([1,1,1,1,0]),B([1,1,0,1,0]),B([1,0,1,1,0])], [40,50,40,30], [83,85,89,84], [8,10,8,6], ['G5-6 5-2','G5-6 5-3','G5-6 6-1','G5-6 6-2'], 'G5-6 6-2', [[],['library'],['because','borrow'],['banana']]],
    ['KONGKONG','콩콩', [B([1,1,0,1,0]),B([1,1,1,1,1]),B([1,0,1,0,1]),B([1,1,0,1,0])], [30,50,40,40], [86,87,86,88], [8,10,8,7], ['G5-6 5-1','G5-6 5-3','G5-6 6-1','G5-6 6-2'], 'G5-6 6-2', [['weather'],[],['tomorrow','enough'],['because']]],
    ['몽글','', [B([1,1,1,0,1]),B([1,0,1,1,0]),B([1,0,1,1,0]),B([1,0,0,0,0])], [30,30,30,10], [84,85,80,81], [8,9,7,3], ['G5-6 4-9','G5-6 5-1','G5-6 5-3','G5-6 5-4'], 'G5-6 5-4', [[],['enough'],['library'],[]]],
    ['뭉치','', [B([1,1,0,0,1]),B([1,1,0,1,0]),B([0,0,1,0,0]),0], [20,30,10,0], [82,84,71,0], [8,8,6,0], ['G5-6 4-8','G5-6 4-9','G5-6 5-1',''], 'G5-6 5-1', [[],[],['thirsty'],[]]],
    ['젤리','', [B([1,1,1,1,1]),B([1,1,1,0,1]),B([1,1,0,1,1]),B([1,1,1,0,0])], [50,50,50,40], [70,72,66,68], [9,9,8,6], ['중등 voca 1 12','중등 voca 1 13','중등 voca 1 14','중등 voca 1 15'], '중등 voca 1 15', [['library'],['library','tomorrow'],['library','enough'],['library']]],
    ['쿠키','', [B([0,1,1,1,1]),B([1,1,0,1,1]),B([1,0,1,1,1]),B([1,0,1,1,0])], [40,40,50,40], [91,90,88,90], [8,8,9,8], ['G3-4 3-1','G3-4 3-2','G3-4 3-3','G3-4 3-4'], 'G3-4 3-4', [[],[],['enough'],[]]]];
  const ago=i=>{ const d=new Date(Date.now()+9*3600e3), dow=(d.getUTCDay()+6)%7; return new Date(d.getTime()-(dow+7*i)*864e5).toISOString().slice(0,10); };
  const pc=v=>{ let n=0; for(let b=0;b<7;b++) if(v&(1<<b)) n++; return n; }, J=[3,2,1,0];
  const per=(i,k,name)=>({k, name, from:ago(i), to:ago(i-1), rows:D.filter(x=>x[3][3-i]>0).map(x=>({n:x[0], g:x[1], tag:'', d1:0, w1:0, rk:0, days:pc(x[2][3-i]), q:x[3][3-i], ok:x[4][3-i], r:x[5][3-i], sc:0}))});
  const rk=mode==='none' ? null : {at:Date.now(), today:ago(0), per:[per(0,'w0','이번 주'), per(1,'w1','지난주'), {k:'m0', name:'이번 달', from:'2026-11-01', to:'2026-11-30', rows:[]}, {k:'m1', name:'지난달', from:'2026-10-01', to:'2026-10-31', rows:[]}]};
  if(mode==='wk') rk.wk={ws:[0,1,2,3].map(ago), rows:D.map(x=>({n:x[0], g:x[1], tag:'', days:J.map(i=>pc(x[2][i])), dm:J.map(i=>x[2][i]), q:J.map(i=>x[3][i]), ok:J.map(i=>x[4][i]), r:J.map(i=>x[5][i]), sw:J.map(i=>x[6][i]), st:x[7], w:J.map(i=>x[8][i])}))};
  const s0=Online.submit; Online.submit=o=>s0(o).then(r=>{ if(o && o.type==='report' && r && r.rep){ if(rk) r.rep.rk=rk; else delete r.rep.rk; } return r; }); return mode; }"""
W4 = """()=>{ const c=document.querySelector('#adBody .a2Rc4'); if(!c) return null; return {h:c.querySelector('h3').textContent, lb:[...c.querySelectorAll('.w4C small')].map(e=>e.textContent), d:[...c.querySelectorAll('.w4C b')].map(e=>e.textContent),
  a:[...c.querySelectorAll('.w4Dt span')].map(e=>e.textContent), r:[...c.querySelectorAll('.w4C em')].map(e=>e.textContent), sum:c.querySelector('.w4Sum').innerText.replace(/\\s+/g,' '), pts:(c.querySelector('polyline')||{getAttribute:()=>''}).getAttribute('points')}; }"""
TB = """()=>{ const c=document.querySelector('#adBody .a2RcW'); const R=[...c.querySelectorAll('.a2RwR')].map(r=>({c:r.className, n:(r.querySelector('b')||{}).textContent, m:[...r.querySelectorAll(':scope > span:not(.st):not(.ac)')].map(s=>s.textContent).join(''), st:(r.querySelector('.st')||{}).innerText, ac:(r.querySelector('.ac')||{}).innerText}));
  return {last:c.classList.contains('last'), h:c.querySelector('.a2RcH').innerText.replace(/\\s+/g,' '), sw:[...c.querySelectorAll('.wkSw button')].map(b=>[b.className, b.dataset.o, b.getAttribute('aria-disabled')||'', b.textContent]), foot:(c.querySelector(':scope > p.adSmall')||{}).textContent||'', R}; }"""
WD = """()=>{ const c=document.querySelector('#adBody .a2RcM'); return {last:c.classList.contains('last'), h:c.querySelector('.a2RcH').innerText.replace(/\\s+/g,' '), sw:c.querySelectorAll('.wkSw button').length, w:[...c.querySelectorAll('.a2RcML span')].map(s=>s.innerText.replace(/\\s+/g,' ')),
  hw:(c.querySelector('[data-ad=wkHw]')||{dataset:{}}).dataset.w||'', bt:(c.querySelector('[data-ad=weakBt]')||{dataset:{}}).dataset.w||''}; }"""
SW = "([k,o])=>{ const b=document.querySelector('#adBody '+(k==='w'?'.a2RcM':'.a2RcW')+' .wkSw button[data-o=\"'+o+'\"]'); if(b) b.click(); return !!b; }"
CHIP = "(t)=>{ const b=document.querySelector('#adBody .a2RcC [data-c=\"'+t+'\"]'); if(b) b.click(); return !!b; }"
NOWD = """(on)=>{ const H=(typeof HyNowT!=='undefined' && HyNowT) ? HyNowT : (window.HyNowT={}); H.R=Object.assign({}, H.R||{}, on ? {r8:{n:'마루', t:'t2', w:'s', m:'d30', d:'G3-4 2-5', q:3, tot:30, at:Date.now(), li:Date.now()}} : {}); return !!H.R.r8; }"""
OVX = """()=>{ const out=[], sc=document.querySelector('#shAdmin .sheetIn'); if(sc && sc.scrollWidth>sc.clientWidth+1) out.push('sheet x '+(sc.scrollWidth-sc.clientWidth)); const b=document.getElementById('adBody'); if(b.scrollWidth>b.clientWidth+1) out.push('body x '+(b.scrollWidth-b.clientWidth));
  document.querySelectorAll('#adBody .a2Rc4, #adBody .a2RcW, #adBody .a2RcM').forEach(R=>{ const rr=R.getBoundingClientRect(); R.querySelectorAll('*').forEach(e=>{ const r=e.getBoundingClientRect(); if(!r.width || !e.offsetParent || e.closest('svg')) return; if(r.right>rr.right+1 || r.left<rr.left-1) out.push((e.className&&e.className.baseVal===undefined?e.className:e.tagName)+' '+Math.round(r.right-rr.right)); }); });
  document.querySelectorAll('#adBody .a2RwR').forEach(r=>{ if(r.scrollWidth>r.clientWidth+1) out.push('row '+((r.querySelector('b')||{}).textContent)+' '+(r.scrollWidth-r.clientWidth)); });
  return [...new Set(out)].slice(0,8); }"""


async def d_page(br, w, h, mode, errs):
    """page() 와 같게 열되, 관리 창을 열기 전에 가짜 rk(mode: wk = 서버 v34 · per = v33 · none = rk 없음)를 시트 답에 붙임"""
    ctx = await br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, has_touch=w < 1000, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
    await ctx.add_init_script("window.HY_FB_LOCAL=true;")
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append("%d %s" % (w, str(e)[:300])))
    await pg.clock.set_fixed_time(NOW)
    if w <= 640: os.environ["HY_ADM_PH"] = "1"
    try: await boot(pg)
    finally: os.environ.pop("HY_ADM_PH", None)
    E = pg.evaluate
    await E(SEED, K); await E(LOGIN("today")); await pg.reload(); await pg.wait_for_timeout(1500)
    await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
    await E(MOCK, K); await E(V33); await E(RKD, mode)
    await E("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); }"); await pg.wait_for_timeout(1500)
    await rec_view(pg, "week")
    return ctx, pg


async def part_D(br):
    print("== part_D · P1-D 📊 기록: 4주 흐름 · 출석 표 · 지난주도 보기 · 📕 → 📌 숙제")
    errs = []
    # ── ① ~ ⑥ · ⑧ 390 휴대폰 · 서버 v34(rk.wk) ──
    ctx, pg = await d_page(br, 390, 844, "wk", errs); E = pg.evaluate
    g = await E(W4); print("   4주", g)
    ok(g and g["h"] == "📈 반 4주 흐름 · 🐬 3반" and g["lb"] == ["11/2주", "11/9주", "11/16주", "이번 주"], "① 4묶음 · 날짜 머리 = 월요일 (11/2 · 11/9 · 11/16 · 이번 주) %s" % (g and g["lb"]))
    ok(g and g["d"] == ["3.4", "3.8", "2.8", "2.2"] and g["a"] == ["84%", "86%", "83%", "86%"], "① 3반 막대 = 들어온 날 평균(월~금) 3.4·3.8·2.8·이번 주 2.2(출석 표 반 평균과 같음) · 선 84·86·83·86%% %s %s" % (g and g["d"], g and g["a"]))
    ok(g and g["r"] == ["41판", "47판", "38판", "24판 · 목까지"] and "지난주보다 정답률 ▲3" in g["sum"] and "들어온 날 (목까지) 2.2일" in g["sum"] and len((g["pts"] or "").split()) == 4, "① 판 수 · 지난주보다 ▲3 · 들어온 날 (목까지) · 선 점 4개 %s | %s" % (g and g["r"], g and g["sum"]))
    t = await E(TB); R = {r["n"]: r for r in t["R"]}
    ok(set(R) == {"아이", "몽글", "뭉치", "별사탕", "콩콩", "토토", "반 평균"}, "② 3반이면 3반 아이만 %s" % list(R))
    ok(R["토토"]["st"].split() == ["G5-6", "6-2"] and R["콩콩"]["st"].split() == ["G5-6", "6-2"] and R["몽글"]["st"].split() == ["G5-6", "5-4"] and R["아이"]["st"].replace("\n", " ") == "지금 Stage",
       "③ 출석 표 「지금 Stage」 G5-6 6-2 (게임 이름으로 맞춘 콩콩 포함) %s" % [(k, R[k]["st"]) for k in ("토토", "콩콩", "몽글")])
    ok(R["토토"]["ac"].split() == ["92%", "▲3"] and R["별사탕"]["ac"].split() == ["84%", "▼5"] and R["콩콩"]["ac"].split() == ["88%", "▲2"] and R["몽글"]["ac"].split() == ["81%", "▲1"] and R["뭉치"]["ac"] == "—" and R["반 평균"]["ac"].split() == ["86%", "▲3"],
       "③ 정답률 옆 지난주보다 ▲3 · ▼5 · ▲2 · ▲1 · 반 평균 ▲3 %s" % [(k, R[k]["ac"]) for k in ("토토", "별사탕", "콩콩", "몽글", "반 평균")])
    ok(not t["last"] and "출석 · 공부 11/23 ~ 11/29" in t["h"] and t["sw"][1][0] == "on" and t["sw"][1][2] == "true" and t["sw"][0][1] == "1" and "▲▼ = 지난주보다" in t["foot"], "④ 이번 주: 「이번 주 ›」 켜짐(› 흐림 · 못 누름) · ‹ = 1 · ▲▼ 설명 %s" % t["sw"])
    ok(await E("()=>{ const i=document.querySelector('#adBody .a2RcW .wkSw .nx'); return i.classList.contains('off') && +getComputedStyle(i).opacity<0.5; }"), "④ 이번 주를 보는 동안 › 흐림")
    ov = await E(OVX); ok(not ov, "⑧ 390 이번 주 옆 넘침 0 %s" % ov)
    await E(SW, ["a", 1]); await pg.wait_for_timeout(300)
    t = await E(TB); R = {r["n"]: r for r in t["R"]}; wd = await E(WD)
    ok(t["last"] and "11/16 ~ 11/22" in t["h"] and t["sw"][0][0].startswith("on") and "지난주" in t["sw"][0][3] and R["아이"]["st"].replace("\n", " ") == "그때 Stage", "④ ‹ 지난주 → 출석 표만 지난주 (노란 테 · 11/16 ~ 11/22 · 그때 Stage) %s" % t["h"])
    ok(R["몽글"]["m"] == "✓✕✓✓✕" and R["뭉치"]["m"] == "✕✕✓✕✕" and R["몽글"]["st"].split() == ["G5-6", "5-3"] and R["몽글"]["ac"] == "80%" and R["토토"]["ac"] == "89%" and R["반 평균"]["m"] == "2.8일" and R["반 평균"]["ac"] == "83%" and "care" not in R["몽글"]["c"],
       "④ 지난주 ✓✕ (요일) · 그 주 끝 Stage · 정답률 · 반 평균 2.8일 83%% %s" % [(k, R[k]["m"], R[k]["st"], R[k]["ac"]) for k in ("몽글", "뭉치", "반 평균")])
    ok("지난주" in t["foot"] and "다 끝난 주" in t["foot"] and await E("()=>!!document.querySelector('#adBody .a2RcW .wkPast')"), "④ 노란 「지난주」 꼬리표 %s" % t["foot"][:60])
    ok(not wd["last"] and "이번 주" in wd["h"] and wd["w"][:2] == ["apple 2명", "banana 2명"], "④ 많이 틀린 단어 카드는 그대로 이번 주 (카드마다 따로) %s" % wd)
    await E(SW, ["w", 1]); await pg.wait_for_timeout(300); wd = await E(WD)
    ok(wd["last"] and "11/16 ~ 11/22" in wd["h"] and wd["w"] == ["because 2명", "tomorrow 2명", "borrow 1명", "enough 1명", "library 1명", "thirsty 1명"], "④ 단어 ‹ 지난주 → because 2 · tomorrow 2 · borrow · enough · library · thirsty %s" % wd["w"])
    ok(wd["hw"] == wd["bt"] == "because,tomorrow,borrow,enough,library,thirsty", "⑥ 📌 숙제 · 🏫 배틀 단추 = 고른 주의 단어 %s" % wd["hw"])
    ov = await E(OVX); ok(not ov, "⑧ 390 지난주 옆 넘침 0 %s" % ov)
    await E(SW, ["a", 2]); await pg.wait_for_timeout(250); await E(SW, ["a", 3]); await pg.wait_for_timeout(250)
    t = await E(TB); R = {r["n"]: r for r in t["R"]}
    ok("11/2 ~ 11/8" in t["h"] and "3주 전" in t["sw"][0][3] and t["sw"][0][2] == "true" and t["sw"][0][1] == "3" and "end" in t["sw"][0][0] and R["토토"]["m"] == "✓✓✓✕✕" and R["반 평균"]["m"] == "3.4일" and R["반 평균"]["ac"] == "84%",
       "⑤ ‹ 를 또 누르면 2주 전 · 3주 전(‹ 흐림 · 더 안 감) · 3주 전 반 평균 3.4일 84%% %s" % [t["h"], t["sw"][0]])
    await E(SW, ["a", 3]); await pg.wait_for_timeout(200); ok("11/2 ~ 11/8" in (await E(TB))["h"], "⑤ 3주 전에서 ‹ 를 또 눌러도 그대로")
    await E(SW, ["a", 0]); await pg.wait_for_timeout(250); t = await E(TB)
    ok(not t["last"] and "11/23 ~ 11/29" in t["h"] and t["sw"][1][0] == "on", "⑤ 「이번 주 ›」 → 이번 주")
    # ② 4반 칩 · ③ rk 줄 없는 아이 = /hy/now d (P1-C)
    await E(NOWD, True); await E(CHIP, "t2"); await pg.wait_for_timeout(400)
    t = await E(TB); R = {r["n"]: r for r in t["R"]}; g = await E(W4)
    ok(set(R) == {"아이", "젤리", "쿠키", "마루", "포포", "방울", "반 평균"} and g["h"] == "📈 반 4주 흐름 · 🦊 4반", "② 4반이면 4반 아이만 · 4주 흐름 제목 %s" % list(R))
    ok(R["마루"]["st"].split() == ["G3-4", "2-5"] and R["쿠키"]["st"].split() == ["G3-4", "3-4"] and R["포포"]["st"] == "—", "③ rk 줄 없는 아이(마루) = /hy/now d · 없으면 — %s" % [(k, R[k]["st"]) for k in ("마루", "쿠키", "포포")])
    ok(R["젤리"]["st"].split("\n")[-1] == "15" and await E("()=>{ const s=[...document.querySelectorAll('#adBody .a2RcW .a2RwR')].find(r=>/젤리/.test(r.textContent)).querySelector('.stg small'); return s.scrollWidth>s.clientWidth && getComputedStyle(s).textOverflow==='ellipsis'; }"),
       "③ 긴 책 이름(중등 voca 1)은 … 으로 줄임 · 번호 15 %s" % R["젤리"]["st"])
    ov = await E(OVX); ok(not ov, "⑧ 390 4반 옆 넘침 0 %s" % ov)
    await E(CHIP, "t1"); await pg.wait_for_timeout(300)
    # ⑥ 📌 이 단어로 숙제 → 숙제·시험 탭 (P1-F 전) · 🏫 배틀 → 보이는 단어
    await E("()=>document.querySelector('#adBody .a2RcM [data-ad=weakBt]').click()"); await pg.wait_for_timeout(500)
    v = await E("()=>[(document.getElementById('adBtWords')||{}).value||'', sessionStorage.getItem('hyeng_admin_tab')]")
    ok(v[1] == "now" and v[0].startswith("because, tomorrow"), "⑥ 🏫 이 단어로 배틀 → ⚔️ 수업 배틀 단어 칸 = 카드에 보이는 지난주 단어 %s" % v)
    await rec_view(pg, "week")
    ok((await E(WD))["last"], "⑥ 수업 탭에 갔다 와도 단어 카드는 고른 주 그대로")
    await E("()=>document.querySelector('#adBody .a2RcM [data-ad=wkHw]').click()"); await pg.wait_for_timeout(500)
    ok(await E("()=>sessionStorage.getItem('hyeng_admin_tab')") == "work", "⑥ 📌 이 단어로 숙제 → 📝 숙제·시험 (P1-F 가 한 장으로 바꿀 자리)")
    await ctx.close()
    # ── ⑦ 서버 v33 (rk.per 만) · rk 없음 ──
    ctx, pg = await d_page(br, 390, 844, "per", errs); E = pg.evaluate
    g = await E(W4); t = await E(TB); wd = await E(WD)
    ok(g and g["h"] == "📈 반 2주 흐름 · 🐬 3반" and g["lb"] == ["11/16주", "이번 주"] and g["d"] == ["2.8", "2.2"] and g["a"] == ["83%", "86%"] and "▲3" in g["sum"], "⑦ v33: 2묶음 (11/16주 · 이번 주) · 2.8 · 2.2 · 83·86%% · ▲3 %s" % g)
    ok(wd["sw"] == 0 and len(t["sw"]) == 2, "⑦ v33: 단어 카드 주 바꾸기 없음 · 출석 표는 있음")
    await E(SW, ["a", 1]); await pg.wait_for_timeout(300); t = await E(TB); R = {r["n"]: r for r in t["R"]}
    ok(t["last"] and t["sw"][0][2] == "true" and "end" in t["sw"][0][0] and R["몽글"]["m"] == "3일" and R["반 평균"]["m"] == "2.8일" and R["반 평균"]["ac"] == "83%" and R["아이"]["m"] == "들어온 날", "⑦ v33: ‹ 는 지난주에서 멈춤 · 들어온 날 수 · 반 평균 2.8일 83%% %s" % t["sw"][0])
    tx = await E("()=>document.querySelector('#adBody .a2RcV[data-rv=week]').innerText")
    ok(not re.search(r"v\d\d", tx) and "서버" not in tx, "⑦ v33: 「서버를 v34」 같은 글 없음")
    ov = await E(OVX); ok(not ov, "⑦ 390 v33 옆 넘침 0 %s" % ov)
    await ctx.close()
    ctx, pg = await d_page(br, 390, 844, "none", errs); E = pg.evaluate
    t = await E(TB); R = {r["n"]: r for r in t["R"]}
    ok(not await E("()=>document.querySelectorAll('#adBody .a2Rc4, #adBody .wkSw').length") and R["토토"]["ac"] == "92%" and R["토토"]["st"] == "—" and "▲▼" not in t["foot"], "⑦ rk 없음(예전 서버 · 아직 못 받음): 4주 카드 · 주 바꾸기 · ▲▼ 없이 예전 표 %s" % R["토토"])
    await ctx.close()
    # ── ⑧ 820 · 1366: 4주 카드는 가로 다 · 출석 표 · 단어 카드 나란히 ──
    for w, h in ((820, 1180), (1366, 900)):
        ctx, pg = await d_page(br, w, h, "wk", errs); E = pg.evaluate
        L = await E("()=>{ const r=s=>document.querySelector('#adBody '+s).getBoundingClientRect(); const a=r('.a2Rc4'), b=r('.a2RcW'), c=r('.a2RcM'); return [Math.round(a.left), Math.round(a.right), Math.round(b.left), Math.round(c.right), Math.round(b.top), Math.round(c.top), Math.round(b.right), Math.round(c.left)]; }")
        ok(abs(L[0] - L[2]) <= 1 and abs(L[1] - L[3]) <= 1 and abs(L[4] - L[5]) <= 1 and L[6] < L[7], "⑧ %d: 4주 카드 가로 다 · 출석 표 | 단어 카드 나란히 %s" % (w, L))
        ov = await E(OVX); ok(not ov, "⑧ %d 넘침 0 %s" % (w, ov))
        g = await E(W4); ok(g and g["d"] == ["3.4", "3.8", "2.8", "2.2"], "⑧ %d 4주 막대 같음" % w)
        await pg.screenshot(path=OUT + "adm753_d_%d.png" % w)
        await E(SW, ["a", 1]); await E(SW, ["w", 1]); await pg.wait_for_timeout(300)
        ov = await E(OVX); ok(not ov, "⑧ %d 지난주 넘침 0 %s" % (w, ov))
        await pg.screenshot(path=OUT + "adm753_d_%d_last.png" % w)
        await ctx.close()
    e = real_errs(errs); ok(not e, "part_D 페이지 오류 없음 %s" % e[:3])
    import subprocess   # ⑨ 서버 쪽: Code.gs rstat_ 의 rk.wk(4주) · learn_ 의 gramT(반별 문법) — 노드 가짜 시트 시험
    g = subprocess.run(["node", os.path.join(os.path.dirname(os.path.abspath(__file__)), "gs_rstat753.js")], capture_output=True, text=True, timeout=120)
    last = [ln for ln in (g.stdout + g.stderr).splitlines() if ln.strip()][-1:] or [""]
    ok(g.returncode == 0 and last[0].startswith("ALL OK"), "⑨ Code.gs rk.wk · learn.gramT (gs_rstat753.js) %s" % last[0][:60])



# ───────────── part_E — P1-E ⚔️ 수업: ⭐ 저장한 범위 칩 · ● 진행 중 띠 · 🔁 최근 수업 다시 (시안 P1-3 2차) ─────────────
#  ① ⭐ 범위: 처음엔 「＋ 지금 범위 저장」만 · G5-6 6단원 저장 → /hy/roster/rng 한 줄 {nm 'G5-6 6단원', set, f, t, at} · 칩 노랑(지금 범위) · 같은 범위 또 저장 = 안 늘어남
#     G3-4 2단원으로 바꿔 저장 → 칩 2개(2단원 노랑) · 6단원 칩 누르면 adNowSet/From/To · 📚 오늘 단어 줄 · 배틀 칸까지 6단원
#  ② 다른 탭(같은 HY_FB_LOCAL)의 관리 화면에도 칩 2개 · 그 탭에서 저장한 것도 이 탭에 바로 · 꾹 = 빼기(눌러도 시작 안 함) → ↩️ 되돌리기 → 다시 · 8개면 「＋」 대신 안내
#  ③ ● 진행 중 띠: 「진행 중 · 4:14 남음 · 🏫 교실 배틀 · 방 4321 · 들어온 아이 3 / 🐬 3반 5」 접힘(카드 없음) → 누르면 카드(아이 3 · 😴 2명) · 7명이면 3 + 「＋ 4명」 → 7
#     ■ 끝내기 한 번 = 안 끝남(cmd 없음 · 빨강 「한 번 더」) · 두 번 = cmd end
#  ④ 🟢 띠 칩(P1-C HyNowT.cls): 「⚔️ 수업 중 · 4:14 남음」 · 🏠 오늘 탭으로 옮겨도 방 소식을 계속 들음(남은 시간이 바뀜) · 방이 없어지면 빈 글
#  ⑤ 🔁 최근 수업 다시: 놀이 그림 바로 밑 · 3장(어제 · 3일 전 · 지난주) · 누르면 Battle.host 에 그 설정 그대로(set · from · to · dur · cls)
#  ⑥ 390 · 820 · 1366 옆 넘침 0 (띠 접힘 · 펼침 · 칩 · 최근) · 사진 adm753_e_*.png
E_RNG = "()=>{ const R=(HyBoss.R||{}).rng||{}; return Object.keys(R).filter(k=>R[k]).map(k=>Object.assign({id:k}, R[k])).sort((a,b)=>a.at-b.at); }"
E_CHIPS = "()=>({c:[...document.querySelectorAll('#a3Rg .a3RgC:not(.add)')].map(b=>[b.textContent.trim(), b.classList.contains('on')]), add:!!document.querySelector('#a3Rg .a3RgC.add'), full:!!document.querySelector('#a3Rg .a3RgF')})"
E_PICK = """async ([set, g])=>{ const s=document.getElementById('adNowSet'); if(s.value!==set){ s.value=set; s.dispatchEvent(new Event('change')); await new Promise(z=>setTimeout(z,200)); }
  const b=[...document.querySelectorAll('#a3Sh .stgGB')].find(x=>x.textContent.trim()===g); b.click(); await new Promise(z=>setTimeout(z,300));
  return [s.value, document.getElementById('adNowFrom').value, document.getElementById('adNowTo').value]; }"""
E_NOW = "()=>({s:adNowSet.value, f:adNowFrom.value, t:adNowTo.value, sum:(document.getElementById('a2ScSum')||{}).textContent||'', bt:[adBtSet.value, adBtFrom.value, adBtTo.value]})"
E_ROOM = """(n)=>{ const now=Date.now(), N=['토토','콩콩','별사탕','젤리','쿠키','마루','포포'].slice(0, n), p={}; N.forEach((x,i)=>{ p['a'+i]={n:x, sc:1200-i*100, at:now}; });
  return Promise.all([FB.set('/hy/roster/live/4321', {k:'battle', lbl:'G5-6 Stage 6', cls:'t1', at:now-60000, s:'run'}), FB.set('/battle/4321', {st:{s:'run', t0:now-46000}, cfg:{dur:300, cls:'t1'}, p})]); }"""
E_OVX = """()=>{ const out=[], sc=document.querySelector('#shAdmin .sheetIn'), b=document.getElementById('adBody'); if(sc && sc.scrollWidth>sc.clientWidth+1) out.push('sheet x '+(sc.scrollWidth-sc.clientWidth));
  if(b.scrollWidth>b.clientWidth+1) out.push('body x '+(b.scrollWidth-b.clientWidth)); if(document.documentElement.scrollWidth>innerWidth) out.push('page x');
  const br=b.getBoundingClientRect(); document.querySelectorAll('#adBody .rmBd, #adBody .rmBd > *, #adBody .adRm, #adBody .a3RgC, #adBody .a3Re .adFavC').forEach(e=>{ const r=e.getBoundingClientRect(); if(r.width && (r.right>br.right+1 || r.left<br.left-1)) out.push((e.className||e.tagName)+' '+Math.round(r.left)+'~'+Math.round(r.right)); });
  document.querySelectorAll('#adBody .rmBar').forEach(e=>{ if(e.scrollWidth>e.clientWidth+1) out.push('rmBar in '+(e.scrollWidth-e.clientWidth)); }); return out.slice(0,8); }"""
E_RECENT = """()=>{ const now=Date.now(); localStorage.setItem('hyeng_admin_recent', JSON.stringify([
  {k:'bt', nm:'🏫 G5-6 Stage 6 5분 · 🐬 3반', o:{set:'g56', from:5, to:5, words:[], dur:300, team:false, mode:'score', goal:0, qt:['mean'], lvl:'exam', lbl:'G5-6 Stage 6', cls:'t1', fun:true}, at:now-86400e3},
  {k:'rd', nm:'⚔️ G3-4 · 초원 수호자', o:{b:'g34', w:[], bi:0, hp:900, cls:'all'}, at:now-3*86400e3},
  {k:'rr', nm:'🏃 초등 달리기 3분', o:{kind:'run', rset:'elem', diff:'normal', dur:180, mode:'score', set:'elem', words:[], lbl:'달리기 · 초등', cls:'all'}, at:now-8*86400e3}])); }"""
CHIPN = "()=>{ try{ return typeof HyNowT!=='undefined' && HyNowT && typeof HyNowT.cls==='function' ? HyNowT.cls() : null; }catch(e){ return 'ERR '+e; } }"


async def e_open(ctx, w, errs, tab="now"):
    pg = await ctx.new_page(); pg.on("pageerror", lambda e: errs.append("%d %s" % (w, str(e)[:300])))
    await pg.clock.set_fixed_time(NOW)
    if w <= 640: os.environ["HY_ADM_PH"] = "1"
    try: await boot(pg)
    finally: os.environ.pop("HY_ADM_PH", None)
    E = pg.evaluate
    await E(LOGIN(tab)); await pg.reload(); await pg.wait_for_timeout(1500)
    await E("()=>{ const b=document.getElementById('btnNewsOk'); if(b) b.click(); }")
    await E(MOCK, K); await E(V33)
    await E("()=>{ if(typeof HyNowT==='undefined') window.HyNowT={band(){ window._bn=(window._bn||0)+1; }}; }")   # P1-C 를 합치기 전(이 가지) = 🟢 띠 대역 · 합친 뒤에는 진짜 HyNowT 그대로
    await E("()=>{ document.querySelectorAll('.sheet.on').forEach(s=>s.classList.remove('on')); Admin.open(); }"); await pg.wait_for_timeout(1200)
    await E(GO, tab); await pg.wait_for_timeout(900)
    return pg


async def part_E(br):
    errs = []
    for w, h in ((390, 844), (820, 1180), (1366, 900)):
        ctx = await br.new_context(viewport={"width": w, "height": h}, device_scale_factor=1, has_touch=w < 1000, service_workers="block", locale="ko-KR", timezone_id="Asia/Seoul")
        await ctx.add_init_script("window.HY_FB_LOCAL=true;")
        seed = await ctx.new_page(); await seed.clock.set_fixed_time(NOW)
        if w <= 640: os.environ["HY_ADM_PH"] = "1"   # 휴대폰 모양(아래 탭 5개) — boot 가 hyeng_admin_ph=0 을 쓰지 않게
        try: await boot(seed)
        finally: os.environ.pop("HY_ADM_PH", None)
        await seed.evaluate(SEED, K); await seed.evaluate(E_RECENT); await seed.close()
        pg = await e_open(ctx, w, errs); E = pg.evaluate
        if w == 390:
            # ── ① ⭐ 범위 저장 · 칩 · 누르면 오늘 단어 ──
            c = await E(E_CHIPS); ok(c["c"] == [] and c["add"] and not c["full"], "① 처음: ⭐ 칩 없음 · 「＋ 지금 범위 저장」 %s" % c)
            r6 = await E(E_PICK, ["g56", "6"]); await pg.click('#a3Rg [data-ad="rngSave"]'); await pg.wait_for_timeout(600)
            R = await E(E_RNG)
            ok(len(R) == 1 and R[0]["nm"] == "G5-6 6단원" and [R[0]["set"], str(R[0]["f"]), str(R[0]["t"])] == r6 and R[0].get("at") and len(json.dumps({k: v for k, v in R[0].items() if k != "id"}, ensure_ascii=False).encode()) <= 80,
               "① 저장 → /hy/roster/rng 한 줄 %s (%dB)" % (R, len(json.dumps({k: v for k, v in (R[0] if R else {}).items() if k != "id"}, ensure_ascii=False).encode())))
            c = await E(E_CHIPS); ok(c["c"] == [["⭐ G5-6 6단원", True]], "① 칩 1개 · 지금 범위라 노랑 %s" % c)
            await pg.click('#a3Rg [data-ad="rngSave"]'); await pg.wait_for_timeout(500)
            ok(len(await E(E_RNG)) == 1 and "이미" in await E("()=>document.getElementById('adMsg').textContent"), "① 같은 범위 또 저장 = 안 늘어남 · 「이미 저장한 범위」")
            r2 = await E(E_PICK, ["elem", "2"]); await pg.click('#a3Rg [data-ad="rngSave"]'); await pg.wait_for_timeout(600)
            c = await E(E_CHIPS); ok(dict(c["c"]) == {"⭐ G5-6 6단원": False, "⭐ G3-4 2단원": True}, "① G3-4 2단원 저장 → 칩 2개 · 2단원 노랑 %s" % c)   # 시각이 멈춰 있어 at 이 같음 → 칩 순서는 안 봄
            await pg.click('#a3Rg .a3RgC:not(.add):has-text("G5-6 6단원")'); await pg.wait_for_timeout(600)
            n = await E(E_NOW); c = await E(E_CHIPS)
            ok([n["s"], n["f"], n["t"]] == r6 and n["bt"] == r6 and "G5-6" in n["sum"] and "6단원" in n["sum"] and dict(c["c"]) == {"⭐ G5-6 6단원": True, "⭐ G3-4 2단원": False},
               "① 6단원 칩 누르면 adNowSet/From/To · 📚 줄 · 배틀 칸 = 6단원 %s %s" % (n, c["c"]))
            ok(await E("()=>document.getElementById('a3Sh').classList.contains('on')") is False, "① 칩은 창을 안 열고 바로 바꿈")
            # ── ② 다른 탭 · 꾹 = 빼기 · 되돌리기 · 8개 ──
            p2 = await e_open(ctx, w, errs)
            c2 = await p2.evaluate(E_CHIPS); ok(sorted(x[0] for x in c2["c"]) == ["⭐ G3-4 2단원", "⭐ G5-6 6단원"], "② 다른 탭 관리 화면에도 칩 2개 %s" % c2)
            await p2.evaluate(E_PICK, ["g56", "9"]); await p2.click('#a3Rg [data-ad="rngSave"]'); await p2.wait_for_timeout(800)
            c = await E(E_CHIPS); ok(sorted(x[0] for x in c["c"]) == ["⭐ G3-4 2단원", "⭐ G5-6 6단원", "⭐ G5-6 9단원"], "② 그 탭에서 저장한 칩이 이 탭에 바로 %s" % c["c"])   # 시각이 멈춰 있어 at 이 같음 → 순서는 안 봄
            await p2.close()
            a2 = [x["at"] for x in await E(E_RNG) if x["nm"] == "G3-4 2단원"][0]
            b = await pg.query_selector('#a3Rg .a3RgC:not(.add):has-text("G3-4 2단원")'); bb = await b.bounding_box()
            await pg.mouse.move(bb["x"] + bb["width"] / 2, bb["y"] + bb["height"] / 2); await pg.mouse.down(); await pg.wait_for_timeout(750); await pg.mouse.up(); await pg.wait_for_timeout(600)
            n2 = await E(E_NOW); R = await E(E_RNG); c = await E(E_CHIPS)
            ok(sorted(x["nm"] for x in R) == ["G5-6 6단원", "G5-6 9단원"] and sorted(x[0] for x in c["c"]) == ["⭐ G5-6 6단원", "⭐ G5-6 9단원"] and [n2["s"], n2["f"], n2["t"]] == r6,
               "② 꾹 = G3-4 2단원 빼기 (꾹 뒤 손을 떼도 범위 안 바뀜) %s" % [x["nm"] for x in R])
            u = await E("()=>{ const b=document.querySelector('#adMsg [data-ad=undo]'); if(b) b.click(); return !!b; }"); await pg.wait_for_timeout(600)
            R = await E(E_RNG); ok(u and sorted(x["nm"] for x in R) == ["G3-4 2단원", "G5-6 6단원", "G5-6 9단원"] and [x["at"] for x in R if x["nm"] == "G3-4 2단원"] == [a2],
               "② ↩️ 되돌리기 → 다시 3개 · 저장한 때(at) 그대로 %s" % [x["nm"] for x in R])
            await E("()=>{ for(let i=0;i<5;i++) FB.set('/hy/roster/rng/z'+i, {nm:'초등 Stage '+(i+1), set:'elem', f:i, t:i, at:Date.now()+i}); }"); await pg.wait_for_timeout(700)
            c = await E(E_CHIPS); ok(len(c["c"]) == 8 and not c["add"] and c["full"], "② 8개면 「＋ 지금 범위 저장」 대신 「8개 다 찼어요」 %d" % len(c["c"]))
            await E("()=>{ for(let i=0;i<5;i++) FB.set('/hy/roster/rng/z'+i, null); }"); await pg.wait_for_timeout(500)
        # ── ③ ● 진행 중 띠 ──
        await E(E_ROOM, 3); await pg.wait_for_timeout(1600)
        t = await E("()=>{ const b=document.querySelector('#adRemote .rmBar'); return b ? b.innerText.replace(/\\s+/g,' ') : ''; }")
        ok(all(x in t for x in ("진행 중", "4:14 남음", "교실 배틀 · 방 4321", "들어온 아이 3 / 🐬 3반 5")) and not await E("()=>!!document.querySelector('#adRemote .adRm')"),
           "③ %d 띠로 접힘 %s" % (w, t))
        if w == 390:
            ph = await E("()=>{ const b=document.querySelector('#adRemote .rmBar'), m=document.querySelector('#adRemote .rmMain'); const r=b.getBoundingClientRect(), q=m.getBoundingClientRect(); return [Math.round(r.height), Math.round(q.left-r.right), m.textContent]; }")
            ok(ph[0] >= 52 and ph[1] >= 0 and "끝내기" in ph[2], "③ 휴대폰: 세 줄 띠 + 오른쪽 ■ 끝내기 %s" % ph)
        await pg.screenshot(path=OUT + "adm753_e_%d.png" % w)
        ov = await E(E_OVX); ok(not ov, "⑥ %d 넘침 0 (접힘) %s" % (w, ov))
        await pg.click('#adRemote [data-ad="rmOpen"]'); await pg.wait_for_timeout(400)
        k = await E("()=>({k:[...document.querySelectorAll('#adRemote .adRm .rmK')].map(b=>b.textContent), miss:(document.querySelector('#adRemote .adRmMiss')||{}).textContent||'', ch:document.querySelector('#adRemote .rmBar .ch').textContent})")
        ok(len(k["k"]) == 3 and "2명: 몽글 · 뭉치" in k["miss"] and k["ch"] == "▴", "③ %d 누르면 카드 (아이 3 · 😴 2명) %s" % (w, k))
        await E(E_ROOM, 7); await pg.wait_for_timeout(1300)
        k = await E("()=>[document.querySelectorAll('#adRemote .adRm .rmK').length, (document.querySelector('#adRemote [data-ad=rmAll]')||{}).textContent||'']")
        ok(k == [3, "＋ 4명"], "③ 7명 → 3 + 「＋ 4명」 %s" % k)
        await pg.click('#adRemote [data-ad="rmAll"]'); await pg.wait_for_timeout(300)
        ok(await E("()=>document.querySelectorAll('#adRemote .adRm .rmK').length") == 7, "③ 「＋ 4명」 → 7명 모두")
        await pg.screenshot(path=OUT + "adm753_e_%d_open.png" % w)
        ov = await E(E_OVX); ok(not ov, "⑥ %d 넘침 0 (펼침 · 7명) %s" % (w, ov))
        if w == 390:
            # ── ⑤ 🔁 최근 수업 다시 (아래로 내려 사진) ──
            r = await E("()=>{ const f=document.getElementById('adFav'), p=f && f.previousElementSibling; return {after:!!(p && p.classList.contains('a3G')), n:document.querySelectorAll('#adFav .a3Re .adFavC').length, t:[...document.querySelectorAll('#adFav .adFavC small')].map(e=>e.textContent), h:(document.querySelector('#adFav .a3ReH')||{}).textContent||''}; }")
            ok(r["after"] and r["n"] == 3 and r["t"] == ["어제", "3일 전", "지난주"] and "최근 수업 다시" in r["h"], "⑤ 🔁 최근 수업 다시 = 놀이 그림 바로 밑 · 3장 %s" % r)
            await E("()=>document.getElementById('adFav').scrollIntoView({block:'center'})"); await pg.wait_for_timeout(300)
            await pg.screenshot(path=OUT + "adm753_e_390_recent.png")
            # ── ④ 🟢 띠 칩 ──
            c = await E(CHIPN); ok(c is not None and "⚔️" in c and "4:14 남음" in c and 'class="cl' in c and "수업 중" in c and '<span class="lg">' in c, "④ 🟢 띠 칩 「⚔️ 수업 중 · 4:14 남음」 %s" % c)
            await E(GO, "today"); await pg.wait_for_timeout(1500)
            await E("()=>FB.update('/battle/4321/st', {t0:Date.now()-100000})"); await pg.wait_for_timeout(1600)
            c = await E(CHIPN); ok(c and "3:20 남음" in c, "④ 🏠 오늘 탭에서도 방 소식을 들음 → 3:20 남음 %s" % c)
            bn = await E("()=>{ const b=document.getElementById('adNowB'); return b ? (b.innerText||'') : (window._bn|0); }")
            ok((isinstance(bn, int) and bn >= 1) or (isinstance(bn, str) and "3:20" in bn), "④ 띠 다시 그림(1초마다) %s" % bn)
            await E(GO, "now"); await pg.wait_for_timeout(900)
            # ■ 끝내기: 한 번 = 안 끝남 · 두 번 = cmd
            await pg.click('#adRemote .rmBd [data-ad="rmCmd"][data-c="end"]'); await pg.wait_for_timeout(300)
            r = await E("()=>[!!((HyBoss.R.live||{})['4321']||{}).cmd, document.querySelector('#adRemote .rmBd .rmMain').className, document.querySelector('#adRemote .rmBd .rmMain').textContent]")
            ok(not r[0] and "armed" in r[1] and "한 번 더" in r[2], "③ ■ 끝내기 한 번 = 안 끝남 · 빨강 「한 번 더」 %s" % r)
            await pg.click('#adRemote .rmBd [data-ad="rmCmd"][data-c="end"]'); await pg.wait_for_timeout(500)
            ok(await E("()=>(((HyBoss.R.live||{})['4321']||{}).cmd||{}).c") == "end", "③ 두 번 = 끝내기 명령(cmd end)")
            await E("()=>FB.set('/hy/roster/live/4321', null)"); await pg.wait_for_timeout(900)
            ok(await E(CHIPN) == "" and not await E("()=>!!document.querySelector('#adRemote .rmBar')"), "④ 방이 없어지면 칩 · 띠 없음")
            # ⑤ 누르면 그 설정 그대로 방
            await E("()=>{ window._bh=[]; Battle.host=(o,r)=>{ window._bh.push(JSON.parse(JSON.stringify(o))); }; Raid.host=()=>{}; }")
            await pg.click('#adFav .adFavC:not(.fav) [data-ad="favGo"] >> nth=0'); await pg.wait_for_timeout(900)
            o = await E("()=>window._bh[0]||null")
            ok(o is not None and [o.get("set"), o.get("from"), o.get("to"), o.get("dur"), o.get("cls"), o.get("mode")] == ["g56", 5, 5, 300, "t1", "score"], "⑤ 🔁 누르면 Battle.host 에 그 설정 그대로 %s" % (o and {k: o.get(k) for k in ("set", "from", "to", "dur", "cls", "mode")}))
        await ctx.close()
    e = real_errs(errs); ok(not e, "part_E 페이지 오류 없음 %s" % e[:3])


PARTS = []
PARTS.append(part_D)   # P1-D
PARTS.append(part_E)   # P1-E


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
