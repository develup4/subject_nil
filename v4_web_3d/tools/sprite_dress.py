# Shurintz and Riel of 2003 in the clothes their models wear now. The dots are the user's own (see sprite_polish.py): face, eyes, hair, hands, boots,
# steps and the brown line around white cloth are not touched; the cloth is put on over them in the same few flat tones, with one-dot lights.
# Shurintz: the long white coat with a blue edge, open over blue; red scarf with its tail behind; red sash; brown strap; blue scabbard with gold.
# Riel: the short cape with a gold edge and a green stone; the dark cloth down the front; leather belt with a gold buckle; gold at cuffs, hem and hood.
# The girl: yellow dress, white apron and sleeves, dark stockings. The merchant: a long shirt with two red bands, a wide belt. Claude (sprite_guest.py calls
# syu_d with CLAUDE): the green tunic edged with gold, the orange scarf, white sleeves with leather cuffs.
# the frames to the right are the mirror of those to the left, as they are in the originals
# usage: python3 tools/sprite_dress.py DIR RIEL.png [model|mid] [a|b|c]   writes syu riel girl merchant .png ; RIEL.png: what sprite_riel.py made; the red of the robe, the hood from the side
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
A=sys.argv[1:] if __name__=='__main__' else ['.'];sys.argv=[sys.argv[0],A[0]]+A[1:2]
from sprite_polish import *
RED=A[2] if len(A)>2 else 'model'
O,WHT,SHD,BT=(172,86,52),(252,254,252),(212,206,220),(60,108,196);N0,N1,N2=(20,26,108),(60,74,140),(84,114,180)
C0,C1,C2,C3=(108,14,20),(176,28,40),(216,60,60),(252,150,156);GD,GL=(212,146,42),(248,204,84);S0,S1=(84,48,24),(148,96,56)
RKs=lambda c:c and 55<=c[0]<=62 and c[1]<=7 and c[2]<=6;RDs=lambda c:c and 146<=c[0]<=152 and c[1]<4 and c[2]<7;red=lambda c:RKs(c) or RDs(c)
rows=lambda y0,a,y1,b:{(x,y) for y in range(y0,y1+1) for x in range(round(a[0]+(b[0]-a[0])*(y-y0)/max(1,y1-y0)),round(a[1]+(b[1]-a[1])*(y-y0)/max(1,y1-y0))+1)}
def bell(y0,a,b,hem,sag=1.6): # from (a,b) at the sash out to a round hem (x,y,x,y)
    ha,hay,hb,hby=hem;m=set()
    for x in range(W):
        v=(x-ha)/(hb-ha);yb=hay+(hby-hay)*v+sag*(1-(2*v-1)**2)
        for y in range(y0,H):
            t=min(1,(y-y0)/(min(hay,hby)-y0));l,q=a+(ha-a)*t**1.25,b+(hb-b)*t**1.25
            if round(l)<=x<=round(q) and y<=yb:m.add((x,y))
    return m
# pose: centre of the face, lowest row of the chin, body from..to, scarf ellipse, skirts (rows, side of the opening), the gap between them
P={0:dict(c=25,chin=39,b=(13,38),scarf=(25,41,11.4,4.6),skirt=[(rows(57,(14,21),71,(9,20)),1),(rows(57,(29,37),71,(31,41)),-1)],gap=rows(57,(21,29),66,(20,31)),v=(25,46,53),tail=rows(57,(31,33),67,(32,35))),
 1:dict(c=27,chin=40,b=(12,40),scarf=(27,42,11.4,4.6),skirt=[(rows(59,(14,23),71,(9,23)),1),(rows(59,(31,39),75,(30,42)),-1)],gap=rows(59,(23,31),66,(23,31)),v=(28,47,56),tail=rows(60,(33,35),70,(35,38))),
 3:dict(c=27,chin=40,b=(14,42),scarf=(27,42,11.4,4.6),skirt=[(rows(59,(15,22),75,(12,25)),1),(rows(59,(30,38),71,(31,45)),-1)],gap=rows(59,(22,30),66,(24,31)),v=(27,47,55),tail=rows(60,(31,33),69,(33,36))),
 4:dict(b=(10,48),scarf=(30,42,9,3.4),skirt=[(bell(57,16,41.5,(9.5,72,47.5,72),2.6),0)],vent=25,tail=rows(44,(20,24),62,(12,18))),
 5:dict(b=(10,47),scarf=(33,42,9,3.4),skirt=[(bell(59,17,42,(9,71.5,46,72),2.6),0)],vent=26,tail=rows(44,(22,26),62,(13,19))),
 7:dict(b=(8,45),scarf=(28,44,9,3.4),skirt=[(bell(59,13,38,(8,72,45.5,71.5),2.6),0)],vent=21,tail=rows(46,(18,22),63,(9,15))),
 8:dict(c=18,chin=38,b=(15,38),scarf=(26,39.6,10,3.8),skirt=[(bell(57,16,35.5,(12,73,41,75)),-1)],tail=rows(40,(36,39),57,(40,44))),
 9:dict(c=18,chin=39,b=(15,40),scarf=(25,40.6,10,4),skirt=[(bell(59,18,38,(10.5,72.5,46.5,75)),-1)],tail=rows(41,(34,38),52,(45,49))),
 11:dict(c=19,chin=39,b=(10,41),scarf=(26,40.2,10,4),skirt=[(bell(59,15.5,36,(11.5,73,45,75)),-1)],tail=rows(41,(35,39),54,(43,47)))}
