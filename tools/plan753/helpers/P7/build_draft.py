"""P7 계획: 지금 server/firebase-rules.json 에 v753 새 칸 초안을 더해 rules753_draft.json(단계 A · 옛 게임과 같이 돔)과
   rules753_phaseB.json(1~2주 뒤 · /kchat/a 도 3초 간격 꼭)을 만든다. 저장소 파일은 읽기만.
   (안) = 다른 단계 담당이 칸 이름을 정함 — 이름이 바뀌면 여기만 고치면 됨"""
import json, copy, os
HERE = os.path.dirname(os.path.abspath(__file__))
cur = json.load(open("/home/user/HY-ENG/server/firebase-rules.json", encoding="utf8"))
R = copy.deepcopy(cur); hy = R["rules"]["hy"]; kc = R["rules"]["kchat"]
DEV = "auth != null && root.child('kdev').child(auth.uid).child(auth.dk).val() === true"
ME = lambda v: DEV + " && auth.uid === " + v
NM = "newData.isString() && newData.val().length > 0 && newData.val().length <= 12 && !newData.val().matches(/선\\s*생\\s*님|쌤|관\\s*리\\s*자|운\\s*영\\s*자|원\\s*장\\s*님|teacher|admin|staff|manager/i)"
BAD = open(os.path.join(HERE, "..", "P4", "rules_regex_draft.txt"), encoding="utf8").read().strip()
TXT = lambda n: "newData.isString() && newData.val().length > 0 && newData.val().length <= %d && !newData.val().matches(/%s/i)" % (n, BAD)
NUM = lambda a, b: "newData.isNumber() && newData.val() >= %s && newData.val() <= %s" % (a, b)
STR = lambda n: "newData.isString() && newData.val().length <= %d" % n
AT = "newData.isNumber() && newData.val() <= now + 120000 && newData.val() >= now - 600000"
MUTE = "(!root.child('kchat').child('mute').child(auth.uid).exists() || root.child('kchat').child('mute').child(auth.uid).val() < now)"
LAST = "newData.parent().parent().parent().child('last').child(auth.uid).val() === now"   # 같은 PATCH 로 /kchat/last/<나> = {.sv:timestamp}
PAIR = "$pair.matches(/^k_[0-9a-z]{6,40}~k_[0-9a-z]{6,40}$/) && ($pair.beginsWith(auth.uid + '~') || $pair.endsWith('~' + auth.uid))"

# ── 1-1 🟢 지금 접속 /hy/now/<uid> (P1 칸 이름 안) — 로그인한 아이 · 자기 칸만 · 나가면 지움 ──
hy["now"] = {"$k": {
  ".write": ME("$k"),
  ".validate": "newData.hasChildren(['n','w','at'])",
  "n": {".validate": NM}, "t": {".validate": STR(24)}, "r": {".validate": STR(24)},   # r = 명단 번호(관리 화면이 명단과 잇기 · 안)
  "w": {".validate": "newData.isString() && newData.val().matches(/^(home|s|m|r|c|g|p|x)$/)"},   # (안) 곳: s 공부 · m My Town · r 달리기 · c 수업 · g 오락실 · p 파닉스
  "m": {".validate": STR(8)}, "d": {".validate": STR(30)},
  "q": {".validate": NUM(0, 200)}, "tot": {".validate": NUM(0, 200)}, "ok": {".validate": NUM(0, 200)}, "ng": {".validate": NUM(0, 200)},
  "h": {".validate": "newData.isString() && newData.val().matches(/^[01.]{0,30}$/)"},
  "x": {".validate": "newData.hasChildren(['w'])", "w": {".validate": STR(30)}, "a": {".validate": STR(40)}, "k": {".validate": NUM(0, 9)}, "$o": {".validate": False}},
  "p": {"$i": {".validate": "$i.matches(/^[01]$/) && newData.isNumber()"}},
  "f": {".validate": STR(40)}, "sc": {".validate": NUM(0, 10000000)}, "li": {".validate": "newData.isNumber()"},
  "at": {".validate": "newData.isNumber() && newData.val() <= now + 120000"},
  "$other": {".validate": False}}}
