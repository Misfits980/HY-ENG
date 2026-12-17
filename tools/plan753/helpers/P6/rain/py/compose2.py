"""(시제품 2) 결과 장(rain_sheet.png · 폭 2400) + 움직이는 그림(webp · 폭 480)
줄: 휴대폰(지금|새 비 ×3곳) · 패드(같음) · 고친 곳(휴대폰: 2단계 · 겨울 · 가까운 카메라 · 밤) · 숫자 표(지금 · 시제품 1 · 최종)"""
import sys, os, json, glob
from PIL import Image, ImageDraw, ImageFont
R = '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/rain/'
OUT = R + 'out/'; FR = R + 'frames/'; V1 = R + 'v1/out/'; DEV = R + 'dev/'
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
FONT_R = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
BG = (246, 244, 238); INK = (34, 34, 46); SUB = (88, 88, 100); OLD = (130, 96, 50); NEW = (22, 112, 70); V1C = (110, 110, 140)
CAP = json.load(open(R + 'py/captions2.json', encoding='utf-8'))

def webp(src_dir, dst, width=480, ms=83):
    fs = sorted(glob.glob(src_dir + '/*.png'))
    if not fs:
        print('no frames', src_dir); return None
    ims = []
    for f in fs:
        im = Image.open(f).convert('RGB'); h = round(im.height * width / im.width)
        ims.append(im.resize((width, h), Image.LANCZOS))
    ims[0].save(dst, save_all=True, append_images=ims[1:], duration=ms, loop=0, quality=82, method=6)
    print('webp', dst, len(ims), os.path.getsize(dst) // 1024, 'KB'); return dst

def wrap(d, text, font, maxw):
    out = []; line = ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=font) <= maxw: line = t
        else:
            if line: out.append(line)
            line = word
    if line: out.append(line)
    return out

def row_img(W, rlab, cells, pad=22, gap_pair=46, gap=12):
    """cells = [(라벨, png, 종류 now|new|v1, 설명)] — 둘씩 짝"""
    f_row = ImageFont.truetype(FONT, 38); f_lab = ImageFont.truetype(FONT, 27); f_cap = ImageFont.truetype(FONT_R, 23)
    cells = [c for c in cells if c[1] and os.path.exists(c[1])]
    n = len(cells); npair = (n + 1) // 2
    cw = (W - 2 * pad - (npair - 1) * gap_pair - (n - npair) * gap) // n
    ims = [(lab, Image.open(p).convert('RGB'), kd, cap) for lab, p, kd, cap in cells]
    ims = [(lab, im.resize((cw, round(im.height * cw / im.width)), Image.LANCZOS), kd, cap) for lab, im, kd, cap in ims]
    ch = max(i[1].height for i in ims)
    tmp = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    caps = [wrap(tmp, cap, f_cap, cw - 6) for lab, im, kd, cap in ims]
    capH = max(len(c) for c in caps) * 31 + 14
    H = 64 + 44 + ch + capH + 18
    can = Image.new('RGB', (W, H), BG); d = ImageDraw.Draw(can)
    d.text((pad, 10), rlab, font=f_row, fill=INK)
    x = pad
    for i, (lab, im, kd, cap) in enumerate(ims):
        d.text((x, 64), lab, font=f_lab, fill=OLD if kd == 'now' else V1C if kd == 'v1' else NEW)
        y0 = 64 + 44
        can.paste(im, (x, y0)); d.rectangle([x - 1, y0 - 1, x + im.width, y0 + im.height], outline=(198, 192, 180), width=2)
        if kd == 'new': d.rectangle([x - 3, y0 - 3, x + im.width + 2, y0 + im.height + 2], outline=NEW, width=3)
        for j, ln in enumerate(caps[i]):
            d.text((x + 2, y0 + ch + 10 + j * 31), ln, font=f_cap, fill=SUB)
        x += cw + (gap_pair if i % 2 == 1 else gap)
    return can

def J(p):
    return json.load(open(p)) if os.path.exists(p) else {}