P[2]=P[0];P[6]=dict(P[4],skirt=[(bell(57,16,41.5,(10.5,72,49,72),2.6),0)],tail=rows(44,(20,24),61,(11,17)));P[10]=dict(P[8],skirt=[(bell(57,16,35.5,(13,73,43,75.5)),-1)],tail=rows(40,(36,39),56,(42,46)))
CLAUDE=dict(WHT=(56,164,108),SHD=(36,120,82),BT=(240,204,104),N0=(96,74,48),N1=(132,106,70),C0=(140,70,24),C1=(212,122,48),C2=(240,164,84),C3=(252,212,150),O=(116,62,28))
def syu_d(f,n,claude=False):
    WHT,SHD,BT,N0,N1,C0,C1,C2,C3,O=([CLAUDE[k] for k in('WHT','SHD','BT','N0','N1','C0','C1','C2','C3','O')] if claude else[globals()[k] for k in('WHT','SHD','BT','N0','N1','C0','C1','C2','C3','O')])
    SW,SS,SB2=(252,252,246),(222,212,200),(132,84,48) if claude else BT
    if not claude:SW,SS=WHT,SHD
    p=P[n];back=4<=n<8;side=n>=8;was=f.was;a,z=p['b']
    hair=lambda c:c and c[2]>c[0]+20 and not(c[2]>100 and c[0]>15 and False)
    face=lambda x,y:not back and y<=p['chin']-((x-p['c'])/(5.8 if not side else 4.6))**2 if not(side and x>p['c']) else y<=p['chin']-1 and x<28
    R=[(x,y) for x,y in f.all(lambda c,x,y:red(c))];s=-1 if back else 1
    K=[x*1+y*s for x,y in R if 43<y<57 and(not back or x<22) and(not side or x<35)];k=max(set(K),key=K.count) if K else 0
    strap={(x,y) for x,y in R if abs(x+y*s-k)<=(2 if side else 1) and(y<63 and x<44 and(not side or x<36) if not back else x<22 and y<50)}
    if back:strap|={(x,y) for x,y in R if 56<y<70 and x>{4:34,5:37,6:34,7:30}[n]+(y-60)*.34}
    L=lambda y:{4:24,5:26,6:24,7:20}.get(n,0)+(y-60)*.34
    inscab=lambda x,y:(y<60 or L(y)-1<=x<=L(y)+12 and y<84) if back else(x>=35 if n in(8,10) else y<79 and(y<66 or x>=33+(y-44)*.38) if n==9 else y<60 or y<80 and x>=42+max(0,y-70)*.5 if n==11 else True)
    scab={q for q in R if q not in strap and inscab(*q)};gold=lambda c:c and isin(c,[(212,146,42),(239,183,58),(212,146,14)],9)
    slim=set() # the scabbard is a narrow one now
    if back:
        for y in range(48,76):
            r=sorted(x for x,yy in scab if yy==y);rr=[];[rr[-1].append(x) if rr and x==rr[-1][-1]+1 else rr.append([x]) for x in r]
            rr=[q for q in rr if len(q)>=6]
            if rr:q=max(rr,key=len)[:11];d=1 if y<50 else 2;slim|={(x,y) for x in q[:d]+q[len(q)-d:]}
        scab-=slim
    grey={(x,y) for x,y in f.all(lambda c,x,y:y>62 and(back or side or x<(16 if y<81 else 0)) and isin(c,[(60,62,60),(108,103,90),(103,108,90),(172,158,148),(61,61,61)],8))}
    guard={(x,y) for x,y in f.all(lambda c,x,y:gold(c) and y<58)}
    grip={(x,y) for x,y in f.all(lambda c,x,y:y<44 and(x>39 if not back and not side else x<30 if back else x>33) and isin(c,[(114,73,75),(208,173,141),(200,170,140),(180,142,124),(148,110,100),(151,109,102),(153,108,101),(140,74,76)],11))}
    sword=(scab|grey|guard|grip)
    sl=[q for q in f.all(lambda c,x,y:near(c,SL,4) and 44<y<62) if q not in grey];blobs=[];left=set(sl)
    while left:
        b=[left.pop()]
        for q in b:
            for r in four(*q):
                if r in left:left.remove(r);b.append(r)
        if len(b)>=5 and min(t[1] for t in b)>44:blobs.append(set(b))
    sleeve=set().union(*blobs) if blobs else set()
    hand={(x,y) for x,y in f.all(lambda c,x,y:50<y<67 and isin(c,[(204,118,68),(252,214,164),(209,104,63),(251,179,124)],7))}
    if not side:hand|={q for q in f.all(lambda c,x,y:52<y<63 and(x<a or x>z))}
    top=lambda q:q in hand or q in sword and(back or side)
    # the cloth: what was the cream line inside the brown one is cloth now
    for x,y in f.all(lambda c,x,y:35<y<68 and(a<=x<=z or y<50) and near(c,(244,186,124),8)):
        if (x,y) not in hand and not face(x,y) and sum(q in hand for q in four(x,y))<2:f.put(x,y,SHD if x>(a+z)/2+5 or side and x>27 else WHT)
    belt=[(x,y) for x,y in f.all(lambda c,x,y:50<y<61 and isin(c,[(122,54,58),(150,110,104)],13))]
    w={(x,y) for x,y in f.all(lambda c,x,y:y>37 and min(c)>225)}
    for x,y in w:
        r=next(k for k in range(1,40) if(x+k,y) not in w)
        f.put(x,y,SHD if r==1 and(x-1,y) in w and(x-2,y) in w or r==2 and(x-5,y) in w else WHT)
    def paint(m,c): # cloth over what is there, but not over hands or sword
        for q in m:
            if not top(q):f.put(*q,c)
    # blue between the two sides of the coat
    if 'v' in p:
        cx,y0,y1=p['v']
        for y in range(y0-3,y1+1):
            h=3 if y<y1-3 else 2
            if claude:h=max(0,(y1-y)//2-1) # the tunic closes at the breast, over a white shirt
            for x in range(cx-h-1,cx+h+2):f.put(x,y,BT if abs(x-cx)==h+1 else(SW if x<cx+1 else SS) if claude else N0 if abs(x-cx)==h or(x+y)%7==0 else N1)
            if claude and y%4==1:
                for d in(-7,7):
                    if f.g(cx+d,y)==WHT:f.put(cx+d,y,BT)
        paint(p['gap'],N1);paint({q for q in p['gap'] if q[0]==cx},N0)
    # the skirts of the coat
    for m,op in p['skirt']:
        m={q for q in m if not(q in sleeve) and(not claude or q[1]<62 or(q[0],q[1]+4) in m)};y0=min(q[1] for q in m)
        inn=lambda x,y:(x,y) in m
        for x,y in m:
            if top((x,y)) or(x,y) in sleeve:continue
            edge=not inn(x-1,y) or not inn(x+1,y) or not inn(x,y+1)
            e2=not inn(x,y+2) or not inn(x-1,y+1) or not inn(x+1,y+1)
            lft=next(k for k in range(1,60) if not inn(x-k,y));rgt=next(k for k in range(1,60) if not inn(x+k,y))
            c=WHT
            if edge:c=O
            elif e2 and y>y0+6 or op==1 and rgt==2 or op==-1 and lft==2:c=BT
            else:
                W0=lft+rgt;u=lft/W0
                if y>y0+3 and(W0<16 and abs(u-.62)<.06+.3/W0 or W0>=16 and min(abs(u-.3),abs(u-.55),abs(u-.8))<.55/W0) or rgt==2 and op!=1 or y==y0:c=SHD
            f.put(x,y,c)
    if 'vent' in p: # the slit at the back, blue trousers in it
        m=p['skirt'][0][0]
        for y in range(63,82):
            h=min(3,(y-63)*.34)
            for x in range(W):
                d=abs(x-p['vent']-(y-63)*.06*(-1 if n==7 else 1))
                if (x,y) in m and not top((x,y)) and d<=h+1:f.put(x,y,BT if d>h else N0 if d>h-1 and h>1.2 else N1)
    if claude: # a leather belt with a buckle
        C0,C1,C2=(72,42,24),(116,70,40),(148,96,58)
    # sash and its end
    for x,y in belt:
        if(x,y) not in hand:f.put(x,y,C0 if was(x,y+1) and not isin(was(x,y+1),[(122,54,58),(150,110,104)],13) else C2 if near(was(x,y),(150,110,104),13) else C1)
    if claude and not back:
        xs=[x for x,y in belt];bx=p['v'][0] if 'v' in p else min(xs)+1;by=min((y for x,y in belt if x==bx),default=0)
        for i in(-1,0,1):
            for j in range(3):by and f.put(bx+i,by+j,(252,236,170) if i==0 and j==1 else GL if j<2 else GD)
    if claude:C0,C1,C2=CLAUDE['C0'],CLAUDE['C1'],CLAUDE['C2']
    if 'v' in p and not claude:
        t=p['tail']
        for x,y in t:
            if not top((x,y)):f.put(x,y,C0 if(x+1,y) not in t or(x,y+1) not in t else C2 if(x-1,y) not in t and y%3 else C1)
    # strap over the coat
    for x,y in strap:
        if (x,y) not in hand:f.put(x,y,S1 if RDs(was(x,y)) else S0)
    # sleeves of the coat, the cuff with its blue line
    for b in blobs:
        ys=sorted({q[1] for q in b});x1=max(q[0] for q in b)
        for x,y in b:
            r=next(k for k in range(1,20) if(x+k,y) not in b);low=(x,y+1) not in b;l2=(x,y+2) not in b
            f.put(x,y,SB2 if(y==ys[-1]-2 if n!=9 else l2 and not low) and len(ys)>5 or claude and(y>=ys[-1]-1 if n!=9 else low) and len(ys)>5 else SS if r<=2 and(x-1,y) in b else SW)
            for q in four(x,y):
                if q not in b and(f.g(*q) is None or max(was(*q) or(99,))<16):f.put(*q,O)
    for x,y in f.all(lambda c,x,y:side and 43<y<62 and max(c)<16 or side and 50<y<62 and isin(c,[(116,118,116),(76,74,76),(12,14,20)],5)):f.put(x,y,O)
    for x,y in f.all(lambda c,x,y:n==11 and 39<y<48 and 14<x<22 and(near(c,SL,4) or max(c)<16)):f.put(x,y,N1)
    for x,y in f.all(lambda c,x,y:side and y>40 and isin(c,[(252,250,212),(244,206,116)],5)):f.put(x,y,WHT)
    for y in range(43,62): # dots of nothing between the sleeve and the coat
        for x in range(1,W-1):
            if f.g(x,y) is None and sum(f.g(*q) is not None for q in four(x,y))>=3:f.put(x,y,O)
    # the sword: blue with gold
    for x,y in scab|{q for q in R if RDs(f.g(*q))}:f.put(x,y,(10,12,52) if RKs(was(x,y)) else(32,46,124))
    if back:
        for y in range(48,80):
            r=sorted(x for x,yy in scab if yy==y and 17<=x<=45)
            rr=[];[rr[-1].append(x) if rr and x==rr[-1][-1]+1 else rr.append([x]) for x in r];rr=[q for q in rr if len(q)>=4]
            if rr:
                q=max(rr,key=len)[:11] if y>75 else max(rr,key=len)[:9]
                for i,x in enumerate(q):f.put(x,y,(GL if 1<i<5 else GD) if y in(59,60) and 0<i<len(q)-1 else(10,12,52) if i in(0,len(q)-1) else N1 if i==3 else(32,46,124))
    for x,y in grey:f.put(x,y,GL if max(was(x,y))>95 else GD)
    for x,y in grip:f.put(x,y,N2 if max(was(x,y))>160 else(32,46,124))
    if slim: # what the wide one hid
        bys=[y for x,y in belt];b0,b1=min(bys),max(bys);low=[x-y for x,y in strap if y>56];k2=sorted(low)[len(low)//2] if low else 99;mm=p['skirt'][0][0]
        for x,y in slim:
            right=(x-1,y) in scab or(x-2,y) in scab
            if abs(x-y-k2)<=1 and y>50:f.put(x,y,S0 if x-y==k2 else S1)
            elif y<b0:f.put(x,y,SHD if right else WHT)
            elif (x,y) in mm:right and f.put(x,y,SHD)
            elif y<=b1+1:f.put(x,y,C0 if y>=b1 else C1)
            else:f.put(x,y,was(*min(((xx,y) for xx in range(W) if was(xx,y) and(xx,y) not in sword and(xx,y) not in slim),key=lambda q:abs(q[0]-x))))
    # the scarf, and its tail behind
    def tail(t,only=False):
        ye=max(q[1] for q in t)
        for x,y in t:
            if(x,y) in sword or only and f.was(x,y) or(x,y) in hand:continue
            e=(x-1,y) not in t or(x+1,y) not in t or y==ye
            f.put(x,y,C0 if e else(GL if x%2 else C1) if y==ye-1 else C2 if(x-2,y) not in t else C1)
    if back:tail(p['tail'])
    if side:tail(p['tail'],True)
    cx,cy,rx,ry=p['scarf'];m={(x,y) for y in range(30,52) for x in range(W) if((x-cx)/rx)**2+((y-cy)/ry)**2<=1 and not face(x,y) and(x,y) not in sword}
    def hairy(x,y):
        c=was(x,y)
        return c and(c[2]>c[0]+25 or max(c)<10 and any(was(*q) and was(*q)[2]>was(*q)[0]+25 and was(*q)[2]>40 for q in four(x,y)))
    m={q for q in m if not hairy(*q)}
    skin=lambda x,y:was(x,y) and y<=cy-2 and isin(was(x,y),[(252,214,164),(244,186,124),(148,70,28),(252,238,212)],9) and face(x,y+1)
    m={q for q in m if not skin(*q) and not(q[1]<41 and was(*q) and isin(was(*q),[(252,214,164),(204,118,68)],6))}
    for x,y in m:
        low=(x,y+1) not in m or(x-1,y) not in m and y>cy-1 or(x+1,y) not in m
        u=(x-cx)/rx;dia=-.72<u<.5 and y==round(cy+.6-2.6*u*u) or .05<u<.8 and y==round(cy+2.2-3.4*(u-.1)**2) # two folds
        f.put(x,y,C0 if low or dia else C2 if(x,y-1) not in m and x<cx+5 or(x-cx)/rx<-.25 and y<cy else C1)
    if not back:f.put(round(cx-5),round(cy-1),C3)
    sole_syu(f,n)
# ---- Shurintz from the side: the eye, the hands and the boots are the old ones. The hair falls in locks from the crown, as it does in front; the coat bends with
# the chest and the back; the sword hangs behind him at one angle through all the steps; the arms swing
HSV=A[4] if len(A)>4 else '0' # 1, 2: two heads for the side; 0: the side as the game has it
HB=[(0,12,48),(12,2,84),(21,52,105),(84,114,180)]
FRINGE=[((15,5),(9.2,23),7.5),((18.6,8),(11.4,26.6),7.5),((22.4,10),(15.4,24.8),7),((25.6,12),(20,26),7),((28.4,14),(24.2,32.6),7)]
LOCKS={'1':FRINGE+[((31,13),(30.6,28.4),7),((33.6,13),(36,37.2),8),((38,13),(41.2,33.4),8),((41,11.5),(45,27),8),((41.6,7),(46,19.6),7)],
 '2':FRINGE+[((31,13),(30.4,28),7),((34.4,13),(33,37.2),8),((38.4,12),(36.8,36.4),8),((42,11),(39.8,32),8),((42.6,8),(42.2,24.6),8)]}
SS={8:dict(h=(0,0),b=0,near=[(31,46.5),(32.2,53),(32.8,60)],far=None,tip=(43.4,71),foot=0),
 9:dict(h=(-1,2),b=1,near=[(30,47.5),(26.5,54),(18.4,59)],far=None,tip=(45,71),foot=3),
 10:dict(h=(0,0),b=0,near=[(31,46.5),(32.2,53),(32.8,60)],far=None,tip=(44,71),foot=0),
 11:dict(h=(-1,1),b=1,near=[(31,47.5),(34.5,54),(38,60.4)],far=[(18.6,48),(15.4,53.4),(12.4,56.6)],tip=(44.2,72),foot=3)}
def along(P,x,y): # distance to a broken line, how far along, and on which side
    L=[((b[0]-a[0])**2+(b[1]-a[1])**2)**.5 for a,b in zip(P,P[1:])];T=sum(L);best=(99,0,0);s0=0
    for (a,b),l in zip(zip(P,P[1:]),L):
        t=max(0,min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/l/l));qx,qy=a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]);d=((x-qx)**2+(y-qy)**2)**.5
        if d<best[0]:best=(d,(s0+t*l)/T,(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]))
        s0+=l
    return best
