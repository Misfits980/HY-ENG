#!/usr/bin/env python3
"""HY ENG — 배포 전에 한 번에 돌리는 검사.

    python3 tools/tests/run_all.py --changed  # (v700) main 과 다른 파일에 맞는 시험만 (보통 이것)
    python3 tools/tests/run_all.py --quick    # (v700) 3D 아닌 것만
    python3 tools/tests/run_all.py            # 빠른 검사 전부 (2코어 기기에선 2~3시간)
    python3 tools/tests/run_all.py --slow     # + 전 세트 전 스테이지 자동 풀이·달리기 289조합 (30분 이상)
    python3 tools/tests/run_all.py olytest    # 이름을 주면 그 테스트만

통과 기준 (v247 사고 뒤 정한 규칙): 종료 코드 0 · Traceback 없음 · 실제 오류 줄 없음
('errs [...]' 가 비어 있지 않음, 'BAD', 'Error:' — 바깥 주소를 막아서 생긴 'Failed to load' 는 제외).
기본 검사: index.html 스크립트 문법(node) · GAME_VER 와 sw.js VERSION 일치 · 대화 단문 검사(tools/talk/check.py).
(v753) + js/*.js 문법(node) · swhash --check(sw.js HASH · index.html MODH) · tools/modcheck.py(나눈 묶음 대역).
"""
import os, re, sys, subprocess, time, json
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
FAST = ["safe789", "ident789", "hide789", "town789", "fish788", "adm788", "adm787", "mine787", "town786", "fish785", "fish784", "fish780", "newyear779", "d30gfx778", "arena776", "arena775", "arena774", "tower80_773", "prac773", "bug773", "block770", "view770", "skip770", "hint770", "gram771", "b4_759", "b2_758", "gim769", "tower769", "go768", "fade767", "blk766", "fix765", "host764", "gfx764", "win763", "bug762", "stop762", "gfx761", "gfx760", "char757", "start757", "chat757", "adm757", "xmas757", "sport757", "az757", "mtlite753", "net753", "mgmove753", "gem751", "sec751", "tab751", "roster751", "audit_c_storage_fail_silent", "audit_b_save_fail_silent", "chat751", "pad749", "sfx749", "arcade749", "chat748", "audit_c_rev_race_lost", "audit_c_park_fail_wipe", "audit_c_approve_lost_relogin", "audit_c_kicked_dev_stuck", "audit_c_leave_nosave", "fish745", "fish746", "fish747", "cook747", "winter747", "sync744", "audit_c_acct_mine_stuck", "audit_c_first_fail_nosave", "audit_c_no_pull_on_resume", "audit_c_lost_ack_selfpark", "audit_c_acts_double_dev", "audit_c_town_no_acct_save", "audit_c_park_no_restore", "audit_c_chip_gone_reopen", "top743", "acct742", "fix741", "cls738", "lob738", "tour738", "drag738", "dw740", "cp740", "fix634", "elem681", "gl555", "gram651", "lg635", "lab640", "mon639", "ui683", "wg638", "btpad665", "duel636", "hsq680", "gx549", "up552", "adacc548", "bt657", "rdpad666", "d650", "hw653", "cls656", "rank631", "ipad664", "use654", "bd668", "isle607v5", "isle608qa",   # (v738) 목록 밖에 있던 시험 — 돌려 보고 살아 있는 것만 넣음
        "fix737", "d30_736", "grid736", "dw736", "who732", "adm735", "adm728", "acct727", "acct726", "acct723", "sec722", "nm721", "lite714", "mgnet714", "pp720", "dw719", "mg718", "arc718", "kbt715", "mg715", "mg716", "mg717", "town684", "ui687", "nb693", "near694", "guest695", "hud696", "day697", "guard623", "isle521", "isle528", "isle535", "home536", "life539", "town544", "home557", "home559", "qa561", "econ563", "grp565", "furn566", "fac569", "winter570", "deco571", "fix572", "shopin572", "polish575", "weed576", "polish576", "fix577", "farm580", "shopui584", "yfurn584", "bank586", "yguide586", "vil587", "shops589", "mg590", "card634", "draw635", "fruit636", "c4637", "bowl638", "bowl729", "bowl731", "bowlco731", "grid594", "grid595", "arena598", "arena599", "arena730", "arena731", "card600", "rank601", "hudc506", "loot492", "study3", "study4", "v243test", "v246test", "v249test", "uitest", "newstest", "homotest",
        "dexgr", "bingotest", "bingo2", "albumtest2", "olytest", "olyfail", "scrolltest2", "bottomtap",
        "shx", "swreload", "v256test", "mv1run", "foottest", "talkshot", "screens", "poptest", "fixedscan", "acctest", "admintest", "dexfound", "shortrun", "ipadtest", "retrytest", "tiertest", "voicetest", "v6test", "datacheck", "raidtest", "bosstest", "battletest", "walktest", "classtest", "stagetest", "flagtest", "wbtest", "jltest", "slimetest", "formscheck", "dexprac", "quiztest", "runfix", "sensetest", "raid2test", "swcache", "weektest", "swmin", "midsplit", "purpletest", "examtest", "polishtest", "examclass", "stocksync", "qa337", "teamtab", "phonics2", "classroom", "battleq", "race351", "live353", "day354", "hw355", "pad356", "sfs357", "rank358", "conn359", "sw360", "kids361", "nick362", "prize364", "dup365", "late367", "fx368", "perf369", "gate370", "zone371", "perf372", "perf373", "spread374", "gc375", "exp376", "aud377", "joy378", "voice379", "voca380", "proper381", "battle382", "pick383","voice385","gram386","admin387","race389","boss392","raid392","flag392","rr392","wk392","admin395","link396","course397","parent397","cup399","cup401","house404","house409","house410","tag404","town406","raid407","bt409","tv410","pad411","ui413","fish414","rank416","pad417","cloud418","auth419","own421","tower422","board424","board428","tv433","town434", "tower435", "yard436", "label437", "d30_438", "fr439", "board440", "mid442", "mid443", "done444", "board447", "tv447", "kid448", "kid451", "kid452", "tower453", "tower455", "tower459", "day459", "av461", "tower462", "tower463", "tower467", "tower472", "tower2_754", "town473", "study474", "who476", "who477", "who478", "hint481", "econ563g", "rank618", "learn623", "gram626", "learn626", "life626", "paper629", "today667", "cls668", "mg671", "fix672", "pdf674", "week676", "bpmap676", "wide676", "sw677", "town678", "fix687", "pp679", "fix690", "fix698", "nogl731", "fix732", "fix732b", "fix699", "fix700", "fix706", "fix708", "bk710", "rd712", "bd713", "pad782", "audit_a_gram_pad_stars", "audit_a_pad_resume_noask", "audit_b_dex_seed_pad_rank", "audit_b_gram_pad_key", "audit_b_owner_pad_rank_me", "audit_b_pad_idle_reward", "audit_b_pad_noname_boss", "audit_b_title_daily_pad", "audit_c_guest_nick_bind", "audit_c_pad_other_shared", "audit_c_pad_use_time"]
