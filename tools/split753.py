#!/usr/bin/env python3
"""(v753) 0-2 index.html 나누기 도구 — 코드 덩어리를 js/<묶음>.js 로, 그 묶음만 쓰는 CSS 규칙을 css/<묶음>.css 로 옮긴다.

  python3 tools/split753.py                 → 미리 보기(아무것도 안 고침): 묶음마다 찾은 덩어리 줄 · 크기 · 옮길 CSS 규칙 · 다 옮기면 index.html 크기
  python3 tools/split753.py --apply admin   → 그 묶음을 진짜로 옮김 (여러 개: --apply admin,paper)
  python3 tools/split753.py --root=DIR      → 다른 폴더(시험용 복사본)에서
  끝나면 꼭: python3 tools/swhash.py  (MODH → sw.js HASH 차례로 고침) · python3 tools/modcheck.py

줄 번호 대신 이름표로 찾는다 — 다른 단계 계획이 줄 번호를 쓰고, 줄은 계속 밀리므로.
  덩어리 = {"start": 줄 첫머리 글(유일해야 함), "until": 다음 문장 첫머리 글(이 앞까지 · 없으면 start 문장 하나)}
  start 바로 위에 붙은 주석 줄(빈 줄 없이)도 같이 옮긴다. until 바로 위 주석은 until 몫이라 남긴다.
  "stub": 덩어리를 뺀 자리에 남길 대역(var 로) — 「var X = HYMOD.stub("묶음","X",{바로 읽는 값},["받고 다시 부를 메서드"])」 꼴.
    대역에 나온 이름(var X)은 옮긴 파일에서 const/let → var 로 바꿈(var 는 다른 스크립트에서 다시 선언해도 오류가 안 남).
옮긴 파일: 첫 줄 "use strict" · 나중 받기(lazy) 묶음은 끝에 HYMOD.ran("묶음") (다 돌았다는 표시 — 중간에 오류가 나면 안 불림 → 카드).
CSS = 그 묶음 JS 에만 나오는 class/id 로 된 규칙만(쉼표로 나뉜 선택자 하나하나가 그 묶음 이름을 하나는 가져야 함).
  옮긴 규칙의 url(assets/…) 는 url(../assets/…) 로(css/ 파일 자리 기준 — HYMOD.put 이 넣을 때 절대 주소로 바꿈).
  첫 화면 코드(index.html 의 나머지 · 같이 받는 스크립트) · 다른 묶음에도 나오는 이름 · "ab"+x 처럼 만들어 붙이는 이름의 앞부분과 맞는 이름은 안 옮김.
  :not(…) 안 이름은 안 셈 · :is/:where 가 있으면 안 옮김. @media 안 규칙은 같은 @media 로 감쌈.
  순서 지킴(0-2c): 옮긴 CSS 는 메인 <style> 보다 뒤에 들어감 → 원래 뒤에 있던 같은 세기 · 같은 갈래 속성 규칙(남는 것 · 다른 묶음)이
    한 요소에 같이 걸릴 수 있으면(Cooc 짐작) 그 규칙은 안 옮김. 짐작이 놓친 것은 묶음의 "css_keep": ["선택자", …] 로 제자리에 둠.
같은 도구를 다시 돌려도 결과가 같음(이미 옮긴 덩어리는 옮긴 파일에서 찾아 건너뜀 · 이번에 옮긴 코드가 없는 묶음은 CSS 도 그대로).
index.html 의 /* MODS:start */ … /* MODS:end */ (HY_MODS = 나중 받기 묶음 표)도 이 도구가 씀."""
import os, re, sys, json, gzip, subprocess, shutil, bisect
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import jsscan

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