def syu_s(f,n,var=None,own=None):
    v=LOCKS[var or HSV];d=SS[n];was=f.was;dx,dy=d['h'];by=d['b']
    K=(4,6,4);FL=[(148,70,28),(204,118,68),(244,186,124),(252,214,164),(252,238,212)]
    eye={(x,y):was(x,y) for y in range(24+dy,36+dy) for x in range(14+dx,24+dx) if was(x,y) and(max(was(x,y))<24 or min(was(x,y))>245)}
    for q in list(eye): # the outline of the hair above it is black as well
        if q[1]<25+dy or q[0]>22+dx:del eye[q]
    cheek={q for q in f.all(lambda c,x,y:y<40 and near(c,(252,238,212),5))}
    hand={q:was(*q) for q in f.all(lambda c,x,y:54<y<67 and isin(c,[(204,118,68),(252,214,164),(209,104,63),(251,179,124),(244,186,124),(244,162,124),(252,198,180)],7) and not(15<x<34 and n==11) and not(n==9 and x>19) and not(n in(8,10) and x<29))}
    legs={q:was(*q) for q in f.all(lambda c,x,y:y>65 and q_leg(c,x,y,n))}
    for y in range(H):
        for x in range(W):f.put(x,y,None)
    for (x,y),c in legs.items(): # a step a little shorter than it was, the soles not so pale
        x2=x+(d['foot'] if x<27 else -d['foot']);c=(180,142,124) if isin(c,[(252,198,180),(251,198,181),(251,199,179)],6) and y>78 else c
        if f.g(x2,y) is None or max(f.g(x2,y))<30:f.put(x2,y,c)
    # the sword behind him
    top=(36.4,38+by);tip=d['tip'];ax,ay=tip[0]-top[0],tip[1]-top[1];ln=(ax*ax+ay*ay)**.5;hilt=(top[0]-ax/ln*7,top[1]-ay/ln*7)
    for y in range(H):
        for x in range(W):
            e,t,_=along([top,tip],x,y)
            if e<=(2.1 if t<.9 else 1.5):f.put(x,y,(GL if x<=top[0]+(y-top[1])*ax/ay else GD) if t>.93 or .3<t<.36 or t<.07 else(10,12,52) if e>1.25 else N1 if (x-top[0]-(y-top[1])*ax/ay)<-.4 else(32,46,124))
            e2,t2,_=along([hilt,top],x,y)
            if e2<=1.3 and t2<.95:f.put(x,y,N2 if (x+y)%3==0 else(32,46,124))
    # the scarf's tail, from the nape
    t0={8:(39,42,41.6,58),10:(39,42,43.4,57),9:(39,43,50,55),11:(39,43,46,57)}[n]
    for y in range(t0[1],t0[3]+1):
        v0=(y-t0[1])/(t0[3]-t0[1]);c=mix(t0[0],t0[2],v0**.85);hw=1.5+.7*v0
        for x in range(W):
            if abs(x-c)<=hw:f.put(x,y,C0 if x-c>hw-1 or y==t0[3] else(GL if x%2 else C1) if y==t0[3]-1 else C2 if x-c<-hw+1.1 else C1)
    def sleeve(P,far=False):
        for y in range(H):
            for x in range(W):
                e,t,sd=along(P,x,y);rr=3.5 if not far else 2.9;rr+=.5*(t>.7)
                if e<=rr and not(t>=1 and e>1.2):
                    f.put(x,y,O if e>rr-1 or t>=.985 else BT if .8<t<.9 else SHD if sd<-2 or far else WHT)
    def hands(sel):
        for q,c in hand.items():
            if sel(q):f.put(*q,c)
    if d['far']:sleeve(d['far'],True);hands(lambda q:q[0]<20)
    # the coat
    fr=spline([(18,42+by),(15.4,47+by),(14.9,52+by),(16.2,57+by),(15,64+by),(12.2,70+by),(9.8,75+by)]);bk=spline([(35.4,42+by),(37.6,47+by),(37.4,52+by),(36.2,57+by),(37.4,64+by),(40,71+by),(42.6+(n-8)*.0+{8:0,9:1.6,10:1,11:.6}[n],76.5+by)])
    fx=lambda y:min(fr,key=lambda q:abs(q[1]-y))[0];bx=lambda y:min(bk,key=lambda q:abs(q[1]-y))[0];ha,hb=fr[-1],bk[-1]
    low=lambda x:mix(ha[1],hb[1],(x-ha[0])/(hb[0]-ha[0]))+1.3*(1-(2*(x-ha[0])/(hb[0]-ha[0])-1)**2)
    coat={(x,y) for y in range(42+by,84) for x in range(round(fx(y)),round(bx(y))+1) if y<=low(x)};wy=56+by
    for x,y in coat:
        a,b=fx(y),bx(y);u=(x-a)/(b-a);edge=(x-1,y) not in coat or(x+1,y) not in coat or(x,y+1) not in coat;c=WHT
        if b-x<3.4 and y<wy or b-x<2.6:c=SHD
        if y>wy+3:
            for q in(.34,.58,.8):
                if abs((u-q)*(b-a))<.55+(y-wy)/50 and y>wy+4+(q>.5)*2:c=SHD
        if edge:c=O
        elif (x,y+2) not in coat or x-a<1.6 and y>wy:c=BT
        f.put(x,y,c)
    k=50.6+by # strap over the chest
    for x,y in coat:
        e=(x-16)*.66+(y-54-by)
        if y<wy and(x-1,y) in coat and(x+1,y) in coat and -.9<=e<=.9:f.put(x,y,S0 if abs(e)<.35 else S1)
    for x in range(round(fx(wy)),round(bx(wy))+1): # the sash
        y=round(wy-1+1.2*(1-(x-fx(wy))/(bx(wy)-fx(wy))))
        for j,c in((-1,C2),(0,C1),(1,C0)):f.put(x,y+j,c)
    # the scarf: two turns of thick wool, the lower one hangs in front
    for (cx,cy,rx,ry) in((21.4,45,7,3),(26,41.2,11.6,3.9)):
        m={(x,y) for y in range(H) for x in range(W) if((x-cx)/rx)**2+((y-cy-by)/ry)**2<=1}
        for x,y in m:
            u=(x-cx)/rx;w=(y-cy-by)/ry;fold=y==round(cy+by+.5-ry*.9*u*u+ry*.2) and -.6<u<.7
            f.put(x,y,C0 if(x,y+1) not in m or(x+1,y) not in m and w>-.3 or fold else C2 if(x,y-1) not in m or u<-.3 and w<.1 else C1)
        f.put(round(cx-rx*.45),round(cy+by-ry*.35),C3)
    sleeve(d['near']);hands(lambda q:not d['far'] or q[0]>=20)
    # the face: brow, a dot of a nose, a round chin
    FP=spline([(q[0]+dx,q[1]+dy) for q in((13.4,20),(12.5,25),(12,28.6),(10.9,31),(12.3,32.4),(12.4,34.6),(14.2,37.2),(18.4,38.6),(23.4,37.4),(26.8,33.6),(28.4,28),(28.4,20))])
    face={(x,y) for y in range(H) for x in range(W) if inside(FP,x+.01,y+.01)}
    for y in range(32+dy,40+by):
        for x in range(18+dx,33+dx):
            if f.g(x,y) is None:f.put(x,y,FL[0])
    for x,y in face:
        nb=[q not in face for q in four(x,y)];c=FL[3]
        if any(nb):c=FL[0] if y>35+dy else FL[1]
        elif any(q not in face for p2 in four(x,y) for q in four(*p2)) or y<25+dy:c=FL[2]
        elif (x,y) in cheek:c=FL[4]
        f.put(x,y,c)
    for q,c in eye.items():f.put(*q,c)
    # the hair
    C=(27.5+dx,4.6+dy);G=[]
    for m,b,w in v:
        m=(m[0]+dx,m[1]+dy);b=(b[0]+dx,b[1]+dy);G.append(([((1-t)**2*C[0]+2*t*(1-t)*m[0]+t*t*b[0],(1-t)**2*C[1]+2*t*(1-t)*m[1]+t*t*b[1],t) for t in[i/40 for i in range(41)]],w))
    hair={}
    for y in range(H):
        for x in range(W):
            best=None
            for i,(P2,w) in enumerate(G):
                e,t,sx=min((((x-q[0])**2+(y-q[1])**2)**.5,q[2],x-q[0]) for q in P2);hw=w/2*(min(1,.55+t*1.6) if t<.5 else max(.16,(1-t)/.5)**.75)
                if e<=max(.55,hw) and(best is None or e/hw<best[0]):best=(e/hw,t,sx,i,hw)
            if best:hair[(x,y)]=best
    cr={(x,y) for y in range(H) for x in range(W) if((x-26.4-dx)/15.6)**2+((y-13.4-dy)/11.2)**2<=1 and y<16+dy}
    for q in cr:hair.setdefault(q,(1,.3,0,-1,1))
    NP=spline([(q[0]+dx,q[1]+dy) for q in((27,10),(42,12),(42.6,18),(40.6,25),(37.6,31),(36.4,36.4),(33,37.4),(30.4,35),(29.6,29),(26,24),(24,18))])
    for y in range(H):
        for x in range(W):
            if inside(NP,x+.01,y+.01):hair.setdefault((x,y),(1,.62,0,-2,1))
    ear={(x,y) for y in range(28+dy,34+dy) for x in range(28+dx,32+dx) if not(x in(28+dx,31+dx) and y in(28+dy,33+dy))}
    KS={}
    for (x,y),(e,t,sx,i,hw) in hair.items():
        if (x,y) in eye:continue
        rim=any(q not in hair and q not in face for q in four(x,y))
        k=2 if e<.62 else 1
        if .24<t<.46 and e<.5 and sx<.6 and i%3!=1:k=3
        elif e>.66 and t>.26:k=0
        if i>=0 and abs(sx)<.5 and .5<t<.86 and hw>2 and i%2==0:k=0
        if t>.9:k=min(k,1)
        if k==2 and(e>.42 and t>.5 or y<8+dy and(x+i)%4 or i==-2):k=1
        KS[(x,y)]=k
        if rim:k=1 if t<.75 else 0
        c=HB[k]
        if k==0 and t>.5 and not rim:c=K
        f.put(x,y,c)
    for (x,y),k in KS.items(): # no holes in the light, no lone dots
        m=[KS.get(q) for q in four(x,y)]
        if k!=3 and m.count(3)>=3:f.put(x,y,HB[3])
        if k==3 and m.count(3)<2:f.put(x,y,HB[2])
    for x,y in ear:
        if (x,y) not in hair or hair[(x,y)][3] not in(4,) and y>28+dy or y>30+dy:f.put(x,y,FL[1] if x in(28+dx,31+dx) or y in(28+dy,33+dy) else FL[2])
