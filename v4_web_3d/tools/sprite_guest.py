# the guest who joins the walkers at the end of the credits: Claude, the boy from the island. He walks the way the 2003 walkers do
# (the stance, the legs, the eyes and the size are theirs), drawn anew after the one in this game: fair hair, green eyes, an apricot scarf,
# a green tunic with gold trim over white sleeves, and for a hat the apricot spirit with a mint sprout that young Shurintz wore here before him.
# ten frames of 55x114, feet on the same line as the walkers' 55x90: four of a walk with one and the same face, standing with a smile, the same with the eyes creased, and four of a walk to the left
from PIL import Image,ImageDraw
import base64,io,re,os,sys,math
sys.argv[1:]=[os.path.abspath(a) for a in sys.argv[1:]]
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');p='src/dots.js';src=open(p).read()
old=Image.open(io.BytesIO(base64.b64decode(re.search(r'DOTS="data:image/webp;base64,([^"]+)',src)[1]))).convert('RGBA').crop((0,0,220,90))
W,H=55,90;HT=24;S=Image.new('RGBA',(W*10,H+HT),(0,0,0,0))
OUT=(74,44,20);HAIR=[(118,74,24),(176,122,44),(222,172,74),(244,206,112),(255,236,170)]
GR=[(16,74,52),(28,112,76),(48,156,104),(92,196,138)];GD=[(150,104,40),(222,182,92)];WH=[(150,140,138),(210,204,200),(248,246,240)]
SC=[(140,70,24),(200,112,44),(236,154,76),(250,190,120)];KH=[(70,54,36),(122,98,66),(160,132,92),(194,166,124)];BR=[(62,34,20),(104,62,36)]
lum=lambda c:.3*c[0]+.59*c[1]+.11*c[2]
def blue(c):return c[2]>c[0]+24 and c[2]>=c[1]
for N in range(6):
    n=N if N<4 else 0
    f=old.crop((W*n,0,W*n+W,H));q=f.load();im=Image.new('RGBA',(W,H),(0,0,0,0));o=im.load();dy=n%2;cx=25
    put=lambda x,y,c:o.__setitem__((x,y),tuple(c)+(255,)) if 0<=x<W and 0<=y<H else None
    solid=lambda x,y:0<=x<W and 0<=y<H and q[x,y][3]>90
    top=61+(n%2)*1 # where the tunic ends and the legs begin
    # legs: theirs, in his trousers and boots. What belongs to the sword is left out
    for y in range(top,H):
        for x in range(W):
            # standing, one leg is the other's mirror; the scabbard hangs on the left, so the right one is the one to trust
            X=50-x if n%2==0 and x<25 else x
            if not solid(X,y):continue
            r,g,b=q[X,y][:3]
            if n%2 and x<(12 if n==1 else 13):continue
            if n==3 and x<14 and abs(r-g)<24 and not blue((r,g,b)):continue
            if g<34 and r>40 and r>g*2.2 and b<60:r,g,b=(74,40,22) # the red lining
            if blue((r,g,b)):l=lum((r,g,b));r,g,b=KH[0 if l<45 else 1 if l<80 else 2 if l<112 else 3]
            put(x,y,(r,g,b))
    d=ImageDraw.Draw(im)
    # arms, as they swing: white sleeves, brown cuffs, the hands as they were
    a=[(0,0),(-3,3),(0,0),(3,-3)][n]
    for s in(-1,1):
        k=a[0] if s<0 else a[1];ax=cx+s*15;hy=57+dy+k
        d.polygon([(ax-s*6,43+dy),(ax+s*1,45+dy),(ax+s*4,hy-6),(ax+s*3,hy),(ax-s*3,hy),(ax-s*5,50+dy)],fill=WH[0]);d.polygon([(ax-s*6,44+dy),(ax,46+dy),(ax+s*3,hy-6),(ax+s*2,hy-1),(ax-s*2,hy-1),(ax-s*4,50+dy)],fill=WH[2]);d.line((ax-s*3,49+dy,ax-s*2,hy-2),fill=WH[1]);d.line((ax+s*1,hy-7,ax+s*2,hy-3),fill=WH[1])
        x0,x1=sorted((ax-s*3,ax+s*4));d.rectangle((x0,hy-2,x1,hy+1),fill=BR[0]);d.rectangle((x0+1,hy-1,x1-1,hy),fill=BR[1])
        hx=(x0+x1)//2;d.ellipse((hx-4,hy+1,hx+4,hy+8),fill=(172,86,52));d.ellipse((hx-3,hy+2,hx+3,hy+7),fill=(250,206,152));d.point([(hx-1,hy+6),(hx+1,hy+6)],fill=(214,140,92))
    # the tunic: open skirt, gold along the edges, small gold lozenges down the front
    t=42+dy;b=64+dy;d.polygon([(cx-10,t),(cx+10,t),(cx+10,56+dy),(cx+14,b),(cx+13,b+1),(cx-13,b+1),(cx-14,b),(cx-10,56+dy)],fill=GR[0]);d.polygon([(cx-9,t),(cx+9,t),(cx+9,56+dy),(cx+13,b),(cx-13,b),(cx-9,56+dy)],fill=GR[2]);d.polygon([(cx+5,t),(cx+9,t),(cx+9,56+dy),(cx+13,b),(cx+8,b),(cx+6,56+dy)],fill=GR[1]);d.line((cx-7,46+dy,cx-7,53+dy),fill=GR[3]);d.line((cx-8,58+dy,cx-10,b-3),fill=GR[3])
    d.polygon([(cx-2,58+dy),(cx+2,58+dy),(cx+4,b+1),(cx-4,b+1)],fill=KH[1]);d.line((cx-3,58+dy,cx-5,b),fill=GD[1]);d.line((cx+3,58+dy,cx+5,b),fill=GD[1]);d.line((cx-13,b,cx-5,b),fill=GD[1]);d.line((cx+5,b,cx+13,b),fill=GD[1]);d.line((cx-13,b+1,cx-5,b+1),fill=GD[0]);d.line((cx+5,b+1,cx+13,b+1),fill=GD[0])
    d.polygon([(cx-3,t+2),(cx+3,t+2),(cx,t+9)],fill=WH[2]);d.line((cx-4,t+2,cx,t+10),fill=GD[1]);d.line((cx+4,t+2,cx,t+10),fill=GD[1]);d.line((cx,t+10,cx,54+dy),fill=GD[0])
    for s in(-1,1):
        for y in(46,50):put(cx+s*6,y+dy,GD[1]);put(cx+s*6,y+1+dy,GD[1]);put(cx+s*6-1,y+1+dy,GD[1]) if s<0 else put(cx+s*6+1,y+1+dy,GD[1])
    d.rectangle((cx-10,55+dy,cx+10,58+dy),fill=BR[0]);d.rectangle((cx-9,56+dy,cx+9,57+dy),fill=BR[1]);d.rectangle((cx-2,55+dy,cx+2,58+dy),fill=GD[1]);d.rectangle((cx-1,56+dy,cx+1,57+dy),fill=BR[1])
    d.ellipse((10,24+dy,40,43+dy),fill=(172,86,52));d.ellipse((11,24+dy,39,42+dy),fill=(244,186,124));d.ellipse((13,24+dy,37,41+dy),fill=(252,214,164))
    # the head of the 2003 walkers, fair: every blue becomes a gold of the same weight
    for y in range(0,40):
        for x in range(W):
            X,Y=x,y+dy
            c=old.getpixel((x,y)) # the head of the first frame, so that it keeps still while he walks
            if c[3]<90:continue
            r,g,bb=c[:3]
            if x>45-(0 if y<21 else 2 if y<28 else 4) or y>=29 and(x<8 or x>38) or y>36 or y>33 and(x<12 or x>38):continue
            l=lum((r,g,bb));face=y>=24 and 9<=x<=39 and r>=g
            if blue((r,g,bb)):c=HAIR[1 if l<22 else 2 if l<46 else 3 if l<90 else 4]
            elif l<12:c=HAIR[0] if not(y>=28 and(13<=x<=21 or 28<=x<=37)) else(20,26,24)
            elif g<46 and r>60 and r>g*2:c=(172,86,52) if y>=24 else HAIR[0]
            else:c=(r,g,bb)
            put(X,Y,c)
    Y=dy
    # his hair is softer and will not lie flat
    for l in(((19,2),(20,1),(21,1),(22,0)),((27,2),(28,1),(29,1)),((6,11),(5,10),(4,10),(3,11)),((3,20),(2,21),(2,22),(1,23)),((43,11),(44,11),(45,12)),((45,20),(46,21),(46,22),(47,23)),((6,26),(5,27),(5,28),(4,29)),((41,26),(42,27),(42,28),(43,29))):
        for i,(x,y) in enumerate(l):
            put(x,y+Y,HAIR[3 if i<2 else 2]);put(x,y+1+Y,HAIR[1])
    for x,y in((16,6),(17,6),(18,5),(19,5),(20,5),(14,7),(15,7),(24,5),(25,5)):put(x,y+Y,HAIR[4])
    # the walkers' own round eyes, green
    sk=(252,214,164);ey=[(x,y) for y in range(26,37) for x in list(range(12,23))+list(range(27,39)) if o[x,y+Y][3] and lum(o[x,y+Y])<40 and max(o[x,y+Y][:3])<60]
    for x in list(range(12,23))+list(range(27,39)):
        for y in range(27,38):
            q=o[x,y+Y]
            if (x,y) in ey or min(q[:3])>225:put(x,y+Y,sk)
    for y in range(34,38):
        for x in range(13,37):put(x,y+Y,sk)
    if N<5:
        for x0,fl in((13,0),(29,1)):
            for j_,t in enumerate(('.KKKKK..','KKKKKKK.','wKEEEEK.','wKEEEEK.','wKEEGGK.','wKGGGGK.','wKGLLGK.','.wGLLK..','..wKK...')):
                for i,z in enumerate(t[::-1] if fl else t):
                    if z!='.':put(x0+i,27+j_+Y,{'K':(40,26,22),'E':(18,46,36),'G':(38,142,96),'L':(96,204,142),'w':(252,254,252)}[z])
            for i,j_ in((0,0),(1,0),(0,1),(1,1)):put(x0+2+fl+i,29+j_+Y,(252,254,252))
    else:
        for x0 in(13,29):
            for i,y in enumerate((33,32,31,31,31,31,32,33)):put(x0+i,y+Y,(74,34,20));put(x0+i,y+1+Y,(74,34,20) if 0<i<7 else sk)
    d.rectangle((21,37+Y,29,39+Y),fill=sk);m=(150,58,42)
    if N<4:d.line((24,36+Y,26,36+Y),fill=m)
    else:put(21,35+Y,m);put(29,35+Y,m);d.line((22,36+Y,28,36+Y),fill=m);d.line((24,37+Y,26,37+Y),fill=(236,122,104))
    for x in(12,13,14,36,37,38) if N<4 else(12,13,14,15,35,36,37,38):put(x,37+Y,(246,164,132))
    # the scarf, twice round, one end over the shoulder behind him
    Y+=3;k=[0,2,0,-1][n];d.polygon([(36,43+Y),(41,44+Y),(46+k,54+Y),(43+k,57+Y),(38,48+Y)],fill=SC[0]);d.polygon([(37,44+Y),(40,45+Y),(45+k,54+Y),(43+k,55+Y)],fill=SC[1])
    d.ellipse((11,37+Y,39,47+Y),fill=SC[0]);d.ellipse((12,38+Y,38,46+Y),fill=SC[2]);d.arc((12,34+Y,38,43+Y),15,165,fill=SC[0]);d.arc((14,37+Y,40,46+Y),20,150,fill=SC[1]);d.line((15,40+Y,19,43+Y),fill=SC[3]);d.line((22,44+Y,29,45+Y),fill=SC[3]);d.line((31,40+Y,35,41+Y),fill=SC[3])
    big=Image.new('RGBA',(W,H+HT),(0,0,0,0));big.paste(im,(2,HT));d=ImageDraw.Draw(big)
    # the hat, as it was: pressed down over the crown, the fringe coming out from under it
    A=[(255,226,190),(250,196,146),(232,160,108),(196,116,72)];K=(74,34,20,255);E=lambda b,f:d.ellipse(b,fill=f);h=dy;c=27;b=(c-17,8+h,c+16,36+h);t=Image.new('RGBA',big.size,(0,0,0,0));q=d;d=ImageDraw.Draw(t);E(b,K)
    for i,k in((1,A[3]),(2,A[2]),(4,A[1])):E((b[0]+i,b[1]+i,b[2]-i-(i>1),b[3]-i),k)
    E((c-12,11+h,c+1,19+h),A[0])
    for x in(c-9,c+4):E((x,18+h,x+4,25+h),(20,14,18));d.rectangle((x+1,19+h,x+1,20+h),fill=(255,255,255))
    for x in(c-13,c+8):d.rectangle((x,25+h,x+3,26+h),fill=(246,140,112))
    d.line((c-1,26+h,c,26+h),fill=K)
    fr=[29,29,30,31,31,32,32,31,30,31,32,32,32,31,30,29,30,31,32,32,32,31,30,31,32,32,32,31,31,31,30,29,29,29]
    for i,x in enumerate(range(b[0],b[2]+1)):
        e=fr[i%len(fr)]+h
        if t.getpixel((x,e))[3]:t.putpixel((x,e),K)
        for y in range(e+1,H):t.putpixel((x,y),(0,0,0,0))
    big.alpha_composite(t);d=ImageDraw.Draw(big)
    w=[0,1,0,-1][n];d.line((c-1,8+h,c-1+w,4+h),fill=(30,92,56),width=2)
    for s in(-1,1):
        x=c-1+w;v=-1+h;d.polygon([(x,6+v),(x+s*4,2+v),(x+s*10,1+v),(x+s*9,6+v),(x+s*4,8+v)],fill=(24,78,48));d.polygon([(x+s,6+v),(x+s*5,3+v),(x+s*9,2+v),(x+s*8,5+v),(x+s*4,7+v)],fill=(84,204,130))
    S.paste(big,(W*N,0))