# ── 묶음 표 ──────────────────────────────────────────────────────────────
# load: "lazy" = 필요할 때 HYMOD.need 로 받음(HY_MODS 에 들어감) · "with" = index.html 이 <script src> 로 같이 받음(HY_MODS 에 안 들어감)
# 아래 덩어리 이름표는 계획(stages/P0a.json 0-2b~0-2d)을 v753 가지에서 찾아 맞춘 초안이다. 「stub」은 각 단계 담당이 채움.
GROUPS = {
    "words": {"load": "with", "js": "js/words.js", "css": None,
              "tail": "try{ HY_BOOT.mark('words'); }catch(e){}",
              "blocks": [
                  {"start": "const WORD_BANK = [", "until": "const CONFUSION_GROUPS = ["},
                  {"start": "const COURSE = {", "until": "const EmojiFix = (function(){"},
                  {"start": "const DEX_BASE = WORD_BANK.filter", "until": "const Dex = (function(){"},
              ]},
    # (0-2c) 문법·생활영어 화면 — 카드 그리기 도구(GramCard)는 첫 화면에 남김(Daily 30 문법 노트·생활영어 문제도 씀) · 대역 메서드는 받은 뒤 진짜를 부름
    "gramui": {"load": "lazy", "js": "js/gramui.js", "css": "css/gramui.css", "deps": [],
               "blocks": [
                   {"start": "const GramUI = {",
                    "stub": '/* (v753) 📦 문법 화면(GramUI)은 js/gramui.js — 처음 열 때 받음(tools/split753.py 대역) · 카드 그리기는 첫 화면 GramCard */\n'
                            'var GramUI = HYMOD.stub("gramui", "GramUI", {mode:null, key(){}, ruleCard:(c, big, disc)=>GramCard.ruleCard(c, big, disc), shuf:a=>GramCard.shuf(a)}, ["click", "start", "note"]);'},
                   {"start": "const LifeUI = {",
                    "stub": '/* (v753) 📦 생활영어 화면(LifeUI)도 js/gramui.js (Life 자료·문제 만들기는 첫 화면) */\n'
                            'var LifeUI = HYMOD.stub("gramui", "LifeUI", {}, ["click", "start"]);'},
               ]},
    # (0-2c) 시험지 — 몸(gmMis)은 첫 화면 Gram.mis · 숙제 쪽지(HyHW.slip)는 먼저 HYMOD.need("paper")
    "paper": {"load": "lazy", "js": "js/paper.js", "css": "css/paper.css", "deps": [],
              "blocks": [
                  {"start": "const Paper = {", "until": "const HyExam = {",
                   "stub": '/* (v753) 📦 🖨 시험지(Paper)는 js/paper.js — 관리 화면에서 열 때 받음(tools/split753.py 대역) · 닫기는 아무것도 안 함(안 열렸음) */\n'
                           'var Paper = HYMOD.stub("paper", "Paper", {close(){}, gmMis:(g, used)=>Gram.mis(g, used)}, ["open", "fit", "lightBtn", "printLabel", "pdfMode", "pdf", "print", "pdfShare", "pdfOpen", "pdfDl", "toggleLight", "pdfPlain", "pdfStop"]);'},
              ]},
    # (0-2d) 수업 게임 — 레이드 · 교실 배틀 · 파티 보드 · TV 중계 · 깃발·달리기 레이스 · 입장 창(RaidJoin). 주간 보스(WeekBoss)는 첫 화면에 남고 open() 이 먼저 받음.
    #   대역 = 첫 화면이 바로 읽는 값(「지금 수업 게임 중인가」 role·room·o·cfg·R = null · 그리기 반복의 RunRace.frame · Raid.esc = hyEsc)
    #   + 들어가는 메서드(RaidJoin.open · Board.setup · Battle.join… = 받고 다시 부름) + 주간 보스 화면 그림(RaidStage · BossLive — WeekBoss.open 이 먼저 받으므로 받기 전엔 아무것도 안 함)
    #   + 계획 표의 빈 대역(Cls · Lob4 · TvCast · TvRoom · LiveRoom — 첫 화면이 부르면 modcheck 가 멤버를 맞추라고 알려 줌)
    #   [data-wbrk](주간 보스 전체 순위 펼치기) 누르기는 주간 보스 몫이라 첫 화면에 남김(until).
    "cls": {"load": "lazy", "js": "js/class.js", "css": "css/class.css", "deps": [],
            "blocks": [
                {"start": "const BossLive = {", "until": 'addEventListener("click", e=>{ const t=e.target; if(t && t.closest && t.closest("[data-wbrk]"))',
                 "stub": '/* (v753) 📦 수업 게임(레이드 · 교실 배틀 · 파티 보드 · TV 중계 · 깃발·달리기 레이스 · 입장 창)은 js/class.js — 들어갈 때 받음(tools/split753.py 대역)\n'
                         '   받기 전 값: 수업 게임 중이 아님(role · room · o · cfg · R = null) · 들어가기(RaidJoin.open · Board.setup · Battle.join …)는 받고 진짜를 부름 ·\n'
                         '   주간 보스 화면 그림(RaidStage · BossLive)은 WeekBoss.open 이 먼저 받으므로 받기 전엔 아무것도 안 함 */\n'
                         'function hyEsc(t){ return String(t==null?"":t).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",\'"\':"&quot;"}[c])); }   /* Raid.esc 와 똑같음 — 첫 화면은 Raid.esc 로 부름(대역 esc) */\n'
                         'var Raid = HYMOD.stub("cls", "Raid", {role:null, room:null, esc:hyEsc, now:()=>Date.now(), drawHost(){}, drawKid(){}});\n'
                         'var Battle = HYMOD.stub("cls", "Battle", {role:null, chRow:()=>""}, ["join", "reopen", "setChar"]);\n'
                         'var Board = HYMOD.stub("cls", "Board", {o:null}, ["setup"]);\n'
                         'var BoardTV = HYMOD.stub("cls", "BoardTV", {cfg:null, room:null});\n'
                         'var BoardPad = HYMOD.stub("cls", "BoardPad", {room:null});\n'
                         'var B3 = HYMOD.stub("cls", "B3", {R:null});\n'
                         'var RunRace = HYMOD.stub("cls", "RunRace", {frame(){}, done(){}});\n'
                         'var RaidJoin = HYMOD.stub("cls", "RaidJoin", {}, ["open"]);\n'
                         'var BossLive = HYMOD.stub("cls", "BossLive", {on:()=>false, press(){}, stop(){}}, ["start"]);\n'
                         'var RaidStage = HYMOD.stub("cls", "RaidStage", {al:{}, me:null, ensure(){}, state(){}, allies(){}, attack(){}, num(){}, bossHit(){}, bossAtk(){}, warn(){}, guardUp(){}});\n'
                         'var Cls = HYMOD.stub("cls", "Cls", {});\n'
                         'var Lob4 = HYMOD.stub("cls", "Lob4", {});\n'
                         'var TvCast = HYMOD.stub("cls", "TvCast", {});\n'
                         'var TvRoom = HYMOD.stub("cls", "TvRoom", {});\n'
                         'var LiveRoom = HYMOD.stub("cls", "LiveRoom", {});'},
            ]},
    # (0-2g) 달리기 함정(Hazards) · 바위(Rocks) · 문지기(Boss) · 장 넘김(Chapter) — 달리기를 시작할 때(startGame · VS.start · RunRace.start) 먼저 받음
    #   첫 화면에 남김: 그림 도구(TrapArt · PropArt · 바닥·구름·간판 그림) · zoneHeal · TrapTip · BOSS · CURSE_SLOW · FINISH_STAGE · finishRun · titleZone (밖에서 부름)
    #   대역 = 달리는 중이 아님(list:[] · active:false · on:false · root:null · doneAt:{}) + 판 안에서만 부르는 것(빈 함수 — startGame 이 먼저 받으므로 받기 전엔 안 불림)
    "run": {"load": "lazy", "js": "js/run.js", "css": None, "deps": [],
            "blocks": [
                {"start": "const BLOCK_CELL = {", "until": "function cloudSprite(){"},
                {"start": "function makeHoleRim(){", "until": "function zoneHeal(){",
                 "stub": '/* (v753) 📦 달리기 함정(Hazards) · 바위(Rocks)는 js/run.js — 달리기를 시작할 때 받음(tools/split753.py 대역 · startGame 이 먼저 받음)\n'
                         '   받기 전 값: 함정·바위 없음(list:[]) · 판 안에서만 부르는 것은 빈 함수 */\n'
                         'var Hazards = HYMOD.stub("run", "Hazards", {list:[], clear(){}, update(){}, spawnFor(){}, spawnAhead(){}, ensurePath(){}, decoyLane(){}, laneHasPending:()=>false, dropTile(){}});\n'
                         'var Rocks = HYMOD.stub("run", "Rocks", {list:[], stop(){}, update(){}, dodgeAnswer(){}});'},
                {"start": "function trapHurts(h){", "until": "const Wind = {"},
                {"start": "const BOSS_DEF = {"},
                {"start": "const BOSS_TELL = {", "until": "const TrapTip = {",
                 "stub": '/* (v753) 📦 문지기(Boss) · 장 넘김(Chapter)도 js/run.js — 받기 전 값: 보스전 아님(active:false · root:null · doneAt:{}) · 장 넘김 아님(on:false) */\n'
                         'var Boss = HYMOD.stub("run", "Boss", {active:false, root:null, doneAt:{}, max:0, word:()=>null, reset(){}, check(){}, update(){}, hit:()=>false, attack(){}, taunt(){}, refreshArt(){}});\n'
                         'var Chapter = HYMOD.stub("run", "Chapter", {on:false, next:()=>null, begin(){}, update(){}, reset(){}});'},
            ]},
    # (0-2c) 관리 화면 + 선생님 도구 — 버전 글씨 2초 · ?admin · 선생님 기기 8초 뒤 미리 받기는 첫 화면(Admin 덩어리 바로 뒤)
    #   Admin.isOn 대역 = 지금처럼 「이 탭에서 10분 안에 PIN 을 넣었나」(sessionStorage hyeng_admin_ok) · RosterMiss 는 수업 게임(레이드·배틀 진행 화면)도 부름 → 안 받았으면 빈 글
    "admin": {"load": "lazy", "js": "js/admin.js", "css": "css/admin.css", "deps": ["cls", "paper"],
              "blocks": [
                  {"start": "const HyVc = {", "until": "const HyDay = {"},
                  {"start": "const RosterMiss = {", "until": "const HyHW = {",
                   "stub": '/* (v753) 📦 반 명단 「아직 안 들어온 아이」(RosterMiss) · Stage 고르기(StgPick)는 js/admin.js — 관리 화면을 받기 전에는 빈 글 */\n'
                           'var RosterMiss = HYMOD.stub("admin", "RosterMiss", {names(){ return []; }, html(){ return ""; }});'},
                  {"start": "const Admin = (function(){",
                   "stub": '/* (v753) 📦 선생님 관리 화면(Admin)은 js/admin.js — 열 때 받음(tools/split753.py 대역) · isOn = 이 탭에서 10분 안에 PIN 을 넣었나(받기 전 · 지금과 같게) */\n'
                           'var Admin = HYMOD.stub("admin", "Admin", {isOn(){ try{ const t=+(sessionStorage.getItem("hyeng_admin_ok")||0); return t>0 && Date.now()-t<10*60*1000; }catch(e){ return false; } }, close(){}, redraw(){}, paintRaid(){}}, ["open", "_tab"]);'},
              ]},
}
ORDER = ["words", "gramui", "paper", "cls", "run", "admin"]