def q_leg(c,x,y,n): # boots and trousers, not the sword
    if isin(c,[(20,26,108),(60,74,140),(84,114,180),(62,73,141),(82,114,180)],6):return y>65
    sw=(x>=35 and y<81 or x>=35 and y>=81 and RKs(c) and 0) if n in(8,10) else(y<79 and(x>=33+(y-44)*.38 and(RKs(c) or RDs(c) or isin(c,[(60,62,60),(108,103,90),(103,108,90)],9)))) if n==9 else(x>=41 and y<79 and(RKs(c) or RDs(c) or isin(c,[(60,62,60),(108,103,90),(103,108,90)],9)))
    return y>69 and not sw and not isin(c,[(244,186,124),(252,214,164)],6) or False
def syu_all(f,n):return syu_s(f,n) if n>=8 and HSV!='0' else syu_d(f,n)
# ---- Riel
CR={'model':[(74,8,32),(104,12,42),(134,20,54),(168,34,70)],'mid':[(72,4,18),(94,6,22),(118,10,28),(146,18,36)],'old':[(69,0,1),(84,0,1),(99,0,2),(120,0,1)]}
D0,D1=(40,14,40),(60,24,56);L0,L1=(84,40,28),(156,92,52)
Q={0:dict(c=29,y=49,s=2),1:dict(c=25,y=52,s=2),3:dict(c=30,y=52,s=2),4:dict(c=28,y=49,s=2),5:dict(c=29,y=50,s=2),7:dict(c=29,y=50,s=2),8:dict(c=20,y=49,s=0),9:dict(c=21,y=50,s=0),11:dict(c=20,y=50,s=0)}
def riel_d(f,n):
    p=Q[n];back=4<=n<8;side=n>=8;was=f.was;T=CR[RED]
    ix=lambda c:min(range(4),key=lambda q:abs((69,84,99,120)[q]-c[0]))
    rb={(x,y) for x,y in f.all(lambda c,x,y:robe(c))};hair=lambda c:c and c[1]>c[0]+8
    rope={(x,y) for x,y in f.all(lambda c,x,y:55<y<80 and isin(c,[(252,254,252),(222,169,169),(196,174,172),(170,157,144)],7) and not any(was(*q) and isin(was(*q),[(12,42,116)],6) for q in four(x,y)))}
    hand={(x,y) for x,y in f.all(lambda c,x,y:50<y<67 and isin(c,[(204,118,68),(244,186,124),(252,214,164),(236,158,124)],9))}
    rib={(x,y) for x,y in f.all(lambda c,x,y:(y>43 if not back and not side else y>38) and y<63 and isin(c,[(212,66,60),(156,18,20),(180,38,52),(252,150,156),(228,154,132),(4,2,4),(0,0,0),(84,2,12)],9)) if not back and(x,y) not in hand and not(x>40 and not side) and not(side and x>24)}
    # the belt rows: where the rope runs flat
    cnt={y:sum((x,yy) in rope for x,yy in rope if yy==y) for y in range(55,70)};yb=max(cnt,key=lambda y:(cnt[y],-y))
    low={(x,y) for x,y in rope if y>yb+2 or any(k in rope for k in())}
    fill=lambda x,y:T[ix(was(*min(rb,key=lambda q:(q[0]-x)**2+(q[1]-y)**2*1.5)))]
    for x,y in rib:
        if side and(x<19.2-(y-40)*.1 if n!=9 or y<49 else x<17-(y-49)*.75):f.put(x,y,None);continue
        f.put(x,y,fill(x,y))
    for x,y in rope:f.put(x,y,fill(x,y))
    for x,y in rb:f.put(x,y,T[ix(was(x,y))])
    cloth=rb|rib|rope;cloth={q for q in cloth if f.g(*q)}
    # what hung at the collar: the cloth of the hood meets the cape
    for x,y in f.all(lambda c,x,y:30<y<44 and isin(c,[(212,66,60),(180,38,52),(156,18,20),(108,14,20),(252,150,156)],8)):f.put(x,y,T[3] if y%2 and was(x,y)[0]>200 else T[0] if was(x,y)[0]<170 else T[2])
    # the cape
    yc=lambda x:round(p['y']-p['s']*((x-p['c'])/20)**2)
    neck=40
    for x,y in cloth:
        if neck<=y<yc(x) and f.g(x,y)==T[0] and(x-1,y) in cloth and(x+1,y) in cloth and(x,y+1) in cloth:f.put(x,y,T[1])
        if y==yc(x):f.put(x,y,GD if (x,y-1) not in cloth or(x+1,y) not in cloth or(x-1,y) not in cloth else GL)
        if y==yc(x)+1:f.put(x,y,T[0])
        if y==yc(x)-3 and(x-p['c'])%5==0 and abs(x-p['c'])>2 and(x-1,y) in cloth and(x+1,y) in cloth:f.put(x,y,GD)
    # the dark cloth down the front between two gold lines
    hem=lambda x:max((y for xx,y in cloth if xx==x and y>yb),default=0)
    if not back and not side:
        for y in range(yc(p['c'])+2,90):
            h=3 if y<yb else 3+(y-yb)//6
            for x in range(p['c']-h-1,p['c']+h+2):
                if (x,y) in cloth and y<hem(x):f.put(x,y,GD if abs(x-p['c'])==h+1 else D1 if(x-p['c'])==-1 and y%5 else D0)
        for y in range(yc(p['c'])+4,yb-1,4):f.put(p['c'],y,GL)
    if side:
        for y in range(yc(20)+2 if n==8 else yb+2,90):
            r=sorted(x for x,yy in cloth if yy==y)
            if r:
                x0=r[0]
                if (x0-1,y) in hand:continue
                for i in range(3):
                    if y<hem(x0+i) and(x0+i,y) in cloth:f.put(x0+i,y,(D0,D1,GD)[i])
    # belt, two rows, a gold buckle
    for x,y in rope:
        if y<=yb+1 and(x,y) not in low and not(n==8 and x<25 and y>64):f.put(x,y,L1 if min(was(x,y))>240 else L0)
    for x,y in rope:
        if not side and y<=yb+1 and(x,y+1) not in rope and(x,y+1) in cloth and f.g(x,y)==L1:f.put(x,y+1,L0)
    if not back:
        bx=p['c'] if not side else min(x for x,y in rope if y in(yb,yb+1))+1;by=min((y for x,y in rope if x==bx and y>=yb-2),default=yb)
        for i in range(-1,2):
            for j in range(-1,3):
                if(bx+i,by+j) in cloth:f.put(bx+i,by+j,GD if j==2 or i==1 else GL)
        f.put(bx,by,L0);f.put(bx,by+1,L0)
    # gold at the hem, the cuffs and the edge of the hood
    for x in range(W):
        h=hem(x)
        if h>yb+5 and(x,h-1) in cloth:f.put(x,h-1,GL if x%4 else GD);f.put(x,h,T[0])
    for x,y in hand:
        for q in((x,y-1),) if not side else((x,y-1),):
            if q in cloth and y<yb+1:f.put(*q,GL if x%3 else GD)
    if not back:
        for x,y in cloth:
            if y<(36 if not side else 38) and(not side or x<p['c']+9) and any(hair(was(*q)) or not side and was(*q) and isin(was(*q),[(252,214,164),(244,186,124),(204,118,68)],9) for q in four(x,y)):f.put(x,y,GD if x>p['c'] else GL)
        x,y=(p['c'],43) if n==0 else(p['c'],46) if not side else(21 if n!=9 else 22,43)
        for i in range(-1,2):
            for j in range(-1,3):f.put(x+i,y+j,GD)
        f.put(x,y,(160,240,200));f.put(x,y+1,(40,168,124))
    for x,y in f.all(lambda c,x,y:y>40 and max(c)<10 and(x,y) not in rib):f.put(x,y,T[0])
    sole_riel(f,n)