FAST += ["load752"]   # (v752) ⏳ 「모험 준비 중」 멈춤 — 느린/끊긴 와이파이 · 서비스 워커 저장본 · 새 버전 지문
FAST += ["audit_a_cold_start_nosent", "audit_a_dbltap_skip_card", "audit_a_dict_homophone", "audit_a_duel_quit_leak", "audit_a_exam_timer_reload", "audit_a_fast_tap_next", "audit_a_gram_order_tiles", "audit_a_hint_ret_skip", "audit_a_listen_homophone", "audit_a_proper_cap_hint", "audit_a_resume_gl_card", "audit_a_resume_up_lost", "audit_a_sent2_leak", "audit_a_stage_label_num", "audit_a_story_same_pic", "audit_a_study_two_tab", "audit_a_today_device_tz", "audit_a_town_prac_count", "audit_a_try2_resume_reset", "audit_a_up_wrong_word_stat", "audit_a_vhear_son", "audit_b_arcade_day_flip", "audit_b_boss_counter_reset", "audit_b_boss_sw_estimate", "audit_b_buy_no_rid", "audit_b_ck2_midnight", "audit_b_cloud_old_overwrite", "audit_b_cup_team_recalc", "audit_b_daycap_clock_flip", "audit_b_device_clock_daily", "audit_b_fb_flush_patch_drop", "audit_b_fb_inc_double", "audit_b_fbq_two_tabs_inc", "audit_b_prize_race", "audit_b_shop_dbltap_confirm", "audit_b_town_bfcache_kid", "audit_b_town_friquiz_twotab", "audit_b_twotab_study_overwrite", "audit_c_acct_no_move_ask", "audit_c_acon_offline_unlock", "audit_c_bind_before_ask", "audit_c_known_dev_no_secret", "audit_c_login_global_wait", "audit_c_pack_device_keys", "audit_c_two_tab_stale", "audit_d_kicked_public_up", "audit_d_nick_after_login", "audit_d_priv_login", "audit_j_has_answer_leak", "audit_i_timer_leak", "audit_e_late_join", "audit_h_mission_small"]   # (v754 P2 2-1-E) 1차·2차 점검 고친 것 — 두 줄(HY_WORKERS=2) 같이 돌려 통과 · 같이 돌 때 흔들린 셋(day_resume_count · midnight_srs_up · midnight_streak)은 혼자 통과라 아직 뺌
FAST += ["ph754", "guest753", "pack753", "small753"]   # (v754 P5 · P6-3 · P6-4 · 2-3 ⑦ · 2차 D) 사이트 워드 ❤️ · 개구리 힌트 · 스티커북 · 단어 손님 40 · 다 같이 채우기 · 컬러팡 이름표 360
FAST += ["split753"]   # (v753) 📦 index.html 나누기 — HYMOD 필요할 때 받기 · 미리 넣기(webdriver) · 카드 (0-2f 에서 진짜 묶음 길 더함)
FAST += ["mirror753"]   # (v753) 🪞 미러(가짜 jsDelivr 두 번째 서버) — 깃허브가 늦으면 미러 · 지문 틀림·404 면 꺼짐 · 진짜 jsDelivr 로는 안 나감
FAST += ["dl753"]   # (v753) 📥 받는 양 재기 — 첫 방문 · 새 버전 때 다시 받는 파일 (slowsrv 로그 · HY_LAZY 아이 기기 길)
FAST += ["arena747c", "arena750"]   # (v747c) 물총 물 잔상 — 다른 가지와 FAST 줄이 겹치지 않게 따로 붙임
FAST += ["mix777", "safe777", "bye777", "twin777", "dart777", "bowl777"]   # (v777) 마을에 있는 동안 새 버전이 깔릴 때 섞임 · 새 다트 · 새 볼링
FAST += ["mglazy753"]   # (v753) 0-4 ④ 오락실 게임 파일 나중에 받기 · 「준비 중」/「다시」 카드 · 섬 뜬 뒤 15초 미리 받기 (나머지 오락실 시험은 자동 시험 기본 = 예전처럼 다 받음)
FAST += ["rules753"]   # (v753) 7-1a 규칙 판정기 — 진짜 server/firebase-rules.json 표 시험(gs_rules753.js) + 가짜 서버가 판정기로 도는지(gs_fakesrv753.js) · 노드만
FAST += ["chat753", "town753"]   # (v754 P4) 💬 채팅 2주차 — 부하 · 🔒 잠금 · 🔇 쉬기 · 🚩 · 🙈 · 🌟 스티커 · 👫 둘이 방 · 관리 💬 · 🧑‍🏫 선생님 기기 / 🏝 마을 📮 자유 편지 · 유치부 · 띠 (town753 = 진짜 3D)
FAST += ["rain754"]   # (v754 2-4) 🌧 My Town 새 비 — 3D 빗줄기·튀는 물방울·물결 · 겨울 섬 ❄️ 눈(위 띠·섬 시계) · 옛 줄무늬 #rain 없음 · 가볍게 0~3 단계 · 움직임 줄이기 (진짜 3D)
FAST += ["hud754"]   # (v754 4차 시안 P0b-HUD) 🏝 섬 단추 안 A(「…」 하나 · 작게) + 안 B(걷는 동안 흐려짐) · 왼쪽 위 「내 그림」(캐릭터 9 · 얼굴 · 펫 · 스티커 · 테두리 6) · 친구 이름표 그림 · 채팅 p · Mia 한 줄 (진짜 3D)
FAST += ["mgfriend754"]   # (v754 4차 시안 P3-mgfriend) 🎮 오락실 문 위 칩 · 누가 하는지 판 · 「같이 하기」(방 목록 없이 바로 친구 방) · 「나도 하기」 · /hy/day/mgw (진짜 3D)
FAST += ["dart754"]   # (v754 P6-0b) 🎯 다트 새 던지기 — 위로 튕기는 세기 · 불규칙 손 떨림(꾹 1.2초 뒤 커짐) · 라운드 목표 · 301 · 봇 4종(BULL 이상 20~30%) · 🪙 평균 (진짜 3D)
FAST += ["swver753"]   # (v753 0-9) 🧷 새 버전 날 모양/단어 파일 섞임 막기 — index ?h= 지문 쪽지 · 옛 서비스 워커(v752)도 새 파일 · 끊기면 저장본으로 켬 · swhash --check
FAST += ["joy753"]   # (v753 P3-2) 🕹 섬 걷기 — e.code 키(한글 입력 상태) · blur/pagehide 손 뗌 · 💬 글 칸 · 6장/초에도 실제 빠르기 · 벽 안 뚫림 (진짜 3D → 무거운 줄)
FAST += ["door753"]   # (v753 P3-2 ③) 🚪 문 봇 — 섬의 모든 문(아이 집·가게·시설·버섯 집·오락실·돌아오는 자리·텃밭) 광장까지 · 둘레 트인 칸 ≥3 · 조이스틱 8방향 · 🧲 문 자석 · 48채 섬 · 막힌 문 뚫기 (진짜 3D → 무거운 줄)
FAST += ["arenahost753"]   # (v753 P3-3 S7 나) 💦 방장이 바뀌면 봇 줄 비우기 (진짜 3D → 무거운 줄) · mgmove753(① 봇 움직임 ② 난이도 ③④ 발판)은 맨 위 FAST 줄에 한 번만
FAST += ["now753", "now753_town"]   # (v753 P1-B) 🟢 지금 접속 — 아이 기기 now.js(/hy/now 쓰기 · 🆘 · 선생님 말 띠 · 규칙 초안 판정) · My Town 쪽(진짜 3D)
FAST += ["load753"]   # (v753 P1-B2) 📦 받는 동안 화면 안에서 — 문법 처음 열 때 화면 틀 · 수업 게임 입장 창(받기 전에 바로 · 로그인한 아이 큰 단추 하나)
FAST += ["adm753"]   # (v753 P1) 📋 선생님 관리 화면 — part_A(P1-A 1-7 버그 넷 · 비밀번호 칸 먼저 · 꼭대기 「1」 · :has 없앰) · part_C~H(P1-C 지금 접속 · P1-D 📊 기록 4주 · P1-E ⚔️ 수업 · P1-F 숙제 · P1-G 명단·계정 · P1-H PC 레일) · 줄마다 part_X 를 더함
FAST += ["hw753"]   # (v753 P1-F) 📌 틀린 것으로 숙제 — 선생님 한 장(📕 단어 · 📒 문법) · 아이 지도 칩 「📌 단어 숙제」 · 두 번 맞히기 · /hy/hw/res
FAST += ["acct753"]   # (v753 P1-G) 🏫 학원 패드 「🚪 모두 종료」(/hy/acon/out · 40초 안 저장하고 나감 · 저장 못 하면 안 나감) · 🙋 게스트 단추(/hy/acon/gst) · 규칙 /hy/acon
FAST += ["p1fix753"]   # (v753 P1 고침) 🏫 모두 종료 · 🙋 게스트 = 시트 서버 acctAcon(기기 쓰기 401) · acctOn 은 on/at 만 · 🪙 「코인」 조치 — gs_p1fix753.js · 노드만
FAST += ["kidrow753"]   # (v753 핫픽스 · main 쪽 가지 claude/determined-archimedes-cyjj20 c03430a3 와 같음) 🛠 관리 화면 — 시트 「주간 체크」 줄을 이름이 조금 달라도 찾기 · 두 줄이면 안 붙임 · 못 찾으면 ✕ 대신 ?
FAST += ["acsw755"]   # (v755) 🔁 계정 바꾸기 — 한 패드 두 아이 번갈아 · 휴대폰 · 💎·🪙·🐷 저금이 그 아이 계정을 따라감 (사용자 12-21 「계정 바꿀 때 보석이랑 코인 옮겨지는 거 확인했어?」)
FAST += ["draw756"]   # (v756) 🎨 그림 맞히기 혼자 — 다 그린 뒤 도구판 숨김 · 그림첩 한 번만 · 그림첩 위 「◀ 메뉴」 (사용자 12-21 「창이 겹쳐서 안 나가진다」)
SLOW = ["runsweep", "sweep1", "board440full", "ppall"]   # (v738) ppall = 시험지 전체 점검 (혼자 6분)
TIMEOUT = {"runsweep": 1800, "sweep1": 3600, "board440full": 3600, "tour738": 1500, "ppall": 1500}
TIMEOUT["adm753"] = 1200   # (v753 P1-H) part_A~H 혼자 약 5분 30초 · 여럿 함께 돌면 10분 넘을 수 있음