class Bad(Exception):
    pass


def rd(p):
    return open(p, encoding="utf-8").read()


def wr(p, s):
    os.makedirs(os.path.dirname(p) or ".", exist_ok=True)
    open(p, "w", encoding="utf-8", newline="\n").write(s)


def gz(s):
    return len(gzip.compress(s.encode("utf-8"), 9))


def syntax_ok(code):
    r = subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(0,'utf8'))"], input=code, capture_output=True, text=True)
    return r.returncode == 0, (r.stderr.strip().split("\n") or [""])[-1][:200]


# ── 덩어리 찾기 ──────────────────────────────────────────────────────────
def line_start(s, p):
    return s.rfind("\n", 0, p) + 1


def find_marker(html, K, marker):
    """줄 첫머리(빈칸 뒤)가 marker 로 시작하고 그 자리가 스크립트 코드인 곳 — 꼭 하나"""
    hits = []
    for m in re.finditer(r"(?m)^[ \t]*" + re.escape(marker), html):
        p = m.end() - len(marker)
        if K[p] == 0 and any(a <= p < b for a, b in SCRIPTS):
            hits.append(p)
    return hits


def lead_start(html, K, p):
    """p 줄 바로 위의 주석 줄들(빈 줄 없이 붙은 것)까지"""
    s = line_start(html, p)
    while s > 0:
        a = line_start(html, s - 1)
        ln = html[a:s - 1]
        if not ln.strip():
            break
        if all(K[a + i] == 1 or ch.isspace() for i, ch in enumerate(ln)):
            s = a; continue
        break
    return s


def block_span(html, K, b):
    hits = find_marker(html, K, b["start"])
    if not hits:
        return None
    if len(hits) > 1:
        raise Bad("이름표가 여러 곳: %r (%d곳)" % (b["start"], len(hits)))
    p = hits[0]
    a = lead_start(html, K, p) if b.get("lead", True) else line_start(html, p)
    if b.get("until"):
        u = find_marker(html, K, b["until"])
        if len(u) != 1:
            raise Bad("until 이름표 %r 가 %d곳" % (b["until"], len(u)))
        u = u[0]
        if u <= p:
            raise Bad("until %r 이 start 보다 앞" % b["until"])
        q = u - 1
        while q > p and (html[q].isspace() or K[q] == 1):
            q -= 1
        e = jsscan.line_end(html, K, q + 1)
    else:
        e = jsscan.stmt_end(html, K, p)
        e = jsscan.line_end(html, K, e)
    return a, e