# ---- Riel from the side and from behind: the cloth is laid on anew, in the shape the model has: a cape like a bell, a robe that widens to a round hem,
# longer behind, and swings a dot or two with the step. Hood, face, hair at the brow, hands, book and shoes stay as they are
mix=lambda a,b,t:a+(b-a)*t
# neck (front x, back x, y), cape hem (front x,y, back x,y), waist (y, x, x), hem (x,y,x,y), sleeves: (x0,x1,y)->(x0,x1,y), far one first; hair: top y, x, x and where the strands end
RS={8:dict(neck=(20,37,37),cape=(15.2,47,41.3,48),waist=(61,18.2,37.5),hem=(12.5,82,45.5,84),far=None,near=((24,33,49),(22.5,34,56)),tail=(33,30.5,39.5,[(33,50),(36.6,54),(39.6,49)])),
 9:dict(neck=(21,38,38),cape=(16.2,48,42.3,49),waist=(62,18.8,38.5),hem=(10.5,83,47,84.5),far=((17,23,50),(11,17.5,57)),near=((27,36,50),(31,42,57)),tail=(33,31.5,40.5,[(34.4,49),(38.4,53),(41.6,49)])),
 10:dict(neck=(20,37,37),cape=(15.2,47,41.3,48),waist=(61,18.2,37.5),hem=(14,82,47,84),far=None,near=((24,33,49),(22.5,34,56)),tail=(33,30.5,39.5,[(33.4,50),(37.2,54),(40.4,49)])),
 11:dict(neck=(21,39,38),cape=(16,48,43.3,49),waist=(62,18.6,40),hem=(12.5,82.5,46,84.5),far=((36,42,50),(40,46,57)),near=((23,32,50),(15.5,27,56)),tail=(34,33.5,42.5,[(35.6,51),(39.2,55),(42,50)]))}
RB={4:dict(neck=(16,40,38),cape=(7.5,49,48.5,49),waist=(61,17.6,39.4),hem=(4.6,82.6,52,82.6),sl=[((8,17,48),(5,15.5,57)),((39,48,48),(41,51.5,57))],tail=(37,18.6,36.6,[(21.5,49),(24.8,54),(28.4,58),(32,54),(35,49.5)])),
 5:dict(neck=(17,41,39),cape=(10,48,47.5,50),waist=(62,18.6,40.4),hem=(3.4,82.6,50.6,82.6),sl=[((11,18,47),(9.5,18,53)),((38,47,49),(40.5,50,57))],tail=(38,19.6,37.6,[(22,50),(25.4,55),(28.8,59),(32.6,55),(35.6,50.5)])),
 6:dict(neck=(16,40,38),cape=(7.5,49,48.5,49),waist=(61,17.6,39.4),hem=(4.6,82.6,52,82.6),sl=[((8,17,48),(5,15.5,57)),((39,48,48),(41,51.5,57))],tail=(37,18.6,36.6,[(21.5,49),(24.8,54),(28.4,58),(32,54),(35,49.5)])),
 7:dict(neck=(16,39,38),cape=(8.5,50,45.5,47),waist=(62,16.6,39.4),hem=(6,82.6,53.4,82.6),sl=[((9,17,49),(8,18.5,57)),((38,45.5,46),(42.5,49.5,51))],tail=(37,18.6,36.6,[(21.8,49),(25.2,54),(28.8,58),(32.4,54),(35.4,49.5)]))}
def strands(f,t,keep):
    top,a,b,E=t;k=len(E);w=(b-a+1)/k;hm={}
    for i,(ex,ey) in enumerate(E):
        sx=a+w*(i+.5)-.5
        for y in range(top,round(ey)+1):
            v=(y-top)/(ey-top);c=mix(sx,ex,v**1.5);h=w/2+.25 if v<.45 else mix(w/2+.25,.3,((v-.45)/.55)**1.15)
            for x in range(W):
                if abs(x-c)<=h:hm.setdefault((x,y),[]).append(((x-c)/max(h,.5),v,i))
    for (x,y),L in hm.items():
        if (x,y) in keep:continue
        u,v,i=L[-1];c='2' if u<.1 else '1'
        if -.7<u<-.1 and v<.62 and y>top+1:c='4' if .12<v<.36 and i%2==0 else '3'
        if u>.62 or v>.86 or y==top or(x-1,y) not in hm or(x+1,y) not in hm:c='0'
        f.put(x,y,RH[c])
RH={'0':(12,34,4),'1':(12,66,12),'2':(20,90,36),'3':(68,126,76),'4':(100,166,116)}
def riel_w(f,n):
    back=n<8;p=(RB if back else RS)[n];was=f.was;T=CR[RED];nk=p['neck'];ix=lambda c:min(range(4),key=lambda q:abs((69,84,99,120)[q]-c[0]))
    flesh=[(204,118,68),(244,186,124),(252,214,164),(236,158,124)];hands={q for q in f.all(lambda c,x,y:45<y<67 and isin(c,flesh,9))}
    sole_riel(f,n)
    book={q for q in f.all(lambda c,x,y:45<y<70 and isin(c,[(12,42,116)],6))};hands|=book
    hands|={(x,y) for x,y in f.all(lambda c,x,y:45<y<70 and(min(c)>205 or isin(c,[(52,10,4)],6)) and any(q in book for q in((x-1,y),(x+1,y),(x,y-1),(x-1,y-1),(x+1,y-1),(x,y+1))))}
    shoes={q for q in f.all(lambda c,x,y:y>73 and not robe(c) and max(c)>20 and c[0]>c[2]+12 or y>80 and not robe(c))}
    head={q for q in f.all(lambda c,x,y:y<=nk[2]-(0 if back else 1))}
    head|={q for q in f.all(lambda c,x,y:y<40 and isin(c,flesh,9))}
    tl=p['tail'];head={(x,y) for x,y in head if not(was(x,y)[1]>was(x,y)[0]+8 and tl[1]-1<=x<=tl[2]+1.6 and y>=tl[0]-2)}
    fillhead={(x,y) for x,y in f.all(lambda c,x,y:y<=nk[2]) if (x,y) not in head}
    for y in range(H):
        for x in range(W):
            if (x,y) not in hands and(x,y) not in shoes and(x,y) not in head:f.put(x,y,T[0] if (x,y) in fillhead else None)
    keep=hands|head;wy,wa,wb=p['waist'];ha,hay,hb,hby=p['hem'];top=nk[2]+5
    def edges(y): # the robe at this height
        if y<=wy:t=max(0,(y-top)/(wy-top));return mix(nk[0]+.5 if not back else nk[0]+3,wa,t),mix(nk[1]+.5 if not back else nk[1]-3,wb,t)
        ta,tb=min(1,(y-wy)/(hay-wy)),min(1,(y-wy)/(hby-wy));return mix(wa,ha,ta**1.35),mix(wb,hb,tb**(1.35 if back else 1.2))
    def bottom(x):
        v=(x-ha)/(hb-ha);return mix(hay,hby,v)+(2.4*(1-(2*v-1)**2) if back else 1.6*(1-(2*v-1)**2))
    body={}
    for y in range(top,H):
        a,b=edges(y)
        for x in range(round(a),round(b)+1):
            if y<=bottom(x):body[(x,y)]=(x-a)/max(1,b-a)
    for x in range(W): # the dark of the robe inside, above the shoe
        st=min((y for xx,y in shoes if xx==x),default=0)
        if st:
            for y in range(round(bottom(x)) if ha<=x<=hb else 99,st):f.put(x,y,(52,10,4))
    def sleeve(s):
        (a0,b0,y0),(a1,b1,y1)=s
        for y in range(y0,y1+1):
            t=(y-y0)/(y1-y0);a,b=mix(a0,a1,t),mix(b0,b1,t)
            for x in range(round(a),round(b)+1):
                u=(x-a)/max(1,b-a)
                if (x,y) not in keep:f.put(x,y,(GL if x%3 else GD) if y==y1 else T[0] if x==round(a) or x==round(b) or y==y1-1 and 0 else T[3] if .18<u<.5 else T[2] if u<.72 else T[1])
    if not back and p['far']:sleeve(p['far'])
    FO=(.24,.5,.76) if back else(.42,.63,.84)
    for (x,y),u in body.items():
        if (x,y) in keep:continue
        k=3 if .28<u<.6 else 2 if .14<u<.78 else 1
        if u<.05 or(x-1,y) not in body or(x+1,y) not in body:k=0
        if y>wy+4: # folds open to the hem
            for i,q in enumerate(FO):
                d=(u-q)*(edges(y)[1]-edges(y)[0]);wd=.55+(y-wy)/26
                if y>wy+5+3*(i%2) and 0<=d+.5<wd+.4:k=max(0,k-(2 if y>wy+12 else 1))
                elif y>wy+9 and -1.6<=d<-.5:k=min(3,k+1)
        if y>bottom(x)-4:k=max(0,k-1)
        f.put(x,y,T[k])
    bt=lambda x:int(bottom(x)) # lowest row in this column
    for x in range(W):
        ys=[y for xx,y in body if xx==x]
        if not ys:continue
        y=max(ys)
        if (x,y) not in keep:f.put(x,y,T[0])
        if (x,y-1) not in keep and y>wy+8:f.put(x,y-1,GL if x%4 else GD)
    if not back: # the dark cloth at the front, its gold line bends with the robe
        for y in range(top,H):
            a=round(edges(y)[0]);w=1 if y<wy else 2+(y-wy)//9
            for i in range(w+1):
                if (a+i,y) in body and(a+i,y) not in keep and y<max(yy for xx,yy in body if xx==a+i)-(0 if y<hay-3 else 1):f.put(a+i,y,GD if i==w else D1 if i==1 and y%4 else D0)
    # the belt goes round the waist
    for x in range(round(wa)-1,round(wb)+2):
        v=(x-wa)/(wb-wa);y=round(wy-.5+(1.8*(1-(2*v-1)**2) if back else 1.4*(1-v)))
        for j,c in((0,L1),(1,L0)):
            if (x,y+j) in body and(x,y+j) not in keep:f.put(x,y+j,c)
    if not back:
        x,y=round(wa)+1,wy
        for i in range(-1,2):
            for j in range(0,4):
                if (x+i,y+j) not in keep:f.put(x+i,y+j,L0 if i==0 and j in(1,2) else GD if j==3 or i==1 else GL)
    for s in(p['sl'] if back else[p['near']]):sleeve(s)
    # the cape: round shoulders, the hem hangs in a curve
    ca,cay,cb,cby=p['cape'];cape={}
    for y in range(nk[2]-1,62):
        ta,tb=min(1,max(0,(y-nk[2])/(cay-nk[2]))),min(1,max(0,(y-nk[2])/(cby-nk[2])));a,b=mix(nk[0],ca,ta**.62),mix(nk[1],cb,tb**.62)
        for x in range(round(a),round(b)+1):
            v=(x-ca)/(cb-ca);hm=mix(cay,cby,v)+(3.4 if back else 2.6)*(1-(2*v-1)**2)
            if y<=hm:cape[(x,y)]=(x-a)/max(1,b-a)
    for (x,y),u in cape.items():
        if (x,y) in head or(x,y) in hands and y>51:continue
        low=max(yy for xx,yy in cape if xx==x);k=3 if .26<u<.52 else 2 if .12<u<.74 else 1
        if u<.04 or(x-1,y) not in cape or(x+1,y) not in cape:k=0
        for q in((.2,.5,.8) if back else(.36,.62,.84)):
            if y>nk[2]+4 and abs((u-q)*(cb-ca))<.55:k=max(0,k-1)
        if y<nk[2]+2:k=min(k,1)
        c=T[k]
        if y==low:c=GL if .08<u<.92 else GD
        elif y==low-3 and round((x-ca))%5==2 and .1<u<.92:c=GD
        f.put(x,y,c)
        if y==low and(x,y+1) not in hands and f.g(x,y+1) and f.g(x,y+1) not in(D0,D1):f.put(x,y+1,T[0])
    if not back:
        x,y=round(nk[0]),nk[2]+5
        for i in range(-1,2):
            for j in range(-1,3):f.put(x+i,y+j,GD)
        f.put(x,y,(160,240,200));f.put(x,y+1,(40,168,124))
    # the hood in the new red, gold at its edge
    hair=lambda c:c and c[1]>c[0]+8
    for x,y in head:
        c=was(x,y)
        if robe(c):f.put(x,y,GD if not back and x<nk[0]+9 and 0 else T[ix(c)])
        elif isin(c,[(212,66,60),(180,38,52),(156,18,20),(108,14,20),(252,150,156),(140,16,18)],14) and y>30 or back and y>33:f.put(x,y,T[1])
    if not back:
        for x,y in head:
            if robe(was(x,y)) and x<nk[0]+9 and y<nk[2]-1 and any(hair(was(*q)) for q in four(x,y)):f.put(x,y,GD)
    strands(f,tl,hands)
    if back: # the edge of the hood lifts in the middle, over the hair
        c=(tl[1]+tl[2])/2;h=(tl[2]-tl[1])/2+.8
        for x in range(round(tl[1]),round(tl[2])+1):
            t=round(tl[0]-4.4*(1-((x-c)/h)**2));f.put(x,t,T[0])
            for y in range(t+1,tl[0]+2):f.put(x,y,RH['0' if y==t+1 else '3' if (x-round(c))%6==1 else '1' if (x-round(c))%6 in(3,4) else '2'])