BAD_LINE = re.compile(r"(\berrs\s*\[(?!\s*\]))|(^\s*BAD\b(?!:\s*0\s*$))|(\bError:)|(^ERR\b)")   # (v684) 「BAD: 0」(나쁜 것 0개) 줄은 실패 아님

def check_output(out):
    bad = []
    for ln in out.splitlines():
        if ln.startswith("OK "): continue   # (v684) 통과한 줄 안의 'Error:' 글자(시험이 일부러 낸 오류 이름 등)는 실패가 아님 — guard623·fruit636·draw635·c4637·bowl638 판정 착각
        l2 = re.sub(r"'C:(Failed to load[^']*|An unknown error occurred when fetching the script\.)',?\s*", "", ln)   # 바깥 주소 막힘은 정상
        l2 = re.sub(r"\[\s*,?\s*\]", "[]", l2)
        if BAD_LINE.search(l2): bad.append(ln.strip()[:200])
    return bad

FLAKY = {}   # (v399) 처음 실패하고 다시 돌려 통과한 테스트 — 컴퓨터가 느려 시간이 모자란 것일 수 있어 한 번 더 혼자 돌려 봄

def run_test(name):
    """(v738) 한 번만 돌림 — 실패한 것은 다 끝난 뒤 하나씩 혼자 다시 (main 의 「혼자 다시」) · 예전엔 바로 그 자리에서 다시 돌려
       다른 시험이 같이 도는 무거운 때 또 실패 → 「두 번 다 실패」 (CPU 2개 기계에서 새로 고침 시험 acct723 exp376 aud377 이 그랬음)"""
    return run_once(name)