# ── 1-1 💬 선생님 정해진 말 /hy/msg/<uid>/<id> — 만들기는 Code.gs(nowMsg · 서버 비밀)만 · 아이는 자기 것 지우기만 ──
hy["msg"] = {"$k": {"$id": {
  ".write": ME("$k") + " && !newData.exists()",
  ".validate": "newData.hasChildren(['e','at']) && newData.child('e').isString() && newData.child('e').val().matches(/^(clap|tip|hand|moon)$/) && (!newData.child('g').exists() || (newData.child('g').isNumber() && newData.child('g').val() >= 0 && newData.child('g').val() <= 5)) && newData.child('at').isNumber()"}}}
# ── 규칙 버전 표 (관리 화면 ⚙️ 서버 카드가 써 봄: 200 = v753 규칙 들어감 · 401 = 아직) ──
hy["rv"] = {"$v": {".write": "$v === 'r753'", ".validate": "newData.isNumber()"}}
# ── 6-1·6-2 🧱 블록 팡 · 🏎 카트 순위 = /hy/day/<bpD·bpW·bpM·kt1W…><날·주·달>/<집 코드> (과일 합치기 frW 와 같은 꼴) ──
d = hy["day"]["$d"]["$k"]
d[".validate"] = "(" + d[".validate"] + ") && (!$d.matches(/^(bp|kt[1-3])[DWMA]/) || ($k.matches(/^[A-Z2-9]{5}$/) && newData.hasChildren(['n','s','at']) && newData.child('n').isString() && newData.child('n').val().length <= 12 && newData.child('s').isNumber() && newData.child('s').val() >= 0 && newData.child('s').val() <= 9999999 && newData.child('at').isNumber()))"
# ── 6-4 🤝 다 같이 채우기 /hy/isle/pack/<곳>/by/<집 코드> {n, at, i:{물건:수}} · 다 차면 done 한 번 ──
hy["isle"]["pack"] = {"$s": {
  "by": {"$c": {
    ".write": "$s.matches(/^(sw|se|nw)[1-9]?$/) && $c.matches(/^[A-Z2-9]{5}$/) && newData.exists()",
    ".validate": "newData.hasChildren(['n','at','i'])",
    "n": {".validate": "newData.isString() && newData.val().length <= 12"}, "at": {".validate": "newData.isNumber()"},
    "i": {"$it": {".validate": "$it.matches(/^[a-z_]{2,16}$/) && newData.isNumber() && newData.val() >= 0 && newData.val() <= 99 && (!data.exists() || newData.val() >= data.val())"}},
    "$o": {".validate": False}}},
  "done": {".write": "$s.matches(/^(sw|se|nw)[1-9]?$/) && !data.exists()",
           ".validate": "newData.hasChildren(['at','by']) && newData.child('at').isNumber() && newData.child('by').isString() && newData.child('by').val().matches(/^[A-Z2-9]{5}$/)"}}}
# ── P4 새 채팅 (P4 초안 + 고친 것) ──
A = kc["a"]["$day"]["$id"]
A_WRITE_B = A[".write"] + " && " + MUTE + " && " + LAST          # 단계 B: 3초 간격 꼭
A_WRITE_A = A[".write"] + " && " + MUTE + " && (" + LAST + " || !root.child('kchat').child('last').child(auth.uid).exists())"   # 단계 A: 아직 last 를 안 쓰는 v752 도 됨(한 번이라도 last 를 쓴 아이는 3초)
A[".write"] = A_WRITE_A
A["m"] = {".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 60"}   # 큰 방 거르기 정규식은 단계 B 에서 (v752 는 화면에서 거르고 b=1 로 보냄 · 지금 그대로)
MSGK = lambda n: {".validate": "newData.hasChildren(['u','n','m','at'])", "u": {".validate": "newData.isString() && newData.val() === auth.uid"},
  "n": {".validate": NM}, "m": {".validate": TXT(n)}, "at": {".validate": AT}, "f": {".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() < 20"},
  "b": {".validate": "newData.val() === 1"}, "$other": {".validate": False}}