# ── CSS ──────────────────────────────────────────────────────────────────
def css_rules(s, off=0):
    """[(sel, a, b, media, (ma, mb))] — a,b = 규칙 글 자리(원래 글 기준) · @media/@supports 안은 media 에 머리글"""
    out = []

    def parse(lo, hi, media, mspan):
        j = lo
        while j < hi:
            if s.startswith("/*", j):
                k = s.find("*/", j + 2); j = (k + 2) if k >= 0 else hi; continue
            if s[j].isspace():
                j += 1; continue
            k = s.find("{", j)
            if k < 0 or k >= hi:
                break
            sel = re.sub(r"/\*.*?\*/", "", s[j:k], flags=re.S).strip()
            d = 1; q = k + 1
            while q < hi and d:
                if s.startswith("/*", q):
                    z = s.find("*/", q + 2); q = (z + 2) if z >= 0 else hi; continue
                c = s[q]
                if c == "{": d += 1
                elif c == "}": d -= 1
                q += 1
            if sel.startswith("@media") or sel.startswith("@supports"):
                parse(k + 1, q - 1, sel, (off + j, off + q))
            else:
                out.append((sel, off + j, off + q, media, mspan))
            j = q
    parse(0, len(s), None, None)
    return out


def split_sel(sel):
    """쉼표로 나눔(괄호 안 쉼표는 그대로)"""
    out, d, cur = [], 0, ""
    for ch in sel:
        if ch == "(":
            d += 1
        elif ch == ")":
            d -= 1
        if ch == "," and d == 0:
            out.append(cur.strip()); cur = ""
        else:
            cur += ch
    if cur.strip():
        out.append(cur.strip())
    return out


def sel_toks(part):
    if re.search(r":(is|where|matches|-webkit-any)\(", part):
        return None
    p = part
    while True:
        p2 = re.sub(r":not\([^()]*\)", "", p)
        if p2 == p:
            break
        p = p2
    return set(re.findall(r"[.#]([A-Za-z_][\w-]*)", p))


WORD = re.compile(r"[A-Za-z_][\w-]*")


def dyn_prefixes(text):
    """"ab"+x · `ab${x}` · 'ab-'+x 처럼 이어 붙여 만드는 이름의 앞부분"""
    P = set(re.findall(r"([A-Za-z_][\w-]*)[\"']\s*\+", text))
    P |= set(re.findall(r"([A-Za-z_][\w-]*)\$\{", text))
    return {p for p in P if len(p) >= 2}


# ── 한 번 돌리기 ─────────────────────────────────────────────────────────
SCRIPTS = []


def page_scripts(html):
    """index.html 이 <script src> 로 받는 우리 파일(three·lib 빼고)"""
    out = []
    for m in re.finditer(r"<script[^>]*\bsrc=[\"']([^\"']+)[\"']", html):
        f = m.group(1).split("?")[0]   # (v753 0-9) swhash 의 ?h= 지문 쪽지는 떼고
        if f.startswith("http") or f.startswith("lib/") or f == "three.min.js":
            continue
        out.append(f)
    return out


