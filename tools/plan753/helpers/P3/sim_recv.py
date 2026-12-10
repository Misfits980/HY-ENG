"""P3 계획용 — 받는 쪽 이어 그리기 방법 비교 (브라우저 없이 · 같은 진짜 움직임·같은 그물 흉내)
   진짜 움직임 2가지: circle(원을 그리며 3초 걷기 · 1.5초 서기) · joy(곧게 2초 → 90도 꺾어 1초 → 1.5초 서기)
   보내기: old(지금: 움직이면 0.25초 · 3초마다) · new(움직이면 0.5초 · 출발·멈춤 바로 · 30도 넘게 꺾으면 0.2초 지나 바로 · 10초마다) — 둘 다 진짜 시간 기준
   그물: 늦음 60~250ms · 6% 는 700ms · 순서 그대로(앞이 늦으면 뒤도 밀림)
   받기: lerp(지금 VLN: dt*6 따라가기 · dt 0.05 까지) · buf(0.6초 늦게 두 점 사이) · dr(보낸 빠르기로 앞으로 + 틈은 0.2초 동안 메움)
   잼: 튄 거리(한 프레임 움직임 − 진짜 움직임, 양수만) 최대·95%·평균 · 진짜 자리와 차이(늦음) 평균·최대 · 섰는데도 움직이는 시간(초)"""
import math, random, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
V = 3.4

def truth_circle(t):
    cyc = 4.5; walked = math.floor(t / cyc) * 3 + min(3, t % cyc); a = walked * V / 4
    return (math.cos(a) * 4, math.sin(a) * 4, (t % cyc) < 3)

def truth_joy(t):
    cyc = 4.5; k = math.floor(t / cyc); u = t % cyc
    # 매 바퀴: 곧게 2초(방향 = k*90도) → 왼쪽으로 꺾어 1초 → 서기
    base = [0.0, 0.0]
    for j in range(k):
        a0 = j * math.pi / 2; base[0] += math.cos(a0) * V * 2 + math.cos(a0 + math.pi / 2) * V * 1; base[1] += math.sin(a0) * V * 2 + math.sin(a0 + math.pi / 2) * V * 1
    a0 = k * math.pi / 2
    if u < 2: return (base[0] + math.cos(a0) * V * u, base[1] + math.sin(a0) * V * u, True)
    x = base[0] + math.cos(a0) * V * 2; z = base[1] + math.sin(a0) * V * 2
    w = min(1, u - 2)
    return (x + math.cos(a0 + math.pi / 2) * V * w, z + math.sin(a0 + math.pi / 2) * V * w, u < 3)

