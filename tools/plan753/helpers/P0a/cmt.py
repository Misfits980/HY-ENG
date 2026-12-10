# JS 주석 바이트 어림 (간단한 토큰 읽기 · 정규식은 어림)
import sys
L=open('/home/user/HY-ENG/index.html',encoding='utf-8').read().split('\n')
a,b=int(sys.argv[1]),int(sys.argv[2])
s="\n".join(L[a-1:b])
i=0;n=len(s);cm=0;prev=''
while i<n:
    c=s[i]
    if c=='/' and i+1<n and s[i+1]=='/':
        j=s.find('\n',i); j=n if j<0 else j; cm+=len(s[i:j].encode()); i=j; continue
    if c=='/' and i+1<n and s[i+1]=='*':
        j=s.find('*/',i+2); j=n if j<0 else j+2; cm+=len(s[i:j].encode()); i=j; continue
    if c in '"\'':
        j=i+1
        while j<n and s[j]!=c:
            if s[j]=='\\': j+=1
            if s[j]=='\n': break
            j+=1
        i=j+1; prev='a'; continue
    if c=='`':
        j=i+1
        while j<n and s[j]!='`':
            if s[j]=='\\': j+=1
            j+=1
        i=j+1; prev='a'; continue
    if c=='/' and prev in '(,=:[!&|?{};+-*%<>~^' :
        j=i+1; cls=False
        while j<n and s[j]!='\n':
            if s[j]=='\\': j+=2; continue
            if s[j]=='[': cls=True
            elif s[j]==']': cls=False
            elif s[j]=='/' and not cls: break
            j+=1
        i=j+1; prev='a'; continue
    if not c.isspace(): prev=c if not (c.isalnum() or c in '_$') else 'a'
    i+=1
print("lines %d-%d bytes %.1fKB comments ~%.1fKB (%.0f%%)"%(a,b,len(s.encode())/1024,cm/1024,100*cm/len(s.encode())))