def run(root, names, write):
    global SCRIPTS
    ix = os.path.join(root, "index.html")
    html0 = html = rd(ix)
    rep = {"groups": {}, "before": (len(html.encode()), gz(html))}
    files = {}
    stubs_all = {}
    for g in names:
        if g not in GROUPS:
            raise Bad("모르는 묶음: " + g)
    # 줄 번호 보고는 처음 글 기준 (묶음마다 앞 묶음을 빼고 다시 찾으므로 그대로 세면 밀림)
    SCRIPTS = jsscan.scripts(html0)
    K0 = jsscan.html_kinds(html0)
    lines0 = {}
    for g in names:
        L = []
        for b in GROUPS[g]["blocks"]:
            sp = block_span(html0, K0, b)
            if sp:
                L.append((html0.count("\n", 0, sp[0]) + 1, html0.count("\n", 0, sp[1])))
        lines0[g] = sorted(L)
    # 1) 코드 덩어리
    for g in names:
        G = GROUPS[g]
        jsf = os.path.join(root, G["js"])
        old = files.get(G["js"]) if G["js"] in files else (rd(jsf) if os.path.isfile(jsf) else "")
        SCRIPTS = jsscan.scripts(html)
        K = jsscan.html_kinds(html)
        spans, skipped = [], []
        for b in G["blocks"]:
            sp = block_span(html, K, b)
            if sp is None:
                if old and (b["start"] in old or re.sub(r"^(const|let) ", "var ", b["start"]) in old):   # 대역이 있는 이름은 옮길 때 var 로 바뀜
                    skipped.append(b["start"]); continue
                raise Bad("[%s] 이름표를 못 찾음: %r" % (g, b["start"]))
            spans.append((sp[0], sp[1], b))
        spans.sort(key=lambda x: x[0])
        for i in range(1, len(spans)):
            if spans[i][0] < spans[i - 1][1]:
                raise Bad("[%s] 덩어리가 겹침: %r · %r" % (g, spans[i - 1][2]["start"], spans[i][2]["start"]))
        texts = []
        for a, e, b in spans:
            t = html[a:e]
            ok, why = syntax_ok(t)
            if not ok:
                raise Bad("[%s] 덩어리 문법 오류 %r: %s" % (g, b["start"], why))
            texts.append(t)
        stubnames = set()
        for a, e, b in spans:
            for m in re.finditer(r"\bvar\s+([A-Za-z_$][\w$]*)\s*=", b.get("stub") or ""):
                stubnames.add(m.group(1))
        stubs_all[g] = stubnames
        lines = lines0[g]
        for a, e, b in reversed(spans):
            st = b.get("stub") or ""
            if st and not st.endswith("\n"):
                st += "\n"
            html = html[:a] + st + html[e:]
        body = "".join(texts)
        body = to_var(body, stubnames)
        if texts:
            if old:
                tail_re = re.compile(r"\n(try\{ HYMOD\.ran\(\"%s\"\); \}catch\(e\)\{\}|%s)\n?$" % (re.escape(g), re.escape(G.get("tail") or "@@")))
                m = tail_re.search(old)
                cut = m.start() + 1 if m else len(old)
                new = old[:cut] + body + old[cut:]
            else:
                head = ('"use strict";\n/* (v753) 📦 ' + g + " — tools/split753.py 가 index.html 에서 옮김 (" +
                        ("필요할 때 HYMOD.need('" + g + "') 로 받음" if G["load"] == "lazy" else "index.html 이 같이 받음") +
                        ") · 이제부터는 이 파일을 고침 */\n")
                tail = ('try{ HYMOD.ran("' + g + '"); }catch(e){}\n') if G["load"] == "lazy" else ((G.get("tail") or "") + "\n")
                new = head + body + tail
            files[G["js"]] = new
        rep["groups"][g] = {"blocks": lines, "skipped": skipped, "js_bytes": len(body.encode()), "stubs": sorted(stubnames)}
    # 2) CSS
    lazy_js = {}
    for g, G in GROUPS.items():
        if G["load"] != "lazy":
            continue
        t = files.get(G["js"])
        if t is None and os.path.isfile(os.path.join(root, G["js"])):
            t = rd(os.path.join(root, G["js"]))
        if t is not None:
            lazy_js[g] = t
    css_moves = {}
    for g in names:
        G = GROUPS[g]
        if not G.get("css") or g not in lazy_js:
            continue
        if not rep["groups"].get(g, {}).get("js_bytes"):
            continue    # 이번에 옮긴 코드가 없음(이미 나눈 묶음) → CSS 도 그대로(다시 돌려도 같은 결과)
        # 첫 화면 쪽 글 = index.html(<style> 속 빼고) + 같이 받는 스크립트 + 같이 받는 묶음
        st = [(m.start(1), m.end(1)) for m in re.finditer(r"<style[^>]*>(.*?)</style>", html, re.S)]
        outside, p = [], 0
        for a, b in st:
            outside.append(html[p:a]); p = b
        outside.append(html[p:])
        core = "".join(outside)
        for f in page_scripts(html):
            fp = os.path.join(root, f)
            if f in files:
                core += files[f]
            elif os.path.isfile(fp):
                core += rd(fp)
        for g2, G2 in GROUPS.items():
            if G2["load"] == "with" and G2["js"] in files:
                core += files[G2["js"]]
        coretok = set(WORD.findall(core))
        dyn = dyn_prefixes(core)
        mytok = set(WORD.findall(lazy_js[g]))
        others = set()
        for g2, t2 in lazy_js.items():
            if g2 != g:
                others |= set(WORD.findall(t2))
        own = {x for x in mytok if x not in coretok and x not in others and not any(x != d and x.startswith(d) for d in dyn)}
        moved = []
        rules = []
        for sa, sb in st:
            rules += css_rules(html[sa:sb], sa)
        for sel, a, b, media, mspan in rules:
            parts = split_sel(sel)
            if not parts:
                continue
            okall = True
            for part in parts:
                T = sel_toks(part)
                if not T or not (T & own):
                    okall = False; break
            if okall and sel.strip() not in G.get("css_keep", ()):   # css_keep: 전후 화면 비교로 찾은, 제자리에 둘 선택자(짐작이 못 잡은 것)
                moved.append((a, b, media, mspan, sel))
        css_moves[g] = moved
    # (0-2c) 순서 지킴 — 옮긴 CSS 는 메인 <style> 보다 뒤에 들어가므로, 원래 뒤에 있던 「같은 세기 · 같은 갈래 속성」 규칙(남는 것 · 다른 묶음)을
    #   이제는 옮긴 규칙이 이김(예: 관리 #adBody .a3T 가 #adBody .a3T_bd 의 배경을 덮음 · .a2KCard 가 .adCard 안쪽 여백을 바꿈) → 그런 규칙은 옮기지 않고 제자리에 남김
    if css_moves:
        rules_all = []
        for sa, sb in [(m.start(1), m.end(1)) for m in re.finditer(r"<style[^>]*>(.*?)</style>", html, re.S)]:
            rules_all += css_rules(html[sa:sb], sa)
        texts = [html] + list(lazy_js.values()) + [files[f] if f in files else rd(os.path.join(root, f)) for f in page_scripts(html) if f in files or os.path.isfile(os.path.join(root, f))]
        kept = order_guard(html, rules_all, css_moves, texts)
        for g, n in kept.items():
            rep["groups"].setdefault(g, {})["css_kept"] = n
    # CSS 를 index.html 에서 빼고 파일로
    allm = sorted([(a, b, g, media, mspan) for g, L in css_moves.items() for a, b, media, mspan, sel in L], key=lambda x: -x[0])
    out_css = {g: [] for g in css_moves}
    for a, b, g, media, mspan in allm:
        out_css[g].append((a, html[a:b], media))
        e = b
        # 그 줄이 비면 줄째
        ls = line_start(html, a); le = html.find("\n", b)
        if not html[ls:a].strip() and (le < 0 or not html[b:le].strip()):
            a, e = ls, (le + 1 if le >= 0 else len(html))
        html = html[:a] + html[e:]
    # 빈 @media 정리
    for _ in range(3):
        html2 = re.sub(r"(?m)^[ \t]*@(media|supports)[^{}\n]*\{\s*\}[ \t]*\n?", "", html)
        if html2 == html:
            break
        html = html2
    for g, L in out_css.items():
        if not L:
            continue
        L.sort(key=lambda x: x[0])
        txt, cur = [], None
        for a, t, media in L:
            if media != cur:
                if cur:
                    txt.append("}\n")
                if media:
                    txt.append(media + " {\n")
                cur = media
            txt.append(("  " if media else "") + css_url_up(t.strip()) + "\n")
        if cur:
            txt.append("}\n")
        body = "".join(txt)
        cf = GROUPS[g]["css"]
        cp = os.path.join(root, cf)
        old = files.get(cf) if cf in files else (rd(cp) if os.path.isfile(cp) else "")
        files[cf] = (old or "/* (v753) 📦 " + g + " 모양 — tools/split753.py 가 index.html 에서 옮김 (이 묶음 JS 에만 나오는 이름) · 이제부터는 이 파일을 고침 */\n") + body
        rep["groups"][g]["css_rules"] = len(L)
        rep["groups"][g]["css_bytes"] = len(body.encode())
    # 3) HY_MODS
    mods = {}
    for g in ORDER + [x for x in GROUPS if x not in ORDER]:
        G = GROUPS[g]
        if G["load"] != "lazy":
            continue
        if G["js"] not in files and not os.path.isfile(os.path.join(root, G["js"])):
            continue
        m = {"js": G["js"]}
        if G.get("css") and (G["css"] in files or os.path.isfile(os.path.join(root, G["css"]))):
            m["css"] = G["css"]
        if G.get("deps"):
            # (0-2c) 아직 안 옮긴 묶음(예: 0-2d 전의 cls)은 deps 에서 뺌 — HYMOD.need 가 「모르는 묶음」으로 실패하지 않게 (옮기면 다음에 돌릴 때 들어감)
            dd = [d for d in G["deps"] if d in mods]
            if dd:
                m["deps"] = dd
        mods[g] = m
    html = write_mods(html, mods)
    rep["after"] = (len(html.encode()), gz(html))
    rep["mods"] = mods
    # 문법 다시 보기 (index.html 스크립트 · 새 파일)
    for f, t in files.items():
        if f.endswith(".js"):
            ok, why = syntax_ok(t)
            if not ok:
                raise Bad("옮긴 파일 문법 오류 %s: %s" % (f, why))
    for a, b in jsscan.scripts(html):
        ok, why = syntax_ok(html[a:b])
        if not ok:
            raise Bad("index.html 스크립트 문법 오류(옮긴 뒤): " + why)
    if write:
        if html != html0:
            wr(ix, html)
        for f, t in files.items():
            wr(os.path.join(root, f), t)
    rep["files"] = {f: (len(t.encode()), gz(t)) for f, t in files.items()}
    return rep


