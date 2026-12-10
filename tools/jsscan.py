#!/usr/bin/env python3
"""(v753) 작은 JS 읽개 — split753.py(옮기기) · modcheck.py(대역 검사)가 같이 씀. 바깥 패키지 없이 파이썬만.

글자마다 종류를 붙인다: 0 코드 · 1 주석 · 2 문자열(템플릿 글 포함) · 3 정규식.
  kinds(src)            → bytearray (src 와 길이 같음)
  mask(src, K, strings) → 주석(과 strings=True 면 문자열 속)을 빈칸으로 바꾼 글 (줄바꿈은 그대로 → 줄 번호 같음)
  stmt_end(src, K, i)   → i 에서 시작한 문장(const X = …; · function f(){…} · …)이 끝나는 자리(다음 글자 위치)
  top_decls(src, K)     → 맨 위(깊이 0)에서 선언한 이름 [(이름, 종류, 자리)]
  obj_keys(src, K, i)   → src[i] 의 { … } 맨 위 칸 이름들
정규식인지 나누기(/)인지는 앞 글자로 짐작한다(보통 코드에서 충분 · 틀리면 stmt_end 가 이상한 자리를 줌 → 옮기기 도구는 node 로 문법을 다시 봄)."""
import re

KW_BEFORE_RE = {"return", "typeof", "instanceof", "in", "of", "new", "delete", "void", "throw", "case", "do", "else", "yield", "await"}
ID = re.compile(r"[A-Za-z_$][\w$]*")


def kinds(src, start=0, end=None):
    """src[start:end] 를 코드로 보고 종류를 매김 (밖은 0)"""
    n = len(src) if end is None else end
    K = bytearray(len(src))
    i = start
    stack = []            # 괄호 쌓기 — 'T' 는 템플릿 ${ 의 닫는 } 자리
    last = ""            # 마지막 의미 있는 코드 글자(정규식 짐작용)
    lastword = ""
    while i < n:
        c = src[i]
        if c == "/" and i + 1 < n and src[i + 1] == "/":
            j = src.find("\n", i)
            j = n if j < 0 or j > n else j
            K[i:j] = b"\x01" * (j - i); i = j; continue
        if c == "/" and i + 1 < n and src[i + 1] == "*":
            j = src.find("*/", i + 2)
            j = n if j < 0 else min(n, j + 2)
            K[i:j] = b"\x01" * (j - i); i = j; continue
        if c in "'\"":
            j = i + 1
            while j < n and src[j] != c and src[j] != "\n":
                j += 2 if src[j] == "\\" else 1
            j = min(n, j + 1)
            K[i:j] = b"\x02" * (j - i); i = j; last = "s"; lastword = ""; continue
        if c == "`":
            i = _tpl(src, K, i, n, stack); last = "s"; lastword = ""; continue
        if c == "}" and stack and stack[-1] == "T":
            stack.pop(); K[i] = 2; i += 1
            i = _tpl(src, K, i, n, stack, cont=True); last = "s"; lastword = ""; continue
        if c == "/":
            if last == "" or last in "(,=:[!&|?{};+-*%<>~^" or lastword in KW_BEFORE_RE:
                j = i + 1; cls = False
                while j < n and src[j] != "\n":
                    if src[j] == "\\": j += 2; continue
                    if src[j] == "[": cls = True
                    elif src[j] == "]": cls = False
                    elif src[j] == "/" and not cls: break
                    j += 1
                j += 1
                while j < n and (src[j].isalnum()): j += 1
                K[i:j] = b"\x03" * (j - i); i = j; last = "s"; lastword = ""; continue
        if c in "([{":
            stack.append(c)
        elif c in ")]}":
            if stack: stack.pop()
        if not c.isspace():
            if c.isalnum() or c in "_$":
                m = ID.match(src, i)
                if m:
                    lastword = m.group(0); last = "w"; i = m.end(); continue
            last = c; lastword = ""
        i += 1
    return K