# (v690) 사용자 「2번은 없애자」 — 새 섬(v610) 전 옛 마당·마을 시험 town407 · land415 는 지움 (v687 LEGACY 목록도 없앰)
# (v753) 옛 섬 v4 를 지움 — 옛 섬에서 돌던 farm580 · yqa580 · yguide586 · polish576 은 새 섬으로 옮김 (V4_ONLY · HY_V4 없앰)
def run_once(name):
    t0 = time.time()
    try:
        env = dict(os.environ)
        p = subprocess.run([sys.executable, os.path.join(HERE, name + ".py")], cwd=HERE,
                           capture_output=True, text=True, timeout=TIMEOUT.get(name, 600), env=env)
        out = p.stdout + p.stderr; code = p.returncode
    except subprocess.TimeoutExpired as e:
        out = (e.stdout or "") if isinstance(e.stdout, str) else ""; code = "timeout"
    probs = []
    if code != 0: probs.append("종료 코드 %s" % code)
    if "Traceback" in out: probs.append("Traceback")
    probs += check_output(out)
    with open(os.path.join(HERE, "out", name + ".log"), "w") as f: f.write(out)
    return name, round(time.time() - t0), probs

def basic_checks():
    probs = []
    html = open(os.path.join(ROOT, "index.html"), encoding="utf8").read()
    sw = open(os.path.join(ROOT, "sw.js"), encoding="utf8").read()
    gv = re.search(r'const GAME_VER = "(v\d+)"', html); sv = re.search(r'VERSION = "hyeng-(v\d+)"', sw)
    if not gv or not sv or gv.group(1) != sv.group(1):
        probs.append("버전 불일치: GAME_VER=%s sw.js=%s" % (gv and gv.group(1), sv and sv.group(1)))
    # (v337) QA: v336 을 올렸는데 버전이 v335 그대로였다 (둘이 같이 낡아서 위 검사는 통과) → main 과 게임 파일이 다르면 버전이 main 보다 커야 함
    try:
        mh = subprocess.run(["git", "-C", ROOT, "show", "main:index.html"], capture_output=True, text=True)
        mv = re.search(r'const GAME_VER = "v(\d+)"', mh.stdout or "")
        if mh.returncode == 0 and mv and gv and mh.stdout != html and int(gv.group(1)[1:]) <= int(mv.group(1)):
            probs.append("버전을 올리세요: main 과 index.html 이 다른데 GAME_VER=%s (main v%s)" % (gv.group(1), mv.group(1)))
    except Exception as e:
        print("버전 비교 건너뜀:", e)
    js = ("const s=require('fs').readFileSync(%r,'utf8'); const m=s.match(/<script>([\\s\\S]*?)<\\/script>/g)||[];"
          "let bad=0; m.forEach((x,i)=>{ try{ new Function(x.replace(/^<script>|<\\/script>$/g,'')); }catch(e){ bad++; console.log('script '+i+': '+e.message); } });"
          "console.log('scripts '+m.length+' bad '+bad);") % os.path.join(ROOT, "index.html")
    r = subprocess.run(["node", "-e", js], capture_output=True, text=True)
    if "bad 0" not in r.stdout: probs.append("스크립트 문법: " + r.stdout.strip()[:300])
    # (v753) 📦 나눈 파일(js/*.js) 문법 · 지문(sw.js HASH · index.html MODH) · 대역 검사
    import glob
    for f in sorted(glob.glob(os.path.join(ROOT, "js", "*.js"))):
        r = subprocess.run(["node", "-e", "new Function(require('fs').readFileSync(%r,'utf8'))" % f], capture_output=True, text=True)
        if r.returncode: probs.append("%s 문법: %s" % (os.path.relpath(f, ROOT), (r.stderr.strip().split("\n") or [""])[-1][:200]))
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "swhash.py"), "--check"], capture_output=True, text=True)
    if r.returncode: probs.append("swhash: " + (r.stdout + r.stderr).strip()[-200:])
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "modcheck.py")], capture_output=True, text=True)
    if r.returncode: probs.append("modcheck: " + " | ".join(l for l in r.stdout.splitlines() if l.startswith("❌"))[:400])
    for f in ["data/dex1.json", "data/dex2.json", "data/dex3.json", "data/easy.json", "data/talk.json", "data/bex.json"]:
        try: json.load(open(os.path.join(ROOT, f), encoding="utf8"))
        except Exception as e: probs.append("%s 읽기 실패: %s" % (f, e))
    r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "words", "sync.py"), "--check"], capture_output=True, text=True)   # (v280) 단어 자동 칸
    if r.returncode: probs.append("단어 자동 칸: " + (r.stdout + r.stderr).strip()[-200:])
    for g in ["g12", "g34", "g56"]:
        r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "talk", "check.py"), g], capture_output=True, text=True)
        if "BAD" in r.stdout or "missing count 0" not in r.stdout or r.returncode: probs.append("대화 %s: %s" % (g, r.stdout.strip()[-200:]))
    return probs

