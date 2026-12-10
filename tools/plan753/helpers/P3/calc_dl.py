"""P3 계획용 — My Town 친구 위치 1시간 다운로드 셈 (코드 그대로의 글 모양으로 바이트를 셈)
   지금 코드: house.html vlSend() — 움직이면 0.25초 넘을 때마다(60fps = 16프레임 = 0.267초 → 3.75번/초) · 가만히 3초마다 1번
             NET.put(VLN.path+"/"+myCode+"/p", [x(.2f), z(.2f), 얼굴(.2f), 동작, Date.now()]) · 받는 쪽 = 섬 경로 전체 계속 받기(SSE) → 내 것도 돌아옴
   Firebase 계속 받기 한 번 = 'event: put\\ndata: {"path":"/<코드>/p","data":[...]}\\n\\n' + 포장(TLS 기록 22 + HTTP 덩어리 9 ≈ 30, 짐작)
   python3 -I calc_dl.py"""
import json, random, math, os
HERE = os.path.dirname(os.path.abspath(__file__))
OVH = 30   # 한 번 보낼 때 포장 (짐작) — TLS1.3 기록 머리·꼬리 22 + HTTP/2 DATA 머리 9

def ev(data):
    return len(('event: put\ndata: ' + json.dumps({"path": "/TOTO7/p", "data": data}, separators=(",", ":")) + '\n\n').encode())

B_OLD = ev([97.51, 168.32, 3.08, "walk", 1796878498025])
B_NEW = ev([97.51, 168.32, 3.08, "walk", 1796878498025, 3.4, -0.1, 0])          # 같은 자리 · 빠르기 vx,vz · 순간이동 번호 (옛 게임은 앞 5칸만 읽음)
B_NEW1 = ev([97.5, 168.3, 3.1, "walk", 1796878498025, 3.4, -0.1, 0])            # 소수 한 자리
B_Z = ev([975, 1683, 31, 1, 123456, 34, -1, 0])                                   # 구역 경로(새 경로)라면 정수로 줄인 모양 (x·z·얼굴·빠르기 ×10 · 동작 번호 · 시각 = 그날 0.1초 단위)

RATE15 = {"walk": 1.65, "idle": 1 / 10}
RATE = {"old": {"walk": 3.75, "idle": 1 / 3}, "new": {"walk": 2.2, "idle": 1 / 10}}   # new 걷기 = 0.5초마다 + 출발·멈춤·꺾기 (sim_recv: 걷는 동안 ≈2.2)

def hour(n_send, n_recv, walk_frac, rate, B, ovh=OVH):
    r = walk_frac * rate["walk"] + (1 - walk_frac) * rate["idle"]
    return n_send * n_recv * r * 3600 * (B + ovh) / 1e6

out = {"bytes": {"old": B_OLD, "new": B_NEW, "new1": B_NEW1, "zoneInt": B_Z, "overhead_guess": OVH}}
rows = []
for wf in (0.5, 0.7, 1.0):
    rows.append({"walk": wf,
                 "old_MB": round(hour(15, 15, wf, RATE["old"], B_OLD), 1),
                 "old_payloadOnly_MB": round(hour(15, 15, wf, RATE["old"], B_OLD, 0), 1),
                 "new_MB": round(hour(15, 15, wf, RATE["new"], B_NEW), 1),
                 "new1_MB": round(hour(15, 15, wf, RATE["new"], B_NEW1), 1),
                 "newZoneInt_sameCell_MB": round(hour(15, 15, wf, RATE["new"], B_Z), 1)})
out["same_place_15"] = rows
out["same_place_15_walk15perSec"] = round(hour(15, 15, 0.5, RATE15, B_Z), 1)
# PUT 답장(내려받기로 셈 · 짐작): 지금은 쓴 값을 그대로 돌려줌(~40B + 머리) → ?print=silent 면 본문 없음(204)
out["put_reply_body_MB_15kids_walk50"] = {"old": round(15 * (0.5 * 3.75 + 0.5 / 3) * 3600 * 40 / 1e6, 1), "new_silent": 0.0}
# 2초 받기(SSE 가 막힌 기기): 섬 전체 GET · 아이 한 명 기록 ≈ {"i":{"n","av","at"},"p":[...]} 바이트
rec = len(json.dumps({"i": {"n": "토토", "av": {"skin": 0, "hair": "short", "hc": 1, "style": "tee", "top": 1, "pc": 0, "sc": 0, "hat": "straw", "acc": "none", "expr": "smile"}, "at": 1796878498025}, "p": [97.51, 168.32, 3.08, "walk", 1796878498025]}, ensure_ascii=False).encode()) + 8
out["poll_fallback_per_kid_MB_h_15"] = round(15 * rec * 0.5 * 3600 / 1e6, 1)
out["record_bytes"] = rec

# ── 구역(3×3 · 80칸 · 광장 가운데) + 경계 20칸 겹쳐 쓰기 — 아이들이 섬 여기저기 있을 때
SPOTS = [("plaza", 0, 0, .30), ("arcade", 108, 8, .20), ("home_w", -45, 20, .10), ("home_e", 45, 20, .10), ("lake", 88, -74, .08), ("farm", -100, 10, .07), ("market", 0, -28, .07), ("mine", 0, -90, .04), ("vil", -82, 66, .04)]
def cell(x, z, S=80):
    return (math.floor((x + S / 2) / S), math.floor((z + S / 2) / S))
def wset(x, z, S=80, M=20):
    c = cell(x, z, S); out = {c}
    for dx in (-M, 0, M):
        for dz in (-M, 0, M):
            out.add(cell(x + dx, z + dz, S))
    return out
