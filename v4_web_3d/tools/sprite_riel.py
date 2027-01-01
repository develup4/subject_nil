# Riel's walker, a little more like herself: the 2003 dots keep their hood, their size and their step; what changes is the face (lashes, green
# eyes), a straight fringe and the long hair she has in this game: down in front of the hood, and out from under it at the side and the back.
# sheet of 55x90 cells: rows front, left, right, back; columns the four frames of the walk. usage: python3 tools/sprite_riel.py OUT.png
from PIL import Image,ImageDraw
import base64,io,re,os,sys
OUT=os.path.abspath(sys.argv[1]);os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
old=Image.open(io.BytesIO(base64.b64decode(re.search(r'DOTS="data:image/webp;base64,([^"]+)',open('src/dots.js').read())[1]))).convert('RGBA').crop((0,90,220,180))
W,H=55,90;S=Image.new('RGBA',(W*4,H*4),(0,0,0,0))
R=[(69,0,1),(84,0,1),(99,0,2),(120,0,1),(156,18,20),(212,66,60),(252,150,156)]
HR=[(10,44,32),(18,86,58),(34,128,86),(74,178,126),(150,226,184)]
SK=[(148,70,28),(204,118,68),(244,186,124),(252,214,164),(252,238,212)];K=(28,12,16);D=(10,50,38);G=(32,136,94);L=(124,222,168);w=(252,254,252);PK=(244,158,134);MO=(186,72,64)
BT=[(52,10,4),(116,42,20),(148,70,28),(172,86,52),(236,158,124)]
EYE=['..KKKKK.','.KKKKKKK','KKDDDDDK','.wDDDDDK','.wDDDGDK','.wDDGGGK','.wGGLLGK','..wGLLK.','...wKK..']
PAL={'K':K,'D':D,'G':G,'L':L,'w':w}
def dot(im,x,y,c):
    if 0<=x<W and 0<=y<H:im.putpixel((int(x),int(y)),tuple(c)+(255,))
def eye(im,x,y,flip=0):
    for j,r in enumerate(EYE):
        for i,c in enumerate(r[::-1] if flip else r):
            if c!='.':dot(im,x+i,y+j,PAL[c])
    hx=x+(3 if not flip else 2)
    for i,j in((0,2),(1,2),(0,3),(1,3)):dot(im,hx+i,y+j,w)
def lock(im,pts,wd,seed=0):
    """a strand of hair: a run of short rows along a line, dark at its sides, a light thread down it"""
    for (x0,y0),(x1,y1),(a,b) in zip(pts,pts[1:],zip(wd,wd[1:])):
        for y in range(y0,y1+1):
            f=(y-y0)/max(1,y1-y0);c=x0+(x1-x0)*f;h=a+(b-a)*f;l,r=round(c-h/2),round(c+h/2)
            for x in range(l,r+1):
                t=(x-l)/max(1,r-l);dot(im,x,y,HR[0] if x in(l,r) else HR[3] if .25<t<.5 else HR[1] if t>.75 else HR[2])