def heavy(name):
    """(v700) 진짜 3D(마을 섬·놀이 공원) 시험 — 파일 안에 HY_REAL3D 가 있으면 무거움"""
    try: return "HY_REAL3D" in open(os.path.join(HERE, name + ".py"), encoding="utf8").read()
    except Exception: return False

def changed_names(names):
    """(v700) --changed: main 과 다른 파일만 보고 고름 — 게임(index.html·data)이면 가벼운 시험, 마을(proto/·guard·emoji-dom)이면 3D 시험, 바뀐 시험 파일은 그대로"""
    r = subprocess.run(["git", "-C", ROOT, "diff", "--name-only", "origin/main"], capture_output=True, text=True)
    files = [f for f in (r.stdout or "").split() if f]
    game = any(f in ("index.html", "sw.js", "guard.js", "emoji-dom.js") or f.startswith(("data/", "js/", "css/")) for f in files)   # (v753 검토) index.html 에서 나눈 js/ · css/ 도 게임
    town = any(f.startswith("proto/") or f in ("guard.js", "emoji-dom.js") or f.startswith("assets/town/") for f in files)
    own = {os.path.basename(f)[:-3] for f in files if f.startswith("tools/tests/") and f.endswith(".py")}
    out = [n for n in names if n in own or (heavy(n) and town) or (not heavy(n) and game)]
    print("  바뀐 파일 %d개 → 게임 %s · 마을 %s · 시험 파일 %d개" % (len(files), "예" if game else "아니요", "예" if town else "아니요", len(own)))
    return out