PSEUDO_EL = re.compile(r"::?(before|after|first-line|first-letter|placeholder|selection|marker|backdrop|-webkit-[\w-]+|-moz-[\w-]+)(\([^)]*\))?")


def css_spec(part):
    """선택자 하나의 세기 (id, class·속성·가상 클래스, 태그·가상 요소) — :not(x) 는 x 로 셈"""
    p = PSEUDO_EL.sub(" \x00 ", part)
    while True:
        p2 = re.sub(r":not\(([^()]*)\)", r" \1 ", p)
        if p2 == p:
            break
        p = p2
    a = len(re.findall(r"#[\w-]+", p))
    b = len(re.findall(r"\.[\w-]+", p)) + len(re.findall(r"\[[^\]]*\]", p)) + len(re.findall(r":[\w-]+(?:\([^)]*\))?", p))
    rest = re.sub(r"#[\w-]+|\.[\w-]+|\[[^\]]*\]|:[\w-]+(?:\([^)]*\))?", " ", p)
    c = len(re.findall(r"(?:^|[\s>+~(])[a-zA-Z][\w-]*", rest)) + p.count("\x00")
    return (a, b, c)


def css_fams(block):
    """규칙 몸의 속성 갈래 — 줄임 속성(background · padding · font …)과 그 낱 속성이 같은 갈래가 되게 넉넉히"""
    i = block.find("{"); body = block[i + 1:block.rfind("}")] if i >= 0 else ""
    out = set()
    for d in re.sub(r"/\*.*?\*/", "", body, flags=re.S).split(";"):
        if ":" not in d:
            continue
        pr = d.split(":", 1)[0].strip().lower()
        if not pr:
            continue
        if pr.startswith("--"):
            out.add(pr); continue
        pr = re.sub(r"^-(webkit|moz|ms)-", "", pr)
        if pr in ("top", "right", "bottom", "left") or pr.startswith("inset"):
            out.add("inset")
        elif pr in ("gap", "row-gap", "column-gap", "grid-gap"):
            out.add("gap")
        elif pr == "line-height":
            out.add("font")
        else:
            out.add(pr.split("-")[0])
    return out


def key_compound(part):
    """선택자 하나의 맨 오른쪽 덩어리 → (태그, id 들, class 들, 가상 요소, 조상 쪽 class·id 들)"""
    d, cut = 0, 0
    for i, ch in enumerate(part):
        if ch in "([":
            d += 1
        elif ch in ")]":
            d -= 1
        elif d == 0 and ch in " >+~":
            cut = i + 1
    k = part[cut:].strip()
    m = PSEUDO_EL.search(k); pe = m.group(1) if m else ""
    k = PSEUDO_EL.sub("", k)
    k = re.sub(r":not\([^()]*\)", "", k)
    tag = re.match(r"[a-zA-Z][\w-]*", k)
    up = re.sub(r":not\([^()]*\)", "", part[:cut])
    anc = frozenset(re.findall(r"[#.]([\w-]+)", up))
    return (tag.group(0).lower() if tag else "", frozenset(re.findall(r"#([\w-]+)", k)), frozenset(re.findall(r"\.([\w-]+)", k)), pe, anc)


NOTAG = r"<(?![a-zA-Z/!][\w-]*[\s>/])"   # i<rn · (c.due||0)<Date.now() 처럼 태그가 아닌 <