def run(path, send, recv, fps, dur=40, seed=3):
    rnd = random.Random(seed); T = truth_circle if path == "circle" else truth_joy
    dt_f = 1.0 / fps; q = []; last_arr = 0.0; sent = None; last_send = -99; last_dir = None
    msgs = 0
    # 받는 쪽 상태
    P = None; buf = []; drb = None; E = [0.0, 0.0]
    J = []; L = []; still_mv = 0.0; prevP = None; prevT = None
    t = 0.0
    while t < dur:
        x, z, w = T(t)
        # 빠르기 (진짜)
        x2, z2, _ = T(t + 0.01); vx = (x2 - x) / 0.01; vz = (z2 - z) / 0.01
        st = "walk" if w else "idle"
        moved = sent is None or abs(sent[0] - x) + abs(sent[1] - z) > 0.05 or sent[2] != st
        go = False
        if send == "old":
            go = (moved and t - last_send > 0.25) or t - last_send > 3
        else:
            d = math.atan2(vz, vx) if w else None
            turn = d is not None and last_dir is not None and abs((d - last_dir + math.pi) % (2 * math.pi) - math.pi) > math.radians(30)
            chg = sent is not None and sent[2] != st
            go = (moved and t - last_send > 0.5) or (chg and t - last_send > 0.05) or (turn and t - last_send > 0.2) or t - last_send > 10
        if go:
            last_send = t; sent = (x, z, st); last_dir = math.atan2(vz, vx) if w else None; msgs += 1
            lat = 0.7 if rnd.random() < .06 else 0.06 + rnd.random() * 0.19
            arr = max(last_arr, t + lat); last_arr = arr
            q.append((arr, (round(x, 2), round(z, 2), round(vx, 2) if w else 0, round(vz, 2) if w else 0, t, st)))
        while q and q[0][0] <= t:
            arr, m = q.pop(0)
            if recv == "lerp":
                tgt = (m[0], m[1])
                if P is None: P = [m[0], m[1]]
                globals()["_tgt"] = tgt
            elif recv == "buf":
                buf.append(m); buf = buf[-14:]
            else:  # dr · dr2
                CAP=0.35 if recv=="dr2" else 0.6
                if drb is not None:
                    # 지금 그리고 있는 자리와 새 예측 자리의 차이를 기억 → 0.2초 동안 메움
                    cur = (drb[0] + drb[2] * min(t - drb[4], CAP) + E[0], drb[1] + drb[3] * min(t - drb[4], CAP) + E[1])
                age = 0.12   # 늦음 짐작(보낸 쪽 시계를 모름 → 평균 늦음만큼 앞으로)
                nb = [m[0] + m[2] * age, m[1] + m[3] * age, m[2], m[3], t]
                if drb is not None:
                    E = [cur[0] - nb[0], cur[1] - nb[1]]   # 그리던 자리에서 이어서 (새 예측과의 차이를 천천히 메움)
                    if math.hypot(*E) > 4: E = [0.0, 0.0]
                else: E = [0.0, 0.0]
                drb = nb
        # 그리기
        R = None
        if recv == "lerp" and P is not None:
            tg = globals()["_tgt"]; dt = min(0.05, dt_f); d = math.hypot(tg[0] - P[0], tg[1] - P[1])
            if d > 5: P = [tg[0], tg[1]]
            else:
                k = min(1, dt * 6); P = [P[0] + (tg[0] - P[0]) * k, P[1] + (tg[1] - P[1]) * k]
            R = P
        elif recv == "buf" and buf:
            rt = t - 0.6 - 0.15   # 보낸 시각 기준 (늦음 짐작 0.15)
            if rt <= buf[0][4]: R = (buf[0][0], buf[0][1])
            else:
                R = (buf[-1][0], buf[-1][1])
                for i in range(len(buf) - 1, 0, -1):
                    A, B = buf[i - 1], buf[i]
                    if A[4] <= rt <= B[4]:
                        k = (rt - A[4]) / max(1e-4, B[4] - A[4]); R = (A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k); break
        elif recv in ("dr", "dr2") and drb is not None:
            CAP=0.35 if recv=="dr2" else 0.6
            a = min(t - drb[4], CAP)
            if recv == "dr2":
                k = math.exp(-dt_f / 0.25); nE = [E[0] * k, E[1] * k]; dx = E[0] - nE[0]; dz = E[1] - nE[1]; m = math.hypot(dx, dz); lim = 2.5 * min(dt_f, 0.05)
                if m > lim: nE = [E[0] - dx / m * lim, E[1] - dz / m * lim]
                E = nE
            else:
                k = math.exp(-dt_f / 0.2); E = [E[0] * k, E[1] * k]
            R = (drb[0] + drb[2] * a + E[0], drb[1] + drb[3] * a + E[1])
        if R is not None and t > 3:
            if prevP is not None:
                stp = math.hypot(R[0] - prevP[0], R[1] - prevP[1]); trs = math.hypot(x - prevT[0], z - prevT[1])
                J.append(max(0, stp - trs)); L.append(math.hypot(R[0] - x, R[1] - z))
                if not w and stp > 0.01: still_mv += dt_f
            prevP = R; prevT = (x, z)
        t += dt_f
    Js = sorted(J)
    return {"path": path, "send": send, "recv": recv, "fps": fps, "msgPerSec": round(msgs / dur, 2),
            "jumpMax": round(max(J), 3), "jumpP95": round(Js[int(len(Js) * .95)], 3), "jumpMean": round(sum(J) / len(J), 4),
            "lagMean": round(sum(L) / len(L), 2), "lagMax": round(max(L), 2), "stillMoveSec": round(still_mv, 1)}

out = []
for path in ("circle", "joy"):
    for fps in (60, 8):
        for send, recv in (("old", "lerp"), ("new", "lerp"), ("new", "buf"), ("new", "dr"), ("new", "dr2")):
            r = run(path, send, recv, fps); out.append(r)
            print(json.dumps(r, ensure_ascii=False))
json.dump(out, open(os.path.join(HERE, "sim_recv.json"), "w"), ensure_ascii=False, indent=1)