kc["d"] = {"$pair": {".read": DEV + " && " + PAIR, "$id": dict(MSGK(60), **{
  ".write": DEV + " && " + PAIR + " && !data.exists() && newData.exists() && $id.matches(/^[a-z0-9_]{6,40}$/) && root.child('kchat').child('dk').child($pair).child(auth.uid).val() === true && root.child('kchat').child('dk').child($pair).child($pair.replace(auth.uid, '').replace('~', '')).val() === true && " + MUTE + " && " + LAST})}}
kc["dr"] = {"$pair": {"$id": {".write": DEV + " && " + PAIR + " && !data.exists() && newData.exists()",
  ".validate": "newData.hasChildren(['u','m']) && newData.child('u').val() === auth.uid && newData.child('m').isString() && newData.child('m').val().length <= 120"}}}
kc["dk"] = {"$pair": {".read": DEV + " && " + PAIR, "$uid": {".write": DEV + " && " + PAIR + " && $uid === auth.uid", ".validate": "newData.val() === true"}}}
kc["dl"] = {"$uid": {".read": ME("$uid"), "$pair": {".write": DEV + " && " + PAIR + " && ($pair.beginsWith($uid + '~') || $pair.endsWith('~' + $uid))",
  ".validate": "newData.hasChildren(['at','n']) && newData.child('at').isNumber() && " + "newData.child('n').isString() && newData.child('n').val().length <= 12"}}}
M = MSGK(100); M.update({"c": {".validate": "newData.isString() && newData.val().matches(/^[A-Z2-9]{5}$/)"}, "st": {".validate": "newData.isNumber() && newData.val() >= 0 && newData.val() < 40"}, "en": {".validate": "newData.val() === 1"}})
kc["m"] = {"$to": {".read": ME("$to"), "$id": dict(M, **{
  ".write": "(" + DEV + " && $to.matches(/^k_[0-9a-z]{6,40}$/) && $to !== auth.uid && !data.exists() && newData.exists() && $id.matches(/^[a-z0-9_]{6,40}$/) && " + MUTE + " && newData.parent().parent().parent().child('last').child(auth.uid).val() === now) || (" + ME("$to") + " && !newData.exists())"})}}   # 받은 아이는 지우기만
kc["mr"] = {"$to": {"$id": {".write": DEV + " && !data.exists() && newData.exists()", ".validate": "newData.hasChildren(['u','m']) && newData.child('u').val() === auth.uid && newData.child('m').isString() && newData.child('m').val().length <= 160"}}}
kc["cu"] = {".read": DEV, "$code": {".write": DEV + " && $code.matches(/^[A-Z2-9]{5}$/) && (!data.exists() || data.val() === auth.uid)", ".validate": "newData.val() === auth.uid"}}
kc["last"] = {"$uid": {".write": ME("$uid"), ".validate": "newData.val() === now && (!data.exists() || newData.val() >= data.val() + 3000)"}}
kc["mute"] = {"$uid": {".read": ME("$uid")}}
kc["cfg"] = {".read": DEV}
json.dump(R, open(os.path.join(HERE, "rules753_draft.json"), "w", encoding="utf8"), ensure_ascii=False, indent=2)
B = copy.deepcopy(R); B["rules"]["kchat"]["a"]["$day"]["$id"][".write"] = A_WRITE_B
B["rules"]["kchat"]["a"]["$day"]["$id"]["m"] = {".validate": TXT(60)}
json.dump(B, open(os.path.join(HERE, "rules753_phaseB.json"), "w", encoding="utf8"), ensure_ascii=False, indent=2)
for f in ["rules753_draft.json", "rules753_phaseB.json"]:
    s = open(os.path.join(HERE, f), encoding="utf8").read(); print(f, len(s.encode()), "B", s.count("\n"), "줄")
print("지금 규칙", os.path.getsize("/home/user/HY-ENG/server/firebase-rules.json"), "B")