class Cooc:
    """두 규칙이 한 요소에 같이 걸릴 수 있나 (짐작) — 이름 둘이 같은 태그 글의 class·id 값(<div class="a b" id="c">)이나
    같은 className=… 에 같이 나오면 「같이 붙을 수 있음」. "a3T a3T_"+k 처럼 만드는 이름은 그 덩어리 끝의 앞부분(a3T_)으로 셈.
    classList.add/toggle("x") 는 그 줄 앞쪽(160자)의 이름들과 한 덩어리로 봄(B=$("tmBars"); B.classList.add("mini")).
    classList 로만 붙고 태그 글엔 없는 이름은 아무 요소에나 붙을 수 있다고 봄(STATE).
    두 규칙의 「눈에 띄는 이름」(맨 오른쪽 덩어리의 흔하지 않은 이름, 없으면 조상 이름: .adSeg button.on → adSeg)이
    글(JS·HTML)에서 5000 글자 안에 한 번도 같이 안 나오면 서로 먼 화면으로 보고 따로 봄(.ppTip ↔ .lb4Sub>*).
    빈틈(조상끼리 겹쳐 놓인 경우 등)은 전후 화면 비교(계산된 모양)로 찾아 그룹의 css_keep 에 적음"""
    def __init__(self, texts):
        self.L, n = {}, 0
        self.ALL, cl = set(), set()
        self.POS, off = {}, 0
        for t in texts:
            t = re.sub(r"<style\b[^>]*>.*?</style>", " ", t, flags=re.S)   # CSS 글 자체는 「쓰임」이 아님
            for m in WORD.finditer(t):
                self.POS.setdefault(m.group(0), []).append(off + m.start())
            off += len(t) + 100000
            self.ALL |= set(re.findall(r"(?<![\w.#-])([A-Za-z_][\w-]*)", t))   # ".stBoss img" 처럼 찾기만 하는 건 뺌
            grps = list(self.pieces(t))
            for m in re.finditer(r"classList\.(?:add|toggle|remove|replace)\(([^()]*)\)", t):
                toks = re.findall(r"[\"'`]([A-Za-z_][\w-]*)[\"'`]", m.group(1))
                cl |= set(toks)
                a = t.rfind("\n", max(0, m.start() - 160), m.start())
                grps.append(t[(a + 1 if a >= 0 else max(0, m.start() - 160)):m.start()] + " " + " ".join(toks))
            for grp in grps:
                n += 1
                for w in set(WORD.findall(grp)):
                    self.L.setdefault(w, set()).add(n)
        self.STATE = {w for w in cl if not self.tagged(w)}
        part = {}
        for w, S in self.L.items():
            part[w] = len(S)
        self.WEAK = {w for w, c in part.items() if c >= 40} | self.STATE   # on · sel · mini … (덩어리 40곳 넘게)

    def tagged(self, w):
        return bool(self.L.get(w))

    @staticmethod
    def pieces(t):
        """한 요소에 같이 붙는 이름 덩어리: 태그 글(<div … 다음 < 앞까지)의 class·id 값 · className = … 줄.
        값은 여는 따옴표와 같은 따옴표까지 — class="hwCard'+(done?' done':'')+'" 처럼 이어 붙인 것도 한 덩어리"""
        for m in re.finditer(r"<[a-zA-Z][\w-]*\b((?:[^<]|" + NOTAG + r"){0,600})", t):
            got = [x[1] for x in re.findall(r"""\b(?:class|id)=\\?(["'])((?:[^<\n]|""" + NOTAG + r""")*?)\\?\1""", m.group(1)[:600])]
            if got:
                yield " ".join(got)
        for m in re.finditer(r"className\s*(?:\+?=)\s*[\"'`]([^;\n]{0,200})", t):
            yield m.group(1)

    def lits(self, w):
        out = set(self.L.get(w, ()))
        for k in range(2, len(w)):
            if w[k - 1] in "_-":
                out |= self.L.get(w[:k], set())   # a3T_bd ← "a3T_"+k
        return out

    def alive(self, w):
        """이름이 JS·HTML 어딘가에서 붙을 수 있나 ("a3T_"+k 의 a3T_ 처럼 앞부분도 셈)"""
        if w in self.ALL:
            return True
        return any(w[k - 1] in "_-" and w[:k] in self.ALL for k in range(2, len(w)))

    def near(self, a, b, W=5000):
        """두 이름이 글에서 W 글자 안에 같이 나오나 — 한 화면 틀(부모·자식) 안에 놓일 수 있나 (짐작)"""
        pa, pb = self.POS.get(a), self.POS.get(b)
        if not pa or not pb:
            return True
        for x in pa:
            i = bisect.bisect_left(pb, x - W)
            if i < len(pb) and pb[i] <= x + W:
                return True
        return False

    def pair(self, a, b):
        la, lb = self.lits(a), self.lits(b)
        if not la or not lb:
            return True          # 글에 안 보이는 이름 → 모름 = 걸릴 수 있음
        return bool(la & lb)

    def can(self, Rk, Ck):
        """R 의 맨 오른쪽 덩어리와 C 의 것이 한 요소(같은 가상 요소)에 같이 걸릴 수 있나"""
        if Rk[3] != Ck[3]:
            return False
        if Rk[0] and Ck[0] and Rk[0] != Ck[0]:
            return False
        if Rk[1] and Ck[1] and Rk[1] != Ck[1]:
            return False
        if not all(self.alive(w) for w in Rk[1] | Rk[2] | Rk[4] | Ck[1] | Ck[2] | Ck[4]):
            return False         # 어디에도 안 쓰는 이름(죽은 규칙)
        br = (Rk[1] | Rk[2]) - self.STATE
        bc = (Ck[1] | Ck[2]) - self.STATE
        if br and bc and not (br <= bc or bc <= br):
            if not all(self.pair(r, c) for r in br - bc for c in bc - br):
                return False
        sr = (br - self.WEAK) or (Rk[4] - self.WEAK)
        sc = (bc - self.WEAK) or (Ck[4] - self.WEAK)
        if sr and sc and not (sr & sc) and not any(self.near(x, y) for x in sr for y in sc):
            return False         # .adSeg button.on ↔ .adTabs button.on · .ppTip ↔ .lb4Sub>* (서로 먼 화면)
        return True


