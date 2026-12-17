"""(v754 P2 2-2 J 도우미) 사파리 15.0~15.3 흉내 — 이 컴퓨터에 WebKit 이 없어서 크롬에서 그 브라우저가 못 읽는 CSS 를 미리 빼고 엶
   · CSS 파일(.css)과 index.html/house.html 의 <style> 에서 dvh · :has() · color-mix() 가 든 선언/규칙을 지움 (옛 파서가 버리는 것과 같음)
   · CSS.supports('height','1dvh') 등은 거짓으로
   쓰는 법: from sf15 import sf15_route, SF15_INIT · await pg.route("**/*", sf15_route(want={"dvh","has","mix"})) · await ctx.add_init_script(SF15_INIT)"""
import os, re, mimetypes
from harness import ORIGIN, SITE, HERE

SF15_INIT = r"""(()=>{ try{ const S=CSS.supports.bind(CSS); CSS.supports=function(a,b){ const t=String(a)+' '+String(b||''); if(/dvh|dvw|svh|lvh|:has\(|color-mix/.test(t)) return false; return S.apply(CSS, arguments); }; }catch(e){} })();"""

def strip_css(t, want):
    out = t
    if "dvh" in want:
        # 선언 하나 (prop: …dvh…;) — 괄호 안 ; 는 없다고 봄
        out = re.sub(r'(?<=[;{\s])[a-z-]+\s*:[^;{}]*\b\d*\.?\d+dvh\b[^;{}]*;?', '', out)
    def drop_rules(text, pat):
        # 선택자에 pat 이 든 규칙 통째로 (중괄호 짝 맞추기)
        res = []; i = 0
        while i < len(text):
            j = text.find('{', i)
            if j < 0: res.append(text[i:]); break
            sel_start = max(text.rfind('}', 0, j), text.rfind(';', 0, j), text.rfind('{', 0, j)) + 1
            sel = text[sel_start:j]
            # 블록 끝
            d = 0; k = j
            while k < len(text):
                if text[k] == '{': d += 1
                elif text[k] == '}':
                    d -= 1
                    if d == 0: break
                k += 1
            block = text[j:k+1]
            if re.search(pat, sel) and not sel.strip().startswith('@'):
                res.append(text[i:sel_start]); i = k + 1; continue
            if sel.strip().startswith('@'):
                res.append(text[i:j+1]); i = j + 1; continue   # @media 안으로 들어감
            res.append(text[i:k+1]); i = k + 1
        return ''.join(res)
    if "has" in want: out = drop_rules(out, r':has\(')
    if "mix" in want:
        out = re.sub(r'(?<=[;{\s])[a-z-]+\s*:[^;{}]*color-mix\([^;{}]*;?', '', out)
    return out

def sf15_route(want=("dvh", "has", "mix")):
    want = set(want)
    async def route(r):
        url = r.request.url
        if url.startswith(ORIGIN):
            p = url[len(ORIGIN):].split("?")[0] or "index.html"; f = os.path.join(SITE, p)
            if p == "three.min.js" and not os.environ.get("HY_REAL3D"): f = os.path.join(HERE, "fake_three.js")
            if p.startswith("lib/") and not os.environ.get("HY_REAL3D"): return await r.fulfill(status=404, body="nf")
            if not os.path.isfile(f): return await r.fulfill(status=404, body="nf")
            if f.endswith(".css"):
                return await r.fulfill(status=200, body=strip_css(open(f, encoding="utf8").read(), want), content_type="text/css")
            if f.endswith(".html"):
                t = open(f, encoding="utf8").read()
                t = re.sub(r'(<style[^>]*>)(.*?)(</style>)', lambda m: m.group(1) + strip_css(m.group(2), want) + m.group(3), t, flags=re.S)
                return await r.fulfill(status=200, body=t, content_type="text/html")
            return await r.fulfill(path=f, content_type="image/webp" if f.endswith(".webp") else (mimetypes.guess_type(f)[0] or "text/html"))
        await r.abort()
    return route
