# the small guest beside "2026" in the credits: Claude, the boy from the island who smiles easily. He walks the way the 2003 walkers do
# (the stance, the legs and the size are theirs), drawn anew after the one in this game: fair hair, green eyes, an apricot scarf, a green
# tunic with gold trim over white sleeves. Four walking frames of 55x90
from PIL import Image,ImageDraw
import base64,io,re,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');p='src/dots.js';src=open(p).read()
old=Image.open(io.BytesIO(base64.b64decode(re.search(r'DOTS="data:image/webp;base64,([^"]+)',src)[1]))).convert('RGBA').crop((0,0,220,90))
W,H=55,90;S=Image.new('RGBA',(W*4,H),(0,0,0,0))
OUT=(74,44,20);HAIR=[(118,74,24),(176,122,44),(222,172,74),(244,206,112),(255,236,170)]
GR=[(16,74,52),(28,112,76),(48,156,104),(92,196,138)];GD=[(150,104,40),(222,182,92)];WH=[(150,140,138),(210,204,200),(248,246,240)]
SC=[(140,70,24),(200,112,44),(236,154,76),(250,190,120)];KH=[(70,54,36),(122,98,66),(160,132,92),(194,166,124)];BR=[(62,34,20),(104,62,36)]
lum=lambda c:.3*c[0]+.59*c[1]+.11*c[2]
def blue(c):return c[2]>c[0]+24 and c[2]>=c[1]
for n in range(4):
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
    d.ellipse((11,24+dy,39,42+dy),fill=(172,86,52));d.ellipse((12,24+dy,38,41+dy),fill=(244,186,124));d.ellipse((14,24+dy,36,40+dy),fill=(252,214,164))
    # the head of the 2003 walkers, fair: every blue becomes a gold of the same weight
    for y in range(0,40):
        for x in range(W):
            X,Y=x,y+dy
            c=old.getpixel((x,y)) # the head of the first frame, so that it keeps still while he walks
            if c[3]<90:continue
            r,g,bb=c[:3]
            if x>45-(0 if y<21 else 2 if y<28 else 4) or y>=29 and(x<8 or x>38) or y>33:continue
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
    # green eyes, and the smile
    for x0 in(14,29):
        for y in range(28,35):
            for x in range(x0-1,x0+8):
                c=o[x,y+Y]
                if c[3] and lum(c)<40:
                    if y>=31:put(x,y+Y,(36,140,92) if y<33 else(104,206,142))
                    else:put(x,y+Y,(16,40,32))
    m=(150,58,42);put(19,35+Y,m);put(29,35+Y,m);d.line((20,36+Y,28,36+Y),fill=m);d.rectangle((21,37+Y,27,37+Y),fill=(238,128,112));d.line((22,38+Y,26,38+Y),fill=m);d.line((22,34+Y,26,34+Y),fill=(252,238,212))
    for x in(14,15,16,32,33,34):put(x,36+Y,(246,164,132))
    # the scarf, twice round, one end over the shoulder behind him
    Y+=2;k=[0,2,0,-1][n];d.polygon([(36,43+Y),(41,44+Y),(46+k,54+Y),(43+k,57+Y),(38,48+Y)],fill=SC[0]);d.polygon([(37,44+Y),(40,45+Y),(45+k,54+Y),(43+k,55+Y)],fill=SC[1])
    d.ellipse((11,37+Y,39,47+Y),fill=SC[0]);d.ellipse((12,38+Y,38,46+Y),fill=SC[2]);d.arc((12,34+Y,38,43+Y),15,165,fill=SC[0]);d.arc((14,37+Y,40,46+Y),20,150,fill=SC[1]);d.line((15,40+Y,19,43+Y),fill=SC[3]);d.line((22,44+Y,29,45+Y),fill=SC[3]);d.line((31,40+Y,35,41+Y),fill=SC[3])
    S.paste(im,(W*n,0))
b=io.BytesIO();S.save(b,'WEBP',lossless=True);i=src.find('// the small guest');src=src[:i] if i>=0 else src.rstrip()+'\n'
open(p,'w').write(src+'// the small guest from tools/sprite_guest.py\nexport const GUEST="data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()+'";\n');S.resize((W*16,H*4),0).save('/tmp/guest.png')