# ---- Riel from the side: only the face is the old one. The hood opens in one bow from above the brow to under the chin, its back runs down over the nape into the cape
def spline(P,k=14): # a smooth line through points
    Q=[P[0]]+list(P)+[P[-1]];o=[]
    for i in range(1,len(Q)-2):
        a,b,c,d=Q[i-1:i+3]
        for j in range(k):
            t=j/k;o.append(tuple(.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t**3) for m in(0,1)))
    return o+[tuple(P[-1])]
def inside(poly,x,y):
    c=False;j=len(poly)-1
    for i in range(len(poly)):
        (xi,yi),(xj,yj)=poly[i],poly[j]
        if(yi>y)!=(yj>y) and x<(xj-xi)*(y-yi)/(yj-yi)+xi:c=not c
        j=i
    return c
HOOD={'a':dict(open=[(12.6,9),(18,12.2),(22.6,18.5),(24.9,26.5),(24.2,33.5),(20.6,39)],back=[(12.6,9),(17.5,3.6),(26,.9),(35,2.4),(42,8),(45.4,16.5),(44.9,25),(42.6,31),(39.6,36.4)],c=(27,13)),
 'b':dict(open=[(14.6,5.6),(18.6,12),(22,19.5),(24.4,27),(24.4,33.5),(21,39)],back=[(14.6,5.6),(21,2.4),(30,1),(37.6,3.6),(42.4,10.5),(44.4,20),(43.8,27.5),(41.8,32.6),(39.4,36.6)],c=(28,13)),
 'c':dict(open=[(12.6,9),(18,12.2),(22.6,18.5),(24.9,26.5),(24.2,33.5),(20.6,39)],back=[(12.6,9),(17.5,3.6),(26,1),(35,2.8),(42,8.6),(46.6,16.5),(49.6,24.6),(49,29),(44.6,32.4),(39.8,36.4)],c=(28,13))}
HV=A[3] if len(A)>3 else 'c'
# moves of the head against the first frame; outlines of the robe, front and back, from the cape down; hem; sleeves as before
SD={8:dict(h=(0,0),fr=[(18.6,44),(17.6,52),(16.6,60),(14,70),(10.4,79),(7.4,84.5)],bk=[(38.6,44),(39.4,52),(40.6,61),(43.8,71),(48,80),(51.4,86)],sag=1.2),
 9:dict(h=(1,0),fr=[(19.4,44),(18.2,52),(16.8,60),(13.6,70),(9.2,79),(5.6,84.5)],bk=[(39.4,44),(40.4,52),(42,61),(45.6,71),(49.8,80),(53,86)],sag=1.4),
 10:dict(h=(0,0),fr=[(18.6,44),(17.7,52),(16.9,60),(14.8,70),(11.6,79),(8.8,84.5)],bk=[(38.6,44),(39.6,52),(41.2,61),(44.8,71),(49.4,80),(53,86)],sag=1.2),
 11:dict(h=(1,1),fr=[(19.4,45),(18.2,53),(17,61),(14.2,71),(10.2,79.5),(7,84.8)],bk=[(39.8,45),(40.6,53),(41.8,62),(44.6,72),(48.6,80),(51.8,86)],sag=1.4)}