def fringe(im,x0,x1,top,low):
    for x in range(x0,x1+1):
        b=low(x);s=(x*7+x//3)%5;y=top(x)
        while y<=b:
            f=(y-top(x))/max(1,b-top(x));k=0 if y==b else [2,3,1,2,1][s] if f>.55 else [2,3,2,3,1][s] if f>.25 else [1,2,1,2,1][s]
            if .30<f<.52 and s in(1,3):k=4
            dot(im,x,y,HR[k]);y+=1
hood=lambda c:max(c[:3])<126 and c[1]<3 and c[0]>60
# ---- front: her own four frames, with another face
base=old.crop((0,0,W,H));off=[]
ref=[(x,y) for y in range(28,38) for x in range(20,40) if base.getpixel((x,y))[:3] in((252,254,252),(252,214,164),(252,238,212))]
for n in range(4):
    f=old.crop((W*n,0,W*n+W,H));best=max(((sum(1 for x,y in ref if 0<=x+i<W and f.getpixel((x+i,y+j))==base.getpixel((x,y))),i,j) for i in range(-6,7) for j in range(-1,6)));off.append(best[1:])
open_=[(x,y) for y in range(16,40) for x in range(12,46) if not hood(base.getpixel((x,y))) and base.getpixel((x,y))[3] and (y<37 or 18<x<39) and base.getpixel((x,y))[:3] not in R[4:]+[(180,38,52),(108,14,20)]]
for n in range(4):
    im=old.crop((W*n,0,W*n+W,H));i,j=off[n]
    # the shoulders a little narrower, the hem a little wider
    for y in range(40+j,56+j):
        row=[x for x in range(W) if im.getpixel((x,y))[3]]
        if y<54 and row:
            for s in(1,-1):
                e=row[0] if s>0 else row[-1];cut=2 if y<50+j else 1
                if hood(im.getpixel((e,y))):
                    for q in range(cut):im.putpixel((e+s*q,y),(0,0,0,0))
                    dot(im,e+s*cut,y,R[0])
    for x,y in open_:
        dy=y;c=SK[3] if 20<x<38 and dy<36 else SK[2]
        if y>=37 or x<18 or x>40:c=SK[1] if y>=39 else SK[2]
        dot(im,x+i,y+j,c)
    col={}
    for x,y in open_:col.setdefault(x,[]).append(y)
    fringe(im,min(col)+i,max(col)+i,lambda x:min(col[x-i])+j,lambda x:(25 if 21<=x-i<=37 else 27 if 18<=x-i<=40 else 33)+j+[0,1,0,1,1][(x-i)%5])
    eye(im,18+i,26+j);eye(im,33+i,26+j,1)
    for x in(19,20,21,37,38,39):dot(im,x+i,36+j,PK)
    for x in(28,29,30):dot(im,x+i,36+j,MO)
    sw=[0,1,0,-1][n]
    lock(im,[(17+i,24+j),(16+i,36+j),(17+i+sw,45+j),(15+i+sw,52+j)],[2,3,3,0]);lock(im,[(43+i,26+j),(43+i,36+j),(42+i+sw,45+j),(44+i+sw,52+j)],[2,3,3,0])
    S.paste(im,(W*n,0))
def shade(im,box,cs,clip=None):
    d=ImageDraw.Draw(im)
    for (a,b,c,e),k in cs:d.ellipse((box[0]+a,box[1]+b,box[2]-c,box[3]-e),fill=R[k])
# ---- back: the same body from behind
for n in range(4):
    f=old.crop((W*n,0,W*n+W,H));im=Image.new('RGBA',(W,H),(0,0,0,0));i,j=off[n]
    f=f.transpose(0);i=54-28-i-28;o=f.load() # mirrored: her left is on the left now
    for y in range(H):
        for x in range(W):
            c=o[x,y]
            if not c[3]:continue
            r=c[:3]
            if y>=74+j or y>54 and r not in((12,42,116),(0,0,0)):
                if y>=74+j and r[0]>150 and r not in((184,140,120),) and r[2]<170:c=BT[2]+(255,) # heels, not toes
                if not(r==w and y<68 and (x<12)):im.putpixel((x,y),c)
    # robe
    d=ImageDraw.Draw(im);cx=28+i;t=38+j
    d.polygon([(cx-14,t),(cx+14,t),(cx+22,54+j),(cx+20,57+j),(cx+13,58+j),(cx+12,62+j),(cx-12,62+j),(cx-13,58+j),(cx-20,57+j),(cx-22,54+j)],fill=R[0])
    d.polygon([(cx-13,t),(cx+13,t),(cx+20,54+j),(cx+13,55+j),(cx+11,62+j),(cx-11,62+j),(cx-13,55+j),(cx-20,54+j)],fill=R[1])
    d.polygon([(cx-8,t),(cx+8,t),(cx+9,62+j),(cx-9,62+j)],fill=R[2]);d.polygon([(cx-3,t+8),(cx+6,t+8),(cx+6,62+j),(cx-3,62+j)],fill=R[3]);d.line((cx-12,t+6,cx-14,55+j),fill=R[0]);d.line((cx+12,t+6,cx+14,55+j),fill=R[0])
    d.polygon([(cx-17,50+j),(cx-14,48+j),(cx-15,55+j),(cx-19,54+j)],fill=R[3]);d.polygon([(cx+17,50+j),(cx+14,48+j),(cx+15,55+j),(cx+18,54+j)],fill=R[2])
    for x in range(cx-11,cx+12):
        e=62+j+round(1.6*(1-((x-cx)/11)**2));dot(im,x,e,w);dot(im,x,e+1,(222,169,169))
    # the hood, closed
    b=(cx-22,0+j,cx+22,41+j);shade(im,b,[((0,0,0,0),0),((1,1,1,1),1),((4,4,5,5),2),((7,7,12,13),3)]);d=ImageDraw.Draw(im)
    for y in range(3+j,31+j):dot(im,cx+1+(1 if y<12+j else 0),y,R[1] if y>6+j else R[0])
    # and the hair, out from under it
    sw=[0,1,0,-1][n]
    for x0,x1,e,a in((-9,-12,49,3),(9,12,49,3),(-7,-8,54,4),(7,9,53,4),(-4,-4,57,4),(4,4,56,4),(0,1,59,4)):lock(im,[(cx+x0,33+j),(cx+x0,44+j),(cx+x1+sw,e+j)],[a,a,0])
    for x in range(cx-11,cx+12):
        e=33+j-round(5*max(0,1-abs(x-cx-1)/8))+max(0,abs(x-cx)-9)*2 # the hood parts a little over it
        for y in range(e,37+j):dot(im,x,y,HR[0] if y==e else HR[[2,3,1,2,1][(x*7+x//3)%5]])
    S.paste(im,(W*n,H*3))
# ---- side: drawn anew, walking to the left; the right is its mirror
def boot(d,x,y,lift=0):
    d.ellipse((x-9,y-9,x+6,y),fill=BT[0]);d.rectangle((x-3,y-12,x+5,y-5),fill=BT[1]);d.ellipse((x-8,y-8,x+5,y-1),fill=BT[2]);d.rectangle((x-2,y-12,x+4,y-6),fill=BT[2]);d.ellipse((x-7,y-8,x+2,y-3),fill=BT[3]);d.rectangle((x-6,y-6,x-5,y-5),fill=BT[4])
    if lift:d.line((x-6,y,x+4,y),fill=(184,140,120))
for n in range(4):
    im=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(im);j=3*(n%2);cx=28;sw=[0,1,0,1][n]
    A,B=[((27,88,0),(31,88,0)),((19,87,0),(38,84,1)),((27,88,0),(31,88,0)),((19,87,0),(38,84,1))][n]
    boot(d,*B);boot(d,*A)
    # skirt
    k=3 if n%2 else 0
    d.polygon([(cx-9,58+j),(cx+9,58+j),(cx+13,66+j),(cx+18+k,77+j),(cx+13+k,79+j),(cx+4,78+j),(cx-5,80+j),(cx-13-k,78+j),(cx-17-k,76+j),(cx-12,66+j)],fill=R[0])
    d.polygon([(cx-8,58+j),(cx+8,58+j),(cx+12,66+j),(cx+16+k,76+j),(cx+5,76+j),(cx-5,78+j),(cx-15-k,75+j),(cx-11,66+j)],fill=R[1]);d.polygon([(cx-7,60+j),(cx+2,60+j),(cx+5,72+j),(cx-5,75+j),(cx-12,72+j),(cx-9,66+j)],fill=R[2]);d.polygon([(cx-6,61+j),(cx-1,61+j),(cx-1,70+j),(cx-7,72+j),(cx-9,68+j)],fill=R[3]);d.line((cx+6,62+j,cx+9+k,75+j),fill=R[0])
    # body
    d.polygon([(cx-9,38+j),(cx+9,38+j),(cx+12,48+j),(cx+10,60+j),(cx-9,60+j),(cx-12,50+j)],fill=R[0]);d.polygon([(cx-8,38+j),(cx+8,38+j),(cx+11,48+j),(cx+9,60+j),(cx-8,60+j),(cx-11,50+j)],fill=R[1]);d.polygon([(cx-9,46+j),(cx-3,44+j),(cx-4,60+j),(cx-7,60+j),(cx-10,51+j)],fill=R[3])
    for x in range(cx-8,cx+10):dot(im,x,60+j+(1 if x<cx else 0),w);dot(im,x,61+j+(1 if x<cx else 0),(222,169,169))
    for y in range(44+j,56+j):dot(im,cx-10+(y-44-j)//6,y,R[5]) # the ribbon at her throat, edge on
    # the arm swings
    hx,hy={0:(cx-3,61),1:(cx-11,57),2:(cx-3,61),3:(cx+7,58)}[n];hy+=j
    d.ellipse((hx-3,hy-3,hx+4,hy+4),fill=SK[1]);d.ellipse((hx-2,hy-2,hx+2,hy+2),fill=SK[2])
    d.polygon([(cx-4,42+j),(cx+5,42+j),(hx+8,hy-2),(hx+1,hy+1),(hx-6,hy-2)],fill=R[0]);d.polygon([(cx-3,43+j),(cx+4,43+j),(hx+6,hy-3),(hx+1,hy-1),(hx-4,hy-3)],fill=R[2]);d.polygon([(cx-2,46+j),(cx+1,46+j),(hx+2,hy-4),(hx-2,hy-4)],fill=R[3])
    # hood, and the face in it
    b=(7,0+j,48,40+j);shade(im,b,[((0,0,0,0),0),((1,1,1,1),1),((5,4,4,4),2),((9,8,8,10),3)]);d=ImageDraw.Draw(im)
    # the long hair comes out from under the back of the hood and lies down her back
    edge=lambda x:round(20+20*max(0,1-((x-27.5)/20.5)**2)**.5)
    for x0,a,e in((32,3,57),(35,4,60),(39,4,58),(42,3,54),(45,2,49)):lock(im,[(x0,edge(x0)-3+j),(x0+2,edge(x0)+7+j),(x0+2+sw*2,e+j)],[a,a+1,0])
    for x in range(30,47):
        t_=edge(x)-4-(2 if 35<x<43 else 0)+j;dot(im,x,t_,HR[0])
        for y in range(t_+1,edge(x)+2+j):dot(im,x,y,HR[[2,3,1,2,1][(x*7+x//3)%5]])
    face=[(x,y) for y in range(15,39) for x in range(8,27) if ((x-16)/9.6)**2+((y-28)/10.8)**2<=1]
    rim=[(x,y) for y in range(12,42) for x in range(6,30) if ((x-16)/11.6)**2+((y-28)/12.8)**2<=1]
    for x,y in rim:
        dot(im,x,y+j,R[0])
    for x in range(0,9):
        for y in range(26+j,41+j):im.putpixel((x,y),(0,0,0,0))
    for x,y in face:dot(im,x,y+j,SK[2] if x>21 or y>35 else SK[3])
    for y in range(25,37):dot(im,8,y+j,SK[1] if y!=33 else SK[2])
    dot(im,7,33+j,SK[2]);dot(im,7,34+j,SK[1])
    top=lambda x:min(y for a,y in face if a==x)+j
    fringe(im,8,25,top,lambda x:(26 if x<19 else 30)+j+[0,1,0,1,1][x%5])
    # one eye, seen from the side: narrower
    for r,t in enumerate(['KKKKK.','KKKKKK','KDDDKK','KDDDw.','KDGGw.','KGGGw.','KGLGw.','KLLw..','.KK...']):
        for q,c in enumerate(t):
            if c!='.':dot(im,11+q,27+r+j,PAL[c])
    for q in((12,29),(13,29),(12,30)):dot(im,q[0],q[1]+j,w)
    for x in(17,18,19):dot(im,x,36+j,PK)
    dot(im,9,36+j,MO);dot(im,10,36+j,MO)
    lock(im,[(22,24+j),(22,37+j),(20+sw,46+j),(21+sw,54+j)],[4,4,3,0]);lock(im,[(25,28+j),(25,40+j),(25+sw,48+j)],[2,2,0])
    S.paste(im,(W*n,H));S.paste(im.transpose(0),(W*n,H*2))
S.save(OUT)
