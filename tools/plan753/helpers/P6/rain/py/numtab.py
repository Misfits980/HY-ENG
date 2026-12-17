import json, os
R='/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/rain/'
def J(p): return json.load(open(p)) if os.path.exists(p) else {}
for w in (390, 820):
    N=J(R+f'out/cap_{w}.json'); O=J(R+f'v1/out/cap_{w}.json')
    if not N: print(w,'no new'); continue
    n=N.get('perf',{}); o=O.get('perf',{})
    def row(lab, M, st, ft, js, mem):
        s=M.get(st) or {}; f=M.get(ft) or {}; j=M.get(js) or {}; m=M.get(mem) or {}
        print(f"| {lab} | {s.get('calls','-')} | {s.get('tris','-'):,} | " if isinstance(s.get('tris'),int) else f"| {lab} | - | - | ", end='')
        print(f"{j.get('drops','-')}줄/{j.get('splashOn','-')} | {j.get('jsAvg','-')} (최대 {j.get('jsMax','-')}) | {f.get('p50','-')} (평균 {f.get('avg','-')}) | {m.get('geos','-')}·{m.get('tex','-')}·{m.get('progs','-')} |")
    row(f'{w} 전 0단계', n, 'lv0_now_st','lv0_now_ft','-','lv0_now_mem')
    row(f'{w} 시제품1 0단계', o, 'lv0_new_st','lv0_new_ft','lv0_new_js','lv0_new_mem')
    row(f'{w} 최종 0단계', n, 'lv0_new_st','lv0_new_ft','lv0_new_js','lv0_new_mem')
    row(f'{w} 전 2단계', n, 'lv2_now_st','lv2_now_ft','-','-')
    row(f'{w} 시제품1 2단계', o, 'lv2_new_st','lv2_new_ft','lv2_new_js','-')
    row(f'{w} 최종 2단계', n, 'lv2_new_st','lv2_new_ft','lv2_new_js','-')
    print('draws2s lv2 new/now', n.get('lv2_new_draws2s'), n.get('lv2_now_draws2s'), ' v1:', o.get('lv2_new_draws2s'), o.get('lv2_now_draws2s'))
    print('rm', {k:(n.get('rm') or {}).get(k) for k in ('drops','jsAvg','splashOn')}, 'v1 rm', {k:(o.get('rm') or {}).get(k) for k in ('drops','jsAvg')})
    for p in ('yard','town','plaza'):
        P=N['places'].get(p,{}); Q=O.get('places',{}).get(p,{})
        print(p, 'now', (P.get('now',{}).get('st') or {}).get('calls'), (P.get('now',{}).get('st') or {}).get('tris'), 'new', (P.get('new',{}).get('st') or {}).get('calls'), (P.get('new',{}).get('st') or {}).get('tris'),
              'drops', (P.get('new',{}).get('rain') or {}).get('drops'), 'box', (P.get('new',{}).get('rain') or {}).get('box'), 'js', (P.get('new',{}).get('rain') or {}).get('jsAvg'),
              '| v1 new', (Q.get('new',{}).get('st') or {}).get('calls'), (Q.get('new',{}).get('st') or {}).get('tris'), 'd2s', P.get('draws2s_new'), P.get('draws2s_now'), 'v1 d2s', Q.get('draws2s_new'), Q.get('draws2s_now'))