def table_lines():
    L = [['섬 광장 (소프트웨어 렌더 · 참고용)', '그리기 횟수', '삼각형', '비 JS / 프레임', '프레임 시간 p50 (평균)', '도형 · 텍스처 · 셰이더']]
    def fm(M, k):
        m = M.get(k) or {}; return f"{m.get('geos','-')} · {m.get('tex','-')} · {m.get('progs','-')}" if m else ''
    def ft(M, k):
        f = M.get(k) or {}; return f"{f.get('p50','-')} ms ({f.get('avg','-')})" if f else '-'
    def tri(M, k):
        v = (M.get(k) or {}).get('tris'); return f'{v:,}' if isinstance(v, int) else '-'
    def calls(M, k):
        return (M.get(k) or {}).get('calls', '-')
    def js(M, k):
        j = M.get(k) or {}; return f"{j.get('jsAvg','-')} ms (최대 {j.get('jsMax','-')})" if j else '-'
    for w in (390, 820):
        N = (J(OUT + f'cap_{w}.json').get('perf') or {}); O = (J(V1 + f'cap_{w}.json').get('perf') or {})
        if not N: continue
        jsn = N.get('lv0_new_js') or {}; jsn2 = N.get('lv2_new_js') or {}
        L.append([f'{w} 지금 · 0단계', calls(N, 'lv0_now_st'), tri(N, 'lv0_now_st'), '-', ft(N, 'lv0_now_ft'), fm(N, 'lv0_now_mem')])
        L.append([f'{w} 시제품 1 · 0단계 (1200줄)', calls(O, 'lv0_new_st'), tri(O, 'lv0_new_st'), js(O, 'lv0_new_js'), ft(O, 'lv0_new_ft'), fm(O, 'lv0_new_mem')])
        L.append([f"{w} 최종 · 0단계 ({jsn.get('drops','-')}줄)", calls(N, 'lv0_new_st'), tri(N, 'lv0_new_st'), js(N, 'lv0_new_js'), ft(N, 'lv0_new_ft'), fm(N, 'lv0_new_mem')])
        L.append([f'{w} 지금 · 2단계', calls(N, 'lv2_now_st'), tri(N, 'lv2_now_st'), '-', ft(N, 'lv2_now_ft'), ''])
        L.append([f'{w} 시제품 1 · 2단계 (350줄)', calls(O, 'lv2_new_st'), tri(O, 'lv2_new_st'), js(O, 'lv2_new_js'), ft(O, 'lv2_new_ft'), ''])
        L.append([f"{w} 최종 · 2단계 ({jsn2.get('drops','-')}줄)", calls(N, 'lv2_new_st'), tri(N, 'lv2_new_st'), js(N, 'lv2_new_js'), ft(N, 'lv2_new_ft'), ''])
    return L

def sheet(dst, W=2400):
    f_t = ImageFont.truetype(FONT, 56); f_cap = ImageFont.truetype(FONT_R, 23); f_tab = ImageFont.truetype(FONT_R, 24); f_tabB = ImageFont.truetype(FONT, 24)
    pad = 22; rows = []
    PL = [('yard', '마당'), ('town', '마을'), ('plaza', '섬 광장')]
    for w, rlab in ((390, '휴대폰 390×844'), (820, '패드 820×1180')):
        cells = []
        for key, pn in PL:
            cells.append((f'{pn} · 지금', OUT + f'now_{key}_{w}.png', 'now', CAP.get(f'now_{key}', '')))
            cells.append((f'{pn} · 새 비', OUT + f'new_{key}_{w}.png', 'new', CAP.get(f'new_{key}_{w}', CAP.get(f'new_{key}', ''))))
        rows.append(row_img(W, rlab, cells))
    fx = [('2단계(옛 아이패드) · 시제품 1', V1 + 'new_lv2_390.png', 'v1', CAP.get('lv2_v1', '')),
          ('2단계 · 최종', OUT + 'new_lv2_390.png', 'new', CAP.get('lv2_new', '')),
          ('겨울 섬 · 시제품 1', V1 + 'new_plaza_390_w.png', 'v1', CAP.get('w_v1', '')),
          ('겨울 섬 · 최종 (눈)', OUT + 'new_plaza_390_w.png', 'new', CAP.get('w_new', '')),
          ('나 꾸미기(가까운 카메라) · 최종', DEV + 'av_390f.png', 'new', CAP.get('av_new', '')),
          ('밤 · 최종', DEV + 'night_390f.png', 'new', CAP.get('night_new', ''))]
    rows.append(row_img(W, '고친 곳 확인 (휴대폰 390 · 섬 광장 · 마당)', fx))
    tab = table_lines()
    th = 40 + len(tab) * 36 + 30 if len(tab) > 1 else 0
    notes = CAP.get('_notes', [])
    nh = len(notes) * 34 + 20 if notes else 0
    title_h = 96
    Hs = title_h + sum(r.height for r in rows) + th + nh
    can = Image.new('RGB', (W, Hs), BG); d = ImageDraw.Draw(can)
    t = 'My Town 비 — 지금 | 새 비 (시제품 2)'
    d.text((pad, 18), t, font=f_t, fill=INK)
    sub = CAP.get('_sub', '')
    if sub: d.text((pad + d.textlength(t, font=f_t) + 30, 40), sub, font=f_cap, fill=SUB)
    y = title_h
    for r in rows:
        can.paste(r, (0, y)); y += r.height
    if len(tab) > 1:
        d.line([(pad, y + 8), (W - pad, y + 8)], fill=(210, 204, 192), width=2)
        cols = [pad, 600, 790, 1010, 1420, 1830]
        for i, rowv in enumerate(tab):
            fill = INK if i == 0 else (NEW if '최종' in str(rowv[0]) else V1C if '시제품 1' in str(rowv[0]) else SUB)
            for j, v in enumerate(rowv):
                d.text((cols[j], y + 24 + i * 36), str(v), font=f_tabB if i == 0 or j == 0 else f_tab, fill=fill)
        y += th
    for i, ln in enumerate(notes):
        d.text((pad, y + 6 + i * 34), ln, font=f_cap, fill=SUB)
    can.save(dst, optimize=True); print('sheet', dst, can.size)

if __name__ == '__main__':
    what = sys.argv[1] if len(sys.argv) > 1 else 'all'
    if what in ('all', 'webp'):
        for w in (390, 820):
            for kind in ('now', 'new'):
                webp(FR + f'{kind}_plaza_{w}', R + f'rain_{kind}_{w}.webp')
    if what in ('all', 'sheet'):
        sheet(R + 'rain_sheet.png')