def spread(n=15, trials=4000, arcade_pause=True, S=80, M=20, seed=5):
    rnd = random.Random(seed); pairs_all = 0; pairs_zone = 0; pairs_zone_ap = 0; writes = 0
    for _ in range(trials):
        kids = []
        for _k in range(n):
            u = rnd.random(); acc = 0
            for nm, x, z, w in SPOTS:
                acc += w
                if u <= acc: break
            kids.append((nm, x + rnd.uniform(-9, 9), z + rnd.uniform(-9, 9)))
        # 오락실 근처 아이 중 절반은 게임 안(MG.on) → 받지도 보내지도 않음 (짐작)
        inmg = [k[0] == "arcade" and rnd.random() < .5 for k in kids]
        for i, s in enumerate(kids):
            ws = wset(s[1], s[2], S, M); writes += len(ws)
            for j, l in enumerate(kids):
                pairs_all += 1
                if cell(l[1], l[2], S) in ws:
                    pairs_zone += 1
                    if not (arcade_pause and (inmg[i] or inmg[j])): pairs_zone_ap += 1
    tot = trials * n * n
    return {"recvShare_singlePath": 1.0, "recvShare_zones": round(pairs_zone / tot, 3), "recvShare_zones_arcadePause": round(pairs_zone_ap / tot, 3), "writesPerSend": round(writes / (trials * n), 2)}
# 구역 = 가장 가까운 구역 가운데 (섬마다 · 본섬은 서·가운데·동·북) — 경계가 바다·다리에 오게 · 경계에서 15칸 안이면 옆 구역에도 씀
ZC = {"plaza":(0,-4), "hoodW":(-48,26), "hoodE":(48,26), "north":(-14,-40), "park":(108,6), "lake":(86,-74), "farm":(-108,8), "mine":(0,-96), "vil":(-82,66), "beach":(0,74)}
def vcell(x, z):
    return min(ZC, key=lambda k: math.hypot(x-ZC[k][0], z-ZC[k][1]))
def vset(x, z, M=15):
    d = sorted((math.hypot(x-c[0], z-c[1]), k) for k, c in ZC.items()); return {k for dd, k in d if dd - d[0][0] <= 2*M}
def spread_v(n=15, trials=4000, seed=5):
    rnd = random.Random(seed); pz = 0; pza = 0; writes = 0
    for _ in range(trials):
        kids = []
        for _k in range(n):
            u = rnd.random(); acc = 0
            for nm, x, z, w in SPOTS:
                acc += w
                if u <= acc: break
            kids.append((nm, x + rnd.uniform(-9, 9), z + rnd.uniform(-9, 9)))
        inmg = [k[0] == "arcade" and rnd.random() < .5 for k in kids]
        for i, s in enumerate(kids):
            ws = vset(s[1], s[2]); writes += len(ws)
            for j, l in enumerate(kids):
                if vcell(l[1], l[2]) in ws:
                    pz += 1
                    if not (inmg[i] or inmg[j]): pza += 1
    tot = trials * n * n
    return {"recvShare_zones": round(pz / tot, 3), "recvShare_zones_arcadePause": round(pza / tot, 3), "writesPerSend": round(writes / (trials * n), 2)}
out["spread_15_voronoi"] = spread_v()
out["key_spot_zone"] = {nm: [vcell(x, z), sorted(vset(x, z))] for nm, x, z, w in SPOTS}
sp = spread(); out["spread_15"] = sp
base = hour(15, 15, 0.5, RATE["new"], B_NEW)
out["spread_15_MB_voronoi"] = {"new_zones_arcadePause": round(hour(15, 15, 0.5, RATE["new"], B_Z) * out["spread_15_voronoi"]["recvShare_zones_arcadePause"], 1)}
out["spread_15_MB"] = {"old_singlePath": round(hour(15, 15, 0.5, RATE["old"], B_OLD), 1), "new_singlePath": round(base, 1),
                       "new_zones": round(hour(15, 15, 0.5, RATE["new"], B_Z) * sp["recvShare_zones"], 1),
                       "new_zones_arcadePause": round(hour(15, 15, 0.5, RATE["new"], B_Z) * sp["recvShare_zones_arcadePause"], 1)}
sp30 = spread(n=30, trials=1500); out["spread_30"] = sp30
out["spread_30_MB"] = {"old_singlePath": round(hour(30, 30, 0.5, RATE["old"], B_OLD), 1), "new_singlePath": round(hour(30, 30, 0.5, RATE["new"], B_NEW), 1),
                       "new_zones_arcadePause": round(hour(30, 30, 0.5, RATE["new"], B_Z) * sp30["recvShare_zones_arcadePause"], 1)}
# 하루(무료 360MB) — 학원 5시간 · 섬에 평균 6명 · 가장 많을 때 15명 1시간 (짐작)
avg6 = hour(6, 6, 0.5, RATE["old"], B_OLD)
out["day_guess_MB"] = {"old": round(avg6 * 4 + hour(15, 15, .5, RATE["old"], B_OLD), 0), "new_zones": round((hour(6, 6, .5, RATE["new"], B_Z) * 4 + hour(15, 15, .5, RATE["new"], B_Z)) * sp["recvShare_zones_arcadePause"], 0),
                       "new_singlePath": round(hour(6, 6, .5, RATE["new"], B_NEW) * 4 + hour(15, 15, .5, RATE["new"], B_NEW), 0)}
json.dump(out, open(os.path.join(HERE, "calc_dl.json"), "w"), ensure_ascii=False, indent=1)
print(json.dumps(out, ensure_ascii=False, indent=1))
