# 메인 스크립트를 큰 구역으로 나눠 KB · gzip KB
import gzip, sys
L=open('/home/user/HY-ENG/index.html',encoding='utf-8').read().split('\n')
R=[("머리·guard·emoji-dom",1,42),("CSS 전체",43,7147),("body HTML",7148,7632),("켜기 지킴이 HY_BOOT",7633,7666),("3D 엔진 부르기",7667,7694),
("AP·그림 자리",7695,7712),("WORD_BANK 본문",7713,9000),("WORD_BANK push(새 단어 AUTO)",9001,9007),("KO_ADD·헷갈림·RULES·WORD_SETS",9008,9168),
("COURSE·READING·PH_WORLDS·PHONICS",9169,9503),("EmojiFix·WrongBook·WStat·Rank",9504,9648),("§2 CONFIG",9649,9895),("§3 QUIZ",9896,10180),("§4·§5",10181,10230),
("§6 SCENE(Perf·boot·하늘·땅·그림)",10231,11502),("§7·§8 땅·문",11503,12051),("§9 함정(Hazards 97KB)",12052,14094),("§10 바위",14095,14378),
("§11 바람·플레이어·보물·루프·소리·HUD·마을문·이름",14379,16601),("§BOSS 50단계 문지기",16602,17536),("VS·gameOver·NEWS·GAME_VER",17537,18422),
("Study(Daily30 엔진 · COURSE_KO 30KB)",18423,19912),("StoryQ·PairQ·SoundBuild",19913,20146),("StudyUI(Daily30 화면)",20147,21688),
("문법·생활영어 Gram·GramUI·Life·LifeUI",21689,22210),("통계·지갑·트레일·칭호·HitFx·Pet",22211,22974),("DEX_ALBUMS·DEX_ADD",22975,23104),
("Dex·FB·Kid·Gift·Move·Cloud·HyBoss·KidPick",23105,24080),("WeekBoss 주간 보스",24081,24307),("Paper 시험지",24308,25094),("HyExam 시험",25095,25262),
("HyVc·HyChatT·HyDay·HyHW·Use·MonthCard·Lab·DM·Cup",25263,26103),("레이드 묶음 BossLive·Arena·RaidStage·Raid·RaidJoin…",26104,27167),
("수업판 Board·BoardTV·BoardPad·MiniG·B3·FlagRun·Battle",27168,29041),("훅(보스 듣기)",29042,29050),("Admin 관리 화면",29051,30542),
("보석 정산·Prize·ShopUI",30543,30748),("자료 받기·DexDet·DexUI",30749,31157),("Online·RankUI·Duel·LiveRank·TodayRank",31158,31847),("켜기 끝(전체화면·오류창·SW)",31848,32035)]
tb=tg=0
for n,a,b in R:
    t=("\n".join(L[a-1:b])+"\n").encode(); g=len(gzip.compress(t,9)); tb+=len(t); tg+=g
    print("| %s | %d–%d | %d | %.1f | %.1f |"%(n,a,b,b-a+1,len(t)/1024,g/1024))
print("sum", tb/1024, tg/1024)
