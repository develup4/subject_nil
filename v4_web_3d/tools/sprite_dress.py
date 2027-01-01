# Shurintz and Riel of 2003 in the clothes their models wear now. The dots are the user's own (see sprite_polish.py): face, eyes, hair, hands, boots,
# steps and the brown line around white cloth are not touched; the cloth is put on over them in the same few flat tones, with one-dot lights.
# Shurintz: the long white coat with a blue edge, open over blue; red scarf with its tail behind; red sash; brown strap; blue scabbard with gold.
# Riel: the short cape with a gold edge and a green stone; the dark cloth down the front; leather belt with a gold buckle; gold at cuffs, hem and hood.
# nine poses each; the rest are the same frames again or their mirror, as they are in the originals
# usage: python3 tools/sprite_dress.py DIR RIEL.png [model|mid]   writes syu_d.png riel_d.png ; RIEL.png: what sprite_riel.py made; the red of the robe
import os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
A=sys.argv[1:];sys.argv=[sys.argv[0],A[0]]+A[1:2]
from sprite_polish import *
RED=A[2] if len(A)>2 else 'model'
O,WHT,SHD,BT=(172,86,52),(252,254,252),(212,206,220),(60,108,196);N0,N1,N2=(20,26,108),(60,74,140),(84,114,180)
C0,C1,C2,C3=(108,14,20),(176,28,40),(216,60,60),(252,150,156);GD,GL=(212,146,42),(248,204,84);S0,S1=(84,48,24),(148,96,56)
RKs=lambda c:c and 55<=c[0]<=62 and c[1]<=7 and c[2]<=6;RDs=lambda c:c and 146<=c[0]<=152 and c[1]<4 and c[2]<7;red=lambda c:RKs(c) or RDs(c)
rows=lambda y0,a,y1,b:{(x,y) for y in range(y0,y1+1) for x in range(round(a[0]+(b[0]-a[0])*(y-y0)/max(1,y1-y0)),round(a[1]+(b[1]-a[1])*(y-y0)/max(1,y1-y0))+1)}
# pose: centre of the face, lowest row of the chin, body from..to, scarf ellipse, skirts (rows, side of the opening), the gap between them
P={0:dict(c=25,chin=39,b=(13,38),scarf=(25,41,11.4,4.6),skirt=[(rows(57,(14,21),71,(9,20)),1),(rows(57,(29,37),71,(31,41)),-1)],gap=rows(57,(21,29),66,(20,31)),v=(25,46,53),tail=rows(57,(31,33),67,(32,35))),
 1:dict(c=27,chin=40,b=(12,40),scarf=(27,42,11.4,4.6),skirt=[(rows(59,(14,23),71,(9,23)),1),(rows(59,(31,39),75,(30,42)),-1)],gap=rows(59,(23,31),66,(23,31)),v=(28,47,56),tail=rows(60,(33,35),70,(35,38))),
 3:dict(c=27,chin=40,b=(14,42),scarf=(27,42,11.4,4.6),skirt=[(rows(59,(15,22),75,(12,25)),1),(rows(59,(30,38),71,(31,45)),-1)],gap=rows(59,(22,30),66,(24,31)),v=(27,47,55),tail=rows(60,(31,33),69,(33,36))),
 4:dict(b=(10,48),scarf=(30,42,9,3.4),skirt=[(rows(57,(15,42),74,(11,46)),0)],tail=rows(44,(20,24),62,(12,18))),
 5:dict(b=(10,47),scarf=(33,42,9,3.4),skirt=[(rows(59,(16,42),73,(13,45)),0)],tail=rows(44,(22,26),62,(13,19))),
 7:dict(b=(8,45),scarf=(28,44,9,3.4),skirt=[(rows(59,(13,38),74,(10,41)),0)],tail=rows(46,(18,22),63,(9,15))),
 8:dict(c=18,chin=38,b=(15,38),scarf=(26,39.6,10,3.8),skirt=[(rows(57,(16,35),73,(14,35)),-1)],tail=rows(40,(36,39),57,(40,44))),
 9:dict(c=18,chin=39,b=(15,40),scarf=(25,40.6,10,4),skirt=[(rows(59,(19,38),73,(13,43)),-1)],tail=rows(41,(34,38),52,(45,49))),
 11:dict(c=19,chin=39,b=(10,41),scarf=(26,40.2,10,4),skirt=[(rows(59,(15,35),73,(13,42)),-1)],tail=rows(41,(35,39),54,(43,47)))}