def riel_s(f,n,var=None):
    h=HOOD[var or HV];d=SD[n];p=RS[n];was=f.was;T=CR[RED];dx,dy=d['h'];mv=lambda P:[(x+dx,y+dy) for x,y in P]
    flesh=[(204,118,68),(244,186,124),(252,214,164),(236,158,124),(252,238,212)];green=lambda c:c and c[1]>c[0]+8
    sole_riel(f,n)
    hands={q for q in f.all(lambda c,x,y:45<y<67 and isin(c,flesh[:4],9))};book={q for q in f.all(lambda c,x,y:45<y<70 and isin(c,[(12,42,116)],6))};hands|=book
    hands|={(x,y) for x,y in f.all(lambda c,x,y:45<y<70 and(min(c)>205 or isin(c,[(52,10,4)],6)) and any(q in book for q in((x-1,y),(x+1,y),(x,y-1),(x-1,y-1),(x+1,y-1),(x,y+1))))}
    shoes={q for q in f.all(lambda c,x,y:y>80 and not robe(c))}
    face={(x,y):f.g(x,y) for x,y in f.all(lambda c,x,y:y<40+dy and x<24+dx and not robe(c) and not green(c) and not isin(c,[(212,66,60),(180,38,52),(156,18,20),(108,14,20)],12) and(y>18+dy or isin(c,flesh,9)))}
    for x,y in f.all(lambda c,x,y:green(c) and 18+dy<y<24+dy and 14+dx<x<23+dx):face.setdefault((x,y),(204,118,68))
    keep={q:f.g(*q) for q in hands|shoes}
    for y in range(H):
        for x in range(W):f.put(x,y,keep.get((x,y)))
    O=spline(mv(h['open']));B=spline(mv(h['back']));RM=spline([O[-1],(27+dx,40.6+dy),(34+dx,39.6+dy),B[-1]]);hood={(x,y) for y in range(H) for x in range(W) if inside(O+RM+B[::-1],x+.01,y+.01)}
    tp=min(y for x,y in hood);hood={q for q in hood if q[1]>tp or sum(y==tp for x,y in hood)>4} # no lone dot on top
    OP=lambda t:O[min(len(O)-1,int(t*(len(O)-1)))]
    near_o=lambda x,y:min((x-a)**2+(y-b)**2 for a,b in O)**.5
    # the robe
    fr,bk=spline(d['fr']),spline(d['bk']);fx=lambda y:min(fr,key=lambda q:abs(q[1]-y))[0];bx=lambda y:min(bk,key=lambda q:abs(q[1]-y))[0]
    hay,hby=d['fr'][-1][1],d['bk'][-1][1];ha,hb=d['fr'][-1][0],d['bk'][-1][0]
    bottom=lambda x:mix(hay,hby,(x-ha)/(hb-ha))+d['sag']*(1-(2*(x-ha)/(hb-ha)-1)**2)
    body={};t0=d['fr'][0][1]
    for y in range(t0,H):
        a,b=fx(y),bx(y)
        for x in range(round(a),round(b)+1):
            if y<=bottom(x):body[(x,y)]=(x-a)/max(1,b-a)
    for (x,y),u in body.items():
        k=3 if .3<u<.55 else 2 if .16<u<.74 else 1
        wy=p['waist'][0];wd=bx(y)-fx(y)
        if y>wy+3:
            for i,q in enumerate((.4,.6,.8)):
                e=(u-q)*wd;ww=.5+(y-wy)/24
                if y>wy+4+4*(i%2) and 0<=e+.5<ww+.4:k=max(0,k-(2 if y>wy+12 else 1))
                elif y>wy+9 and -1.6<=e<-.5:k=min(3,k+1)
        if (x-1,y) not in body or(x+1,y) not in body:k=0
        if y>bottom(x)-4:k=max(0,k-1)
        f.put(x,y,T[k])
    for x in range(W):
        ys=[y for xx,y in body if xx==x]
        if ys:
            y=max(ys);f.put(x,y,T[0])
            if y>wy+10:f.put(x,y-1,GL if x%4 else GD)
    for y in range(t0,H): # dark cloth and gold line, bending with the front
        a=round(fx(y));w=1 if y<wy else 2+(y-wy)//10
        for i in range(w+1):
            q=(a+i,y)
            if q in body and y<max(yy for xx,yy in body if xx==a+i)-1:f.put(*q,GD if i==w else D1 if i==1 and y%4 else D0)
    for (x,y) in shoes:
        if (x,y) not in body:f.put(x,y,keep[(x,y)])
    def sleeve(s):
        (a0,b0,y0),(a1,b1,y1)=s
        for y in range(y0,y1+1):
            t=(y-y0)/(y1-y0);a,b=mix(a0,a1,t),mix(b0,b1,t)
            for x in range(round(a),round(b)+1):
                u=(x-a)/max(1,b-a);f.put(x,y,(GL if x%3 else GD) if y==y1 else T[0] if x==round(a) or x==round(b) else T[3] if .15<u<.55 else T[2] if u<.78 else T[1])
    if p['far']:sleeve(p['far']);[f.put(x,y,keep[(x,y)]) for x,y in hands if abs(x-sum(p['far'][1][:2])/2)<8 and(x,y) not in book]
    # belt: to be seen from the buckle to the arm
    a,b=fx(wy),bx(wy)
    for x in range(round(a),round(b)+1):
        v=(x-a)/(b-a);y=round(wy+1-1.6*v)
        for j,c in((0,L1),(1,L0)):
            if (x,y+j) in body:f.put(x,y+j,c)
    x,y=round(a)+1,wy
    for i in range(-1,2):
        for j in range(0,4):f.put(x+i,y+j,L0 if i==0 and j in(1,2) else GD if j==3 or i==1 else GL)
    if n==9 or n==11:
        for q in book|hands:f.put(*q,keep[q])
    sleeve(p['near'])
    for q in hands:
        if not p['far'] or abs(q[0]-sum(p['near'][1][:2])/2)<11 or q in book:f.put(*q,keep[q])
    # cape
    ca,cay,cb,cby=p['cape'];nk=(20+dx,39.4+dx,38+dy);cape={}
    for y in range(nk[2]-2,60):
        ta,tb=min(1,max(0,(y-nk[2]+1)/(cay-nk[2]+1))),min(1,max(0,(y-nk[2]+1)/(cby-nk[2]+1)));a,b=mix(nk[0],ca,ta**.7),mix(nk[1],cb,tb**.8)
        for x in range(round(a),round(b)+1):
            v=(x-ca)/(cb-ca)
            if y<=mix(cay,cby,v)+2.6*(1-(2*v-1)**2):cape[(x,y)]=(x-a)/max(1,b-a)
    for (x,y),u in cape.items():
        if (x,y) in hands and y>51:continue
        low=max(yy for xx,yy in cape if xx==x);k=3 if .26<u<.52 else 2 if .1<u<.72 else 1
        if (x-1,y) not in cape or(x+1,y) not in cape:k=0
        for q in(.34,.58,.8):
            if y>nk[2]+4 and abs((u-q)*(cb-ca))<.55:k=max(0,k-1)
        c=T[k]
        if y==low:c=GL if .08<u<.92 else GD
        elif y==low-3 and round(x-ca)%5==2 and .1<u<.92:c=GD
        f.put(x,y,c)
        if y==low and(x,y+1) not in hands and f.g(x,y+1) and f.g(x,y+1) not in(D0,D1):f.put(x,y+1,T[0])
    gx,gy=round(nk[0])-1,nk[2]+5
    for i in range(-1,2):
        for j in range(-1,3):f.put(gx+i,gy+j,GD)
    f.put(gx,gy,(160,240,200));f.put(gx,gy+1,(40,168,124))
    # strands of hair: a tapering line from root over a bend to the tip
    def lock(a,m,b,w0,w1,tone=0):
        P=[((1-t)**2*a[0]+2*t*(1-t)*m[0]+t*t*b[0],(1-t)**2*a[1]+2*t*(1-t)*m[1]+t*t*b[1],t) for t in[i/60 for i in range(61)]]
        for y in range(H):
            for x in range(W):
                e,t,sx=min((((x-q[0])**2+(y-q[1])**2)**.5,q[2],x-q[0]) for q in P);hw=mix(w0,w1,t**1.3)/2
                if e<=max(.5,hw):f.put(x,y,RH['0' if t>.9 or sx>hw*.45 and hw>.8 else('4' if tone and .15<t<.4 else '3') if sx<-hw*.1 and t<.6 and hw>.8 else '2' if t<.75 else '1'])
    ox,oy=dx,dy
    bk0=36+ox
    for a,m,b,w0,w1,tn in(((33.6+ox,36+oy),(35.4+ox,44+oy),(38.6+ox,50.5+oy),3.6,.8,0),((40+ox,34.6+oy),(43.4+ox,43+oy),(42+ox,52+oy),3.6,.8,0),((37+ox,35+oy),(40+ox,45+oy),(40.8+ox,56+oy),4.4,.8,1)):lock(a,m,b,w0,w1,tn)
    G=set(RH.values())
    for y in range(36+oy,50+oy): # no holes between the strands
        r=[x for x in range(30+ox,W) if f.g(x,y) in G]
        for a,b in zip(r,r[1:]):
            if 1<b-a<4:[f.put(x,y,RH['0']) for x in range(a+1,b)]
    for q in hands:
        if q[0]>38 and q[1]>51:f.put(*q,keep[q])
    # inside the hood, then the face, then the hair over the brow
    for y in range(H):
        for x in range(W):
            if (x,y) not in hood and O[0][1]+2<y<39+dy and(near_o(x,y)<2.3 and x>13+dx or y>29+dy and 17+dx<x<25+dx) and(y<36+dy or x>19+dx) and((x,y) not in cape or y<37+dy):f.put(x,y,D0)
    for y in range(13+dy,20+dy):
        for x in range(14+dx,23+dx):
            if (x,y) not in hood and x>14.5+dx-(y-13-dy)*.3:f.put(x,y,(204,118,68))
    for q,c in face.items():
        if q not in hood:f.put(*q,c)
    a0,a1,a2,a3=OP(.06),OP(.2),OP(.33),OP(.46)
    lock((a3[0]-.2,a3[1]),(a3[0]+2.3,a3[1]+9),(23.4+dx,38+dy),2.8,.9,1)
    # over the brow: three locks that part, drawn dot by dot
    for y in range(round(O[0][1])+1-dy,15):
        c=11+max(0,13-y)*.62
        for x in range(9,24):
            if x>=c-.5 and (x+dx,y+dy) not in hood:k=int((x-c)*1.1+(y*.45));f.put(x+dx,y+dy,RH['3' if x<c+.5 else '4' if x<c+1.5 and y>9 else '2312'[k%4]])
    ART=['.343221233210','.332210233211','.3221s2321s21','.3210s2321s321','.221ss1321s210','.210sss210ss10','..10ss.10.s.10','..1.....0....0','..1','..0']
    for j,q in enumerate(ART):
        for i,c in enumerate(q):
            if c!='.' and (10+i+dx,14+j+dy) not in hood:f.put(10+i+dx,14+j+dy,RH[c] if c!='s' else(204,118,68))
    for q,c in face.items():
        if q not in hood and max(c)<10 and 19+dy<=q[1]<23+dy:f.put(*q,c)
    # the hood
    cx,cy=h['c'][0]+dx,h['c'][1]+dy
    F1=spline(mv([(33,7),(37.2,14),(38.6,22),(37.2,31),(35.6,38)]));dist=lambda L,x,y:min((x-a)**2+(y-b)**2 for a,b in L)**.5
    for x,y in hood:
        e=((x-cx-(y-cy)*.3)/16.5)**2+((y-cy)/18)**2;k=3 if e<.2 else 2 if e<.55 else 1
        if dist(F1,x,y)<.6 and y>9+dy:k=max(0,k-1)
        elif dist(F1,x+1,y)<.6 and y>12+dy:k=min(3,k+1)
        if dist(RM,x,y)<2.4:k=min(k,1)
        if dist(RM,x,y)<1.1:k=0
        o=near_o(x,y)
        if any(q not in hood and q not in cape for q in four(x,y)) and o>1.3:k=0
        f.put(x,y,(GL if y<20+dy or y%4 else GD) if o<=.95 and y<38.5+dy else T[0] if o<=1.9 and y<38+dy and 0 else T[k])
