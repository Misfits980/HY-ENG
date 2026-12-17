#!/bin/sh
# 남은 찍기를 차례로 (각각 3d.lock 안에서 · 끝나면 브라우저 닫힘)
L=/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/3d.lock
R=/tmp/claude-0/-home-user-HY-ENG/df23b4ce-125e-55ff-abe7-7c90fc0ebc6b/scratchpad/b753/rain
cd $R/py && timeout 2700 flock $L python3 cap2.py 820x1180 yard,town,plaza 1 > $R/out/cap820.log 2>&1; echo "exit $?" >> $R/out/cap820.log
cd $R/py && SEASON=winter PERF=0 timeout 1500 flock $L python3 cap2.py 390x844 plaza,town 0 _w > $R/out/capw.log 2>&1; echo "exit $?" >> $R/out/capw.log
cd $R/dev && TAG=f timeout 2400 flock $L python3 d1.py 390x844 plaza,night,edge,bowl,rot,close > $R/dev/d1_390f.log 2>&1; echo "exit $?" >> $R/dev/d1_390f.log
cd $R/dev && timeout 600 flock $L sh -c "python3 gl1check2.py > $R/dev/gl1_final.log 2>&1; python3 gl1snow.py > $R/dev/gl1snow_final.log 2>&1"
echo ALLDONE >> $R/out/cap820.log