def syu_d(f,n):
    p=P[n];back=4<=n<8;side=n>=8;was=f.was;a,z=p['b']
    hair=lambda c:c and c[2]>c[0]+20 and not(c[2]>100 and c[0]>15 and False)
    face=lambda x,y:not back and y<=p['chin']-((x-p['c'])/(5.8 if not side else 4.6))**2 if not(side and x>p['c']) else y<=p['chin']-1 and x<28
    R=[(x,y) for x,y in f.all(lambda c,x,y:red(c))];s=-1 if back else 1
    K=[x*1+y*s for x,y in R if 43<y<57 and(not back or x<22) and(not side or x<35)];k=max(set(K),key=K.count) if K else 0
    strap={(x,y) for x,y in R if abs(x+y*s-k)<=(2 if side else 1) and(y<63 and x<44 and(not side or x<36) if not back else x<22 and y<50)}
    if back:strap|={(x,y) for x,y in R if 56<y<70 and x>{4:34,5:35,7:30}[n]+(y-60)*.34}
    L=lambda y:{4:24,5:26,7:20}.get(n,0)+(y-60)*.34
    inscab=lambda x,y:(y<60 or L(y)-1<=x<=L(y)+12 and y<84) if back else(x>=35 if n==8 else y<79 and(y<66 or x>=33+(y-44)*.38) if n==9 else y<60 or y<80 and x>=42+max(0,y-70)*.5 if n==11 else True)
    scab={q for q in R if q not in strap and inscab(*q)};gold=lambda c:c and isin(c,[(212,146,42),(239,183,58),(212,146,14)],9)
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
            for x in range(cx-h-1,cx+h+2):f.put(x,y,BT if abs(x-cx)==h+1 else N0 if abs(x-cx)==h or(x+y)%7==0 else N1)
        paint(p['gap'],N1);paint({q for q in p['gap'] if q[0]==cx},N0)
    # the skirts of the coat
    for m,op in p['skirt']:
        m={q for q in m if not(q in sleeve)};y0=min(q[1] for q in m)
        inn=lambda x,y:(x,y) in m
        for x,y in m:
            if top((x,y)) or(x,y) in sleeve:continue
            edge=not inn(x-1,y) or not inn(x+1,y) or not inn(x,y+1)
            e2=not inn(x,y+2) or not inn(x-1,y+1) or not inn(x+1,y+1)
            lft=next(k for k in range(1,60) if not inn(x-k,y));rgt=next(k for k in range(1,60) if not inn(x+k,y))
            c=WHT
            if edge:c=O
            elif e2 and y>y0+4 or op==1 and rgt==2 or op==-1 and lft==2:c=BT
            else:
                W0=lft+rgt;u=lft/W0
                if y>y0+3 and(W0<16 and abs(u-.62)<.06+.3/W0 or W0>=16 and min(abs(u-.3),abs(u-.55),abs(u-.8))<.55/W0) or rgt==2 and op!=1 or y==y0:c=SHD
            f.put(x,y,c)
    # sash and its end
    for x,y in belt:
        if(x,y) not in hand:f.put(x,y,C0 if was(x,y+1) and not isin(was(x,y+1),[(122,54,58),(150,110,104)],13) else C2 if near(was(x,y),(150,110,104),13) else C1)
    if 'v' in p:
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
            f.put(x,y,BT if(y==ys[-1]-2 if n!=9 else l2 and not low) and len(ys)>5 else SHD if r<=2 and(x-1,y) in b else WHT)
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
            rr=[];[rr[-1].append(x) if rr and x==rr[-1][-1]+1 else rr.append([x]) for x in r];rr=[q for q in rr if len(q)>=5]
            if rr:
                q=max(rr,key=len)[:11]
                for i,x in enumerate(q):f.put(x,y,(GL if 1<i<5 else GD) if y in(59,60) and 0<i<len(q)-1 else(10,12,52) if i in(0,len(q)-1) else N1 if i==3 else(32,46,124))
    for x,y in grey:f.put(x,y,GL if max(was(x,y))>95 else GD)
    for x,y in grip:f.put(x,y,N2 if max(was(x,y))>160 else(32,46,124))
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
def dress(name,src,fn):
    o=Image.new('RGBA',(W*16,H),(0,0,0,0));D={}
    for n in(0,1,3,4,5,7,8,9,11):
        f=F(src.crop((W*n,0,W*n+W,H)));fn(f,n);D[n]=f.im()
    for n,m in enumerate((0,1,0,3,4,5,4,7,8,9,8,11,-8,-11,-8,-9)):
        t=lambda i:np.array(i.convert('RGBA') if m>=0 else i.convert('RGBA').transpose(Image.Transpose.FLIP_LEFT_RIGHT)).copy()
        own=np.array(src.crop((W*n,0,W*n+W,H)).convert('RGBA'));like=t(src.crop((W*abs(m),0,W*abs(m)+W,H)));d=t(D[abs(m)])
        k=(own!=like).any(2)&(d==like).all(2);d[k]=own[k] # a frame keeps the few dots that are its own
        o.paste(Image.fromarray(d,'RGBA'),(W*n,0))
    o.save(f'{OUT}/{name}.png')
if __name__=='__main__':
    os.makedirs(OUT,exist_ok=True);dress('syu_d',cut('Map2/Syu.bmp','syu.png'),syu_d);dress('riel_d',Image.open(RP).convert('RGBA'),riel_d)