# from the front: the skirt below the belt as long and as round as it is from the side
FS={0:((4.6,82.6,52,82.6),29),1:((3,82.6,50,82.6),25),3:((4.6,82.6,52.4,82.6),30)}
def riel_f(f,n):
    riel_d(f,n);T=CR[RED];hem,c=FS[n];wy={0:65,1:68,3:68}[n]
    isr=lambda x,y:f.g(x,y) in set(T)|{D0,D1}
    row=[x for x in range(W) if isr(x,wy) or f.g(x,wy) in(GD,GL)];row=[x for x in row if abs(x-c)<17];a,b=min(row),max(row)
    sk=bell(wy,a,b,hem,2.4);shoes={q for q in f.all(lambda q,x,y:y>74 and not robe(q) and q[0]>q[2]+12)};hold=set(f.all(lambda q,x,y:y<70 and isin(q,[(204,118,68),(244,186,124),(252,214,164),(236,158,124),(12,42,116),(252,254,252),(52,10,4)],9) and(x<16 or x>40)))
    bu={(x,y):f.g(x,y) for y in range(wy,wy+4) for x in range(W) if f.g(x,y) in(L0,L1) or f.g(x,y) in(GD,GL) and abs(x-c)<2}
    for y in range(wy,H):
        for x in range(W):
            if f.g(x,y) and (x,y) not in hold and(x,y) not in bu and f.g(x,y) in set(T)|{D0,D1,GD,GL}:f.put(x,y,f.was(x,y) if (x,y) in shoes else None)
    ln=lambda y:hem[0]+(a-hem[0])*(1-min(1,(y-wy)/(hem[1]-wy))**1.25);rn=lambda y:hem[2]+(b-hem[2])*(1-min(1,(y-wy)/(hem[3]-wy))**1.25)
    for x,y in sk:
        if (x,y) in hold or(x,y) in bu:continue
        u=(x-ln(y))/max(1,rn(y)-ln(y));k=3 if .22<u<.4 or .6<u<.72 else 2 if .1<u<.84 else 1;wd=rn(y)-ln(y)
        for i,q in enumerate((.2,.78,.9)):
            e=(u-q)*wd;ww=.5+(y-wy)/20
            if y>wy+3+3*(i%2) and 0<=e+.5<ww+.4:k=max(0,k-(2 if y>wy+9 else 1))
            elif y>wy+7 and -1.6<=e<-.5:k=min(3,k+1)
        if (x-1,y) not in sk or(x+1,y) not in sk:k=0
        if (x,y+4) not in sk:k=max(0,k-1)
        h=3+(y-wy)*.17;d=abs(x-c);col=T[k]
        if d<round(h)+1:col=D1 if x-c==-1 and y%5 or x-c==2 and y%3==0 else D0
        elif d==round(h)+1:col=GD
        if (x,y+1) not in sk:col=T[0]
        elif (x,y+2) not in sk:col=GL if x%4 else GD
        f.put(x,y,col)
    for x in range(W):
        ys=[y for xx,y in sk if xx==x];st=min((y for xx,y in shoes if xx==x and(not ys or y>max(ys))),default=0)
        if ys and st:
            for y in range(max(ys)+1,st):f.put(x,y,(52,10,4))
    sole_riel(f,n) if 0 else None
def riel_all(f,n):return riel_f(f,n) if n<4 else riel_w(f,n) if n<8 else riel_s(f,n)
def girl_d(f,n):
    Y0,Y1,Y2,Y3=(160,98,32),(216,154,64),(244,196,100),(252,226,156);G,GD=(196,194,196),(108,106,108);was=f.was
    cloth=set(f.all(lambda c,x,y:40<y<62 and 14<=x<=40 and isin(c,[WHT,G,GD,(140,2,28),(244,54,68),(180,38,52),(0,0,0)],8)))
    hand={q for q in f.all(lambda c,x,y:57<y<66 and(x<15 or x>39))}
    for x,y in f.all(lambda c,x,y:y>62 and isin(c,[(172,86,44),(252,190,140),(212,126,68),(244,182,132),(204,126,76),(132,66,20)],9) and 15<x<40):f.put(x,y,(72,44,50))
    for x,y in cloth:
        if max(was(x,y))<6:f.put(x,y,None)
        elif near(was(x,y),GD,8):f.put(x,y,Y0)
        else:f.put(x,y,Y1 if x>32 or x<20 and y>50 else Y2)
    for x,y in f.all(lambda c,x,y:41<y<47 and isin(c,[(188,106,4),(252,206,52),(244,166,28)],9)):f.put(x,y,Y0 if near(was(x,y),(188,106,4),9) else Y3 if x%20<16 else Y2) # puffs at the shoulder
    for x,y in f.all(lambda c,x,y:45<y<59 and(x<20 or x>34) and isin(c,[(252,214,180),(252,190,140),(244,182,132),(212,126,68)],9)): # long white sleeves
        right=f.was(x+1,y) is None or isin(was(x+1,y),[(132,66,20),(172,86,44)],9);f.put(x,y,G if y==58 else(222,216,222) if right or near(was(x,y),(244,182,132),9) else WHT)
    for x,y in cloth:
        if y>53 and(x<18 or x>36):f.put(x,y,None)
    sk=bell(55,18,36,(10,66,44.5,66),3);ap=bell(54,22.5,31.5,(18.5,63.5,36,63.5),1.6)
    for x,y in sk:
        if (x,y) in hand:continue
        e=(x-1,y) not in sk or(x+1,y) not in sk;low=(x,y+1) not in sk;l2=(x,y+2) not in sk
        fold=y>60 and(x in(14,15) and y>62 or x in(39,40) and y>61 or x==42)
        f.put(x,y,Y0 if e or low else WHT if l2 else Y1 if fold or x>37 else Y3 if x in(16,17) else Y2)
    for x,y in ap:
        e=(x-1,y) not in ap or(x+1,y) not in ap or(x,y+1) not in ap
        f.put(x,y,G if e or x in(25,31) and y>58 or x>33 else WHT)
    for y in range(44,54): # the bib
        for x in range(23,32):f.put(x,y,G if x in(23,31) or y==53 or x==29 and y>47 else WHT)
    for x,y in[(x,54) for x in range(22,33)]+[(26,55),(28,55),(25,56),(29,56)]:f.put(x,y,(150,154,190))
    for x,y in f.all(lambda c,x,y:y>62 and(x,y) not in sk and isin(c,[WHT,G,GD],9)):
        c=was(x,y);f.put(x,y,(48,28,34) if near(c,GD,9) else(72,44,50) if near(c,G,9) else(100,66,72))
    for x,y in f.all(lambda c,x,y:y>62 and(x,y) not in sk and isin(c,[(124,122,124),(68,66,68),(212,214,212)],9)):
        c=was(x,y);f.put(x,y,(176,132,98) if near(c,(124,122,124),9) else(108,72,50) if near(c,(68,66,68),9) else(232,204,172))
def merchant_d(f,n):
    merchant(f,n);was=f.was;f.put(33,30,was(33,30));V0,V1,V2=(79,5,8),(136,2,26),(171,2,43);C,CS,B=(250,250,248),(241,208,167),(108,52,26);LB,LM,LL=(84,46,24),(140,84,46),(180,120,72)
    sk=bell(60,15,41,(13,68,43,68),1.6)
    for x,y in sk:
        e=(x-1,y) not in sk or(x+1,y) not in sk or(x,y+1) not in sk
        k=x-28;c=C
        if 7<=abs(k)<=12:c=V0 if abs(k) in(7,12) else V2 if abs(k) in(9,10) else V1
        elif x>32 or x in(25,) and y>63 or x==31 and y>62 or x>40:c=CS
        f.put(x,y,B if e else c)
    for y in range(58,62): # the belt, as wide as he is
        xs=[x for x in range(13,44) if f.was(x,y) and not isin(was(x,y),[(229,176,120),(248,196,139),(225,151,74),(227,144,66)],10)]
        a,z=max(min(xs),14),min(max(xs),42)
        for x in range(a,z+1):f.put(x,y,LB if y==61 or x in(a,z) else LL if y==58 and x<34 else LM)
    for y in range(57,62):
        for x in range(25,31):f.put(x,y,(196,140,32) if x in(25,30) or y in(57,61) else(252,234,68) if x<28 else(244,206,92))
    # boots with a turned top
    for x,y in f.all(lambda c,x,y:72<y<80 and isin(c,[(165,59,37),(175,87,57),(186,105,75),(203,152,118),(108,52,26),(167,69,41)],9) and(x,y) not in sk):
        if y<77:f.put(x,y,B if was(x-1,y) is None or was(x+1,y) is None else(228,160,116))
def dress(name,src,fn,k=16):
    if k==1:
        f=F(src);fn(f,0);f.im().save(f'{OUT}/{name}.png');return
    o=Image.new('RGBA',(W*16,H),(0,0,0,0));D={}
    for n in(0,1,3,4,5,6,7,8,9,10,11):
        f=F(src.crop((W*n,0,W*n+W,H)));fn(f,n);D[n]=f.im()
    for n,m in enumerate((0,1,0,3,4,5,6,7,8,9,10,11,-8,-11,-10,-9)):
        t=lambda i:np.array(i.convert('RGBA') if m>=0 else i.convert('RGBA').transpose(Image.Transpose.FLIP_LEFT_RIGHT)).copy()
        own=np.array(src.crop((W*n,0,W*n+W,H)).convert('RGBA'));like=t(src.crop((W*abs(m),0,W*abs(m)+W,H)));d=t(D[abs(m)])
        k=(own!=like).any(2)&(d==like).all(2);k[36:]=False;k&=m>=0 and m<8 or name!='riel' and HSV=='0';d[k]=own[k] # a frame keeps the few dots that are its own
        o.paste(Image.fromarray(d,'RGBA'),(W*n,0))
    o.save(f'{OUT}/{name}.png')
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);dress('syu',cut('Map2/Syu.bmp','syu.png'),syu_all);dress('riel',Image.open(RP).convert('RGBA'),riel_all)
    for n,fn in(('girl',girl_d),('merchant',merchant_d)):dress(n,Image.open(A3+n+'.png'),fn,1)