def _tpl(src, K, i, n, stack, cont=False):
    """템플릿 글 `…${ 까지 (또는 } 다음부터 이어서). 돌려주는 값 = 다음 코드 자리"""
    j = i if cont else i + 1
    while j < n:
        ch = src[j]
        if ch == "\\": j += 2; continue
        if ch == "`":
            j += 1; K[i:j] = b"\x02" * (j - i); return j
        if ch == "$" and j + 1 < n and src[j + 1] == "{":
            j += 2; K[i:j] = b"\x02" * (j - i); stack.append("T"); return j
        j += 1
    K[i:n] = b"\x02" * (n - i)
    return n


def mask(src, K, strings=False):
    out = list(src)
    for i, k in enumerate(K):
        if (k == 1 or (strings and k in (2, 3))) and out[i] != "\n":
            out[i] = " "
    return "".join(out)


CONT_NEXT = tuple(".,?:+-*/%&|^=<>([`")
CONT_PREV = set("=,.(+-*/%&|^!?:<>{[~")


def _sig(src, K, i, step, lim):
    """i 부터 step 방향으로 빈칸·주석이 아닌 첫 자리"""
    while 0 <= i < lim:
        if K[i] != 1 and not src[i].isspace():
            return i
        i += step
    return -1


BLOCKY = {"function", "class", "if", "for", "while", "try", "switch", "with"}
GOES_ON = {"else", "catch", "finally"}


def _word_at(src, K, q):
    if q < 0 or K[q] != 0:
        return ""
    m = ID.match(src, q)
    return m.group(0) if m else ""


def stmt_end(src, K, i):
    """i(문장 첫 글자)에서 시작한 문장 끝 다음 자리. 깊이 0 의 ; · (ASI) 줄바꿈 · 블록 문장(function/if/for/try/class…)은 몸통 } 에서
    (뒤에 else/catch/finally 가 오면 이어서)"""
    n = len(src); d = 0; seen = False
    w = _word_at(src, K, i)
    if w == "async":
        w = _word_at(src, K, _sig(src, K, i + 5, 1, n))
    blocky = w in BLOCKY or src[i] == "{"
    j = i
    while j < n:
        k = K[j]; c = src[j]
        if k == 0:
            if c in "([{":
                d += 1; seen = True
            elif c in ")]}":
                d -= 1
                if d < 0:
                    return j
                if d == 0 and c == "}" and blocky:
                    if _word_at(src, K, _sig(src, K, j + 1, 1, n)) not in GOES_ON:
                        return j + 1
            elif c == ";" and d == 0:
                if _word_at(src, K, _sig(src, K, j + 1, 1, n)) == "else":
                    j += 1; continue
                return j + 1
            elif c == "\n" and d == 0 and seen:
                p = _sig(src, K, j - 1, -1, n)
                q = _sig(src, K, j + 1, 1, n)
                pc = src[p] if p >= 0 else ""
                pk = K[p] if p >= 0 else 0
                if q < 0:
                    return j
                qc = src[q]
                prev_val = pk in (2, 3) or pc in ")]}" or (pc.isalnum() or pc in "_$")
                if prev_val and pc not in CONT_PREV and not src.startswith(CONT_NEXT, q) and not src.startswith("=>", q):
                    # 다음 줄이 else / catch / finally / while(do…while) 이면 이어짐
                    mw = ID.match(src, q)
                    if not (mw and mw.group(0) in ("else", "catch", "finally")):
                        return j
            elif not c.isspace():
                seen = True
        elif k in (2, 3):
            seen = True
        j += 1
    return n


def line_end(src, K, j):
    """j 뒤 같은 줄에 빈칸·주석만 있으면 그 줄 끝(줄바꿈 다음)까지"""
    n = len(src); t = j
    while t < n and src[t] != "\n":
        if not (src[t].isspace() or K[t] == 1):
            return j
        t += 1
    return min(n, t + 1)


DECL = re.compile(r"(?:async\s+)?(const|let|var|function\*?|class)\s")


