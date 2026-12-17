"""배포 파일 만들기: rain753.js 에서 /*PROTO{*/ … /*}PROTO*/ (시제품 전용 glue · proto · RAIN_PROTO · #rain753off) 를 빼서 town-rain.js 로"""
import re, sys
R = '/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/rain/'
s = open(R + 'rain753.js', encoding='utf-8').read()
n = s.count('/*PROTO{*/'); assert n == s.count('/*}PROTO*/')
t = re.sub(r'/\*PROTO\{\*/.*?/\*\}PROTO\*/', '', s, flags=re.S)
t = t.replace('(v753 시제품 2) My Town 비', '(v753) My Town 비')
t = re.sub(r'\n[ \t]*\n[ \t]*\n', '\n\n', t)
open(R + 'town-rain.js', 'w', encoding='utf-8').write(t)
print('blocks', n, 'lines', s.count('\n'), '->', t.count('\n'), 'bytes', len(t.encode()))
for k in ('glue', 'proto:', 'RAIN_PROTO', 'rain753off'):
    print(k, k in t)