def main():
    """python3 run_all.py [--quick | --town | --changed] [--slow] [이름 …]
       --quick = 3D 아닌 것만 · --town = 3D(마을)만 · --changed = main 과 다른 파일에 맞춰 고름.
       가벼운 시험(HY_WORKERS, 기본 3개씩)과 3D 시험(HY_HEAVY, 기본 1개씩)을 따로 줄 세워 같이 돌림 — 3D 둘이 겹쳐 페이지 열기 시간 초과가 나던 것"""
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    names = args or (FAST + (SLOW if "--slow" in sys.argv else []))
    if not args and "--quick" in sys.argv: names = [n for n in names if not heavy(n)]
    if not args and "--town" in sys.argv: names = [n for n in names if heavy(n)]
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    print("== 기본 검사"); bp = basic_checks()
    print("  " + ("통과" if not bp else "\n  ".join("❌ " + x for x in bp)))
    if not args and "--changed" in sys.argv: names = changed_names(names)
    H = [n for n in names if heavy(n)]; Lt = [n for n in names if n not in H]
    lw, hw = int(os.environ.get("HY_WORKERS", "3")), int(os.environ.get("HY_HEAVY", "1"))
    print("== 테스트 %d개 (가벼운 것 %d개 %d줄 · 3D %d개 %d줄)" % (len(names), len(Lt), lw, len(H), hw), flush=True)
    fails, T = [], {}; t0 = time.time()
    from concurrent.futures import as_completed
    with ThreadPoolExecutor(max_workers=max(1, lw)) as ex1, ThreadPoolExecutor(max_workers=max(1, hw)) as ex2:
        futs = [ex2.submit(run_test, n) for n in H] + [ex1.submit(run_test, n) for n in Lt]
        for f in as_completed(futs):
            name, secs, probs = f.result(); T[name] = secs
            print("  %s %-12s %4ds%s" % ("✅" if not probs else "🔸", name, secs, "" if not probs else "  " + " | ".join(probs[:3]) + " → 끝나고 혼자 다시"), flush=True)
            if probs: fails.append((name, probs))
    if fails and os.environ.get("HY_RETRY", "1") != "0":
        print("== 실패한 %d개를 하나씩 혼자 다시 (다른 시험 없이)" % len(fails), flush=True)
        again = []
        for name, first in fails:
            _, secs, probs = run_once(name); T[name] += secs
            print("  %s %-12s %4ds%s" % ("✅" if not probs else "❌", name, secs, "  혼자면 통과 (같이 돌 때만 실패)" if not probs else "  혼자도 실패 | " + " | ".join(probs[:3])), flush=True)
            if probs: again.append(name)
            else: FLAKY[name] = first[:2]
        fails = again
    else: fails = [n for n, _ in fails]
    for n, why in FLAKY.items(): print("  ⚠️ %s — 같이 돌 때 실패 · 혼자 통과 (%s) — 자주 나오면 원인 찾기" % (n, " | ".join(why)))
    slow = sorted(T.items(), key=lambda x: -x[1])[:5]
    print("== 걸린 시간 %d분 · 오래 걸린 것: %s" % (round((time.time() - t0) / 60), ", ".join("%s %ds" % x for x in slow)))
    ok = not bp and not fails
    print("== 결과:", "모두 통과 ✅" if ok else "실패 ❌ (%s) — 자세한 출력은 tools/tests/out/<이름>.log" % ", ".join(fails + (["기본 검사"] if bp else [])))
    sys.exit(0 if ok else 1)

if __name__ == "__main__":
    main()