def top_decls(src, K, start=0, end=None):
    """깊이 0 의 선언 이름들 [(이름, 종류, 자리)] — const/let/var 는 쉼표로 이어진 것까지 · 구조 분해({a,b}=)는 이름 대신 '{…}'"""
    end = len(src) if end is None else end
    out = []; d = 0; i = start
    while i < end:
        k = K[i]; c = src[i]
        if k != 0:
            i += 1; continue
        if c in "([{":
            d += 1; i += 1; continue
        if c in ")]}":
            d -= 1; i += 1; continue
        if d == 0 and (c.isalpha()) and (i == 0 or not (src[i - 1].isalnum() or src[i - 1] in "_$.")):
            m = DECL.match(src, i)
            if m:
                kind = m.group(1).rstrip("*")
                j = m.end()
                while j < end and src[j].isspace(): j += 1
                if kind in ("function", "class"):
                    mn = ID.match(src, j)
                    if mn: out.append((mn.group(0), kind, i))
                    e = stmt_end(src, K, i)
                    i = max(e, i + 1); continue
                e = stmt_end(src, K, i)
                # 선언 목록: 깊이 0 의 쉼표 뒤 이름
                dd = 0; p = j; want = True
                while p < e:
                    if K[p] != 0: p += 1; continue
                    ch = src[p]
                    if want and not ch.isspace():
                        mn = ID.match(src, p)
                        if mn and dd == 0:
                            out.append((mn.group(0), kind, i)); p = mn.end(); want = False; continue
                        if ch in "{[" and dd == 0:
                            out.append(("{…}", kind, i)); want = False
                    if ch in "([{": dd += 1
                    elif ch in ")]}": dd -= 1
                    elif ch == "," and dd == 0: want = True; p += 1; continue
                    p += 1
                i = max(e, i + 1); continue
            mw = ID.match(src, i)
            if mw:
                i = mw.end(); continue
        i += 1
    return out


def obj_keys(src, K, i):
    """src[i] == '{' 인 객체 글의 맨 위 칸 이름 (메서드·get/set·문자열 이름 포함 · ...펼침은 '...')"""
    assert src[i] == "{"
    n = len(src); d = 0; j = i; keys = []; want = True
    while j < n:
        k = K[j]; c = src[j]
        if k == 1 or (k == 0 and c.isspace()):
            j += 1; continue
        if d == 1 and want:
            if k == 2 and c in "'\"":
                e = j + 1
                while e < n and K[e] == 2 and not (src[e] == c and src[e - 1] != "\\"): e += 1
                keys.append(src[j + 1:e]); want = False; j = e + 1; continue
            if k == 0 and src.startswith("...", j):
                keys.append("..."); want = False; j += 3; continue
            if k == 0:
                mn = ID.match(src, j)
                if mn:
                    w = mn.group(0); e = mn.end()
                    if w in ("get", "set", "async", "static"):
                        q = _sig(src, K, e, 1, n)
                        m2 = ID.match(src, q) if q >= 0 else None
                        if m2 and src[q - 1].isspace():
                            w = m2.group(0); e = m2.end()
                    if src.startswith("*", j):
                        pass
                    keys.append(w); want = False; j = e; continue
                if c == "*":
                    j += 1; continue
                if c == "[":
                    keys.append("[…]"); want = False
        if k == 0:
            if c in "([{":
                d += 1
            elif c in ")]}":
                d -= 1
                if d == 0:
                    return keys
            elif c == "," and d == 1:
                want = True
        j += 1
    return keys


def scripts(html):
    """index.html 안 <script>…</script>(src 없는 것)의 (시작, 끝) 자리들"""
    out = []
    for m in re.finditer(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", html, re.S):
        out.append((m.start(1), m.end(1)))
    return out


def html_kinds(html):
    """index.html 전체 — 스크립트 안만 종류를 매기고 밖(HTML·CSS)은 0"""
    K = bytearray(len(html))
    for a, b in scripts(html):
        K2 = kinds(html, a, b)
        K[a:b] = K2[a:b]
    return K