def order_guard(html, rules, css_moves, texts):
    """옮길 규칙 R 뒤에 (옮기지 않거나 다른 묶음으로 가는) 규칙 C 가 같은 세기 + 같은 갈래 속성을 가지고
    같은 요소에 걸릴 수 있으면(Cooc) R 은 남김 — 남긴 수 {묶음: n}. 남긴 규칙이 생기면 다시 봄(같은 묶음의 앞 규칙도 그 규칙에 지게 될 수 있음)"""
    co = Cooc(texts)
    info = []
    for sel, a, b, media, mspan in rules:
        parts = split_sel(sel)
        info.append((a, {css_spec(p) for p in parts}, css_fams(html[a:b]), {css_spec(p): [key_compound(q) for q in parts if css_spec(q) == css_spec(p)] for p in parts}))
    by_spec = {}
    for k, (a, S, F, KC) in enumerate(info):
        for sp in S:
            by_spec.setdefault(sp, []).append(k)
    kept = {}
    while True:
        grp = {}
        for g, L in css_moves.items():
            for x in L:
                grp[x[0]] = g
        drop = set()
        for k, (a, S, F, KC) in enumerate(info):
            g = grp.get(a)
            if g is None or not F:
                continue
            hit = False
            for sp in S:
                for j in by_spec.get(sp, ()):
                    a2, S2, F2, KC2 = info[j]
                    if a2 > a and grp.get(a2) != g and (F & F2) and any(co.can(x, y) for x in KC[sp] for y in KC2[sp]):
                        hit = True; break
                if hit:
                    break
            if hit:
                drop.add(a)
        if not drop:
            break
        for g in css_moves:
            n0 = len(css_moves[g])
            css_moves[g] = [x for x in css_moves[g] if x[0] not in drop]
            kept[g] = kept.get(g, 0) + n0 - len(css_moves[g])
    return kept


CSS_URL = re.compile(r"""url\(\s*(['"]?)(?![a-zA-Z][\w+.-]*:|/|#)([^'")]+)\1\s*\)""")


def css_url_up(t):
    """(0-2c) css/<묶음>.css 로 옮긴 규칙의 url(assets/…) → url(../assets/…) — 파일 자리 기준(<link> 미리 넣기 · HYMOD.put 이 같은 기준으로 절대 주소로 바꿔 넣음)"""
    return CSS_URL.sub(lambda m: "url(" + m.group(1) + "../" + m.group(2) + m.group(1) + ")", t)


def to_var(body, names):
    if not names:
        return body
    K = jsscan.kinds(body)
    fix = []
    for name, kind, i in jsscan.top_decls(body, K):
        if name in names:
            if kind in ("const", "let"):
                fix.append((i, kind))
            elif kind == "class":
                raise Bad("class %s 는 var 대역과 못 섞음 — var %s = class … 로 바꿔 주세요" % (name, name))
    for i, kind in sorted(set(fix), reverse=True):
        assert body.startswith(kind, i)
        body = body[:i] + "var" + body[i + len(kind):]
    return body


MODS_RE = re.compile(r"/\* MODS:start.*?/\* MODS:end \*/", re.S)


def mods_block(mods):
    return ('/* MODS:start — tools/split753.py 가 고침 (나중 받기 묶음: js · css · deps) */\n'
            'const HY_MODS = ' + json.dumps(mods, ensure_ascii=False, separators=(",", ":")) + ';\n'
            '/* MODS:end */')


def write_mods(html, mods):
    m = MODS_RE.search(html)
    if not m:
        raise Bad("index.html 에 /* MODS:start */ … /* MODS:end */ 자리가 없음 (HYMOD 보다 위)")
    return html[:m.start()] + mods_block(mods) + html[m.end():]


def main():
    args = sys.argv[1:]
    root = ROOT
    names, write = list(ORDER), False
    for a in args:
        if a.startswith("--root="):
            root = os.path.abspath(a[7:])
        elif a.startswith("--apply="):
            names = [x for x in a[8:].split(",") if x]; write = True
        elif a == "--apply":
            raise SystemExit("--apply=admin 처럼 묶음 이름을 주세요")
    if "--apply" in args:
        pass
    try:
        rep = run(root, names, write)
    except Bad as e:
        print("❌ " + str(e)); sys.exit(1)
    b, a = rep["before"], rep["after"]
    print(("옮김" if write else "미리 보기 (안 고침)") + " — 묶음 " + ", ".join(names))
    for g, r in rep["groups"].items():
        print("  %-7s 덩어리 %s · JS %.1fKB · CSS 규칙 %d개 %.1fKB (순서 때문에 남김 %d)%s%s" % (
            g, " ".join("%d-%d" % x for x in r["blocks"]) or "-", r["js_bytes"] / 1024, r.get("css_rules", 0), r.get("css_bytes", 0) / 1024, r.get("css_kept", 0),
            (" · 이미 옮김 " + str(len(r["skipped"]))) if r["skipped"] else "", (" · 대역 " + " ".join(r["stubs"])) if r["stubs"] else ""))
    print("  index.html %.1fKB (gzip %.1fKB) → %.1fKB (gzip %.1fKB)" % (b[0] / 1024, b[1] / 1024, a[0] / 1024, a[1] / 1024))
    for f, (n, z) in sorted(rep["files"].items()):
        print("    %s %.1fKB (gzip %.1fKB)" % (f, n / 1024, z / 1024))
    print("  HY_MODS = " + json.dumps(rep["mods"], ensure_ascii=False))
    if write:
        print("다음: python3 tools/swhash.py && python3 tools/modcheck.py (대역 · 밖에서 부르는 이름) → sw.js 목록(CORE/OPTIONAL/LAZY)에 새 파일 넣기")


if __name__ == "__main__":
    main()