# ---- from the side, walking to the left
SK=[(148,70,28),(204,118,68),(244,186,124),(252,214,164)];BT=[(52,26,14),(116,42,20),(148,70,28),(172,86,52),(236,158,124)];K=(74,34,20)
for n in range(4):
    im=Image.new('RGBA',(W,H+HT),(0,0,0,0));d=ImageDraw.Draw(im);dy=HT+(2 if n%2 else 0);c=28
    put=lambda x,y,q:im.putpixel((int(x),int(y)),tuple(q)+(255,)) if 0<=x<W and 0<=y<H+HT else None
    def leg(x,y,lift,far):
        q=[KH[1],KH[1],KH[2]] if far else [KH[0],KH[2],KH[3]]
        d.polygon([(c-6,60+dy),(c+6,60+dy),(x+5,y-13),(x-4,y-13)],fill=KH[0]);d.polygon([(c-5,60+dy),(c+5,60+dy),(x+4,y-14),(x-3,y-14)],fill=q[1]);d.line((c-3,62+dy,x-2,y-15),fill=q[2])
        d.ellipse((x-10,y-10,x+6,y),fill=BT[0]);d.rectangle((x-4,y-15,x+5,y-5),fill=BT[0]);d.ellipse((x-9,y-9,x+5,y-1),fill=BT[2]);d.rectangle((x-3,y-14,x+4,y-6),fill=BT[2]);d.rectangle((x-4,y-15,x+5,y-13),fill=(252,196,170) if not far else (204,140,116))
        if not far:d.ellipse((x-8,y-9,x+2,y-3),fill=BT[3]);d.rectangle((x-7,y-7,x-6,y-6),fill=BT[4])
        if lift:d.line((x-7,y,x+4,y),fill=(184,140,120))
    g=HT+88
    A,Bk=[((27,g,0),(31,g,0)),((18,g,0),(39,g-3,1)),((27,g,0),(31,g,0)),((20,g-3,1),(38,g,0))][n];leg(*Bk,1);leg(*A,0)
    hx,hy={0:(c-2,60),1:(c+9,57),2:(c-2,60),3:(c-12,56)}[n];hy+=dy;fx,fy={1:(c-12,56),3:(c+9,57)}.get(n,(c,0))
    if fy:fy+=dy;d.polygon([(c-4,43+dy),(c+4,43+dy),(fx+3,fy),(fx-3,fy)],fill=WH[0]);d.ellipse((fx-3,fy-3,fx+3,fy+3),fill=SK[1])
    # the tunic
    d.polygon([(c-8,40+dy),(c+8,40+dy),(c+9,56+dy),(c+12,64+dy),(c+11,65+dy),(c-11,65+dy),(c-12,64+dy),(c-9,56+dy)],fill=GR[0]);d.polygon([(c-7,40+dy),(c+7,40+dy),(c+8,56+dy),(c+11,64+dy),(c-11,64+dy),(c-8,56+dy)],fill=GR[2]);d.polygon([(c+3,40+dy),(c+7,40+dy),(c+8,56+dy),(c+11,64+dy),(c+5,64+dy),(c+3,56+dy)],fill=GR[1]);d.line((c-5,46+dy,c-5,53+dy),fill=GR[3]);d.line((c-11,64+dy,c+11,64+dy),fill=GD[1]);d.line((c-11,65+dy,c+11,65+dy),fill=GD[0]);d.line((c-8,45+dy,c-8,54+dy),fill=GD[1])
    d.rectangle((c-9,55+dy,c+9,58+dy),fill=BR[0]);d.rectangle((c-8,56+dy,c+8,57+dy),fill=BR[1]);d.rectangle((c-9,55+dy,c-7,58+dy),fill=GD[1])
    # the near arm
    d.ellipse((hx-4,hy-3,hx+4,hy+5),fill=SK[0]);d.ellipse((hx-3,hy-2,hx+3,hy+4),fill=SK[2])
    d.polygon([(c-5,42+dy),(c+5,42+dy),(hx+5,hy-3),(hx+4,hy+1),(hx-4,hy+1),(hx-5,hy-3)],fill=WH[0]);d.polygon([(c-4,43+dy),(c+4,43+dy),(hx+4,hy-4),(hx-4,hy-4)],fill=WH[2]);d.polygon([(c+1,43+dy),(c+4,43+dy),(hx+4,hy-4),(hx+2,hy-4)],fill=WH[1]);d.rectangle((hx-4,hy-4,hx+4,hy),fill=BR[0]);d.rectangle((hx-3,hy-3,hx+3,hy-1),fill=BR[1])
    # the scarf: its end flies behind him
    k=[0,2,0,-1][n];d.polygon([(c+6,40+dy),(c+13,42+dy),(c+22,47+dy+k),(c+21,53+dy+k),(c+13,48+dy),(c+5,46+dy)],fill=SC[0]);d.polygon([(c+6,41+dy),(c+13,43+dy),(c+21,48+dy+k),(c+20,51+dy+k),(c+13,47+dy)],fill=SC[1]);d.line((c+8,42+dy,c+18,47+dy+k),fill=SC[2])
    # the head: the face first, then the hair over it
    f=[(x,y) for y in range(12,42) for x in range(8,40) if ((x-22)/13.6)**2+((y-26)/13.6)**2<=1]
    for x,y in f:put(x,y+dy,SK[2] if y>36 or x>30 else SK[3])
    for x,y in f:
        if (x-1,y) not in f and y>22 or (x,y+1) not in f:put(x,y+dy,SK[1])
    for y in(30,31,32,33):put(9,y+dy,SK[2] if y<33 else SK[1]);put(10,y+dy,SK[3])
    put(8,31+dy,SK[2]);put(7,31+dy,SK[2]);put(7,32+dy,SK[1]);put(8,32+dy,SK[2])
    for r_,t in enumerate(['KKKKK.','KKKKKK','KEEEKK','KEEEw.','KEGGw.','KGGGw.','KGLGw.','.LLw..']):
        for q,z in enumerate(t):
            if z!='.':put(12+q,26+r_+dy,{'K':(40,26,22),'E':(18,46,36),'G':(38,142,96),'L':(96,204,142),'w':(252,254,252)}[z])
    for q in((13,28),(14,28),(13,29)):put(q[0],q[1]+dy,(252,254,252))
    for x in(19,20,21,22):put(x,35+dy,(246,164,132))
    put(13,36+dy,(150,58,42));put(14,36+dy,(150,58,42));put(15,35+dy,(150,58,42))
    def low(x):return 24+[0,1,2,1,0,2,3,1][x%8]+(0 if x<19 else 3 if x<24 else 9 if x<27 else 12 if x<33 else 9)
    for x in range(5,47):
        for y in range(0,42):
            if ((x-25)/20.5)**2+((y-20)/19.5)**2>1 or y>low(x):continue
            a=int((math.atan2(y+10,x-27.5)+.012*((y*5)%3))*15)%9;e=((x-25)/20.5)**2+((y-20)/19.5)**2;q=0 if y==low(x) and a%2 else 1 if y==low(x) or e>.92 else [2,3,2,1,2,4 if y<20 else 3,3,1,0 if y>16 else 1][a]
            put(x,y+dy,HAIR[q])
    for l in(((44,14),(45,13),(46,13),(47,14)),((45,20),(46,21),(47,22),(47,23)),((43,26),(44,27),(45,29)),((40,31),(41,33),(42,35)),((7,12),(6,11),(5,11),(4,12))):
        for i,(x,y) in enumerate(l):put(x,y+dy,HAIR[3 if i<2 else 2]);put(x,y+1+dy,HAIR[1])
    d.ellipse((24,27+dy,29,34+dy),fill=SK[1]);d.ellipse((25,28+dy,28,33+dy),fill=SK[2])
    d.ellipse((c-13,37+dy,c+11,46+dy),fill=SC[0]);d.ellipse((c-12,38+dy,c+10,45+dy),fill=SC[2]);d.arc((c-12,35+dy,c+11,43+dy),20,160,fill=SC[1]);d.line((c-9,41+dy,c-5,43+dy),fill=SC[3])
    # the hat looks where he looks
    h=dy-HT;t=Image.new('RGBA',im.size,(0,0,0,0));d=ImageDraw.Draw(t);b=(9,8+h,42,36+h);E=lambda b,f:d.ellipse(b,fill=f);E(b,K)
    for i,k in((1,(196,116,72)),(2,(232,160,108)),(4,(250,196,146))):E((b[0]+i,b[1]+i,b[2]-i-(i>1),b[3]-i),k)
    E((13,11+h,26,19+h),(255,226,190))
    for x in(11,22):
        E((x,18+h,x+(3 if x<15 else 4),25+h),(20,14,18));d.rectangle((x+1,19+h,x+1,20+h),fill=(255,255,255))
    d.rectangle((26,25+h,29,26+h),fill=(246,140,112));d.line((17,26+h,18,26+h),fill=K)
    fr=[29,29,30,31,31,32,32,31,30,31,32,32,32,31,30,29,30,31,32,32,32,31,30,31,32,32,32,31,31,31,30,29,29,29]
    for i,x in enumerate(range(b[0],b[2]+1)):
        e=fr[i]+h
        if t.getpixel((x,e))[3]:t.putpixel((x,e),K+(255,))
        for y in range(e+1,H+HT):t.putpixel((x,y),(0,0,0,0))
    im.alpha_composite(t);d=ImageDraw.Draw(im);w=[1,2,1,2][n];d.line((26,8+h,26+w,4+h),fill=(30,92,56),width=2)
    for q in(-1,1):
        x=26+w;v=-1+h;d.polygon([(x,6+v),(x+q*4,2+v),(x+q*10,1+v),(x+q*9,6+v),(x+q*4,8+v)],fill=(24,78,48));d.polygon([(x+q,6+v),(x+q*5,3+v),(x+q*9,2+v),(x+q*8,5+v),(x+q*4,7+v)],fill=(84,204,130))
    S.paste(im,(W*(6+n),0))
b=io.BytesIO();S.save(b,'WEBP',lossless=True)
if len(sys.argv)>1:S.save(sys.argv[1])
else:i=src.find('// the small guest');src=src[:i] if i>=0 else src.rstrip()+'\n';open(p,'w').write(src+'// the small guest from tools/sprite_guest.py\nexport const GUEST="data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'";\n')
